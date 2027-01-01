// L'expérience : relie le parcours guidé, le vol libre et l'interface à un afficheur, et tient la boucle d'images.
//
// Assemblage, dans main.ts :
//   installHooks();                                                     // window.__arche existe dès le début
//   const dataset = await loadDataset(), ark = createArk(dataset);
//   const viewer = …;                                                   // tout objet qui réalise le contrat Viewer
//   await createExperience({ ark, viewer, dataset, root });             // root contient le canevas ; rend la main à la première image
import type { ArkHooks, ArkState, BenchResult, Counters, Pose, QualityLevel, TourFrame, Viewer } from './contracts.ts';
import type { Dataset } from '../data/index.ts';
import { createFlight, createFlightControls, type Flight, type FlightControls } from '../flight/index.ts';
import { smoothstep, type Ark } from '../model/index.ts';
import { createPlayer, createTimeline, createTransitions } from '../tour/index.ts';
import { createInterface, memory, type QualityChoice, type Shown } from '../ui/index.ts';
import { installHooks } from './hooks.ts';

const QUALITY_KEY = 'arche.qualite';
/** Ouverture ou fermeture du corps en vol libre, en secondes. */
const OPENING_TIME = 2;
/** Immobilité du pointeur avant de chercher ce qu'il désigne, en millisecondes ; et déplacement au-delà duquel un clic est un glissement. */
const HOVER_DELAY = 60, CLICK_SLACK = 4;
/** Images dessinées avant de commencer à mesurer. */
const WARMUP_FRAMES = 3;

export interface ExperienceOptions {
  readonly ark: Ark;
  readonly viewer: Viewer;
  readonly dataset: Dataset;
  /** Élément qui contient le canevas ; l'interface s'y ajoute. */
  readonly root: HTMLElement;
  /** Ce qui reçoit la souris et le doigt ; par défaut, le canevas contenu dans `root`. */
  readonly surface?: HTMLElement;
  /** Si l'assemblage sait choisir la qualité seul : reçoit chaque choix, `auto` compris. Sinon le choix va droit à l'afficheur, sans `auto`. */
  readonly chooseQuality?: (choice: QualityChoice) => void;
  /** Appelé après chaque image de la boucle ordinaire : intervalle depuis la précédente (ms), et vrai pendant une transition ou un vol. */
  readonly onFrame?: (interval: number, moving: boolean) => void;
}
export interface Experience { readonly hooks: ArkHooks; dispose(): void }

export async function createExperience({ ark, viewer, dataset, root, surface, chooseQuality, onFrame }: ExperienceOptions): Promise<Experience> {
  const hooks = window.__arche ?? installHooks(), { steps, pointsOfInterest } = dataset.content, stop = new AbortController(), { signal } = stop;
  const found = surface ?? root.querySelector<HTMLElement>('canvas');
  if (!found) throw new Error('aucun canevas dans l\'élément de la page');
  const canvas = found, transitions = createTransitions(ark), player = createPlayer(ark, steps, pointsOfInterest, transitions), timeline = createTimeline(ark, steps, transitions);

  // ─── Qualité ──────────────────────────────────────────────────────────────────────────────────────────────────
  const levels: readonly QualityLevel[] = ['bas', 'moyen', 'haut'], qualities: readonly QualityChoice[] = chooseQuality ? ['auto', ...levels] : levels;
  const kept = memory.get(QUALITY_KEY), quality = qualities.find((q) => q === kept) ?? (chooseQuality ? 'auto' : viewer.quality);
  const applyQuality = (choice: QualityChoice): void => { if (chooseQuality) chooseQuality(choice); else if (choice !== 'auto') viewer.setQuality(choice); };
  if (kept !== null && quality === kept) applyQuality(quality);

  // ─── Parcours, points d'intérêt, vol libre ────────────────────────────────────────────────────────────────────
  let stepIndex = 0, flight: Flight | null = null, controls: FlightControls | null = null, state: ArkState = player.frame().state, driven = false;
  let opening: { readonly from: number; readonly to: number; time: number } | null = null;

  /** Retire l'étiquette : ce qu'elle désignait n'est plus sous le pointeur. Une réponse encore attendue sera ignorée. */
  let hover = 0, turn = 0;
  function forget(): void { clearTimeout(hover); turn++; ui.point(null, 0, 0); }
  function endFlight(): void { controls?.dispose(); controls = null; flight = null; opening = null; root.style.removeProperty('cursor'); }
  function writeAddress(): void { history.replaceState(null, '', `#${steps[stepIndex].id}`); }
  function goToStep(index: number): void {
    if (index < 0 || index >= steps.length) return;
    forget();
    if (flight) { player.takeOver(viewer.pose, state); endFlight(); }
    stepIndex = index; player.goToStep(index); writeAddress();
  }
  function goToPoint(id: string): void {
    forget();
    if (flight) { player.takeOver(viewer.pose, state); endFlight(); }
    player.goToPoint(id);
  }
  function toggleFlight(): void {
    if (flight) { goToStep(stepIndex); return; }
    ui.closeDrawer(); forget();
    flight = createFlight(ark, viewer.pose, state); controls = createFlightControls(canvas);
    canvas.focus({ preventScroll: true });
  }
  function toggleOpening(): void {
    if (!flight) return;
    const { width } = state.opening, full = ark.geometry.settings.defaultOpening.width;
    opening = { from: width, to: (opening?.to ?? width) > 0 ? 0 : full, time: 0 };
  }

  const describe = (c: Counters): string => `${c.drawCalls} dessins, ${c.triangles} triangles`;
  const ui = createInterface({
    data: dataset, root, qualities, quality, info: () => ({ viewer: viewer.info, quality: viewer.quality, counters: describe(viewer.counters()) }),
    actions: { goToStep, goToPoint, toggleFlight, toggleOpening, setQuality(choice) { memory.set(QUALITY_KEY, choice); applyQuality(choice); } },
  });
  const shownNow = (progress: number, veil: number): Shown => {
    const { place } = player;
    return { mode: flight ? 'flight' : place.kind === 'point' ? 'point' : 'tour', step: stepIndex, point: place.kind === 'point' ? place.id : null, progress, veil, date: state.date, open: (opening?.to ?? state.opening.width) > 0, speed: flight?.speed ?? 0 };
  };

  // ─── Boucle ───────────────────────────────────────────────────────────────────────────────────────────────────
  function advance(seconds: number): void {
    if (flight && controls) {
      state = ark.advanceRotation(state, seconds);
      if (opening) {
        opening.time += seconds;
        state = { ...state, opening: { ...state.opening, width: opening.from + (opening.to - opening.from) * smoothstep(0, OPENING_TIME, opening.time) } };
        if (opening.time >= OPENING_TIME) opening = null;
      }
      viewer.setPose(flight.update(seconds, controls.read(), state)); viewer.setState(state);
      ui.update(shownNow(1, 0));
      return;
    }
    const frame = player.update(seconds);
    state = frame.state;
    viewer.setPose(frame.pose); viewer.setState(state);
    ui.update(shownNow(frame.progress, frame.veil));
  }
  let request = 0, last = 0;
  function tick(now: number): void {
    const interval = last ? now - last : 0;
    last = now;
    advance(Math.min(interval, 100) / 1000);
    viewer.render(now / 1000);
    if (interval) onFrame?.(interval, flight !== null || player.moving);
    request = requestAnimationFrame(tick);
  }
  /** Les outils prennent la main : la boucle s'arrête, et ne reprend qu'au rechargement de la page. */
  function drive(): void { driven = true; cancelAnimationFrame(request); endFlight(); }

  // ─── Écran, adresse, clavier, pointeur ────────────────────────────────────────────────────────────────────────
  const resize = (): void => { viewer.resize(root.clientWidth, root.clientHeight, window.devicePixelRatio); };
  const observer = new ResizeObserver(resize);
  observer.observe(root); resize();

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  player.still = still.matches;
  still.addEventListener('change', () => { player.still = still.matches; }, { signal });

  const addressed = (): number => steps.findIndex((s) => s.id === decodeURIComponent(location.hash.slice(1)));
  const asked = addressed();
  if (asked > 0) { stepIndex = asked; player.jumpTo(asked); }
  window.addEventListener('hashchange', () => { const i = addressed(); if (i >= 0 && i !== stepIndex) goToStep(i); }, { signal });

  window.addEventListener('keydown', (event) => {
    if (driven || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof Element && event.target.closest('input, select, textarea'))) return;
    const act = (action: () => void): void => { event.preventDefault(); action(); };
    if (event.code === 'Escape') { if (!ui.closeDrawer() && (flight || player.place.kind === 'point')) act(() => goToStep(stepIndex)); return; }
    const letter = event.key.toLowerCase();
    if (!event.repeat && letter === 'v') return act(toggleFlight);
    if (!event.repeat && letter === 'l') return act(() => ui.toggleDrawer('places'));
    if (!event.repeat && letter === 'i') return act(() => ui.toggleDrawer('info'));
    if (!event.repeat && letter === 'o' && flight) return act(toggleOpening);
    if (flight || event.repeat) return;
    if (event.code === 'ArrowRight' || event.code === 'PageDown') return act(() => goToStep(stepIndex + 1));
    if (event.code === 'ArrowLeft' || event.code === 'PageUp') return act(() => goToStep(stepIndex - 1));
    if (event.code === 'Home') return act(() => goToStep(0));
    if (event.code === 'End') return act(() => goToStep(steps.length - 1));
  }, { signal });

  let pressed: readonly [number, number] | null = null;
  const local = (event: PointerEvent): readonly [number, number] => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  /** Cherche ce que désigne le pointeur ; une réponse en retard sur un nouveau mouvement est oubliée. */
  async function designate(x: number, y: number, open: boolean): Promise<void> {
    const mine = ++turn, result = await viewer.pick(x, y);
    if (mine !== turn) return;
    if (open && result) { forget(); ui.openElement(result.element); } else ui.point(result, x, y);
  }
  canvas.addEventListener('pointermove', (event) => {
    forget();
    if (driven || event.buttons || event.pointerType === 'touch') return;
    const [x, y] = local(event);
    hover = window.setTimeout(() => void designate(x, y, false), HOVER_DELAY);
  }, { signal });
  canvas.addEventListener('pointerleave', forget, { signal });
  canvas.addEventListener('pointerdown', (event) => { pressed = local(event); }, { signal });
  canvas.addEventListener('pointerup', (event) => {
    const [x, y] = local(event), from = pressed;
    pressed = null;
    if (!driven && from && event.button === 0 && Math.hypot(x - from[0], y - from[1]) < CLICK_SLACK) void designate(x, y, true);
  }, { signal });

  // ─── Crochets du banc ─────────────────────────────────────────────────────────────────────────────────────────
  function present(frame: TourFrame): void {
    stepIndex = steps.findIndex((s) => s.id === frame.step); state = frame.state;
    viewer.setPose(frame.pose); viewer.setState(frame.state);
    ui.update({ mode: 'tour', step: stepIndex, point: null, progress: frame.progress, date: state.date, open: state.opening.width > 0, speed: 0, veil: 0 });
  }
  async function drawStill(time: number): Promise<void> { await viewer.settle(); viewer.render(time); }
  const arrival = (id: string): number => {
    const step = timeline.steps.find((s) => s.id === id);
    if (!step) throw new Error(`étape inconnue : ${id}`);
    return step.time;
  };
  function play(from: number, to: number): Promise<BenchResult> {
    drive();
    // Trajets calculés d'avance : en usage normal, un seul l'est à la fois, au départ de chaque transition.
    steps.forEach((_, i) => timeline.transition(i));
    return new Promise((resolve, reject) => {
      const intervals: number[] = [], work: number[] = [], seen: Counters[] = [];
      let begin = 0, previous = 0, warm = WARMUP_FRAMES;
      const run = (now: number): void => {
        try {
          const start = performance.now();
          if (warm > 0) { warm--; begin = now; } else if (previous) intervals.push(now - previous);
          if (warm === 0) previous = now;
          const time = Math.min(from + (now - begin) / 1000, to);
          present(timeline.at(time)); viewer.render(time);
          if (intervals.length > work.length) { work.push(performance.now() - start); seen.push(viewer.counters()); }
          if (time < to) { requestAnimationFrame(run); return; }
          const fold = (f: (values: number[]) => number): Counters => ({ drawCalls: f(seen.map((c) => c.drawCalls)), triangles: f(seen.map((c) => c.triangles)), instances: f(seen.map((c) => c.instances)) });
          const least = (v: number[]): number => v.reduce((a, b) => Math.min(a, b), Infinity), most = (v: number[]): number => v.reduce((a, b) => Math.max(a, b), 0);
          resolve({ intervals, work, counters: { min: fold(least), mean: fold((v) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length)), max: fold(most) }, info: viewer.info, quality: viewer.quality });
        } catch (problem) { reject(problem); }
      };
      requestAnimationFrame(run);
    });
  }
  Object.assign(hooks, {
    info: viewer.info, steps: timeline.steps, duration: timeline.duration, play,
    async seek(time: number) { drive(); present(timeline.at(time)); await drawStill(time); },
    async showStep(id: string) { const time = arrival(id); drive(); present(timeline.at(time)); await drawStill(time); },
    async show(pose: Pose, next: ArkState) { drive(); state = next; viewer.setPose(pose); viewer.setState(next); await drawStill(0); },
    setQuality: (level: QualityLevel) => viewer.setQuality(level),
  } satisfies Partial<ArkHooks>);

  // Première image, puis la boucle.
  await viewer.ready;
  hooks.info = viewer.info;
  advance(0);
  await viewer.settle();
  viewer.render(0);
  const notice = root.querySelector<HTMLElement>('#loading') ?? document.querySelector<HTMLElement>('#loading');
  if (notice) notice.hidden = true;
  root.dataset['ready'] = '';
  request = requestAnimationFrame(tick);
  hooks.status = 'ready';

  return { hooks, dispose() { stop.abort(); drive(); observer.disconnect(); ui.dispose(); viewer.dispose(); } };
}
