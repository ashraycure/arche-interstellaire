// Types du contenu compilé (genere/*.json). Les fichiers YAML ont des champs en français ; la compilation les traduit ici.
import type {
  Chapter, Destination, ElementText, LocalizedText, Material, Opening, PointOfInterest, QualityLevel, Step, Vec3,
} from '../app/contracts.ts';
import type { ParameterTable } from './parameters.ts';

/** Le survol désigne-t-il cet élément à cette distance (m), ou n'est-ce là qu'un fond ? */
export const isPointable = (element: ElementText | undefined, distance: number): boolean => !element?.hover || (distance >= element.hover.from && distance < (element.hover.to ?? Infinity));

/** Case du sol, telle qu'elle est compilée : sa place sur le pavage du projet, sans cote en mètres. */
export interface MapCell {
  /** `CH-03-07` : compartiment, colonne, rangée. Voir docs/arche/carte/LISEZMOI.md. */
  readonly id: string;
  readonly lon: number;
  /** Rangées depuis l'équateur, positif vers le nord. */
  readonly rank: number;
  readonly nature: 'terre' | 'eau_douce' | 'ocean' | 'relief' | 'ilot' | 'ville';
  /** Identifiant d'un milieu naturel, ou chaîne vide. */
  readonly biome: string;
  /** Porte une plate-forme émergée. */
  readonly tile: boolean;
  /** Posée sur le pavage, ou flottante. */
  readonly onGrid: boolean;
  /** Taille par rapport à une plate-forme entière : une île du lac est réduite s'il le faut, pour ne pas mordre sur la rive. */
  readonly scale: number;
}
/** La même, placée par le modèle : `x` en mètres, positif vers le nord. */
export interface Cell extends MapCell { readonly x: number }

/** Point du fleuve, d'amont en aval : lit le long des côtés des cases, traversée d'un lac, ou voûte sous un relief. */
export interface RiverPoint { readonly reach: string; readonly kind: 'bed' | 'lake' | 'vault'; readonly lon: number; readonly rank: number }

export interface Biome {
  readonly id: string;
  readonly name: string;
  readonly zone: string;
  readonly parameter: string | null;
  /** Teinte d'ensemble vue de haut, `#rrggbb`. */
  readonly summerColor: string;
  readonly winterColor: string;
}

export interface NomenclatureElement {
  readonly id: string;
  readonly name: string;
  readonly parent: string | null;
  readonly status: 'actuel' | 'ancien' | 'fiction' | 'envisage' | 'externe';
  readonly note: string | null;
}

// ─── Réglages de représentation : aucun n'est une donnée de l'arche ─────────────────────────────────────────────

export interface Tessellation {
  /** Pas le long du tour, en degrés. */
  readonly aroundStep: number;
  readonly hullAlong: number; readonly capRings: number; readonly columnAlong: number; readonly sourceAlong: number;
  readonly iceAlong: number; readonly sphereAround: number; readonly mastSides: number; readonly mastAlong: number;
  readonly cableSides: number; readonly tile: number; readonly vaultArch: number;
  readonly oceanAlong: number; readonly veilAlong: number; readonly veilAcross: number; readonly tentAcross: number; readonly tentAlong: number;
  readonly dishRings: number; readonly dishSides: number;
}

export interface QualitySettings {
  /** Échelle de rendu : bornes entre lesquelles l'application l'ajuste. */
  readonly renderScale: readonly [number, number];
  /** Échantillons d'anticrénelage. */
  readonly samples: number;
  /** Côté de la carte d'ombres, en pixels ; 0 : pas d'ombres. */
  readonly shadowMap: number;
  readonly bloom: boolean;
  /** Facteur appliqué au nombre de mailles. */
  readonly detail: number;
}

export interface LightSettings {
  /** Extinction du voile d'air, par mètre, une valeur par couleur, et radiance de l'air sous une épaisseur infinie. Linéaires. */
  readonly airExtinction: Vec3; readonly airColor: Vec3;
  /** Éclairement de référence E0 : à π, un blanc diffus en pleine lumière renvoie une radiance de 1. */
  readonly interiorIntensity: number; readonly interiorColor: Vec3;
  readonly interiorAmbient: number; readonly interiorAmbientColor: Vec3;
  /** Lumière d'appoint du dehors : direction VERS la lumière, dans le référentiel fixe. */
  readonly exteriorDirection: Vec3; readonly exteriorIntensity: number; readonly exteriorAmbient: number;
  readonly exposure: number; readonly bloomThreshold: number; readonly bloomStrength: number;
  /** Carte d'ombres : largeur sous la caméra et étendue le long de la lumière, en mètres. */
  readonly shadowWidth: number; readonly shadowDepth: number;
  readonly outside: OutsideSettings;
}

/** Les vraies sources de lumière du dehors, et les partis pris pour les montrer. Exposé des champs : representation/lumiere.yaml. */
export interface OutsideSettings {
  /** Lux à 1 UA ; cd/m² en moyenne sur le ciel ; part de la puissance rayonnée par la corolle ; UA entre l'étoile visée et l'arrivée. */
  readonly sunIlluminance: number; readonly skyLuminance: number; readonly heatShare: number; readonly arrivalDistance: number;
  /** Ascension droite et déclinaison, en degrés. */
  readonly eclipticPole: readonly [number, number];
  /** Longitude du Soleil au Départ, en degrés : fixe le roulis. */
  readonly sunLongitude: number;
  readonly stars: { readonly radius: number; readonly ceiling: number; readonly growth: number; readonly largest: number };
  /** Étoiles voilées dans l'axe du jet : angles (°) du plein effet et de sa fin, et part d'éclat qui reste. */
  readonly jet: { readonly core: number; readonly edge: number; readonly kept: number };
  /** Parti en vigueur. */
  readonly scheme: string;
  readonly schemes: Readonly<Record<string, LightScheme>>;
}
export type LightSource = 'sun' | 'corolla';
export interface LightScheme {
  /** Part de la lumière d'appoint. */
  readonly fill: number;
  /** Luminance (cd/m²) qui sort blanche, pour chaque source réelle ; null : absente. */
  readonly sun: number | null; readonly sky: number | null; readonly corolla: number | null;
  /** Sources assez fortes pour commander l'exposition de toute l'image. */
  readonly adapts: readonly LightSource[];
  /** Chaque source ne commande que sa propre exposition : composition. */
  readonly apart: boolean;
  /** Magnitude qui sort presque blanche ; null : calcul d'un appareil photo. */
  readonly fullStar: number | null;
  readonly backdrop: number;
  /** Garde les lueurs de la maquette : feux, reflets. */
  readonly symbols: boolean;
}

/** Dessin des reliefs. Parts sans dimension, longueurs en mètres. */
export interface ReliefSettings {
  /** Terrasses par versant, et part de leur largeur qui est plate ; versant en terrasses ou versant abrupt. */
  readonly gentle: FlankSettings; readonly steep: FlankSettings;
  readonly steepFlanks: readonly (readonly [longitude: number, flank: 'west' | 'east'])[];
  /** Irrégularité des bords et des niveaux, de 0 à 1 ; creux des cols sous les sommets ; facettes par contrefort ; largeur du ravin entre deux contreforts. */
  readonly ragged: number; readonly saddle: number; readonly facets: number; readonly ravine: number;
  /** Voûte du fleuve ; `frame` : taille de sa façade, en part de la sienne. */
  readonly vault: { readonly width: number; readonly height: number; readonly frame: number };
}
export interface FlankSettings { readonly terraces: number; readonly tread: number }

/** Choix de dessin de la maquette, en mètres sauf mention. */
export interface ModelSettings {
  /** Recul de la corolle et du bouclier d'eau, avance de la glace : règle pour le modèle du document 02. */
  readonly corollaClearance: number; readonly iceClearance: number;
  readonly defaultOpening: Opening;
  readonly silhouetteCell: string; readonly silhouetteHeight: number;
  /** Rayons des traits dont la documentation ne donne pas l'épaisseur. */
  readonly cageRodRadius: number; readonly cageRingRadius: number; readonly bearingRingRadius: number; readonly cabinLineRadius: number;
  /** Segments droits d'un anneau de la cage ou du palier. */
  readonly ringSegments: number;
  readonly relief: ReliefSettings;
  /** Creux d'un miroir, en part de son diamètre. */
  readonly dishDepth: number;
  readonly city: { readonly pitch: number; readonly size: readonly [number, number]; readonly storey: number; readonly radius: number; readonly colors: readonly string[] };
  readonly natureColors: Readonly<Record<'eau_douce' | 'ilot' | 'ville', string>>;
  readonly rockColor: string;
}

/** Intervalle d'une phase du mouvement, en part de la variable `flip`. */
export type Span = readonly [number, number];
/** Découpage du passage de la corolle à la proue (document 09, « Comment le projet l'anime »). */
export interface FlipTimeline {
  readonly shieldDrain: Span; readonly spread: Span; readonly glide: Span; readonly roll: Span; readonly settle: Span;
  readonly shieldFill: Span; readonly ice: Span; readonly iceStaysSlacken: Span; readonly iceStaysTighten: Span; readonly sphere: Span;
  /** Longitude souhaitée (°) du passage de la sphère des métaux : elle prend le vide entre deux pétales le plus proche. */
  readonly sphereLongitude: number;
  /** Durée du passage sur la frise, en années, juste avant le freinage. */
  readonly years: number;
}

export type AbsenceReason = 'non_materiel' | 'sans_cote' | 'cache' | 'trop_petit' | 'confondu' | 'plus_tard';
export interface AbsentElement { readonly element: string; readonly reason: AbsenceReason; readonly text: string }

/** Nombre écrit, ou formule de paramètres que le modèle évalue. */
export type FormulaNumber = number | { readonly formula: string };
/** Réglage d'un motif tel que compilé. `size` et `extent` : période à ajuster pour que l'étendue en contienne un nombre entier. */
export type PatternSetting = FormulaNumber | string | boolean | readonly FormulaNumber[] | { readonly color: string } | { readonly size: FormulaNumber; readonly extent: FormulaNumber };
/** Matière telle que réglée ; le modèle évalue les formules de son motif. */
export type MaterialSettings = Omit<Material, 'colorLinear' | 'pattern'> & { readonly pattern: { readonly type: string; readonly settings: Readonly<Record<string, PatternSetting>> } | null };

/** Apparition et disparition des détails. */
export interface DetailSettings {
  /** Distance, par mètre de détail, à laquelle celui-ci passe sous le pixel. */
  readonly reachPerSize: number;
  /** Part de la portée à partir de laquelle une pièce se fond. */
  readonly fadeFrom: number;
  /** Marge, en part de la distance, avant de quitter un niveau ou de sortir de portée. */
  readonly hysteresis: number;
}

export interface Representation {
  readonly materials: readonly MaterialSettings[];
  readonly tessellation: Tessellation;
  readonly details: DetailSettings;
  /** Réglages de dessin de chaque groupe de pièces : groupe → nom → nombre. Lus par `Workshop.drawing`. */
  readonly drawing: Readonly<Record<string, Readonly<Record<string, number>>>>;
  readonly quality: {
    readonly levels: Readonly<Record<QualityLevel, QualitySettings>>;
    /** Choix automatique au premier lancement : images mesurées, et durée médiane (ms) au-delà de laquelle on descend d'un niveau. */
    readonly automatic: { readonly frames: number; readonly slowFrame: number };
  };
  readonly light: LightSettings;
  readonly model: ModelSettings;
  readonly flip: FlipTimeline;
  /** Formules de rechange du recalcul : voir `createParameters`. */
  readonly links: Readonly<Record<string, string>>;
  readonly absent: readonly AbsentElement[];
}

/** genere/contenu.json : ce que l'application affiche au démarrage. */
export interface Content {
  readonly chapters: readonly Chapter[];
  readonly steps: readonly Step[];
  readonly pointsOfInterest: readonly PointOfInterest[];
  readonly elements: Readonly<Record<string, ElementText>>;
  /** Textes de l'interface, clés communes aux deux langues. */
  readonly interface: Readonly<Record<string, LocalizedText>>;
  readonly representation: Representation;
}

/** Tout ce que le modèle lit. */
export interface Dataset {
  readonly parameters: ParameterTable;
  readonly cells: readonly MapCell[];
  readonly river: readonly RiverPoint[];
  readonly biomes: readonly Biome[];
  readonly nomenclature: readonly NomenclatureElement[];
  readonly content: Content;
}

export const DESTINATIONS: readonly Destination[] = ['epsilon_eridani', 'proxima'];
