// Passage de la corolle à la proue : où en est chaque pièce fixe, selon la variable d'état « flip ».
// Mouvement du document 09, « Comment le projet l'anime » ; découpage dans contenu/representation/bascule.yaml.
import type { Vec3 } from '../app/contracts.ts';
import type { FlipTimeline, Span } from '../data/content.ts';
import { add, clamp, cross, DEG, lerp, rotateAround, scale, smoothstep, wrapDegrees } from './math.ts';
import { polarPoint, radial, type LocalFrame } from './frames.ts';
import type { Geometry } from './geometry.ts';

/** Câbles ou bouclier déployés d'un bout de l'arche : côté (-1 poupe, +1 proue) et part de leur étendue. */
export interface Rigging { readonly side: 1 | -1; readonly extent: number }

export function createFlip({ size, parameters }: Geometry, timeline: FlipTimeline) {
  const during = (span: Span, flip: number): number => smoothstep(span[0], span[1], flip);
  const rimX = size.halfLength + size.corollaClearance;
  const firstLongitude = parameters.number('petale.decalage_angulaire') / DEG;

  /** Longitude du milieu d'un pétale, dans le repère fixe. */
  const petalLongitude = (index: number): number => firstLongitude + 360 * index / size.petalCount;

  /** Petit bord des pétales (x, r), angle avec l'axe compté depuis l'arrière (de 30° à 150°), demi-tour sur la longueur. Radians. */
  function corolla(flip: number): { x: number; r: number; angle: number; roll: number } {
    const travel = during(timeline.glide, flip);
    return {
      x: lerp(-rimX, rimX, travel),
      r: size.corollaRadius + (size.flipRadius - size.corollaRadius) * (during(timeline.spread, flip) - during(timeline.settle, flip)),
      angle: lerp(size.petalAngle, Math.PI - size.petalAngle, travel),
      roll: Math.PI * during(timeline.roll, flip),
    };
  }

  /** Repère d'un pétale : origine au milieu du petit bord, X en travers, Y du petit bord vers le grand, Z du côté qui émet. */
  function petalFrame(index: number, flip: number): LocalFrame {
    const { x, r, angle, roll } = corolla(flip), lon = petalLongitude(index), out = radial(lon);
    const Y = add([-Math.cos(angle), 0, 0], scale(out, Math.sin(angle)));
    // Pivoter de 120° laisserait les moteurs tournés vers l'arrière : le pétale fait aussi un demi-tour sur sa longueur.
    const Z = rotateAround([-Math.sin(angle), -out[1] * Math.cos(angle), -out[2] * Math.cos(angle)], Y, roll);
    return { position: polarPoint(x, r, lon), X: cross(Y, Z), Y, Z };
  }

  /** Part du bouclier d'eau en place, et de quel côté. */
  const waterShield = (flip: number): Rigging => (flip < timeline.shieldFill[0]
    ? { side: -1, extent: 1 - during(timeline.shieldDrain, flip) } : { side: 1, extent: during(timeline.shieldFill, flip) });
  /** Haubans de la corolle : rentrés pendant que les pétales voyagent. */
  const stays = (flip: number): Rigging => (flip < timeline.settle[0]
    ? { side: -1, extent: 1 - during(timeline.spread, flip) } : { side: 1, extent: during(timeline.settle, flip) });
  /** Part de la glace déjà passée à la poupe. */
  const iceTransfer = (flip: number): number => clamp((flip - timeline.ice[0]) / (timeline.ice[1] - timeline.ice[0]), 0, 1);
  /** Haubans de la glace : détendus avant que la sphère, où ils se nouent, quitte la proue ; retendus à la poupe quand elle y est. */
  const iceStays = (flip: number): Rigging => (flip < timeline.iceStaysTighten[0]
    ? { side: 1, extent: 1 - during(timeline.iceStaysSlacken, flip) } : { side: -1, extent: during(timeline.iceStaysTighten, flip) });
  /** Ce que porte la face avant de la glace, télescopes et radars : rangé pendant que les haubans se détendent, avant que la glace parte. */
  const iceGear = (flip: number): number => 1 - during(timeline.iceStaysSlacken, flip);

  // ─── Trajet de la sphère des métaux ───
  // Par l'axe, le palier, ses câbles et le mât lui barrent la route. Elle passe donc par le dehors, dans le plan du milieu d'un vide entre deux
  // pétales : ils la croisent sans la toucher. Elle quitte l'axe droit vers le large, s'arrondit vers la poupe, longe la coque, et redescend.
  const firstGap = firstLongitude + 180 / size.petalCount, gapStep = 360 / size.petalCount;
  const sphereLongitude = firstGap + gapStep * Math.round(wrapDegrees(timeline.sphereLongitude - firstGap) / gapStep);
  /** Rayon où elle longe la coque : celui du petit bord des pétales, ou plus loin si sa taille le demande. */
  const cruise = Math.max(size.flipRadius, size.radius + size.corollaClearance + 2 * size.sphereRadius);
  /** Rayon du virage : elle est à sa hauteur de croisière avant d'atteindre le bord du corps. */
  const bend = Math.min(cruise, size.sphereX - size.halfLength), climb = cruise - bend, turn = bend * Math.PI / 2, halfWay = climb + turn + size.sphereX - bend;
  /** Position sur la première moitié du trajet, à tant de mètres de la proue ; la seconde est son image dans un miroir. */
  function departure(along: number): { x: number; r: number } {
    if (along <= climb) return { x: size.sphereX, r: along };
    if (along >= climb + turn) return { x: size.sphereX - bend - (along - climb - turn), r: cruise };
    const angle = (along - climb) / bend;
    return { x: size.sphereX - bend * (1 - Math.cos(angle)), r: climb + bend * Math.sin(angle) };
  }
  function spherePosition(flip: number): Vec3 {
    const along = 2 * halfWay * during(timeline.sphere, flip), { x, r } = departure(Math.min(along, 2 * halfWay - along));
    return polarPoint(along <= halfWay ? x : -x, r, sphereLongitude);
  }

  return { petalLongitude, corolla, petalFrame, waterShield, stays, iceTransfer, iceStays, iceGear, spherePosition };
}
export type Flip = ReturnType<typeof createFlip>;
