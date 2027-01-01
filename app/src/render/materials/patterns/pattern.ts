// Ce qu'est un motif. Un motif = un fichier de ce dossier, et une ligne dans index.ts. Il déclare ses réglages, que la compilation du contenu
// vérifie, et ce qu'il change à la surface. Il n'importe pas le moteur : le vocabulaire des nœuds lui est donné, ce qui laisse la
// compilation lire ses réglages sous node.
import type { Pattern } from '../../../app/contracts.ts';
import type { Node } from '../graph.ts';

/** Fonctions à employer : opérations, filtrage à la taille du pixel, bruit. Voir vocabulary.ts. */
export type Vocabulary = typeof import('../vocabulary.ts');

/** Ce qu'un motif peut changer, en chaque point. */
export interface PatternSurface {
  /** Normale unitaire, dans les axes du référentiel fixe. */
  readonly normal: Node;
  /** Couleur de base, RVB linéaire. */
  readonly base: Node;
  /** Radiance émise, état des moteurs compris. */
  readonly emission: Node;
  /** De 0 à 1. */
  readonly roughness: Node;
  /** De 0 à 1 ; n'agit que si le motif se dit `transparent`. */
  readonly opacity: Node;
}
/** Ce qu'un motif peut lire, en chaque point. */
export interface PatternContext {
  /** Coordonnées du maillage, en mètres sur les grandes surfaces. */
  readonly uv: Node;
  /** Position dans le repère du maillage (m), avant l'échelle et la place de l'exemplaire : pour un motif à trois dimensions. */
  readonly local: Node;
  /** De la caméra au point (m), et direction inverse, unitaire ; axes du référentiel fixe. */
  readonly ray: Node;
  readonly view: Node;
}
/** Ce qu'un déplacement peut lire, au sommet. */
export type DisplacementContext = Pick<PatternContext, 'uv' | 'local'>;

/**
 * Sorte d'un réglage. `number`, `share` (de 0 à 1) et `pair` : chaque nombre peut aussi s'écrire en formule de paramètres, `"{toron.diametre}"`.
 * `period` : de même, ou `{taille, etendue}`, période voisine de la taille dont l'étendue contient un nombre entier. Une longueur qui est une
 * cote de l'arche s'écrit toujours en formule.
 */
export type FieldKind = 'number' | 'share' | 'pair' | 'period' | 'color' | 'boolean' | { readonly choice: readonly string[] };
export interface PatternField<Name extends string = string> { readonly name: Name; readonly kind: FieldKind; /** Valeur si le réglage manque ; absente : il est obligatoire. */ readonly fallback?: number | string | boolean }

export interface PatternDefinition<S> {
  /** Nom dans le code, et nom dans le contenu (`motif: {type: …}`). */
  readonly type: string;
  readonly label: string;
  /** Réglages : nom français dans le contenu → champ de `S`. */
  readonly fields: Readonly<Record<string, PatternField<Extract<keyof S, string>>>>;
  /** Le motif perce ou estompe la surface : la matière passe dans les transparents. */
  readonly transparent?: boolean;
  /** Rend ce qu'il change, et cela seulement. Les réglages sont des constantes du programme : deux réglages différents, deux programmes. */
  shade(vocabulary: Vocabulary, surface: PatternSurface, context: PatternContext, settings: S): Partial<PatternSurface>;
  /** Déplacement des sommets le long de la normale (m), ou null. Ni dérivée ni filtrage ici ; la normale ne suit pas d'elle-même. */
  displace?(vocabulary: Vocabulary, context: DisplacementContext, settings: S): Node | null;
  /** Faute volontaire, `controler-rendu --panne <name>` : rend des réglages faux. */
  readonly fault?: { readonly name: string; spoil(settings: S): S };
}

/** Un motif, ses réglages typés oubliés : ils ont été vérifiés à la compilation du contenu. */
export type AnyPattern = PatternDefinition<Pattern>;
export const definePattern = <S>(definition: PatternDefinition<S>): AnyPattern => definition as unknown as AnyPattern;
