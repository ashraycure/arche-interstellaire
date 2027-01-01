// Sources telles que les écrit la compilation (genere/sources.json) : ce que l'interface montre derrière « En savoir plus ».
// Les identifiants servent à relier les listes entre elles ; ils ne s'affichent jamais.

export type SourceKind = 'message' | 'image' | 'document' | 'page';

export interface SourceEntry {
  readonly genre: SourceKind;
  /** AAAA-MM-JJ */
  readonly date: string | null;
  /** Lien vers le message, l'image ou la page ; null : le texte s'affiche seul. */
  readonly adresse: string | null;
  /** « Message du forum, 7 janvier 2020 » */
  readonly fr: string;
  readonly en: string;
}

export interface SourceIndex {
  readonly sources: Readonly<Record<string, SourceEntry>>;
  /** Par étape du parcours et par élément présenté : six identifiants au plus, du plus récent au plus ancien ; liste vide si rien n'est de l'auteur. */
  readonly etapes: Readonly<Record<string, readonly string[]>>;
  readonly elements: Readonly<Record<string, readonly string[]>>;
}
