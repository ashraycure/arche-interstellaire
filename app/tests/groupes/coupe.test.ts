// Groupe « coupe » : paroi en coupe.
import { describe, expect, it } from 'vitest';
import type { ArkState } from '../../src/app/contracts.ts';
import { createHullSurface } from '../../src/model/hull-surface.ts';
import { createDrawing } from '../../src/model/parts/part.ts';
import { createWallEdge } from '../../src/model/parts/wall-edge.ts';
import { createWallLayers } from '../../src/model/parts/wall-layers.ts';
import type { Ark } from '../../src/model/index.ts';
import { ark, dataset, measure, near, partOf, wider } from '../outils.ts';

const opened = (from: Ark, longitude = 60, width = 60): ArkState => ({ ...from.stateAt(0), opening: { longitude, width } });
const film = dataset.content.representation.drawing.coupe.pellicule, layersOf = (from: Ark) => createWallLayers(from.geometry, film);
const blockIds = ark.parts.map((p) => p.id).filter((id) => id.startsWith('block-'));

describe('couches de la paroi', () => {
  it('suit la table de la documentation : ordre, nombre de rangs, épaisseurs à 0,2 m près', () => {
    const table = ark.parameters.list<readonly [string, number]>('paroi_perimetrique.coupe_dessin'), { hull } = layersOf(ark);
    expect(hull.map((l) => l.kind)).toEqual(['skin', 'around', 'along', 'around', 'along', 'around']);
    expect(hull.map((l) => l.rows)).toEqual([0, 4, 1, 2, 1, 4]);
    hull.forEach((l, k) => near(l.to - l.from, table[k][1], table[k][0], 0.2));
    near(hull.at(-1)!.to + film, ark.parameters.number('paroi_perimetrique.epaisseur'), 'total', 1e-9);
  });
  it('laisse le vide de 30 m entre les deux épaisseurs d\'un fond', () => {
    const { cap } = layersOf(ark), gap = cap.find((l) => l.kind === 'gap')!;
    expect(cap.map((l) => l.kind)).toEqual(['skin', 'along', 'gap', 'along']);
    near(gap.to - gap.from, 30, 'vide', 1e-9);
    near(cap[1].to - cap[1].from, ark.parameters.number('paroi_radiale.epaisseur_unitaire'), 'épaisseur', 0.5);
  });
  it('met le premier rang sous les bourrelets de la coque : même période, même départ', () => {
    for (const from of [ark, wider, ark.withParameters({ 'toron.diametre': 5 })]) expect(layersOf(from).period).toBeCloseTo(from.materials.hull.pattern!.period as number, 12);
    // Le bloc est posé à un nombre entier de périodes de la face arrière.
    const { period } = layersOf(ark), x = partOf('block-strands').placement(opened(ark)).anchors[0], turns = (x + ark.geometry.size.halfLength) / period;
    expect(Math.abs(turns - Math.round(turns))).toBeLessThan(1e-6);
  });
});

describe('une cote modifiée', () => {
  it('agrandit les tranches avec le corps', () => {
    const open = opened(wider);
    near(measure('hull-slices', open, wider).maxR, 5400, 'paroi'); near(measure('skin-slices', open, wider).maxR, 5400, 'épiderme', 0.01); near(measure('ocean-slices', open, wider).maxR, wider.geometry.size.wallInnerRadius, 'océan'); near(measure('skin-slices', open, wider).maxX, 5500, 'longueur');
  });
  it.each([['paroi_perimetrique.epaisseur', 60], ['paroi_perimetrique.epaisseur', 42], ['toron.diametre', 5.2], ['toron.diametre', 3.9], ['paroi_perimetrique.nombre_rangs', 12], ['paroi_perimetrique.nombre_rangs', 8], ['peigne.epaisseur', 6], ['epiderme.epaisseur', 1]] as const)('%s à %d : tranche et bloc remplissent la paroi, sans jour ni débord', (id, value) => {
    const other = ark.withParameters({ [id]: value }), open = opened(other), { size } = other.geometry, { hull } = layersOf(other);
    hull.forEach((l, k) => near(l.from, k ? hull[k - 1].to : 0, 'jour entre deux couches', 1e-9));
    expect(hull.reduce((t, l) => t + (l.kind === 'around' ? l.rows : 0), 0)).toBe(other.parameters.number('paroi_perimetrique.nombre_rangs'));
    near(measure('skin-slices', open, other).maxR, size.radius, 'dehors', 0.01);
    // Le bloc est plat : à son bord, l'arrondi de la coque le dépasse de quelques centimètres.
    const wood = measure('block-sections', open, other), skin = measure('block-skin', open, other);
    near(wood.minR, size.wallInnerRadius + film, 'bloc, océan', 0.1); near(skin.maxR, size.radius, 'bloc, coque', 0.3); near(skin.minR, size.wallInnerRadius, 'bloc, pellicule', 0.1);
  });
  it('donne aux fonds les peignes que dit leur nombre, sauf le dernier, au col', () => {
    for (const count of [15, 20]) { const other = ark.withParameters({ 'peigne.nombre_radial': count }); expect(partOf('comb-slices', other).shape(opened(other), 'haut')[0].mesh.triangleCount).toBe(2 * 2 * (count - 1)); }
  });
});

describe('bord du corps', () => {
  const variants: [string, Record<string, number>][] = [['documentation', {}], ['plus large, plus long', { 'corps.rayon': 5400, 'corps.longueur': 11000 }], ['plus court', { 'corps.longueur': 9000 }], ['paroi épaisse', { 'paroi_perimetrique.epaisseur': 55 }], ['paroi mince', { 'paroi_perimetrique.epaisseur': 45 }], ['gros torons', { 'toron.diametre': 4.95 }], ['petits torons', { 'toron.diametre': 4.05 }], ['trois épaisseurs', { 'paroi_radiale.nombre_epaisseurs': 3 }], ['une épaisseur', { 'paroi_radiale.nombre_epaisseurs': 1 }], ['grand arrondi', { 'paroi_radiale.rayon_arrondi_externe': 44 }]];
  it.each(variants)('%s : rien ne sort du profil du corps, et les couches le remplissent', (_, change) => {
    const from = Object.keys(change).length ? ark.withParameters(change) : ark, state = opened(from), surface = createHullSurface(from.geometry, createDrawing(from.data.content.representation)('corps')), edge = createWallEdge(from.geometry, surface, layersOf(from));
    let out = -Infinity, where = '';
    const spans: { r: number; x: number }[] = [];
    for (const id of ['hull-slices', 'skin-slices', 'gap-slices', 'comb-slices']) {
      const { positions: p, indices } = partOf(id, from).shape(state, 'haut')[0].mesh;
      for (let k = 0; k < p.length; k += 3) { const r = Math.hypot(p[k + 1]), over = Math.max(Math.abs(p[k]) - edge.edgeAt(r), r - from.geometry.size.radius); if (over > out) { out = over; where = `${id}, x ${p[k].toFixed(1)}, r ${r.toFixed(1)}`; } }
      // Rayons sondés : jusqu'où va la matière.
      if (id !== 'comb-slices') for (let t = 0; t < indices.length; t += 3) { const c = [0, 1, 2].map((i) => [p[3 * indices[t + i]], -p[3 * indices[t + i] + 1]]); if (c.every(([x]) => x > 0)) for (const r of probes(from)) for (let i = 0; i < 3; i++) { const [a, b] = [c[i], c[(i + 1) % 3]]; if ((a[1] - r) * (b[1] - r) <= 0 && a[1] !== b[1]) spans.push({ r, x: a[0] + (b[0] - a[0]) * (r - a[1]) / (b[1] - a[1]) }); } }
    }
    expect(out, where).toBeLessThan(0.3);
    for (const r of probes(from)) near(Math.max(...spans.filter((s) => s.r === r).map((s) => s.x)), edge.edgeAt(r), `bord au rayon ${r.toFixed(1)}`, 0.5);
  });
});
/** Rayons où l'assembleur a mesuré des écarts, et d'autres, ramenés au rayon du corps. */
const probes = (from: Ark): number[] => [1, 3.1, 9.7, 15.3, 18.2, 30.4, 42.7, 49.1, 60.3, 103.7, 151.3, 400.3, 2000.7].map((d) => from.geometry.size.radius - d);

describe('secteur ouvert', () => {
  it('ne montre rien corps fermé, ni le bloc tant qu\'il n\'a pas la place', () => {
    for (const { id, dependsOn } of ark.parts) if (dependsOn.placement.includes('opening')) expect(partOf(id).placement(ark.stateAt(0)).count, id).toBe(0);
    for (const id of blockIds) expect(partOf(id).placement(opened(ark, 60, 0.5)).count, id).toBe(0);
  });
  it('fait suivre le bloc au bord ouest, sans refaire de maillage', () => {
    for (const id of blockIds) {
      const part = partOf(id), mesh = part.shape(opened(ark), 'haut')[0].mesh;
      for (const [longitude, width] of [[60, 60], [60, 110], [-120, 20]]) {
        const state = opened(ark, longitude, width), { anchors: a } = part.placement(state);
        expect(((Math.atan2(a[2], -a[1]) * 180 / Math.PI - (longitude - width / 2)) % 360 + 540) % 360 - 180, id).toBeCloseTo(0, 9);
        expect(part.shape(state, 'haut')[0].mesh).toBe(mesh);
      }
    }
  });
  it.each([['haut', 150000], ['bas', 50000]] as const)('tient le budget du lot en qualité %s : %d triangles', (level, most) => {
    const state = opened(ark);
    expect(ark.parts.filter((p) => p.dependsOn.placement.includes('opening')).reduce((t, p) => t + p.placement(state).count * p.shape(state, level)[0].mesh.triangleCount, 0)).toBeLessThan(most);
  });
});
