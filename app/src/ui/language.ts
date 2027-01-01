// Langue de l'interface : le français si c'est celle du navigateur, l'anglais sinon ; le choix du visiteur est gardé.
import type { Language, LocalizedText } from '../app/contracts.ts';

const KEY = 'arche.langue';
/** Mémoire du navigateur, qui peut être refusée : on s'en passe alors. */
export const memory = {
  get(key: string): string | null { try { return localStorage.getItem(key); } catch { return null; } },
  set(key: string, value: string): void { try { localStorage.setItem(key, value); } catch { /* rien à garder */ } },
};

/** Typographie : en français, deux-points, point-virgule et guillemets ne se séparent pas du mot voisin en fin de ligne. */
export const typeset = (text: string, language: Language): string => (language === 'fr' ? text.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : text);

export function createLanguage(texts: Readonly<Record<string, LocalizedText>>) {
  const kept = memory.get(KEY), listeners = new Set<() => void>();
  let current: Language = kept === 'fr' || kept === 'en' ? kept : /^fr\b/i.test(navigator.language) ? 'fr' : 'en';
  const apply = (): void => { document.documentElement.lang = current; };
  apply();
  return {
    get current() { return current; },
    set(next: Language): void { if (next === current) return; current = next; memory.set(KEY, next); apply(); for (const f of listeners) f(); },
    onChange(listener: () => void): void { listeners.add(listener); },
    /** Texte de l'interface ; `{nom}` est remplacé par la valeur donnée. */
    t(key: string, values: Readonly<Record<string, string | number>> = {}): string {
      const text = texts[key];
      if (!text) throw new Error(`texte d'interface absent : ${key}`);
      return text[current].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''));
    },
    has: (key: string): boolean => Object.hasOwn(texts, key),
    of: (text: LocalizedText): string => typeset(text[current], current),
  };
}
export type LanguageControl = ReturnType<typeof createLanguage>;
