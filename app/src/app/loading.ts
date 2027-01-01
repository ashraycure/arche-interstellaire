// Avancement du chargement, de l'ouverture de la page à la première image : étapes, poids, et rythme auquel le travail rend la main au
// navigateur. Logique pure ; l'affichage est dans src/ui/loading.ts. Chaque étape pose aussi un repère `performance.mark`, que lit
// outils/mesurer-chargement.mjs.

/** Étapes dans l'ordre, et leur durée relative : mesures, en millisecondes, à mi-chemin de WebGPU et de WebGL 2. À refaire si elles changent beaucoup. */
export const LOADING_STAGES = { donnees: 100, modele: 30, moteur: 400, pieces: 350, matieres: 450, programmes: 1700, voyage: 170, interface: 20 } as const;
export type LoadingStage = keyof typeof LOADING_STAGES;
/** `share` : part de l'étape déjà faite, de 0 à 1. */
export type Progress = (stage: LoadingStage, share: number) => void;

const NAMES = Object.keys(LOADING_STAGES) as LoadingStage[], TOTAL = Object.values(LOADING_STAGES).reduce((a, b) => a + b, 0);

/** Part du chargement déjà faite à ce point d'une étape. */
export const overall = (stage: LoadingStage, share: number): number => {
  const before = NAMES.slice(0, NAMES.indexOf(stage)).reduce((sum, name) => sum + LOADING_STAGES[name], 0);
  return (before + LOADING_STAGES[stage] * Math.min(1, Math.max(0, share))) / TOTAL;
};

/** Suit les étapes et rend une part qui ne recule jamais. */
export function trackLoading(show: (share: number, stage: LoadingStage) => void): Progress {
  let reached = -1, current: LoadingStage | null = null;
  return (stage, share) => {
    if (stage !== current) { current = stage; performance.mark(`arche:${stage}`); }
    reached = Math.max(reached, overall(stage, share));
    show(reached, stage);
  };
}

/** Temps de travail d'affilée au plus (ms) : au-delà, la page rend la main, pour que la barre se redessine et que les boutons répondent. */
const SLICE = 24;
/** À appeler souvent dans un long travail : ne s'arrête que lorsqu'il le faut. */
export function createBreather(): () => Promise<void> | null {
  let since = performance.now();
  return () => (performance.now() - since < SLICE ? null : new Promise((resolve) => { setTimeout(() => { since = performance.now(); resolve(); }, 0); }));
}
