// Types du contenu compilé (genere/*.json). Les fichiers YAML ont des champs en français ; la compilation les traduit ici.
import type {
  Chapter, Destination, ElementText, LocalizedText, Material, Opening, PointOfInterest, QualityLevel, Step, Vec3,
} from '../app/contracts.ts';
import type { ParameterTable } from './parameters.ts';

/** Case du sol, recalée sur le pavage du projet. */
export interface Cell {
  /** `CH-03-07` : compartiment, colonne, rangée. Voir docs/arche/carte/LISEZMOI.md. */
  readonly id: string;
  readonly lon: number;
  readonly x: number;
  readonly nature: 'terre' | 'eau_douce' | 'ocean' | 'relief' | 'ilot' | 'ville';
  /** Identifiant d'un milieu naturel, ou chaîne vide. */
  readonly biome: string;
  /** Porte une plate-forme émergée. */
  readonly tile: boolean;
  /** Posée sur le pavage, ou flottante. */
  readonly onGrid: boolean;
  /** Taille par rapport à une plate-forme entière : un objet hors pavage est réduit s'il mordrait sur une voisine. */
  readonly scale: number;
}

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
  readonly cableSides: number; readonly tile: number; readonly reliefAlong: number; readonly reliefAcross: number;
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
  /** Extinction du voile d'air, par mètre, et sa couleur linéaire. */
  readonly airExtinction: number; readonly airColor: Vec3;
  /** Éclairement de référence E0 : à π, un blanc diffus en pleine lumière renvoie une radiance de 1. */
  readonly interiorIntensity: number; readonly interiorColor: Vec3;
  readonly interiorAmbient: number; readonly interiorAmbientColor: Vec3;
  /** Lumière d'appoint du dehors : direction VERS la lumière, dans le référentiel fixe. */
  readonly exteriorDirection: Vec3; readonly exteriorIntensity: number; readonly exteriorAmbient: number;
  readonly exposure: number; readonly bloomThreshold: number; readonly bloomStrength: number;
  /** Carte d'ombres : largeur sous la caméra et étendue le long de la lumière, en mètres. */
  readonly shadowWidth: number; readonly shadowDepth: number;
  /** Fond d'étoiles : nombre, et éclat par rapport au réglage d'origine. */
  readonly starCount: number; readonly starBrightness: number;
}

/** Choix de dessin de la maquette, en mètres sauf mention. */
export interface ModelSettings {
  /** Recul de la corolle et du bouclier d'eau, avance de la glace : règle pour le modèle du document 02. */
  readonly corollaClearance: number; readonly iceClearance: number;
  readonly defaultOpening: Opening;
  readonly silhouetteCell: string; readonly silhouetteHeight: number;
  /** Rayons des traits dont la documentation ne donne pas l'épaisseur. */
  readonly cageRodRadius: number; readonly cageRingRadius: number; readonly bearingRingRadius: number; readonly cabinLineRadius: number;
  readonly cellRim: number; readonly cellDepth: number; readonly slabFloorDepth: number;
  readonly reliefTerraces: number;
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
  readonly shieldFill: Span; readonly ice: Span; readonly sphere: Span;
  /** Durée du passage sur la frise, en années, juste avant le freinage. */
  readonly years: number;
}

export type AbsenceReason = 'non_materiel' | 'sans_cote' | 'cache' | 'trop_petit' | 'confondu' | 'plus_tard';
export interface AbsentElement { readonly element: string; readonly reason: AbsenceReason; readonly text: string }

/** Matière telle que réglée ; les longueurs d'un motif qui sont des cotes de l'arche sont ajoutées par le modèle. */
export type MaterialSettings = Omit<Material, 'colorLinear' | 'pattern'> & {
  readonly pattern: { readonly type: 'ridges'; readonly axis: 'u' | 'v'; readonly height: number; readonly fade: readonly [number, number] } | { readonly type: 'hexagons' } | null;
};

export interface Representation {
  readonly materials: readonly MaterialSettings[];
  readonly tessellation: Tessellation;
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
  readonly cells: readonly Cell[];
  readonly biomes: readonly Biome[];
  readonly nomenclature: readonly NomenclatureElement[];
  readonly content: Content;
}

export const DESTINATIONS: readonly Destination[] = ['epsilon_eridani', 'proxima'];
