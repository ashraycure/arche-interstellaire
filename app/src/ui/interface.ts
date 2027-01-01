// Habillage : panneau de l'étape, frise, menu, réglages, fiche, étiquettes, vue dégagée. Il affiche et transmet ; il ne décide de rien.
import type { ChromeInsets, PickResult, QualityLevel, Seam, Viewer, ViewerInfo } from '../app/contracts.ts';
import type { Dataset, SourceIndex } from '../data/index.ts';
import { PACES, type Pace, type PlaybackView } from '../tour/index.ts';
import { h, setText } from './dom.ts';
import { formatFigure, formatter, formatYear } from './format.ts';
import { icon, type IconName } from './icons.ts';
import { createInsetGlide, createSeam, insetsFor, type ChromeSize } from './insets.ts';
import { createLabels, type Zone } from './labels.ts';
import { createLanguage, memory, typeset, type LanguageControl } from './language.ts';
import { buildSheet, elementName, familyName } from './sheet.ts';
import { buildSources } from './sources.ts';
import { createWindow } from './window.ts';
import { markOf, splitText } from './words.ts';

export type QualityChoice = QualityLevel | 'auto';
/** `stroll` : se déplacer ; `ship` : piloter un vaisseau. */
export type FlightKind = 'stroll' | 'ship';
export type MenuKind = 'places' | 'flight' | 'settings';
/** Ce que le visiteur peut demander. */
export interface Actions {
  goToStep(index: number): void;
  goToPoint(id: string): void;
  /** Revenir au cadrage de la vue. */
  recenter(): void;
  fly(kind: FlightKind): void;
  /** Revenir à l'étape quittée, depuis un lieu ou le vol libre. */
  resume(): void;
  toggleOpening(): void;
  /** Lecture automatique : lancer ou mettre en pause. */
  togglePlayback(): void;
  /** Le visiteur ouvre un menu ou une fiche : il prend la main. */
  engage(): void;
  setPace(pace: Pace): void;
  setRhythm(rhythm: Pace): void;
  /** Lecture automatique à l'ouverture, et après « Suivant ». */
  setAuto(auto: boolean): void;
  setStill(still: boolean): void;
  setQuality(choice: QualityChoice): void;
  /** Mettre un élément en avant dans l'image. */
  /** `picked` : le seul exemplaire à montrer, et non tout l'élément. */
  highlight(element: string | null, picked?: PickResult | null): void;
}
/** Réglages du visiteur, tels qu'au départ. */
export interface Preferences { readonly pace: Pace; readonly rhythm: Pace; readonly auto: boolean; readonly still: boolean; readonly quality: QualityChoice }
/** Ce que l'habillage montre à un instant. */
export interface Shown {
  readonly mode: 'tour' | 'point' | FlightKind;
  readonly step: number;
  readonly point: string | null;
  /** 1 une fois arrivé. */
  readonly progress: number;
  readonly date: number;
  readonly open: boolean;
  /** m/s, en vol libre. */
  readonly speed: number;
  readonly veil: number;
  /** Le visiteur a déplacé la caméra : proposer de revenir au cadrage. */
  readonly adjusted: boolean;
  /** La caméra est dans le monde intérieur : l'image passe sous le panneau. */
  readonly inside: boolean;
}

export interface InterfaceOptions {
  readonly data: Dataset;
  /** Élément de la page qui contient le canevas. */
  readonly root: HTMLElement;
  readonly actions: Actions;
  /** Choix de qualité proposés ; `auto` n'apparaît que si l'assemblage sait le faire. */
  readonly qualities: readonly QualityChoice[];
  /** Étape sur laquelle s'ouvre la page. */
  readonly start: number;
  readonly preferences: Preferences;
  /** État de la lecture automatique, relu à chaque image. */
  readonly playback: PlaybackView;
  /** Éléments qui ont une pièce dans l'image : on peut les situer et les mettre en avant. */
  readonly represented: ReadonlySet<string>;
  /** Direction à l'écran d'un élément hors champ : x vers la droite, y vers le bas. */
  readonly bearing: (element: string) => readonly [number, number] | null;
  /** Sources par étape et par élément ; rien tant qu'elles ne sont pas chargées. */
  readonly sources: () => SourceIndex | null;
  readonly info: () => { readonly viewer: ViewerInfo; readonly quality: QualityLevel; readonly counters: string };
}
export interface Interface {
  readonly language: LanguageControl;
  /** Marges occupées à cet instant ; toujours le même objet. */
  readonly insets: ChromeInsets;
  /** Couture entre le panneau et l'image à cet instant ; toujours le même objet. */
  readonly seam: Seam;
  update(shown: Shown): void;
  /** Fait glisser les marges et avancer la couture ; vrai tant que les marges bougent. */
  glide(seconds: number): boolean;
  /** Après chaque image : étiquettes et trait de la fiche. */
  place(viewer: Viewer): void;
  /** Le pointeur bouge : le nom de la pièce le suit. */
  track(x: number, y: number): void;
  /** Les sources viennent d'arriver. */
  refresh(): void;
  /** L'habillage est masqué : le survol ne montre rien. */
  readonly clear: boolean;
  /** Ce que le pointeur désigne ; `null` : rien. */
  point(result: PickResult | null, x: number, y: number): void;
  /** `picked` : ce que le visiteur a cliqué, seul montré dans l'image. */
  openElement(id: string, picked?: PickResult | null): void;
  /** Le visiteur lit le texte de l'étape : pointeur posé dessus, ou clavier dedans. */
  readonly reading: boolean;
  /** Ferme ce qui est ouvert par-dessus (menu, fiche, à propos), ou quitte la vue dégagée ; `false` s'il n'y avait rien. */
  close(): boolean;
  /** Un clic ailleurs que sur une pièce referme la fiche ouverte ; sans fiche, ne fait rien. */
  dismiss(): void;
  toggleMenu(kind: MenuKind): void;
  toggleAbout(): void;
  toggleLabels(): void;
  toggleClear(): void;
  togglePanel(): void;
  toggleFull(): void;
  dispose(): void;
}

const LABELS_KEY = 'arche.etiquettes', PANEL_KEY = 'arche.panneau';
/** Patience avant d'éteindre ce qui n'est plus survolé (ms) : passer d'une ligne à l'autre d'un mot, ou d'un triangle à l'autre d'une pièce, ne fait pas clignoter. */
const LINGER = 180;
/** Crans du remplissage d'une étape. */
const FINE = 400;

export function createInterface({ data, root, actions, qualities, start, preferences, playback, represented, bearing, sources, info }: InterfaceOptions): Interface {
  const { steps, chapters, pointsOfInterest: points, interface: texts } = data.content, parents = new Map(data.nomenclature.map((e) => [e.id, e.parent]));
  const language = createLanguage(texts), { t, of } = language, stop = new AbortController(), { signal } = stop;
  const chosen = { ...preferences };
  let shown: Shown = { mode: 'tour', step: start, point: null, progress: 1, date: 0, open: false, speed: 0, veil: 0, adjusted: false, inside: false };
  let menu: MenuKind | null = null, opener: HTMLElement | null = null, sheet: string | null = null, about = false, reader = false, drawn = '', letters = '';
  let collapsed = memory.get(PANEL_KEY) === 'replie', clear = false, named = memory.get(LABELS_KEY) === 'oui', hot: string | null = null;

  /** Élément à situer dans l'image pour en montrer un autre : lui-même, ou la première de ses parties qui a une pièce. */
  const anchors = new Map<string, string | null>();
  function anchorOf(id: string): string | null {
    if (!anchors.has(id)) anchors.set(id, represented.has(id) ? id : [...represented].find((other) => { for (let p = parents.get(other); p; p = parents.get(p)) if (p === id) return true; return false; }) ?? null);
    return anchors.get(id) ?? null;
  }

  // ─── Charpente ────────────────────────────────────────────────────────────────────────────────────────────────
  const veil = h('div', { class: 'veil', 'aria-hidden': 'true' });
  const button = (content: string | Node | readonly (string | Node)[], action: () => void, attributes: Record<string, string | boolean> = {}): HTMLButtonElement =>
    h('button', { type: 'button', onclick: action, ...attributes }, ...(Array.isArray(content) ? content as (string | Node)[] : [content as string | Node]));
  const inner = h('div', { class: 'inner' }), card = h('section', { class: 'card block corners', 'aria-live': 'polite' }, inner), figures = h('dl', { class: 'figures block' });
  const strip = h('div', { class: 'strip', 'aria-hidden': 'true' }), panel = h('div', { class: 'panel', id: 'panel' }, card, figures, strip);
  const fold = button([icon('fold'), icon('unfold')], togglePanel, { class: 'fold', 'aria-controls': 'panel', 'aria-keyshortcuts': 'P' });
  const top = h('nav', { class: 'menu block' }), drop = h('div', { class: 'drop block', id: 'menu', hidden: true });
  const bar = h('footer', { class: 'bar' }), progress = h('div', { class: 'progress', 'aria-hidden': 'true' });
  const recenter = button([icon('frame'), h('span')], () => actions.recenter(), { class: 'recenter block', hidden: true, 'aria-keyshortcuts': 'R' });
  const leave = button(icon('show'), toggleClear, { class: 'leave', 'aria-keyshortcuts': 'H' });
  const volet = h('aside', { class: 'reader block corners', 'aria-labelledby': 'reader-title', tabindex: '-1', hidden: true });
  const gestures = h('div', { class: 'gestures block', id: 'gestures', role: 'tooltip' }), hint = h('div', { class: 'hint' }, button(icon('mouse'), () => { hint.toggleAttribute('data-open'); }, { class: 'square', 'aria-describedby': 'gestures', 'data-tool': 'gestures' }), gestures);
  const pointer = h('div', { class: 'pointer', hidden: true, 'aria-hidden': 'true' }), announcement = h('p', { class: 'announcement', role: 'status' });
  const layer = h('div', { class: 'chrome' }), aboutBox = h('section', { class: 'about block corners', role: 'dialog', 'aria-labelledby': 'about-title', tabindex: '-1', hidden: true });
  const labels = createLabels(layer, hover, (id) => openElement(id), bearing), details = createWindow(layer, () => { close(); });
  labels.every = named;
  layer.append(panel, hint, recenter, top, drop, bar, volet, aboutBox, pointer, progress, leave, announcement);
  root.append(veil, layer);
  // Le bouton vit dans la colonne, à droite du nom ; replié, en tête de la bande.
  root.querySelector('.masthead')?.append(fold);

  // ─── Cotes et marges ──────────────────────────────────────────────────────────────────────────────────────────
  let size: ChromeSize, width = 0, height = 0;
  const zone = { left: 0, top: 0, right: 0, bottom: 0 };
  function measure(): ChromeSize {
    const style = getComputedStyle(root), px = (name: string): number => parseFloat(style.getPropertyValue(name)) || 0;
    width = root.clientWidth; height = root.clientHeight;
    return { panel: px('--panel'), strip: px('--strip'), bar: px('--bar'), reader: px('--reader') };
  }
  size = measure();
  const seam = createSeam(), margins = createInsetGlide(insetsFor(size, { collapsed, clear, reading: reader }));
  /** Zone que l'habillage laisse libre, pour les étiquettes et la fiche : celle où l'on arrive, pas celle d'un glissement en cours. */
  function aim(still = false): void {
    const next = insetsFor(size, { collapsed, clear, reading: reader });
    margins.aim(next, still || chosen.still);
    zone.left = next.left; zone.right = width - next.right; zone.top = 56; zone.bottom = height - next.bottom;
  }
  aim(true);
  const observer = new ResizeObserver(() => { size = measure(); aim(true); tieSheet(); placeMenu(); });
  observer.observe(root);

  // ─── Mot, étiquette et pièce : mis en avant ensemble ──────────────────────────────────────────────────────────
  let leaving = 0;
  /** Ce qui est sous le pointeur dans l'image, et ce que le visiteur y a cliqué pour ouvrir la fiche. */
  let pointed: PickResult | null = null, opened: PickResult | null = null;
  /** Mot du texte qui nomme ce que le pointeur désigne, s'il y en a un. */
  let pointedLink: string | null = null;
  /** Survol d'un mot, d'une étiquette ou d'une pièce : s'allume aussitôt, ne s'éteint qu'après un instant. */
  function hover(element: string | null): void {
    if (element === null) { leaving ||= window.setTimeout(() => { leaving = 0; setHot(null); }, LINGER); return; }
    clearTimeout(leaving); leaving = 0; setHot(element);
  }
  function setHot(element: string | null): void {
    if (element === hot) return;
    hot = element; labels.hot = element === sheet ? null : element;
    lightWords(element); lightUp();
  }
  function lightWords(element: string | null): void { for (const word of card.querySelectorAll<HTMLElement>('.word')) word.classList.toggle('hot', word.dataset['element'] === element); }
  /** Ce que l'image entoure : l'élément du mot survolé, sinon ce qui est sous le pointeur, sinon le sujet de la fiche ouverte. */
  function lightUp(): void {
    if (hot !== null) actions.highlight(anchorOf(hot));
    else if (pointed) actions.highlight(pointed.element, pointed);
    else actions.highlight(sheet === null ? null : anchorOf(sheet), opened);
  }
  function linkedText(text: string): (Node | string)[] {
    return splitText(text, steps[shown.step].links, language.current).map(({ text: raw, element }) => {
      const part = typeset(raw, language.current);
      if (element === null) return part;
      // Une portion de texte, pas un bouton : elle doit se couper en fin de ligne comme le reste de la phrase.
      const word = h('span', { class: 'word', role: 'button', tabindex: '0', 'data-element': element, 'data-tool': `word-${element}`, onclick: () => openElement(element) }, part);
      word.addEventListener('keydown', (event) => { if (event.code !== 'Enter' && event.code !== 'Space') return; event.preventDefault(); event.stopPropagation(); openElement(element); });
      for (const type of ['pointerenter', 'focus'] as const) word.addEventListener(type, () => hover(element));
      for (const type of ['pointerleave', 'blur'] as const) word.addEventListener(type, () => hover(null));
      return word;
    });
  }

  // ─── Panneau : étape, lieu ou commandes du vol ────────────────────────────────────────────────────────────────
  const year = h('span', { class: 'year' }), speed = h('output', { class: 'speed' });
  const more = (id: string | null): HTMLElement | null => (id ? button([t('en_savoir_plus'), icon('arrow')], () => openElement(id), { class: 'plain more', 'data-tool': 'more' }) : null);
  const back = (): HTMLElement => button([icon('left'), t('reprendre')], () => actions.resume(), { class: 'framed', 'data-tool': 'resume' });
  const heading = (over: readonly (Node | string)[], title: string): Node[] => [h('div', { class: 'over' }, ...over), h('h2', {}, title), h('hr', { class: 'rule' })];
  const two = (n: number): string => String(n).padStart(2, '0');

  const figureCells = (): HTMLElement[] => steps[shown.step].figures.map((figure) => { const [number, unit] = formatFigure(figure, data.parameters, language.current); return h('div', {}, h('dd', {}, h('span', {}, number), unit ? ' ' : null, unit ? h('small', {}, unit) : null), h('dt', {}, of(figure.name))); });
  function drawCard(): void {
    const step = steps[shown.step], chapter = chapters.find((c) => c.id === step.chapter), point = shown.mode === 'point' ? points.find((p) => p.id === shown.point) : null;
    clearTimeout(leaving); leaving = 0; hot = null; lightUp();
    card.dataset['mode'] = shown.mode;
    let title = of(step.title), numbers: Node[] = [];
    if (shown.mode === 'stroll' || shown.mode === 'ship') {
      const keys = shown.mode === 'stroll' ? ['tourner', 'deplacer', 'avancer', 'clavier', 'ouvrir', 'quitter'] as const : ['avancer', 'monter', 'regarder', 'vitesse', 'ouvrir', 'quitter'] as const, prefix = shown.mode === 'stroll' ? 'deplacement' : 'vol';
      title = t(shown.mode === 'stroll' ? 'vol.se_deplacer' : 'vol.piloter');
      inner.replaceChildren(...heading([h('span', {}, t('vol')), speed], title),
        h('dl', { class: 'keys' }, ...keys.map((name) => h('div', {}, h('dt', {}, t(`${prefix}.touche.${name}`, { lettres: letters || t('vol.lettres') })), h('dd', {}, t(name === 'ouvrir' && shown.open ? 'vol.refermer' : `${prefix}.${name}`))))),
        h('div', { class: 'actions' }, back(), button(t(shown.open ? 'vol.refermer' : 'vol.ouvrir'), () => actions.toggleOpening(), { class: 'framed', 'data-tool': 'opening' })));
    } else if (point) {
      const text = point.summary ?? data.content.elements[point.element]?.summary;
      title = of(point.name);
      inner.replaceChildren(...heading([h('span', {}, `${t('lieu')} · ${t(point.zone === 'outside' ? 'lieux.dehors' : 'lieux.dedans')}`)], title),
        ...(text ? [h('p', { class: 'body' }, of(text))] : []), ...[more(point.element)].filter((n) => n !== null), h('div', { class: 'actions' }, back()));
    } else {
      const number = h('span', { class: 'number' }, two(shown.step + 1), h('small', {}, ` / ${two(steps.length)}`));
      inner.replaceChildren(...heading([h('span', {}, chapter ? of(chapter.title) : '', year), number], title), h('p', { class: 'body' }, ...linkedText(step.text[language.current])), button([t('en_savoir_plus'), icon('arrow')], toggleReader, { class: 'plain more', 'data-tool': 'more', 'aria-expanded': String(reader) }));
      numbers = figureCells();
    }
    inner.scrollTop = 0;
    figures.replaceChildren(...numbers); figures.hidden = numbers.length === 0;
    strip.replaceChildren(h('span', { class: 'number' }, shown.mode === 'tour' ? two(shown.step + 1) : ''), h('span', { class: 'title' }, title));
    // L'élément de l'étape d'abord : il garde son étiquette quand la place manque.
    labels.set(shown.mode === 'tour' ? [...step.links].sort((a, b) => Number(b.element === step.element) - Number(a.element === step.element)).flatMap(({ element }) => { const anchor = anchorOf(element); return anchor ? [{ element, anchor, name: elementName(data, language, element) }] : []; }) : []);
  }
  function drawFold(): void {
    const name = t(collapsed ? 'panneau.ouvrir' : 'panneau.replier');
    fold.setAttribute('aria-label', name); fold.title = `${name} (P)`; fold.setAttribute('aria-expanded', String(!collapsed));
    root.toggleAttribute('data-collapsed', collapsed); card.inert = collapsed; figures.inert = collapsed;
  }
  function togglePanel(): void { collapsed = !collapsed; memory.set(PANEL_KEY, collapsed ? 'replie' : 'ouvert'); drawFold(); aim(); tieSheet(); }

  // ─── Frise ────────────────────────────────────────────────────────────────────────────────────────────────────
  // Construite une fois par langue : au départ d'une transition, l'image n'attend que quelques classes à changer.
  let marks: { readonly previous: HTMLButtonElement; readonly play: HTMLButtonElement; readonly next: HTMLButtonElement; readonly pace: HTMLButtonElement; readonly left: HTMLElement; readonly ticks: readonly HTMLButtonElement[]; readonly chapters: readonly (readonly [HTMLElement, string])[] } | null = null;
  // Remplissage de l'étape en cours, sur la frise et sur la ligne de la vue dégagée.
  const gauge = h('i', { class: 'gauge' }), thin = h('i', { class: 'gauge' });
  function drawBar(): void {
    const tool = (name: IconName, key: string, action: () => void, keys: string, more = ''): HTMLButtonElement => button(icon(name), action, { class: `square ${more}`, 'aria-label': t(key), title: `${t(key)} (${keys})`, 'data-tool': key });
    const ticks = steps.map((step, i) => button(h('i'), () => actions.goToStep(i), { class: 'tick', 'aria-label': `${i + 1}. ${of(step.title)}`, 'data-tip': of(step.title), 'data-tool': `step-${i}` }));
    const items = chapters.map((chapter): readonly [HTMLElement, string] => {
      const own = ticks.filter((_, i) => steps[i].chapter === chapter.id);
      return [h('li', { style: `flex-grow: ${own.length}` }, h('span', { class: 'chapter' }, of(chapter.title)), h('ol', {}, ...own.map((tick) => h('li', {}, tick)))), chapter.id];
    });
    marks = {
      previous: tool('left', 'precedent', () => actions.goToStep(shown.step - 1), '←'), next: tool('right', 'suivant', () => actions.goToStep(shown.step + 1), '→'),
      play: button([icon('play'), icon('pause')], () => actions.togglePlayback(), { class: 'square play', 'aria-keyshortcuts': 'Space', 'data-tool': 'play' }),
      pace: button('', () => setPace(PACES[(PACES.indexOf(chosen.pace) + 1) % PACES.length]), { class: 'square pace', 'data-tool': 'pace' }), left: h('span', { class: 'left' }), ticks, chapters: items,
    };
    bar.replaceChildren(h('div', { class: 'transport', role: 'group', 'aria-label': t('lecture') }, marks.previous, marks.play, marks.next),
      h('nav', { class: 'timeline', 'aria-label': t('frise') }, h('ol', { class: 'chapters' }, ...items.map(([item]) => item))), marks.left, marks.pace);
    progress.replaceChildren(...steps.map(() => h('i')));
    told = ''; counted = -1; markBar(); drawPace();
  }
  function markBar(): void {
    if (!marks) return;
    const here = shown.step;
    marks.previous.disabled = here <= 0; marks.next.disabled = here >= steps.length - 1;
    marks.ticks.forEach((tick, i) => { const mark = markOf(i, here); tick.classList.toggle('past', mark === 'past'); if (mark === 'now') tick.setAttribute('aria-current', 'step'); else tick.removeAttribute('aria-current'); progress.children[i].className = mark; });
    for (const [item, chapter] of marks.chapters) item.classList.toggle('current', chapter === steps[here].chapter);
    marks.ticks[here].append(gauge); progress.children[here].append(thin);
  }
  function drawPace(): void {
    if (!marks) return;
    marks.pace.textContent = t(`vitesse.signe.${chosen.pace}`);
    marks.pace.title = `${t('vitesse')} : ${t(`vitesse.${chosen.pace}`)}`; marks.pace.setAttribute('aria-label', marks.pace.title);
  }
  function setPace(pace: Pace): void { chosen.pace = pace; actions.setPace(pace); drawPace(); if (menu === 'settings') drawMenu(); }

  // ─── Lecture automatique ──────────────────────────────────────────────────────────────────────────────────────
  let over = false, told = '', counted = -1, filled = -1;
  card.addEventListener('pointerenter', (event) => { over = event.pointerType === 'mouse'; });
  card.addEventListener('pointerleave', () => { over = false; });
  function showPlayback(): void {
    if (!marks) return;
    const { playing, waiting, held, ended, wait, spent } = playback, said = playing ? 'lecture.en_cours' : ended ? 'lecture.finie' : 'lecture.en_pause';
    if (said !== told) {
      // Rien à annoncer au chargement : seulement les changements.
      if (told) setText(announcement, t(said));
      told = said; counted = -1; bar.toggleAttribute('data-playing', playing);
      const name = t(playing ? 'lecture.pause' : ended ? 'lecture.revoir' : 'lecture.lancer');
      marks.play.setAttribute('aria-label', name); marks.play.title = `${name} (${t('clavier.touche.lecture')})`;
    }
    // Le texte ne change qu'une fois par seconde, pour ne rien écrire à chaque image.
    const left = !playing ? -2 : waiting ? held ? -3 : Math.ceil(wait - spent) : -4;
    if (left !== counted) { counted = left; setText(marks.left, left === -2 ? t(ended ? 'lecture.fin' : 'lecture.pause_etat') : left === -3 ? t('lecture.retenue') : left === -4 ? t('lecture.trajet') : t('lecture.suite', { secondes: left })); }
    // Le trait ne se remplit que dans un sens. On n'écrit que lorsqu'il gagne au moins une fraction de pixel.
    const part = playback.step === shown.step ? Math.floor(playback.filled * FINE) / FINE : 0;
    if (part !== filled) { filled = part; gauge.style.transform = thin.style.transform = `scaleX(${part})`; }
  }

  // ─── Menu ─────────────────────────────────────────────────────────────────────────────────────────────────────
  function drawTop(): void {
    const { mode } = shown, here = (on: boolean): Record<string, string | boolean> => (on ? { 'aria-current': 'true' } : {});
    const opens = (kind: MenuKind): Record<string, string | boolean> => ({ 'aria-expanded': String(menu === kind), 'aria-controls': 'menu', 'data-tool': `menu-${kind}` });
    const sign = (name: IconName, key: string, keys: string, action: () => void, on: boolean): HTMLButtonElement => button([icon(name), h('span', { class: 'word-wide' }, t(key))], action, { class: 'sign', 'aria-pressed': String(on), 'aria-label': t(key), 'data-tip': `${t(key)} (${keys})`, 'data-tool': key });
    top.setAttribute('aria-label', t('menu'));
    top.replaceChildren(
      h('div', { class: 'group', role: 'group', 'aria-label': t('menu.ou') },
        button(t('menu.parcours'), () => { close(); if (shown.mode !== 'tour') actions.resume(); }, { 'data-tool': 'menu-tour', ...here(mode === 'tour') }),
        button([t('menu.lieux'), icon('down')], () => toggleMenu('places'), { ...opens('places'), ...here(mode === 'point') }),
        button([t('menu.vol'), icon('down')], () => toggleMenu('flight'), { ...opens('flight'), ...here(mode === 'stroll' || mode === 'ship') })),
      h('div', { class: 'group signs', role: 'group', 'aria-label': t('menu.affichage') },
        sign('tag', 'etiquettes', 'E', toggleLabels, named), sign('clear', 'degagee', 'H', toggleClear, clear),
        ...(document.fullscreenEnabled ? [sign(document.fullscreenElement ? 'window' : 'full', 'plein_ecran', 'F', toggleFull, document.fullscreenElement !== null)] : [])),
      h('div', { class: 'group', role: 'group', 'aria-label': t('menu.reglages') }, button([icon('settings'), h('span', { class: 'settings-word' }, t('menu.reglages'))], () => toggleMenu('settings'), { ...opens('settings'), 'aria-label': t('menu.reglages') })),
    );
  }
  /** Un réglage : quelques choix côte à côte. Ce sont des boutons radio : les flèches du clavier y marchent seules. */
  function choice<T extends string>(name: string, label: string, options: readonly (readonly [T, string])[], value: T, action: (value: T) => void): HTMLElement {
    return h('div', { class: 'row', role: 'radiogroup', 'aria-labelledby': `setting-${name}` }, h('span', { id: `setting-${name}` }, label), h('div', { class: 'segments' }, ...options.map(([option, text]) => h('label', {},
      h('input', { type: 'radio', name: `setting-${name}`, value: option, checked: option === value, 'data-tool': `setting-${name}-${option}`, onchange: () => action(option) }), h('span', {}, text)))));
  }
  const yesNo = (): readonly (readonly ['oui' | 'non', string])[] => [['oui', t('oui')], ['non', t('non')]];
  const contents: Readonly<Record<MenuKind, () => Node[]>> = {
    places: () => (['outside', 'inside'] as const).map((area) => h('section', { class: 'places' }, h('h3', {}, t(area === 'outside' ? 'lieux.dehors' : 'lieux.dedans')),
      h('ul', {}, ...points.filter((p) => p.zone === area).map((p) => h('li', {}, button(of(p.name), () => { close(); actions.goToPoint(p.id); }, { 'data-tool': `place-${p.id}`, ...(shown.mode === 'point' && shown.point === p.id && { 'aria-current': 'location' }) })))))),
    flight: () => [
      ...([['stroll', 'move', 'vol.se_deplacer', 'vol.se_deplacer.aide', 'V'], ['ship', 'ship', 'vol.piloter', 'vol.piloter.aide', '']] as const).map(([kind, sign, name, help, key]) =>
        button([icon(sign), h('span', {}, h('strong', {}, t(name)), h('small', {}, t(help)))], () => { close(); actions.fly(kind); }, { class: 'option', 'data-tool': `fly-${kind}`, ...(key && { 'aria-keyshortcuts': key }), ...((shown.mode === kind || (kind === 'stroll' && shown.mode !== 'ship')) && { 'data-first': '' }), ...(shown.mode === kind && { 'aria-current': 'true' }) })),
      h('p', { class: 'note' }, t('vol.note')),
    ],
    settings: () => [
      choice('language', t('langue'), [['fr', 'Français'], ['en', 'English']], language.current, (v) => language.set(v)),
      choice('pace', t('vitesse'), PACES.map((p) => [p, t(`vitesse.${p}`)] as const), chosen.pace, setPace),
      choice('rhythm', t('rythme'), PACES.map((p) => [p, t(`rythme.${p}`)] as const), chosen.rhythm, (v) => { chosen.rhythm = v; actions.setRhythm(v); }),
      choice('auto', t('lecture'), yesNo(), chosen.auto ? 'oui' : 'non', (v) => { chosen.auto = v === 'oui'; actions.setAuto(chosen.auto); }),
      choice('quality', t('qualite'), qualities.map((q) => [q, t(`qualite.${q}`)] as const), chosen.quality, (v) => { chosen.quality = v; actions.setQuality(v); }),
      choice('still', t('moins_animations'), yesNo(), chosen.still ? 'oui' : 'non', (v) => { chosen.still = v === 'oui'; root.toggleAttribute('data-still', chosen.still); actions.setStill(chosen.still); }),
      button([t('a_propos.lien'), icon('arrow')], () => { toggleAbout(); }, { class: 'row link', 'data-tool': 'about' }),
    ],
  };
  function drawMenu(): void {
    drop.hidden = menu === null;
    if (!menu) return;
    const held = document.activeElement;
    drop.dataset['kind'] = menu; drop.replaceChildren(...contents[menu]());
    if (held && !held.isConnected) refocus(held);
    placeMenu();
  }
  function remember(): void { const { activeElement: held } = document; if (held instanceof HTMLElement && held !== document.body && !drop.contains(held)) opener = held; }
  /** Chaque menu s'ouvre sous son bouton, aligné sur lui, sans sortir de l'écran. */
  function placeMenu(): void {
    const from = menu && top.querySelector<HTMLElement>(`[data-tool="menu-${menu}"]`);
    if (!from) return;
    const outer = root.getBoundingClientRect(), box = from.getBoundingClientRect(), edge = outer.right - top.getBoundingClientRect().right;
    drop.style.left = `${Math.round(Math.max(edge, Math.min(box.left - outer.left, outer.width - edge - drop.offsetWidth)))}px`;
  }
  function toggleMenu(kind: MenuKind): void {
    if (menu === kind) { close(); return; }
    shut(); remember(); actions.engage();
    menu = kind; drawMenu(); drawTop(); placeMenu();
    (drop.querySelector<HTMLElement>('[aria-current], [data-first], input:checked') ?? drop.querySelector<HTMLElement>('button, input'))?.focus({ preventScroll: true });
  }

  // ─── Fiche, à propos ──────────────────────────────────────────────────────────────────────────────────────────
  let ties: string[] = [];
  const tied = [{ element: '', x: 0, y: 0, visible: false, occluded: false }];
  let unplaced = false;
  function drawSheet(): void {
    if (!sheet) return;
    const family = familyName(data, language, sheet);
    details.show(family ? `${t('element')} · ${family}` : t('element'), elementName(data, language, sheet), [...buildSheet(data, language, sheet), ...buildSources(sources(), sources()?.elements[sheet], language)], t('fermer'));
    unplaced = true;
  }
  /** La fenêtre se pose à l'image suivante, quand on sait où est la pièce. */
  function tieSheet(): void { if (sheet) unplaced = true; }
  function openElement(id: string, picked: PickResult | null = null): void {
    const again = sheet !== null;
    if (!again) { shut(); remember(); }
    actions.engage(); sheet = id; opened = picked; hot = null; pointed = null; lightWords(null); labels.hot = null; labels.muted = id; lightUp();
    const anchor = anchorOf(id); ties = anchor ? [anchor] : [];
    drawSheet();
    details.node.focus({ preventScroll: true });
  }
  /** « En savoir plus » : le détail de l'étape en cours, à droite ; l'image se recadre dans ce qui reste. */
  function drawReader(): void {
    if (!reader) return;
    const step = steps[shown.step], chapter = chapters.find((c) => c.id === step.chapter);
    const closing = button(icon('close'), () => { close(); }, { class: 'plain close', 'aria-label': t('fermer'), title: t('fermer'), 'aria-keyshortcuts': 'Escape' });
    volet.replaceChildren(h('header', { class: 'over' }, h('span', {}, `${chapter ? of(chapter.title) : ''} · ${shown.step + 1} / ${steps.length}`), closing), h('h2', { id: 'reader-title' }, of(step.title)), h('hr', { class: 'rule' }),
      h('div', { class: 'content' }, ...of(step.detail).split(/\n\s*\n/).map((part) => h('p', { class: 'body' }, part.trim())),
        ...(step.figures.length ? [h('dl', { class: 'values' }, ...step.figures.map((figure) => { const [number, unit] = formatFigure(figure, data.parameters, language.current); return h('div', {}, h('dt', { class: 'named' }, of(figure.name)), h('dd', {}, `${number}${unit ? `\u00a0${unit}` : ''}`)); }))] : []),
        ...buildSources(sources(), sources()?.etapes[step.id], language)));
  }
  function toggleReader(): void {
    if (reader) { close(); return; }
    shut(); remember(); actions.engage();
    reader = true; drawReader(); volet.hidden = false; root.toggleAttribute('data-reading', true); aim();
    card.querySelector('.more')?.setAttribute('aria-expanded', 'true');
    volet.focus({ preventScroll: true });
  }
  function toggleAbout(): void {
    if (about) { close(); return; }
    const from = opener;
    shut(); opener = from; if (!opener) remember();
    actions.engage(); about = true; root.toggleAttribute('data-about', true); drawAbout(); aboutBox.hidden = false; aboutBox.scrollTop = 0; aboutBox.focus({ preventScroll: true });
  }
  function drawAbout(): void {
    if (!about) return;
    const { viewer, quality, counters } = info(), list = (prefix: string, names: readonly string[]): HTMLElement => h('dl', { class: 'keys' }, ...names.map((k) => h('div', {}, h('dt', {}, t(`${prefix}.touche.${k}`)), h('dd', {}, t(`${prefix}.${k}`)))));
    const closing = button(icon('close'), () => { close(); }, { class: 'plain close', 'aria-label': t('fermer'), title: t('fermer'), 'aria-keyshortcuts': 'Escape' });
    const site = (key: string): HTMLElement => h('a', { href: t(`${key}.adresse`), target: '_blank', rel: 'noopener' }, t(key));
    aboutBox.replaceChildren(h('header', { class: 'over' }, h('span', {}, t('titre')), closing), h('h2', { id: 'about-title' }, t('a_propos')), h('hr', { class: 'rule' }),
      h('div', { class: 'content columns' },
        h('div', {}, h('p', { class: 'body lead' }, t('credit')), h('p', { class: 'body' }, t('a_propos.projet')), h('p', { class: 'body' }, site('fil')), h('p', { class: 'body' }, t('a_propos.choix')), h('p', { class: 'body' }, t('a_propos.lumiere')),
          h('h3', {}, t('credits')), h('p', { class: 'body' }, t('credits.composants')), h('p', { class: 'body' }, t('credits.etoiles')), h('p', { class: 'body' }, h('a', { href: 'licences.txt', target: '_blank', rel: 'noopener' }, t('credits.licences')))),
        h('div', {}, h('h3', {}, t('camera')), list('camera', ['tourner', 'deplacer', 'zoomer', 'regarder', 'recadrer']), h('h3', {}, t('dedans')), list('dedans', ['tourner', 'regarder']), h('h3', {}, t('clavier')), list('clavier', ['lecture', 'etapes', 'tourner', 'deplacer', 'regarder', 'zoomer', 'recadrer', 'vol', 'lieux', 'etiquettes', 'degagee', 'panneau', 'plein_ecran', 'fermer']),
          h('h3', {}, t('diagnostic')), h('p', { class: 'note' }, [`${viewer.engine} ${viewer.version}`, viewer.mode, viewer.adapter, t(`qualite.${quality}`), counters].filter(Boolean).join(' · ')))));
  }

  /** Referme tout ce qui est ouvert, sans toucher au clavier. */
  function shut(): boolean {
    const any = menu !== null || sheet !== null || about || reader;
    if (menu) { menu = null; drawMenu(); drawTop(); }
    if (sheet) { sheet = null; opened = null; labels.muted = null; lightUp(); details.hide(); }
    if (reader) { reader = false; volet.hidden = true; root.toggleAttribute('data-reading', false); card.querySelector('.more')?.setAttribute('aria-expanded', 'false'); aim(); }
    if (about) { about = false; aboutBox.hidden = true; root.toggleAttribute('data-about', false); }
    return any;
  }
  function close(): boolean {
    if (shut()) { if (opener) refocus(opener); else scene(); opener = null; return true; }
    if (clear) { toggleClear(); return true; }
    return false;
  }
  const scene = (): void => root.querySelector<HTMLElement>('#scene')?.focus({ preventScroll: true });
  // Un clic ailleurs referme le menu et la fenêtre « À propos ». La fiche se referme par un clic sur l'image hors de toute pièce (`dismiss`) : un glisser,
  // lui, la laisse ouverte, pour tourner autour de la pièce en la lisant.
  document.addEventListener('pointerdown', (event) => {
    if (!(event.target instanceof Node) || top.contains(event.target)) return;
    if (menu && !drop.contains(event.target)) { opener = null; shut(); } else if (about && !aboutBox.contains(event.target)) close();
  }, { signal });

  // ─── Affichage : étiquettes, vue dégagée, plein écran ─────────────────────────────────────────────────────────
  function toggleLabels(): void { named = !named; labels.every = named; memory.set(LABELS_KEY, named ? 'oui' : 'non'); drawTop(); setText(announcement, t(named ? 'etiquettes.oui' : 'etiquettes.non')); }
  /** Rien ne revient tant qu'on n'en sort pas : par le bouton du coin, H ou Échap. Ne restent que lui et la ligne de progression. */
  function toggleClear(): void {
    clear = !clear;
    if (clear) { shut(); clearTimeout(leaving); leaving = 0; setHot(null); if (layer.contains(document.activeElement) || fold === document.activeElement) scene(); }
    root.toggleAttribute('data-clear', clear);
    drawTop(); aim(); tieSheet(); setText(announcement, t(clear ? 'degagee.oui' : 'degagee.non'));
  }
  function toggleFull(): void { void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); }
  document.addEventListener('fullscreenchange', drawTop, { signal });

  /** Le dessin remplace les boutons : rendre la main à celui qui tenait le clavier. */
  function refocus(previous: Element): void {
    if (!(previous instanceof HTMLElement)) return;
    const { tool } = previous.dataset, same = previous.isConnected ? previous : tool ? layer.querySelector<HTMLElement>(`[data-tool="${CSS.escape(tool)}"]`) : null;
    if (same && !(same as HTMLButtonElement).disabled) same.focus({ preventScroll: true }); else scene();
  }

  /** Rappel des gestes, au survol de la souris dessinée dans le coin. */
  function drawGestures(): void {
    const mode = shown.mode === 'ship' ? null : shown.mode === 'stroll' ? 'deplacement' : 'camera';
    hint.hidden = mode === null;
    if (!mode) return;
    hint.firstElementChild?.setAttribute('aria-label', t('gestes'));
    gestures.replaceChildren(h('h3', {}, t('gestes')), h('dl', { class: 'keys' }, ...(mode === 'camera' ? ['tourner', 'deplacer', 'zoomer', 'regarder', 'recadrer'] : ['tourner', 'deplacer', 'avancer', 'clavier']).map((k) => { const from = mode === 'camera' && shown.inside && (k === 'tourner' || k === 'regarder') ? 'dedans' : mode; return h('div', {}, h('dt', {}, t(`${from}.touche.${k}`)), h('dd', {}, t(`${from}.${k}`))); })));
  }

  function draw(all = false): void {
    const key = `${shown.mode} ${shown.step} ${shown.point} ${shown.open && (shown.mode === 'stroll' || shown.mode === 'ship')} ${language.current} ${letters}`;
    if (key === drawn && !all) return;
    const moved = drawn !== '' && key.split(' ').slice(0, 3).join() !== drawn.split(' ').slice(0, 3).join(), held = document.activeElement;
    drawn = key;
    root.dataset['mode'] = shown.mode;
    // La fiche d'une pièce n'a plus de sens une fois parti ailleurs ; le détail, lui, suit l'étape.
    if (moved && (sheet || (reader && shown.mode !== 'tour'))) { shut(); opener = null; }
    drawTop(); drawCard(); drawFold();
    if (all || !marks) drawBar(); else markBar();
    drawReader(); drawGestures();
    if (all) {
      setText(recenter.lastElementChild as HTMLElement, t('recadrer')); recenter.title = `${t('recadrer')} (R)`;
      leave.setAttribute('aria-label', t('degagee.quitter')); leave.title = `${t('degagee.quitter')} (H)`;
      drawMenu(); drawSheet(); drawAbout();
    }
    if (held && !held.isConnected) refocus(held);
  }
  language.onChange(() => { draw(true); showPlayback(); });
  root.toggleAttribute('data-still', chosen.still);

  /** Le nom suit le pointeur, du côté où il ne couvre ni une étiquette, ni le bord. Sa largeur se lit quand il change. */
  let nameWidth = 0;
  function track(x: number, y: number): void {
    if (pointer.hidden) return;
    const right = x + 16, left = x - 16 - nameWidth, low = y + 20, high = y - 20 - 27;
    for (const [px, py] of [[right, low], [right, high], [left, low], [left, high]] as const) {
      if (px < zone.left || px + nameWidth > zone.right || py < zone.top || py + 27 > zone.bottom || labels.covers(px, py, nameWidth)) continue;
      pointer.style.transform = `translate(${px}px, ${py}px)`; return;
    }
    pointer.style.transform = `translate(${Math.min(right, width - nameWidth - 4)}px, ${Math.min(low, height - 40)}px)`;
  }

  // Lettres de la croix de pilotage selon le clavier réel, quand le navigateur le dit.
  const keyboard = (navigator as Navigator & { keyboard?: { getLayoutMap?(): Promise<ReadonlyMap<string, string>> } }).keyboard;
  void keyboard?.getLayoutMap?.().then((map) => { letters = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map((c) => (map.get(c) ?? '').toUpperCase()).join(' '); draw(); }).catch(() => {});
  draw(true);

  return {
    language, insets: margins.current, seam: seam.current, openElement, close, dismiss: () => { if (sheet !== null) close(); }, toggleMenu, toggleAbout, toggleLabels, toggleClear, togglePanel, toggleFull,
    get reading() { return shown.mode === 'tour' && (over || card.contains(document.activeElement)); },
    glide(seconds) { seam.update(seconds, shown.progress < 1, shown.inside, clear, chosen.still); return margins.update(seconds); },
    update(next) {
      shown = next;
      draw();
      showPlayback();
      if (root.hasAttribute('data-inside') !== shown.inside) { root.toggleAttribute('data-inside', shown.inside); drawGestures(); }
      const date = shown.mode === 'tour' && Math.floor(shown.date) > 0 ? t('annee', { annee: formatYear(shown.date, language.current) }) : '';
      setText(year, date);
      if (shown.mode === 'ship') setText(speed, t('vol.allure', { vitesse: formatter(language.current, { maximumSignificantDigits: 2 }).format(Math.round(shown.speed * 3.6)) }));
      else setText(speed, '');
      if (recenter.hidden === shown.adjusted) {
        // Le bouton va disparaître sous le clavier : rendre la main à la scène.
        if (!shown.adjusted && document.activeElement === recenter) scene();
        recenter.hidden = !shown.adjusted;
      }
      const opacity = shown.veil.toFixed(3);
      if (veil.style.opacity !== opacity) veil.style.opacity = opacity;
    },
    place(viewer) {
      labels.place(viewer, zone as Zone, shown.mode === 'tour' && shown.progress === 1, sheet ? details.box : null);
      // L'étiquette de la pièce vient de paraître : le nom au pointeur lui cède la place, au lieu d'écrire deux fois le même.
      if (pointed && pointedLink !== null && !pointer.hidden && labels.shows(pointedLink)) { labels.hot = pointedLink; pointer.hidden = true; }
      if (!sheet) return;
      if (ties.length) viewer.anchors(ties, tied);
      const at = ties.length && tied[0].visible && tied[0].x > zone.left && tied[0].x < zone.right && tied[0].y < zone.bottom ? tied[0] : null;
      if (unplaced) { unplaced = false; details.settle(at, zone); }
      details.tie(at);
    },
    get clear() { return clear; },
    refresh() { drawReader(); drawSheet(); },
    track,
    point(result, x, y) {
      if (!result) { hover(null); if (pointed) { pointed = null; pointedLink = null; pointer.hidden = true; if (hot === null) labels.hot = null; if (hot === null) { lightWords(null); lightUp(); } } return; }
      // Le mot du texte s'allume si c'est bien de cet élément qu'il parle, et non de l'ensemble dont il fait partie : la sphère n'est pas le mât.
      const linked = shown.mode === 'tour' ? steps[shown.step].links.find(({ element }) => element === result.element || anchorOf(element) === result.element)?.element ?? null : null;
      clearTimeout(leaving); leaving = 0; pointed = result; pointedLink = linked; setHot(null); lightWords(linked); lightUp();
      // Déjà nommé par son étiquette : on l'allume, au lieu d'écrire deux fois le même nom.
      const tagged = linked !== null && labels.shows(linked);
      labels.hot = tagged ? linked : null; pointer.hidden = tagged;
      if (!tagged) { const name = elementName(data, language, result.element); if (pointer.textContent !== name || nameWidth === 0) { setText(pointer, name); nameWidth = pointer.offsetWidth; } track(x, y); }
    },
    dispose() { stop.abort(); observer.disconnect(); clearTimeout(leaving); fold.remove(); layer.remove(); veil.remove(); },
  };
}
