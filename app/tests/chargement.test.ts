// Écran de chargement : avancement et textes. Dans le navigateur, la barre est contrôlée par outils/mesurer-chargement.mjs.
import { expect, it } from 'vitest';
import { LOADING_STAGES, overall, trackLoading, type LoadingStage } from '../src/app/loading.ts';
import { dataset } from './outils.ts';

const stages = Object.keys(LOADING_STAGES) as LoadingStage[];

it('avance d\'une étape à l\'autre, sans reculer, de 0 à 1', () => {
  const seen: number[] = [], progress = trackLoading((share) => seen.push(share));
  for (const stage of stages) for (const share of [0, 0.5, 0.2, 1]) progress(stage, share);
  expect(seen[0]).toBe(0);
  expect(seen.at(-1)).toBeCloseTo(1, 12);
  for (let k = 1; k < seen.length; k++) expect(seen[k]).toBeGreaterThanOrEqual(seen[k - 1]);
  stages.slice(1).forEach((stage, k) => expect(overall(stage, 0)).toBeCloseTo(overall(stages[k], 1), 12));
});
it('dit ce qui se prépare, dans les deux langues', () => {
  for (const stage of stages) expect(dataset.content.interface[`chargement.${stage}`], stage).toMatchObject({ fr: expect.stringMatching(/…$/), en: expect.stringMatching(/…$/) });
});
