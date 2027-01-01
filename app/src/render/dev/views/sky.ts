// Groupe « ciel » : étoiles, lumière du dehors.
import type { StateSpec, ViewSpec } from '../../../app/contracts.ts';
import type { DevView, ViewGroup } from './view.ts';

const fixed = (view: Omit<ViewSpec, 'up' | 'frame' | 'fov'>, fov = 45): ViewSpec => ({ ...view, up: 'axis', frame: 'fixed', fov });
/** Cadrages de la planche des partis de lumière (outils/planche-lumiere.mjs). */
const profile = fixed({ position: { named: 'centre_corps', offset: [0, 45000, 0] }, target: { named: 'centre_corps', offset: [0, 0, 0] } });
const corolla = fixed({ position: { polar: [-26000, 15000, 70] }, target: { named: 'bord_cone', offset: [3500, 0, 0] } });
const bow = fixed({ position: { polar: [17500, 12500, 75] }, target: { named: 'bord_avant', offset: [-500, -3000, 0] } });
const hull = fixed({ position: { polar: [2500, 10000, 80] }, target: { polar: [500, 5000, 90] } });
/** Vol libre, moteurs éteints ; première accélération ; veille de l'allumage. */
const coasting: StateSpec = { date: 800 }, burning: StateSpec = { date: 100 }, eve: StateSpec = { date: 0, engines: 0 }, ignition: StateSpec = { date: 0 };
/** À cinquante mètres de la coque, le regard rasant ; et un miroir de la proue, de trois quarts. */
const skin = fixed({ position: { polar: [1000, 5050, 110] }, target: { polar: [1120, 5000, 109] } }, 60);
const mirror: ViewSpec = fixed({ position: { named: 'face_glace', offset: [1000, 600, 700] }, target: { named: 'face_glace', offset: [0, -100, 0] } });
const framings: readonly (readonly [string, ViewSpec])[] = [['profil', profile], ['corolle-trois-quarts', corolla], ['proue-glace', bow], ['coque-5km', hull], ['coque-50m', skin], ['miroirs', mirror]];
const at = (moment: string, state: StateSpec): Record<string, DevView> => Object.fromEntries(framings.map(([name, view]) => [`${name}-${moment}`, { view, state }]));

/** Depuis un point écarté de l'arche, pour ne voir que le ciel. */
const gaze = (x: number, y: number, z: number): ViewSpec => fixed({ position: { polar: [0, 60000, 90] }, target: { polar: [x * 1e6, Math.hypot(y * 1e6, 60000 + z * 1e6), Math.atan2(60000 + z * 1e6, -y * 1e6) * 180 / Math.PI] } }, 60);

export const skyViews: ViewGroup = {
  views: {
    ...at('vol-libre', coasting), ...at('allume', burning), ...at('depart', eve), 'profil-depart-allume': { view: profile, state: ignition },
    'ciel-poupe-an-100': { view: gaze(-1, 0, 0), state: burning }, 'ciel-poupe-an-670': { view: gaze(-1, 0, 0), state: { date: 670 } },
    'ciel-proue-an-800': { view: gaze(1, 0, 0), state: coasting }, 'ciel-proue-an-1600': { view: gaze(1, 0, 0), state: { date: 1600 } },
  },
  closeUps: {},
};
