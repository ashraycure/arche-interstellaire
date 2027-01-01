// Petite écriture de graphes de nœuds par du code : chaque fonction crée un bloc du moteur et rend sa sortie.
// Un nombre devient une constante inscrite dans le programme. Aucun éditeur, aucun fichier JSON.
import { InputBlock } from '@babylonjs/core/Materials/Node/Blocks/Input/inputBlock.js';
import { NodeMaterialSystemValues } from '@babylonjs/core/Materials/Node/Enums/nodeMaterialSystemValues.js';
import { NodeMaterialBlockConnectionPointTypes as Types } from '@babylonjs/core/Materials/Node/Enums/nodeMaterialBlockConnectionPointTypes.js';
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
import { DiscardBlock } from '@babylonjs/core/Materials/Node/Blocks/Fragment/discardBlock.js';

const connect = (block, sources) => {
  sources.forEach((source, i) => point(source).connectTo(block.inputs[i]));
  return block;
};

function constant(value) {
  const block = new InputBlock('k', undefined, Types.Float);
  block.value = value;
  block.isConstant = true;
  return block.output;
}
const point = (source) => (typeof source === 'number' ? constant(source) : source);

const binary = (Block, name) => (a, b) => connect(new Block(name), [a, b]).output;
const unary = (name) => (a) => {
  const block = new TrigonometryBlock(name);
  block.operation = TrigonometryBlockOperations[name];
  return connect(block, [a]).output;
};

export const add = binary(AddBlock, 'add'), sub = binary(SubtractBlock, 'sub'), mul = binary(MultiplyBlock, 'mul'), div = binary(DivideBlock, 'div');
export const max = binary(MaxBlock, 'max'), min = binary(MinBlock, 'min'), dot = binary(DotBlock, 'dot'), cross = binary(CrossBlock, 'cross');
export const abs = unary('Abs'), exp = unary('Exp'), sqrt = unary('Sqrt'), fract = unary('Fract'), sign = unary('Sign'), degrees = unary('Degrees');
export const length = (a) => connect(new LengthBlock('length'), [a]).output;
export const normalize = (a) => connect(new NormalizeBlock('normalize'), [a]).output;
export const mix = (a, b, t) => connect(new LerpBlock('mix'), [a, b, t]).output;
export const smoothstep = (a, b, v) => connect(new SmoothStepBlock('smoothstep'), [v, a, b]).output;
/** 1 si v >= edge, sinon 0. */
export const step = (edge, v) => connect(new StepBlock('step'), [v, edge]).output;
/** Le bloc du moteur nomme ses entrées x et y, mais écrit atan(x, y) : la première est bien l'ordonnée. */
export const atan2 = (y, x) => connect(new ArcTan2Block('atan2'), [y, x]).output;
export const sum = (...terms) => terms.reduce((a, b) => add(a, b));
export const product = (...terms) => terms.reduce((a, b) => mul(a, b));

export function clamp(value, minimum, maximum) {
  const block = new ClampBlock('clamp');
  Object.assign(block, { minimum, maximum });
  return connect(block, [value]).output;
}
export function vec3(x, y, z) {
  const block = new VectorMergerBlock('vec3');
  point(x).connectTo(block.x); point(y).connectTo(block.y); point(z).connectTo(block.z);
  return block.xyzOut;
}
export function split(vector) {
  const block = new VectorSplitterBlock('split'), type = vector.type;
  vector.connectTo(type === Types.Vector2 ? block.xyIn : type === Types.Vector4 || type === Types.Color4 ? block.xyzw : block.xyzIn);
  return block;
}
export function derivatives(value) { return connect(new DerivativeBlock('derivative'), [value]); }

/** matrice x vecteur ; direction : sans la translation. */
export function transform(matrix, vector, direction = false) {
  const block = new TransformBlock('transform');
  vector.connectTo(block.vector);
  matrix.connectTo(block.transform);
  if (direction) block.complementW = 0;
  return block;
}

/** Écarte le fragment quand value < cutoff. À déclarer comme nœud de sortie du matériau. */
export const discardBelow = (value, cutoff) => connect(new DiscardBlock('discard'), [value, cutoff]);

export function attribute(name) { const block = new InputBlock(name); block.setAsAttribute(name); return block.output; }
export function system(name, value) { const block = new InputBlock(name); block.setAsSystemValue(NodeMaterialSystemValues[value]); return block.output; }
/** Uniforme relu à chaque liaison. Ne jamais le nommer « world… » ou « view… » : le moteur décalerait la matrice sans le dire. */
export function uniform(name, type, read) {
  const block = new InputBlock(name, undefined, Types[type]);
  block.valueCallback = read;
  return block.output;
}
export function parameter(name, type, value) {
  const block = new InputBlock(name, undefined, Types[type]);
  block.value = value;
  return block.output;
}
