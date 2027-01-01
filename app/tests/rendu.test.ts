// Ce que le rendu calcule sans le moteur : désignation à la souris, réglage de la qualité, courbe de tons. Le reste se contrôle à
// l'écran : outils/controler-rendu.mjs.
import { describe, expect, it } from 'vitest';
import type { ArkState, QualityLevel, Vec3 } from '../src/app/contracts.ts';
import { add, fixedToBody, normalize, polarPoint, radial, scale, sub } from '../src/model/index.ts';
import { isPointable } from '../src/data/index.ts';
import { isIntangible, pick, type PickTarget } from '../src/render/picking.ts';
import { QualityChooser, QualityTuner, ScaleGovernor } from '../src/render/quality.ts';
import { toScreen } from '../src/render/tone.ts';
import { ark, dataset } from './outils.ts';

const targetsAt = (state: ArkState): PickTarget[] => ark.parts.map((part) => ({
  part, source: part.shape(state, 'moyen')[0].mesh, instances: part.placement(state), opacity: ark.materials[part.material].opacity,
}));
/** Désigne dans la direction donnée, depuis un point du référentiel fixe. */
function aim(state: ArkState, origin: Vec3, toward: Vec3, pixelAngle = 0.001) {
  const direction = normalize(sub(toward, origin)), r = state.rotation;
  const hit = pick(targetsAt(state), { fixed: { origin, direction }, body: { origin: fixedToBody(origin, r), direction: fixedToBody(direction, r) } }, state.opening, pixelAngle);
  return hit && { part: hit.target.part.id, instance: hit.target.instances.ids[hit.index], point: hit.point, distance: hit.distance };
}
const start = ark.stateAt(0), { size } = ark.geometry;

describe('désignation à la souris', () => {
  it('touche la coque à son rayon, et rien dans le vide', () => {
    const origin = polarPoint(130, 12000, -60), hit = aim(start, origin, polarPoint(130, 0, 0));
    expect(hit?.part).toBe('hull');
    expect(Math.abs(hit!.distance - (12000 - size.radius))).toBeLessThan(1.5); // fond des sillons, et facettes de la coque
    expect(aim(start, origin, polarPoint(130, 20000, -60))).toBeNull();
  });
  it('passe par le secteur ouvert, qui tourne avec le corps', () => {
    for (const rotation of [0, 47]) {
      const state = { ...start, rotation, opening: { longitude: -60, width: 60 } };
      const outside = (lon: number) => aim(state, polarPoint(2000, 9000, lon + rotation), polarPoint(2000, size.sourceMiddle + 900, lon + rotation));
      expect(outside(-95)?.part, `corps à ${rotation}°`).toBe('hull');
      expect(outside(-60)?.part, `corps à ${rotation}°`).not.toBe('hull');
    }
  });
  it('rend la case du sol visée, par son nom, corps tourné', () => {
    const cell = ark.geometry.cell('CH-06-04'), ground = ark.geometry.cellPoint(cell, 60, 40, 0), state = { ...start, rotation: -70 };
    const hit = aim(state, fixedToBody(add(ground, scale(radial(cell.lon), -300)), 70), fixedToBody(ground, 70));
    expect(hit).toMatchObject({ part: 'tiles', instance: 'CH-06-04' });
    sub(hit!.point, ground).forEach((d) => expect(Math.abs(d)).toBeLessThan(1));
  });
  it('désigne un câble plus fin qu\'un pixel, et le pétale derrière un peu à côté', () => {
    const state = start, stays = ark.parts.find((p) => p.id === 'ice-stays')!.placement(state), q = stays.quaternions;
    const axis: Vec3 = [1 - 2 * (q[1] ** 2 + q[2] ** 2), 2 * (q[0] * q[1] + q[2] * q[3]), 2 * (q[0] * q[2] - q[1] * q[3])], middle = add([stays.anchors[0], stays.anchors[1], stays.anchors[2]], scale(axis, stays.scales[0] / 2));
    const origin = add(middle, [3000, middle[1] * 0.5, middle[2] * 0.5]);
    expect(aim(state, origin, middle)?.part).toBe('ice-stays');
    expect(aim(state, origin, add(middle, [0, 60, 60]))?.part).not.toBe('ice-stays');
  });
  it('désigne une petite pièce à quelques pixels près, mais pas à travers ce qui la cache', () => {
    const sphere = ark.parts.find((p) => p.id === 'metal-sphere')!, { anchors } = sphere.placement(start), middle: Vec3 = [anchors[0], anchors[1], anchors[2]];
    // À 40 km, un pixel couvre 40 m : la sphère, de 70 m de rayon, en fait moins de deux.
    const origin = add(middle, [0, 40000, 0]), beside = (pixels: number): Vec3 => add(middle, [Math.sign(middle[0]) * (70 + 40 * pixels), 0, 0]);
    expect(aim(start, origin, middle)?.part).toBe('metal-sphere');
    expect(aim(start, origin, beside(4))?.part).toMatch(/^metal-/);
    expect(aim(start, origin, beside(12))).toBeNull();
    expect(aim(start, [-60000, 0, 0], middle)?.part).not.toBe('metal-sphere');
  });
  it('ne tient pour insaisissables que les jets, et pour fonds que ce que le contenu dit', () => {
    expect(ark.parts.filter((p) => isIntangible(ark.materials[p.material])).map((p) => p.id)).toEqual(['jets']);
    const { elements } = dataset.content, seen = (id: string, distance: number): boolean => isPointable(elements[id], distance);
    expect([seen('ocean', 10), seen('voile_ciel', 5000), seen('plateforme', 300), seen('plateforme', 2000), seen('paroi_perimetrique', 50), seen('paroi_perimetrique', 40000)]).toEqual([false, false, true, false, false, true]);
    for (const id of ['moteur', 'petale', 'cables', 'mat', 'proue', 'radar', 'sphere_metaux']) for (const distance of [5, 500, 50000]) expect(seen(id, distance), id).toBe(true);
  });
});

describe('réglage de la qualité', () => {
  const { quality } = dataset.content.representation, slow = quality.automatic.slowFrame + 5, fast = 1000 / 60;
  const feed = (n: number, f: () => void): void => { for (let k = 0; k < n; k++) f(); };

  it('reste en haut sur un écran à 60 Hz, et descend sur une machine lente', () => {
    const good = new QualityChooser(quality.automatic), bad = new QualityChooser(quality.automatic);
    feed(200, () => { good.add(fast); bad.add(slow); });
    expect([good.level, good.done]).toEqual(['haut', true]);
    expect([bad.level, bad.done]).toEqual(['bas', true]);
  });
  it('n\'ajuste l\'échelle qu\'entre ses bornes, et remonte quand la machine suit', () => {
    const governor = new ScaleGovernor([0.8, 1], quality.automatic.slowFrame);
    feed(1000, () => governor.add(slow));
    expect(governor.scale).toBe(0.8);
    expect(governor.exhausted).toBe(true);
    feed(20000, () => governor.add(fast));
    expect(governor.scale).toBe(1);
  });
  it('ne change de niveau qu\'à l\'arrêt, et tient celui du visiteur', () => {
    const seen: QualityLevel[] = [], tuner = new QualityTuner({ setQuality: (l) => { seen.push(l); }, setRenderScale() {} }, quality, { get: () => 'haut', set() {} });
    tuner.choose('auto');
    feed(2000, () => tuner.frame(slow, true));
    expect(seen).toEqual(['haut']);
    feed(40, () => tuner.frame(slow, false));
    expect(seen).toEqual(['haut', 'moyen']);
    tuner.choose('haut');
    feed(2000, () => tuner.frame(slow, false));
    expect(seen.at(-1)).toBe('haut');
  });
});

it('le blanc de référence sort à 232 ± 6', () => {
  for (const level of toScreen([1, 1, 1], ark.light.settings.exposure)) expect(Math.abs(level - 232)).toBeLessThan(6);
});
