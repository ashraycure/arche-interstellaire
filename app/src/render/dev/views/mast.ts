// Groupe « mat » : mât, palier, sphère des métaux.
import type { Vec3 } from '../../../app/contracts.ts';
import type { Ark } from '../../../model/index.ts';
import { onAxis, type ViewGroup } from './view.ts';

/** Au dos d'un tube du mât, au tiers de sa longueur vers la poupe, à tant de mètres vers le dehors. */
const onMast = ({ size, mastRadius }: Ark['geometry'], out: number): Vec3 => [-2 * size.mastLength / 3 - out / 2, mastRadius(2 * size.mastLength / 3) + size.mastTube + out, 90];

export const mastViews: ViewGroup = {
  views: {
    sphere: { view: { position: { polar: [12900, 420, 80] }, target: { named: 'sphere_metaux', offset: [0, 0, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
    palier: { view: { position: { polar: [-3600, 900, 90] }, target: { polar: [-1000, 200, 90] }, up: 'axis', fov: 55, frame: 'fixed' }, state: { date: 0, opening: { longitude: 90, width: 120 } } },
  },
  closeUps: {
    mat: { part: 'mast', target: ({ geometry }) => ({ polar: onMast(geometry, 0) }), from: ({ geometry }) => ({ polar: onMast(geometry, 1000) }), frame: 'fixed' },
    // Dans le tunnel : la paroi du corps est à quelques centaines de mètres.
    palier: { part: 'bearing', target: ({ parameters }) => onAxis('palier', parameters.number('palier.diametre') / 2), from: ({ parameters }) => onAxis('palier', parameters.number('palier.diametre')), frame: 'fixed', distances: ['50m', 'contact'] },
    sphere: { part: 'metal-sphere', target: ({ geometry: { size } }) => onAxis('sphere_metaux', size.sphereRadius), from: { named: 'sphere_metaux', offset: [300, 1000, 300] }, frame: 'fixed' },
  },
};
