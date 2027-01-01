// La paroi en coupe : les tranches qui ferment le secteur ouvert, couche par couche, et le bloc à trois faces posé contre l'une d'elles.
// Rien de tout cela n'existe corps fermé. Groupe « coupe ».
import type { ArkState, Part, Vec3 } from '../../app/contracts.ts';
import { DEG, lerp, quaternionFromBasis } from '../math.ts';
import { longitudeQuaternion, polarPoint } from '../frames.ts';
import type { Builder, InstanceSpec } from '../mesh.ts';
import type { Detail, PartMaker, Workshop } from './part.ts';
import { blockParts } from './wall-block.ts';
import { createWallLayers, END_GRAIN, LONG_GRAIN, type Layer, type LayerKind } from './wall-layers.ts';

/** Périodes d'un tronçon le long de l'axe : la coordonnée du motif repart de zéro à chacun, et garde sa précision au contact. */
const CHUNK = 60;

export function cutawayParts(workshop: Workshop, make: PartMaker): Part[] {
  const { geometry } = workshop, { size, parameters, capOuter, capAir, capAirAt, capOuterAt } = geometry, draw = workshop.drawing('coupe');
  const layers = createWallLayers(geometry, draw('pellicule')), { period, thickness } = layers;
  /** u du motif là où le plan de coupe passe près de l'axe des torons qu'il fend en long. */
  const split = (1 / 2 + draw('plan_de_coupe')) * period;

  // Tranches : coupe de la paroi par un demi-plan qui contient l'axe, dessinée à la longitude 0, normale vers l'est.
  const flat = (x: number, r: number): Vec3 => polarPoint(x, r, 0), EAST: Vec3 = [0, 0, 1];
  const slice = (b: Builder, points: readonly (readonly [number, number])[]): void => b.polygon(points.map(([x, r]) => flat(x, r)), EAST, points.map(([x, r]) => [x, r]));
  const wallX = capAirAt(size.wallInnerRadius).x, seaX = capAirAt(size.seaRadius).x;
  const wood = (kind: LayerKind): Vec3 => (kind === 'around' ? END_GRAIN : LONG_GRAIN);

  /** La coque, d'une face du corps à l'autre : ses couches vont jusqu'à la face extérieure des fonds. Le raccord de l'angle n'est pas dessiné par l'auteur. */
  function hullBand(b: Builder, from: number, to: number, u: (x: number) => number, v0: number, v1: number, color: Vec3 | null): void {
    const r0 = size.radius - from, r1 = size.radius - to, end0 = capOuterAt(r0).x, end1 = capOuterAt(r1).x, step = CHUNK * period, count = Math.ceil(2 * size.halfLength / step);
    for (let k = 0; k < count; k++) {
      const x0 = -size.halfLength + k * step, x1 = x0 + step, at = (x: number, end: number): number => Math.min(end, Math.max(-end, x)), corner = (x: number, r: number, end: number): Vec3 => flat(at(x, end), r);
      if (at(x0, end0) === at(x1, end0) && at(x0, end1) === at(x1, end1)) continue;
      const uv = (x: number, end: number, v: number): [number, number] => [u(at(x, end) - x0), v];
      b.polygon([corner(x0, r0, end0), corner(x1, r0, end0), corner(x1, r1, end1), corner(x0, r1, end1)], EAST, [uv(x0, end0, v0), uv(x1, end0, v0), uv(x1, end1, v1), uv(x0, end1, v1)], color);
    }
  }
  const meets = capAir.findIndex((q) => q.r >= size.wallInnerRadius), inner = meets < 0 ? capAir.length - 1 : meets, capThickness = size.neckAirRadius - size.neckRadius;
  /** Point d'un fond, à une profondeur sous sa face extérieure ; i : rang dans son profil, ou son dernier point, là où il rejoint l'océan. */
  const capPoint = (s: number, i: number, depth: number): Vec3 => {
    const o = i === inner ? capOuterAt(size.wallInnerRadius) : capOuter[i], a = i === inner ? { x: wallX, r: size.wallInnerRadius } : capAir[i], t = depth / capThickness;
    return flat(s * lerp(o.x, a.x, t), Math.min(size.wallInnerRadius, lerp(o.r, a.r, t)));
  };
  function capBand(b: Builder, detail: Detail, from: number, to: number, u: number, v0: number, v1: number, color: Vec3 | null): void {
    const step = Math.max(1, Math.round(inner / detail.count('capRings') / 2));
    for (const s of [1, -1]) for (let i = 0; i < inner; i += step) {
      const j = Math.min(i + step, inner);
      b.polygon([capPoint(s, i, from), capPoint(s, j, from), capPoint(s, j, to), capPoint(s, i, to)], EAST, [[u, v0], [u, v0], [u, v1], [u, v1]], color);
    }
  }
  const capLayers = (b: Builder, detail: Detail, kind: LayerKind): void => { for (const l of layers.cap) if (l.kind === kind) capBand(b, detail, l.from, l.to, 0, 0, 0, null); };
  function woodSlices(b: Builder, detail: Detail): void {
    const isWood = (l: Layer): boolean => l.rows > 0;
    for (const l of layers.hull.filter(isWood)) for (const s of layers.strips(l)) hullBand(b, s.from, s.to, (x) => (l.kind === 'around' ? x : split) + layers.shift(s.row), s.v0, s.v1, wood(l.kind));
    for (const l of layers.cap.filter(isWood)) for (const s of layers.strips(l)) capBand(b, detail, s.from, s.to, split + layers.shift(s.row), s.v0, s.v1, wood(l.kind));
  }
  function skinSlices(b: Builder, detail: Detail): void {
    for (const l of layers.hull) if (l.kind === 'skin') hullBand(b, l.from, l.to, () => 0, 0, 0, null);
    hullBand(b, thickness - layers.film, thickness, () => 0, 0, 0, null);
    capLayers(b, detail, 'skin');
  }
  /** Les peignes des fonds, vus par la tranche : ils traversent les épaisseurs et le vide, à intervalles égaux le long du profil. */
  function combSlices(b: Builder): void {
    const along = [0];
    for (let i = 1; i <= inner; i++) along.push(along[i - 1] + Math.hypot(capOuter[i].x - capOuter[i - 1].x, capOuter[i].r - capOuter[i - 1].r));
    const count = Math.round(parameters.number('peigne.nombre_radial')), half = parameters.number('peigne.epaisseur') / 2;
    const at = (s: number, l: number, depth: number): Vec3 => {
      let i = 1;
      while (i < inner && along[i] < l) i++;
      const t = (l - along[i - 1]) / (along[i] - along[i - 1]), p = capPoint(s, i - 1, depth), q = capPoint(s, i, depth);
      return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), FRONT];
    };
    for (const s of [1, -1]) for (let k = 0; k < count; k++) {
      const l = along[inner] * (k + 1 / 2) / count;
      b.polygon([at(s, l - half, 0), at(s, l + half, 0), at(s, l + half, capThickness), at(s, l - half, capThickness)], EAST);
    }
  }

  const turned = (lon: number) => {
    const c = Math.cos(lon * DEG), s = Math.sin(lon * DEG);
    return quaternionFromBasis([-1, 0, 0], [0, c, -s], [0, -s, -c]);
  };
  const placement = {
    on: ['opening'] as const,
    list: ({ opening }: ArkState): InstanceSpec[] => (opening.width <= 0 ? [] : [
      // Bord ouest du secteur : la tranche regarde vers l'est, vers l'ouverture. Bord est : un demi-tour autour du rayon la retourne.
      { id: 'west', quaternion: longitudeQuaternion(opening.longitude - opening.width / 2) },
      { id: 'east', quaternion: turned(opening.longitude + opening.width / 2) },
    ]),
  };

  return [
    make({ id: 'hull-slices', element: 'paroi', includes: ['toron'], frame: 'body', material: 'hull-cut', shape: { fill: woodSlices }, placement }),
    make({ id: 'skin-slices', element: 'epiderme', frame: 'body', material: 'skin-cut', shape: { fill: skinSlices }, placement }),
    make({ id: 'gap-slices', element: 'interparoi', frame: 'body', material: 'gap-cut', shape: { fill: (b, d) => capLayers(b, d, 'gap') }, placement }),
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
