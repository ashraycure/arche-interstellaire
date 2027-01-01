// Ce que l'habillage demande au rendu. Commun à tous les groupes.
import { addScaled, normalize, polarPoint, radial, sub } from '../../../src/model/index.ts';
import { ark, gap, geometry, inward, LIMIT, linear, plate, poseAbove, report, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = [];

/** #ff8a3d en linéaire : couleur d'un élément mis en avant. */
const MARK = [1, 0.2542, 0.0467];
/** Le même à l'écran, et sa part sur toute la silhouette. */
const MARK_SCREEN = [255, 138, 61], veiled = (levels) => levels.map((v, i) => v * 0.7 + MARK_SCREEN[i] * 0.3);

/** Habillage : sujet au centre de la zone libre, rien d'autre que le ciel sous le panneau, désignation et ancrages d'accord, élément mis en avant. */
export async function controler({ call, mode, fault }) {
  const insets = { left: 240, top: 30, right: 20, bottom: 70 }, none = { left: 0, top: 0, right: 0, bottom: 0 }, width = 800, height = 600;
  const spot = [40000, -3000, 0], side = 40, fov = 20, free = { x: insets.left + (width - insets.left - insets.right) / 2, y: insets.top + (height - insets.top - insets.bottom) / 2, half: height / 2 * Math.min((width - insets.left - insets.right) / width, (height - insets.top - insets.bottom) / height) };
  await call('open', { mode, plain: true, fault, width, height, plates: [plate('repere', spot, [-1, 0, 0], side)] });

  // 1. Une plaque visée tombe au centre de la zone libre, réduite comme l'écran entier pour tenir dans cette zone.
  await call('setInsets', insets);
  const away = 1000, pose = { position: [spot[0] - away, spot[1], spot[2]], target: spot, up: [0, 1, 0], fov, frame: 'body' }, reach = 40, offsets = Array.from({ length: 2 * reach }, (_, k) => k - reach);
  const light = (level) => ((level / 255 + 0.055) / 1.055) ** 2.4, off = [];
  const expected = side / away / Math.tan(fov / 2 * Math.PI / 180) * free.half;
  for (const [axis, center] of [[0, free.x], [1, free.y]]) {
    const levels = (await call('read', pose, {}, offsets.map((o) => (axis ? [free.x / width, (free.y + o + 0.5) / height] : [(free.x + o + 0.5) / width, free.y / height])))).map(([r]) => (r > 2 ? light(r) : 0)), top = Math.max(...levels);
    const total = levels.reduce((a, b) => a + b, 0) / top, middle = levels.reduce((a, b, k) => a + b * (offsets[k] + 0.5), 0) / top / total;
    off.push(Math.abs(middle), Math.abs(total - expected), Number.isFinite(center) ? 0 : 1);
  }
  report('cadrage dans la zone libre, centre et taille d\'une plaque (pixels)', Math.max(...off), 0.5);

  // 2. Dehors, sous la marge gauche : la même image qu'avec l'arche dans le dos, étoiles comprises. Dedans, l'image y passe.
  await call('open', { mode, fault, width, height });
  await call('setInsets', insets);
  const outside = { position: [-9000, 9000, 14000], target: [-1000, 0, 0], up: [0, 1, 0], fov: 45, frame: 'fixed' }, look = normalize(sub(outside.target, outside.position));
  const behind = { ...outside, position: addScaled(outside.position, look, 2e5), target: addScaled(outside.target, look, 2e5) };
  const under = await call('compare', outside, behind, { date: 0 }, [0, 0, insets.left, height]), beside = await call('compare', outside, behind, { date: 0 }, [insets.left + 1, 0, 8, height]);
  report('découpe sous le panneau, dehors : pire écart avec le ciel seul', under.worst, 1, ` ; ${under.lit} pixels d'étoiles sous le panneau, l'arche à côté : écart ${beside.worst}`);
  // À une échelle de rendu réduite, les pixels calculés ne tombent plus sur ceux de l'écran : rien ne doit baver sous le panneau.
  await call('setQuality', 'bas');
  const coarse = await call('compare', outside, behind, { date: 0 }, [0, 0, insets.left, height]);
  await call('setQuality', 'haut');
  report('découpe, qualité « bas »', coarse.worst, 1);
  report('découpe : étoiles absentes ou arche loin du bord', under.lit > 20 && beside.worst > 50 ? 0 : 1, 0);
  const inside = { position: polarPoint(-2000, 2500, 40), target: polarPoint(3000, 3500, 60), up: inward(40), fov: 60, frame: 'body' }, within = await call('compare', inside, behind, { date: 0 }, [0, 0, insets.left, height]);
  report('dedans, part noire sous le panneau', 1 - within.lit / insets.left / height, 0.02);

  // Couture : sous le panneau, le ciel de l'habillage dans la proportion demandée ; à côté, une bande de 90 pixels qui s'efface vers l'image.
  const columns = [20, 120, 230, 245, 262, 285, 310, 328, 340, 500], rows = [0.35, 0.5, 0.65], spots = columns.flatMap((x) => rows.map((y) => [(x + 0.5) / width, y])), space = [3, 6, 10];
  const plainView = await call('read', inside, { date: 0 }, spots);
  await call('setSeam', 0.8, 0.6);
  const sewn = await call('read', inside, { date: 0 }, spots);
  await call('setSeam', 0, 0);
  const share = (x) => (x < insets.left ? 0.6 : 0.8 * Math.max(0, 1 - (x + 0.5 - insets.left) / 90));
  report('couture au bord du panneau, pire écart sur trente points', Math.max(...sewn.map((levels, i) => gap(levels, plainView[i].map((v, k) => v + (space[k] - v) * share(columns[Math.floor(i / rows.length)]))))), 1.5, ` ; niveau le plus clair ${Math.max(...plainView.flat())}`);

  // 3. Les ancrages visibles sont dans la zone libre, et la souris y désigne bien l'élément. Exceptions : un câble qui passe devant ne cache
  // pas un point, une toile presque transparente laisse désigner ce qu'il y a derrière, et
  // sur un pétale la souris trouve ses moteurs.
  let wrong = 0, seen = 0;
  const names = ['corolle', 'petale', 'jupe', 'cables', 'paroi_perimetrique', 'bouclier_carburant', 'proue', 'mat', 'relief', 'ocean', 'plateforme', 'ville', 'source_lumineuse', 'tente_froide', 'reseau_fluvial', 'voile_ciel'], mistakes = [];
  for (const view of ['ensemble', 'corolle', 'glace', 'ouvert-60', 'interieur-haut', 'soleil-interieur', 'sol-loin', 'bascule-mi-course']) {
    await call('showView', view);
    for (const { element, x, y, visible, occluded } of (await call('anchors', names)).placements) if (visible && !occluded) {
      seen++;
      const hit = await call('elementAt', x, y), parts = new Set(ark.anchorsOf(element).parts);
      if (parts.has('petal-slab')) parts.add('petal-cells');
      if (x < insets.left || x > width - insets.right || y < insets.top || y > height - insets.bottom || !hit || !parts.has(hit.part) && !ark.parts.find((p) => p.id === hit.part).thin && [...parts].some((id) => ark.materials[ark.parts.find((p) => p.id === id).material].opacity >= 0.25)) { wrong++; mistakes.push(`${view} ${element} → ${hit?.part}`); }
    }
  }
  report(`ancrages, désignation différente sur ${seen}`, seen > 20 ? wrong : 99, 0, mistakes.length ? ` : ${mistakes.slice(0, 6).join(' ; ')}` : '');

  // Pointeur immobile pendant que le corps tourne, puis pointeur qui glisse en travers d'un pétale, moteurs et bords de cellules mêlés.
  await call('showView', 'corolle');
  const still = await call('steadiness', [[420, 200], [500, 300], [600, 250], [640, 420]], 40), sweep = (await call('sweep', [400, 150], [520, 330], 60)).filter((name, k, all) => name !== 'cables' && all.slice(0, k).findLast((n) => n !== 'cables') !== name);
  report('désignation, changements sous un pointeur immobile', still, 0);
  report(`désignation, changements en glissant sur la corolle, câbles à part (${sweep.join(' → ')})`, sweep.length - 1, 2);

  // 4. Mise en avant : orange, selon la lumière reçue ; rien ne se recompile, et l'image revient à l'identique.
  await call('open', { mode, plain: true, fault, width, height });
  // La jupe se regarde au milieu d'un secteur : ses joints portent une nervure, qui est une autre pièce.
  const between = ark.flip.petalLongitude(0), marks = [], flank = polarPoint(size.halfLength + 2500, 4600, 60), tile = geometry.cells.find((c) => c.tile && c.onGrid && c.id !== geometry.settings.silhouetteCell && c.x > 500), sea = geometry.cells.find((c) => c.nature === 'ocean' && !geometry.tileAt(c.lon, c.x));
  const shots = [['jupe', { position: polarPoint(-5600, 20000, between), target: polarPoint(-5600, 6000, between), up: [1, 0, 0], fov: 2, frame: 'fixed' }], ['bouclier_carburant', { position: addScaled(flank, radial(60), 3000), target: flank, up: [1, 0, 0], fov: 2, frame: 'fixed' }], ['plateforme', poseAbove(geometry.cellPoint(tile, 0, 0, 0), inward(tile.lon), 300, 2)], ['ocean', poseAbove(geometry.surfacePoint(sea.lon, sea.x, 0), inward(sea.lon), 300, 2)]];
  for (const [, p] of shots) await call('read', p, {});
  const before = await call('programs');
  let changed = 0;
  for (const [element, p] of shots) {
    const [plain] = await call('read', p, {});
    await call('highlight', element);
    const [marked, ...around] = await call('read', p, {}, [[0.5, 0.5], [0.49, 0.5], [0.51, 0.49], [0.5, 0.52], [0.505, 0.51]]);
    for (const other of around) marks.push(gap(other, marked)); // un aplat, sans grain
    await call('highlight', null);
    const [again] = await call('read', p, {});
    const base = plain.map(light), glow = Math.min(1, 0.2126 * base[0] + 0.7152 * base[1] + 0.0722 * base[2]) * 0.55 + 0.45;
    marks.push(gap(marked, veiled(linear(MARK.map((c, i) => base[i] * 0.15 + c * glow * 0.85)))));
    changed = Math.max(changed, gap(again, plain));
  }
  report('mise en avant, jupe, glace, plate-forme et océan', Math.max(...marks), LIMIT);
  // Une pièce cachée : sa silhouette passe à travers, pâle au milieu et franche au bord ; et une pièce minuscule est entourée d'un cercle.
  const whole = { position: [0, 0, 40000], target: [0, 0, 0], up: [0, 1, 0], fov: 20, frame: 'fixed' }, middle = [0.5, 0.5], [covered] = await call('read', whole, {}, [middle]);
  await call('highlight', 'moyeu');
  const [through] = await call('read', whole, {}, [middle]), edges = await call('orange');
  report('silhouette du Moyeu à travers la coque fermée', gap(through, veiled(covered)), LIMIT);
  report('contour du Moyeu, pixels manquants', edges > 80 ? 0 : 80 - edges, 0, ` ; ${edges} pixels orange`);
  await call('highlight', 'population');
  await call('read', whole, {});
  const circle = await call('orange');
  report('cercle autour d\'une pièce minuscule, pixels manquants', circle > 150 ? 0 : 150 - circle, 0, ` ; ${circle} pixels orange`);
  await call('highlight', null);
  await call('read', whole, {});
  report('orange restant ensuite', await call('orange'), 0);
  report('image d\'après la mise en avant', changed, 0);
  report('programmes compilés par la mise en avant', await call('programs') - before, 0);
  await call('setInsets', none);
}
