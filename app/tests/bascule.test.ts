// Passage de la corolle à la proue : rien ne se traverse, à aucun moment. Le balayage n'en regarde que cinq instants ; ici, la bascule est
// échantillonnée finement, avec le même critère de traversée (tests/balayage/).
import { describe, expect, it } from 'vitest';
import type { Dataset, FlipTimeline } from '../src/data/content.ts';
import { createArk, type Ark } from '../src/model/index.ts';
import { distance } from '../src/model/math.ts';
import { DOCUMENTATION } from './balayage/balayage.ts';
import { crossingsOf, joinedPairs, pairName, Survey } from './balayage/invariants.ts';
import { loadSweep } from './balayage/liste.ts';
import { ark, partOf } from './outils.ts';

const { data, rules, gaps } = loadSweep(), timeline = data.content.representation.flip;
/** Percements voulus, et ceux que la liste connaît déjà, sans rien déplacer ou pour ces valeurs. */
const listed = (changes: readonly string[]): ReadonlySet<string> => new Set([...joinedPairs(rules), ...gaps.filter((g) => g.control === 'traversee' && g.values.some((v) => v === DOCUMENTATION || changes.includes(v))).flatMap((g) => g.subjects)]);

/**
 * Ce qui reste, et que le balayage ne voit pas : il ne regarde pas ces instants-là. Rien de la glace, de la sphère ni des pétales.
 * - Chapes des haubans de la corolle : pendant que les câbles rentrent ou ressortent, elles glissent avec leur bout et traversent ce qui s'y
 *   trouve. Les haubans seront repris un à un à l'étape P6.
 */
const MOVING_CLEVISES = new Set(['skirt', 'stay-spacers', 'mast-tip-collars', 'water-shield-ribs'].map((id) => pairName('stay-fittings', id)));
/** - Ligne des navettes : repliée au bord libre de la jupe, elle s'y réduit à rien, et finit plus petite que la nervure qui la porte. */
const LINE = ['shuttle-quay', 'shuttle-station', 'line-gantries', 'line-cables', 'quay-rails', 'service-lights', 'service-shuttle-frames', 'service-shuttle-shells'], ON_RIB = [...LINE, 'water-shield-ribs'];
const folding = (from: Ark, flip: number): boolean => ['shuttle-quay', 'line-gantries'].some((id) => { const { scales, count } = partOf(id, from).placement({ ...from.voyageState('b'), flip }); return Array.from({ length: count }, (_, k) => scales[3 * k]).some((s) => s < 1); });
const foldedPair = (pair: string): boolean => pair.split(' + ').every((id) => ON_RIB.includes(id));

/** Pièces que la bascule déplace. Le filet de la sphère l'épouse à moins d'un mètre : elle répond pour lui. */
const moving = (from: Ark): string[] => from.parts.filter((p) => [...p.dependsOn.shape, ...p.dependsOn.placement].includes('flip') && !p.follows && p.id !== 'metal-net').map((p) => p.id);
const steps = (count: number, from = 0, to = 1): number[] => Array.from({ length: count + 1 }, (_, k) => from + (to - from) * k / count);

/** Paires qui se traversent et que rien n'excuse, à ces avancements : où et quand, la première fois. */
function faults(from: Ark, flips: readonly number[], parts: readonly string[], changes: readonly string[] = []): string[] {
  const free = from.voyageState('b'), known = listed(changes), only = new Set(parts), found = new Map<string, string>();
  let last: Survey | null = null;
  for (const flip of flips) {
    // L'instant d'avant sert de référence : ce qui n'a pas bougé n'est pas remesuré.
    last = new Survey(from, last, only, [[`bascule ${flip.toFixed(4)}`, { ...free, flip }]]);
    for (const [pair, where] of crossingsOf(last, null)) if (!found.has(pair) && !known.has(pair) && !MOVING_CLEVISES.has(pair) && !(foldedPair(pair) && folding(from, flip))) found.set(pair, where);
  }
  return [...found].map(([pair, where]) => `${pair} : ${where}`);
}
const withTimeline = (changes: Partial<FlipTimeline>): Ark => createArk({ ...data, content: { ...data.content, representation: { ...data.content.representation, flip: { ...timeline, ...changes } } } } as Dataset);

describe('passage de la corolle à la proue, sans traversée', () => {
  it('suit ses trois temps : tout se détend, tout se croise, tout se retend', () => {
    const { shieldDrain, spread, iceStaysSlacken, glide, roll, ice, sphere, settle, shieldFill, iceStaysTighten } = timeline;
    const slack = Math.max(spread[1], shieldDrain[1], iceStaysSlacken[1]), tight = Math.min(settle[0], shieldFill[0], iceStaysTighten[0]);
    for (const [from, to] of [glide, roll, ice, sphere]) { expect(from).toBeGreaterThanOrEqual(slack); expect(to).toBeLessThanOrEqual(tight); }
  });
  it('à 101 avancements', () => expect(faults(ark, steps(100), moving(ark))).toEqual([]), 300_000);
  it('la sphère des métaux suivie pas à pas, de moins de son diamètre', () => {
    const flips = steps(500, ...timeline.sphere), path = flips.map((flip) => ark.flip.spherePosition(flip)), { sphereX, sphereRadius } = ark.geometry.size;
    expect(Math.max(...path.slice(1).map((p, k) => distance(p, path[k])))).toBeLessThan(1.5 * sphereRadius);
    expect([path[0][0], path[500][0]]).toEqual([sphereX, -sphereX]);
    for (const end of [path[0], path[500]]) expect(Math.hypot(end[1], end[2])).toBeLessThan(1e-6);
    expect(faults(ark, flips, ['metal-sphere', 'metal-mount'])).toEqual([]);
  }, 300_000);
  it.each<[string, Record<string, number>]>([
    ['un corps plus long', { 'corps.longueur': 11000 }], ['un corps plus large', { 'corps.rayon': 5500 }], ['un mât plus long', { 'mat.longueur_fuseau': 13640, 'arche.position_pointe_poupe': -13640, 'arche.position_sphere_metaux': 13740 }],
    ['une symétrie d\'ordre 13', { 'arche.symetrie': 13 }], ['une sphère plus grosse', { 'proue.sphere_rayon': 90 }], ['des pétales plus larges', { 'petale.petit_cote': 1970, 'petale.grand_cote': 4200 }],
  ])('avec %s', (_, changes) => {
    // Ce qui se traverse déjà au repos est l'affaire du balayage.
    const other = ark.withParameters(changes), ids = moving(other), names = Object.keys(changes), rest = new Set(faults(other, [0, 1], ids, names).map((f) => f.split(' : ')[0]));
    expect(faults(other, steps(20), ids, names).filter((f) => !rest.has(f.split(' : ')[0]))).toEqual([]);
  }, 300_000);
  it('voit une faute introduite : la glace, puis la sphère, parties après la pose de la corolle', () => {
    expect(faults(withTimeline({ ice: [0.78, 0.94] }), [0.75], ['ice-shield']).join()).toContain('corolla-stays + ice-shield');
    expect(faults(withTimeline({ sphere: [0.72, 1] }), steps(60, 0.75, 0.95), ['metal-sphere']).join()).toContain('corolla-stays + metal-sphere');
  }, 300_000);
});
