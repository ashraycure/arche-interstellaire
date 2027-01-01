// La corolle : pétales, moteurs, haubans, liens et jets. Groupe « propulsion ».
import type { ArkState, Part, Vec3 } from '../../app/contracts.ts';
import { add, clamp, cross, DEG, distance, lerp, normalize, scale, sub } from '../math.ts';
import { pointIn, polarPoint, type LocalFrame } from '../frames.ts';
import { eyeLongitude, reliefShare } from '../follow.ts';
import { frameQuaternion } from '../geometry.ts';
import { ring, type Builder, type InstanceSpec, type InstanceWriter } from '../mesh.ts';
import { engineLayout, petalPaving, type Point2 } from '../petal-paving.ts';
import { cableBetween, unitCable, type Detail, type PartMaker, type Workshop } from './part.ts';

/** Jeu entre un pétale et le bouclier d'eau, en mètres au ras de la face des moteurs ; il s'ouvre ensuite d'un mètre pour quatre d'épaisseur. */
const SHIELD_GAP = 5, SHIELD_GAP_SLOPE = 1 / 4;
/** Segments du petit bord d'un pétale, taillé en arc le long du bouclier d'eau. */
const ROOT_SEGMENTS = 8;
/** Points où l'on retient le début du pétale, pour ne pas le chercher à chaque hexagone. */
const START_SAMPLES = 60;
const DICHOTOMY_STEPS = 30;
/** Au bout d'un hauban, une patte d'oie tient les deux pétales voisins : longueur, en demi-largeurs du vide à franchir. */
const BRIDLE = 1.5;
/** Écart entre la plaque d'un hexagone et les bandes de moteurs posées dessus (m) : deux surfaces confondues scintilleraient. */
const LIFT = 0.5;
/** La matière des moteurs lit dans la coordonnée v le rapport ouverture / pas, en 256es et par tranches de quatre : voir patterns/hexagons.ts. */
const CODE_STEP = 4, CODE_SCALE = 4 ** 4;

export function propulsionParts({ geometry, flip, ice, drawing }: Workshop, make: PartMaker): Part[] {
  const { size, parameters } = geometry, draw = drawing('propulsion');
  const n = (id: string): number => parameters.number(id);

  // ─── Forme d'un pétale ────────────────────────────────────────────────────────────────────────────────────────
  const H = size.petalLength, inner = size.petalInner, thickness = n('petale.epaisseur'), setback = draw('recul_petales');
  const sine = Math.sin(size.petalAngle), cosine = Math.cos(size.petalAngle), halfTurn = Math.PI / size.petalCount;
  /** Un pétale élargi s'arrête avant de toucher son voisin, au grand bord. */
  const outer = Math.min(size.petalOuter, ((size.corollaRadius + H * sine) * Math.sin(halfTurn) - draw('vide_minimal') / 2) / Math.cos(halfTurn));
  const halfWidth = (along: number): number => lerp(inner, outer, along / H);
  const rimWidth = draw('rive_largeur'), rimDepth = draw('rive_epaisseur');

  // Le bouclier d'eau part du petit bord des pétales : la jupe passe à 30° derrière eux, le cône à 60° devant. Un pétale plat ne tient dans
  // cet angle que si son câble de rive suit la jupe : les coins, plus loin de l'axe que le milieu, sont rognés d'autant. Le filet n'a toute
  // son épaisseur qu'un peu plus loin, là où il travaille en flexion. La face des moteurs, elle, reste dans le plan coté.
  const skirtBack = Math.abs(size.skirtX) - size.halfLength, skirtRise = size.skirtRadius - size.corollaRadius, skirtLength = Math.hypot(skirtBack, skirtRise);
  /** Distance d'un point du pétale à la jupe, positive du côté des moteurs. Repère du pétale : en travers, en long, vers les moteurs. */
  function skirtDistance(across: number, along: number, z: number): number {
    const behind = setback + along * cosine + z * sine, r = Math.hypot(across, size.corollaRadius + along * sine - z * cosine);
    return (behind * skirtRise - (r - size.corollaRadius) * skirtBack) / skirtLength;
  }
  /** Où le pétale commence, à cette place en travers et à cette profondeur sous la face des moteurs (z négatif). */
  function rootAt(across: number, z: number): number {
    const gap = SHIELD_GAP - z * SHIELD_GAP_SLOPE;
    if (skirtDistance(across, 0, z) >= gap) return 0;
    let low = 0, high = H;
    for (let k = 0; k < DICHOTOMY_STEPS; k++) { const middle = (low + high) / 2; if (skirtDistance(across, middle, z) < gap) low = middle; else high = middle; }
    return high;
  }
  /** Petit bord à cette profondeur, d'un grand côté à l'autre. */
  function rootLine(z: number): Point2[] {
    let corner = inner;
    for (let k = 0; k < ROOT_SEGMENTS; k++) corner = halfWidth(rootAt(corner, z));
    return Array.from({ length: ROOT_SEGMENTS + 1 }, (_, k): Point2 => { const across = corner * (2 * k / ROOT_SEGMENTS - 1); return [across, rootAt(across, z)]; });
  }
  /** Épaisseur du filet à cette place : celle de la rive au petit bord, puis toute la sienne. */
  function depthAt(across: number, along: number): number {
    const from = rootAt(across, -rimDepth), to = rootAt(across, -thickness);
    return to > from ? lerp(rimDepth, thickness, clamp((along - from) / (to - from), 0, 1)) : thickness;
  }

  // ─── Hexagones et moteurs ─────────────────────────────────────────────────────────────────────────────────────
  const opening = n('moteur.ouverture'), wellDepth = draw('puits_profondeur') * opening;
  // Le fond des moteurs est dans le plan coté du pétale ; les puits s'élèvent au-dessus, et s'enfoncent dans la plaque quand la caméra
  // s'éloigne : elle est plus épaisse qu'eux. Un fond en retrait de ce plan serait tenu pour à l'ombre de son propre pétale.
  const coil = draw('bobine_diametre') / 2, plateFront = 0, plateBack = plateFront - Math.max(draw('plaque_epaisseur'), wellDepth + coil + 2 * LIFT);
  const starts = Array.from({ length: START_SAMPLES + 1 }, (_, k) => rootAt(outer * k / START_SAMPLES, plateBack - draw('porteur_diametre')));
  const start = (across: number): number => { const t = clamp(across / outer, 0, 1) * START_SAMPLES, k = Math.min(START_SAMPLES - 1, Math.floor(t)); return lerp(starts[k], starts[k + 1], t - k); };
  const paving = petalPaving(n('petale.nombre_hexagones'), { length: H, inner, outer, start, margin: rimWidth });
  const layout = engineLayout(n('moteur.nombre_par_hexagone')), plateHalf = (paving.width - Math.min(draw('joint_hexagones'), paving.width / 4)) / 2;
  const pitch = plateHalf / layout.apothem, bore = Math.min(opening, draw('ouverture_maximale') * pitch) / 2;
  const hexagon = ([x, y]: Point2, half: number): Point2[] => Array.from({ length: 6 }, (_, k): Point2 => [x + 2 * half / Math.sqrt(3) * Math.cos(k * 60 * DEG), y + 2 * half / Math.sqrt(3) * Math.sin(k * 60 * DEG)]);

  /** Qualité la plus basse : on y laisse ce qui ne se lit qu'au contact. */
  const light = (d: Detail): boolean => d.scaled(2) === 1;
  /** Une plaque par hexagone. Sur ses deux faces, des bandes de moteurs : une unité de u par moteur, et un numéro entier au milieu de chacun. */
  function plates(b: Builder, d: Detail): void {
    const code = CODE_STEP * Math.round(CODE_SCALE * 2 * bore / pitch), backs = !light(d);
    let first = 0;
    for (const center of paving.centers) {
      const outline = hexagon(center, plateHalf);
      b.polygon(outline.map(([x, y]): Vec3 => [x, y, plateFront - LIFT]), [0, 0, 1]);
      b.polygon(outline.map(([x, y]): Vec3 => [x, y, plateBack]), [0, 0, -1]);
      outline.forEach((p, k) => {
        const q = outline[(k + 1) % outline.length], a = (k * 60 + 30) * DEG;
        b.polygon([[...p, plateBack], [...q, plateBack], [...q, plateFront - LIFT], [...p, plateFront - LIFT]], [Math.cos(a), Math.sin(a), 0]);
      });
      for (const run of layout.runs) {
        const high = Math.sqrt(3) / 4, corners: Point2[] = [[-0.5, -high], [run.count - 0.5, -high], [run.count - 0.5, high], [-0.5, high]];
        for (const side of backs ? [1, -1] : [1]) {
          const z = side > 0 ? plateFront : plateBack - LIFT;
          b.polygon(corners.map(([x, y]): Vec3 => [center[0] + (run.x + x) * pitch, center[1] + (run.y + y) * pitch, z]), [0, 0, side], corners.map(([x, y]): Point2 => [first + x, y + side * code]));
        }
        first += run.count + 1;
      }
    }
  }

  // ─── Filet ────────────────────────────────────────────────────────────────────────────────────────────────────
  /** Câble du filet, sans bouts : ils sont pris dans un nœud. */
  function rope(b: Builder, from: Vec3, to: Vec3, diameter: number, sides: number): void {
    const axis = normalize(sub(to, from)), e1 = normalize(cross(Math.abs(axis[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], axis)), e2 = cross(axis, e1), first = b.count;
    for (const p of [from, to]) for (let k = 0; k <= sides; k++) { const a = 2 * Math.PI * k / sides, out = add(scale(e1, Math.cos(a)), scale(e2, Math.sin(a))); b.vertex(add(p, scale(out, diameter / 2)), out); }
    b.grid(first, 1, sides);
  }
  /** Le même contour, rentré de `width`. Polygone convexe, en sens direct. */
  const inset = (points: readonly Point2[], width: number): Point2[] => points.map((p, k) => {
    const normal = (a: Point2, c: Point2): Point2 => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]); return [(a[1] - c[1]) / l, (c[0] - a[0]) / l]; };
    const u = normal(points[(k + points.length - 1) % points.length], p), v = normal(p, points[(k + 1) % points.length]), t = width / (1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[0] + v[0]) * t, p[1] + (u[1] + v[1]) * t];
  });
  const contour = (z: number): Point2[] => [...rootLine(z), [outer, H], [-outer, H]];
  function netting(b: Builder, d: Detail): void {
    // Câble de rive, sur le trapèze coté.
    const top = contour(0), bottom = contour(-rimDepth), loops = [top, inset(top, rimWidth), inset(bottom, rimWidth), bottom], heights = [0, 0, -rimDepth, -rimDepth];
    for (let side = 0; side < loops.length; side++) for (let k = 0; k < top.length; k++) {
      const next = (side + 1) % loops.length, j = (k + 1) % top.length, at = (s: number, i: number): Vec3 => [...loops[s][i], heights[s]];
      const quad = [at(side, k), at(side, j), at(next, j), at(next, k)];
      b.polygon(quad, normalize(cross(sub(quad[2], quad[0]), sub(quad[1], quad[3]))));
    }
    // Nappe du dos : un nœud sous chaque hexagone, relié à ses voisins ; les câbles porteurs sont dans la longueur.
    const sides = d.scaled(draw('cable_cotes'), 3), bearer = draw('porteur_diametre'), w = paving.width, step = w * Math.sqrt(3) / 2, key = (x: number, y: number): string => `${Math.round(2 * x / step)} ${Math.round(4 * y / w)}`;
    const nodes = new Map(paving.centers.map(([x, y]): [string, Vec3] => [key(x, y), [x, y, -Math.max(depthAt(x, y), bearer - plateBack)]])), web = draw('nappe_diametre');
    const rimAt = (x: number, y: number): Vec3 => [x, y, -rimDepth / 2];
    /** D'un nœud à la rive, en passant sous la plaque qu'il porte. */
    const moor = (node: Vec3, rim: Vec3, diameter: number): void => {
      // Le bord de la plaque : un côté plat dans la longueur, une pointe en travers.
      const edge = (rim[0] === node[0] ? plateHalf : 2 * plateHalf / Math.sqrt(3)) + diameter / 2, t = Math.min(1, edge / Math.max(1, Math.hypot(rim[0] - node[0], rim[1] - node[1]))), under = plateBack - diameter;
      if (lerp(node[2], rim[2], t) <= under) { rope(b, node, rim, diameter, sides); return; }
      const knee: Vec3 = [lerp(node[0], rim[0], t), lerp(node[1], rim[1], t), under];
      rope(b, node, knee, diameter, sides); rope(b, knee, rim, diameter, sides);
    };
    for (const node of nodes.values()) {
      const [x, y] = node, near = (dx: number, dy: number): Vec3 | undefined => nodes.get(key(x + dx, y + dy));
      for (const [dx, dy, diameter] of [[0, w, bearer], [step, w / 2, web], [step, -w / 2, web]] as const) { const other = near(dx, dy); if (other && (dx === 0 || !light(d))) rope(b, node, other, diameter, sides); }
      // Au bout de chaque porteur et de chaque rangée, le filet rejoint la rive.
      if (!near(0, w)) moor(node, rimAt(x, H - rimWidth / 2), bearer);
      if (!near(0, -w)) moor(node, rimAt(x, clamp((Math.abs(x) + rimWidth / 2 - inner) * H / (outer - inner), rootAt(Math.abs(x), -rimDepth) + rimWidth / 2, y)), bearer);
      if (light(d)) continue;
      for (const side of [1, -1]) if (!near(side * step, w / 2) && !near(side * step, -w / 2)) moor(node, rimAt(side * (halfWidth(y) - rimWidth / 2), y), web);
      for (const corner of [0, 2, 4]) { const [cx, cy] = hexagon([x, y], plateHalf)[corner]; rope(b, node, [cx, cy, plateBack], draw('etai_diametre'), sides); }
    }
  }
  /** Le filet nu, tendu dans la rive : on le voit dans les joints et dans les triangles que les hexagones laissent au bord. */
  function mesh(b: Builder): void {
    const z = (plateFront + plateBack) / 2, line = inset(contour(z), rimWidth / 2);
    b.polygon(line.map(([x, y]): Vec3 => [x, y, z]), [0, 0, 1], line);
  }

  /** Repère du premier pétale, recul compris. */
  function petalFrame(state: ArkState): LocalFrame {
    const f = flip.petalFrame(0, state.flip), rim = size.halfLength + size.corollaClearance;
    return setback ? { ...f, position: add(f.position, [setback * flip.corolla(state.flip).x / rim, 0, 0]) } : f;
  }
  const petalInstances = {
    on: ['flip'] as const,
    around: ring(size.petalCount, [(k) => `petal-${k}`]),
    list: (state: ArkState): InstanceSpec[] => { const f = petalFrame(state); return [{ id: 'petal', anchor: f.position, quaternion: frameQuaternion(f) }]; },
  };

  // ─── Moteurs de près ──────────────────────────────────────────────────────────────────────────────────────────
  // De loin, un moteur est un disque clair : le fond de son puits. De près, le puits sort de la plaque autour de lui, le long de son axe,
  // parallèle à celui de l'arche : sa trace sur la plaque ne bouge pas, et rien ne saute.
  const jetDirection: Vec3 = [0, cosine, sine], wellLength = wellDepth / sine;
  // DARK et BACK : la plaque et les culots du motif vu de loin (matieres/propulsion.yaml), pour que le relais ne change pas de teinte.
  const DARK: Vec3 = [0.052, 0.053, 0.055], BACK: Vec3 = [0.089, 0.091, 0.095], SHEATH: Vec3 = [0.5, 0.5, 0.5];
  /** Paroi du puits : claire, plus vive au fond. */
  const wall = (t: number): Vec3 => { const v = lerp(0.8, 0.3, t); return [v, v, v]; };
  const nozzleRadius = draw('buse_diametre') / 2;
  function well(b: Builder, d: Detail): void {
    const sides = 2 * 6 * Math.max(1, Math.round(d.scaled(draw('puits_cotes')) / 6 / 2)), at = (x: number, y: number, t: number): Vec3 => [x, y + jetDirection[1] * wellLength * t, jetDirection[2] * wellLength * t];
    const cell = (pitch - draw('paroi_jour')) / 2, turn = (k: number): number => 2 * Math.PI * k / sides;
    /** Bord de l'hexagone dans cette direction : ses côtés font face aux six voisins. */
    const border = (a: number): number => cell / Math.cos(((a / DEG + 30) % 60 - 30) * DEG);
    // Dessus et flancs, sombres ; paroi intérieure.
    let first = b.count;
    for (const r of [() => bore, border]) for (let k = 0; k <= sides; k++) b.vertex(at(r(turn(k)) * Math.cos(turn(k)), r(turn(k)) * Math.sin(turn(k)), 1), [0, 0, 1], [0, 0], DARK);
    b.grid(first, 1, sides);
    for (let k = 0; k < (light(d) ? 0 : 6); k++) {
      const [p, q] = [k, k + 1].map((i): Point2 => { const a = (60 * i - 30) * DEG; return [border(a) * Math.cos(a), border(a) * Math.sin(a)]; }), corners = [at(...p, 0), at(...q, 0), at(...q, 1), at(...p, 1)];
      b.polygon(corners, normalize(cross(sub(corners[1], corners[0]), sub(corners[3], corners[0]))), null, DARK);
    }
    first = b.count;
    const levels = light(d) ? 1 : 3;
    for (let row = 0; row <= levels; row++) for (let k = 0; k <= sides; k++) {
      const a = turn(k), tangent: Vec3 = [-Math.sin(a), Math.cos(a), 0];
      b.vertex(at(bore * Math.cos(a), bore * Math.sin(a), row / levels), normalize(cross(jetDirection, tangent)), [0, 0], wall(row / levels));
    }
    b.grid(first, levels, sides);
    // Deux anneaux de bobines : au fond, où le champ est le plus fort, et à l'ouverture.
    const round = Math.max(3, d.scaled(6));
    for (const t of light(d) ? [1] : [coil / wellDepth, 1]) {
      first = b.count;
      for (let k = 0; k <= sides; k++) for (let j = 0; j <= round; j++) {
        const a = turn(k), c = 2 * Math.PI * j / round, out = Math.cos(c), up = Math.sin(c), r = bore - coil / 2, p = at((r + coil * out) * Math.cos(a), (r + coil * out) * Math.sin(a), t);
        b.vertex([p[0], p[1], p[2] + coil * up], [out * Math.cos(a), out * Math.sin(a), up], [0, 0], SHEATH);
      }
      b.grid(first, sides, round);
    }
    // Buse d'où sort la charge, et fenêtres de tir.
    const nozzle = nozzleRadius, windows = draw('fenetres'), stub = (x: number, y: number, r: number, long: number): void => {
      const seat: Vec3 = [x, y, 0], head = add(seat, scale(jetDirection, long)), count = Math.max(6, d.scaled(8)), around = (k: number): Vec3 => { const a = 2 * Math.PI * k / count; return [Math.cos(a), Math.sin(a) * sine, -Math.sin(a) * cosine]; };
      // Fût, lèvre claire, bouche noire.
      for (const [from, r0, to, r1, color] of [[seat, r, head, r, DARK], [head, r, head, r * 0.6, SHEATH]] as const) {
        const low = b.count;
        for (const [p, q] of [[from, r0], [to, r1]] as const) for (let k = 0; k <= count; k++) b.vertex(add(p, scale(around(k), q)), from === to ? jetDirection : around(k), [0, 0], color);
        b.grid(low, 1, count);
      }
      b.polygon(Array.from({ length: count }, (_, k) => add(head, scale(around(k), r * 0.6))), jetDirection, null, [0, 0, 0]);
    };
    stub(0, 0, nozzle, 3 * nozzle);
    for (let k = 0; k < (light(d) ? 0 : windows); k++) { const a = 2 * Math.PI * (k + 0.5) / windows; stub(bore * 0.7 * Math.cos(a), bore * 0.7 * Math.sin(a), nozzle / 2, nozzle); }
  }
  const wellEdge = draw('puits_portee') * pitch, wellFlat = wellEdge * draw('puits_plein'), siteCount = layout.sites.length;
  /** Culot d'un moteur, au dos de la plaque : un tronc de cône et l'arrivée de la charge. Il y rentre de loin, comme le puits. */
  const baseHigh = Math.min(draw('culot_hauteur'), plateFront - plateBack - 2 * LIFT);
  function base(b: Builder, d: Detail): void {
    const sides = 6 * Math.max(2, Math.round(d.scaled(draw('puits_cotes')) / 6)), rings = [[bore, 0], [bore * 0.85, 0.35], [bore * 0.45, 0.8], [nozzleRadius * 2, 0.8], [nozzleRadius * 2, 1]] as const, first = b.count;
    for (const [r, t] of rings) for (let k = 0; k <= sides; k++) { const a = 2 * Math.PI * k / sides; b.vertex([r * Math.cos(a), r * Math.sin(a), -t * baseHigh], normalize([Math.cos(a), Math.sin(a), -1]), [0, 0], BACK); }
    b.grid(first, rings.length - 1, sides);
    b.polygon(Array.from({ length: sides }, (_, k): Vec3 => { const a = 2 * Math.PI * k / sides; return [2 * nozzleRadius * Math.cos(a), 2 * nozzleRadius * Math.sin(a), -baseHigh]; }), [0, 0, -1], null, BACK);
  }
  /** Place les moteurs proches de l'œil. `front` : du côté qui émet, sinon au dos. `sink` : le chemin par où une pièce entre dans la plaque, de sa pleine saillie à rien. */
  const engineFollower = (front: boolean, sink: Vec3) => {
    const middle = new Float64Array(paving.centers.flat()), sites = new Float64Array(layout.sites.flat().map((v) => v * pitch)), basis = new Float64Array(16);
    let known = NaN;
    return (out: InstanceWriter, eye: ArrayLike<number>, state: ArkState): void => {
      if (state.flip !== known) { const f = petalFrame(state); known = state.flip; basis.set(f.position, 0); basis.set(f.X, 3); basis.set(f.Y, 6); basis.set(f.Z, 9); basis.set(frameQuaternion(f), 12); }
      // L'œil, ramené dans le premier pétale depuis celui qu'il regarde.
      const turn = Math.round((eyeLongitude(eye) - flip.petalLongitude(0)) * size.petalCount / 360), angle = 2 * Math.PI * turn / size.petalCount, c = Math.cos(angle), s = Math.sin(angle);
      const dx = eye[0] - basis[0], dy = eye[1] * c - eye[2] * s - basis[1], dz = eye[2] * c + eye[1] * s - basis[2];
      const ex = dx * basis[3] + dy * basis[4] + dz * basis[5], ey = dx * basis[6] + dy * basis[7] + dz * basis[8], ez = dx * basis[9] + dy * basis[10] + dz * basis[11];
      const level = front ? plateFront : plateBack, away = front ? ez - level : level - ez;
      if (away < 0 || away > wellEdge) return;
      const w = Math.cos(angle / 2), q = -Math.sin(angle / 2), qx = w * basis[12] + q * basis[15], qy = w * basis[13] - q * basis[14], qz = w * basis[14] + q * basis[13], qw = w * basis[15] - q * basis[12];
      for (let plate = 0; plate < middle.length; plate += 2) {
        if (Math.hypot(middle[plate] - ex, middle[plate + 1] - ey) > wellEdge + paving.width) continue;
        for (let k = 0; k < 2 * siteCount; k += 2) {
          const x = middle[plate] + sites[k], flat = middle[plate + 1] + sites[k + 1], share = reliefShare(Math.hypot(x - ex, flat - ey, away), wellFlat, wellEdge);
          if (share <= 0) continue;
          const sunk = 1 - share, y = flat + sunk * sink[1], z = level + sunk * sink[2];
          const px = basis[0] + x * basis[3] + y * basis[6] + z * basis[9], py = basis[1] + x * basis[4] + y * basis[7] + z * basis[10], pz = basis[2] + x * basis[5] + y * basis[8] + z * basis[11];
          out.add(px, py * c + pz * s, pz * c - py * s, qx, qy, qz, qw);
        }
      }
    };
  };
  const engineInstances = (front: boolean, sink: Vec3) => ({ on: ['flip'] as const, follow: { step: pitch / 8, most: Math.ceil(4 * (wellEdge / pitch + 1) ** 2), place: engineFollower(front, sink) } });

  // ─── Haubans ──────────────────────────────────────────────────────────────────────────────────────────────────
  const stayCount = n('cables.haubans_corolle_nombre'), attachments = n('cables.haubans_corolle_attaches'), strands = n('redondance.exemplaires');
  // Le diamètre des deux voyages est celui de Proxima, le plus fort (document 09, « Les haubans de la corolle »). Chaque brin a cette section,
  // partagée entre des câbles parallèles et écartés.
  const stayRadius = n('cables.haubans_corolle_diametre_proxima') / 2, strandRadius = stayRadius / Math.sqrt(strands), strandAngle = (k: number): number => 2 * Math.PI * (k + 0.5) / strands;
  /** Rayon du cercle des câbles d'un brin : sa largeur en travers ne dépend pas de leur nombre, pour qu'il passe toujours dans la fente du bouclier d'eau. */
  const spread = strands > 1 ? draw('brins_ecart') / 2 / Math.max(...Array.from({ length: strands }, (_, k) => Math.abs(Math.sin(strandAngle(k))))) : 0;
  const firstAlong = rootLine(0)[ROOT_SEGMENTS][1];
  /** Les attaches du premier vide, du petit bord au grand : milieu du vide, bord de chaque pétale. */
  function anchorages(state: ArkState): { middle: Vec3; east: Vec3; west: Vec3 }[] {
    const petal = petalFrame(state), { position, Y } = petal, r = Math.hypot(position[1], position[2]);
    return Array.from({ length: attachments }, (_, a) => {
      const along = lerp(firstAlong, H, attachments > 1 ? a / (attachments - 1) : 0), middle = polarPoint(position[0] + along * Y[0], r + along * Math.hypot(Y[1], Y[2]), 0);
      // Le premier pétale borde le vide d'un côté ; son voisin est son image dans un miroir, de l'autre.
      const across = halfWidth(along), [left, right] = [pointIn(petal, [-across, along, 0]), pointIn(petal, [across, along, 0])], east = Math.abs(left[2]) < Math.abs(right[2]) ? left : right;
      return { middle, east, west: [east[0], east[1], -east[2]] };
    });
  }
  // Chaque faisceau part de l'axe de sa chape, sur la boule de la pointe du mât : pièces mast-nodes et mast-clevises.
  const mastDraw = drawing('mat'), nodeBall = mastDraw('noeud_rayon') * size.mastTube, clevisRadius = nodeBall * (1 + mastDraw('chape_longueur') / 2);
  const rimX = size.halfLength + size.corollaClearance, coneRun = Math.abs(size.coneX) - size.halfLength, coneDrop = size.corollaRadius - size.coneRadius, knotHeight = draw('noeud_garde');
  /** Nœud de chaque patte d'oie et bout de chaque brin. */
  function rigging(state: ArkState): { node: Vec3; end: Vec3; east: Vec3; west: Vec3 }[] {
    const { side, extent } = flip.stays(state.flip), places = anchorages(state), top = polarPoint(side * size.mastLength, clevisRadius, 0);
    if (extent <= 0) return [];
    // Une ligne droite de la pointe au petit bord percerait le cône du bouclier d'eau, et sa fente n'est ouverte que pour les autres brins. Le
    // premier court donc au ras du cône, au large, jusqu'au deuxième, et s'y noue juste avant que celui-ci n'entre dans la fente.
    const outside = ([x, y]: Vec3): number => ((side * x - rimX) * coneDrop + (-y - size.corollaRadius) * coneRun) / Math.hypot(coneRun, coneDrop);
    const second = places[1]?.middle, high = second ? outside(second) : 0, knot = second && high > knotHeight ? add(second, scale(sub(top, second), (high - knotHeight) / (high - outside(top)))) : top;
    return places.map(({ middle, east, west }, a) => {
      const tip = a ? top : knot, reach = distance(tip, middle);
      return { node: add(middle, scale(sub(tip, middle), Math.min(BRIDLE * Math.abs(east[2]) / reach, extent / 2))), end: add(middle, scale(sub(tip, middle), extent)), east, west };
    });
  }
  /**
   * Le premier faisceau ; un par vide entre deux pétales. Ses attaches s'échelonnent du petit bord au grand. Chaque brin reste au milieu du
   * vide, hors du souffle, et finit en patte d'oie sur les bords des deux pétales voisins : trois câbles par attache.
   */
  const stays = (state: ArkState): InstanceSpec[] => rigging(state).flatMap(({ node, end, east, west }) => [cableBetween('stay', node, end, strandRadius), cableBetween('stay-east', node, east, strandRadius), cableBetween('stay-west', node, west, strandRadius)]);
  /** Câbles d'un brin, en unités de leur rayon ; de loin, un seul, de même section. */
  function strandBundle(b: Builder, d: Detail): void {
    for (let k = 0; k < strands; k++) { const a = strandAngle(k), y = spread * Math.cos(a) / strandRadius, z = spread * Math.sin(a) / strandRadius; b.tube([0, y, z], [1, y, z], 1, 1, Math.max(3, d.count('cableSides'))); }
  }
  const spacerSteps = rigging({ flip: 0 } as ArkState).map(({ node, end }) => Math.max(1, Math.floor(distance(node, end) / draw('entretoise_pas'))));
  const spacers = (state: ArkState): InstanceSpec[] => rigging(state).flatMap(({ node, end }, a) => Array.from({ length: spacerSteps[a] }, (_, k) => ({ ...cableBetween('spacer', add(node, scale(sub(end, node), (k + 0.5) / spacerSteps[a])), end, 1), scale: [1, 1, 1] as const })));
  /** Entretoise : une barre d'un câble à celui d'en face, ou du milieu à chacun s'ils sont en nombre impair. */
  function spacer(b: Builder, d: Detail): void {
    const at = (k: number): Vec3 => [0, spread * Math.cos(strandAngle(k)), spread * Math.sin(strandAngle(k))], even = strands % 2 === 0;
    for (let k = 0; k < (even ? strands / 2 : strands); k++) rope(b, even ? at(k + strands / 2) : [0, 0, 0], at(k), draw('entretoise_diametre'), d.scaled(4, 3));
  }
  const clevisLength = draw('chape_longueur');
  /** Chape : deux joues, l'axe qui les traverse et le réa où passe le câble. Dessinée le long de X, du côté du câble. */
  function clevis(b: Builder, d: Detail): void {
    const half = spread + strandRadius, cheek = clevisLength / 12, high = clevisLength / 3, sides = Math.max(5, d.scaled(16));
    for (const s of [1, -1]) {
      const [near, far] = [s * half, s * (half + cheek)], face: Point2[] = [[-high, -high / 2], [-high / 2, -high], [clevisLength - high, -high / 2], [clevisLength - high, high / 2], [-high / 2, high], [-high, high / 2]];
      for (const [z, side] of [[near, -s], [far, s]]) b.polygon(face.map(([x, y]): Vec3 => [x, y, z]), [0, 0, side]);
      face.forEach((p, k) => { const q = face[(k + 1) % face.length]; b.polygon([[...p, near], [...q, near], [...q, far], [...p, far]], normalize([q[1] - p[1], p[0] - q[0], 0])); });
    }
    b.tube([0, 0, -half - 2 * cheek], [0, 0, half + 2 * cheek], cheek, cheek, sides);
    if (!light(d)) b.tube([0, 0, -half * 0.9], [0, 0, half * 0.9], high * 0.7, high * 0.7, sides);
  }
  const fittings = (state: ArkState): InstanceSpec[] => rigging(state).flatMap(({ node, end, east, west }, a) => [[node, end], [east, node], [west, node], ...(a === 0 && attachments > 1 ? [[end, node]] : [])].map(([at, towards]) => ({ ...cableBetween('clevis', at, towards, 1), scale: [1, 1, 1] as const })));
  const named = (per: number, name: string) => ring(stayCount, Array.from({ length: per }, (_, i) => (k: number) => `${name}-${k}-${i}`));

  // Liens entre pétales voisins, aux attaches des haubans : la patte d'oie y tire les deux bords l'un vers l'autre. Ils rentrent avec les haubans.
  const linkRadius = stayRadius * draw('liens_diametre');
  const links = (state: ArkState): InstanceSpec[] => {
    const { extent } = flip.stays(state.flip);
    return extent <= 0 ? [] : anchorages(state).flatMap(({ east, west }) => [[east, west], [west, east]].map(([from, to]) => cableBetween('link', from, add(from, scale(sub(to, from), extent / 2)), linkRadius)));
  };

  // ─── Jets ─────────────────────────────────────────────────────────────────────────────────────────────────────
  const sheets = draw('jet_feuillets'), jetLength = draw('jet_longueur') * 2 * size.halfLength, flow = { a1: n('moteur.debit_a1'), a2: n('moteur.debit_a2_debut'), b: n('moteur.debit_a2_fin'), a3: n('moteur.debit_a3') };
  const spent = (id: string): number => 1 - n(id) / ice.mass, endA1 = spent('bouclier_carburant.masse_fin_a1'), endA2 = spent('bouclier_carburant.masse_vol_libre');
  /** Débit de matière, en part de celui du départ : la glace déjà brûlée dit où l'on en est du voyage. */
  const flowShare = (state: ArkState): number => (state.flip > 0.5 ? flow.a3 : state.ice < endA1 ? flow.a1 : lerp(flow.a2, flow.b, clamp((state.ice - endA1) / (endA2 - endA1), 0, 1))) / flow.a1;
  const shortest = Math.cbrt(Math.min(flow.a1, flow.a2, flow.b, flow.a3) / flow.a1);
  /** Un feuillet : de x = 0 à 1, de y = -1 à 1, visible des deux côtés. Évasé de l'ouverture permise au plus court des jets ; les autres le sont moins. */
  function sheet(b: Builder): void {
    const flare = 1 + jetLength * shortest * Math.tan(draw('jet_ouverture') * DEG) / outer, rows = 4, across = 2;
    for (const side of [1, -1]) {
      const first = b.count;
      for (let i = 0; i <= rows; i++) for (let k = 0; k <= across; k++) { const v = i / rows, u = 2 * k / across - 1; b.vertex([v, u * lerp(1, flare, v), 0], [0, 0, side], [u, v]); }
      b.grid(first, rows, across);
    }
  }
  function jets(out: InstanceWriter, _eye: ArrayLike<number>, state: ArkState): void {
    // Moteurs arrêtés pendant tout le passage de la corolle à la proue.
    if (state.flip > 0 && state.flip < 1) return;
    const f = petalFrame(state), X: Vec3 = [Math.sign(f.Z[0]), 0, 0], Y = f.X, q = frameQuaternion({ position: f.position, X, Y, Z: cross(X, Y) }), long = jetLength * Math.cbrt(flowShare(state));
    for (let turn = 0; turn < size.petalCount; turn++) {
      const a = Math.PI * turn / size.petalCount, w = Math.cos(a), x = -Math.sin(a), c = Math.cos(2 * a), s = Math.sin(2 * a);
      for (let k = 0; k < sheets; k++) {
        const along = lerp(firstAlong, H, (k + 0.5) / sheets), p = pointIn(f, [0, along, wellDepth + coil]);
        out.add(p[0], p[1] * c + p[2] * s, p[2] * c - p[1] * s, w * q[0] + x * q[3], w * q[1] - x * q[2], w * q[2] + x * q[1], w * q[3] - x * q[0], long, halfWidth(along), 1);
      }
    }
  }

  return [
    make({ id: 'petal-slab', element: 'petale', frame: 'fixed', material: 'petal', shape: { fill: netting }, placement: petalInstances }),
    make({ id: 'petal-cells', element: 'moteur', includes: ['tuyere_magnetique'], frame: 'fixed', material: 'petal-cell', shape: { fill: plates }, placement: petalInstances }),
    make({ id: 'petal-net', element: 'petale', frame: 'fixed', material: 'petal-net', shape: { fill: mesh }, placement: petalInstances }),
    make({
      id: 'engine-wells', element: 'moteur', includes: ['tuyere_magnetique'], frame: 'fixed', material: 'engine', shape: { fill: well },
      // Au bord du morceau, tout est sous la plaque, anneau du haut compris : rien ne dépasse d'un coup.
      placement: engineInstances(true, scale(jetDirection, -(wellDepth + coil + LIFT / 2) / sine)),
    }),
    make({ id: 'engine-bases', element: 'moteur', frame: 'fixed', material: 'engine', shape: { fill: base }, placement: engineInstances(false, [0, 0, baseHigh]) }),
    make({
      id: 'corolla-stays', element: 'cables', frame: 'fixed', material: 'cable', thin: { radius: strandRadius },
      shape: { fill: strandBundle, coarser: spread ? [{ loses: 2 * spread, fill: (b, d) => b.tube([0, 0, 0], [1, 0, 0], stayRadius / strandRadius, stayRadius / strandRadius, Math.max(3, d.count('cableSides'))) }] : [] },
      placement: { on: ['flip'], list: stays, around: ring(stayCount, Array.from({ length: attachments }, (_, a) => ['', '-east', '-west'].map((leg) => (k: number) => `stay-${k}-${a}${leg}`)).flat()) },
    }),
    // Âme opaque de chaque câble, de près : un câble se dessine sans s'inscrire dans la profondeur, et sans elle un hauban lointain passe
    // par-dessus un hauban proche. Même réglage que les câbles du mât (dessin/mat.yaml).
    make({
      id: 'corolla-stay-cores', element: 'cables', frame: 'fixed', material: 'cable', smallest: 2 * strandRadius * mastDraw('ame_portee'),
      shape: { fill: (b, d) => { const core = mastDraw('ame_rayon'); for (let k = 0; k < strands; k++) { const a = strandAngle(k), y = spread * Math.cos(a) / strandRadius, z = spread * Math.sin(a) / strandRadius; b.tube([0, y, z], [1, y, z], core, core, Math.max(3, d.count('cableSides'))); } } },
      placement: { on: ['flip'], list: stays, around: ring(stayCount, Array.from({ length: attachments }, (_, a) => ['', '-east', '-west'].map((leg) => (k: number) => `stay-${k}-${a}${leg}`)).flat()) },
    }),
    make({ id: 'stay-spacers', element: 'cables', frame: 'fixed', material: 'fitting', smallest: spread || strandRadius, shape: { fill: spacer }, placement: { on: ['flip'], list: spacers, around: named(spacerSteps.reduce((a, b) => a + b, 0), 'spacer') } }),
    make({ id: 'stay-fittings', element: 'cables', frame: 'fixed', material: 'fitting', smallest: clevisLength, shape: { fill: clevis }, placement: { on: ['flip'], list: fittings, around: named(3 * attachments + (attachments > 1 ? 1 : 0), 'clevis') } }),
    make({ id: 'petal-links', element: 'cables', frame: 'fixed', material: 'cable', thin: { radius: linkRadius }, shape: { fill: unitCable }, placement: { on: ['flip'], list: links, around: ring(size.petalCount, Array.from({ length: 2 * attachments }, (_, i) => (k: number) => `link-${k}-${i}`)) } }),
    make({ id: 'jets', element: 'moteur', frame: 'fixed', material: 'jet', shape: { fill: sheet }, placement: { on: ['ice', 'flip'], follow: { step: size.petalLength, most: sheets * size.petalCount, place: jets } } }),
  ];
}
