// La lumière du dehors : d'où elle vient, ce qu'elle apporte, et l'ambiante qui l'accompagne. Seul endroit où elle se décide ; le matériau
// (arche.ts) s'en sert pour toute matière `exterieur`. Réglages : representation/lumiere.yaml. Référence des calculs : `ark.outside()`
// (src/model/exterior-light.ts). Groupe « ciel ».
//
// Deux programmes. Celui de la lumière d'appoint ne calcule qu'elle : c'est le défaut. Celui des sources réelles les contient toutes, appoint
// compris : on y passe d'un parti à l'autre par des valeurs, sans rien compiler.
import { Constants } from '@babylonjs/core/Engines/constants.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { ToHalfFloat } from '@babylonjs/core/Misc/textureTools.js';
import { RawTexture } from '@babylonjs/core/Materials/Textures/rawTexture.js';
import type { Scene } from '@babylonjs/core/scene.js';
import type { ArkState } from '../../app/contracts.ts';
import type { LightSettings } from '../../data/content.ts';
import { BRIGHTEST, DIELECTRIC, GRAZING_AMBIENT, MIRROR, SKY_TABLE, skyTable, type Ark, type ExteriorValues, type Outside, type Star } from '../../model/index.ts';
import { abs, add, atan2, clamp, cos, degrees, div, dot, floor, fwidth, length, lookup, max, min, mix, mul, parameter, product, sin, smoothstep, split, sqrt, step, sub, sum, uniform, vec2, vec3, type Node } from './graph.ts';
import type { SharedValues } from './shared.ts';

/** Parti qui ne demande que la lumière d'appoint. */
const FILL_ONLY = 'appoint';
/** Une ombre n'est jamais plus nette que cela, et une surface ne s'en fait pas à elle-même de plus près, en mètres. Redit du modèle. */
const SHARPEST = 1, SELF = 50;

/** Ce que la lumière peut lire, en chaque point. Directions unitaires, dans les axes du référentiel fixe. */
export interface ExteriorPoint {
  readonly normal: Node;
  /** Vers la caméra. */
  readonly view: Node;
  /** De la caméra au point (m) ; `shared.fixedEye` y ajoute la caméra. */
  readonly ray: Node;
  /** Le point dans le repère du corps (m). */
  readonly point: Node;
}
export interface ExteriorLight {
  /** Vers la lumière, unitaire. */
  readonly direction: Node;
  /** Éclairement reçu face à elle, RVB. */
  readonly received: Node;
  /** Radiance renvoyée sous tout ce qui n'est pas la lumière dirigée, RVB. Non calculée en blanc mat, pour les contrôles de rendu. */
  readonly ambient: (surface: ExteriorSurface) => Node;
}
/** Une surface : couleur, métal, et ce qui s'en déduit, diffus (`albedo`) et reflet vu de face (`f0`). */
export interface ExteriorSurface { readonly base: Node; readonly metalness: Node; readonly albedo: Node; readonly f0: Node; readonly roughness: Node }

/** Carte des étoiles pour les miroirs : hauteur, en points ; éclairement (lux) du blanc ; étendues d'un pixel, en points, entre lesquelles elles s'effacent. */
const STAR_MAP = 1024, STAR_RANGE = 1e-6, STAR_BLUR = [2, 6] as const;
const clamped = (texture: RawTexture): RawTexture => { texture.wrapU = texture.wrapV = Constants.TEXTURE_CLAMP_ADDRESSMODE; return texture; };

/** Le parti en cours et ses valeurs. Vit autant que l'afficheur ; `shared.outside` le donne aux matériaux et aux étoiles. */
export class OutsideLight {
  readonly model: Outside;
  /** Faux : programme de la seule lumière d'appoint. */
  readonly real: boolean;
  readonly values: ExteriorValues;
  readonly direction = new Vector3();
  readonly received = new Vector3();
  readonly glow = new Vector3();
  /** Place de l'arche depuis le Soleil (al), et vitesse (part de celle de la lumière) : pour les étoiles. */
  readonly ark = new Vector3();
  /** Pour lire une carte du ciel : les trois lignes de la matrice qui ramène une direction des axes de l'arche aux axes équatoriaux. */
  readonly equatorial = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)] as const;
  speed = 0;
  readonly settings: LightSettings['outside']['stars'];
  /** Table de la lueur de la corolle ; null si aucun programme ne la lit. */
  readonly table: RawTexture | null;
  /** Table du reflet d'un ciel uniforme, et carte des étoiles pour les miroirs ; null si aucun programme ne les lit. */
  readonly reflections: RawTexture | null;
  readonly stars: RawTexture | null;
  /** Erreur sur la lueur, sur les ombres du Soleil et sur la place de l'arche : 1, sauf faute volontaire. */
  readonly glowError: number;
  readonly shadeError: number;
  readonly placeError: number;
  readonly skyError: number;
  /** Faute volontaire : le ciel dessiné après les surfaces transparentes. */
  readonly orderError: boolean;
  private scheme: string;
  private readonly last = { scheme: '', date: NaN, destination: '', engines: NaN, flip: NaN, nakedEye: NaN };

  constructor(scene: Scene, ark: Ark, scheme: string | null, fault: string | null) {
    const { settings } = ark.light;
    this.model = ark.outside(); this.values = this.model.values;
    this.settings = settings.outside.stars;
    this.scheme = scheme ?? settings.outside.scheme;
    this.real = this.scheme !== FILL_ONLY;
    this.glowError = fault === 'lueur' ? 1.1 : 1; this.shadeError = fault === 'ombre-soleil' ? 1.03 : 1; this.placeError = fault === 'etoiles' ? 1.02 : 1; this.orderError = fault === 'ciel-devant'; this.skyError = fault === 'reflet' ? 1.2 : 1;
    const { glow } = this.model, { columns, rows } = SKY_TABLE, smooth = Constants.TEXTURE_BILINEAR_SAMPLINGMODE;
    const table = (data: Float32Array, width: number, height: number): RawTexture => clamped(new RawTexture(Uint16Array.from(data, ToHalfFloat), width, height, Constants.TEXTUREFORMAT_RGBA, scene, false, false, smooth, Constants.TEXTURETYPE_HALF_FLOAT));
    this.table = this.real ? table(glow.table(), glow.columns, glow.rows) : null;
    this.reflections = this.real ? table(skyTable(), columns, rows) : null;
    this.stars = this.real ? clamped(new RawTexture(new Uint8Array(2 * STAR_MAP ** 2), 2 * STAR_MAP, STAR_MAP, Constants.TEXTUREFORMAT_R, scene, false, false, smooth, Constants.TEXTURETYPE_UNSIGNED_BYTE)) : null;
  }

  /** Change de parti. Le programme de la seule lumière d'appoint n'en connaît qu'un. */
  choose(scheme: string): void {
    if (!this.real && scheme !== this.scheme) throw new Error('changer de parti demande un afficheur ouvert sur les sources réelles');
    this.scheme = scheme;
  }
  /** Dessine la carte des étoiles d'un voyage, telles qu'on les voit du Soleil, lui excepté : les plus proches n'y suivent pas l'arche. */
  mirrorStars(stars: readonly Star[]): void {
    if (!this.stars) return;
    const width = 2 * STAR_MAP, data = new Uint8Array(width * STAR_MAP);
    for (const { position: [x, y, z], flux } of stars) {
      const d2 = x * x + y * y + z * z, d = Math.sqrt(d2);
      if (!d) continue;
      const i = Math.floor((Math.atan2(y, x) / (2 * Math.PI) + 0.5) * width) % width, j = Math.min(STAR_MAP - 1, Math.floor((Math.asin(z / d) / Math.PI + 0.5) * STAR_MAP)), k = j * width + i;
      data[k] = Math.min(255, data[k] + 255 * flux / d2 / STAR_RANGE);
    }
    this.stars.update(data);
  }
  /** À appeler quand l'état a changé. Ne recalcule que si une des variables dont la lumière dépend a bougé. */
  update(state: ArkState): void {
    const { last, scheme, values } = this;
    if (last.scheme === scheme && last.date === state.date && last.destination === state.destination && last.engines === state.engines && last.flip === state.flip && last.nakedEye === state.nakedEye) return;
    last.scheme = scheme; last.date = state.date; last.destination = state.destination; last.engines = state.engines; last.flip = state.flip; last.nakedEye = state.nakedEye;
    this.model.update(scheme, state);
    this.direction.set(values.direction[0], values.direction[1], values.direction[2]);
    this.received.set(values.received[0], values.received[1], values.received[2]);
    const { sky } = this.model, [x, y, z] = sky.arkPosition(state.date, state.destination);
    this.ark.set(x * this.placeError, y, z); this.speed = sky.speedAt(state.date, state.destination);
    this.glow.set(values.glow[0], values.glow[1], values.glow[2]).scaleInPlace(this.glowError);
  }
}

const white = (id: string, level: number): Node => parameter(id, 'Vector3', new Vector3(level, level, level));
/** Le côté nuit n'aurait aucun relief : l'ambiante d'appoint faiblit quand la surface se présente de biais. */
const fillAmbient = ({ normal, view }: ExteriorPoint, light: LightSettings): Node => mul(white('archeAmbient', light.exteriorAmbient / Math.PI), mix(GRAZING_AMBIENT, 1, max(dot(normal, view), 0)));

/** `shared` : valeurs tenues à jour à chaque image, à lire par `uniform`. `sheltered` : voir `Recipe`, arche.ts. */
export function exteriorLight(at: ExteriorPoint, light: LightSettings, shared: SharedValues, sheltered: boolean, mirror: boolean): ExteriorLight {
  const { outside } = shared, fill = new Vector3(...light.exteriorDirection).normalize();
  if (!outside?.real) return { direction: parameter('archeDirection', 'Vector3', fill), received: white('archeLight', light.exteriorIntensity), ambient: ({ base }) => mul(fillAmbient(at, light), base) };

  const { values } = outside, place = split(add(at.ray, uniform('archeFixedEye', 'Vector3', () => shared.fixedEye))), direction = uniform('archeDirection', 'Vector3', () => outside.direction);
  const x = place.x, across = max(length(vec2(place.y, place.z)), 1), shade = mix(1, sunShare(outside, x, place.y, place.z, direction, sheltered), uniform('archeSunlit', 'Float', () => values.sunlit));
  return {
    direction, received: mul(uniform('archeLight', 'Vector3', () => outside.received), shade),
    ambient: ({ base, metalness, albedo, f0, roughness }) => {
      const facing = max(dot(at.normal, at.view), 0), { scale, bias } = skyReflection(outside, roughness, facing), sharp = sub(1, smoothstep(...MIRROR, roughness));
      const sky = uniform('archeSky', 'Float', () => values.sky), seen = mix(sky, uniform('archeSkySeen', 'Float', () => Math.min(values.backdrop, values.sky)), sharp);
      const lamp = add(mul(max(dot(at.normal, parameter('archeFill', 'Vector3', fill)), 0), uniform('archeSide', 'Float', () => values.side / Math.PI)), mul(split(fillAmbient(at, light)).x, uniform('archeFillShare', 'Float', () => values.fill)));
      let own = mul(vec3(1, 1, 1), mul(lamp, sub(1, mul(metalness, sharp))));
      if (!sheltered) own = add(own, min(mul(uniform('archeGlow', 'Vector3', () => outside.glow), corollaShare(outside, x, place.y, place.z, across, at.normal)), vec3(BRIGHTEST, BRIGHTEST, BRIGHTEST)));
      const diffuse = mul(albedo, mul(sky, sub(sub(1, mul(scale, DIELECTRIC)), bias))), mirrored = mul(add(mul(f0, scale), mul(vec3(1, 1, 1), bias)), add(mul(seen, uniform('archeSkyError', 'Float', () => outside.skyError)), mirror ? starsMirrored(outside, at.normal, at.view) : 0));
      return sum(mul(own, base), diffuse, mirrored);
    },
  };
}

/** Part d'un ciel uniforme que la surface renvoie par reflet : `skyReflection` du modèle. */
function skyReflection({ reflections }: OutsideLight, roughness: Node, facing: Node): { scale: Node; bias: Node } {
  const { columns, rows } = SKY_TABLE, at = (x: Node, count: number): Node => div(add(mul(clamp(x, 0, 1), count - 1), 0.5), count), cell = split(lookup('archeReflets', reflections!, vec2(at(facing, columns), at(roughness, rows))));
  return { scale: cell.x, bias: cell.y };
}
/**
 * Étoiles reflétées par un miroir : lues dans une carte du ciel, dans la direction du reflet. De loin, quand un pixel en couvre plusieurs points,
 * elles s'effacent avant de scintiller.
 */
function starsMirrored({ stars, values }: OutsideLight, normal: Node, view: Node): Node {
  const toward = sub(mul(normal, mul(dot(normal, view), 2)), view), { x, y, z } = split(toward), flat = max(length(vec2(x, y)), 1e-4);
  const u = add(div(atan2(y, x), 2 * Math.PI), 0.5), v = add(div(atan2(z, flat), Math.PI), 0.5), pixel = mul(max(fwidth(v), 0), stars!.getSize().height);
  return mul(mul(split(lookup('archeEtoiles', stars!, vec2(u, v))).x, sub(1, smoothstep(...STAR_BLUR, pixel))), uniform('archeStarsSeen', 'Float', () => values.stars * STAR_RANGE));
}

/** Lumière propre d'une matière du dehors, motif compris, selon l'exposition du parti. */
export function exteriorEmission(emission: Node, followsEngines: boolean, { outside }: SharedValues): Node {
  if (!outside?.real) return emission;
  const { values } = outside;
  return mul(emission, followsEngines ? uniform('archeCore', 'Float', () => values.engines) : uniform('archeSymbol', 'Float', () => values.symbols));
}

/** Part du Soleil qui atteint un point : `sunShare` du modèle. */
function sunShare({ values, model, shadeError }: OutsideLight, x: Node, y: Node, z: Node, direction: Node, discsOnly: boolean): Node {
  const d = split(direction), dx = min(d.x, -1e-4), penumbra = uniform('archePenumbra', 'Float', () => values.penumbra), stern = model.discs(-1), bow = model.discs(1), { petals } = model;
  const edge = (inside: Node, blur: Node): Node => clamp(add(div(inside, blur), 0.5), 0, 1), blurAt = (t: Node): Node => max(mul(penumbra, t), SHARPEST);
  const behind = step(0, uniform('archeCorolla', 'Float', () => values.corolla)); // 1 : corolle à la proue
  // Le bord de la jupe n'ombre que ce qui est devant elle.
  const ahead = discsOnly ? null : max(step(add(mul(sub(model.skirt.x, x), model.skirt.slope), model.skirt.r), length(vec2(y, z))), behind);
  let share: Node | null = null;
  for (let k = 0; k < stern.length; k++) {
    const plane = mix(stern[k][0], bow[k][0], behind), radius = mul(mix(stern[k][1], bow[k][1], behind), shadeError), t = div(sub(plane, x), dx);
    const lit = sub(1, mul(edge(sub(radius, length(vec2(add(y, mul(t, d.y)), add(z, mul(t, d.z))))), blurAt(t)), step(1e-6, t)));
    share = share ? mul(share, lit) : ahead ? mix(1, lit, ahead) : lit;
  }
  if (discsOnly) return share!;
  {
    // Le cône du bouclier d'eau : `coneShade` du modèle.
    const { cone } = model, radiusAt = (at: Node): Node => add(mul(sub(at, cone.x), cone.slope), cone.r);
    const from = max(div(sub(cone.end, x), dx), SELF), to = div(sub(cone.x, x), dx);
    const a = add(mul(d.y, d.y), mul(d.z, d.z)), b = add(mul(y, d.y), mul(z, d.z)), c = add(mul(y, y), mul(z, z)), slant = mul(dx, cone.slope), k2 = mul(slant, slant), rest = sub(a, k2);
    const nearest = mul(div(sub(mul(sqrt(max(div(mul(k2, sub(mul(c, a), mul(b, b))), max(rest, 1e-9)), 0)), -1), b), max(a, 1e-9)), step(1e-9, rest)), t = max(min(nearest, to), from);
    const gap = sub(length(vec2(add(y, mul(t, d.y)), add(z, mul(t, d.z)))), radiusAt(add(x, mul(t, dx))));
    const within = mul(step(cone.x, x), sub(1, step(cone.end, x))), own = mix(1, clamp(div(sub(sqrt(c), radiusAt(x)), SELF), 0, 1), within);
    share = mul(share!, sub(1, product(edge(mul(gap, -1), blurAt(t)), own, step(from, to), sub(1, behind))));
  }
  const base = add(mul(sub(petals.x, x), petals.slope), petals.r), k = mul(d.x, petals.slope), raw = sub(add(mul(d.y, d.y), mul(d.z, d.z)), mul(k, k));
  const a = mix(raw, 1e-5, sub(1, step(1e-5, abs(raw)))), b = sum(mul(y, d.y), mul(z, d.z), mul(base, k)), c = sub(add(mul(y, y), mul(z, z)), mul(base, base));
  const disc = sub(mul(b, b), mul(a, c)), root = sqrt(max(disc, 0)), met = mul(step(0, disc), sub(1, behind));
  for (const sign of [-1, 1]) {
    // Le cône dit quel pétale le rayon rencontre ; la suite se calcule sur ce pétale, qui est plat.
    const near = div(sub(mul(root, sign), b), a), rank = floor(add(div(sub(degrees(atan2(add(z, mul(near, d.z)), mul(add(y, mul(near, d.y)), -1))), petals.first), petals.pitch), 0.5));
    const sector = mul(add(mul(rank, petals.pitch), petals.first), Math.PI / 180), uy = mul(cos(sector), -1), uz = sin(sector), closing = sum(mul(d.y, uy), mul(d.z, uz), k);
    const t = div(sub(sub(base, mul(y, uy)), mul(z, uz)), mix(closing, 1e-5, sub(1, step(1e-5, abs(closing))))), back = sub(petals.x, add(x, mul(t, d.x))), blur = blurAt(t);
    const across = abs(sub(mul(add(y, mul(t, d.y)), uz), mul(add(z, mul(t, d.z)), uy))), half = mix(petals.inner, petals.outer, clamp(div(back, petals.length), 0, 1));
    share = mul(share!, sub(1, product(edge(back, blur), edge(sub(petals.length, back), blur), edge(sub(half, across), blur), step(SELF, t), step(0, near), met)));
  }
  return share!;
}

/** Éclairement reçu de la corolle, en part de celui de sa face : `irradiance` de corolla-glow.ts. */
function corollaShare({ values, model, table }: OutsideLight, x: Node, y: Node, z: Node, r: Node, normal: Node): Node {
  const { glow } = model, side = uniform('archeCorollaSide', 'Float', () => -values.corolla), n = split(normal), nx = mul(n.x, side), nr = div(add(mul(n.y, y), mul(n.z, z)), r);
  const behind = sub(glow.to, add(mul(x, side), mul(nx, glow.lift))), lifted = add(r, mul(nr, glow.lift));
  const low = mul(add(mul(behind, glow.coneSlope), glow.coneRoot), step(behind, glow.coneEnd)), high = add(mul(behind, glow.petalSlope), glow.root), outside = sub(1, step(lifted, high));
  // Rangée de la table, puis ses coordonnées : au centre des points, pour que le filtre ne mêle jamais les deux régions.
  const inner = mul(clamp(div(sub(lifted, low), sub(high, low)), 0, 1), glow.innerRows - 1), outer = add(mul(clamp(div(sub(lifted, high), glow.depth), 0, 1), glow.rows - glow.innerRows - 1), glow.innerRows);
  const u = div(add(mul(div(sub(glow.to - glow.from, max(behind, glow.nearest)), glow.to - glow.from - glow.nearest), glow.columns - 1), 0.5), glow.columns), v = div(add(mix(inner, outer, outside), 0.5), glow.rows);
  const cell = split(lookup('archeLueur', table!, vec2(u, v))), mean = max(length(vec2(cell.y, cell.z)), 1e-9), cos = div(add(mul(nx, cell.y), mul(nr, cell.z)), mean);
  const spread = clamp(sub(div(mul(mean, 2), max(cell.x, 1e-9)), 1), 0, 1), edge = max(sqrt(sub(1, mul(spread, spread))), 1e-3), over = max(add(cos, edge), 0), partial = div(mul(over, over), mul(edge, 4));
  const gate = mix(1, mul(clamp(mul(add(mul(nx, glow.back[0]), mul(nr, glow.back[1])), -2), 0, 1), step(lifted, add(mul(behind, glow.skirtSlope), glow.root))), outside);
  return product(mix(partial, cos, step(edge, cos)), mean, gate, step(1e-3, behind), step(behind, glow.to - glow.from), step(low, lifted));
}
