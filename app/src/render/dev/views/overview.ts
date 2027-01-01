// Vues d'ensemble : toute l'arche, aux configurations du voyage. Communes à tous les groupes.
import type { ArkState, ViewSpec } from '../../../app/contracts.ts';
import type { Ark } from '../../../model/index.ts';
import type { ViewGroup } from './view.ts';

const whole: ViewSpec = { position: { polar: [-22800, 38800, 66] }, target: { named: 'centre_corps', offset: [0, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' };
const halfFlip = (ark: Ark): ArkState => ({ ...ark.voyageState('a3'), flip: 0.5, engines: 0 });

export const overviewViews: ViewGroup = {
  views: {
    ensemble: { view: whole, state: { date: 0 } },
    'ensemble-moteurs-eteints': { view: whole, state: { date: 0, engines: 0 } },
    a2: { view: whole, state: (ark) => ark.voyageState('a2') },
    b: { view: whole, state: (ark) => ark.voyageState('b') },
    'bascule-mi-course': { view: whole, state: halfFlip },
    a3: { view: { ...whole, position: { polar: [22800, 38800, 66] } }, state: (ark) => ark.voyageState('a3') },
  },
  closeUps: {},
};
