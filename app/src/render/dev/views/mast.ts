// Groupe « mat » : mât, palier, brides, sphère des métaux.
import type { Vec3 } from '../../../app/contracts.ts';
import type { Ark } from '../../../model/index.ts';
import { onAxis, onInstance, type ViewGroup } from './view.ts';

/** Au dos d'un tube du mât de proue, entre la glace et la pointe, à tant de mètres vers le dehors. */
const onMast = ({ size, mastRadius }: Ark['geometry'], out: number): Vec3 => [0.9 * size.mastLength + out / 2, mastRadius(0.9 * size.mastLength) + size.mastTube + out, 90];
/** Au dernier rang régulier de la proue, entre deux tubes : au milieu des câbles du cerclage. */
const betweenTubes = ({ geometry: { size, mastRadius }, parameters }: Ark, along: number, out: number): Vec3 => {
  const half = 180 / parameters.number('mat.nombre_poutres'), ranks = parameters.number('mat.nombre_colliers'), x = size.mastLength * ranks / (ranks + 1);
  return [x + along, mastRadius(x) * Math.cos(half * Math.PI / 180) + out, 90 + half];
};
/** Le tunnel se regarde corps fermé, moteurs et date du départ. */
const start = { date: 0 }, turned = { date: 0, rotation: 40 };

export const mastViews: ViewGroup = {
  views: {
    sphere: { view: { position: { polar: [12900, 420, 80] }, target: { named: 'sphere_metaux', offset: [0, 0, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: start },
    palier: { view: { position: { polar: [-3600, 900, 90] }, target: { polar: [-1000, 200, 90] }, up: 'axis', fov: 55, frame: 'fixed' }, state: { date: 0, opening: { longitude: 90, width: 120 } } },
    'mat-a-travers': { view: { position: { polar: [-12330, 190, 78] }, target: { polar: [-12240, 10, 78] }, up: 'axis', fov: 60, frame: 'fixed' }, state: start },
    'mat-pointe': { view: { position: { polar: [-12560, 190, 75] }, target: { named: 'pointe_poupe', offset: [60, 0, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: start },
    'mat-fuseau': { view: { position: { polar: [11900, 900, 78] }, target: { polar: [11500, 0, 90] }, up: 'axis', fov: 50, frame: 'fixed' }, state: start },
    'palier-noeud': { view: { position: { polar: [-60, 75, 97] }, target: { named: 'palier', offset: [0, 0, 0] }, up: 'axis', fov: 55, frame: 'fixed' }, state: start },
    'palier-noeud-tourne': { view: { position: { polar: [-60, 75, 97] }, target: { named: 'palier', offset: [0, 0, 0] }, up: 'axis', fov: 55, frame: 'fixed' }, state: turned },
    'palier-disques': { view: { position: { polar: [0, 34, 97] }, target: { named: 'palier', offset: [0, 8, 0] }, up: 'axis', fov: 60, frame: 'fixed' }, state: start },
    'palier-tunnel': { view: { position: { polar: [-900, 190, 97] }, target: { polar: [0, 0, 97] }, up: 'axis', fov: 60, frame: 'body' }, state: start },
    brides: { view: { position: { polar: [-2050, 300, 97] }, target: { polar: [-1650, 370, 75] }, up: 'axis', fov: 65, frame: 'body' }, state: start },
  },
  closeUps: {
    mat: { part: 'mast', target: ({ geometry }) => ({ polar: onMast(geometry, 0) }), from: ({ geometry }) => ({ polar: onMast(geometry, 1000) }), frame: 'fixed' },
    collier: { part: 'mast-collars', target: onInstance('mast-collars', 0.467, [0, 15, 0]), from: onInstance('mast-collars', 0.467, [400, 1000, 300]), frame: 'fixed' },
    cerclage: { part: 'mast-ropes', target: (ark) => ({ polar: betweenTubes(ark, 0, 0) }), from: (ark) => ({ polar: betweenTubes(ark, 300, 1000) }), frame: 'fixed', distances: ['50m', 'contact'] },
    pointe: { part: 'mast-clevises', target: onInstance('mast-clevises', 0.75), from: onInstance('mast-clevises', 0.75, [-800, 500, 300]), frame: 'fixed' },
    // Dans le tunnel : la paroi du corps est à quelques centaines de mètres.
    palier: { part: 'bearing', target: ({ parameters }) => onAxis('palier', parameters.number('palier.diametre') / 2), from: ({ parameters }) => onAxis('palier', parameters.number('palier.diametre')), frame: 'fixed', distances: ['50m', 'contact'] },
    bride: { part: 'wall-bridles', target: onInstance('wall-bridles', 0.75, [84, 125, 2]), from: onInstance('wall-bridles', 0.75, [4, 125, 300]), frame: 'body', distances: ['50m', 'contact'] },
    sphere: { part: 'metal-sphere', target: ({ geometry: { size } }) => onAxis('sphere_metaux', size.sphereRadius), from: { named: 'sphere_metaux', offset: [300, 1000, 300] }, frame: 'fixed' },
  },
};
