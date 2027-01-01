// Groupe « corps » : coque, fonds, col, passerelles.
import type { ArkState, PointSpec } from '../../../app/contracts.ts';
import type { Ark } from '../../../model/index.ts';
import type { ViewGroup } from './view.ts';

/** Au-dessus du milieu de la passerelle centrale, à tant de mètres vers la proue et vers le dehors. */
const walkway = ({ parts, parameters, geometry: { size } }: Ark, along: number, out: number): PointSpec => {
  const { anchors, count } = parts.find((p) => p.id === 'walkways')!.placement({} as ArkState);
  return { polar: [anchors[3 * (count >> 1)] + along, size.radius + parameters.number('passerelle.hauteur') + out, 90] };
};

export const bodyViews: ViewGroup = {
  views: {
    'coque-50m': { view: { position: { polar: [1000, 5050, 150] }, target: { polar: [1120, 5000, 149] }, up: 'outward', fov: 60, frame: 'fixed' }, state: { date: 0 } },
  },
  closeUps: {
    coque: { part: 'hull', target: { named: 'coque', offset: [1000, 0, 0] }, from: { named: 'coque', offset: [1500, 1000, 300] }, up: 'outward', frame: 'body' },
    fond: { part: 'caps-outer', target: { named: 'fond_arriere', offset: [0, 0, 0] }, from: { named: 'fond_arriere', offset: [-1000, -200, 200] }, frame: 'body' },
    col: { part: 'neck', target: ({ geometry: { size } }) => ({ polar: [-size.neckHalf * 0.95, size.neckRadius, 90] }), from: ({ geometry: { size } }) => ({ polar: [-size.neckHalf * 0.95 - size.neckRadius, size.neckRadius * 0.4, 90] }), frame: 'body' },
    passerelle: {
      part: 'walkways', up: 'outward', frame: 'body', target: (ark) => walkway(ark, 0, 0), from: (ark) => walkway(ark, 700, 700),
    },
  },
};
