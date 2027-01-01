// Page de développement du parcours et de l'interface, sans le rendu : dev-parcours.html, servie par « npm run dev ».
// Par défaut, l'afficheur factice ne dessine rien ; « ?esquisse=1 » trace une esquisse pour juger les cadrages.
import { loadDataset } from '../../data/index.ts';
import { createArk } from '../../model/index.ts';
import { createExperience } from '../experience.ts';
import { createFakeViewer } from '../fake-viewer.ts';
import { installHooks, reportFailure } from '../hooks.ts';
import { createSketchViewer } from './sketch-viewer.ts';

installHooks();
try {
  const root = document.querySelector<HTMLElement>('#app'), canvas = document.querySelector<HTMLCanvasElement>('#scene');
  if (!root || !canvas) throw new Error('page incomplète');
  const dataset = await loadDataset(), ark = createArk(dataset), sketch = new URLSearchParams(location.search).has('esquisse');
  const viewer = sketch ? createSketchViewer(ark, canvas) : createFakeViewer(ark);
  await createExperience({ ark, viewer, dataset, root });
} catch (problem) { reportFailure(problem); }
