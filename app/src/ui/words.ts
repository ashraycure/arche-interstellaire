// Texte d'une étape où les mots déclarés dans le contenu désignent un élément de l'arche.
import type { Language, TextLink } from '../app/contracts.ts';

/** Une étape sur la frise : tout ce qui précède celle en cours est passé, quelle que soit la façon d'y être arrivé ; rien de ce qui suit ne l'est. */
export type Mark = 'past' | 'now' | 'next';
export const markOf = (index: number, here: number): Mark => (index < here ? 'past' : index === here ? 'now' : 'next');

export interface Fragment { readonly text: string; readonly element: string | null }
/** Découpe un texte aux expressions liées. Chacune s'y trouve une fois : la compilation l'a vérifié. */
export function splitText(text: string, links: readonly TextLink[], language: Language): Fragment[] {
  const found = links.map((link) => ({ element: link.element, phrase: link[language], at: text.indexOf(link[language]) })).filter((l) => l.at >= 0).sort((a, b) => a.at - b.at), out: Fragment[] = [];
  let from = 0;
  for (const { element, phrase, at } of found) {
    if (at > from) out.push({ text: text.slice(from, at), element: null });
    out.push({ text: phrase, element });
    from = at + phrase.length;
  }
  if (from < text.length) out.push({ text: text.slice(from), element: null });
  return out;
}
