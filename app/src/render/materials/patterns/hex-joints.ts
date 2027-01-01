// Surface faite de panneaux hexagonaux jointifs : les segments d'un grand miroir. uv dans l'unité des réglages.
import { hexGrid, lineCover } from './hex-grid.ts';
import { draw } from './light-noise.ts';
import { definePattern } from './pattern.ts';

interface HexJoints {
  /** Largeur d'un panneau entre côtés opposés, et du joint. */
  readonly width: number; readonly joint: number;
  /** Clarté du joint, en part de celle du panneau ; écart de clarté d'un panneau à l'autre. */
  readonly shade: number; readonly contrast: number;
}

export const hexJoints = definePattern<HexJoints>({
  type: 'hex-joints', label: 'segments',
  fields: { largeur: { name: 'width', kind: 'number' }, joint: { name: 'joint', kind: 'number' }, clarte_joint: { name: 'shade', kind: 'share' }, contraste: { name: 'contrast', kind: 'share' } },
  shade(v, { base }, { uv }, { width, joint, shade, contrast }) {
    const { add, div, fwidthLargest, mix, mul, sub } = v, q = div(uv, width), { edge, i, j } = hexGrid(v, q), soft = add(fwidthLargest(q), 1e-5);
    const tint = add(1, mul(sub(mul(draw(v, i, j), 2), 1), contrast));
    return { base: mul(base, mul(tint, mix(1, shade, lineCover(v, edge, joint / width / 2, soft)))) };
  },
  fault: { name: 'segments', spoil: (settings) => ({ ...settings, width: settings.width * 1.03 }) },
});
