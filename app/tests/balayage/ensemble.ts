// Le balayage réparti sur plusieurs fils. Chacun mesure l'arche de la documentation de son côté, puis demande une valeur après l'autre.
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { createSweep, notRebuilt, withoutEffect, type Finding, type Sweep, type SweepOptions, type Trial } from './balayage.ts';
import { loadSweep } from './liste.ts';
import type { Movable } from './valeurs.ts';

export interface SweepRequest extends SweepOptions {
  /** Ne déplacer que les valeurs dont l'identifiant correspond à cette expression régulière. */
  readonly pattern?: string;
  readonly threads?: number;
}
export interface SweepResult extends Omit<Sweep, 'move' | 'documented'> {
  readonly findings: readonly Finding[];
  /** Défauts d'une valeur déduite, déplacée contre sa propre formule : pour information, la liste n'en parle pas. */
  readonly contradicted: readonly Finding[];
  /** Pièces que chaque valeur déplace. */
  readonly effects: ReadonlyMap<string, readonly string[]>;
  /** Valeurs déplacées, dans l'ordre. */
  readonly moved: readonly string[];
}

/** Nombre de fils : le gain s'épuise au-delà, et il en reste pour les autres contrôles. */
const MOST_THREADS = 8;
/**
 * Une arche se refait en trois ou quatre secondes de processeur au plus. Au-delà de tant de secondes, on tient le calcul pour sans fin : c'est
 * un défaut, et le balayage continue. On compte le temps de processeur du fil, jamais l'horloge : sur une machine chargée, un calcul attend
 * son tour sans rien consommer, et la liste doit rester la même. Node ne le donne que depuis sa version 24.6 ; avant, l'horloge, bien plus large.
 */
const ENDLESS = 30, ENDLESS_BY_CLOCK = 240;
/** Entre deux relevés (ms). */
const GLANCE = 500;
const SIGNS = [1, -1] as const;

type Ready = Omit<Sweep, 'move'>;
/** Un fil : `ready` quand l'arche de référence est mesurée, puis une réponse par essai. */
class Hand {
  private readonly worker: Worker;
  readonly ready: Promise<Ready>;
  constructor(options: SweepOptions) {
    this.worker = new Worker(new URL(import.meta.url), { workerData: { balayage: options } });
    this.ready = this.next<Ready>();
  }
  private next<T>(): Promise<T> {
    return new Promise((resolve, reject) => {
      const done = (): void => { this.worker.off('message', answer); this.worker.off('error', fail); };
      const answer = (message: T): void => { done(); resolve(message); }, fail = (problem: unknown): void => { done(); reject(problem); };
      this.worker.on('message', answer); this.worker.on('error', fail);
    });
  }
  /** Secondes de processeur que ce fil a consommées ; `null` si Node ne sait pas le dire. */
  private async spent(): Promise<number | null> {
    if (typeof this.worker.cpuUsage !== 'function') return null;
    const { user, system } = await this.worker.cpuUsage();
    return (user + system) / 1e6;
  }
  /** `null` si le calcul ne finit pas : le fil est alors perdu. */
  async move(value: Movable, sign: 1 | -1): Promise<Trial | null> {
    const before = await this.spent(), start = performance.now();
    let timer: NodeJS.Timeout | undefined;
    const late = new Promise<null>((resolve, reject) => {
      timer = setInterval(() => {
        this.spent().then((now) => { if (now === null || before === null ? performance.now() - start > 1000 * ENDLESS_BY_CLOCK : now - before > ENDLESS) resolve(null); }, reject);
      }, GLANCE);
    });
    this.worker.postMessage({ value, sign });
    const answer = await Promise.race([this.next<Trial>(), late]);
    clearInterval(timer);
    if (!answer) await this.stop();
    return answer;
  }
  async stop(): Promise<void> { await this.worker.terminate(); }
}

export async function sweepAll({ pattern, threads, ...options }: SweepRequest = {}): Promise<SweepResult> {
  const count = threads ?? Math.max(1, Math.min(MOST_THREADS, Math.floor(availableParallelism() / 2)));
  const hands = Array.from({ length: count }, () => new Hand(options)), { documented, ...rest } = await hands[0].ready;
  const chosen = rest.values.filter(({ id }) => !pattern || new RegExp(pattern).test(id));
  const queue = chosen.flatMap((value) => SIGNS.map((sign) => ({ value, sign }))), trials = new Map<string, Trial>();
  await Promise.all(hands.map(async (first) => {
    let hand = first;
    await hand.ready;
    for (let job = queue.shift(); job; job = queue.shift()) {
      const answer = await hand.move(job.value, job.sign);
      trials.set(`${job.value.id} ${job.sign}`, answer ?? notRebuilt(job.value.id, job.sign, 'le calcul ne finit pas'));
      if (!answer && queue.length) { hand = new Hand(options); await hand.ready; }
    }
    await hand.stop();
  }));
  const findings: Finding[] = [...documented], contradicted: Finding[] = [], effects = new Map<string, readonly string[]>();
  for (const value of chosen) {
    const both = SIGNS.map((sign) => trials.get(`${value.id} ${sign}`)!), idle = options.parts ? null : withoutEffect(value, both);
    for (const finding of both.flatMap((t) => t.findings)) (value.kind === 'deduite' && finding.control !== 'calcul' ? contradicted : findings).push(finding);
    if (idle) findings.push(idle);
    effects.set(value.id, [...new Set(both.flatMap((t) => t.touched))].sort());
  }
  return { ...rest, findings, contradicted, effects, moved: chosen.map((v) => v.id) };
}

const job = workerData as { balayage?: SweepOptions } | null;
if (!isMainThread && parentPort && job?.balayage) {
  const port = parentPort, { data, rules } = loadSweep(), { move, ...ready } = createSweep(data, rules, job.balayage);
  port.on('message', ({ value, sign }: { value: Movable; sign: 1 | -1 }) => port.postMessage(move(value, sign)));
  port.postMessage(ready satisfies Ready);
}
