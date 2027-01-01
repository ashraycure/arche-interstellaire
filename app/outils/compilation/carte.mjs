// Cases du sol et tracé du fleuve : lecture de la carte du projet, sur son pavage régulier.
//
// Les longitudes sont en degrés et les places nord-sud en rangées comptées depuis l'équateur : le modèle en tire des mètres, et tout
// suit quand le corps change de taille.

const COMPARTMENTS = { CH: 'chaud_humide', TF: 'tempere', CS: 'chaud_sec' };
const NATURES = ['terre', 'eau_douce', 'ocean', 'relief', 'ilot', 'ville'];
const REACHES = { lit: 'bed', lac: 'lake', voute: 'vault' };
/** Sommet d'une case : écarts est, en demi-largeurs, et nord, en demi-rangées. */
const CORNERS = { O: [-1, 0], NO: [-0.5, 1], NE: [0.5, 1], E: [1, 0], SE: [0.5, -1], SO: [-0.5, -1] };
/** Une île du lac est dessinée par l'auteur contre la rive : on la réduit pour qu'elle n'y morde pas. Les autres objets doivent tenir entiers. */
const ISLAND = 'IL', SMALLEST_SCALE = 0.4;
/** Écart admis entre les coordonnées écrites dans les fichiers, arrondies, et celles du pavage : degrés et mètres. */
const SLACK = { lon: 0.006, x: 0.6 };
/** Chevauchement dû au même arrondi, en part d'une case. */
const TOUCHING = 0.998;

const wrap = (longitude) => (((longitude + 180) % 360) + 360) % 360 - 180;
const round = (value, digits) => Number(value.toFixed(digits)) + 0;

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

/** Pavage décrit par les paramètres. @param value (identifiant) → valeur écrite dans la documentation, en mètres ou en degrés */
function createPaving(value) {
  const columns = value('plateforme.colonnes'), rows = value('plateforme.rangees'), rowStep = value('plateforme.pas_nord_sud_represente');
  const columnStep = 360 / columns, perCompartment = columns / 3, halfWidth = columnStep * 2 / 3;
  const starts = Object.fromEntries(Object.entries(COMPARTMENTS).map(([prefix, name]) => [prefix, value(`compartiment_climatique.${name}`)[0]]));
  /** Une colonne sur deux a une case de moins, décalée d'une demi-rangée. */
  const count = (column) => (column % 2 ? rows : rows - 1);
  const center = (prefix, column, row) => ({ lon: starts[prefix] + (column + 0.5) * columnStep, rank: (rows + 1) / 2 - row - (column % 2 ? 0 : 0.5) });
  /** Écart entre deux cases : 1 quand elles se touchent. */
  const gauge = (a, b) => { const across = Math.abs(wrap(a.lon - b.lon)) / (2 * halfWidth), along = Math.abs(a.rank - b.rank); return Math.max(along, across + along / 2); };
  return { columns, perCompartment, halfWidth, rowStep, count, center, gauge };
}

/** Écart maximal, signalé une seule fois : la carte a été écrite pour d'autres cotes. */
function checkCoordinates(rows, place, paving, label, mismatches) {
  const wrong = rows.filter((row, k) => Math.abs(wrap(Number(row.longitude) - place[k].lon)) > SLACK.lon || Math.abs(Number(row.distance_equateur) - place[k].rank * paving.rowStep) > SLACK.x);
  if (wrong.length) mismatches.push(`${label} : ${wrong.length} position(s) ne sont plus celles du pavage (${Object.values(wrong[0]).slice(0, 4).join(', ')}…) ; lancer outils/documentation/refaire_carte.py`);
}

export function buildCells(source, value, biomeIds, errors, mismatches) {
  const paving = createPaving(value), seen = new Set(), rows = parseCsv(source);
  const cells = rows.map((row) => {
    const where = `carte, ${row.identifiant}`, onGrid = row.rangee !== '', [prefix] = row.identifiant.split('-');
    if (seen.has(row.identifiant)) errors.push(`${where} : identifiant répété`);
    seen.add(row.identifiant);
    if (!Object.values(COMPARTMENTS).includes(row.compartiment)) errors.push(`${where} : compartiment inconnu « ${row.compartiment} »`);
    if (!NATURES.includes(row.nature)) errors.push(`${where} : nature inconnue « ${row.nature} »`);
    if (row.biome && !biomeIds.has(row.biome)) errors.push(`${where} : milieu inconnu « ${row.biome} »`);
    let place = { lon: Number(row.longitude), rank: Number(row.distance_equateur) / paving.rowStep };
    if (onGrid) {
      const column = Number(row.colonne), rank = Number(row.rangee);
      if (COMPARTMENTS[prefix] !== row.compartiment || row.identifiant !== `${prefix}-${String(column).padStart(2, '0')}-${String(rank).padStart(2, '0')}`) errors.push(`${where} : l'identifiant ne dit pas sa colonne et sa rangée`);
      if (!(column >= 0 && column < paving.perCompartment && rank >= 1 && rank <= paving.count(column))) errors.push(`${where} : hors du pavage`);
      if ((row.nature === 'relief') !== (column === 0 || column === paving.perCompartment - 1)) errors.push(`${where} : les flancs des reliefs occupent la première et la dernière colonne, et elles seules`);
      if (COMPARTMENTS[prefix]) place = paving.center(prefix, column, rank);
    }
    if (!Number.isFinite(place.lon) || !Number.isFinite(place.rank)) errors.push(`${where} : position illisible`);
    return {
      id: row.identifiant, lon: round(wrap(place.lon), 6), rank: round(place.rank, 6), nature: row.nature, biome: row.biome,
      // Un relief a son propre maillage ; l'eau n'a pas de plate-forme émergée.
      tile: ['terre', 'ilot', 'ville'].includes(row.nature), onGrid, scale: 1,
    };
  });
  const expected = 3 * Array.from({ length: paving.perCompartment }, (_, k) => paving.count(k)).reduce((a, b) => a + b, 0), found = cells.filter((c) => c.onGrid).length;
  if (found !== expected) errors.push(`carte : ${found} cases, le pavage en demande ${expected}`);
  checkCoordinates(rows, cells, paving, 'carte/hexagones.csv', mismatches);

  // Objets hors pavage.
  const placed = cells.filter((c) => c.onGrid && (c.tile || c.nature === 'relief'));
  for (const cell of cells.filter((c) => !c.onGrid)) {
    let room = 1;
    for (const other of placed) room = Math.min(room, 2 * paving.gauge(cell, other) - other.scale);
    if (cell.id.startsWith(ISLAND)) {
      cell.scale = Math.floor(room * 1000) / 1000;
      if (cell.scale < SMALLEST_SCALE) errors.push(`carte, ${cell.id} : plus de place entre ses voisines (${cell.scale})`);
    } else if (room < 2 * TOUCHING - 1) errors.push(`carte, ${cell.id} : mord sur une voisine (place pour ${room.toFixed(2)} de sa taille)`);
    placed.push(cell);
  }
  return cells;
}

/** Points du fleuve, d'amont en aval ; chacun est un sommet de case. */
export function buildRiver(source, value, cells, errors, mismatches) {
  const paving = createPaving(value), byId = new Map(cells.map((c) => [c.id, c])), rows = parseCsv(source);
  const points = rows.map((row, k) => {
    const where = `fleuve, ligne ${k + 2}`, cell = byId.get(row.case), corner = CORNERS[row.sommet];
    if (!cell || !corner) { errors.push(`${where} : sommet inconnu « ${row.case} ${row.sommet} »`); return { reach: row.troncon, kind: 'bed', lon: 0, rank: 0 }; }
    if (!REACHES[row.nature]) errors.push(`${where} : nature inconnue « ${row.nature} »`);
    return { reach: row.troncon, kind: REACHES[row.nature], lon: round(wrap(cell.lon + corner[0] * paving.halfWidth), 6), rank: round(cell.rank + corner[1] / 2, 6) };
  });
  if (!points.length) errors.push('fleuve : aucun point');
  for (let k = 1; k < points.length; k++) {
    const [a, b] = [points[k - 1], points[k]];
    if (a.reach !== b.reach && (Math.abs(wrap(a.lon - b.lon)) > 1e-4 || Math.abs(a.rank - b.rank) > 1e-4)) errors.push(`fleuve, ${b.reach} : ne part pas d'où finit ${a.reach}`);
  }
  if (!errors.length) checkCoordinates(rows, points, paving, 'carte/fleuve.csv', mismatches);
  return points;
}
