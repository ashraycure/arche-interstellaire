// Interface par-dessus le canevas : étape, frise, lieux, fiches, vol libre, informations. Elle affiche et transmet ; elle ne décide de rien.
import type { PickResult, QualityLevel, ViewerInfo } from '../app/contracts.ts';
import type { Dataset } from '../data/index.ts';
import { h, setText } from './dom.ts';
import { formatter, formatYear } from './format.ts';
import { createLanguage, type LanguageControl } from './language.ts';
import { buildSheet, elementName } from './sheet.ts';

export type QualityChoice = QualityLevel | 'auto';
/** Ce que le visiteur peut demander. */
export interface Actions {
  goToStep(index: number): void;
  goToPoint(id: string): void;
  /** Entrer en vol libre, ou revenir à l'étape quittée. */
  toggleFlight(): void;
  toggleOpening(): void;
  setQuality(choice: QualityChoice): void;
}
/** Ce que l'interface montre à un instant. */
export interface Shown {
  readonly mode: 'tour' | 'point' | 'flight';
  readonly step: number;
  readonly point: string | null;
  /** 1 une fois arrivé. */
  readonly progress: number;
  readonly date: number;
  readonly open: boolean;
  /** m/s, en vol libre. */
  readonly speed: number;
  readonly veil: number;
}
type Drawer = { readonly kind: 'places' | 'info' } | { readonly kind: 'element'; readonly id: string } | null;

export interface InterfaceOptions {
  readonly data: Dataset;
  /** Élément de la page qui contient le canevas. */
  readonly root: HTMLElement;
  readonly actions: Actions;
  /** Choix de qualité proposés ; `auto` n'apparaît que si l'assemblage sait le faire. */
  readonly qualities: readonly QualityChoice[];
  readonly quality: QualityChoice;
  readonly info: () => { readonly viewer: ViewerInfo; readonly quality: QualityLevel; readonly counters: string };
}
export interface Interface {
  readonly language: LanguageControl;
  update(shown: Shown): void;
  /** Étiquette près du pointeur ; `null` la retire. */
  point(result: PickResult | null, x: number, y: number): void;
  openElement(id: string): void;
  /** Ferme le volet ouvert ; `false` s'il n'y en avait pas. */
  closeDrawer(): boolean;
  toggleDrawer(kind: 'places' | 'info'): void;
  dispose(): void;
}

export function createInterface({ data, root, actions, qualities, quality, info }: InterfaceOptions): Interface {
  const { steps, chapters, pointsOfInterest: points, interface: texts } = data.content;
  const language = createLanguage(texts), { t, of } = language;
  let shown: Shown = { mode: 'tour', step: 0, point: null, progress: 1, date: 0, open: false, speed: 0, veil: 0 }, drawer: Drawer = null, opener: HTMLElement | null = null, chosen = quality, drawn = '', framed = '', letters = '';

  const veil = h('div', { class: 'veil', 'aria-hidden': 'true' }), label = h('div', { class: 'label', hidden: true, 'aria-hidden': 'true' });
  const tools = h('nav', { class: 'tools' }), card = h('section', { class: 'card', 'aria-live': 'polite' }), timeline = h('nav', { class: 'timeline' });
  const panel = h('aside', { class: 'drawer', hidden: true, tabindex: '-1' }), layer = h('div', { class: 'interface' }, tools, card, panel, timeline, label);
  root.append(veil, layer);

  const button = (text: string, action: () => void, attributes: Record<string, string | boolean> = {}): HTMLButtonElement => h('button', { type: 'button', onclick: action, ...attributes }, text);

  // ─── Barre d'outils ───────────────────────────────────────────────────────────────────────────────────────────
  function drawTools(): void {
    const toggle = (kind: 'places' | 'info', key: string): HTMLButtonElement => button(t(`outil.${kind}`), () => toggleDrawer(kind), { 'aria-expanded': String(drawer?.kind === kind), 'aria-keyshortcuts': key, title: `${t(`outil.${kind}`)} (${key})`, 'data-tool': kind });
    tools.setAttribute('aria-label', t('outils'));
    tools.replaceChildren(
      button(t(shown.mode === 'flight' ? 'vol.quitter' : 'vol.entrer'), actions.toggleFlight, { 'aria-pressed': String(shown.mode === 'flight'), 'aria-keyshortcuts': 'V', title: `${t('vol.entrer')} (V)`, 'data-tool': 'flight' }),
      toggle('places', 'L'), toggle('info', 'I'),
      h('div', { class: 'languages', role: 'group', 'aria-label': t('langue') }, ...(['fr', 'en'] as const).map((code) =>
        button(code.toUpperCase(), () => language.set(code), { lang: code, 'aria-label': code === 'fr' ? 'Français' : 'English', 'aria-pressed': String(language.current === code), 'data-tool': code }))),
    );
  }

  // ─── Texte de l'étape, du lieu, ou aide du vol libre ──────────────────────────────────────────────────────────
  const year = h('span', { class: 'year' }), speed = h('output', { class: 'speed' });
  const more = (id: string | null): HTMLElement | null => (id ? button(t('en_savoir_plus'), () => openDrawer({ kind: 'element', id }), { class: 'link', 'data-more': '' }) : null);

  function drawCard(): void {
    const step = steps[shown.step], chapter = chapters.find((c) => c.id === step.chapter);
    card.dataset['mode'] = shown.mode;
    if (shown.mode === 'flight') {
      card.replaceChildren(
        h('p', { class: 'eyebrow' }, t('vol.titre'), speed),
        h('dl', { class: 'keys' }, ...(['avancer', 'monter', 'regarder', 'vitesse', 'ouvrir', 'quitter'] as const).flatMap((name) => [
          h('dt', {}, t(`vol.touche.${name}`, { lettres: letters || t('vol.lettres') })), h('dd', {}, t(name === 'ouvrir' && shown.open ? 'vol.refermer' : `vol.${name}`)),
        ])),
        h('p', { class: 'actions' }, button(t(shown.open ? 'vol.refermer' : 'vol.ouvrir'), actions.toggleOpening), button(t('vol.reprendre'), actions.toggleFlight, { class: 'strong' })),
      );
      return;
    }
    const point = shown.mode === 'point' ? points.find((p) => p.id === shown.point) : null;
    if (point) {
      const text = point.summary ?? data.content.elements[point.element]?.summary;
      card.replaceChildren(
        h('p', { class: 'eyebrow' }, t(point.zone === 'outside' ? 'lieux.dehors' : 'lieux.dedans')), h('h2', {}, of(point.name)), text ? h('p', {}, of(text)) : '',
        h('p', { class: 'actions' }, more(point.element), button(t('reprendre'), () => actions.goToStep(shown.step))),
      );
      return;
    }
    card.replaceChildren(
      h('p', { class: 'eyebrow' }, h('span', {}, chapter ? of(chapter.title) : ''), year), h('h2', {}, of(step.title)), h('p', {}, of(step.text)),
      h('p', { class: 'actions' }, more(step.element)),
    );
  }

  // ─── Frise ────────────────────────────────────────────────────────────────────────────────────────────────────
  // Construite une fois par langue : au départ d'une transition, l'image n'attend que quelques classes à changer.
  const arrow = (direction: -1 | 1, name: string, key: string): HTMLButtonElement => button(t(name), () => actions.goToStep(shown.step + direction), { class: direction > 0 ? 'next strong' : 'previous', 'aria-keyshortcuts': key, 'data-tool': name });
  let marks: { readonly previous: HTMLButtonElement; readonly next: HTMLButtonElement; readonly dots: readonly HTMLButtonElement[]; readonly items: readonly (readonly [HTMLElement, string])[]; readonly count: HTMLElement } | null = null;
  function drawTimeline(): void {
    timeline.setAttribute('aria-label', t('frise'));
    const dots = steps.map((step, i) => button('', () => actions.goToStep(i), { class: 'dot', 'aria-label': `${i + 1}. ${of(step.title)}`, title: of(step.title), 'data-tool': `step-${i}` }));
    const items = chapters.map((chapter): readonly [HTMLElement, string] => {
      const own = dots.filter((_, i) => steps[i].chapter === chapter.id);
      return [h('li', { style: `flex-grow: ${own.length}` }, h('ol', { class: 'steps' }, ...own.map((dot) => h('li', {}, dot))), h('span', { class: 'chapter' }, of(chapter.title))), chapter.id];
    });
    marks = { previous: arrow(-1, 'precedent', 'ArrowLeft'), next: arrow(1, 'suivant', 'ArrowRight'), dots, items, count: h('span', { class: 'count' }) };
    timeline.replaceChildren(marks.previous, h('ol', { class: 'chapters' }, ...items.map(([item]) => item)), marks.count, marks.next);
    markTimeline();
  }
  function markTimeline(): void {
    if (!marks) return;
    const here = shown.step;
    marks.previous.disabled = here <= 0; marks.next.disabled = here >= steps.length - 1;
    marks.dots.forEach((dot, i) => { dot.classList.toggle('past', i < here); if (i === here) dot.setAttribute('aria-current', 'step'); else dot.removeAttribute('aria-current'); });
    for (const [item, chapter] of marks.items) item.classList.toggle('current', chapter === steps[here].chapter);
    setText(marks.count, `${here + 1} / ${steps.length}`);
  }

  // ─── Volet ────────────────────────────────────────────────────────────────────────────────────────────────────
  function drawDrawer(): void {
    panel.hidden = drawer === null;
    if (!drawer) return;
    const title = drawer.kind === 'element' ? elementName(data, language, drawer.id) : t(`outil.${drawer.kind}`);
    const body = drawer.kind === 'element' ? [buildSheet(data, language, drawer.id)] : drawer.kind === 'places' ? places() : about();
    panel.setAttribute('aria-label', title);
    panel.replaceChildren(h('header', {}, h('h2', {}, title), button('×', () => { closeDrawer(); }, { class: 'close', 'aria-label': t('fermer'), 'aria-keyshortcuts': 'Escape' })), ...body);
  }
  const places = (): HTMLElement[] => (['outside', 'inside'] as const).map((zone) => h('section', {},
    h('h3', {}, t(zone === 'outside' ? 'lieux.dehors' : 'lieux.dedans')),
    h('ul', { class: 'places' }, ...points.filter((p) => p.zone === zone).map((p) => h('li', {}, button(of(p.name), () => actions.goToPoint(p.id), { 'data-tool': p.id, ...(shown.mode === 'point' && shown.point === p.id && { 'aria-current': 'location' }) }))))));
  function about(): HTMLElement[] {
    const { viewer, quality: level, counters } = info();
    const select = h('select', { id: 'quality', onchange: () => { chosen = select.value as QualityChoice; actions.setQuality(chosen); } }, ...qualities.map((q) => h('option', { value: q, selected: q === chosen }, t(`qualite.${q}`))));
    return [
      h('p', { class: 'lead' }, t('credit')), h('p', {}, t('a_propos.projet')), h('p', {}, h('a', { href: t('fil.adresse'), target: '_blank', rel: 'noopener' }, t('fil'))), h('p', {}, t('a_propos.choix')),
      h('h3', {}, t('clavier')), h('dl', { class: 'keys' }, ...(['etapes', 'vol', 'lieux', 'fermer'] as const).flatMap((k) => [h('dt', {}, t(`clavier.touche.${k}`)), h('dd', {}, t(`clavier.${k}`))])),
      h('h3', {}, t('affichage')), h('p', { class: 'field' }, h('label', { for: 'quality' }, t('qualite')), select),
      h('details', {}, h('summary', {}, t('diagnostic')), h('p', { class: 'references' }, [`${viewer.engine} ${viewer.version}`, viewer.mode, viewer.adapter, t(`qualite.${level}`), counters].filter(Boolean).join(' · '))),
    ];
  }
  function openDrawer(next: Drawer): void {
    if (!drawer && document.activeElement instanceof HTMLElement && document.activeElement !== document.body) opener = document.activeElement;
    drawer = next; drawDrawer(); drawTools(); panel.scrollTop = 0; panel.focus({ preventScroll: true });
  }
  function closeDrawer(): boolean {
    if (!drawer) return false;
    drawer = null; drawDrawer(); drawTools();
    if (opener) refocus(opener); else panel.ownerDocument.querySelector<HTMLElement>('#scene')?.focus({ preventScroll: true });
    opener = null;
    return true;
  }
  const toggleDrawer = (kind: 'places' | 'info'): void => { if (drawer?.kind === kind) closeDrawer(); else openDrawer({ kind }); };

  /** Le dessin remplace les boutons : rendre la main à celui qui tenait le clavier. */
  function refocus(previous: Element | null): void {
    if (!(previous instanceof HTMLElement)) return;
    const { tool } = previous.dataset, same = previous.isConnected ? previous : tool ? layer.querySelector<HTMLElement>(`[data-tool="${CSS.escape(tool)}"]`) : 'more' in previous.dataset ? card.querySelector<HTMLElement>('[data-more]') : null;
    if (same && !(same as HTMLButtonElement).disabled) same.focus({ preventScroll: true });
  }

  function draw(all = false): void {
    const key = `${shown.mode} ${shown.step} ${shown.point} ${shown.open && shown.mode === 'flight'} ${language.current} ${letters}`;
    if (key === drawn && !all) return;
    drawn = key;
    const held = document.activeElement;
    root.dataset['mode'] = shown.mode;
    const frameKey = `${shown.mode} ${language.current}`;
    if (all || frameKey !== framed) drawTools();
    drawCard();
    if (all || !marks) drawTimeline(); else markTimeline();
    framed = frameKey;
    if (drawer && (all || drawer.kind === 'places')) drawDrawer();
    if (held && !held.isConnected) refocus(held);
  }
  language.onChange(() => draw(true));

  // Lettres de la croix de pilotage selon le clavier réel, quand le navigateur le dit.
  const keyboard = (navigator as Navigator & { keyboard?: { getLayoutMap?(): Promise<ReadonlyMap<string, string>> } }).keyboard;
  void keyboard?.getLayoutMap?.().then((map) => { letters = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map((c) => (map.get(c) ?? '').toUpperCase()).join(' '); draw(); }).catch(() => {});
  draw();

  return {
    language, openElement: (id) => openDrawer({ kind: 'element', id }), closeDrawer, toggleDrawer,
    update(next) {
      shown = next;
      draw();
      const date = shown.mode === 'tour' && Math.floor(shown.date) > 0 ? t('annee', { annee: formatYear(shown.date, language.current) }) : '';
      setText(year, date);
      if (shown.mode === 'flight') setText(speed, t('vol.allure', { vitesse: formatter(language.current, { maximumSignificantDigits: 2 }).format(Math.round(shown.speed * 3.6)) }));
      const opacity = shown.veil.toFixed(3);
      if (veil.style.opacity !== opacity) veil.style.opacity = opacity;
    },
    point(result, x, y) {
      label.hidden = result === null;
      if (!result) return;
      setText(label, elementName(data, language, result.element));
      label.style.transform = `translate(${Math.min(x + 14, root.clientWidth - label.offsetWidth - 8)}px, ${Math.min(y + 18, root.clientHeight - label.offsetHeight - 8)}px)`;
    },
    dispose() { layer.remove(); veil.remove(); },
  };
}
