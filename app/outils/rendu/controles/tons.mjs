// Image finale : blanc de référence et courbe de tons. Commun à tous les groupes.
import { DARKEST, gap, geometry, inward, light, LIMIT, lit, NO_AIR, plate, poseAbove, report, size, toned } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['ensemble'];

/** Blanc de référence : architecture, 6.2. */
const WHITE = 232, WHITE_LIMIT = 6;

/** Courbe de tons et blanc de référence : blanc mat sans ambiante ni air, par l'image finale de l'application. */
export async function controler({ call, mode, fault }) {
  const best = light.gainTable.reduce((a, b) => (b[1] > a[1] ? b : a))[0], lons = [best, 75, DARKEST, -62];
  const plates = lons.map((lon, i) => plate(`blanc-${i}`, geometry.surfacePoint(lon, 0, geometry.terrainAltitude(lon, 0) + 5), inward(lon), 20));
  await call('open', { mode, plain: true, toneMapping: true, fault, width: 800, height: 600, plates });
  await call('setAir', NO_AIR, size.seaRadius, size.halfLength);
  const gaps = [];
  for (const [i, lon] of lons.entries()) {
    const [measured] = await call('read', poseAbove(plates[i].anchor, inward(lon), 3), {});
    gaps.push(gap(measured, toned(lit(light.irradiance(plates[i].anchor, inward(lon))))));
    if (i === 0) report(`blanc de référence, écart à ${WHITE} (lu : ${measured.join(', ')})`, gap(measured, [WHITE, WHITE, WHITE]), WHITE_LIMIT);
  }
  report('courbe de tons, quatre éclairements', Math.max(...gaps), LIMIT);
}
