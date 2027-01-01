// Cotes : chaque ligne des deux tableaux du document 02 retombe sur le modèle, décalages entre pièces fixes et corps compris.
import { describe, expect, it } from 'vitest';
import type { ArkState } from '../src/app/contracts.ts';
import type { VoyageConfiguration } from '../src/model/index.ts';
import { ark, documentTable, measure, numbers, partOf, placedVertices } from './outils.ts';

/** Écart admis, en mètres. */
const METER = 1;
const near = (value: number, expected: number, what: string, tolerance = METER): void =>
  expect(Math.abs(value - expected), `${what} : ${value} au lieu de ${expected}`).toBeLessThanOrEqual(tolerance);

// Règle pour le modèle : la corolle et le bouclier d'eau reculent, la glace avance.
const back = ark.geometry.size.corollaClearance, ahead = ark.geometry.size.iceClearance;
const start = ark.stateAt(0);
const mastAxis = (x: number): number => { const m = measure('mast', start); return (m.innerAt(x) + m.outerAt(x)) / 2; };
const pole = (name: string) => { const p = ark.namedPoint(name, start).position; return { x: p[0], r: Math.hypot(p[1], p[2]) }; };

describe('règle des décalages', () => {
  it('vaut 200 m pour la corolle et 150 m pour la glace, comme l\'écrit le document 02', () => {
    expect(back).toBe(200);
    expect(ahead).toBe(150);
  });
});

/** Mesure de chaque ligne du premier tableau : « Pièce | Repère » → vérification des x et r attendus. */
const landmarks: Record<string, (x: number[], r: number[]) => void> = {
  'Mât | pointe arrière': ([x], [r]) => { near(measure('mast', start).minX, x, 'x'); near(pole('pointe_poupe').x, x, 'point nommé'); near(pole('pointe_poupe').r, r, 'r'); },
  'Mât | renflement arrière': ([x], [r]) => near(mastAxis(x), r, 'r'),
  'Mât | jonction des deux fuseaux, palier': ([x], [r]) => {
    const points = placedVertices(partOf('mast'), start), bearing = measure('bearing', start);
    near(Math.max(...points.filter((p) => p.instance.startsWith('stern')).map((p) => p.x)), x, 'fuseau arrière');
    near(Math.min(...points.filter((p) => p.instance.startsWith('bow')).map((p) => p.x)), x, 'fuseau avant');
    near((bearing.minX + bearing.maxX) / 2, x, 'palier');
    near(pole('palier').r, r, 'r');
  },
  'Mât | renflement avant': ([x], [r]) => near(mastAxis(x), r, 'r'),
  "Bouclier d'eau, cône arrière | petit bout": ([x], [r]) => { const m = measure('rear-cone', start); near(m.minX, x - back, 'x'); near(m.outerAt(x - back), r, 'r'); },
  "Bouclier d'eau, cône arrière | grand bout, contre le corps": ([x], [r]) => { const m = measure('rear-cone', start); near(m.maxX, x - back, 'x'); near(m.outerAt(x - back), r, 'r'); },
  'Corolle | bord extérieur des pétales': ([x], [r]) => {
    const p = ark.namedPoint('bord_petale', start).position, m = measure('petal-slab', start);
    // La documentation arrondit 5000 + 6000 cos 30° à la centaine.
    near(p[0], x - back, 'x', 5); near(Math.hypot(p[1], p[2]), r, 'r'); near(m.minX, x - back - ark.parameters.number('petale.epaisseur') / 2, 'maillage, dos compris', 60);
    expect(m.points.some((q) => Math.abs(q.x - p[0]) < METER)).toBe(true);
  },
  'Corolle | attache des pétales': ([x], [r]) => {
    const p = ark.namedPoint('attache_petale', start).position;
    near(p[0], x - back, 'x'); near(Math.hypot(p[1], p[2]), r, 'r');
    // Le petit bord est taillé le long de la jupe, avec un jeu : il commence une dizaine de mètres après l'attache en son milieu, et ses
    // coins, plus loin de l'axe, sont rognés d'une centaine de mètres sur les 6000 de la longueur. Mesuré dans le plan de la face des moteurs.
    const { petalLength, petalInner } = ark.geometry.size, mesh = partOf('petal-slab').shape(start, 'haut')[0].mesh;
    const face = Array.from({ length: mesh.vertexCount }, (_, v) => [mesh.positions[3 * v], mesh.positions[3 * v + 1], mesh.positions[3 * v + 2]]).filter(([, , z]) => z === 0);
    near(Math.min(...face.filter(([across]) => Math.abs(across) < METER).map(([, along]) => along)), 0, 'milieu du petit bord', 15);
    near(Math.min(...face.filter(([across]) => across > petalInner).map(([, along]) => along)), 0, 'coin du petit bord', 120);
    near(Math.max(...face.map(([, along]) => along)), petalLength, 'grand bord');
  },
  "Bouclier d'eau, jupe | bord libre": ([x], [r]) => { const m = measure('skirt', start); near(m.minX, x - back, 'x'); near(m.maxR, r, 'r'); },
  "Bouclier d'eau, jupe | attache": ([x], [r]) => { const m = measure('skirt', start); near(m.maxX, x - back, 'x'); near(m.minR, r, 'r'); },
  'Corps | face arrière, bord': ([x], [r]) => { near(measure('hull', start).minX, x, 'coque'); near(measure('caps-outer', start).outerAt(x), r, 'fond'); near(measure('hull', start).maxR, r, 'r'); },
  'Corps | bout arrière du col, face côté axe': ([x], [r]) => { near(measure('neck', start).minX, x, 'x'); near(measure('neck', start).minR, r, 'r'); near(measure('caps-outer', start).innerAt(x), r, 'fond'); },
  'Corps | col, face côté air': ([x0, x1], [r]) => {
    // La face côté air du fond est à 46 m de l'autre : le tube s'arrête un peu avant le bout du col.
    const m = measure('column-air', start);
    near(m.maxR, r, 'r'); near(m.minX, x0, 'bout arrière', 46); near(m.maxX, x1, 'bout avant', 46);
  },
  'Moyeu | les deux bouts': ([x0, x1], [r0, r1]) => { const m = measure('hub', start), jacket = measure('water-jacket', start); near(m.minX, x0, 'arrière'); near(m.maxX, x1, 'avant'); near(m.minR, r0, 'intérieur'); near(jacket.maxR, r1, 'extérieur'); near(jacket.maxX, x1, "chemise d'eau"); },
  'Corps | bout avant du col, face côté axe': ([x], [r]) => { near(measure('neck', start).maxX, x, 'x'); near(measure('caps-outer', start).innerAt(x), r, 'fond'); },
  'Bouclier carburant | bout intérieur, dans le creux': ([x], [r]) => { const m = measure('ice-shield', start); near(m.minX, x + ahead, 'x'); near(m.outerAt(x + ahead), r, 'r'); },
  'Corps | face avant, bord': ([x], [r]) => { near(measure('hull', start).maxX, x, 'coque'); near(measure('caps-outer', start).outerAt(x), r, 'fond'); },
  'Bouclier carburant | plus grand rayon': ([x], [r]) => { const m = measure('ice-shield', start); near(m.maxR, r, 'r'); near(m.outerAt(x + ahead), r, 'à cette position'); },
  'Bouclier carburant | face avant, plane': ([x], [r]) => { const m = measure('ice-shield', start); near(m.maxX, x + ahead, 'x'); near(m.outerAt(x + ahead), r, 'r'); },
  'Mât | pointe avant': ([x], [r]) => { near(measure('mast', start).maxX, x, 'x'); near(pole('pointe_proue').r, r, 'r'); },
  "Sphère des métaux | centre d'une boule de 70 m de rayon": ([x], [r]) => { const m = measure('metal-sphere', start); near((m.minX + m.maxX) / 2, x, 'centre'); near((m.maxX - m.minX) / 2, 70, 'rayon'); near(pole('sphere_metaux').r, r, 'r'); },
};

describe("repères le long de l'axe, au départ", () => {
  const rows = documentTable("Repères le long de l'axe, au départ").slice(1);
  it('a vingt et une lignes, toutes contrôlées', () => expect(rows.map(([piece, mark]) => `${piece} | ${mark}`).sort()).toEqual(Object.keys(landmarks).sort()));
  it.each(rows)('%s : %s, x = %s, r = %s', (piece, mark, x, r) => landmarks[`${piece} | ${mark}`](numbers(x), numbers(r)));
});

describe('les quatre configurations du voyage', () => {
  const [, ...rows] = documentTable('Les quatre configurations du voyage'), names: VoyageConfiguration[] = ['a1', 'a2', 'b', 'a3'];
  const states = names.map((name) => ark.voyageState(name));
  const side = (text: string): 1 | -1 => (text.startsWith('proue') ? 1 : -1);
  /** Ligne du tableau → contrôle d'une configuration. */
  const checks: Record<string, (cell: string, state: ArkState, index: number) => void> = {
    "Ce que fait l'arche": (cell, state) => expect(state.engines).toBe(cell.startsWith('avance') ? 0 : 1),
    Corolle: (cell, state) => {
      expect(state.engines).toBe(cell.includes('allumée') ? 1 : 0);
      const s = side(cell), rim = ark.namedPoint('bord_petale', state).position, root = ark.namedPoint('attache_petale', state);
      near(root.position[0], s * (5000 + back), 'attache'); near(rim[0], s * (10200 + back), 'bord', 5); near(Math.hypot(rim[1], rim[2]), 8000, 'rayon du bord');
      // Les moteurs regardent à l'opposé du corps, et vers l'axe.
      expect(root.Z[0] * s).toBeCloseTo(0.5, 6);
    },
    "Bouclier d'eau": (cell, state) => {
      const s = side(cell), cone = measure('rear-cone', state), skirt = measure('skirt', state);
      near(s * (s > 0 ? cone.maxX : cone.minX), 12000 + back, 'bout du cône'); near(s * (s > 0 ? skirt.maxX : skirt.minX), 6290 + back, 'bord de la jupe'); near(skirt.maxR, 7230, 'rayon de la jupe');
    },
    'Glace, de…': (cell, state) => { const [x] = numbers(cell), m = measure('ice-shield', state); near(x < 0 ? m.maxX : m.minX, x + Math.sign(x) * ahead, 'x'); },
    'Glace, à…': (cell, state) => { const [x] = numbers(cell), m = measure('ice-shield', state); near(x < 0 ? m.minX : m.maxX, x + Math.sign(x) * ahead, 'x'); },
    'Forme de la glace': (cell, state) => {
      const m = measure('ice-shield', state), length = m.maxX - m.minX;
      if (cell === 'bloc entier') near(length, 8200, 'longueur'); else near(length, cell === 'disque plat' ? 840 : 240, 'épaisseur');
      near(m.maxR, 5000, 'rayon au droit du corps');
    },
    'Sphère des métaux': (cell, state) => { const m = measure('metal-sphere', state); near((m.minX + m.maxX) / 2, numbers(cell)[0], 'centre'); },
    // Ce n'est pas une pièce : la documentation l'arrondit à la centaine. Il dépend de la masse, donc de la date : au début de A2,
    // il reste 2,8 Gt de plus que le disque plat du tableau (bouclier_carburant.masse_disque_a2).
    'Centre de masse': (cell, state) => near(ark.namedPoint('centre_masse', ark.stateAt(state.date)).position[0], numbers(cell)[0], 'x', 50),
  };
  it('a huit lignes, toutes contrôlées', () => expect(rows.map(([label]) => label).sort()).toEqual(Object.keys(checks).sort()));
  for (const [label, ...cells] of rows) it.each(cells.map((cell, k) => [names[k], cell, k] as const))(`${label} : %s, %s`, (_, cell, k) => checks[label](cell, states[k], k));
});

describe('état selon la date', () => {
  it.each([['epsilon_eridani', 'bouclier_carburant.courbe_usure'], ['proxima', 'bouclier_carburant.proxima_courbe_usure']] as const)('la glace suit la courbe de la documentation, vers %s', (destination, id) => {
    for (const [date, , face, radius, depth] of ark.parameters.list<readonly [number, number, number, number, number, string]>(id)) {
      // Dates de la table arrondies à l'année, longueurs à 10 m : la valeur est dans ce que la glace parcourt en un an.
      const [before, after] = [date - 0.5, date + 0.5].map((d) => ark.ice.shape(ark.ice.mass * (1 - ark.stateAt(d, destination).ice)));
      const within = (high: number, low: number, expected: number, what: string): void => {
        expect(expected, `an ${date}, ${what}`).toBeGreaterThanOrEqual(low - 10); expect(expected, `an ${date}, ${what}`).toBeLessThanOrEqual(high + 10);
      };
      within(before.thickness, after.thickness, Math.abs(face) - 5000, 'épaisseur');
      within(ark.ice.frontRadius(after.thickness), ark.ice.frontRadius(before.thickness), radius, 'rayon');
      within(before.depth, after.depth, depth, 'creux');
    }
  });
  it('donne la corolle et les moteurs de chaque phase', () => {
    const at = (date: number): readonly [number, number] => { const s = ark.stateAt(date); return [s.flip, s.engines]; };
    expect([-1, 0, 379, 381, 669, 671, 1088, 1090, 1719, 1721].map(at)).toEqual([[0, 0], [0, 1], [0, 1], [0, 1], [0, 1], [0, 0], [0, 0], [1, 1], [1, 1], [1, 0]]);
    expect(ark.stateAt(1721).ice).toBe(1);
  });
  it("tourne d'un tour par période, vers l'est", () => {
    const state = ark.advanceRotation(start, ark.parameters.number('corps.periode_rotation'));
    near(state.rotation, 360, 'un tour', 3);
  });
});

describe('le monde intérieur', () => {
  it("place l'océan, le sol et les reliefs à leurs rayons", () => {
    const { number } = ark.parameters, sea = number('ocean.rayon_surface');
    near(measure('ocean', start).maxR, sea, 'océan'); near(measure('hull-slices', { ...start, opening: { longitude: -60, width: 60 } }).maxR, 5000, 'tranches');
    near(measure('relief-0', start).minR, sea - number('relief.hauteur'), 'crête');
    near(measure('cold-tent', start).minR, sea - number('plateforme.altitude_sol') - number('tente_froide.hauteur'), 'faîtage');
    near(measure('inner-sun', start).maxR, number('source_lumineuse.rayon_max_dessin'), 'soleil intérieur');
    near(measure('tiles', start).minR, sea - number('bordure_plateforme.crete'), 'boudin');
  });
  it('compte ses plates-formes, ses lacs et ses voiles', () => {
    const count = (id: string): number => partOf(id).placement(start).count, tiles = ark.parts.filter((p) => p.element === 'plateforme').reduce((n, p) => n + p.placement(start).count, 0);
    // 320 émergées sur la carte, 10 îlots ajoutés par le projet, moins les 63 flancs de relief, qui ont leur propre maillage.
    expect(tiles).toBe(ark.parameters.number('plateforme.nombre_carte') + 10 - 63);
    expect([count('lakes'), count('climate-veils'), count('walkways'), count('mast'), count('petal-slab')]).toEqual([22, 3, 100, 24, 12]);
    expect(partOf('petal-cells').shape(start, 'haut')[0].mesh.triangleCount).toBeGreaterThan(144 * 3);
  });
  it('donne à un voile climatique à peu près la surface écrite par l\'auteur', () => {
    const { positions: p, indices } = partOf('climate-veils').shape(start, 'haut')[0].mesh;
    let area = 0;
    for (let k = 0; k < indices.length; k += 3) {
      const [a, b, c] = [indices[k], indices[k + 1], indices[k + 2]].map((i) => [p[3 * i], p[3 * i + 1], p[3 * i + 2]]), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]);
      area += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2;
    }
    expect(area / ark.parameters.number('voile_climatique.surface')).toBeCloseTo(1, 0);
    console.log(`surface d'un voile : ${(area / 1e6).toFixed(1)} km²`);
  });
});

describe('une cote modifiée', () => {
  const wider = ark.withParameters({ 'corps.rayon': 5400, 'corps.longueur': 11000 });
  it('déplace les pièces qui en dépendent', () => {
    const state = wider.stateAt(0), m = (id: string) => measure(id, state, wider);
    near(m('hull').maxR, 5400, 'coque'); near(m('hull').maxX, 5500, 'longueur'); near(m('caps-outer').outerAt(5500), 5400, 'fond'); near(m('neck').maxX, 1900, 'col');
    near(m('ocean').maxR, 5325, 'océan'); near(m('rear-cone').maxX, -5500 - back, 'bouclier d\'eau'); near(m('ice-shield').maxR, 5400, 'glace'); near(m('ice-shield').minX, 1900 + ahead, 'glace dans le creux');
    near(m('mast').maxX, 12900, 'mât'); near(m('borders').maxR, 5325 + 20, 'bordures');
    const rim = wider.namedPoint('bord_petale', state).position;
    near(rim[0], -5500 - back - 6000 * Math.cos(Math.PI / 6), 'bord des pétales'); near(Math.hypot(rim[1], rim[2]), 8400, 'rayon des pétales');
    near(wider.parameters.number('arche.rayon_hors_tout'), 8400, 'rayon hors tout recalculé');
  });
  it('laisse la première arche intacte', () => { near(measure('hull', start).maxR, 5000, 'coque'); expect(ark.parameters.changed.size).toBe(0); });
});
