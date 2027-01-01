// Le matériau de l'application, écrit une seule fois en nœuds : lumière du soleil intérieur ou d'appoint, ombre reçue, voile d'air,
// secteur ouvert, bourrelets de la coque, alvéoles des moteurs, épaisseur minimale des câbles.
// Référence des calculs : `ark.light` du modèle. Contrôle chiffré : outils/controler-rendu.mjs.
import { NodeMaterial } from '@babylonjs/core/Materials/Node/nodeMaterial.js';
import { InstancesBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/instancesBlock.js';
import { VertexOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Vertex/vertexOutputBlock.js';
import { FragmentOutputBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/fragmentOutputBlock.js';
import { LightBlock } from '@babylonjs/core/Materials/Node/Blocks/Dual/lightBlock.js';
import { NodeMaterialBlockTargets } from '@babylonjs/core/Materials/Node/Enums/nodeMaterialBlockTargets.js';
import { ShadowDepthWrapper } from '@babylonjs/core/Materials/shadowDepthWrapper.js';
import { Material as EngineMaterial } from '@babylonjs/core/Materials/material.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import type { Scene } from '@babylonjs/core/scene.js';
import type { Pattern, Vec3 } from '../../app/contracts.ts';
import type { LightSettings } from '../../data/content.ts';
import {
  abs, add, atan2, attribute, clamp, cross, degrees, derivatives, discardBelow, div, dot, exp, fract, fwidth, length, max, min, mix, mul,
  normalize, parameter, product, sign, smoothstep, split, sqrt, step, sub, sum, system, transform, uniform, vec3, vec4, wrap, type Node,
} from './graph.ts';
import type { Gain, SharedValues } from './shared.ts';

/** Attributs d'exemplaire propres au projet : [r, g, b, opacité] et [rugosité, métal, émission, rayon réel d'un câble]. */
export const TINT = 'archeTint', SURFACE = 'archeSurface';
/** Ajouté au métal (de 0 à 1) d'un exemplaire pour le mettre en avant. */
export const MARK = 2;
/** #ff8a3d, en linéaire ; part de la couleur remplacée ; clarté de l'orange, de l'ombre à la pleine lumière ; opacité au moins donnée à une toile. */
const MARK_COLOR = [1, 0.2542, 0.0467] as const, MARK_SHARE = 0.85, MARK_DARK = 0.45, MARK_LIT = 0.55, MARK_OPACITY = 0.4;
/** Un câble garde au moins ce rayon à l'écran, en pixels. Il est dessiné d'un demi-pixel plus large, et son bord s'y fond : ni trait haché, ni scintillement. */
const MIN_CABLE_RADIUS = 0.75;
const CABLE_EDGE = 0.5;
/** Opacité du câble le plus fin. Entre les deux, elle suit la largeur réelle : le trait pâlit de loin, au lieu de grossir. */
const FAINTEST_CABLE = 0.5;
/** Part de lumière que renvoie encore l'ouverture d'un moteur éteint. */
const OPENING_ALBEDO = 0.06;

/** Un détail en bande s'efface entre ces deux étendues d'un pixel, en parts de sa largeur. */
const BAND_FADE = [0.35, 1.2] as const;
/** Part de l'ambiante du dehors que garde une surface vue de biais. */
const GRAZING_AMBIENT = 0.45;

/** Ce qui distingue deux programmes. Couleur, rugosité, métal et émission sont des attributs : elles ne multiplient pas les matériaux. */
export interface Recipe {
  readonly interior: boolean;
  readonly cut: boolean;
  readonly doubleSided: boolean;
  readonly blend: boolean;
  readonly thin: boolean;
  /** Largeur (m) d'un détail à effacer sous le pixel, ou null. */
  readonly band: number | null;
  readonly vertexColors: boolean;
  readonly shadows: boolean;
  readonly followsEngines: boolean;
  readonly pattern: Pattern | null;
  /** Mat parfait, sans ambiante : contrôles de rendu. */
  readonly plain: boolean;
  /** Silhouette seule : blanc uni, pour la mise en avant. */
  readonly mask?: boolean;
}

const pow5 = (x: Node): Node => { const x2 = mul(x, x); return product(x2, x2, x); };

/** Longitude en degrés depuis « from », dans [0, 360[. */
const longitude = (y: Node, z: Node, from: Node | number): Node => wrap(sub(degrees(atan2(z, mul(y, -1))), from), 360);

const gainAt = (lon: Node, { start, ramps }: Gain): Node =>
  ramps.reduce<Node | number>((total, r) => add(total, mul(clamp(mul(sub(lon, r.from), r.slope), 0, 1), r.rise)), start) as Node;

interface Surface { readonly albedo: Node; readonly f0: Node; readonly roughness: Node; readonly specular: number }
/** Diffus de Lambert et reflet GGX ; e : éclairement reçu face à la lumière ; specular : 0 pour un mat parfait. */
function reflect(n: Node, v: Node, l: Node, e: Node, { albedo, f0, roughness, specular }: Surface): Node {
  const nl = max(dot(n, l), 0);
  if (specular === 0) return mul(mul(e, nl), mul(albedo, 1 / Math.PI));
  const h = normalize(add(v, l)), nv = add(abs(dot(n, v)), 1e-5), nh = clamp(dot(n, h), 0, 1), vh = clamp(dot(v, h), 0, 1);
  const alpha = add(mul(roughness, roughness), 0.0005), a2 = mul(alpha, alpha), rest = sub(1, a2);
  const d = sub(1, product(nh, nh, rest)), side = (c: Node): Node => sqrt(add(product(c, c, rest), a2));
  const visibility = div(0.5, add(mul(nl, side(nv)), mul(nv, side(nl))));
  const fresnel = add(f0, mul(sub(vec3(1, 1, 1), f0), pow5(sub(1, vh))));
  const kept = sub(1, add(0.04, mul(0.96, pow5(sub(1, nh)))));
  const highlight = mul(div(a2, product(Math.PI, d, d)), visibility);
  return mul(mul(e, nl), add(mul(albedo, mul(kept, 1 / Math.PI)), mul(fresnel, highlight)));
}

/** Longueur du trajet dans le cylindre d'air, de la caméra au point. */
function airLength(eye: Node, ray: Node, radius: Node, halfLength: Node): Node {
  const o = split(eye), r = split(ray), planar = (p: typeof o, q: typeof o): Node => add(mul(p.y, q.y), mul(p.z, q.z));
  const a = max(planar(r, r), 1e-8), b = planar(o, r), c = sub(planar(o, o), mul(radius, radius));
  const disc = sub(mul(b, b), mul(a, c)), s = sqrt(max(disc, 0));
  const vx = mul(max(abs(r.x), 1e-5), sub(mul(step(0, r.x), 2), 1)); // garde le signe, jamais nul
  const xa = div(sub(mul(halfLength, -1), o.x), vx), xb = div(sub(halfLength, o.x), vx);
  const t0 = max(max(0, div(sub(mul(b, -1), s), a)), min(xa, xb)), t1 = min(min(1, div(sub(s, b), a)), max(xa, xb));
  return product(max(sub(t1, t0), 0), length(ray), step(0, disc));
}

/** Normale inclinée par des bourrelets en demi-ellipse, réguliers le long de s (m). */
function ridges(n: Node, ray: Node, s: Node, { period, height, fade }: Extract<Pattern, { type: 'ridges' }>): Node {
  const t = sub(mul(fract(div(s, period)), 2), 1), visible = sub(1, smoothstep(fade[0], fade[1], length(ray)));
  const p = derivatives(ray), q = derivatives(s), footprint = add(abs(q.dx), abs(q.dy));
  // Vus de biais, les bourrelets passent sous le pixel bien avant la distance d'estompage : ils s'effacent alors, au lieu de moirer.
  const resolved = sub(1, smoothstep(0.2 * period, 0.6 * period, footprint));
  const slope = product(div(mul(t, -height), sqrt(max(sub(1, mul(t, t)), 0.04))), 2 / period, visible, resolved), r1 = cross(p.dy, n), r2 = cross(n, p.dx), det = dot(p.dx, r1);
  const gradient = mul(add(mul(r1, q.dx), mul(r2, q.dy)), mul(sign(det), slope));
  return normalize(sub(mul(n, abs(det)), gradient));
}

/** Part d'un pixel couverte par l'ouverture d'un moteur : pavage hexagonal, filtré à la taille du pixel. */
function hexagons(uv: Node, { width, opening }: Extract<Pattern, { type: 'hexagons' }>): Node {
  const q = split(div(uv, width)), root3 = Math.sqrt(3);
  const centered = (shift: number): { x: Node; y: Node; square: Node } => {
    const x = sub(wrap(sub(q.x, shift / 2), 1), 0.5), y = sub(wrap(sub(q.y, shift * root3 / 2), root3), root3 / 2);
    return { x: abs(x), y: abs(y), square: add(mul(x, x), mul(y, y)) };
  };
  const a = centered(0), b = centered(1), nearer = step(a.square, b.square); // 1 si a est le centre le plus proche
  const x = mix(b.x, a.x, nearer), y = mix(b.y, a.y, nearer);
  const edge = mul(max(x, add(mul(x, 0.5), mul(y, root3 / 2))), width * 2);
  const size = split(fwidth(uv)), soft = add(max(size.x, size.y), 1e-3);
  const coverage = sub(1, smoothstep(sub(opening, soft), add(opening, soft), edge));
  return mix(coverage, (opening / width) ** 2, smoothstep(0.25 * width, width, soft));
}

/** Opacité d'un câble en ce point : bord fondu sur un pixel, et trait d'autant plus pâle que le câble réel est plus fin que son trait. `radius` : rayon réel, en pixels. */
function cableCoverage(n: Node, view: Node, axis: Node, radius: Node): Node {
  const sideways = sub(view, mul(axis, dot(view, axis))), facing = div(abs(dot(n, sideways)), max(length(sideways), 1e-4));
  // Les deux bouts, plats, n'ont pas de bord à fondre.
  const c = clamp(max(facing, step(0.7, abs(dot(n, axis)))), 0, 1), fromEdge = sub(1, sqrt(sub(1, mul(c, c))));
  const edge = clamp(mul(fromEdge, add(max(radius, MIN_CABLE_RADIUS), CABLE_EDGE)), 0, 1);
  return mul(edge, mix(FAINTEST_CABLE, 1, clamp(div(radius, MIN_CABLE_RADIUS), 0, 1)));
}

export function createArcheMaterial(name: string, scene: Scene, recipe: Recipe, shared: SharedValues, light: LightSettings, sourceHalf: number): NodeMaterial {
  NodeMaterial.UseNativeShaderLanguageOfEngine = true; // sinon : GLSL traduit en WebGPU, par une bibliothèque téléchargée
  const material = new NodeMaterial(name, scene), { interior, plain } = recipe;
  const constant3 = (id: string, values: Vec3, k = 1): Node => parameter(id, 'Vector3', new Vector3(values[0] * k, values[1] * k, values[2] * k));

  const cablePixel = (): Node => uniform('archePixel', 'Float', () => shared.cablePixel);

  // ─── Sommets. Toute position est relative à la caméra : le moteur a déjà retiré celle-ci, en double précision. ───
  const placed = new InstancesBlock('instances').output, surface = split(attribute(SURFACE, 'Vector4')), tint = split(attribute(TINT, 'Vector4'));
  // Échelles inégales : seuls des cubes et des cylindres droits en ont, et leurs normales suivent les axes de l'échelle.
  const normal4 = transform(placed, attribute('normal'), true).output;
  let ray4 = transform(placed, attribute('position')).output;
  if (recipe.thin) {
    const ray = split(ray4).xyzOut, outward = normalize(split(normal4).xyzOut), pixel = mul(length(ray), cablePixel());
    const thickened = add(ray, mul(outward, sub(add(max(surface.w, mul(pixel, MIN_CABLE_RADIUS)), mul(pixel, CABLE_EDGE)), surface.w)));
    ray4 = vec4(thickened, 1);
  }
  // Le maillage d'un câble est le long de son axe X.
  const cableAxis = recipe.thin ? normalize(transform(placed, vec3(1, 0, 0), true).xyz) : null;
  const output = new VertexOutputBlock('sommet');
  transform(system('viewProjection', 'ViewProjection'), ray4).output.connectTo(output.vector);
  material.addOutputNode(output);

  // ─── Fragments ───
  const body = uniform('archeBody', 'Matrix', () => shared.body), point = transform(body, ray4).xyz, place = split(point), ray = split(ray4).xyzOut;
  if (recipe.cut) {
    const from = uniform('archeSectorFrom', 'Float', () => shared.sectorFrom), width = uniform('archeSectorWidth', 'Float', () => shared.sectorWidth);
    material.addOutputNode(discardBelow(longitude(place.y, place.z, from), width));
  }
  if (recipe.mask) {
    const fragment = new FragmentOutputBlock('fragment');
    vec3(1, 1, 1).connectTo(fragment.rgb);
    material.addOutputNode(fragment);
    material.sideOrientation = EngineMaterial.CounterClockWiseSideOrientation;
    material.backFaceCulling = false;
    material.build();
    return material;
  }
  const view = mul(normalize(ray), -1);
  let n = normalize(split(normal4).xyzOut);
  if (recipe.doubleSided) n = mul(n, sub(mul(step(0, dot(n, view)), 2), 1));
  const color = recipe.vertexColors ? mul(tint.xyzOut, split(attribute('color')).xyzOut) : tint.xyzOut;
  let base = color, emission = mul(color, surface.z);
  if (recipe.followsEngines) emission = mul(emission, uniform('archeEngines', 'Float', () => shared.engines));
  if (recipe.pattern) {
    const uv = attribute('uv');
    if (recipe.pattern.type === 'ridges') n = ridges(n, ray, recipe.pattern.axis === 'u' ? split(uv).x : split(uv).y, recipe.pattern);
    else {
      const coverage = hexagons(uv, recipe.pattern);
      emission = mul(emission, coverage);
      base = mul(base, mix(1, OPENING_ALBEDO, coverage));
    }
  }
  // Seuil à mi-chemin : la valeur, interpolée d'un sommet à l'autre, n'est pas toujours exacte.
  const marked = step((1 + MARK) / 2, surface.y), metalness = sub(surface.y, mul(marked, MARK)), reflection: Surface = {
    albedo: mul(base, sub(1, metalness)), f0: mix(vec3(0.04, 0.04, 0.04), base, metalness), roughness: surface.x, specular: plain ? 0 : 1,
  };

  let direction: Node, received: Node, turn = (v: Node): Node => v;
  if (interior) {
    direction = normalize(sub(vec3(clamp(place.x, -sourceHalf, sourceHalf), 0, 0), point));
    turn = (v) => { const block = transform(body, v, true); block.target = NodeMaterialBlockTargets.Fragment; return block.xyz; };
    let level = gainAt(longitude(place.y, place.z, 0), shared.gain);
    if (recipe.shadows) {
      // Le bloc de lumière du moteur ne sert qu'à lire la carte d'ombres. Ne pas lui désigner la lumière (light.light = …) :
      // en 9.40.0 ce cas oublie la définition SHADOWS, et le programme ne compile pas dès que la lumière porte une ombre.
      const block = new LightBlock('ombre');
      ray4.connectTo(block.worldPosition);
      normal4.connectTo(block.worldNormal);
      level = mul(level, mix(1, block.shadow, uniform('archeShadow', 'Float', () => shared.shadowStrength)));
    }
    received = mul(constant3('archeLight', light.interiorColor, light.interiorIntensity), level);
  } else {
    const d = new Vector3(...light.exteriorDirection).normalize();
    direction = constant3('archeDirection', [d.x, d.y, d.z]);
    received = constant3('archeLight', [1, 1, 1], light.exteriorIntensity);
  }
  let result = add(emission, reflect(turn(n), turn(view), direction, received, reflection));
  if (!plain) {
    let ambient = interior ? constant3('archeAmbient', light.interiorAmbientColor, light.interiorAmbient / Math.PI) : constant3('archeAmbient', [1, 1, 1], light.exteriorAmbient / Math.PI);
    // Dehors, le côté nuit n'aurait aucun relief : l'ambiante faiblit quand la surface se présente de biais.
    if (!interior) ambient = mul(ambient, mix(GRAZING_AMBIENT, 1, max(dot(n, view), 0)));
    // Un métal nu n'a pas de diffus : sans reflet d'environnement, son ambiante vient de sa couleur propre.
    result = sum(result, mul(ambient, base));
  }
  if (interior) {
    const eye = uniform('archeEye', 'Vector3', () => shared.eye);
    const extinction = uniform('archeExtinction', 'Vector3', () => shared.airExtinction), radius = uniform('archeAirRadius', 'Float', () => shared.airRadius);
    // Une extinction par couleur : le bleu s'éteint et s'ajoute plus vite que le rouge.
    const travelled = airLength(eye, sub(point, eye), radius, uniform('archeAirHalf', 'Float', () => shared.airHalfLength));
    result = mix(constant3('archeAirColor', light.airColor), result, exp(mul(extinction, mul(travelled, -1))));
  }
  // Élément mis en avant : orange, plus ou moins clair selon la lumière reçue, pour garder son relief. Après l'air : il ressort aussi de loin.
  const mark = mul(marked, uniform('archeMark', 'Float', () => shared.markStrength)), luminance = clamp(dot(result, vec3(0.2126, 0.7152, 0.0722)), 0, 1);
  result = mix(result, mul(constant3('archeMarkColor', MARK_COLOR), add(mul(luminance, MARK_LIT), MARK_DARK)), mul(mark, MARK_SHARE));
  const fragment = new FragmentOutputBlock('fragment');
  result.connectTo(fragment.rgb);
  if (recipe.blend) {
    // Étendue d'un pixel le long de la bande : de face comme de biais, le détail s'efface avant de passer entre les pixels.
    const resolved = recipe.band === null ? 1 : sub(1, smoothstep(BAND_FADE[0] * recipe.band, BAND_FADE[1] * recipe.band, fwidth(split(attribute('uv')).y)));
    let alpha = mul(tint.w, resolved);
    // Une toile tendue, vue de biais, oppose au regard plus d'épaisseur : a / (a + (1 - a) |cos|), soit a de face et presque 1 en rasant.
    if (recipe.doubleSided) { const facing = mul(abs(dot(n, view)), uniform('archeFilm', 'Float', () => shared.filmTilt)); alpha = div(alpha, add(alpha, mul(sub(1, alpha), max(facing, 1e-3)))); }
    alpha = max(alpha, mul(mark, MARK_OPACITY));
    (cableAxis ? mul(alpha, cableCoverage(n, view, normalize(cableAxis), div(surface.w, mul(length(ray), cablePixel())))) : alpha).connectTo(fragment.a);
  }
  material.addOutputNode(fragment);

  // Le modèle tourne ses faces en sens direct ; même en main droite, le moteur attend l'inverse par défaut.
  material.sideOrientation = EngineMaterial.CounterClockWiseSideOrientation;
  material.backFaceCulling = !recipe.doubleSided;
  material.maxSimultaneousLights = 1;
  if (recipe.blend) { material.forceAlphaBlending = true; material.transparencyMode = EngineMaterial.MATERIAL_ALPHABLEND; }
  material.build();
  // Sans cette enveloppe, une pièce écartée par le secteur ouvert garderait son ombre.
  if (recipe.cut && recipe.shadows) {
    material.shadowDepthWrapper = new ShadowDepthWrapper(material, scene, { remappedVariables: ['worldPos', ray4.associatedVariableName, 'vNormalW', `${normal4.associatedVariableName}.xyz`] });
  }
  return material;
}
