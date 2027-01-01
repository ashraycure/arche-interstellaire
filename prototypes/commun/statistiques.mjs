// Calculs de la campagne : intervalles entre images, comparaison de captures, poids de fichiers.
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { brotliCompressSync, constants, gzipSync, inflateSync } from 'node:zlib';

const round = (value, digits = 3) => Number(value.toFixed(digits));

export function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Centile au rang le plus proche, sur une liste déjà triée. */
const percentile = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];

export function frameStatistics(intervals) {
  if (!Array.isArray(intervals) || intervals.length < 2 || !intervals.every(Number.isFinite)) throw new Error('intervalles entre images absents ou illisibles');
  const sorted = Float64Array.from(intervals).sort();
  const total = sorted.reduce((sum, value) => sum + value, 0);
  const slowest = sorted.slice(-Math.max(1, Math.round(sorted.length / 100)));
  const middle = median(intervals);
  return {
    images: sorted.length,
    duree_ms: round(total, 1),
    mediane_ms: round(middle),
    centile_95_ms: round(percentile(sorted, 0.95)),
    centile_99_ms: round(percentile(sorted, 0.99)),
    pire_ms: round(sorted.at(-1)),
    au_dela_33_ms: sorted.filter((value) => value > 33.4).length,
    au_dela_50_ms: sorted.filter((value) => value > 50).length,
    ips_medianes: round(1000 / middle, 1),
    ips_moyennes: round(1000 * sorted.length / total, 1),
    ips_centieme_le_plus_lent: round(1000 * slowest.length / slowest.reduce((sum, value) => sum + value, 0), 1),
  };
}

export function summarize(values) {
  const valid = values.filter(Number.isFinite);
  if (!valid.length) return null;
  return { mediane: round(median(valid), 1), moyenne: round(valid.reduce((a, b) => a + b, 0) / valid.length, 1), max: round(Math.max(...valid), 1) };
}

/** Décode un PNG non entrelacé à 8 bits, RVB ou RVBA (ce que produit le navigateur). */
export function decodePng(buffer) {
  let width, height, channels;
  const chunks = [];
  for (let offset = 8; offset < buffer.length;) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('latin1', offset + 4, offset + 8);
    const body = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      channels = { 2: 3, 6: 4 }[body[9]];
      if (body[8] !== 8 || !channels || body[12] !== 0) throw new Error('PNG d\'un format inattendu');
    } else if (type === 'IDAT') chunks.push(body);
    offset += length + 12;
  }
  const packed = inflateSync(Buffer.concat(chunks));
  const stride = width * channels;
  const pixels = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = packed[y * (stride + 1)];
    const source = y * (stride + 1) + 1;
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? pixels[row + x - channels] : 0;
      const up = y ? pixels[row - stride + x] : 0;
      let predicted = 0;
      if (filter === 1) predicted = left;
      else if (filter === 2) predicted = up;
      else if (filter === 3) predicted = (left + up) >> 1;
      else if (filter === 4) {
        const corner = x >= channels && y ? pixels[row - stride + x - channels] : 0;
        const dLeft = Math.abs(up - corner), dUp = Math.abs(left - corner), dCorner = Math.abs(left + up - 2 * corner);
        predicted = dLeft <= dUp && dLeft <= dCorner ? left : dUp <= dCorner ? up : corner;
      }
      pixels[row + x] = packed[source + x] + predicted;
    }
  }
  return { width, height, channels, pixels };
}

/** Part des pixels dont une composante au moins change de plus de `threshold` (sur 255). */
export function compareImages(bufferA, bufferB, threshold = 8) {
  const a = decodePng(bufferA);
  const b = decodePng(bufferB);
  if (a.width !== b.width || a.height !== b.height || a.channels !== b.channels) throw new Error('captures de tailles différentes');
  let changed = 0;
  let largest = 0;
  for (let i = 0; i < a.pixels.length; i += a.channels) {
    const delta = Math.max(Math.abs(a.pixels[i] - b.pixels[i]), Math.abs(a.pixels[i + 1] - b.pixels[i + 1]), Math.abs(a.pixels[i + 2] - b.pixels[i + 2]));
    if (delta > threshold) changed++;
    if (delta > largest) largest = delta;
  }
  return { part: Number((changed / (a.width * a.height)).toPrecision(4)), pixels: changed, ecart_max: largest };
}

/** Vrai si l'image est d'une seule couleur : canevas vide ou capture manquée. */
export function isUniform(buffer) {
  const { pixels, channels } = decodePng(buffer);
  for (let i = channels; i < pixels.length; i++) if (pixels[i] !== pixels[i % channels]) return false;
  return true;
}

/** Poids des fichiers d'un dossier, bruts et comprimés au plus fort ; les tables de correspondance (.map) sont à part. */
export function folderWeight(folder) {
  const total = { fichiers: 0, brut: 0, gzip: 0, brotli: 0 };
  const byType = {};
  let sourceMaps = 0;
  const items = readdirSync(folder, { recursive: true, withFileTypes: true }).filter((item) => item.isFile());
  for (const item of items) {
    const data = readFileSync(join(item.parentPath, item.name));
    const type = extname(item.name) || '(sans extension)';
    if (type === '.map') { sourceMaps += data.length; continue; }
    const weight = {
      fichiers: 1, brut: data.length, gzip: gzipSync(data, { level: 9 }).length,
      brotli: brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: data.length } }).length,
    };
    byType[type] ??= { fichiers: 0, brut: 0, gzip: 0, brotli: 0 };
    for (const key of Object.keys(total)) { total[key] += weight[key]; byType[type][key] += weight[key]; }
  }
  return { total, par_type: Object.fromEntries(Object.entries(byType).sort()), tables_de_correspondance: sourceMaps };
}
