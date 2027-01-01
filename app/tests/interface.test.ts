// Textes de l'interface : tout ce que le code demande existe, et chaque valeur montrée dans une fiche a un nom court.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PACES } from '../src/tour/index.ts';
import { formatFigure, formatParameter } from '../src/ui/format.ts';
import { createInsetGlide, createSeam, insetsFor } from '../src/ui/insets.ts';
import { createRandom } from '../src/model/math.ts';
import { arrange, edgePoint, overlaps, type Placed } from '../src/ui/labels.ts';
import type { SourceIndex } from '../src/data/index.ts';
import { placeWindow } from '../src/ui/window.ts';
import { markOf, splitText } from '../src/ui/words.ts';
import { ark, dataset } from './outils.ts';

const texts = dataset.content.interface, ui = join(import.meta.dirname, '../src/ui');
const source = readdirSync(ui).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(join(ui, f), 'utf8')).join('\n');

describe('textes de l\'interface', () => {
  it('a tous ceux que le code nomme', () => {
    const asked = [...source.matchAll(/\bt\('([^']+)'/g)].map((m) => m[1]);
    expect(asked.length).toBeGreaterThan(20);
    expect(asked.filter((key) => !texts[key])).toEqual([]);
  });
  it('a aussi ceux dont le nom se compose, dans les deux langues', () => {
    const composed = (prefix: string, keys: readonly string[]): string[] => keys.flatMap((k) => [`${prefix}.${k}`, `${prefix}.touche.${k}`]);
    const keys = [...composed('camera', ['tourner', 'deplacer', 'zoomer', 'regarder', 'recadrer']), ...composed('dedans', ['tourner', 'regarder']), ...composed('deplacement', ['tourner', 'deplacer', 'avancer', 'clavier', 'ouvrir', 'quitter']), ...composed('vol', ['avancer', 'monter', 'regarder', 'vitesse', 'ouvrir', 'quitter']),
      ...composed('clavier', ['lecture', 'etapes', 'tourner', 'deplacer', 'regarder', 'zoomer', 'recadrer', 'vol', 'lieux', 'etiquettes', 'degagee', 'panneau', 'plein_ecran', 'fermer']),
      ...PACES.flatMap((p) => [`vitesse.${p}`, `vitesse.signe.${p}`, `rythme.${p}`]), ...['auto', 'bas', 'moyen', 'haut'].map((q) => `qualite.${q}`), 'vol.se_deplacer.aide', 'vol.piloter.aide', 'fil.adresse'];
    for (const key of keys) for (const language of ['fr', 'en'] as const) expect(texts[key]?.[language], key).toBeTruthy();
  });
  it('donne de chaque source un texte lisible, jamais un identifiant', () => {
    const index = JSON.parse(readFileSync(join(ui, '../../genere/sources.json'), 'utf8')) as SourceIndex;
    for (const step of dataset.content.steps) expect(index.etapes[step.id], step.id).toBeDefined();
    for (const [id, entry] of Object.entries(index.sources)) for (const language of ['fr', 'en'] as const) { expect(entry[language], id).toBeTruthy(); expect(entry[language], id).not.toContain(id); expect(entry[language], id).not.toMatch(/\bt\d{6,}/); }
  });
  it('donne à chaque étape un détail plus complet que son texte, dans les deux langues', () => {
    for (const { id, detail, text } of dataset.content.steps) for (const language of ['fr', 'en'] as const) {
      expect(detail[language].length, id).toBeGreaterThan(text[language].length);
      expect(detail[language], id).not.toMatch(/\[[SDE] |\b(t|fs-|sp-)\d{5,}/);
    }
  });
  it('nomme chaque valeur montrée dans une fiche, et sait l\'écrire dans les deux langues', () => {
    for (const element of Object.values(dataset.content.elements)) for (const id of element.parameters) {
      expect(texts[`parametre.${id}`], id).toBeDefined();
      for (const language of ['fr', 'en'] as const) expect(formatParameter(dataset.parameters[id], language), id).toBeTruthy();
    }
  });
  it('présente chaque élément qu\'on peut désigner à la souris', () => {
    for (const part of ark.parts) expect(dataset.content.elements[part.element], part.element).toBeDefined();
  });
  it('écrit les valeurs comme on les lit', () => {
    const plain = (id: string, language: 'fr' | 'en'): string => (formatParameter(dataset.parameters[id], language) ?? '').replace(/[\u00a0\u202f]/g, ' ');
    expect(plain('corps.longueur', 'fr')).toBe('10 000 m');
    expect(plain('moteur.nombre', 'en')).toBe('93,312');
    expect(plain('moyeu.pesanteur_max', 'fr')).toBe('0,09 g');
    expect(plain('ocean.part_surface', 'en')).toBe('30%');
    expect(plain('bouclier_carburant.masse', 'fr')).toBe('380 Gt');
  });
  it('crédite l\'auteur dès la page elle-même, avec le lien vers son fil ; la forme longue n\'est que dans « À propos »', () => {
    const long = 'Gilgamesh d\'Uruk (alias Gilga)';
    for (const file of ['index.html', 'dev-parcours.html']) {
      const page = readFileSync(join(ui, '../..', file), 'utf8');
      expect(page).toMatch(new RegExp(`href="${texts['fil.adresse'].fr.replace(/[.?]/g, '\\$&')}"[^>]*>Gilgamesh d'Uruk</a>`));
      expect(page).not.toContain('alias');
    }
    for (const language of ['fr', 'en'] as const) expect(Object.entries(texts).filter(([, text]) => text[language].includes('alias')).map(([key]) => key)).toEqual(['credit']);
    expect(texts['credit'].fr).toContain(long);
  });
});

describe('mots liés et chiffres clés', () => {
  const { steps } = dataset.content, represented = new Set(ark.parts.map((p) => p.element)), parents = new Map(dataset.nomenclature.map((e) => [e.id, e.parent]));
  it('se retrouvent dans le texte, sans rien y changer', () => {
    for (const step of steps) for (const language of ['fr', 'en'] as const) {
      const parts = splitText(step.text[language], step.links, language);
      expect(parts.map((p) => p.text).join(''), step.id).toBe(step.text[language]);
      expect(parts.filter((p) => p.element).map((p) => p.element).sort(), step.id).toEqual(step.links.map((l) => l.element).sort());
    }
  });
  it('désignent des éléments présentés, qui ont une pièce dans l\'image', () => {
    for (const { id, links } of steps) for (const { element } of links) {
      expect(dataset.content.elements[element], `${id}, ${element}`).toBeDefined();
      const shown = represented.has(element) || [...represented].some((other) => { for (let p = parents.get(other); p; p = parents.get(p)) if (p === element) return true; return false; });
      expect(shown, `${id}, ${element}`).toBe(true);
    }
  });
  it('s\'écrivent court, d\'après la documentation', () => {
    const plain = (id: string, language: 'fr' | 'en'): string[] => (steps.find((s) => s.id === id)?.figures ?? []).map((f) => formatFigure(f, dataset.parameters, language).filter(Boolean).join(' ').replace(/[\u00a0\u202f]/g, ' '));
    expect(plain('arche-entiere', 'fr')).toEqual(['25 km', '10 km', '12']);
    expect(plain('coque', 'en')).toEqual(['50 m', '800 km/h', '100 m']);
    expect(plain('depart', 'fr')).toEqual(['10,5', '1 720', '400 Gt']);
    for (const step of steps) { expect(step.figures.length).toBeLessThanOrEqual(3); for (const language of ['fr', 'en'] as const) for (const text of plain(step.id, language)) expect(text.length, `${step.id} : ${text}`).toBeLessThanOrEqual(10); }
  });
});

describe('frise', () => {
  const { steps } = dataset.content, marks = (here: number): string[] => steps.map((_, i) => markOf(i, here));
  it('marque passées toutes les étapes d\'avant, et elles seules, où qu\'on arrive par un lien direct', () => {
    steps.forEach((_, here) => expect(marks(here)).toEqual([...Array(here).fill('past'), 'now', ...Array(steps.length - 1 - here).fill('next')]));
  });
  it('ne garde rien du chemin suivi : un saut en avant passe tout, un retour en arrière l\'annule', () => {
    let here = 1;
    for (const to of [9, 3, 12, 0]) { here = to; expect(marks(here).filter((m) => m === 'past')).toHaveLength(to); }
  });
  it('se dessine dès l\'ouverture sur l\'étape demandée par l\'adresse', () => {
    const experience = readFileSync(join(ui, '../app/experience.ts'), 'utf8');
    expect(experience.indexOf('player.jumpTo(stepIndex)')).toBeGreaterThan(0);
    expect(experience.indexOf('player.jumpTo(stepIndex)')).toBeLessThan(experience.indexOf('createInterface({'));
    expect(experience).toContain('start: stepIndex');
  });
});

describe('disposition', () => {
  const size = { panel: 336, strip: 58, bar: 76, reader: 430 };
  it('laisse libre tout l\'écran en vue dégagée, et plus de place quand le panneau est replié', () => {
    expect(insetsFor(size, { collapsed: false, clear: false, reading: false })).toEqual({ left: 336, top: 0, right: 0, bottom: 76 });
    expect(insetsFor(size, { collapsed: true, clear: false, reading: false }).left).toBe(58);
    expect(insetsFor(size, { collapsed: false, clear: false, reading: true }).right).toBe(430);
    expect(insetsFor(size, { collapsed: false, clear: true, reading: false })).toEqual({ left: 0, top: 0, right: 0, bottom: 0 });
  });
  it('fait glisser les marges sans à-coup, même si l\'on change d\'avis en route, et d\'un coup si les animations sont réduites', () => {
    const wide = insetsFor(size, { collapsed: false, clear: false, reading: false }), none = insetsFor(size, { collapsed: false, clear: true, reading: false }), glide = createInsetGlide(wide);
    expect(glide.update(1)).toBe(false);
    glide.aim(none);
    let last = glide.current.left;
    for (let i = 0; i < 12; i++) { expect(glide.update(1 / 60)).toBe(true); expect(glide.current.left).toBeLessThanOrEqual(last); expect(last - glide.current.left).toBeLessThan(30); last = glide.current.left; }
    glide.aim(wide);
    glide.update(1 / 60); expect(Math.abs(glide.current.left - last)).toBeLessThan(5);
    glide.update(1); expect(glide.current).toEqual(wide);
    glide.aim(none, true); expect(glide.current).toEqual(none);
  });
  it('fond l\'image au bord du panneau pendant un trajet dehors, et la sort du noir une fois par trajet dans l\'arche', () => {
    const seam = createSeam(), { current } = seam, run = (images: number, ...state: [boolean, boolean, boolean, boolean]): void => { for (let i = 0; i < images; i++) seam.update(1 / 60, ...state); };
    run(5, false, false, false, false); expect(current).toEqual({ edge: 0, under: 0 });
    run(18, true, false, false, false); expect(current.edge).toBeCloseTo(0.5); expect(current.under).toBe(0);
    run(30, true, false, false, false); expect(current.edge).toBe(1);
    run(1, true, true, false, false); expect(current.under).toBeGreaterThan(0.99); expect(current.edge).toBe(current.under);
    run(70, true, true, false, false); expect(current).toEqual({ edge: 0, under: 0 });
    run(60, true, true, false, false); expect(current.under).toBe(0);
    run(1, false, true, false, false); run(1, true, true, false, false); expect(current.under).toBeGreaterThan(0.99);
    run(1, true, false, false, true); expect(current).toEqual({ edge: 1, under: 0 });
    run(1, true, false, true, true); expect(current).toEqual({ edge: 0, under: 0 });
  });
  it('pose la fiche à côté de la pièce, dans la zone libre', () => {
    const zone = { left: 336, top: 56, right: 1366, bottom: 692 }, box = { width: 328, height: 300 };
    for (let x = 340; x < 1366; x += 51) for (let y = 60; y < 690; y += 63) {
      const at = placeWindow({ x, y }, box, zone);
      expect(at.x).toBeGreaterThanOrEqual(zone.left); expect(at.x + box.width).toBeLessThanOrEqual(zone.right);
      expect(at.y).toBeGreaterThanOrEqual(zone.top); expect(at.y + box.height).toBeLessThanOrEqual(zone.bottom);
      expect(x > at.x && x < at.x + box.width && y > at.y && y < at.y + box.height, `${x}, ${y} caché`).toBe(false);
    }
    expect(placeWindow(null, box, zone).x + box.width).toBeLessThan(zone.right);
  });
  const zone = { left: 340, top: 56, right: 1500, bottom: 820 }, tagAt = (x: number, y: number, width: number, rank: number): Placed => ({ x, y, width, rank, wanted: true, spot: -1, waited: 99 });
  it('écarte les étiquettes voisines au lieu de les superposer, et n\'en laisse qu\'une au même point', () => {
    const tags = [400, 470, 560, 900].map((x, i) => tagAt(x, 300, 90, i));
    arrange(tags, zone);
    expect(tags.every((t) => t.spot >= 0)).toBe(true);
    expect(overlaps(tags, zone)).toBe(0);
    const twins = [tagAt(600, 300, 120, 0), tagAt(604, 306, 90, 1)];
    arrange(twins, zone);
    expect(twins.map((t) => t.spot >= 0)).toEqual([true, false]);
  });
  it('n\'en superpose jamais deux, aussi serrées soient-elles, garde les premières, et ne les fait pas sauter', () => {
    const random = createRandom(7);
    for (let round = 0; round < 300; round++) {
      const spread = 40 + 900 * random(), tags = Array.from({ length: 8 }, (_, i) => tagAt(360 + spread * random(), 80 + spread * 0.7 * random(), 60 + 120 * random(), i));
      arrange(tags, zone);
      expect(overlaps(tags, zone)).toBe(0);
      expect(tags[0].spot).toBeGreaterThanOrEqual(0);
      const held = tags.map((t) => t.spot);
      for (const tag of tags) tag.x += 0.3;
      arrange(tags, zone);
      if (round % 3 === 0) expect(tags.filter((t, i) => held[i] >= 0 && t.spot !== held[i]).length).toBeLessThanOrEqual(1);
      expect(overlaps(tags, zone)).toBe(0);
    }
  });
});

describe('ce qui est invisible', () => {
  it('n\'arrête pas la souris : la bande du panneau replié est posée sur le bord du texte', () => {
    expect(readFileSync(join(ui, 'style.css'), 'utf8')).toMatch(/\.panel > \.strip[^{]*\{ pointer-events: none; \}/);
  });
});

describe('pièce hors champ', () => {
  it('se signale au bord de la zone libre, de son côté', () => {
    const zone = { left: 300, top: 50, right: 1300, bottom: 650 };
    expect(edgePoint(zone, 1, 0, 20)).toEqual({ x: 1280, y: 350 });
    expect(edgePoint(zone, 0, -3, 20)).toEqual({ x: 800, y: 70 });
    for (let a = 0; a < 360; a += 7) { const p = edgePoint(zone, Math.cos(a), Math.sin(a), 20); expect(p.x).toBeGreaterThanOrEqual(319.9); expect(p.x).toBeLessThanOrEqual(1280.1); expect(p.y).toBeGreaterThanOrEqual(69.9); expect(p.y).toBeLessThanOrEqual(630.1); }
    expect(edgePoint(zone, 0, 0, 20).y).toBe(630);
  });
});

describe('contrastes', () => {
  const css = readFileSync(join(ui, 'style.css'), 'utf8'), color = (name: string): string => css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))?.[1] ?? '';
  const luminance = (hex: string): number => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => { const c = parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16) / 255; return sum + k * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); }, 0);
  const contrast = (a: string, b: string): number => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  // Chaque texte a son propre fond, opaque : ce qui passe derrière, étoiles ou ciel lumineux du dedans, n'y change rien.
  it.each([['text', 'raised'], ['text', 'base'], ['link', 'raised'], ['link', 'base'], ['link', 'space'], ['title', 'fill'], ['title', 'raised'], ['orange', 'raised'], ['orange', 'base'], ['on-orange', 'orange']])('%s sur %s : lisible', (front, back) => {
    expect(contrast(color(front), color(back))).toBeGreaterThanOrEqual(4.5);
  });
  it.each([['steel', 'base'], ['steel', 'raised'], ['orange', 'base']])('%s sur %s : se distingue, pour un signe', (front, back) => {
    expect(contrast(color(front), color(back))).toBeGreaterThanOrEqual(3);
  });
});

describe('autonomie', () => {
  it('ne charge rien depuis un site tiers', () => {
    expect(readFileSync(join(ui, 'style.css'), 'utf8')).not.toMatch(/url\(["']?(https?:|\/\/)|@import/);
    expect(readFileSync(join(ui, '../../index.html'), 'utf8')).not.toMatch(/<(link|script|img)[^>]+(href|src)="(https?:)?\/\//);
  });
});
