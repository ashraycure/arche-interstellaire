// La paroi en coupe : les tranches qui ferment le secteur ouvert, couche par couche, et le bloc à trois faces posé contre l'une d'elles.
// Rien de tout cela n'existe corps fermé. Groupe « coupe ».
import type { ArkState, Part, Vec3 } from '../../app/contracts.ts';
import { DEG, lerp, quaternionFromBasis } from '../math.ts';
import { longitudeQuaternion, polarPoint } from '../frames.ts';
import type { Builder, InstanceSpec } from '../mesh.ts';
import type { Detail, PartMaker, Workshop } from './part.ts';
import { blockParts } from './wall-block.ts';
import { createHullSurface } from '../hull-surface.ts';
import { createWallEdge, type Ribbon } from './wall-edge.ts';
import { createWallLayers, END_GRAIN, LONG_GRAIN, type Layer, type LayerKind } from './wall-layers.ts';

/** Périodes d'un tronçon le long de l'axe : la coordonnée du motif repart de zéro à chacun, et garde sa précision au contact. */
const CHUNK = 60;

export function cutawayParts(workshop: Workshop, make: PartMaker): Part[] {
  const { geometry } = workshop, { size, capAirAt } = geometry, draw = workshop.drawing('coupe');
  const layers = createWallLayers(geometry, draw('pellicule')), { period, thickness } = layers;
  /** u du motif là où le plan de coupe passe près de l'axe des torons qu'il fend en long. */
  const split = (1 / 2 + draw('plan_de_coupe')) * period;

  // Tranches : coupe de la paroi par un demi-plan qui contient l'axe, dessinée à la longitude 0, normale vers l'est.
  const flat = (x: number, r: number): Vec3 => polarPoint(x, r, 0), EAST: Vec3 = [0, 0, 1];
  const slice = (b: Builder, points: readonly (readonly [number, number])[]): void => b.polygon(points.map(([x, r]) => flat(x, r)), EAST, points.map(([x, r]) => [x, r]));
  const wallX = capAirAt(size.wallInnerRadius).x, seaX = capAirAt(size.seaRadius).x;
  const surface = createHullSurface(geometry, workshop.drawing('corps')), edge = createWallEdge(geometry, surface, layers);
  const wood = (kind: LayerKind): Vec3 => (kind === 'around' ? END_GRAIN : LONG_GRAIN);

  type Corner = readonly [number, number, number, number];
  /** Quadrilatère du plan de coupe et son symétrique, à l'autre bout du corps. Coins : x, r, et coordonnées du motif. */
  function mirrored(b: Builder, corners: readonly Corner[], color: Vec3 | null): void {
    for (const s of [1, -1]) b.polygon(corners.map(([x, r]) => flat(s * x, r)), EAST, corners.map(([, , u, v]) => [u, v]), color);
  }

  // ─── La coque, d'un bord à l'autre ────────────────────────────────────────────────────────────────────────────
  /** Partie courante : là où toutes les couches existent. Au-delà, chacune va jusqu'à son propre bout. */
  const step = CHUNK * period, straightEnd = Math.max(0, Math.floor((surface.ledgeX - 2 * surface.rounding) / period)) * period;
  function hullBand(b: Builder, detail: Detail, layer: number, from: number, to: number, constant: number | null, shift: number, v0: number, v1: number, color: Vec3 | null): void {
    const r0 = size.radius - from, r1 = size.radius - to, L = size.halfLength, count = Math.ceil(2 * straightEnd / step);
    // Le motif compte depuis la face arrière ; chaque tronçon en retire un nombre entier de périodes.
    for (let k = 0; k < count; k++) {
      const x0 = -straightEnd + k * step, x1 = Math.min(straightEnd, x0 + step), u = (x: number): number => (constant ?? (x - x0 + phase)) + shift, phase = wrapPeriod(x0 + L);
      b.polygon([flat(x0, r0), flat(x1, r0), flat(x1, r1), flat(x0, r1)], EAST, [[u(x0), v0], [u(x1), v0], [u(x1), v1], [u(x0), v1]], color);
    }
    const cuts = layer < 0 ? 1 : detail.scaled(draw('bord_mailles'), 2), shares = Array.from({ length: cuts + 1 }, (_, k) => k / cuts), foot = (r0 - edge.top) / (r0 - r1);
    // Une découpe juste au pied de la marche, où le bord saute.
    if (foot > 0 && foot < 1) shares.push(foot, foot - 1e-6);
    const ends = shares.sort((a, b) => a - b).map((t) => { const r = lerp(r0, r1, t); return { r, x: Math.max(straightEnd, edge.endOf(layer < 0 ? layers.hull.length - 1 : layer, r)), v: lerp(v0, v1, t) }; });
    for (let k = 0; k + 1 < ends.length; k++) {
      const p = ends[k], q = ends[k + 1];
      for (const s of [1, -1]) {
        const u = (x: number): number => (constant ?? s * (x - straightEnd) + wrapPeriod(s * straightEnd + L)) + shift;
        b.polygon([flat(s * straightEnd, p.r), flat(s * p.x, p.r), flat(s * q.x, q.r), flat(s * straightEnd, q.r)], EAST, [[u(straightEnd), p.v], [u(p.x), p.v], [u(q.x), q.v], [u(straightEnd), q.v]], color);
      }
    }
  }
  const wrapPeriod = (x: number): number => x - Math.floor(x / period) * period;

  // ─── Les fonds, et leurs virages sous l'océan ─────────────────────────────────────────────────────────────────
  function capBand(b: Builder, detail: Detail, from: number, to: number, u: number, v0: number, v1: number, color: Vec3 | null): void {
    const stops = edge.stops(Math.max(1, Math.round(edge.sections.length / detail.count('capRings') / 6)));
    for (let k = 1; k < stops.length; k++) {
      const i = stops[k - 1], j = stops[k];
      mirrored(b, [[...edge.spot(i, from), u, v0], [...edge.spot(j, from), u, v0], [...edge.spot(j, to), u, v1], [...edge.spot(i, to), u, v1]], color);
    }
  }
  /** Une épaisseur qui tourne : ses rangs se serrent jusqu'à n'en faire plus qu'un, celui de la bande qu'elle devient. */
  function turnBand(b: Builder, { outer, inner, turn }: Ribbon, source: Layer): void {
    const strips = layers.strips(source), total = source.to - source.from, one = layers.strips({ ...source, rows: 1, first: 0 }), R = layers.diameter / 2;
    const edges = (t: number): { at: number; v0: number; v1: number }[] => strips.map((s, k) => {
      const at = (d: number): number => (d - source.from) / total, single = k === 0 ? 0 : k === 1 ? 1 / 2 : 1;
      return { at: lerp(at(s.from), single, t), v0: s.v0, v1: strips.length > one.length && k === 1 ? lerp(s.v1, R, t) : s.v1 };
    });
    const place = (k: number, share: number): readonly [number, number] => [lerp(outer[k][0], inner[k][0], share), lerp(outer[k][1], inner[k][1], share)];
    for (let k = 0; k + 1 < outer.length; k++) {
      const p = edges(turn[k]), q = edges(turn[k + 1]);
      strips.forEach((s, i) => {
        const u = split + layers.shift(i < 2 ? 0 : s.row), next = i + 1;
        mirrored(b, [[...place(k, p[i].at), u, p[i].v0], [...place(k + 1, q[i].at), u, q[i].v0], [...place(k + 1, q[next]?.at ?? 1), u, q[i].v1], [...place(k, p[next]?.at ?? 1), u, p[i].v1]], LONG_GRAIN);
      });
    }
  }
  const capLayers = (b: Builder, detail: Detail, kind: LayerKind): void => { for (const l of layers.cap) if (l.kind === kind) capBand(b, detail, l.from, l.to, 0, 0, 0, null); };
  function woodSlices(b: Builder, detail: Detail): void {
    layers.hull.forEach((l, k) => { if (l.rows) for (const s of layers.strips(l)) hullBand(b, detail, k, s.from, s.to, l.kind === 'around' ? null : split, layers.shift(s.row), s.v0, l.kind === 'along' && l.rows === 1 ? s.v0 + layers.diameter / 2 : s.v1, wood(l.kind)); });
    const walls = layers.cap.filter((l) => l.rows > 0);
    for (const l of walls) for (const s of layers.strips(l)) capBand(b, detail, s.from, s.to, split + layers.shift(s.row), s.v0, s.v1, LONG_GRAIN);
    turnBand(b, edge.outerTurn, walls[0]);
    if (edge.innerTurn) turnBand(b, edge.innerTurn, walls[walls.length - 1]);
  }
  function skinSlices(b: Builder, detail: Detail): void {
    layers.hull.forEach((l, k) => { if (l.kind === 'skin') hullBand(b, detail, k, l.from, l.to, 0, 0, 0, 0, null); });
    hullBand(b, detail, -1, thickness - layers.film, thickness, 0, 0, 0, 0, null);
    capLayers(b, detail, 'skin');
    const { face, outer } = edge.outerTurn;
    for (let k = 0; k + 1 < face.length; k++) mirrored(b, [[...face[k], 0, 0], [...face[k + 1], 0, 0], [...outer[k + 1], 0, 0], [...outer[k], 0, 0]], null);
  }
  function gapSlices(b: Builder, detail: Detail): void {
    capLayers(b, detail, 'gap');
    if (!edge.hollow) return;
    const { from, to, at } = edge.hollow, rows = detail.scaled(draw('bord_mailles') * 2, 4);
    for (let k = 0; k < rows; k++) { const r0 = lerp(from, to, k / rows), r1 = lerp(from, to, (k + 1) / rows), p = at(r0), q = at(r1); mirrored(b, [[p[0], r0, 0, 0], [p[1], r0, 0, 0], [q[1], r1, 0, 0], [q[0], r1, 0, 0]], null); }
  }
  /** Les peignes des fonds, vus par la tranche : ils traversent les épaisseurs et le vide, là où la surface du dehors montre leur trace. */
  function combSlices(b: Builder): void {
    const half = surface.combWidth / 2, { sections, spot } = edge;
    const across = (s: number, depth: number): readonly [number, number] => {
      const { r } = surface.capAt(s);
      let i = 1;
      while (i < sections.length - 1 && sections[i].out[1] < r) i++;
      const t = Math.min(1, Math.max(0, (r - sections[i - 1].out[1]) / (sections[i].out[1] - sections[i - 1].out[1]))), p = spot(i - 1, depth), q = spot(i, depth);
      return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
    };
    // Le dernier étage finit au col, sans peigne dans l'épaisseur du fond.
    for (const { to } of surface.storeys.slice(0, -1)) for (const side of [1, -1]) {
      const at = (s: number, depth: number): Vec3 => { const [x, r] = across(s, depth), [, y] = flat(x, r); return [side * x, y, FRONT]; };
      b.polygon([at(to - half, 0), at(to + half, 0), at(to + half, edge.capDepth), at(to - half, edge.capDepth)], EAST);
    }
  }

  const turned = (lon: number) => {
    const c = Math.cos(lon * DEG), s = Math.sin(lon * DEG);
    return quaternionFromBasis([-1, 0, 0], [0, c, -s], [0, -s, -c]);
  };
  // Les tranches sont planes jusqu'au rayon des crêtes : de près, ce qui dépasse dans un sillon de la coque n'est pas dessiné. Mêmes distances que le vrai relief (hull.ts).
  const corps = workshop.drawing('corps'), reliefRange = workshop.detailReach(surface.groove);
  const scalloped = { period, bulge: surface.bulge, half: geometry.parameters.number('toron.diametre') / 2, crest: size.radius, first: -size.halfLength, until: straightEnd, fade: [corps('relief_plein') * reliefRange, corps('relief_bord') * reliefRange] as const };
  const placement = {
    on: ['opening'] as const,
    list: ({ opening }: ArkState): InstanceSpec[] => (opening.width <= 0 ? [] : [
      // Bord ouest du secteur : la tranche regarde vers l'est, vers l'ouverture. Bord est : un demi-tour autour du rayon la retourne.
      { id: 'west', quaternion: longitudeQuaternion(opening.longitude - opening.width / 2) },
      { id: 'east', quaternion: turned(opening.longitude + opening.width / 2) },
    ]),
  };

  return [
    make({ id: 'hull-slices', element: 'paroi', includes: ['toron'], frame: 'body', material: 'hull-cut', shape: { fill: woodSlices }, placement, scalloped }),
    make({ id: 'skin-slices', element: 'epiderme', frame: 'body', material: 'skin-cut', shape: { fill: skinSlices }, placement, scalloped }),
    make({ id: 'gap-slices', element: 'interparoi', frame: 'body', material: 'gap-cut', shape: { fill: gapSlices }, placement }),
    make({ id: 'comb-slices', element: 'peigne', frame: 'body', material: 'comb-cut', shape: { fill: combSlices }, placement }),
    make({
      id: 'ocean-slices', element: 'ocean', frame: 'body', material: 'water-cut', placement,
      shape: { fill: (b) => slice(b, [[-seaX, size.seaRadius], [seaX, size.seaRadius], [wallX, size.wallInnerRadius], [-wallX, size.wallInnerRadius]]) },
    }),
    ...blockParts(workshop, make, layers),
  ];
}
/** Décalage (m) qui fait passer un peigne devant la tranche qu'il coupe. */
const FRONT = 1 / 2;
