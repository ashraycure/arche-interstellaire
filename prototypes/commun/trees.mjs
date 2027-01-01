// Arbres : trois maillages, et la liste reproductible des arbres de chaque case, produite à la demande.
import { DEG, clamp, createRandom, hashString, hexToLinear, lerp, linearToSrgb, normalize, wrapDegrees } from './math.mjs';
import { Builder, tube } from './meshes.mjs';

const GOLDEN = (1 + Math.sqrt(5)) / 2;
const ICO_POINTS = [[-1, GOLDEN, 0], [1, GOLDEN, 0], [-1, -GOLDEN, 0], [1, -GOLDEN, 0], [0, -1, GOLDEN], [0, 1, GOLDEN], [0, -1, -GOLDEN], [0, 1, -GOLDEN], [GOLDEN, 0, -1], [GOLDEN, 0, 1], [-GOLDEN, 0, -1], [-GOLDEN, 0, 1]].map(normalize);
const ICO_FACES = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];

function blob(b, center, radius, subdivided, random, color) {
  let points = ICO_POINTS, faces = ICO_FACES;
  if (subdivided) {
    points = points.slice(); const middle = new Map(), next = [];
    const mid = (i, j) => { const k = i < j ? `${i},${j}` : `${j},${i}`; if (!middle.has(k)) { middle.set(k, points.length); points.push(normalize(points[i].map((v, a) => v + points[j][a]))); } return middle.get(k); };
    for (const [a, c, d] of faces) { const e = mid(a, c), f = mid(c, d), g = mid(d, a); next.push([a, e, g], [c, f, e], [d, g, f], [e, f, g]); }
    faces = next;
  }
  const start = b.count;
  for (const p of points) {
    const r = radius * (0.85 + 0.3 * random()), shade = 0.62 + 0.38 * (p[1] * 0.5 + 0.5) ;
    b.vertex([center[0] + p[0] * r, center[1] + p[1] * r * 0.8, center[2] + p[2] * r], normalize([p[0], p[1] + 0.25, p[2]]), [p[0], p[1]], color.map((v) => v * shade));
  }
  for (const [a, c, d] of faces) b.tri(start + a, start + c, start + d);
}

/**
 * Les trois maillages, pied à l'origine, Y vers le haut, hauteur bench.treeHeight à l'échelle 1.
 * Couleurs par sommet : feuillage blanc ombré, tronc brun ; à multiplier par treeTint(case).
 * low : deux plans croisés, à couvrir de treeBillboard (uv de bas en haut, v = 0 au pied).
 */
export function buildTreeMeshes(ark) {
  const H = ark.bench('treeHeight'), leaf = ark.bench('leafColor'), trunk = ark.bench('trunkColor'), material = ark.materials.tree;
  const crown = (b, count, subdivided, radius) => {
    const random = createRandom(hashString(`tree-${count}`));
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count, angle = k * 137.508 * DEG, y = 0.42 + 0.46 * t, spread = k === count - 1 ? 0 : 0.17 * Math.sin(Math.PI * clamp(0.25 + 0.72 * t, 0, 1)) * (0.75 + 0.5 * random());
      blob(b, [Math.cos(angle) * spread * H, y * H, Math.sin(angle) * spread * H], radius * H * (1.1 - 0.35 * t), subdivided, random, leaf);
    }
  };
  const fine = new Builder(), medium = new Builder(), low = new Builder();
  tube(fine, [0, -0.02 * H, 0], [0, 0.6 * H, 0], 0.022 * H, 0.010 * H, 6, { capped: false, color: trunk, rings: 5 });
  crown(fine, 18, true, 0.105);
  tube(medium, [0, -0.02 * H, 0], [0, 0.5 * H, 0], 0.022 * H, 0.012 * H, 5, { capped: false, color: trunk });
  crown(medium, 7, false, 0.155);
  const meshes = { fine: fine.build('tree-fine', material), medium: medium.build('tree-medium', material) };
  const w = Math.max(...[0, 2].map((a) => Math.max(-meshes.fine.bounds.min[a], meshes.fine.bounds.max[a]))), top = meshes.fine.bounds.max[1];
  for (const d of [[1, 0], [0, 1]]) {
    // Normale vers le haut : les croix reçoivent la lumière du fuseau comme le dessus du couvert.
    const ids = [[-w, 0, 0, 0], [w, 0, 1, 0], [w, top, 1, 1], [-w, top, 0, 1]].map(([s, y, u, v]) => low.vertex([s * d[0], y, s * d[1]], [0, 1, 0], [u, v], [1, 1, 1]));
    low.quad(...ids);
  }
  meshes.low = low.build('tree-low', material);
  return meshes;
}

/** Texture des croix : le maillage fin dessiné de face. RGBA 8 bits, couleur sRGB, alpha 0 ou 255, première rangée = pied (v = 0). */
export function treeBillboard(ark, meshes, size = ark.bench('billboardSize')) {
  const { positions: p, colors: c, normals: n, indices } = meshes.fine, w = meshes.low.bounds.max[0], top = meshes.low.bounds.max[1];
  const rgb = new Float32Array(size * size * 3), depth = new Float32Array(size * size).fill(-Infinity), data = new Uint8Array(size * size * 4);
  for (let t = 0; t < indices.length; t += 3) {
    const q = [0, 1, 2].map((k) => { const i = indices[t + k]; return { x: (p[3 * i] / w + 1) / 2 * size, y: p[3 * i + 1] / top * size, z: p[3 * i + 2], i }; });
    const area = (q[1].x - q[0].x) * (q[2].y - q[0].y) - (q[2].x - q[0].x) * (q[1].y - q[0].y);
    if (Math.abs(area) < 1e-9) continue;
    const xs = q.map((v) => v.x), ys = q.map((v) => v.y);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(size - 1, Math.max(...ys)); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(size - 1, Math.max(...xs)); x++) {
      const px = x + 0.5, py = y + 0.5;
      const a = ((q[1].x - px) * (q[2].y - py) - (q[2].x - px) * (q[1].y - py)) / area, b = ((q[2].x - px) * (q[0].y - py) - (q[0].x - px) * (q[2].y - py)) / area, g = 1 - a - b;
      if (a < 0 || b < 0 || g < 0) continue;
      const z = a * q[0].z + b * q[1].z + g * q[2].z, k = y * size + x;
      if (z <= depth[k]) continue;
      depth[k] = z;
      const light = 0.55 + 0.45 * Math.max(0, a * n[3 * q[0].i + 1] + b * n[3 * q[1].i + 1] + g * n[3 * q[2].i + 1]);
      for (let m = 0; m < 3; m++) rgb[3 * k + m] = (a * c[3 * q[0].i + m] + b * c[3 * q[1].i + m] + g * c[3 * q[2].i + m]) * light;
    }
  }
  // Les pixels vides prennent une couleur moyenne, pour que le filtrage ne borde pas les arbres de noir.
  const mean = [0, 0, 0]; let filled = 0;
  for (let k = 0; k < size * size; k++) if (depth[k] > -Infinity) { filled++; for (let m = 0; m < 3; m++) mean[m] += rgb[3 * k + m]; }
  for (let k = 0; k < size * size; k++) {
    const on = depth[k] > -Infinity;
    for (let m = 0; m < 3; m++) data[4 * k + m] = Math.round(255 * clamp(linearToSrgb(on ? rgb[3 * k + m] : mean[m] / filled), 0, 1));
    data[4 * k + 3] = on ? 255 : 0;
  }
  return { size, data };
}

/** Teinte (linéaire) des arbres d'une case, un peu plus claire que le couvert vu de haut. */
export const treeTint = (c) => hexToLinear(c.color).map((v) => Math.min(1, v * 1.5));

const gauge = (e, n) => Math.max(Math.abs(n) / (Math.sqrt(3) / 2), Math.abs(e) + Math.abs(n) / Math.sqrt(3));
/** Rayon (centre-sommet) de la partie plantée d'une case : le boudin reste nu. */
const plantedRadius = (ark, c) => ark.param('plateforme.largeur') / 2 * c.scale - (ark.param('bordure_plateforme.largeur') + 2) * 2 / Math.sqrt(3);

/** Nombre d'arbres visé pour une case, sans les produire. */
export const treeTarget = (ark, c) => Math.round(c.density * (3 * Math.sqrt(3) / 2) * (ark.param('plateforme.largeur') / 2 * c.scale) ** 2 / 1e4);

/** Range des arbres (est, nord, échelle, rotation) par blocs carrés et calcule leur position dans le repère de la case. */
function packTrees(ark, c, raw) {
  const { size } = ark, block = ark.bench('treeBlock'), R = size.seaRadius, groups = new Map(), height = ark.bench('treeHeight');
  raw.forEach((t) => { const k = `${Math.floor(t[1] / block)},${Math.floor(t[0] / block)}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(t); });
  const data = new Float32Array(raw.length * 6), blocks = [];
  let i = 0;
  for (const list of groups.values()) {
    const start = i, min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const [e, n, s, yaw] of list) {
      const f = e / size.degree * DEG, r = R - size.groundAltitude, v = [r * Math.sin(f), R - r * Math.cos(f), -n];
      data.set([v[0], v[1], v[2], s, yaw, f], 6 * i++);
      for (let a = 0; a < 3; a++) { min[a] = Math.min(min[a], v[a] - (a === 1 ? 0 : 0.3 * height * s)); max[a] = Math.max(max[a], v[a] + (a === 1 ? height * s : 0.3 * height * s)); }
    }
    const center = min.map((v, a) => (v + max[a]) / 2);
    blocks.push({ start, count: list.length, center, radius: Math.hypot(...max.map((v, a) => v - center[a])) });
  }
  const frame = ark.surfaceFrame(c.lon, c.x);
  return { cell: c, count: raw.length, stride: 6, data, blocks, anchor: frame.position, quaternion: frame.quaternion, tint: treeTint(c) };
}

/**
 * Arbres d'une case, toujours les mêmes. data : 6 nombres par arbre [x, y, z, échelle, rotation, inclinaison] dans le repère
 * de la case (X est, Y haut, Z sud, origine sur l'océan) ; blocks : tranches contiguës avec leur sphère englobante locale.
 */
export function generateTrees(ark, c) {
  const target = treeTarget(ark, c), radius = plantedRadius(ark, c);
  if (!target) return packTrees(ark, c, []);
  const random = createRandom(hashString(c.id)), step = Math.sqrt((3 * Math.sqrt(3) / 2) * radius * radius / target);
  const [s0, s1] = ark.bench('treeScale'), jitter = ark.bench('treeJitter'), clearings = ark.bench('treeClearings').filter((k) => k[0] === c.id);
  const raw = [], half = Math.ceil(radius / step) + 1;
  for (let j = -half; j <= half; j++) for (let i = -half; i <= half; i++) {
    const e = (i + (random() - 0.5) * jitter) * step, n = (j + (random() - 0.5) * jitter) * step, s = lerp(s0, s1, (random() + random()) / 2), yaw = random() * 2 * Math.PI;
    if (gauge(e, n) > radius || clearings.some((k) => Math.hypot(e - k[1], n - k[2]) < k[3])) continue;
    raw.push([e, n, s, yaw]);
  }
  return packTrees(ark, c, raw);
}

/** Les deux cents arbres de l'hexagone détaillé (scène « exterieur »), au même format. */
export function generateDetailTrees(ark) {
  const c = ark.detailCell, random = createRandom(hashString(`${c.id}-detail`)), radius = plantedRadius(ark, c), raw = [];
  const [azimuth, half, reach] = ark.bench('detailApproach'), [s0, s1] = ark.bench('treeScale');
  while (raw.length < ark.bench('detailTrees')) {
    // Plus serrés vers le centre, où l'on regarde.
    const a = random() * 2 * Math.PI, d = radius * (0.05 + 0.95 * random()), e = d * Math.sin(a), n = d * Math.cos(a), s = lerp(s0, s1, random()), yaw = random() * 2 * Math.PI;
    if (gauge(e, n) > radius || d < ark.bench('detailClearing')) continue;
    if (d < reach && Math.abs(wrapDegrees(a / DEG - azimuth)) < half) continue;
    if (ark.bench('detailBuildings').some(([be, bn, w, l]) => Math.hypot(e - be, n - bn) < Math.hypot(w, l) / 2 + 4)) continue;
    raw.push([e, n, s, yaw]);
  }
  return packTrees(ark, c, raw);
}

/** Écrit les matrices 4×4 (colonnes d'abord) des arbres [start, start + count[, dans le repère de la case. */
export function writeTreeMatrices(trees, start = 0, count = trees.count - start, out = new Float32Array(16 * count), offset = 0) {
  const d = trees.data;
  for (let k = 0; k < count; k++) {
    const i = 6 * (start + k), o = offset + 16 * k, s = d[i + 3], cy = Math.cos(d[i + 4]), sy = Math.sin(d[i + 4]), cf = Math.cos(d[i + 5]), sf = Math.sin(d[i + 5]);
    // Rotation autour de Y (yaw), puis bascule autour de Z (inclinaison) : le tronc vise l'axe de l'arche.
    out[o] = cf * cy * s; out[o + 1] = sf * cy * s; out[o + 2] = -sy * s; out[o + 3] = 0;
    out[o + 4] = -sf * s; out[o + 5] = cf * s; out[o + 6] = 0; out[o + 7] = 0;
    out[o + 8] = cf * sy * s; out[o + 9] = sf * sy * s; out[o + 10] = cy * s; out[o + 11] = 0;
    out[o + 12] = d[i]; out[o + 13] = d[i + 1]; out[o + 14] = d[i + 2]; out[o + 15] = 1;
  }
  return out;
}

/** Cases plantées d'un niveau : 'A' une case de forêt, 'B' avec ses deux couronnes, 'C' toutes les terres. */
export function levelCells(ark, level) {
  const planted = ark.cells.filter((c) => c.density > 0);
  if (!level || level === '0') return [];
  if (level === 'C') return planted;
  const rings = ark.bench('levelRings')[level], base = ark.forestCell, width = ark.param('plateforme.largeur') / 2 * Math.sqrt(3);
  if (rings === undefined) throw new Error(`niveau de végétation inconnu : ${level}`);
  const apart = (c) => { const e = Math.abs(wrapDegrees(c.lon - base.lon)) * ark.size.degree, n = Math.abs(c.x - base.x); return Math.max(n, n / 2 + e * Math.sqrt(3) / 2) / width; };
  return planted.filter((c) => c === base || apart(c) < rings + 0.1);
}

/** Maillage à employer à cette distance (m) : 'fine', 'medium', 'low' ou null. */
export function treeLod(ark, meters) {
  return meters < ark.bench('lodFine') ? 'fine' : meters < ark.bench('lodMedium') ? 'medium' : meters < ark.bench('lodLow') ? 'low' : null;
}
