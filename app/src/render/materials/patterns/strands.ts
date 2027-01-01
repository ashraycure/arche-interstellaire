// Section d'un empilement de torons : sections rondes en quinconce, canal d'eau bordé de vert, fibres et petits canaux, latex entre eux.
// Les fibres sont sur un réseau de triangles ; la maille d'un toron en compte 73 places (docs/arche/03, « Dessiner la section »).
//
// uv, en mètres : u le long du rang, le centre d'un toron au milieu de chaque période ; v depuis les centres du rang vers le rang suivant,
// décalé d'une demi-période. Un toron fendu en long se dessine avec le même motif, à u constant : la coupe ne change pas le long de la corde.
import { definePattern } from './pattern.ts';

interface Strands {
  readonly period: number; readonly diameter: number; readonly channel: number;
  readonly latex: readonly [number, number, number]; readonly water: readonly [number, number, number]; readonly green: readonly [number, number, number];
}

const ROW = Math.sqrt(3) / 2;
/** La maille de 73 places, 8² + 8 × 1 + 1², est tournée de cet angle sur l'alignement des torons : 5,8°. */
const TURN = Math.atan2(ROW, 8.5);
/** Un toron contient autant de pas du réseau : le pas des fibres se déduit du diamètre, et les torons voisins s'engrènent sans vide. */
const SITES = Math.sqrt(73);
/** Resserrement des fibres d'un toron autour de son centre : il élargit un peu le joint entre deux torons. Plus fort, il rognerait les fibres du bord. */
const TIGHT = 0.985;
/** Rayon d'une fibre et d'un petit canal, en pas du réseau. */
const FIBRE = 0.45, DUCT = 0.34;
/** Petits canaux : six places à 3 pas du centre, six à √12 pas. Carrés des distances entre lesquels elles sont seules. */
const DUCTS = [8, 12.5] as const;
/** Liseré vivant, en part du rayon du canal ; film de latex autour d'un toron, en part de son rayon. */
const RIM = 0.84, FILM = 0.95;
/** Étendues d'un pixel, en parts du pas des fibres puis de celui des torons, où chaque détail se fond en sa moyenne. */
const FIBRE_BLUR = [0.15, 0.45] as const, ROPE_BLUR = [0.2, 0.6] as const;
/** Part des 54 fibres et des 12 petits canaux dans les 66 places du bois, et part de sa place que chacun couvre. */
const WOOD = TIGHT ** 2 * 54 / 66 * (Math.PI * FIBRE ** 2 / ROW), WET = TIGHT ** 2 * 12 / 66 * (Math.PI * DUCT ** 2 / ROW);

export const strands = definePattern<Strands>({
  type: 'strands', label: 'torons',
  fields: {
    periode: { name: 'period', kind: 'period' }, diametre: { name: 'diameter', kind: 'number' }, canal: { name: 'channel', kind: 'number' },
    latex: { name: 'latex', kind: 'color' }, eau: { name: 'water', kind: 'color' }, lisere: { name: 'green', kind: 'color' },
  },
  // Le moteur prépare un programme en parcourant ses nœuds chemin par chemin : une valeur reprise dix fois à chacun de six étages coûte des
  // minutes au chargement. D'où des calculs en vecteurs, et un tirage de teinte plus simple que `cellHash`.
  shade({ abs, add, blurred, covered, div, dot, floor, fract, fwidthLargest, length, mix, mul, split, step, sub, vec3 }, { base }, { uv }, { period, diameter, channel, latex, water, green }) {
    type Value = typeof uv;
    const R = diameter / 2, hole = channel / 2, pitch = diameter / SITES, footprint = fwidthLargest(uv), { x: u, y: v } = split(uv);
    const dark = vec3(...latex), wet = vec3(...water), alive = vec3(...green), flat = (x: number, y: number): Value => vec3(x, y, 0);
    /** Point le plus proche d'un réseau de triangles de côté `side`, rangées le long de x : deux grilles rectangulaires, décalées d'un demi-pas. */
    const nearest = (at: Value, side: number): Value => {
      const box = vec3(side, 2 * ROW * side, 1), cell = div(at, box), first = mul(floor(add(cell, 0.5)), box), second = add(mul(floor(cell), box), flat(side / 2, ROW * side));
      return mix(first, second, step(length(sub(at, second)), length(sub(at, first))));
    };
    const turned = (at: Value, angle: number): Value => vec3(dot(at, flat(Math.cos(angle), Math.sin(angle))), dot(at, flat(-Math.sin(angle), Math.cos(angle))), 0);
    /** Vrai pour un centre de toron sur ce rang ou le suivant. Au-delà du dernier rang d'une couche, il n'y a que du latex. */
    const there = (center: Value): Value => step(-ROW * R, dot(center, flat(0, 1)));
    const at = vec3(mul(sub(fract(div(u, period)), 0.5), diameter), v, 0), soft = mul(footprint, 0.7);

    // De loin : canal, couronne, film de latex.
    const rope = nearest(at, diameter), rho = length(sub(at, rope)), open = covered(rho, hole * RIM, soft);
    const crown = add(mul(base, WOOD), add(mul(wet, WET), mul(dark, 1 - WOOD - WET)));
    const middle = mix(dark, mix(crown, mix(alive, wet, open), covered(rho, hole, soft)), mul(there(rope), covered(rho, R * FILM, soft)));

    // De près : la place du réseau des fibres, et le toron à qui elle est, celui-ci ou un voisin dont une fibre dépasse jusqu'ici.
    const site = turned(nearest(turned(at, TURN), pitch), -TURN), owner = nearest(site, diameter), from = div(length(sub(site, owner)), pitch);
    const away = length(sub(at, mix(owner, site, TIGHT))), square = mul(from, from), duct = mul(step(DUCTS[0], square), step(square, DUCTS[1]));
    // Une teinte par fibre ; le bois neuf borde le canal, le plus ancien, repoussé dehors, est plus sombre : le toron se lit ainsi de loin.
    const draw = abs(sub(fract(dot(sub(site, owner), flat(0.618 / pitch, 0.414 / pitch))), 0.5)), tone = mul(add(0.86, mul(draw, 0.56)), sub(1.35, mul(from, 0.19)));
    const fibreColor = mix(dark, mul(base, tone), covered(away, FIBRE * TIGHT * pitch, soft)), ductColor = mix(dark, wet, covered(away, DUCT * TIGHT * pitch, soft));
    // Le canal prend la place du centre et de ses six voisines : une étoile à six pointes arrondies.
    const near = mix(dark, mix(mix(fibreColor, ductColor, duct), mix(alive, wet, open), step(square, (hole / pitch) ** 2)), there(owner));

    const inside = (channel / diameter) ** 2, share = Math.PI / (4 * ROW) * FILM ** 2;
    const overall = add(mul(crown, share * (1 - inside)), add(mul(wet, share * inside), mul(dark, 1 - share)));
    return { base: mix(mix(near, middle, blurred(footprint, pitch, FIBRE_BLUR)), overall, blurred(footprint, period, ROPE_BLUR)) };
  },
  fault: { name: 'torons', spoil: (settings) => ({ ...settings, channel: settings.channel * 1.4 }) },
});
