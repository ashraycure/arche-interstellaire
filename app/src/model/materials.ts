// Matières : réglages de representation/matieres.yaml, complétés des cotes de l'arche que leurs motifs emploient.
import type { Material, Materials, Pattern } from '../app/contracts.ts';
import type { MaterialSettings } from '../data/content.ts';
import type { Geometry } from './geometry.ts';
import { hexToLinear } from './math.ts';

export function createMaterials(settings: readonly MaterialSettings[], { parameters, size }: Geometry): Materials {
  const strand = parameters.number('toron.diametre');
  const complete = (pattern: MaterialSettings['pattern']): Pattern | null => {
    if (!pattern) return null;
    if (pattern.type === 'hexagons') return { type: 'hexagons', width: parameters.number('moteur.largeur_alveole'), opening: parameters.number('moteur.ouverture') };
    // Un nombre entier de torons : sur la longueur du corps, ou sur son tour pour que le motif s'y referme.
    const extent = pattern.axis === 'v' ? 2 * size.halfLength : 2 * Math.PI * size.radius;
    return { ...pattern, period: extent / Math.round(extent / strand) };
  };
  return Object.fromEntries(settings.map((m): [string, Material] => [m.id, { ...m, colorLinear: hexToLinear(m.color), pattern: complete(m.pattern) }]));
}
