// Esquisse : un afficheur minimal, en WebGL 2 nu, pour juger les cadrages du parcours sans le vrai rendu.
// Couleurs à plat et une lumière sommaire ; ni ombres, ni halo, ni voile d'air. Ne sert qu'à la page de développement.
import type { ArkState, Counters, Mesh, Part, ChromeInsets, PickResult, Pose, QualityLevel, Viewer } from '../contracts.ts';
import { type Ark, bodyToFixed, convertPose, instanceMatrix, partChanges, poseBasis } from '../../model/index.ts';

const VERTEX = `#version 300 es
in vec3 position; in vec3 normal; in vec3 tint;
uniform mat4 model; uniform mat4 view; uniform vec2 lens; uniform vec3 eyeBody; uniform mat3 toBody;
out vec3 n; out vec3 c; out vec3 body; out float depth;
void main() {
  vec3 p = (model * vec4(position, 1.)).xyz; body = toBody * p + eyeBody; n = mat3(model) * normal; c = tint;
  vec3 e = (view * vec4(p, 1.)).xyz; depth = -e.z;
  gl_Position = vec4(e.x * lens.x, e.y * lens.y, 0., -e.z);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 n; in vec3 c; in vec3 body; in float depth; out vec4 color;
uniform vec3 base; uniform float alpha; uniform float glow; uniform bool inner; uniform vec3 opening; uniform mat3 toBody;
void main() {
  if (depth < .05) discard;
  if (opening.z > .5) { float lon = degrees(atan(body.z, -body.y)); if (abs(mod(lon - opening.x + 540., 360.) - 180.) < opening.y * .5) discard; }
  gl_FragDepth = log2(1. + depth) / 24.;
  vec3 m = normalize(n); if (!gl_FrontFacing) m = -m;
  vec3 up = vec3(0., -normalize(body.yz)); float light = inner ? .35 + .65 * max(0., dot(toBody * m, up)) : .12 + .75 * max(0., dot(m, normalize(vec3(-.35, .75, -.55))));
  color = vec4(pow(base * c * light + base * glow, vec3(1. / 2.2)), alpha);
}`;

interface Drawn { readonly part: Part; vao: WebGLVertexArrayObject | null; count: number; wide: boolean }

export function createSketchViewer(ark: Ark, canvas: HTMLCanvasElement): Viewer {
  const context = canvas.getContext('webgl2', { antialias: true });
  if (!context) throw new Error('WebGL 2 indisponible');
  const gl = context, program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('programme refusé');
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'programme refusé');
  }
  ['position', 'normal', 'tint'].forEach((name, i) => gl.bindAttribLocation(program, i, name));
  gl.linkProgram(program); gl.useProgram(program); gl.enable(gl.DEPTH_TEST); gl.clearColor(0.012, 0.016, 0.026, 1); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const at = (name: string): WebGLUniformLocation | null => gl.getUniformLocation(program, name);
  const u = Object.fromEntries(['model', 'view', 'lens', 'eyeBody', 'toBody', 'base', 'alpha', 'glow', 'inner', 'opening'].map((name) => [name, at(name)]));

  const drawn: Drawn[] = ark.parts.map((part) => ({ part, vao: null, count: 0, wide: false }));
  let state: ArkState = ark.stateAt(0), applied: ArkState | null = null, quality: QualityLevel = 'bas', counted: Counters = { drawCalls: 0, triangles: 0, instances: 0 };
  let insets: ChromeInsets = { left: 0, top: 0, right: 0, bottom: 0 }, ratio = 1;
  let pose: Pose = { position: [-40000, 0, 0], target: [0, 0, 0], up: [0, 1, 0], fov: 45, frame: 'fixed' };

  function upload(item: Drawn, mesh: Mesh): void {
    if (item.vao) gl.deleteVertexArray(item.vao);
    item.vao = gl.createVertexArray(); gl.bindVertexArray(item.vao);
    [mesh.positions, mesh.normals, mesh.colors].forEach((data, i) => {
      if (!data) { gl.disableVertexAttribArray(i); gl.vertexAttrib3f(i, 1, 1, 1); return; }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    item.count = mesh.triangleCount * 3; item.wide = mesh.indices instanceof Uint32Array;
  }

  function render(): void {
    for (const change of partChanges(ark.parts, applied, state)) if (change.shape) {
      const item = drawn.find((d) => d.part === change.part);
      if (item) upload(item, change.part.shape(state, quality)[0].mesh);
    }
    applied = state;
    const view = convertPose(pose, 'fixed', state.rotation), { right, up, forward } = poseBasis(view), eyeBody = convertPose(pose, 'body', state.rotation).position;
    const inhabited = ark.region(eyeBody) === 'habitat', matrix = new Float64Array(16), half = Math.tan(pose.fov * Math.PI / 360);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.viewport((insets.left - insets.right) / 2 * ratio, (insets.bottom - insets.top) / 2 * ratio, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // Repère de la pièce, origine à la caméra, puis repère de la caméra.
    const X = [bodyToFixed([1, 0, 0], state.rotation), bodyToFixed([0, 1, 0], state.rotation), bodyToFixed([0, 0, 1], state.rotation)];
    const axes = (frame: string) => (frame === 'body' ? X : [[1, 0, 0], [0, 1, 0], [0, 0, 1]]), dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    gl.uniform2f(u['lens'], canvas.height / canvas.width / half, 1 / half);
    let calls = 0, triangles = 0, instances = 0;
    for (const solid of [true, false]) {
      if (solid) gl.disable(gl.BLEND); else gl.enable(gl.BLEND);
      gl.depthMask(solid);
      for (const { part, vao, count, wide } of drawn) {
        const material = ark.materials[part.material];
        if (!vao || !count || part.reach !== undefined || material.opacity >= 1 !== solid) continue;
        const placed = part.placement(state), base = axes(part.frame), eye = part.frame === 'body' ? eyeBody : view.position, back = [-forward[0], -forward[1], -forward[2]];
        gl.bindVertexArray(vao);
        gl.uniformMatrix4fv(u['view'], false, base.flatMap((axis) => [dot(axis, right), dot(axis, up), dot(axis, back), 0]).concat([0, 0, 0, 1]));
        // Repère de la pièce → repère du corps, pour la coupe et la lumière du dedans.
        gl.uniformMatrix3fv(u['toBody'], false, part.frame === 'body' ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : [0, 1, 2].flatMap((k) => X.map((axis) => axis[k])));
        gl.uniform3f(u['eyeBody'], ...(eyeBody as [number, number, number]));
        gl.uniform1f(u['alpha'], inhabited ? material.opacity : Math.min(material.opacity, 0.5)); gl.uniform1f(u['glow'], material.emissive * (material.followsEngines ? state.engines : 1));
        gl.uniform1i(u['inner'], material.lighting === 'interior' ? 1 : 0); gl.uniform3f(u['opening'], state.opening.longitude, state.opening.width, part.cut && state.opening.width > 0 ? 1 : 0);
        for (let i = 0; i < placed.count; i++) {
          instanceMatrix(placed, i, eye, matrix);
          gl.uniformMatrix4fv(u['model'], false, Float32Array.from(matrix));
          const tint = placed.colors ? [0, 1, 2].map((k) => (placed.colors?.[3 * i + k] ?? 1) * material.colorLinear[k]) : material.colorLinear;
          gl.uniform3f(u['base'], tint[0], tint[1], tint[2]);
          gl.drawElements(gl.TRIANGLES, count, wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
          calls++; instances++; triangles += count / 3;
        }
      }
    }
    counted = { drawCalls: calls, triangles, instances };
  }

  /** Un sommet de la première pièce qui représente l'élément, sans savoir s'il est caché : de quoi placer une étiquette à l'essai. */
  function anchor(element: string): readonly [number, number] | null {
    const part = ark.parts.find((p) => p.element === element), placed = part?.placement(state);
    if (!part || !placed?.count) return null;
    const { positions } = part.shape(state, 'bas')[0].mesh, view = convertPose(pose, part.frame, state.rotation), { right, up, forward } = poseBasis(view), m = instanceMatrix(placed, 0, view.position, new Float64Array(16));
    const k = 3 * Math.floor(positions.length / 6), p = [0, 1, 2].map((i) => m[i] * positions[k] + m[4 + i] * positions[k + 1] + m[8 + i] * positions[k + 2] + m[12 + i]);
    const along = (v: readonly number[]): number => p[0] * v[0] + p[1] * v[1] + p[2] * v[2], depth = along(forward), width = canvas.width / ratio, height = canvas.height / ratio, scale = height / 2 / Math.tan(pose.fov * Math.PI / 360) / depth;
    return depth > 0 ? [width / 2 + (insets.left - insets.right) / 2 + along(right) * scale, height / 2 - (insets.bottom - insets.top) / 2 - along(up) * scale] : null;
  }

  return {
    ready: Promise.resolve(), info: { engine: 'esquisse', version: '0', mode: 'webgl2', adapter: null },
    get pose() { return pose; }, get state() { return state; }, get quality() { return quality; },
    setPose(next) { pose = next; }, setState(next) { state = next; }, setQuality(level) { quality = level; applied = null; },
    setInsets(next) { insets = next; }, setSeam() {}, highlight() {},
    anchors(elements, out) {
      elements.forEach((element, i) => { const at = out[i] ??= { element, x: 0, y: 0, visible: false, occluded: false }, found = anchor(element); at.element = element; at.visible = found !== null; if (found) [at.x, at.y] = found; });
      out.length = elements.length;
    },
    resize(width, height, pixelRatio) { ratio = pixelRatio; canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); },
    render, settle: () => Promise.resolve(),
    pick: (): Promise<PickResult | null> => Promise.resolve(null), counters: () => counted, dispose() {},
  };
}
