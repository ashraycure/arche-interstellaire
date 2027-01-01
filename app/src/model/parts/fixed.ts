// Les pièces fixes : mât, palier, corolle, haubans, bouclier d'eau, bouclier de glace, télescopes, radars, sphère des métaux.
import type { ArkState, Part, Vec3 } from '../../app/contracts.ts';
import { add, cross, DEG, distance, lerp, normalize, scale, sub } from '../math.ts';
import { pointIn, polarPoint, radial, type LocalFrame } from '../frames.ts';
import { frameQuaternion } from '../geometry.ts';
import { ring, straight, type Builder, type InstanceSpec } from '../mesh.ts';
import { clipToPetal, petalPaving, type Point2 } from '../petal-paving.ts';
import { cableBetween, cableRing, unitCable, type Detail, type PartMaker, type Workshop } from './part.ts';

/** Glace trop mince pour qu'un maillage ait un sens, en mètres. */
const NEGLIGIBLE = 1e-3;
/** Jeu entre un pétale et le bouclier d'eau, en mètres au ras de la face des moteurs ; il s'ouvre ensuite d'un mètre pour quatre d'épaisseur. */
const SHIELD_GAP = 5, SHIELD_GAP_SLOPE = 1 / 4;
/** Segments du petit bord d'un pétale, taillé en arc le long du bouclier d'eau. */
const ROOT_SEGMENTS = 8;
const DICHOTOMY_STEPS = 30;
/** Au bout d'un hauban, une patte d'oie tient les deux pétales voisins : longueur, en demi-largeurs du vide à franchir. */
const BRIDLE = 1.5;

export function fixedParts(workshop: Workshop, make: PartMaker): Part[] {
  const { geometry, ice, flip } = workshop, { size, parameters, settings, mastRadius } = geometry;
  const n = (id: string): number => parameters.number(id);

  // ─── Mât et palier ────────────────────────────────────────────────────────────────────────────────────────────
  /** Un tube, le long de +X : origine à mi-longueur du fuseau, axe de l'arche en y = 0, tube du côté -Y, palier en x = -L/2. */
  function mastTube(b: Builder, d: Detail): void {
    const L = size.mastLength, r = size.mastTube, along = d.count('mastAlong'), sides = Math.max(6, d.count('mastSides')), start = b.count;
    for (let k = 0; k <= along; k++) {
      const x = lerp(0, L, k / along), x0 = Math.max(0, x - 1), x1 = Math.min(L, x + 1);
      const slope = -(mastRadius(x1) - mastRadius(x0)) / (x1 - x0), h = Math.hypot(1, slope);
      for (let s = 0; s <= sides; s++) {
        const a = 2 * Math.PI * s / sides, c = Math.cos(a), normal: Vec3 = [-slope / h * c, c / h, Math.sin(a)];
        // Section droite : les deux bouts restent dans leur plan, exactement à la pointe et au palier.
        b.vertex([x - L / 2, -mastRadius(x) + c * r, Math.sin(a) * r], normal, [a * r, x]);
      }
    }
    b.grid(start, along, sides);
    for (const [x, s] of [[0, -1], [L, 1]] as const) {
      b.polygon(Array.from({ length: sides }, (_, k): Vec3 => { const a = 2 * Math.PI * k / sides; return [x - L / 2, -mastRadius(x) + Math.cos(a) * r, Math.sin(a) * r]; }), [s, 0, 0]);
    }
  }
  const beams = n('mat.nombre_poutres');
  const mastInstances = (): InstanceSpec[] => [1, -1].flatMap((side) => Array.from({ length: beams }, (_, k) => {
    const Y = scale(radial(360 * k / beams), -1), X: Vec3 = [side, 0, 0];
    return { id: `${side > 0 ? 'bow' : 'stern'}-${k}`, anchor: [side * size.mastLength / 2, 0, 0] as Vec3, quaternion: frameQuaternion({ position: X, X, Y, Z: [0, -side * Y[2], side * Y[1]] }) };
  }));
  const bearingX = n('arche.position_palier'), bearingRadius = n('palier.diametre') / 2;
  const ringRadius = n('palier.diametre_bagues') / 2, ringGap = n('palier.ecart_bagues');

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
  const bowStayCount = n('arche.symetrie');
  // Diamètre à la contrainte de l'auteur : la traction du départ, partagée entre les câbles.
  const bowStayRadius = Math.sqrt(n('cables.haubans_proue_traction') / n('cables.contrainte') / bowStayCount / Math.PI);

  // ─── Bouclier de glace, et ce qu'il porte ─────────────────────────────────────────────────────────────────────
  const edge = size.halfLength + size.iceClearance;
  const remaining = (state: ArkState): { bow: number; stern: number } => { const m = ice.mass * (1 - state.ice), t = flip.iceTransfer(state.flip); return { bow: m * (1 - t), stern: m * t }; };
  function iceBlock(b: Builder, d: Detail, state: ArkState): void {
    const masses = remaining(state), rows = d.count('iceAlong');
    for (const [side, mass] of [[1, masses.bow], [-1, masses.stern]] as const) {
      const { thickness: t, depth } = ice.shape(mass);
      if (t <= NEGLIGIBLE) continue;
      const back = edge - depth, front = edge + t, rBack = ice.innerRadius(depth), rFront = ice.frontRadius(t), options = { uvRadius: ice.base };
      if (depth > NEGLIGIBLE) b.lathe(straight(side * back, rBack, side * edge, ice.base, rows, -side, 1), d.around, options);
      // Petit bout (réduit à une arête au départ, où il a le rayon du passage), flanc, face libre, passage du mât.
      if (rBack > ice.bore + NEGLIGIBLE) b.lathe(straight(side * back, ice.bore, side * back, rBack, rows, -side, 0), d.around, options);
      b.lathe(straight(side * edge, ice.base, side * front, rFront, rows, 0, 1), d.around, options);
      b.lathe(straight(side * front, rFront, side * front, ice.bore, rows, side, 0), d.around, options);
      b.lathe(straight(side * back, ice.bore, side * front, ice.bore, rows, 0, -1), d.around, options);
    }
  }
  /** Miroirs posés sur la face avant de la glace. Ils reculent avec elle, et n'ont plus de place une fois la glace partie. */
  const dishes = (name: string, count: number, circle: number, diameter: number, offset: number) => ({
    on: ['ice', 'flip'] as const, around: ring(count, [(k) => `${name}-${k}`]),
    list(state: ArkState): InstanceSpec[] {
      const { thickness: t } = ice.shape(remaining(state).bow);
      if (t <= 0 || flip.iceTransfer(state.flip) > 0) return [];
      const lon = 360 * offset / count, Y = radial(lon), f: LocalFrame = { position: polarPoint(edge + t, circle, lon), X: [1, 0, 0], Y, Z: [0, -Y[2], Y[1]] };
      return [{ id: name, anchor: f.position, quaternion: frameQuaternion(f), scale: [diameter, diameter, diameter] }];
    },
  });
  /** Miroir de diamètre 1, creux vers +X, posé sur le plan x = 0. */
  function dish(b: Builder, d: Detail): void {
    const rings = d.count('dishRings'), sides = Math.max(8, d.count('dishSides')), depth = settings.dishDepth;
    b.lathe(Array.from({ length: rings + 1 }, (_, k) => { const r = 0.5 * k / rings, slope = 8 * depth * r, l = Math.hypot(1, slope); return { x: 4 * depth * r * r, r, nx: 1 / l, nr: -slope / l }; }), sides);
  }

  const attach = size.halfLength + size.corollaClearance;
  /** Un cône du bouclier d'eau, du bord du corps vers son bout libre. Il se vide à partir de son attache et s'y remplit en dernier : la place est libre quand les pétales s'écartent. */
  const shieldCone = (freeX: number, freeRadius: number, sideX: number, sideR: number) => ({
    on: ['flip'] as const,
    fill(b: Builder, d: Detail, state: ArkState): void {
      const { side, extent } = flip.waterShield(state.flip);
      if (extent <= 0) return;
      const length = Math.abs(freeX) - size.halfLength, near = attach + length * (1 - extent), r = lerp(size.corollaRadius, freeRadius, 1 - extent);
      b.lathe(straight(side * (attach + length), freeRadius, side * near, r, d.count('iceAlong'), side * sideX, sideR), d.around, { uvRadius: size.corollaRadius });
    },
  });

  return [
    make({ id: 'mast', element: 'mat', frame: 'fixed', material: 'mast', shape: { fill: mastTube }, placement: { list: mastInstances } }),
    make({
      id: 'bearing', element: 'palier', frame: 'fixed', material: 'bearing',
      shape: {
        fill: (b, d) => {
          const around = Math.max(12, d.count('sphereAround'));
          b.ellipsoid([bearingX, 0, 0], [bearingRadius, bearingRadius, bearingRadius], around, Math.ceil(around / 2));
        },
      },
    }),
    make({
      id: 'bearing-rings', element: 'palier', frame: 'fixed', material: 'bearing', thin: { radius: settings.bearingRingRadius }, shape: { fill: unitCable },
      placement: { list: () => [1, -1].flatMap((s) => cableRing(`ring-${s > 0 ? 'bow' : 'stern'}`, bearingX + s * ringGap / 2, ringRadius, settings.bearingRingRadius, settings.ringSegments)) },
    }),
    make({ id: 'petal-slab', element: 'petale', frame: 'fixed', material: 'petal', shape: { fill: petalSlab }, placement: petalInstances }),
    make({
      id: 'petal-cells', element: 'moteur', frame: 'fixed', material: 'petal-cell', placement: petalInstances,
      shape: { fill: (b) => { for (const { center, shrunk } of cells) b.polygon(shrunk.map((p): Vec3 => [...p, -cellDepth]), [0, 0, 1], shrunk.map((p): Point2 => [p[0] - center[0], p[1] - center[1]])); } },
    }),
    make({ id: 'corolla-stays', element: 'cables', frame: 'fixed', material: 'cable', thin: { radius: stayRadius }, shape: { fill: unitCable }, placement: { on: ['flip'], list: stays, around: ring(stayCount, Array.from({ length: attachments }, (_, a) => ['', '-east', '-west'].map((leg) => (k: number) => `stay-${k}-${a}${leg}`)).flat()) } }),
    make({
      id: 'ice-stays', element: 'cables', frame: 'fixed', material: 'cable', thin: { radius: bowStayRadius }, shape: { fill: unitCable },
      placement: {
        on: ['ice', 'flip'], around: ring(bowStayCount, [(k) => `ice-stay-${k}`]),
        list(state) {
          const { side, extent } = flip.iceStays(state.flip), masses = remaining(state), { thickness: t } = ice.shape(side > 0 ? masses.bow : masses.stern);
          if (extent <= 0 || t <= 0) return [];
          const sphere = flip.spherePosition(state.flip);
          const end = polarPoint(side * (edge + t), ice.frontRadius(t), 0);
          return [cableBetween('ice-stay', end, add(end, scale(sub(sphere, end), extent)), bowStayRadius)];
        },
      },
    }),
    make({ id: 'rear-cone', element: 'cone_arriere', frame: 'fixed', material: 'water-shield', shape: shieldCone(size.coneX, size.coneRadius, 1, 1) }),
    make({ id: 'skirt', element: 'jupe', frame: 'fixed', material: 'water-shield', shape: shieldCone(size.skirtX, size.skirtRadius, 1, 0) }),
    make({ id: 'ice-shield', element: 'bouclier_carburant', frame: 'fixed', material: 'ice', shape: { on: ['ice', 'flip'], fill: iceBlock } }),
    make({
      id: 'telescopes', element: 'proue', frame: 'fixed', material: 'mirror', shape: { fill: dish },
      placement: dishes('telescope', n('proue.telescopes_nombre'), n('proue.telescopes_rayon_cercle'), n('proue.telescopes_diametre_trace'), 0),
    }),
    make({
      // Décalés d'un demi-pas : chaque parabole tombe entre deux télescopes.
      id: 'radars', element: 'radar', frame: 'fixed', material: 'mirror', shape: { fill: dish },
      placement: dishes('radar', n('radar.nombre_dessine'), n('radar.rayon_cercle'), n('radar.diametre'), 0.5),
    }),
    make({
      id: 'metal-sphere', element: 'sphere_metaux', frame: 'fixed', material: 'metal',
      shape: { fill: (b, d) => { const around = Math.max(12, d.count('sphereAround')), r = size.sphereRadius; b.ellipsoid([0, 0, 0], [r, r, r], around, Math.ceil(around / 2)); } },
      placement: { on: ['flip'], list: (state) => [{ id: 'metal-sphere', anchor: flip.spherePosition(state.flip) }] },
    }),
  ];
}
