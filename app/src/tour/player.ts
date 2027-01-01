// Le parcours en direct : où l'on est, où l'on va, et le temps qui passe. Logique pure : l'interface lui parle, le rendu reçoit ce qu'il rend.
import type { ArkState, PointOfInterest, Pose, Step, StateSpec } from '../app/contracts.ts';
import type { Ark } from '../model/index.ts';
import { destinationOf } from './timeline.ts';
import { createTransitions, shotVelocity, type Destination, type Shot, type Transition, type Transitions } from './transition.ts';

/** Un saut qui n'est pas vers l'étape suivante est plus court : de tant, entre ces bornes (s). */
const JUMP = { share: 0.7, min: 3, max: 7 };
const STILL = 0.7;
/** Trajet vers un point d'intérêt, en secondes. */
const TO_POINT = 6;

export type Place = { readonly kind: 'step'; readonly index: number } | { readonly kind: 'point'; readonly id: string };
export interface PlayerFrame extends Shot {
  readonly place: Place;
  /** 1 une fois arrivé. */
  readonly progress: number;
  /** Opacité du fondu à dessiner par-dessus la scène, de 0 à 1. */
  readonly veil: number;
}

/** État d'un point d'intérêt : ce qu'il fixe, et pour le reste l'état où l'on se trouve, corps refermé. */
export function pointState(ark: Ark, spec: StateSpec, current: ArkState): ArkState {
  const given = spec.date !== undefined || spec.destination !== undefined, { opening, ...rest } = spec;
  const base = given ? ark.resolveState(spec) : { ...current, ...rest, opening: { ...current.opening, width: 0, ...opening } };
  return spec.rotation === undefined ? { ...base, rotation: current.rotation } : base;
}

export function createPlayer(ark: Ark, steps: readonly Step[], points: readonly PointOfInterest[], transitions: Transitions = createTransitions(ark)) {
  const opening = destinationOf(ark, steps[0]);
  let shot: Shot = { state: opening.state, pose: transitions.poseFor(opening.view, opening.state) }, before: Shot = shot, lastStep = 1 / 60;
  let place: Place = { kind: 'step', index: 0 }, target: Destination = opening, run: Transition | null = null, elapsed = 0, still = false;

  function travel(to: Destination, next: Place, duration: number, route: Step['transition']['route'], through: Step['transition']['through'] = []): void {
    const moving = run !== null && elapsed < run.duration;
    run = transitions.create(shot, to, { duration: still ? STILL : duration, route, through, still, ...(moving && { velocity: shotVelocity(before, shot, lastStep) }) });
    elapsed = 0; target = to; place = next;
  }

  const frame = (): PlayerFrame => {
    const progress = run ? Math.min(1, elapsed / run.duration) : 1;
    return { ...shot, place, progress, veil: run?.kind === 'fade' && progress < 1 ? 1 - Math.abs(2 * progress - 1) : 0 };
  };

  return {
    get place() { return place; },
    get moving() { return run !== null && elapsed < run.duration; },
    /** Animations réduites : des fondus au lieu de trajets. */
    set still(value: boolean) { still = value; },
    frame,
    /** Avance de `seconds` secondes. */
    update(seconds: number): PlayerFrame {
      before = shot; lastStep = seconds; elapsed += seconds;
      if (run) shot = run.at(elapsed);
      else {
        const state = target.holdsRotation ? shot.state : ark.advanceRotation(shot.state, seconds);
        shot = { state, pose: transitions.poseFor(target.view, state) };
      }
      return frame();
    },
    /** Va à une étape. Vers la suivante, la transition prévue ; sinon un saut plus court. */
    goToStep(index: number): void {
      const i = Math.min(Math.max(index, 0), steps.length - 1), { duration, route, through } = steps[i].transition;
      const next = place.kind === 'step' && i === place.index + 1;
      const shorter = Math.min(JUMP.max, Math.max(JUMP.min, duration * JUMP.share));
      travel(destinationOf(ark, steps[i]), { kind: 'step', index: i }, next ? duration : shorter, next ? route : 'tour', next ? through : []);
    },
    goToPoint(id: string): void {
      const point = points.find((p) => p.id === id);
      if (!point) throw new Error(`point d'intérêt inconnu : ${id}`);
      travel({ view: point.view, state: pointState(ark, point.state, shot.state), holdsRotation: point.state.rotation !== undefined }, { kind: 'point', id }, TO_POINT, 'tour');
    },
    /** Se place à une étape sans transition : premier affichage, lien vers un passage. */
    jumpTo(index: number): void {
      const i = Math.min(Math.max(index, 0), steps.length - 1);
      target = destinationOf(ark, steps[i]); place = { kind: 'step', index: i }; run = null;
      const state = target.holdsRotation ? target.state : { ...target.state, rotation: shot.state.rotation };
      shot = { state, pose: transitions.poseFor(target.view, state) }; before = shot;
    },
    /** Reprend la main après le vol libre : la prochaine transition part d'ici. */
    takeOver(pose: Pose, state: ArkState): void { shot = { pose, state }; before = shot; run = null; target = { view: pose, state, holdsRotation: false }; },
  };
}
export type Player = ReturnType<typeof createPlayer>;
