// Produit les arbres d'une case hors du fil principal et les tasse en 16 octets chacun.
import sceneJson from '../../commun/scene.json';
import { createArk, generateDetailTrees, generateTrees } from '../../commun/index.mjs';
import { packInstances } from './treePacking.js';

const ark = createArk(sceneJson);
self.onmessage = ({ data: { id, detail } }) => {
  const trees = detail ? generateDetailTrees(ark) : generateTrees(ark, ark.cell(id));
  const packed = packInstances(trees);
  self.postMessage({ id, count: trees.count, packed, blocks: trees.blocks, anchor: trees.anchor, quaternion: trees.quaternion, tint: trees.tint }, [packed.buffer]);
};
