// Caméra posée telle quelle : position, regard et verticale viennent du modèle, en double précision.
import { Camera } from '@babylonjs/core/Cameras/camera.js';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import type { Scene } from '@babylonjs/core/scene.js';
import type { Vec3 } from '../app/contracts.ts';

/** Plans fixes, en mètres : la profondeur inversée en flottants supporte ce rapport de dix millions. */
const NEAR = 0.1, FAR = 1e6;

export class PoseCamera extends Camera {
  private readonly lookTarget = new Vector3(1, 0, 0);
  private readonly lookUp = new Vector3(0, 1, 0);
  private readonly poseMatrix = Matrix.Identity();

  constructor(name: string, scene: Scene) {
    super(name, Vector3.Zero(), scene);
    this.minZ = NEAR;
    this.maxZ = FAR;
  }

  place(position: Vec3, forward: Vec3, up: Vec3, fov: number): void {
    this.position.set(position[0], position[1], position[2]);
    // Cible à un mètre : la direction garde toute sa précision, même à 45 km.
    this.lookTarget.set(position[0] + forward[0], position[1] + forward[1], position[2] + forward[2]);
    this.lookUp.set(up[0], up[1], up[2]);
    this.fov = fov * Math.PI / 180;
    this.getViewMatrix(true);
    this.getProjectionMatrix(true);
  }

  override _getViewMatrix(): Matrix {
    // Appelée une première fois par le constructeur de la classe mère, avant que les champs d'ici existent.
    if (!this.poseMatrix) return Matrix.Identity();
    Matrix.LookAtRHToRef(this.position, this.lookTarget, this.lookUp, this.poseMatrix);
    return this.poseMatrix;
  }

  override getClassName(): string { return 'PoseCamera'; }
}
