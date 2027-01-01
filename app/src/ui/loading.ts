// Écran de chargement : une barre qui avance avec le travail fait, et une ligne qui dit ce qui se prépare. Il est déjà dans index.html, sous
// l'en-tête et son crédit, avant tout script ; ce fichier le fait vivre, puis le retire en fondu.
import type { LocalizedText } from '../app/contracts.ts';
import type { LoadingStage } from '../app/loading.ts';

/** Durée du fondu final (ms) : celle de style.css, et une marge. */
const FADE = 450;

export function createLoadingScreen(root: HTMLElement) {
  const bar = root.querySelector<HTMLElement>('.loading-bar'), fill = bar?.firstElementChild as HTMLElement | null, lines = [...root.querySelectorAll<HTMLElement>('p [lang]')];
  let texts: Readonly<Record<string, LocalizedText>> | null = null, shown: LoadingStage | null = null, stage: LoadingStage = 'donnees', percent = -1;
  /** Le texte de l'étape, dès que les textes sont chargés ; avant, celui de la page. */
  function write(): void {
    const text = texts?.[`chargement.${stage}`];
    if (!text || shown === stage) return;
    shown = stage;
    for (const line of lines) line.textContent = text[line.lang as keyof LocalizedText];
  }
  return {
    show(share: number, next: LoadingStage): void {
      stage = next; write();
      const rounded = Math.round(share * 100);
      if (rounded === percent || !bar || !fill) return;
      percent = rounded;
      fill.style.transform = `scaleX(${rounded / 100})`;
      bar.setAttribute('aria-valuenow', String(rounded));
    },
    setTexts(next: Readonly<Record<string, LocalizedText>>): void { texts = next; write(); },
  };
}

/** La première image est prête : l'écran s'efface. `at once` : sans fondu, pour les outils, qui photographient aussitôt. */
export function closeLoadingScreen(root: HTMLElement | null, atOnce = false): void {
  if (!root) return;
  if (atOnce) { root.hidden = true; return; }
  root.dataset['done'] = '';
  setTimeout(() => { root.hidden = true; }, FADE);
}
