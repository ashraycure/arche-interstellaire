// Groupe « coupe » : paroi en coupe.
import { describe, it } from 'vitest';
import { measure, near, wider } from '../outils.ts';

const state = wider.stateAt(0);

describe('une cote modifiée', () => {
  it('agrandit les tranches avec le corps', () => {
    const open = { ...state, opening: { longitude: 60, width: 60 } };
    near(measure('hull-slices', open, wider).maxR, 5400, 'paroi'); near(measure('ocean-slices', open, wider).maxR, wider.geometry.size.wallInnerRadius, 'océan'); near(measure('hull-slices', open, wider).maxX, 5500, 'longueur');
  });
});
