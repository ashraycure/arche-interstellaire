// Le corps vu du dehors et la région de l'axe : coque, fonds, col, Moyeu, cage d'écureuil, passerelles, tranches de la coupe.
import type { Part, Vec3 } from '../../app/contracts.ts';
import { DEG, lerp, quaternionFromBasis } from '../math.ts';
import { longitudeQuaternion, polarPoint } from '../frames.ts';
import { straight, type Builder, type InstanceSpec, type ProfilePoint } from '../mesh.ts';
import { cableBetween, cableRing, unitCable, type Detail, type PartMaker, type Workshop } from './part.ts';

/** Resserre les mailles d'un fond près du bord, où le profil tourne. */
const RIM_TIGHTENING = 1.6;

export function bodyParts({ geometry }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings, capOuter, capAir, capAirAt, capOuterAt, sourceRadius } = geometry;
  const L = size.halfLength;

  /** Profil d'un fond entre deux rayons. inward : normale vers l'air du corps, sinon vers l'espace. */
  const capProfile = (at: (r: number) => ProfilePoint, r0: number, r1: number, side: 1 | -1, inward: boolean, rings: number): ProfilePoint[] =>
    Array.from({ length: rings + 1 }, (_, k) => {
      const q = at(lerp(r0, r1, 1 - (1 - k / rings) ** RIM_TIGHTENING)), s = inward ? 1 : -1;
      return { x: side * q.x, r: q.r, nx: side * s * q.nx, nr: s * q.nr };
    });
  const neckAirEnd = capAir[0].x;

  // Tranches : coupe de la paroi par un demi-plan qui contient l'axe, dessinée à la longitude 0, normale vers l'est.
  const flat = (x: number, r: number): Vec3 => polarPoint(x, r, 0);
  const slice = (b: Builder, points: readonly (readonly [number, number])[]): void => b.polygon(points.map(([x, r]) => flat(x, r)), [0, 0, 1], points.map(([x, r]) => [x, r]));
  const wallX = capAirAt(size.wallInnerRadius).x, seaX = capAirAt(size.seaRadius).x;
  function hullSlices(b: Builder, detail: Detail): void {
    const inner = capAir.findIndex((q) => q.r >= size.wallInnerRadius), step = Math.max(1, Math.round(inner / detail.count('capRings') / 2));
    for (const s of [1, -1]) {
      for (let i = 0; i < inner; i += step) {
        const j = Math.min(i + step, inner), air = j === inner ? { x: wallX, r: size.wallInnerRadius } : capAir[j];
        slice(b, [[s * capOuter[i].x, capOuter[i].r], [s * capOuter[j].x, capOuter[j].r], [s * air.x, air.r], [s * capAir[i].x, capAir[i].r]]);
      }
      const rim = capOuter.slice(inner).filter((_, k, all) => k % 4 === 0 || k === all.length - 1);
      slice(b, [[s * wallX, size.wallInnerRadius], ...rim.map((q): [number, number] => [s * q.x, q.r]), [s * wallX, size.radius]]);
    }
    slice(b, [[-wallX, size.wallInnerRadius], [wallX, size.wallInnerRadius], [wallX, size.radius], [-wallX, size.radius]]);
  }
  const sliceInstances = {
    on: ['opening'] as const,
    list: ({ opening }: { opening: { longitude: number; width: number } }): InstanceSpec[] => (opening.width <= 0 ? [] : [
      // Bord ouest du secteur : la tranche regarde vers l'est, vers l'ouverture. Bord est : un demi-tour autour du rayon la retourne.
      { id: 'west', quaternion: longitudeQuaternion(opening.longitude - opening.width / 2) },
      { id: 'east', quaternion: turned(opening.longitude + opening.width / 2) },
    ]),
  };
  const turned = (lon: number) => {
    const c = Math.cos(lon * DEG), s = Math.sin(lon * DEG);
    return quaternionFromBasis([-1, 0, 0], [0, c, -s], [0, -s, -c]);
  };

  const walkwayWidth = parameters.number('passerelle.largeur'), walkwayHeight = parameters.number('passerelle.hauteur');
  const walkwayPitch = parameters.number('passerelle.espacement'), walkwayCount = Math.round(size.halfLength * 2 / walkwayPitch);
  const cageRadius = parameters.number('cage_ecureuil.rayon'), cageHalf = parameters.number('cage_ecureuil.longueur') / 2;
  const cageRods = parameters.number('cage_ecureuil.nombre_tiges');

  return [
    make({
      id: 'hull', element: 'paroi_perimetrique', frame: 'body', material: 'hull', cut: true,
      shape: { fill: (b, d) => b.lathe(straight(-L, size.radius, L, size.radius, d.count('hullAlong'), 0, 1), d.around, { uvRadius: size.radius }) },
    }),
    make({
      id: 'caps-outer', element: 'paroi_radiale', frame: 'body', material: 'hull-cap', cut: true,
      shape: { fill: (b, d) => { for (const side of [1, -1] as const) b.lathe(capProfile(capOuterAt, size.neckRadius, size.radius, side, false, d.count('capRings')), d.around, { uvRadius: size.radius }); } },
    }),
    make({
      id: 'sky-veil', element: 'voile_ciel', frame: 'body', material: 'sky-veil', cut: true,
      shape: { fill: (b, d) => { for (const side of [1, -1] as const) b.lathe(capProfile(capAirAt, size.neckAirRadius, size.wallInnerRadius, side, true, d.count('capRings')), d.around, { uvRadius: size.radius }); } },
    }),
    make({ id: 'hull-slices', element: 'paroi', frame: 'body', material: 'hull-cut', shape: { fill: hullSlices }, placement: sliceInstances }),
    make({
      id: 'ocean-slices', element: 'ocean', frame: 'body', material: 'water-cut', placement: sliceInstances,
      shape: { fill: (b) => slice(b, [[-seaX, size.seaRadius], [seaX, size.seaRadius], [wallX, size.wallInnerRadius], [-wallX, size.wallInnerRadius]]) },
    }),
    make({
      id: 'walkways', element: 'passerelle', frame: 'body', material: 'walkway', cut: true, band: walkwayWidth,
      shape: {
        fill: (b, d) => {
          const r0 = size.radius, r1 = size.radius + walkwayHeight, w = walkwayWidth / 2, options = { uvRadius: size.radius };
          b.lathe(straight(-w, r1, w, r1, 1, 0, 1), d.around, options);
          for (const s of [1, -1]) b.lathe(straight(s * w, r0, s * w, r1, 1, s, 0), d.around, options);
        },
      },
      placement: { list: () => Array.from({ length: walkwayCount }, (_, k) => ({ id: `walkway-${k}`, anchor: [-L + (k + 0.5) * walkwayPitch, 0, 0] as Vec3 })) },
    }),
    make({
      id: 'neck', element: 'col', frame: 'body', material: 'neck',
      shape: { fill: (b, d) => b.lathe(straight(-size.neckHalf, size.neckRadius, size.neckHalf, size.neckRadius, d.count('columnAlong'), 0, -1), d.around, { uvRadius: size.neckRadius }) },
    }),
    make({
      id: 'column-air', element: 'paroi_axiale', frame: 'body', material: 'column-air',
      shape: { fill: (b, d) => b.lathe(straight(-neckAirEnd, size.neckAirRadius, neckAirEnd, size.neckAirRadius, d.count('columnAlong'), 0, 1), d.around, { uvRadius: size.neckAirRadius }) },
    }),
    make({
      id: 'inner-sun', element: 'source_lumineuse', frame: 'body', material: 'inner-sun',
      shape: {
        fill: (b, d) => {
          const h = size.sourceHalf, n = d.count('sourceAlong'), points: ProfilePoint[] = [];
          for (let k = 0; k <= n; k++) {
            const x = lerp(-h, h, k / n), x0 = Math.max(-h, x - 1), x1 = Math.min(h, x + 1);
            const slope = (sourceRadius(x1) - sourceRadius(x0)) / (x1 - x0), l = Math.hypot(1, slope);
            points.push({ x, r: sourceRadius(x), nx: -slope / l, nr: 1 / l });
          }
          b.lathe(points, d.around, { uvRadius: size.sourceEnd });
          for (const s of [1, -1]) b.lathe(straight(s * h, size.neckAirRadius, s * h, sourceRadius(h), 1, s, 0), d.around);
        },
      },
    }),
    make({
      id: 'hub', element: 'moyeu', frame: 'body', material: 'hub',
      shape: {
        fill: (b, d) => {
          const h = size.hubHalf, r0 = size.hubInner, r1 = size.hubOuter - size.jacket, n = d.count('columnAlong');
          b.lathe(straight(-h, r0, h, r0, n, 0, -1), d.around, { uvRadius: r0 });
          for (const s of [1, -1]) b.lathe(straight(s * h, r0, s * h, r1, 1, s, 0), d.around);
        },
      },
    }),
    make({
      id: 'water-jacket', element: 'chemise_eau', frame: 'body', material: 'water-jacket',
      shape: {
        fill: (b, d) => {
          const h = size.hubHalf, r0 = size.hubOuter - size.jacket, r1 = size.hubOuter;
          b.lathe(straight(-h, r1, h, r1, d.count('columnAlong'), 0, 1), d.around, { uvRadius: r1 });
          for (const s of [1, -1]) b.lathe(straight(s * h, r0, s * h, r1, 1, s, 0), d.around);
        },
      },
    }),
    make({
      id: 'cage-rods', element: 'cage_ecureuil', frame: 'body', material: 'cage', thin: { radius: settings.cageRodRadius }, shape: { fill: unitCable },
      placement: { list: () => Array.from({ length: cageRods }, (_, k) => { const lon = 360 * k / cageRods; return cableBetween(`rod-${k}`, polarPoint(-cageHalf, cageRadius, lon), polarPoint(cageHalf, cageRadius, lon), settings.cageRodRadius); }) },
    }),
    make({
      id: 'cage-rings', element: 'cage_ecureuil', frame: 'body', material: 'cage', thin: { radius: settings.cageRingRadius }, shape: { fill: unitCable },
      placement: { list: () => parameters.list<number>('cage_ecureuil.position_anneaux').flatMap((x, k) => cableRing(`ring-${k}`, x, cageRadius, settings.cageRingRadius, settings.ringSegments)) },
    }),
  ];
}
