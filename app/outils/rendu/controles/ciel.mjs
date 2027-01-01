// Groupe « ciel » : étoiles et lumière du dehors. Chaque calcul du rendu contre sa référence du modèle (src/model/sky.ts, exterior-light.ts).
import { readFileSync } from 'node:fs';
import { addScaled, dot, normalize, parseCatalogue, polarPoint, scale } from '../../../src/model/index.ts';
import { ark, gap, LIMIT, linear, plate, poseAbove, report, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['profil-depart', 'ciel-proue-an-800'];

/** Matière des plaques : du dehors, mate, sans métal ni motif, pour ne lire que la lumière reçue. Claire, et sombre là où la claire sature. */
const BARE = 'walkway-suit', DARK = 'skin-cut';

const outside = ark.outside(), { sky } = outside, { ceiling } = ark.light.settings.outside.stars;
const catalogue = parseCatalogue(readFileSync(new URL('../../../contenu/etoiles/etoiles.csv', import.meta.url), 'utf8')), LUMINANCE = [0.2126, 0.7152, 0.0722];
/** Repères autour de l'axe : vers la proue `along`, en s'éloignant de l'axe `out`. */
const normalAt = (lon, along, out) => { const d = polarPoint(0, 1, lon); return normalize([along, d[1] * out, d[2] * out]); };

async function checkStars({ call, mode, fault }) {
  // Côtés impairs : le milieu de l'image est le milieu d'un pixel, où l'étoile visée montre tout son éclat.
  await call('open', { mode, toneMapping: false, fault, width: 801, height: 601 });
  outside.setFaint(sky.faintLuminance(catalogue));
  let missed = 0, count = 0;
  const gaps = [];
  for (const [destination, date] of [['epsilon_eridani', 0], ['epsilon_eridani', 800], ['epsilon_eridani', 1600], ['proxima', 600]]) {
    const state = { date, destination, engines: 0 }, values = outside.update('appoint', ark.resolveState(state)), stars = sky.starsFor(catalogue, destination);
    // Le Soleil, l'étoile visée et Sirius, puis des étoiles ordinaires prises loin des précédentes ; aucune derrière l'arche, qui est loin sur le côté.
    const seen = stars.map((star) => ({ ...sky.appearance(star, date, destination), star })), bright = seen.filter((s) => { const level = s.illuminance * values.stars; return level > 0.15 && level < ceiling; });
    const nearby = [...bright].sort((a, b) => Math.hypot(...a.star.position) - Math.hypot(...b.star.position)).slice(0, 4);
    for (const { direction, illuminance, star } of [...nearby, bright[10], bright[40], seen.at(-1)]) {
      const level = illuminance * values.stars, side = direction[1] > 0 ? 1 : -1, eye = [0, side * 3e5, 0];
      if (seen.some((other) => other.star !== star && other.illuminance * values.stars > 0.01 && dot(other.direction, direction) > Math.cos(0.003))) continue;
      const [measured] = await call('read', { position: eye, target: addScaled(eye, direction, 1000), up: Math.abs(direction[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0], fov: 20, frame: 'fixed' }, state);
      const shown = star.color.map((c) => c * Math.min(level, ceiling)), off = gap(measured, linear(shown));
      count++; if (Math.max(...measured) < 5) missed++; else gaps.push(off);
    }
  }
  report(`étoiles absentes de leur place, sur ${count}`, missed, 0);
  report('étoiles, éclat et couleur', Math.max(...gaps), LIMIT);
}

async function checkSun({ call, mode, fault }) {
  const sun = sky.sunAt(0, 'epsilon_eridani').direction, state = { date: 0, engines: 0 }, points = [];
  // Au-dessus des passerelles, qui cacheraient les plaques.
  const clear = size.radius + 40, toward = Math.atan2(sun[2], -sun[1]) * 180 / Math.PI, edge = size.skirtX + (size.skirtRadius - clear) / Math.tan(Math.acos(-sun[0]));
  // De part et d'autre du bord de l'ombre de la jupe, ailleurs sur la coque, sur le cône, derrière un pétale et derrière un vide, devant la proue.
  for (const [x, r, lon, along, out] of [
    ...[-1500, -60, -6, -3, 0, 3, 6, 60, 1500].map((d) => [edge + d, clear, toward, 0, 1]), [0, clear, toward + 50, 0, 1], [0, clear, toward - 50, 0, 1], [4000, clear, toward + 80, 0, 1],
    [-10000, 2600, toward, -0.4, 1], [-9000, 3000, toward + 180, -0.4, 1], [-7000, 4300, toward + 10, -0.4, 1], [-7000, 4300, toward + 25, -0.4, 1], [6000, 2500, toward, -1, 0.2], [9000, 4800, toward, 0, 1],
  ]) points.push({ point: polarPoint(x, r, lon), normal: normalAt(lon, along, out) });
  await call('open', { mode, plain: true, lighting: 'soleil', fault, width: 400, height: 300, state, plates: points.map(({ point, normal }, k) => plate(`p${k}`, point, normal, 1.5, BARE)) });
  const values = outside.update('soleil', ark.resolveState(state)), gaps = [];
  for (const { point, normal } of points) {
    const expected = Math.max(0, dot(normal, values.direction)) * values.received[0] / Math.PI * outside.sunShare(point, values.direction, values.penumbra);
    gaps.push(gap((await call('read', poseAbove(point, normal, 12, 3, 'fixed'), state))[0], linear([expected, expected, expected])));
  }
  report(`Soleil du Départ et son ombre, ${points.length} points`, Math.max(...gaps), LIMIT);
}

async function checkGlow({ call, mode, fault }) {
  const points = [], state = { date: 100 };
  // À vingt mètres au moins de toute pièce : un miroir au ras d'une plaque la cacherait. Trois plaques au même point, tournées autrement, chacune devant son pétale.
  for (const [x, r, along, out, petal = 0] of [[-5600, 4700, -0.5, 1], [-7500, 3800, -0.5, 1], [-10000, 2400, -0.5, 1], [-8000, 5000, -0.2, 1, 2], [-8000, 5000, 1, 0, 4], [-8000, 5000, 0, -1, 6], [-6020, 6690, -0.87, -0.5], [-6000, 7200, 0.87, 0.5], [-12300, 130, 0, 1], [-4000, 5003, 0, 1], [6000, 5003, 0, 1]]) {
    const lon = ark.flip.petalLongitude(petal);
    points.push({ point: polarPoint(x, r, lon), normal: normalAt(lon, along, out) });
  }
  const values = outside.update('corolle', ark.resolveState(state)), gaps = [], tintOf = (id) => scale(ark.materials[id].colorLinear, 1 - ark.materials[id].metalness);
  for (const target of points) { target.radiance = outside.radiance(values, target.point, target.normal); target.material = Math.max(...target.radiance) < 1 ? BARE : DARK; }
  await call('open', { mode, toneMapping: false, lighting: 'corolle', fault, width: 400, height: 300, state, plates: points.map(({ point, normal, material }, k) => plate(`p${k}`, point, normal, 1.5, material)) });
  for (const { point, normal, radiance, material } of points) {
    const tint = tintOf(material);
    gaps.push(gap((await call('read', poseAbove(point, normal, 12, 3, 'fixed'), state))[0], linear(radiance.map((v, k) => v * tint[k]))));
  }
  report(`lueur de la corolle, ${points.length} points`, Math.max(...gaps), LIMIT);
  // Une seule plaque d'un kilomètre et demi, posée sur le cône : un calcul fait aux sommets, au lieu de chaque pixel, ne se verrait pas sur les petites.
  // Le cône lui-même ne sert pas : ses caissons ont chacun leur clarté.
  const attach = ark.flip.corolla(0).x, direct = [], across = ark.flip.petalLongitude(0) + 2, rise = size.corollaRadius - size.coneRadius, run = attach - size.coneX;
  const shade = tintOf(DARK), face = normalAt(across, -rise, run), slope = normalAt(across, run, rise), middle = addScaled(polarPoint(attach - 0.25 * run, size.corollaRadius - 0.25 * rise, across), face, 80);
  await call('open', { mode, toneMapping: false, lighting: 'corolle', fault, width: 400, height: 300, state, plates: [plate('grande', middle, face, 1500, DARK)] });
  for (const along of [-650, -300, 0, 350, 650]) {
    const point = addScaled(middle, slope, along), [measured] = await call('read', poseAbove(point, face, 30, 3, 'fixed'), state);
    direct.push(gap(measured, linear(outside.radiance(values, point, face).map((v, k) => v * shade[k]))));
  }
  report('lueur de la corolle d\'un bout à l\'autre d\'une grande face, le long du cône', Math.max(...direct), LIMIT);
  const before = await call('programs');
  for (const scheme of await call('lightings')) { await call('setLighting', scheme); await call('showView', 'profil-allume'); }
  report('programmes compilés en changeant de parti', await call('programs') - before, 0);
}

export async function controler(bench) { await checkStars(bench); await checkSun(bench); await checkGlow(bench); }
