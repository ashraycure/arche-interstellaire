// Groupe « coupe » : la section des torons, dans la tranche de la coque.
import { bodyToFixed, polarPoint, east } from '../../../src/model/index.ts';
import { createWallLayers } from '../../../src/model/parts/wall-layers.ts';
import { ark, gap, geometry, lambert, LIMIT, linear, poseAbove, report, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = ['ouvert-60', 'ouvert-180-tourne', 'paroi-en-coupe'];

const ROW = Math.sqrt(3) / 2;

/**
 * La maille de 73 places de docs/arche/03 (« Dessiner la section »), posée à la main sous un bourrelet de la coque : canal, liseré, petit canal,
 * fibres, latex. Puis la teinte moyenne, vue de loin.
 */
export async function controler({ call, mode, fault }) {
  await call('open', { mode, plain: true, fault, width: 800, height: 600 });
  const { period, diameter, channel, latex, water, green } = ark.materials['hull-cut'].pattern, pitch = diameter / Math.sqrt(73), turn = Math.atan2(ROW, 8.5);
  const layers = createWallLayers(geometry, 0.15), layer = layers.hull.find((l) => l.kind === 'around'), stretch = (layers.center(layer, 1) - layers.center(layer, 0)) / (diameter * ROW);
  // Le bord arrière de la coque est un creux entre deux bourrelets : le premier toron du premier rang est une demi-période plus loin.
  const lon = 30, rotation = 37, state = { date: 0, rotation, opening: { longitude: 60, width: 60 } }, ridge = 24, normal = east(lon);
  const at = (along, inward) => polarPoint(-size.halfLength + (ridge + 0.5) * period + along * period / diameter, size.radius - layers.center(layer, 0) - inward * stretch, lon);
  /** Place du réseau : i pas le long d'une direction, j le long de la suivante, à 60°. */
  const site = (i, j) => { const p = i + j / 2, q = j * ROW; return [(p * Math.cos(turn) - q * Math.sin(turn)) * pitch, (p * Math.sin(turn) + q * Math.cos(turn)) * pitch]; };
  // En rendu de contrôle, les couleurs de sommet sont blanches : il ne reste du bois que la teinte de chaque fibre.
  const wood = ([x, y]) => { const s = 0.618 * x / pitch + 0.414 * y / pitch, draw = Math.abs(s - Math.floor(s) - 0.5), tone = (0.86 + 0.56 * draw) * (1.35 - 0.19 * Math.hypot(x, y) / pitch); return [tone, tone, tone]; };
  const light = lambert(bodyToFixed(normal, rotation)), shown = (color) => linear(color.map((c) => c * light));
  const points = [
    ['canal', [0, 0.2], water], ['liseré', site(0, channel / 2 * 0.92 / pitch), green], ['petit canal, à 3 pas', site(0, 3), water], ['petit canal, à √12 pas', site(2, 2), water],
    ...[[0, 2], [1, 2], [0, 4], [3, 1], [-1, 3]].map(([i, j]) => [`fibre ${i} ${j}`, site(i, j), wood(site(i, j))]),
    ['latex entre trois fibres', [0, 1].map((k) => (site(1, 2)[k] + site(0, 3)[k] + site(0, 2)[k]) / 3), latex],
  ];
  const gaps = [];
  for (const [, [x, y], color] of points) { const [measured] = await call('read', poseAbove(at(x, y), normal, 4, 10), state); gaps.push(gap(measured, shown(color))); }
  const worst = gaps.indexOf(Math.max(...gaps));
  report(`torons coupés, ${points.length} points sous un bourrelet de la coque, corps à ${rotation}°`, gaps[worst], LIMIT, ` ; au pire : ${points[worst][0]}`);

  // De loin, la section se fond en sa moyenne : celle d'un toron vu en grille serrée, de près, comparée à la teinte unie vue de 9 km.
  const across = 24, cells = [], whole = poseAbove(at(diameter / 4, diameter * ROW / 2), normal, 60, 10);
  const span = 2 * 60 * Math.tan(5 * Math.PI / 180), near = [];
  for (let i = 0; i < across; i++) for (let j = 0; j < across; j++) cells.push([0.5 + ((i + 0.5) / across - 0.5) * diameter * ROW * stretch / span * 600 / 800, 0.5 + ((j + 0.5) / across - 0.5) * diameter / span]);
  // Surface d'une maille : une période le long du rang, un écart entre deux rangs. L'image a l'axe de l'arche vers le haut.
  near.push(...await call('read', whole, state, cells));
  const decode = (v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }, encode = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  const mean = [0, 1, 2].map((k) => encode(near.reduce((t, c) => t + decode(c[k]), 0) / near.length)), [far] = await call('read', poseAbove(at(0, diameter * ROW * 1.5), normal, 9000, 10), state);
  report(`torons, teinte de loin contre moyenne de près (${far.join(', ')})`, gap(far, mean), 8);
}
