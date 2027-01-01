// Groupe « monde-interieur » : le sol, l'océan et la région de l'axe.
import { describe, it } from 'vitest';
import { measure, near, wider } from '../outils.ts';

const state = wider.stateAt(0), m = (id: string) => measure(id, state, wider);

describe('une cote modifiée', () => {
  it('déplace l\'océan et les bordures', () => {
    near(m('ocean').maxR, 5325, 'océan'); near(m('borders').maxR, 5325 + 20, 'bordures');
  });
});
