// Groupe « monde-interieur » : ce que l'on voit du dedans.
import type { ViewGroup } from './view.ts';

export const interiorViews: ViewGroup = {
  views: {
    'interieur-haut': { view: { position: { ground: [-20, -2300, 2500] }, target: { ground: [10, 2500, 0] }, up: 'inward', fov: 65, frame: 'body' }, state: { date: 0 } },
    'interieur-ville': { view: { position: { named: 'ville', offset: [-900, 420, 900] }, target: { named: 'ville', offset: [0, 0, 0] }, up: 'inward', fov: 55, frame: 'body' }, state: { date: 0 } },
    'sol-silhouette': { view: { position: { named: 'silhouette', offset: [-3.5, 1.7, 5] }, target: { named: 'silhouette', offset: [0, 1.2, 0] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
    'sol-loin': { view: { position: { named: 'silhouette', offset: [-3.5, 2.2, 6] }, target: { named: 'silhouette', offset: [0, 40, -250] }, up: 'inward', fov: 70, frame: 'body' }, state: { date: 0, rotation: 123 } },
    tente: { view: { position: { named: 'tente_froide', offset: [-1500, 500, 1800] }, target: { named: 'tente_froide', offset: [0, 0, 0] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
    relief: { view: { position: { named: 'relief_1', offset: [1900, 500, 1200] }, target: { named: 'relief_1', offset: [0, -100, 0] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
    'relief-dessus': { view: { position: { ground: [3, 300, 4000] }, target: { ground: [0, 0, 300] }, up: 'axis', fov: 50, frame: 'body' }, state: { date: 0 } },
    'relief-ouest': { view: { position: { ground: [103, -300, 900] }, target: { ground: [120, 900, 250] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
    'relief-desert': { view: { position: { ground: [-22, -1200, 700] }, target: { ground: [0, 0, 250] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
    'relief-pied': { view: { position: { ground: [13, 250, 22] }, target: { ground: [2, 900, 320] }, up: 'inward', fov: 65, frame: 'body' }, state: { date: 0 } },
    'relief-axe': { view: { position: { ground: [20, -1800, 3700] }, target: { ground: [-5, 1200, 300] }, up: 'inward', fov: 70, frame: 'body' }, state: { date: 0 } },
    'relief-bout': { view: { position: { ground: [14, 2600, 800] }, target: { ground: [0, 4500, 200] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
    voute: { view: { position: { ground: [109, 2000, 130] }, target: { ground: [114.5, 2078, 60] }, up: 'inward', fov: 55, frame: 'body' }, state: { date: 0 } },
    'voute-dedans': { view: { position: { ground: [112.5, 2078, 38] }, target: { ground: [120, 2078, 40] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
    'soleil-interieur': { view: { position: { ground: [30, -1700, 2800] }, target: { named: 'soleil_interieur', offset: [0, 0, 0] }, up: 'inward', fov: 65, frame: 'body' }, state: { date: 0 } },
  },
  closeUps: {},
};
