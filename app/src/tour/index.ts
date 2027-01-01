// Interface publique du parcours guidé. Aucun import du moteur ni de la page.
export { createTransitions, isPose, shotVelocity, type Destination, type Shot, type Transition, type Transitions } from './transition.ts';
export { createTimeline, destinationOf, DWELL, type Timeline } from './timeline.ts';
export { createPlayer, pointState, type Place, type Player, type PlayerFrame } from './player.ts';
