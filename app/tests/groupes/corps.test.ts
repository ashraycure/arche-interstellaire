// Groupe « corps » : coque, fonds, col, passerelles.
import { describe, expect, it } from 'vitest';
import { polarPoint, type Ark } from '../../src/model/index.ts';
import { createHullSurface } from '../../src/model/hull-surface.ts';
import { createDrawing } from '../../src/model/parts/part.ts';
import { ark, measure, near, partOf, placedVertices, wider } from '../outils.ts';

const state = wider.stateAt(0), m = (id: string) => measure(id, state, wider);
const skinOf = (from: Ark) => createHullSurface(from.geometry, createDrawing(from.data.content.representation)('corps'));
const both: readonly (readonly [string, Ark])[] = [['documentation', ark], ['arche agrandie', wider]];

describe('une cote modifiée', () => {
  it('déplace la coque, les fonds et le col', () => {
    near(m('hull').maxR, 5400, 'coque'); near(Math.max(m('hull').maxX, m('caps-outer').maxX), 5500, 'longueur', 2); near(m('neck').maxX, 1900, 'col', 10);
  });
  it('change le nombre de torons, d\'étages, de montants et de passerelles', () => {
    const count = (from: Ark) => { const s = skinOf(from); return { ridges: 2 * from.geometry.size.halfLength / s.period, storeys: s.storeys.length, rim: s.storeys[0].strands, combs: s.combCount, walkways: partOf('walkways', from).placement(from.stateAt(0)).count }; };
    const base = count(ark);
    expect(Math.round(base.ridges)).toBe(2222); expect([base.storeys, base.combs, base.walkways]).toEqual([15, 144, 100]);
    expect(count(wider).walkways).toBe(110); expect(count(wider).rim).toBeGreaterThan(base.rim);
    expect(Math.round(count(ark.withParameters({ 'toron.diametre': 5 })).ridges)).toBe(2000);
    expect(count(ark.withParameters({ 'peigne.espacement_radial': 500 })).storeys).toBe(12);
    expect(count(ark.withParameters({ 'peigne.espacement_perimetrique': 200 })).combs).toBe(157);
    expect(count(ark.withParameters({ 'passerelle.espacement': 50 })).walkways).toBeGreaterThan(195);
  });
});

describe.each(both)('surface du corps, %s', (_, from) => {
  const skin = skinOf(from), { size } = from.geometry, start = from.stateAt(0);
  it('a des sillons de la profondeur que donne une peau d\'épaisseur constante', () => {
    near(skin.groove, 1.17, 'sillon', 0.01); near(skin.ridgeHeight(0), skin.groove, 'crête', 1e-9); near(skin.ridgeHeight(1), 0, 'creux', 1e-9);
  });
  it('ne fait ni cassure ni vague, de la marche au col', () => {
    const { capProfile: p } = skin;
    for (let k = 2; k < p.length; k++) {
      const turn = Math.acos(Math.min(1, p[k].nx * p[k - 1].nx + p[k].nr * p[k - 1].nr)) * 180 / Math.PI, dx = p[k].x - p[k - 1].x, dr = p[k].r - p[k - 1].r, l = Math.hypot(dx, dr);
      expect(turn, `angle au rayon ${p[k].r.toFixed(0)}`).toBeLessThan(8);
      if (l > 0.01) expect(Math.abs((dx * p[k].nx + dr * p[k].nr) / l), `normale au rayon ${p[k].r.toFixed(0)}`).toBeLessThan(0.06);
    }
    // Le creux s'approfondit sans revenir en arrière.
    for (let k = 1; k < p.length; k++) if (p[k].r < size.radius - 60) expect(p[k].x).toBeLessThanOrEqual(p[k - 1].x + 1e-6);
  });
  it('rejoint le profil des fonds de la documentation au-delà du raccord', () => {
    for (const q of skin.capProfile) if (q.r < size.radius * 0.959 && q.r > size.neckRadius + 20) near(q.x, from.geometry.capOuterAt(q.r).x, `fond au rayon ${q.r.toFixed(0)}`, 0.5);
    near(Math.max(...skin.capProfile.map((q) => q.x)), size.halfLength, 'face du corps', 0.01);
  });
  it('garde des torons proches de leur taille à tous les étages', () => {
    for (const { from: a, to: b, strands } of skin.storeys) near(2 * Math.PI * skin.capAt((a + b) / 2).r / strands, from.parameters.number('toron.diametre'), 'largeur au milieu de l\'étage', 0.06);
  });
  it('suspend chaque passerelle sous une crête, ses montants dans les sillons', () => {
    const { anchors, count } = partOf('walkways', from).placement(start);
    for (let k = 0; k < count; k++) { const phase = (anchors[3 * k] + size.halfLength) / skin.period; near(phase - Math.floor(phase), 0.5, 'crête', 1e-6); }
  });
  it.each([['hull-near', 1000, 20], ['hull-near-aft', -4900, 20], ['hull-near-fore', 4900, 20]])('%s : crêtes à la cote, creux au fond des sillons, en phase avec le motif', (id, x, above) => {
    const at = id === 'hull-near' ? x : Math.sign(x) * (size.halfLength - 100), eye = polarPoint(at, size.radius + above, 33), points = placedVertices(partOf(id, from), start, 'haut', eye).filter((p) => Math.abs(p.x - at) < 40);
    expect(points.length).toBeGreaterThan(100);
    near(Math.max(...points.map((p) => p.r)), size.radius, 'crête', 0.05); near(Math.min(...points.map((p) => p.r)), size.radius - skin.groove, 'sillon', 0.05);
    for (const p of points) if (p.r > size.radius + 0.025) { const phase = (p.x + size.halfLength) / skin.period; near(phase - Math.floor(phase), 0.5, 'crête en phase', 2e-3); }
  });
  it('ne montre de relief ni de loin, ni depuis le monde habité', () => {
    for (const r of [size.radius + 3000, size.radius - 300]) for (const part of from.parts) if (/near|bays/.test(part.id)) expect(part.placement(start, undefined, polarPoint(0, r, 10)).count, part.id).toBe(0);
  });
});
