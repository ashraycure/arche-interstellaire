// L'afficheur : réalise le contrat `Viewer` avec Babylon.js. Il tient la correspondance pièce → objets du moteur et applique les trois
// sortes de changement d'état (forme, placement, matière). Il ne contient aucune règle sur l'arche et n'anime rien de lui-même.
import { Scene } from '@babylonjs/core/scene.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Quaternion, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import type { AbstractEngine } from '@babylonjs/core/Engines/abstractEngine.js';
import type { AnchorCandidate } from '../model/index.ts';
import type { ArkState, ChromeInsets, Frame, LabelPlacement, Part, PickResult, Pose, QualityLevel, RenderMode, Seam, StateVariable, Vec3, Viewer } from '../app/contracts.ts';
import { add, addScaled, bodyQuaternion, bodyToFixed, convertPose, cross, DEG, dot, fixedToBody, normalize, poseBasis, scale, smoothstep, type Ark, type CatalogueStar } from '../model/index.ts';
import { createBreather, type LoadingStage, type Progress } from '../app/loading.ts';
import { AnchorTracker } from './anchors.ts';
import { PoseCamera } from './camera.ts';
import { countDraws } from './counters.ts';
import { createEngine, describeEngine } from './engine.ts';
import { FrameList } from './frame-list.ts';
import { createMaterialLibrary, createStarMaterial, OutsideLight, SharedValues, type Fault, type MaterialLibrary } from './materials/index.ts';
import { ALL, PartObject, type Marked } from './part-object.ts';
import { GRIP, pick, type PickHit } from './picking.ts';
import { createPipeline, type Pipeline } from './pipeline.ts';
import { Screen } from './screen.ts';
import { loadCatalogue, loadMilkyWay, StarField } from './stars.ts';

/** Matières qui portent une ombre : ce qui se dresse sur le sol. Les fonds, l'océan et l'air n'en portent pas. */
const CASTING_MATERIALS: ReadonlySet<string> = new Set(['ground', 'border', 'building', 'person']);
/** Altitudes (m) entre lesquelles l'ombre portée s'efface : plus haut, sa carte ne couvre plus ce que l'on voit. */
const SHADOW_FADE = [400, 1200] as const;
/** Temps laissé aux formes à refaire dans une image (ms) : au-delà, la suivante attend l'image d'après ; et intervalle entre deux réfections d'une même pièce (ms). */
const SHAPE_BUDGET = 1, SHAPE_INTERVAL = 33;
/** Distances (m) au corps entre lesquelles la découpe sous le panneau s'ouvre ou se referme : on entre dans l'arche sans que l'image saute. */
const CUT_RANGE = [4, 30] as const;
/** Un déplacement de la caméra plus grand que cette part de sa distance au centre de l'arche, ou un tel écart de regard, n'a pas de suite avec l'image d'avant. */
const JUMP = 0.5;
/** Une pièce mise en avant plus petite que cela à l'écran (rayon, en pixels CSS) est entourée d'un cercle, de ce rayon-ci. */
const TINY = 12, CIRCLE = 16;
/** Un élément filiforme, ou fait de plus de tant d'exemplaires, ne s'entoure pas en entier : on n'y comprendrait rien. Seul se dessine ce qui est à moins de tant de pixels du point désigné. */
const MANY = 24, SECTION = 80;
/** Points de l'image où l'on cherche le plus proche morceau d'un tel élément, en largeur et en hauteur. */
const SIGHTS = [15, 11] as const;
/** Largeur de la couture au bord du panneau, en pixels CSS. */
const SEAM_WIDTH = 90;
const READY_TIMEOUT = 60000;
/** En WebGPU : part de l'étape « programmes » que prend leur compilation, le reste allant à leur premier dessin ; et dessins en attente sur la carte, au plus. */
const COMPILED = 0.08, PENDING = 4;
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
  /** Fond du ciel uni, sans la carte de la Voie lactée : pour contrôler l'éclat d'une étoile seule. */
  readonly uniformSky?: boolean;
  /** Courbe de tons et exposition ; par défaut, sauf si `plain`. */
  readonly toneMapping?: boolean;
  readonly fault?: Fault | null;
  /** Parti de lumière du dehors (representation/lumiere.yaml), à changer ensuite par `setLighting` ; sinon celui du fichier. */
  readonly lighting?: string | null;
  /** Étoiles lues par `createViewer` ; absentes des contrôles, qui veulent un fond noir. */
  readonly catalogue?: readonly CatalogueStar[] | null;
  /** Avancement de la préparation. */
  readonly onProgress?: Progress;
}

export class BabylonViewer implements Viewer {
  ready!: Promise<void>;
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
  private objects: readonly PartObject[] = [];
  /** Celles dont la place dépend de la caméra. */
  private followers: readonly PartObject[] = [];
  /** Le ciel ; absent des contrôles, qui veulent un fond noir. */
  private stars: StarField | null = null;
  /** Pour chaque variable d'état : les pièces dont elle change la place, et celles dont elle change la forme. */
  private readonly placedBy = new Map<StateVariable, PartObject[]>();
  private readonly shapedBy = new Map<StateVariable, PartObject[]>();
  /** Pièces dont la forme est à refaire, et moment avant lequel ne pas la refaire encore. */
  private readonly stale = new Set<PartObject>();
  private readonly nextShape = new WeakMap<PartObject, number>();
  private readonly drawn = new FrameList();
  private readonly casters = new FrameList();
  private readonly masked = new FrameList();
  /** Pièces de l'élément mis en avant. */
  private marked: readonly PartObject[] = [];
  /** Pour un tronçon : le point autour duquel l'entourer, un endroit de l'élément ou celui que touche le pointeur ; `null` : tout entourer. */
  private section: AnchorCandidate | { readonly frame: Frame; readonly point: Vec3 } | null = null;
  private slender = false;
  private readonly slenderAt = new Float64Array(3);
  /** Dernier exemplaire désigné : voir `GRIP`. */
  private held: { readonly element: string; readonly instance: string } | null = null;
  /** Élément au-dessus de chaque élément. */
  private parents!: ReadonlyMap<string, string | null>;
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
  /** Cadrage de l'image, marges de l'habillage comprises. */
  private readonly screen = new Screen();
  private tracker!: AnchorTracker;
  /** Regard de l'image précédente : voir `JUMP`. */
  private lastEye: Vec3 = [0, 0, 0];
  private lastForward: Vec3 = [0, 0, 0];
  private settled = true;
  private seam: Seam = { edge: 0, under: 0 };
  private readonly spot = new Float64Array(3);
  /** L'œil dans chacun des deux référentiels, récrit à chaque image : pour les pièces suiveuses. */
  private readonly eyes = { fixed: new Float64Array(3), body: new Float64Array(3) };
  private renderScale: number;
  private disposed = false;

  constructor(engine: AbstractEngine, options: ViewerOptions) {
    const { ark, fault = null } = options;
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
  }

  /** Construit pièces et matériaux, par petites tranches qui laissent la page vivre. À attendre avant tout autre appel : `createViewer` s'en charge. */
  async prepare(): Promise<void> {
    const { ark, plain = false, fault = null, catalogue = null, lighting = null, extraParts = [] } = this.options, { scene } = this, breathe = createBreather(), objects: PartObject[] = [], parts = [...ark.parts, ...extraParts], own = new Set(ark.parts);
    for (const part of parts) {
      objects.push(new PartObject(part, ark.materials[part.material], scene, part.frame === 'body' ? this.body : null, this.applied, this.level, plain, own.has(part), ark.data.content.representation.details.hysteresis));
      this.report('pieces', objects.length / parts.length);
      await breathe();
    }
    this.objects = objects;
    this.parents = new Map(ark.data.nomenclature.map((e) => [e.id, e.parent]));
    this.followers = this.objects.filter((object) => object.part.follows);
    this.tracker = new AnchorTracker(ark, this.screen, this.objects);
    this.report('matieres', 0);
    await breathe();
    const outside = this.shared.outside = catalogue || lighting !== null ? new OutsideLight(scene, ark, lighting, fault) : null;
    this.stars = catalogue && outside ? new StarField(scene, createStarMaterial(scene, this.shared, outside, this.options.uniformSky ? null : loadMilkyWay(scene)), catalogue, outside) : null;
    for (const object of this.objects) for (const [map, keys] of [[this.placedBy, object.part.dependsOn.placement], [this.shapedBy, object.part.dependsOn.shape]] as const) {
      for (const key of keys) map.set(key, [...(map.get(key) ?? []), object]);
    }
    for (const done of this.createMaterials()) { this.report('matieres', done); await breathe(); }
    this.createPipeline();
    this.applyMaterialState();
    this.ready = this.start();
    this.ready.catch(() => {}); // l'appelant la traite ; évite un second message si elle échoue avant qu'il ne l'attende
  }
  private report(stage: LoadingStage, share: number): void { this.options.onProgress?.(stage, share); }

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
    this.screen.width = Math.max(1, width); this.screen.height = Math.max(1, height); this.screen.layout();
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

  /** Change le parti de lumière du dehors, sans rien compiler ; l'afficheur doit avoir été ouvert avec un parti (`lighting`). */
  setLighting(scheme: string): void { this.shared.outside?.choose(scheme); this.shared.outside?.update(this.applied); }

  setInsets(insets: ChromeInsets): void { this.screen.insets = insets; this.screen.layout(); }
  setSeam(seam: Seam): void { this.seam = seam; }
  anchors(elements: readonly string[], out: LabelPlacement[]): void { this.tracker.place(elements, out); }
  highlight(element: string | null, asked: Pick<PickResult, 'part' | 'instance' | 'point' | 'frame'> | null = null): void {
    const picked = asked ?? (element !== null && this.isRepeated(element) ? this.nearestSight(element) : null);
    this.tracker.pin = element !== null && picked ? { element, at: { kind: 'point', part: picked.part, frame: picked.frame, position: picked.point } } : null;
    const touched = picked && this.objects.find(({ part }) => part.id === picked.part);
    // Un détail qui n'existe que près de la caméra (les montants d'une passerelle) ne s'entoure pas : on montre la pièce qu'il habille.
    const detail = touched && element !== null && touched.part.follows && touched.part.fades && this.whole(element).size > 0;
    const chosen = element === null ? null : touched && !detail ? this.exemplar(touched, picked.instance) : this.outlined(element);
    this.section = null;
    if (chosen && picked && touched && (detail || touched.part.thin || touched.part.band !== undefined)) this.section = { frame: picked.frame, point: picked.point };
    else if (chosen && !picked && this.isRepeated(element!)) this.section = this.tracker.bestOf(element!) ?? { frame: 'fixed', point: [NaN, NaN, NaN] };
    for (const object of this.objects) object.mark(chosen?.get(object) ?? null);
    this.marked = chosen ? [...chosen.keys()] : [];
  }
  /**
   * Ce que l'on entoure d'un élément désigné en entier. Pour un élément fait surtout de pièces pleines (les navettes : quai, station, vaisseaux),
   * ses fils et ses pièces en grand nombre (câbles, rails, portiques, feux) feraient un fouillis de traits : on ne garde que les pièces pleines.
   */
  private outlined(element: string): ReadonlyMap<PartObject, Marked> {
    const whole = this.whole(element);
    if (this.isRepeated(element)) return whole;
    const solid = new Map([...whole].filter(([{ part, instances }]) => part.thin === null && part.band === undefined && instances.count <= MANY));
    return solid.size ? solid : whole;
  }
  /** Un élément filiforme ou répété : voir `MANY`. */
  private isRepeated(element: string): boolean {
    // D'après sa plus grande pièce : les colliers et les cordages du mât ne font pas de lui un faisceau de fils.
    let main: PartObject | null = null;
    for (const [object] of this.whole(element)) if (!object.part.follows && (!main || object.radius > main.radius)) main = object;
    return main !== null && (main.part.thin !== null || main.part.band !== undefined || main.instances.count > MANY);
  }
  /** Ce qui se voit le mieux d'un élément : proche, et pas trop loin du centre de la zone libre. On le cherche comme le ferait un pointeur, en quelques points de l'image. */
  private nearestSight(element: string): PickResult | null {
    const { screen: { width, height, insets, centerX, centerY, half }, held } = this, { parts } = this.ark.anchorsOf(element), [columns, rows] = SIGHTS;
    let best: PickResult | null = null, least = Infinity;
    const at = this.picker();
    for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
      const x = insets.left + (width - insets.left - insets.right) * (i + 0.5) / columns, y = insets.top + (height - insets.top - insets.bottom) * (j + 0.5) / rows, hit = at(x, y);
      if (!hit || !parts.has(hit.target.part.id)) continue;
      // Une lampe ou une attache le dirait moins bien qu'une grande pièce.
      const { target: { source, instances: { scales } }, index } = hit, size = source.bounds.radius * Math.max(scales[3 * index], scales[3 * index + 1], scales[3 * index + 2]) / (hit.distance * this.screen.pixelAngle);
      const note = Math.log10(hit.distance) + Math.hypot(x - centerX, y - centerY) / half / 2 - Math.log10(Math.min(100, size)) / 2;
      if (note < least) { least = note; best = this.resultOf(hit); }
    }
    this.held = held;
    return best;
  }
  /** Deux pièces qui peuvent montrer le même exemplaire : même élément, ou deux parties d'un même ensemble (les moteurs et leur pétale). */
  private related(a: PartObject, b: PartObject): boolean { const { parents } = this, [one, two] = [a.part.element, b.part.element]; return one === two || (parents.get(one) ?? one) === (parents.get(two) ?? two); }
  /** L'exemplaire touché, avec tout ce qui porte son nom. Une pièce unique vient avec celles du même élément qui sont emboîtées dans elle. */
  private exemplar(touched: PartObject, name: string | null): ReadonlyMap<PartObject, Marked> {
    const found = new Map<PartObject, Marked>([[touched, name ?? ALL]]);
    for (const object of this.objects) {
      if (object === touched || object.intangible || !this.related(object, touched)) continue;
      if (name !== null) { if (!object.part.follows && !touched.part.follows && object.instances.ids.includes(name)) found.set(object, name); continue; }
      const { center: a, radius } = object, { center: b } = touched;
      if (object.part.element === touched.part.element && object.instances.count === 1 && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < Math.max(radius, touched.radius)) found.set(object, ALL);
    }
    return found;
  }
  /** Tout l'élément, et ce qui porte les mêmes noms : sans leurs pétales, les moteurs ne seraient qu'une poussière de contours. */
  private whole(element: string): ReadonlyMap<PartObject, Marked> {
    const { parts } = this.ark.anchorsOf(element), all = this.objects.filter((object) => parts.has(object.part.id) && !object.intangible), plain = all.filter(({ part }) => !part.fades), own = plain.length ? plain : all, found = new Map<PartObject, Marked>(own.map((object) => [object, ALL]));
    const named = own.filter(({ part, instances }) => !part.follows && instances.count > 1), names = new Set(named.flatMap(({ instances }) => instances.ids));
    for (const object of this.objects) if (!found.has(object) && !object.part.follows && object.instances.ids.some((id) => names.has(id)) && named.some((other) => this.related(object, other))) found.set(object, names);
    return found;
  }

  // ─── Construction ─────────────────────────────────────────────────────────────────────────────────────────────

  /** Par étapes, une pièce après l'autre : rend la part déjà faite. */
  private *createMaterials(): Generator<number> {
    const { plain = false, fault = null } = this.options;
    this.frozen = false;
    this.materials = createMaterialLibrary(this.scene, this.ark, this.shared, { shadows: this.settings.shadowMap > 0, plain, fault });
    const receivers = [];
    let done = 0;
    for (const object of this.objects) {
      const receives = this.materials.receivesShadows(object.part);
      object.node.material = this.materials.forPart(object.part, object.source);
      object.node.receiveShadows = receives;
      if (receives) receivers.push(object.node);
      yield ++done / this.objects.length;
    }
    this.sun.includedOnlyMeshes = receivers; // en une fois : la liste est surveillée par le moteur
  }

  private createPipeline(): void {
    const { samples, shadowMap, bloom } = this.settings, { plain = false, toneMapping = !plain, fault = null } = this.options, light = this.ark.light.settings;
    this.pipeline = createPipeline(this.scene, this.camera, this.sun, fault === 'tons' ? { ...light, exposure: light.exposure * 1.15 } : light, {
      drawn: this.drawn.meshes, casters: this.casters.meshes, samples, shadowMap, bloom: bloom && !plain, toneMapping, backdrop: this.stars?.mesh ?? null,
      marked: this.masked.meshes, silhouettes: this.objects.map((object) => [object.node, this.materials.silhouetteFor(object.part)] as const),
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
    this.report('programmes', 0);
    await this.compile();
    // Tout est dessiné une fois : chaque programme est compilé avant « ready », pas à son entrée dans le champ.
    await this.untilReady(true);
    this.report('voyage', 0);
    this.draw(true);
    await this.rehearse();
    this.report('interface', 0);
  }

  /**
   * Demande tous les programmes à la fois : le navigateur les compile sur plusieurs fils. Le moteur, devant une image entière, s'arrête à la
   * première pièce qui n'est pas prête, et ils se compileraient l'un après l'autre. On lui présente donc une pièce par matériau, seule.
   */
  private async compile(): Promise<void> {
    const { objects } = this, kinds = new Map<unknown, PartObject>(), deadline = performance.now() + READY_TIMEOUT;
    for (const object of objects) { const { material } = object.node; if (!kinds.has(material)) kinds.set(material, object); }
    for (const object of objects) { const outline = this.materials.silhouetteFor(object.part); if (!kinds.has(outline)) kinds.set(outline, object); }
    this.place(true); // caméra et valeurs communes
    const waiting = new Set(kinds.values()), total = waiting.size;
    this.pipeline.setMarksActive(true);
    while (waiting.size && !this.disposed && performance.now() < deadline) {
      for (const object of waiting) {
        this.single(object);
        if (this.pipeline.isReady()) waiting.delete(object);
      }
      this.report('programmes', (1 - waiting.size / total) * (this.engine.isWebGPU ? COMPILED : 1));
      if (waiting.size) await wait(4);
    }
    // WebGPU n'achève un programme qu'à son premier dessin, sur un seul fil, et bloque la page si on lui en donne trop d'un coup : un par image, quelques images d'avance.
    if (!this.engine.isWebGPU) return;
    const queue = (this.engine as unknown as { _device?: { queue: { onSubmittedWorkDone(): Promise<unknown> } } })._device?.queue;
    const ahead: Promise<unknown>[] = [];
    let finished = 0;
    const report = (): void => this.report('programmes', COMPILED + (1 - COMPILED) * ++finished / total);
    for (const object of kinds.values()) {
      if (this.disposed) return;
      this.single(object);
      this.paint();
      ahead.push((queue?.onSubmittedWorkDone() ?? Promise.resolve()).then(report));
      if (ahead.length >= PENDING) await ahead.shift();
    }
    await Promise.all(ahead);
  }
  /** Une seule pièce dans les listes de l'image, comme si elle était mise en avant. */
  private single(object: PartObject): void {
    const { drawn, casters, masked } = this;
    drawn.begin(); casters.begin(); masked.begin();
    drawn.add(object.node); masked.add(object.node); if (this.casts(object)) casters.add(object.node);
    if (this.stars) drawn.add(this.stars.mesh);
    drawn.end(); casters.end(); masked.end();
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
      this.report('voyage', (round + 1) / REHEARSALS);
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
    this.settled = true;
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
    this.shared.outside?.update(this.applied);
    this.stars?.aim(this.applied.destination);
  }

  private applyQuality(): void {
    this.appliedLevel = this.level;
    for (const object of this.objects) this.stale.add(object);
    const { samples, shadowMap, bloom } = this.settings, p = this.pipeline;
    if (p.samples === samples && p.shadowMap === shadowMap && p.bloom === bloom) { this.rebuild(); return; }
    const shadowsChange = (p.shadowMap > 0) !== (shadowMap > 0);
    p.dispose();
    if (shadowsChange) { this.materials.dispose(); for (const _ of this.createMaterials()); }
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
    const { applied: state, camera, body, shared, drawn, casters, screen } = this, angle = state.rotation;
    const pose = convertPose(this.currentPose, 'fixed', angle), { right, up, forward } = poseBasis(pose), eye = pose.position;
    body.rotationQuaternion!.set(...bodyQuaternion(angle));
    screen.aim(eye, right, up, forward, pose.fov);
    const skewed = this.options.fault === 'cadrage' ? 0.01 : 0;
    camera.frame(screen.zoom, screen.shiftX + skewed, screen.shiftY);
    camera.place(eye, forward, up, pose.fov);
    shared.place(camera.position, body.computeWorldMatrix(true));
    shared.pixelAngle = 2 * screen.slope / screen.zoom / (this.engine.getRenderHeight() * this.renderScale);

    const bodyEye = fixedToBody(eye, angle), shadowCenter = this.placeShadow(bodyEye, angle), reach = this.ark.light.settings.shadowWidth / Math.SQRT2;
    const cos = Math.cos(angle * DEG), sin = Math.sin(angle * DEG), cut = this.cutFor(bodyEye);
    this.pipeline.cut = cut / screen.width * (this.options.fault === 'decoupe' ? 0.95 : 1);
    const line = this.pipeline.seam;
    line[0] = screen.insets.left / screen.width; line[1] = SEAM_WIDTH / screen.width; line[2] = this.seam.edge * (this.options.fault === 'couture' ? 0.9 : 1); line[3] = this.seam.under;
    // Bords du champ, en tangentes : à gauche, ce que la découpe laisse voir.
    const west = screen.across(cut), east = screen.across(screen.width), south = screen.along(screen.height), north = screen.along(0);
    const normWest = Math.hypot(1, west), normEast = Math.hypot(1, east), normSouth = Math.hypot(1, south), normNorth = Math.hypot(1, north);
    // Corps fermé : du dehors on ne voit rien du monde intérieur, et du dedans rien du dehors. La paroi elle-même laisse voir les deux.
    const place = state.opening.width > 0 ? 'wall' : this.ark.region(bodyEye), hidden = place === 'habitat' ? 'exterior' : place === 'wall' ? null : 'interior';
    this.tracker.hidden = hidden;
    if (this.followers.length) this.leadFollowers(eye, bodyEye);
    const stretch = this.options.fault === 'portee' ? 1.1 : 1;
    drawn.begin(); casters.begin();
    for (const object of this.objects) {
      const { center: c, radius, node } = object, turning = object.part.frame === 'body';
      if (all) { drawn.add(node); if (this.casts(object)) casters.add(node); continue; }
      if (object.vacant) continue;
      // Centre de la pièce depuis la caméra, dans le référentiel fixe : rotation de -angle autour de x, comme bodyQuaternion.
      const x = c[0] - eye[0], y = (turning ? c[1] * cos + c[2] * sin : c[1]) - eye[1], z = (turning ? c[2] * cos - c[1] * sin : c[2]) - eye[2];
      if (object.graded && !object.approach((Math.hypot(x, y, z) - radius) * stretch)) continue;
      const f = x * forward[0] + y * forward[1] + z * forward[2], r = x * right[0] + y * right[1] + z * right[2], u = x * up[0] + y * up[1] + z * up[2];
      if (!(object.enclosed && object.material.lighting === hidden) && f > -radius && r - f * east < radius * normEast && f * west - r < radius * normWest && u - f * north < radius * normNorth && f * south - u < radius * normSouth) drawn.add(node);
      if (shadowCenter && this.casts(object) && Math.hypot(c[0] - shadowCenter[0], c[1] - shadowCenter[1], c[2] - shadowCenter[2]) < reach + radius) casters.add(node);
    }
    if (this.stars) drawn.add(this.stars.mesh);
    // Une liste vide ferait retirer les ombres des matériaux, et recompiler au retour.
    if (!casters.count) for (const object of this.objects) if (this.casts(object)) { casters.add(object.node); break; }
    drawn.end(); casters.end();
    this.pipeline.setShadowsActive(all || shadowCenter !== null);
    this.placeMarks(all, cos, sin);
  }

  /** Donne l'œil aux pièces suiveuses. Seules celles qui ont à bouger sont replacées ; rien ne s'alloue. */
  private leadFollowers(eye: Vec3, bodyEye: Vec3): void {
    const { eyes, followers, applied } = this, late = this.options.fault === 'suiveuse' ? 3 : 0;
    for (let k = 0; k < 3; k++) { eyes.fixed[k] = eye[k] + late; eyes.body[k] = bodyEye[k] + late; }
    for (let k = 0; k < followers.length; k++) followers[k].follow(eyes[followers[k].part.frame], applied); // `for…of` allouerait un itérateur
  }

  /** Silhouettes à dessiner, et cercle autour d'un élément minuscule. Rien à faire quand aucun élément n'est mis en avant. */
  private placeMarks(all: boolean, cos: number, sin: number): void {
    const { masked, marked, screen, pipeline: { mark }, spot } = this;
    masked.begin();
    if (all) for (const object of this.objects) masked.add(object.node); else for (const object of marked) if (!object.empty) masked.add(object.node);
    masked.end();
    this.pipeline.setMarksActive(masked.count > 0);
    mark[0] = masked.count && !all ? this.shared.markStrength : 0; mark[3] = 0;
    this.shared.spotReach = Infinity;
    if (this.section && marked.length) { if (!this.placeSection(this.section, cos, sin)) mark[0] = 0; else if (this.slender) { mark[1] = this.slenderAt[0] / screen.width; mark[2] = 1 - this.slenderAt[1] / screen.height; mark[3] = CIRCLE * this.engine.getRenderHeight() / screen.height; } return; }
    let largest = 0;
    for (let k = 0; k < marked.length; k++) {
      const { empty, center, radius: extent, part, markIndex, spheres } = marked[k];
      if (empty) continue;
      // Un seul exemplaire : sa sphère, et non celle de toute la pièce.
      const one = markIndex >= 0, i = 4 * markIndex, turning = part.frame === 'body', x = one ? spheres[i] : center[0], y = one ? spheres[i + 1] : center[1], z = one ? spheres[i + 2] : center[2], radius = one ? spheres[i + 3] : extent;
      screen.project(x, turning ? y * cos + z * sin : y, turning ? z * cos - y * sin : z, spot);
      const size = spot[2] > radius ? radius / spot[2] / screen.pixelAngle : Infinity;
      if (size <= largest) continue;
      largest = size;
      mark[1] = spot[0] / screen.width; mark[2] = 1 - spot[1] / screen.height; mark[3] = size < TINY ? CIRCLE * this.engine.getRenderHeight() / screen.height : 0;
    }
  }

  /** Règle le tronçon à entourer ; faux s'il n'est pas dans l'image. */
  private placeSection(section: NonNullable<BabylonViewer['section']>, cos: number, sin: number): boolean {
    const { spot, screen, shared } = this;
    if ('point' in section) {
      const { frame, point: p } = section, turning = frame === 'body';
      spot[0] = p[0]; spot[1] = turning ? p[1] * cos + p[2] * sin : p[1]; spot[2] = turning ? p[2] * cos - p[1] * sin : p[2];
    } else if (!this.tracker.placeIn(section, spot)) return false;
    const x = spot[0] - screen.eye[0], y = spot[1] - screen.eye[1], z = spot[2] - screen.eye[2], reach = SECTION * screen.pixelAngle * Math.hypot(x, y, z);
    // Un anneau de quelques mètres vu de quarante kilomètres n'a pas de contour : un cercle dit où il est.
    const wide = this.marked[0]?.part.band;
    this.slender = wide !== undefined && wide < 1.5 * reach / SECTION;
    if (this.slender) screen.project(spot[0], spot[1], spot[2], this.slenderAt);
    shared.spot.set(x, y, z); shared.spotReach = this.slender ? 0 : reach;
    return reach > 0;
  }

  /** Largeur de la marge gauche où seules les étoiles se dessinent, en pixels CSS : toute la marge dehors, rien dedans. `eye` : dans le repère du corps. */
  private cutFor(eye: Vec3): number {
    const { ark, screen: { insets } } = this, { size, capOuterAt } = ark.geometry;
    if (insets.left <= 0 || ark.region(eye) !== 'outside') return 0;
    // Distance à ce qui ferme le corps : la coque, un fond, ou l'entrée du tunnel quand on est dans un creux.
    const along = Math.abs(eye[0]), r = Math.hypot(eye[1], eye[2]);
    const away = r >= size.radius ? Math.hypot(Math.max(0, along - size.halfLength), r - size.radius) : along - (r < size.neckRadius ? size.neckHalf : capOuterAt(r).x);
    return insets.left * smoothstep(...CUT_RANGE, away);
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

  /** Dessine ce que contiennent les listes. */
  private paint(): void {
    this.engine.beginFrame();
    this.counting.begin();
    this.scene.render();
    this.counting.end();
    this.engine.endFrame();
  }

  private draw(all = false): void {
    this.place(all);
    this.paint();
    const { eye, forward } = this.screen, { lastEye, lastForward } = this, moved = Math.hypot(eye[0] - lastEye[0], eye[1] - lastEye[1], eye[2] - lastEye[2]);
    this.tracker.follow(this.applied, this.settled || Math.hypot(forward[0] - lastForward[0], forward[1] - lastForward[1], forward[2] - lastForward[2]) > JUMP || moved > JUMP * Math.hypot(eye[0], eye[1], eye[2]));
    this.lastEye = eye; this.lastForward = forward; this.settled = false;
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

  private resultOf(hit: PickHit): PickResult { const { target: { part, instances }, index, point, distance } = hit; return { part: part.id, element: part.element, instance: instances.count > 1 ? instances.ids[index] : null, point, frame: part.frame, distance }; }
  /** Ce que touche le regard par un point de l'écran, dans l'état de la dernière image. */
  private picker(): (x: number, y: number) => PickHit | null {
    const { rotation, opening } = this.applied, pose = convertPose(this.currentPose, 'fixed', rotation), { right, up, forward } = poseBasis(pose), { hidden } = this.tracker;
    this.screen.aim(pose.position, right, up, forward, pose.fov);
    const targets = this.objects.filter((o) => !o.empty && !o.intangible && o.material.lighting !== hidden).map(({ part, source, instances, material }) => ({ part, source, instances, opacity: material.opacity, doubleSided: material.doubleSided }));
    const { parents } = this, kin = (a: string, b: string): boolean => parents.get(a) === b || parents.get(b) === a;
    return (px, py) => {
      const direction = normalize(addScaled(addScaled(forward, right, this.screen.across(px)), up, this.screen.along(py)));
      return pick(targets, { fixed: { origin: pose.position, direction }, body: { origin: fixedToBody(pose.position, rotation), direction: fixedToBody(direction, rotation) } }, opening, this.screen.pixelAngle, kin);
    };
  }
  pick(x: number, y: number): Promise<PickResult | null> {
    const at = this.picker();
    let hit = at(x, y);
    // Le pointeur est dans un creux de ce qu'il désignait, ou sur une autre pièce du même exemplaire : la désignation ne change pas.
    const { held } = this, nameOf = (found: PickHit): string => found.target.instances.ids[found.index];
    if (held && (!hit || (hit.target.part.element !== held.element && nameOf(hit) === held.instance))) for (const [dx, dy] of [[GRIP, 0], [-GRIP, 0], [0, GRIP], [0, -GRIP]] as const) {
      const near = at(x + dx, y + dy);
      if (near?.target.part.element === held.element) { hit = near; break; }
    }
    this.held = hit && { element: hit.target.part.element, instance: nameOf(hit) };
    return Promise.resolve(hit && this.resultOf(hit));
  }

  /** Programmes de matériaux en service : diagnostic. */
  get materialCount(): number { return this.materials.count; }
  /** Programmes de matériaux employés par la dernière image, fond d'étoiles compris : diagnostic. */
  get drawnMaterialCount(): number { return new Set(this.drawn.meshes.map((mesh) => mesh.material)).size; }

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
  const [engine, catalogue] = await Promise.all([createEngine(options.canvas, options.mode ?? null), options.plain ? null : loadCatalogue()]);
  const viewer = new BabylonViewer(engine, { catalogue, ...options });
  await viewer.prepare();
  return viewer;
}
