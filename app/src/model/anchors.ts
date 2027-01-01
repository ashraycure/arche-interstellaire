// Où accrocher l'étiquette d'un élément : des points parlants de ses pièces, du côté de la caméra. Le modèle les donne ; le rendu choisit,
// projette et dit s'ils se voient. Aussi : quelles pièces montrent un élément, pour le mettre en avant.
import type { ArkState, Frame, Part, Vec3 } from '../app/contracts.ts';
import type { Dataset } from '../data/content.ts';
import { DEG, lerp } from './math.ts';
import type { Flip } from './flip.ts';
import type { Geometry } from './geometry.ts';
import type { Ice } from './ice.ts';
import { instanceMatrix } from './mesh.ts';

/** Un point possible. `part` : pièce dont il touche la surface ; absente de l'image, le point l'est aussi. */
export type AnchorCandidate =
  /** Sur un cercle autour de l'axe, à la longitude de la caméra (à l'opposé si la surface regarde l'axe), ou à `lon` si elle est donnée. `r` : NaN si la pièce manque. */
  | { readonly kind: 'ring'; readonly part: string; readonly frame: Frame; readonly x: (state: ArkState) => number; readonly r: (state: ArkState) => number; readonly inward: boolean; readonly lon?: (state: ArkState) => number }
  | { readonly kind: 'point'; readonly part: string; readonly frame: Frame; readonly position: Vec3; /** Ne sert que de plus près que cela, en mètres. */ readonly within?: number }
  /** Milieu d'un exemplaire, ou son point `at` dans le repère du maillage ; `share` : son rang, en part de leur nombre. */
  | { readonly kind: 'instance'; readonly part: string; readonly frame: Frame; readonly share: number; readonly at?: Vec3 };
export interface ElementAnchors {
  readonly element: string;
  /** Pièces qui montrent l'élément, ou ses parties s'il n'a pas de pièce à lui. */
  readonly parts: ReadonlySet<string>;
  readonly candidates: readonly AnchorCandidate[];
}

/** Points gardés par élément, au plus. */
const MOST = 30;
/** Au-dessus de la surface, en mètres : l'ancre ne se confond pas avec elle. */
const LIFT = 2;
const spread = <T>(list: readonly T[], most = MOST): readonly T[] => (list.length <= most ? list : Array.from({ length: most }, (_, k) => list[Math.floor((k + 0.5) * list.length / most)]));

export function createAnchors({ nomenclature }: Dataset, { size, parameters, cells, capOuterAt, capAirAt, sourceRadius, mastRadius, surfacePoint, terrainAltitude, tileAt, arcsBetweenReliefs, reliefLongitudes }: Geometry, ice: Ice, flip: Flip, parts: readonly Part[], start: ArkState) {
  const byId = new Map(parts.map((p) => [p.id, p])), L = size.halfLength, R = size.radius;
  const ring = (part: string, x: number | ((state: ArkState) => number), r: number | ((state: ArkState) => number), inward = false, lon?: (state: ArkState) => number): AnchorCandidate =>
    ({ kind: 'ring', part, frame: byId.get(part)!.frame, x: typeof x === 'number' ? () => x : x, r: typeof r === 'number' ? () => r : r, inward, ...(lon && { lon }) });
  const ground = (part: string, lon: number, x: number, altitude: number): AnchorCandidate => ({ kind: 'point', part, frame: 'body', position: surfacePoint(lon, x, altitude + LIFT) });
  const both = (x: number): readonly number[] => [x, -x];

  const capRadii = [(size.neckRadius + R) / 2, lerp(size.neckRadius, R, 3 / 4)], lake = parameters.number('reseau_fluvial.niveau');
  // La coque se montre entre deux passerelles, qui la cacheraient.
  const decks = ((p) => (p ? Array.from({ length: p.placement(start).count }, (_, i) => p.placement(start).anchors[3 * i]) : []))(byId.get('walkways')).sort((a, b) => a - b);
  const betweenDecks = (x: number): number => { const k = decks.findIndex((d) => d > x); return k > 0 ? (decks[k - 1] + decks[k]) / 2 : x; };
  const hull = [0, L / 2, -L / 2].map((x) => ring('hull', betweenDecks(x), R + LIFT));
  const tiles = spread(cells.filter((c) => c.tile && c.scale === 1)), onTiles = tiles.map((c) => ground('tiles', c.lon, c.x, size.groundAltitude));
  const walkways = (): AnchorCandidate[] => { const { anchors, count } = byId.get('walkways')!.placement(start); return [1 / 2, 3 / 8, 5 / 8, 1 / 4, 3 / 4, 1 / 8, 7 / 8].map((t) => ring('walkways', anchors[3 * Math.floor(t * count)], R + LIFT)); };
  /** Points d'un maillage, pris au long de sa liste de sommets : pour une toile, à mi-largeur de quelques rangées. */
  const onMesh = (part: string, shares: readonly number[]): AnchorCandidate[] => {
    const { mesh } = byId.get(part)!.shape(start, 'haut')[0], placed = byId.get(part)!.placement(start), m = new Float64Array(4 * 4), { frame } = byId.get(part)!;
    return Array.from({ length: placed.count }, (_, i) => shares.map((t): AnchorCandidate => {
      instanceMatrix(placed, i, undefined, m);
      const v = 3 * Math.floor(t * (mesh.vertexCount - 1)), p = mesh.positions, at = (k: number): number => m[k] * p[v] + m[4 + k] * p[v + 1] + m[8 + k] * p[v + 2] + m[4 * 3 + k];
      return { kind: 'point', part, frame, position: [at(0), at(1), at(2)] };
    })).flat();
  };
  /** Milieu d'un cône du bouclier d'eau, du côté où il est en place. */
  const shield = (part: string, freeX: number, freeRadius: number): AnchorCandidate => {
    const attach = L + size.corollaClearance, length = Math.abs(freeX) - L;
    return ring(part, (s) => flip.waterShield(s.flip).side * (attach + length * (1 - flip.waterShield(s.flip).extent / 2)),
      (s) => { const { extent } = flip.waterShield(s.flip); return extent > 0 ? lerp(size.corollaRadius, freeRadius, 1 - extent / 2) + LIFT : NaN; });
  };
  const iceOn = (side: 1 | -1, s: ArkState) => { const moved = flip.iceTransfer(s.flip); return ice.shape(ice.mass * (1 - s.ice) * (side > 0 ? 1 - moved : moved)); };
  const iceRings = ([1, -1] as const).flatMap((side) => {
    const edge = L + size.iceClearance, thickness = (s: ArkState): number => iceOn(side, s).thickness, there = (s: ArkState, r: number): number => (thickness(s) > LIFT ? r : NaN);
    return [ring('ice-shield', (s) => side * (edge + thickness(s) / 2), (s) => there(s, ice.frontRadius(thickness(s) / 2) + LIFT)), ring('ice-shield', (s) => side * (edge + thickness(s) + LIFT), (s) => there(s, ice.frontRadius(thickness(s)) * 0.9))];
  });
  /** Sur la face des moteurs, au milieu de chaque pétale : le milieu de son épaisseur serait caché par le fond de ses propres cellules. */
  const petals = (): AnchorCandidate[] => { const { count } = byId.get('petal-slab')!.placement(start); return Array.from({ length: count }, (_, k): AnchorCandidate => ({ kind: 'instance', part: 'petal-slab', frame: 'fixed', share: (k + 0.5) / count, at: [0, size.petalLength / 2, LIFT] })); };
  const skirt = shield('skirt', size.skirtX, size.skirtRadius), cone = shield('rear-cone', size.coneX, size.coneRadius);
  const town = cells.find((c) => c.nature === 'ville');
  const sliceRadius = (size.wallInnerRadius + R) / 2;

  /** Corps ouvert seulement : milieu d'une pièce du bloc de paroi, et points des deux tranches (x, r). */
  let front: number | null = null;
  const blockFront = (): number => front ??= Math.min(...parts.filter((p) => p.id.startsWith('block-')).map((p) => { const { positions, vertexCount } = p.shape(start, 'bas')[0].mesh; let least = Infinity; for (let i = 0; i < vertexCount; i++) least = Math.min(least, positions[3 * i]); return least; }));
  const block = (part: string): AnchorCandidate => {
    // Au milieu de la face perpendiculaire à l'axe, du côté de la poupe : celle où l'on voit les couches et le peigne. L'origine du bloc est un coin.
    const { positions: p, vertexCount } = byId.get(part)!.shape(start, 'bas')[0].mesh, low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < vertexCount; i++) for (let k = 0; k < 3; k++) { low[k] = Math.min(low[k], p[3 * i + k]); high[k] = Math.max(high[k], p[3 * i + k]); }
    // Devant la face la plus avancée de tout le bloc, et non de cette seule pièce : les couches sont en retrait l'une sur l'autre, et une
    // accroche posée au ras d'une couche du fond serait cachée par celles de devant.
    // En travers, au cœur de la matière de la pièce (moyenne de ses sommets) et non au milieu de son encombrement : les couches s'enveloppent,
    // leurs milieux se confondraient, et deux étiquettes ne se montrent pas au même endroit.
    const mean = [1, 2].map((k) => { let sum = 0; for (let i = 0; i < vertexCount; i++) sum += p[3 * i + k]; return sum / vertexCount; });
    return { kind: 'instance', part, frame: 'body', share: 0, at: [blockFront() - LIFT / 4, mean[0], mean[1]] };
  };
  /** Au-dessus de la personne en scaphandre, à cette hauteur (m) : sur la passerelle, ce qui est à la longitude de la caméra est hors champ. */
  const suit = (part: string, up: number): AnchorCandidate[] => {
    const { anchors: a, count } = byId.get('walkway-suit')!.placement(start), r = Math.hypot(a[1], a[2]);
    return count ? [{ kind: 'point', part, frame: 'body', within: 2 * parameters.number('passerelle.espacement'), position: [a[0], a[1] * (r - up) / r, a[2] * (r - up) / r] }] : [];
  };
  const onSlices = (part: string, points: readonly (readonly [number, number])[]): AnchorCandidate[] => points.flatMap(([x, r]) => [0, 1 / 2].map((share): AnchorCandidate => ({ kind: 'instance', part, frame: 'body', share, at: [x, -r, LIFT] })));
  const capGap = capRadii.flatMap((r) => both((capOuterAt(r).x + capAirAt(r).x) / 2).map((x) => [x, r] as const));

  /** Éléments dont le milieu des exemplaires ne dirait rien : surfaces autour de l'axe, sol, toiles. */
  const special: Readonly<Record<string, () => readonly AnchorCandidate[]>> = {
    arche: () => hull, corps: () => [...hull, ...onTiles],
    paroi: () => [block('block-sections'), ...[0, L / 2, -L / 2].flatMap((x) => [-1, 1].map((side) => ring('hull-slices', x, (s) => (s.opening.width > 0 ? sliceRadius : NaN), false, (s) => s.opening.longitude + side * s.opening.width / 2))), ...hull],
    paroi_perimetrique: () => [...hull, ...suit('hull', (parameters.number('passerelle.hauteur') * 3) / 4)],
    toron: () => [block('block-strands'), ...onSlices('hull-slices', [0, L / 2, -L / 2].map((x) => [x, sliceRadius]))],
    epiderme: () => [block('block-skin'), ...onSlices('skin-slices', [0, L / 2, -L / 2].map((x) => [x, R]))],
    interparoi: () => onSlices('gap-slices', capGap), peigne: () => [block('block-comb'), ...onSlices('comb-slices', capGap)], cavalier: () => [block('block-riders')],
    paroi_radiale: () => capRadii.flatMap((r) => both(capOuterAt(r).x + LIFT).map((x) => ring('caps-outer', x, r))),
    voile_ciel: () => capRadii.flatMap((r) => both(capAirAt(r).x - LIFT).map((x) => ring('sky-veil', x, r))),
    paroi_axiale: () => both((size.sourceHalf + size.neckHalf) / 2).map((x) => ring('column-air', x, size.neckAirRadius + LIFT)),
    col: () => both(size.neckHalf * 0.9).map((x) => ring('neck', x, size.neckRadius - LIFT, true)),
    passerelle: () => [...walkways(), ...suit('walkway-suit', LIFT)],
    moyeu: () => [...both(size.hubHalf + LIFT).map((x) => ring('hub', x, (size.hubInner + size.hubOuter) / 2)), ring('hub', 0, size.hubInner - LIFT, true)],
    chemise_eau: () => both(size.hubHalf + LIFT).map((x) => ring('water-jacket', x, size.hubOuter - size.jacket / 2)),
    source_lumineuse: () => [0, size.sourceHalf / 2, -size.sourceHalf / 2].map((x) => ring('inner-sun', x, sourceRadius(x) + LIFT)),
    // Au milieu d'un tube, pas dans un vide entre deux.
    mat: () => { const beams = parameters.number('mat.nombre_poutres'); return [0.9, 1 / 2, 1 / (parameters.number('mat.nombre_colliers') + 1)].flatMap((t) => both(size.mastLength * t)).flatMap((x) => Array.from({ length: beams }, (_, k) => ring('mast', x, mastRadius(x), false, () => 360 * k / beams))); },
    petale: petals, corolle: petals,
    bouclier_eau: () => [skirt, cone], jupe: () => [skirt], cone_arriere: () => [cone], bouclier_carburant: () => iceRings,
    sol: () => onTiles, plateforme: () => onTiles, sol_naturel: () => onTiles, ecosysteme: () => onTiles,
    bordure_plateforme: () => tiles.map((c) => ground('tiles', c.lon + size.tileRadius / size.degree * 0.97, c.x, size.groundAltitude)),
    ocean: () => spread(cells.filter((c) => c.nature === 'ocean' && !tileAt(c.lon, c.x))).map((c) => ground('ocean', c.lon, c.x, 0)),
    reseau_fluvial: () => spread(cells.filter((c) => c.nature === 'eau_douce' && !tileAt(c.lon, c.x))).map((c) => ground('lakes', c.lon, c.x, lake)),
    bordure: () => arcsBetweenReliefs.flatMap(({ from, to }) => [1 / 6, 1 / 2, 5 / 6].flatMap((t) => both(L - size.borderWidth / 2).map((x) => ground('borders', lerp(from, to, t), x, size.groundAltitude)))),
    relief: () => reliefLongitudes.flatMap((lon, k) => [0, 1 / 2, -1 / 2, 0.9, -0.9].map((t) => ground(`relief-${k}`, lon, t * size.crestHalf, terrainAltitude(lon, t * size.crestHalf)))),
    ville: () => (town ? [ground('tiles', town.lon, town.x, size.groundAltitude)] : []),
    voile_climatique: () => onMesh('climate-veils', [0.3, 0.5, 0.7]), tente_froide: () => onMesh('cold-tent', [0.5, 0.3, 0.7]),
  };

  const own = (element: string): readonly Part[] => parts.filter((p) => p.element === element || p.includes.includes(element));
  const below = (element: string): readonly string[] => nomenclature.filter((e) => e.parent === element).flatMap((e) => [e.id, ...below(e.id)]);
  function build(element: string): ElementAnchors {
    const mine = own(element);
    // Sans pièce à lui, ou seulement des tranches qui n'existent que corps ouvert : l'élément se montre par ses parties.
    const shown = mine.some((p) => !p.dependsOn.placement.includes('opening')) ? mine : [...mine, ...below(element).flatMap(own)];
    const instances = spread(shown.flatMap((p) => { const { count } = p.placement(start), n = Math.min(count, MOST); return Array.from({ length: n }, (_, k): AnchorCandidate => ({ kind: 'instance', part: p.id, frame: p.frame, share: (k + 0.5) / n })); }));
    return { element, parts: new Set(shown.map((p) => p.id)), candidates: special[element]?.() ?? instances };
  }
  const known = new Map<string, ElementAnchors>();
  /** Ancres d'un élément, calculées à la première demande puis gardées. Aucune pour un élément que l'image ne montre pas. */
  return (element: string): ElementAnchors => { let found = known.get(element); if (!found) known.set(element, found = build(element)); return found; };
}

/** Écrit dans `out` le point d'une ancre `ring`, dans son référentiel ; faux si la pièce n'est pas là. `eye` : la caméra, dans le même. N'alloue rien. */
export function placeRing(anchor: Extract<AnchorCandidate, { kind: 'ring' }>, eye: ArrayLike<number>, state: ArkState, out: Float64Array): boolean {
  const r = anchor.r(state), reach = Math.hypot(eye[1], eye[2]);
  if (!(r > 0)) return false;
  let y = -1, z = 0;
  if (anchor.lon) { const a = anchor.lon(state) * DEG; y = -Math.cos(a); z = Math.sin(a); } else if (reach > 1) { const side = anchor.inward ? -1 : 1; y = side * eye[1] / reach; z = side * eye[2] / reach; }
  out[0] = anchor.x(state); out[1] = y * r; out[2] = z * r;
  return true;
}
