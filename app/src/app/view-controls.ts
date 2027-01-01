// Souris, doigt et clavier d'une vue du parcours, d'un lieu ou de « Se déplacer » : des gestes → des mouvements de caméra (src/tour/orbit.ts).
//
//   bouton gauche            tourner autour du sujet           Maj + flèches
//   bouton droit             déplacer la vue                   Ctrl + flèches
//   bouton du milieu, Maj +  tourner la tête                   Ctrl + Maj + flèches
//   molette                  approcher, reculer                + et -
import type { OrbitInput } from '../tour/index.ts';

/** Radians par pixel glissé autour du sujet, et par hauteur d'image en tournant la tête ; zoom (logarithme de la distance) par pixel de molette. */
const DRAG = 0.005, HEAD = 1.7, WHEEL = 0.0016;
/** Au clavier, par seconde : radians, hauteurs d'image, zoom. */
const KEY_TURN = 0.9, KEY_PAN = 0.7, KEY_ZOOM = 1.3;
/** Un cran de molette compte au plus pour tant de pixels ; hauteur d'une ligne et d'une page, pour les souris qui comptent ainsi. */
const NOTCH = 150, LINE = 33, PAGE = 400;

type Gesture = 'orbit' | 'pan' | 'look';
const ARROWS: Readonly<Record<string, readonly [x: number, y: number]>> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const ZOOMS: Readonly<Record<string, number>> = { '+': -1, '=': -1, '-': 1, '−': 1, '_': 1 };

export interface ViewControls {
  /** Geste depuis le dernier appel, `seconds` secondes plus tôt ; remis à zéro. Toujours le même objet. */
  read(seconds: number): Required<OrbitInput>;
  /** Le dernier appui a servi à déplacer la caméra : ce n'est pas un clic. */
  readonly dragged: boolean;
  dispose(): void;
}

/** `slack` : glissement en deçà duquel un appui reste un clic, en pixels. `enabled` : faux quand la caméra est à d'autres commandes. */
export function createViewControls(surface: HTMLElement, slack: number, enabled: () => boolean): ViewControls {
  const stop = new AbortController(), { signal } = stop, pointers = new Map<number, [number, number]>(), held = new Map<string, readonly [Gesture | 'zoom', number, number]>();
  const sum = { yaw: 0, pitch: 0, zoom: 0, panX: 0, panY: 0, lookYaw: 0, lookPitch: 0 }, out = { ...sum };
  let gesture: Gesture = 'orbit', dragged = false, spread = 0, middle: [number, number] = [0, 0];
  const pair = (): void => { const [a, b] = [...pointers.values()]; spread = Math.hypot(a[0] - b[0], a[1] - b[1]); middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const release = (): void => { pointers.clear(); held.clear(); };

  // Le bouton droit déplace la vue : pas de menu du navigateur sur l'image, ni de défilement automatique au bouton du milieu.
  surface.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
  surface.addEventListener('mousedown', (event) => { if (event.button === 1) event.preventDefault(); }, { signal });
  surface.addEventListener('pointerdown', (event) => {
    if (!enabled() || (event.pointerType === 'mouse' && event.button > 2)) return;
    if (pointers.size === 0) { dragged = false; gesture = event.button === 2 ? 'pan' : event.button === 1 || event.shiftKey ? 'look' : 'orbit'; }
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    surface.setPointerCapture(event.pointerId);
    if (pointers.size === 2) { dragged = true; pair(); }
  }, { signal });
  surface.addEventListener('pointermove', (event) => {
    const last = pointers.get(event.pointerId);
    if (!last || !enabled()) return;
    const dx = event.clientX - last[0], dy = event.clientY - last[1], height = Math.max(1, surface.clientHeight);
    // En deçà du jeu, rien ne bouge et l'appui reste un clic.
    if (!dragged && Math.hypot(dx, dy) < slack) return;
    last[0] = event.clientX; last[1] = event.clientY;
    if (pointers.size === 1) {
      if (dragged && gesture === 'orbit') { sum.yaw -= dx * DRAG; sum.pitch -= dy * DRAG; }
      if (dragged && gesture === 'pan') { sum.panX += dx / height; sum.panY += dy / height; }
      if (dragged && gesture === 'look') { sum.lookYaw += dx / height * HEAD; sum.lookPitch += dy / height * HEAD; }
      dragged = true;
    } else if (pointers.size === 2) {
      const before = spread, [x, y] = middle;
      pair();
      if (before > 0 && spread > 0) sum.zoom += Math.log(before / spread);
      sum.panX += (middle[0] - x) / height; sum.panY += (middle[1] - y) / height;
    }
  }, { signal });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) surface.addEventListener(type, (event) => { pointers.delete(event.pointerId); if (pointers.size === 2) pair(); }, { signal });
  surface.addEventListener('wheel', (event) => {
    if (!enabled()) return;
    event.preventDefault();
    const pixels = event.deltaY * (event.deltaMode === 1 ? LINE : event.deltaMode === 2 ? PAGE : 1);
    sum.zoom += Math.max(-NOTCH, Math.min(NOTCH, pixels)) * WHEEL;
  }, { signal, passive: false });

  window.addEventListener('keydown', (event) => {
    if (!enabled() || event.metaKey || event.altKey || (event.target instanceof Element && event.target.closest('input, select, textarea'))) return;
    const arrow = event.shiftKey || event.ctrlKey ? ARROWS[event.code] : undefined, nearer = event.ctrlKey ? undefined : ZOOMS[event.key];
    if (!arrow && !nearer) return;
    held.set(event.code, arrow ? [event.ctrlKey ? event.shiftKey ? 'look' : 'pan' : 'orbit', arrow[0], arrow[1]] : ['zoom', nearer ?? 0, 0]); event.preventDefault();
  }, { signal });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    if (event.key === 'Shift' || event.key === 'Control') for (const code of Object.keys(ARROWS)) held.delete(code);
  }, { signal });
  window.addEventListener('blur', release, { signal });

  return {
    get dragged() { return dragged; },
    read(seconds) {
      for (const [kind, x, y] of held.values()) {
        if (kind === 'zoom') sum.zoom += x * KEY_ZOOM * seconds;
        else if (kind === 'orbit') { sum.yaw += x * KEY_TURN * seconds; sum.pitch += y * KEY_TURN * seconds; } else if (kind === 'pan') { sum.panX -= x * KEY_PAN * seconds; sum.panY -= y * KEY_PAN * seconds; } else { sum.lookYaw -= x * KEY_TURN * seconds; sum.lookPitch -= y * KEY_TURN * seconds; }
      }
      Object.assign(out, sum);
      sum.yaw = sum.pitch = sum.zoom = sum.panX = sum.panY = sum.lookYaw = sum.lookPitch = 0;
      return out;
    },
    dispose: () => stop.abort(),
  };
}
