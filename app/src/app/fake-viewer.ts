// Afficheur factice : tient la pose, l'état et les comptes, ne dessine rien. Pour éprouver le parcours et l'interface sans moteur.
import type { ArkState, Counters, Pose, QualityLevel, Viewer } from './contracts.ts';
import type { Ark } from '../model/index.ts';

const NOTHING: Counters = { drawCalls: 0, triangles: 0, instances: 0 };

export interface FakeViewer extends Viewer {
  /** Images demandées depuis le début. */
  readonly frames: number;
}

export function createFakeViewer(ark: Ark): FakeViewer {
  let state: ArkState = ark.stateAt(0), quality: QualityLevel = 'haut', counted = NOTHING, stale = true, frames = 0;
  let pose: Pose = { position: [0, 0, 1], target: [0, 0, 0], up: [0, 1, 0], fov: 45, frame: 'fixed' };
  return {
    ready: Promise.resolve(),
    info: { engine: 'factice', version: '0', mode: 'none', adapter: null },
    get pose() { return pose; }, get state() { return state; }, get quality() { return quality; }, get frames() { return frames; },
    setPose(next) { pose = next; },
    setState(next) { if (next !== state) { state = next; stale = true; } },
    setQuality(level) { quality = level; stale = true; },
    resize() {},
    render() {
      frames++;
      if (!stale) return;
      const total = ark.count(state, quality);
      counted = { drawCalls: total.parts, triangles: total.drawnTriangles, instances: total.instances };
      stale = false;
    },
    settle: () => Promise.resolve(),
    pick: () => Promise.resolve(null),
    setInsets() {}, setSeam() {},
    anchors(elements, out) { elements.forEach((element, i) => { const at = out[i] ??= { element, x: 0, y: 0, visible: false, occluded: false }; at.element = element; at.visible = false; at.occluded = false; }); out.length = elements.length; },
    highlight() {},
    counters: () => counted,
    dispose() {},
  };
}
