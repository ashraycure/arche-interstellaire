// Petite écriture de graphes de nœuds par du code : chaque fonction crée un bloc du moteur et rend sa sortie. Le moteur en tire le
// programme des deux modes de rendu (GLSL ou WGSL). Un nombre devient une constante inscrite dans le programme.
// Aucun éditeur, aucun fichier JSON. Pièges connus : prototypes/babylon-materiaux/NOTES.md.
import { InputBlock } from '@babylonjs/core/Materials/Node/Blocks/Input/inputBlock.js';
import { NodeMaterialSystemValues } from '@babylonjs/core/Materials/Node/Enums/nodeMaterialSystemValues.js';
import { NodeMaterialBlockTargets } from '@babylonjs/core/Materials/Node/Enums/nodeMaterialBlockTargets.js';
import { NodeMaterialBlockConnectionPointTypes as Types } from '@babylonjs/core/Materials/Node/Enums/nodeMaterialBlockConnectionPointTypes.js';
import type { NodeMaterialBlock } from '@babylonjs/core/Materials/Node/nodeMaterialBlock.js';
import type { NodeMaterialConnectionPoint } from '@babylonjs/core/Materials/Node/nodeMaterialBlockConnectionPoint.js';
import { AddBlock } from '@babylonjs/core/Materials/Node/Blocks/addBlock.js';
import { SubtractBlock } from '@babylonjs/core/Materials/Node/Blocks/subtractBlock.js';
import { MultiplyBlock } from '@babylonjs/core/Materials/Node/Blocks/multiplyBlock.js';
import { DivideBlock } from '@babylonjs/core/Materials/Node/Blocks/divideBlock.js';
import { MaxBlock } from '@babylonjs/core/Materials/Node/Blocks/maxBlock.js';
import { MinBlock } from '@babylonjs/core/Materials/Node/Blocks/minBlock.js';
import { DotBlock } from '@babylonjs/core/Materials/Node/Blocks/dotBlock.js';
import { CrossBlock } from '@babylonjs/core/Materials/Node/Blocks/crossBlock.js';
import { LengthBlock } from '@babylonjs/core/Materials/Node/Blocks/lengthBlock.js';
import { NormalizeBlock } from '@babylonjs/core/Materials/Node/Blocks/normalizeBlock.js';
import { ClampBlock } from '@babylonjs/core/Materials/Node/Blocks/clampBlock.js';
import { LerpBlock } from '@babylonjs/core/Materials/Node/Blocks/lerpBlock.js';
import { SmoothStepBlock } from '@babylonjs/core/Materials/Node/Blocks/smoothStepBlock.js';
import { StepBlock } from '@babylonjs/core/Materials/Node/Blocks/stepBlock.js';
import { ArcTan2Block } from '@babylonjs/core/Materials/Node/Blocks/arcTan2Block.js';
import { TrigonometryBlock, TrigonometryBlockOperations } from '@babylonjs/core/Materials/Node/Blocks/trigonometryBlock.js';
import { TransformBlock } from '@babylonjs/core/Materials/Node/Blocks/transformBlock.js';
import { VectorMergerBlock } from '@babylonjs/core/Materials/Node/Blocks/vectorMergerBlock.js';
import { VectorSplitterBlock } from '@babylonjs/core/Materials/Node/Blocks/vectorSplitterBlock.js';
import { DerivativeBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/derivativeBlock.js';
import { TextureBlock } from '@babylonjs/core/Materials/Node/Blocks/Dual/textureBlock.js';
import type { BaseTexture } from '@babylonjs/core/Materials/Textures/baseTexture.js';
import { DiscardBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/discardBlock.js';

/** Sortie d'un bloc : une valeur du programme. */
export type Node = NodeMaterialConnectionPoint;
type Source = Node | number;
export type ValueType = 'Float' | 'Vector2' | 'Vector3' | 'Vector4' | 'Matrix';

function constant(value: number): Node {
  const block = new InputBlock('k', undefined, Types.Float);
  block.value = value;
  block.isConstant = true;
  return block.output;
}
const point = (source: Source): Node => (typeof source === 'number' ? constant(source) : source);

function connect<B extends NodeMaterialBlock>(block: B, sources: readonly Source[]): B {
  sources.forEach((source, i) => point(source).connectTo(block.inputs[i]));
  return block;
}

const binary = (Block: new (name: string) => NodeMaterialBlock, name: string) => (a: Source, b: Source): Node => connect(new Block(name), [a, b]).outputs[0];
const unary = (name: keyof typeof TrigonometryBlockOperations) => (a: Source): Node => {
  const block = new TrigonometryBlock(name);
  block.operation = TrigonometryBlockOperations[name];
  return connect(block, [a]).output;
};

export const add = binary(AddBlock, 'add'), sub = binary(SubtractBlock, 'sub'), mul = binary(MultiplyBlock, 'mul'), div = binary(DivideBlock, 'div');
export const max = binary(MaxBlock, 'max'), min = binary(MinBlock, 'min'), dot = binary(DotBlock, 'dot'), cross = binary(CrossBlock, 'cross');
export const floor = unary('Floor'), cos = unary('Cos'), sin = unary('Sin');
export const abs = unary('Abs'), exp = unary('Exp'), sqrt = unary('Sqrt'), fract = unary('Fract'), sign = unary('Sign'), degrees = unary('Degrees');
export const length = (a: Node): Node => connect(new LengthBlock('length'), [a]).output;
export const normalize = (a: Node): Node => connect(new NormalizeBlock('normalize'), [a]).output;
export const mix = (a: Source, b: Source, t: Source): Node => connect(new LerpBlock('mix'), [a, b, t]).output;
export const smoothstep = (a: Source, b: Source, v: Source): Node => connect(new SmoothStepBlock('smoothstep'), [v, a, b]).output;
/** 1 si v >= edge, sinon 0. */
export const step = (edge: Source, v: Source): Node => connect(new StepBlock('step'), [v, edge]).output;
/** Le bloc du moteur nomme ses entrées x et y, mais écrit atan(x, y) : la première est bien l'ordonnée. */
export const atan2 = (y: Source, x: Source): Node => connect(new ArcTan2Block('atan2'), [y, x]).output;
export const sum = (first: Node, ...terms: Source[]): Node => terms.reduce<Node>((a, b) => add(a, b), first);
export const product = (first: Source, ...terms: Source[]): Node => terms.reduce<Node>((a, b) => mul(a, b), point(first));
/** Reste de la division, toujours positif. Le bloc « mod » du moteur n'a pas le même sens en GLSL et en WGSL pour un négatif. */
export const wrap = (value: Node, period: number): Node => mul(fract(div(value, period)), period);

export function clamp(value: Source, minimum: number, maximum: number): Node {
  const block = new ClampBlock('clamp');
  block.minimum = minimum; block.maximum = maximum;
  return connect(block, [value]).output;
}
export function vec3(x: Source, y: Source, z: Source): Node {
  const block = new VectorMergerBlock('vec3');
  point(x).connectTo(block.x); point(y).connectTo(block.y); point(z).connectTo(block.z);
  return block.xyzOut;
}
export function vec4(xyz: Node, w: Source): Node {
  const block = new VectorMergerBlock('vec4');
  xyz.connectTo(block.xyzIn); point(w).connectTo(block.w);
  return block.xyzw;
}
export function split(vector: Node): VectorSplitterBlock {
  const block = new VectorSplitterBlock('split'), type = vector.type;
  vector.connectTo(type === Types.Vector2 ? block.xyIn : type === Types.Vector4 || type === Types.Color4 ? block.xyzw : block.xyzIn);
  return block;
}
/** Les coordonnées d'un point du plan (deux) ou de l'espace (trois). */
export const coordinates = (p: Node): readonly Node[] => { const { x, y, z, xyIn } = split(p); return xyIn.isConnected ? [x, y] : [x, y, z]; };
/** Dérivées à l'écran : `dx` et `dy`. */
export const derivatives = (value: Node): DerivativeBlock => connect(new DerivativeBlock('derivative'), [value]);
/** Étendue d'une valeur sur un pixel : |dx| + |dy|. */
export const fwidth = (value: Node): Node => { const d = derivatives(value); return add(abs(d.dx), abs(d.dy)); };

/** matrice × vecteur ; direction : sans la translation. */
export function transform(matrix: Node, vector: Node, direction = false): TransformBlock {
  const block = new TransformBlock('transform');
  vector.connectTo(block.vector);
  matrix.connectTo(block.transform);
  if (direction) block.complementW = 0;
  return block;
}

/** Valeur lue dans une texture sans niveaux, [r, g, b, a], dans le programme de fragments. */
export function lookup(name: string, texture: BaseTexture, uv: Node): Node {
  // Second argument : sans lui, le moteur calcule les coordonnées aux sommets et les interpole, ce qui est faux pour toute formule non linéaire.
  const block = new TextureBlock(name, true);
  block.texture = texture as NonNullable<TextureBlock['texture']>;
  block.disableLevelMultiplication = true;
  uv.connectTo(block.uv);
  return block.rgba;
}
export function vec2(x: Source, y: Source): Node {
  const block = new VectorMergerBlock('vec2');
  point(x).connectTo(block.x); point(y).connectTo(block.y);
  return block.xyOut;
}

/** Écarte le fragment quand value < cutoff. À déclarer comme nœud de sortie du matériau. */
export const discardBelow = (value: Node, cutoff: Source): DiscardBlock => connect(new DiscardBlock('discard'), [value, cutoff]);

/** Attribut de sommet ou d'exemplaire. Le type n'est à donner que pour les attributs propres au projet. */
export function attribute(name: string, type?: ValueType): Node {
  const block = type ? new InputBlock(name, NodeMaterialBlockTargets.Vertex, Types[type]) : new InputBlock(name);
  block.setAsAttribute(name);
  return block.output;
}
export function system(name: string, value: keyof typeof NodeMaterialSystemValues): Node {
  const block = new InputBlock(name);
  block.setAsSystemValue(NodeMaterialSystemValues[value]);
  return block.output;
}
/** Valeur relue à chaque liaison. Ne jamais la nommer « world… » ou « view… » : le moteur décalerait la matrice sans le dire. */
export function uniform(name: string, type: ValueType, read: () => unknown): Node {
  const block = new InputBlock(name, undefined, Types[type]);
  block.valueCallback = read;
  return block.output;
}
/** Valeur fixe, transmise à part du texte du programme. */
export function parameter(name: string, type: ValueType, value: unknown): Node {
  const block = new InputBlock(name, undefined, Types[type]);
  block.value = value;
  return block.output;
}
