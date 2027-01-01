// Groupe « mat » : mât, palier, sphère des métaux.
import { draw } from '../bruit-leger.mjs';
import { addScaled, cross, normalize, polarPoint, radial } from '../../../src/model/index.ts';
import { ark, gap, lambert, LIMIT, linear, report, settings, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['palier-noeud'];

const smoothstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Référence du fil enroulé (src/render/materials/patterns/winding.ts), écrite à part, vue d'assez près pour que rien ne s'estompe. */
const wound = ({ around, along, groove, contrast }, u, v) => [1, -1].reduce((share, way) => { const s = u / around + way * v / along; return share * (1 - contrast * smoothstep(1 - groove, 1, Math.abs(2 * (s - Math.floor(s)) - 1))); }, 1);

/** Référence des stries (src/render/materials/patterns/streaks.ts), de même : trois octaves de hasard étiré, gerçures de 0,16 autour de la moyenne. */
function streaked({ width, length, contrast, cracks }, x, y) {
  const noise = (s, t) => { const i = Math.floor(s), j = Math.floor(t), a = smoothstep(0, 1, s - i), b = smoothstep(0, 1, t - j), row = (k) => draw(i, j + k) * (1 - a) + draw(i + 1, j + k) * a; return row(0) * (1 - b) + row(1) * b; };
  let total = 0, weight = 0;
  for (const share of [1, 1 / 2, 1 / 4]) { total += share * noise(x / width / share, y / length / share); weight += share; }
  const n = 2 * total / weight - 1;
  return (1 + n * contrast) * (1 - cracks * (1 - smoothstep(0, 0.16, Math.abs(n))));
}

/** Fil enroulé sur un tube du mât de proue : rainures au bon endroit, et moyenne juste quand elles passent sous le pixel. */
export async function controler({ call, mode, fault }) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  const { pattern } = ark.materials.mast, lengths = ark.data.content.representation.drawing.mat.troncons, piece = size.mastLength / lengths, lon = 90, out = radial(lon);
  // À mi-chemin de deux rangs de colliers, près du renflement : le tube y est presque parallèle à l'axe. Une arête de ses facettes y regarde
  // droit vers le dehors : la coordonnée u y vaut un demi-tour.
  const { mastRadius } = ark.geometry, middle = size.mastLength / 2 * (1 + 1 / (ark.parameters.number('mat.nombre_colliers') + 1)), edge = (x) => polarPoint(x, mastRadius(x) + size.mastTube, lon), half = Math.PI * size.mastTube;
  const slope = (mastRadius(middle + 1) - mastRadius(middle - 1)) / 2, e = lambert(normalize([-slope, out[1], out[2]])), gaps = [], levels = [];
  // Les deux familles de rainures se croisent là où la coordonnée v avance d'un demi-pas de plus que la u : balayer autour de ce point.
  const turns = half / pattern.around, crossing = Math.ceil(middle % piece / pattern.along - turns) + turns - middle % piece / pattern.along;
  for (let k = 0; k <= 16; k++) {
    const x = middle + pattern.along * (crossing + (k - 8) / 40), v = x % piece, target = edge(x), pose = { position: addScaled(target, out, 3), target, up: [1, 0, 0], fov: 5, frame: 'fixed' };
    const [measured] = await call('read', pose, {}), expected = linear([e, e, e].map((c) => c * wound(pattern, half, v)));
    gaps.push(gap(measured, expected)); levels.push(expected[0]);
  }
  report(`fil enroulé, dix-sept points (niveaux attendus de ${Math.min(...levels).toFixed(0)} à ${Math.max(...levels).toFixed(0)})`, Math.max(...gaps), LIMIT);
  // De loin : la moyenne des rainures, sans moiré. Une rainure couvre en moyenne la moitié de sa largeur.
  const mean = (1 - pattern.contrast * pattern.groove / 2) ** 2, far = [];
  for (let k = 0; k < 9; k++) {
    const target = edge(middle + 20 * k), [measured] = await call('read', { position: addScaled(target, out, 1500), target, up: [1, 0, 0], fov: 20, frame: 'fixed' }, {});
    far.push(gap(measured, linear([e, e, e].map((c) => c * mean))));
  }
  report('fil enroulé, vu de 1500 m : sa moyenne', Math.max(...far), LIMIT);

  // Stries : écorce des brides, métal de la sphère. Lues sur une plaque d'essai tournée vers la lumière.
  await call('open', { mode, plain: true, fault, width: 800, height: 600, samples: ['essai-stries'] });
  const { at, offset } = (await call('sampleSizes')).streaks, { pattern: streaks } = (await call('sampleMaterials'))['essai-stries'];
  const normal = normalize(settings.exteriorDirection), X = normalize([normal[1], -normal[0], 0]), Z = cross(X, normal), full = lambert(normal), misses = [], tones = [];
  for (let k = 0; k < 24; k++) {
    const x = (k % 6 - 2.5) * 5.3, z = (Math.floor(k / 6) - 1.5) * 7.1, target = addScaled(addScaled(at, X, x), Z, z);
    const [measured] = await call('read', { position: addScaled(target, normal, 20), target, up: Z, fov: 1, frame: 'fixed' }, {}), expected = linear(Array(3).fill(full * streaked(streaks, x + offset[0], z + offset[1])));
    misses.push(gap(measured, expected)); tones.push(expected[0]);
  }
  report(`stries, vingt-quatre points (niveaux attendus de ${Math.min(...tones).toFixed(0)} à ${Math.max(...tones).toFixed(0)})`, Math.max(...misses), LIMIT);
}
