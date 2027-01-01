// L'expérience : relie le parcours guidé, le vol libre et l'interface à un afficheur, et tient la boucle d'images.
//
// Assemblage, dans main.ts :
//   installHooks();                                                     // window.__arche existe dès le début
//   const dataset = await loadDataset(), ark = createArk(dataset);
//   const viewer = …;                                                   // tout objet qui réalise le contrat Viewer
//   await createExperience({ ark, viewer, dataset, root });             // root contient le canevas ; rend la main à la première image
import type { ArkHooks, ArkState, BenchResult, Counters, Pose, QualityLevel, TourFrame, Viewer } from './contracts.ts';
import { isPointable, loadPlayback, loadSources, type Dataset, type SourceIndex } from '../data/index.ts';
import { createFlight, createFlightControls, createStrollKeys, REST, type Flight, type FlightControls, type FlightInput, type StrollKeys } from '../flight/index.ts';
import { convertFrame, convertPose, dot, poseBasis, smoothstep, sub, type Ark } from '../model/index.ts';
import { createAutoplay, createPlayer, createTimeline, createTransitions, PACES, stepWait, type Pace, type PlaybackSettings } from '../tour/index.ts';
import { closeLoadingScreen, createInterface, memory, type FlightKind, type QualityChoice, type Shown } from '../ui/index.ts';
import { installHooks } from './hooks.ts';
import { createViewControls } from './view-controls.ts';

const QUALITY_KEY = 'arche.qualite', PACE_KEY = 'arche.vitesse', RHYTHM_KEY = 'arche.rythme', AUTO_KEY = 'arche.lecture', STILL_KEY = 'arche.animations';
/** « Se déplacer » : radians d'un geste en pixels de regard du pilote, et élans pour une unité de zoom (un cran de molette en vaut 0,12). */
const LOOK_PER_RADIAN = 1 / 0.0022, STRIDES_PER_ZOOM = 8;
/** Ouverture ou fermeture du corps en vol libre, en secondes. */
const OPENING_TIME = 2;
/** Temps entre deux recherches de ce que le pointeur désigne, en millisecondes ; et déplacement au-delà duquel un clic est un glissement. */
const HOVER_DELAY = 60, CLICK_SLACK = 4;
/** Caméra déplacée, un double clic ramène au cadrage : un clic attend de savoir s'il est seul avant d'ouvrir une fiche, en millisecondes. */
const DOUBLE_CLICK = 320;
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

  // ─── Rythme : lecture automatique et vitesse des animations ─────────────────────────────────────────────────────
  const settings = await loadPlayback<PlaybackSettings>(), asked = matchMedia('(prefers-reduced-motion: reduce)'), keptStill = memory.get(STILL_KEY);
  const keptPace = memory.get(PACE_KEY), pace = PACES.find((p) => p === keptPace) ?? 'normal', keptRhythm = memory.get(RHYTHM_KEY), rhythm = PACES.find((p) => p === keptRhythm) ?? 'normal';
  /** Le choix du visiteur l'emporte sur celui de son système. */
  let still = keptStill === null ? asked.matches : keptStill === 'reduites', auto = memory.get(AUTO_KEY) !== 'non';
  const autoplay = createAutoplay(steps.length, auto && !still);
  const waitsAt = (at: Pace) => ({ fr: steps.map((s) => stepWait(s, 'fr', settings, at)), en: steps.map((s) => stepWait(s, 'en', settings, at)) });
  let waits = waitsAt(rhythm);
  player.still = still;
  player.pace = settings.paces[pace];

  // ─── Qualité ──────────────────────────────────────────────────────────────────────────────────────────────────
  const levels: readonly QualityLevel[] = ['bas', 'moyen', 'haut'], qualities: readonly QualityChoice[] = chooseQuality ? ['auto', ...levels] : levels;
  const kept = memory.get(QUALITY_KEY), quality = qualities.find((q) => q === kept) ?? (chooseQuality ? 'auto' : viewer.quality);
  const applyQuality = (choice: QualityChoice): void => { if (chooseQuality) chooseQuality(choice); else if (choice !== 'auto') viewer.setQuality(choice); };
  if (kept !== null && quality === kept) applyQuality(quality);

  // ─── Parcours, points d'intérêt, vol libre ────────────────────────────────────────────────────────────────────
  // L'étape demandée par l'adresse d'abord : l'habillage se dessine dès maintenant, bien avant la première image, et montrerait sinon la première.
  const addressed = (): number => steps.findIndex((s) => s.id === decodeURIComponent(location.hash.slice(1)));
  let stepIndex = Math.max(0, addressed());
  if (stepIndex > 0) player.jumpTo(stepIndex);
  let flight: Flight | null = null, flying: FlightKind = 'stroll', controls: FlightControls | null = null, strollKeys: StrollKeys | null = null, state: ArkState = player.frame().state, driven = false;
  let opening: { readonly from: number; readonly to: number; time: number } | null = null;

  /** Retire l'étiquette : ce qu'elle désignait n'est plus sous le pointeur. Une réponse encore attendue sera ignorée. */
  let turn = 0, sought: readonly [number, number] | null = null, seeking = false;
  function forget(): void { sought = null; turn++; ui.point(null, 0, 0); }
  function endFlight(): void { controls?.dispose(); controls = null; strollKeys?.dispose(); strollKeys = null; flight = null; opening = null; root.style.removeProperty('cursor'); }
  function writeAddress(): void { history.replaceState(null, '', `#${steps[stepIndex].id}`); }
  /** Le visiteur va à une étape. Suivant relance la lecture ; revenir en arrière ou choisir un passage la met en pause. */
  function chooseStep(index: number): void { if (index === stepIndex + 1 && auto) autoplay.play(); else autoplay.pause(); goToStep(index); }
  /** Lance la lecture d'où l'on est, ou l'arrête net, trajet compris. */
  function togglePlayback(): void {
    if (driven) return;
    if (autoplay.playing) { autoplay.pause(); player.halt(); return; }
    const again = autoplay.ended || (stepIndex === steps.length - 1 && !flight && player.place.kind === 'step' && !player.moving && !player.halted);
    ui.close();
    autoplay.play();
    goToStep(again ? 0 : stepIndex);
  }
  function goToStep(index: number): void {
    if (index < 0 || index >= steps.length) return;
    forget();
    if (flight) { player.takeOver(viewer.pose, state); endFlight(); }
    stepIndex = index; player.goToStep(index); writeAddress();
  }
  function goToPoint(id: string): void {
    autoplay.pause(); forget();
    if (flight) { player.takeOver(viewer.pose, state); endFlight(); }
    player.goToPoint(id);
  }
  /** Revient au cadrage de la vue où l'on est. */
  function recenter(): void { if (!flight) { forget(); player.recenter(); } }
  /** Vol libre : se déplacer, ou piloter un vaisseau. De l'un à l'autre, la caméra reste où elle est. */
  function fly(kind: FlightKind): void {
    if (flight && flying === kind) return;
    const { pose } = viewer;
    autoplay.pause(); forget(); endFlight();
    flying = kind; flight = createFlight(ark, pose, state, kind);
    if (kind === 'ship') controls = createFlightControls(canvas); else strollKeys = createStrollKeys();
    canvas.focus({ preventScroll: true });
  }
  const resume = (): void => goToStep(stepIndex);
  /** Commandes du vol à cet instant. « Se déplacer » : le geste d'une vue, mais l'image suit le doigt ; la molette donne un élan. */
  function steer(seconds: number): FlightInput {
    if (controls) return controls.read();
    const gesture = view.read(seconds), keys = strollKeys?.read();
    return { ...REST, look: [(gesture.yaw - gesture.lookYaw) * LOOK_PER_RADIAN, (gesture.pitch - gesture.lookPitch) * LOOK_PER_RADIAN], pan: [gesture.panX, gesture.panY], advance: -gesture.zoom * STRIDES_PER_ZOOM, forward: keys?.forward ?? 0, yaw: keys?.yaw ?? 0, pitch: keys?.pitch ?? 0 };
  }
  function toggleOpening(): void {
    if (!flight) return;
    const { width } = state.opening, full = ark.geometry.settings.defaultOpening.width;
    opening = { from: width, to: (opening?.to ?? width) > 0 ? 0 : full, time: 0 };
  }

  let sources: SourceIndex | null = null;
  void loadSources().then((index) => { sources = index; ui.refresh(); }).catch(() => { /* la page s'en passe */ });
  /** Direction à l'écran d'un élément hors champ : vers le milieu de sa pièce, ou de ses exemplaires. */
  function bearing(element: string): readonly [number, number] | null {
    const part = ark.parts.find((p) => p.element === element), placed = part?.placement(state);
    if (!part || !placed?.count) return null;
    const at = [0, 0, 0], view = convertPose(viewer.pose, part.frame, state.rotation), { right, up } = poseBasis(view);
    for (let i = 0; i < placed.count; i++) for (let k = 0; k < 3; k++) at[k] += placed.anchors[3 * i + k] / placed.count;
    const to = sub([at[0], at[1], at[2]], view.position);
    return [dot(to, right), -dot(to, up)];
  }
  const describe = (c: Counters): string => `${c.drawCalls} dessins, ${c.triangles} triangles`;
  const ui = createInterface({
    data: dataset, root, qualities, start: stepIndex, preferences: { pace, rhythm, auto, still, quality }, playback: autoplay, represented: new Set(ark.parts.map((p) => p.element)), bearing, sources: () => sources, info: () => ({ viewer: viewer.info, quality: viewer.quality, counters: describe(viewer.counters()) }),
    actions: {
      goToStep: chooseStep, goToPoint, recenter, fly, resume, toggleOpening, togglePlayback, engage: autoplay.pause, highlight: (element, picked) => viewer.highlight(element, picked),
      setPace(choice: Pace) { memory.set(PACE_KEY, choice); player.pace = settings.paces[choice]; },
      setRhythm(choice: Pace) { memory.set(RHYTHM_KEY, choice); waits = waitsAt(choice); },
      setAuto(choice: boolean) { auto = choice; memory.set(AUTO_KEY, choice ? 'oui' : 'non'); if (choice) autoplay.play(); else autoplay.pause(); },
      setStill(choice: boolean) { memory.set(STILL_KEY, choice ? 'reduites' : 'normales'); reduce(choice); },
      setQuality(choice) { memory.set(QUALITY_KEY, choice); applyQuality(choice); },
    },
  });
  const view = createViewControls(canvas, CLICK_SLACK, () => !driven && (!flight || flying === 'stroll'), () => inHabitat());
  /** La caméra est dans le monde intérieur. */
  const inHabitat = (): boolean => ark.region(convertFrame(viewer.pose.position, viewer.pose.frame, 'body', state.rotation)) === 'habitat';
  const shownNow = (progress: number, veil: number, adjusted = false): Shown => {
    const { place } = player;
    return { mode: flight ? flying : place.kind === 'point' ? 'point' : 'tour', step: stepIndex, point: place.kind === 'point' ? place.id : null, progress, veil, adjusted, date: state.date, open: (opening?.to ?? state.opening.width) > 0, speed: flight?.speed ?? 0, inside: inHabitat() };
  };

  // ─── Boucle ───────────────────────────────────────────────────────────────────────────────────────────────────
  function advance(seconds: number): void {
    if (ui.glide(seconds)) viewer.setInsets({ ...ui.insets });
    if (flight) {
      state = ark.advanceRotation(state, seconds);
      if (opening) {
        opening.time += seconds;
        state = { ...state, opening: { ...state.opening, width: opening.from + (opening.to - opening.from) * smoothstep(0, OPENING_TIME, opening.time) } };
        if (opening.time >= OPENING_TIME) opening = null;
      }
      viewer.setPose(flight.update(seconds, steer(seconds), state)); viewer.setState(state);
      ui.update(shownNow(1, 0));
      return;
    }
    const input = view.read(seconds);
    if (input.yaw !== 0 || input.pitch !== 0 || input.zoom !== 0 || input.panX !== 0 || input.panY !== 0 || input.lookYaw !== 0 || input.lookPitch !== 0) { forget(); autoplay.pause(); player.orbit(input); }
    const frame = player.update(seconds);
    state = frame.state;
    viewer.setPose(frame.pose); viewer.setState(state);
    if (player.place.kind === 'step' && autoplay.update(seconds, { step: stepIndex, arrived: !player.moving && !player.halted, reading: ui.reading, wait: waits[ui.language.current][stepIndex] })) goToStep(stepIndex + 1);
    ui.update(shownNow(frame.progress, frame.veil, frame.adjusted));
  }
  let request = 0, last = 0;
  function tick(now: number): void {
    const interval = last ? now - last : 0;
    last = now;
    advance(Math.min(interval, 100) / 1000);
    viewer.render(now / 1000);
    ui.place(viewer);
    if (interval) onFrame?.(interval, flight !== null || player.moving || player.adjusting);
    request = requestAnimationFrame(tick);
  }
  /** Les outils prennent la main : la boucle s'arrête, et ne reprend qu'au rechargement de la page. */
  function drive(): void { driven = true; closeLoadingScreen(document.querySelector<HTMLElement>('#loading'), true); viewer.setSeam({ edge: 0, under: 0 }); autoplay.pause(); cancelAnimationFrame(request); endFlight(); }

  // ─── Écran, adresse, clavier, pointeur ────────────────────────────────────────────────────────────────────────
  const resize = (): void => { viewer.resize(root.clientWidth, root.clientHeight, window.devicePixelRatio); if (!driven) viewer.setInsets({ ...ui.insets }); };
  const observer = new ResizeObserver(resize);
  observer.observe(root); resize();

  /** Moins d'animations : des fondus au lieu de trajets, et pas de lecture automatique d'office. */
  function reduce(on: boolean): void { still = on; player.still = on; if (on) autoplay.pause(); }
  asked.addEventListener('change', () => { if (memory.get(STILL_KEY) === null) reduce(asked.matches); }, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) autoplay.pause(); }, { signal });

  window.addEventListener('hashchange', () => { const i = addressed(); if (i >= 0 && i !== stepIndex) chooseStep(i); }, { signal });

  window.addEventListener('keydown', (event) => {
    if (driven || event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof Element && event.target.closest('input:not([type=radio]), select, textarea'))) return;
    const inChoice = event.target instanceof Element && event.target.closest('input') !== null;
    const act = (action: () => void): void => { event.preventDefault(); action(); };
    if (event.code === 'Escape') { if (ui.close()) event.preventDefault(); else if (flight || player.place.kind === 'point') act(resume); return; }
    const letter = event.key.toLowerCase();
    if (!event.repeat && !event.shiftKey) {
      if (letter === 'v') return act(flight ? resume : () => { ui.close(); fly('stroll'); });
      if (letter === 'l') return act(() => ui.toggleMenu('places'));
      if (letter === 'i') return act(ui.toggleAbout);
      if (letter === 'e') return act(ui.toggleLabels);
      if (letter === 'h') return act(ui.toggleClear);
      if (letter === 'p') return act(ui.togglePanel);
      if (letter === 'f') return act(ui.toggleFull);
      if (letter === 'o' && flight) return act(toggleOpening);
    }
    if (flight || event.repeat || inChoice) return;
    if (event.code === 'Space' && !(event.target instanceof Element && event.target.closest('button, a, summary'))) return act(togglePlayback);
    if (letter === 'r') return act(recenter);
    if (event.shiftKey) return; // tourner autour du sujet : view-controls.ts
    if (event.code === 'ArrowRight' || event.code === 'PageDown') return act(() => chooseStep(stepIndex + 1));
    if (event.code === 'ArrowLeft' || event.code === 'PageUp') return act(() => chooseStep(stepIndex - 1));
    if (event.code === 'Home') return act(() => chooseStep(0));
    if (event.code === 'End') return act(() => chooseStep(steps.length - 1));
  }, { signal });

  let pressed: readonly [number, number] | null = null, clicked = 0;
  const local = (event: PointerEvent): readonly [number, number] => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
  /** Cherche ce que désigne le pointeur ; une réponse en retard sur un nouveau mouvement est oubliée. */
  async function designate(x: number, y: number, open: boolean): Promise<void> {
    const mine = ++turn, result = await viewer.pick(x, y);
    if (mine !== turn) return;
    if (open && result) { forget(); ui.openElement(result.element, result); return; }
    if (open) ui.dismiss();
    // Un fond (l'océan, le sol vu de loin) ne s'annonce pas sous le pointeur ; un clic l'ouvre.
    ui.point(result && isPointable(dataset.content.elements[result.element], result.distance) ? result : null, x, y);
  }
  // Le survol se cherche en continu, une demande à la fois, et garde la dernière réponse en attendant la suivante : l'éteindre à chaque
  // mouvement, puis attendre l'immobilité du pointeur, le faisait clignoter.
  async function seek(): Promise<void> {
    seeking = true;
    try {
      while (sought) {
        const [x, y] = sought;
        sought = null;
        await designate(x, y, false);
        await new Promise((resolve) => { setTimeout(resolve, HOVER_DELAY); });
      }
    } finally { seeking = false; }
  }
  canvas.addEventListener('pointermove', (event) => {
    if (driven || event.buttons || event.pointerType === 'touch' || ui.clear) return;
    const [x, y] = local(event);
    sought = [x, y]; ui.track(x, y);
    if (!seeking) void seek();
  }, { signal });
  canvas.addEventListener('pointerleave', forget, { signal });
  canvas.addEventListener('pointerdown', (event) => { clearTimeout(clicked); pressed = local(event); }, { signal });
  canvas.addEventListener('pointerup', (event) => {
    const [x, y] = local(event), from = pressed;
    pressed = null;
    if (!driven && from && ((flight && flying === 'ship') || !view.dragged) && event.button === 0 && Math.hypot(x - from[0], y - from[1]) < CLICK_SLACK) {
      if (player.frame().adjusted && !flight) clicked = window.setTimeout(() => void designate(x, y, true), DOUBLE_CLICK); else void designate(x, y, true);
    }
  }, { signal });

  canvas.addEventListener('dblclick', () => {
    if (driven || flight || !player.frame().adjusted) return;
    clearTimeout(clicked);
    recenter();
  }, { signal });

  // ─── Crochets du banc ─────────────────────────────────────────────────────────────────────────────────────────
  function present(frame: TourFrame): void {
    stepIndex = steps.findIndex((s) => s.id === frame.step); state = frame.state;
    viewer.setPose(frame.pose); viewer.setState(frame.state);
    ui.update({ mode: 'tour', step: stepIndex, point: null, progress: frame.progress, date: state.date, open: state.opening.width > 0, speed: 0, veil: 0, adjusted: false, inside: ark.region(convertFrame(frame.pose.position, frame.pose.frame, 'body', state.rotation)) === 'habitat' });
  }
  async function drawStill(time: number): Promise<void> { await viewer.settle(); viewer.render(time); ui.place(viewer); }
  /** Sans habillage, la zone libre est tout l'écran : le banc mesure et compare les mêmes images qu'avant lui. */
  const BARE = { left: 0, top: 0, right: 0, bottom: 0 };
  // `capturer --sans-interface` marque le canevas et masque le reste de la page : l'image se recadre aussitôt.
  let bare = false;
  const isolation = new MutationObserver(() => { bare = true; viewer.setInsets(BARE); viewer.render(0); });
  isolation.observe(canvas, { attributes: true, attributeFilter: ['data-arche-capture'] });
  const arrival = (id: string): number => {
    const step = timeline.steps.find((s) => s.id === id);
    if (!step) throw new Error(`étape inconnue : ${id}`);
    return step.time;
  };
  function play(from: number, to: number): Promise<BenchResult> {
    drive(); viewer.setInsets(BARE);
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
    async seek(time: number) { drive(); viewer.setInsets(BARE); present(timeline.at(time)); await drawStill(time); },
    async showStep(id: string) { const time = arrival(id); drive(); viewer.setInsets(bare ? BARE : { ...ui.insets }); present(timeline.at(time)); await drawStill(time); },
    async show(pose: Pose, next: ArkState) { drive(); viewer.setInsets(BARE); state = next; viewer.setPose(pose); viewer.setState(next); await drawStill(0); },
    setQuality: (level: QualityLevel) => viewer.setQuality(level),
  } satisfies Partial<ArkHooks>);

  // Première image, puis la boucle.
  await viewer.ready;
  viewer.setSeam(ui.seam);
  hooks.info = viewer.info;
  viewer.setInsets({ ...ui.insets });
  advance(0);
  await viewer.settle();
  viewer.render(0);
  const notice = document.querySelector<HTMLElement>('#loading');
  closeLoadingScreen(notice);
  performance.mark('arche:pret');
  root.dataset['ready'] = '';
  request = requestAnimationFrame(tick);
  hooks.status = 'ready';

  return { hooks, dispose() { stop.abort(); view.dispose(); isolation.disconnect(); drive(); observer.disconnect(); ui.dispose(); viewer.dispose(); } };
}
