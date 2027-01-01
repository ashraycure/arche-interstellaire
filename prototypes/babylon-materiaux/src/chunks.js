// Calculs de l'arche en texte, pour les voies « greffon » et « complet » : chaque fonction existe en GLSL et en WGSL.
// Toutes reçoivent leurs valeurs en arguments : elles ne connaissent ni le moteur, ni les noms des uniformes.

const number = (v) => { const s = String(Number(v.toPrecision(9))); return /[.e]/.test(s) ? s : `${s}.0`; };

/** Somme de rampes : seule partie dont le texte est le même dans les deux langages. */
const profileExpression = ({ start, ramps }) =>
  [number(start), ...ramps.map((r) => `(${number(r.rise)}) * clamp((lon - ${number(r.from)}) * ${number(r.slope)}, 0.0, 1.0)`)].join(' + ');

const glsl = (profile) => `
float archeLongitude(vec3 p, float from) { return mod(degrees(atan(p.z, -p.y)) - from, 360.0); }
bool archeInSector(vec3 p, vec2 sector) { return archeLongitude(p, sector.x) < sector.y; }
float archeGain(vec3 p, float floorGain) {
  float lon = archeLongitude(p, 0.0);
  return mix(floorGain, 1.0, ${profileExpression(profile)});
}
vec3 archeToLight(vec3 p, float spindleHalf) {
  return normalize(vec3(clamp(p.x, -spindleHalf, spindleHalf), 0.0, 0.0) - p);
}
// Diffus de Lambert et reflet GGX ; e : éclairement reçu face à la lumière ; specular : 0 pour un mat parfait.
vec3 archeReflect(vec3 n, vec3 v, vec3 l, vec3 e, vec3 albedo, vec3 f0, float specular, float roughness) {
  vec3 h = normalize(v + l);
  float nl = max(dot(n, l), 0.0);
  float nv = abs(dot(n, v)) + 1e-5;
  float nh = clamp(dot(n, h), 0.0, 1.0);
  float vh = clamp(dot(v, h), 0.0, 1.0);
  float alpha = roughness * roughness + 0.0005;
  float a2 = alpha * alpha;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  float visibility = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));
  vec3 fresnel = f0 + (vec3(specular) - f0) * pow(1.0 - vh, 5.0);
  float kept = 1.0 - specular * (0.04 + 0.96 * pow(1.0 - nh, 5.0));
  return e * nl * (albedo * kept / 3.14159265 + fresnel * a2 / (3.14159265 * d * d) * visibility);
}
// air : extinction, rayon et demi-longueur du cylindre d'air.
float archeAirLength(vec3 eye, vec3 ray, vec3 air) {
  float a = dot(ray.yz, ray.yz);
  float b = dot(eye.yz, ray.yz);
  float c = dot(eye.yz, eye.yz) - air.y * air.y;
  float disc = b * b - a * c;
  if (disc <= 0.0 || a < 1e-8) return c > 0.0 ? 0.0 : length(ray);
  float s = sqrt(disc);
  float vx = abs(ray.x) < 1e-5 ? 1e-5 : ray.x;
  vec2 x = (vec2(-air.z, air.z) - eye.x) / vx;
  float t0 = max(max(0.0, (-b - s) / a), min(x.x, x.y));
  float t1 = min(min(1.0, (-b + s) / a), max(x.x, x.y));
  return max(t1 - t0, 0.0) * length(ray);
}
vec3 archeVeil(vec3 color, vec3 eye, vec3 ray, vec3 air, vec3 airColor) {
  return mix(airColor, color, exp(-archeAirLength(eye, ray, air) * air.x));
}
// pattern : période, flèche, début et fin de l'estompage ; s : coordonnée en mètres.
vec3 archeRidges(vec3 n, vec3 ray, float s, vec4 pattern) {
  float t = fract(s / pattern.x) * 2.0 - 1.0;
  float fade = 1.0 - smoothstep(pattern.z, pattern.w, length(ray));
  float slope = -pattern.y * t / sqrt(max(1.0 - t * t, 0.04)) * 2.0 / pattern.x * fade;
  vec3 r1 = cross(dFdy(ray), n);
  vec3 r2 = cross(n, dFdx(ray));
  float det = dot(dFdx(ray), r1);
  return normalize(abs(det) * n - sign(det) * slope * (dFdx(s) * r1 + dFdy(s) * r2));
}
`;

const wgsl = (profile) => `
fn archeLongitude(p: vec3f, start: f32) -> f32 {
  let lon = degrees(atan2(p.z, -p.y)) - start;
  return lon - 360.0 * floor(lon / 360.0);
}
fn archeInSector(p: vec3f, sector: vec2f) -> bool { return archeLongitude(p, sector.x) < sector.y; }
fn archeGain(p: vec3f, floorGain: f32) -> f32 {
  let lon = archeLongitude(p, 0.0);
  return mix(floorGain, 1.0, ${profileExpression(profile)});
}
fn archeToLight(p: vec3f, spindleHalf: f32) -> vec3f {
  return normalize(vec3f(clamp(p.x, -spindleHalf, spindleHalf), 0.0, 0.0) - p);
}
fn archeReflect(n: vec3f, v: vec3f, l: vec3f, e: vec3f, albedo: vec3f, f0: vec3f, specular: f32, roughness: f32) -> vec3f {
  let h = normalize(v + l);
  let nl = max(dot(n, l), 0.0);
  let nv = abs(dot(n, v)) + 1e-5;
  let nh = clamp(dot(n, h), 0.0, 1.0);
  let vh = clamp(dot(v, h), 0.0, 1.0);
  let alpha = roughness * roughness + 0.0005;
  let a2 = alpha * alpha;
  let d = nh * nh * (a2 - 1.0) + 1.0;
  let visibility = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));
  let fresnel = f0 + (vec3f(specular) - f0) * pow(1.0 - vh, 5.0);
  let kept = 1.0 - specular * (0.04 + 0.96 * pow(1.0 - nh, 5.0));
  return e * nl * (albedo * kept / 3.14159265 + fresnel * a2 / (3.14159265 * d * d) * visibility);
}
fn archeAirLength(eye: vec3f, ray: vec3f, air: vec3f) -> f32 {
  let a = dot(ray.yz, ray.yz);
  let b = dot(eye.yz, ray.yz);
  let c = dot(eye.yz, eye.yz) - air.y * air.y;
  let disc = b * b - a * c;
  if (disc <= 0.0 || a < 1e-8) { return select(length(ray), 0.0, c > 0.0); }
  let s = sqrt(disc);
  let vx = select(ray.x, 1e-5, abs(ray.x) < 1e-5);
  let x = (vec2f(-air.z, air.z) - eye.x) / vx;
  let t0 = max(max(0.0, (-b - s) / a), min(x.x, x.y));
  let t1 = min(min(1.0, (-b + s) / a), max(x.x, x.y));
  return max(t1 - t0, 0.0) * length(ray);
}
fn archeVeil(color: vec3f, eye: vec3f, ray: vec3f, air: vec3f, airColor: vec3f) -> vec3f {
  return mix(airColor, color, exp(-archeAirLength(eye, ray, air) * air.x));
}
fn archeRidges(n: vec3f, ray: vec3f, s: f32, pattern: vec4f) -> vec3f {
  let t = fract(s / pattern.x) * 2.0 - 1.0;
  let fade = 1.0 - smoothstep(pattern.z, pattern.w, length(ray));
  let slope = -pattern.y * t / sqrt(max(1.0 - t * t, 0.04)) * 2.0 / pattern.x * fade;
  let r1 = cross(dpdy(ray), n);
  let r2 = cross(n, dpdx(ray));
  let det = dot(dpdx(ray), r1);
  return normalize(abs(det) * n - sign(det) * slope * (dpdx(s) * r1 + dpdy(s) * r2));
}
`;

export const archeFunctions = (profile) => ({ glsl: glsl(profile), wgsl: wgsl(profile) });
