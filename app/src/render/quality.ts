// Choix du niveau de qualité et ajustement de l'échelle de rendu. Logique pure : des durées d'image en entrée, des décisions en sortie.
import type { QualityLevel } from '../app/contracts.ts';
import type { Representation } from '../data/content.ts';

const LEVELS: readonly QualityLevel[] = ['haut', 'moyen', 'bas'];
const STEP = 0.05;
/** Images groupées pour une décision, et images ignorées après un changement, le temps que la cadence se stabilise. */
const WINDOW = 30, SETTLING = 10;
/** Un écran à 60 Hz ne dit pas s'il reste de la marge : on essaie de remonter après ce délai, doublé à chaque échec. */
const FIRST_RETRY_MS = 5000, LONGEST_RETRY_MS = 120000;

const median = (values: readonly number[]): number => [...values].sort((a, b) => a - b)[values.length >> 1];

/** Premier lancement : part du niveau le plus haut et descend tant que l'image médiane est trop lente. */
export class QualityChooser {
  level: QualityLevel = LEVELS[0];
  done = false;
  private readonly settings: Representation['quality']['automatic'];
  private times: number[] = [];
  private ignored = SETTLING;

  constructor(settings: Representation['quality']['automatic']) { this.settings = settings; }

  /** Ajoute une durée d'image (ms). Rend vrai si `level` vient de changer. */
  add(time: number): boolean {
    if (this.done) return false;
    if (this.ignored > 0) { this.ignored--; return false; }
    this.times.push(time);
    if (this.times.length < this.settings.frames) return false;
    const next = LEVELS[LEVELS.indexOf(this.level) + 1];
    if (median(this.times) <= this.settings.slowFrame || !next) { this.done = true; return false; }
    this.level = next; this.times = []; this.ignored = SETTLING;
    return true;
  }
}

/** En cours de route : n'ajuste que l'échelle de rendu, par petits pas, entre les deux bornes du niveau. */
export class ScaleGovernor {
  scale: number;
  /** Encore trop lent à l'échelle la plus basse. */
  exhausted = false;
  private readonly bounds: readonly [number, number];
  private readonly slowFrame: number;
  private times: number[] = [];
  private ignored = SETTLING;
  private clock = 0;
  private retry = FIRST_RETRY_MS;
  private raised = false;

  constructor(bounds: readonly [number, number], slowFrame: number) { this.bounds = bounds; this.slowFrame = slowFrame; this.scale = bounds[1]; }

  /** Ajoute une durée d'image (ms). Rend vrai si `scale` vient de changer. */
  add(time: number): boolean {
    if (this.ignored > 0) { this.ignored--; return false; }
    this.clock += time;
    this.times.push(time);
    if (this.times.length < WINDOW) return false;
    const slow = median(this.times) > this.slowFrame;
    this.times = [];
    this.exhausted = slow && this.scale <= this.bounds[0];
    if (slow) {
      if (this.raised) this.retry = Math.min(this.retry * 2, LONGEST_RETRY_MS);
      return this.move(-STEP, false);
    }
    return this.clock >= this.retry && this.move(STEP, true);
  }

  private move(step: number, raised: boolean): boolean {
    const next = Math.min(this.bounds[1], Math.max(this.bounds[0], Math.round((this.scale + step) * 100) / 100));
    this.clock = 0; this.raised = raised;
    if (next === this.scale) return false;
    this.scale = next; this.ignored = SETTLING;
    return true;
  }
}

/** Ce que le régleur commande à l'afficheur. */
export interface Adjustable { setQuality(level: QualityLevel): void; setRenderScale(scale: number): void }
/** Niveau mesuré au premier lancement, gardé pour les suivants. */
export interface LevelMemory { get(): string | null; set(level: string): void }

/** Un onglet remis au premier plan rend une image très longue, qui ne dit rien de la machine. */
const PAUSE_MS = 250;

/**
 * Régleur : en `auto`, choisit le niveau au premier lancement, puis n'ajuste que l'échelle de rendu ; il ne redescend d'un niveau que
 * si l'échelle est au plus bas, et seulement à l'arrêt. Un niveau choisi par le visiteur est tenu, échelle comprise entre ses bornes.
 */
export class QualityTuner {
  private readonly target: Adjustable;
  private readonly settings: Representation['quality'];
  private readonly memory: LevelMemory;
  private chooser: QualityChooser | null = null;
  private governor: ScaleGovernor | null = null;
  private automatic = true;
  private level: QualityLevel = LEVELS[0];

  constructor(target: Adjustable, settings: Representation['quality'], memory: LevelMemory) { this.target = target; this.settings = settings; this.memory = memory; }

  choose(choice: QualityLevel | 'auto'): void {
    this.automatic = choice === 'auto';
    const known = LEVELS.find((l) => l === this.memory.get());
    this.chooser = choice === 'auto' && !known ? new QualityChooser(this.settings.automatic) : null;
    this.apply(choice === 'auto' ? known ?? LEVELS[0] : choice);
  }

  /** Tient ce niveau à pleine échelle et n'ajuste plus rien : captures et mesures. */
  hold(level: QualityLevel): void {
    this.automatic = false; this.chooser = null;
    this.apply(level);
    this.governor = null;
  }

  /** À appeler après chaque image : durée depuis la précédente (ms), et vrai pendant une transition ou un vol. */
  frame(interval: number, moving: boolean): void {
    if (interval > PAUSE_MS) return;
    if (this.chooser) {
      if (this.chooser.add(interval)) this.apply(this.chooser.level);
      if (this.chooser.done) { this.memory.set(this.chooser.level); this.chooser = null; }
      return;
    }
    const { governor } = this;
    if (!governor) return;
    if (governor.add(interval)) this.target.setRenderScale(governor.scale);
    const next = LEVELS[LEVELS.indexOf(this.level) + 1];
    if (this.automatic && governor.exhausted && !moving && next) { this.memory.set(next); this.apply(next); }
  }

  private apply(level: QualityLevel): void {
    this.level = level;
    this.governor = new ScaleGovernor(this.settings.levels[level].renderScale, this.settings.automatic.slowFrame);
    this.target.setQuality(level);
    this.target.setRenderScale(this.governor.scale);
  }
}
