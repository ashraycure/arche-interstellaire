// Maillages et exemplaires : sens des faces, normales, indices, bornes, déterminisme, dépendances déclarées, budget.
import { describe, expect, it } from 'vitest';
import type { ArkState, Mesh, Part, StateVariable } from '../src/app/contracts.ts';
import { createArk, partChanges } from '../src/model/index.ts';
import { ark, crossings, dataset, measure, partOf, placedTriangles, radiusWithin } from './outils.ts';

/** Œil donné aux pièces suiveuses : au ras de la coque. */
const EYE = [10, -ark.geometry.size.radius - 10, 0] as const;
/** Et d'autres, d'où les pièces suiveuses de la corolle se montrent : devant et derrière un pétale. */
const EYES = [EYE, ...[50, -150].map((away) => { const { position, Z } = ark.namedPoint('milieu_petale', ark.stateAt(0)); return position.map((v, k) => v + away * Z[k]); })];
const open = { longitude: -60, width: 60 };
const states: [string, ArkState][] = [
  ['départ', ark.stateAt(0)], ['ouvert', { ...ark.stateAt(0), opening: open }], ['début de A2', ark.voyageState('a2')], ['creux en partie vidé', ark.stateAt(330)],
  ...[0.05, 0.3, 0.5, 0.65, 0.75, 0.85, 0.97].map((flip): [string, ArkState] => [`bascule ${flip}`, { ...ark.voyageState('b'), flip }]),
  ['freinage', ark.voyageState('a3')], ['arrivée', ark.stateAt(2000)],
];

function meshFaults(mesh: Mesh): string[] {
  const faults: string[] = [], { positions: p, normals: n, indices } = mesh;
  for (const key of ['positions', 'normals', 'uvs', 'colors'] as const) if (mesh[key] && !mesh[key].every(Number.isFinite)) faults.push(`${key} non finies`);
  if (n.length !== p.length || mesh.uvs.length !== 2 * mesh.vertexCount || p.length !== 3 * mesh.vertexCount || indices.length !== 3 * mesh.triangleCount) faults.push('tailles de tableaux');
  if (!indices.every((i) => i < mesh.vertexCount)) faults.push('indice hors bornes');
  let length = 0, against = 0;
  for (let i = 0; i < n.length; i += 3) if (Math.abs(Math.hypot(n[i], n[i + 1], n[i + 2]) - 1) > 1e-3) length++;
  for (let k = 0; k < indices.length; k += 3) {
    const [a, b, c] = [3 * indices[k], 3 * indices[k + 1], 3 * indices[k + 2]], u = [0, 1, 2].map((i) => p[b + i] - p[a + i]), v = [0, 1, 2].map((i) => p[c + i] - p[a + i]);
    const face = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if ([0, 1, 2].reduce((s, i) => s + face[i] * (n[a + i] + n[b + i] + n[c + i]), 0) < -1e-9) against++;
  }
  if (length) faults.push(`${length} normales non unitaires`);
  if (against) faults.push(`${against} triangles à l'envers`);
  return faults;
}

describe.each(states)('%s', (_, state) => {
  it('a des maillages et des exemplaires sains, à tous les niveaux de qualité', () => {
    const faults: string[] = [];
    for (const part of ark.parts) {
      for (const level of ['bas', 'moyen', 'haut'] as const) for (const { mesh } of part.shape(state, level)) faults.push(...meshFaults(mesh).map((f) => `${part.id}, ${level} : ${f}`));
      const i = part.placement(state, undefined, EYE), room = part.follows ? i.ids.length : i.count;
      if (i.ids.length !== room || i.count > room || new Set(i.ids).size !== room) faults.push(`${part.id} : noms d'exemplaires`);
      if (i.anchors.length !== 3 * room || i.quaternions.length !== 4 * room || i.scales.length !== 3 * room) faults.push(`${part.id} : tailles`);
      if (![i.anchors, i.quaternions, i.scales].every((a) => a.every(Number.isFinite))) faults.push(`${part.id} : exemplaires non finis`);
      for (let k = 0; k < i.count; k++) if (Math.abs(Math.hypot(...i.quaternions.subarray(4 * k, 4 * k + 4)) - 1) > 1e-9) faults.push(`${part.id} : quaternion ${k}`);
    }
    expect(faults).toEqual([]);
  });
});

const snapshot = (part: Part, state: ArkState): string => {
  const placed = EYES.map((eye) => part.placement(state, undefined, eye));
  return JSON.stringify([...part.shape(state, 'bas').flatMap(({ mesh }) => [mesh.positions, mesh.normals, mesh.indices]), ...placed.flatMap((i) => [i.anchors, i.quaternions, i.scales])].map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64')));
};

it('est déterministe : deux arches, mêmes octets', () => {
  const other = createArk(dataset), state = { ...ark.voyageState('b'), flip: 0.5, opening: open };
  for (const part of ark.parts) expect(snapshot(partOf(part.id, other), state) === snapshot(part, state), part.id).toBe(true);
});

describe('dépendances déclarées', () => {
  const base: ArkState = { ...ark.stateAt(100), opening: open }, moved: Partial<Record<StateVariable, ArkState>> = {
    date: { ...base, date: 900 }, destination: { ...base, destination: 'proxima' }, ice: { ...base, ice: 0.9 }, flip: { ...base, flip: 0.9 }, engines: { ...base, engines: 0 },
    nakedEye: { ...base, nakedEye: 1 }, growth: { ...base, growth: 0.5 }, opening: { ...base, opening: { longitude: 20, width: 90 } }, exploded: { ...base, exploded: 1 }, hour: { ...base, hour: 3 }, rotation: { ...base, rotation: 77 },
  };
  const melted: ArkState = { ...ark.stateAt(0), ice: 0.85, opening: open };
  it.each(Object.entries(moved) as [StateVariable, ArkState][])('%s ne change que les pièces qui le disent', (variable, state) => {
    for (const part of ark.parts) {
      const declared = part.dependsOn.shape.includes(variable) || part.dependsOn.placement.includes(variable);
      // Glace presque fondue aussi : sa face s'élargit en fondant, et ses couronnes extérieures n'existent qu'alors.
      const changed = [base, melted].some((from) => snapshot(part, { ...from, [variable]: state[variable] }) !== snapshot(part, from));
      expect(changed, `${part.id} selon ${variable}`).toBe(declared);
    }
  });
  it('partChanges nomme les pièces à reprendre', () => {
    const ids = (next: ArkState, key: 'shape' | 'placement' | 'material'): string[] => partChanges(ark.parts, base, next).filter((c) => c[key]).map((c) => c.part.id).sort();
    expect(partChanges(ark.parts, null, base).length).toBe(ark.parts.length);
    expect(partChanges(ark.parts, base, { ...base, rotation: 12, date: 101 })).toEqual([]);
    expect(ids(moved.ice!, 'shape')).toEqual(['ice-shield']);
    expect(ids(moved.engines!, 'material')).toEqual(['engine-bases', 'engine-wells', 'jets', 'petal-cells']);
    expect(ids(moved.opening!, 'placement')).toEqual(ark.parts.map((p) => p.id).filter((id) => /-slices$|^block-/.test(id)).sort());
  });
  it('seules des pièces du corps sont coupées', () => expect(ark.parts.filter((p) => p.cut && p.frame !== 'body')).toEqual([]));
});

describe('secteur ouvert', () => {
  it('ferme la coupe par deux tranches placées à ses bords, tournées vers l\'ouverture', () => {
    const state = { ...ark.stateAt(0), opening: open }, slices = partOf('hull-slices').placement(state);
    expect(slices.ids).toEqual(['west', 'east']);
    expect(partOf('hull-slices').placement(ark.stateAt(0)).count).toBe(0);
    const { mesh } = partOf('hull-slices').shape(state, 'haut')[0];
    for (const [k, lon, sign] of [[0, -90, 1], [1, -30, -1]]) {
      const q = Array.from(slices.quaternions.subarray(4 * k, 4 * k + 4)), rotate = (v: number[]): number[] => {
        const c = (a: number[], b: number[]): number[] => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], t = c(q, v).map((x) => 2 * x), u = c(q, t);
        return v.map((x, i) => x + q[3] * t[i] + u[i]);
      };
      const p = rotate([mesh.positions[0], mesh.positions[1], mesh.positions[2]]), n = rotate([0, 0, 1]), a = lon * Math.PI / 180;
      expect(Math.atan2(p[2], -p[1]) * 180 / Math.PI).toBeCloseTo(lon, 6);
      expect(n[1] * Math.sin(a) + n[2] * Math.cos(a)).toBeCloseTo(sign, 9);
    }
  });
});

describe('passage de la corolle à la proue', () => {
  const at = (flip: number): ArkState => ({ ...ark.voyageState('b'), flip });
  it('longe le corps à la distance documentée, et passe par le disque plat de 11 200 m', () => {
    for (let flip = 0.1; flip <= 0.62; flip += 0.02) expect(ark.flip.corolla(flip).r).toBeCloseTo(ark.parameters.number('corolle.bascule_rayon_bord'), 6);
    const middle = [...Array(200)].map((_, k) => 0.3 + k / 1000).reduce((a, b) => (Math.abs(ark.flip.corolla(a).angle - Math.PI / 2) < Math.abs(ark.flip.corolla(b).angle - Math.PI / 2) ? a : b));
    const rim = ark.namedPoint('bord_petale', at(middle)).position;
    expect(Math.hypot(rim[1], rim[2])).toBeCloseTo(ark.parameters.number('corolle.bascule_rayon_max'), -1);
  });
  it('ne fait traverser le corps à aucun pétale', () => {
    for (let flip = 0; flip <= 1; flip += 0.02) {
      const inside = measure('petal-slab', at(flip)).points.filter((p) => p.r < 5000 && Math.abs(p.x) < 5000);
      expect(inside.length, `bascule ${flip.toFixed(2)}`).toBe(0);
    }
  });
  it('garde les pièces fixes de la corolle à distance du corps qui tourne, faces comprises, ni en route ni aux quatre configurations', () => {
    const { radius, halfLength, corollaClearance } = ark.geometry.size, moments = [...(['a1', 'a2', 'b', 'a3'] as const).map((name) => ark.voyageState(name)), ...Array.from({ length: 201 }, (_, k) => at(k / 200))];
    for (const state of moments) for (const id of ['petal-slab', 'petal-cells', 'skirt', 'rear-cone', 'corolla-stays']) {
      // Le corps, grossi du jeu aux deux bouts : ce qui y entre doit passer plus loin de l'axe que la coque.
      const nearest = radiusWithin(placedTriangles(partOf(id), state, 'bas', id.startsWith('petal')), halfLength + corollaClearance - 1);
      expect(nearest - radius, `${id}, bascule ${state.flip}`).toBeGreaterThan(corollaClearance);
    }
  });
  it.each(['haut', 'bas'] as const)('ne fait traverser ni la jupe ni le cône du bouclier d\'eau à aucun pétale, ni en route ni aux quatre configurations (%s)', (level) => {
    const moments = [...(['a1', 'a2', 'b', 'a3'] as const).map((name): [string, ArkState] => [name, ark.voyageState(name)]), ...Array.from({ length: 51 }, (_, k): [string, ArkState] => [`bascule ${k / 50}`, at(k / 50)])];
    for (const [name, state] of moments) {
      // Les douze pétales se répètent tous les 30°, comme les facettes du bouclier : un seul suffit.
      const petal = [...placedTriangles(partOf('petal-slab'), state, level, true), ...placedTriangles(partOf('petal-cells'), state, level, true)];
      for (const shield of ['skirt', 'rear-cone']) expect(crossings(petal, placedTriangles(partOf(shield), state, level)), `${shield}, ${name}`).toBe(0);
    }
  });
  it('attache chaque hauban aux deux pétales voisins, sans bout libre, dès qu\'il y en a', () => {
    const { petalLength: length, petalInner: inner, petalOuter: outer } = ark.geometry.size;
    for (const state of [ark.stateAt(0), at(0.05), at(0.66), ark.voyageState('a3')]) {
      const { ids, anchors: a, quaternions: q, scales: s, count } = partOf('corolla-stays').placement(state);
      expect(count).toBe(12 * 4 * 3);
      for (let i = 0; i < count; i++) {
        const axis = [1 - 2 * (q[4 * i + 1] ** 2 + q[4 * i + 2] ** 2), 2 * (q[4 * i] * q[4 * i + 1] + q[4 * i + 2] * q[4 * i + 3]), 2 * (q[4 * i] * q[4 * i + 2] - q[4 * i + 1] * q[4 * i + 3])];
        const main = i - i % 3;
        // Les trois câbles d'une attache partent du même nœud.
        for (const k of [0, 1, 2]) expect(a[3 * i + k], ids[i]).toBeCloseTo(a[3 * main + k], 6);
        if (i === main) continue;
        const end = axis.map((x, k) => a[3 * i + k] + x * s[3 * i]), gaps = Array.from({ length: 12 }, (_, petal) => {
          const f = ark.flip.petalFrame(petal, state.flip), d = end.map((x, k) => x - f.position[k]), local = [f.X, f.Y, f.Z].map((v) => v.reduce((t, x, k) => t + x * d[k], 0));
          return Math.hypot(Math.abs(local[0]) - (inner + (outer - inner) * local[1] / length), local[2]);
        });
        expect(Math.min(...gaps), ids[i]).toBeLessThan(0.01);
      }
    }
  });
  it('arrive à l\'image dans un miroir du départ', () => {
    const before = measure('petal-slab', at(0)), after = measure('petal-slab', at(1));
    expect(after.maxX).toBeCloseTo(-before.minX, 2); expect(after.minX).toBeCloseTo(-before.maxX, 2); expect(after.maxR).toBeCloseTo(before.maxR, 2);
  });
  it('conserve la masse de glace en la transférant', () => {
    const volume = (state: ArkState): number => { const { positions: p, indices: t } = partOf('ice-shield').shape(state, 'haut')[0].mesh; let v = 0; for (let k = 0; k < t.length; k += 3) { const [a, b, c] = [3 * t[k], 3 * t[k + 1], 3 * t[k + 2]]; v += (p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c])) / 6; } return v; };
    const whole = volume(at(0));
    for (const flip of [0.8, 0.86, 0.92, 1]) expect(volume(at(flip)) / whole).toBeCloseTo(1, 3);
    // Le maillage du départ enferme le volume écrit par l'auteur : 410 km³.
    expect(volume(ark.stateAt(0)) / ark.parameters.number('bouclier_carburant.volume')).toBeCloseTo(1, 1);
  });
});

it('tient le budget de triangles de l\'architecture', () => {
  expect(ark.count(ark.stateAt(0), 'haut').drawnTriangles).toBeLessThan(3e6);
  expect(ark.count(ark.stateAt(0), 'bas').drawnTriangles).toBeLessThan(1e6);
  expect(ark.parts.length).toBeLessThan(400);
});
