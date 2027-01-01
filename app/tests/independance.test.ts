// Indépendance : le modèle, le parcours et les données ne connaissent pas le moteur ; aucune cote de l'arche dans le code du modèle.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCoverage } from '../src/model/index.ts';
import { ark, dataset } from './outils.ts';

const SRC = join(import.meta.dirname, '../src');
const filesIn = (folder: string): { name: string; text: string }[] => (existsSync(join(SRC, folder)) ? readdirSync(join(SRC, folder), { recursive: true, encoding: 'utf8' }) : [])
  .filter((f) => f.endsWith('.ts')).map((f) => ({ name: `${folder}/${f.replaceAll('\\', '/')}`, text: readFileSync(join(SRC, folder, f), 'utf8') }));

describe('indépendance', () => {
  it.each(['data', 'model', 'tour'])('src/%s/ n\'importe ni le moteur, ni le rendu, ni l\'interface', (folder) => {
    const faults = filesIn(folder).flatMap(({ name, text }) => [...text.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)].map((m) => m[1])
      .filter((source) => /babylon|\/render\/|\/ui\/|\/flight\//.test(source)).map((source) => `${name} → ${source}`));
    expect(faults).toEqual([]);
  });
  it.each(['data', 'model', 'tour'])('src/%s/ n\'emploie pas le document de la page', (folder) => {
    expect(filesIn(folder).filter(({ text }) => /\b(document|window|HTMLElement|localStorage)\s*[.(]/.test(text)).map((f) => f.name)).toEqual([]);
  });
});

describe('aucune cote en dur dans le modèle', () => {
  // Nombres qui ne mesurent rien : petits entiers de la géométrie, parts, angles d'un tour et d'un hexagone, seuils numériques.
  const harmless = (n: number): boolean => n <= 8 || n === 30 || n === 60 || n === 90 || n === 180 || n === 360;
  /** Exceptions, par fichier : valeur et raison. Une ligne par fichier, à compléter par le groupe qui le tient. */
  const exceptions: Record<string, Record<string, string>> = {
    'model/geometry.ts': { 400: 'points du profil d\'un fond : finesse du calcul' },
    'model/ice.ts': { 60: 'pas de dichotomie', 400: 'tranches de l\'intégrale du centre de masse' },
    'model/obstacles.ts': { 10: 'pas d\'échantillonnage d\'un trajet', 16: 'segments du mât', 20: 'pas le long du profil d\'un fond' },
    'model/mesh.ts': { ...Object.fromEntries([9, 10, 11, 12, 13, 14, 15, 16].map((n) => [n, 'rangs d\'une matrice 4×4'])), 65535: 'plus grand indice sur 16 bits' },
    'model/petal-paving.ts': { 100: 'phases essayées pour le pavage', 256: 'réduction à chaque essai', 1000: 'essais au plus' },
    'model/sky.ts': {
      10: 'dix parsecs', 648000: 'secondes d\'arc par demi-tour', 1e5: 'éloignement d\'une étoile sans distance', 0.656: 'indice de couleur du Soleil', 4600: 'formule de Ballesteros', 0.92: 'formule de Ballesteros', 1.7: 'formule de Ballesteros', 0.62: 'formule de Ballesteros',
      6500: 'blanc de l\'écran (K)', 683: 'lumens par watt', 285.4: 'sensibilité de l\'œil', 1e6: 'mètres en micromètres',
    },
    'model/corolla-glow.ts': { ...Object.fromEntries([9, 10, 11].map((n) => [n, 'rangs d\'un repère écrit à la suite'])), 40: 'colonnes de la table', 12: 'rangées de la table', 16: 'carreaux d\'un pétale' },
    'model/exterior-light.ts': { 32: 'points d\'une table', 16: 'points d\'une table', 0.014387769: 'seconde constante du rayonnement', 6.1e-7: 'longueur d\'onde du rouge', 5.5e-7: 'du vert', 4.65e-7: 'du bleu', 64: 'radiance la plus forte', 6.957e8: 'rayon du Soleil (m)', 50: 'une surface ne se fait pas d\'ombre (m)', 1e6: 'borne d\'un nombre en demi-précision' },
    'model/state.ts': { 12: 'midi, heure de départ' },
    'model/parts/propulsion.ts': Object.fromEntries([9, 10, 11, 12, 13, 14, 15, 16].map((n) => [n, 'rangs d\'un repère et de son quaternion'])),
    'model/parts/link-forms.ts': { 9: 'proportion d\'une forme', 10: 'proportion d\'une forme', 12: 'facettes, proportion d\'une forme', 16: 'proportion d\'une forme', 2000: 'une vitre se pose à tant près sur la peau' },
    'model/parts/wall-edge.ts': { 24: 'points d\'un virage, et de la marche' },
    'model/parts/wall-block.ts': { 10: 'facettes de la silhouette et des conduites', 12: 'carré de la distance des petits canaux, en pas du réseau' },
    'model/parts/mast.ts': { 12: 'facettes au moins d\'une sphère', 1000: 'un millimètre : tronçon trop court pour être dessiné' },
    'model/parts/world.ts': { 10: 'facettes de la silhouette', 12: 'facettes de la silhouette', 14: 'facettes de la silhouette' },
  };
  // math.ts : constantes des générateurs pseudo-aléatoires et de la conversion des couleurs, sans rapport avec l'arche.
  const files = filesIn('model').filter((f) => f.name !== 'model/math.ts');
  it.each(files.map((f) => [f.name, f.text]))('%s', (name, text) => {
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/'(?:[^'\\\n]|\\.)*'/g, "''").replace(/`(?:[^`\\]|\\.)*`/g, '``');
    const found = [...code.matchAll(/(?<![\w.$])(\d+(?:\.\d+)?(?:e[-+]?\d+)?)(?![\w.])/g)].map((m) => Number(m[1])).filter((n) => !harmless(n) && !(String(n) in (exceptions[name] ?? {})));
    expect(found).toEqual([]);
  });
});

describe('couverture de la nomenclature', () => {
  const { rows, faults } = buildCoverage(dataset.nomenclature, ark.parts, dataset.content.representation.absent);
  it('range chaque élément actuel : représenté, ou absent avec sa raison', () => {
    expect(faults).toEqual([]);
    expect(rows.filter((r) => r.status === 'actuel').length).toBe(dataset.nomenclature.filter((e) => e.status === 'actuel').length);
  });
  it('montre au moins tout ce que demande le brief de la maquette', () => {
    const shown = new Set(rows.filter((r) => r.coverage !== 'absent').map((r) => r.element));
    for (const element of ['corps', 'paroi_radiale', 'col', 'moyeu', 'mat', 'palier', 'corolle', 'petale', 'moteur', 'cables', 'bouclier_eau', 'jupe', 'cone_arriere', 'bouclier_carburant', 'radar', 'sphere_metaux',
      'source_lumineuse', 'ocean', 'plateforme', 'bordure', 'relief', 'ville', 'voile_climatique', 'tente_froide', 'transports_internes', 'population']) expect(shown.has(element), element).toBe(true);
  });
  it('donne à chaque pièce une matière connue et un nom unique', () => {
    expect(new Set(ark.parts.map((p) => p.id)).size).toBe(ark.parts.length);
    for (const part of ark.parts) expect(ark.materials[part.material], part.id).toBeDefined();
    const used = new Set(ark.parts.map((p) => p.material));
    expect(Object.keys(ark.materials).filter((id) => !used.has(id))).toEqual([]);
  });
});
