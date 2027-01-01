// Repères, points nommés, vues, lumière, distance aux obstacles, interpolation de l'état, afficheur factice.
import { describe, expect, it } from 'vitest';
import type { ArkState, Vec3 } from '../src/app/contracts.ts';
import { createFakeViewer } from '../src/app/fake-viewer.ts';
import { bodyToFixed, convertPose, cross, distance, dot, east, fixedToBody, interpolateState, polarPoint, poseBasis, radial, scale, toPolar } from '../src/model/index.ts';
import { ark, dataset, partOf, placedVertices, wider } from './outils.ts';

const start = ark.stateAt(0), opened = { ...start, opening: { longitude: -60, width: 60 } };

describe('repères', () => {
  it('haut × est = nord, à toute longitude', () => { for (const lon of [0, 40, -130]) expect(dot(cross(scale(radial(lon), -1), east(lon)), [1, 0, 0])).toBeCloseTo(1, 12); });
  it("tourne vers l'est : sens inverse des aiguilles vu de la poupe", () => {
    const turned = bodyToFixed(polarPoint(10, 5000, 20), 30), q = toPolar(turned);
    expect([q.x, q.r, q.lon].map((v) => Math.round(v * 1e6) / 1e6)).toEqual([10, 5000, 50]);
    // Vu de la poupe, +y en haut et +z à droite : le bas du corps va vers la droite.
    expect(bodyToFixed(polarPoint(0, 1, 0), 1)[2]).toBeGreaterThan(0);
    expect(distance(fixedToBody(turned, 30), polarPoint(10, 5000, 20))).toBeLessThan(1e-9);
  });
});

describe('points et vues', () => {
  it('résout tous les points nommés, dans tous les états', () => {
    for (const state of [start, ark.voyageState('a3'), { ...start, flip: 0.5 }, ark.stateAt(2000)]) for (const name of ark.pointNames) {
      const p = ark.namedPoint(name, state);
      expect([...p.position, ...p.X, ...p.Y, ...p.Z].every(Number.isFinite), name).toBe(true);
      expect(dot(cross(p.X, p.Y), p.Z), `${name} : base directe`).toBeCloseTo(1, 9);
    }
  });
  it('suit la rotation quand une vue fixe vise un lieu du corps', () => {
    const view = { position: { polar: [0, 20000, 0] as Vec3 }, target: { named: 'ville', offset: [0, 0, 0] as Vec3 }, up: 'axis', fov: 40, frame: 'fixed' } as const;
    const a = ark.resolveView(view, start), b = ark.resolveView(view, { ...start, rotation: 90 });
    expect(toPolar(b.target).lon - toPolar(a.target).lon).toBeCloseTo(90, 6);
    expect(distance(a.position, b.position)).toBe(0);
  });
  it('résout les vues du contenu, avec une base de caméra orthonormée', () => {
    for (const { id, view, state } of [...dataset.content.steps, ...dataset.content.pointsOfInterest]) {
      const pose = ark.resolveView(view, ark.resolveState(state)), b = poseBasis(pose);
      expect(dot(cross(b.right, b.up), b.forward), id).toBeCloseTo(-1, 9);
      const back = convertPose(convertPose(pose, pose.frame === 'body' ? 'fixed' : 'body', 33), pose.frame, 33);
      expect(distance(back.position, pose.position)).toBeLessThan(1e-6);
    }
  });
});

describe('se déplacer', () => {
  it('reconnaît les régions', () => {
    const at = (x: number, r: number): string => ark.region(polarPoint(x, r, 50));
    expect([at(0, 3000), at(0, 300), at(0, 4960), at(0, 6000), at(4000, 1000), at(0, 520), at(11000, 0)]).toEqual(['habitat', 'tunnel', 'wall', 'outside', 'outside', 'wall', 'outside']);
  });
  it('ne traverse la coque que par le secteur ouvert ou le tunnel', () => {
    const inside = polarPoint(0, 4000, -60), outside = polarPoint(0, 9000, -60);
    expect(ark.crossesShell(inside, outside, 'body', start)).toBe(true);
    expect(ark.crossesShell(inside, outside, 'body', opened)).toBe(false);
    expect(ark.crossesShell(bodyToFixed(inside, 90), bodyToFixed(outside, 90), 'fixed', { ...opened, rotation: 90 })).toBe(false);
    expect(ark.crossesShell([-4000, 0, -230], [4000, 0, -230], 'body', start)).toBe(false);
  });
  it('voit le bouclier d\'eau là où il est dessiné, pendant qu\'il se vide et se remplit', () => {
    const attached = (part: string, state: ArkState): Vec3[] => { const { mesh } = ark.parts.find((p) => p.id === part)!.shape(state, 'bas')[0], p = mesh.positions; return Array.from({ length: mesh.vertexCount }, (_, i): Vec3 => [p[3 * i], p[3 * i + 1], p[3 * i + 2]]).filter((_, i) => i % 37 === 0); };
    for (const flip of [0, 0.03, 0.06, 0.5, 0.72, 0.77, 1]) for (const part of ['rear-cone', 'skirt']) for (const p of attached(part, { ...start, flip })) {
      expect(ark.obstacleDistance(p, 'fixed', { ...start, flip }), `${part}, bascule ${flip}`).toBeLessThan(0.5);
    }
  });
  it('tient le mât, le palier et le bord du corps pour des obstacles là où ils sont dessinés', () => {
    // Les angles des colliers et les facettes dépassent du rayon annoncé de moins d'un mètre.
    for (const from of [ark, wider]) {
      const state = from.stateAt(0), surface = (part: string) => placedVertices(partOf(part, from), state);
      for (const part of ['mast', 'mast-collars', 'mast-tip-collars', 'mast-nodes', 'bearing']) for (const { x, r, instance } of surface(part)) { expect(Math.abs(x), `${part}, ${instance}`).toBeLessThan(from.mastReach + 1); expect(r, `${part}, ${instance}, x ${x}`).toBeLessThan(from.mastOuterAt(x) + 1); }
      // Les corps de la coque et des fonds : la caméra s'arrête à un mètre et demi, les sillons en ont un, et les rangs en quinconce de la marche, une demi-largeur de toron, quatre.
      for (const part of ['hull', 'caps-outer']) for (const [i, { x, r }] of surface(part).entries()) if (i % 7 === 0) expect(from.obstacleDistance(polarPoint(x, r, 50), 'body', state), `${part}, x ${x}, r ${r}`).toBeLessThan(5);
    }
  });
  it('mesure la distance aux obstacles', () => {
    const d = (p: Vec3, frame: 'body' | 'fixed' = 'body', state = start): number => ark.obstacleDistance(p, frame, state);
    expect(d(polarPoint(0, 5050, -115))).toBeCloseTo(50, 3);
    const person = ark.namedPoint('silhouette', start).position;
    expect(d(person)).toBeLessThan(2);
    expect(d([30000, 0, 0])).toBeCloseTo(17430, 0);
    // Au milieu du secteur ouvert, la paroi est au bord, pas sous les pieds.
    expect(d(polarPoint(0, 4960, -60), 'body', opened)).toBeGreaterThan(1000);
    // La glace fond : on s'éloigne d'elle.
    expect(d([11000, 0, -2000], 'fixed', ark.voyageState('b'))).toBeGreaterThan(d([11000, 0, -2000], 'fixed') + 1000);
  });
});

describe('lumière de référence', () => {
  it('suit le profil de la documentation, relevé au plancher, et l\'inclinaison loin du milieu', () => {
    // À l'est de 0°, le profil descend en ligne droite de 1 à 0, bord du creux de la tente froide. Inclinaisons calculées à part.
    const [[dark], [dawn]] = ark.parameters.list<readonly number[]>('source_lumineuse.profil_eclairement').filter(([, share]) => share === 0), east = (lon: number): number => 0.3 + 0.7 * (1 - lon / dark);
    for (const [lon, x, gain, expected] of [[0, 0, 1, 1], [75, 0, east(75), east(75)], [149, 0, east(149), east(149)], [(dark + dawn) / 2, 0, 0.3, 0.3], [-62, 0, 0.706, 0.706], [0, 3000, 1, 0.9511], [90, -4500, east(90), east(90) * 0.84632]]) {
      const p = ark.geometry.surfacePoint(lon, x, 0);
      expect(ark.light.gain(lon)).toBeCloseTo(gain, 4); expect(ark.light.irradiance(p, scale(radial(lon), -1))).toBeCloseTo(expected, 4);
    }
  });
  it('voile les lointains comme un air pur : peu, et surtout dans le bleu', () => {
    // Diffusion de Rayleigh, formule de Strutt, air à 1013 hPa et 15 °C : longueur d'onde (nm) et indice de réfraction des trois couleurs.
    const rayleigh = ([nanometers, index]: readonly [number, number]): number => {
      const square = index ** 2, molecules = 2.547e25, depolarization = 1.05;
      return 24 * Math.PI ** 3 * (square - 1) ** 2 * depolarization / ((nanometers * 1e-9) ** 4 * molecules * (square + 2) ** 2);
    };
    ([[650, 1.0002763], [550, 1.0002778], [450, 1.0002805]] as const).forEach((color, i) => expect(ark.light.settings.airExtinction[i] / rayleigh(color)).toBeCloseTo(1, 1));
    expect(ark.light.transmittance(1e4).map((t) => Number(t.toFixed(3)))).toEqual([0.944, 0.891, 0.771]);
    // Du noir vu à 10 km devient un bleu sombre.
    const [red, green, blue] = ark.light.applyAir([0, 0, 0], 1e4);
    expect(red).toBeLessThan(0.03); expect(green).toBeGreaterThan(red); expect(blue).toBeGreaterThan(1.9 * green);
  });
});

describe("interpolation de l'état", () => {
  it('va de l\'un à l\'autre, et ouvre le corps là où il doit l\'être', () => {
    const a = start, b = { ...ark.voyageState('a3'), opening: { longitude: 170, width: 80 } };
    expect(interpolateState(a, b, 0)).toBe(a); expect(interpolateState(a, b, 1)).toBe(b);
    const middle = interpolateState(a, b, 0.5);
    expect(middle.flip).toBe(0.5); expect(middle.opening).toEqual({ longitude: 170, width: 40 });
    expect(interpolateState({ ...a, opening: { longitude: 170, width: 10 } }, { ...a, opening: { longitude: -170, width: 10 } }, 0.5).opening.longitude).toBe(-180);
  });
});

describe('afficheur factice', () => {
  it('tient la pose, l\'état et les comptes sans rien dessiner', async () => {
    const viewer = createFakeViewer(ark);
    await viewer.ready;
    const step = dataset.content.steps[0], state = ark.resolveState(step.state), pose = ark.resolveView(step.view, state);
    viewer.setState(state); viewer.setPose(pose); viewer.resize(800, 600, 1); viewer.render(0);
    await viewer.settle();
    expect(viewer.pose).toBe(pose); expect(viewer.state).toBe(state);
    expect(viewer.counters().triangles).toBe(ark.count(state, viewer.quality).drawnTriangles);
    viewer.setQuality('bas'); viewer.render(0);
    expect(viewer.counters().triangles).toBe(ark.count(state, 'bas').drawnTriangles);
    expect(await viewer.pick(1, 1)).toBeNull();
    viewer.dispose();
  });
});
