import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh.js';

/**
 * Liste de maillages refaite à chaque image, écrite par indices.
 * Babylon.js surveille « push » et « splice » des listes confiées à une carte d'ombres : chaque appel y marque l'éclairage de toute
 * la scène à refaire, et le moteur recompose alors les définitions de chaque matériau à chaque image (un tiers du temps de script).
 */
export class FrameList {
  readonly meshes: AbstractMesh[] = [];
  count = 0;
  begin(): void { this.count = 0; }
  add(mesh: AbstractMesh): void { this.meshes[this.count++] = mesh; }
  end(): void { if (this.meshes.length !== this.count) this.meshes.length = this.count; }
}
