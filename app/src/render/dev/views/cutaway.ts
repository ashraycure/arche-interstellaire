// Groupe « coupe » : le corps ouvert, et la tranche de sa paroi.
import type { StateSpec, ViewSpec } from '../../../app/contracts.ts';
import type { ViewGroup } from './view.ts';

const open = (longitude: number, width: number): StateSpec => ({ date: 0, opening: { longitude, width } });
const nave: ViewSpec = { position: { polar: [-3000, 26000, 75] }, target: { polar: [0, 0, 0] }, up: 'axis', fov: 45, frame: 'body' };
/** La tranche du bord ouest de `open(60, 60)` est à cette longitude ; elle regarde vers l'est. */
const SLICE = 30;

export const cutawayViews: ViewGroup = {
  views: {
    'ouvert-60': { view: { position: { polar: [-1000, 21000, 60] }, target: { polar: [0, 0, 0] }, up: 'axis', fov: 45, frame: 'body' }, state: open(60, 60) },
    'ouvert-180': { view: nave, state: open(75, 180) },
    'ouvert-180-tourne': { view: { ...nave, frame: 'fixed' }, state: { date: 0, rotation: 40, opening: { longitude: 35, width: 180 } } },
  },
  closeUps: {
    tranche: {
      part: 'hull-slices', state: open(60, 60), up: 'outward', frame: 'body',
      target: ({ geometry: { size } }) => ({ polar: [1000, (size.wallInnerRadius + size.radius) / 2, SLICE] }), from: ({ geometry: { size } }) => ({ polar: [1300, size.radius * 1.3, SLICE + 25] }),
    },
  },
};
