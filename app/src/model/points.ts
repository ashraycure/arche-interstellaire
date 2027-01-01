// Points nommés et vues : des repères qui suivent les paramètres et l'état, et la pose de caméra qu'une vue demande.
import type { ArkState, Frame, Part, PointSpec, Pose, UpMode, Vec3, ViewSpec } from '../app/contracts.ts';
import { cross, length, normalize, scale, sub } from './math.ts';
import { axialAxes, convertFrame, pointIn, polarPoint, radial, toPolar, type LocalFrame } from './frames.ts';
import type { Flip } from './flip.ts';
import type { Geometry } from './geometry.ts';
import type { Ice } from './ice.ts';
import type { Parameters } from '../data/parameters.ts';

/** Un point nommé : son repère local, selon l'état. */
interface NamedPoint { readonly frame: Frame; at(state: ArkState): LocalFrame }

/** Pétale et longitude employés par défaut pour les points qui se répètent autour de l'axe : du côté des vues du dehors, proue à droite. */
const SAMPLE_PETAL = 5;
const SAMPLE_LONGITUDE = 90;

export function createPoints(geometry: Geometry, ice: Ice, flip: Flip, parameters: Parameters, parts: readonly Part[]) {
  const { size, cell, cells, cellPoint, surfaceFrame, capOuterAt, sourceRadius, settings } = geometry;

  // Axes locaux. Sur l'axe et autour : X vers la proue, Y vers l'extérieur. Au sol : X est, Y haut, Z sud. Sur un pétale : X en travers,
  // Y vers le grand bord, Z du côté qui émet.
  const axial = (frame: Frame, x: (state: ArkState) => number, r: (state: ArkState) => number = () => 0, lon = SAMPLE_LONGITUDE): NamedPoint =>
    ({ frame, at: (state) => ({ position: polarPoint(x(state), r(state), lon), ...axialAxes(lon) }) });
  const fixedAxis = (frame: Frame, x: number, r = 0): NamedPoint => axial(frame, () => x, () => r);
  const ground = (lon: number, x: number, altitude: number): NamedPoint => ({ frame: 'body', at: () => surfaceFrame(lon, x, altitude) });
  const onPetal = (share: number): NamedPoint => ({
    frame: 'fixed', at: (state) => { const f = flip.petalFrame(SAMPLE_PETAL, state.flip); return { ...f, position: pointIn(f, [0, size.petalLength * share, 0]) }; },
  });
  /** Glace du côté où il y en a le plus. */
  const iceSide = (state: ArkState) => {
    const moved = flip.iceTransfer(state.flip), side = moved > 0.5 ? -1 : 1, shape = ice.shape(ice.mass * (1 - state.ice) * Math.max(moved, 1 - moved));
    return { side, shape };
  };
  const iceFace = (state: ArkState): number => { const { side, shape } = iceSide(state); return side * (size.halfLength + size.iceClearance + shape.thickness); };
  const shieldEnd = (x: number, r: number): NamedPoint => axial('fixed', (state) => flip.waterShield(state.flip).side * (Math.abs(x) + size.corollaClearance), () => r);
  const body = parameters.number('arche.masse_corps');
  const centerOfMass = (state: ArkState): number => {
    const mass = ice.mass * (1 - state.ice), { side, shape } = iceSide(state);
    return mass * side * (size.halfLength + ice.centroid(shape)) / (mass + body);
  };
  const silhouette = cell(settings.silhouetteCell), town = cells.find((c) => c.nature === 'ville');
  const [tentWest, tentEast] = parameters.list<number>('tente_froide.longitudes'), tent = (tentWest + tentEast) / 2;
  const capRadius = (size.neckRadius + size.radius) / 2;

  /**
   * Un exemplaire d'une pièce, désigné par son rang (part de leur nombre) : le point la suit où qu'elle aille. X vers la proue, Y en s'éloignant
   * de l'axe, Z autour. `otherwise` : où regarder quand cet état ne montre pas la pièce.
   */
  const onPart = (id: string, share: number, otherwise: (state: ArkState) => LocalFrame): NamedPoint => {
    const part = parts.find((p) => p.id === id);
    if (!part) throw new Error(`pièce absente : ${id}`);
    return { frame: part.frame, at: (state) => {
      const { anchors, count } = part.placement(state);
      if (!count) return otherwise(state);
      const k = 3 * Math.floor(share * count), position: Vec3 = [anchors[k], anchors[k + 1], anchors[k + 2]];
      const { r, lon } = toPolar(position);
      return { position, ...axialAxes(r > 1 ? lon : SAMPLE_LONGITUDE) };
    } };
  };
  const halfTurned = (point: NamedPoint): NamedPoint => ({ frame: point.frame, at: (state) => { const f = point.at(state); return { position: f.position, X: [-f.X[0], -f.X[1], -f.X[2]], Y: f.Y, Z: [-f.Z[0], -f.Z[1], -f.Z[2]] }; } });
  const skirtEdge = shieldEnd(size.skirtX, size.skirtRadius), iceMiddle = axial('fixed', iceFace, (state) => (ice.bore + ice.frontRadius(iceSide(state).shape.thickness)) / 2), hullMiddle = fixedAxis('body', 0, size.radius);
  /** Rang, parmi douze pièces régulières, de celle qui est du côté des vues du dehors. */
  const FACING = SAMPLE_LONGITUDE / 360;

  /** Points nommés, sous le nom qu'emploie le contenu. */
  const named: Readonly<Record<string, NamedPoint>> = {
    centre_corps: fixedAxis('fixed', 0),
    palier: fixedAxis('fixed', parameters.number('arche.position_palier')),
    pointe_poupe: fixedAxis('fixed', size.sternTip),
    pointe_proue: fixedAxis('fixed', size.mastLength),
    sphere_metaux: { frame: 'fixed', at: (state) => ({ position: flip.spherePosition(state.flip), ...axialAxes(SAMPLE_LONGITUDE) }) },
    centre_masse: axial('fixed', centerOfMass),
    attache_petale: onPetal(0), milieu_petale: onPetal(0.5), bord_petale: onPetal(1),
    bord_jupe: shieldEnd(size.skirtX, size.skirtRadius), bord_cone: shieldEnd(size.coneX, size.coneRadius),
    face_glace: axial('fixed', iceFace, (state) => (ice.bore + ice.frontRadius(iceSide(state).shape.thickness)) / 2),
    bord_glace: axial('fixed', iceFace, (state) => ice.frontRadius(iceSide(state).shape.thickness)),
    coque: fixedAxis('body', 0, size.radius),
    bord_avant: fixedAxis('body', size.halfLength, size.radius), bord_arriere: fixedAxis('body', -size.halfLength, size.radius),
    fond_avant: fixedAxis('body', capOuterAt(capRadius).x, capRadius), fond_arriere: fixedAxis('body', -capOuterAt(capRadius).x, capRadius),
    col_avant: fixedAxis('body', size.neckHalf), col_arriere: fixedAxis('body', -size.neckHalf),
    moyeu: fixedAxis('body', 0, size.hubInner),
    soleil_interieur: fixedAxis('body', 0, sourceRadius(0)),
    silhouette: ground(silhouette.lon, silhouette.x, size.groundAltitude),
    ...(town ? { ville: ground(town.lon, town.x, size.groundAltitude) } : {}),
    // Pris sur les pièces elles-mêmes. Le bloc de paroi en coupe n'existe que corps ouvert, le quai et la station que ligne déployée.
    // Le bloc est retourné d'un demi-tour autour du rayon, contre le bord est du secteur : son repère aussi, pour qu'un écart garde son sens (le long du bloc, vers le dehors, vers l'ouverture).
    bloc_coupe: halfTurned(onPart('block-sections', 0, (state) => { const lon = state.opening.longitude + state.opening.width / 2; return { position: polarPoint(0, size.radius, lon), ...axialAxes(lon) }; })),
    passerelle: onPart('walkway-suit', 0, hullMiddle.at),
    bride: onPart('wall-bridles', 3 / 4, hullMiddle.at),
    quai: onPart('shuttle-quay', 0, skirtEdge.at), station: onPart('shuttle-station', 0, skirtEdge.at),
    emetteur: onPart('emitter', 0, () => ({ position: [size.sternTip, 0, 0], ...axialAxes(SAMPLE_LONGITUDE) })),
    vaisseau_mat: onPart('mast-landers', FACING, skirtEdge.at),
    telescope: onPart('telescopes', FACING, iceMiddle.at), parabole: onPart('radars', FACING, iceMiddle.at),
    tente_froide: ground(tent, 0, size.groundAltitude + parameters.number('tente_froide.hauteur')),
    ...Object.fromEntries(geometry.reliefLongitudes.map((lon, k) => [`relief_${k + 1}`, ground(lon, 0, size.reliefHeight)])),
  };

  /** Repère local d'un point nommé, et le référentiel où il est donné. */
  function namedPoint(name: string, state: ArkState): LocalFrame & { readonly frame: Frame } {
    if (!Object.hasOwn(named, name)) throw new Error(`point nommé inconnu : ${name}`);
    return { ...named[name].at(state), frame: named[name].frame };
  }

  /** Position d'un point, dans le référentiel demandé. */
  function resolvePoint(spec: PointSpec, frame: Frame, state: ArkState): Vec3 {
    if ('polar' in spec) return polarPoint(...spec.polar);
    if ('ground' in spec) return convertFrame(geometry.surfacePoint(...spec.ground), 'body', frame, state.rotation);
    if ('cell' in spec) return convertFrame(cellPoint(cell(spec.cell), ...spec.offset), 'body', frame, state.rotation);
    const point = namedPoint(spec.named, state);
    return convertFrame(pointIn(point, spec.offset), point.frame, frame, state.rotation);
  }

  /** Direction du haut à une position, dans le même repère qu'elle. */
  function resolveUp(mode: UpMode, position: Vec3, target: Vec3): Vec3 {
    const out = radial(toPolar(position).lon);
    if (mode === 'outward') return out;
    if (mode === 'inward') return scale(out, -1);
    // L'axe de l'arche reste horizontal à l'écran.
    const up = cross(sub(target, position), [1, 0, 0]);
    if (length(up) < 1e-6) return [0, 1, 0];
    return normalize(up[1] < 0 ? scale(up, -1) : up);
  }

  /** Pose que demande une vue, pour un état. À recalculer si l'état change : les points nommés suivent. */
  function resolveView(view: ViewSpec, state: ArkState): Pose {
    const position = resolvePoint(view.position, view.frame, state), target = resolvePoint(view.target, view.frame, state);
    return { position, target, up: resolveUp(view.up, position, target), fov: view.fov, frame: view.frame };
  }

  return { pointNames: Object.keys(named), namedPoint, resolvePoint, resolveUp, resolveView };
}
export type Points = ReturnType<typeof createPoints>;

/** Axes de la caméra d'une pose, orthonormés : right × up = -forward. */
export function poseBasis(pose: Pick<Pose, 'position' | 'target' | 'up'>): { readonly right: Vec3; readonly up: Vec3; readonly forward: Vec3 } {
  const forward = normalize(sub(pose.target, pose.position));
  let right = cross(forward, pose.up);
  if (length(right) < 1e-9) right = cross(forward, Math.abs(forward[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]);
  right = normalize(right);
  return { right, up: cross(right, forward), forward };
}

/** La même pose, exprimée dans l'autre référentiel à l'instant où le corps a tourné de `rotation`. */
export const convertPose = (pose: Pose, frame: Frame, rotation: number): Pose => (pose.frame === frame ? pose : {
  position: convertFrame(pose.position, pose.frame, frame, rotation), target: convertFrame(pose.target, pose.frame, frame, rotation),
  up: convertFrame(pose.up, pose.frame, frame, rotation), fov: pose.fov, frame,
});
