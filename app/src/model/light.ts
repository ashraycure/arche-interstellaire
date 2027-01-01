// Lumière du soleil intérieur et voile d'air : calculs de référence, à recopier dans les matériaux et à comparer au rendu.
import type { Vec3 } from '../app/contracts.ts';
import type { LightSettings } from '../data/content.ts';
import type { Geometry } from './geometry.ts';
import { clamp, dot, length, lerp, normalize, sub } from './math.ts';
import { toPolar } from './frames.ts';

export function createLight({ parameters, size, surfacePoint, toSurface, terrainAltitude }: Geometry, settings: LightSettings) {
  const profile = parameters.list<readonly [number, number]>('source_lumineuse.profil_eclairement'), floor = parameters.number('source_lumineuse.rendu_plancher');

  /** g(longitude) : profil de la documentation relié par des droites, puis relevé au plancher : plancher + (1 - plancher) × profil. */
  function gain(lon: number): number {
    const l = ((lon % 360) + 360) % 360;
    for (let i = 0; i + 1 < profile.length; i++) {
      const [a, va] = profile[i], [b, vb] = profile[i + 1];
      if (l >= a && l <= b) return lerp(floor, 1, lerp(va, vb, (l - a) / (b - a)));
    }
    return floor;
  }
  /** En un point du corps : direction unitaire VERS le point de la source le plus proche sur l'axe, distance, gain. */
  function at(point: Vec3): { direction: Vec3; distance: number; gain: number } {
    const offset = sub([clamp(point[0], -size.sourceHalf, size.sourceHalf), 0, 0], point);
    return { direction: normalize(offset), distance: length(offset), gain: gain(toPolar(point).lon) };
  }
  /** Éclairement de référence, en fraction de E0 : max(N·L, 0) × g(longitude). Repère du corps. */
  const irradiance = (point: Vec3, normal: Vec3): number => { const l = at(point); return Math.max(dot(normalize(normal), l.direction), 0) * l.gain; };

  /** Part du trajet caméra → point parcourue dans l'air : à l'intérieur du cylindre de l'océan. */
  function airDistance(camera: Vec3, point: Vec3): number {
    const d = sub(point, camera), total = length(d);
    const a = d[1] * d[1] + d[2] * d[2], b = camera[1] * d[1] + camera[2] * d[2], c = camera[1] * camera[1] + camera[2] * camera[2] - size.seaRadius ** 2;
    let t0 = 0, t1 = 1;
    if (a > 1e-12) {
      const disc = b * b - a * c;
      if (disc <= 0) return 0;
      const root = Math.sqrt(disc);
      t0 = Math.max(t0, (-b - root) / a); t1 = Math.min(t1, (-b + root) / a);
    } else if (c > 0) return 0;
    if (Math.abs(d[0]) > 1e-9) {
      const u = (-size.halfLength - camera[0]) / d[0], v = (size.halfLength - camera[0]) / d[0];
      t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    } else if (Math.abs(camera[0]) > size.halfLength) return 0;
    return Math.max(0, t1 - t0) * total;
  }
  /** Ce qui reste d'une couleur après ce trajet dans l'air : rouge, vert, bleu. */
  const transmittance = (meters: number): Vec3 => { const [r, g, b] = settings.airExtinction; return [Math.exp(-meters * r), Math.exp(-meters * g), Math.exp(-meters * b)]; };
  /** Couleur vue à travers l'air : couleur × T + voile × (1 - T), couleur par couleur. En linéaire, avant la courbe de tons. */
  const applyAir = (color: Vec3, meters: number): Vec3 => {
    const t = transmittance(meters), v = settings.airColor;
    return [lerp(v[0], color[0], t[0]), lerp(v[1], color[1], t[1]), lerp(v[2], color[2], t[2])];
  };

  /** Cadre de la carte d'ombres pour une caméra dans le corps : centre au sol sous elle, direction VERS la lumière. */
  function shadowFrame(camera: Vec3): { center: Vec3; direction: Vec3; up: Vec3; width: number; depth: number } {
    const s = toSurface(camera), x = clamp(s.x, -size.halfLength, size.halfLength), center = surfacePoint(s.lon, x, terrainAltitude(s.lon, x));
    return { center, direction: at(center).direction, up: [1, 0, 0], width: settings.shadowWidth, depth: settings.shadowDepth };
  }
  /** Points [longitude, gain] du profil relevé, longitudes de 0 à 360 : à passer au matériau tels quels. */
  const gainTable: readonly (readonly [number, number])[] = profile.filter(([lon]) => lon >= 0).map(([lon]) => [lon, lon === 360 ? gain(0) : gain(lon)]);

  return { settings, sourceHalf: size.sourceHalf, gain, gainTable, at, irradiance, airDistance, transmittance, applyAir, shadowFrame };
}
export type Light = ReturnType<typeof createLight>;
