// L'afficheur : réalise le contrat `Viewer` avec Babylon.js. Il tient la correspondance pièce → objets du moteur et applique les trois
// sortes de changement d'état (forme, placement, matière). Il ne contient aucune règle sur l'arche et n'anime rien de lui-même.
import { Scene } from '@babylonjs/core/scene.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import type { AbstractEngine } from '@babylonjs/core/Engines/abstractEngine.js';
import type { ArkState, Part, PickResult, Pose, QualityLevel, RenderMode, StateVariable, Vec3, Viewer } from '../app/contracts.ts';
import { add, addScaled, bodyQuaternion, bodyToFixed, convertPose, cross, DEG, dot, fixedToBody, normalize, poseBasis, scale, smoothstep, type Ark } from '../model/index.ts';
import { PoseCamera } from './camera.ts';
import { countDraws } from './counters.ts';
import { createEngine, describeEngine } from './engine.ts';
import { FrameList } from './frame-list.ts';
import { createMaterialLibrary, createStarMaterial, SharedValues, type Fault, type MaterialLibrary } from './materials/index.ts';
import { PartObject } from './part-object.ts';
import { pick } from './picking.ts';
import { createPipeline, type Pipeline } from './pipeline.ts';
import { createStars } from './stars.ts';

/** Matières qui portent une ombre : ce qui se dresse sur le sol. Les fonds, l'océan et l'air n'en portent pas. */
const CASTING_MATERIALS: ReadonlySet<string> = new Set(['ground', 'border', 'building', 'person']);
/** Altitudes (m) entre lesquelles l'ombre portée s'efface : plus haut, sa carte ne couvre plus ce que l'on voit. */
const SHADOW_FADE = [400, 1200] as const;
/** Temps laissé aux formes à refaire dans une image (ms) : au-delà, la suivante attend l'image d'après ; et intervalle entre deux réfections d'une même pièce (ms). */
const SHAPE_BUDGET = 1, SHAPE_INTERVAL = 33;
const READY_TIMEOUT = 60000;
/** Répétition avant la première image : avancements de la bascule montrés, et nombre de tours. */
const REHEARSED_FLIPS = [0.1, 0.3, 0.5, 0.7, 0.9], REHEARSALS = 4;

const wait = (ms: number): Promise<void> => new Promise((resolve) => { setTimeout(resolve, ms); });

export interface ViewerOptions {
  readonly canvas: HTMLCanvasElement;
  readonly ark: Ark;
  /** Mode imposé, sans repli ; sinon WebGPU, puis WebGL 2. */
  readonly mode?: Exclude<RenderMode, 'none'> | null;
  readonly quality?: QualityLevel;
  readonly state?: ArkState;
  /** Pièces ajoutées à celles de l'arche : plaques des contrôles. */
  readonly extraParts?: readonly Part[];
  /** Tout en blanc mat, sans ambiante, sans halo ni courbe de tons : contrôles de rendu. */
  readonly plain?: boolean;
  /** Courbe de tons et exposition ; par défaut, sauf si `plain`. */
  readonly toneMapping?: boolean;
  readonly fault?: Fault | null;
}

export class BabylonViewer implements Viewer {
  readonly ready: Promise<void>;
  readonly info;
  /** Valeurs communes des matériaux ; les contrôles de rendu y règlent l'air. */
  readonly shared: SharedValues;
  private readonly ark: Ark;
  private readonly engine: AbstractEngine;
  private readonly options: ViewerOptions;
  private readonly scene: Scene;
  private readonly camera: PoseCamera;
  private readonly body: TransformNode;
  private readonly sun: DirectionalLight;
  private readonly counting;
  private readonly objects: readonly PartObject[];
  /** Fond d'étoiles ; absent des contrôles, qui veulent un fond noir. */
  private readonly stars;
  /** Pour chaque variable d'état : les pièces dont elle change la place, et celles dont elle change la forme. */
  private readonly placedBy = new Map<StateVariable, PartObject[]>();
  private readonly shapedBy = new Map<StateVariable, PartObject[]>();
  /** Pièces dont la forme est à refaire, et moment avant lequel ne pas la refaire encore. */
  private readonly stale = new Set<PartObject>();
  private readonly nextShape = new WeakMap<PartObject, number>();
  private readonly drawn = new FrameList();
  private readonly casters = new FrameList();
  private materials!: MaterialLibrary;
  private pipeline!: Pipeline;
  private building: Promise<void> | null = null;
  private outdated = false;
  /** Programmes prêts et matériaux figés : le moteur ne les revérifie plus à chaque image. */
  private frozen = false;
  private currentPose: Pose = { position: [0, 30000, 0], target: [0, 0, 0], up: [1, 0, 0], fov: 45, frame: 'fixed' };
  private currentState: ArkState;
  private applied: ArkState;
  private level: QualityLevel;
  private appliedLevel: QualityLevel;
  private width = 1;
  private height = 1;
  private renderScale: number;
  private disposed = false;

  constructor(engine: AbstractEngine, options: ViewerOptions) {
    const { ark, plain = false, fault = null } = options;
    this.engine = engine; this.options = options; this.ark = ark;
    this.info = describeEngine(engine);
    this.counting = countDraws(engine);
    this.currentState = this.applied = options.state ?? ark.stateAt(0);
    this.level = this.appliedLevel = options.quality ?? 'haut';
    this.renderScale = this.settings.renderScale[1];
    this.shared = new SharedValues(ark, fault);

    const scene = this.scene = new Scene(engine);
    scene.useRightHandedSystem = true;
    scene.clearColor = new Color4(0, 0, 0, 1);
    scene.autoClear = false;
    scene.skipPointerMovePicking = true;
    scene.detachControl();
    this.camera = new PoseCamera('camera', scene);
    this.body = new TransformNode('corps', scene);
    this.body.rotationQuaternion = new Quaternion();

    // Lumière noire : elle ne sert qu'à porter la carte d'ombres. L'éclairement est calculé par les matériaux.
    const { shadowWidth, shadowDepth } = ark.light.settings;
    const sun = this.sun = new DirectionalLight('soleil-interieur', new Vector3(0, -1, 0), scene);
    sun.diffuse = Color3.Black(); sun.specular = Color3.Black();
    sun.shadowFrustumSize = shadowWidth; sun.shadowMinZ = 0; sun.shadowMaxZ = shadowDepth;

    this.objects = [...ark.parts, ...(options.extraParts ?? [])].map((part) =>
      new PartObject(part, ark.materials[part.material], scene, part.frame === 'body' ? this.body : null, this.applied, this.level, plain, ark.parts.includes(part)));
    const { starCount, starBrightness } = ark.light.settings;
    this.stars = plain ? null : createStars(scene, createStarMaterial(scene, this.shared), starCount, starBrightness);
    for (const object of this.objects) for (const [map, keys] of [[this.placedBy, object.part.dependsOn.placement], [this.shapedBy, object.part.dependsOn.shape]] as const) {
      for (const key of keys) map.set(key, [...(map.get(key) ?? []), object]);
    }
    this.createMaterials();
    this.createPipeline();
    this.applyMaterialState();
    this.ready = this.start();
    this.ready.catch(() => {}); // l'appelant la traite ; évite un second message si elle échoue avant qu'il ne l'attende
  }

  get pose(): Pose { return this.currentPose; }
  get state(): ArkState { return this.currentState; }
  get quality(): QualityLevel { return this.level; }
  /** Échelle de rendu en cours, en part de la taille du canevas. */
  get scale(): number { return this.renderScale; }
  private get settings() { return this.ark.data.content.representation.quality.levels[this.level]; }

  setPose(pose: Pose): void { this.currentPose = pose; }
  setState(state: ArkState): void { this.currentState = state; }
  setQuality(level: QualityLevel): void {
    if (level === this.level) return;
    this.level = level;
    this.renderScale = this.settings.renderScale[1];
  }

  resize(width: number, height: number, pixelRatio: number): void {
    const w = Math.max(1, Math.round(width * pixelRatio)), h = Math.max(1, Math.round(height * pixelRatio));
    this.width = Math.max(1, width); this.height = Math.max(1, height);
    if (w === this.engine.getRenderWidth() && h === this.engine.getRenderHeight()) return;
    this.engine.setSize(w, h, true);
    this.rebuild();
  }

  /** Change l'échelle de rendu, sans toucher au canevas. Employé par le réglage automatique. */
  setRenderScale(value: number): void {
    if (value === this.renderScale) return;
    this.renderScale = value;
    if (this.level === this.appliedLevel) this.rebuild(); // sinon, refait avec le changement de niveau
  }

  // ─── Construction ─────────────────────────────────────────────────────────────────────────────────────────────

  private createMaterials(): void {
    const { plain = false, fault = null } = this.options;
    this.frozen = false;
    this.materials = createMaterialLibrary(this.scene, this.ark, this.shared, { shadows: this.settings.shadowMap > 0, plain, fault });
    const receivers = [];
    for (const object of this.objects) {
      const receives = this.materials.receivesShadows(object.part);
      object.node.material = this.materials.forPart(object.part, object.source);
      object.node.receiveShadows = receives;
      if (receives) receivers.push(object.node);
    }
    this.sun.includedOnlyMeshes = receivers; // en une fois : la liste est surveillée par le moteur
  }

  private createPipeline(): void {
    const { samples, shadowMap, bloom } = this.settings, { plain = false, toneMapping = !plain, fault = null } = this.options, light = this.ark.light.settings;
    this.pipeline = createPipeline(this.scene, this.camera, this.sun, fault === 'tons' ? { ...light, exposure: light.exposure * 1.15 } : light, {
      drawn: this.drawn.meshes, casters: this.casters.meshes, samples, shadowMap, bloom: bloom && !plain, toneMapping,
    });
    this.thaw(); // la carte d'ombres est neuve
    this.rebuild();
  }

  private thaw(): void { this.frozen = false; this.materials.setFrozen(false); }

  /** Refait les textures des passes. Une demande arrivée pendant une réfection en entraîne une seule autre. */
  private rebuild(): void {
    this.outdated = true;
    this.building ??= (async () => {
      try {
        while (this.outdated && !this.disposed) { this.outdated = false; this.pipeline.scale = this.renderScale; await this.pipeline.build(); }
      } finally { this.building = null; }
    })();
  }

  private async start(): Promise<void> {
    await this.building;
    // Tout est dessiné une fois : chaque programme est compilé avant « ready », pas à son entrée dans le champ.
    await this.untilReady(true);
    this.draw(true);
    await this.rehearse();
  }

  /**
   * Répétition, avant la première image montrée : passe par toutes les configurations du voyage, où des pièces se vident, apparaissent
   * et changent de découpage. Le navigateur optimise ces chemins ici, et non par un à-coup en pleine transition.
   */
  private async rehearse(): Promise<void> {
    const asked = this.currentState, { ark } = this, flying = ark.voyageState('b');
    const states = [ark.voyageState('a2'), flying, ...REHEARSED_FLIPS.map((flip) => ({ ...flying, flip })), ark.voyageState('a3'), ark.voyageState('a1')];
    for (let round = 0; round < REHEARSALS && !this.disposed; round++) {
      for (const state of states) {
        this.currentState = state;
        this.applyState();
        this.reshapeAll();
        if (!this.building) this.draw();
      }
      await wait(0); // rend la main au navigateur
    }
    if (states.includes(this.currentState)) this.currentState = asked;
  }

  private async untilReady(all: boolean): Promise<void> {
    const deadline = performance.now() + READY_TIMEOUT;
    for (;;) {
      while (this.building) await this.building;
      if (this.disposed) return;
      this.place(all);
      if (this.pipeline.isReady()) { this.freeze(); return; }
      if (performance.now() > deadline) throw new Error('les programmes de rendu ne sont pas prêts après une minute');
      await wait(4);
    }
  }

  private freeze(): void { this.frozen = true; this.materials.setFrozen(true); }

  async settle(): Promise<void> {
    await this.ready;
    this.applyState();
    this.reshapeAll();
    await this.untilReady(false);
  }

  // ─── État ─────────────────────────────────────────────────────────────────────────────────────────────────────

  private changed(key: StateVariable): boolean {
    const a = this.applied, b = this.currentState;
    return key === 'opening' ? a.opening.longitude !== b.opening.longitude || a.opening.width !== b.opening.width : a[key] !== b[key];
  }

  /** Compare l'état demandé à l'état affiché. Sans allocation quand seule la rotation a bougé, ce qui est le cas ordinaire. */
  private applyState(): void {
    if (this.level !== this.appliedLevel) this.applyQuality();
    const next = this.currentState;
    if (next === this.applied) return;
    for (const [key, objects] of this.placedBy) if (this.changed(key)) for (const object of objects) object.updatePlacement(next);
    for (const [key, objects] of this.shapedBy) if (this.changed(key)) for (const object of objects) this.stale.add(object);
    this.applied = next;
    this.applyMaterialState();
  }

  private applyMaterialState(): void {
    this.shared.setOpening(this.applied.opening);
    this.shared.setEngines(this.applied.engines);
  }

  private applyQuality(): void {
    this.appliedLevel = this.level;
    for (const object of this.objects) this.stale.add(object);
    const { samples, shadowMap, bloom } = this.settings, p = this.pipeline;
    if (p.samples === samples && p.shadowMap === shadowMap && p.bloom === bloom) { this.rebuild(); return; }
    const shadowsChange = (p.shadowMap > 0) !== (shadowMap > 0);
    p.dispose();
    if (shadowsChange) { this.materials.dispose(); this.createMaterials(); }
    this.createPipeline();
  }

  private reshapeAll(): void {
    for (const object of this.stale) object.updateShape(this.applied, this.appliedLevel);
    this.stale.clear();
  }

  /** Refait les formes en attente, au moins une, dans le temps laissé à une image. */
  private reshape(): void {
    if (!this.stale.size) return;
    const start = performance.now();
    for (const object of this.stale) {
      if (start < (this.nextShape.get(object) ?? 0)) continue;
      object.updateShape(this.applied, this.appliedLevel);
      this.stale.delete(object);
      this.nextShape.set(object, start + SHAPE_INTERVAL);
      if (performance.now() - start > SHAPE_BUDGET) return;
    }
  }

  // ─── Image ────────────────────────────────────────────────────────────────────────────────────────────────────

  /** Pose le corps, la caméra et la lumière, et choisit ce qui est dans le champ. */
  private place(all = false): void {
    const { applied: state, camera, body, shared, drawn, casters } = this, angle = state.rotation;
    const pose = convertPose(this.currentPose, 'fixed', angle), { right, up, forward } = poseBasis(pose), eye = pose.position;
    body.rotationQuaternion!.set(...bodyQuaternion(angle));
    camera.place(eye, forward, up, pose.fov);
    shared.place(camera.position, body.computeWorldMatrix(true));
    const slope = Math.tan(pose.fov * DEG / 2), wide = slope * this.width / this.height;
    shared.pixelAngle = 2 * slope / (this.engine.getRenderHeight() * this.renderScale);

    const bodyEye = fixedToBody(eye, angle), shadowCenter = this.placeShadow(bodyEye, angle), reach = this.ark.light.settings.shadowWidth / Math.SQRT2;
    const cos = Math.cos(angle * DEG), sin = Math.sin(angle * DEG), normWide = Math.hypot(1, wide), normSlope = Math.hypot(1, slope);
    // Corps fermé : du dehors on ne voit rien du monde intérieur, et du dedans rien du dehors. La paroi elle-même laisse voir les deux.
    const place = state.opening.width > 0 ? 'wall' : this.ark.region(bodyEye), hidden = place === 'habitat' ? 'exterior' : place === 'wall' ? null : 'interior';
    drawn.begin(); casters.begin();
    for (const object of this.objects) {
      const { center: c, radius, node } = object, turning = object.part.frame === 'body';
      if (all) { drawn.add(node); if (this.casts(object)) casters.add(node); continue; }
      if (object.empty) continue;
      // Centre de la pièce depuis la caméra, dans le référentiel fixe : rotation de -angle autour de x, comme bodyQuaternion.
      const x = c[0] - eye[0], y = (turning ? c[1] * cos + c[2] * sin : c[1]) - eye[1], z = (turning ? c[2] * cos - c[1] * sin : c[2]) - eye[2];
      const f = x * forward[0] + y * forward[1] + z * forward[2], r = Math.abs(x * right[0] + y * right[1] + z * right[2]), u = Math.abs(x * up[0] + y * up[1] + z * up[2]);
      if (!(object.enclosed && object.material.lighting === hidden) && f > -radius && r - f * wide < radius * normWide && u - f * slope < radius * normSlope) drawn.add(node);
      if (shadowCenter && this.casts(object) && Math.hypot(c[0] - shadowCenter[0], c[1] - shadowCenter[1], c[2] - shadowCenter[2]) < reach + radius) casters.add(node);
    }
    if (this.stars) drawn.add(this.stars);
    // Une liste vide ferait retirer les ombres des matériaux, et recompiler au retour.
    if (!casters.count) for (const object of this.objects) if (this.casts(object)) { casters.add(object.node); break; }
    drawn.end(); casters.end();
    this.pipeline.setShadowsActive(all || shadowCenter !== null);
  }

  private casts(object: PartObject): boolean { return CASTING_MATERIALS.has(object.part.material); }

  /** Carte d'ombres sous la caméra, dans le repère du corps, calée sur ses texels pour ne pas trembler. Rend son centre, ou null si elle est inutile. */
  private placeShadow(eye: Vec3, angle: number): Vec3 | null {
    const { ark, sun, shared, settings } = this, { size } = ark.geometry, altitude = size.seaRadius - Math.hypot(eye[1], eye[2]);
    const inside = altitude > -size.seaRadius * 0.01 && Math.abs(eye[0]) < size.halfLength;
    shared.shadowStrength = settings.shadowMap > 0 && inside ? 1 - smoothstep(...SHADOW_FADE, altitude) : 0;
    if (shared.shadowStrength === 0) return null;
    const frame = ark.light.shadowFrame(eye), texel = frame.width / settings.shadowMap, right = normalize(cross(frame.up, frame.direction)), up = cross(frame.direction, right);
    let center = frame.center;
    for (const axis of [right, up]) { const s = dot(center, axis); center = addScaled(center, axis, Math.round(s / texel) * texel - s); }
    sun.direction.set(...bodyToFixed(scale(frame.direction, -1), angle));
    sun.position.set(...bodyToFixed(add(center, scale(frame.direction, frame.depth / 2)), angle));
    return center;
  }

  private draw(all = false): void {
    this.place(all);
    this.engine.beginFrame();
    this.counting.begin();
    this.scene.render();
    this.counting.end();
    this.engine.endFrame();
  }

  render(_time: number): void {
    if (this.disposed) return;
    this.applyState();
    this.reshape();
    if (!this.frozen && !this.building && this.pipeline.isReady()) this.freeze();
    if (!this.building) this.draw(); // pendant une réfection des textures, l'image précédente reste à l'écran
  }

  counters() { return { ...this.counting.last }; }

  // ─── Désignation ──────────────────────────────────────────────────────────────────────────────────────────────

  pick(x: number, y: number): Promise<PickResult | null> {
    const { rotation, opening } = this.applied, pose = convertPose(this.currentPose, 'fixed', rotation), { right, up, forward } = poseBasis(pose);
    const slope = Math.tan(pose.fov * DEG / 2), u = (2 * x / this.width - 1) * slope * this.width / this.height, v = (1 - 2 * y / this.height) * slope;
    const direction = normalize(addScaled(addScaled(forward, right, u), up, v)), targets = this.objects.filter((o) => !o.empty).map(({ part, source, instances, material }) => ({ part, source, instances, opacity: material.opacity }));
    const hit = pick(targets, {
      fixed: { origin: pose.position, direction }, body: { origin: fixedToBody(pose.position, rotation), direction: fixedToBody(direction, rotation) },
    }, opening, 2 * slope / this.height);
    if (!hit) return Promise.resolve(null);
    const { part, instances } = hit.target;
    return Promise.resolve({ part: part.id, element: part.element, instance: instances.count > 1 ? instances.ids[hit.index] : null, point: hit.point, frame: part.frame });
  }

  /** Programmes de matériaux en service : diagnostic. */
  get materialCount(): number { return this.materials.count; }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.pipeline.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }
}

/** Crée l'afficheur. Rejetée si aucun mode de rendu ne marche ; attendre ensuite `ready` pour la première image complète. */
export async function createViewer(options: ViewerOptions): Promise<BabylonViewer> {
  const engine = await createEngine(options.canvas, options.mode ?? null);
  return new BabylonViewer(engine, options);
}
