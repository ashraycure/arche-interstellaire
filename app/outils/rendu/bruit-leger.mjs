// Référence du hasard léger des motifs (src/render/materials/patterns/light-noise.ts), écrite à part en double précision.
const fract = (x) => x - Math.floor(x), wrap = (x) => ((x % 256) + 256) % 256, smooth = (t) => t * t * (3 - 2 * t);

export function draw(i, j) {
  const h = fract(wrap(i) * 0.6180339887 + wrap(j) * 0.7548776662);
  return fract(h * 17.7 * (h + 3.3));
}
/** Vu d'assez près pour ne pas s'effacer. */
export function spots(x, y, size) {
  const u = x / size, v = y / size, i = Math.floor(u), j = Math.floor(v), s = smooth(fract(u)), t = smooth(fract(v)), row = (k) => draw(i, j + k) * (1 - s) + draw(i + 1, j + k) * s;
  return row(0) * (1 - t) + row(1) * t;
}
