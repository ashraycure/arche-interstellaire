// La surface du corps vue de l'espace : bourrelets, marche et arrondi du bord, étages des fonds, entrée du col. Formules seules, sans maillage.
// Les pièces de la coque et la coupe de la paroi s'y réfèrent toutes : même période, même phase, même bord.
import type { ProfilePoint } from './mesh.ts';
import type { Geometry } from './geometry.ts';
import type { Drawing } from './parts/part.ts';
import { lerp } from './math.ts';

/** Point du profil d'un fond, côté proue : normale vers l'espace, et chemin parcouru depuis le pied de la marche (m). */
export interface CapPoint extends ProfilePoint { readonly s: number }
/** Étage d'un fond, entre deux peignes. Le premier est au bord du corps, le dernier au col. */
export interface Storey { readonly from: number; readonly to: number; /** Torons sur le tour. */ readonly strands: number }

const PROFILE_POINTS = 360;

export function createHullSurface({ size, parameters, capOuterAt }: Geometry, draw: Drawing) {
  const n = (id: string): number => parameters.number(id), L = size.halfLength, R = size.radius;

  // ─── Bourrelets ───
  // Un nombre entier de torons sur la longueur du corps : le premier sillon est au bord arrière, x = -L, les suivants tous les `period`.
  const strand = n('toron.diametre'), period = 2 * L / Math.round(2 * L / strand);
  /** Un toron et sa peau d'épaisseur constante : un arc de cercle de ce rayon, coupé à la largeur du toron. */
  const bulge = strand / 2 + n('epiderme.epaisseur');
  const arch = (across: number): number => Math.sqrt(Math.max(0, bulge ** 2 - across ** 2));
  const groove = bulge - arch(strand / 2);
  /** Hauteur au-dessus du fond des sillons, à cette distance du milieu d'un bourrelet, en parts de sa demi-largeur (-1 à 1). */
  const ridgeHeight = (t: number): number => arch(t * strand / 2) - arch(strand / 2);
  /** Crête de bourrelet la plus proche. */
  const nearestCrest = (x: number): number => -L + (Math.round((x + L) / period - 0.5) + 0.5) * period;

  // ─── Peignes ───
  const combCount = Math.round(n('peigne.nombre_perimetrique')), combAngle = 360 / combCount, combPitch = 2 * Math.PI * R / combCount, combWidth = n('peigne.epaisseur');

  // ─── Bord ───
  const rounding = n('paroi_radiale.rayon_arrondi_externe'), layers = parameters.list<readonly [string, number]>('paroi_perimetrique.coupe_dessin');
  /** La marche : l'épiderme et les rangs extérieurs s'arrêtent là où commence l'arrondi, au sillon le plus proche. */
  const ledgeDepth = layers[0][1] + layers[1][1], ledgeX = L - Math.round(rounding / period) * period, rowPitch = strand * Math.sqrt(3) / 2;
  const ledgeRows = Math.max(1, Math.round((layers[1][1] - strand) / rowPitch) + 1);
  /** Profil de la marche, côté proue : les torons du bout de chaque rang, en quinconce sous leur peau. De la dernière crête de la coque au pied. */
  function ledge(steps: number): ProfilePoint[] {
    const centers = Array.from({ length: ledgeRows }, (_, k) => ({ x: ledgeX - period / 2 - (k % 2 ? period / 2 : 0), r: R - bulge - k * rowPitch })), out: ProfilePoint[] = [];
    // Deux cercles voisins se coupent sur leur médiatrice, à cette demi-ouverture.
    const half = Math.acos(Math.min(1, Math.hypot(period / 2, rowPitch) / 2 / bulge));
    centers.forEach((c, k) => {
      const toward = (o: { x: number; r: number }): number => Math.atan2(o.r - c.r, o.x - c.x), last = k === ledgeRows - 1;
      const start = k ? toward(centers[k - 1]) - half : Math.PI / 2 + Math.asin(Math.min(1, period / 2 / bulge));
      const end = last ? -Math.asin(Math.min(1, Math.max(0, (c.r - (R - ledgeDepth)) / bulge))) : toward(centers[k + 1]) + half;
      for (let i = 0; i <= steps; i++) { const a = lerp(start, end, i / steps), nx = Math.cos(a), nr = Math.sin(a); out.push({ x: c.x + bulge * nx, r: c.r + bulge * nr, nx, nr }); }
    });
    // La face rentre sous le pied : aucun jour entre elle et le fond, dont la surface de base passe plus bas.
    const foot = out[out.length - 1];
    out.push({ x: foot.x, r: R - ledgeDepth - 2 * groove, nx: 1, nr: 0 });
    return out;
  }

  // ─── Fonds ───
  const neckRounding = draw('col_arrondi'), neckSlope = (() => { const q = capOuterAt(size.neckRadius + neckRounding); return q.nr / -q.nx; })();
  const neckLean = Math.hypot(1, neckSlope), neckEnd = capOuterAt(size.neckRadius).x + neckRounding * (neckSlope - neckLean);
  /** Profil complet, du pied de la marche au col : sous l'océan, arrondi, raccord, profil des fonds, entrée du col. */
  const capProfile: readonly CapPoint[] = (() => {
    const list: ProfilePoint[] = [], top = R - ledgeDepth, flat = top - rounding, join = R * (1 - draw('bord_raccord'));
    const far = capOuterAt(join), depth = L - far.x, lean = far.nr / -far.nx, span = flat - join, arcSteps = Math.round(PROFILE_POINTS / 8);
    list.push({ x: ledgeX - period, r: top, nx: 0, nr: 1 });
    for (let k = 0; k <= arcSteps; k++) { const a = Math.PI / 2 * (1 - k / arcSteps), nx = Math.cos(a), nr = Math.sin(a); list.push({ x: L - rounding + rounding * nx, r: flat + rounding * nr, nx, nr }); }
    // Cubique de la face plane au profil mesuré : mêmes pentes aux deux bouts. `lean` : mètres de profondeur par mètre vers l'axe.
    for (let k = 1; k < arcSteps; k++) {
      const t = k / arcSteps, d = depth * t * t * (3 - 2 * t) + lean * span * t * t * (t - 1), slope = (depth * 6 * t * (1 - t) + lean * span * t * (3 * t - 2)) / span, l = Math.hypot(1, slope);
      list.push({ x: L - d, r: flat - span * t, nx: 1 / l, nr: -slope / l });
    }
    const tangent = size.neckRadius + neckRounding * (1 - neckSlope / neckLean);
    for (let k = 0; k <= PROFILE_POINTS; k++) { const q = capOuterAt(lerp(join, tangent, k / PROFILE_POINTS)); list.push({ x: q.x, r: q.r, nx: -q.nx, nr: -q.nr }); }
    const from = Math.atan2(-neckSlope, 1);
    for (let k = 1; k <= arcSteps; k++) { const a = lerp(from, -Math.PI / 2, k / arcSteps), nx = Math.cos(a), nr = Math.sin(a); list.push({ x: neckEnd + neckRounding * nx, r: size.neckRadius + neckRounding * (1 + nr), nx, nr }); }
    let s = 0;
    return list.map((q, k) => { if (k) s += Math.hypot(q.x - list[k - 1].x, q.r - list[k - 1].r); return { ...q, s }; });
  })();
  const capLength = capProfile[capProfile.length - 1].s;
  const capAt = (s: number): CapPoint => {
    let lo = 0, hi = capProfile.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (capProfile[mid].s <= s) lo = mid; else hi = mid; }
    const a = capProfile[lo], b = capProfile[hi], t = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s || 1))), nx = lerp(a.nx, b.nx, t), nr = lerp(a.nr, b.nr, t), l = Math.hypot(nx, nr);
    return { x: lerp(a.x, b.x, t), r: lerp(a.r, b.r, t), nx: nx / l, nr: nr / l, s };
  };
  /** Distance au centre de la face d'un fond, à ce rayon : celle du profil, ou le bord de la marche au-dessus de son pied. */
  const faceAt = (r: number): number => {
    if (r > capProfile[0].r) return ledgeX;
    let lo = 1, hi = capProfile.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (capProfile[mid].r >= r) lo = mid; else hi = mid; }
    const a = capProfile[lo], b = capProfile[hi];
    return lerp(a.x, b.x, Math.min(1, Math.max(0, (a.r - r) / (a.r - b.r || 1))));
  };
  const storeyCount = Math.max(1, Math.round(n('peigne.nombre_radial'))), multiple = draw('torons_multiple');
  /** À chaque étage de peignes, un nouveau compte : des torons de la bonne largeur au milieu de l'étage. */
  const storeys: readonly Storey[] = Array.from({ length: storeyCount }, (_, k) => {
    const from = capLength * k / storeyCount, to = capLength * (k + 1) / storeyCount;
    return { from, to, strands: Math.max(1, Math.round(2 * Math.PI * capAt((from + to) / 2).r / strand / multiple)) * multiple };
  });

  return { period, bulge, groove, ridgeHeight, nearestCrest, combCount, combAngle, combPitch, combWidth, rounding, ledgeX, ledgeDepth, ledge, capProfile, capLength, capAt, faceAt, storeys, neckEnd };
}
export type HullSurface = ReturnType<typeof createHullSurface>;
