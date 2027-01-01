// Filet de câbles croisés, en nappe transparente. uv en mètres. Un câble plus fin qu'un pixel n'en couvre que sa part.
import { definePattern } from './pattern.ts';

interface Net {
  /** Côté d'une maille et diamètre d'un câble (m). */
  readonly pitch: number; readonly width: number;
}
/** Étendues d'un pixel, en parts d'une maille, entre lesquelles le filet se fond en sa moyenne. */
const BLUR = [0.3, 0.8] as const;

export const net = definePattern<Net>({
  type: 'net', label: 'filet', transparent: true,
  fields: { maille: { name: 'pitch', kind: 'number' }, cable: { name: 'width', kind: 'number' } },
  shade({ abs, add, blurred, coordinates, div, fwidth, max, min, mix, mul, sub, wrap }, { opacity }, { uv }, { pitch, width }) {
    const [a, b] = coordinates(uv).map((s) => {
      const pixel = max(fwidth(s), 1e-4), away = abs(sub(wrap(add(s, pitch / 2), pitch), pitch / 2));
      const covered = min(max(div(sub(add(width / 2, mul(pixel, 0.5)), away), pixel), 0), min(1, div(width, pixel)));
      return sub(1, mix(covered, width / pitch, blurred(pixel, pitch, BLUR)));
    });
    return { opacity: mul(opacity, sub(1, mul(a, b))) };
  },
  fault: { name: 'filet', spoil: (settings) => ({ ...settings, width: settings.width * 1.5 }) },
});
