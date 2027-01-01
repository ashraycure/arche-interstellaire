// Groupe « ciel » : étoiles et lumière du dehors. Chaque calcul du rendu contre sa référence du modèle (src/model/sky.ts, exterior-light.ts).
import { readFileSync } from 'node:fs';
import { addScaled, dot, normalize, parseCatalogue, polarPoint, scale } from '../../../src/model/index.ts';
import { ark, gap, LIMIT, linear, plate, poseAbove, report, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['profil-depart', 'ciel-proue-an-800'];

/** Opacité de la vitre d'essai (src/render/dev/samples.ts). */
const GLASS = 0.3;
/** Matière des plaques. */
const WHITE = { base: [1, 1, 1], metalness: 0, roughness: 1 };
const outside = ark.outside(), { sky } = outside, { stars: { ceiling }, scheme: chosen, jet } = ark.light.settings.outside;
const catalogue = parseCatalogue(readFileSync(new URL('../../../contenu/etoiles/etoiles.csv', import.meta.url), 'utf8')), LUMINANCE = [0.2126, 0.7152, 0.0722];
/** Repères autour de l'axe : vers la proue `along`, en s'éloignant de l'axe `out`. */
const normalAt = (lon, along, out) => { const d = polarPoint(0, 1, lon); return normalize([along, d[1] * out, d[2] * out]); };

async function checkStars({ call, mode, fault }) {
  // Côtés impairs : le milieu de l'image est le milieu d'un pixel, où l'étoile visée montre tout son éclat. Fond uni : la Voie lactée s'ajouterait à l'étoile.
  await call('open', { mode, toneMapping: false, fault, uniformSky: true, width: 801, height: 601 });
  outside.setFaint(sky.faintLuminance(catalogue));
  let missed = 0, count = 0;
  const gaps = [];
  for (const [destination, date] of [['epsilon_eridani', 0], ['epsilon_eridani', 800], ['epsilon_eridani', 1600], ['proxima', 600]]) {
    const state = { date, destination, engines: 0 }, values = outside.update(chosen, ark.resolveState(state)), stars = sky.starsFor(catalogue, destination);
    // Le Soleil, l'étoile visée et Sirius, puis des étoiles ordinaires prises loin des précédentes ; aucune derrière l'arche, qui est loin sur le côté.
    const seen = stars.map((star) => ({ ...sky.appearance(star, date, destination), star })), bright = seen.filter((s) => { const level = s.illuminance * values.stars; return level > 0.15 && level < ceiling; });
    const nearby = [...bright].sort((a, b) => Math.hypot(...a.star.position) - Math.hypot(...b.star.position)).slice(0, 4);
    for (const { direction, illuminance, star } of [...nearby, bright[10], bright[40], seen.at(-1)]) {
      const level = illuminance * values.stars, side = direction[1] > 0 ? 1 : -1, eye = [0, side * 3e5, 0];
      if (seen.some((other) => other.star !== star && other.illuminance * values.stars > 0.01 && dot(other.direction, direction) > Math.cos(0.003))) continue;
      const [measured] = await call('read', { position: eye, target: addScaled(eye, direction, 1000), up: Math.abs(direction[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0], fov: 20, frame: 'fixed' }, state);
      const shown = star.color.map((c) => c * Math.min(level, ceiling) + values.backdrop), off = gap(measured, linear(shown)); // l'étoile s'ajoute au fond uni du ciel
      count++; if (Math.max(...measured) < 5) missed++; else gaps.push(off);
    }
  }
  // Moteurs allumés : des étoiles dans l'axe du jet, dans la zone où il s'efface, et au-delà.
  const burning = { date: 100 }, values = outside.update(chosen, ark.resolveState(burning)), stars = sky.starsFor(catalogue, 'epsilon_eridani').slice(0, -1).map((star) => ({ ...sky.appearance(star, 100, 'epsilon_eridani'), star })), veiled = [];
  for (const [from, to] of [[0.6, jet.core], [jet.core, (jet.core + jet.edge) / 2], [(jet.core + jet.edge) / 2, jet.edge], [jet.edge, jet.edge + 5]]) {
    const off = ({ direction }) => Math.acos(-direction[0]) * 180 / Math.PI, { direction, illuminance, star } = stars.filter((s) => off(s) > from && off(s) < to && s.illuminance * values.stars < ceiling
      && !stars.some((other) => other.star !== s.star && other.illuminance * values.stars > 0.002 && dot(other.direction, s.direction) > Math.cos(0.003))).sort((a, b) => b.illuminance - a.illuminance)[0];
    const eye = [0, 3e5, 0], [measured] = await call('read', { position: eye, target: addScaled(eye, direction, 1000), up: [0, 1, 0], fov: 20, frame: 'fixed' }, burning);
    veiled.push(gap(measured, linear(star.color.map((c) => c * illuminance * values.stars * outside.jetVeil(values, direction) + values.backdrop))));
  }
  report('étoiles dans l\'axe du jet', Math.max(...veiled), LIMIT);
  report(`étoiles absentes de leur place, sur ${count}`, missed, 0);
  report('étoiles, éclat et couleur', Math.max(...gaps), LIMIT);
}

/** Ciel, reflet du ciel et appoint sur de vraies matières, de face et de biais, loin de l'arche : tout ce que reçoit une surface à l'ombre du Soleil. */
async function checkSky({ call, mode, fault }) {
  const ids = ['essai', 'link-rail', 'bearing', 'bow-structure', 'link-cable'], state = { date: 800 }, normal = normalize([0.3, 0.8, 0.5]), aside = normalize([0.8, -0.3, 0]), gaps = [];
  const places = ids.map((id, k) => [0, 2e5, 1e4 * k]);
  for (const lighting of ['relais_relief', 'longue_pose']) {
    await call('open', { mode, toneMapping: false, lighting, fault, width: 400, height: 300, state, plates: ids.map((id, k) => ({ ...plate(`m${k}`, places[k], normal, 4, id), frame: 'fixed' })) });
    outside.setFaint(sky.faintLuminance(catalogue));
    const values = outside.update(lighting, ark.resolveState(state));
    for (const [k, id] of ids.entries()) for (const lean of [0, 0.9, 2.5]) {
      const { colorLinear: base, metalness, roughness } = ark.materials[id] ?? { colorLinear: [1, 1, 1], metalness: 0, roughness: 1 }, view = normalize(addScaled(normal, aside, lean));
      const [measured] = await call('read', { position: addScaled(places[k], view, 20), target: places[k], up: aside, fov: 2, frame: 'fixed' }, state);
      gaps.push(gap(measured, linear(outside.surroundings(values, { base, metalness, roughness }, places[k], normal, view))));
    }
  }
  report(`ciel et son reflet, ${ids.length} matières, trois angles, deux partis`, Math.max(...gaps), LIMIT);
}

/** Le ciel se voit à travers une surface transparente, et non devant elle : une étoile n'y garde que la part que la surface laisse passer. */
async function checkOrder({ call, mode, fault }) {
  const state = { date: 800 }, values = outside.update(chosen, ark.resolveState(state)), stars = sky.starsFor(catalogue, 'epsilon_eridani').map((star) => ({ ...sky.appearance(star, 800, 'epsilon_eridani'), star }));
  const { direction, illuminance, star } = stars.find((s) => { const level = s.illuminance * values.stars; return level > 0.4 && level < 0.9 && s.direction[1] > 0.3 && !stars.some((other) => other !== s && other.illuminance * values.stars > 0.002 && dot(other.direction, s.direction) > Math.cos(0.008)); });
  const eye = [0, 3e5, 0], center = addScaled(eye, direction, 20), beside = normalize(addScaled(direction, normalize([direction[1], -direction[0], 0]), 0.005));
  await call('open', { mode, toneMapping: false, fault, width: 801, height: 601, state, plates: [plate('vitre', center, scale(direction, -1), 8, 'essai-vitre')] });
  const look = async (toward) => (await call('read', { position: eye, target: addScaled(eye, toward, 1000), up: [1, 0, 0], fov: 20, frame: 'fixed' }, state))[0];
  const back = (level) => (level / 255 <= 0.04045 ? level / 255 / 12.92 : ((level / 255 + 0.055) / 1.055) ** 2.4), bare = (await look(beside)).map(back);
  report('étoile vue à travers une surface transparente', gap(await look(direction), linear(bare.map((c, k) => c + (1 - GLASS) * star.color[k] * illuminance * values.stars))), LIMIT);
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
  // D'un bord à l'autre de la face d'un pétale éclairé, près de son petit bord et plus loin : aucun de ces points n'est à l'ombre de son propre pétale ni de la jupe.
  const lit = Array.from({ length: size.petalCount }, (_, k) => ark.flip.petalFrame(k, 0)).reduce((a, b) => (dot(b.Z, sun) > dot(a.Z, sun) ? b : a));
  for (const [share, y] of [[-0.95, 3500], [-0.6, 3500], [0, 3500], [0.6, 3500], [0.95, 3500], [0.8, 900]]) points.push({ point: addScaled(addScaled(addScaled(lit.position, lit.X, share * (size.petalInner + (size.petalOuter - size.petalInner) * y / size.petalLength)), lit.Y, y), lit.Z, 20), normal: lit.Z });
  await call('open', { mode, plain: true, lighting: 'soleil', fault, width: 400, height: 300, state, plates: points.map(({ point, normal }, k) => ({ ...plate(`p${k}`, point, normal, 1.5, 'essai'), frame: Math.hypot(point[1], point[2]) > size.radius && Math.abs(point[0]) < size.halfLength ? 'body' : 'fixed' })) });
  const values = outside.update('soleil', ark.resolveState(state)), gaps = [];
  for (const { point, normal } of points) {
    const expected = Math.max(0, dot(normal, values.direction)) * values.received[0] / Math.PI * outside.sunShare(point, values.direction, values.penumbra);
    gaps.push(gap((await call('read', poseAbove(point, normal, 12, 3, 'fixed'), state))[0], linear([expected, expected, expected])));
  }
  report(`Soleil du Départ et son ombre, ${points.length} points`, Math.max(...gaps), LIMIT);
}

async function checkGlow({ call, mode, fault }) {
  const points = [], state = { date: 100, engines: 0.45 }; // pendant l'extinction : ni saturé, ni noir, et déjà orangé
  // Trois plaques au même point, tournées autrement, chacune devant son pétale.
  for (const [x, r, along, out, petal = 0] of [[-5600, 4700, -0.5, 1], [-7500, 3800, -0.5, 1], [-10000, 2400, -0.5, 1], [-8000, 5000, -0.2, 1, 2], [-8000, 5000, 1, 0, 4], [-8000, 5000, 0, -1, 6], [-6000, 6550, -0.87, -0.5], [-6000, 7200, 0.87, 0.5], [-12300, 110, 0, 1], [-4000, 5003, 0, 1], [6000, 5003, 0, 1]]) {
    const lon = ark.flip.petalLongitude(petal);
    points.push({ point: polarPoint(x, r, lon), normal: normalAt(lon, along, out) });
  }
  // Un carré de trois kilomètres, couché le long du cône : un calcul fait à ses sommets, au lieu de chaque pixel, ne se verrait pas sur les petites plaques.
  const attach = ark.flip.corolla(0).x, across = ark.flip.petalLongitude(0) + 2, rise = size.corollaRadius - size.coneRadius, run = attach - size.coneX, lean = normalAt(across, -rise, run), middle = addScaled(polarPoint(attach - run / 2, size.corollaRadius - rise / 2, across), lean, 100);
  const down = normalize([-run, ...polarPoint(0, -rise, across).slice(1)]), large = [-1400, -900, -300, 400, 1300].map((d) => addScaled(middle, down, d));
  const plates = [...points.map(({ point, normal }, k) => ({ ...plate(`p${k}`, point, normal, 1.5, 'essai'), frame: 'fixed' })), { ...plate('grand', middle, lean, 3000, 'essai'), frame: 'fixed' }];
  await call('open', { mode, toneMapping: false, lighting: 'corolle', fault, width: 400, height: 300, state, plates });
  const values = outside.update('corolle', ark.resolveState(state)), read = async (point, normal) => gap((await call('read', poseAbove(point, normal, 12, 3, 'fixed'), state))[0], linear(outside.surroundings(values, WHITE, point, normal, normal))), gaps = [], direct = [];
  for (const { point, normal } of points) gaps.push(await read(point, normal));
  for (const point of large) direct.push(await read(point, lean));
  report(`lueur de la corolle, ${points.length} points`, Math.max(...gaps), LIMIT);
  report('lueur de la corolle sur une surface de 3 km', Math.max(...direct), LIMIT);
  const before = await call('programs');
  for (const scheme of await call('lightings')) { await call('setLighting', scheme); await call('showView', 'profil-allume'); }
  report('programmes compilés en changeant de parti', await call('programs') - before, 0);
}

export async function controler(bench) { await checkStars(bench); await checkOrder(bench); await checkSky(bench); await checkSun(bench); await checkGlow(bench); }
