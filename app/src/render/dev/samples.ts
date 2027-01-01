// Pièces d'essai des contrôles de rendu : une par mécanisme du détail, loin devant l'arche, et qui n'en font pas partie. Elles servent aussi
// d'exemples. Les mesures attendues sont dans outils/rendu/controles/socle.mjs.
import type { Material, Part, Vec3 } from '../../app/contracts.ts';
import { createPartMaker, cross, eyeLongitude, normalize, quaternionFromBasis, snapToPeriod, type Ark } from '../../model/index.ts';
import type { Builder } from '../../model/mesh.ts';
import { cableBetween, unitCable } from '../../model/parts/part.ts';

/** Où elles sont (m), et leurs cotes. Lues par les contrôles : `sampleSizes`. */
export const SAMPLES = {
  reach: { at: [60000, 0, 0], side: 10, smallest: 0.1 },
  /** Un fil tendu devant la pièce à portée, à cette hauteur, et à cet écart de son milieu : rang d'avant elle dans la liste. */
  wire: { above: 2, aside: 3, radius: 0.2, length: 6 },
  /** Deux fils croisés : le premier de la liste, le long de X, passe devant le second, le long de Z, à cette hauteur au-dessus de lui. */
  crossed: { at: [60000, -2000, 0], above: 2, radius: 0.2, length: 6 },
  levels: { at: [60000, 2000, 0], side: 10, loses: [0.1, 0.5], cells: [4, 2, 1] },
  /** Carrés de 4 m tous les 10 m le long de z ; trois autour de l'œil. */
  row: { at: [60000, 4000, 0], side: 4, period: 10 },
  /** Carrés autour de l'axe, tous les dixièmes de degré, dans le référentiel du corps ; trois autour de l'œil. */
  ring: { x: 60000, r: 5000, side: 4, period: 0.1 },
  grain: { at: [60000, 6000, 0], side: 40, offset: [-700, 1300] },
  volume: { at: [60000, 10000, 0], side: 40 },
  streaks: { at: [60000, 12000, 0], side: 40, offset: [-70, 130] },
  raised: { at: [60000, 8000, 0], side: 20, uv: [3.7, 5.2] },
} as const;

const white: Omit<Material, 'id' | 'pattern'> = { color: '#ffffff', colorLinear: [1, 1, 1], roughness: 1, metalness: 0, lighting: 'exterior', opacity: 1, emissive: 0, followsEngines: false, doubleSided: false };
export const SAMPLE_MATERIALS: Readonly<Record<string, Material>> = {
  essai: { ...white, id: 'essai', pattern: null },
  'essai-vitre': { ...white, id: 'essai-vitre', pattern: null, opacity: 0.3 },
  'essai-grain': { ...white, id: 'essai-grain', pattern: { type: 'grain', size: 5, octaves: 3, contrast: 0.5, relief: 0, solid: false } },
  'essai-volume': { ...white, id: 'essai-volume', pattern: { type: 'grain', size: 5, octaves: 3, contrast: 0.5, relief: 0, solid: true } },
  'essai-stries': { ...white, id: 'essai-stries', pattern: { type: 'streaks', width: 3, length: 9, contrast: 0.4, cracks: 0.5, relief: 0 } },
  'essai-relief': { ...white, id: 'essai-relief', pattern: { type: 'grain', size: 1, octaves: 1, contrast: 0, relief: 100, solid: false } },
};

/** Carré de côté `side` centré en 0, normale +Y (ou -Y), en `cells` × `cells` mailles ; uv en mètres depuis un point choisi, ou toutes égales. */
function square(b: Builder, side: number, cells = 1, uvAt: (x: number, z: number) => readonly [number, number] = () => [0, 0], facing: 1 | -1 = 1): void {
  const start = b.count;
  for (let i = 0; i <= cells; i++) for (let k = 0; k <= cells; k++) { const x = side * (i / cells - 0.5), z = side * (k / cells - 0.5); b.vertex([x, 0, z], [0, facing, 0], uvAt(x, z)); }
  b.grid(start, cells, cells);
}

export function sampleParts(ark: Ark): readonly Part[] {
  const { representation } = ark.data.content, make = createPartMaker({ ...representation, materials: [...representation.materials, ...Object.keys(SAMPLE_MATERIALS).map((id) => ({ ...white, id, pattern: null }))] });
  // Tournées vers la lumière du dehors, pour être bien éclairées.
  const normal = normalize(representation.light.exteriorDirection), X = normalize([normal[1], -normal[0], 0]), Z = cross(X, normal), facing = quaternionFromBasis(X, normal, Z);
  const still = (at: Vec3) => ({ list: () => [{ id: 'seul', anchor: at, quaternion: facing }] });
  const { reach, wire, crossed, levels, row, ring, grain, volume, streaks, raised } = SAMPLES;
  const wireEnd = (s: number): Vec3 => [0, 1, 2].map((k) => reach.at[k] + normal[k] * wire.above + Z[k] * wire.aside + X[k] * s * wire.length / 2) as unknown as Vec3;
  return [
    make({ id: 'essai-fil', element: 'essai', frame: 'fixed', material: 'essai', thin: { radius: wire.radius }, shape: { fill: unitCable }, placement: { list: () => [cableBetween('fil', wireEnd(-1), wireEnd(1), wire.radius)] } }),
    // `essai-croix-ame` : l'âme opaque qui leur rend l'ordre des distances, comme aux câbles du palier.
    ...[['essai-croix', 1], ['essai-croix-ame', 0.95]].map(([id, share]) => make({
      id: id as string, element: 'essai', frame: 'fixed', material: 'essai', ...(share === 1 && { thin: { radius: crossed.radius } }), shape: { fill: (b, d) => (share === 1 ? unitCable(b, d) : b.tube([0, 0, 0], [1, 0, 0], share as number, share as number, 8)) },
      placement: { list: () => ([[X, crossed.above], [Z, 0]] as const).map(([way, up], k) => { const end = (s: number): Vec3 => [0, 1, 2].map((a) => crossed.at[a] + normal[a] * up + way[a] * s * crossed.length / 2) as unknown as Vec3; return cableBetween(`fil-${k}`, end(-1), end(1), crossed.radius); }) },
    })),
    make({ id: 'essai-portee', element: 'essai', frame: 'fixed', material: 'essai', smallest: reach.smallest, fades: true, shape: { fill: (b) => square(b, reach.side) }, placement: still(reach.at) }),
    make({
      id: 'essai-niveaux', element: 'essai', frame: 'fixed', material: 'essai', placement: still(levels.at),
      shape: { fill: (b) => square(b, levels.side, levels.cells[0]), coarser: levels.loses.map((loses, k) => ({ loses, fill: (b: Builder) => square(b, levels.side, levels.cells[k + 1]) })) },
    }),
    make({
      id: 'essai-rangee', element: 'essai', frame: 'fixed', material: 'essai', shape: { fill: (b) => square(b, row.side) },
      placement: { follow: { step: 0.5, most: 3, place(out, eye) { const z = snapToPeriod(eye[2], row.period); for (let k = -1; k <= 1; k++) out.add(row.at[0], row.at[1], z + k * row.period); } } },
    }),
    make({
      id: 'essai-anneau', element: 'essai', frame: 'body', material: 'essai', shape: { fill: (b) => square(b, ring.side, 1, undefined, -1) },
      placement: { follow: { step: 0.5, most: 3, place(out, eye) { const lon = snapToPeriod(eyeLongitude(eye), ring.period); for (let k = -1; k <= 1; k++) out.addAround(ring.x, ring.r, lon + k * ring.period); } } },
    }),
    make({ id: 'essai-grain', element: 'essai', frame: 'fixed', material: 'essai-grain', shape: { fill: (b) => square(b, grain.side, 1, (x, z) => [x + grain.offset[0], z + grain.offset[1]]) }, placement: still(grain.at) }),
    make({ id: 'essai-volume', element: 'essai', frame: 'fixed', material: 'essai-volume', shape: { fill: (b) => square(b, volume.side) }, placement: still(volume.at) }),
    make({ id: 'essai-stries', element: 'essai', frame: 'fixed', material: 'essai-stries', shape: { fill: (b) => square(b, streaks.side, 1, (x, z) => [x + streaks.offset[0], z + streaks.offset[1]]) }, placement: still(streaks.at) }),
    make({ id: 'essai-relief', element: 'essai', frame: 'fixed', material: 'essai-relief', shape: { fill: (b) => square(b, raised.side, 1, () => raised.uv) }, placement: still(raised.at) }),
  ];
}
