// Le mât, son palier et la sphère des métaux, qui suit l'axe. Groupe « mat ».
// Le chemin de la poussée y est continu : tubes du mât, disque fixe, disques tournants, câbles en X, anneaux de la cage, brides, paroi du col.
// Ce que les sources ne donnent pas est choisi d'après la fonction : docs/projet/briefs/2.4-pieces/choix-p2.md.
import type { ArkState, Part, Vec3 } from '../../app/contracts.ts';
import { add, addScaled, clamp, createRandom, cross, DEG, distance, hashString, lerp, normalize, scale, smoothstep, sub } from '../math.ts';
import { east, longitudeQuaternion, polarPoint, radial } from '../frames.ts';
import { eyeRadius } from '../follow.ts';
import { frameQuaternion } from '../geometry.ts';
import { ring, straight, type Builder, type InstanceSpec, type InstanceWriter } from '../mesh.ts';
import { cableBetween, unitCable, type Detail, type PartMaker, type Workshop } from './part.ts';
import { box, chamfered, mastProfile, pebble, sector, skin, tubeFrame, type CollarRank } from './mast-shapes.ts';

const SIDES = [1, -1] as const;
const nameOf = (side: number): string => (side > 0 ? 'bow' : 'stern');

export function mastParts({ geometry, flip, drawing, detailReach }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings } = geometry, draw = drawing('mat'), n = (id: string): number => parameters.number(id);
  const profile = mastProfile(geometry, draw), { beams, knots, sample, collars, nodeRadius, neckRadius, bearingRadius, disc, collarHalf, collarLength } = profile, L = size.mastLength, tubeRadius = size.mastTube;
  const beamLongitude = (k: number): number => 360 * k / beams;

  // ─── Tubes ────────────────────────────────────────────────────────────────────────────────────────────────────
  const lengths = draw('troncons');
  /** Un tube, le long de +X : origine à mi-longueur du fuseau, axe de l'arche en y = 0, tube du côté -Y, palier en x = -L/2. */
  function mastTube(b: Builder, d: Detail): void {
    const along = d.count('mastAlong'), sides = Math.max(6, d.count('mastSides')), piece = L / lengths;
    const end = (at: number, r: number, axis: number, side: number): void => b.polygon(Array.from({ length: sides }, (_, k): Vec3 => { const a = 2 * Math.PI * k / sides; return [at - L / 2, -axis + Math.cos(a) * r, Math.sin(a) * r]; }), [side, 0, 0]);
    for (let bay = 0; bay + 1 < knots.length; bay++) {
      const from = knots[bay].at, to = knots[bay + 1].at;
      // La coordonnée le long du tube repart de zéro à chaque tronçon : comptée depuis le palier, elle perdrait le millimètre.
      for (let p = Math.floor(from / piece); p * piece < to; p++) {
        const low = Math.max(from, p * piece), high = Math.min(to, (p + 1) * piece), rows = Math.max(bay === 2 ? 1 : 6, Math.ceil((high - low) / L * along)), start = b.count;
        if (high - low < 1 / 1000) continue;
        for (let k = 0; k <= rows; k++) {
          const at = lerp(low, high, k / rows), { axis, tube, slope, taper } = sample(at, bay);
          for (let s = 0; s <= sides; s++) {
            const a = 2 * Math.PI * s / sides, c = Math.cos(a);
            // Section droite : les deux bouts restent dans leur plan, exactement à la pointe et au palier.
            b.vertex([at - L / 2, -axis + c * tube, Math.sin(a) * tube], normalize([slope * c - taper, c, Math.sin(a)]), [a * tubeRadius, at - p * piece]);
          }
        }
        b.grid(start, rows, sides);
      }
    }
    end(0, knots[0].tube, knots[0].axis, -1); end(L, profile.tip.tube, profile.tip.axis, 1);
  }
  const mastInstances = (): InstanceSpec[] => SIDES.flatMap((side) => Array.from({ length: beams }, (_, k) => {
    const Y = scale(radial(beamLongitude(k)), -1), X: Vec3 = [side, 0, 0];
    return { id: `${nameOf(side)}-${k}`, anchor: [side * L / 2, 0, 0] as Vec3, quaternion: frameQuaternion({ position: X, X, Y, Z: [0, -side * Y[2], side * Y[1]] }) };
  }));

  // ─── Colliers et cerclage ─────────────────────────────────────────────────────────────────────────────────────
  const half = 180 / beams * DEG;
  const regular = collars.filter((c) => !c.tip), tipRank = collars.filter((c) => c.tip);
  /** Demi-largeur d'un collier au droit de l'axe du tube. Au pied de la pointe, ses voisins le taillent en coin. */
  const wedgeOf = ({ radius }: CollarRank) => ({ base: radius * Math.tan(half) - draw('collier_jour') / 2, slope: Math.tan(half) });
  const collarReach = (rank: CollarRank): number => (rank.tip ? Math.min(collarHalf, wedgeOf(rank).base) : collarHalf);
  const collarShape = (rank: CollarRank | null) => (b: Builder, d: Detail): void => {
    const section = chamfered(collarHalf, draw('collier_angle') * 2 * collarHalf, rank ? wedgeOf(rank) : undefined), step = draw('collier_epaulement') * collarLength, x = collarLength / 2;
    const at = (place: number, part: number): Vec3[] => section.map(([y, z]) => [place, y * part, z * part]), foot = tubeRadius / collarHalf * 1.05;
    // En qualité « bas », sans ses épaulements.
    skin(b, d.scaled(4) > 2 ? [at(-x, foot), at(step - x, 1), at(x - step, 1), at(x, foot)] : [at(-x, 1), at(x, 1)], [0, 0, 0]);
  };
  const collarInstances = (ranks: readonly CollarRank[]) => ({ list: (): InstanceSpec[] => SIDES.flatMap((side) => ranks.flatMap((rank, i) => Array.from({ length: beams }, (_, k) => {
    const frame = tubeFrame(side, rank, beamLongitude(k));
    return { id: `${nameOf(side)}-${i}-${k}`, anchor: frame.position, quaternion: frameQuaternion(frame) };
  }))) });

  const ropeRadius = n('cables.mat_diametre') / 2, bands = draw('cerclage_nappes'), perBand = draw('cerclage_cables'), bandStep = draw('cerclage_etendue') * collarLength / bands;
  const bandPlace = (k: number): number => (k - (bands - 1) / 2) * bandStep, ropePlace = (k: number, j: number): number => bandPlace(k) + (j - (perBand - 1) / 2) * 2 * ropeRadius;
  /** Les vides entre deux colliers voisins : bouts du cerclage, sur l'axe de l'arche comptés à x. */
  const gaps = SIDES.flatMap((side) => collars.map((rank) => ({ x: side * rank.at, radius: rank.radius, ends: Array.from({ length: beams }, (_, k): readonly [Vec3, Vec3] => {
    const a = polarPoint(side * rank.at, rank.radius, beamLongitude(k)), z = polarPoint(side * rank.at, rank.radius, beamLongitude(k + 1)), way = normalize(sub(z, a)), inset = collarReach(rank) - ropeRadius;
    return [addScaled(a, way, inset), addScaled(z, way, -inset)];
  }) })));
  /** De loin, une nappe est une bande plate ; de près, elle disparaît entre ses câbles. */
  const bandShape = (b: Builder): void => { for (let k = 0; k < bands; k++) for (const s of SIDES) {
    const y = bandPlace(k), w = (perBand - 1 / 2) * ropeRadius, z = s * ropeRadius / 2;
    b.polygon([[0, y - w, z], [1, y - w, z], [1, y + w, z], [0, y + w, z]], [0, 0, s]);
  } };
  const bandInstances = (): InstanceSpec[] => gaps.flatMap(({ x, ends }) => ends.map(([a, z], k) => {
    const X = normalize(sub(z, a)), Y: Vec3 = [1, 0, 0];
    return { id: `${x}-${k}`, anchor: a, quaternion: frameQuaternion({ position: a, X, Y, Z: cross(X, Y) }), scale: [distance(a, z), 1, 1] as Vec3 };
  }));
  // Les câbles un par un : préparés ici, recopiés quand la caméra change de rang.
  const ropeReach = detailReach(2 * ropeRadius), ropesPerRank = beams * bands * perBand, rankStep = L / (regular.length + 1);
  const ropes = gaps.map(({ ends }) => ends.flatMap(([a, z]) => Array.from({ length: bands * perBand }, (_, k) => { const shift: Vec3 = [ropePlace(Math.floor(k / perBand), k % perBand), 0, 0]; return cableBetween('', add(a, shift), add(z, shift), ropeRadius); })));

  /** Cerclage des rangs à moins de `reach` mètres de l'œil. */
  const nearRopes = (out: InstanceWriter, eye: ArrayLike<number>, reach: number): void => {
    for (let g = 0; g < gaps.length; g++) {
      if (Math.hypot(eye[0] - gaps[g].x, Math.max(0, eyeRadius(eye) - gaps[g].radius)) > reach + rankStep / 8) continue;
      const list = ropes[g];
      for (let k = 0; k < list.length; k++) { const p = list[k].anchor!, q = list[k].quaternion!, s = list[k].scale!; out.add(p[0], p[1], p[2], q[0], q[1], q[2], q[3], s[0], s[1], s[2]); }
    }
  };
  /**
   * Âme d'un câble : le même cylindre, opaque et un peu plus fin. Les pièces fines sont transparentes et se dessinent dans l'ordre de leur
   * liste : sans elle, un câble lointain passe par-dessus un câble proche. Inutile de loin, où l'on ne voit plus lequel est devant.
   */
  const core = draw('ame_rayon'), coreReach = detailReach(2 * ropeRadius * draw('ame_portee')), coreShape = { fill: (b: Builder, d: Detail): void => b.tube([0, 0, 0], [1, 0, 0], core, core, Math.max(3, d.count('cableSides'))) };

  // ─── Pointes ──────────────────────────────────────────────────────────────────────────────────────────────────
  const clevises = n('cables.haubans_corolle_nombre'), lug = draw('chape_longueur') * nodeRadius;
  /** Chape et sa poulie : X vers le dehors, depuis la surface de la boule. */
  const clevis = (b: Builder, d: Detail): void => {
    const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const, w = lug / 4;
    for (const s of SIDES) box(b, [lug / 3, 0, s * w], axes, [2 * lug / 3, lug / 2, w / 4]);
    b.tube([lug / 2, 0, -w / 2], [lug / 2, 0, w / 2], 0.45 * lug, 0.45 * lug, d.count('cableSides') * 2);
    b.tube([lug / 2, 0, -1.5 * w], [lug / 2, 0, 1.5 * w], lug / 8, lug / 8, d.count('cableSides'));
  };

  // ─── Palier ───────────────────────────────────────────────────────────────────────────────────────────────────
  const { play, groove, thrust, ringRadius, ringAt, ringThickness, rotorFrom, rotorMiddle, tieRadius, pack, tieFoot, tieCrest } = profile.bearing, bearingX = n('arche.position_palier'), curve = draw('disque_courbure') * 2 * bearingRadius, sag = (r: number): number => curve - Math.sqrt(curve * curve - r * r);
  /** Faces en calotte, toutes de même centre ou presque : ce qui est fixe peut s'incliner dans ce qui tourne. */
  const face = (x: number) => (r: number): number => bearingX + x + sag(r) - sag(bearingRadius) / 2;
  const segments = n('palier.segments'), teams = n('palier.jeux'), discSector = (b: Builder, range: readonly [number, number], k: number, from: number, to: number): void =>
    sector(b, range, 360 * (k + 1 / 2) / segments, 180 / segments, groove, face(from), face(to), 4, 4);
  const coilRange = [neckRadius + 2 * groove, bearingRadius - 2 * groove] as const;

  const rods = n('cage_ecureuil.nombre_tiges'), cageRadius = n('cage_ecureuil.rayon'), cageRings = parameters.list<number>('cage_ecureuil.position_anneaux');
  const ringsOf = (side: number): number[] => cageRings.filter((x) => x * side > 0).sort((a, b) => Math.abs(a) - Math.abs(b));
  const strands = n('redondance.exemplaires');
  /** Les deux familles de câbles se croisent au droit du palier : chacune garde ses longitudes, à un quart de pas de la tige. */
  const tieLongitude = (k: number, side: number): number => 360 * (k + side / 4) / rods;
  /** Câbles en X : du disque tournant d'un côté à la bague, puis aux anneaux de la cage de l'autre côté. Par quatre, serrés au palier, écartés à la cage. */
  const ties = (): InstanceSpec[] => SIDES.flatMap((side) => { const far = ringsOf(-side); return Array.from({ length: rods }, (_, k) => k).flatMap((k) => Array.from({ length: far.length ? strands : 0 }, (_, j) => {
    const up = (j & 1 ? 1 : -1) * pack, across = (2 * Math.floor(j / 2) - (Math.ceil(strands / 2) - 1)) * pack, lon = tieLongitude(k, side), at = (x: number, r: number): Vec3 => addScaled(polarPoint(bearingX + x, r + up, lon), east(lon), across);
    const rod = 360 * k / rods, end = addScaled(polarPoint(far[j % far.length], cageRadius - settings.cageRingRadius, rod), east(rod), (j - (strands - 1) / 2) * 3 * tieRadius);
    const foot = at(side * rotorMiddle, tieFoot), crest = at(-side * ringAt, tieCrest), id = `${nameOf(side)}-${k}-${j}`;
    return [cableBetween(`${id}-in`, foot, crest, tieRadius), cableBetween(`${id}-out`, crest, end, tieRadius)];
  })).flat(); });
  const rotors = (b: Builder): void => {
    for (const side of SIDES) {
      for (let k = 0; k < segments; k++) {
        // Un jeu sur quatre est retiré de la surface d'appui : celui qui est en entretien.
        const away = k % teams === 0 ? draw('disque_retrait') : 0, near = rotorFrom + away, far = near + disc, cap = far + groove;
        discSector(b, [neckRadius + play, bearingRadius], k, side > 0 ? near : -far, side > 0 ? far : -near);
        discSector(b, coilRange, k, side > 0 ? far : -cap, side > 0 ? cap : -far);
      }
      for (let k = 0; k < rods; k++) {
        const lon = tieLongitude(k, side), axes = [[1, 0, 0], radial(lon), east(lon)] as const, bundle = (Math.ceil(strands / 2) - 1) * pack + tieRadius, wide = draw('selle') * bundle, low = bearingRadius - groove, high = profile.bearing.saddleTop;
        box(b, polarPoint(bearingX + side * rotorMiddle, (low + high) / 2, lon), axes, [disc / 4, (high - low) / 2, bundle + groove]);
        const foot = ringRadius - ringThickness, top = profile.bearing.ringTop;
        box(b, polarPoint(bearingX - side * ringAt, (foot + top) / 2, lon), axes, [1.2 * ringThickness, (top - foot) / 2 + groove, wide]);
      }
    }
  };

  // ─── Brides de paroi ──────────────────────────────────────────────────────────────────────────────────────────
  const tilt = draw('bride_inclinaison') * DEG, perSide = Math.max(1, ringsOf(1).length), bridleRadius = Math.sqrt(thrust / Math.cos(tilt) / draw('bride_contrainte') / (rods * perSide) / Math.PI);
  const span = (size.neckRadius - cageRadius) / Math.tan(tilt), nearest = size.hubHalf + draw('paroi_marge'), farthest = size.neckHalf - draw('paroi_marge'), plateDepth = draw('plaque_epaisseur') * bridleRadius;
  const bridleLength = (size.neckRadius - cageRadius) / Math.sin(tilt);
  /** Chaque anneau tient à la paroi par deux brides croisées. Le Moyeu et le bout du tunnel arrêtent celles qui iraient trop loin : elles se redressent. Un anneau pris sous le Moyeu les fait partir de la tige, à sa sortie. */
  const bridles: readonly InstanceSpec[] = SIDES.flatMap((side) => ringsOf(side).flatMap((x, i, all) => SIDES.flatMap((way) => {
    const spread = 2 * draw('bride_racine') * bridleRadius, free = Math.abs(x) + way * span;
    const foot = way < 0 ? clamp(free, nearest + i * spread, farthest) : clamp(free, nearest, farthest - (all.length - 1 - i) * spread);
    return Array.from({ length: rods }, (_, k) => {
      const lon = 360 * k / rods, aside = way * 1.2 * bridleRadius, at = (along: number, r: number): Vec3 => addScaled(polarPoint(along, r, lon), east(lon), aside);
      const from = at(side * clamp(Math.abs(x), nearest, farthest), cageRadius + settings.cageRingRadius / 2), to = at(side * foot, size.neckRadius), { id, anchor, quaternion } = cableBetween(`${nameOf(side)}-${i}-${way > 0 ? 'out' : 'in'}-${k}`, from, to, 1);
      return { id, anchor, quaternion, scale: [distance(from, to) / bridleLength, 1, 1] as Vec3 };
    });
  })));
  /** Bois noueux, qui s'épaissit en racine à l'ancrage. L'écorce se replie en deux autour d'elle, et se rejoint sans couture. Dessinée à une longueur moyenne : chaque exemplaire s'y étire à peine. */
  function bridle(b: Builder, d: Detail): void {
    const sides = d.scaled(draw('bride_cotes'), 5), rings = d.scaled(draw('bride_anneaux'), 4), start = b.count;
    for (let k = 0; k <= rings; k++) for (let s = 0; s <= sides; s++) {
      const t = k / rings, a = 2 * Math.PI * s / sides, root = smoothstep(0.6, 1, t), r = bridleRadius * (1 + (draw('bride_racine') - 1) * root * root) * (1 + 0.08 * Math.cos(3 * a + 7 * t) + 0.05 * Math.cos(2 * a - 5 * t));
      b.vertex([t * bridleLength, Math.cos(a) * r, Math.sin(a) * r], [0, Math.cos(a), Math.sin(a)], [Math.min(a, 2 * Math.PI - a) * bridleRadius, t * bridleLength]);
    }
    b.grid(start, rings, sides);
    b.smoothNormals((v) => { const p = b.position(v); return [0, p[1], p[2]]; });
    for (const [row, s] of [[0, -1], [rings, 1]] as const) b.polygon(Array.from({ length: sides }, (_, k) => b.position(start + row * (sides + 1) + k)), [s, 0, 0]);
  }

  // ─── Sphère des métaux ────────────────────────────────────────────────────────────────────────────────────────
  const R = size.sphereRadius, ingot = draw('lingot'), blocks = Math.max(8, Math.round(4 * Math.PI * R * R / (ingot * ingot)));
  /** Une pelote de blocs serrés autour d'un cœur : répartition de Fibonacci, tailles et poses tirées au sort, toujours les mêmes. */
  function pile(b: Builder, d: Detail): void {
    const random = createRandom(hashString('metal-sphere')), around = Math.max(12, d.count('sphereAround') / 2), turn = Math.PI * (3 - Math.sqrt(5)), core = R - 0.8 * ingot;
    // En qualité moindre : moins de blocs, plus gros.
    const count = d.scaled(blocks, 8), size = ingot * Math.sqrt(blocks / count);
    pebble(b, [core, core, core], around, Math.ceil(around / 2));
    for (let k = 0; k < count; k++) {
      const c = 1 - 2 * k / (count - 1), s = Math.sqrt(Math.max(0, 1 - c * c)), a = k * turn, out: Vec3 = [c, s * Math.cos(a), s * Math.sin(a)];
      const first = normalize(cross(out, Math.abs(c) < 0.9 ? [1, 0, 0] : [0, 1, 0])), other = cross(out, first), yaw = random() * Math.PI, u = add(scale(first, Math.cos(yaw)), scale(other, Math.sin(yaw)));
      const wide = size / 2 * lerp(1 - draw('lingot_relief'), 1, random()), deep = size / 2 * lerp(1 - draw('lingot_relief'), 1, random()), flush = k === 0 || k === count - 1;
      // L'arête la plus haute affleure la sphère de la documentation, ou reste en retrait.
      const top = Math.sqrt(R * R - wide * wide - deep * deep) - (flush ? 0 : ingot * draw('lingot_relief') / 2 * random());
      box(b, scale(out, top - ingot / 2), [out, u, cross(out, u)], [ingot / 2, wide, deep]);
    }
  }
  const smoothPile = (b: Builder, d: Detail): void => { const around = Math.max(12, d.count('sphereAround')), r = R - ingot / 4; pebble(b, [r, r, r], around, Math.ceil(around / 2)); };
  const spherePlace = { on: ['flip'] as const, list: (state: ArkState) => [{ id: 'metal-sphere', anchor: flip.spherePosition(state.flip) }] };
  const netRadius = draw('filet_cable'), netR = R + netRadius, meridians = draw('filet_mailles') * n('arche.symetrie'), rows = draw('filet_rangs'), arcs = draw('filet_segments'), shaft = draw('mandrin_rayon') * R;
  /** Le filet, autour de la sphère : pour chaque méridien, sa maille du fût au fût et sa part des parallèles. */
  const netPoint = (angle: number, lon: number): Vec3 => polarPoint(netR * Math.cos(angle), netR * Math.sin(angle), lon), pole = Math.asin(shaft / netR);
  /** Un brin, un peu plus long que son écart : deux brins qui se suivent ferment leur angle. */
  const strand = (a: Vec3, z: Vec3): InstanceSpec => { const more = scale(normalize(sub(z, a)), netRadius / 2); return cableBetween('', sub(a, more), add(z, more), netRadius); };
  const net: readonly InstanceSpec[] = Array.from({ length: meridians }, (_, turn) => 360 * turn / meridians).flatMap((lon) => [
    ...Array.from({ length: arcs }, (_, k) => strand(netPoint(lerp(pole, Math.PI - pole, k / arcs), lon), netPoint(lerp(pole, Math.PI - pole, (k + 1) / arcs), lon))),
    ...Array.from({ length: rows }, (_, k) => { const a = lerp(pole, Math.PI - pole, (k + 1) / (rows + 1)); return strand(netPoint(a, lon), netPoint(a, lon + 360 / meridians)); }),
  ]);
  /** Le fût va de la sphère à la boule de la pointe. Il dépasse des deux côtés : la sphère s'accroche à l'une ou à l'autre pointe. */
  const shaftEnd = Math.max(R + shaft, Math.abs(size.sphereX) - L - nodeRadius * 0.9);

  return [
    make({ id: 'mast', element: 'mat', frame: 'fixed', material: 'mast', shape: { fill: mastTube }, placement: { list: mastInstances } }),
    make({ id: 'mast-collars', element: 'mat', frame: 'fixed', material: 'mast-fitting', shape: { fill: collarShape(null) }, placement: collarInstances(regular) }),
    make({ id: 'mast-tip-collars', element: 'mat', frame: 'fixed', material: 'mast-fitting', shape: { fill: collarShape(tipRank[0]) }, placement: collarInstances(tipRank) }),
    make({ id: 'mast-bands', element: 'mat', frame: 'fixed', material: 'mast-cable', shape: { fill: bandShape }, placement: { list: bandInstances } }),
    make({
      id: 'mast-ropes', element: 'mat', frame: 'fixed', material: 'mast-cable', thin: { radius: ropeRadius }, shape: { fill: unitCable },
      placement: { follow: { step: rankStep / 8, most: ropesPerRank * (Math.ceil(2 * ropeReach / rankStep) + 2), place: (out, eye) => nearRopes(out, eye, ropeReach) } },
    }),
    make({
      id: 'mast-rope-cores', element: 'mat', frame: 'fixed', material: 'mast-cable', shape: coreShape,
      placement: { follow: { step: rankStep / 8, most: ropesPerRank * (Math.ceil(2 * coreReach / rankStep) + 2), place: (out, eye) => nearRopes(out, eye, coreReach) } },
    }),
    make({
      id: 'mast-nodes', element: 'mat', frame: 'fixed', material: 'mast-fitting',
      shape: { fill: (b, d) => { const around = Math.max(12, d.count('sphereAround') / 2); for (const s of SIDES) b.ellipsoid([s * L, 0, 0], [nodeRadius, nodeRadius, nodeRadius], around, Math.ceil(around / 2)); } },
    }),
    make({
      id: 'mast-clevises', element: 'mat', frame: 'fixed', material: 'bearing', shape: { fill: clevis },
      placement: { list: () => SIDES.flatMap((side) => Array.from({ length: clevises }, (_, k) => { const lon = 360 * k / clevises, X = radial(lon), Y: Vec3 = [1, 0, 0], position = polarPoint(side * L, nodeRadius, lon); return { id: `${nameOf(side)}-${k}`, anchor: position, quaternion: frameQuaternion({ position, X, Y, Z: cross(X, Y) }) }; })) },
    }),
    make({
      id: 'bearing', element: 'palier', frame: 'fixed', material: 'bearing',
      shape: { fill: (b) => { for (let k = 0; k < segments; k++) discSector(b, [neckRadius / 2, bearingRadius], k, -disc / 2, disc / 2); } },
    }),
    make({ id: 'bearing-rotors', element: 'palier', frame: 'body', material: 'bearing-rotor', shape: { fill: rotors } }),
    make({
      id: 'bearing-rings', element: 'palier', frame: 'body', material: 'bearing-rotor',
      shape: { fill: (b, d) => { for (const s of SIDES) b.lathe(Array.from({ length: d.count('cableSides') * 2 + 1 }, (_, k) => { const a = Math.PI * k / d.count('cableSides'), c = Math.cos(a), w = Math.sin(a); return { x: bearingX + s * ringAt + c * ringThickness, r: ringRadius + w * ringThickness, nx: c, nr: w }; }), draw('bague_segments') * rods); } },
    }),
    make({ id: 'bearing-ties', element: 'palier', frame: 'body', material: 'mast-cable', thin: { radius: tieRadius }, shape: { fill: unitCable }, placement: { list: ties } }),
    make({ id: 'bearing-tie-cores', element: 'palier', frame: 'body', material: 'mast-cable', smallest: 2 * tieRadius * draw('ame_portee'), shape: coreShape, placement: { list: ties } }),
    make({ id: 'wall-bridles', element: 'cage_ecureuil', frame: 'body', material: 'bridle', shape: { fill: bridle }, placement: { list: () => bridles } }),
    make({
      id: 'bridle-plates', element: 'cage_ecureuil', frame: 'body', material: 'bridle',
      shape: { fill: (b, d) => pebble(b, [(farthest - nearest) / 2 + draw('paroi_marge') * 0.8, plateDepth, draw('plaque_largeur') * bridleRadius], Math.max(12, d.count('dishSides')), d.scaled(8)) },
      placement: { list: () => SIDES.flatMap((side) => Array.from({ length: rods }, (_, k) => { const lon = 360 * k / rods; return { id: `${nameOf(side)}-${k}`, anchor: polarPoint(side * (nearest + farthest) / 2, size.neckRadius, lon), quaternion: longitudeQuaternion(lon) }; })) },
    }),
    make({ id: 'metal-sphere', element: 'sphere_metaux', frame: 'fixed', material: 'metal', shape: { fill: pile, coarser: [{ loses: ingot, fill: smoothPile }] }, placement: spherePlace }),
    make({
      id: 'metal-net', element: 'sphere_metaux', frame: 'fixed', material: 'mast-cable', thin: { radius: netRadius }, shape: { fill: unitCable },
      placement: {
        on: ['flip'], around: ring(1, net.map((_, k) => () => `net-${Math.floor(k / (net.length / meridians))}-${k % (net.length / meridians)}`)),
        list: (state) => { const at = flip.spherePosition(state.flip); return net.map((cable) => ({ ...cable, anchor: add(cable.anchor!, at) })); },
      },
    }),
    make({
      id: 'metal-mount', element: 'sphere_metaux', frame: 'fixed', material: 'mast-fitting', placement: spherePlace,
      shape: { fill: (b, d) => {
        const sides = Math.max(12, d.count('dishSides'));
        b.tube([-shaftEnd, 0, 0], [shaftEnd, 0, 0], shaft, shaft, sides);
        for (const s of SIDES) { b.lathe(straight(s * (R - shaft / 2), 2 * shaft, s * (R + shaft / 2), 2 * shaft, 1, 0, 1), sides); for (const x of [-1, 1]) b.lathe(straight(s * R + x * shaft / 2, 0, s * R + x * shaft / 2, 2 * shaft, 1, x, 0), sides); }
      } },
    }),
  ];
}
