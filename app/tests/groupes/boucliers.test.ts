// Groupe « boucliers » : glace, bouclier d'eau, télescopes, radars.
import { describe, expect, it } from 'vitest';
import type { ArkState } from '../../src/app/contracts.ts';
import { toPolar, type Ark } from '../../src/model/index.ts';
import { unrolledCone } from '../../src/model/ice-benches.ts';
import { InstanceWriter } from '../../src/model/mesh.ts';
import { ark, measure, near, wider } from '../outils.ts';

const state = wider.stateAt(0), m = (id: string) => measure(id, state, wider);
const part = (id: string, from: Ark = ark) => from.parts.find((p) => p.id === id)!;
const iceAt = (ice: number, flip = 0): ArkState => ({ ...ark.stateAt(0), ice, flip });

describe('une cote modifiée', () => {
  it('déplace le bouclier d\'eau et la glace', () => {
    near(m('rear-cone').maxX, -5500 - wider.geometry.size.corollaClearance, 'bouclier d\'eau'); near(m('ice-shield').maxR, 5400, 'glace'); near(m('ice-shield').minX, 1900 + wider.geometry.size.iceClearance, 'glace dans le creux');
  });
  it('garde un télescope, un radar et un câble de chaque cercle par secteur de symétrie', () => {
    const other = ark.withParameters({ 'arche.symetrie': 10 }), s = other.stateAt(0);
    expect(['telescopes', 'telescope-frames', 'radars', 'radar-frames'].map((id) => part(id, other).placement(s).count)).toEqual([10, 10, 10, 10]);
    expect(part('ice-stays', other).placement(s).count % 10).toBe(0);
  });
  it('retaille les gradins quand les hexagones changent de largeur', () => {
    const fewer = ark.withParameters({ 'petale.largeur_hexagone': 500 }), count = (a: Ark): number => part('ice-benches', a).shape(a.stateAt(0), 'haut')[2].mesh.triangleCount;
    expect(count(fewer) / count(ark)).toBeCloseTo((370 / 500) ** 2, 0);
  });
});

describe('la glace', () => {
  it('porte en uv la place de chaque point : le découpage ne glisse pas quand la face recule', () => {
    for (const s of [iceAt(0), iceAt(0.4), iceAt(0.9), iceAt(0.9, 0.86)]) {
      const { positions: p, normals: n, uvs, vertexCount } = part('ice-shield').shape(s, 'haut')[0].mesh;
      let worst = 0;
      for (let k = 0; k < vertexCount; k++) if (Math.abs(n[3 * k]) > 0.5) worst = Math.max(worst, Math.abs(uvs[2 * k] - p[3 * k + 1]), Math.abs(uvs[2 * k + 1] - p[3 * k + 2]));
      expect(worst).toBe(0);
    }
  });
  it('ne refait pas ses gradins ni ses miroirs pendant la fonte : ils se déplacent', () => {
    for (const id of ['ice-benches', 'telescopes', 'radars', 'telescope-frames', 'radar-frames', 'ice-stays', 'ice-rails']) expect(part(id).dependsOn.shape, id).toEqual([]);
    for (const ice of [0, 0.3, 0.8]) near(part('ice-benches').placement(iceAt(ice)).anchors[0], part('ice-shield').shape(iceAt(ice), 'haut')[0].mesh.bounds.max[0], 'gradins sur la face');
  });
  it('garde ses gradins dans la face, hors du passage du mât', () => {
    const { positions, vertexCount } = part('ice-benches').shape(iceAt(0), 'haut')[0].mesh, radii = Array.from({ length: vertexCount }, (_, k) => Math.hypot(positions[3 * k + 1], positions[3 * k + 2]));
    expect(Math.min(...radii)).toBeGreaterThan(ark.ice.bore); expect(Math.max(...radii)).toBeLessThan(ark.ice.frontRadius(ark.ice.outside));
  });
  it('pose ses mains courantes autour de l\'œil, sur un gradin, et nulle part ailleurs', () => {
    const rails = part('ice-rails'), out = (eye: readonly number[]): InstanceWriter => rails.placement(iceAt(0), undefined, eye) as InstanceWriter, face = part('ice-benches').placement(iceAt(0)).anchors[0];
    const near_ = out([face + 20, 3330, 150]);
    expect(near_.count).toBeGreaterThan(0); expect(near_.full).toBe(false);
    for (let i = 0; i < near_.count; i++) expect(near_.anchors[3 * i] - face).toBeGreaterThan(0);
    expect(out([face + 5000, 3330, 150]).count).toBe(0);
  });
});

describe('le flanc et le bord de la glace', () => {
  it('referme son pavage autour du cône : le premier et le dernier bord de la feuille se superposent par un sixième de tour', () => {
    const { positions: p, normals: n, uvs, vertexCount } = part('ice-shield').shape(iceAt(0), 'haut')[0].mesh, { width } = ark.materials.ice.pattern as unknown as { width: number }, slope = (ark.ice.base - ark.ice.frontRadius(ark.ice.outside)) / ark.ice.outside;
    const sheet = unrolledCone(slope / Math.hypot(1, slope), ark.ice.base, width)!;
    expect(Number.isInteger(Math.round(6e9 * sheet.turn) / 1e9)).toBe(true);
    let seen = 0;
    for (let k = 0; k < vertexCount; k++) if (Math.abs(n[3 * k]) > 0.01 && Math.abs(n[3 * k]) < 0.5) {
      const far = Math.hypot(uvs[2 * k], uvs[2 * k + 1] + sheet.origin);
      near(far / sheet.reach, Math.hypot(p[3 * k + 1], p[3 * k + 2]), 'distance à la pointe', 0.01); seen++;
    }
    expect(seen).toBeGreaterThan(100);
  });
  it('taille la couronne que le bord découvre en reculant, sans jamais en dépasser', () => {
    const crowns = ark.parts.filter((q) => q.id.startsWith('ice-benches')), shown = (ice: number) => crowns.filter((q) => q.placement(iceAt(ice)).count);
    expect(shown(0).length).toBe(1); expect(shown(0.85).length).toBeGreaterThan(1);
    for (const ice of [0, 0.2, 0.5, 0.85]) {
      const rim = ark.ice.frontRadius(ark.ice.shape(ark.ice.mass * (1 - ice)).thickness);
      for (const q of shown(ice)) { const { positions: p, vertexCount } = q.shape(iceAt(ice), 'haut')[0].mesh; for (let k = 0; k < vertexCount; k++) expect(Math.hypot(p[3 * k + 1], p[3 * k + 2])).toBeLessThan(rim); }
    }
  });
});

describe('les haubans de proue', () => {
  const stays = part('ice-stays').placement(iceAt(0)), sphere = ark.geometry.size;
  it('partent de la sphère des métaux, sans toucher le bout du mât', () => {
    for (let i = 0; i < stays.count; i++) expect(toPolar([stays.anchors[3 * i], stays.anchors[3 * i + 1], stays.anchors[3 * i + 2]]).x).toBeLessThan(sphere.sphereX);
  });
  it('sont répartis sur la face, le premier cercle au bord', () => {
    const radii = [...new Set(Array.from({ length: stays.count }, (_, i) => Math.round(Math.hypot(stays.anchors[3 * i + 1], stays.anchors[3 * i + 2]))))].sort((a, b) => b - a);
    expect(radii.length).toBe(6); near(radii[0], ark.ice.frontRadius(ark.ice.outside), 'bord', 5);
  });
});

describe('le bouclier d\'eau', () => {
  it('est fendu au droit de chaque vide entre deux pétales, de son bout libre jusqu\'au dernier brin qui le croise', () => {
    const { positions: p, vertexCount } = part('rear-cone').shape(ark.stateAt(0), 'haut')[0].mesh, tip = ark.geometry.size.coneRadius;
    const aside = (r: number): number => { let best = Infinity; for (let k = 0; k < vertexCount; k++) if (Math.abs(Math.hypot(p[3 * k + 1], p[3 * k + 2]) - r) < 1 && p[3 * k + 1] < 0) best = Math.min(best, Math.abs(p[3 * k + 2])); return best; };
    near(aside(tip), 5, 'demi-largeur de la fente au bout libre', 0.1);
    near(aside(ark.geometry.size.corollaRadius), 0, 'pas de fente à l\'attache', 0.1);
  });
  it('garde ses fentes et son bord libre en place quand il se vide', () => {
    const free = (flip: number): number => part('rear-cone').shape(iceAt(0.9, flip), 'haut')[0].mesh.bounds.min[0];
    near(free(0.04), free(0), 'bord libre');
    expect(part('water-shield-ribs').placement(iceAt(0.9, 0.04)).count).toBe(part('water-shield-ribs').placement(iceAt(0.9)).count);
  });
});

describe('les miroirs', () => {
  it('n\'émettent pas de lumière', () => { for (const id of ['telescope-mirror', 'radar-mirror', 'shield-mirror']) expect(ark.materials[id].emissive, id).toBe(0); });
});
