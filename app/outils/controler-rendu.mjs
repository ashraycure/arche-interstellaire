// Contrôles chiffrés du rendu, dans les deux modes, sans fenêtre : ce que l'écran montre contre les formules de référence du modèle.
//
//   npm run controler-rendu [-- --rendu webgl2|webgpu] [--sans-images] [--panne corps|profil|air|bourrelets|secteur|moteurs|tons]
//
// Code de sortie 1 si un contrôle dépasse sa limite. --panne introduit une faute volontaire : le contrôle concerné doit alors échouer.
// Surfaces de mesure : plaques blanches et mates, posées là où la référence est connue exactement, et pièces réelles de l'arche.
import { readFileSync } from 'node:fs';
import { createArk, add, addScaled, bodyToFixed, cross, dot, normalize, quaternionFromBasis, radial, polarPoint, scale, sub } from '../src/model/index.ts';
import { toScreen } from '../src/render/tone.ts';
import { parseArguments } from './banc/arguments.mjs';
import { screenshot } from './navigateur.mjs';
import { MODES, openPage } from './rendu/banc.mjs';

const read = (name) => JSON.parse(readFileSync(new URL(`../genere/${name}.json`, import.meta.url), 'utf8'));
const ark = createArk({ parameters: read('parametres'), cells: read('carte'), biomes: read('milieux'), nomenclature: read('nomenclature'), content: read('contenu') });
const { light, geometry } = ark, { size } = geometry, settings = light.settings;

/** Écart admis, en niveaux sur 255 ; l'arrondi de l'écran compte à lui seul pour 0,5. */
const LIMIT = 2;
/** Blanc de référence : architecture, 6.2. */
const WHITE = 232, WHITE_LIMIT = 6;
/** Part des pixels qui diffèrent de plus de 8 niveaux entre les deux modes. */
const MODE_LIMIT = 0.0005;
/** [longitude, x] : reliefs, mers et plaines, au centre et près des fonds. */
const REFERENCE_POINTS = [[0, 0], [75, 0], [149, 0], [-174, 0], [-62, 0], [0, 3000], [90, -4500]];
const ANGLES = [0, 37, -141.3];
/** Vue où l'ombre portée se voit. */
const ROUND_TRIP = 'sol-silhouette';
const VIEWS = ['ensemble', 'corolle', 'glace', 'coque-50m', 'ouvert-60', 'ouvert-180-tourne', 'interieur-haut', 'sol-silhouette', 'bascule-mi-course'];

const linear = (v) => toScreen(v, 1, false), toned = (v) => toScreen(v, settings.exposure);
const gap = (measured, expected) => Math.max(...measured.map((v, i) => Math.abs(v - expected[i])));
const inward = (lon) => scale(radial(lon), -1);
/** Radiance d'un blanc mat éclairé par le soleil intérieur, avec cette part de E0. */
const lit = (e) => settings.interiorColor.map((c) => c * settings.interiorIntensity / Math.PI * e);
const poseAbove = (p, n, d, fov = 20, frame = 'body') => ({ position: addScaled(p, n, d), target: p, up: Math.abs(n[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0], fov, frame });
function plate(id, anchor, normal, side, material = 'person') {
  const X = normalize(cross(Math.abs(normal[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], normal));
  return { id, material, anchor, quaternion: quaternionFromBasis(X, normal, cross(X, normal)), size: side };
}

const failures = [];
let mode = '';
function report(what, value, limit, detail = '') {
  const ok = value <= limit;
  if (!ok) failures.push(`${mode} : ${what}`);
  console.log(`  ${ok ? 'bon   ' : 'ÉCHEC '} ${what} : ${Number(value.toPrecision(3))} (limite ${limit})${detail}`);
}

async function checkInterior(call, fault) {
  const at = (lon, x, h) => geometry.surfacePoint(lon, x, geometry.terrainAltitude(lon, x) + h);
  const plates = REFERENCE_POINTS.map(([lon, x], i) => plate(`plaque-${i}`, at(lon, x, 5), inward(lon), 20));
  const groundPoint = at(20, 0, 10), up = inward(20), ground = plate('sol-ombre', groundPoint, up, 60), shade = plate('porte-ombre', at(20, 0, 40), up, 12);
  // Voile d'air : plaque loin devant l'arche, tournée à l'opposé du soleil, donc noire ; et plaque claire vue à travers une partie de l'air.
  const far = [60000, 200, 0], ahead = [1, 0, 0], a = [2000, -1500, 0], b = [-2000, -2500, 400], facing = normalize(sub(b, a));
  await call('open', { mode, plain: true, fault, width: 800, height: 600, plates: [...plates, ground, shade, plate('noire', far, ahead, 600), plate('oblique', a, facing, 400)] });
  const noAir = () => call('setAir', 0, size.seaRadius, size.halfLength);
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
    const dense = 10 * settings.airExtinction, samples = 1e5, length = Math.hypot(...sub(b, a));
    let inside = 0;
    for (let i = 0; i < samples; i++) { const q = addScaled(a, sub(b, a), (i + 0.5) / samples); if (Math.abs(q[0]) < half && Math.hypot(q[1], q[2]) < radius) inside++; }
    const t = Math.exp(-dense * length * inside / samples), surface = lit(light.irradiance(a, facing));
    await call('setAir', dense, radius, half);
    const [measured] = await call('read', { position: b, target: a, up: [0, 0, 1], fov: 1, frame: 'body' }, { rotation: 37 });
    crossings.push(gap(measured, linear(surface.map((c, i) => c * t + settings.airColor[i] * (1 - t)))));
  }
  report('voile d\'air, trajet en partie hors du cylindre, corps à 37°', Math.max(...crossings), LIMIT);
}

/** Exterieur : bourrelets de la coque sous la lumière d'appoint, et moteurs. */
async function checkExterior(call, fault) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  const sun = normalize(settings.exteriorDirection), lambert = (n) => settings.exteriorIntensity / Math.PI * Math.max(0, dot(n, sun));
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

  // Ouverture du moteur central d'une cellule de pétale : émission proportionnelle à l'état des moteurs.
  const part = ark.parts.find((p) => p.id === 'petal-cells'), state = ark.stateAt(0), { mesh } = part.shape(state, 'haut')[0], frame = part.placement(state), material = ark.materials['petal-cell'];
  const vertex = Math.floor(mesh.vertexCount / 2), p = mesh.positions, uv = mesh.uvs, local = [p[3 * vertex] - uv[2 * vertex], p[3 * vertex + 1] - uv[2 * vertex + 1], p[3 * vertex + 2]];
  const q = [...frame.quaternions.slice(0, 4)], turn = (v) => { const u = [q[0], q[1], q[2]], t = scale(cross(u, v), 2); return add(addScaled(v, t, q[3]), cross(u, t)); };
  const point = add([...frame.anchors.slice(0, 3)], turn(local)), normal = turn([0, 0, 1]), glow = [];
  for (const engines of [0, 0.05, 0.15, 0.3]) {
    const [measured] = await call('read', poseAbove(point, normal, 15, 5, 'fixed'), { engines });
    glow.push(gap(measured, linear(material.colorLinear.map((c) => c * (material.emissive * engines + 0.06 * lambert(normal))))));
  }
  report('moteurs, émission de 0 à 30 %', Math.max(...glow), LIMIT);
}

/** Courbe de tons et blanc de référence : blanc mat sans ambiante ni air, par l'image finale de l'application. */
async function checkTone(call, fault) {
  const best = light.gainTable.reduce((a, b) => (b[1] > a[1] ? b : a))[0], lons = [best, 75, 149, -62];
  const plates = lons.map((lon, i) => plate(`blanc-${i}`, geometry.surfacePoint(lon, 0, geometry.terrainAltitude(lon, 0) + 5), inward(lon), 20));
  await call('open', { mode, plain: true, toneMapping: true, fault, width: 800, height: 600, plates });
  await call('setAir', 0, size.seaRadius, size.halfLength);
  const gaps = [];
  for (const [i, lon] of lons.entries()) {
    const [measured] = await call('read', poseAbove(plates[i].anchor, inward(lon), 3), {});
    gaps.push(gap(measured, toned(lit(light.irradiance(plates[i].anchor, inward(lon))))));
    if (i === 0) report(`blanc de référence, écart à ${WHITE} (lu : ${measured.join(', ')})`, gap(measured, [WHITE, WHITE, WHITE]), WHITE_LIMIT);
  }
  report('courbe de tons, quatre éclairements', Math.max(...gaps), LIMIT);
}

/** Part des pixels dont une composante diffère de plus de 8 niveaux, et pire écart : comparés dans la page, qui sait lire un PNG. */
const compare = (page, a, b) => page.evaluate(async (first, second) => {
  const pixels = async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob()), c = new OffscreenCanvas(image.width, image.height).getContext('2d');
    c.drawImage(image, 0, 0);
    return c.getImageData(0, 0, image.width, image.height).data;
  };
  const [p, q] = [await pixels(first), await pixels(second)];
  let count = 0, worst = 0;
  for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); if (d > 8) count++; if (d > worst) worst = d; }
  return { part: count / (p.length / 4), count, worst };
}, a.toString('base64'), b.toString('base64'));

async function main() {
  const { options } = parseArguments(process.argv.slice(2), { values: ['rendu', 'panne'], flags: ['sans-images'] }), fault = options.panne ?? null;
  const modes = options.rendu ? [options.rendu] : MODES, { session, call, close } = await openPage();
  try {
    for (mode of modes) {
      console.log(mode);
      await checkInterior(call, fault);
      await checkExterior(call, fault);
      await checkTone(call, fault);
    }
    if (!options['sans-images'] && modes.length === 2) {
      const shots = {};
      for (mode of modes) {
        await call('open', { mode, fault });
        shots[mode] = {};
        const shoot = async (view) => { await call('showView', view); return screenshot(session, { width: 1280, height: 720 }); };
        for (const view of VIEWS) shots[mode][view] = await shoot(view);
        // Aller et retour de qualité et de taille : l'image doit revenir à l'identique, ombres comprises.
        console.log(mode);
        for (const level of ['bas', 'moyen']) { await call('setQuality', level); await shoot(ROUND_TRIP); }
        await call('resize', 900, 500); await shoot(ROUND_TRIP);
        await call('resize', 1280, 720); await call('setQuality', 'haut');
        const { part, worst } = await compare(session.page, shots[mode][ROUND_TRIP], await shoot(ROUND_TRIP));
        report('même image après un aller et retour de qualité et de taille', part, 0, ` ; pire écart ${worst}`);
      }
      mode = 'les deux modes';
      console.log(`${mode}, part des pixels qui diffèrent de plus de 8/255`);
      for (const view of VIEWS) { const { part, count, worst } = await compare(session.page, shots.webgl2[view], shots.webgpu[view]); report(view, part, MODE_LIMIT, ` ; ${count} pixels, pire écart ${worst}`); }
    }
    const noise = session.log.filter(({ type }) => ['error', 'exception', 'réseau'].includes(type));
    mode = 'page';
    report('erreurs dans la console', noise.length, 0, noise.slice(0, 3).map(({ text }) => `\n    ${text.slice(0, 400)}`).join(''));
  } finally { await close(); }
  console.log(failures.length ? `\n${failures.length} contrôle(s) en échec :\n  ${failures.join('\n  ')}` : '\nTout est bon.');
  return failures.length ? 1 : 0;
}

main().then((code) => process.exit(code), (error) => { console.error(`ERREUR : ${error.message}`); process.exit(1); });
