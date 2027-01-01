// Crochets `window.__arche` du banc, posés dès le début du chargement pour que les outils voient l'état de la page, même en échec.
import type { ArkHooks } from './contracts.ts';

const early = (): Promise<never> => Promise.reject(new Error('application pas encore prête'));

/** À appeler en tête de `main.ts`. Rend les crochets, que `createExperience` complète. */
export function installHooks(): ArkHooks {
  const hooks: ArkHooks = { status: 'loading', error: null, info: null, steps: [], duration: 0, seek: early, showStep: early, show: early, play: early, setQuality() {} };
  window.__arche = hooks;
  return hooks;
}
/** Signale un échec aux outils et au visiteur. */
export function reportFailure(problem: unknown, notice: HTMLElement | null = document.querySelector('#loading')): void {
  const text = problem instanceof Error ? problem.message : String(problem);
  const hooks = window.__arche ?? installHooks();
  hooks.status = 'error'; hooks.error = text;
  if (notice) { notice.hidden = false; delete notice.dataset['done']; notice.setAttribute('role', 'alert'); notice.textContent = document.documentElement.lang === 'fr' ? `L'arche n'a pas pu être affichée : ${text}` : `The Ark could not be displayed: ${text}`; }
  console.error(problem);
}
