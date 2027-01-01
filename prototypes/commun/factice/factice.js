// Page factice : respecte le contrat de la section 7 du brief 2.1 pour éprouver les outils de mesure sans moteur.
// Dessine des triangles en instances en WebGL 2, avec un peu de calcul par image côté processeur.
//
// Pannes provoquées, pour éprouver le signalement des échecs :
//   backend=webgpu : repli silencieux sur WebGL 2 (le banc doit le refuser)
//   panne=erreur   : état « error » ; panne=muette : « ready » jamais tenue ; panne=exception : exception au démarrage
//   panne=trajet   : erreur au milieu du trajet
const params = new URLSearchParams(location.search);
const failureMode = params.get('panne');
if (failureMode === 'exception') throw new Error('exception provoquée');

const WARMUP_S = 3;
const INSTANCES = 20000;
const WORK = 60000;

const [width, height] = (params.get('res') ?? '1280x720').split('x').map(Number);
const mode = params.get('mode') ?? 'libre';
const duration = Number(params.get('duree') ?? 20);
const canvas = document.getElementById('view');
const counter = document.getElementById('counter');
canvas.width = width;
canvas.height = height;

let resolveReady;
const bench = window.__bench = {
  state: 'loading', error: null, result: null, info: null,
  ready: new Promise((resolve) => { resolveReady = resolve; }),
  setView,
};

const gl = canvas.getContext('webgl2', { antialias: true });
const program = gl.createProgram();
for (const [type, source] of [
  [gl.VERTEX_SHADER, `#version 300 es
    uniform float time; uniform float shift; uniform float aspect; out vec3 color;
    void main() {
      float i = float(gl_InstanceID);
      float a = i * 2.399963 + time * 0.3; float r = sqrt(i / ${INSTANCES}.0);
      vec2 corner = vec2(gl_VertexID == 1 ? 1.0 : 0.0, gl_VertexID == 2 ? 1.0 : 0.0) * 0.02;
      gl_Position = vec4((r * cos(a) + corner.x + shift) / aspect, r * sin(a) + corner.y, 0.0, 1.0);
      color = 0.5 + 0.5 * cos(vec3(0.0, 2.0, 4.0) + i * 0.001);
    }`],
  [gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float; in vec3 color; out vec4 result;
    void main() { result = vec4(color, 1.0); }`],
]) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program, shader);
}
gl.linkProgram(program);
gl.useProgram(program);
const uniforms = Object.fromEntries(['time', 'shift', 'aspect'].map((name) => [name, gl.getUniformLocation(program, name)]));

let sink = 0;
function draw(time, shift = 0) {
  for (let i = 0; i < WORK; i++) sink += Math.sin(i + time);
  gl.viewport(0, 0, width, height);
  gl.clearColor(0.02, 0.03, 0.08, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(uniforms.time, time);
  gl.uniform1f(uniforms.shift, shift);
  gl.uniform1f(uniforms.aspect, width / height);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, 3, INSTANCES);
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
let frozen = false;

async function setView(id, u = 0, epsilon = 0) {
  frozen = true;
  await nextFrame();
  draw(u * 10 + id.length, epsilon);
  await nextFrame();
  await nextFrame();
}

function runFree(start) {
  const loop = (now) => {
    if (frozen) return;
    draw((now - start) / 1000);
    counter.textContent = `${Math.round(now)} ms`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function runPath() {
  const warmupStart = performance.now();
  const intervals = [];
  let start = null;
  let previous = null;
  bench.state = 'running'; // chauffe comprise, comme banc.mjs
  const loop = (now) => {
    draw((now - warmupStart) / 1000);
    if (start === null && now - warmupStart >= WARMUP_S * 1000) { start = now; } else if (start !== null) {
      intervals.push(now - previous);
      if (failureMode === 'trajet' && now - start > 500) { bench.error = 'panne provoquée au milieu du trajet'; bench.state = 'error'; return; }
      if (now - start >= duration * 1000) {
        bench.result = { intervals, duration, info: bench.info };
        bench.state = 'done';
        return;
      }
    }
    previous = now;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

bench.info = { engine: 'factice', version: '1', backend: 'webgl2', resolution: [width, height], drawCalls: 1, triangles: INSTANCES, instances: INSTANCES };
if (failureMode === 'erreur') { bench.error = 'panne provoquée au chargement'; bench.state = 'error'; } else if (failureMode !== 'muette') {
  draw(0);
  gl.finish();
  await nextFrame();
  await nextFrame();
  bench.state = 'ready';
  resolveReady();
  if (mode === 'trajet') runPath(); else runFree(performance.now());
}
