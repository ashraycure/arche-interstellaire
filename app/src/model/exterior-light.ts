// La lumière du dehors, d'un parti de lumiere.yaml à des valeurs prêtes pour le rendu : lumière d'appoint, Soleil et ombre de la corolle, ciel
// étoilé, lueur de la corolle, étoiles, et l'exposition de chacun. Référence de render/materials/exterior-light.ts. Groupe « ciel ».
// En unités de rendu : une radiance de 1 est celle d'un blanc mat en pleine lumière.
import type { ArkState, Materials, Vec3 } from '../app/contracts.ts';
import type { LightScheme, LightSettings, LightSource } from '../data/content.ts';
import type { Parameters } from '../data/parameters.ts';
import { CONSTANTS } from '../data/formula.ts';
import { UNITS } from '../data/units.ts';
import { clamp, DEG, dot, lerp, normalize, smoothstep } from './math.ts';
import { radial } from './frames.ts';
import { createCorollaGlow } from './corolla-glow.ts';
import type { Flip } from './flip.ts';
import type { Geometry } from './geometry.ts';
import { blackbodyColor, blackbodyLuminance, createSky } from './sky.ts';
import type { States } from './state.ts';

/** Éclat moyen de la corolle quand l'exposition se règle sur elle, en blancs : ce qu'elle éclaire reste alors lisible. */
const CORE = 4;
/** Radiance au-delà de laquelle tout est blanc de toute façon : garde les valeurs dans ce que l'image peut contenir. */
export const BRIGHTEST = 64;
/** Seconde constante du rayonnement (m·K) et longueurs d'onde des trois couleurs (m) ; état des moteurs sous lequel plus rien ne luit. Redit du motif des moteurs, patterns/glow.ts. */
const RADIATION = 0.014387769, WAVELENGTHS = [610e-9, 550e-9, 465e-9] as const, LAST_GLOW = 0.05;
/** Parti que demande la variable d'état `nakedEye`. */
const NAKED_EYE = 'oeil_nu';
/** Part de l'ambiante d'appoint que garde une surface vue de biais. */
export const GRAZING_AMBIENT = 0.45;
/** Radiance de l'étoile dite « pleine ». */
const FULL_STAR = 0.9;
const SUN_RADIUS = 6.957e8 / UNITS['al'];
/** Flou le plus faible d'une ombre du Soleil, et distance sous laquelle une surface ne se fait pas d'ombre à elle-même, en mètres. */
const SHARPEST = 1, SELF = 50;

/** Ce qu'une surface renvoie, et de quelle façon. */
export interface Reflectance { readonly base: Vec3; readonly metalness: number; readonly roughness: number }
/** Rugosités entre lesquelles une surface cesse d'être un miroir : en deçà, elle montre ce qui est devant elle ; au-delà, la moyenne du ciel. */
export const MIRROR = [0.2, 0.6] as const;
/** Reflet d'un diélectrique vu de face. */
export const DIELECTRIC = 0.04;
/** Table du reflet d'un ciel uniforme : points selon l'angle du regard, puis selon la rugosité ; côté du tirage de chacun. */
export const SKY_TABLE = { columns: 32, rows: 16 } as const;
const DRAWS = 32, GRAZING = 0.02;
let reflections: Float32Array | null = null;
/**
 * Ce que les reflets d'une surface de microfacettes (GGX, comme pour la lumière dirigée) renvoient d'un ciel uniforme : facteur du reflet vu de
 * face, et constante. Quatre nombres par point, les deux derniers nuls. Ne dépend pas de l'arche.
 */
export function skyTable(): Float32Array {
  if (reflections) return reflections;
  const { columns, rows } = SKY_TABLE, table = reflections = new Float32Array(4 * columns * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const facing = Math.max(GRAZING, i / (columns - 1)), a2 = Math.max(j, 0.5) ** 4 / (rows - 1) ** 4, across = Math.sqrt(1 - facing * facing), side = (x: number): number => Math.sqrt(x * x * (1 - a2) + a2);
    let scale = 0, bias = 0;
    for (let m = 0; m < DRAWS; m++) for (let k = 0; k < DRAWS; k++) {
      const u = (m + 0.5) / DRAWS, c = Math.sqrt((1 - u) / (1 + (a2 - 1) * u)), vh = across * Math.sqrt(1 - c * c) * Math.cos(Math.PI * (k + 0.5) / DRAWS) + facing * c, nl = 2 * vh * c - facing;
      if (nl <= 0 || vh <= 0) continue;
      const kept = 2 * nl * vh / (c * (nl * side(facing) + facing * side(nl))), fresnel = (1 - vh) ** 5;
      scale += kept * (1 - fresnel); bias += kept * fresnel;
    }
    table[4 * (j * columns + i)] = scale / DRAWS ** 2; table[4 * (j * columns + i) + 1] = bias / DRAWS ** 2;
  }
  return table;
}
/** Part d'un ciel uniforme renvoyée par reflet : `scale` fois le reflet vu de face, plus `bias`. `facing` : cosinus entre la normale et le regard. */
export function skyReflection(roughness: number, facing: number): { scale: number; bias: number } {
  const { columns, rows } = SKY_TABLE, table = skyTable(), u = clamp(facing, 0, 1) * (columns - 1), v = clamp(roughness, 0, 1) * (rows - 1), i = Math.min(columns - 2, Math.floor(u)), j = Math.min(rows - 2, Math.floor(v));
  const at = (k: number): number => lerp(lerp(table[4 * (j * columns + i) + k], table[4 * (j * columns + i + 1) + k], u - i), lerp(table[4 * ((j + 1) * columns + i) + k], table[4 * ((j + 1) * columns + i + 1) + k], u - i), v - j);
  return { scale: at(0), bias: at(1) };
}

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
  /** Ce que l'exposition fait de l'éclat des moteurs, et des autres lueurs de la maquette : 1, tel que leur matière le donne. */
  engines: number; symbols: number;
  /** Radiance d'une étoile : par lux ; et par lux, pour un stéradian de pixel, comme sur une photo. Les deux s'ajoutent. */
  stars: number; photo: number;
  backdrop: number;
  /** Part de l'éclat que le jet ôte aux étoiles dans son axe. */
  veil: number;
}

/** Ce qui s'interpole d'un parti à l'autre ; `corolla` et `penumbra` n'en dépendent pas. */
const NUMBERS = ['sunlit', 'fill', 'side', 'sky', 'engines', 'symbols', 'stars', 'photo', 'backdrop'] as const, TRIPLES = ['direction', 'received', 'glow'] as const;

export function createOutside(p: Parameters, geometry: Geometry, flip: Flip, states: Pick<States, 'voyages'>, light: LightSettings, materials: Materials = {}) {
  const settings = light.outside, sky = createSky(p, states, settings), glow = createCorollaGlow(geometry, flip), { size } = geometry;
  const temperature = (settings.heatShare * p.number('moteur.puissance') / p.number('corolle.surface') / CONSTANTS['sigma']) ** 0.25;
  const coreLuminance = blackbodyLuminance(temperature), coreColor = blackbodyColor(temperature), appoint = normalize(light.exteriorDirection);
  /** Clarté des étoiles trop faibles pour être dessinées (cd/m²) : tout le ciel tant que le catalogue n'est pas lu. */
  let faint = settings.skyLuminance;

  const blank = (): ExteriorValues => ({ direction: [...appoint], received: [light.exteriorIntensity, light.exteriorIntensity, light.exteriorIntensity], sunlit: 0, penumbra: 0, fill: 1, side: 0, sky: 0, glow: [0, 0, 0], corolla: -1, engines: 1, symbols: 1, stars: 0, photo: 0, backdrop: 0, veil: 0 });
  const values = blank(), seen = blank();
  const schemeOf = (name: string): LightScheme => { const found = settings.schemes[name]; if (!found) throw new Error(`parti de lumière inconnu : ${name} (connus : ${Object.keys(settings.schemes).join(', ')})`); return found; };

  /** Lueur d'un moteur pendant qu'il chauffe ou refroidit, en part de son plein éclat : celle que montre la matière des moteurs, pour que ce qu'ils éclairent leur ressemble. */
  const heated = Object.values(materials).find((m) => m.followsEngines && m.pattern !== null && typeof m.pattern['hot'] === 'number')?.pattern ?? null;
  const [hot, cold, contrast] = heated ? [heated['hot'], heated['cold'], heated['contrast']].map(Number) : [temperature, temperature, 1];
  const warmth = (engines: number, k: number): number => {
    const cooling = 1 / (cold + (hot - cold) * engines) - 1 / hot, red = RADIATION / WAVELENGTHS[0];
    return Math.exp(-cooling * (RADIATION / WAVELENGTHS[k] - red + red * contrast)) * smoothstep(0, LAST_GLOW, engines);
  };

  /** Luminance qui sort blanche, pour une source : celle du parti, relevée si une source qui commande son exposition est plus forte. */
  function whiteFor({ adapts, apart }: LightScheme, written: number, own: LightSource | null, sunlight: number, engines: number): number {
    const follows = (source: LightSource): boolean => adapts.includes(source) && (!apart || source === own);
    const dim = Math.max(written, follows('sun') ? sunlight / Math.PI : 0), bright = coreLuminance / CORE;
    // Entre corolle éteinte et allumée, l'œil s'accoutume par degrés égaux de clarté perçue, et non d'un coup.
    return follows('corolla') && bright > dim ? dim * (bright / dim) ** smoothstep(0, 1, engines) : dim;
  }
  function compute(name: string, { date, destination, engines, flip: flipped }: ArkState, v: ExteriorValues): void {
    const scheme = schemeOf(name), sun = sky.sunAt(date, destination);
    const white = (written: number, own: LightSource | null = null): number => whiteFor(scheme, written, own, sun.illuminance, engines);
    v.corolla = flipped < 0.5 ? -1 : 1;
    v.fill = scheme.fill; v.sunlit = scheme.sun === null ? 0 : 1; v.side = v.sunlit ? scheme.fill * light.exteriorIntensity : 0;
    v.penumbra = 2 * SUN_RADIUS / sun.distance;
    const strength = scheme.sun === null ? light.exteriorIntensity * scheme.fill : Math.min(BRIGHTEST, sun.illuminance / white(scheme.sun, 'sun'));
    for (let k = 0; k < 3; k++) { v.direction[k] = scheme.sun === null ? appoint[k] : sun.direction[k]; v.received[k] = strength; }
    v.sky = scheme.sky === null ? 0 : settings.skyLuminance / white(scheme.sky);
    // Exposition réglée sur la corolle : sa matière porte déjà son éclat. Fixe : elle en sort d'autant plus claire, jusqu'au blanc brûlé.
    v.engines = scheme.corolla === null || scheme.adapts.includes('corolla') ? 1 : Math.min(BRIGHTEST, coreLuminance / scheme.corolla) / CORE;
    const core = scheme.corolla === null ? 0 : scheme.adapts.includes('corolla') ? CORE : Math.min(1e6, coreLuminance / scheme.corolla);
    for (let k = 0; k < 3; k++) v.glow[k] = core * coreColor[k] * warmth(engines, k);
    v.symbols = scheme.symbols ? 1 : 0;
    const plain = scheme.sky ?? 1, dimmed = plain / white(plain);
    v.photo = scheme.fullStar === null ? 1 / white(plain) : 0;
    v.stars = scheme.fullStar === null ? 0 : FULL_STAR / sky.illuminanceOf(scheme.fullStar) * dimmed;
    v.backdrop = scheme.sky === null ? 0 : Math.min(BRIGHTEST, scheme.backdrop * faint / white(scheme.sky));
    v.veil = engines * (1 - settings.jet.kept);
  }
  /** Récrit `values` pour cet état. À appeler quand la date, la destination, les moteurs, la bascule ou `nakedEye` changent. */
  function update(name: string, state: ArkState): ExteriorValues {
    compute(name, state, values);
    const share = state.nakedEye;
    if (share <= 0 || name === NAKED_EYE) return values;
    compute(NAKED_EYE, state, seen);
    for (let k = 0; k < NUMBERS.length; k++) { const key = NUMBERS[k]; values[key] = lerp(values[key], seen[key], share); }
    for (let k = 0; k < TRIPLES.length; k++) { const a = values[TRIPLES[k]], b = seen[TRIPLES[k]]; for (let c = 0; c < 3; c++) a[c] = lerp(a[c], b[c], share); }
    return values;
  }

  // ─── Ombre portée par l'arche devant le Soleil ────────────────────────────────────────────────────────────────
  // Ce qui la porte est rond autour de l'axe ou presque : le bord de la jupe, celui du corps, le cône du bouclier d'eau, et la corolle, tenue pour un cône percé des
  // vides entre ses pétales. Aucune carte d'ombres.
  const attach = flip.corolla(0), slope = Math.tan(size.petalAngle), pitch = 360 / size.petalCount, first = flip.petalLongitude(0);
  /** Disques pleins, d'arrière en avant : x et rayon. Corolle à la proue, il ne reste que le corps. */
  const discs = (side: number): readonly (readonly [number, number])[] => [side < 0 ? [size.skirtX, size.skirtRadius] : [-size.halfLength, size.radius], [size.halfLength, size.radius]];
  const petals = { x: attach.x, r: attach.r, slope, pitch, first, length: size.petalLength * Math.cos(size.petalAngle), inner: size.petalInner, outer: size.petalOuter };
  const skirt = { x: attach.x, r: size.corollaRadius, slope: (size.skirtRadius - size.corollaRadius) / (attach.x - size.skirtX) };
  const edge = (inside: number, blur: number): number => clamp(inside / blur + 0.5, 0, 1);
  /** Le cône du bouclier d'eau, sous les pétales : petit bout (x, r), grand bout (x), pente. Tenu pour plein. */
  const cone = { x: size.coneX, r: size.coneRadius, end: attach.x, slope: (size.corollaRadius - size.coneRadius) / (attach.x - size.coneX) };
  /**
   * Part du Soleil que cache le cône du bouclier d'eau : on cherche, entre ses deux bouts, l'endroit où le rayon passe au plus près de lui, ou
   * le plus loin en lui. Le cône ne se fait pas d'ombre à lui-même, ni au pied des pétales, qui le touche.
   */
  function coneShade(point: Vec3, toward: Vec3, penumbra: number): number {
    const dx = Math.min(toward[0], -1e-4), radiusAt = (x: number): number => cone.r + cone.slope * (x - cone.x);
    const from = Math.max(SELF, (cone.end - point[0]) / dx), to = (cone.x - point[0]) / dx;
    if (to < from) return 0;
    const a = toward[1] ** 2 + toward[2] ** 2, b = point[1] * toward[1] + point[2] * toward[2], c = point[1] ** 2 + point[2] ** 2, k2 = (cone.slope * dx) ** 2, rest = a - k2;
    // Le rayon s'éloigne de l'axe plus lentement que le cône ne s'affine : il ne fait que s'en écarter, et le plus près est au départ.
    const nearest = rest >= 1e-9 ? (-Math.sqrt(Math.max(0, k2 * (c * a - b * b) / Math.max(rest, 1e-9))) - b) / Math.max(a, 1e-9) : 0, t = Math.max(Math.min(nearest, to), from);
    const gap = Math.hypot(point[1] + t * toward[1], point[2] + t * toward[2]) - radiusAt(point[0] + t * dx);
    const own = point[0] >= cone.x && point[0] < cone.end ? clamp((Math.sqrt(c) - radiusAt(point[0])) / SELF, 0, 1) : 1;
    return edge(-gap, Math.max(SHARPEST, penumbra * t)) * own;
  }

  /** Part du Soleil qui atteint un point du référentiel fixe, de 0 à 1. `discsOnly` : sans les pétales, pour ce qui tient au corps, qu'ils n'ombrent jamais seuls. */
  function sunShare(point: Vec3, toward: Vec3, penumbra: number, side: 1 | -1 = -1, discsOnly = false): number {
    let share = 1;
    const at = (t: number): number => Math.hypot(point[1] + t * toward[1], point[2] + t * toward[2]), dx = Math.min(toward[0], -1e-4);
    // Le bord de la jupe n'ombre que ce qui est devant elle : le cône et les pétales sont de l'autre côté.
    const aft = side < 0 && Math.hypot(point[1], point[2]) < skirt.r + skirt.slope * (skirt.x - point[0]);
    for (const [rank, [x, r]] of discs(side).entries()) { const t = (x - point[0]) / dx; if (t > 0 && !(aft && rank === 0)) share *= 1 - edge(r - at(t), Math.max(SHARPEST, penumbra * t)); }
    if (side > 0 || discsOnly) return share;
    share *= 1 - coneShade(point, toward, penumbra);
    const base = petals.r + slope * (petals.x - point[0]), k = slope * toward[0];
    let a = toward[1] ** 2 + toward[2] ** 2 - k * k;
    if (Math.abs(a) < 1e-5) a = 1e-5;
    const b = point[1] * toward[1] + point[2] * toward[2] + base * k, c = point[1] ** 2 + point[2] ** 2 - base * base, root = Math.sqrt(Math.max(0, b * b - a * c));
    if (b * b < a * c) return share;
    for (const near of [(-b - root) / a, (-b + root) / a]) {
      // Le cône dit quel pétale le rayon rencontre ; la suite se calcule sur ce pétale, qui est plat : ses côtés sont plus loin de l'axe que
      // son milieu, et se feraient sinon de l'ombre à eux-mêmes.
      const sector = Math.round((Math.atan2(point[2] + near * toward[2], -point[1] - near * toward[1]) / DEG - first) / pitch) * pitch + first, [, uy, uz] = radial(sector);
      const closing = toward[1] * uy + toward[2] * uz + k, t = (base - point[1] * uy - point[2] * uz) / (Math.abs(closing) < 1e-5 ? 1e-5 : closing);
      if (near < 0 || t < SELF) continue;
      const back = petals.x - (point[0] + t * toward[0]), y = point[1] + t * toward[1], z = point[2] + t * toward[2], blur = Math.max(SHARPEST, penumbra * t), across = Math.abs(y * uz - z * uy);
      share *= 1 - edge(back, blur) * edge(petals.length - back, blur) * edge(lerp(petals.inner, petals.outer, clamp(back / petals.length, 0, 1)) - across, blur);
    }
    return share;
  }

  /** Part de l'éclat d'une étoile que laisse passer le jet, qui part vers l'arrière, ou vers l'avant quand la corolle est à la proue. */
  const jetVeil = (v: ExteriorValues, direction: Vec3): number => 1 - v.veil * smoothstep(Math.cos(settings.jet.edge * DEG), Math.cos(settings.jet.core * DEG), direction[0] * v.corolla);

  /**
   * Radiance renvoyée par une surface sous ce qui l'entoure, lumière dirigée non comprise : ciel, en diffus et en reflet, corolle, appoint.
   * Un miroir renvoie le ciel tel qu'il est montré, noir entre les étoiles si le parti le montre noir, et non sa clarté moyenne ; les étoiles
   * elles-mêmes n'y sont pas.
   */
  function surroundings(v: ExteriorValues, { base, metalness, roughness }: Reflectance, point: Vec3, normal: Vec3, view: Vec3): Vec3 {
    const facing = Math.max(0, dot(normal, view)), { scale, bias } = skyReflection(roughness, facing), sharp = 1 - smoothstep(MIRROR[0], MIRROR[1], roughness), mirror = metalness * sharp;
    const seen = lerp(v.sky, Math.min(v.backdrop, v.sky), sharp), glowing = glow.irradiance(point, normal, v.corolla < 0 ? -1 : 1), lamp = v.side / Math.PI * Math.max(0, dot(normal, appoint)) + v.fill * light.exteriorAmbient / Math.PI * lerp(GRAZING_AMBIENT, 1, facing);
    return base.map((c, k) => {
      const f0 = lerp(DIELECTRIC, c, metalness), diffuse = c * (1 - metalness) * (1 - DIELECTRIC * scale - bias);
      return v.sky * diffuse + seen * (f0 * scale + bias) + c * (Math.min(BRIGHTEST, v.glow[k] * glowing) + lamp * (1 - mirror));
    }) as unknown as Vec3;
  }
  return {
    sky, glow, values, update, sunShare, jetVeil, surroundings, temperature, coreLuminance, coreColor, appoint, petals, discs, cone, schemes: Object.keys(settings.schemes), warmth, skirt, jet: settings.jet,
    /** À appeler une fois le catalogue lu : ce qui y est dessiné ne compte plus dans la clarté du fond. */
    setFaint: (luminance: number): void => { faint = luminance; },
  };
}
export type Outside = ReturnType<typeof createOutside>;
