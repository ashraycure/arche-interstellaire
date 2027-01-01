// Groupe « propulsion » : corolle, moteurs, haubans.
import { onInstance, type ViewGroup } from './view.ts';

export const propulsionViews: ViewGroup = {
  views: {
    corolle: { view: { position: { polar: [-19000, 9500, 60] }, target: { polar: [-7500, 1500, 60] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
    'petale-moteurs': { view: { position: { named: 'milieu_petale', offset: [-120, -260, 420] }, target: { named: 'milieu_petale', offset: [0, 150, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    'petale-allume': { view: { position: { named: 'milieu_petale', offset: [-120, -260, 420] }, target: { named: 'milieu_petale', offset: [0, 150, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 1 } },
    haubans: { view: { position: { polar: [-13500, 10500, 75] }, target: { polar: [-9500, 5500, 90] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 0 } },
    'patte-d-oie': { view: { position: { named: 'bord_petale', offset: [-2600, 500, 900] }, target: { named: 'bord_petale', offset: [-2100, -100, 200] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
    extinction: { view: { position: { polar: [-19000, 9500, 60] }, target: { polar: [-7500, 1500, 60] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0.3 } },
    'extinction-rouge': { view: { position: { polar: [-19000, 9500, 60] }, target: { polar: [-7500, 1500, 60] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0.12 } },
    'corolle-eteinte': { view: { position: { polar: [-19000, 9500, 60] }, target: { polar: [-7500, 1500, 60] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    'puits-allumes': { view: { position: { named: 'milieu_petale', offset: [-60, 20, 70] }, target: { named: 'milieu_petale', offset: [10, 60, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 1 } },
    // Au bord de la portée des vrais puits : le passage des disques plats au relief ne doit pas se voir.
    'puits-relais': { view: { position: { named: 'milieu_petale', offset: [0, 250, 150] }, target: { named: 'milieu_petale', offset: [0, 90, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    'puits-relais-allumes': { view: { position: { named: 'milieu_petale', offset: [0, 250, 150] }, target: { named: 'milieu_petale', offset: [0, 90, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0.3 } },
    'pointe-du-mat': { view: { position: { polar: [-12470, 110, 75] }, target: { polar: [-12400, 0, 90] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    'noeud-des-brins': { view: { position: { polar: [-10900, 2050, 84] }, target: { polar: [-10770, 1735, 90] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    'puits-de-l-arriere': { view: { position: { named: 'milieu_petale', offset: [-20, 110, 80] }, target: { named: 'milieu_petale', offset: [0, 0, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    'petit-bord': { view: { position: { named: 'attache_petale', offset: [-1300, 500, 500] }, target: { named: 'attache_petale', offset: [-700, 100, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    jonction: { view: { position: { polar: [-4300, 7600, 80] }, target: { polar: [-5000, 5000, 90] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
    'jonction-de-pres': { view: { position: { polar: [-4850, 5120, 90] }, target: { polar: [-5010, 5000, 91] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
  },
  closeUps: {
    'petale-dos': { part: 'petal-slab', target: ({ parameters }) => ({ named: 'milieu_petale', offset: [0, 0, -parameters.number('petale.epaisseur')] }), from: { named: 'milieu_petale', offset: [-300, 400, -1100] }, frame: 'fixed' },
    moteurs: { part: 'engine-wells', target: { named: 'milieu_petale', offset: [30, 70, 0] }, from: { named: 'milieu_petale', offset: [-200, 1000, 700] }, state: { date: 0, engines: 0 }, frame: 'fixed', distances: ['50m', 'contact'] },
    petale: { part: 'petal-cells', target: { named: 'milieu_petale', offset: [0, 0, 0] }, from: { named: 'milieu_petale', offset: [-200, 1000, 700] }, state: { date: 0, engines: 0 }, frame: 'fixed', distances: ['45km', '5km'] },
    hauban: { part: 'corolla-stays', target: onInstance('stay-spacers', 0.3), from: onInstance('stay-spacers', 0.3, [-900, 600, 300]), state: { date: 0, engines: 0 }, frame: 'fixed' },
    chape: { part: 'stay-fittings', target: onInstance('stay-fittings', 0.3), from: onInstance('stay-fittings', 0.3, [-900, 600, 500]), state: { date: 0, engines: 0 }, frame: 'fixed', distances: ['50m', 'contact'] },
  },
};
