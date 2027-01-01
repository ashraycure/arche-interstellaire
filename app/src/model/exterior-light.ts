// La lumière du dehors, d'un parti de lumiere.yaml à des valeurs prêtes pour le rendu : lumière d'appoint, Soleil et ombre de la corolle, ciel
// étoilé, lueur de la corolle, étoiles, et l'exposition de chacun. Référence de render/materials/exterior-light.ts. Groupe « ciel ».
// En unités de rendu : une radiance de 1 est celle d'un blanc mat en pleine lumière.
import type { ArkState, Vec3 } from '../app/contracts.ts';
import type { LightScheme, LightSettings, LightSource } from '../data/content.ts';
import type { Parameters } from '../data/parameters.ts';
import { CONSTANTS } from '../data/formula.ts';
import { UNITS } from '../data/units.ts';
import { clamp, DEG, dot, lerp, normalize } from './math.ts';
import { createCorollaGlow } from './corolla-glow.ts';
import type { Flip } from './flip.ts';
import type { Geometry } from './geometry.ts';
import { blackbodyColor, blackbodyLuminance, createSky } from './sky.ts';
import type { States } from './state.ts';

/** Éclat donné à la corolle quand l'exposition se règle sur elle : quatre fois le blanc, comme dans la maquette. */
const CORE = 4;
/** Radiance au-delà de laquelle tout est blanc de toute façon : garde les valeurs dans ce que l'image peut contenir. */
export const BRIGHTEST = 64;
/** Radiance de l'étoile dite « pleine ». */
const FULL_STAR = 0.9;
const SUN_RADIUS = 6.957e8 / UNITS['al'];
/** Flou le plus faible d'une ombre du Soleil, et distance sous laquelle une surface ne se fait pas d'ombre à elle-même, en mètres. */
const SHARPEST = 1, SELF = 50;

/** Valeurs de la lumière du dehors à un moment. Un seul objet, récrit sur place : rien ne s'alloue pendant le voyage. */
export interface ExteriorValues {
  /** Lumière dirigée : vers elle, éclairement face à elle, et 1 si c'est le Soleil, que la corolle et le bouclier d'eau cachent. */
  readonly direction: [number, number, number]; readonly received: [number, number, number]; sunlit: number;
  /** Largeur du bord d'une ombre, par mètre de distance à ce qui la porte. */
  penumbra: number;
  /** Part de la lumière d'appoint : ambiante, et lumière dirigée quand le Soleil occupe sa place. */
  fill: number; side: number;
  /** Radiance d'un blanc sous le ciel étoilé, et sous une corolle qui l'éclairerait autant que sa propre face. */
  sky: number; readonly glow: [number, number, number];
  /** La corolle est à la poupe (-1) ou à la proue (1). */
  corolla: number;
  /** Radiance de la face des moteurs, au lieu du symbole de la maquette ; 0 si celui-ci reste. */
  engines: number;
  /** Radiance d'une étoile par lux ; en `photo`, par lux et par stéradian de pixel. */
  stars: number; photo: number;
  backdrop: number;
}

export function createOutside(p: Parameters, geometry: Geometry, flip: Flip, states: Pick<States, 'voyages'>, light: LightSettings) {
  const settings = light.outside, sky = createSky(p, states, settings), glow = createCorollaGlow(geometry, flip), { size } = geometry;
  const temperature = (settings.heatShare * p.number('moteur.puissance') / p.number('corolle.surface') / CONSTANTS['sigma']) ** 0.25;
  const coreLuminance = blackbodyLuminance(temperature), coreColor = blackbodyColor(temperature), appoint = normalize(light.exteriorDirection);
  /** Clarté des étoiles trop faibles pour être dessinées (cd/m²) : tout le ciel tant que le catalogue n'est pas lu. */
  let faint = settings.skyLuminance;

  const values: ExteriorValues = { direction: [...appoint], received: [light.exteriorIntensity, light.exteriorIntensity, light.exteriorIntensity], sunlit: 0, penumbra: 0, fill: 1, side: 0, sky: 0, glow: [0, 0, 0], corolla: -1, engines: 0, stars: 0, photo: 0, backdrop: 0 };
  const schemeOf = (name: string): LightScheme => { const found = settings.schemes[name]; if (!found) throw new Error(`parti de lumière inconnu : ${name} (connus : ${Object.keys(settings.schemes).join(', ')})`); return found; };

  /** Luminance qui sort blanche, pour une source : celle du parti, relevée si une source qui commande son exposition est plus forte. */
  function whiteFor({ adapts, apart }: LightScheme, written: number, own: LightSource | null, sunlight: number, core: number): number {
    const follows = (source: LightSource): boolean => adapts.includes(source) && (!apart || source === own);
    return Math.max(written, follows('sun') ? sunlight / Math.PI : 0, follows('corolla') ? core / CORE : 0);
  }
  /** Récrit `values` pour cet état. À appeler quand la date, la destination, les moteurs ou la bascule changent. */
  function update(name: string, { date, destination, engines, flip: flipped }: ArkState): ExteriorValues {
    const scheme = schemeOf(name), sun = sky.sunAt(date, destination), core = coreLuminance * engines, v = values;
    const white = (written: number, own: LightSource | null = null): number => whiteFor(scheme, written, own, sun.illuminance, core);
    v.corolla = flipped < 0.5 ? -1 : 1;
    v.fill = scheme.fill; v.sunlit = scheme.sun === null ? 0 : 1; v.side = v.sunlit ? scheme.fill * light.exteriorIntensity : 0;
    v.penumbra = 2 * SUN_RADIUS / sun.distance;
    const strength = scheme.sun === null ? light.exteriorIntensity * scheme.fill : Math.min(BRIGHTEST, sun.illuminance / white(scheme.sun, 'sun'));
    for (let k = 0; k < 3; k++) { v.direction[k] = scheme.sun === null ? appoint[k] : sun.direction[k]; v.received[k] = strength; }
    v.sky = scheme.sky === null ? 0 : settings.skyLuminance / white(scheme.sky);
    v.engines = scheme.corolla === null ? 0 : Math.min(BRIGHTEST, core / white(scheme.corolla, 'corolla'));
    for (let k = 0; k < 3; k++) v.glow[k] = scheme.corolla === null ? 0 : Math.min(1e6, core / white(scheme.corolla, 'corolla')) * coreColor[k];
    const plain = scheme.sky ?? 1, dimmed = plain / white(plain);
    v.photo = scheme.fullStar === null ? 1 : 0;
    v.stars = scheme.fullStar === null ? 1 / white(plain) : FULL_STAR / sky.illuminanceOf(scheme.fullStar) * dimmed;
    v.backdrop = scheme.sky === null ? 0 : Math.min(BRIGHTEST, scheme.backdrop * faint / white(scheme.sky));
    return v;
  }

  // ─── Ombre portée par l'arche devant le Soleil ────────────────────────────────────────────────────────────────
  // Ce qui la porte est rond autour de l'axe ou presque : le bord de la jupe, celui du corps, et la corolle, tenue pour un cône percé des
  // vides entre ses pétales. Aucune carte d'ombres.
  const attach = flip.corolla(0), slope = Math.tan(size.petalAngle), pitch = 360 / size.petalCount, first = flip.petalLongitude(0);
  /** Disques pleins, d'arrière en avant : x et rayon. Corolle à la proue, il ne reste que le corps. */
  const discs = (side: number): readonly (readonly [number, number])[] => [side < 0 ? [size.skirtX, size.skirtRadius] : [-size.halfLength, size.radius], [size.halfLength, size.radius]];
  const petals = { x: attach.x, r: attach.r, slope, pitch, first, length: size.petalLength * Math.cos(size.petalAngle), inner: size.petalInner, outer: size.petalOuter };
  const edge = (inside: number, blur: number): number => clamp(inside / blur + 0.5, 0, 1);

  /** Part du Soleil qui atteint un point du référentiel fixe, de 0 à 1. */
  function sunShare(point: Vec3, toward: Vec3, penumbra: number, side: 1 | -1 = -1): number {
    let share = 1;
    const at = (t: number): number => Math.hypot(point[1] + t * toward[1], point[2] + t * toward[2]), dx = Math.min(toward[0], -1e-4);
    for (const [x, r] of discs(side)) { const t = (x - point[0]) / dx; if (t > 0) share *= 1 - edge(r - at(t), Math.max(SHARPEST, penumbra * t)); }
    if (side > 0) return share;
    const base = petals.r + slope * (petals.x - point[0]), k = slope * toward[0];
    let a = toward[1] ** 2 + toward[2] ** 2 - k * k;
    if (Math.abs(a) < 1e-5) a = 1e-5;
    const b = point[1] * toward[1] + point[2] * toward[2] + base * k, c = point[1] ** 2 + point[2] ** 2 - base * base, root = Math.sqrt(Math.max(0, b * b - a * c));
    if (b * b < a * c) return share;
    for (const t of [(-b - root) / a, (-b + root) / a]) {
      if (t < SELF) continue;
      const back = petals.x - (point[0] + t * toward[0]), y = point[1] + t * toward[1], z = point[2] + t * toward[2], blur = Math.max(SHARPEST, penumbra * t);
      const from = ((Math.atan2(z, -y) / DEG - first + pitch / 2) % pitch + pitch) % pitch - pitch / 2, across = Math.abs(Math.tan(from * DEG)) * Math.hypot(y, z);
      share *= 1 - edge(back, blur) * edge(petals.length - back, blur) * edge(lerp(petals.inner, petals.outer, clamp(back / petals.length, 0, 1)) - across, blur);
    }
    return share;
  }

  /** Radiance d'un blanc mat au dehors, ambiante de biais de la maquette non comprise : la somme de ce que montre le parti. */
  function radiance(v: ExteriorValues, point: Vec3, normal: Vec3): Vec3 {
    const side = v.corolla < 0 ? -1 : 1, direct = Math.max(0, dot(normal, v.direction)) * (v.sunlit ? sunShare(point, v.direction, v.penumbra, side) : 1) / Math.PI, glowing = glow.irradiance(point, normal, side);
    const rest = v.sky + v.side / Math.PI * Math.max(0, dot(normal, appoint));
    return [0, 1, 2].map((k) => v.received[k] * direct + Math.min(BRIGHTEST, rest + v.glow[k] * glowing)) as unknown as Vec3;
  }
  return {
    sky, glow, values, update, sunShare, radiance, temperature, coreLuminance, coreColor, appoint, petals, discs, schemes: Object.keys(settings.schemes),
    /** À appeler une fois le catalogue lu : ce qui y est dessiné ne compte plus dans la clarté du fond. */
    setFaint: (luminance: number): void => { faint = luminance; },
  };
}
export type Outside = ReturnType<typeof createOutside>;
