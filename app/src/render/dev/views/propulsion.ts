// Groupe « propulsion » : corolle, moteurs, haubans.
import { onInstance, type ViewGroup } from './view.ts';

export const propulsionViews: ViewGroup = {
  views: {
    corolle: { view: { position: { polar: [-19000, 9500, 60] }, target: { polar: [-7500, 1500, 60] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
    'petale-moteurs': { view: { position: { named: 'milieu_petale', offset: [-120, -260, 420] }, target: { named: 'milieu_petale', offset: [0, 150, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    'petale-allume': { view: { position: { named: 'milieu_petale', offset: [-120, -260, 420] }, target: { named: 'milieu_petale', offset: [0, 150, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 1 } },
    haubans: { view: { position: { polar: [-13500, 10500, 75] }, target: { polar: [-9500, 5500, 90] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 0 } },
    'patte-d-oie': { view: { position: { named: 'bord_petale', offset: [-2600, 500, 900] }, target: { named: 'bord_petale', offset: [-2100, -100, 200] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
    jonction: { view: { position: { polar: [-4300, 7600, 80] }, target: { polar: [-5000, 5000, 90] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
    'jonction-de-pres': { view: { position: { polar: [-4850, 5120, 90] }, target: { polar: [-5010, 5000, 91] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
  },
  closeUps: {
    'petale-dos': { part: 'petal-slab', target: ({ parameters }) => ({ named: 'milieu_petale', offset: [0, 0, -parameters.number('petale.epaisseur')] }), from: { named: 'milieu_petale', offset: [-300, 400, -1100] }, frame: 'fixed' },
    moteurs: { part: 'petal-cells', target: { named: 'milieu_petale', offset: [0, 0, 0] }, from: { named: 'milieu_petale', offset: [-300, -400, 1000] }, state: { date: 0, engines: 0 }, frame: 'fixed' },
    hauban: { part: 'corolla-stays', target: onInstance('corolla-stays', 1 / 3), from: onInstance('corolla-stays', 1 / 3, [-300, 1000, 300]), frame: 'fixed' },
  },
};
