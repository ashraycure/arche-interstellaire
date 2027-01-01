// Carte d'environnement cubique, prise une seule fois au centre de la scène, en HDR et sans voile d'air.
import {
  ADDRESS_CLAMP_TO_EDGE, Color, Entity, FILTER_LINEAR, FILTER_LINEAR_MIPMAP_LINEAR, GAMMA_NONE, PIXELFORMAT_RGBA16F, Quat, RenderTarget,
  RENDERTARGET_ORIGIN_TOP, Texture, TONEMAP_LINEAR,
} from 'playcanvas';

// Orientations des six faces, celles du script « cubemap-renderer » livré avec le moteur.
const FACES = [[0, 90, 0], [0, -90, 0], [-90, 0, 180], [90, 0, 180], [0, 180, 0], [0, 0, 0]];

export async function captureEnvironment(stage, { size, airExtinction, pose }) {
  const { device, app } = stage;
  const texture = new Texture(device, {
    name: 'environnement', width: size, height: size, format: PIXELFORMAT_RGBA16F, cubemap: true, mipmaps: true,
    minFilter: FILTER_LINEAR_MIPMAP_LINEAR, magFilter: FILTER_LINEAR, addressU: ADDRESS_CLAMP_TO_EDGE, addressV: ADDRESS_CLAMP_TO_EDGE,
  });
  stage.setPose(pose);
  const position = pose.position.map((v, a) => v - stage.origin[a]);
  const cameras = FACES.map((angles, face) => {
    const renderTarget = new RenderTarget({ name: `environnement-${face}`, colorBuffer: texture, depth: true, face, origin: RENDERTARGET_ORIGIN_TOP });
    const entity = new Entity(`environnement-${face}`);
    entity.addComponent('camera', {
      aspectRatio: 1, fov: 90, nearClip: 1, farClip: 30000, clearColor: new Color(0, 0, 0, 1), layers: [stage.worldLayer.id],
      gammaCorrection: GAMMA_NONE, toneMapping: TONEMAP_LINEAR, renderTarget, priority: -10,
    });
    entity.camera.reverseZ = true;
    entity.setPosition(...position);
    entity.setRotation(new Quat().setFromEulerAngles(...angles));
    app.root.addChild(entity);
    return { entity, renderTarget };
  });
  stage.setAir(0);
  // Vu de l'axe, tout le sol renvoie l'éclat du fuseau droit vers la caméra : l'océan serait blanc dans la carte.
  stage.light.light.affectSpecularity = false;
  await stage.precompile();
  stage.renderFrame();
  stage.renderFrame();
  stage.setAir(airExtinction);
  stage.light.light.affectSpecularity = true;
  for (const { entity, renderTarget } of cameras) { entity.destroy(); renderTarget.destroy(); }
  return texture;
}
