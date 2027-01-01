// Vol libre : clavier et souris → une pose de caméra. Ne dessine rien.
import { add, addScaled, clamp, cross, dot, length, normalize, rotateAround, scale } from './math.mjs';
import { poseBasis } from './views.mjs';

// Codes de touches physiques : KeyW/KeyA/KeyS/KeyD sont Z Q S D sur un clavier français, W A S D sur un clavier américain.
const KEYS = {
  KeyW: ['forward', 1], KeyS: ['forward', -1], KeyD: ['right', 1], KeyA: ['right', -1], Space: ['rise', 1], KeyC: ['rise', -1],
  ArrowUp: ['pitch', 1], ArrowDown: ['pitch', -1], ArrowLeft: ['yaw', 1], ArrowRight: ['yaw', -1],
};

/**
 * Commande de vol. element reçoit la souris (glisser pour regarder, molette pour la vitesse) ; le clavier s'écoute sur la fenêtre.
 * update(dt) avance de dt secondes et rend la pose { position, target, up, fov, clearance }.
 */
export function createFlight(ark, sceneKey, pose, element = null) {
  const rule = ark.bench('flight'), held = new Set();
  let position, forward, up, fov, velocity = [0, 0, 0], factor = 1, boost = false, drag = null, look = [0, 0];

  function setPose(next) {
    const b = poseBasis(next);
    position = next.position.slice(); forward = b.forward; up = b.up; fov = next.fov; velocity = [0, 0, 0];
  }
  setPose(pose);

  const inside = () => { const q = ark.toPolar(position); return q.r < ark.size.seaRadius && Math.abs(q.x) < ark.size.halfLength && Math.abs(q.x) < ark.capAirAt(Math.max(q.r, ark.size.neckAirRadius)).x; };
  /** Verticale du lieu : vers l'axe à l'intérieur ; dehors, aucune. */
  const localUp = () => (inside() ? scale(ark.radial(ark.toPolar(position).lon), -1) : null);

  const onKey = (down) => (event) => {
    boost = event.shiftKey;
    if (!KEYS[event.code] || event.ctrlKey || event.metaKey || event.altKey) { if (!down) held.delete(event.code); return; }
    if (down) held.add(event.code); else held.delete(event.code);
    event.preventDefault();
  };
  const listeners = [];
  const listen = (target, type, handler, options) => { target.addEventListener(type, handler, options); listeners.push(() => target.removeEventListener(type, handler, options)); };
  if (element) {
    listen(window, 'keydown', onKey(true)); listen(window, 'keyup', onKey(false)); listen(window, 'blur', () => held.clear());
    listen(element, 'pointerdown', (e) => { drag = [e.clientX, e.clientY]; element.setPointerCapture?.(e.pointerId); });
    listen(element, 'pointermove', (e) => { if (drag) { look[0] += e.clientX - drag[0]; look[1] += e.clientY - drag[1]; drag = [e.clientX, e.clientY]; } });
    for (const type of ['pointerup', 'pointercancel']) listen(element, type, () => { drag = null; });
    listen(element, 'wheel', (e) => { factor = clamp(factor * rule.wheel ** -Math.sign(e.deltaY), 0.02, 50); e.preventDefault(); }, { passive: false });
  }

  function update(dt) {
    const step = Math.min(dt, 0.1), input = { forward: 0, right: 0, rise: 0, pitch: 0, yaw: 0 };
    for (const code of held) input[KEYS[code][0]] += KEYS[code][1];
    const vertical = localUp();
    // Regard : lacet autour de la verticale du lieu, tangage autour de la droite de la caméra.
    const yaw = -look[0] * rule.mouse + input.yaw * step * 1.2, pitch = -look[1] * rule.mouse + input.pitch * step * 0.9;
    look = [0, 0];
    const axis = vertical && Math.abs(dot(vertical, up)) > 0.1 ? scale(vertical, Math.sign(dot(vertical, up))) : up;
    if (yaw) { forward = rotateAround(forward, axis, yaw); up = rotateAround(up, axis, yaw); }
    let right = normalize(cross(forward, up));
    if (pitch) {
      const next = rotateAround(forward, right, pitch);
      if (!vertical || Math.abs(dot(next, vertical)) < 0.995 || Math.abs(dot(next, vertical)) < Math.abs(dot(forward, vertical))) forward = next;
    }
    // Roulis ramené en douceur vers la verticale du lieu.
    if (vertical) up = normalize(addScaled(up, vertical, 1 - Math.exp(-rule.rollReturn * step)));
    right = normalize(cross(forward, up)); up = cross(right, forward); forward = normalize(forward);
    const clearance = ark.obstacleDistance(position, sceneKey);
    const speed = clamp(clearance * rule.speedPerDistance, rule.minSpeed, rule.maxSpeed) * factor * (boost ? rule.boost : 1);
    let wish = add(add(scale(forward, input.forward), scale(right, input.right)), scale(vertical ?? up, input.rise));
    if (length(wish) > 1) wish = normalize(wish);
    velocity = add(velocity, scale(add(scale(wish, speed), scale(velocity, -1)), 1 - Math.exp(-step / rule.smoothing)));
    const wasInside = !!vertical;
    position = addScaled(position, velocity, step);
    if (wasInside) keepInside();
    return { position: position.slice(), target: add(position, forward), up: up.slice(), fov, clearance };
  }

  /** À l'intérieur, on ne traverse ni le sol ni les fonds ; on sort par l'ouverture de la scène extérieure. */
  function keepInside() {
    const q = ark.toPolar(position);
    if (sceneKey === 'exterieur' && ark.inCutaway(q.lon) && Math.abs(q.x) < ark.cutaway.halfLength) return;
    const ground = ark.terrainAltitude(q.lon, q.x) + rule.floor, r = clamp(q.r, ark.size.neckAirRadius + 1, ark.size.seaRadius - ground);
    const wall = ark.capAirAt(r).x - 1, x = clamp(q.x, -wall, wall);
    const floor = Math.abs(x) < ark.size.spindleHalf ? Math.max(r, ark.spindleRadius(x) + 1) : r;
    if (floor !== q.r || x !== q.x) position = ark.polarPoint(x, floor, q.lon);
  }

  return { update, setPose, dispose: () => listeners.splice(0).forEach((f) => f()), get speedFactor() { return factor; } };
}
