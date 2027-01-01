// Groupe « corps » : coque, fonds, col, passerelles.
import { describe, it } from 'vitest';
import { measure, near, wider } from '../outils.ts';

const state = wider.stateAt(0), m = (id: string) => measure(id, state, wider);

describe('une cote modifiée', () => {
  it('déplace la coque, les fonds et le col', () => {
    near(m('hull').maxR, 5400, 'coque'); near(m('hull').maxX, 5500, 'longueur'); near(m('caps-outer').outerAt(5500), 5400, 'fond'); near(m('neck').maxX, 1900, 'col');
  });
});
