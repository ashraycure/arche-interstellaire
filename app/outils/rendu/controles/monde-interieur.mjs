// Groupe « monde-interieur » : éclairement par le soleil intérieur, ombre, voile d'air, toile des voiles. Le secteur ouvert s'y contrôle aussi, sur l'océan.
import { add, addScaled, normalize, scale, sub } from '../../../src/model/index.ts';
import { ark, DARKEST, gap, geometry, inward, light, LIMIT, linear, lit, NO_AIR, plate, poseAbove, report, settings, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['interieur-haut', 'sol-silhouette'];

/** [longitude, x] : reliefs, mers et plaines, au centre et près des fonds. */
const REFERENCE_POINTS = [[0, 0], [75, 0], [DARKEST, 0], [-174, 0], [-62, 0], [0, 3000], [90, -4500]];
const ANGLES = [0, 37, -141.3];

export async function controler({ call, mode, fault }) {
  const at = (lon, x, h) => geometry.surfacePoint(lon, x, geometry.terrainAltitude(lon, x) + h);
  const plates = REFERENCE_POINTS.map(([lon, x], i) => plate(`plaque-${i}`, at(lon, x, 5), inward(lon), 20));
  const groundPoint = at(20, 0, 10), up = inward(20), ground = plate('sol-ombre', groundPoint, up, 60), shade = plate('porte-ombre', at(20, 0, 40), up, 12);
  // Voile d'air : plaque loin devant l'arche, tournée à l'opposé du soleil, donc noire ; et plaque claire vue à travers une partie de l'air.
  const far = [60000, 200, 0], ahead = [1, 0, 0], a = [2000, -1500, 0], b = [-2000, -2500, 400], facing = normalize(sub(b, a));
  const canvas = [40000, -3000, 0]; // une toile seule dans le noir, devant l'arche, tournée vers elle
  await call('open', { mode, plain: true, fault, width: 800, height: 600, plates: [...plates, ground, shade, plate('noire', far, ahead, 600), plate('oblique', a, facing, 400), plate('toile', canvas, [-1, 0, 0], 400, 'climate-veil')] });
  const noAir = () => call('setAir', NO_AIR, size.seaRadius, size.halfLength);
  await noAir();

  // 1. Éclairement : plaques aux points de référence, puis centres de trois plates-formes réelles, corps à l'arrêt et tourné.
  const cells = geometry.cells.filter((c) => c.tile && c.scale === 1 && Math.abs(c.x) < 4000), tiles = [0.1, 0.5, 0.9].map((t) => cells[Math.floor(t * cells.length)]);
  for (const rotation of ANGLES) {
    const measure = async (p, n) => gap((await call('read', poseAbove(p, n, 3), { rotation }))[0], linear(lit(light.irradiance(p, n))));
    const onPlates = [], onTiles = [];
    for (const p of plates) onPlates.push(await measure(p.anchor, inward(Math.atan2(p.anchor[2], -p.anchor[1]) * 180 / Math.PI)));
    for (const c of tiles) onTiles.push(await measure(geometry.cellPoint(c, 0, 0, 0), inward(c.lon)));
    report(`éclairement, sept plaques, corps à ${rotation}°`, Math.max(...onPlates), LIMIT);
    report(`éclairement, trois plates-formes, corps à ${rotation}°`, Math.max(...onTiles), LIMIT);
  }

  // Toile des voiles, de face puis de plus en plus de biais : opacité a / (a + (1 - a) |cos|), sur fond noir.
  const { opacity } = ark.materials['climate-veil'], films = [];
  for (const tilt of [0, 50, 75, 86]) {
    const c = Math.cos(tilt * Math.PI / 180), out = [-c, 0, Math.sqrt(1 - c * c)], [measured] = await call('read', { position: addScaled(canvas, out, 300), target: canvas, up: [0, 1, 0], fov: 1, frame: 'body' }, {});
    films.push(gap(measured, linear(lit(light.irradiance(canvas, [-1, 0, 0]) * opacity / (opacity + (1 - opacity) * c)))));
  }
  report('toile des voiles, de face à 86° de biais', Math.max(...films), LIMIT);

  // 2. Ombre reçue, corps tourné.
  const aside = addScaled(groundPoint, [1, 0, 0], 20), oblique = (p) => ({ position: add(addScaled(p, up, 6), [14, 0, 0]), target: p, up, fov: 20, frame: 'body' });
  const [dark] = await call('read', oblique(groundPoint), { rotation: 37 }), [bright] = await call('read', oblique(aside), { rotation: 37 });
  report('ombre pleine (niveau lu)', Math.max(...dark), 1);
  report('éclairement à côté de l\'ombre', gap(bright, linear(lit(light.irradiance(aside, up)))), LIMIT);

  // 3. Secteur ouvert, sur l'océan et corps tourné : ce qui est écarté, et rien de recompilé quand il s'anime.
  const sea = (lon) => poseAbove(geometry.surfacePoint(lon, 1792, 0), inward(lon), 300, 2), programs = await call('programs');
  const seen = async (lon, longitude, width) => Math.max(...(await call('read', sea(lon), { rotation: 37, opening: { longitude, width } }))[0]) > 20;
  let wrong = 0, total = 0;
  const expect = async (visible, ...args) => { total++; if (await seen(...args) !== visible) wrong++; };
  for (const [lon, visible] of [[-63.1, true], [-62.9, false], [-62, false], [-61.1, false], [-60.9, true]]) await expect(visible, lon, -62, 2);
  for (const [lon, visible] of [[178.9, true], [179.1, false], [-179.1, false], [-178.9, true]]) await expect(visible, lon, 180, 2); // à cheval sur ±180°
  for (let k = 0; k <= 20; k++) await expect(k / 20 < 0.52, -62, -62.26, k / 20); // ouverture animée, une valeur par image
  report(`secteur ouvert, lectures fausses sur ${total}`, wrong, 0);
  report('programmes compilés par l\'ouverture', await call('programs') - programs, 0);

  // 4. Voile d'air.
  await call('setAir', settings.airExtinction, 1e6, 1e6);
  const veils = [];
  for (const km of [1, 5, 10, 25]) veils.push(gap((await call('read', poseAbove(far, ahead, km * 1000, 1), {}))[0], linear(light.applyAir([0, 0, 0], km * 1000))));
  report('voile d\'air à 1, 5, 10 et 25 km', Math.max(...veils), LIMIT);
  // Trajet qui traverse un petit cylindre d'air, par le côté puis par les bouts ; longueur de référence par échantillonnage.
  const crossings = [];
  for (const [radius, half] of [[2000, 5000], [5000, 700]]) {
    const dense = scale(settings.airExtinction, 10), samples = 1e5, length = Math.hypot(...sub(b, a));
    let inside = 0;
    for (let i = 0; i < samples; i++) { const q = addScaled(a, sub(b, a), (i + 0.5) / samples); if (Math.abs(q[0]) < half && Math.hypot(q[1], q[2]) < radius) inside++; }
    const t = dense.map((k) => Math.exp(-k * length * inside / samples)), surface = lit(light.irradiance(a, facing));
    await call('setAir', dense, radius, half);
    const [measured] = await call('read', { position: b, target: a, up: [0, 0, 1], fov: 1, frame: 'body' }, { rotation: 37 });
    crossings.push(gap(measured, linear(surface.map((c, i) => c * t[i] + settings.airColor[i] * (1 - t[i])))));
  }
  report('voile d\'air, trajet en partie hors du cylindre, corps à 37°', Math.max(...crossings), LIMIT);
}
