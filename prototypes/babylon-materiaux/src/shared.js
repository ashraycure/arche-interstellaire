// Valeurs communes aux trois voies, tenues à jour une fois par image. Aucun programme de rendu ici.
import { Matrix, Quaternion, Vector3, Vector4 } from '@babylonjs/core/Maths/math.vector.js';

/** Matériaux dont les fragments disparaissent dans le secteur ouvert. */
export const CUT_MATERIALS = new Set(['hull', 'ocean', 'ground', 'border']);

/** g(longitude) écrit comme une somme de rampes : même texte valable en GLSL et en WGSL, et mêmes nombres pour les nœuds. */
export function profileRamps(points) {
  const start = points.find(([lon]) => lon === 0)[1], ramps = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, va] = points[i], [b, vb] = points[i + 1];
    if (a >= 0 && va !== vb) ramps.push({ from: a, slope: 1 / (b - a), rise: vb - va });
  }
  return { start, ramps };
}

/** fault : faute volontaire (corps, profil, air, bourrelets), pour prouver que les contrôles savent échouer. */
export function createShared(ark, fault = null) {
  const scaled = (color, k) => color.map((v) => v * k);
  const profile = profileRamps(ark.param('source_lumineuse.profil_eclairement'));
  if (fault === 'profil') for (const ramp of profile.ramps) ramp.rise *= 0.9;
  return {
    ark,
    bodyAngle: 0, // degrés, autour de l'axe x
    eye: new Vector3(), // caméra dans le repère du monde
    body: Matrix.Identity(), // (position monde - caméra) → repère du corps
    shadowMatrix: Matrix.Identity(), // (position monde - caméra) → carte d'ombres ; pour la voie « complet »
    light: [...scaled(ark.bench('lightColor'), ark.bench('lightIntensity')), ark.size.spindleHalf],
    spaceLight: [...scaled([1, 1, 1], ark.bench('spaceLightIntensity')), 0],
    spaceDirection: [...new Vector3(...ark.bench('spaceLightDirection')).normalize().asArray(), 0],
    air: new Vector4(ark.bench('airExtinction'), ark.size.seaRadius, ark.size.halfLength, ark.param('source_lumineuse.rendu_plancher')),
    airColor: ark.bench('airColor'),
    sector: new Vector4(0, 0, 0, 0), // longitude de départ, largeur (degrés) ; largeur nulle : rien n'est écarté
    ambientScale: 1,
    profile,

    setSector(from, to) { this.sector.x = from; this.sector.y = Math.max(0, to - from); },

    /** À appeler quand la caméra ou le corps a bougé. Tout est calculé en double précision ; seul le résultat part en simple. */
    update(eye, root) {
      this.eye.copyFrom(eye);
      const inverse = fault === 'corps' ? Matrix.Identity() : root.computeWorldMatrix(true).clone().invert();
      Matrix.Translation(eye.x, eye.y, eye.z).multiplyToRef(inverse, this.body);
    },

    setBodyAngle(root, degrees) {
      this.bodyAngle = degrees;
      root.rotationQuaternion = Quaternion.RotationAxis(new Vector3(1, 0, 0), degrees * Math.PI / 180);
      root.computeWorldMatrix(true);
    },
  };
}

/** Description d'un matériau telle que chaque voie la reçoit : tout ce qui ne change pas d'une image à l'autre. */
export function describeMaterial(ark, definition, { white = false } = {}) {
  const interior = definition.lighting === 'interior', emissive = definition.emissive > 0;
  const ambient = (interior ? ark.bench('ambientIntensity') : ark.bench('spaceAmbientIntensity')) / Math.PI;
  const plain = white && !emissive, black = emissive ? (interior ? 0 : 0.02) : null;
  return {
    id: definition.id, interior,
    lit: !(emissive && interior),
    albedo: plain ? [1, 1, 1] : emissive ? [black, black, black] : definition.colorLinear,
    emission: definition.colorLinear.map((v) => v * definition.emissive),
    roughness: plain ? 1 : definition.roughness,
    metalness: plain ? 0 : definition.metalness,
    specular: plain ? 0 : 1, // 0 : mat parfait, pour les contrôles
    ambient: ark.bench('ambientColor').map((v) => v * ambient),
    doubleSided: definition.doubleSided,
    ridges: definition.pattern?.type === 'ridges' ? definition.pattern : null,
    cut: CUT_MATERIALS.has(definition.id),
    shadows: interior && !emissive,
  };
}
