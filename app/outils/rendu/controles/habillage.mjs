// Ce que l'habillage demande au rendu. Commun à tous les groupes.
import { addScaled, convertPose, dot, normalize, polarPoint, poseBasis, radial, rotateByQuaternion, sub } from '../../../src/model/index.ts';
import { ark, gap, geometry, inward, plate, poseAbove, report, size } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = [];

/** Part de l'écran que l'orange peut prendre, au survol et fiche ouverte : un contour, jamais un aplat. Et longueur de trait, en hauteurs d'image : de quoi faire le tour d'une grande pièce, pas de griffonner. */
const HOVER_LIMIT = 0.013, SHEET_LIMIT = 0.03, STROKE = 2, LENGTH_LIMIT = 12;
/** Où tombe à l'écran, sans marges, un point d'un exemplaire : [x, y, profondeur]. `at` : dans le repère du maillage, échelle comprise. */
function spotOf({ pose, state }, id, i, at, width, height) {
  const part = ark.parts.find((p) => p.id === id), { anchors, quaternions, scales } = part.placement(state), three = (v, k = 3) => Array.from({ length: k }, (_, n) => v[k * i + n]);
  const q = convertPose(pose, part.frame, state.rotation), { right, up, forward } = poseBasis(q), s = three(scales), d = sub(addScaled(three(anchors), rotateByQuaternion(at.map((v, k) => v * s[k]), three(quaternions, 4)), 1), q.position);
  const depth = dot(d, forward), k = height / 2 / Math.tan(pose.fov * Math.PI / 360) / depth;
  return [width / 2 + dot(d, right) * k, height / 2 - dot(d, up) * k, depth];
}
/** Ce que montre une étape du parcours. */
function shotOf(id) { const step = ark.data.content.steps.find((s) => s.id === id), state = ark.resolveState(step.state); return { pose: ark.resolveView(step.view, state), state }; }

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

  // 4. Mise en avant : un contour, la pièce garde sa couleur ; rien ne se recompile, et l'image revient à l'identique.
  await call('open', { mode, plain: true, fault, width, height });
  // La jupe se regarde au milieu d'un secteur : ses joints portent une nervure, qui est une autre pièce.
  const between = ark.flip.petalLongitude(0), flank = polarPoint(size.halfLength + 2500, 4600, 60), tile = geometry.cells.find((c) => c.tile && c.onGrid && c.id !== geometry.settings.silhouetteCell && c.x > 500), sea = geometry.cells.find((c) => c.nature === 'ocean' && !geometry.tileAt(c.lon, c.x));
  const shots = [['jupe', { position: polarPoint(-5600, 20000, between), target: polarPoint(-5600, 6000, between), up: [1, 0, 0], fov: 2, frame: 'fixed' }], ['bouclier_carburant', { position: addScaled(flank, radial(60), 3000), target: flank, up: [1, 0, 0], fov: 2, frame: 'fixed' }], ['plateforme', poseAbove(geometry.cellPoint(tile, 0, 0, 0), inward(tile.lon), 300, 2)], ['ocean', poseAbove(geometry.surfacePoint(sea.lon, sea.x, 0), inward(sea.lon), 300, 2)]];
  for (const [, p] of shots) await call('read', p, {});
  const before = await call('programs'), around = [[0.5, 0.5], [0.49, 0.5], [0.51, 0.49], [0.5, 0.52], [0.505, 0.51]];
  let filled = 0, changed = 0;
  for (const [element, p] of shots) {
    const plain = await call('read', p, {}, around);
    await call('highlight', element);
    (await call('read', p, {}, around)).forEach((levels, i) => { filled = Math.max(filled, gap(levels, plain[i])); });
    await call('highlight', null);
    (await call('read', p, {}, around)).forEach((levels, i) => { changed = Math.max(changed, gap(levels, plain[i])); });
  }
  report('mise en avant sans aplat : jupe, glace, plate-forme et océan, écart de couleur', filled, 0);
  // Une pièce cachée : son contour se voit à travers ce qui la couvre ; et une pièce minuscule est entourée d'un cercle.
  const whole = { position: [0, 0, 40000], target: [0, 0, 0], up: [0, 1, 0], fov: 20, frame: 'fixed' }, [covered] = await call('read', whole, {});
  await call('highlight', 'moyeu');
  const [through] = await call('read', whole, {}), edges = await call('orange', 245);
  report('coque devant le Moyeu mis en avant, écart de couleur', gap(through, covered), 0);
  report('contour du Moyeu, pixels manquants', edges > 80 ? 0 : 80 - edges, 0, ` ; ${edges} pixels orange`);
  await call('highlight', 'population');
  await call('read', whole, {});
  const circle = await call('orange', 245);
  report('cercle autour d\'une pièce minuscule, pixels manquants', circle > 80 ? 0 : 80 - circle, 0, ` ; ${circle} pixels orange`);
  await call('highlight', null);
  await call('read', whole, {});
  report('orange restant ensuite', await call('orange'), 0);
  report('image d\'après la mise en avant', changed, 0);
  report('programmes compilés par la mise en avant', await call('programs') - before, 0);

  // 5. Désigner sans envahir : où que soit le pointeur, l'orange ne prend qu'un filet de l'image ; les petites pièces se désignent elles-mêmes.
  await call('open', { mode, fault, width, height });
  const views = Object.fromEntries(['corolle', 'montagne-de-glace', 'vu-de-haut', 'arche-entiere', 'corps-ouvert', 'coque', 'greement'].map((id) => [id, shotOf(id)])), display = (view) => call('show', view.pose, view.state);
  let most = 0, where = '', named = 0, tried = 0, open = 0, sheet = '';
  for (const [id, view] of Object.entries(views)) {
    await display(view);
    const none = await call('orange');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
      const { element, part } = await call('hover', (i + 0.5) * width / 8, (j + 0.5) * height / 6), share = (await call('orange') - none) / width / height;
      if (share > most) { most = share; where = `${id}, ${part}`; }
      if (id === 'vu-de-haut') { tried++; if (element) named++; }
    }
    for (const element of ['moteur', 'corolle', 'bouclier_carburant', 'mat', 'cables', 'plateforme', 'ocean', 'paroi_perimetrique', 'passerelle', 'navette', 'bouclier_eau', 'transports_internes', 'bordure', 'ville', 'proue', 'radar', 'palier']) {
      await call('highlight', element);
      const share = (await call('orange') - none) / width / height;
      if (share > open) { open = share; sheet = `${id}, ${element}`; }
    }
    await call('highlight', null);
  }
  report('part de l\'écran en orange au survol, au pire de 336 points', most, HOVER_LIMIT, ` ; ${where}`);
  report('part de l\'écran en orange, fiche ouverte sur tout un élément', open, SHEET_LIMIT, ` ; ${sheet}`);
  report('longueur du trait orange, fiche ouverte, en hauteurs d\'image', open * width / STROKE, LENGTH_LIMIT, ` ; ${sheet}`);
  // De près, sur la coque : cent anneaux et leurs milliers de montants. Un seul tronçon s'entoure, là où il se voit, et son étiquette y est.
  await display(views.coque); await call('highlight', 'passerelle');
  const section = await call('orange') * STROKE ** -1 / height, [tagged] = (await call('anchors', ['passerelle'])).placements;
  report('tronçon de passerelle sur la coque, longueur du trait en hauteurs d\'image', section > 0.1 ? section : 99, 1.5);
  report('étiquette des passerelles hors du tronçon entouré', tagged.visible && !tagged.occluded && (await call('elementAt', tagged.x, tagged.y))?.element === 'passerelle' ? 0 : 1, 0);
  await call('highlight', null);
  report('dans l\'arche vue de haut, part des points où le survol annonce quelque chose', named / tried, 0.25);

  const metal = [...ark.parts.find((p) => p.id === 'metal-sphere').placement(views.corolle.state).anchors], ball = { state: views.corolle.state, pose: { position: [metal[0] + 900, 700, 500], target: metal, up: [0, 1, 0], fov: 40, frame: 'fixed' } };
  /** Exemplaires à l'écran, dont celui-ci ; on pointe son milieu. Un câble peut en croiser un autre : seul l'élément compte. */
  const aimed = [['sphere_metaux', ball, 'metal-sphere', [0, 0, 0]], ['sphere_metaux', views['montagne-de-glace'], 'metal-sphere', [0, 0, 0]], ['proue', views['montagne-de-glace'], 'telescopes', [0, 0, 0]], ['radar', views['montagne-de-glace'], 'radars', [0, 0, 0]], ['cables', views.corolle, 'corolla-stays', [0.5, 0, 0]], ['moteur', views.corolle, 'petal-cells', [0, 3000, 5]]], missed = [];
  let pointed = 0;
  for (const [element, view, part, at] of aimed) {
    await display(view);
    const { count } = ark.parts.find((p) => p.id === part).placement(view.state);
    let good = 0, seen = 0;
    for (let i = 0; i < count; i++) {
      const [x, y, depth] = spotOf(view, part, i, at, width, height);
      if (depth <= 0 || x < 5 || x > width - 5 || y < 5 || y > height - 5) continue;
      seen++; await call('elementAt', 1, 1);
      if ((await call('hover', x, y)).element === element) good++;
    }
    pointed += good;
    // Un hauban, le mât ou la sphère passent devant quelques-uns : les deux tiers suffisent.
    if (good < seen * 2 / 3 || !good) missed.push(`${element} (${good}/${seen})`);
  }
  report('sphère des métaux, télescopes, radars, haubans et moteurs se désignent eux-mêmes', missed.length, 0, ` ; ${pointed} exemplaires pointés${missed.length ? ` ; manqués : ${missed.join(', ')}` : ''}`);
  // D'un moteur à ce qui l'entoure : ce que l'on vient de désigner ne retient pas le pointeur.
  const view = views.corolle; await display(view);
  let stuck = 0, others = 0;
  for (let i = 0; i < size.petalCount; i++) {
    const [x, y] = spotOf(view, 'petal-cells', i, [0, 3000, 5], width, height), [u, v] = spotOf(view, 'petal-cells', (i + 1) % size.petalCount, [0, 3000, 5], width, height);
    for (let k = 0; k <= 40; k++) {
      const px = x + (u - x) * k / 40, py = y + (v - y) * k / 40, free = (await call('elementAt', px, py))?.element ?? null;
      if (free === null || free === 'moteur' || free === 'petale') continue;
      others++; await call('hover', x, y);
      if ((await call('hover', px, py)).part !== (await call('elementAt', px, py)).part) stuck++;
    }
  }
  report('passer d\'un moteur à la pièce voisine, désignations retenues', others > 20 ? stuck : 99, 0, ` ; ${others} points entre les pétales`);
  await call('highlight', null);
  await call('setInsets', none);
}
