// Mécanismes du détail, sans le moteur : portée, niveaux, pièces suiveuses, calage sur une période, vues de contrôle, motifs déclarés.
import { describe, expect, it } from 'vitest';
import type { MeshLevel } from '../src/app/contracts.ts';
import { eyeLongitude, InstanceWriter, latticeU, latticeV, nearestInLattice, polarPoint, reliefShare, snapToPeriod, type Lattice } from '../src/model/index.ts';
import { joinLevels, pickLevel, withinReach } from '../src/render/levels.ts';
import { SAMPLES, sampleParts } from '../src/render/dev/samples.ts';
import { CLOSE_UPS, closeUpView, DEV_VIEWS, DISTANCES, type DistanceName } from '../src/render/dev/views/index.ts';
import { PATTERNS } from '../src/render/materials/patterns/index.ts';
import { ark, placedVertices, wider } from './outils.ts';

const samples = sampleParts(ark), sample = (id: string) => samples.find((p) => p.id === id)!, start = ark.stateAt(0);
const { hysteresis } = ark.data.content.representation.details;

describe('portée et niveaux', () => {
  it('donne à un détail la distance où il mesure un pixel et demi de l\'image de référence', () => {
    const pixel = 2 * Math.tan(Math.PI / 8) / 2160, pixels = 1 / ark.detailReach(1) / pixel;
    expect(pixels).toBeGreaterThan(1.4); expect(pixels).toBeLessThanOrEqual(1.5);
    expect(sample('essai-portee').reach).toBe(ark.detailReach(SAMPLES.reach.smallest));
  });
  it('ne clignote pas au seuil', () => {
    let near = false, changes = 0;
    for (let k = 0; k < 100; k++) { const next = withinReach(180 * (1 + (k % 2 ? 1 : -1) * hysteresis / 2), 180, near, hysteresis); if (next !== near) changes++; near = next; }
    expect(changes).toBe(1);
  });
  it('choisit le niveau de la distance, saute les intermédiaires, et garde une marge', () => {
    const levels = sample('essai-niveaux').shape(start, 'haut'), [, b, c] = levels.map((l) => l.from), pick = (from: number, d: number): number => pickLevel(levels, from, d, hysteresis);
    expect(levels.map((l) => l.mesh.triangleCount)).toEqual(SAMPLES.levels.cells.map((n) => 2 * n * n));
    expect([pick(0, 0), pick(0, b), pick(0, b * (1 + 2 * hysteresis)), pick(1, b), pick(1, b * 0.99), pick(0, c * 2), pick(2, c), pick(2, 0)]).toEqual([0, 0, 1, 1, 0, 2, 2, 0]);
  });
  it('met les niveaux bout à bout, et récrit les mêmes tableaux quand rien ne change de taille', () => {
    const levels: readonly MeshLevel[] = sample('essai-niveaux').shape(start, 'haut'), joined = joinLevels(levels);
    expect(joined.starts).toEqual([0, 96, 120]);
    levels.forEach(({ mesh }, k) => mesh.indices.forEach((v, i) => {
      const at = 3 * joined.indices[joined.starts[k] + i];
      expect([...joined.positions.subarray(at, at + 3)]).toEqual([...mesh.positions.subarray(3 * v, 3 * v + 3)]);
    }));
    const again = joinLevels(levels, joined);
    expect([again.positions === joined.positions, again.normals === joined.normals, again.uvs === joined.uvs, again.indices === joined.indices]).toEqual([true, true, true, true]);
    const indices = [...joined.indices], turned = levels.map(({ mesh, from }) => ({ from, mesh: { ...mesh, indices: mesh.indices.slice().reverse() } }));
    expect(joinLevels(turned, joined).indices).not.toBe(joined.indices);
    expect([...joined.indices]).toEqual(indices);
  });
});

describe('pièces suiveuses', () => {
  it('cale une position sur la période, en phase, sans sortir des bornes', () => {
    expect([snapToPeriod(12, 5), snapToPeriod(13, 5), snapToPeriod(-12, 5), snapToPeriod(12, 5, 1)]).toEqual([10, 15, -10, 11]);
    expect([snapToPeriod(99, 5, 1, -20, 20), snapToPeriod(-99, 5, 1, -20, 20)]).toEqual([16, -19]);
  });
  it('annule un relief au bord du morceau, sans cassure', () => {
    expect([reliefShare(0, 10, 20), reliefShare(-10, 10, 20), reliefShare(15, 10, 20), reliefShare(20, 10, 20), reliefShare(-30, 10, 20)]).toEqual([1, 1, 0.5, 0, 0]);
    expect(1 - reliefShare(10.01, 10, 20)).toBeLessThan(1e-5); expect(reliefShare(19.99, 10, 20)).toBeLessThan(1e-5);
  });
  const near = (lattice: Lattice, u: number, v: number, radius: number, most = 64): string[] => {
    const out = new Int32Array(2 * most), n = nearestInLattice(lattice, u, v, radius, out, new Float64Array(most));
    return Array.from({ length: n }, (_, k) => `${out[2 * k]},${out[2 * k + 1]}`).sort();
  };
  it('trouve les voisins dans une grille, droite ou en nid d\'abeilles', () => {
    for (const stagger of [0, 0.5]) {
      const grid: Lattice = { originU: -3, originV: 2, stepU: 1.5, stepV: 1.3, stagger, columns: 20, rows: 12 };
      for (const [u, v] of [[0, 5], [-4, 2], [25, 16], [11.1, 9.7]]) {
        const expected: [string, number][] = [];
        for (let c = 0; c < 20; c++) for (let r = 0; r < 12; r++) { const d = Math.hypot(latticeU(grid, c, r) - u, latticeV(grid, r) - v); if (d <= 4) expected.push([`${c},${r}`, d]); }
        expect(near(grid, u, v, 4)).toEqual(expected.map(([name]) => name).sort());
        // Trop peu de place : les plus proches.
        expect(near(grid, u, v, 4, 5)).toEqual(expected.sort((a, b) => a[1] - b[1]).slice(0, 5).map(([name]) => name).sort());
      }
    }
  });
  it('fait le tour de l\'axe sans compter deux fois la même colonne', () => {
    const grid: Lattice = { originU: 0, originV: 0, stepU: 30, stepV: 10, columns: 12, rows: 1, around: true };
    expect(near(grid, -20, 0, 45)).toEqual(['0,0', '10,0', '11,0']);
    expect(near(grid, 355, 0, 40)).toEqual(['0,0', '1,0', '11,0']);
    expect(near(grid, 0, 0, 1000)).toHaveLength(12);
  });
  it('n\'a aucun exemplaire sans œil, et récrit les mêmes tableaux avec lui', () => {
    const part = sample('essai-rangee'), empty = part.placement(start), first = part.placement(start, empty, [0, 0, 41]);
    expect([part.follows?.step, empty.ids.length]).toEqual([0.5, 3]);
    expect(first).toBe(empty);
    expect([first.count, ...first.anchors.filter((_, k) => k % 3 === 2)]).toEqual([3, 30, 40, 50]);
  });
  it('pose un exemplaire autour de l\'axe, tourné comme le reste de l\'arche', () => {
    const eye = polarPoint(SAMPLES.ring.x, SAMPLES.ring.r + 10, 63.04), points = placedVertices(sample('essai-anneau'), start, 'haut', eye);
    expect(eyeLongitude(eye)).toBeCloseTo(63.04, 9);
    const { anchors, quaternions: q } = sample('essai-anneau').placement(start, undefined, eye), middle = polarPoint(SAMPLES.ring.x, SAMPLES.ring.r, 63);
    middle.forEach((v, k) => expect(anchors[3 + k]).toBeCloseTo(v, 6));
    expect(Math.hypot(q[4], q[5], q[6], q[7])).toBeCloseTo(1, 12);
    // Un carré tangent au cylindre : ses coins en sont à peine plus loin que son milieu.
    for (const { r } of points) expect(r - SAMPLES.ring.r).toBeLessThan(0.001);
  });
  it('ne déborde pas de sa place', () => {
    const out = new InstanceWriter(2, 'x');
    for (let k = 0; k < 5; k++) out.add(k, 0, 0);
    expect([out.count, out.full, out.anchors[3]]).toEqual([2, true, 1]);
  });
});

describe('vues de contrôle', () => {
  it.each(Object.entries(CLOSE_UPS))('%s : la caméra est à la bonne distance, hors de toute paroi, quelle que soit la taille de l\'arche', (_, entry) => {
    for (const from of [ark, wider]) {
      expect(from.parts.some((p) => p.id === entry.part), entry.part).toBe(true);
      for (const distance of entry.distances ?? Object.keys(DISTANCES) as DistanceName[]) {
        const { pose, state } = closeUpView(from, entry, distance); // corps à 0° : les deux référentiels coïncident
        expect(Math.hypot(...pose.position.map((v, k) => v - pose.target[k]))).toBeCloseTo(DISTANCES[distance], 3);
        if (!state.opening.width) expect(from.region(pose.position), distance).not.toBe('wall');
      }
    }
  });
  it('se résolvent toutes', () => { for (const [name, { view, state }] of Object.entries(DEV_VIEWS)) expect(ark.resolveView(view, typeof state === 'function' ? state(ark) : ark.resolveState(state)).position.every(Number.isFinite), name).toBe(true); });
});

describe('motifs', () => {
  it('ont chacun leur nom, et des réglages déclarés une fois', () => {
    for (const key of ['type', 'label'] as const) expect(new Set(PATTERNS.map((p) => p[key])).size).toBe(PATTERNS.length);
    for (const { type, fields } of PATTERNS) expect(new Set(Object.values(fields).map((f) => f.name)).size, type).toBe(Object.keys(fields).length);
  });
  it('suivent l\'arche : un nombre entier de torons, quelle que soit sa taille', () => {
    for (const from of [ark, wider]) {
      const axial = from.materials['hull'].pattern!['period'] as number, around = from.materials['hull-cap'].pattern!['period'] as number, strand = from.parameters.number('toron.diametre'), { halfLength, radius } = from.geometry.size;
      for (const [period, extent] of [[axial, 2 * halfLength], [around, 2 * Math.PI * radius]]) { expect(Math.abs(extent / period - Math.round(extent / period))).toBeLessThan(1e-6); expect(Math.abs(period - strand)).toBeLessThan(0.01); }
    }
  });
});
