// Forme du bouclier de glace selon la masse restante : loi bouclier_carburant.loi_usure, recalculée.
import type { Parameters } from '../data/parameters.ts';
import { clamp } from './math.ts';

/** Glace restante : épaisseur devant le corps, et profondeur encore engagée dans le creux du fond. */
export interface IceShape { readonly thickness: number; readonly depth: number }

const BISECTIONS = 60;
const SLICES = 400;
/** Masses dont la forme est gardée en mémoire. */
const REMEMBERED = 8;

export function createIce(p: Parameters) {
  const mass = p.number('bouclier_carburant.masse'), base = p.number('bouclier_carburant.rayon_base');
  const front = p.number('bouclier_carburant.rayon_avant'), tip = p.number('bouclier_carburant.rayon_petit_bout');
  const outside = p.number('bouclier_carburant.longueur_exterieure'), inside = Math.min(p.number('bouclier_carburant.longueur_logee'), p.number('corps.profondeur_fond')); // pas plus longue que le creux où elle se loge
  const bore = p.number('bouclier_carburant.diametre_evidement') / 2, disc = p.number('bouclier_carburant.epaisseur_a2');

  /** Rayon de la face libre pour une épaisseur, et du petit bout pour une profondeur. */
  const frontRadius = (thickness: number): number => base - thickness * (base - front) / outside;
  const innerRadius = (depth: number): number => base - depth * (base - tip) / inside;
  const frustum = (length: number, end: number): number => Math.PI * length * ((base ** 2 + base * end + end ** 2) / 3 - bore ** 2);
  const outsideVolume = (thickness: number): number => frustum(thickness, frontRadius(thickness));
  const insideVolume = (depth: number): number => frustum(depth, innerRadius(depth));
  const density = mass / (outsideVolume(outside) + insideVolume(inside));

  /** Antécédent d'une fonction croissante, entre 0 et max. */
  const invert = (volume: (v: number) => number, target: number, max: number): number => {
    let lo = 0, hi = max;
    for (let k = 0; k < BISECTIONS; k++) { const mid = (lo + hi) / 2; if (volume(mid) < target) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  };
  /** La face avant recule d'abord jusqu'au disque, le creux se vide ensuite, le disque s'amincit enfin. */
  function solve(remaining: number): IceShape {
    const volume = clamp(remaining, 0, mass) / density, hollow = insideVolume(inside), plate = outsideVolume(disc);
    if (volume >= plate + hollow) return { thickness: invert(outsideVolume, volume - hollow, outside), depth: inside };
    if (volume >= plate) return { thickness: disc, depth: invert(insideVolume, volume - plate, inside) };
    return { thickness: volume > 0 ? invert(outsideVolume, volume, disc) : 0, depth: 0 };
  }
  // La même masse est demandée par quatre pièces et par les obstacles à chaque image de la fonte : on garde les dernières réponses.
  const solved = new Map<number, IceShape>();
  function shape(remaining: number): IceShape {
    const known = solved.get(remaining);
    if (known) return known;
    if (solved.size >= REMEMBERED) solved.delete(solved.keys().next().value!);
    const made = solve(remaining);
    solved.set(remaining, made);
    return made;
  }
  /** Masse d'un disque de cette épaisseur, creux vide. */
  const discMass = (thickness: number): number => density * outsideVolume(thickness);

  /** Distance du centre de masse de la glace au bord du corps, positive vers l'extérieur. Somme par tranches. */
  function centroid({ thickness, depth }: IceShape): number {
    let moment = 0, volume = 0;
    for (const [length, end, sign] of [[thickness, frontRadius(thickness), 1], [depth, innerRadius(depth), -1]] as const) {
      for (let k = 0; k < SLICES; k++) {
        const t = (k + 0.5) / SLICES, slice = length / SLICES * ((base + (end - base) * t) ** 2 - bore ** 2);
        volume += slice; moment += sign * slice * t * length;
      }
    }
    return volume ? moment / volume : 0;
  }
  return { mass, base, bore, outside, disc, frontRadius, innerRadius, shape, discMass, centroid };
}
export type Ice = ReturnType<typeof createIce>;
