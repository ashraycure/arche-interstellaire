// Le bloc de paroi posé contre la tranche est du secteur ouvert (celle que l'on a devant soi en arrivant du dehors, sans avoir à se retourner) : une face dans le plan de l'axe, une face perpendiculaire qui coupe un
// peigne et sa galerie, la coque dessous ; chaque couche est en retrait sur la précédente, et montre la direction de ses torons.
// Un seul maillage par pièce, quel que soit le secteur : il ne fait que changer de place. Groupe « coupe ».
import type { ArkState, Part, Vec3 } from '../../app/contracts.ts';
import { add, addScaled, clamp, cross, DEG, lerp, normalize, scale, sub } from '../math.ts';
import { polarPoint } from '../frames.ts';
import { quaternionFromBasis } from '../math.ts';
import type { Builder } from '../mesh.ts';
import type { Detail, PartMaker, Workshop } from './part.ts';
import { END_GRAIN, LONG_GRAIN, type Layer, type WallLayers } from './wall-layers.ts';

const TURN = 2 * Math.PI;
/** Nombre d'or : rangs tirés sans régularité visible, toujours les mêmes. */
const GOLDEN = (Math.sqrt(5) - 1) / 2;
/** Creux entre deux fibres, en part de leur pas ; ce qu'il y reste de la clarté du bois. */
const GROOVE = 1 / 4, GROOVE_SHADE = 0.3;
/** Eau éclairée derrière une fenêtre, et lampe de service : couleurs propres, RVB linéaire. */
const SEA_LIGHT: Vec3 = [0.06, 0.34, 0.36], LAMP: Vec3 = [1.6, 1.4, 1];

/** Repère du bloc : X vers la proue, Y depuis la face extérieure de la coque vers l'axe, Z vers l'est depuis la tranche. */
export function blockParts({ geometry, drawing }: Workshop, make: PartMaker, layers: WallLayers): Part[] {
  const { size, parameters, settings } = geometry, draw = drawing('coupe'), { diameter, period, skin, thickness, hull, strips, center, shift } = layers;
  const R = diameter / 2, fibre = diameter / Math.sqrt(8 * 8 + 8 + 1), offset = draw('plan_de_coupe') * period;
  // Pas des fibres : la maille d'un toron en compte 8² + 8 + 1 = 73 places, comme dans le motif `torons`.
  const isRope = (l: Layer): boolean => l.rows > 0;

  // ─── Encombrement ─────────────────────────────────────────────────────────────────────────────────────────────
  const X0 = period / 2 - offset, ropes = Math.round(draw('bloc_torons')) + 1, X1 = (ropes - 1 / 2) * period + offset;
  const combWidth = parameters.number('peigne.epaisseur'), combHeight = parameters.number('peigne.hauteur_perimetrique'), comb0 = draw('bloc_avant_peigne') * period, comb1 = comb0 + combWidth;
  const recess = draw('bloc_recul') * period, loop = draw('boucle') * fibre;
  /** Bord de chaque couche, vers l'ouverture : la plus proche de l'océan est la plus courte. */
  const edge = hull.map((_, k) => comb1 + draw('bloc_apres_peigne') * period + recess * (hull.length - 1 - k)), depth = edge[0];
  /** D'où une couche est à découvert : du bord de la suivante, ou de l'axe de son dernier toron, rond, sous lequel on voit. */
  const bared = (k: number): number => edge[k + 1] - (hull[k + 1].kind === 'along' ? period / 2 : 0);
  // Le long de l'axe, au milieu de deux passerelles, et calé sur les bourrelets de la coque.
  const walkway = parameters.number('passerelle.espacement'), wanted = Math.round((draw('bloc_position') * size.halfLength + size.halfLength) / walkway) * walkway - (X0 + X1) / 2;
  const originX = Math.round(wanted / period) * period - size.halfLength;
  const placement = {
    on: ['opening'] as const,
    list: ({ opening }: ArkState) => {
      // Bord est : un demi-tour autour du rayon retourne le bloc vers l'ouverture. Son étendue le long de l'axe reste la même, d'où l'ancre à l'autre bout.
      const east = opening.longitude + opening.width / 2, c = Math.cos(east * DEG), s = Math.sin(east * DEG);
      return opening.width * DEG * size.radius < draw('bloc_place') * depth ? [] : [{ id: 'bloc', anchor: polarPoint(originX + X0 + X1, size.radius, east), quaternion: quaternionFromBasis([-1, 0, 0], [0, c, -s], [0, -s, -c]) }];
    },
  };

  /** Centres des torons d'un rang qui font le tour, entre les deux faces du bloc. */
  const ropeCenters = (row: number): number[] => Array.from({ length: ropes + 2 }, (_, k) => (k - 1 / 2) * period + shift(row)).filter((x) => x + R > X0 && x - R < X1);
  const rect = (b: Builder, a: Vec3, u: Vec3, v: Vec3, n: Vec3, uv: readonly (readonly [number, number])[] | null = null, color: Vec3 | null = null): void =>
    b.polygon([a, add(a, u), add(add(a, u), v), add(a, v)], n, uv, color);

  // ─── Sections : tout ce qu'un plan coupe, avec le motif `torons` ──────────────────────────────────────────────
  /** Torons tronqués qui dépassent du bord d'une couche : rang, centre, longueur. Le rang du dessus n'en a pas : on le voit déjà en long. */
  const stubs = hull.flatMap((l, k) => (l.kind !== 'around' ? [] : Array.from({ length: l.rows - 1 }, (_, j) => ropeCenters(l.first + j).filter((x) => x - R > X0 && x + R < X1).flatMap((x, i) => {
    const drawn = ((i + 1) * GOLDEN + j * GOLDEN * GOLDEN + k / 3) % 1;
    return drawn < 2 / 5 ? [] : [{ x, y: center(l, j), row: l.first + j, z: edge[k], length: recess * draw('depassement') * drawn }];
  })).flat()));
  function sections(b: Builder, detail: Detail): void {
    hull.forEach((l, k) => {
      if (!isRope(l)) return;
      const around = l.kind === 'around', end = edge[k];
      for (const { from, to, v0, v1, row } of strips(l)) {
        const face = (z: number, nz: 1 | -1): void => rect(b, [X0, from, z], [X1 - X0, 0, 0], [0, to - from, 0], [0, 0, nz], [[X0 + shift(row), v0], [X1 + shift(row), v0], [X1 + shift(row), v1], [X0 + shift(row), v1]], END_GRAIN);
        // Torons du tour, vus en bout : au bord de la couche, et de part et d'autre du peigne, derrière les boucles de leurs fibres.
        if (around) { face(end, 1); face(comb0 - loop, 1); face(comb1 + loop, -1); }
        // Face perpendiculaire à l'axe : ils y sont fendus en long, et les torons des fonds vus en bout.
        for (const [x, nx] of [[X1, 1], [X0, -1]] as const) for (const [z0, z1] of around ? [[0, comb0 - loop], [comb1 + loop, end]] : [[0, comb0], [comb1, end]]) {
          const u = (z: number): number => (around ? x : z - z0) + shift(row);
          rect(b, [x, from, z0], [0, 0, z1 - z0], [0, to - from, 0], [nx, 0, 0], [[u(z0), v0], [u(z1), v0], [u(z1), v1], [u(z0), v1]], around ? LONG_GRAIN : END_GRAIN);
        }
      }
    });
    const sides = Math.max(8, detail.around / 8);
    for (const { x, y, z, length } of stubs) {
      const points = Array.from({ length: Math.round(sides) }, (_, k) => [Math.cos(TURN * k / Math.round(sides)) * R * (1 - GROOVE / 8), Math.sin(TURN * k / Math.round(sides)) * R * (1 - GROOVE / 8)] as const);
      // v négatif au-dessus du centre comme au-dessous : un bout de toron n'a pas de voisin.
      for (const s of [1, -1]) {
        const half = [...points.filter(([, q]) => s * q > 1e-6), [s * -R, 0] as const, [s * R, 0] as const].sort((p, q) => Math.atan2(s * p[1], s * p[0]) - Math.atan2(s * q[1], s * q[0]));
        b.polygon(half.map(([p, q]) => [x + p, y + q, z + length]), [0, 0, 1], half.map(([p, q]) => [p + period / 2, -Math.abs(q)]), END_GRAIN);
      }
    }
  }

  // ─── Torons en relief : là où une couche est à découvert, et là où un toron dépasse ───────────────────────────
  const lobes = Math.round(TURN * R / fibre), lobe = TURN / lobes, pitch = draw('pas_helice') * diameter;
  /**
   * Surface d'un toron le long de Z (ou de X si `lengthwise`), entre deux angles comptés depuis l'axe transverse vers le haut. Ses fibres font
   * des bourrelets en hélice ; `cells` : mailles par fibre, 0 pour un cylindre lisse ; `perTurn` : tronçons par tour d'hélice.
   */
  function rope(b: Builder, at: readonly [number, number], from: number, to: number, a0: number, a1: number, hand: 1 | -1, lengthwise: boolean, cells: number, perTurn: number): void {
    const rings = cells ? Math.max(1, Math.round((to - from) / pitch * perTurn)) : 1, width = cells ? lobe / cells : lobe * 2, twist = cells ? hand * TURN / pitch : 0;
    for (let ring = 0; ring < rings; ring++) {
      const s0 = lerp(from, to, ring / rings), s1 = lerp(from, to, (ring + 1) / rings), start = b.count;
      // Mailles en suivant l'hélice, retenues aux deux bords : chaque tronçon a les siennes.
      const low = Math.floor((a0 - Math.max(twist * s0, twist * s1)) / width), high = Math.ceil((a1 - Math.min(twist * s0, twist * s1)) / width);
      for (const s of [s0, s1]) for (let c = low; c <= high; c++) {
        const angle = clamp(c * width + twist * s, a0, a1), phase = cells ? ((angle - twist * s) / lobe % 1 + 1) % 1 : 1 / 2, t = 2 * phase - 1, rise = cells ? Math.sqrt(Math.max(0, 1 - t * t)) : 1;
        const r = R - fibre * GROOVE * (1 - rise), slope = cells ? -fibre * GROOVE * t / Math.max(rise, 1 / 4) * 2 / lobe / r : 0;
        const across = Math.cos(angle), up = Math.sin(angle), n = normalize([across + slope * up, up - slope * across, 0]), shade = cells ? lerp(GROOVE_SHADE, 1, rise) : 0.8;
        // Z = X × Y dans le repère du bloc : un toron en long échange l'axe transverse et l'axe du toron, sans miroir.
        b.vertex(lengthwise ? [s, at[1] + r * up, at[0] + r * across] : [at[0] + r * across, at[1] + r * up, s], lengthwise ? [0, n[1], n[0]] : n, [0, 0], scale(LONG_GRAIN, shade));
      }
      b.grid(start, 1, high - low);
    }
  }
  /** Angles où un toron centré en x reste entre les deux faces du bloc, moitié du haut. */
  const upper = (x: number): [number, number] => [x + R > X1 ? Math.acos(clamp((X1 - x) / R, -1, 1)) : 0, x - R < X0 ? Math.acos(clamp((X0 - x) / R, -1, 1)) : Math.PI];
  function strands(b: Builder, cells: number, withLoops: boolean, detail: Detail): void {
    const hand = (row: number): 1 | -1 => (row & 1 ? -1 : 1), perTurn = detail.scaled(draw('segments_helice'), 4);
    hull.forEach((l, k) => {
      if (l.kind === 'around' && k + 1 < hull.length) {
        const top = l.first + l.rows - 1, y = center(l, l.rows - 1);
        for (const x of ropeCenters(top)) rope(b, [x, y], bared(k), edge[k], ...upper(x), hand(top), false, cells, perTurn);
      }
      // La bande venue des fonds : son dernier toron, de flanc et de dessus.
      if (l.kind === 'along') rope(b, [edge[k] - period / 2, center(l, l.rows - 1)], X0, X1, -Math.PI / 2, Math.PI, hand(l.first), true, cells, perTurn);
    });
    for (const { x, y, z, length, row } of stubs) rope(b, [x, y], z, z + length, 0, TURN, hand(row), false, cells, perTurn);
    if (withLoops) for (const pair of pairs) strap(b, pair, detail);
  }

  // ─── Boucles des fibres et cavaliers ──────────────────────────────────────────────────────────────────────────
  /** Réseau des fibres d'un toron, comme dans le motif `torons` : places du bois, deux à deux voisines. */
  const ROW = Math.sqrt(3) / 2, lattice = ((): readonly (readonly [number, number, number, number])[] => {
    const turn = Math.atan2(ROW, 8 + 1 / 2), c = Math.cos(turn), s = Math.sin(turn), reach = R / fibre, sites: [number, number][] = [], hole = (parameters.number('toron.diametre_canal') / 2 / fibre) ** 2;
    const most = Math.ceil(reach) + 1;
    for (let j = -most; j <= most; j++) for (let i = -2 * most; i <= 2 * most; i++) {
      const p = i + j / 2, q = j * ROW, square = p * p + q * q, duct = square > 8 && square < 12 + 1 / 2;
      if (square > hole && !duct && Math.sqrt(square) < reach) sites.push([(p * c - q * s) * fibre, (p * s + q * c) * fibre]);
    }
    // Chaque fibre revient par sa voisine libre la plus proche, en partant du dehors.
    sites.sort((m, n) => Math.hypot(...n) - Math.hypot(...m) || m[0] - n[0]);
    const out: [number, number, number, number][] = [];
    while (sites.length > 1) {
      const [x, y] = sites.shift()!;
      let best = 0;
      sites.forEach((q, k) => { if (Math.hypot(q[0] - x, q[1] - y) < Math.hypot(sites[best][0] - x, sites[best][1] - y) - 1e-6) best = k; });
      out.push([x, y, ...sites.splice(best, 1)[0]]);
    }
    return out;
  })();
  interface Pair { readonly from: Vec3; readonly to: Vec3; readonly side: 1 | -1 }
  /** Une boucle par paire de fibres, au bout des seuls torons que la face coupe : les autres sont derrière. */
  const pairs: readonly Pair[] = hull.flatMap((l) => (l.kind !== 'around' ? [] : Array.from({ length: l.rows }, (_, j) => {
    const x = Math.min(...ropeCenters(l.first + j).filter((c) => c > X0)), y = center(l, j);
    return lattice.filter(([p, , q]) => x + Math.min(p, q) - fibre / 2 > X0).flatMap(([p, r, q, t]) => ([1, -1] as const).map((side): Pair => { const z = side > 0 ? comb0 - loop : comb1 + loop; return { from: [x + p, y + r, z], to: [x + q, y + t, z], side }; }));
  }).flat()));
  const saddle = draw('selle_rayon');
  /** Milieu, direction d'une fibre à l'autre, demi-écart, et fond de la boucle : elle tourne autour d'une selle tenue au peigne. */
  const bend = ({ from, to, side }: Pair) => {
    const across = sub(to, from), half = Math.hypot(...across) / 2, u = scale(across, 1 / (2 * half));
    return { middle: scale(add(from, to), 1 / 2), u, half, w: cross(u, [0, 0, 1]), ahead: [0, 0, side] as Vec3, seat: loop - saddle * 2 };
  };
  function strap(b: Builder, pair: Pair, detail: Detail): void {
    const { middle, u, half, ahead, seat } = bend(pair), sides = Math.max(4, detail.scaled(6)), steps = detail.scaled(5, 2), thin = saddle * 2 / 3, start = b.count;
    // La fibre quitte le bois à son diamètre, puis s'affine pour tourner court.
    const path: { p: Vec3; d: Vec3; r: number }[] = [{ p: addScaled(middle, u, -half), d: ahead, r: fibre * 0.47 }];
    for (let k = 0; k <= steps; k++) { const a = Math.PI * k / steps, ρ = saddle + thin; path.push({ p: addScaled(addScaled(middle, u, -Math.cos(a) * ρ), ahead, seat + Math.sin(a) * ρ), d: addScaled(scale(ahead, Math.cos(a)), u, Math.sin(a)), r: thin }); }
    path.push({ p: addScaled(middle, u, half), d: scale(ahead, -1), r: fibre * 0.47 });
    const w = cross(ahead, u);
    for (const { p, d, r } of path) { const e = cross(w, d); for (let k = 0; k <= sides; k++) { const a = TURN * k / sides, n = normalize(addScaled(scale(w, Math.cos(a)), e, Math.sin(a))); b.vertex(addScaled(p, n, r), n, [0, 0], LONG_GRAIN); } }
    b.grid(start, path.length - 1, sides);
  }
  function riders(b: Builder, detail: Detail): void {
    const sides = Math.max(4, detail.scaled(8));
    for (const pair of pairs) {
      const { middle, w, ahead, seat } = bend(pair), c = addScaled(middle, ahead, seat), ends = [-1, 1].map((s) => addScaled(c, w, s * fibre / 2));
      b.tube(ends[0], ends[1], saddle, saddle, sides);
      // Deux pieds la tiennent au mur, de part et d'autre de la fibre.
      for (const e of ends) b.tube(e, addScaled(e, ahead, loop - seat), saddle / 2, saddle / 2, detail.scaled(4, 3));
    }
  }

  // ─── Épiderme et pellicule ────────────────────────────────────────────────────────────────────────────────────
  function blockSkin(b: Builder, detail: Detail): void {
    const first = hull.find(isRope)!, y0 = center(first, 0), cells = detail.scaled(8 * 2, 6), columns = Math.round((X1 - X0) / period * cells), end = edge[0], outerR = y0, start = b.count;
    const aside = (x: number): number => x - (Math.round(x / period - 1 / 2) + 1 / 2) * period;
    const outer = (x: number): number => y0 - Math.sqrt(Math.max(0, outerR ** 2 - aside(x) ** 2)), inner = (x: number): number => y0 - Math.sqrt(Math.max(0, (y0 - skin) ** 2 - aside(x) ** 2));
    const xs = Array.from({ length: columns + 1 }, (_, c) => lerp(X0, X1, c / columns));
    // Dessous : un bourrelet par toron, comme sur la coque ; la même peau épouse les torons par-dessus.
    for (const z of [0, end]) for (const x of xs) b.vertex([x, outer(x), z], normalize([aside(x), outer(x) - y0, 0]));
    b.grid(start, 1, columns);
    const above = b.count;
    for (const z of [edge[1], end]) for (const x of xs) b.vertex([x, inner(x), z], normalize([-aside(x), y0 - inner(x), 0]));
    b.grid(above, 1, columns);
    for (let c = 0; c < columns; c++) b.polygon([[xs[c], outer(xs[c]), end], [xs[c + 1], outer(xs[c + 1]), end], [xs[c + 1], inner(xs[c + 1]), end], [xs[c], inner(xs[c]), end]], [0, 0, 1]);
    for (const [x, n] of [[X1, 1], [X0, -1]] as const) rect(b, [x, outer(x), 0], [0, 0, end], [0, inner(x) - outer(x), 0], [n, 0, 0]);
    // Latex derrière les torons à découvert : il ferme le creux entre leurs dos ronds et le dessous de la couche suivante.
    hull.forEach((l, k) => { if (isRope(l) && k + 1 < hull.length) { const y = center(l, l.rows - 1) - (l.kind === 'along' ? R : 0); rect(b, [X0, y, bared(k)], [X1 - X0, 0, 0], [0, l.to - y, 0], [0, 0, 1]); } });
    // Le fond de l'océan : un film de latex, et sa tranche.
    const top = edge[hull.length - 1], y = thickness - layers.film;
    for (const [z0, z1] of [[0, comb0], [comb1, top]]) {
      rect(b, [X0, thickness, z0], [X1 - X0, 0, 0], [0, 0, z1 - z0], [0, 1, 0]);
      for (const [x, n] of [[X1, 1], [X0, -1]] as const) rect(b, [x, y, z0], [0, 0, z1 - z0], [0, layers.film, 0], [n, 0, 0]);
    }
    rect(b, [X0, y, top], [X1 - X0, 0, 0], [0, layers.film, 0], [0, 0, 1]);
  }

  // ─── Peigne : deux murs creux, une galerie et ses planchers ───────────────────────────────────────────────────
  const gallery = Math.min(draw('galerie'), combWidth * 0.6), middle = (comb0 + comb1) / 2, hall0 = middle - gallery / 2, hall1 = middle + gallery / 2, outerPlate = draw('tole_dehors'), innerPlate = draw('tole_dedans');
  const box = (b: Builder, [x0, y0, z0]: Vec3, [x1, y1, z1]: Vec3, color: Vec3 | null = null): void => {
    const d: Vec3 = [x1 - x0, y1 - y0, z1 - z0], X: Vec3 = [d[0], 0, 0], Y: Vec3 = [0, d[1], 0], Z: Vec3 = [0, 0, d[2]];
    for (const [u, v, n] of [[X, Y, Z], [Y, Z, X], [Z, X, Y]]) { rect(b, [x0, y0, z0], u, v, scale(normalize(n), -1), null, color); rect(b, add([x0, y0, z0], n), u, v, normalize(n), null, color); }
  };
  /** Un niveau par rang de torons, pour que chacun ait sa fenêtre à hauteur d'homme : plancher, milieu du rang, sens des torons. */
  const levels = hull.flatMap((l) => Array.from({ length: l.rows }, (_, j) => { const half = (layers.rowStep * (l.to - l.from)) / (2 * diameter * (1 + (l.rows - 1) * ROW)), y = center(l, j); return { floor: y - half, axis: y, ceiling: y + half, row: l.first + j, around: l.kind === 'around' }; })).filter((l) => l.ceiling < combHeight);
  function comb(b: Builder, detail: Detail): void {
    const sides = detail.scaled(10, 5), slab = draw('plancher'), walls = [[comb0, comb0 + outerPlate], [hall0 - innerPlate, hall0], [hall1, hall1 + innerPlate], [comb1 - outerPlate, comb1]];
    for (const [z0, z1] of walls) box(b, [X0, 0, z0], [X1, combHeight, z1]);
    for (const y of [...levels.map((l) => l.floor), combHeight]) box(b, [X0, y - slab, comb0 + outerPlate], [X1, y, comb1 - outerPlate]);
    box(b, [X0, skin, comb0 + outerPlate], [X1, skin + slab, comb1 - outerPlate]);
    // La galerie continue au-delà du bloc : une cloison l'arrête à l'autre face.
    box(b, [X1 - slab, skin, comb0 + outerPlate], [X1, combHeight, comb1 - outerPlate]);
    // Conduites d'eau et gaines optiques, en nappe dans l'épaisseur des murs.
    const water = draw('conduite_eau'), light = draw('conduite_optique');
    for (const { floor } of levels) for (const z of [(comb0 + outerPlate + hall0 - innerPlate) / 2, (comb1 - outerPlate + hall1 + innerPlate) / 2]) {
      b.tube([X0, floor + water * 2, z], [X1, floor + water * 2, z], water, water, sides);
      for (const k of [0, 1]) b.tube([X0, floor + water * 4 + k * light * 4, z], [X1, floor + water * 4 + k * light * 4, z], light, light, sides);
    }
  }
  /** Fenêtres rondes sur le canal des torons, et lampes de service au plafond. */
  function lights(b: Builder, detail: Detail): void {
    const sides = detail.scaled(8 * 2, 8), hole = parameters.number('toron.diametre_canal') / 2, lip = draw('tole_dedans') / 4, lamp = draw('conduite_optique');
    for (const { axis, ceiling, row, around } of levels) {
      if (around) for (const x of ropeCenters(row).filter((c) => c + hole < X1 && c - hole > X0).slice(0, Math.round(draw('hublots_rangees')))) {
        for (const [z, n] of [[hall0, 1], [hall1, -1]]) b.polygon(Array.from({ length: sides }, (_, k) => [x + hole * Math.cos(TURN * k / sides), axis + hole * Math.sin(TURN * k / sides), z + n * lip]), [0, 0, n], null, SEA_LIGHT);
      }
      const y = ceiling - draw('plancher') - lamp;
      for (const x of ropeCenters(row)) if (x - R > X0 && x + R < X1) box(b, [x - lamp * 4, y, middle - lamp], [x + lamp * 4, y + lamp / 2, middle + lamp], LAMP);
    }
  }

  // ─── Silhouettes, pour l'échelle ──────────────────────────────────────────────────────────────────────────────
  function people(b: Builder, detail: Detail): void {
    const h = settings.silhouetteHeight, sides = Math.max(5, detail.scaled(10));
    const person = (x: number, y: number, z: number): void => {
      const at = (u: number, v: number, w: number): Vec3 => [x + u * h, y + v * h, z + w * h];
      for (const s of [1, -1]) {
        b.tube(at(0, 0, 0.055 * s), at(0, 0.48, 0.05 * s), 0.035 * h, 0.05 * h, sides);
        b.tube(at(0, 0.45, 0.135 * s), at(0, 0.8, 0.115 * s), 0.022 * h, 0.03 * h, sides);
      }
      b.tube(at(0, 0.46, 0), at(0, 0.82, 0), 0.085 * h, 0.1 * h, sides);
      b.ellipsoid(at(0, 0.93, 0), [0.055 * h, 0.07 * h, 0.055 * h], sides, sides);
    };
    // Une au bord de la galerie coupée, à mi-hauteur ; une plus haut et plus loin dedans ; une sur le fond de l'océan.
    const half = levels[levels.length >> 1], high = levels[levels.length - 2];
    person(X0 + 1, half.floor, middle); person(X0 + period, high.floor, middle); person(X0 + 1, thickness, comb0 / 2);
  }

  const cells = (d: Detail): number => Math.max(2, d.scaled(draw('facettes_fibre')));
  const common = { frame: 'body' as const, placement };
  return [
    make({ ...common, id: 'block-sections', element: 'toron', material: 'hull-cut', shape: { fill: sections } }),
    make({
      ...common, id: 'block-strands', element: 'toron', material: 'strand',
      shape: { fill: (b, d) => strands(b, cells(d), true, d), coarser: [{ loses: fibre * GROOVE, fill: (b, d) => strands(b, 0, true, d) }, { loses: fibre, fill: (b, d) => strands(b, 0, false, d) }] },
    }),
    make({ ...common, id: 'block-skin', element: 'epiderme', material: 'skin-cut', shape: { fill: blockSkin } }),
    make({ ...common, id: 'block-comb', element: 'peigne', material: 'comb-cut', shape: { fill: comb } }),
    make({ ...common, id: 'block-lights', element: 'peigne', material: 'comb-light', smallest: parameters.number('toron.diametre_canal'), shape: { fill: lights } }),
    make({ ...common, id: 'block-riders', element: 'cavalier', material: 'comb-cut', smallest: saddle * 2, shape: { fill: riders } }),
    make({ ...common, id: 'block-people', element: 'population', material: 'cutaway-person', smallest: settings.silhouetteHeight / 4, shape: { fill: people } }),
  ];
}
