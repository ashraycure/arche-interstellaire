// Caméra posée telle quelle : position, cible et verticale viennent du socle en double précision.
import { Camera } from '@babylonjs/core/Cameras/camera.js';
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector.js';

export class PoseCamera extends Camera {
  constructor(name, scene) {
    super(name, Vector3.Zero(), scene);
    this.lookTarget = new Vector3(1, 0, 0);
    this.lookUp = new Vector3(0, 1, 0);
    this.poseMatrix = Matrix.Identity();
  }

  setPose(pose, basis) {
    this.position.set(...pose.position);
    // Cible à un mètre : la direction garde toute sa précision, même à 45 km.
    this.lookTarget.set(pose.position[0] + basis.forward[0], pose.position[1] + basis.forward[1], pose.position[2] + basis.forward[2]);
    this.lookUp.set(...basis.up);
    this.fov = pose.fov * Math.PI / 180;
    this.getViewMatrix(true);
    this.getProjectionMatrix(true);
  }

  _getViewMatrix() {
    Matrix.LookAtRHToRef(this.position, this.lookTarget, this.lookUp, this.poseMatrix);
    return this.poseMatrix;
  }

  getClassName() { return 'PoseCamera'; }
}
