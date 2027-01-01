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
import { BRIGHTEST, type Ark, type ExteriorValues, type Outside } from '../../model/index.ts';
import { abs, add, atan2, clamp, degrees, div, dot, length, lookup, max, min, mix, mul, parameter, product, split, sqrt, step, sub, sum, uniform, vec2, vec3, wrap, type Node } from './graph.ts';
import type { SharedValues } from './shared.ts';

/** Part de l'ambiante que garde une surface vue de biais. */
const GRAZING_AMBIENT = 0.45;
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
  /** Radiance renvoyée par un blanc sous la seule ambiante, RVB. Non calculée pour les contrôles de rendu, qui n'en veulent pas. */
  readonly ambient: () => Node;
}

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
  speed = 0;
  readonly settings: LightSettings['outside']['stars'];
  /** Table de la lueur de la corolle ; null si aucun programme ne la lit. */
  readonly table: RawTexture | null;
  /** Erreur sur la lueur, sur les ombres du Soleil et sur la place de l'arche : 1, sauf faute volontaire. */
  readonly glowError: number;
  readonly shadeError: number;
  readonly placeError: number;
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
    this.glowError = fault === 'lueur' ? 1.1 : 1; this.shadeError = fault === 'ombre-soleil' ? 1.03 : 1; this.placeError = fault === 'etoiles' ? 1.02 : 1; this.orderError = fault === 'ciel-devant';
    const { glow } = this.model;
    this.table = this.real ? new RawTexture(Uint16Array.from(glow.table(), ToHalfFloat), glow.columns, glow.rows, Constants.TEXTUREFORMAT_RGBA, scene, false, false, Constants.TEXTURE_BILINEAR_SAMPLINGMODE, Constants.TEXTURETYPE_HALF_FLOAT) : null;
    if (this.table) this.table.wrapU = this.table.wrapV = Constants.TEXTURE_CLAMP_ADDRESSMODE;
  }

  /** Change de parti. Le programme de la seule lumière d'appoint n'en connaît qu'un. */
  choose(scheme: string): void {
    if (!this.real && scheme !== this.scheme) throw new Error('changer de parti demande un afficheur ouvert sur les sources réelles');
    this.scheme = scheme;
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
export function exteriorLight(at: ExteriorPoint, light: LightSettings, shared: SharedValues, sheltered: boolean): ExteriorLight {
  const { outside } = shared, fill = new Vector3(...light.exteriorDirection).normalize();
  if (!outside?.real) return { direction: parameter('archeDirection', 'Vector3', fill), received: white('archeLight', light.exteriorIntensity), ambient: () => fillAmbient(at, light) };

  const { values } = outside, place = split(add(at.ray, uniform('archeFixedEye', 'Vector3', () => shared.fixedEye))), direction = uniform('archeDirection', 'Vector3', () => outside.direction);
  const x = place.x, across = max(length(vec2(place.y, place.z)), 1), shade = mix(1, sunShare(outside, x, place.y, place.z, direction, sheltered), uniform('archeSunlit', 'Float', () => values.sunlit));
  return {
    direction, received: mul(uniform('archeLight', 'Vector3', () => outside.received), shade),
    ambient: () => {
      const even = add(uniform('archeSky', 'Float', () => values.sky), mul(max(dot(at.normal, parameter('archeFill', 'Vector3', fill)), 0), uniform('archeSide', 'Float', () => values.side / Math.PI)));
      const white = mul(vec3(1, 1, 1), even), lit = sheltered ? white : add(mul(uniform('archeGlow', 'Vector3', () => outside.glow), corollaShare(outside, x, place.y, place.z, across, at.normal)), white);
      return add(min(lit, vec3(BRIGHTEST, BRIGHTEST, BRIGHTEST)), mul(fillAmbient(at, light), uniform('archeFillShare', 'Float', () => values.fill)));
    },
  };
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
  let share: Node | null = null;
  for (let k = 0; k < stern.length; k++) {
    const plane = mix(stern[k][0], bow[k][0], behind), radius = mul(mix(stern[k][1], bow[k][1], behind), shadeError), t = div(sub(plane, x), dx);
    const lit = sub(1, mul(edge(sub(radius, length(vec2(add(y, mul(t, d.y)), add(z, mul(t, d.z))))), blurAt(t)), step(1e-6, t)));
    share = share ? mul(share, lit) : lit;
  }
  if (discsOnly) return share!;
  const base = add(mul(sub(petals.x, x), petals.slope), petals.r), k = mul(d.x, petals.slope), raw = sub(add(mul(d.y, d.y), mul(d.z, d.z)), mul(k, k));
  const a = mix(raw, 1e-5, sub(1, step(1e-5, abs(raw)))), b = sum(mul(y, d.y), mul(z, d.z), mul(base, k)), c = sub(add(mul(y, y), mul(z, z)), mul(base, base));
  const disc = sub(mul(b, b), mul(a, c)), root = sqrt(max(disc, 0)), met = mul(step(0, disc), sub(1, behind));
  for (const sign of [-1, 1]) {
    const t = div(sub(mul(root, sign), b), a), back = sub(petals.x, add(x, mul(t, d.x))), hy = add(y, mul(t, d.y)), hz = add(z, mul(t, d.z)), blur = blurAt(t);
    const from = sub(wrap(add(degrees(atan2(hz, mul(hy, -1))), petals.pitch / 2 - petals.first), petals.pitch), petals.pitch / 2), radians = mul(from, Math.PI / 180);
    // Entre deux pétales l'angle est petit : tan x ≈ x + x³ / 3.
    const sideways = mul(abs(add(radians, div(product(radians, radians, radians), 3))), length(vec2(hy, hz))), half = mix(petals.inner, petals.outer, clamp(div(back, petals.length), 0, 1));
    share = mul(share!, sub(1, product(edge(back, blur), edge(sub(petals.length, back), blur), edge(sub(half, sideways), blur), step(SELF, t), met)));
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
