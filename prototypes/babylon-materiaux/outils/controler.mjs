// Contrôles chiffrés des trois voies, dans les deux modes de rendu, sans fenêtre.
//
//   node prototypes/babylon-materiaux/outils/controler.mjs [--voies noeuds,greffon,complet] [--sans-images] [--captures dossier] [--panne corps|profil|air|bourrelets]
//
// Construire d'abord : npm run build --prefix prototypes/babylon-materiaux (et prototypes/babylon pour la comparaison au prototype P1).
// Code de sortie 1 si un contrôle dépasse sa limite. --panne introduit une faute volontaire : les contrôles doivent alors échouer.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArguments } from '../../commun/arguments.mjs';
import { isBuilt } from '../../commun/catalogue.mjs';
import { createArk } from '../../commun/ark.mjs';
import { isolateCanvas, pause, screenshot } from '../../commun/navigateur.mjs';
import { compareImages } from '../../commun/statistiques.mjs';
import sceneJson from '../../commun/scene.json' with { type: 'json' };
import { BACKENDS, ROUTES, address, open, openBrowser, openServer } from './banc.mjs';

const ark = createArk(sceneJson), lightColor = ark.bench('lightColor');
const LIMIT = 2; // niveaux sur 255
const MODE_LIMIT = 0.0005; // part des pixels qui diffèrent entre les deux modes
const REFERENCE_POINTS = [[0, 0], [75, 0], [149, 0], [-174, 0], [-62, 0], [0, 3000], [90, -4500]];
const VIEWS = { interieur: ['sol-nord', 'sol-est', 'relief-2000m'], exterieur: ['coque-50m'] };

/** Sans courbe de tons, le moteur écrit puissance 1/2,2. */
const level = (value) => 255 * Math.min(1, Math.max(0, value)) ** (1 / 2.2);
const gap = (measured, expected) => Math.max(...measured.map((v, i) => Math.abs(v - expected[i])));
const inward = (lon) => ark.radial(lon).map((v) => -v);
const along = (p, n, d) => p.map((v, i) => v + n[i] * d);
const above = (p, n, d, fov = 20) => ({ position: along(p, n, d), target: p, up: [1, 0, 0], fov });

const lines = [], failures = [];
function report(route, backend, what, value, limit, detail = '') {
  const ok = value <= limit;
  if (!ok) failures.push(`${route} ${backend} ${what}`);
  lines.push({ route, backend, what, value });
  console.log(`  ${ok ? 'bon   ' : 'ÉCHEC '} ${what} : ${Number(value.toPrecision(3))} (limite ${limit})${detail}`);
}

function reportImages(route, backend, what, a, b, limit) {
  const { part, pixels, ecart_max: largest } = compareImages(a, b);
  report(route, backend, what, part, limit, ` ; ${pixels} pixels, pire écart ${largest}`);
}

async function checkNumbers(session, server, route, backend, fault) {
  const call = (name, ...args) => session.page.evaluate((n, a) => window.__essai[n](...a), name, args);
  await open(session, address(server, 'babylon-materiaux', { voie: route, backend, scene: 'interieur', variante: 'blanc', mode: 'vue', res: '800x600', ...fault }));

  // 1. Éclairement : plaques blanches aux sept points de référence, puis centres de trois plates-formes réelles (instances).
  const plates = REFERENCE_POINTS.map(([lon, x], i) => ({ id: `plaque-${i}`, position: ark.surfacePoint(lon, x, ark.terrainAltitude(lon, x) + 5), normal: inward(lon), size: 20 }));
  const ownShade = { id: 'porte-ombre', position: ark.surfacePoint(20, 0, ark.terrainAltitude(20, 0) + 40), normal: inward(20), size: 12 };
  const ground = { id: 'sol-ombre', position: ark.surfacePoint(20, 0, ark.terrainAltitude(20, 0) + 10), normal: inward(20), size: 60 };
  await call('addPlates', [...plates, ownShade, ground]);
  const targets = plates.map((p) => ({ p: p.position, n: p.normal }));
  const tiles = ark.cells.filter((c) => c.tile && Math.abs(c.x) < 4000).filter((c, i, all) => i % Math.ceil(all.length / 3) === 1);
  for (const c of tiles) targets.push({ p: ark.cellPoint(c, 0, 0, 0), n: inward(c.lon) });
  for (const angle of [0, 37]) {
    await call('setBodyAngle', angle);
    const gaps = [];
    for (const { p, n } of targets) {
      const [measured] = await call('read', above(p, n, 3)), e = ark.irradiance(p, n);
      gaps.push(gap(measured, lightColor.map((c) => level(c * e))));
    }
    report(route, backend, `éclairement, sept plaques, corps à ${angle}°`, Math.max(...gaps.slice(0, 7)), LIMIT);
    report(route, backend, `éclairement, ${tiles.length} plates-formes, corps à ${angle}°`, Math.max(...gaps.slice(7)), LIMIT);
  }

  // 2. Ombre reçue, corps tourné : sous la plaque haute, noir ; à côté, l'éclairement de référence.
  const aside = (d) => along(ground.position, [1, 0, 0], d), oblique = (p) => ({ position: along(along(p, ground.normal, 6), [1, 0, 0], 14), target: p, up: ground.normal, fov: 20 });
  const [dark] = await call('read', oblique(ground.position)), [bright] = await call('read', oblique(aside(20)));
  report(route, backend, 'ombre pleine (niveau lu)', Math.max(...dark), 1);
  report(route, backend, 'éclairement à côté de l\'ombre', gap(bright, lightColor.map((c) => level(c * ark.irradiance(aside(20), ground.normal)))), LIMIT);

  // 3. Secteur ouvert : l'océan et la plaque de longitude -62° ; seules les matières concernées disparaissent.
  const sea = (lon) => { const p = ark.surfacePoint(lon, 1792, 0); return above(p, inward(lon), 300, 2); };
  const before = await call('programs');
  const seen = async (lon) => Math.max(...(await call('read', sea(lon)))[0]) > 20;
  await call('setSector', -63, -61);
  const expected = [[-63.1, true], [-62.9, false], [-62, false], [-61.1, false], [-60.9, true]];
  let wrong = 0;
  for (const [lon, visible] of expected) if (await seen(lon) !== visible) wrong++;
  for (let k = 0; k <= 20; k++) { // ouverture animée : une valeur par image, lue au même endroit
    await call('setSector', -62.5, -62.5 + k / 20);
    if (await seen(-62.02) !== (-62.5 + k / 20 <= -62.02)) wrong++;
  }
  await call('setSector', 0, 0);
  report(route, backend, 'secteur ouvert, lectures fausses sur 26', wrong, 0);
  report(route, backend, 'programmes recompilés par le secteur', await call('programs') - before, 0);

  // 4. Voile d'air sur un fond noir : plaque loin devant l'arche, tournée à l'opposé du fuseau. Cylindre d'air agrandi, pour aller à 25 km.
  const extinction = ark.bench('airExtinction'), far = [60000, 200, 0], ahead = [1, 0, 0];
  const a = [2000, -1500, 0], b = [-2000, -2500, 400], facing = b.map((v, i) => (v - a[i]) / Math.hypot(...b.map((w, j) => w - a[j])));
  await call('addPlates', [{ id: 'noire', position: far, normal: ahead, size: 600 }, { id: 'oblique', position: a, normal: facing, size: 400 }]);
  await call('setAir', extinction, 1e6, 1e6);
  const veils = [];
  for (const km of [1, 5, 10, 25]) {
    const [measured] = await call('read', { position: along(far, ahead, km * 1000), target: far, up: [0, 1, 0], fov: 1 });
    veils.push(gap(measured, ark.applyAir([0, 0, 0], km * 1000).map(level)));
  }
  report(route, backend, 'voile d\'air à 1, 5, 10 et 25 km', Math.max(...veils), LIMIT);

  // Trajet qui traverse un petit cylindre d'air, par le côté puis par les bouts ; longueur de référence par échantillonnage.
  const crossings = [];
  for (const [radius, half] of [[2000, 5000], [5000, 700]]) {
    const dense = 10 * extinction, samples = 1e5, total = Math.hypot(...b.map((v, i) => v - a[i]));
    let inside = 0;
    for (let i = 0; i < samples; i++) { const q = a.map((v, k) => v + (b[k] - v) * (i + 0.5) / samples); if (Math.abs(q[0]) < half && Math.hypot(q[1], q[2]) < radius) inside++; }
    const t = Math.exp(-dense * total * inside / samples), e = ark.irradiance(a, facing);
    await call('setAir', dense, radius, half);
    const [measured] = await call('read', { position: b, target: a, up: [0, 0, 1], fov: 1 });
    crossings.push(gap(measured, lightColor.map((c, i) => level(c * e * t + ark.bench('airColor')[i] * (1 - t)))));
  }
  report(route, backend, 'voile d\'air, trajet en partie hors du cylindre', Math.max(...crossings), LIMIT);
}

/** Une plate-forme écartée par le secteur ouvert ne doit plus porter d'ombre ; hors du secteur, elle la garde. */
async function checkCutShadow(session, server, route, backend, fault) {
  const call = (name, ...args) => session.page.evaluate((n, a) => window.__essai[n](...a), name, args);
  await open(session, address(server, 'babylon-materiaux', { voie: route, backend, scene: 'interieur', variante: 'blanc', mode: 'vue', res: '800x600', 'ombre-coupee': 1, ...fault }));
  const base = ark.terrainAltitude(20, 0), n = inward(20), p = ark.surfacePoint(20, 0, base + 10);
  await call('addPlates', [{ id: 'sol', position: p, normal: n, size: 60 }, { id: 'haute', material: 'ground', position: ark.surfacePoint(20, 0, base + 40), normal: n, size: 12 }]);
  const pose = { position: along(along(p, n, 6), [1, 0, 0], 14), target: p, up: n, fov: 20 };
  const [shaded] = await call('read', pose);
  await call('setSector', 19, 21);
  const [cleared] = await call('read', pose);
  report(route, backend, 'plate-forme hors secteur, son ombre (niveau lu)', Math.max(...shaded), 1);
  report(route, backend, 'plate-forme écartée, lumière rendue', gap(cleared, lightColor.map((c) => level(c * ark.irradiance(p, n)))), LIMIT);
}

/** Bourrelets : onze points d'une période, sous la lumière d'appoint, comparés à la normale calculée à partir de la flèche et de la période. */
async function checkRidges(session, server, route, backend, fault) {
  await open(session, address(server, 'babylon-materiaux', { voie: route, backend, scene: 'exterieur', variante: 'blanc', mode: 'vue', res: '800x600', ...fault }));
  const { period, height } = ark.materials.hull.pattern, lon = -150, out = ark.radial(lon), gaps = [], levels = [];
  const raw = ark.bench('spaceLightDirection'), light = raw.map((v) => v / Math.hypot(...raw)), steps = Math.round(ark.size.halfLength / period / 2);
  for (let k = 0; k <= 10; k++) {
    const phase = 0.03 + 0.94 * k / 10, t = 2 * phase - 1, x = -ark.size.halfLength + (steps + phase) * period;
    const slope = -height * t / Math.sqrt(Math.max(1 - t * t, 0.04)) * 2 / period, size = Math.hypot(1, slope), normal = [-slope / size, out[1] / size, out[2] / size];
    const p = ark.polarPoint(x, ark.size.R, lon), e = ark.bench('spaceLightIntensity') / Math.PI * Math.max(0, normal.reduce((s, v, i) => s + v * light[i], 0));
    const [[measured]] = [await session.page.evaluate((pose) => window.__essai.read(pose), above(p, out, 20, 10))];
    gaps.push(gap(measured, [e, e, e].map(level)));
    levels.push(level(e));
  }
  report(route, backend, `bourrelets, onze points (niveaux attendus de ${Math.min(...levels).toFixed(0)} à ${Math.max(...levels).toFixed(0)})`, Math.max(...gaps), LIMIT);
}

async function capture(session, view, size) {
  await session.page.evaluate((id) => window.__bench.setView(id), view);
  await pause(100);
  return screenshot(session, size);
}

async function captureViews(session, server, candidate, query, folder, name) {
  const shots = {};
  for (const [scene, views] of Object.entries(VIEWS)) {
    await open(session, address(server, candidate, { ...query, scene, mode: 'vue' }));
    const size = await isolateCanvas(session.page);
    for (const view of views) {
      shots[view] = await capture(session, view, size);
      if (folder) writeFileSync(join(folder, `${name}-${view}.png`), shots[view]);
    }
  }
  return shots;
}

async function main() {
  const { options } = parseArguments(process.argv.slice(2), { values: ['voies', 'captures', 'panne'], flags: ['sans-images'] });
  const routes = options.voies?.split(',') ?? ROUTES;
  if (options.captures) mkdirSync(options.captures, { recursive: true });
  const fault = options.panne ? { panne: options.panne } : {};
  const server = await openServer(), session = await openBrowser({ width: 1920, height: 1080 });
  try {
    for (const route of routes) for (const backend of BACKENDS) {
      console.log(`${route}, ${backend}`);
      await checkNumbers(session, server, route, backend, fault);
      await checkCutShadow(session, server, route, backend, fault);
      await checkRidges(session, server, route, backend, fault);
    }
    if (!options['sans-images']) {
      const reference = isBuilt('babylon') ? {} : null;
      if (reference) for (const backend of BACKENDS) reference[backend] = await captureViews(session, server, 'babylon', { backend }, options.captures, `p1-${backend}`);
      for (const route of routes) {
        console.log(`${route}, images (part des pixels qui diffèrent de plus de 8/255)`);
        const shots = {};
        for (const backend of BACKENDS) shots[backend] = await captureViews(session, server, 'babylon-materiaux', { voie: route, backend }, options.captures, `${route}-${backend}`);
        const turned = await captureViews(session, server, 'babylon-materiaux', { voie: route, backend: 'webgl2', corps: 37 }, options.captures, `${route}-corps37`);
        for (const view of Object.values(VIEWS).flat()) {
          reportImages(route, 'les deux', `${view}, WebGL 2 contre WebGPU`, shots.webgl2[view], shots.webgpu[view], MODE_LIMIT);
          if (view !== 'coque-50m') reportImages(route, 'webgl2', `${view}, corps à 0° contre 37°`, shots.webgl2[view], turned[view], MODE_LIMIT);
          if (reference) reportImages(route, 'webgl2', `${view}, contre le prototype P1`, shots.webgl2[view], reference.webgl2[view], MODE_LIMIT);
        }
      }
    }
  } finally {
    await session.close();
    await server.close();
  }
  console.log(failures.length ? `\n${failures.length} contrôle(s) en échec :\n  ${failures.join('\n  ')}` : '\nTout est bon.');
  return failures.length ? 1 : 0;
}

main().then((code) => process.exit(code), (error) => { console.error(`ERREUR : ${error.message}`); process.exit(1); });
