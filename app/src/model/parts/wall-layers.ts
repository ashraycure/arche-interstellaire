// Les couches de la paroi, du vide vers l'océan, et le découpage de leurs rangs de torons en bandes prêtes pour le motif `torons`.
// L'ordre et le nombre des rangs viennent de `paroi_perimetrique.coupe_dessin` ; les épaisseurs se recalculent, pour suivre le diamètre du
// toron et l'épaisseur de la paroi. Groupe « coupe ».
import { hexToLinear } from '../math.ts';
import type { Geometry } from '../geometry.ts';

/** Bois vu en bout, et vu en long : le bout d'une fibre est toujours plus sombre. Le motif y ajoute le canal, les joints et le grain. */
export const END_GRAIN = hexToLinear('#b07c48'), LONG_GRAIN = hexToLinear('#e3c08a');

/** `skin` : épiderme ; `around` : torons qui font le tour du corps ; `along` : torons dans le plan de l'axe, suite des fonds ; `gap` : vide. */
export type LayerKind = 'skin' | 'around' | 'along' | 'gap';
/** Une couche, entre deux profondeurs comptées depuis la face tournée vers l'espace (m). `first` : rang de son premier rang de torons dans la paroi. */
export interface Layer { readonly kind: LayerKind; readonly rows: number; readonly first: number; readonly from: number; readonly to: number }
/**
 * Bande d'une couche, du centre d'un rang au centre du suivant, ou d'un rang au bord. `v0`, `v1` : coordonnée v du motif à ses deux bords ;
 * `row` : rang dont elle part, qui dit si ses torons sont décalés d'un demi-pas.
 */
export interface Strip { readonly from: number; readonly to: number; readonly v0: number; readonly v1: number; readonly row: number }

const ROW = Math.sqrt(3) / 2;
/** Épaisseur de `rows` rangs emboîtés, en diamètres. */
const stacked = (rows: number): number => 1 + (rows - 1) * ROW;

export function createWallLayers({ parameters, size }: Geometry, film: number) {
  const diameter = parameters.number('toron.diametre'), skin = parameters.number('epiderme.epaisseur'), thickness = parameters.number('paroi_perimetrique.epaisseur');
  /** Pas réel le long de l'axe : celui du motif des bourrelets de la coque, un nombre entier de torons d'un bout à l'autre, le premier bord à la face arrière. */
  const length = 2 * size.halfLength, period = length / Math.round(length / diameter);

  /** Empile des couches entre deux profondeurs ; les torons se serrent ou s'écartent pour remplir exactement la place. */
  function stack(kinds: readonly { readonly kind: LayerKind; readonly rows: number; readonly fixed?: number }[], total: number): Layer[] {
    const fixed = kinds.reduce((t, k) => t + (k.fixed ?? 0), 0), wood = kinds.reduce((t, k) => t + (k.fixed === undefined ? stacked(k.rows) : 0), 0), unit = (total - fixed) / wood;
    let depth = 0, row = 0;
    return kinds.map(({ kind, rows, fixed: own }) => {
      const from = depth, first = row;
      depth += own ?? stacked(rows) * unit;
      // Les torons des fonds ont leur propre quinconce ; ceux du tour gardent la leur de part et d'autre de ces bandes.
      if (kind === 'around') row += rows;
      return { kind, rows, first: kind === 'around' ? first : 0, from, to: depth };
    });
  }

  // La coque. Les rangs que `nombre_rangs` compte de plus ou de moins que la table vont à la dernière couche, côté océan.
  const table = parameters.list<readonly [string, number]>('paroi_perimetrique.coupe_dessin').map(([name]) => {
    const rows = /^(\d+) rangs? /.exec(name);
    if (rows) return { kind: 'around' as const, rows: Number(rows[1]) };
    if (/radiaux/.test(name)) return { kind: 'along' as const, rows: 1 };
    if (/épiderme/.test(name)) return { kind: 'skin' as const, rows: 0, fixed: skin };
    throw new Error(`paroi_perimetrique.coupe_dessin : couche que la coupe ne sait pas dessiner, « ${name} »`);
  });
  const missing = Math.round(parameters.number('paroi_perimetrique.nombre_rangs')) - table.reduce((t, l) => t + (l.kind === 'around' ? l.rows : 0), 0), last = table.map((l) => l.kind).lastIndexOf('around');
  const hull = stack(table.map((l, k) => (k === last ? { ...l, rows: Math.max(1, l.rows + missing) } : l)), thickness - film);

  // Un fond : l'épiderme, puis des épaisseurs de torons en rayons que le vide sépare.
  const walls = Math.max(1, Math.round(parameters.number('paroi_radiale.nombre_epaisseurs'))), rows = Math.max(1, Math.round(parameters.number('paroi_radiale.nombre_rangs')));
  const gap = { kind: 'gap' as const, rows: 0, fixed: parameters.number('interparoi.largeur') / Math.max(1, walls - 1) };
  const cap = stack([{ kind: 'skin', rows: 0, fixed: skin }, ...Array.from({ length: walls }, (_, k) => [...(k ? [gap] : []), { kind: 'along' as const, rows }]).flat()], size.neckAirRadius - size.neckRadius);

  /** Profondeur des centres d'un rang d'une couche. */
  const center = ({ rows: n, from, to }: Layer, k: number): number => from + (to - from) * (1 / 2 + k * ROW) / stacked(n);
  function strips(layer: Layer): Strip[] {
    const { rows: n, first, from, to } = layer, R = diameter / 2;
    return [
      { from, to: center(layer, 0), v0: -R, v1: 0, row: first },
      ...Array.from({ length: n - 1 }, (_, k) => ({ from: center(layer, k), to: center(layer, k + 1), v0: 0, v1: diameter * ROW, row: first + k })),
      // Au-delà du dernier rang, v décroît : le motif n'y cherche pas de rang suivant.
      { from: center(layer, n - 1), to, v0: 0, v1: -R, row: first + n - 1 },
    ];
  }
  /** Décalage d'un rang sur deux, d'une demi-période. */
  const shift = (row: number): number => (row & 1 ? period / 2 : 0);
  return { hull, cap, diameter, period, skin, thickness, film, strips, center, shift, rowStep: diameter * ROW };
}
export type WallLayers = ReturnType<typeof createWallLayers>;
