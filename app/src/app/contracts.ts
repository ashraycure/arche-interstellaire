// Contrats entre les modules : ce que le modèle, le rendu, le parcours guidé, le vol libre et l'interface se partagent.
// Que des types, aucun code : tout module peut importer ce fichier sans tirer celui d'un autre.
//
// Unités, partout : mètres, secondes, degrés pour les longitudes, la rotation et le champ de vision.
// Repère de l'arche (main droite) : x le long de l'axe, positif vers la proue (le nord), origine au centre du corps.
//   À la longitude λ et au rayon r : y = -r cos λ, z = r sin λ. Au sol, haut × est = nord.
//   Vu de la poupe en regardant la proue : +y en haut, +z à droite.

import type { RawValue } from '../data/parameters.ts';

// ─── Bases ──────────────────────────────────────────────────────────────────────────────────────────────────────

/** Point ou direction, en double précision. */
export type Vec3 = readonly [number, number, number];
/** Quaternion [x, y, z, w]. */
export type Quat = readonly [number, number, number, number];
export type Language = 'fr' | 'en';
/** Texte destiné au visiteur, toujours dans les deux langues. */
export interface LocalizedText { readonly fr: string; readonly en: string }

/**
 * Référentiel. `body` : le corps, le Moyeu, le soleil intérieur et tout le monde intérieur, qui tournent ensemble.
 * `fixed` : le mât, la corolle, les boucliers, la sphère des métaux. Les deux repères ont la même origine et le même axe x ;
 * ils coïncident quand `ArkState.rotation` vaut 0. Passage de l'un à l'autre : `bodyToFixed`, `fixedToBody` du modèle.
 * Le rendu pend les pièces `body` à un nœud qu'il tourne de `bodyQuaternion(state.rotation)`.
 */
export type Frame = 'body' | 'fixed';

// ─── État de l'arche ────────────────────────────────────────────────────────────────────────────────────────────

/** Voyage montré. */
export type Destination = 'epsilon_eridani' | 'proxima';

/** Secteur ouvert dans le corps pour voir dedans : longitude du milieu et largeur, en degrés. Largeur 0 : corps fermé ; 180 au plus. */
export interface Opening { readonly longitude: number; readonly width: number }

/**
 * L'arche affichée est une fonction des paramètres et de cet état. Toutes les variables sont continues, sauf `destination`.
 * Entre crochets, le nom de la variable dans les fichiers de contenu (`etat:` d'une étape).
 */
export interface ArkState {
  /** [date] Années depuis le Départ ; négative pendant le chantier. N'agit sur les pièces qu'à travers `stateAt`. */
  readonly date: number;
  /** [destination] */
  readonly destination: Destination;
  /** [glace] Part de la glace déjà consommée, de 0 à 1. */
  readonly ice: number;
  /** [bascule] Avancement du passage de la corolle à la proue : 0 à la poupe, 1 à la proue. */
  readonly flip: number;
  /** [moteurs] Corolle éteinte (0) ou allumée (1). Ne change que la matière. */
  readonly engines: number;
  /** [oeil_nu] De 0, lumière retenue par le projet, à 1, ce que verrait un œil : parti `oeil_nu` de lumiere.yaml. N'agit que sur le dehors. */
  readonly nakedEye: number;
  /** [croissance] Taille du corps pendant le chantier. Pas encore mise en œuvre : toujours 1. */
  readonly growth: number;
  /** [ouverture] */
  readonly opening: Opening;
  /** [eclate] Écartement des pièces. Pas encore mis en œuvre : toujours 0. */
  readonly exploded: number;
  /** [heure] Heure du jour intérieur, de 0 à 24. Pas encore mise en œuvre : toujours midi. */
  readonly hour: number;
  /**
   * [rotation] Angle du corps en degrés, positif vers l'est, non ramené à un tour : longitude fixe = longitude du corps + rotation.
   * Il avance seul (`advanceRotation` du modèle) ; une étape ne le fixe que pour figer une vue.
   */
  readonly rotation: number;
}
export type StateVariable = keyof ArkState;
/** État partiel d'une étape : ce qui manque vient de `stateAt(date, destination)`. À compléter par `resolveState` du modèle. */
export type StateSpec = { readonly [K in Exclude<StateVariable, 'opening'>]?: ArkState[K] } & { readonly opening?: Partial<Opening> };

// ─── Pièces ─────────────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Maillage en tableaux typés. Face avant en sens direct (CCW) vue du côté de la normale, repère main droite.
 * Il peut être vide (`triangleCount` nul) : la glace épuisée, le bouclier d'eau vidé. Le rendu n'affiche alors rien.
 */
export interface Mesh {
  readonly positions: Float32Array;
  readonly normals: Float32Array;
  /** Deux nombres par sommet, en mètres sur les grandes surfaces, pour y poser les motifs de la matière. */
  readonly uvs: Float32Array;
  /** Couleur par sommet, RVB linéaire, qui multiplie celle de la matière ; `null` s'il n'y en a pas. */
  readonly colors: Float32Array | null;
  readonly indices: Uint16Array | Uint32Array;
  readonly vertexCount: number;
  readonly triangleCount: number;
  /** Bornes dans le repère du maillage. Toutes nulles si le maillage est vide. */
  readonly bounds: { readonly min: Vec3; readonly max: Vec3; readonly center: Vec3; readonly radius: number };
}

/**
 * Exemplaires d'un maillage. Toute pièce en a, au moins une le plus souvent ; `count` peut changer avec l'état, jusqu'à 0
 * (les tranches de la coupe quand le corps est fermé, les radars quand la glace a quitté la proue).
 * Position finale d'un sommet, dans le référentiel de la pièce : ancre + rotation(échelle × sommet).
 */
export interface Instances {
  readonly count: number;
  /** Un nom par exemplaire, stable : numéro de case, de pétale, de tube. Rendu par la désignation à la souris. */
  readonly ids: readonly string[];
  /** 3 nombres par exemplaire, en double : calculer « ancre - caméra » en double avant d'envoyer à la carte. */
  readonly anchors: Float64Array;
  /** 4 nombres par exemplaire, x y z w. */
  readonly quaternions: Float64Array;
  readonly scales: Float32Array;
  /** RVB linéaire, multiplie matière et sommets ; `null` s'il n'y en a pas. */
  readonly colors: Float32Array | null;
}

/** Niveau de qualité, qui règle aussi la finesse des maillages. */
export type QualityLevel = 'bas' | 'moyen' | 'haut';

/**
 * Un niveau de détail : un maillage, et la distance (m) à partir de laquelle il sert, comptée comme `Part.reach`. Une pièce les donne du plus
 * fin (à partir de 0) au plus grossier, en même nombre à chaque appel, tous avec ou tous sans couleurs de sommet. Le rendu les prépare tous
 * au chargement ; passer de l'un à l'autre ne crée ni n'envoie rien.
 */
export interface MeshLevel { readonly mesh: Mesh; readonly from: number }

/**
 * Une pièce de l'arche. C'est une recette, pas un objet figé : `shape` et `placement` sont des fonctions pures et
 * déterministes de l'état, à rappeler seulement quand une variable de `dependsOn` a changé (`partChanges` du modèle le dit).
 */
/**
 * Profil des bourrelets, en mètres : d'un sillon au suivant, rayon de l'arc d'un bourrelet et demi-largeur d'un toron, rayon des crêtes,
 * abscisse du premier sillon, demi-longueur de la partie droite du corps, et distances à la caméra entre lesquelles le relief s'efface.
 */
export interface Scallop { readonly period: number; readonly bulge: number; readonly half: number; readonly crest: number; readonly first: number; readonly until: number; readonly fade: readonly [number, number] }

export interface Part {
  readonly id: string;
  /** Élément de la nomenclature représenté : fiche, désignation à la souris. */
  readonly element: string;
  /** Autres éléments que le même maillage montre (le boudin d'une plate-forme, la terre qu'elle porte). */
  readonly includes: readonly string[];
  readonly frame: Frame;
  /** Identifiant d'une matière de `Materials`. */
  readonly material: string;
  /**
   * Coupée par le secteur ouvert : écarter les fragments dont la longitude, dans le repère du corps, est à moins de
   * `opening.width / 2` de `opening.longitude`. Seules des pièces `body` le sont. Les tranches de fermeture (`hull-slices`,
   * `ocean-slices`) ne le sont pas.
   */
  readonly cut: boolean;
  /**
   * Suit les bourrelets de la coque : près de la caméra, là où la coque montre son vrai relief, écarter les fragments qui dépassent de son
   * profil festonné et combleraient un sillon. Pour les tranches du secteur ouvert, planes jusqu'au rayon des crêtes. Seules des pièces
   * `body` le sont. Voir `Scallop`.
   */
  readonly scalloped?: Scallop | null;
  /** Câble ou tige : rayon réel en mètres. Le rendu lui garde une épaisseur minimale à l'écran. Échelle des exemplaires : [longueur, rayon, rayon]. */
  readonly thin: { readonly radius: number } | null;
  /**
   * Détail en bande répétée, large de tant de mètres le long de l'uv `v` : le rendu l'efface en douceur quand il passe sous le pixel,
   * où il ne ferait que moirer. Absent : la pièce reste visible de toute distance.
   */
  readonly band?: number;
  /**
   * Pièce à portée : elle ne se dessine que si la caméra est à moins de tant de mètres de la sphère qui entoure tous ses exemplaires. C'est
   * la distance où son plus petit détail passe sous le pixel (`ark.detailReach`). Absent : dessinée de toute distance.
   */
  readonly reach?: number;
  /**
   * La pièce se fond avant de sortir de portée : son opacité, pleine de près, est nulle à `reach` mètres de la caméra, point par point. Elle
   * n'est donc jamais visible quand elle entre ou sort. Sans effet sans `reach`.
   */
  readonly fades?: boolean;
  /**
   * Pièce suiveuse : sa place dépend aussi de la caméra. Le rendu rappelle `placement` avec l'œil dès que celui-ci a bougé de plus de `step`
   * mètres dans le référentiel de la pièce (0 : au moindre mouvement). Pour une pièce `body` vue d'une caméra fixe, l'œil tourne sans cesse
   * autour d'elle : c'est alors à chaque image.
   */
  readonly follows?: { readonly step: number };
  /** Variables dont dépendent le maillage, la place des exemplaires, et la matière. Vide : jamais à refaire. */
  readonly dependsOn: {
    readonly shape: readonly StateVariable[];
    readonly placement: readonly StateVariable[];
    readonly material: readonly StateVariable[];
  };
  /**
   * `reuse` : résultat précédent de la même pièce, dont l'appelant n'a plus besoin. Ses tableaux peuvent alors être réécrits et rendus,
   * pour ne rien laisser au ramasse-miettes quand une pièce change à chaque image. Le tableau d'indices n'est neuf que s'il diffère.
   * `eye` : la caméra, [x, y, z] en mètres dans le référentiel de la pièce. Seule une pièce suiveuse le lit ; sans lui, elle n'a aucun
   * exemplaire. Ses tableaux et ses noms ont la taille du plus grand nombre d'exemplaires ; `count` dit combien servent.
   */
  shape(state: ArkState, quality: QualityLevel, reuse?: readonly MeshLevel[]): readonly MeshLevel[];
  placement(state: ArkState, reuse?: Instances, eye?: ArrayLike<number>): Instances;
}

/** Ce qu'un changement d'état demande pour une pièce. */
export interface PartChange { readonly part: Part; readonly shape: boolean; readonly placement: boolean; readonly material: boolean }

/** Réglage d'un motif : nombre (mètres pour une longueur), couple, couleur en RVB linéaire, choix ou oui/non. */
export type PatternValue = number | string | boolean | readonly number[];
/** Motif calculé par la matière. Ses réglages sont ceux que déclare son fichier, `src/render/materials/patterns/<type>.ts`. */
export interface Pattern { readonly type: string; readonly [setting: string]: PatternValue }

/** Matière : réglage de représentation, jamais présenté comme une donnée de l'auteur. */
export interface Material {
  readonly id: string;
  /** sRGB, `#rrggbb`. */
  readonly color: string;
  /** La même en RVB linéaire. */
  readonly colorLinear: Vec3;
  readonly roughness: number;
  readonly metalness: number;
  /** `interior` : lumière du soleil intérieur et voile d'air, dans le repère du corps. `exterior` : lumière d'appoint, ni l'un ni l'autre. */
  readonly lighting: 'interior' | 'exterior';
  /** 1 : opaque. En dessous : passe des transparents. */
  readonly opacity: number;
  /** Radiance émise ; 1 est le blanc de l'écran. Multipliée par `state.engines` si `followsEngines`. */
  readonly emissive: number;
  readonly followsEngines: boolean;
  readonly doubleSided: boolean;
  readonly pattern: Pattern | null;
}
export type Materials = Readonly<Record<string, Material>>;

// ─── Points, vues, poses ────────────────────────────────────────────────────────────────────────────────────────

/**
 * Point donné dans le repère de l'arche. Dans le contenu : `polaire`, `sol`, `case` + `ecart`, `point` + `decalage`.
 * `polar` se lit dans le référentiel de la vue ; `ground` et `cell` sont toujours dans celui du corps ; un point nommé a le
 * sien. La résolution convertit tout dans le référentiel de la vue.
 */
export type PointSpec =
  /** [x, r, longitude] */
  | { readonly polar: Vec3 }
  /** [longitude, x, altitude au-dessus de l'océan] */
  | { readonly ground: Vec3 }
  /** Case du sol (`CH-06-04`), et écart [est, nord, altitude au-dessus du sol de la plate-forme]. */
  | { readonly cell: string; readonly offset: Vec3 }
  /** Point que le modèle calcule et qui suit l'état (liste : `ark.pointNames`), et écart dans le repère local de ce point. */
  | { readonly named: string; readonly offset: Vec3 };

/** Ce que « haut » veut dire : `axis`, l'axe de l'arche horizontal à l'écran ; `inward`, vers l'axe ; `outward`, l'inverse. */
export type UpMode = 'axis' | 'inward' | 'outward';

/** Vue telle qu'un contenu la donne. */
export interface ViewSpec {
  readonly position: PointSpec;
  readonly target: PointSpec;
  readonly up: UpMode;
  /** Champ vertical, en degrés. */
  readonly fov: number;
  /** Référentiel que la caméra suit. */
  readonly frame: Frame;
}

/** Caméra à un instant, en double précision, dans le référentiel `frame`. */
export interface Pose {
  readonly position: Vec3;
  readonly target: Vec3;
  /** Direction du haut ; pas forcément perpendiculaire au regard (`poseBasis` du modèle la redresse). */
  readonly up: Vec3;
  readonly fov: number;
  readonly frame: Frame;
}

// ─── Parcours guidé et points d'intérêt ─────────────────────────────────────────────────────────────────────────

/** `direct` : vues proches ; `tour` : contourne l'axe ; `axe` : emprunte le tunnel. */
export type Route = 'direct' | 'tour' | 'axe';
export interface TransitionSpec {
  /** Secondes. */
  readonly duration: number;
  readonly route: Route;
  /** Points de passage facultatifs, dans l'ordre. */
  readonly through: readonly PointSpec[];
  /** Quand l'état change : `from`, part du trajet faite quand le changement commence (1 : à l'arrivée) ; `duration`, sa durée en secondes. `null` : voir `changeOf`, src/tour/timeline.ts. */
  readonly change: { readonly from: number; readonly duration: number } | null;
}

/** Expression du texte d'une étape, et l'élément qu'elle désigne. */
export interface TextLink { readonly element: string; readonly fr: string; readonly en: string }
/** Chiffre clé : un paramètre de la documentation, multiplié au besoin et écrit dans une unité ; ou un texte, faute de paramètre. */
export type KeyFigure =
  | { readonly name: LocalizedText; readonly parameter: string; readonly factor: number; readonly unit: string | null; readonly digits: number; /** Le nom dit l'unité. */ readonly bare: boolean }
  | { readonly name: LocalizedText; readonly value: LocalizedText };

/** Étape du parcours guidé. La transition est celle qui mène à l'étape depuis la précédente. */
export interface Step {
  readonly id: string;
  /** Identifiant du chapitre qui la contient. */
  readonly chapter: string;
  readonly title: LocalizedText;
  readonly text: LocalizedText;
  /** Ce que montre « En savoir plus » : trois à six phrases ou un peu plus, en paragraphes séparés par une ligne vide. */
  readonly detail: LocalizedText;
  /** Élément principal de l'étape. */
  readonly element: string | null;
  /** Mots du texte qui désignent un élément : chacun s'y trouve une fois, dans chaque langue. */
  readonly links: readonly TextLink[];
  /** Chiffres clés, trois au plus. */
  readonly figures: readonly KeyFigure[];
  readonly view: ViewSpec;
  readonly state: StateSpec;
  readonly transition: TransitionSpec;
}
export interface Chapter { readonly id: string; readonly title: LocalizedText }
export interface Tour { readonly chapters: readonly Chapter[]; readonly steps: readonly Step[] }

export interface PointOfInterest {
  readonly id: string;
  readonly name: LocalizedText;
  /** Une phrase, facultative. */
  readonly summary: LocalizedText | null;
  readonly element: string;
  /** Groupe de la liste affichée. */
  readonly zone: 'outside' | 'inside';
  readonly view: ViewSpec;
  /** État à prendre pour que le lieu soit visible, s'il en faut un (corolle à la proue, corps ouvert). */
  readonly state: StateSpec;
}

/** Présentation courte d'un élément, pour la fiche et l'étiquette. */
export interface ElementText {
  readonly id: string;
  readonly name: LocalizedText;
  readonly summary: LocalizedText;
  /** Paramètres à montrer d'abord dans la fiche. */
  readonly parameters: readonly string[];
  /** Distances (m) entre lesquelles le survol le désigne ; ailleurs c'est un fond, que seul un clic ouvre. `to` nul : sans limite. `null` : de partout. */
  readonly hover: { readonly from: number; readonly to: number | null } | null;
}

/** Détail d'un paramètre, chargé à la demande quand une fiche s'ouvre. */
export interface ParameterDetail {
  readonly name: string;
  readonly note?: string;
  readonly date?: string;
  readonly sources: readonly string[];
  readonly calculation?: string;
  readonly history: readonly { readonly value: RawValue; readonly unit?: string; readonly date?: string; readonly sources: readonly string[]; readonly note?: string }[];
}

/** Ce que le séquenceur rend à un instant du parcours : toujours la même chose au même instant. */
export interface TourFrame {
  readonly pose: Pose;
  readonly state: ArkState;
  /** Étape affichée, ou vers laquelle on va. */
  readonly step: string;
  /** Avancement du trajet vers cette étape, 1 une fois la caméra arrivée ; l'état peut encore changer. */
  readonly progress: number;
}

// ─── Rendu ──────────────────────────────────────────────────────────────────────────────────────────────────────

export type RenderMode = 'webgpu' | 'webgl2' | 'none';
export interface Counters { readonly drawCalls: number; readonly triangles: number; readonly instances: number }
export interface ViewerInfo {
  readonly engine: string;
  readonly version: string;
  /** Mode réellement obtenu. */
  readonly mode: RenderMode;
  /** Carte graphique déclarée par le navigateur, si elle l'est. */
  readonly adapter: string | null;
}
/** Ce que le pointeur désigne. */
export interface PickResult {
  readonly part: string;
  readonly element: string;
  readonly instance: string | null;
  /** Point touché, dans le référentiel de la pièce. */
  readonly point: Vec3;
  readonly frame: Frame;
  /** De la caméra à ce point, en mètres. */
  readonly distance: number;
}

/** Marges de l'écran occupées par l'habillage, en pixels CSS. */
export interface ChromeInsets { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }
/** Couture entre le panneau et l'image, de 0 à 1 : `edge`, l'image s'efface vers le bord du panneau ; `under`, le noir couvre ce qui est dessous. */
export interface Seam { readonly edge: number; readonly under: number }
/**
 * Point d'ancrage d'un élément à l'écran, en pixels CSS. `visible` : dans le champ et dans la zone que l'habillage laisse libre, même si une
 * autre pièce le cache ; `occluded` : une autre pièce le cache. Les deux faux : rien à montrer pour ce cas-là.
 */
export interface LabelPlacement { element: string; x: number; y: number; visible: boolean; occluded: boolean }

/**
 * Ce que le rendu réalise et que le reste emploie. Il reçoit une pose et un état complets, et ne décide de rien :
 * ni animation, ni horloge. `setPose` et `setState` notent ; `render` applique et dessine.
 */
export interface Viewer {
  /** Tenue quand la première image complète peut être dessinée ; rejetée si aucun mode de rendu ne marche. */
  readonly ready: Promise<void>;
  readonly info: ViewerInfo;
  /** Dernière pose et dernier état reçus. */
  readonly pose: Pose;
  readonly state: ArkState;
  readonly quality: QualityLevel;
  /** Peut être appelé à chaque image. La pose est dans son propre référentiel : le rendu la ramène au sien avec `state.rotation`. */
  setPose(pose: Pose): void;
  /** Peut être appelé à chaque image. Le rendu compare au précédent et ne refait que les pièces concernées. */
  setState(state: ArkState): void;
  setQuality(level: QualityLevel): void;
  /** Taille d'affichage en pixels CSS et rapport de pixels de l'écran ; l'échelle de rendu de la qualité s'y ajoute. */
  resize(width: number, height: number, pixelRatio: number): void;
  /** Dessine une image. `time` : horloge des animations de matière, en secondes. */
  render(time: number): void;
  /** Attend que les formes demandées par le dernier `setState` soient en place : captures et mesures. */
  settle(): Promise<void>;
  /** Pièce sous un point de l'écran, en pixels CSS depuis le coin haut gauche ; `null` dans le vide. */
  pick(x: number, y: number): Promise<PickResult | null>;
  /**
   * Le sujet se cadre dans la zone que les marges laissent libre. Dehors, rien d'autre que le fond d'étoiles ne se dessine sous la marge
   * gauche ; dedans, l'image passe dessous. Appliqué tel quel : qui l'appelle anime le passage d'une valeur à l'autre.
   */
  setInsets(insets: ChromeInsets): void;
  /** Gardée telle quelle et relue à chaque image : qui l'appelle peut passer toujours le même objet, et l'anime. */
  setSeam(seam: Seam): void;
  /** Ancrage de chaque élément demandé pour la dernière image dessinée ; `visible` faux s'il est caché ou hors champ. Remplit `out`, sans rien allouer. */
  anchors(elements: readonly string[], out: LabelPlacement[]): void;
  /**
   * Entoure un élément d'un contour fin, ou, si `picked` est donné, le seul exemplaire désigné ; `null` pour aucun. D'un élément filiforme ou
   * répété, n'entoure qu'un tronçon : autour du point touché, sinon là où il se voit le mieux.
   */
  highlight(element: string | null, picked?: Pick<PickResult, 'part' | 'instance' | 'point' | 'frame'> | null): void;
  /** Comptes de la dernière image dessinée. */
  counters(): Counters;
  dispose(): void;
}

// ─── Crochets du banc ───────────────────────────────────────────────────────────────────────────────────────────

/** Mesure d'un passage du parcours. Intervalles et travail de la page en millisecondes, un par image. */
export interface BenchResult {
  readonly intervals: readonly number[];
  readonly work: readonly number[];
  readonly counters: { readonly min: Counters; readonly mean: Counters; readonly max: Counters };
  readonly info: ViewerInfo;
  readonly quality: QualityLevel;
}

/** `window.__arche` : ce que `mesurer.mjs`, `capturer.mjs` et `controler-rendu.mjs` emploient. Posé dès le début du chargement. */
export interface ArkHooks {
  status: 'loading' | 'ready' | 'error';
  error: string | null;
  info: ViewerInfo | null;
  /** Étapes dans l'ordre, avec l'instant (s) où chacune est atteinte quand le parcours est rejoué d'une traite. */
  steps: readonly { readonly id: string; readonly time: number }[];
  /** Durée du parcours rejoué d'une traite, en secondes. */
  duration: number;
  /** Arrête la boucle, place le parcours à cet instant, attend les formes et dessine. */
  seek(time: number): Promise<void>;
  /** Comme `seek`, à l'arrivée d'une étape. */
  showStep(id: string): Promise<void>;
  /** Comme `seek`, avec une pose et un état quelconques. */
  show(pose: Pose, state: ArkState): Promise<void>;
  /** Rejoue le parcours entre deux instants en temps réel et mesure. */
  play(from: number, to: number): Promise<BenchResult>;
  setQuality(level: QualityLevel): void;
}

declare global {
  interface Window { __arche?: ArkHooks }
}
