// La corolle : pétales, moteurs et haubans. Groupe « propulsion ».
import type { ArkState, Part, Vec3 } from '../../app/contracts.ts';
import { add, cross, DEG, distance, lerp, normalize, scale, sub } from '../math.ts';
import { pointIn, polarPoint } from '../frames.ts';
import { frameQuaternion } from '../geometry.ts';
import { ring, type Builder, type InstanceSpec } from '../mesh.ts';
import { clipToPetal, petalPaving, type Point2 } from '../petal-paving.ts';
import { cableBetween, unitCable, type PartMaker, type Workshop } from './part.ts';

/** Jeu entre un pétale et le bouclier d'eau, en mètres au ras de la face des moteurs ; il s'ouvre ensuite d'un mètre pour quatre d'épaisseur. */
const SHIELD_GAP = 5, SHIELD_GAP_SLOPE = 1 / 4;
/** Segments du petit bord d'un pétale, taillé en arc le long du bouclier d'eau. */
const ROOT_SEGMENTS = 8;
const DICHOTOMY_STEPS = 30;
/** Au bout d'un hauban, une patte d'oie tient les deux pétales voisins : longueur, en demi-largeurs du vide à franchir. */
const BRIDLE = 1.5;

export function propulsionParts({ geometry, flip }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings } = geometry;
  const n = (id: string): number => parameters.number(id);

  // ─── Corolle ──────────────────────────────────────────────────────────────────────────────────────────────────
  const paving = petalPaving(parameters), H = size.petalLength, inner = size.petalInner, outer = size.petalOuter;
  const thickness = n('petale.epaisseur'), { cellRim, cellDepth, slabFloorDepth } = settings;
  // Le bouclier d'eau part du petit bord des pétales : la jupe passe à 30° derrière eux, le cône à 60° devant. Un pétale plat et épais
  // ne tient dans cet angle que si son petit bord est taillé en biseau, parallèle à la jupe ; les coins, plus loin de l'axe que le
  // milieu, sont rognés d'autant. La face des moteurs, elle, reste dans le plan coté.
  const skirtBack = Math.abs(size.skirtX) - size.halfLength, skirtRise = size.skirtRadius - size.corollaRadius, skirtLength = Math.hypot(skirtBack, skirtRise);
  /** Distance d'un point du pétale à la jupe, positive du côté des moteurs. Repère du pétale : en travers, en long, vers les moteurs. */
  function skirtDistance(across: number, along: number, z: number): number {
    const c = Math.cos(size.petalAngle), s = Math.sin(size.petalAngle), behind = along * c + z * s, r = Math.hypot(across, size.corollaRadius + along * s - z * c);
    return (behind * skirtRise - (r - size.corollaRadius) * skirtBack) / skirtLength;
  }
  /** Où le pétale commence, à cette place en travers et à cette profondeur sous la face des moteurs (z négatif). */
  function rootAt(across: number, z: number): number {
    const gap = SHIELD_GAP - z * SHIELD_GAP_SLOPE;
    let low = 0, high = H;
    for (let k = 0; k < DICHOTOMY_STEPS; k++) { const middle = (low + high) / 2; if (skirtDistance(across, middle, z) < gap) low = middle; else high = middle; }
    return high;
  }
  /** Petit bord à cette profondeur, d'un grand côté à l'autre. */
  function rootLine(z: number): Point2[] {
    let corner = inner;
    for (let k = 0; k < ROOT_SEGMENTS; k++) corner = inner + (outer - inner) * rootAt(corner, z) / H;
    return Array.from({ length: ROOT_SEGMENTS + 1 }, (_, k): Point2 => { const across = corner * (2 * k / ROOT_SEGMENTS - 1); return [across, rootAt(across, z)]; });
  }
  /** Partie d'un polygone convexe au-delà d'une ligne brisée convexe, parcourue dans le sens de la largeur. */
  function clipBeyond(points: readonly Point2[], line: readonly Point2[]): readonly Point2[] {
    for (let k = 0; k + 1 < line.length; k++) {
      const [a, b] = [line[k], line[k + 1]], side = (p: Point2): number => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
      points = points.flatMap((p, i) => {
        const q = points[(i + 1) % points.length], u = side(p), v = side(q), t = u / (u - v);
        return [...(u >= 0 ? [p] : []), ...(u * v < 0 ? [[lerp(p[0], q[0], t), lerp(p[1], q[1], t)] as const] : [])];
      });
    }
    return points;
  }
  /** Les cellules commencent là où leur fond est encore dégagé de la jupe ; avant elles, une lisière pleine. */
  const rootFace = rootLine(0), rootCells = rootLine(-cellDepth);
  /** Contour de chaque cellule, et le même rétréci de la largeur du bord. */
  const cells = paving.centers.map((center) => {
    const corner = paving.width / Math.sqrt(3);
    const outline = clipBeyond(clipToPetal(Array.from({ length: 6 }, (_, k): Point2 => [center[0] + corner * Math.cos(k * 60 * DEG), center[1] + corner * Math.sin(k * 60 * DEG)]), inner, outer, H), rootCells);
    const mx = outline.reduce((s, p) => s + p[0], 0) / outline.length, my = outline.reduce((s, p) => s + p[1], 0) / outline.length;
    const shrunk = outline.map(([x, y]): Point2 => { const t = Math.max(0.2, 1 - cellRim / Math.sqrt(3) / Math.hypot(x - mx, y - my)); return [mx + (x - mx) * t, my + (y - my) * t]; });
    return { center, outline, shrunk };
  }).filter((c) => c.outline.length >= 3);
  function petalSlab(b: Builder): void {
    const contour = (z: number): Vec3[] => [...rootLine(z), [outer, H] as const, [-outer, H] as const].map(([x, y]) => [x, y, z]);
    const back = contour(-thickness), top = contour(0);
    b.polygon(back, [0, 0, -1]);
    b.polygon(contour(-slabFloorDepth), [0, 0, 1]);
    for (let k = 0; k < top.length; k++) {
      const j = (k + 1) % top.length;
      b.polygon([back[k], back[j], top[j], top[k]], normalize(cross(sub(back[j], back[k]), sub(top[k], back[k]))));
    }
    for (let k = 0; k < ROOT_SEGMENTS; k++) {
      const rim = [rootFace[k], rootFace[k + 1], rootCells[k + 1], rootCells[k]];
      b.polygon(rim.map(([x, y]): Vec3 => [x, y, 0]), [0, 0, 1], rim);
    }
    for (const { outline, shrunk } of cells) {
      for (let k = 0; k < outline.length; k++) {
        const j = (k + 1) % outline.length, [a, c, d, e] = [outline[k], outline[j], shrunk[j], shrunk[k]];
        b.polygon([[...a, 0], [...c, 0], [...d, 0], [...e, 0]], [0, 0, 1], [a, c, d, e]);
        const edge: Vec3 = [d[0] - e[0], d[1] - e[1], 0];
        if (Math.hypot(...edge) > 0.01) b.polygon([[...e, 0], [...d, 0], [...d, -cellDepth], [...e, -cellDepth]], normalize([-edge[1], edge[0], 0]));
      }
    }
  }
  const petalInstances = {
    on: ['flip'] as const,
    around: ring(size.petalCount, [(k) => `petal-${k}`]),
    list: (state: ArkState): InstanceSpec[] => { const f = flip.petalFrame(0, state.flip); return [{ id: 'petal', anchor: f.position, quaternion: frameQuaternion(f) }]; },
  };

  // ─── Haubans ──────────────────────────────────────────────────────────────────────────────────────────────────
  const stayCount = n('cables.haubans_corolle_nombre'), attachments = n('cables.haubans_corolle_attaches');
  // Le diamètre des deux voyages est celui de Proxima, le plus fort (document 09, « Les haubans de la corolle »).
  const stayRadius = n('cables.haubans_corolle_diametre_proxima') / 2;
  /**
   * Le premier faisceau ; un par vide entre deux pétales. Ses attaches s'échelonnent du petit bord au grand. Chaque brin reste au milieu du
   * vide, hors du souffle, et finit en patte d'oie sur les bords des deux pétales voisins : trois câbles par attache.
   */
  function stays(state: ArkState): InstanceSpec[] {
    const { side, extent } = flip.stays(state.flip), { x, r, angle } = flip.corolla(state.flip), list: InstanceSpec[] = [];
    if (extent <= 0) return list;
    const tip: Vec3 = [-side * size.sternTip, 0, 0], petal = flip.petalFrame(0, state.flip), firstAlong = rootFace[ROOT_SEGMENTS][1];
    for (let a = 0; a < attachments; a++) {
      const along = lerp(firstAlong, H, a / (attachments - 1)), middle = polarPoint(x - along * Math.cos(angle), r + along * Math.sin(angle), 0);
      // Le premier pétale borde le vide d'un côté ; son voisin est son image dans un miroir, de l'autre.
      const across = lerp(inner, outer, along / H), [left, right] = [pointIn(petal, [-across, along, 0]), pointIn(petal, [across, along, 0])];
      const east = Math.abs(left[2]) < Math.abs(right[2]) ? left : right, west: Vec3 = [east[0], east[1], -east[2]];
      const reach = distance(tip, middle), node = add(middle, scale(sub(tip, middle), Math.min(BRIDLE * Math.abs(east[2]) / reach, extent / 2)));
      list.push(cableBetween('stay', node, add(middle, scale(sub(tip, middle), extent)), stayRadius), cableBetween('stay-east', node, east, stayRadius), cableBetween('stay-west', node, west, stayRadius));
    }
    return list;
  }

  return [
    make({ id: 'petal-slab', element: 'petale', frame: 'fixed', material: 'petal', shape: { fill: petalSlab }, placement: petalInstances }),
    make({
      id: 'petal-cells', element: 'moteur', frame: 'fixed', material: 'petal-cell', placement: petalInstances,
      shape: { fill: (b) => { for (const { center, shrunk } of cells) b.polygon(shrunk.map((p): Vec3 => [...p, -cellDepth]), [0, 0, 1], shrunk.map((p): Point2 => [p[0] - center[0], p[1] - center[1]])); } },
    }),
    make({ id: 'corolla-stays', element: 'cables', frame: 'fixed', material: 'cable', thin: { radius: stayRadius }, shape: { fill: unitCable }, placement: { on: ['flip'], list: stays, around: ring(stayCount, Array.from({ length: attachments }, (_, a) => ['', '-east', '-west'].map((leg) => (k: number) => `stay-${k}-${a}${leg}`)).flat()) } }),
  ];
}
