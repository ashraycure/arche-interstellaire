// Banc intégré, « ?banc=1 » : rejoue le parcours entier en temps réel et affiche un résultat court à recopier. N'importe qui peut ainsi
// mesurer depuis la page en ligne, sans rien installer (architecture, 10.3). Les résultats vont dans docs/projet/mesures/.
import type { ArkHooks, BenchResult } from './contracts.ts';

const quantile = (values: readonly number[], q: number): number => [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(q * values.length))] ?? 0;
const mean = (values: readonly number[]): number => values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);

/** Résultat en quelques lignes de texte. `screen` : taille de l'image, en pixels. */
export function describeBench({ intervals, work, counters, info, quality }: BenchResult, screen: string, machine: string, french: boolean): string {
  const n = (v: number, digits = 1): string => v.toFixed(digits), average = mean(intervals), worst = intervals.reduce((a, b) => Math.max(a, b), 0);
  const rows: readonly (readonly [string, string, string])[] = [
    ['Machine', 'Machine', machine],
    ['Carte graphique', 'Graphics', info.adapter ?? (french ? 'non déclarée' : 'not reported')],
    ['Rendu', 'Renderer', `${info.engine} ${info.version}, ${info.mode}`],
    ['Qualité, image', 'Quality, image', `${quality}, ${screen}`],
    ['Images par seconde', 'Frames per second', `${n(1000 / average, 0)} (${intervals.length} images)`.replace('images', french ? 'images' : 'frames')],
    ['Image médiane', 'Median frame', `${n(quantile(intervals, 0.5))} ms`],
    ['Une image sur cent dépasse', 'One frame in a hundred exceeds', `${n(quantile(intervals, 0.99))} ms`],
    ['Pire image', 'Worst frame', `${n(worst)} ms`],
    ['Travail de la page', 'Page work', `${n(mean(work), 2)} ms`],
    ['Au plus', 'At most', `${counters.max.drawCalls} ${french ? 'dessins' : 'draws'}, ${counters.max.triangles} triangles`],
  ];
  return rows.map(([fr, en, value]) => `${french ? fr : en} : ${value}`).join('\n').replaceAll(' : ', french ? ' : ' : ': ');
}

/** Rejoue et affiche. Le résultat reste à l'écran, prêt à être copié. */
export async function runBench(hooks: ArkHooks, root: HTMLElement, canvas: HTMLCanvasElement): Promise<BenchResult> {
  const french = document.documentElement.lang === 'fr', panel = document.createElement('section'), title = document.createElement('p'), text = document.createElement('pre');
  panel.id = 'bench'; panel.setAttribute('role', 'status');
  Object.assign(panel.style, { position: 'absolute', left: '1rem', top: '6rem', zIndex: '10', maxWidth: 'calc(100% - 2rem)', padding: '1rem', background: '#000c', color: '#fff', borderRadius: '.5rem', userSelect: 'text' });
  Object.assign(text.style, { margin: '0', whiteSpace: 'pre-wrap', font: '14px/1.5 ui-monospace, monospace' });
  const seconds = Math.ceil(hooks.duration);
  title.textContent = french ? `Mesure en cours : ${seconds} secondes. Laissez cette page au premier plan.` : `Measuring: ${seconds} seconds. Keep this page in the foreground.`;
  panel.append(title, text); root.append(panel);
  const result = await hooks.play(0, hooks.duration);
  const copy = document.createElement('button');
  title.textContent = french ? 'Mesure terminée. Résultat à recopier :' : 'Done. Result to copy:';
  text.textContent = describeBench(result, `${canvas.width}×${canvas.height}`, `${navigator.userAgent} ; ${navigator.hardwareConcurrency} ${french ? 'cœurs' : 'cores'}`, french);
  copy.type = 'button'; copy.textContent = french ? 'Copier' : 'Copy';
  copy.addEventListener('click', () => { void navigator.clipboard?.writeText(text.textContent ?? ''); });
  panel.append(copy);
  return result;
}
