// Clavier, souris et doigt du vol libre. Les touches sont prises à leur place sur le clavier : Z Q S D en français, W A S D en anglais.
import { clamp } from '../model/index.ts';
import { REST, type FlightInput } from './flight.ts';

type Axis = 'forward' | 'right' | 'rise' | 'yaw' | 'pitch';
const KEYS: Readonly<Record<string, readonly [Axis, number]>> = {
  KeyW: ['forward', 1], KeyS: ['forward', -1], KeyD: ['right', 1], KeyA: ['right', -1], Space: ['rise', 1], KeyC: ['rise', -1],
  ArrowUp: ['pitch', 1], ArrowDown: ['pitch', -1], ArrowLeft: ['yaw', 1], ArrowRight: ['yaw', -1],
};
const WHEEL = 1.15, FACTOR = [0.05, 20] as const;

export interface FlightControls {
  /** Commandes du moment ; le déplacement de la souris est remis à zéro. */
  read(): FlightInput;
  dispose(): void;
}

/** Une touche frappée dans un champ ou sur un bouton lui appartient. */
const belongsToControl = (event: KeyboardEvent): boolean => event.target instanceof Element && event.target.closest('button, a, input, select, textarea, summary') !== null;

/** « Se déplacer » au clavier : avancer, reculer, tourner, aux flèches ou aux touches de la croix. La souris et le doigt sont ceux d'une vue. */
const STROLL: Readonly<Record<string, readonly [Axis, number]>> = {
  ArrowUp: ['forward', 1], ArrowDown: ['forward', -1], ArrowLeft: ['yaw', 1], ArrowRight: ['yaw', -1],
  KeyW: ['forward', 1], KeyS: ['forward', -1], KeyA: ['yaw', 1], KeyD: ['yaw', -1], PageUp: ['pitch', 1], PageDown: ['pitch', -1],
};
export interface StrollKeys { read(): { readonly forward: number; readonly yaw: number; readonly pitch: number }; dispose(): void }
export function createStrollKeys(): StrollKeys {
  const held = new Set<string>(), stop = new AbortController(), { signal } = stop, now = { forward: 0, yaw: 0, pitch: 0 };
  window.addEventListener('keydown', (event) => {
    if (!STROLL[event.code] || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || (event.target instanceof Element && event.target.closest('input, select, textarea'))) return;
    held.add(event.code); event.preventDefault();
  }, { signal });
  window.addEventListener('keyup', (event) => { held.delete(event.code); }, { signal });
  window.addEventListener('blur', () => held.clear(), { signal });
  return {
    read() { now.forward = now.yaw = now.pitch = 0; for (const code of held) { const [axis, way] = STROLL[code]; if (axis === 'forward' || axis === 'yaw' || axis === 'pitch') now[axis] += way; } return now; },
    dispose: () => stop.abort(),
  };
}

export function createFlightControls(surface: HTMLElement): FlightControls {
  const held = new Set<string>(), stop = new AbortController(), { signal } = stop;
  let look: [number, number] = [0, 0], from: readonly [number, number] | null = null, factor = 1, boost = false;

  window.addEventListener('keydown', (event) => {
    boost = event.shiftKey;
    if (!KEYS[event.code] || event.ctrlKey || event.metaKey || event.altKey || (event.code === 'Space' && belongsToControl(event))) return;
    held.add(event.code); event.preventDefault();
  }, { signal });
  window.addEventListener('keyup', (event) => { boost = event.shiftKey; held.delete(event.code); }, { signal });
  window.addEventListener('blur', () => { held.clear(); boost = false; }, { signal });
  surface.addEventListener('pointerdown', (event) => { from = [event.clientX, event.clientY]; surface.setPointerCapture(event.pointerId); }, { signal });
  surface.addEventListener('pointermove', (event) => {
    if (!from) return;
    look = [look[0] + event.clientX - from[0], look[1] + event.clientY - from[1]]; from = [event.clientX, event.clientY];
  }, { signal });
  for (const type of ['pointerup', 'pointercancel'] as const) surface.addEventListener(type, () => { from = null; }, { signal });
  surface.addEventListener('wheel', (event) => { factor = clamp(factor * WHEEL ** -Math.sign(event.deltaY), ...FACTOR); event.preventDefault(); }, { signal, passive: false });

  return {
    read() {
      const input = { ...REST, look, boost, factor }, axes: Record<Axis, number> = { forward: 0, right: 0, rise: 0, yaw: 0, pitch: 0 };
      for (const code of held) axes[KEYS[code][0]] += KEYS[code][1];
      look = [0, 0];
      return { ...input, ...axes };
    },
    dispose: () => stop.abort(),
  };
}
