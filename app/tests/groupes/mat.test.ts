// Groupe « mat » : mât, palier, sphère des métaux.
import { describe, it } from 'vitest';
import { measure, near, wider } from '../outils.ts';

const state = wider.stateAt(0), m = (id: string) => measure(id, state, wider);

describe('une cote modifiée', () => {
  it('garde la pointe du mât à la même distance du corps', () => {
    near(m('mast').maxX, 12900, 'mât');
    const { minX, maxX } = m('metal-sphere');
    near((minX + maxX) / 2, 13000, 'sphère');
  });
});
