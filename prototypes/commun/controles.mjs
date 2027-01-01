// Contrôles du socle : node prototypes/commun/controles.mjs [--arbres]  (--arbres produit aussi tous les arbres du niveau C).
import { readFileSync } from 'node:fs';
import { createArk } from './ark.mjs';
import { dot, distance, length, normalize, sub } from './math.mjs';
import { buildExterior, buildInterior, buildOceanPatch, countParts } from './meshes.mjs';
import { buildTreeMeshes, generateDetailTrees, generateTrees, levelCells, treeTarget, writeTreeMatrices } from './trees.mjs';
import { listViews, pathPose, poseBasis, viewPose } from './views.mjs';

const ark = createArk(JSON.parse(readFileSync(new URL('./scene.json', import.meta.url), 'utf8')));
const faults = [];
const check = (ok, text) => { if (!ok) faults.push(text); };
const close = (a, b, eps, text) => check(Math.abs(a - b) <= eps, `${text} : ${a} au lieu de ${b}`);
const fmt = (n) => Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ');

function checkMesh(m) {
  for (const key of ['positions', 'normals', 'uvs', 'colors']) if (m[key]) check(m[key].every(Number.isFinite), `${m.id} : ${key} non finies`);
  check(m.normals.length === m.positions.length && m.uvs.length / 2 === m.vertexCount, `${m.id} : tailles de tableaux`);
  check(m.indices.every((i) => i < m.vertexCount), `${m.id} : indice hors bornes`);
  check(m.triangleCount > 0, `${m.id} : aucun triangle`);
  let flat = 0, against = 0;
  for (let i = 0; i < m.normals.length; i += 3) if (Math.abs(Math.hypot(m.normals[i], m.normals[i + 1], m.normals[i + 2]) - 1) > 1e-3) flat++;
  const at = (i) => [m.positions[3 * i], m.positions[3 * i + 1], m.positions[3 * i + 2]];
  for (let t = 0; t < m.indices.length; t += 3) {
    const [a, b, c] = [m.indices[t], m.indices[t + 1], m.indices[t + 2]], p = at(a), u = sub(at(b), p), v = sub(at(c), p);
    const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (dot(f, [0, 1, 2].map((k) => m.normals[3 * a + k] + m.normals[3 * b + k] + m.normals[3 * c + k])) < -1e-9) against++;
  }
  check(!flat, `${m.id} : ${flat} normales non unitaires`);
  check(!against, `${m.id} : ${against} triangles à l'envers`);
}

const scenes = { exterieur: buildExterior(ark), interieur: buildInterior(ark) };
for (const [key, parts] of Object.entries(scenes)) {
  console.log(`\nScène ${key}`);
  const groups = new Map();
  for (const p of parts) {
    checkMesh(p.mesh);
    for (const a of ['anchors', 'quaternions', 'scales']) check(p.instances[a].every(Number.isFinite), `${p.id} : ${a} non finies`);
    const name = p.id.replace(/^tile-.*/, 'tile-… (réduites)').replace(/^relief-\d/, 'relief-0…2');
    const g = groups.get(name) ?? { v: 0, t: 0, n: 0, d: 0 };
    g.v += p.mesh.vertexCount; g.t += p.mesh.triangleCount; g.n += p.instances.count; g.d += p.mesh.triangleCount * p.instances.count;
    groups.set(name, g);
  }
  for (const [name, g] of groups) console.log(`  ${name.padEnd(22)} ${fmt(g.v).padStart(8)} sommets ${fmt(g.t).padStart(8)} triangles × ${String(g.n).padStart(4)} = ${fmt(g.d).padStart(8)}`);
  const c = countParts(parts);
  console.log(`  total : ${c.parts} pièces, ${fmt(c.instances)} instances, ${fmt(c.triangles)} triangles stockés, ${fmt(c.drawnTriangles)} dessinés`);
}
const patch = buildOceanPatch(ark);
checkMesh(patch);
console.log(`\nOcéan proche : ${fmt(patch.vertexCount)} sommets, ${fmt(patch.triangleCount)} triangles`);

// Repère : le sol avance vers l'est, le nord est à la proue, la main droite est respectée.
{
  const f = ark.surfaceFrame(40, 1000), [e, u, n] = [f.east, f.up, f.north];
  close(dot([u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], n), 1, 1e-12, 'haut × est = nord');
  const q = ark.toSurface(ark.surfacePoint(-73.25, 812, 12.5));
  close(q.lon, -73.25, 1e-9, 'longitude'); close(q.altitude, 12.5, 1e-9, 'altitude');
  close(ark.capOuterAt(5000).x, 5000, 1e-6, 'bord du fond'); close(ark.capOuterAt(500).x, 1900, 1e-6, 'bout du col');
  close(ark.capDepth(3000), 2260, 1e-6, 'profil du fond à 3000 m');
  close(ark.spindleRadius(0), 670, 1e-9, 'fuseau au milieu'); close(ark.spindleRadius(1400), 550, 1e-9, 'fuseau au bout');
  close(ark.mastRadius(0), 58, 1e-9, 'mât au palier'); close(ark.mastRadius(6200), 190, 1e-9, 'mât au renflement');
  const petal = scenes.exterieur.find((p) => p.id === 'petal-slab');
  let rim = 0, tail = 0;
  const { instanceMatrix } = await import('./meshes.mjs');
  const m = instanceMatrix(petal.instances, 0), P = petal.mesh.positions;
  for (let i = 0; i < P.length; i += 3) { const w = [0, 1, 2].map((a) => m[a] * P[i] + m[4 + a] * P[i + 1] + m[8 + a] * P[i + 2] + m[12 + a]); tail = Math.min(tail, w[0]); if (Math.abs(P[i]) < 300 && P[i + 1] > 5900) rim = Math.max(rim, Math.hypot(w[1], w[2])); }
  console.log(`Corolle : recule jusqu'à x = ${tail.toFixed(0)} m`);
}

console.log('\nÉclairement de référence (fraction de E0, sol horizontal)');
for (const [lon, x] of [[0, 0], [75, 0], [149, 0], [-174, 0], [-62, 0], [0, 3000], [90, -4500]]) {
  const p = ark.surfacePoint(lon, x, 0), n = ark.surfaceFrame(lon, x).up;
  console.log(`  longitude ${String(lon).padStart(5)}°, x ${String(x).padStart(6)} m : g = ${ark.lightGain(lon).toFixed(4)}, E/E0 = ${ark.irradiance(p, n).toFixed(4)}`);
}
console.log('Voile d\'air : transmittance à 1, 5, 10 et 25 km :', [1e3, 5e3, 1e4, 25e3].map((d) => ark.airTransmittance(d).toFixed(4)).join(', '));
console.log('Vagues :', ark.waves.map((w) => `${w.wavelength.toFixed(1)} m / ${(2 * Math.PI / w.omega).toFixed(1)} s / ${w.amplitude} m`).join(' ; '));

// Arbres
const trees = buildTreeMeshes(ark);
for (const [k, m] of Object.entries(trees)) { checkMesh(m); console.log(`${k === 'fine' ? '\n' : ''}Arbre ${k.padEnd(6)} : ${m.vertexCount} sommets, ${m.triangleCount} triangles, hauteur ${m.bounds.max[1].toFixed(1)} m`); }
for (const level of ['A', 'B', 'C']) {
  const cells = levelCells(ark, level), made = level !== 'C' || process.argv.includes('--arbres');
  let count = 0, blocks = 0;
  const start = performance.now();
  if (made) for (const c of cells) { const t = generateTrees(ark, c); count += t.count; blocks += t.blocks.length; check(t.data.every(Number.isFinite), `${c.id} : arbres non finis`); check(t.blocks.reduce((s, b) => s + b.count, 0) === t.count, `${c.id} : blocs`); }
  console.log(`Niveau ${level} : ${cells.length} cases, visé ${fmt(cells.reduce((s, c) => s + treeTarget(ark, c), 0))} arbres${made ? `, produits ${fmt(count)} en ${blocks} blocs (${(performance.now() - start).toFixed(0)} ms)` : ''}`);
}
{
  const a = generateTrees(ark, ark.forestCell), b = generateTrees(ark, ark.forestCell);
  check(a.data.every((v, i) => v === b.data[i]), 'arbres non reproductibles');
  check(writeTreeMatrices(a, 0, 100).every(Number.isFinite), 'matrices d\'arbres');
  console.log(`Hexagone détaillé : ${generateDetailTrees(ark).count} arbres`);
}

// Vues et trajets
console.log('\nVues');
const spot = (p) => { const q = ark.toPolar(p); return `x ${q.x.toFixed(1)}, r ${q.r.toFixed(1)}, lon ${q.lon.toFixed(2)}°, altitude ${(ark.size.seaRadius - q.r).toFixed(1)}`; };
for (const v of listViews(ark)) {
  const p = viewPose(ark, v.id), b = poseBasis(p);
  check([...p.position, ...p.target, ...p.up, ...b.right].every(Number.isFinite), `${v.id} : pose non finie`);
  check(Math.abs(dot(normalize(p.up), b.forward)) < 0.98, `${v.id} : verticale presque confondue avec le regard`);
  console.log(`  ${v.id.padEnd(17)} ${v.group.padEnd(11)} ${spot(p.position)} ; cible à ${distance(p.position, p.target).toPrecision(4)} m ; obstacle à ${p.clearance.toPrecision(3)} m`);
}
console.log('\nTrajets');
for (const path of ark.data.paths) {
  const scene = path.group === 'exterieur' ? 'exterieur' : 'interieur', steps = 2000;
  let last = null, worstTurn = 0, lowest = Infinity, crossing = null;
  for (let i = 0; i <= steps; i++) {
    const p = pathPose(ark, path.id, i / steps), b = poseBasis(p), q = ark.toPolar(p.position);
    check([...p.position, ...b.right, ...b.up].every(Number.isFinite), `${path.id} : pose non finie à ${i / steps}`);
    if (last) {
      worstTurn = Math.max(worstTurn, Math.acos(Math.min(1, dot(last.b.forward, b.forward))) * steps / 20 * 180 / Math.PI, Math.acos(Math.min(1, dot(last.b.up, b.up))) * steps / 20 * 180 / Math.PI);
      if (last.q.r > ark.size.R && q.r <= ark.size.R) crossing = q;
    }
    if (q.r < ark.size.seaRadius && Math.abs(q.x) < 4900 && !(scene === 'exterieur' && ark.inCutaway(q.lon))) {
      lowest = Math.min(lowest, ark.size.seaRadius - q.r - ark.terrainAltitude(q.lon, q.x));
      check(Math.abs(q.x) < ark.capAirAt(Math.max(q.r, ark.size.neckAirRadius)).x, `${path.id} : traverse un fond à u = ${i / steps}`);
      check(q.r > ark.spindleRadius(Math.min(1400, Math.abs(q.x))) + 50, `${path.id} : traverse le fuseau à u = ${i / steps}`);
    }
    last = { b, q };
  }
  if (scene === 'exterieur') check(crossing && ark.inCutaway(crossing.lon) && Math.abs(crossing.x) < ark.cutaway.halfLength, `${path.id} : n'entre pas par l'ouverture`);
  check(lowest > 0.9, `${path.id} : passe à ${lowest} m du sol`);
  console.log(`  ${path.id.padEnd(18)} rotation la plus vive ${worstTurn.toFixed(0)}°/s en 20 s ; au plus bas ${lowest.toFixed(2)} m${crossing ? ` ; entre à x ${crossing.x.toFixed(0)}, longitude ${crossing.lon.toFixed(1)}°` : ''}`);
}

console.log(faults.length ? `\n${faults.length} FAUTES\n- ${faults.slice(0, 40).join('\n- ')}` : '\nTout est bon.');
process.exitCode = faults.length ? 1 : 0;
