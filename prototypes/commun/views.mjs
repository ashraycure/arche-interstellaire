// Vues fixes et trajets : tout rend une pose { position, target, up, fov } en double précision (fov vertical, en degrés).
import { add, addScaled, clamp, cross, distance, dot, easeTravel, length, lerp, monotoneCurve, normalize, scale, sub } from './math.mjs';
import { petalFrame } from './meshes.mjs';

function anchors(ark, name) {
  const H = ark.param('petale.longueur'), half = ark.param('petale.grand_cote') / 2;
  const onPetal = (x, y, z) => { const f = petalFrame(ark, 7); return add(add(add(f.position, scale(f.X, x)), scale(f.Y, y)), scale(f.Z, z)); };
  const eye = (frame) => addScaled(frame.position, frame.normal, 0.5);
  switch (name) {
    case 'petalEdge': return onPetal(half * 0.55, H * 0.93, 0);
    case 'petalEdgeEye': return onPetal(half * 1.1, H * 1.13, 520);
    case 'groundTarget': return ark.groundTargetFrame.position;
    case 'groundTargetEye': return eye(ark.groundTargetFrame);
    case 'sphereTarget': return ark.sphereTargetFrame.position;
    case 'sphereTargetEye': return eye(ark.sphereTargetFrame);
    default: throw new Error(`point nommé inconnu : ${name}`);
  }
}

function resolvePoint(ark, spec) {
  if (spec.cartesian) return spec.cartesian.slice();
  if (spec.polar) return ark.polarPoint(...spec.polar);
  if (spec.surface) return ark.surfacePoint(...spec.surface);
  if (spec.cell) return ark.cellPoint(ark.cell(spec.cell), ...spec.offset);
  return anchors(ark, spec.anchor);
}

function resolveUp(ark, mode, position, target) {
  const out = ark.radial(ark.toPolar(position).lon);
  if (mode === 'inward') return scale(out, -1);
  if (mode === 'outward') return out;
  // « axis » : l'axe de l'arche reste horizontal à l'écran.
  const up = cross(sub(target, position), [1, 0, 0]);
  if (length(up) < 1e-6) return [0, 1, 0];
  return normalize(up[1] < 0 ? scale(up, -1) : up);
}

const finish = (ark, sceneKey, pose) => ({ ...pose, clearance: ark.obstacleDistance(pose.position, sceneKey) });
const sceneOfGroup = (group) => (group === 'exterieur' ? 'exterieur' : 'interieur');

export const listViews = (ark, group = null) => ark.data.views.filter((v) => !group || v.group === group);
export const pathOfGroup = (ark, group) => ark.data.paths.find((p) => p.group === group);

/** Groupe de vues et de trajet d'après la scène et ses options : exterieur, interieur, ocean ou vegetation. */
export function groupFor({ scene, ocean, vegetation }) {
  if (scene === 'exterieur') return 'exterieur';
  if (vegetation && vegetation !== '0') return 'vegetation';
  return ocean && ocean !== '0' ? 'ocean' : 'interieur';
}

/** Pose d'une vue fixe. */
export function viewPose(ark, id) {
  const view = ark.data.views.find((v) => v.id === id);
  if (!view) throw new Error(`vue inconnue : ${id}`);
  const position = resolvePoint(ark, view.position), target = resolvePoint(ark, view.target);
  return finish(ark, sceneOfGroup(view.group), { position, target, up: resolveUp(ark, view.up, position, target), fov: view.fov });
}

const pathCache = new WeakMap();
function compilePath(ark, path) {
  let cache = pathCache.get(ark);
  if (!cache) pathCache.set(ark, cache = new Map());
  if (!cache.has(path.id)) cache.set(path.id, buildPath(ark, path));
  return cache.get(path.id);
}

function buildPath(ark, path) {
  const us = (path.keys ?? []).map((k) => k.u);
  const curves = (rows) => { const c = rows[0].map((_, a) => monotoneCurve(us, rows.map((r) => r[a]))); return (u) => c.map((f) => f(u)); };
  const fov = path.keys ? monotoneCurve(us, path.keys.map((k) => k.fov)) : () => path.fov;
  if (path.mode === 'approach') {
    // Autour du point d'arrivée : direction et logarithme de la distance, pour franchir six ordres de grandeur sans à-coup.
    const focus = resolvePoint(ark, path.focus), inward = scale(ark.radial(ark.toPolar(focus).lon), -1);
    const p = path.keys.map((k) => resolvePoint(ark, k.position)), t = path.keys.map((k) => resolvePoint(ark, k.target));
    const dir = curves(p.map((q) => normalize(sub(q, focus)))), far = curves(p.map((q) => [Math.log(distance(q, focus))]));
    const aim = curves(t.map((q) => sub(q, focus))), up = curves(path.keys.map((k, i) => (k.up === 'inward' ? inward : resolveUp(ark, k.up, p[i], t[i]))));
    return (u) => ({ position: addScaled(focus, normalize(dir(u)), Math.exp(far(u)[0])), target: add(focus, aim(u)), up: normalize(up(u)), fov: fov(u) });
  }
  if (path.mode === 'cruise') {
    const { lon, x, altitude } = path.start, perMeter = 1 / (ark.size.degree * ark.size.seaRadius / ark.size.R), speed = ark.bench('oceanSpeed');
    return (u, duration) => {
      const l = lon + u * duration * speed * perMeter, position = ark.surfacePoint(l, x, altitude);
      return { position, target: ark.surfacePoint(l + path.lookAhead * perMeter, x, path.lookAltitude), up: scale(ark.radial(l), -1), fov: path.fov };
    };
  }
  // « surface » : [longitude, x, altitude sur l'océan] ; « cell » : [est, nord, altitude sur le sol]. Altitude en logarithme.
  const c = path.mode === 'cell' ? ark.cell(path.cell) : null;
  const place = (q) => (c ? ark.cellPoint(c, q[0], q[1], Math.exp(q[2])) : ark.surfacePoint(q[0], q[1], Math.exp(q[2])));
  const logged = (q) => [q[0], q[1], Math.log(q[2])];
  const p = curves(path.keys.map((k) => logged(k.position))), t = curves(path.keys.map((k) => logged(k.target)));
  return (u) => { const position = place(p(u)); return { position, target: place(t(u)), up: scale(ark.radial(ark.toPolar(position).lon), -1), fov: fov(u) }; };
}

/** Pose d'un trajet, u de 0 à 1 (temps écoulé / durée). Départ et arrivée doux, sauf pour l'océan, à vitesse constante. */
export function pathPose(ark, id, u, duration = 20) {
  const path = ark.data.paths.find((p) => p.id === id);
  if (!path) throw new Error(`trajet inconnu : ${id}`);
  const at = path.mode === 'cruise' ? clamp(u, 0, 1) : easeTravel(u);
  return finish(ark, sceneOfGroup(path.group), compilePath(ark, path)(at, duration));
}

/** Pose d'une vue, ou d'un trajet si id est celui d'un trajet ; epsilon décale la caméra de epsilon × sa distance à la cible, vers sa droite. */
export function resolvePose(ark, id, u = 0, epsilon = 0, duration = 20) {
  const pose = ark.data.paths.some((p) => p.id === id) ? pathPose(ark, id, u, duration) : viewPose(ark, id);
  if (!epsilon) return pose;
  const { right } = poseBasis(pose);
  return { ...pose, position: addScaled(pose.position, right, epsilon * distance(pose.position, pose.target)) };
}

/** Axes de la caméra d'une pose : right, up, forward, orthonormés (main droite : right × up = -forward). */
export function poseBasis(pose) {
  const forward = normalize(sub(pose.target, pose.position));
  let right = cross(forward, pose.up);
  if (length(right) < 1e-9) right = cross(forward, Math.abs(forward[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]);
  right = normalize(right);
  return { right, up: cross(right, forward), forward };
}
