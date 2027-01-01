// Vues de contrôle du rendu : celles qu'il faut regarder après tout changement des matériaux ou des passes.
import type { ArkState, StateSpec, ViewSpec } from '../../app/contracts.ts';
import type { Ark } from '../../model/index.ts';

export interface DevView { readonly view: ViewSpec; readonly state: StateSpec | ((ark: Ark) => ArkState) }

const open = (longitude: number, width: number): StateSpec => ({ date: 0, opening: { longitude, width } });
const whole: ViewSpec = { position: { polar: [-22800, 38800, 66] }, target: { named: 'centre_corps', offset: [0, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' };
const nave: ViewSpec = { position: { polar: [-3000, 26000, 75] }, target: { polar: [0, 0, 0] }, up: 'axis', fov: 45, frame: 'body' };
const halfFlip = (ark: Ark): ArkState => ({ ...ark.voyageState('a3'), flip: 0.5, engines: 0 });

export const DEV_VIEWS: Readonly<Record<string, DevView>> = {
  ensemble: { view: whole, state: { date: 0 } },
  'ensemble-moteurs-eteints': { view: whole, state: { date: 0, engines: 0 } },
  corolle: { view: { position: { polar: [-19000, 9500, 60] }, target: { polar: [-7500, 1500, 60] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
  'petale-moteurs': { view: { position: { named: 'milieu_petale', offset: [-120, -260, 420] }, target: { named: 'milieu_petale', offset: [0, 150, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 0 } },
  'petale-allume': { view: { position: { named: 'milieu_petale', offset: [-120, -260, 420] }, target: { named: 'milieu_petale', offset: [0, 150, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0, engines: 1 } },
  glace: { view: { position: { polar: [17500, 7500, 75] }, target: { polar: [6500, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 0 } },
  sphere: { view: { position: { polar: [12900, 420, 80] }, target: { named: 'sphere_metaux', offset: [0, 0, 0] }, up: 'axis', fov: 50, frame: 'fixed' }, state: { date: 0 } },
  'coque-50m': { view: { position: { polar: [1000, 5050, 150] }, target: { polar: [1120, 5000, 149] }, up: 'outward', fov: 60, frame: 'fixed' }, state: { date: 0 } },
  'ouvert-60': { view: { position: { polar: [-1000, 21000, 60] }, target: { polar: [0, 0, 0] }, up: 'axis', fov: 45, frame: 'body' }, state: open(60, 60) },
  'ouvert-180': { view: nave, state: open(75, 180) },
  'ouvert-180-tourne': { view: { ...nave, frame: 'fixed' }, state: { date: 0, rotation: 40, opening: { longitude: 35, width: 180 } } },
  'interieur-haut': { view: { position: { ground: [-20, -2300, 2500] }, target: { ground: [10, 2500, 0] }, up: 'inward', fov: 65, frame: 'body' }, state: { date: 0 } },
  'interieur-ville': { view: { position: { named: 'ville', offset: [-900, 420, 900] }, target: { named: 'ville', offset: [0, 0, 0] }, up: 'inward', fov: 55, frame: 'body' }, state: { date: 0 } },
  'sol-silhouette': { view: { position: { named: 'silhouette', offset: [-3.5, 1.7, 5] }, target: { named: 'silhouette', offset: [0, 1.2, 0] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
  'sol-loin': { view: { position: { named: 'silhouette', offset: [-3.5, 2.2, 6] }, target: { named: 'silhouette', offset: [0, 40, -250] }, up: 'inward', fov: 70, frame: 'body' }, state: { date: 0, rotation: 123 } },
  tente: { view: { position: { named: 'tente_froide', offset: [-1500, 500, 1800] }, target: { named: 'tente_froide', offset: [0, 0, 0] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
  relief: { view: { position: { named: 'relief_1', offset: [1900, 500, 1200] }, target: { named: 'relief_1', offset: [0, -100, 0] }, up: 'inward', fov: 60, frame: 'body' }, state: { date: 0 } },
  'soleil-interieur': { view: { position: { ground: [30, -1700, 2800] }, target: { named: 'soleil_interieur', offset: [0, 0, 0] }, up: 'inward', fov: 65, frame: 'body' }, state: { date: 0 } },
  palier: { view: { position: { polar: [-3600, 900, 90] }, target: { polar: [-1000, 200, 90] }, up: 'axis', fov: 55, frame: 'fixed' }, state: { date: 0, opening: { longitude: 90, width: 120 } } },
  a2: { view: whole, state: (ark) => ark.voyageState('a2') },
  b: { view: whole, state: (ark) => ark.voyageState('b') },
  'bascule-mi-course': { view: whole, state: halfFlip },
  a3: { view: { ...whole, position: { polar: [22800, 38800, 66] } }, state: (ark) => ark.voyageState('a3') },
};
