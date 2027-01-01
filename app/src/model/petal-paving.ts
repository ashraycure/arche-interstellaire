// Pavage d'un pétale : ses grands hexagones, tous entiers, et les moteurs rangés dans chacun. Aucune recherche ici n'est sans fin : quel que
// soit le compte demandé, le pavage rendu est le plus grand qui le contient, moins ce qu'il a de trop.

export type Point2 = readonly [number, number];
const ROOT3 = Math.sqrt(3);

/** Ce qu'un pétale laisse à ses hexagones. Repère du pétale : en travers, en long. */
export interface PetalField {
  readonly length: number;
  /** Demi-largeur au petit bord et au grand. */
  readonly inner: number; readonly outer: number;
  /** Où le pétale commence, selon la place en travers (positive) ; croissante. */
  start(across: number): number;
  /** Bande laissée libre au bord. */
  readonly margin: number;
}
export interface PetalPaving { /** Largeur d'un hexagone entre côtés opposés, joint compris. */ readonly width: number; readonly centers: readonly Point2[] }

const PHASES = 100;
/** Chaque essai réduit la largeur d'autant. */
const SHRINK = 1 / 256;
/** Essais au plus : la largeur est alors divisée par cinquante, et il n'y a pas de place. */
const TRIALS = 1000;

/**
 * Colonnes dans le sens de la longueur, décalées d'un demi-pas, symétriques de part et d'autre du milieu. Part de la largeur qu'auraient des
 * hexagones sans perte au bord, et la réduit jusqu'à en loger assez. Les hexagones en trop sont ôtés aux coins, du plus écarté au plus proche.
 */
export function petalPaving(count: number, { length, inner, outer, start, margin }: PetalField): PetalPaving {
  const target = Math.max(1, Math.round(count)), slope = (outer - inner) / length, edge = margin * Math.hypot(1, slope);
  /** Plus petite longueur où le pétale a cette demi-largeur, bande déduite. */
  const reaches = (half: number): number => (half + edge <= inner ? 0 : slope > 0 ? (half + edge - inner) / slope : Infinity);
  let best: PetalPaving = { width: 0, centers: [] };
  for (let trial = 0, width = Math.sqrt(2 / ROOT3 * (inner + outer) * length / target); trial < TRIALS; trial++, width *= 1 - SHRINK) {
    const corner = width / ROOT3, step = width * ROOT3 / 2, columns = Math.floor(outer / step);
    // Entre quelles longueurs le centre d'un hexagone entier peut se trouver, colonne par colonne.
    const spans = Array.from({ length: columns + 1 }, (_, k) => {
      const tip = k * step + corner, flat = k * step + corner / 2;
      return { from: Math.max(start(tip) + margin, reaches(tip), start(flat) + margin + width / 2, reaches(flat) + width / 2), to: length - margin - width / 2 };
    });
    let most = 0, chosen = 0;
    for (let phase = 0; phase < PHASES; phase++) {
      let total = 0;
      spans.forEach(({ from, to }, k) => { const s = phase / PHASES + (k % 2) / 2; if (to >= from) total += (k ? 2 : 1) * Math.max(0, Math.floor(to / width - s) - Math.ceil(from / width - s) + 1); });
      if (total > most) { most = total; chosen = phase; }
    }
    if (most < target) continue;
    const centers: Point2[] = [];
    for (let column = -columns; column <= columns; column++) {
      const { from, to } = spans[Math.abs(column)], s = chosen / PHASES + (Math.abs(column) % 2) / 2;
      if (to >= from) for (let row = Math.ceil(from / width - s); row <= Math.floor(to / width - s); row++) centers.push([column * step, (row + s) * width]);
    }
    const surplus = new Set([...centers].sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]) || b[1] - a[1] || a[0] - b[0]).slice(0, centers.length - target));
    best = { width, centers: centers.filter((c) => !surplus.has(c)) };
    break;
  }
  return best;
}

/** Suite de moteurs voisins sur une rangée : abscisse du premier, ordonnée, nombre. En pas du réseau. */
export interface EngineRun { readonly x: number; readonly y: number; readonly count: number }
export interface EngineLayout {
  /** Du centre de l'hexagone au bord du dernier moteur, mesuré vers un côté : en pas. */
  readonly apothem: number;
  readonly sites: readonly Point2[]; readonly runs: readonly EngineRun[];
}

/**
 * Tant de moteurs dans un grand hexagone, en réseau triangulaire : autant de couronnes qu'il en faut, moins les places en trop. On ôte
 * d'abord les coins, où se rejoignent trois hexagones et leurs étais, puis le centre, où s'attache le câble porteur. Cinquante-quatre moteurs
 * tiennent ainsi exactement : 61 places, moins six coins et un centre.
 */
export function engineLayout(count: number): EngineLayout {
  const target = Math.max(1, Math.round(count));
  let rings = 0;
  while (1 + 3 * rings * (rings + 1) < target) rings++;
  const all: Point2[] = [];
  for (let row = -rings; row <= rings; row++) { const n = 2 * rings + 1 - Math.abs(row); for (let k = 0; k < n; k++) all.push([k - (n - 1) / 2, row * ROOT3 / 2]); }
  // Rang d'une place : sa distance au centre, puis son angle, qui départage les égales.
  const rank = ([x, y]: Point2): number => Math.round(x * x + y * y) + (Math.atan2(y, x) / (2 * Math.PI) + 0.5) / 2;
  const sorted = [...all].sort((a, b) => rank(a) - rank(b)), kept = new Set(target < all.length ? sorted.slice(1, target + 1) : sorted);
  const sites = all.filter((site) => kept.has(site)), runs: { x: number; y: number; count: number }[] = [];
  for (const [x, y] of sites) { const last = runs.at(-1); if (last && last.y === y && Math.abs(last.x + last.count - x) < 0.5) last.count++; else runs.push({ x, y, count: 1 }); }
  return { apothem: rings * ROOT3 / 2 + 1 / ROOT3, sites, runs };
}
