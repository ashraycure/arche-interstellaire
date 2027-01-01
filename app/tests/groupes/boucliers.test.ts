// Groupe « boucliers » : glace, bouclier d'eau, télescopes, radars.
import { describe, it } from 'vitest';
import { measure, near, wider } from '../outils.ts';

const state = wider.stateAt(0), m = (id: string) => measure(id, state, wider);

describe('une cote modifiée', () => {
  it('déplace le bouclier d\'eau et la glace', () => {
    near(m('rear-cone').maxX, -5500 - wider.geometry.size.corollaClearance, 'bouclier d\'eau'); near(m('ice-shield').maxR, 5400, 'glace'); near(m('ice-shield').minX, 1900 + wider.geometry.size.iceClearance, 'glace dans le creux');
  });
});
