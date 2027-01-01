// Toutes les vues de développement, réunies. Une vue de plus se met dans le fichier de son groupe, pas ici.
import { bodyViews } from './body.ts';
import { cutawayViews } from './cutaway.ts';
import { interiorViews } from './interior.ts';
import { linkViews } from './links.ts';
import { mastViews } from './mast.ts';
import { overviewViews } from './overview.ts';
import { propulsionViews } from './propulsion.ts';
import { shieldViews } from './shields.ts';
import { skyViews } from './sky.ts';
import type { CloseUp, DevView, ViewGroup } from './view.ts';

export * from './view.ts';

/** Groupe, sous le nom qu'emploient les outils → ses vues. */
export const VIEW_GROUPS: Readonly<Record<string, ViewGroup>> = {
  ensemble: overviewViews, corps: bodyViews, coupe: cutawayViews, liaisons: linkViews, propulsion: propulsionViews, mat: mastViews, boucliers: shieldViews, ciel: skyViews, 'monde-interieur': interiorViews,
};

function gather<T>(of: (group: ViewGroup) => Readonly<Record<string, T>>): Readonly<Record<string, T>> {
  const all: Record<string, T> = {};
  for (const [group, entries] of Object.entries(VIEW_GROUPS)) for (const [name, entry] of Object.entries(of(entries))) {
    if (Object.hasOwn(all, name)) throw new Error(`vue donnée deux fois : ${name} (groupe ${group})`);
    all[name] = entry;
  }
  return all;
}
export const DEV_VIEWS: Readonly<Record<string, DevView>> = gather((group) => group.views);
export const CLOSE_UPS: Readonly<Record<string, CloseUp>> = gather((group) => group.closeUps);
