// Groupe « mat » : mât, palier, sphère des métaux.
import { addScaled, normalize, polarPoint, radial } from '../../../src/model/index.ts';
import { ark, gap, lambert, LIMIT, linear, report, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['palier-noeud'];

const smoothstep = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Référence du fil enroulé (src/render/materials/patterns/winding.ts), écrite à part, vue d'assez près pour que rien ne s'estompe. */
const wound = ({ around, along, groove, contrast }, u, v) => [1, -1].reduce((share, way) => { const s = u / around + way * v / along; return share * (1 - contrast * smoothstep(1 - groove, 1, Math.abs(2 * (s - Math.floor(s)) - 1))); }, 1);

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
}
