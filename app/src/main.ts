// Point d'entrée : charge les données, construit l'arche, crée le rendu, et confie le tout à l'expérience (parcours, vol libre, interface).
//
// Adresse, pour l'essai et la mesure :
//   ?rendu=webgpu|webgl2        mode imposé, sans repli
//   ?qualite=bas|moyen|haut     niveau tenu, sans réglage automatique
//   ?banc=1                     rejoue le parcours et affiche une mesure ; en qualité « haut » si ?qualite manque
import type { QualityLevel } from './app/contracts.ts';
import { runBench } from './app/bench.ts';
import { createExperience } from './app/experience.ts';
import { installHooks, reportFailure } from './app/hooks.ts';
import { trackLoading } from './app/loading.ts';
import { loadDataset } from './data/index.ts';
import { createArk } from './model/index.ts';
import { createViewer, QualityTuner } from './render/index.ts';
import { createLoadingScreen, memory } from './ui/index.ts';

/** Niveau mesuré au premier lancement ; distinct du choix du visiteur, que l'interface garde elle-même. */
const MEASURED_KEY = 'arche.qualite-mesuree';

installHooks();
try {
  const root = document.querySelector<HTMLElement>('#app'), canvas = document.querySelector<HTMLCanvasElement>('#scene');
  if (!root || !canvas) throw new Error('page incomplète');
  const query = new URLSearchParams(location.search), bench = query.has('banc');
  const one = <T extends string>(name: string, values: readonly T[]): T | null => values.find((v) => v === query.get(name)) ?? null;
  const held = one<QualityLevel>('qualite', ['bas', 'moyen', 'haut']) ?? (bench ? 'haut' : null);

  const notice = createLoadingScreen(document.querySelector<HTMLElement>('#loading') ?? root), progress = trackLoading(notice.show);
  progress('donnees', 0);
  const dataset = await loadDataset();
  notice.setTexts(dataset.content.interface);
  progress('modele', 0);
  const ark = createArk(dataset);
  progress('moteur', 0);
  const viewer = await createViewer({ canvas, ark, mode: one('rendu', ['webgpu', 'webgl2']), quality: held ?? 'haut', lighting: one('lumiere', Object.keys(dataset.content.representation.light.outside.schemes)), onProgress: progress });
  const tuner = new QualityTuner(viewer, dataset.content.representation.quality, { get: () => memory.get(MEASURED_KEY), set: (level) => memory.set(MEASURED_KEY, level) });
  if (held) tuner.hold(held); else tuner.choose('auto');
  const { hooks } = await createExperience({
    ark, viewer, dataset, root,
    chooseQuality: (choice) => { if (!held) tuner.choose(choice); },
    onFrame: (interval, moving) => tuner.frame(interval, moving),
  });
  hooks.setQuality = (level) => tuner.hold(level); // les outils mesurent un niveau, pas le réglage automatique
  if (bench) await runBench(hooks, root, canvas);
} catch (problem) { reportFailure(problem); }
