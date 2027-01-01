// Confronte le contenu au modèle : vues résolues, présentation de chaque élément représenté, couverture de la nomenclature.
import { buildCoverage, convertFrame, createArk, toPolar } from '../../src/model/index.ts';

export async function buildInventory(dataset, errors) {
  let ark;
  try { ark = createArk(dataset); } catch (problem) { errors.push(`modèle : ${problem.message}`); return null; }
  const { content } = dataset;

  const checkView = (view, spec, where) => {
    try {
      const state = ark.resolveState(spec), pose = ark.resolveView(view, state);
      if (![...pose.position, ...pose.target, ...pose.up].every(Number.isFinite)) errors.push(`${where} : vue non finie`);
      else if (Math.hypot(...pose.position.map((v, k) => v - pose.target[k])) < 1e-3) errors.push(`${where} : position et cible confondues`);
      // Corps ouvert, on peut regarder la paroi depuis la place du secteur retiré.
      else if (ark.region(pose.position) === 'wall' && !ark.inOpening(toPolar(convertFrame(pose.position, pose.frame, 'body', state.rotation)).lon, state)) errors.push(`${where} : la caméra est dans l'épaisseur de la paroi`);
      return state;
    } catch (problem) { errors.push(`${where} : ${problem.message}`); return null; }
  };
  for (const step of content.steps) {
    const where = `parcours, ${step.id}`, state = checkView(step.view, step.state, where);
    if (state) for (const point of step.transition.through) { try { ark.resolvePoint(point, step.view.frame, state); } catch (problem) { errors.push(`${where} : ${problem.message}`); } }
  }
  for (const point of content.pointsOfInterest) checkView(point.view, point.state, `points, ${point.id}`);

  const { rows, faults } = buildCoverage(dataset.nomenclature, ark.parts, content.representation.absent);
  errors.push(...faults.map((f) => `couverture : ${f}`));
  for (const row of rows) if (row.coverage !== 'absent' && !content.elements[row.element]) errors.push(`contenu/elements : « ${row.element} » est représenté mais n'a ni nom ni présentation`);

  const number = (n) => Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' '), total = ark.count(ark.stateAt(0)), low = ark.count(ark.stateAt(0), 'bas');
  const count = (kind) => rows.filter((r) => r.coverage === kind).length, reasons = {};
  for (const row of rows) if (row.reason) reasons[row.reason] = (reasons[row.reason] ?? 0) + 1;
  return {
    coverage: rows,
    summary: `Modèle : ${total.parts} pièces, ${number(total.instances)} exemplaires, ${number(total.triangles)} triangles stockés, ${number(total.drawnTriangles)} dessinés (${number(low.drawnTriangles)} en qualité « bas »).\n`
      + `Couverture : ${count('piece')} éléments représentés, ${count('ensemble')} par leurs parties, ${count('absent')} non représentés (${Object.entries(reasons).map(([k, n]) => `${k} ${n}`).join(', ')}). Table : app/genere/couverture.json.`,
  };
}
