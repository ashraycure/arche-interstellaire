// Groupe « corps » : coque, fonds, col, passerelles.
import type { ArkState, PointSpec } from '../../../app/contracts.ts';
import type { Ark } from '../../../model/index.ts';
import type { ViewGroup } from './view.ts';

/** Au-dessus du milieu de la passerelle centrale, à tant de mètres vers la proue et vers le dehors. */
const walkway = ({ parts, parameters, geometry: { size } }: Ark, along: number, out: number): PointSpec => {
  const { anchors, count } = parts.find((p) => p.id === 'walkways')!.placement({} as ArkState);
  return { polar: [anchors[3 * (count >> 1)] + along, size.radius + parameters.number('passerelle.hauteur') + out, 90] };
};
/** Un point du bord arrière, à tant de mètres de la face du corps et de la face de la coque. */
const rim = (inward: number, out: number) => ({ geometry: { size } }: Ark): PointSpec => ({ polar: [-size.halfLength + inward, size.radius + out, 90] });

export const bodyViews: ViewGroup = {
  views: {
    'coque-50m': { view: { position: { polar: [1000, 5050, 150] }, target: { polar: [1120, 5000, 149] }, up: 'outward', fov: 60, frame: 'fixed' }, state: { date: 0 } },
    // Au ras de la coque : le relief se voit sur l'horizon, et passe au motif sans marche.
    'coque-rasant': { view: { position: { polar: [1000, 5012, 90] }, target: { polar: [1100, 5006, 88] }, up: 'outward', fov: 60, frame: 'body' }, state: { date: 0 } },
    'coque-relais': { view: { position: { polar: [1000, 5180, 90] }, target: { polar: [1400, 5000, 87] }, up: 'outward', fov: 60, frame: 'body' }, state: { date: 0 } },
    // Sur une passerelle, au droit d'un peigne : l'échelle, la trappe, les montants dans les sillons.
    'passerelle-dedans': { view: { position: { polar: [51.5, 5001.7, 91.08] }, target: { polar: [52.4, 5002.2, 91.3] }, up: 'inward', fov: 75, frame: 'body' }, state: { date: 0 } },
  },
  closeUps: {
    coque: { part: 'hull', target: { named: 'coque', offset: [1000, 0, 0] }, from: { named: 'coque', offset: [1500, 1000, 300] }, up: 'outward', frame: 'body' },
    bord: { part: 'hull', target: rim(43, 0), from: rim(-60, 70), up: 'outward', frame: 'body' },
    fond: { part: 'caps-outer', target: { named: 'fond_arriere', offset: [0, 0, 0] }, from: { named: 'fond_arriere', offset: [-1000, -200, 200] }, frame: 'body' },
    col: { part: 'neck', target: ({ geometry: { size } }) => ({ polar: [-size.neckHalf * 0.95, size.neckRadius, 90] }), from: ({ geometry: { size } }) => ({ polar: [-size.neckHalf * 0.95 - size.neckRadius, size.neckRadius * 0.4, 90] }), frame: 'body' },
    passerelle: {
      part: 'walkways', up: 'outward', frame: 'body', target: (ark) => walkway(ark, 0, 0), from: (ark) => walkway(ark, 700, 700),
    },
  },
};
