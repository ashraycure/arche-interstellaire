// Groupe « coupe » : le corps ouvert, et la tranche de sa paroi.
import type { ArkState, PointSpec, StateSpec, ViewSpec } from '../../../app/contracts.ts';
import { toPolar, type Ark } from '../../../model/index.ts';
import type { Place, ViewGroup } from './view.ts';

const open = (longitude: number, width: number): StateSpec => ({ date: 0, opening: { longitude, width } });
const nave: ViewSpec = { position: { polar: [-3000, 26000, 75] }, target: { polar: [0, 0, 0] }, up: 'axis', fov: 45, frame: 'body' };
/** La tranche du bord ouest de `open(60, 60)` est à cette longitude ; elle regarde vers l'est. */
const SLICE = 30;

/** Dans la tranche d'un fond, à mi-hauteur, au bord du vide. */
const capMiddle = ({ geometry: { size, capOuterAt, capAirAt } }: Ark): PointSpec => { const r = (size.radius + size.neckRadius) / 2; return { polar: [capOuterAt(r).x * 0.7 + capAirAt(r).x * 0.3, r, SLICE] }; };
/** Point du bloc, dans son repère (m) : vers la proue, depuis la face extérieure vers l'axe, vers l'ouverture. */
const onBlock = (along: number, height: number, aside: number): Place => ({ parts }, state: ArkState) => {
  const { anchors: a } = parts.find((p) => p.id === 'block-sections')!.placement(state), { x, r, lon } = toPolar([a[0], a[1], a[2]]);
  return { polar: [x + along, r - height, lon + Math.atan2(aside, r - height) * 180 / Math.PI] };
};

/** Le bloc entier, sa face au peigne et ses couches en retrait. */
const blockView: ViewSpec = { position: { polar: [910, 4905, 31.15] }, target: { polar: [992, 4972, 30.2] }, up: 'inward', fov: 45, frame: 'body' };

export const cutawayViews: ViewGroup = {
  views: {
    'ouvert-60': { view: { position: { polar: [-1000, 21000, 60] }, target: { polar: [0, 0, 0] }, up: 'axis', fov: 45, frame: 'body' }, state: open(60, 60) },
    'paroi-en-coupe': { view: blockView, state: open(60, 60) },
    'ouvert-180': { view: nave, state: open(75, 180) },
    'ouvert-180-tourne': { view: { ...nave, frame: 'fixed' }, state: { date: 0, rotation: 40, opening: { longitude: 35, width: 180 } } },
  },
  closeUps: {
    tranche: {
      part: 'hull-slices', state: open(60, 60), up: 'inward', frame: 'body',
      target: ({ geometry: { size } }) => ({ polar: [-1000, (size.wallInnerRadius + size.radius) / 2, SLICE] }), from: ({ geometry: { size } }) => ({ polar: [-900, size.wallInnerRadius, SLICE + 20] }),
    },
    'tranche-bord': { part: 'hull-slices', state: open(60, 60), up: 'inward', frame: 'body', distances: ['5km', '50m'], target: ({ geometry: { size } }) => ({ polar: [-size.halfLength + 30, size.radius - 27, SLICE] }), from: ({ geometry: { size } }) => ({ polar: [-size.halfLength + 30, size.radius * 0.98, SLICE + 20] }) },
    'tranche-dehors': { part: 'hull-slices', state: open(60, 60), up: 'inward', frame: 'body', distances: ['5km', '50m'], target: ({ geometry: { size } }) => ({ polar: [-size.halfLength + 45, size.radius, SLICE] }), from: ({ geometry: { size } }) => ({ polar: [-size.halfLength - 1, size.radius + 50, SLICE + 0.5] }) },
    'tranche-fond': { part: 'gap-slices', state: open(60, 60), frame: 'body', target: (ark) => capMiddle(ark), from: ({ geometry: { size } }) => ({ polar: [size.halfLength / 2, size.radius, SLICE + 40] }) },
    bloc: { part: 'block-sections', state: open(60, 60), up: 'inward', frame: 'body', target: onBlock(2, 26, 14), from: onBlock(-50, 55, 75) },
    peigne: { part: 'block-comb', state: open(60, 60), up: 'inward', frame: 'body', distances: ['50m', 'contact'], target: onBlock(1.7, 26.5, 11.2), from: onBlock(-13, 27.5, 13) },
    boucles: { part: 'block-riders', state: open(60, 60), up: 'inward', frame: 'body', distances: ['50m', 'contact'], target: onBlock(1.7, 24.5, 14.3), from: onBlock(-8, 26, 17) },
  },
};
