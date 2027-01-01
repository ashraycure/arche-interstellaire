// Haubans : plus fins qu'un pixel vus de loin. Le greffon les épaissit dans le programme de sommets, le long de la normale,
// pour qu'ils gardent une largeur minimale à l'écran ; l'anticrénelage fait le reste.
import { MaterialPluginBase } from '@babylonjs/core/Materials/materialPluginBase.js';

const MIN_PIXELS = 1.2;

export class ThinCablePlugin extends MaterialPluginBase {
  constructor(material, shared, radius) {
    super(material, 'ArcheThinCable', 210, { ARCHE_THIN: false });
    this.shared = shared;
    this.radius = radius;
    this._enable(true);
  }

  getClassName() { return 'ThinCablePlugin'; }

  isCompatible() { return true; }

  prepareDefines(defines) { defines.ARCHE_THIN = true; }

  getUniforms() { return { ubo: [{ name: 'archeCable', size: 2, type: 'vec2' }] }; }

  bindForSubMesh(ubo) { ubo.updateFloat2('archeCable', this.radius, this.shared.pixelAngle * MIN_PIXELS / 2); }

  getCustomCode(shaderType, shaderLanguage) {
    if (shaderType !== 'vertex') return null;
    return {
      CUSTOM_VERTEX_UPDATE_WORLDPOS: shaderLanguage === 1
        ? 'worldPos = vec4f(worldPos.xyz + vertexOutputs.vNormalW * max(0.0, length(worldPos.xyz) * uniforms.archeCable.y - uniforms.archeCable.x), worldPos.w);\n'
        : 'worldPos.xyz += vNormalW * max(0.0, length(worldPos.xyz) * archeCable.y - archeCable.x);\n',
    };
  }
}
