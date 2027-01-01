// Schémas de app/contenu/ : parcours, points d'intérêt, éléments, interface, représentation. Types rendus : src/data/content.ts.
import { PATTERNS } from '../../src/render/materials/patterns/index.ts';
import { parseFormula } from '../../src/data/formula.ts';
import {
  bilingual, boolean, choice, color, field, identifier, list, number, object, optional, table, text, variant,
} from './schema.mjs';

const positive = number({ min: 0 }), share = number({ min: 0, max: 1 }), any = number(), count = number({ min: 1, integer: true });
const vector = list(any, { size: 3 }), pair = list(any, { size: 2 }), span = list(share, { size: 2 });
const noOffset = [0, 0, 0];

// ─── Points et vues ───────────────────────────────────────────────────────────────────────────────────────────
const point = variant({
  polaire: object({ polaire: field('polar', vector) }),
  sol: object({ sol: field('ground', vector) }),
  case: object({ case: field('cell', text), ecart: optional('offset', vector, noOffset) }),
  point: object({ point: field('named', identifier), decalage: optional('offset', vector, noOffset) }),
});
const view = object({
  position: field('position', point),
  cible: field('target', point),
  haut: field('up', choice({ axe: 'axis', interieur: 'inward', exterieur: 'outward' })),
  champ: field('fov', number({ min: 5, max: 110 })),
  referentiel: field('frame', choice({ fixe: 'fixed', corps: 'body' })),
});
const state = object({
  date: optional('date', any),
  destination: optional('destination', choice(['epsilon_eridani', 'proxima'])),
  glace: optional('ice', share),
  bascule: optional('flip', share),
  moteurs: optional('engines', share),
  oeil_nu: optional('nakedEye', share),
  croissance: optional('growth', share),
  ouverture: optional('opening', object({ longitude: optional('longitude', number({ min: -180, max: 180 })), largeur: optional('width', number({ min: 0, max: 180 })) })),
  eclate: optional('exploded', share),
  heure: optional('hour', number({ min: 0, max: 24 })),
  rotation: optional('rotation', any),
});

// ─── Contenu affiché ──────────────────────────────────────────────────────────────────────────────────────────
export const tourFile = object({
  chapitre: field('chapter', object({ id: field('id', identifier), titre: field('title', bilingual) })),
  etapes: field('steps', list(object({
    id: field('id', identifier),
    titre: field('title', bilingual),
    texte: field('text', bilingual),
    detail: field('detail', bilingual),
    element: optional('element', identifier, null),
    liens: optional('links', list(object({ element: field('element', identifier), fr: field('fr', text), en: field('en', text) })), []),
    chiffres: optional('figures', list(variant({
      parametre: object({
        parametre: field('parameter', text), nom: field('name', bilingual), facteur: optional('factor', number({ min: 1e-6 }), 1),
        unite: optional('unit', text, null), precision: optional('digits', number({ min: 1, max: 6, integer: true }), 3), sans_unite: optional('bare', boolean, false),
      }),
      valeur: object({ valeur: field('value', bilingual), nom: field('name', bilingual) }),
    })), []),
    vue: field('view', view),
    etat: optional('state', state, {}),
    transition: field('transition', object({
      duree: field('duration', number({ min: 0, max: 60 })),
      trajet: field('route', choice(['direct', 'tour', 'axe'])),
      passage: optional('through', list(point), []),
      changement: optional('change', object({ debut: field('from', share), duree: field('duration', number({ min: 0.5, max: 60 })) }), null),
    })),
  }), { min: 1 })),
});

export const pointsFile = object({
  zone: field('zone', choice({ exterieur: 'outside', interieur: 'inside' })),
  points: field('points', list(object({
    id: field('id', identifier),
    nom: field('name', bilingual),
    resume: optional('summary', bilingual, null),
    element: field('element', identifier),
    vue: field('view', view),
    etat: optional('state', state, {}),
  }))),
});

export const elementsFile = object({
  elements: field('elements', list(object({
    id: field('id', identifier),
    nom: field('name', bilingual),
    resume: field('summary', bilingual),
    parametres: optional('parameters', list(text), []),
    survol: optional('hover', object({ de: optional('from', positive, 0), a: optional('to', positive, null) }), null),
  }))),
});

export const interfaceFile = table(text);

// ─── Représentation : un schéma par fichier ───────────────────────────────────────────────────────────────────
// Motifs : chacun déclare ses réglages dans son fichier, src/render/materials/patterns/. Un nombre peut s'écrire en formule de paramètres ; que
// ceux-ci existent se vérifie dans contenu.mjs.
const formulaOr = (schema) => (value, where, errors) => {
  if (typeof value !== 'string') return schema(value, where, errors);
  try { parseFormula(value); } catch (problem) { errors.push(`${where} : ${problem.message}`); }
  return { formula: value };
};
const settingKinds = {
  number: formulaOr(any), share: formulaOr(share), pair: list(formulaOr(any), { size: 2 }), color: (...args) => ({ color: color(...args) }), boolean,
  period: (value, where, errors) => (typeof value === 'object' && value !== null
    ? object({ taille: field('size', formulaOr(positive)), etendue: field('extent', formulaOr(positive)) }) : formulaOr(positive))(value, where, errors),
};
const settingSchema = (kind) => (typeof kind === 'string' ? settingKinds[kind] : choice(kind.choice));
const patternSchemas = Object.fromEntries(PATTERNS.map(({ type, label, fields }) => [label, { type, schema: object({
  type: field('type', text),
  ...Object.fromEntries(Object.entries(fields).map(([name, f]) => [name, f.fallback === undefined ? field(f.name, settingSchema(f.kind)) : optional(f.name, settingSchema(f.kind), f.fallback)])),
}) }]));
const pattern = (value, where, errors) => {
  const known = patternSchemas[value?.type];
  if (!known) { errors.push(`${where} : motif inconnu « ${value?.type} » ; connus : ${Object.keys(patternSchemas).join(', ')}`); return null; }
  const { type: _, ...settings } = known.schema(value, where, errors);
  return { type: known.type, settings };
};

const qualityLevel = object({
  echelle_rendu: field('renderScale', list(number({ min: 0.25, max: 2 }), { size: 2 })),
  anticrenelage: field('samples', number({ min: 1, max: 8, integer: true })),
  ombres: field('shadowMap', number({ min: 0, max: 8192, integer: true })),
  halo: field('bloom', boolean),
  finesse: field('detail', number({ min: 0.1, max: 4 })),
});

const flank = object({ nombre: field('terraces', number({ min: 2, max: 12, integer: true })), replat: field('tread', number({ min: 0.1, max: 0.8 })) });
const flankSide = choice({ ouest: 'west', est: 'east' });
/** [longitude du relief, versant] */
const steepFlank = (value, where, errors) => { const { longitude, side } = object({ longitude: field('longitude', number({ min: -180, max: 180 })), versant: field('side', flankSide) })(value, where, errors) ?? {}; return [longitude, side]; };

/** Un fichier de matieres/, par groupe de pièces. */
export const materialsFile = object({
  matieres: field('materials', list(object({
    id: field('id', identifier),
    couleur: field('color', color),
    rugosite: field('roughness', share),
    metal: field('metalness', share),
    eclairage: field('lighting', choice({ interieur: 'interior', exterieur: 'exterior' })),
    opacite: optional('opacity', share, 1),
    emission: optional('emissive', positive, 0),
    suit_moteurs: optional('followsEngines', boolean, false),
    double_face: optional('doubleSided', boolean, false),
    motif: optional('pattern', pattern, null),
  }))),
});
/** Un fichier de dessin/ : des nombres nommés. */
export const drawingFile = table(any);

/** Exposition d'une source : luminance (cd/m²) qui sort blanche, ou null si la source est absente. */
const exposure = number({ min: 1e-9 }), source = choice({ soleil: 'sun', corolle: 'corolla' });
const outside = object({
  soleil_eclairement: field('sunIlluminance', positive), ciel_luminance: field('skyLuminance', positive), part_chaleur: field('heatShare', share), arrivee_distance: field('arrivalDistance', positive),
  pole_ecliptique: field('eclipticPole', pair), soleil_depart_longitude: field('sunLongitude', any),
  etoiles: field('stars', object({ rayon: field('radius', number({ min: 0.5, max: 8 })), plafond: field('ceiling', positive), croissance: field('growth', share), croissance_max: field('largest', number({ min: 1, max: 40 })) })),
  jet: field('jet', object({ coeur: field('core', number({ min: 0, max: 90 })), bord: field('edge', number({ min: 0, max: 90 })), reste: field('kept', share) })),
  parti: field('scheme', text),
  partis: field('schemes', table(object({
    appoint: field('fill', share), soleil: optional('sun', exposure, null), ciel: optional('sky', exposure, null), corolle: optional('corolla', exposure, null), adapte: field('adapts', list(source)), separees: optional('apart', boolean, false),
    etoile_pleine: optional('fullStar', any, null), lueurs: optional('symbols', boolean, false), fond: field('backdrop', share),
  }))),
});
export const representationFiles = {
  details: ['details', object({ portee_par_taille: field('reachPerSize', number({ min: 1 })), fondu: field('fadeFrom', number({ min: 0, max: 0.95 })), marge: field('hysteresis', number({ min: 0, max: 0.5 })) })],
  finesse: ['tessellation', object({
    pas_tour: field('aroundStep', number({ min: 0.25, max: 15 })),
    coque_axe: field('hullAlong', count), fond_anneaux: field('capRings', count), colonne_axe: field('columnAlong', count), soleil_axe: field('sourceAlong', count),
    glace_axe: field('iceAlong', count), sphere_tour: field('sphereAround', count), mat_cotes: field('mastSides', count), mat_axe: field('mastAlong', count),
    cable_cotes: field('cableSides', count), plateforme: field('tile', count), voute_arc: field('vaultArch', count),
    ocean_axe: field('oceanAlong', count), voile_hauteur: field('veilAlong', count), voile_largeur: field('veilAcross', count),
    tente_travers: field('tentAcross', count), tente_axe: field('tentAlong', count), miroir_anneaux: field('dishRings', count), miroir_cotes: field('dishSides', count),
  })],
  qualite: ['quality', object({
    niveaux: field('levels', object({ bas: field('bas', qualityLevel), moyen: field('moyen', qualityLevel), haut: field('haut', qualityLevel) })),
    automatique: field('automatic', object({ images: field('frames', count), image_lente_ms: field('slowFrame', positive) })),
  })],
  lumiere: ['light', object({
    air_extinction: field('airExtinction', list(positive, { size: 3 })), air_couleur: field('airColor', vector),
    interieur_intensite: field('interiorIntensity', positive), interieur_couleur: field('interiorColor', vector),
    interieur_ambiante: field('interiorAmbient', positive), interieur_ambiante_couleur: field('interiorAmbientColor', vector),
    exterieur_direction: field('exteriorDirection', vector), exterieur_intensite: field('exteriorIntensity', positive), exterieur_ambiante: field('exteriorAmbient', positive),
    exposition: field('exposure', positive), halo_seuil: field('bloomThreshold', positive), halo_force: field('bloomStrength', positive),
    ombre_largeur: field('shadowWidth', positive), ombre_profondeur: field('shadowDepth', positive),
    dehors: field('outside', outside),
  })],
  maquette: ['model', object({
    recul_corolle: field('corollaClearance', positive), avance_glace: field('iceClearance', positive),
    ouverture: field('defaultOpening', object({ longitude: field('longitude', number({ min: -180, max: 180 })), largeur: field('width', number({ min: 0, max: 180 })) })),
    silhouette_case: field('silhouetteCell', text), silhouette_taille: field('silhouetteHeight', positive),
    rayon_tige_cage: field('cageRodRadius', positive), rayon_anneau_cage: field('cageRingRadius', positive), rayon_bague_palier: field('bearingRingRadius', positive), rayon_ligne_cabines: field('cabinLineRadius', positive),
    anneau_segments: field('ringSegments', count),
    relief: field('relief', object({
      terrasses: field('gentle', flank), abrupt: field('steep', flank), versants_abrupts: field('steepFlanks', list(steepFlank)),
      irregularite: field('ragged', share), cols: field('saddle', positive), facettes: field('facets', count), ravin: field('ravine', positive),
      voute: field('vault', object({ largeur: field('width', positive), hauteur: field('height', positive), cadre: field('frame', number({ min: 1, max: 3 })) })),
    })),
    miroir_creux: field('dishDepth', share),
    ville: field('city', object({ trame: field('pitch', positive), cotes: field('size', pair), etage: field('storey', positive), rayon: field('radius', positive), couleurs: field('colors', list(color, { min: 1 })) })),
    couleurs_natures: field('natureColors', object({ eau_douce: field('eau_douce', color), ilot: field('ilot', color), ville: field('ville', color) })),
    couleur_roche: field('rockColor', color),
  })],
  bascule: ['flip', object({
    bouclier_vidange: field('shieldDrain', span), ecartement: field('spread', span), glissement: field('glide', span), retournement: field('roll', span), pose: field('settle', span),
    bouclier_remplissage: field('shieldFill', span), glace: field('ice', span), haubans_glace_detente: field('iceStaysSlacken', span), haubans_glace_tension: field('iceStaysTighten', span),
    sphere: field('sphere', span), sphere_longitude: field('sphereLongitude', number({ min: -180, max: 180 })), duree_ans: field('years', positive),
  })],
  liaisons: ['links', object({ liaisons: field('links', table(text)) })],
  // Règles du balayage des valeurs, et liste de ce qui ne suit pas : tests/balayage/. L'application ne les charge pas.
  balayage: ['sweep', object({
    matieres: field('matters', list(object({
      nom: field('name', text), masse: field('mass', text), volume: field('volume', choice({ ferme: 'closed', tranche: 'revolved', surface: 'surface' })),
      pieces: field('parts', list(text, { min: 1 })), epaisseur: optional('thickness', text, null),
    }))),
    masses_sans_piece: field('massesWithoutPart', list(object({ masse: field('mass', text), raison: field('reason', text) }))),
    parts: field('shares', list(object({ nom: field('name', text), termes: field('terms', list(text, { min: 1 })) }))),
    constructions: field('joined', list(object({ piece: field('part', text), avec: field('with', list(text, { min: 1 })), raison: field('reason', text) }))),
  })],
  ecarts: ['gaps', object({
    ecarts: field('gaps', list(object({
      valeurs: field('values', list(text, { min: 1 })), controle: field('control', identifier), sujets: field('subjects', list(text, { min: 1 })), raison: field('reason', text),
      sort: field('fate', choice(['etape', 'P4', 'P7', 'admis'])), famille: optional('family', choice(['valeur_donnee', 'boucle', 'modele', 'deduite_ou_fichier']), null),
    }))),
  })],
  couverture: ['absent', object({
    absents: field('absent', list(object({
      element: field('element', identifier),
      raison: field('reason', choice(['non_materiel', 'sans_cote', 'cache', 'trop_petit', 'confondu', 'plus_tard'])),
      texte: field('text', text),
    }))),
  })],
};
