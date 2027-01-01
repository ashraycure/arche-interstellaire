// Maillages des scènes, en tableaux typés. Repère main droite, face avant = sommets en sens direct (CCW) vus du côté de la normale.
import {
  DEG, add, clamp, createRandom, cross, dot, hashString, hexToLinear, lerp, normalize, quaternionFromBasis, rotateByQuaternion,
  scale, sub, valueNoise, wrapDegrees,
} from './math.mjs';

// --- Construction ---------------------------------------------------------------------------------------------

/** Accumulateur de sommets et de triangles. */
class Builder {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.i = []; }
  get count() { return this.p.length / 3; }
  vertex(p, n, uv = [0, 0], color = null) {
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.t.push(uv[0], uv[1]);
    if (color) this.c.push(color[0], color[1], color[2]);
    return this.count - 1;
  }
  tri(a, b, c) { this.i.push(a, b, c); }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  /** Grille de (rows + 1) × (cols + 1) sommets déjà ajoutés à partir de start, rangée par rangée. */
  grid(start, rows, cols) {
    const w = cols + 1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = start + r * w + c;
      this.quad(a, a + 1, a + w + 1, a + w);
    }
  }
  /** Polygone convexe plan, points donnés dans l'ordre. */
  polygon(points, normal, uvs = null, color = null) {
    const ids = points.map((p, k) => this.vertex(p, normal, uvs ? uvs[k] : [0, 0], color));
    for (let k = 1; k < ids.length - 1; k++) this.tri(ids[0], ids[k], ids[k + 1]);
  }
  build(id, material, options = {}) { return finishMesh(id, material, this, options); }
}

/** Retourne les triangles dont le sens contredit la normale de leurs sommets, écarte les triangles nuls, mesure les bornes. */
function finishMesh(id, material, b, { anchor = [0, 0, 0] } = {}) {
  const positions = Float32Array.from(b.p), normals = Float32Array.from(b.n), uvs = Float32Array.from(b.t);
  const kept = [];
  const at = (k) => [b.p[3 * k], b.p[3 * k + 1], b.p[3 * k + 2]];
  for (let k = 0; k < b.i.length; k += 3) {
    const [i0, i1, i2] = [b.i[k], b.i[k + 1], b.i[k + 2]];
    const f = cross(sub(at(i1), at(i0)), sub(at(i2), at(i0)));
    if (dot(f, f) < 1e-18) continue;
    const n = [0, 1, 2].map((a) => b.n[3 * i0 + a] + b.n[3 * i1 + a] + b.n[3 * i2 + a]);
    if (dot(f, n) >= 0) kept.push(i0, i1, i2); else kept.push(i0, i2, i1);
  }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < positions.length; k++) { const a = k % 3; min[a] = Math.min(min[a], positions[k]); max[a] = Math.max(max[a], positions[k]); }
  const center = scale(add(min, max), 0.5);
  let radius = 0;
  for (let k = 0; k < positions.length; k += 3) radius = Math.max(radius, Math.hypot(positions[k] - center[0], positions[k + 1] - center[1], positions[k + 2] - center[2]));
  const vertexCount = positions.length / 3;
  return {
    id, material: material.id, color: material.colorLinear, anchor,
    positions, normals, uvs, colors: b.c.length === positions.length ? Float32Array.from(b.c) : null,
    indices: vertexCount > 65535 ? Uint32Array.from(kept) : Uint16Array.from(kept),
    vertexCount, triangleCount: kept.length / 3, bounds: { min, max, center, radius },
  };
}

/** Recalcule des normales lissées d'après les triangles ; gardées du côté de reference(sommet). */
function smoothNormals(b, first, reference) {
  const sum = new Float64Array(b.p.length);
  for (let k = 0; k < b.i.length; k += 3) {
    const t = [b.i[k], b.i[k + 1], b.i[k + 2]];
    if (t[0] < first) continue;
    const q = t.map((i) => [b.p[3 * i], b.p[3 * i + 1], b.p[3 * i + 2]]);
    let f = cross(sub(q[1], q[0]), sub(q[2], q[0]));
    if (dot(f, reference(t[0])) < 0) f = scale(f, -1);
    for (const i of t) for (let a = 0; a < 3; a++) sum[3 * i + a] += f[a];
  }
  for (let i = first; i < b.count; i++) {
    const n = normalize([sum[3 * i], sum[3 * i + 1], sum[3 * i + 2]]);
    for (let a = 0; a < 3; a++) b.n[3 * i + a] = n[a];
  }
}

/** Instances : ancres en double précision, quaternions [x,y,z,w], échelles, couleurs facultatives. */
function createInstances(list) {
  const count = list.length, colored = list.some((i) => i.color);
  const out = {
    count, ids: list.map((i) => i.id ?? null), anchors: new Float64Array(count * 3), quaternions: new Float64Array(count * 4),
    scales: new Float32Array(count * 3).fill(1), colors: colored ? new Float32Array(count * 3).fill(1) : null,
  };
  list.forEach((item, k) => {
    out.anchors.set(item.anchor ?? [0, 0, 0], 3 * k);
    out.quaternions.set(item.quaternion ?? [0, 0, 0, 1], 4 * k);
    if (item.scale) out.scales.set(item.scale, 3 * k);
    if (item.color) out.colors.set(item.color, 3 * k);
  });
  return out;
}

const makePart = (mesh, list = null, extra = {}) => {
  const instances = createInstances(list ?? [{ id: mesh.id, anchor: mesh.anchor }]);
  return { id: mesh.id, mesh, material: mesh.material, instances, ...extra };
};

/** Matrice 4×4 (colonnes d'abord, 16 nombres) de l'instance i, translation relative à origin (double précision). */
export function instanceMatrix(instances, i, origin = [0, 0, 0], out = new Float32Array(16), offset = 0) {
  const q = instances.quaternions, s = instances.scales, a = instances.anchors;
  const x = q[4 * i], y = q[4 * i + 1], z = q[4 * i + 2], w = q[4 * i + 3];
  const sx = s[3 * i], sy = s[3 * i + 1], sz = s[3 * i + 2];
  out[offset] = (1 - 2 * (y * y + z * z)) * sx; out[offset + 1] = 2 * (x * y + z * w) * sx; out[offset + 2] = 2 * (x * z - y * w) * sx; out[offset + 3] = 0;
  out[offset + 4] = 2 * (x * y - z * w) * sy; out[offset + 5] = (1 - 2 * (x * x + z * z)) * sy; out[offset + 6] = 2 * (y * z + x * w) * sy; out[offset + 7] = 0;
  out[offset + 8] = 2 * (x * z + y * w) * sz; out[offset + 9] = 2 * (y * z - x * w) * sz; out[offset + 10] = (1 - 2 * (x * x + y * y)) * sz; out[offset + 11] = 0;
  out[offset + 12] = a[3 * i] - origin[0]; out[offset + 13] = a[3 * i + 1] - origin[1]; out[offset + 14] = a[3 * i + 2] - origin[2]; out[offset + 15] = 1;
  return out;
}

/** Surface de révolution. points : {x, r, nx, nr} ; uv en mètres : u le long du tour (à uvRadius), v le long du profil. */
function lathe(b, ark, points, { from = 0, to = 360, uvRadius = ark.size.R, vStart = 0 } = {}) {
  const cols = Math.max(3, Math.ceil((to - from) / ark.bench('tessellation').aroundStep)), start = b.count;
  let v = vStart;
  points.forEach((q, row) => {
    if (row) v += Math.hypot(q.x - points[row - 1].x, q.r - points[row - 1].r);
    for (let c = 0; c <= cols; c++) {
      const lon = lerp(from, to, c / cols), d = ark.radial(lon);
      b.vertex([q.x, d[1] * q.r, d[2] * q.r], [q.nx, d[1] * q.nr, d[2] * q.nr], [(lon - from) * DEG * uvRadius, v]);
    }
  });
  b.grid(start, points.length - 1, cols);
}
/** Droite du profil découpée en n mailles, normale constante du côté (sideX, sideR). */
function straight(x0, r0, x1, r1, n, sideX, sideR) {
  const l = Math.hypot(x1 - x0, r1 - r0);
  let nx = -(r1 - r0) / l, nr = (x1 - x0) / l;
  if (nx * sideX + nr * sideR < 0) { nx = -nx; nr = -nr; }
  return Array.from({ length: n + 1 }, (_, k) => ({ x: lerp(x0, x1, k / n), r: lerp(r0, r1, k / n), nx, nr }));
}

/** Tube de révolution entre deux points, rayons aux bouts, bouts fermés facultatifs. */
function tube(b, p0, p1, r0, r1, sides, { capped = true, color = null, rings = 1 } = {}) {
  const axis = normalize(sub(p1, p0)), helper = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = normalize(cross(helper, axis)), e2 = cross(axis, e1), start = b.count;
  for (let r = 0; r <= rings; r++) for (let k = 0; k <= sides; k++) {
    const a = 2 * Math.PI * k / sides, t = r / rings, n = add(scale(e1, Math.cos(a)), scale(e2, Math.sin(a)));
    b.vertex(add(add(p0, scale(sub(p1, p0), t)), scale(n, lerp(r0, r1, t))), n, [k / sides, t], color);
  }
  b.grid(start, rings, sides);
  if (!capped) return;
  for (const [p, r, s] of [[p0, r0, -1], [p1, r1, 1]]) {
    const ring = Array.from({ length: sides }, (_, k) => { const a = 2 * Math.PI * k / sides; return add(p, add(scale(e1, Math.cos(a) * r), scale(e2, Math.sin(a) * r))); });
    b.polygon(ring, scale(axis, s), null, color);
  }
}

function sphere(b, center, radii, around, up, color = null) {
  const start = b.count;
  for (let r = 0; r <= up; r++) for (let c = 0; c <= around; c++) {
    const phi = Math.PI * r / up, a = 2 * Math.PI * c / around;
    const d = [Math.sin(phi) * Math.cos(a), Math.cos(phi), Math.sin(phi) * Math.sin(a)];
    b.vertex([center[0] + d[0] * radii[0], center[1] + d[1] * radii[1], center[2] + d[2] * radii[2]],
      normalize([d[0] / radii[0], d[1] / radii[1], d[2] / radii[2]]), [c / around, r / up], color);
  }
  b.grid(start, up, around);
}

// --- Coque, fonds, col ----------------------------------------------------------------------------------------

function buildHull(ark, open) {
  const { size, cutaway, materials, bench } = ark, along = bench('tessellation').hullAlong, parts = [];
  const wall = (x0, x1, n) => straight(x0, size.R, x1, size.R, n, 0, 1);
  const hull = new Builder();
  if (open) {
    const c = cutaway.halfLength, L = size.halfLength;
    lathe(hull, ark, wall(-L, L, along), { from: cutaway.to, to: cutaway.from + 360 });
    lathe(hull, ark, wall(-L, -c, 1), { from: cutaway.from, to: cutaway.to });
    lathe(hull, ark, wall(c, L, 1), { from: cutaway.from, to: cutaway.to, vStart: L + c });
    // Tranches de la coupe : bois de la paroi, puis eau de l'océan.
    for (const [material, r0, r1] of [['hull-cut', size.wallInnerRadius, size.R], ['water-cut', size.seaRadius, size.wallInnerRadius]]) {
      const cut = new Builder();
      for (const [lon, s] of [[cutaway.from, 1], [cutaway.to, -1]]) {
        const n = scale(ark.east(lon), s);
        cut.polygon([ark.polarPoint(-c, r0, lon), ark.polarPoint(c, r0, lon), ark.polarPoint(c, r1, lon), ark.polarPoint(-c, r1, lon)], n,
          [[0, r0], [2 * c, r0], [2 * c, r1], [0, r1]]);
      }
      for (const s of [1, -1]) lathe(cut, ark, straight(s * c, r0, s * c, r1, 1, -s, 0), { from: cutaway.from, to: cutaway.to });
      parts.push(makePart(cut.build(material, materials[material])));
    }
  } else lathe(hull, ark, wall(-size.halfLength, size.halfLength, along));
  parts.unshift(makePart(hull.build('hull', materials.hull)));
  return parts;
}

/** Points d'un fond entre deux rayons ; side +1 : fond avant, -1 : fond arrière ; inward : normale vers l'air. */
function capPoints(ark, at, r0, r1, side, inward) {
  const n = ark.bench('tessellation').capRings;
  return Array.from({ length: n + 1 }, (_, k) => {
    // Mailles resserrées près du bord, où le profil tourne.
    const q = at(lerp(r0, r1, 1 - (1 - k / n) ** 1.6)), s = inward ? 1 : -1;
    return { x: side * q.x, r: q.r, nx: side * s * q.nx, nr: s * q.nr };
  });
}

function buildCapsOutside(ark) {
  const b = new Builder(), neck = new Builder(), hub = new Builder(), { size, param, materials } = ark;
  for (const side of [1, -1]) lathe(b, ark, capPoints(ark, ark.capOuterAt, param('corps.rayon_col'), size.R, side, false));
  const n = ark.bench('tessellation').columnAlong;
  lathe(neck, ark, straight(-size.neckHalf, param('corps.rayon_col'), size.neckHalf, param('corps.rayon_col'), n, 0, -1));
  const h = param('moyeu.longueur') / 2, r0 = param('moyeu.rayon_interieur'), r1 = param('moyeu.rayon_exterieur');
  lathe(hub, ark, straight(-h, r0, h, r0, n, 0, -1)); lathe(hub, ark, straight(-h, r1, h, r1, n, 0, 1));
  for (const s of [1, -1]) lathe(hub, ark, straight(s * h, r0, s * h, r1, 1, s, 0));
  return [makePart(b.build('hull-caps', materials['hull-cap'])), makePart(neck.build('neck', materials.neck)), makePart(hub.build('hub', materials.hub))];
}

function buildAirSide(ark) {
  const { size, materials, bench } = ark, t = bench('tessellation');
  const caps = new Builder(), column = new Builder(), spindle = new Builder();
  for (const side of [1, -1]) lathe(caps, ark, capPoints(ark, ark.capAirAt, size.neckAirRadius, size.wallInnerRadius, side, true));
  const c = ark.capAirAt(size.neckAirRadius).x;
  lathe(column, ark, straight(-c, size.neckAirRadius, c, size.neckAirRadius, t.columnAlong, 0, 1));
  const h = size.spindleHalf, points = [];
  for (let k = 0; k <= t.spindleAlong; k++) {
    const x = lerp(-h, h, k / t.spindleAlong), e = 1, s = (ark.spindleRadius(Math.min(h, x + e)) - ark.spindleRadius(Math.max(-h, x - e))) / (Math.min(h, x + e) - Math.max(-h, x - e));
    points.push({ x, r: ark.spindleRadius(x), nx: -s / Math.hypot(1, s), nr: 1 / Math.hypot(1, s) });
  }
  lathe(spindle, ark, points);
  for (const s of [1, -1]) lathe(spindle, ark, straight(s * h, size.neckAirRadius, s * h, ark.spindleRadius(h), 1, s, 0));
  return [makePart(caps.build('caps-air', materials['cap-air'])), makePart(column.build('column-air', materials['column-air'])),
    makePart(spindle.build('spindle', materials.spindle))];
}

// --- Pièces fixes ---------------------------------------------------------------------------------------------

function buildWaterShield(ark) {
  const { param, size } = ark, b = new Builder(), d = size.sternShift, r = param('corolle.rayon_interieur'), n = ark.bench('tessellation').iceAlong;
  lathe(b, ark, straight(param('arche.position_cone_arriere') + d, param('arche.rayon_cone_arriere'), -size.halfLength + d, r, n, -1, 1));
  lathe(b, ark, straight(param('arche.position_bord_jupe') + d, param('arche.rayon_bord_jupe'), -size.halfLength + d, r, n, -1, 0));
  return makePart(b.build('water-shield', ark.materials['water-shield']));
}

function buildIce(ark) {
  const { param, size } = ark, b = new Builder(), d = size.iceShift, n = ark.bench('tessellation').iceAlong;
  const back = param('arche.position_fond_bouclier') + d, front = param('arche.position_avant_bouclier_a1') + d, wide = size.halfLength + d;
  const bore = param('bouclier_carburant.diametre_evidement') / 2, base = param('bouclier_carburant.rayon_base'), tip = param('bouclier_carburant.rayon_avant');
  lathe(b, ark, straight(back, param('bouclier_carburant.rayon_petit_bout'), wide, base, n, -1, 1));
  lathe(b, ark, straight(wide, base, front, tip, n, 0, 1));
  lathe(b, ark, straight(front, tip, front, bore, n, 1, 0));
  lathe(b, ark, straight(back, bore, front, bore, n, 0, -1));
  return makePart(b.build('ice-shield', ark.materials.ice));
}

function buildMast(ark) {
  const { param, size, bench } = ark, t = bench('tessellation'), b = new Builder();
  const L = size.mastLength, radius = param('mat.diametre_poutre') / 2, start = b.count;
  // Un tube, le long de +X, dans le repère du fuseau : origine à mi-longueur, axe de l'arche en y = 0, tube du côté -Y.
  for (let k = 0; k <= t.mastAlong; k++) {
    const x = lerp(0, L, k / t.mastAlong), y = -ark.mastRadius(x), e = 1;
    const slope = -(ark.mastRadius(Math.min(L, x + e)) - ark.mastRadius(Math.max(0, x - e))) / (Math.min(L, x + e) - Math.max(0, x - e)), h = Math.hypot(1, slope);
    for (let s = 0; s <= t.mastSides; s++) {
      const a = 2 * Math.PI * s / t.mastSides, c = Math.cos(a), n = [-slope / h * c, c / h, Math.sin(a)];
      b.vertex([x - L / 2 + n[0] * radius, y + n[1] * radius, n[2] * radius], n, [a * radius, x]);
    }
  }
  b.grid(start, t.mastAlong, t.mastSides);
  for (const [x, s] of [[0, -1], [L, 1]]) {
    b.polygon(Array.from({ length: t.mastSides }, (_, k) => { const a = 2 * Math.PI * k / t.mastSides; return [x - L / 2, -ark.mastRadius(x) + Math.cos(a) * radius, Math.sin(a) * radius]; }), [s, 0, 0]);
  }
  const list = [], count = param('mat.nombre_poutres');
  for (const side of [1, -1]) for (let k = 0; k < count; k++) {
    const lon = 360 * k / count, X = [side, 0, 0], Y = scale(ark.radial(lon), -1);
    list.push({ id: `${side > 0 ? 'bow' : 'stern'}-${k}`, anchor: [side * L / 2, 0, 0], quaternion: quaternionFromBasis(X, Y, cross(X, Y)) });
  }
  return makePart(b.build('mast-tube', ark.materials.mast), list);
}

function buildCables(ark) {
  const { param, size } = ark, b = new Builder(), sides = ark.bench('tessellation').cableSides;
  // Câble unité : de x = 0 à 1, rayon 1 ; l'échelle donne (longueur, rayon, rayon).
  tube(b, [0, 0, 0], [1, 0, 0], 1, 1, sides);
  const radius = param('cables.haubans_corolle_diametre') / 2, count = param('cables.haubans_corolle_nombre');
  const tip = [param('arche.position_pointe_poupe'), 0, 0], list = [];
  for (let k = 0; k < count; k++) {
    // Un faisceau par vide entre deux pétales, jusqu'au bord extérieur de la corolle.
    const lon = 360 * k / count;
    const end = ark.polarPoint(param('arche.position_bord_corolle') + size.sternShift, param('arche.rayon_hors_tout'), lon);
    const d = sub(end, tip), X = normalize(d), Z = normalize(cross(X, [1, 0, 0])), Y = cross(Z, X);
    list.push({ id: `stay-${k}`, anchor: tip, quaternion: quaternionFromBasis(X, Y, Z), scale: [Math.hypot(...d), radius, radius] });
  }
  return makePart(b.build('cable', ark.materials.cable), list, { thin: true, radius });
}

function buildMetalSphere(ark) {
  const b = new Builder(), [around, up] = ark.bench('tessellation').sphere, r = ark.size.sphereRadius;
  sphere(b, [0, 0, 0], [r, r, r], around, up);
  return makePart(b.build('metal-sphere', ark.materials.metal, { anchor: ark.sphereCenter }));
}

/** Coupe un polygone convexe du plan (travers, long) par le trapèze du pétale. */
function clipToPetal(points, inner, outer, height) {
  const slope = (outer - inner) / height, norm = Math.hypot(1, slope);
  const sides = [(p) => p[1], (p) => height - p[1], (p) => (inner + slope * p[1] - p[0]) / norm, (p) => (inner + slope * p[1] + p[0]) / norm];
  for (const side of sides) {
    const out = [];
    points.forEach((p, k) => {
      const q = points[(k + 1) % points.length], a = side(p), c = side(q);
      if (a >= 0) out.push(p);
      if (a * c < 0) { const t = a / (a - c); out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); }
    });
    points = out;
    if (points.length < 3) return [];
  }
  return points;
}

/** Repère d'un pétale : X en travers, Y du petit bord vers le grand, Z du côté qui émet (arrière et axe). */
export function petalFrame(ark, index) {
  const { param, size } = ark, a = param('corolle.angle_axe') * DEG, lon = param('petale.decalage_angulaire') + 360 * index / param('corolle.nombre_petales');
  const out = ark.radial(lon);
  const Y = add([-Math.cos(a), 0, 0], scale(out, Math.sin(a))), Z = sub([-Math.sin(a), 0, 0], scale(out, Math.cos(a))), X = cross(Y, Z);
  return { position: ark.polarPoint(-size.halfLength + size.sternShift, param('corolle.rayon_interieur'), lon), X, Y, Z, quaternion: quaternionFromBasis(X, Y, Z) };
}

function buildPetals(ark) {
  const { param, bench, data } = ark, H = param('petale.longueur'), inner = param('petale.petit_cote') / 2, outer = param('petale.grand_cote') / 2;
  const thick = param('petale.epaisseur'), rim = bench('petalCellRim') / 2, depth = bench('petalCellDepth'), floor = bench('slabFloorDepth');
  const slab = new Builder(), cells = new Builder(), { width, centers } = data.petalPaving;
  const ring = (z) => [[-inner, 0, z], [inner, 0, z], [outer, H, z], [-outer, H, z]];
  const back = ring(-thick), front = ring(-floor), top = ring(0);
  slab.polygon(back, [0, 0, -1]); slab.polygon(front, [0, 0, 1]);
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4, e = sub(top[j], top[k]);
    slab.polygon([back[k], back[j], top[j], top[k]], normalize([e[1], -e[0], 0]));
  }
  const corner = width / Math.sqrt(3);
  for (const [cx, cy] of centers) {
    const outline = clipToPetal(Array.from({ length: 6 }, (_, k) => [cx + corner * Math.cos(k * 60 * DEG), cy + corner * Math.sin(k * 60 * DEG)]), inner, outer, H);
    if (outline.length < 3) continue;
    const mx = outline.reduce((s, p) => s + p[0], 0) / outline.length, my = outline.reduce((s, p) => s + p[1], 0) / outline.length;
    const shrink = outline.map(([x, y]) => { const l = Math.hypot(x - mx, y - my), t = Math.max(0.2, 1 - rim * 2 / Math.sqrt(3) / l); return [mx + (x - mx) * t, my + (y - my) * t]; });
    for (let k = 0; k < outline.length; k++) {
      const j = (k + 1) % outline.length, [a, c, d, e] = [outline[k], outline[j], shrink[j], shrink[k]];
      slab.polygon([[...a, 0], [...c, 0], [...d, 0], [...e, 0]], [0, 0, 1], [a, c, d, e]);
      const edge = sub([...d, 0], [...e, 0]);
      if (Math.hypot(...edge) > 0.01) slab.polygon([[...e, 0], [...d, 0], [...d, -depth], [...e, -depth]], normalize([-edge[1], edge[0], 0]));
    }
    // uv en mètres depuis le centre du grand hexagone, pour y dessiner les moteurs.
    cells.polygon(shrink.map((p) => [...p, -depth]), [0, 0, 1], shrink.map((p) => [p[0] - cx, p[1] - cy]));
  }
  const list = Array.from({ length: param('corolle.nombre_petales') }, (_, k) => { const f = petalFrame(ark, k); return { id: `petal-${k}`, anchor: f.position, quaternion: f.quaternion }; });
  return [makePart(slab.build('petal-slab', ark.materials.petal), list), makePart(cells.build('petal-cells', ark.materials['petal-cell']), list)];
}

// --- Sol, reliefs, océan --------------------------------------------------------------------------------------

/** Plate-forme hexagonale courbée comme le sol. Repère local X est, Y haut, Z sud ; origine au niveau de l'océan, au centre. */
function buildTile(ark, id, divisions, factor = 1) {
  const { param, size } = ark, b = new Builder(), R = size.seaRadius;
  const point = (e, n, a) => { const f = e / size.degree * DEG, r = R - a; return [r * Math.sin(f), R - r * Math.cos(f), -n]; };
  const up = (e) => { const f = e / size.degree * DEG; return [-Math.sin(f), Math.cos(f), 0]; };
  const corner = param('plateforme.largeur') / 2 * factor - param('bordure_plateforme.ecart') / Math.sqrt(3);
  const width = param('bordure_plateforme.largeur'), crest = param('bordure_plateforme.crete'), ground = size.groundAltitude, deep = -param('plateforme.tirant_eau');
  const ringPoint = (radius, side, t) => {
    const a = side * 60 * DEG, c = (side + 1) * 60 * DEG;
    return [lerp(Math.cos(a), Math.cos(c), t) * radius, lerp(Math.sin(a), Math.sin(c), t) * radius];
  };
  // Sol : anneaux concentriques, pour qu'un sommet tombe au centre.
  const inset = 2 / Math.sqrt(3), flat = corner - width * inset, index = [];
  for (let k = 0; k <= divisions; k++) {
    const ring = [];
    if (k === 0) ring.push(b.vertex(point(0, 0, ground), up(0), [0, 0]));
    else for (let s = 0; s < 6; s++) for (let j = 0; j < k; j++) { const [e, n] = ringPoint(flat * k / divisions, s, j / k); ring.push(b.vertex(point(e, n, ground), up(e), [e, n])); }
    index.push(ring);
  }
  for (let k = 1; k <= divisions; k++) for (let s = 0; s < 6; s++) for (let j = 0; j < k; j++) {
    const outerRing = index[k], innerRing = index[k - 1], o = (q) => outerRing[(s * k + q) % outerRing.length], i = (q) => (k === 1 ? innerRing[0] : innerRing[(s * (k - 1) + q) % innerRing.length]);
    b.tri(o(j), o(j + 1), i(j));
    if (j < k - 1) b.tri(i(j), o(j + 1), i(j + 1));
  }
  // Boudin : talus, crête, pointe tournée vers le chenal, flanc rentrant. [retrait depuis le bord, altitude]
  const section = [[width, ground], [width * 0.55, crest], [width * 0.3, crest - 0.5], [0, (crest + deep) / 2], [width * 0.35, deep]];
  for (let q = 0; q < section.length - 1; q++) {
    const [d0, a0] = section[q], [d1, a1] = section[q + 1], l = Math.hypot(d1 - d0, a1 - a0), no = (a0 - a1) / l, nu = (d0 - d1) / l;
    for (let s = 0; s < 6; s++) {
      const m = (s * 60 + 30) * DEG, start = b.count;
      for (const [d, a] of [[d0, a0], [d1, a1]]) for (let j = 0; j <= divisions; j++) {
        const [e, n] = ringPoint(corner - d * inset, s, j / divisions), u = up(e), sign = nu < 0 ? -1 : 1;
        b.vertex(point(e, n, a), normalize([no * sign * Math.cos(m) * u[1] + Math.abs(nu) * u[0], no * sign * Math.cos(m) * -u[0] + Math.abs(nu) * u[1], -no * sign * Math.sin(m)]), [e, n]);
      }
      if (nu < 0) for (let v = start; v < b.count; v++) { // sous la pointe : le flanc regarde vers le bas
        const u = up(0), e = Math.cos(m), n = Math.sin(m), nn = normalize([no * e, nu * u[1], -no * n]);
        b.n[3 * v] = nn[0]; b.n[3 * v + 1] = nn[1]; b.n[3 * v + 2] = nn[2];
      }
      b.grid(start, 1, divisions);
    }
  }
  return b.build(id, ark.materials.ground);
}

function tileInstance(ark, c) {
  const f = ark.surfaceFrame(c.lon, c.x);
  return { id: c.id, anchor: f.position, quaternion: f.quaternion, color: hexToLinear(c.color) };
}

function buildTiles(ark, open) {
  const half = ark.param('plateforme.largeur') / 2, t = ark.bench('tessellation'), parts = [];
  const shown = ark.cells.filter((c) => c.tile && !(open && ark.inCutaway(c.lon, half * c.scale / ark.size.degree)) && !(open && c === ark.detailCell));
  parts.push(makePart(buildTile(ark, 'tile', t.tile), shown.filter((c) => c.scale === 1).map((c) => tileInstance(ark, c))));
  for (const c of shown.filter((d) => d.scale !== 1)) parts.push(makePart(buildTile(ark, `tile-${c.id}`, t.tile, c.scale), [tileInstance(ark, c)]));
  return parts;
}

function buildBorders(ark, open) {
  const { size, param, cutaway } = ark, b = new Builder(), x0 = size.halfLength - param('bordure.largeur'), r = size.seaRadius - size.groundAltitude;
  const margin = size.reliefHalf / size.degree, lons = param('relief.longitudes').slice().sort((p, q) => p - q), arcs = [];
  lons.forEach((lon, k) => {
    const from = lon + margin, to = (k + 1 < lons.length ? lons[k + 1] : lons[0] + 360) - margin;
    const cuts = open ? [cutaway.from, cutaway.to].map((c) => c + 360 * Math.round(((from + to) / 2 - c) / 360)) : null;
    if (cuts && cuts[0] < cuts[1] && cuts[0] > from && cuts[1] < to) arcs.push([from, cuts[0]], [cuts[1], to]);
    else arcs.push([from, to]);
  });
  const x1 = ark.capAirAt(r).x + 2;
  for (const s of [1, -1]) for (const [from, to] of arcs) {
    lathe(b, ark, straight(s * x0, r, s * x1, r, ark.bench('tessellation').borderAcross, 0, -1), { from, to });
    lathe(b, ark, straight(s * x0, r, s * x0, size.seaRadius + param('plateforme.tirant_eau'), 1, -s, 0), { from, to });
  }
  return makePart(b.build('borders', ark.materials.border));
}

function buildReliefs(ark) {
  const { size, param, bench } = ark, t = bench('tessellation'), R = size.seaRadius, rock = hexToLinear(bench('rockColor'));
  const flanks = ark.cells.filter((c) => c.nature === 'relief').map((c) => ({ ...c, rgb: hexToLinear(c.color) }));
  return param('relief.longitudes').map((center, k) => {
    const b = new Builder(), cols = t.reliefAcross, rows = t.reliefAlong, deep = -param('plateforme.tirant_eau');
    const biomeAt = (s, x) => {
      let best = null, d = Infinity;
      for (const c of flanks) {
        const e = wrapDegrees(c.lon - center) * size.degree;
        if (Math.abs(e) > size.reliefHalf || Math.sign(e || 1) !== Math.sign(s || 1)) continue;
        const q = Math.abs(c.x - x);
        if (q < d) { d = q; best = c; }
      }
      return best.rgb;
    };
    for (let i = 0; i <= rows; i++) {
      const x = lerp(-size.halfLength, size.halfLength, i / rows);
      for (let j = -1; j <= cols + 1; j++) {
        const s = lerp(-size.reliefHalf, size.reliefHalf, clamp(j, 0, cols) / cols), a = j < 0 || j > cols ? deep : ark.reliefProfile(k, s, x);
        const f = s / size.degree * DEG, r = R - a, e = 15;
        const slope = Math.hypot(ark.reliefProfile(k, s + e, x) - ark.reliefProfile(k, s - e, x), ark.reliefProfile(k, s, x + e) - ark.reliefProfile(k, s, x - e)) / (2 * e);
        const bare = clamp((slope - 0.9) * 1.1 + valueNoise(s / 60, x / 60, 7) * 0.25, 0, 0.85), base = biomeAt(s, x);
        b.vertex([r * Math.sin(f), R - r * Math.cos(f), -x], [0, 1, 0], [s, x], base.map((v, q) => lerp(v, rock[q], bare)));
      }
    }
    b.grid(0, rows, cols + 2);
    smoothNormals(b, 0, () => [0, 1, 0]);
    const frame = ark.surfaceFrame(center, 0);
    return makePart(b.build(`relief-${k}`, ark.materials.relief), [{ id: `relief-${k}`, anchor: frame.position, quaternion: frame.quaternion }]);
  });
}

/** Océan entier, lisse, sans vagues. uv = (longitude × rayon, x) en mètres depuis le début de l'arc. */
function buildOcean(ark, open) {
  const { size, cutaway } = ark, b = new Builder(), x = ark.capAirAt(size.seaRadius).x + 2;
  const limit = open ? cutaway.halfLength : x;
  const line = (x0, x1, n) => straight(x0, size.seaRadius, x1, size.seaRadius, n, 0, -1);
  if (open) {
    lathe(b, ark, line(-x, x, ark.bench('tessellation').oceanAlong), { from: cutaway.to, to: cutaway.from + 360, uvRadius: size.seaRadius });
    for (const s of [1, -1]) lathe(b, ark, line(s * limit, s * x, 1), { from: cutaway.from, to: cutaway.to, uvRadius: size.seaRadius });
  } else lathe(b, ark, line(-x, x, ark.bench('tessellation').oceanAlong), { from: -180, to: 180, uvRadius: size.seaRadius });
  return makePart(b.build('ocean', ark.materials.ocean));
}

/**
 * Maillage proche de l'océan, à déplacer par les vagues : carré courbé, mailles fines au centre.
 * Repère local X est, Y haut, Z sud, origine sur l'eau. uv = écarts (est, nord) en mètres depuis le centre.
 * Il se superpose à la pièce « ocean », à écarter dans ce carré (voir CONTRAT.md).
 */
export function buildOceanPatch(ark) {
  const { size, bench } = ark, b = new Builder(), R = size.seaRadius, half = bench('oceanPatchHalf'), n = bench('oceanPatchCells'), step = bench('oceanPatchStep');
  let lo = 1, hi = 2;
  for (let k = 0; k < 80; k++) { const g = (lo + hi) / 2; if (step * (g ** n - 1) / (g - 1) < half) lo = g; else hi = g; }
  const g = (lo + hi) / 2, at = (i) => (Math.abs(i) === n ? Math.sign(i) * half : Math.sign(i) * step * (g ** Math.abs(i) - 1) / (g - 1));
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const e = at(j), x = at(i), f = e / R;
    b.vertex([R * Math.sin(f), R - R * Math.cos(f), -x], [-Math.sin(f), Math.cos(f), 0], [e, x]);
  }
  b.grid(0, 2 * n, 2 * n);
  return b.build('ocean-patch', ark.materials.ocean);
}

/** Où poser le maillage proche pour une caméra : calé sur la maille centrale. u, v : coordonnées des vagues au centre. */
export function oceanPatchPlacement(ark, camera) {
  const { size, bench } = ark, s = ark.toSurface(camera), step = bench('oceanPatchStep'), half = bench('oceanPatchHalf');
  const limit = ark.capAirAt(size.seaRadius).x - half;
  const u = Math.round(s.lon * DEG * size.seaRadius / step) * step, v = clamp(Math.round(s.x / step) * step, -limit, limit);
  const lon = u / size.seaRadius / DEG, f = ark.surfaceFrame(lon, v);
  return { u, v, lon, x: v, half, anchor: f.position, quaternion: f.quaternion };
}

// --- Objets ---------------------------------------------------------------------------------------------------

function buildBox(ark) {
  const b = new Builder();
  // Cube unité posé sur le sol : x et z de -0,5 à 0,5, y de 0 à 1.
  for (const [n, u, v] of [[[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]]) {
    const at = (s, t) => add([0, 0.5, 0], add(scale(n, 0.5), add(scale(u, s), scale(v, t))));
    b.polygon([at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)], n, [[0, 0], [1, 0], [1, 1], [0, 1]]);
  }
  return b.build('building', ark.materials.building);
}

function boxInstance(ark, c, e, n, width, height, depth, yaw, color, id) {
  // Enfoncé d'un demi-mètre : la plate-forme est courbe, le cube est plat.
  const f = ark.yawedFrame(ark.cellLongitude(c, e), c.x + n, ark.size.groundAltitude - 0.5, yaw);
  return { id, anchor: f.position, quaternion: f.quaternion, scale: [width, height + 0.5, depth], color };
}

function buildCity(ark) {
  const c = ark.cells.find((d) => d.nature === 'ville'), rule = ark.bench('cityBlocks'), random = createRandom(hashString(c.id)), list = [];
  const colors = ark.bench('cityColors').map(hexToLinear), rings = Math.ceil(rule.radius / rule.pitch);
  for (let i = -rings; i <= rings; i++) for (let j = -rings; j <= rings; j++) {
    const e = i * rule.pitch, n = j * rule.pitch, d = Math.max(Math.abs(n) / (Math.sqrt(3) / 2), Math.abs(e) + Math.abs(n) / Math.sqrt(3));
    const r = [random(), random(), random(), random(), random()];
    if (d > rule.radius || d < rule.pitch) continue;
    const height = lerp(rule.height[0], rule.height[1], r[2] ** 2 * (1 - 0.6 * d / rule.radius));
    list.push(boxInstance(ark, c, e, n, lerp(...rule.size, r[0]), height, lerp(...rule.size, r[1]), 0, colors[Math.floor(r[3] * colors.length)], `city-${list.length}`));
  }
  return makePart({ ...buildBox(ark), id: 'city' }, list);
}

function buildPerson(ark) {
  const b = new Builder(), h = ark.bench('personHeight'), at = (x, y, z) => [x * h, y * h, z * h];
  for (const s of [1, -1]) {
    tube(b, at(0, 0, 0.055 * s), at(0, 0.48, 0.05 * s), 0.035 * h, 0.05 * h, 10);
    sphere(b, at(-0.03, 0.018, 0.055 * s), [0.07 * h, 0.018 * h, 0.03 * h], 10, 6);
    tube(b, at(0, 0.45, 0.135 * s), at(0, 0.8, 0.115 * s), 0.022 * h, 0.03 * h, 8);
  }
  tube(b, at(0, 0.46, 0), at(0, 0.8, 0), 0.085 * h, 0.1 * h, 12);
  sphere(b, at(0, 0.8, 0), [0.1 * h, 0.035 * h, 0.1 * h], 12, 6);
  tube(b, at(0, 0.8, 0), at(0, 0.88, 0), 0.03 * h, 0.03 * h, 8);
  sphere(b, at(0, 0.935, 0), [0.052 * h, 0.065 * h, 0.05 * h], 14, 10);
  const c = ark.detailCell, f = ark.surfaceFrame(c.lon, c.x, ark.size.groundAltitude);
  return makePart(b.build('person', ark.materials.person), [{ id: 'person', anchor: f.position, quaternion: f.quaternion }]);
}

/** Mire d'un mètre carré : rayures verticales noires et blanches. Repère local X en travers, Y haut, Z normale. */
function buildTarget(ark, id, material, frame) {
  const b = new Builder(), size = ark.bench('targetSize'), stripe = ark.bench('targetStripe'), n = Math.round(size / stripe), h = size / 2;
  for (let k = 0; k < n; k++) {
    const x0 = -h + k * size / n, x1 = -h + (k + 1) * size / n, v = k % 2 ? 0.9 : 0.01;
    b.polygon([[x0, -h, 0], [x1, -h, 0], [x1, h, 0], [x0, h, 0]], [0, 0, 1], [[x0 + h, 0], [x1 + h, 0], [x1 + h, size], [x0 + h, size]], [v, v, v]);
  }
  return makePart(b.build(id, ark.materials[material]), [{ id, anchor: frame.position, quaternion: frame.quaternion }]);
}

function buildDetail(ark) {
  const c = ark.detailCell, color = hexToLinear(ark.bench('cityColors')[0]);
  return [
    makePart(buildTile(ark, 'detail-tile', ark.bench('tessellation').detailTile), [tileInstance(ark, c)]),
    makePart(buildBox(ark), ark.bench('detailBuildings').map(([e, n, w, d, h, yaw], k) => boxInstance(ark, c, e, n, w, h, d, yaw * DEG, color, `building-${k}`))),
    buildPerson(ark),
    buildTarget(ark, 'ground-target', 'target', ark.groundTargetFrame),
  ];
}

// --- Scènes ---------------------------------------------------------------------------------------------------

/** Scène « exterieur » : toutes les pièces, l'intérieur visible par le secteur ouvert et l'hexagone détaillé (ses arbres : trees.mjs). */
export function buildExterior(ark) {
  return [
    ...buildHull(ark, true), ...buildCapsOutside(ark), ...buildAirSide(ark), buildWaterShield(ark), ...buildPetals(ark), buildIce(ark), buildMast(ark),
    buildCables(ark), buildMetalSphere(ark), buildTarget(ark, 'sphere-target', 'target-space', ark.sphereTargetFrame),
    buildOcean(ark, true), ...buildTiles(ark, true), buildBorders(ark, true), ...buildReliefs(ark), ...buildDetail(ark),
  ];
}

/** Scène « interieur » : le monde complet, sans ouverture. */
export function buildInterior(ark) {
  return [...buildAirSide(ark), buildOcean(ark, false), ...buildTiles(ark, false), buildBorders(ark, false), ...buildReliefs(ark), buildCity(ark)];
}

export const buildScene = (ark, sceneKey) => (sceneKey === 'exterieur' ? buildExterior(ark) : buildInterior(ark));

/** Comptes d'une liste de pièces. */
export function countParts(parts) {
  const total = { parts: parts.length, instances: 0, vertices: 0, triangles: 0, drawnTriangles: 0 };
  for (const p of parts) {
    total.instances += p.instances.count; total.vertices += p.mesh.vertexCount; total.triangles += p.mesh.triangleCount;
    total.drawnTriangles += p.mesh.triangleCount * p.instances.count;
  }
  return total;
}

export { Builder, tube, sphere, finishMesh };
