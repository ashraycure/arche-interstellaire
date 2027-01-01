// Groupe « boucliers » : glace, bouclier d'eau, télescopes, radars.
import { onInstance, type ViewGroup } from './view.ts';

export const shieldViews: ViewGroup = {
  views: {
    glace: { view: { position: { polar: [17500, 7500, 75] }, target: { polar: [6500, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 0 } },
  },
  closeUps: {
    glace: { part: 'ice-shield', target: { named: 'bord_glace', offset: [0, -250, 600] }, from: { named: 'bord_glace', offset: [1000, 150, 900] }, frame: 'fixed' },
    'hauban-de-proue': { part: 'ice-stays', target: onInstance('ice-stays', 1 / 4), from: onInstance('ice-stays', 1 / 4, [400, 1000, 300]), frame: 'fixed' },
    telescope: { part: 'telescopes', target: onInstance('telescopes', 1 / 4), from: onInstance('telescopes', 1 / 4, [1000, 500, 200]), frame: 'fixed' },
    radar: { part: 'radars', target: onInstance('radars', 1 / 4), from: onInstance('radars', 1 / 4, [1000, 500, 200]), frame: 'fixed' },
    jupe: { part: 'skirt', target: { named: 'bord_jupe', offset: [0, 0, 0] }, from: { named: 'bord_jupe', offset: [300, 1000, 300] }, frame: 'fixed' },
    'cone-arriere': { part: 'rear-cone', target: { named: 'bord_cone', offset: [0, 0, 0] }, from: { named: 'bord_cone', offset: [-600, 1000, 300] }, frame: 'fixed' },
  },
};
