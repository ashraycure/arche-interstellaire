// Balayage des valeurs (décision D88) : toute valeur que le modèle lit, déplacée seule, laisse l'arche calculable et cohérente ; ce qui ne
// suit pas est dans contenu/representation/ecarts.yaml, avec sa raison. Mode d'emploi : LISEZMOI.md, « Balayer les valeurs ».
import { beforeAll, describe, expect, it } from 'vitest';
import { createParameters } from '../src/data/parameters.ts';
import { createArk } from '../src/model/index.ts';
import { sweepAll, type SweepResult } from './balayage/ensemble.ts';
import { compare, measure, Survey } from './balayage/invariants.ts';
import { describe as lines, judge, loadSweep, type Verdict } from './balayage/liste.ts';
import { displaced } from './balayage/valeurs.ts';

const { data, rules, gaps } = loadSweep();
let result: SweepResult, verdict: Verdict;
beforeAll(async () => { result = await sweepAll(); verdict = judge(result, gaps); });

describe('balayage des valeurs', () => {
  it('relève lui-même les valeurs à déplacer', () => {
    const ids = result.values.map((v) => v.id);
    expect(result.moved).toEqual(ids);
    // Une cote lue par une pièce, une dont elle dépend, une liste, un nombre de pièces.
    for (const id of ['corps.longueur', 'moyeu.diametre_evidement', 'relief.longitudes#2', 'corolle.nombre_petales']) expect(ids).toContain(id);
  });
  it('ne trouve aucun défaut qui ne soit inscrit, avec sa raison', () => expect(lines(verdict.unknown)).toEqual([]));
  it('ne garde aucun défaut inscrit qui n\'existe plus, ni inscrit deux fois', () => expect([...verdict.stale, ...verdict.repeated]).toEqual([]));
  it('échoue si une ligne manque, ou si une ligne est de trop', () => {
    const [first, ...others] = gaps, invented = { ...first, values: ['corps.rayon'], subjects: ['person'] };
    expect(judge(result, others).unknown.length).toBeGreaterThan(0);
    expect(judge(result, [...gaps, invented]).stale).toEqual([`corps.rayon | ${first.control} | person`]);
  });
  it('suit la masse volumique de chaque masse que le modèle lit, ou dit pourquoi non', () => {
    const known = new Set([...rules.matters.map((m) => m.mass), ...rules.massesWithoutPart.map((m) => m.mass)]);
    expect([...result.reading.parameters.keys()].filter((id) => /^(Gt|Mt|t|kg)$/.test(data.parameters[id].unit) && !known.has(id))).toEqual([]);
  });
  it('ne cite que des pièces qui existent', () => {
    const ids = new Set(createArk(data).parts.map((p) => p.id));
    expect([...rules.matters.flatMap((m) => m.parts), ...rules.joined.flatMap((j) => [j.part, ...j.with])].filter((id) => !ids.has(id))).toEqual([]);
  });
});

// Le contrôle voit-il ce qu'il doit voir ? Des défauts introduits exprès, un par invariant géométrique.
describe('le balayage voit une faute introduite', () => {
  const base = createParameters(data.parameters, data.content.representation.links), before = new Survey(createArk(data), null, null), old = measure(before, rules, null);
  const faultsWith = (changes: Record<string, number>): string[] => { const after = new Survey(createArk(data, base.with(changes)), before, null); return compare(before, old, after, measure(after, rules, after.changed), rules).map((f) => `${f.control} ${f.subject}`); };
  it('rien, si rien ne change', () => expect(faultsWith({})).toEqual([]));
  it('des pièces qui se percent, dans le même repère et entre ce qui tourne et ce qui est fixe', () => {
    expect(faultsWith({ 'corolle.nombre_petales': 24 })).toContain('traversee petal-slab + petal-slab');
    expect(faultsWith({ 'moyeu.rayon_interieur': 110 })).toContain('traversee hub + mast');
  });
  it('une pièce enfermée dans le corps', () => expect(faultsWith({ 'bouclier_carburant.rayon_petit_bout': 2500 })).toContain('traversee corps + ice-shield'));
  it('une pièce hors du cône d\'ombre', () => expect(faultsWith({ 'arche.rayon_bord_jupe': 7600 })).toContain('cone_ombre skirt'));
  it('une matière dont la masse volumique change', () => expect(faultsWith({ 'proue.sphere_rayon': 90 })).toContain('masse_volumique sphère des métaux'));
  it('un nombre de pièces que d\'autres ne suivent pas', () => expect(faultsWith({ 'cables.haubans_corolle_nombre': 11 }).some((f) => f === 'cable_libre corolla-stays' || f === 'traversee corolla-stays + petal-cells')).toBe(true));
  it('deux pièces qui ne se tiennent plus', () => expect(faultsWith({ 'tente_froide.longueur': 0.9 * base.number('tente_froide.longueur') })).toContain('contact borders + cold-tent'));
  it('déplace dans les deux sens, et pas au-dessous d\'un exemplaire', () => {
    const count = { id: 'corolle.nombre_petales', parameter: 'corolle.nombre_petales', rank: null, kind: 'libre', read: true } as const;
    expect([1, -1].map((sign) => displaced(data, base, count, sign as 1 | -1, 0.1)!.number('corolle.nombre_petales'))).toEqual([13, 11]);
  });
});
