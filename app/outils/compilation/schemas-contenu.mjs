// Schémas de app/contenu/ : parcours, points d'intérêt, éléments, interface, représentation. Types rendus : src/data/content.ts.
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
    element: optional('element', identifier, null),
    vue: field('view', view),
    etat: optional('state', state, {}),
    transition: field('transition', object({
      duree: field('duration', number({ min: 0, max: 60 })),
      trajet: field('route', choice(['direct', 'tour', 'axe'])),
      passage: optional('through', list(point), []),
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
  }))),
});

export const interfaceFile = table(text);

// ─── Représentation : un schéma par fichier ───────────────────────────────────────────────────────────────────
const pattern = (value, where, errors) => (value?.type === 'alveoles'
  ? object({ type: field('type', choice({ alveoles: 'hexagons' })) })(value, where, errors)
  : object({
    type: field('type', choice({ bourrelets: 'ridges' })), axe: field('axis', choice(['u', 'v'])), hauteur: field('height', positive), estompe: field('fade', pair),
  })(value, where, errors));

const qualityLevel = object({
  echelle_rendu: field('renderScale', list(number({ min: 0.25, max: 2 }), { size: 2 })),
  anticrenelage: field('samples', number({ min: 1, max: 8, integer: true })),
  ombres: field('shadowMap', number({ min: 0, max: 8192, integer: true })),
  halo: field('bloom', boolean),
  finesse: field('detail', number({ min: 0.1, max: 4 })),
});

export const representationFiles = {
  matieres: ['materials', object({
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
  })],
  finesse: ['tessellation', object({
    pas_tour: field('aroundStep', number({ min: 0.25, max: 15 })),
    coque_axe: field('hullAlong', count), fond_anneaux: field('capRings', count), colonne_axe: field('columnAlong', count), soleil_axe: field('sourceAlong', count),
    glace_axe: field('iceAlong', count), sphere_tour: field('sphereAround', count), mat_cotes: field('mastSides', count), mat_axe: field('mastAlong', count),
    cable_cotes: field('cableSides', count), plateforme: field('tile', count), relief_axe: field('reliefAlong', count), relief_travers: field('reliefAcross', count),
    ocean_axe: field('oceanAlong', count), voile_hauteur: field('veilAlong', count), voile_largeur: field('veilAcross', count),
    tente_travers: field('tentAcross', count), tente_axe: field('tentAlong', count), miroir_anneaux: field('dishRings', count), miroir_cotes: field('dishSides', count),
  })],
  qualite: ['quality', object({
    niveaux: field('levels', object({ bas: field('bas', qualityLevel), moyen: field('moyen', qualityLevel), haut: field('haut', qualityLevel) })),
    automatique: field('automatic', object({ images: field('frames', count), image_lente_ms: field('slowFrame', positive) })),
  })],
  lumiere: ['light', object({
    air_extinction: field('airExtinction', positive), air_couleur: field('airColor', vector),
    interieur_intensite: field('interiorIntensity', positive), interieur_couleur: field('interiorColor', vector),
    interieur_ambiante: field('interiorAmbient', positive), interieur_ambiante_couleur: field('interiorAmbientColor', vector),
    exterieur_direction: field('exteriorDirection', vector), exterieur_intensite: field('exteriorIntensity', positive), exterieur_ambiante: field('exteriorAmbient', positive),
    exposition: field('exposure', positive), halo_seuil: field('bloomThreshold', positive), halo_force: field('bloomStrength', positive),
    ombre_largeur: field('shadowWidth', positive), ombre_profondeur: field('shadowDepth', positive),
    etoiles_nombre: field('starCount', count), etoiles_eclat: field('starBrightness', positive),
  })],
  maquette: ['model', object({
    recul_corolle: field('corollaClearance', positive), avance_glace: field('iceClearance', positive),
    ouverture: field('defaultOpening', object({ longitude: field('longitude', number({ min: -180, max: 180 })), largeur: field('width', number({ min: 0, max: 180 })) })),
    silhouette_case: field('silhouetteCell', text), silhouette_taille: field('silhouetteHeight', positive),
    rayon_tige_cage: field('cageRodRadius', positive), rayon_anneau_cage: field('cageRingRadius', positive), rayon_bague_palier: field('bearingRingRadius', positive), rayon_ligne_cabines: field('cabinLineRadius', positive),
    cellule_bordure: field('cellRim', positive), cellule_enfoncement: field('cellDepth', positive), petale_fond: field('slabFloorDepth', positive),
    relief_terrasses: field('reliefTerraces', count), miroir_creux: field('dishDepth', share),
    ville: field('city', object({ trame: field('pitch', positive), cotes: field('size', pair), etage: field('storey', positive), rayon: field('radius', positive), couleurs: field('colors', list(color, { min: 1 })) })),
    couleurs_natures: field('natureColors', object({ eau_douce: field('eau_douce', color), ilot: field('ilot', color), ville: field('ville', color) })),
    couleur_roche: field('rockColor', color),
  })],
  bascule: ['flip', object({
    bouclier_vidange: field('shieldDrain', span), ecartement: field('spread', span), glissement: field('glide', span), retournement: field('roll', span), pose: field('settle', span),
    bouclier_remplissage: field('shieldFill', span), glace: field('ice', span), sphere: field('sphere', span), duree_ans: field('years', positive),
  })],
  liaisons: ['links', object({ liaisons: field('links', table(text)) })],
  couverture: ['absent', object({
    absents: field('absent', list(object({
      element: field('element', identifier),
      raison: field('reason', choice(['non_materiel', 'sans_cote', 'cache', 'trop_petit', 'confondu', 'plus_tard'])),
      texte: field('text', text),
    }))),
  })],
};
