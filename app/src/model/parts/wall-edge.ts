// La coupe de la paroi au bord du corps : où finit chaque couche de la coque, et comment les deux épaisseurs d'un fond tournent pour
// devenir les deux bandes qui courent sous l'océan. Tout se cale sur la surface dessinée du dehors, `hull-surface.ts`. Groupe « coupe ».
// Points du plan de coupe : (x, r), côté proue. L'auteur montre ce virage (dessin de 2007) sans le coter : seul le rayon du dehors l'est.
import type { Geometry } from '../geometry.ts';
import type { HullSurface } from '../hull-surface.ts';
import { clamp, lerp, smoothstep } from '../math.ts';
import type { Layer, WallLayers } from './wall-layers.ts';

export type Spot = readonly [number, number];
/** Ruban entre deux bords, points en vis-à-vis. */
export interface Ribbon { readonly outer: readonly Spot[]; readonly inner: readonly Spot[]; /** Part du virage faite, de 0 (fond) à 1 (bande de la coque). */ readonly turn: readonly number[] }

/** Pas de dichotomie, et points de chaque virage. */
const HALVINGS = 30, TURN_STEPS = 24, LEDGE_STEPS = 24;
const at = ([x0, r0]: Spot, [x1, r1]: Spot, t: number): Spot => [lerp(x0, x1, t), lerp(r0, r1, t)];

export function createWallEdge({ size, parameters, capAir, capAirAt }: Geometry, surface: HullSurface, { hull, cap }: WallLayers) {
  const R = size.radius, sea = size.wallInnerRadius, { faceAt, capProfile } = surface;

  // ─── Marche ───
  const ledge = surface.ledge(LEDGE_STEPS), crest = ledge.reduce((a, b) => (b.r > a.r ? b : a));
  /** Bout des rangs extérieurs à ce rayon : le contour de la marche. */
  function ledgeAt(r: number): number {
    if (r >= crest.r) return crest.x;
    let best = -Infinity;
    for (let k = 1; k < ledge.length; k++) { const a = ledge[k - 1], b = ledge[k]; if ((a.r - r) * (b.r - r) <= 0) best = Math.max(best, a.r === b.r ? Math.max(a.x, b.x) : lerp(a.x, b.x, (a.r - r) / (a.r - b.r))); }
    return Number.isFinite(best) ? best : surface.ledgeX;
  }
  const top = capProfile[0].r;
  /** Le bord du corps à ce rayon. */
  const edgeAt = (r: number): number => (r > top ? ledgeAt(r) : faceAt(r));

  // ─── Fonds, du col à la surface qui porte l'océan ───
  const walls = cap.filter((l) => l.kind !== 'gap'), skin = cap[0].to, first = cap[1], lastWall = cap[cap.length - 1], outerDepth = first.to, whole = lastWall.to;
  /** Sections d'un fond : face dehors, face dedans. Le long de la normale à la face dedans, sauf la dernière, sur la surface qui porte l'océan. */
  const sections: { readonly out: Spot; readonly air: Spot }[] = [];
  // Près du bord, où le profil tourne, des sections bien plus serrées.
  const rim = sea - 6 * surface.rounding, fine = Array.from({ length: 2 * TURN_STEPS }, (_, k) => capAirAt(lerp(rim, sea, 1 - (1 - k / (2 * TURN_STEPS)) ** 2))), coarse = capAir.filter((q) => q.r < rim);
  for (const q of [...coarse, ...fine]) {
    let low = whole / 3, high = whole * 3;
    for (let k = 0; k < HALVINGS; k++) { const t = (low + high) / 2, r = q.r - t * q.nr; if (r > size.neckRadius && r < R && q.x - t * q.nx < faceAt(r)) low = t; else high = t; }
    const r = q.r - low * q.nr;
    if (q.r < sea && r < sea) sections.push({ out: [q.x - low * q.nx, r], air: [q.x, q.r] });
  }
  const floor = { out: [faceAt(sea), sea] as Spot, air: [Math.min(capAirAt(sea).x, faceAt(sea)), sea] as Spot };
  sections.push(floor);
  /** Sections à garder quand on n'en prend qu'une sur `step` : toutes celles du bord. */
  const stops = (step: number): number[] => Array.from(sections, (_, k) => k).filter((k) => k >= coarse.length || k % step === 0);
  /** Point d'une section, à une profondeur de la table des couches : les bois gardent leur épaisseur, le vide prend le reste. */
  function spot(k: number, depth: number): Spot {
    const { out, air } = sections[k], length = Math.hypot(out[0] - air[0], out[1] - air[1]) || 1, flex = (length - whole);
    // Vide(s) : ce qui est compris entre la première et la dernière épaisseur.
    const share = lastWall.from > first.to ? clamp((depth - first.to) / (lastWall.from - first.to), 0, 1) : depth / whole;
    return at(out, air, (depth + flex * share) / length);
  }

  // ─── Virages ───
  const bands = hull.map((l, k) => [l, k] as const).filter(([l]) => l.kind === 'along').map(([, k]) => k), outerBand = bands[0] ?? -1, innerBand = walls.length > 2 && bands.length > 1 ? bands[bands.length - 1] : -1;
  const arcStart = capProfile[1];
  /** L'épaisseur du dehors suit l'arrondi, sous sa peau, et rejoint sa bande là où il commence. */
  const outerTurn = ((): Ribbon & { readonly face: readonly Spot[] } => {
    const band: Layer = hull[outerBand] ?? { ...first, from: R - top, to: R - top + outerDepth }, face: Spot[] = [], outer: Spot[] = [], inner: Spot[] = [], turn: number[] = [];
    let end = capProfile.findIndex((q, k) => k > 0 && q.r < sea);
    if (end < 2) end = 2;
    const from = lerp(capProfile[end - 1].s, capProfile[end].s, clamp((capProfile[end - 1].r - sea) / (capProfile[end - 1].r - capProfile[end].r || 1), 0, 1));
    const depth0 = Math.max(0, top - (R - band.from)), depth1 = Math.max(depth0, top - (R - band.to));
    for (let k = 0; k <= TURN_STEPS; k++) {
      const t = k / TURN_STEPS, q = k ? surface.capAt(lerp(from, arcStart.s, t)) : { x: floor.out[0], r: floor.out[1], nx: 1, nr: 0 }, ease = smoothstep(0, 1 / 4, t), l = Math.hypot(lerp(1, q.nx, ease), ease * q.nr), nx = lerp(1, q.nx, ease) / l, nr = ease * q.nr / l;
      // La peau finit là où la bande passe sous les rangs extérieurs.
      const skinHere = lerp(skin, depth0, smoothstep(0.9, 1, t)), depth = lerp(outerDepth, depth1, smoothstep(0, 1, t));
      face.push([q.x, q.r]); outer.push([q.x - skinHere * nx, q.r - skinHere * nr]); inner.push([q.x - depth * nx, q.r - depth * nr]); turn.push(t);
    }
    return { face, outer, inner, turn };
  })();
  /** L'épaisseur du dedans quitte la verticale à la surface qui porte l'océan, et se couche dans sa bande. */
  const innerTurn = ((): Ribbon | null => {
    if (innerBand < 0) return null;
    const { from, to } = hull[innerBand], [x, r] = floor.air, rounding = parameters.number('paroi_radiale.rayon_arrondi_interne'), outer: Spot[] = [], inner: Spot[] = [], turn: number[] = [];
    for (let k = 0; k <= TURN_STEPS; k++) {
      const a = Math.PI / 2 * k / TURN_STEPS, along = 1 - Math.cos(a), down = Math.sin(a), side = spot(sections.length - 1, lastWall.from)[0] - x;
      inner.push([x - rounding * along, r + (R - to - r) * down]); outer.push([x + side - (rounding + side) * along, r + (R - from - r) * down]); turn.push(k / TURN_STEPS);
    }
    return { outer, inner, turn };
  })();

  /** Position d'un bord à ce rayon, le long d'une suite de points. */
  function along(points: readonly Spot[], r: number): number {
    for (let k = 1; k < points.length; k++) { const [x0, r0] = points[k - 1], [x1, r1] = points[k]; if ((r0 - r) * (r1 - r) <= 0 && r0 !== r1) return lerp(x0, x1, (r0 - r) / (r0 - r1)); }
    return Math.abs(points[0][1] - r) < Math.abs(points[points.length - 1][1] - r) ? points[0][0] : points[points.length - 1][0];
  }
  /** Où finit la couche `k` de la coque, à ce rayon. */
  function endOf(k: number, r: number): number {
    const rim = edgeAt(r);
    if (k < outerBand || outerBand < 0) return Math.min(rim, r >= top ? rim : arcStart.x);
    if (k === outerBand) return Math.min(rim, arcStart.x);
    if (k === innerBand) return innerTurn!.inner[TURN_STEPS][0];
    return Math.min(rim, innerTurn && k > innerBand ? along(innerTurn.inner, r) : along(outerTurn.inner, r));
  }
  /** Le vide dans l'angle, à ce rayon : entre les deux virages ; `null` là où il n'y en a pas. */
  const hollow = innerTurn && { from: sea, to: R - hull[innerBand].from, at: (r: number): readonly [number, number] => [along(innerTurn.outer, r), along(outerTurn.inner, r)] };
  return { top, edgeAt, sections, stops, spot, outerTurn, innerTurn, endOf, hollow, capDepth: whole };
}
