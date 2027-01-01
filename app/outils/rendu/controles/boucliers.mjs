// Groupe « boucliers » : un câble du bouclier de glace, du plus loin au plus près. Le même calcul sert à tous les câbles.
import { add, addScaled, cross, dot, normalize, scale } from '../../../src/model/index.ts';
import { ark, gap, lambert, linear, report, settings } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['glace'];

/** Câbles : leur section a huit côtés, et non un cercle. On ne lit pas le tout dernier quart de pixel du bord, où cela se verrait. */
const CABLE_LIMIT = 5;
/** Réglages du trait, redits ici pour que le contrôle ne dépende pas du matériau : rayon minimal (pixels) et opacité du plus fin. */
const MIN_CABLE_RADIUS = 0.75, FAINTEST_CABLE = 0.5;

export async function controler({ call, mode, fault }) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  const state = ark.stateAt(0), sun = normalize(settings.exteriorDirection);
  // Hauban de la glace, vu de côté sur le noir de l'espace : de loin un trait de largeur constante qui pâlit, de près sa vraie largeur.
  const stays = ark.parts.find((p) => p.id === 'ice-stays'), { radius } = stays.thin, placed = stays.placement(state), cables = [], view = 2, columns = [-1, 0, 2];
  const best = Array.from({ length: placed.count }, (_, i) => {
    const r = [...placed.quaternions.slice(4 * i, 4 * i + 4)], axis = normalize([1 - 2 * (r[1] ** 2 + r[2] ** 2), 2 * (r[0] * r[1] + r[2] * r[3]), 2 * (r[0] * r[2] - r[1] * r[3])]), middle = addScaled([...placed.anchors.slice(3 * i, 3 * i + 3)], axis, placed.scales[3 * i] / 2);
    return [1, -1].map((s) => ({ axis, middle, out: scale(normalize(cross(axis, [1, 0, 0])), s) }));
  }).flat().reduce((a, b) => (dot(b.out, sun) > dot(a.out, sun) ? b : a));
  const across = normalize(cross(best.axis, best.out));
  for (const pixels of [0.1, 0.4, 0.7, 1.5, 6]) {
    // `pixels` : rayon réel du câble à l'écran. Le centre du pixel lu tombe à 0,2 pixel de l'axe, puis un pixel plus loin à chaque lecture.
    const size = radius / pixels, away = size * 600 / (2 * Math.tan(view / 2 * Math.PI / 180));
    for (const column of columns) {
      const offset = column + 0.2, shown = Math.max(pixels, MIN_CABLE_RADIUS) + 0.5, d = Math.abs(offset) / shown, n = add(scale(best.out, Math.sqrt(Math.max(0, 1 - d * d))), scale(across, offset / shown));
      const e = d >= 1 ? 0 : lambert(n) * Math.min(1, (1 - d) * shown) * (FAINTEST_CABLE + (1 - FAINTEST_CABLE) * Math.min(1, pixels / MIN_CABLE_RADIUS)), target = addScaled(best.middle, across, (offset - 0.5) * size);
      const [measured] = await call('read', { position: addScaled(target, best.out, away), target, up: best.axis, fov: view, frame: 'fixed' }, { date: 0 });
      cables.push({ pixels, column, gap: gap(measured, linear([e, e, e])), measured, expected: linear([e, e, e])[0] });
    }
  }
  report('hauban, de 0,1 à 6 pixels de rayon, trois lectures en travers', Math.max(...cables.map((c) => c.gap)), CABLE_LIMIT, ` ; attendu ${cables.map((c) => c.expected.toFixed(0)).join(' ')} ; lu ${cables.map((c) => c.measured[0]).join(' ')}`);
}
