// Ancrage des étiquettes : garde pour chaque élément un point qui se voit, et le suit d'une image à l'autre. La projection se refait à chaque
// image ; savoir si le point est caché demande un rayon contre les triangles du modèle : un seul par image, chacun à son tour. Sans le moteur.
import type { ArkState, Instances, LabelPlacement, Mesh, Part } from '../app/contracts.ts';
import { DEG, placeRing, type AnchorCandidate, type Ark, type ElementAnchors } from '../model/index.ts';
import { PACKET, trianglePackets } from './bounds.ts';
import type { Screen } from './screen.ts';

/** Une pièce placée : ce que le rendu en sait déjà. */
export interface PlacedPart {
  readonly part: Part; readonly source: Mesh; readonly instances: Instances; readonly empty: boolean;
  /** Sphères des exemplaires (bounds.ts), et sphère de l'ensemble. */
  readonly spheres: Float64Array; readonly center: readonly number[]; readonly radius: number;
  /** Une lueur : elle ne cache rien. */
  readonly intangible?: boolean;
  readonly material: { readonly opacity: number; readonly doubleSided: boolean; readonly lighting: 'interior' | 'exterior' };
}
/** Une matière plus transparente que cela ne cache rien. */
const SEE_THROUGH = 0.25;
/** Candidats essayés pour un élément quand il faut une réponse tout de suite. */
const TRIES = 8;
/** Le rayon s'arrête un peu avant le point : part de la distance, et bornes en mètres. */
const SHORT = 0.01, SHORTEST = 0.05, LONGEST = 5;

/** Réponses contraires de suite avant qu'un point change d'état. */
const HOLD = 3;

interface Followed {
  readonly anchors: ElementAnchors;
  /** Point suivi, ou -1 : aucun n'est dans la zone libre. */
  current: number;
  /** Aucune autre pièce ne le cache. */
  clear: boolean;
  /** Réponses contraires reçues de suite ; `HOLD` d'emblée pour un point nouveau, cru à la première. */
  doubts: number;
  /** Recherche d'un autre point : note du dernier essayé, et vrai si le prochain tour lui revient. */
  tried: number;
  exploring: boolean;
}

export class AnchorTracker {
  /** Rayons lancés depuis le début : contrôles. */
  rays = 0;
  /** Éclairage des pièces qui ne se dessinent pas (voir `BabylonViewer.place`). */
  hidden: 'interior' | 'exterior' | null = null;
  private readonly ark: Ark;
  private readonly screen: Screen;
  private readonly objects: readonly PlacedPart[];
  private readonly byId = new Map<string, PlacedPart>();
  private readonly followed = new Map<string, Followed>();
  private state: ArkState;
  private urgent = true;
  private turn = 0;
  private readonly bodyEye = new Float64Array(3);
  private readonly local = new Float64Array(3);
  private readonly fixed = new Float64Array(3);
  private readonly spot = new Float64Array(3);
  /** Le dernier point placé est sur une pièce que l'image ne dessine pas : l'intérieur vu du dehors, ou l'inverse. */
  private veiled = false;
  private cos = 1;
  private sin = 0;

  constructor(ark: Ark, screen: Screen, objects: readonly PlacedPart[]) {
    this.ark = ark; this.screen = screen; this.objects = objects; this.state = ark.stateAt(0);
    for (const object of objects) this.byId.set(object.part.id, object);
  }

  /** Une image vient d'être dessinée. `sudden` : sans rapport avec la précédente ; tout est à revoir d'un coup. */
  follow(state: ArkState, sudden: boolean): void {
    this.state = state; this.urgent ||= sudden;
    const a = state.rotation * DEG, { eye } = this.screen;
    this.cos = Math.cos(a); this.sin = Math.sin(a);
    this.bodyEye[0] = eye[0]; this.bodyEye[1] = eye[1] * this.cos - eye[2] * this.sin; this.bodyEye[2] = eye[2] * this.cos + eye[1] * this.sin;
  }

  place(elements: readonly string[], out: LabelPlacement[]): void {
    const all = this.urgent;
    this.urgent = false;
    let waiting: Followed | null = null;
    for (let i = 0; i < elements.length; i++) {
      const known = this.followed.get(elements[i]), item = known ?? this.start(elements[i]);
      if (all || !known) { this.settle(item); continue; }
      // Le point suivi a quitté le champ : un autre prend le relais tout de suite, et sera vérifié le premier.
      if (item.current < 0 || !this.locate(item.anchors.candidates[item.current])) { item.current = this.best(item, -Infinity); item.doubts = HOLD; }
      if (item.current >= 0 && item.doubts >= HOLD) waiting ??= item;
    }
    for (let k = 0; !all && !waiting && k < elements.length; k++) {
      const item = this.followed.get(elements[(this.turn + k) % elements.length])!;
      if (item.current < 0) continue;
      waiting = item; this.turn = (this.turn + k + 1) % elements.length;
    }
    if (waiting) this.check(waiting);
    for (let i = 0; i < elements.length; i++) {
      const item = this.followed.get(elements[i])!, at = out[i] ??= { element: '', x: 0, y: 0, visible: false, occluded: false };
      at.element = elements[i];
      at.visible = item.current >= 0 && this.locate(item.anchors.candidates[item.current]);
      at.occluded = at.visible && !item.clear;
      if (this.pin?.element === elements[i] && this.locate(this.pin.at)) { at.visible = true; at.occluded = false; }
      if (at.visible) { at.x = this.spot[0]; at.y = this.spot[1]; }
    }
    if (out.length !== elements.length) out.length = elements.length;
  }

  /** Point montré pour un élément tant qu'il est à l'écran, au lieu de celui que l'on suit : là où il est entouré. */
  pin: { readonly element: string; readonly at: AnchorCandidate } | null = null;
  /** Le point de l'élément le mieux placé à l'écran, de préférence là où rien ne le cache ; `null` s'il n'y en a pas. */
  bestOf(element: string): AnchorCandidate | null {
    const item: Followed = { anchors: this.ark.anchorsOf(element), current: -1, clear: false, doubts: 0, tried: -Infinity, exploring: false };
    this.settle(item);
    return item.current < 0 ? null : item.anchors.candidates[item.current];
  }
  /** Place ce point dans le référentiel fixe ; faux s'il n'est pas dans la zone libre. */
  placeIn(candidate: AnchorCandidate, out: Float64Array): boolean { if (!this.locate(candidate)) return false; out.set(this.fixed); return true; }

  private start(element: string): Followed {
    const made: Followed = { anchors: this.ark.anchorsOf(element), current: -1, clear: false, doubts: 0, tried: -Infinity, exploring: false };
    this.followed.set(element, made);
    return made;
  }

  /** Réponse complète, tout de suite : le mieux placé des points qui se voient ; à défaut, le mieux placé des points cachés. */
  private settle(item: Followed): void {
    item.doubts = 0; item.tried = -Infinity; item.exploring = false;
    // Le point déjà suivi est gardé s'il convient encore.
    if (item.current >= 0 && this.locate(item.anchors.candidates[item.current]) && !this.blocked(item.anchors.parts)) { item.clear = true; return; }
    const first = item.current = this.best(item, -Infinity);
    item.clear = false;
    for (let k = 0, next = first; k < TRIES && next >= 0; k++) {
      this.locate(item.anchors.candidates[next]);
      const note = this.rank();
      if (!this.blocked(item.anchors.parts)) { item.current = next; item.clear = true; return; }
      next = this.best(item, note);
    }
  }

  /** Le rayon de cette image. Un point ne passe de « vu » à « caché », ou l'inverse, qu'après plusieurs réponses de suite : pas de clignotement. */
  private check(item: Followed): void {
    const { candidates, parts } = item.anchors;
    if (!item.clear && item.exploring && item.doubts < HOLD) {
      // Caché : un tour sur deux, on cherche ailleurs un point qui se voie.
      item.exploring = false;
      const next = this.best(item, item.tried);
      if (next < 0) { item.tried = -Infinity; return; }
      this.locate(candidates[next]); item.tried = this.rank();
      if (next !== item.current && !this.blocked(parts)) { item.current = next; item.clear = true; item.doubts = 0; item.tried = -Infinity; }
      return;
    }
    item.exploring = true;
    this.locate(candidates[item.current]);
    const clear = !this.blocked(parts);
    if (clear === item.clear) item.doubts = 0;
    else if (++item.doubts >= HOLD) { item.clear = clear; item.doubts = 0; item.tried = -Infinity; }
  }
  /** Rang du point le mieux placé à l'écran dont la note dépasse `above`, ou -1. */
  private best({ anchors: { candidates } }: Followed, above: number): number {
    let found = -1, least = Infinity;
    for (let k = 0; k < candidates.length; k++) if (this.locate(candidates[k])) { const note = this.rank(); if (note > above && note < least) { least = note; found = k; } }
    return found;
  }
  /** Note d'un point à l'écran, la plus basse étant la meilleure : près du centre de la zone libre, et plutôt proche. */
  private rank(): number { const { screen: { centerX, centerY, half }, spot } = this; return Math.hypot(spot[0] - centerX, spot[1] - centerY) / half + Math.log10(Math.max(1, spot[2])) / 4; }

  /** Place un candidat : `fixed` dans le référentiel fixe, `spot` à l'écran. Faux s'il n'existe pas dans cette image ou tombe hors de la zone libre. */
  private locate(candidate: AnchorCandidate): boolean {
    const object = this.byId.get(candidate.part);
    this.veiled = object?.material.lighting === this.hidden;
    const { local, fixed, spot, state } = this, turning = candidate.frame === 'body';
    if (!object || object.empty) return false;
    if (candidate.kind === 'ring') { if (!placeRing(candidate, turning ? this.bodyEye : this.screen.eye, state, local)) return false; } else if (candidate.kind === 'point') { local[0] = candidate.position[0]; local[1] = candidate.position[1]; local[2] = candidate.position[2]; } else {
      const k = Math.floor(candidate.share * object.instances.count), i = 4 * k;
      if (candidate.at) onInstance(object.instances, k, candidate.at, local); else { local[0] = object.spheres[i]; local[1] = object.spheres[i + 1]; local[2] = object.spheres[i + 2]; }
    }
    if (object.part.cut && this.open(local[1], local[2])) return false;
    fixed[0] = local[0]; fixed[1] = turning ? local[1] * this.cos + local[2] * this.sin : local[1]; fixed[2] = turning ? local[2] * this.cos - local[1] * this.sin : local[2];
    this.screen.project(fixed[0], fixed[1], fixed[2], spot);
    return spot[2] > 0 && !(candidate.kind === 'point' && candidate.within !== undefined && spot[2] > candidate.within) && this.screen.isFree(spot[0], spot[1]);
  }
  /** Ce point du corps est-il dans le secteur ouvert ? */
  private open(y: number, z: number): boolean {
    const { longitude, width } = this.state.opening;
    if (width <= 0) return false;
    const away = ((Math.atan2(z, -y) / DEG - longitude) % 360 + 540) % 360 - 180;
    return Math.abs(away) < width / 2;
  }

  /** Une autre pièce passe-t-elle entre la caméra et le dernier point placé ? Tout en nombres, sans rien allouer. */
  private blocked(own: ReadonlySet<string>): boolean {
    this.rays++;
    if (this.veiled) return true;
    const { fixed, screen: { eye }, bodyEye, cos, sin } = this;
    const fx = fixed[0] - eye[0], fy = fixed[1] - eye[1], fz = fixed[2] - eye[2], distance = Math.hypot(fx, fy, fz), limit = distance - Math.min(LONGEST, Math.max(SHORTEST, distance * SHORT));
    const dx = fx / distance, fdy = fy / distance, fdz = fz / distance, bdy = fdy * cos - fdz * sin, bdz = fdz * cos + fdy * sin;
    for (const object of this.objects) {
      const { part, material } = object;
      if (object.empty || object.intangible || part.thin || material.opacity < SEE_THROUGH || material.lighting === this.hidden || own.has(part.id)) continue;
      const turning = part.frame === 'body', ox = eye[0], oy = turning ? bodyEye[1] : eye[1], oz = turning ? bodyEye[2] : eye[2], dy = turning ? bdy : fdy, dz = turning ? bdz : fdz, { center, spheres, instances } = object;
      if (misses(center[0] - ox, center[1] - oy, center[2] - oz, object.radius, dx, dy, dz, limit)) continue;
      for (let i = 0; i < instances.count; i++) {
        if (misses(spheres[4 * i] - ox, spheres[4 * i + 1] - oy, spheres[4 * i + 2] - oz, spheres[4 * i + 3], dx, dy, dz, limit)) continue;
        if (this.hits(object, i, ox, oy, oz, dx, dy, dz, limit)) return true;
      }
    }
    return false;
  }

  private hits({ part, source, instances: { anchors, quaternions: q, scales }, material }: PlacedPart, i: number, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, limit: number): boolean {
    // Rayon dans le repère du maillage : rotation inverse, puis échelles. La direction n'est plus unitaire ; les distances restent des mètres.
    const a = -q[4 * i], b = -q[4 * i + 1], c = -q[4 * i + 2], w = q[4 * i + 3], sx = 1 / scales[3 * i], sy = 1 / scales[3 * i + 1], sz = 1 / scales[3 * i + 2];
    const rx = ox - anchors[3 * i], ry = oy - anchors[3 * i + 1], rz = oz - anchors[3 * i + 2];
    let tx = 2 * (b * rz - c * ry), ty = 2 * (c * rx - a * rz), tz = 2 * (a * ry - b * rx);
    const px = (rx + w * tx + b * tz - c * ty) * sx, py = (ry + w * ty + c * tx - a * tz) * sy, pz = (rz + w * tz + a * ty - b * tx) * sz;
    tx = 2 * (b * dz - c * dy); ty = 2 * (c * dx - a * dz); tz = 2 * (a * dy - b * dx);
    const vx = (dx + w * tx + b * tz - c * ty) * sx, vy = (dy + w * ty + c * tx - a * tz) * sy, vz = (dz + w * tz + a * ty - b * tx) * sz;
    const { positions: p, indices } = source, packets = trianglePackets(part, source), square = vx * vx + vy * vy + vz * vz;
    for (let k = 0; k < indices.length; k += 3) {
      if (packets && k % PACKET === 0) {
        const s = 4 * k / PACKET, wx = packets[s] - px, wy = packets[s + 1] - py, wz = packets[s + 2] - pz, along = wx * vx + wy * vy + wz * vz;
        if ((wx * wx + wy * wy + wz * wz) * square - along * along > packets[s + 3] * packets[s + 3] * square) { k += PACKET - 3; continue; }
      }
      const e = 3 * indices[k], f = 3 * indices[k + 1], g = 3 * indices[k + 2];
      const e1x = p[f] - p[e], e1y = p[f + 1] - p[e + 1], e1z = p[f + 2] - p[e + 2], e2x = p[g] - p[e], e2y = p[g + 1] - p[e + 1], e2z = p[g + 2] - p[e + 2];
      const hx = vy * e2z - vz * e2y, hy = vz * e2x - vx * e2z, hz = vx * e2y - vy * e2x, det = e1x * hx + e1y * hy + e1z * hz;
      // Une face vue de dos n'est pas dessinée, sauf matière à double face : elle ne cache rien.
      if (material.doubleSided ? Math.abs(det) < 1e-30 : det < 1e-30) continue;
      const qx = px - p[e], qy = py - p[e + 1], qz = pz - p[e + 2], u = (qx * hx + qy * hy + qz * hz) / det;
      if (u < 0 || u > 1) continue;
      const nx = qy * e1z - qz * e1y, ny = qz * e1x - qx * e1z, nz = qx * e1y - qy * e1x, v = (vx * nx + vy * ny + vz * nz) / det;
      if (v < 0 || u + v > 1) continue;
      const t = (e2x * nx + e2y * ny + e2z * nz) / det;
      if (t > 0 && t < limit && !(part.cut && this.open(oy + dy * t, oz + dz * t))) return true;
    }
    return false;
  }
}

/** Le rayon, de direction unitaire, passe-t-il hors de la sphère avant `limit` ? */
function misses(x: number, y: number, z: number, radius: number, dx: number, dy: number, dz: number, limit: number): boolean {
  const along = x * dx + y * dy + z * dz;
  return along < -radius || along - radius > limit || x * x + y * y + z * z - along * along > radius * radius;
}

/** Point `p` du maillage, porté par l'exemplaire k : échelles, rotation, place. */
function onInstance({ anchors, quaternions: q, scales }: Instances, k: number, p: ArrayLike<number>, out: Float64Array): void {
  const x = p[0] * scales[3 * k], y = p[1] * scales[3 * k + 1], z = p[2] * scales[3 * k + 2], a = q[4 * k], b = q[4 * k + 1], c = q[4 * k + 2], w = q[4 * k + 3];
  const tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  out[0] = anchors[3 * k] + x + w * tx + b * tz - c * ty; out[1] = anchors[3 * k + 1] + y + w * ty + c * tx - a * tz; out[2] = anchors[3 * k + 2] + z + w * tz + a * ty - b * tx;
}
