// Groupe « liaisons » : quais, navettes, station, émetteur, sas du mât.
import type { Vec3, ViewSpec } from '../../../app/contracts.ts';
import type { Ark } from '../../../model/index.ts';
import { addScaled, rotateByQuaternion, toPolar } from '../../../model/index.ts';
import { type Place, type ViewGroup } from './view.ts';

/** Point donné dans le repère d'un exemplaire, désigné par son rang : il suit la pièce où qu'elle aille. */
const near = (id: string, k: number, [x, y, z]: Vec3): Place => ({ parts }: Ark, state) => {
  const part = parts.find((p) => p.id === id);
  if (!part) throw new Error(`pièce absente : ${id}`);
  const { anchors: a, quaternions: q } = part.placement(state), turn = [q[4 * k], q[4 * k + 1], q[4 * k + 2], q[4 * k + 3]] as const;
  const axis = (v: Vec3): Vec3 => rotateByQuaternion(v, turn), p = addScaled(addScaled(addScaled([a[3 * k], a[3 * k + 1], a[3 * k + 2]], axis([1, 0, 0]), x), axis([0, 1, 0]), y), axis([0, 0, 1]), z);
  const { x: along, r, lon } = toPolar(p);
  return { polar: [along, r, lon] };
};
const fixed = (position: readonly [number, number, number], target: readonly [number, number, number], fov: number): ViewSpec => ({ position: { polar: position }, target: { polar: target }, up: 'axis', fov, frame: 'fixed' });
/** Vaisseau et sas tournés vers la lumière du dehors : au quart du tour. */
const LIT = 3;

export const linkViews: ViewGroup = {
  views: {
    'navettes-du-mat': { view: fixed([-6650, 620, 80], [-6260, 120, 88], 50), state: { date: 0 } },
    'quai-des-navettes': { view: fixed([-5035, 5110, 89.4], [-5060, 5062, 90.05], 55), state: { date: 0 } },
    'station-du-bord': { view: fixed([-6235, 7290, 89.4], [-6280, 7215, 90], 50), state: { date: 0 } },
    emetteur: { view: fixed([-12460, 70, 75], [-12400, 0, 75], 50), state: { date: 0 } },
    'quai-replie': { view: fixed([-5900, 7500, 86], [-6280, 7150, 90], 50), state: { date: 0, flip: 0.05 } },
  },
  closeUps: {
    'navette-du-mat': { part: 'mast-landers', target: near('mast-landers', LIT, [5, 0, 6]), from: near('mast-landers', LIT, [-20, 10, 60]), frame: 'fixed', distances: ['45km', '50m', 'contact'] },
    // De plus loin, on ne les voit que depuis la cavité : le cône du bouclier d'eau les cache.
    'navettes-du-mat-de-loin': { part: 'mast-landers', target: near('mast-landers', LIT, [0, 0, 0]), from: near('mast-landers', LIT, [-100, -16, 9]), frame: 'fixed', distances: ['5km'] },
    'navette-du-mat-ventre': { part: 'mast-landers', target: near('mast-landers', LIT, [0, -3, 0]), from: near('mast-landers', LIT, [-60, -60, 40]), frame: 'fixed', distances: ['50m'] },
    amarrage: { part: 'lander-moorings', target: near('lander-moorings', LIT, [1.2, 10, 2]), from: near('lander-moorings', LIT, [20, 12, 40]), frame: 'fixed', distances: ['50m', 'contact'] },
    quai: { part: 'shuttle-quay', target: near('shuttle-quay', 0, [6, 14, 5]), from: near('shuttle-quay', 0, [60, 60, 60]), frame: 'fixed' },
    'navette-de-service': { part: 'service-shuttle-frames', target: near('service-shuttle-frames', 1, [0.5, 0, 1.9]), from: near('service-shuttle-frames', 1, [3, 4, 9]), frame: 'fixed' },
    station: { part: 'shuttle-station', target: near('shuttle-station', 0, [0, 15, 3]), from: near('shuttle-station', 0, [-40, 40, 60]), frame: 'fixed' },
    emetteur: { part: 'emitter', target: near('emitter', 0, [8.8, 0, 0.8]), from: near('emitter', 0, [30, 7, 12]), frame: 'fixed', distances: ['45km', '50m', 'contact'] },
    'sas-du-mat': { part: 'mast-airlocks', target: near('mast-airlocks', LIT, [3.5, 0.4, 1.5]), from: near('mast-airlocks', LIT, [-20, 50, 15]), frame: 'fixed', distances: ['45km', '50m', 'contact'] },
  },
};
