// Groupe « corps » : bourrelets de la coque, de près (vrai relief) et sous le pixel ; caillebotis des passerelles.
import { bodyToFixed, normalize, polarPoint, radial } from '../../../src/model/index.ts';
import { ridgeLean } from '../../../src/render/materials/patterns/ridges.ts';
import { ark, gap, lambert, LIMIT, linear, poseAbove, report, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['coque-50m', 'coque-rasant', 'passerelle-dedans'];

export async function controler({ call, mode, fault }) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  // Onze points d'une période, comparés à la normale de l'arc de cercle ; corps tourné, lumière fixe. Loin d'un peigne et d'une passerelle.
  const { period, radius, hollow } = ark.materials.hull.pattern, rotation = 37, lon = 150 - rotation, pitch = ark.parameters.number('passerelle.espacement'), out = bodyToFixed(radial(lon), rotation);
  const first = Math.ceil((size.halfLength + 1000) / pitch) * pitch - size.halfLength, steps = Math.round((first + size.halfLength) / period), gaps = [], levels = [];
  for (let k = 0; k <= 10; k++) {
    const phase = 0.06 + 0.88 * k / 10, x = -size.halfLength + (steps + phase) * period, distance = 20;
    // Le pixel lu est centré un demi-pixel sous le milieu de l'image, soit vers la poupe.
    const across = (phase - 0.5) * period - distance * Math.tan(5 * Math.PI / 180) / 600, slope = -across / Math.sqrt(radius ** 2 - across ** 2), e = lambert(normalize([-slope, out[1], out[2]])) * (1 + 1.5 * hollow * (1 / 3 - (2 * across / period) ** 2));
    // Grain et craquelures inclinent la normale çà et là : médiane de soixante-deux pixels le long du bourrelet, à la même phase.
    const along = [];
    for (const aside of [-0.05, 0.05]) along.push(...await call('read', poseAbove(polarPoint(x, size.radius, lon + aside), radial(lon + aside), distance, 10), { rotation }, Array.from({ length: 31 }, (_, i) => [0.05 + 0.9 * i / 30, 0.5])));
    const measured = [0, 1, 2].map((c) => along.map((p) => p[c]).sort((a, b) => a - b)[31]);
    gaps.push(gap(measured, linear([e, e, e]))); levels.push(linear([e, e, e])[0]);
  }
  report(`bourrelets, onze points, corps à ${rotation}° (niveaux attendus de ${Math.min(...levels).toFixed(0)} à ${Math.max(...levels).toFixed(0)})`, Math.max(...gaps), LIMIT);

  // Sous le pixel : la normale moyenne penche vers l'œil de K tan θ. Regard incliné de 40° vers la proue, depuis 30 km.
  const tilt = 40 * Math.PI / 180, target = polarPoint(first, size.radius, lon), d = radial(lon), far = 30000;
  const position = [target[0] + far * Math.sin(tilt), ...[1, 2].map((a) => target[a] + d[a] * far * Math.cos(tilt))], lean = ridgeLean(period, radius) * Math.tan(tilt), e = lambert(normalize([lean, out[1], out[2]]));
  const [seen] = await call('read', { position, target, up: [1, 0, 0], fov: 10, frame: 'body' }, { rotation });
  // La marqueterie et les peignes changent la clarté de quelques pour cent autour de cette valeur.
  report('satiné des bourrelets sous le pixel', gap(seen, linear([e, e, e])), 3 * LIMIT, `, ${seen[0]} pour ${linear([e, e, e])[0].toFixed(0)}`);

  // Caillebotis : le plancher vu de la coque, sur fond de ciel noir, entre deux traverses. Part pleine d'un pas de lattes, d'après la lumière reçue.
  const grid = ark.materials.walkway.pattern, floor = size.radius + ark.parameters.number('passerelle.hauteur'), { anchors, count } = ark.parts.find((part) => part.id === 'walkways').placement(ark.stateAt(0));
  const around = Math.round(299 * Math.PI / 180 * size.radius / grid.bar) * grid.bar / size.radius * 180 / Math.PI, inner = radial(around).map((v) => -v), above = 1.5, rows = 600, fov = 30;
  const seenHeight = 2 * above * Math.tan(fov / 2 * Math.PI / 180), cover = Math.floor(seenHeight / grid.slat) * grid.slat / seenHeight, full = lambert(inner);
  const column = await call('read', poseAbove(polarPoint(anchors[3 * (count >> 2)], floor, around), inner, above, fov), {}, Array.from({ length: Math.round(rows * cover) }, (_, i) => [0.5, (1 - cover) / 2 + (i + 0.5) / rows]));
  const white = linear([full, full, full])[0], solid = column.filter((pixel) => pixel[0] > white / 2).length / column.length;
  report('caillebotis, part pleine entre deux traverses (%)', Math.abs(100 * solid - 100 * (1 - grid.gap / grid.slat)), 2, `, ${(100 * solid).toFixed(1)} pour ${(100 * (1 - grid.gap / grid.slat)).toFixed(1)}`);
  report('caillebotis, clarté d\'une latte', Math.abs(Math.max(...column.map((pixel) => pixel[0])) - white), LIMIT, `, ${white.toFixed(0)} attendus`);
}
