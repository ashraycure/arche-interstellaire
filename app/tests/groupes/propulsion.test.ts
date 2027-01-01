// Groupe « propulsion » : corolle, moteurs, haubans, jets.
import { describe, expect, it } from 'vitest';
import type { ArkState, Vec3 } from '../../src/app/contracts.ts';
import { engineLayout, petalPaving, type PetalField } from '../../src/model/petal-paving.ts';
import { addScaled } from '../../src/model/math.ts';
import { ark, near, partOf, wider } from '../outils.ts';

const start = ark.stateAt(0);

describe('une cote modifiée', () => {
  it('déplace les pétales avec le bord du corps', () => {
    const rim = wider.namedPoint('bord_petale', wider.stateAt(0)).position;
    near(rim[0], -5500 - wider.geometry.size.corollaClearance - 6000 * Math.cos(Math.PI / 6), 'bord des pétales'); near(Math.hypot(rim[1], rim[2]), 8400, 'rayon des pétales');
  });
  it('donne un faisceau de haubans par vide, attaché aux pétales, quel que soit leur nombre', () => {
    for (const count of [9, 11, 13, 16]) {
      const other = ark.withParameters({ 'arche.symetrie': count }), state = other.stateAt(0);
      expect(partOf('petal-slab', other).placement(state).count).toBe(count);
      expect(partOf('corolla-stays', other).placement(state).count).toBe(count * 4 * 3);
      expect(partOf('petal-links', other).placement(state).count).toBe(count * 4 * 2);
      // Le premier vide est à la longitude 0 : convention partagée avec les fentes du bouclier d'eau.
      expect(other.flip.petalLongitude(0)).toBeCloseTo(180 / count, 9);
    }
  });
});

describe('pavage d\'un pétale', () => {
  const field: PetalField = { length: 6000, inner: 895, outer: 1950, start: (x) => 20 + x * x / 8000, margin: 10 };
  it('loge toujours le compte demandé, en hexagones entiers et distincts', () => {
    for (const shape of [field, { ...field, outer: 2400 }, { ...field, length: 2000 }, { ...field, outer: 895 }, { ...field, inner: 1950 }]) for (const count of [1, 2, 37, 143, 144, 145, 311]) {
      const { width, centers } = petalPaving(count, shape), corner = width / Math.sqrt(3), side = (y: number): number => shape.inner + (shape.outer - shape.inner) * y / shape.length;
      expect(centers.length, `${count}`).toBe(count);
      for (const [x, y] of centers) for (let k = 0; k < 6; k++) {
        const px = x + corner * Math.cos(k * Math.PI / 3), py = y + corner * Math.sin(k * Math.PI / 3);
        expect(py >= shape.start(Math.abs(px)) - 1e-6 && py <= shape.length + 1e-6 && Math.abs(px) <= side(py) + 1e-6, `${count} : ${px}, ${py}`).toBe(true);
      }
      for (const [k, a] of centers.entries()) for (const b of centers.slice(k + 1)) expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(width - 1e-6);
    }
  });
  it('s\'arrête même sur un pétale où rien ne tient', () => expect(petalPaving(144, { ...field, start: () => 7000 }).centers.length).toBe(0));
  it('range exactement le nombre de moteurs demandé, à un pas les uns des autres', () => {
    for (let count = 1; count <= 100; count++) {
      const { sites, runs } = engineLayout(count);
      expect(sites.length).toBe(count); expect(runs.reduce((sum, r) => sum + r.count, 0)).toBe(count);
      for (const [k, a] of sites.entries()) for (const b of sites.slice(k + 1)) expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeGreaterThan(1 - 1e-9);
    }
    // Cinquante-quatre : ni centre, ni coins.
    expect(engineLayout(54).sites.some(([x, y]) => Math.hypot(x, y) < 0.5 || Math.hypot(x, y) > 3.9)).toBe(false);
  });
});

describe('pièces suiveuses', () => {
  const at = (height: number, state: ArkState = start): Vec3 => { const f = ark.namedPoint('milieu_petale', state); return addScaled(f.position, f.Z, height) as Vec3; };
  it('place les puits près de l\'œil, du côté des moteurs seulement, et leurs culots au dos', () => {
    const count = (id: string, height: number): number => partOf(id).placement(start, undefined, at(height)).count;
    expect(count('engine-wells', 50)).toBeGreaterThan(50); expect(count('engine-bases', 50)).toBe(0);
    expect(count('engine-wells', -150)).toBe(0); expect(count('engine-bases', -150)).toBeGreaterThan(20);
    expect(count('engine-wells', 1000)).toBe(0);
    expect(partOf('engine-wells').placement(start, undefined, at(0)).ids.length).toBeGreaterThan(count('engine-wells', 0));
  });
  it('allonge les jets avec le débit, et n\'en montre aucun pendant le passage de la corolle', () => {
    const jet = (state: ArkState, from = ark) => partOf('jets', from).placement(state, undefined, at(0)), a2 = ark.voyageState('a2'), b = ark.voyageState('b'), a3 = ark.voyageState('a3'), long = jet(start).scales[0];
    near(long, 20000, 'jet du départ');
    expect(jet(a2).scales[0] / long).toBeCloseTo(Math.cbrt(10.5 / 27), 1); expect(jet(b).scales[0] / long).toBeCloseTo(Math.cbrt(2.2 / 27), 2); expect(jet(a3).scales[0] / long).toBeCloseTo(Math.cbrt(0.9 / 27), 2);
    expect(jet({ ...b, flip: 0.5 }).count).toBe(0);
    expect(jet(a2, ark.withParameters({ 'moteur.debit_a2_debut': 5250 })).scales[0]).toBeLessThan(jet(a2).scales[0]);
  });
});
