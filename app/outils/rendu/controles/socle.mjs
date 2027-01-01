// Mécanismes du détail, sur les pièces d'essai de src/render/dev/samples.ts : pièces à portée et leur fondu, niveaux, pièces suiveuses, bruit,
// déplacement des sommets. Commun à tous les groupes.
import { addScaled, bodyToFixed, cross, normalize, polarPoint, radial } from '../../../src/model/index.ts';
import { fractalNoise, valueNoise } from '../bruit.mjs';
import { ark, gap, lambert, LIMIT, linear, report, settings } from './commun.mjs';

/** Vues comparées d'un mode à l'autre. */
export const vues = [];

/** Repère des pièces d'essai immobiles : tournées vers la lumière du dehors. Redit de samples.ts. */
const normal = normalize(settings.exteriorDirection), X = normalize([normal[1], -normal[0], 0]), Z = cross(X, normal);
const facing = (at, distance, fov = 2, across = 0, along = 0) => { const target = addScaled(addScaled(at, X, across), Z, along); return { position: addScaled(target, normal, distance), target, up: Z, fov, frame: 'fixed' }; };
const grey = (v) => linear([v, v, v]);

export async function controler({ call, mode, fault }) {
  const width = 800, height = 600;
  // D'abord sans suiveuse : elles envoient leurs matrices à chaque pas de la caméra, et l'on compte ici les envois des autres.
  await call('open', { mode, plain: true, fault, width, height, samples: ['essai-fil', 'essai-croix', ...(fault === 'croisement' ? [] : ['essai-croix-ame']), 'essai-portee', 'essai-niveaux'] });
  const samples = await call('sampleSizes'), full = lambert(normal), started = await call('programs');

  // 1. Pièce à portée : elle entre à sa portée, comptée depuis sa sphère, et ne sort qu'une marge plus loin. Mêmes distances à chaque passage.
  const { reach, wire, crossed, levels, row, ring, grain, volume, raised } = samples, { hysteresis, fadeFrom } = ark.data.content.representation.details, far = ark.detailReach(reach.smallest), radius = reach.side / Math.SQRT2;
  let wrong = 0;
  for (const [share, seen] of [[1.2, false], [1 + hysteresis / 2, false], [0.99, true], [1 + hysteresis / 2, true], [1 + hysteresis * 1.2, false], [0.99, true]]) {
    await call('read', facing(reach.at, far * share + radius), {});
    if (('essai-portee' in await call('drawnParts')) !== seen) wrong++;
  }
  report(`pièce à portée (${far} m), lectures fausses sur 6`, wrong, 0);
  const fades = [];
  for (const share of [0.3, 0.6, 0.7, 0.8, 0.9, 0.97]) {
    const t = Math.max(0, (share - fadeFrom) / (1 - fadeFrom)), [measured] = await call('read', facing(reach.at, far * share), {});
    fades.push(gap(measured, grey(full * (1 - t * t * (3 - 2 * t)))));
  }
  report('fondu avant la fin de la portée, six distances', Math.max(...fades), LIMIT);
  // Un fil devant la pièce, rangé avant elle : lu sur son flanc, où il est plus sombre qu'elle. S'il manque, on lit la pièce, 34 niveaux plus haut ;
  // sa section a huit côtés et non un cercle, d'où une limite large.
  const flank = 0.8, n = addScaled(addScaled([0, 0, 0], normal, Math.sqrt(1 - flank * flank)), Z, flank), [over] = await call('read', facing(addScaled(reach.at, normal, wire.above), 20, 1, 0, wire.aside + flank * wire.radius), {});
  report('fil devant une pièce qui se fond', gap(over, grey(lambert(n))), 15, ` ; lu ${over[0]}, la pièce seule : ${grey(full)[0].toFixed(0)}`);

  // Deux fils croisés, celui de devant rangé le premier : au croisement, on lit son flanc ; si l'autre le recouvre, on lit la crête de celui-ci.
  const [front] = await call('read', facing(addScaled(crossed.at, normal, crossed.above), 20, 1, 0, flank * crossed.radius), {}), [crest] = await call('read', facing(crossed.at, 20, 1, 0, 1), {});
  report('deux câbles croisés et leur âme, celui de devant', gap(front, grey(lambert(n))), 15, ` ; lu ${front[0]}, la crête de l'autre : ${crest[0]}`);

  // 2. Niveaux de détail : le bon maillage à chaque distance, dans les deux sens, sans rien créer ni envoyer.
  const before = await call('transfers'), [first, second] = levels.loses.map((size) => ark.detailReach(size)), triangles = levels.cells.map((n) => 2 * n * n), span = levels.side / Math.SQRT2, faces = [];
  wrong = 0;
  for (const [distance, k] of [[first * 0.5, 0], [first * (1 + hysteresis / 2), 0], [first * (1 + 2 * hysteresis), 1], [first * (1 + hysteresis / 2), 1], [second * 2, 2], [second * (1 + hysteresis / 2), 2], [second * 0.99, 1], [first * 0.99, 0]]) {
    const [measured] = await call('read', facing(levels.at, distance + span, 0.5), {});
    if ((await call('drawnParts'))['essai-niveaux'] !== triangles[k]) wrong++;
    faces.push(gap(measured, grey(full)));
  }
  const after = await call('transfers');
  report('niveaux de détail, lectures fausses sur 8', wrong, 0);
  report('niveaux de détail, surface éclairée', Math.max(...faces), LIMIT);
  report('tampons créés ou envoyés par un changement de niveau', after.created - before.created + after.sent - before.sent, 0);
  report('programmes compilés par la portée et les niveaux', await call('programs') - started, 0);
  await call('open', { mode, plain: true, fault, width, height, samples: true });
  const programs = await call('programs');

  // 3. Pièces suiveuses : trois carrés autour de l'œil, calés sur leur période, aux bords justes à quelques millimètres, loin de l'origine.
  const edge = 0.003, half = row.side / 2;
  wrong = 0;
  for (const near of [0, 7]) for (const [z, seen] of [[half - edge, true], [half + edge, false], [-half + edge, true], [-half - edge, false], [-row.period, true], [row.period, true], [2 * row.period, false], [-2 * row.period, false]]) {
    const middle = near * row.period, target = [row.at[0], row.at[1], middle + z], eye = [row.at[0] + 1, row.at[1] + 12, middle + 3.5];
    const [[level]] = await call('read', { position: eye, target, up: [1, 0, 0], fov: 1, frame: 'fixed' }, {});
    if ((level > 20) !== seen) wrong++;
  }
  report('suiveuse du référentiel fixe, lectures fausses sur 16', wrong, 0);
  const rotation = 37, pitch = ring.period * Math.PI / 180 * ring.r, lon = 63, out = bodyToFixed(radial(lon), rotation), glow = [];
  wrong = 0;
  for (const [step, offset, seen] of [[0, half - edge, true], [0, half + edge, false], [0, -half + edge, true], [0, -half - edge, false], [1, 0, true], [-1, 0, true], [2, 0, false], [-2, 0, false]]) {
    // Le long du cercle pour les carrés voisins, le long de la tangente pour les bords du premier.
    const angle = lon + step * ring.period, base = polarPoint(ring.x, ring.r, angle), tangent = [0, Math.sin(angle * Math.PI / 180), Math.cos(angle * Math.PI / 180)];
    const target = bodyToFixed(addScaled(base, tangent, offset), rotation), eye = bodyToFixed(polarPoint(ring.x + 1, ring.r + 12, lon + 0.35 * ring.period), rotation);
    const [measured] = await call('read', { position: eye, target, up: [1, 0, 0], fov: 1, frame: 'fixed' }, { rotation });
    if ((measured[0] > 20) !== seen) wrong++;
    if (seen && !step) glow.push(gap(measured, grey(lambert(out))));
  }
  report(`suiveuse du corps, corps à ${rotation}°, lectures fausses sur 8 (pas de ${pitch.toFixed(1)} m)`, wrong, 0);
  report('suiveuse du corps, éclairement', Math.max(...glow), LIMIT);

  // 4. En mouvement : rien n'est créé ; une suiveuse immobile n'envoie rien, une suiveuse qui bouge envoie ses seules matrices.
  const frames = 120, pose = (at, z) => ({ position: [at[0], at[1] + 30, z], target: [at[0], at[1], z], up: [1, 0, 0], fov: 45, frame: 'fixed' });
  await call('read', pose(row.at, 0), {});
  const calm = await call('transfers');
  await call('glide', pose(row.at, 0), pose(row.at, 0.4), {}, frames);
  const turned = await call('transfers');
  await call('glide', pose(row.at, 0), pose(row.at, 600), {}, frames);
  const moved = await call('transfers');
  report('tampons créés par les suiveuses en mouvement', moved.created - calm.created, 0);
  report(`envois par image, caméra presque immobile dans le référentiel fixe (le corps tourne : la sienne seule)`, (turned.sent - calm.sent) / frames, 1);
  report('envois par image, caméra à 300 m/s', (moved.sent - turned.sent) / frames, 2);

  // 5. Bruit : la même valeur que sa référence, loin de l'origine des coordonnées et pour des cases négatives.
  for (const [what, at, id, place] of [['du plan', grain.at, 'essai-grain', (x, z) => [x + grain.offset[0], z + grain.offset[1]]], ['de l\'espace', volume.at, 'essai-volume', (x, z) => [x, 0, z]]]) {
    const { size, octaves, contrast } = (await call('sampleMaterials'))[id].pattern, noises = [], levelsSeen = [];
    for (let k = 0; k < 24; k++) {
      const x = (k % 6 - 2.5) * 5.3, z = (Math.floor(k / 6) - 1.5) * 7.1, [measured] = await call('read', facing(at, 20, 2, x, z), {});
      const value = fractalNoise(place(x, z).map((v) => v / size), octaves), expected = grey(full * (1 + (2 * value - 1) * contrast));
      noises.push(gap(measured, expected)); levelsSeen.push(expected[0]);
    }
    report(`bruit ${what}, trois octaves, vingt-quatre points (niveaux attendus de ${Math.min(...levelsSeen).toFixed(0)} à ${Math.max(...levelsSeen).toFixed(0)})`, Math.max(...noises), LIMIT);
  }

  // 6. Sommets déplacés : la plaque, avancée de tant de mètres vers la caméra, paraît d'autant plus large.
  const relief = (await call('sampleMaterials'))['essai-relief'].pattern, lift = relief.relief * valueNoise(raised.uv.map((v) => v / relief.size)), away = 1000, fov = 3;
  const line = (await call('read', facing(raised.at, away, fov), {}, Array.from({ length: width }, (_, k) => [(k + 0.5) / width, 0.5]))).filter(([level]) => level > 20).length;
  report(`sommets déplacés de ${lift.toFixed(1)} m, largeur à l'écran (pixels)`, Math.abs(line - raised.side / (away - lift) / Math.tan(fov / 2 * Math.PI / 180) * height / 2), 1, ` ; ${line} pixels, ${(raised.side / away / Math.tan(fov / 2 * Math.PI / 180) * height / 2).toFixed(0)} sans déplacement`);

  report('programmes compilés par les suiveuses et les motifs', await call('programs') - programs, 0);
}
