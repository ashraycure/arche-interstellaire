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

  /** Cadrage dans la zone libre : agrandissement, et décalage en coordonnées normalisées. */
  private zoom = 1;
  private shiftX = 0;
  private shiftY = 0;

  constructor(name: string, scene: Scene) {
    super(name, Vector3.Zero(), scene);
    this.minZ = NEAR;
    this.maxZ = FAR;
    // Le moteur recalcule la projection quand il le juge bon : le cadrage s'y remet à chaque fois.
    this.onProjectionMatrixChangedObservable.add(() => {
      const { zoom, shiftX, shiftY } = this, m = this._projectionMatrix;
      if (zoom === 1 && shiftX === 0 && shiftY === 0) return;
      m.multiplyAtIndex(0, zoom); m.multiplyAtIndex(5, zoom);
      // En main droite, la profondeur d'un point est l'opposé de son z : le décalage aussi.
      m.addAtIndex(8, -shiftX); m.addAtIndex(9, -shiftY);
    });
  }
  /** À suivre de `place`. */
  frame(zoom: number, shiftX: number, shiftY: number): void { this.zoom = zoom; this.shiftX = shiftX; this.shiftY = shiftY; }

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
