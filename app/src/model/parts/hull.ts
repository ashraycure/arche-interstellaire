// Le corps vu du dehors : coque, fonds, col, paroi axiale, passerelles. Groupe « corps ».
import type { Part, Vec3 } from '../../app/contracts.ts';
import { lerp } from '../math.ts';
import { straight, type ProfilePoint } from '../mesh.ts';
import type { PartMaker, Workshop } from './part.ts';

/** Resserre les mailles d'un fond près du bord, où le profil tourne. */
const RIM_TIGHTENING = 1.6;

export function hullParts({ geometry }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, capAir, capAirAt, capOuterAt } = geometry;
  const L = size.halfLength;

  /** Profil d'un fond entre deux rayons. inward : normale vers l'air du corps, sinon vers l'espace. */
  const capProfile = (at: (r: number) => ProfilePoint, r0: number, r1: number, side: 1 | -1, inward: boolean, rings: number): ProfilePoint[] =>
    Array.from({ length: rings + 1 }, (_, k) => {
      const q = at(lerp(r0, r1, 1 - (1 - k / rings) ** RIM_TIGHTENING)), s = inward ? 1 : -1;
      return { x: side * q.x, r: q.r, nx: side * s * q.nx, nr: s * q.nr };
    });
  const neckAirEnd = capAir[0].x;
  const walkwayWidth = parameters.number('passerelle.largeur'), walkwayHeight = parameters.number('passerelle.hauteur');
  const walkwayPitch = parameters.number('passerelle.espacement'), walkwayCount = Math.round(size.halfLength * 2 / walkwayPitch);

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
  ];
}
