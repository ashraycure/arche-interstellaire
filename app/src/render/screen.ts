// De la caméra à l'écran et retour, marges de l'habillage comprises. Pixels CSS, origine en haut à gauche. Sans le moteur.
import type { ChromeInsets, Vec3 } from '../app/contracts.ts';
import { DEG } from '../model/index.ts';

/** La zone libre ne descend pas sous cette part de l'écran : un habillage qui couvre tout ne fait pas une image infiniment petite. */
const SMALLEST = 0.2;
export const NO_INSETS: ChromeInsets = { left: 0, top: 0, right: 0, bottom: 0 };

/**
 * Le cadrage d'une image. Tout ce que montrerait l'écran sans habillage tient dans la zone libre : même centre, et même réduction dans les
 * deux sens ; au-delà, l'image se prolonge, sous les marges comprises. Sans marges : rien ne change.
 */
export class Screen {
  width = 1; height = 1;
  insets: ChromeInsets = NO_INSETS;
  /** Centre de la zone libre, et demi-hauteur que couvre le champ de la vue. */
  centerX = 0.5; centerY = 0.5; half = 0.5;
  slope = 1;
  eye: Vec3 = [0, 0, 0]; right: Vec3 = [1, 0, 0]; up: Vec3 = [0, 1, 0]; forward: Vec3 = [0, 0, -1];

  layout(): void {
    const { width, height, insets: { left, top, right, bottom } } = this, freeWidth = Math.max(SMALLEST * width, width - left - right), freeHeight = Math.max(SMALLEST * height, height - top - bottom);
    this.centerX = Math.min(left, width - freeWidth) + freeWidth / 2; this.centerY = Math.min(top, height - freeHeight) + freeHeight / 2; this.half = height / 2 * Math.min(freeWidth / width, freeHeight / height);
  }
  aim(eye: Vec3, right: Vec3, up: Vec3, forward: Vec3, fov: number): void { this.eye = eye; this.right = right; this.up = up; this.forward = forward; this.slope = Math.tan(fov * DEG / 2); }

  /** Projection : agrandissement, et décalage en coordonnées normalisées. */
  get zoom(): number { return 2 * this.half / this.height; }
  get shiftX(): number { return 2 * this.centerX / this.width - 1; }
  get shiftY(): number { return 1 - 2 * this.centerY / this.height; }
  /** Tangente de l'angle avec le regard, vers la droite et vers le haut. */
  across(x: number): number { return (x - this.centerX) / this.half * this.slope; }
  along(y: number): number { return (this.centerY - y) / this.half * this.slope; }
  /** Angle vu par un pixel CSS, en radians. */
  get pixelAngle(): number { return this.slope / this.half; }
  /** Projette un point du référentiel fixe : [x, y, profondeur] ; profondeur négative derrière la caméra. */
  project(px: number, py: number, pz: number, out: Float64Array): void {
    const { eye, right, up, forward } = this, x = px - eye[0], y = py - eye[1], z = pz - eye[2], depth = x * forward[0] + y * forward[1] + z * forward[2], k = this.half / this.slope / depth;
    out[0] = this.centerX + (x * right[0] + y * right[1] + z * right[2]) * k; out[1] = this.centerY - (x * up[0] + y * up[1] + z * up[2]) * k; out[2] = depth;
  }
  /** Le point est-il dans la zone que l'habillage laisse libre ? */
  isFree(x: number, y: number): boolean { const { left, top, right, bottom } = this.insets; return x >= left && x <= this.width - right && y >= top && y <= this.height - bottom; }
}
