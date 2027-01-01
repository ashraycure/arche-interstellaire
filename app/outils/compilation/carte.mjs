// Cases du sol : lecture du relevé de la carte et recalage sur le pavage exact du projet.

const COMPARTMENT_LABELS = { chaud_humide: 'chaud et humide', tempere: 'tempéré et froid', chaud_sec: 'chaud et sec' };
// Case de référence de chaque bloc du pavage (note de plateforme.pavage_reference) : colonne, rangée.
const REFERENCE_CELLS = {
  'chaud et humide': [1, 6], 'tempéré et froid': [3, 6], 'chaud et sec, moitié ouest': [2, 6], 'chaud et sec, moitié est': [9, 6],
};
// Dernière colonne de la moitié ouest du compartiment sec : la carte y est coupée, à 60° ouest.
const DRY_WEST_LAST_COLUMN = 6;
const NATURES = ['terre', 'eau_douce', 'ocean', 'relief', 'ilot', 'ville'];
const SMALLEST_SCALE = 0.4;

const wrap = (longitude) => (((longitude + 180) % 360) + 360) % 360 - 180;
const round = (value, digits) => Number(value.toFixed(digits));

/** Lit un CSV simple : virgules, guillemets doublés, première ligne d'en-tête. */
export function parseCsv(source) {
  const rows = source.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean).map((line) => {
    const cells = [];
    for (const match of line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)) cells.push(match[1] !== undefined ? match[1].replaceAll('""', '"') : match[2]);
    return cells;
  });
  const [header, ...body] = rows;
  return body.map((cells) => Object.fromEntries(header.map((name, k) => [name, cells[k] ?? ''])));
}

/** Distance « hexagonale » : 1 sur le bord d'un hexagone de rayon 1, sommets à l'est et à l'ouest. */
function hexagonGauge(east, north) {
  const e = Math.abs(east), n = Math.abs(north);
  return Math.max(n / (Math.sqrt(3) / 2), e + n / Math.sqrt(3));
}

/** Réduit un objet hors pavage pour qu'il ne chevauche aucune plate-forme déjà posée. */
function fitFloatingTiles(cells, degree, radius, errors) {
  const placed = cells.filter((c) => c.tile && c.onGrid);
  for (const cell of cells.filter((c) => c.tile && !c.onGrid)) {
    let scale = 1;
    for (const other of placed) scale = Math.min(scale, hexagonGauge(wrap(cell.lon - other.lon) * degree, cell.x - other.x) / radius - other.scale);
    cell.scale = Math.floor(scale * 1000) / 1000;
    if (cell.scale < SMALLEST_SCALE) errors.push(`carte, ${cell.id} : plus de place entre ses voisines (${cell.scale})`);
    placed.push(cell);
  }
}

/** @param value (identifiant) → valeur écrite dans la documentation, en mètres ou en degrés */
export function buildCells(source, value, biomeIds, errors) {
  const degree = value('sol.degre_longitude'), stepEast = value('plateforme.pas_est_ouest'), stepNorth = value('plateforme.pas_nord_sud');
  const references = new Map(value('plateforme.pavage_reference')), shifts = new Map(value('plateforme.pavage_decalage'));
  const seen = new Set();
  const cells = parseCsv(source).map((row) => {
    const where = `carte, ${row.identifiant}`, label = COMPARTMENT_LABELS[row.compartiment], onGrid = row.rangee !== '';
    if (seen.has(row.identifiant)) errors.push(`${where} : identifiant répété`);
    seen.add(row.identifiant);
    if (!label) errors.push(`${where} : compartiment inconnu « ${row.compartiment} »`);
    if (!NATURES.includes(row.nature)) errors.push(`${where} : nature inconnue « ${row.nature} »`);
    if (row.biome && !biomeIds.has(row.biome)) errors.push(`${where} : milieu inconnu « ${row.biome} »`);
    const shift = shifts.get(label);
    let lon = Number(row.longitude) + shift, x = Number(row.distance_equateur);
    if (onGrid) {
      const column = Number(row.colonne), rank = Number(row.rangee);
      const block = row.compartiment === 'chaud_sec' ? `${label}, moitié ${column <= DRY_WEST_LAST_COLUMN ? 'ouest' : 'est'}` : label;
      const [refColumn, refRank] = REFERENCE_CELLS[block], [refLongitude, refX] = references.get(block);
      lon = refLongitude + shift + (column - refColumn) * stepEast / degree;
      x = refX + (refRank - ((column - refColumn) % 2 ? 0.5 : 0) - rank) * stepNorth;
    }
    if (!Number.isFinite(lon) || !Number.isFinite(x)) errors.push(`${where} : position illisible`);
    return {
      id: row.identifiant, lon: round(wrap(lon), 4), x: round(x, 2), nature: row.nature, biome: row.biome,
      // Un relief a son propre maillage ; l'eau n'a pas de plate-forme émergée.
      tile: ['terre', 'ilot', 'ville'].includes(row.nature), onGrid, scale: 1,
    };
  });
  fitFloatingTiles(cells, degree, value('plateforme.largeur') / 2, errors);
  return cells;
}
