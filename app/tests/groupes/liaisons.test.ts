// Groupe « liaisons » : quais, navettes, station, émetteur, sas du mât. Chaque attache se mesure contre ce qui la porte.
import { describe, expect, it } from 'vitest';
import type { ArkState } from '../../src/app/contracts.ts';
import { toPolar, type Ark } from '../../src/model/index.ts';
import { ark, measure, near, partOf, wider } from '../outils.ts';

const number = (id: string, from: Ark = ark): number => from.parameters.number(id);
const anchorsOf = (id: string, state: ArkState, from: Ark = ark) => { const { anchors, count } = partOf(id, from).placement(state); return Array.from({ length: count }, (_, k) => toPolar([anchors[3 * k], anchors[3 * k + 1], anchors[3 * k + 2]])); };
const LINE = ['shuttle-quay', 'shuttle-station', 'line-gantries', 'line-cables', 'quay-rails', 'service-lights', 'service-shuttle-frames', 'service-shuttle-shells'];
const at = (flip: number): ArkState => ({ ...ark.voyageState('b'), flip });
/** Une arche où presque tout ce qui porte ces pièces a bougé. */
const other = ark.withParameters({ 'corps.rayon': 5400, 'corps.longueur': 11000, 'mat.rayon_renflement': 220, 'bouclier_eau.inclinaison_jupe': 66 * Math.PI / 180 });

describe.each([['documentation', ark], ['corps agrandi', wider], ['mât et jupe changés aussi', other]] as const)('les liaisons, %s', (_, from) => {
  const state = from.stateAt(0), { size, mastRadius } = from.geometry;
  it('amarre douze vaisseaux de la longueur donnée, un par tube, à l\'abri du cône, sans toucher le mât', () => {
    const places = anchorsOf('mast-landers', state, from), { points, minX, maxX, minR, maxR } = measure('mast-landers', state, from);
    expect(places.length).toBe(number('navette.debarquement_nombre'));
    expect(new Set(places.map((p) => Math.round(p.lon))).size).toBe(places.length);
    const one = points.filter((p) => p.instance === 'lander-3').map((p) => p.x);
    near(Math.max(...one) - Math.min(...one), number('navette.debarquement_longueur', from), 'longueur', 0.2);
    expect(minR).toBeGreaterThan(mastRadius(-places[0].x) + size.mastTube + 1);
    expect(maxX).toBeLessThan(-size.halfLength - size.corollaClearance);
    const cone = size.corollaRadius + (size.coneRadius - size.corollaRadius) * (Math.abs(minX) - size.halfLength) / (Math.abs(size.coneX) - size.halfLength);
    expect(maxR).toBeLessThan(cone);
  });
  it('fait toucher au mât les bras et le tunnel, du plus près au plus loin de l\'axe', () => {
    const { x } = anchorsOf('mast-landers', state, from)[0], tube = mastRadius(-x) + size.mastTube, { minR, maxR } = measure('lander-moorings', state, from);
    expect(minR).toBeLessThan(tube); expect(minR).toBeGreaterThan(tube - 4); expect(maxR).toBeGreaterThan(measure('mast-landers', state, from).minR);
  });
  it('pose le quai et la station sur la jupe, à l\'ombre, à distance du corps qui tourne', () => {
    const attach = size.halfLength + size.corollaClearance, skirtAt = (r: number): number => -(attach + (r - size.corollaRadius) / (size.skirtRadius - size.corollaRadius) * (Math.abs(size.skirtX) - size.halfLength)), water = number('bouclier_eau.epaisseur', from);
    // Une distance mesurée le long de l'axe, ramenée à la normale de la jupe.
    const lean = (size.skirtRadius - size.corollaRadius) / Math.hypot(size.skirtRadius - size.corollaRadius, Math.abs(size.skirtX) - size.halfLength);
    for (const id of ['shuttle-quay', 'shuttle-station', 'line-gantries']) for (const { x, r } of anchorsOf(id, state, from)) near(x, skirtAt(r) + water / lean, id, 0.01);
    // Les pieds s'ancrent dans l'eau sans ressortir du côté des moteurs.
    for (const id of ['shuttle-quay', 'shuttle-station', 'line-gantries']) { const deepest = Math.min(...measure(id, state, from).points.map((p) => (p.x - skirtAt(p.r)) * lean)); expect(deepest, id).toBeGreaterThan(0); expect(deepest, id).toBeLessThan(water); }
    // Droite d'ombre : du bord de la jupe au bord avant du corps.
    const edge = { x: -(Math.abs(size.skirtX) + size.corollaClearance), r: size.skirtRadius }, slope = (size.radius - edge.r) / (size.halfLength - edge.x);
    for (const id of LINE) for (const { x, r } of measure(id, state, from).points) {
      expect(r, `${id} : cône d'ombre`).toBeLessThan(edge.r + slope * (x - edge.x));
      expect(Math.max(-size.halfLength - x, r - size.radius), `${id} : jeu avec le corps`).toBeGreaterThan(size.corollaClearance);
    }
    const [quay] = anchorsOf('shuttle-quay', state, from), [end] = anchorsOf('shuttle-station', state, from), ride = Math.hypot(end.x - quay.x, end.r - quay.r), whole = number('navette.trajet_bouclier', from);
    expect(ride / whole).toBeGreaterThan(0.9); expect(ride).toBeLessThan(whole);
  });
  it('tend trois câbles, et espace les navettes comme le dit le récit', () => {
    expect(partOf('line-cables', from).placement(state).count).toBe(number('navette.service_cables'));
    const [docked, next] = anchorsOf('service-shuttle-frames', state, from);
    near(Math.hypot(next.x - docked.x, next.r - docked.r), number('navette.espacement'), 'écart', 0.01);
    const { min, max } = partOf('service-shuttle-shells', from).shape(state, 'haut')[0].mesh.bounds;
    near(max[0], number('navette.service_longueur') / 2, 'longueur', 0.05); expect(max[1] - min[1]).toBeLessThan(number('mat.diametre_interieur_poutre'));
  });
  it('met l\'émetteur à la pointe du mât, et un sas par tube', () => {
    const ball = measure('mast-nodes', state, from); near(measure('emitter', state, from).maxX, ball.minX, 'socle sur la boule', 1);
    expect(partOf('emitter', from).shape(state, 'haut')[0].mesh.bounds.radius).toBeLessThan(6 * number('communications.rayon_faisceau_emission'));
    const eyes = anchorsOf('mast-airlocks', state, from);
    expect(eyes.length).toBe(number('mat.nombre_poutres'));
    for (const { x, r } of eyes) near(r, mastRadius(x) + size.mastTube, 'sas', 0.01);
  });
});

describe('passage de la corolle à la proue', () => {
  it('replie la ligne avec la jupe, sans saut, et la redéploie de l\'autre côté', () => {
    const full = anchorsOf('shuttle-quay', at(0))[0], after = anchorsOf('shuttle-quay', at(1))[0];
    near(after.x, -full.x, 'quai'); near(after.r, full.r, 'quai');
    for (const id of LINE) {
      expect(partOf(id).placement(at(0.3)).count, id).toBe(0);
      let last = 1;
      for (let flip = 0; flip <= 0.08; flip += 0.0005) {
        const { scales, count } = partOf(id).placement(at(flip)), now = id.includes('cable') || id.includes('rails') ? last : count ? scales[0] : 0;
        if (id === 'shuttle-quay' || id === 'shuttle-station') expect(Math.abs(now - last), `${id}, bascule ${flip}`).toBeLessThan(0.08);
        last = now;
      }
    }
  });
  it('tient le quai au bord de l\'eau pendant qu\'elle se retire', () => {
    for (const flip of [0.01, 0.03, 0.05, 0.74, 0.78]) {
      const { side, extent } = ark.flip.waterShield(flip), skirt = measure('skirt', at(flip)), [quay] = anchorsOf('shuttle-quay', at(flip));
      expect(extent).toBeGreaterThan(0);
      expect(side * quay.x).toBeGreaterThan(side > 0 ? skirt.minX : -skirt.maxX);
      expect(quay.r - skirt.minR, `bascule ${flip}`).toBeLessThan(50);
    }
  });
});
