// Charge de la machine pendant un passage : ce qui occupe le processeur en dehors du navigateur de mesure.
//
// On lit chaque seconde les compteurs du système (tous les fils du processeur), et avant et après le passage le temps de calcul de chaque
// processus du navigateur, que le navigateur donne lui-même : le lui demander pendant le passage l'arrêterait et fabriquerait des images longues.
// La différence est l'« autre charge », en part de toute la machine : 4,2 % valent un fil sur vingt-quatre.
// Le banc s'y compte aussi ; il ne fait presque rien pendant un passage. La carte graphique n'est lue qu'avant et après, navigateur fermé :
// on ne sait pas y séparer le navigateur du reste.
import { execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { promisify } from 'node:util';

const PERIOD = 1000;
/**
 * Un passage est pollué si l'autre charge dépasse l'une de ces parts de la machine : en moyenne, ou pendant une seconde quelconque.
 * En deçà, la moitié au moins des fils du processeur reste libre à tout moment. Ce n'est pas une machine au repos : les résultats donnent la charge.
 */
export const POLLUTION = { mean: 0.15, peak: 0.5 };

function readSystem() {
  let busy = 0, total = 0;
  for (const { times } of cpus()) { const all = times.user + times.nice + times.sys + times.idle + times.irq; total += all; busy += all - times.idle; }
  return { busy, total };
}

/** Lance le relevé ; `stop()` le finit et rend les parts de la machine, en pour cent. */
export async function watchLoad(browser) {
  const target = await browser.target().createCDPSession(), samples = [];
  const readBrowser = async () => new Map((await target.send('SystemInfo.getProcessInfo')).processInfo.map((p) => [p.id, p.cpuTime * 1000]));
  const before = await readBrowser(), origin = performance.now(), first = readSystem();
  let last = first;
  const timer = setInterval(() => {
    const next = readSystem();
    samples.push({ at: performance.now() - origin, share: (next.busy - last.busy) / Math.max(1, next.total - last.total) });
    last = next;
  }, PERIOD);
  let own = 0;
  const percent = (v) => Number((100 * Math.max(0, v)).toFixed(1));
  return {
    /** Après `stop` : autre charge, en pour cent, pendant la seconde qui contient cet instant, en secondes depuis le début du relevé. */
    at(seconds) { const found = samples.find((s) => s.at >= seconds * 1000); return found ? percent(found.share - own) : null; },
    async stop() {
      clearInterval(timer);
      const end = readSystem(), after = await readBrowser(), total = Math.max(1, end.total - first.total);
      await target.detach().catch(() => {});
      for (const [id, time] of after) own += (time - (before.get(id) ?? 0)) / total;
      const mean = Math.max(0, (end.busy - first.busy) / total - own), peak = samples.reduce((a, s) => Math.max(a, s.share - own), 0);
      return { autre_moyenne_pct: percent(mean), autre_pointe_pct: percent(peak), navigateur_pct: percent(own), pollue: mean > POLLUTION.mean || peak > POLLUTION.peak };
    },
  };
}

/** Occupation de la carte graphique à cet instant, en pour cent ; null si l'outil du constructeur n'est pas là. */
export async function readGraphicsLoad() {
  try {
    const { stdout } = await promisify(execFile)('nvidia-smi', ['--query-gpu=utilization.gpu', '--format=csv,noheader,nounits'], { windowsHide: true, timeout: 5000 });
    const value = Number(stdout.trim().split('\n')[0]);
    return Number.isFinite(value) ? value : null;
  } catch { return null; }
}
