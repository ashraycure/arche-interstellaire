// Groupe « propulsion » : corolle, moteurs, haubans.
import { describe, it } from 'vitest';
import { near, wider } from '../outils.ts';

describe('une cote modifiée', () => {
  it('déplace les pétales avec le bord du corps', () => {
    const rim = wider.namedPoint('bord_petale', wider.stateAt(0)).position;
    near(rim[0], -5500 - wider.geometry.size.corollaClearance - 6000 * Math.cos(Math.PI / 6), 'bord des pétales'); near(Math.hypot(rim[1], rim[2]), 8400, 'rayon des pétales');
  });
});
