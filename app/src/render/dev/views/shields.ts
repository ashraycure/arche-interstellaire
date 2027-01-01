// Groupe « boucliers » : glace, bouclier d'eau, télescopes, radars.
import { toPolar } from '../../../model/index.ts';
import { onInstance, type Place, type ViewGroup } from './view.ts';

/** Sur un gradin de la face avant : le dessus d'hexagone le plus proche de ce rayon (part de celui de la face) et de cette longitude. */
const onBench = (share: number, lon: number, [along, out, around] = [0, 0, 0]): Place => ({ parts, parameters }, state) => {
  const part = parts.find((p) => p.id === 'ice-benches')!, { positions, normals, indices } = part.shape(state, 'haut')[0].mesh, { anchors } = part.placement(state), wanted = share * parameters.number('bouclier_carburant.rayon_avant');
  let best = Infinity, found = [0, 0, 0];
  // Le milieu d'un triangle du dessus : ni un bord, ni un joint.
  for (let i = 0; i < indices.length; i += 3) if (normals[3 * indices[i]] > 0.5) {
    const middle = [0, 1, 2].map((a) => (positions[3 * indices[i] + a] + positions[3 * indices[i + 1] + a] + positions[3 * indices[i + 2] + a]) / 3), p = toPolar([middle[0], middle[1], middle[2]]);
    const gap = Math.hypot(p.r - wanted, (p.lon - lon) * Math.PI / 180 * wanted);
    if (gap < best) { best = gap; found = [p.x + anchors[0], p.r, p.lon]; }
  }
  return { polar: [found[0] + along, found[1] + out, found[2] + Math.atan2(around, found[1]) * 180 / Math.PI] };
};
/** Au bord d'un gradin entier, vers le milieu d'un côté, à tant de mètres vers la proue et vers le milieu de l'hexagone : là où court une main courante. */
const onBenchEdge = (share: number, along: number, inside: number, aside = 0): Place => ({ parts, parameters }, state) => {
  const part = parts.find((p) => p.id === 'ice-benches')!, { positions: p, normals, indices } = part.shape(state, 'haut')[0].mesh, { anchors } = part.placement(state), wanted = share * parameters.number('bouclier_carburant.rayon_avant'), side = parameters.number('petale.largeur_hexagone') / Math.sqrt(3);
  let best = Infinity, found = [0, 0, 0];
  for (let i = 0; i < indices.length; i += 3) for (let e = 0; e < 3; e++) if (normals[3 * indices[i]] > 0.5) {
    const [a, b, c] = [0, 1, 2].map((k) => 3 * indices[i + (e + k) % 3]), dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], l = Math.hypot(dy, dz);
    // Un côté d'hexagone entier, et non une diagonale ou le bord d'un bloc.
    if (Math.abs(l - side) > side / 10) continue;
    const y = (p[a + 1] + p[b + 1]) / 2, z = (p[a + 2] + p[b + 2]) / 2, s = (p[c + 1] - y) * -dz + (p[c + 2] - z) * dy > 0 ? 1 / l : -1 / l, gap = Math.abs(Math.hypot(y, z) - wanted) + Math.abs(z - wanted);
    if (gap < best) { best = gap; found = [p[a] + anchors[0] + along, y - dz * s * inside + dy / l * aside, z + dy * s * inside + dz / l * aside]; }
  }
  const { x, r, lon } = toPolar([found[0], found[1], found[2]]);
  return { polar: [x, r, lon] };
};
/** Sur la lèvre d'une fente du bouclier d'eau, au bout libre du cône. */
const onSlit = (offset: readonly [number, number, number]) => ({ named: 'bord_cone', offset }) as const;

export const shieldViews: ViewGroup = {
  views: {
    glace: { view: { position: { polar: [17500, 7500, 75] }, target: { polar: [6500, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 0 } },
    'glace-vol-libre': { view: { position: { polar: [13500, 7500, 75] }, target: { polar: [4500, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 800 } },
    'glace-flanc': { view: { position: { polar: [15000, 9000, 20] }, target: { polar: [7500, 3000, 10] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 0 } },
    'glace-mince': { view: { position: { polar: [13500, 7500, 75] }, target: { polar: [4500, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { ice: 0.9 } },
    'glace-poupe': { view: { position: { polar: [-13500, 7500, 75] }, target: { polar: [-4500, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { ice: 0.9, flip: 1, engines: 0 } },
    'bouclier-eau': { view: { position: { polar: [-17000, 6000, 75] }, target: { polar: [-8500, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { date: 0, engines: 0 } },
    'bouclier-eau-vidange': { view: { position: { polar: [-17000, 6000, 75] }, target: { polar: [-8500, 0, 0] }, up: 'axis', fov: 45, frame: 'fixed' }, state: { ice: 0.9, flip: 0.05, engines: 0 } },
  },
  closeUps: {
    glace: { part: 'ice-shield', target: { named: 'bord_glace', offset: [0, -250, 600] }, from: { named: 'bord_glace', offset: [1000, 150, 900] }, frame: 'fixed' },
    gradins: { part: 'ice-benches', target: onBench(0.8, 100), from: onBench(0.8, 100, [900, 250, 500]), frame: 'fixed' },
    'glace-vol-libre': { part: 'ice-shield', target: { named: 'bord_glace', offset: [0, -250, 600] }, from: { named: 'bord_glace', offset: [1000, 150, 900] }, frame: 'fixed', state: { date: 800 } },
    'main-courante': { part: 'ice-rails', target: onBenchEdge(0.85, 1, 1.5), from: onBenchEdge(0.85, 3, 9, 7), up: 'axis', frame: 'fixed', distances: ['50m', 'contact'] },
    'hauban-de-proue': { part: 'ice-stays', target: onInstance('ice-stays', 1 / 4, [6, -10, 0]), from: onInstance('ice-stays', 1 / 4, [800, 500, 400]), frame: 'fixed' },
    telescope: { part: 'telescopes', target: onInstance('telescopes', 1 / 4), from: onInstance('telescopes', 1 / 4, [1000, 500, 200]), frame: 'fixed' },
    'pied-de-telescope': { part: 'telescope-frames', target: onInstance('telescope-frames', 1 / 4, [40, 375, 0]), from: onInstance('telescope-frames', 1 / 4, [240, 1375, 300]), frame: 'fixed', distances: ['5km', '50m'] },
    radar: { part: 'radars', target: onInstance('radars', 1 / 4), from: onInstance('radars', 1 / 4, [1000, 500, 200]), frame: 'fixed' },
    jupe: { part: 'skirt', target: { named: 'bord_jupe', offset: [0, 0, 0] }, from: { named: 'bord_jupe', offset: [300, 1000, 300] }, frame: 'fixed' },
    'cone-arriere': { part: 'rear-cone', target: { named: 'bord_cone', offset: [0, 0, 0] }, from: { named: 'bord_cone', offset: [-600, 1000, 300] }, frame: 'fixed' },
    'fente-du-cone': { part: 'rear-cone', target: onSlit([0, 0, -1000]), from: onSlit([-1000, 300, -1000]), frame: 'fixed', distances: ['5km', '50m'] },
  },
};
