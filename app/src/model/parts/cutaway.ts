// La paroi en coupe : les tranches qui ferment le secteur ouvert. Groupe « coupe ».
import type { Part, Vec3 } from '../../app/contracts.ts';
import { DEG, quaternionFromBasis } from '../math.ts';
import { longitudeQuaternion, polarPoint } from '../frames.ts';
import type { Builder, InstanceSpec } from '../mesh.ts';
import type { Detail, PartMaker, Workshop } from './part.ts';

export function cutawayParts({ geometry }: Workshop, make: PartMaker): Part[] {
  const { size, capOuter, capAir, capAirAt } = geometry;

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

  return [
    make({ id: 'hull-slices', element: 'paroi', frame: 'body', material: 'hull-cut', shape: { fill: hullSlices }, placement: sliceInstances }),
    make({
      id: 'ocean-slices', element: 'ocean', frame: 'body', material: 'water-cut', placement: sliceInstances,
      shape: { fill: (b) => slice(b, [[-seaX, size.seaRadius], [seaX, size.seaRadius], [wallX, size.wallInnerRadius], [-wallX, size.wallInnerRadius]]) },
    }),
  ];
}
