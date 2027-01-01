// Marges que l'habillage prend à l'écran, et leur glissement quand il se replie ou s'efface. Logique pure : l'image se recadre d'après elles.
import type { ChromeInsets, Seam } from '../app/contracts.ts';

export type Insets = { -readonly [K in keyof ChromeInsets]: number };
/** Cotes de l'habillage, lues une fois dans la feuille de style. */
export interface ChromeSize { readonly panel: number; readonly strip: number; readonly bar: number; /** Volet du détail, à droite. */ readonly reader: number }
export interface ChromeState { readonly collapsed: boolean; readonly clear: boolean; /** Le volet du détail est ouvert. */ readonly reading: boolean }
/** Durée du glissement, en secondes. */
const GLIDE = 0.4;

/** Marges voulues. */
export function insetsFor({ panel, strip, bar, reader }: ChromeSize, { collapsed, clear, reading }: ChromeState): Insets {
  if (clear) return { left: 0, top: 0, right: 0, bottom: 0 };
  return { left: collapsed ? strip : panel, top: 0, right: reading ? reader : 0, bottom: bar };
}

/** Fait glisser les marges ; `current` est toujours le même objet. */
export function createInsetGlide(first: Insets) {
  const current: Insets = { ...first };
  let from: Insets = { ...first }, to: Insets = { ...first }, time = GLIDE;
  const put = (t: number): void => { for (const side of ['left', 'top', 'right', 'bottom'] as const) current[side] = from[side] + (to[side] - from[side]) * t; };
  return {
    current: current as ChromeInsets,
    get target(): ChromeInsets { return to; },
    /** Nouvelles marges ; d'un coup si `still`. */
    aim(next: Insets, still = false): void {
      if (next.left === to.left && next.top === to.top && next.right === to.right && next.bottom === to.bottom) return;
      from = { ...current }; to = next; time = still ? GLIDE : 0;
      if (still) put(1);
    },
    /** Avance ; faux une fois arrivé. */
    update(seconds: number): boolean {
      if (time >= GLIDE) return false;
      time = Math.min(GLIDE, time + seconds);
      const t = time / GLIDE;
      put(t * t * (3 - 2 * t));
      return true;
    },
  };
}

/** Durées de la couture, en secondes : la bande qui paraît ou s'efface ; l'image qui sort du noir sous le panneau. */
const SEAM_FADE = 0.6, SEAM_LIFT = 1.1;
const ease = (t: number): number => t * t * (3 - 2 * t);

/**
 * Couture entre le ciel du panneau et l'image, pendant un trajet : dehors, l'arche s'efface au bord au lieu d'être coupée ; en entrant, la
 * partie que le panneau couvrait sort du noir au lieu d'apparaître d'un coup. Le rendu la dessine. `current` est toujours le même objet.
 */
export function createSeam() {
  const current = { edge: 0, under: 0 };
  let fade = 0, lift = 1;
  return {
    current: current as Seam,
    /** À chaque image : rien ne s'alloue. `travel` : un trajet est en cours ; `inside` : la caméra est dans l'arche ; `clear` : vue dégagée. */
    update(seconds: number, travel: boolean, inside: boolean, clear: boolean, still: boolean): void {
      const wanted = travel && !inside && !clear ? 1 : 0, lifting = travel && inside && !clear && !still;
      fade = still ? wanted : wanted > fade ? Math.min(1, fade + seconds / SEAM_FADE) : Math.max(0, fade - seconds / SEAM_FADE);
      // Le noir se lève une fois par trajet dans l'arche ; il ne revient qu'au suivant.
      lift = lifting ? Math.min(1, lift + seconds / SEAM_LIFT) : travel && inside ? 1 : 0;
      if (lifting) fade = 0;
      current.under = lifting ? 1 - ease(lift) : 0;
      current.edge = lifting ? current.under : ease(fade);
    },
  };
}
