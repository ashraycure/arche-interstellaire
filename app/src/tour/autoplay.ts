// Lecture automatique du parcours : combien de temps rester sur une étape, quand passer à la suivante, ce qui suspend et ce qui arrête.
// Logique pure, sans page : l'habillage montre ce que dit `Autoplay` et appelle play, pause ou toggle, quelle que soit sa forme.
import type { Language, Step } from '../app/contracts.ts';

/** Cran de vitesse, pour les animations comme pour la lecture. */
export type Pace = 'slow' | 'normal' | 'fast';
export const PACES: readonly Pace[] = ['slow', 'normal', 'fast'];
/** contenu/lecture.yaml, compilé. */
export interface PlaybackSettings {
  readonly wordsPerMinute: number;
  /** Secondes ajoutées au temps de lecture, et attente la plus courte. */
  readonly margin: number; readonly minimum: number;
  readonly paces: Readonly<Record<Pace, number>>;
  /** Rythme de lecture : facteur sur les mots par minute. */
  readonly rhythms: Readonly<Record<Pace, number>>;
}

/** Mots d'un texte : ce que séparent des espaces, s'il s'y trouve une lettre ou un chiffre. « 25 000 » ou « 800 km/h » : un nombre compte une fois. */
export const countWords = (text: string): number =>
  text.replace(/(?<!\d)\d{1,3}(?:[\s\u00a0\u202f]\d{3})+(?!\d)/g, '0').split(/[\s\u00a0\u202f]+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
/** Attente, en secondes, sur un texte affiché, au rythme du visiteur. */
export const readingTime = (text: string, { wordsPerMinute, margin, minimum, rhythms }: PlaybackSettings, rhythm: Pace = 'normal'): number =>
  Math.max(minimum, countWords(text) / (wordsPerMinute * rhythms[rhythm]) * 60 + margin);
/** Attente sur une étape : son titre et son texte, dans la langue affichée. */
export const stepWait = (step: Step, language: Language, settings: PlaybackSettings, rhythm: Pace = 'normal'): number => readingTime(`${step.title[language]} ${step.text[language]}`, settings, rhythm);

/** Ce que l'habillage peut montrer. */
export interface PlaybackView {
  /** Étape dont parle le reste ; -1 au tout début. Une image peut montrer déjà la suivante. */
  readonly step: number;
  readonly playing: boolean;
  /** Le compte à rebours de l'étape est commencé. */
  readonly waiting: boolean;
  /** Il est suspendu le temps que le visiteur lise. */
  readonly held: boolean;
  /** Attente totale sur l'étape, et temps déjà passé, en secondes. */
  readonly wait: number; readonly spent: number;
  /** Part faite de l'étape, de 0 à 1, pour la frise : ne recule jamais tant qu'on y reste, et ne vaut 1 qu'à la fin. */
  readonly filled: number;
  /** Arrêtée à la dernière étape : relancer reprend au début. */
  readonly ended: boolean;
}
/** Où en est le parcours, à donner à chaque image. */
export interface Situation {
  readonly step: number;
  /** La caméra est posée à l'étape. */
  readonly arrived: boolean;
  /** Le visiteur est en train de lire : le temps ne compte pas. */
  readonly reading: boolean;
  /** Attente voulue sur cette étape, en secondes. */
  readonly wait: number;
}

export function createAutoplay(count: number, playing = true) {
  let step = -1, waiting = false, held = false, wait = 0, spent = 0, filled = 0, ended = false;
  const suspend = (): void => { waiting = false; held = false; };
  /** Le temps déjà passé sur l'étape reste acquis : la reprise continue d'où l'on en était. */
  const pause = (): void => { playing = false; suspend(); };
  const play = (): void => { playing = true; ended = false; };
  return {
    get step() { return step; }, get playing() { return playing; }, get waiting() { return waiting; }, get held() { return held; },
    get wait() { return wait; }, get spent() { return spent; }, get filled() { return filled; }, get ended() { return ended; },
    play, pause,
    toggle(): void { if (playing) pause(); else play(); },
    /** Avance de `seconds` secondes. Vrai quand il est temps d'aller à l'étape suivante : à l'appelant de la demander. */
    update(seconds: number, now: Situation): boolean {
      if (now.step !== step) { step = now.step; ended = false; spent = 0; filled = 0; suspend(); }
      if (!playing) return false;
      if (!now.arrived) { suspend(); return false; }
      // Arrivée au bout : rien ne suit, la lecture s'arrête d'elle-même.
      if (step >= count - 1) { pause(); ended = true; filled = 1; return false; }
      waiting = true; held = now.reading; wait = now.wait;
      if (held) return false;
      spent += seconds;
      // Un changement de langue ou de rythme allonge l'attente : la part faite attend alors d'être rattrapée.
      filled = Math.max(filled, Math.min(1, spent / wait));
      if (spent < wait) return false;
      suspend();
      return true;
    },
  } satisfies PlaybackView & Record<string, unknown>;
}
export type Autoplay = ReturnType<typeof createAutoplay>;
