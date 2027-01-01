// Groupe « corps » : bourrelets de la coque.
import { bodyToFixed, normalize, polarPoint, radial } from '../../../src/model/index.ts';
import { ark, gap, lambert, LIMIT, linear, poseAbove, report, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['coque-50m'];

/** Bourrelets sous la lumière d'appoint. */
export async function controler({ call, mode, fault }) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  // Près du bord arrière : plus loin, la coordonnée en mètres perd de la précision et l'écart monte à 2,5 niveaux vu de 20 m.
  // Onze points d'une période, comparés à la normale calculée d'après la flèche et la période ; corps tourné, lumière fixe.
  const { period, height } = ark.materials.hull.pattern, rotation = 37, steps = 4, lon = 150 - rotation, gaps = [], levels = [];
  for (let k = 0; k <= 10; k++) {
    // Le pixel lu est centré un demi-pixel sous le milieu de l'image, soit vers la poupe : sur une pente raide, cela se voit.
    const phase = 0.03 + 0.94 * k / 10, x = -size.halfLength + (steps + phase) * period, t = 2 * (phase - 20 * Math.tan(5 * Math.PI / 180) / 600 / period) - 1;
    const slope = -height * t / Math.sqrt(Math.max(1 - t * t, 0.04)) * 2 / period, out = bodyToFixed(radial(lon), rotation), e = lambert(normalize([-slope, out[1], out[2]]));
    const [measured] = await call('read', poseAbove(polarPoint(x, size.radius, lon), radial(lon), 20, 10), { rotation });
    gaps.push(gap(measured, linear([e, e, e]))); levels.push(linear([e, e, e])[0]);
  }
  report(`bourrelets, onze points, corps à ${rotation}° (niveaux attendus de ${Math.min(...levels).toFixed(0)} à ${Math.max(...levels).toFixed(0)})`, Math.max(...gaps), LIMIT);
}
