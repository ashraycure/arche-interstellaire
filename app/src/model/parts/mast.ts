// Le mât, son palier et la sphère des métaux, qui suit l'axe. Groupe « mat ».
import type { Part, Vec3 } from '../../app/contracts.ts';
import { lerp, scale } from '../math.ts';
import { radial } from '../frames.ts';
import { frameQuaternion } from '../geometry.ts';
import type { Builder, InstanceSpec } from '../mesh.ts';
import { cableRing, unitCable, type Detail, type PartMaker, type Workshop } from './part.ts';

export function mastParts({ geometry, flip }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings, mastRadius } = geometry;
  const n = (id: string): number => parameters.number(id);

  /** Un tube, le long de +X : origine à mi-longueur du fuseau, axe de l'arche en y = 0, tube du côté -Y, palier en x = -L/2. */
  function mastTube(b: Builder, d: Detail): void {
    const L = size.mastLength, r = size.mastTube, along = d.count('mastAlong'), sides = Math.max(6, d.count('mastSides')), start = b.count;
    for (let k = 0; k <= along; k++) {
      const x = lerp(0, L, k / along), x0 = Math.max(0, x - 1), x1 = Math.min(L, x + 1);
      const slope = -(mastRadius(x1) - mastRadius(x0)) / (x1 - x0), h = Math.hypot(1, slope);
      for (let s = 0; s <= sides; s++) {
        const a = 2 * Math.PI * s / sides, c = Math.cos(a), normal: Vec3 = [-slope / h * c, c / h, Math.sin(a)];
        // Section droite : les deux bouts restent dans leur plan, exactement à la pointe et au palier.
        b.vertex([x - L / 2, -mastRadius(x) + c * r, Math.sin(a) * r], normal, [a * r, x]);
      }
    }
    b.grid(start, along, sides);
    for (const [x, s] of [[0, -1], [L, 1]] as const) {
      b.polygon(Array.from({ length: sides }, (_, k): Vec3 => { const a = 2 * Math.PI * k / sides; return [x - L / 2, -mastRadius(x) + Math.cos(a) * r, Math.sin(a) * r]; }), [s, 0, 0]);
    }
  }
  const beams = n('mat.nombre_poutres');
  const mastInstances = (): InstanceSpec[] => [1, -1].flatMap((side) => Array.from({ length: beams }, (_, k) => {
    const Y = scale(radial(360 * k / beams), -1), X: Vec3 = [side, 0, 0];
    return { id: `${side > 0 ? 'bow' : 'stern'}-${k}`, anchor: [side * size.mastLength / 2, 0, 0] as Vec3, quaternion: frameQuaternion({ position: X, X, Y, Z: [0, -side * Y[2], side * Y[1]] }) };
  }));
  const bearingX = n('arche.position_palier'), bearingRadius = n('palier.diametre') / 2;
  const ringRadius = n('palier.diametre_bagues') / 2, ringGap = n('palier.ecart_bagues');

  return [
    make({ id: 'mast', element: 'mat', frame: 'fixed', material: 'mast', shape: { fill: mastTube }, placement: { list: mastInstances } }),
    make({
      id: 'bearing', element: 'palier', frame: 'fixed', material: 'bearing',
      shape: {
        fill: (b, d) => {
          const around = Math.max(12, d.count('sphereAround'));
          b.ellipsoid([bearingX, 0, 0], [bearingRadius, bearingRadius, bearingRadius], around, Math.ceil(around / 2));
        },
      },
    }),
    make({
      id: 'bearing-rings', element: 'palier', frame: 'fixed', material: 'bearing', thin: { radius: settings.bearingRingRadius }, shape: { fill: unitCable },
      placement: { list: () => [1, -1].flatMap((s) => cableRing(`ring-${s > 0 ? 'bow' : 'stern'}`, bearingX + s * ringGap / 2, ringRadius, settings.bearingRingRadius, settings.ringSegments)) },
    }),
    make({
      id: 'metal-sphere', element: 'sphere_metaux', frame: 'fixed', material: 'metal',
      shape: { fill: (b, d) => { const around = Math.max(12, d.count('sphereAround')), r = size.sphereRadius; b.ellipsoid([0, 0, 0], [r, r, r], around, Math.ceil(around / 2)); } },
      placement: { on: ['flip'], list: (state) => [{ id: 'metal-sphere', anchor: flip.spherePosition(state.flip) }] },
    }),
  ];
}
