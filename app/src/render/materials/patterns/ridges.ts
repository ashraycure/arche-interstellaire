// La peau du corps : bourrelets parallèles, réguliers le long d'une coordonnée du maillage (les torons sous leur épiderme), interrompus par la
// trace des peignes ; de loin, un satiné orienté et la marqueterie des segments ; au contact, grain et craquelures du bitume.
// Sillons en s = k × periode, crêtes en (k + 1/2) × periode, `s` étant la coordonnée `axe`. Peignes en (k + 1/2) × peigne_periode sur l'autre.
// Le vrai relief, près de la caméra, a la même formule (src/model/hull-surface.ts) : d'une surface à l'autre, l'ombrage est le même.
import type { Node } from '../graph.ts';
import { definePattern, type Vocabulary } from './pattern.ts';

interface Ridges {
  readonly axis: 'u' | 'v';
  /** Largeur d'un bourrelet, et rayon de l'arc de cercle qu'il dessine (m). */
  readonly period: number; readonly radius: number;
  /** Écart entre deux peignes le long des bourrelets, largeur de leur trace et pente à ses bords (m). 0 : pas de peignes. */
  readonly combPeriod: number; readonly combWidth: number; readonly combSlope: number;
  /** Écart de clarté entre segments voisins, et distances (m) où il apparaît : de près, le vrai relief ne sait pas de quel segment il est. */
  readonly marquetry: number; readonly marquetryFrom: readonly [number, number];
  /** Brillance du latex au creux des sillons : part de rugosité en moins. */
  readonly gloss: number;
  /** Rugosité de loin : des bourrelets sous le pixel dispersent le reflet de la peau sur tous leurs flancs. 0 : celle de la matière. */
  readonly farRoughness: number;
  /** Assombrissement du fond des sillons et des craquelures, qui voient moins de ciel ; les crêtes s'éclaircissent d'autant, la clarté moyenne ne change pas. */
  readonly hollow: number;
  /**
   * Nombre de bourrelets au bout duquel grain et craquelures se répètent ; 0 : ni l'un ni l'autre. Hauteurs (m). Un morceau qui suit la caméra
   * avance d'autant : rien n'y bouge. Le maillage compte alors, le long des bourrelets, cette même longueur d'un peigne au suivant.
   */
  readonly repeat: number; readonly grain: number; readonly crack: number;
}

/** Étendues d'un pixel, en parts de la période, entre lesquelles les bourrelets s'effacent. */
const BLUR = [0.25, 0.8] as const;
/** Plus petite largeur, en part de la période, sur laquelle la pente se mesure : en deçà, la simple précision la brouille. */
const FINEST = 0.01;
/** Largeurs des pièces de la marqueterie, en torons : il en reste une lisible à chaque distance. */
const PATCHES = [2, 8, 32] as const;
/** Côté de la table du hasard (noise.ts) : le grain se répète sans couture si une répétition fait ce nombre de mailles. */
const TABLE = 289;
/** Distance d'un centre de plaque aux bords de sa maille : deux centres confondus feraient une plaque toute en craquelure. Netteté des plaques (plus grand : craquelures plus fines), part de croisement où une craquelure s'ouvre, et mailles du grain par plaque, par octave. */
const APART = 0.2, SHARP = 30, OPEN = [1.22, 1.4] as const, GRAINS = [3, 9, 27] as const;

// Un tirage écrit pour ce motif, à la place de ceux de noise.ts : le moteur reparcourt le graphe autant de fois qu'il a de chemins, et chaque
// valeur réemployée les multiplie. Avec eux, ce programme mettait plus d'une minute à se construire. Comme eux, il ne manie que des entiers que la
// simple précision représente exactement, et se répète toutes les TABLE cases : même tirage dans les deux modes de rendu.
const inTable = ({ add, floor, wrap }: Vocabulary, x: Node): Node => floor(wrap(add(x, 0.5), TABLE));
const shuffle = (v: Vocabulary, x: Node): Node => { const k = inTable(v, x); return inTable(v, v.mul(k, v.add(v.mul(k, 34), 1))); };
/** Nombre de 0 à 1 (exclu) pour une case, coordonnées entières. */
const draw = (v: Vocabulary, a: Node, b: Node): Node => v.div(shuffle(v, v.add(shuffle(v, a), b)), TABLE);

/** Pente la plus forte vers l'œil que l'on prête à des bourrelets vus en rasant. */
const STEEPEST = 1.5;

/**
 * Pente moyenne des bourrelets telle qu'on les voit quand ils passent sous le pixel. Vus de biais, leurs flancs tournés vers l'œil comptent
 * davantage : pour un regard incliné de θ, la normale moyenne penche de K tan θ, K = ⟨sin²φ / cos φ⟩ / ⟨cos φ⟩ sur la largeur d'un bourrelet.
 */
export function ridgeLean(period: number, radius: number): number {
  const steps = 200;
  let across = 0, up = 0;
  for (let k = 0; k < steps; k++) { const sine = (2 * (k + 0.5) / steps - 1) * period / 2 / radius, cosine = Math.sqrt(1 - sine * sine); across += sine * sine / cosine; up += cosine; }
  return across / up;
}

/** Marqueterie : clarté de 1 ± contraste, par morceaux d'un peigne au suivant et de quelques torons de large. */
function patchwork(v: Vocabulary, s: Node, along: Node, ray: Node, { period, combPeriod, marquetry, marquetryFrom }: Ridges): Node {
  const { add, blurred, div, floor, fwidth, length, mul, smoothstep, sub } = v, pixel = fwidth(s);
  const total = PATCHES.map((width, k) => mul(sub(draw(v, floor(div(s, period * width)), add(floor(add(div(along, combPeriod), 0.5)), k * 7)), 0.5), sub(1, blurred(pixel, period * width, BLUR)))).reduce((a, b) => add(a, b));
  return add(1, mul(mul(total, marquetry), smoothstep(marquetryFrom[0], marquetryFrom[1], length(ray))));
}

/** Bruit de valeur, de -1/2 à 1/2, `scale` mailles par maille de la table. */
function roughGrain(v: Vocabulary, x: Node, y: Node, scale: number): Node {
  const { add, floor, fract, mix, mul, smoothstep, sub } = v, a = mul(x, scale), b = mul(y, scale), corner = (i: number, j: number): Node => draw(v, add(floor(a), i), add(floor(b), j));
  const t = smoothstep(0, 1, fract(a)), row = (j: number): Node => mix(corner(0, j), corner(1, j), t);
  return sub(mix(row(0), row(1), smoothstep(0, 1, fract(b))), 0.5);
}

/**
 * Relief fin, en mètres : des plaques de croûte, une par maille autour d'un centre tiré au hasard, séparées par des craquelures ressoudées, et le
 * grain du bitume. Chaque centre pèse exp(-k d) ; Σ poids / √(Σ poids²) dit combien de centres se partagent le point : 1 dans une plaque, √2 au bord.
 */
function bark(v: Vocabulary, uv: Node, { period, repeat, grain, crack }: Ridges): { readonly height: Node; readonly cracks: Node } {
  const { add, blurred, coordinates, div, exp, floor, fract, fwidthLargest, length, mul, smoothstep, sqrt, sub, vec3 } = v, p = div(uv, period * repeat / TABLE), [x, y] = coordinates(p);
  const total = (k: number): Node => {
    const weights: Node[] = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const h = draw(v, add(floor(x), i), add(floor(y), j)), within = (share: Node): Node => add(mul(share, 1 - 2 * APART), APART);
      const dx = sub(add(i, within(h)), fract(x)), dy = sub(add(j, within(fract(mul(h, 11.3)))), fract(y));
      weights.push(exp(mul(length(vec3(dx, dy, 0)), -SHARP * k)));
    }
    return weights.reduce((a, b) => add(a, b));
  };
  const pixel = fwidthLargest(p), cracks = mul(smoothstep(OPEN[0], OPEN[1], div(total(1), sqrt(total(2)))), sub(1, blurred(pixel, 1, [0.02, 0.12])));
  // Chaque octave s'efface à la taille de ses mailles ; la plus fine compte le moins.
  const grains = GRAINS.map((scale) => mul(roughGrain(v, x, y, scale), mul(sub(1, blurred(pixel, 1 / scale, [0.2, 0.7])), GRAINS[0] / scale))).reduce((a, b) => add(a, b));
  return { height: sub(mul(grains, grain), mul(cracks, crack)), cracks };
}

export const ridges = definePattern<Ridges>({
  type: 'ridges', label: 'bourrelets',
  fields: {
    axe: { name: 'axis', kind: { choice: ['u', 'v'] } }, periode: { name: 'period', kind: 'period' }, rayon: { name: 'radius', kind: 'number' },
    peigne_periode: { name: 'combPeriod', kind: 'period', fallback: 0 }, peigne_largeur: { name: 'combWidth', kind: 'number', fallback: 0 }, peigne_epaulement: { name: 'combSlope', kind: 'number', fallback: 0 },
    marqueterie: { name: 'marquetry', kind: 'share', fallback: 0 }, marqueterie_des: { name: 'marquetryFrom', kind: 'pair', fallback: 0 },
    brillance_sillon: { name: 'gloss', kind: 'share', fallback: 0 }, rugosite_loin: { name: 'farRoughness', kind: 'share', fallback: 0 }, creux: { name: 'hollow', kind: 'share', fallback: 0 },
    repetition: { name: 'repeat', kind: 'number', fallback: 0 }, grain: { name: 'grain', kind: 'number', fallback: 0 }, craquelure: { name: 'crack', kind: 'number', fallback: 0 },
  },
  shade(v, { normal, base, roughness }, { uv, ray, view }, settings) {
    const { abs, add, blurred, clamp, covered, div, dot, fract, fwidth, max, mix, mul, product, split, sqrt, sub, tilt, wrap } = v, { axis, period, radius, combWidth, combSlope, marquetry, gloss, farRoughness, hollow, repeat } = settings, combPeriod = repeat > 0 ? repeat * period : settings.combPeriod;
    const { x, y } = split(uv), [s, along] = axis === 'u' ? [x, y] : [y, x], pixel = fwidth(s), resolved = sub(1, blurred(pixel, period, BLUR));
    const across = mul(sub(fract(div(s, period)), 0.5), period);
    // Pente moyenne sur la largeur du pixel, et non au point : le creux d'un sillon est une arête, qui ferait un pointillé de loin.
    const arch = (at: Node): Node => { const a = mul(sub(fract(div(at, period)), 0.5), period); return sqrt(sub(radius * radius, mul(a, a))); };
    const span = max(pixel, period * FINEST), slope = div(sub(arch(add(s, mul(span, 0.5))), arch(sub(s, mul(span, 0.5)))), span);
    // Composante du regard le long des bourrelets empilés : tilt(n, …, 1) est n moins cette direction, ramené à l'unité.
    const upright = dot(normal, view), sideways = sub(upright, mul(dot(tilt(normal, ray, s, 1), view), Math.SQRT2));
    const mean = mul(clamp(div(sideways, max(upright, 0.05)), -STEEPEST, STEEPEST), -ridgeLean(period, radius));
    let steep = mix(mean, slope, resolved), rough = mul(roughness, sub(1, product(gloss, resolved, mul(across, across), 4 / period ** 2)));
    if (farRoughness > 0) rough = mix(farRoughness, rough, resolved);
    // Parabole de moyenne nulle sur un bourrelet : 1 + creux / 2 à la crête, 1 - creux au fond.
    let shade = mul(product(sub(1 / 3, mul(mul(across, across), 4 / period ** 2)), 1.5 * hollow), resolved);
    if (combPeriod > 0) {
      const soft = fwidth(along), comb = mul(covered(abs(sub(wrap(along, combPeriod), combPeriod / 2)), (combWidth + combSlope) / 2, max(soft, combSlope / 2)), sub(1, blurred(soft, combPeriod, BLUR)));
      steep = mul(steep, sub(1, comb)); shade = mul(shade, sub(1, comb)); rough = mix(rough, farRoughness > 0 ? mix(farRoughness, roughness, resolved) : roughness, comb);
    }
    let n = tilt(normal, ray, s, steep);
    let clarity = add(1, shade);
    if (repeat > 0) { const { height, cracks } = bark(v, uv, settings); n = tilt(n, ray, height, 1); clarity = mul(clarity, sub(1, mul(cracks, hollow))); }
    if (marquetry > 0) clarity = mul(clarity, patchwork(v, s, along, ray, settings));
    return { normal: n, roughness: rough, base: mul(base, clarity) };
  },
  fault: { name: 'bourrelets', spoil: (settings) => ({ ...settings, radius: settings.radius * 1.1 }) },
});
