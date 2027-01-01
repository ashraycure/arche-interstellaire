// Le bouclier de glace, les câbles qui le tiennent, ce qu'il porte (télescopes, radars), et le bouclier d'eau. Groupe « boucliers ».
import type { ArkState, Part } from '../../app/contracts.ts';
import { add, lerp, scale, sub } from '../math.ts';
import { polarPoint, radial, type LocalFrame } from '../frames.ts';
import { frameQuaternion } from '../geometry.ts';
import { ring, straight, type Builder, type InstanceSpec } from '../mesh.ts';
import { cableBetween, unitCable, type Detail, type PartMaker, type Workshop } from './part.ts';

/** Glace trop mince pour qu'un maillage ait un sens, en mètres. */
const NEGLIGIBLE = 1e-3;

export function shieldParts({ geometry, ice, flip }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings } = geometry;
  const n = (id: string): number => parameters.number(id);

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
  ];
}
