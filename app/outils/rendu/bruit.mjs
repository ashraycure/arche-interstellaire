// Référence du bruit des matières (src/render/materials/noise.ts), écrite à part en double précision : le contrôle de rendu les compare.
const SIDE = 289;
const modulo = (x) => ((x % SIDE) + SIDE) % SIDE;
const permute = (x) => modulo((34 * x + 1) * x);

/** Tirage d'une case, coordonnées entières : de 0 à 288. */
const draw = (cell) => cell.reduce((h, c) => permute(modulo(h + modulo(c))), 0);

export function valueNoise(p) {
  const cell = p.map(Math.floor), t = p.map((x, k) => { const f = x - cell[k]; return f * f * (3 - 2 * f); });
  let total = 0;
  for (let corner = 0; corner < 2 ** p.length; corner++) {
    const bits = p.map((_, k) => (corner >> k) & 1);
    total += draw(cell.map((c, k) => c + bits[k])) / SIDE * bits.reduce((w, b, k) => w * (b ? t[k] : 1 - t[k]), 1);
  }
  return total;
}
/** Comme `fractalNoise`, vu d'assez près pour qu'aucune octave ne s'efface. */
export function fractalNoise(p, octaves) {
  let total = 0, weight = 0;
  for (let k = 0; k < octaves; k++) { total += valueNoise(p.map((x) => x * 2 ** k)) / 2 ** k; weight += 1 / 2 ** k; }
  return total / weight;
}
