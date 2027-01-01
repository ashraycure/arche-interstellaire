// Les étoiles telles qu'on les voit de l'arche. Chacune garde sa place dans l'espace ; la carte graphique en tire, à chaque image, sa
// direction et son éclat depuis l'endroit où est l'arche. Rien n'est renvoyé à la carte quand la date change, seulement quand on change de
// voyage. Référence des calculs : `ark.outside().sky`, src/model/sky.ts. Étoiles : contenu/etoiles/.
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import type { Material } from '@babylonjs/core/Materials/material.js';
import type { Scene } from '@babylonjs/core/scene.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';
import type { Destination } from '../app/contracts.ts';
import { parseCatalogue, type CatalogueStar } from '../model/index.ts';
import type { OutsideLight } from './materials/index.ts';
import catalogueFile from '../../contenu/etoiles/etoiles.csv?url';
import milkyWayFile from '../../contenu/etoiles/voie-lactee.jpg?url';

/** La Voie lactée, derrière les étoiles : carte de tout le ciel, lue sans niveaux réduits, qui se referme sur elle-même en ascension droite. */
export function loadMilkyWay(scene: Scene): Texture {
  const map = new Texture(milkyWayFile, scene, true, true, Texture.BILINEAR_SAMPLINGMODE);
  map.wrapU = Texture.WRAP_ADDRESSMODE; map.wrapV = Texture.CLAMP_ADDRESSMODE;
  return map;
}

export async function loadCatalogue(): Promise<CatalogueStar[]> {
  const response = await fetch(catalogueFile);
  if (!response.ok) throw new Error(`catalogue d'étoiles illisible : ${response.status}`);
  return parseCatalogue(await response.text());
}

const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
/** Le fond du ciel : les six faces d'un cube, dont les coins sont des directions. */
const CUBE = [0, 1, 2].flatMap((axis) => [-1, 1].map((sign) => CORNERS.map(([a, b]) => { const p = [0, 0, 0]; p[axis] = sign; p[(axis + 1) % 3] = a; p[(axis + 2) % 3] = b; return p; })));

export class StarField {
  readonly mesh: Mesh;
  private readonly catalogue: readonly CatalogueStar[];
  private readonly light: OutsideLight;
  private readonly places: Float32Array;
  private readonly placed: VertexBuffer;
  private destination: Destination | null = null;

  /** Un carré par étoile : place dans les axes de l'arche (al), coins dans les coordonnées de texture, flux dans la couleur. */
  constructor(scene: Scene, material: Material, catalogue: readonly CatalogueStar[], light: OutsideLight) {
    this.catalogue = catalogue; this.light = light;
    light.model.setFaint(light.model.sky.faintLuminance(catalogue));
    const count = catalogue.length + 1, quads = count + CUBE.length, corners = new Float32Array(8 * quads), colors = new Float32Array(12 * quads), indices = new Uint32Array(6 * quads), places = this.places = new Float32Array(12 * quads);
    // Flux et couleurs ne dépendent pas du voyage, sauf l'étoile visée, dont la documentation donne l'éclat : voir `aim`.
    for (let i = 0; i < quads; i++) {
      for (let k = 0; k < 4; k++) if (i < count) corners.set(CORNERS[k], 8 * i + 2 * k); else { places.set(CUBE[i - count][k], 12 * i + 3 * k); colors.set([1, 1, 1], 12 * i + 3 * k); }
      indices.set([4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3], 6 * i);
    }
    const mesh = this.mesh = new Mesh('etoiles', scene), engine = scene.getEngine();
    this.placed = new VertexBuffer(engine, places, VertexBuffer.PositionKind, true, false, 3);
    this.tinted = new VertexBuffer(engine, this.colors = colors, VertexBuffer.ColorKind, true, false, 3);
    for (const buffer of [this.placed, this.tinted, new VertexBuffer(engine, corners, VertexBuffer.UVKind, false, false, 2)]) mesh.setVerticesBuffer(buffer);
    mesh.setIndices(indices, 4 * quads);
    mesh.material = material;
    mesh.isPickable = false; mesh.alwaysSelectAsActiveMesh = true; mesh.doNotSyncBoundingInfo = true;
    // Avant toute surface transparente : ce qui laisse voir le ciel se pose sur lui, et non l'inverse. Les opaques, déjà dessinés, le cachent.
    mesh.alphaIndex = light.orderError ? Infinity : -1;
    mesh.freezeWorldMatrix();
  }
  private readonly tinted: VertexBuffer;
  private readonly colors: Float32Array;

  /** Tourne le ciel vers l'étoile visée. Sans effet si le voyage n'a pas changé. */
  aim(destination: Destination): void {
    if (destination === this.destination) return;
    this.destination = destination;
    const { sky } = this.light.model, stars = sky.starsFor(this.catalogue, destination), [X, Y, Z] = sky.routes[destination].axes;
    this.light.equatorial.forEach((row, k) => row.set(X[k], Y[k], Z[k]));
    this.light.mirrorStars(stars);
    stars.forEach(({ position, flux, color }, i) => {
      for (let k = 0; k < 4; k++) for (let c = 0; c < 3; c++) { this.places[12 * i + 3 * k + c] = position[c]; this.colors[12 * i + 3 * k + c] = flux * color[c]; }
    });
    this.placed.update(this.places); this.tinted.update(this.colors);
  }
}
