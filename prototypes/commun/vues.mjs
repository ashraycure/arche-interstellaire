// Lit dans scene.json les vues fixes de chaque passage. Rend une liste vide tant que scene.json n'existe pas.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COMMON } from './catalogue.mjs';

export function passViews(pass) {
  const file = join(COMMON, 'scene.json');
  if (!existsSync(file)) return [];
  const group = pass.id.split('-')[0]; // vegetation-A, -B et -C partagent les vues du groupe « vegetation »
  return JSON.parse(readFileSync(file, 'utf8')).views.filter((view) => view.group === group).map(({ id, label }) => ({ id, name: label }));
}
