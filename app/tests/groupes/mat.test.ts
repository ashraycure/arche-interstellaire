// Groupe « mat » : mât, palier, brides, sphère des métaux.
import { describe, expect, it } from 'vitest';
import type { Vec3 } from '../../src/app/contracts.ts';
import type { Ark } from '../../src/model/index.ts';
import { ark, measure, near, partOf, placedVertices, wider } from '../outils.ts';

const start = ark.stateAt(0), n = (id: string): number => ark.parameters.number(id);
const count = (id: string, from: Ark = ark): number => partOf(id, from).placement(from.stateAt(0)).count;
/** Bouts d'un câble : exemplaire du cylindre de longueur 1 le long de X. */
function ends(id: string, k: number, from: Ark = ark): readonly [Vec3, Vec3] {
  const { anchors, quaternions: q, scales } = partOf(id, from).placement(from.stateAt(0)), [x, y, z, w] = q.subarray(4 * k, 4 * k + 4), a: Vec3 = [anchors[3 * k], anchors[3 * k + 1], anchors[3 * k + 2]], l = scales[3 * k];
  return [a, [a[0] + l * (1 - 2 * (y * y + z * z)), a[1] + l * 2 * (x * y + z * w), a[2] + l * 2 * (x * z - y * w)]];
}
const r = ([, y, z]: Vec3): number => Math.hypot(y, z);

describe('mât', () => {
  const middle = ark.geometry.size.mastLength / 2;
  it('a douze tubes de 30 m par fuseau, à 190 m de l\'axe au renflement', () => {
    const m = measure('mast', start), points = m.points.filter((p) => p.instance === 'bow-0' && Math.abs(p.x - middle) < 1);
    expect(count('mast')).toBe(2 * n('mat.nombre_poutres'));
    near(Math.max(...points.map((p) => p.r)) - Math.min(...points.map((p) => p.r)), n('mat.diametre_poutre'), 'diamètre', 0.1);
  });
  it('s\'amincit au palier et à la pointe, sans se percer lui-même', () => {
    const m = measure('mast', start);
    near(m.outerAt(0), 0.52 * n('palier.diametre') / 2, 'dans le palier', 0.05);
    near(m.outerAt(n('mat.longueur_fuseau')), n('mat.diametre_poutre') / 2, 'à la pointe', 0.05);
  });
  it('porte un rang de colliers de plus que la documentation, au pied de chaque pointe', () => {
    expect(count('mast-collars')).toBe(2 * n('mat.nombre_colliers') * n('mat.nombre_poutres'));
    expect(count('mast-tip-collars')).toBe(2 * n('mat.nombre_poutres'));
    const { minX } = measure('mast-tip-collars', start);
    expect(minX).toBeLessThan(n('arche.position_cone_arriere'));
  });
  it('montre ses câbles un par un près de la caméra, et seulement là', () => {
    const ropes = partOf('mast-ropes'), at = (eye: Vec3): number => ropes.placement(start, undefined, eye).count, x = middle;
    expect(at([x, -260, 0]) % (n('mat.nombre_poutres') * 18)).toBe(0);
    expect(at([x, -260, 0])).toBeGreaterThan(0);
    expect(at([x, -6000, 0])).toBe(0);
    // Jamais plus d'exemplaires que de place, d'un bout à l'autre du mât.
    for (let eye = -13000; eye < 13000; eye += 97) expect(at([eye, 0, 0])).toBeLessThan(ropes.placement(start).ids.length);
  });
});

describe('palier', () => {
  it('fait tourner avec le corps les disques, les bagues, les câbles et les brides, et non le disque du mât', () => {
    for (const id of ['bearing-rotors', 'bearing-rings', 'bearing-ties', 'wall-bridles', 'bridle-plates']) expect(partOf(id).frame, id).toBe('body');
    for (const id of ['mast', 'bearing', 'metal-sphere']) expect(partOf(id).frame, id).toBe('fixed');
  });
  it('a ses cotes', () => {
    near(measure('bearing', start).maxR, n('palier.diametre') / 2, 'rayon', 0.05);
    const rings = measure('bearing-rings', start), half = (rings.maxR + rings.minR) / 2;
    near(half, n('palier.diametre_bagues') / 2, 'bagues', 0.05);
    near((rings.maxX + rings.minX) / 2, n('arche.position_palier'), 'milieu', 0.05);
    near(rings.maxX - rings.minX - (rings.maxR - rings.minR), n('palier.ecart_bagues'), 'écart', 0.05);
  });
  it('laisse un jour entre ce qui tourne et ce qui est fixe', () => {
    const rotors = measure('bearing-rotors', start), mast = placedVertices(partOf('mast'), start).filter((p) => Math.abs(p.x) < rotors.maxX);
    // Les disques tournants entourent le pied du mât.
    expect(rotors.minR).toBeGreaterThan(Math.max(...mast.map((p) => p.r)) + 0.3);
  });
  it('passe la poussée sans interruption : disques, bagues, anneaux, paroi', () => {
    const cage = n('cage_ecureuil.rayon'), cables = count('bearing-ties');
    expect(cables).toBe(2 * 2 * n('cage_ecureuil.nombre_tiges') * n('redondance.exemplaires'));
    for (let k = 0; k < cables; k += 2) {
      const [foot, crest] = ends('bearing-ties', k), [next, end] = ends('bearing-ties', k + 1);
      // En X : chaque câble part d'un côté du palier et finit de l'autre.
      expect(foot[0] * end[0]).toBeLessThan(0);
      for (const axis of [0, 1, 2]) near(crest[axis], next[axis], 'à la bague', 1e-3);
      near(Math.abs(crest[0]), n('palier.ecart_bagues') / 2, 'bague', 1e-3);
      near(r(end), cage, 'anneau de la cage', 8);
    }
    const bridles = measure('wall-bridles', start);
    expect(bridles.minR).toBeLessThan(cage + 4);
    expect(bridles.maxR).toBeGreaterThan(n('corps.rayon_col'));
  });
  it('garde les brides hors du Moyeu, et dans le tunnel', () => {
    const { points } = measure('wall-bridles', start), x = points.map((p) => Math.abs(p.x));
    expect(Math.min(...x)).toBeGreaterThan(n('moyeu.longueur') / 2);
    expect(Math.max(...x)).toBeLessThan(n('corps.longueur_col') / 2);
  });
  it('tient sa charge : les câbles d\'un côté portent la poussée à la contrainte de la documentation', () => {
    const { radius } = partOf('bearing-ties').thin!, section = Math.PI * radius ** 2 * n('cage_ecureuil.nombre_tiges') * n('redondance.exemplaires'), stress = n('proxima.poussee_a1') / section;
    expect(stress).toBeLessThan(n('cables.contrainte'));
    expect(stress).toBeGreaterThan(n('cables.contrainte') * 0.8);
  });
});

describe('sphère des métaux', () => {
  it('a le rayon de la documentation, et son fût va jusqu\'à la boule de la pointe', () => {
    const sphere = measure('metal-sphere', start), mount = measure('metal-mount', start), node = measure('mast-nodes', start);
    near(sphere.maxX - sphere.minX, 2 * n('proue.sphere_rayon'), 'diamètre', 1);
    expect(sphere.maxR).toBeLessThan(n('proue.sphere_rayon') + 0.01);
    expect(mount.minX).toBeLessThan(node.maxX);
  });
});

describe('une cote modifiée', () => {
  const state = wider.stateAt(0), m = (id: string) => measure(id, state, wider);
  it('garde la pointe du mât à la même distance du corps', () => {
    near(m('mast').maxX, 12900, 'mât');
    const { minX, maxX } = m('metal-sphere');
    near((minX + maxX) / 2, 13000, 'sphère');
  });
  it('change le nombre de tubes, de colliers et de segments avec l\'ordre de symétrie', () => {
    const other = ark.withParameters({ 'arche.symetrie': 10 });
    expect([count('mast', other), count('mast-tip-collars', other), count('mast-bands', other)]).toEqual([20, 20, 240]);
    expect(other.parameters.number('palier.segments')).toBe(10);
  });
});
