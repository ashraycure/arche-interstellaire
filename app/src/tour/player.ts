// Le parcours en direct : où l'on est, où l'on va, et le temps qui passe. Logique pure : l'interface lui parle, le rendu reçoit ce qu'il rend.
import type { ArkState, PointOfInterest, Pose, Step, StateSpec } from '../app/contracts.ts';
import { convertPose, type Ark } from '../model/index.ts';
import { createOrbit, type OrbitInput } from './orbit.ts';
import { changeOf, destinationOf } from './timeline.ts';
import { createTransitions, type Change, type Destination, type Shot, type Transition, type Transitions } from './transition.ts';

/** Un saut qui n'est pas vers l'étape suivante est plus court : de tant, entre ces bornes (s). */
const JUMP = { share: 0.7, min: 3, max: 7 };
const STILL = 0.7;
/** Retour au cadrage de la vue, et trajet vers un point d'intérêt, en secondes. */
const BACK = 1.2;
const TO_POINT = 6;

export type Place = { readonly kind: 'step'; readonly index: number } | { readonly kind: 'point'; readonly id: string };
export interface PlayerFrame extends Shot {
  readonly place: Place;
  /** Avancement du trajet : 1 une fois la caméra arrivée, même si l'état change encore. */
  readonly progress: number;
  /** Le visiteur a déplacé la caméra : elle n'est plus au cadrage de la vue. */
  readonly adjusted: boolean;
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
  let place: Place = { kind: 'step', index: 0 }, target: Destination = opening, run: Transition | null = null, elapsed = 0, still = false, pace = 1;
  /** Posé par le vol libre : on n'est à aucune vue, même si `place` dit d'où l'on vient. */
  let adrift = false;
  /** Trajet arrêté en chemin par le visiteur : où il menait, et ce qu'il restait du trajet et du changement d'état, en secondes à vitesse normale. */
  let halted: { readonly to: Destination; readonly place: Place; readonly left: number; readonly change: Change | null } | null = null;
  /** Trajet en cours, à vitesse normale : sa durée, son changement d'état, et la vitesse où il se joue. */
  let usual = 0, change: Change | null = null, rhythm = 1;
  const orbit = createOrbit(ark), underWay = (): boolean => run !== null && elapsed < run.duration, travelling = (): boolean => run !== null && elapsed < run.travel;
  /** Ce qu'il reste du changement d'état en cours, à compter de maintenant et à vitesse normale. */
  const remainder = (): Change | null => {
    if (!change || !underWay() || run?.kind !== 'path') return null;
    const since = elapsed * rhythm;
    return since < change.start ? { ...change, start: change.start - since } : { start: 0, seconds: change.start + change.seconds - since };
  };

  function travel(to: Destination, next: Place, duration: number, route: Step['transition']['route'], through: Step['transition']['through'] = [], planned: Change | null = null, haste = pace): void {
    const moving = underWay() ? run?.kind === 'path' : orbit.moving, seconds = (value: number): number => value / pace;
    // Un changement interrompu s'achève pendant le trajet, avant que le suivant commence : rien ne revient en arrière.
    if (planned && !planned.pending && planned.start > 0 && target !== to && remainder()) planned = { ...planned, pending: target.state };
    run = transitions.create(shot, to, {
      duration: still ? STILL : seconds(duration), haste, route, through, still, change: planned && { ...planned, start: seconds(planned.start), seconds: seconds(planned.seconds) },
      ...(moving && { momentum: { before, seconds: lastStep } }),
    });
    elapsed = 0; usual = duration; change = planned; rhythm = pace; target = to; place = next; adrift = false; halted = null; orbit.clear();
  }
  /** La caméra reste où elle est, hors de toute vue. */
  function settle(pose: Pose, state: ArkState): void { shot = { pose, state }; before = shot; run = null; target = { view: pose, state, holdsRotation: false }; adrift = true; orbit.clear(); }
  /** Reprend un trajet arrêté, dans le temps qu'il en restait. */
  function resume(): void { if (halted) travel(halted.to, halted.place, halted.left > 0 ? Math.max(JUMP.min, halted.left) : BACK, 'tour', [], halted.change); }

  /** Revient au cadrage de la vue où l'on est. */
  function recenter(): void {
    if (travelling() || !orbit.moved) return;
    travel(target, place, BACK, 'direct', [], remainder(), Infinity); // un retour bref, demandé par le visiteur
  }
  /** Déjà à cette vue, ou en route vers elle : une demande répétée (double clic) ne relance pas le trajet, elle ramène au plus au cadrage. */
  function settledAt(next: Place): boolean {
    if ((adrift && !halted) || place.kind !== next.kind || (place.kind === 'step' ? place.index !== (next as typeof place).index : place.id !== (next as typeof place).id)) return false;
    if (halted) resume(); else recenter();
    return true;
  }

  const frame = (): PlayerFrame => {
    const progress = run ? Math.min(1, elapsed / run.travel) : 1;
    return { ...shot, place, progress, adjusted: progress === 1 && orbit.moved, veil: run?.kind === 'fade' && progress < 1 ? 1 - Math.abs(2 * progress - 1) : 0 };
  };

  return {
    get place() { return place; },
    /** La caméra va quelque part, ou l'état change encore : rien n'est posé. */
    get moving() { return underWay(); },
    /** Le visiteur déplace la caméra, ou elle revient au cadrage. */
    get adjusting() { return orbit.moving; },
    /** Animations réduites : des fondus au lieu de trajets. */
    set still(value: boolean) { still = value; },
    /** Vitesse des trajets et des mouvements du modèle, à partir du prochain trajet ; le corps garde la sienne. */
    set pace(value: number) { pace = value; },
    /** Un trajet est arrêté en chemin. */
    get halted() { return halted !== null; },
    /** Arrête tout de suite le trajet en cours ; le corps continue de tourner. Un fondu, lui, va à son terme. */
    halt(): void {
      if (!underWay() || run?.kind !== 'path') return;
      const rest = { to: target, place, left: Math.max(0, usual - elapsed * rhythm), change: remainder() }, { pose, state } = shot, near = convertPose(pose, 'body', state.rotation);
      // Dans le corps ou dans l'épaisseur ouverte, la caméra tourne avec lui : la paroi viendrait sinon à sa rencontre.
      settle(ark.region(near.position) === 'outside' ? pose : near, state);
      halted = rest;
    },
    resume,
    frame,
    /** Avance de `seconds` secondes. */
    update(seconds: number): PlayerFrame {
      before = shot; lastStep = seconds; elapsed += seconds;
      if (run) shot = run.at(elapsed);
      else {
        const state = target.holdsRotation ? shot.state : ark.advanceRotation(shot.state, seconds);
        shot = { state, pose: transitions.poseFor(target.view, state) };
      }
      if (orbit.moved && !travelling()) shot = { state: shot.state, pose: orbit.update(seconds, shot.pose, shot.state) };
      return frame();
    },
    /** Tourne autour du sujet de la vue, s'en approche ou s'en éloigne. Sans effet pendant un trajet. */
    orbit(input: OrbitInput): void { if (!travelling()) orbit.add(input); },
    recenter,
    /** Va à une étape. Vers la suivante, la transition prévue ; sinon un saut plus court. */
    goToStep(index: number): void {
      const i = Math.min(Math.max(index, 0), steps.length - 1), { duration, route, through } = steps[i].transition;
      if (settledAt({ kind: 'step', index: i })) return;
      const next = place.kind === 'step' && i === place.index + 1;
      const shorter = Math.min(JUMP.max, Math.max(JUMP.min, duration * JUMP.share));
      travel(destinationOf(ark, steps[i]), { kind: 'step', index: i }, next ? duration : shorter, next ? route : 'tour', next ? through : [], next ? changeOf(ark, steps, i) : null);
    },
    goToPoint(id: string): void {
      const point = points.find((p) => p.id === id);
      if (!point) throw new Error(`point d'intérêt inconnu : ${id}`);
      if (settledAt({ kind: 'point', id })) return;
      travel({ view: point.view, state: pointState(ark, point.state, shot.state), holdsRotation: point.state.rotation !== undefined }, { kind: 'point', id }, TO_POINT, 'tour');
    },
    /** Se place à une étape sans transition : premier affichage, lien vers un passage. */
    jumpTo(index: number): void {
      const i = Math.min(Math.max(index, 0), steps.length - 1);
      target = destinationOf(ark, steps[i]); place = { kind: 'step', index: i }; run = null; adrift = false; halted = null; orbit.clear();
      const state = target.holdsRotation ? target.state : { ...target.state, rotation: shot.state.rotation };
      shot = { state, pose: transitions.poseFor(target.view, state) }; before = shot;
    },
    /** Reprend la main après le vol libre : la prochaine transition part d'ici. */
    takeOver(pose: Pose, state: ArkState): void { settle(pose, state); halted = null; },
  };
}
export type Player = ReturnType<typeof createPlayer>;
