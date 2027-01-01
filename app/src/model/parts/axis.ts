// La région de l'axe : soleil intérieur, Moyeu, chemise d'eau, cage d'écureuil. Groupe « monde-interieur ».
import type { Part } from '../../app/contracts.ts';
import { lerp } from '../math.ts';
import { polarPoint } from '../frames.ts';
import { straight, type ProfilePoint } from '../mesh.ts';
import { cableBetween, cableRing, unitCable, type PartMaker, type Workshop } from './part.ts';

export function axisParts({ geometry }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings, sourceRadius } = geometry;
  const cageRadius = parameters.number('cage_ecureuil.rayon'), cageHalf = parameters.number('cage_ecureuil.longueur') / 2;
  const cageRods = parameters.number('cage_ecureuil.nombre_tiges');

  return [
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
