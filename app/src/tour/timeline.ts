// Le parcours rejoué d'une traite : un instant → une vue et un état, toujours les mêmes. Sert au banc, aux captures et aux contrôles.
import type { ArkState, Step, TourFrame } from '../app/contracts.ts';
import type { Ark } from '../model/index.ts';
import { createTransitions, type Change, type Destination, type Transition, type Transitions } from './transition.ts';

/** Pause sur chaque étape quand le parcours est rejoué, en secondes. */
export const DWELL = 2;

/** Arrivée que demande une étape. */
export function destinationOf(ark: Ark, step: Step): Destination {
  return { view: step.view, state: ark.resolveState(step.state), holdsRotation: step.state.rotation !== undefined };
}

/** Changement qui se joue sous les yeux, si l'étape n'en dit rien : il commence à l'arrivée de la caméra et prend tant de secondes. */
const CHANGE = { from: 1, duration: 6 };
const differs = (a: ArkState, b: ArkState, keys: readonly (keyof ArkState)[]): boolean => keys.some((key) => a[key] !== b[key]);
/**
 * Quand l'état change en allant de l'étape précédente à celle-ci ; `null` : pendant le trajet. L'étape le dit (`changement`) ; à défaut, la
 * glace, la corolle et les moteurs attendent que la caméra soit arrivée.
 */
export function changeOf(ark: Ark, steps: readonly Step[], index: number): Change | null {
  if (index <= 0) return null;
  const a = ark.resolveState(steps[index - 1].state), b = ark.resolveState(steps[index].state), { duration, change } = steps[index].transition;
  if (!differs(a, b, ['ice', 'flip', 'engines']) && !(change && (differs(a, b, ['nakedEye', 'destination']) || a.opening.width !== b.opening.width))) return null;
  const { from, duration: seconds } = change ?? CHANGE;
  return { start: from * duration, seconds };
}

export interface Timeline {
  readonly steps: readonly { readonly id: string; readonly time: number }[];
  readonly duration: number;
  /** Ce qu'on voit à cet instant, en secondes depuis le début. */
  at(time: number): TourFrame;
  /** Transition qui mène à une étape ; `null` pour la première. */
  transition(index: number): Transition | null;
}

export function createTimeline(ark: Ark, steps: readonly Step[], transitions: Transitions = createTransitions(ark)): Timeline {
  if (!steps.length) throw new Error('parcours vide');
  const arrivals: number[] = [0], changes = steps.map((_, i) => changeOf(ark, steps, i)), spans = steps.map(({ transition: { duration } }, i) => { const change = changes[i]; return change ? Math.max(duration, change.start + change.seconds) : duration; });
  for (let i = 1; i < steps.length; i++) arrivals.push(arrivals[i - 1] + DWELL + spans[i]);
  const last = steps.length - 1, built = new Map<number, Transition>();
  const first = destinationOf(ark, steps[0]), origin = { state: first.state, pose: transitions.poseFor(first.view, first.state) };

  /** Une transition part de ce que montre la précédente à la fin de sa pause : elles se calculent dans l'ordre, une seule fois. */
  function transition(index: number): Transition | null {
    if (index <= 0) return null;
    const known = built.get(index);
    if (known) return known;
    const { duration, route, through } = steps[index].transition;
    const made = transitions.create(restAt(index - 1, DWELL), destinationOf(ark, steps[index]), { duration, route, through, change: changes[index] }, 0); // jamais allongée : l'étape donne une durée suffisante, un contrôle y veille
    built.set(index, made);
    return made;
  }
  function restAt(index: number, seconds: number) {
    const before = transition(index);
    if (before) return before.at(before.duration + seconds);
    const state = first.holdsRotation ? origin.state : ark.advanceRotation(origin.state, seconds);
    return { state, pose: transitions.poseFor(first.view, state) };
  }

  return {
    steps: steps.map((s, i) => ({ id: s.id, time: arrivals[i] })), duration: arrivals[last] + DWELL, transition,
    at(time) {
      const t = Math.min(Math.max(time, 0), arrivals[last] + DWELL);
      let i = last;
      while (i > 0 && t < arrivals[i] - spans[i]) i--;
      const run = transition(i), since = t - arrivals[i];
      if (!run || since >= 0) return { ...restAt(i, Math.max(0, since)), step: steps[i].id, progress: 1 };
      return { ...run.at(since + run.duration), step: steps[i].id, progress: Math.min(1, (since + run.duration) / run.travel) };
    },
  };
}
