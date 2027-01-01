// Contrôles chiffrés du rendu, dans les deux modes, sans fenêtre : ce que l'écran montre contre les formules de référence du modèle.
//
//   npm run controler-rendu [-- --rendu webgl2|webgpu] [--sans-images] [--panne corps|profil|air|bourrelets|secteur|moteurs|cables|voiles|cadrage|decoupe|couture|avant|tons]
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
const ark = createArk({ parameters: read('parametres'), cells: read('carte'), river: read('fleuve'), biomes: read('milieux'), nomenclature: read('nomenclature'), content: read('contenu') });
const { light, geometry } = ark, { size } = geometry, settings = light.settings;

/** Écart admis, en niveaux sur 255 ; l'arrondi de l'écran compte à lui seul pour 0,5. */
const LIMIT = 2;
/** Câbles : leur section a huit côtés, et non un cercle. On ne lit pas le tout dernier quart de pixel du bord, où cela se verrait. */
const CABLE_LIMIT = 5;
/** Réglages du trait, redits ici pour que le contrôle ne dépende pas du matériau : rayon minimal (pixels) et opacité du plus fin. */
const MIN_CABLE_RADIUS = 0.75, FAINTEST_CABLE = 0.5;
/** #ff8a3d en linéaire : couleur d'un élément mis en avant. */
const MARK = [1, 0.2542, 0.0467];
/** Le même à l'écran, et sa part sur toute la silhouette. */
const MARK_SCREEN = [255, 138, 61], veiled = (levels) => levels.map((v, i) => v * 0.7 + MARK_SCREEN[i] * 0.3);
/** Blanc de référence : architecture, 6.2. */
const WHITE = 232, WHITE_LIMIT = 6;
/** Part des pixels qui diffèrent de plus de 8 niveaux entre les deux modes. */
const MODE_LIMIT = 0.0005;
/** Milieu du creux de lumière, au droit de la tente froide. */
const DARKEST = ark.parameters.list('source_lumineuse.profil_eclairement').filter(([, share]) => share === 0).reduce((sum, [lon], _, all) => sum + lon / all.length, 0);
/** [longitude, x] : reliefs, mers et plaines, au centre et près des fonds. */
const REFERENCE_POINTS = [[0, 0], [75, 0], [DARKEST, 0], [-174, 0], [-62, 0], [0, 3000], [90, -4500]];
const ANGLES = [0, 37, -141.3];
/** Extinction nulle, pour lire une surface sans voile. */
const NO_AIR = [0, 0, 0];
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

/** Habillage : sujet au centre de la zone libre, rien d'autre que le ciel sous le panneau, désignation et ancrages d'accord, élément mis en avant. */
async function checkChrome(call, fault) {
  const insets = { left: 240, top: 30, right: 20, bottom: 70 }, none = { left: 0, top: 0, right: 0, bottom: 0 }, width = 800, height = 600;
  const spot = [40000, -3000, 0], side = 40, fov = 20, free = { x: insets.left + (width - insets.left - insets.right) / 2, y: insets.top + (height - insets.top - insets.bottom) / 2, half: height / 2 * Math.min((width - insets.left - insets.right) / width, (height - insets.top - insets.bottom) / height) };
  await call('open', { mode, plain: true, fault, width, height, plates: [plate('repere', spot, [-1, 0, 0], side)] });

  // 1. Une plaque visée tombe au centre de la zone libre, réduite comme l'écran entier pour tenir dans cette zone.
  await call('setInsets', insets);
  const away = 1000, pose = { position: [spot[0] - away, spot[1], spot[2]], target: spot, up: [0, 1, 0], fov, frame: 'body' }, reach = 40, offsets = Array.from({ length: 2 * reach }, (_, k) => k - reach);
  const light = (level) => ((level / 255 + 0.055) / 1.055) ** 2.4, off = [];
  const expected = side / away / Math.tan(fov / 2 * Math.PI / 180) * free.half;
  for (const [axis, center] of [[0, free.x], [1, free.y]]) {
    const levels = (await call('read', pose, {}, offsets.map((o) => (axis ? [free.x / width, (free.y + o + 0.5) / height] : [(free.x + o + 0.5) / width, free.y / height])))).map(([r]) => (r > 2 ? light(r) : 0)), top = Math.max(...levels);
    const total = levels.reduce((a, b) => a + b, 0) / top, middle = levels.reduce((a, b, k) => a + b * (offsets[k] + 0.5), 0) / top / total;
    off.push(Math.abs(middle), Math.abs(total - expected), Number.isFinite(center) ? 0 : 1);
  }
  report('cadrage dans la zone libre, centre et taille d\'une plaque (pixels)', Math.max(...off), 0.5);

  // 2. Dehors, sous la marge gauche : la même image qu'avec l'arche dans le dos, étoiles comprises. Dedans, l'image y passe.
  await call('open', { mode, fault, width, height });
  await call('setInsets', insets);
  const outside = { position: [-9000, 9000, 14000], target: [-1000, 0, 0], up: [0, 1, 0], fov: 45, frame: 'fixed' }, look = normalize(sub(outside.target, outside.position));
  const behind = { ...outside, position: addScaled(outside.position, look, 2e5), target: addScaled(outside.target, look, 2e5) };
  const under = await call('compare', outside, behind, { date: 0 }, [0, 0, insets.left, height]), beside = await call('compare', outside, behind, { date: 0 }, [insets.left + 1, 0, 8, height]);
  report('découpe sous le panneau, dehors : pire écart avec le ciel seul', under.worst, 1, ` ; ${under.lit} pixels d'étoiles sous le panneau, l'arche à côté : écart ${beside.worst}`);
  // À une échelle de rendu réduite, les pixels calculés ne tombent plus sur ceux de l'écran : rien ne doit baver sous le panneau.
  await call('setQuality', 'bas');
  const coarse = await call('compare', outside, behind, { date: 0 }, [0, 0, insets.left, height]);
  await call('setQuality', 'haut');
  report('découpe, qualité « bas »', coarse.worst, 1);
  report('découpe : étoiles absentes ou arche loin du bord', under.lit > 20 && beside.worst > 50 ? 0 : 1, 0);
  const inside = { position: polarPoint(-2000, 2500, 40), target: polarPoint(3000, 3500, 60), up: inward(40), fov: 60, frame: 'body' }, within = await call('compare', inside, behind, { date: 0 }, [0, 0, insets.left, height]);
  report('dedans, part noire sous le panneau', 1 - within.lit / insets.left / height, 0.02);

  // Couture : sous le panneau, le ciel de l'habillage dans la proportion demandée ; à côté, une bande de 90 pixels qui s'efface vers l'image.
  const columns = [20, 120, 230, 245, 262, 285, 310, 328, 340, 500], rows = [0.35, 0.5, 0.65], spots = columns.flatMap((x) => rows.map((y) => [(x + 0.5) / width, y])), space = [3, 6, 10];
  const plainView = await call('read', inside, { date: 0 }, spots);
  await call('setSeam', 0.8, 0.6);
  const sewn = await call('read', inside, { date: 0 }, spots);
  await call('setSeam', 0, 0);
  const share = (x) => (x < insets.left ? 0.6 : 0.8 * Math.max(0, 1 - (x + 0.5 - insets.left) / 90));
  report('couture au bord du panneau, pire écart sur trente points', Math.max(...sewn.map((levels, i) => gap(levels, plainView[i].map((v, k) => v + (space[k] - v) * share(columns[Math.floor(i / rows.length)]))))), 1.5, ` ; niveau le plus clair ${Math.max(...plainView.flat())}`);

  // 3. Les ancrages visibles sont dans la zone libre, et la souris y désigne bien l'élément. Exceptions : un câble qui passe devant ne cache
  // pas un point, une toile presque transparente laisse désigner ce qu'il y a derrière, et
  // sur un pétale la souris trouve ses moteurs.
  let wrong = 0, seen = 0;
  const names = ['corolle', 'petale', 'jupe', 'cables', 'paroi_perimetrique', 'bouclier_carburant', 'proue', 'mat', 'relief', 'ocean', 'plateforme', 'ville', 'source_lumineuse', 'tente_froide', 'reseau_fluvial', 'voile_ciel'], mistakes = [];
  for (const view of ['ensemble', 'corolle', 'glace', 'ouvert-60', 'interieur-haut', 'soleil-interieur', 'sol-loin', 'bascule-mi-course']) {
    await call('showView', view);
    for (const { element, x, y, visible, occluded } of (await call('anchors', names)).placements) if (visible && !occluded) {
      seen++;
      const hit = await call('elementAt', x, y), parts = new Set(ark.anchorsOf(element).parts);
      if (parts.has('petal-slab')) parts.add('petal-cells');
      if (x < insets.left || x > width - insets.right || y < insets.top || y > height - insets.bottom || !hit || !parts.has(hit.part) && !ark.parts.find((p) => p.id === hit.part).thin && [...parts].some((id) => ark.materials[ark.parts.find((p) => p.id === id).material].opacity >= 0.25)) { wrong++; mistakes.push(`${view} ${element} → ${hit?.part}`); }
    }
  }
  report(`ancrages, désignation différente sur ${seen}`, seen > 20 ? wrong : 99, 0, mistakes.length ? ` : ${mistakes.slice(0, 6).join(' ; ')}` : '');

  // Pointeur immobile pendant que le corps tourne, puis pointeur qui glisse en travers d'un pétale, moteurs et bords de cellules mêlés.
  await call('showView', 'corolle');
  const still = await call('steadiness', [[420, 200], [500, 300], [600, 250], [640, 420]], 40), sweep = (await call('sweep', [400, 150], [520, 330], 60)).filter((name, k, all) => name !== 'cables' && all.slice(0, k).findLast((n) => n !== 'cables') !== name);
  report('désignation, changements sous un pointeur immobile', still, 0);
  report(`désignation, changements en glissant sur la corolle, câbles à part (${sweep.join(' → ')})`, sweep.length - 1, 2);

  // 4. Mise en avant : orange, selon la lumière reçue ; rien ne se recompile, et l'image revient à l'identique.
  await call('open', { mode, plain: true, fault, width, height });
  const marks = [], flank = polarPoint(size.halfLength + 2500, 4600, 60), tile = geometry.cells.find((c) => c.tile && c.onGrid && c.id !== geometry.settings.silhouetteCell && c.x > 500), sea = geometry.cells.find((c) => c.nature === 'ocean' && !geometry.tileAt(c.lon, c.x));
  const shots = [['jupe', { position: [-5600, 20000, 0], target: [-5600, 6000, 0], up: [1, 0, 0], fov: 2, frame: 'fixed' }], ['bouclier_carburant', { position: addScaled(flank, radial(60), 3000), target: flank, up: [1, 0, 0], fov: 2, frame: 'fixed' }], ['plateforme', poseAbove(geometry.cellPoint(tile, 0, 0, 0), inward(tile.lon), 300, 2)], ['ocean', poseAbove(geometry.surfacePoint(sea.lon, sea.x, 0), inward(sea.lon), 300, 2)]];
  for (const [, p] of shots) await call('read', p, {});
  const before = await call('programs');
  let changed = 0;
  for (const [element, p] of shots) {
    const [plain] = await call('read', p, {});
    await call('highlight', element);
    const [marked, ...around] = await call('read', p, {}, [[0.5, 0.5], [0.49, 0.5], [0.51, 0.49], [0.5, 0.52], [0.505, 0.51]]);
    for (const other of around) marks.push(gap(other, marked)); // un aplat, sans grain
    await call('highlight', null);
    const [again] = await call('read', p, {});
    const base = plain.map(light), glow = Math.min(1, 0.2126 * base[0] + 0.7152 * base[1] + 0.0722 * base[2]) * 0.55 + 0.45;
    marks.push(gap(marked, veiled(linear(MARK.map((c, i) => base[i] * 0.15 + c * glow * 0.85)))));
    changed = Math.max(changed, gap(again, plain));
  }
  report('mise en avant, jupe, glace, plate-forme et océan', Math.max(...marks), LIMIT);
  // Une pièce cachée : sa silhouette passe à travers, pâle au milieu et franche au bord ; et une pièce minuscule est entourée d'un cercle.
  const whole = { position: [0, 0, 40000], target: [0, 0, 0], up: [0, 1, 0], fov: 20, frame: 'fixed' }, middle = [0.5, 0.5], [covered] = await call('read', whole, {}, [middle]);
  await call('highlight', 'moyeu');
  const [through] = await call('read', whole, {}, [middle]), edges = await call('orange');
  report('silhouette du Moyeu à travers la coque fermée', gap(through, veiled(covered)), LIMIT);
  report('contour du Moyeu, pixels manquants', edges > 80 ? 0 : 80 - edges, 0, ` ; ${edges} pixels orange`);
  await call('highlight', 'population');
  await call('read', whole, {});
  const circle = await call('orange');
  report('cercle autour d\'une pièce minuscule, pixels manquants', circle > 150 ? 0 : 150 - circle, 0, ` ; ${circle} pixels orange`);
  await call('highlight', null);
  await call('read', whole, {});
  report('orange restant ensuite', await call('orange'), 0);
  report('image d\'après la mise en avant', changed, 0);
  report('programmes compilés par la mise en avant', await call('programs') - before, 0);
  await call('setInsets', none);
}

/** Courbe de tons et blanc de référence : blanc mat sans ambiante ni air, par l'image finale de l'application. */
async function checkTone(call, fault) {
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
      await checkChrome(call, fault);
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
