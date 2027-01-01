// Ce qui relie l'arche au dehors : vaisseaux de débarquement amarrés au mât, quai, câbles, station et navettes de service, émetteur, sas du
// mât. Groupe « liaisons ». Rien n'en est dessiné par l'auteur : voir docs/projet/briefs/2.4-pieces/choix-c3.md. Les formes sont dans link-forms.ts.
import type { ArkState, Part, Quat, Vec3 } from '../../app/contracts.ts';
import { addScaled, clamp, cross, dot, normalize, scale, smoothstep, sub } from '../math.ts';
import { pointIn, polarPoint, radial, type LocalFrame } from '../frames.ts';
import { frameQuaternion } from '../geometry.ts';
import type { InstanceSpec } from '../mesh.ts';
import {
  cableTurn, emitter, eye, gantry, gantryLight, grid, lamp, lander, LANDER_BACK, landerSeams, mooring, quay, quayDock, quayLights, quayPlate, quayRails, shuttleCabin, shuttleFrame,
  shuttleShell, station, stationEnd, stationLights, stationReach, type Grid, type LineSize, type QuaySize, type ShuttleSize,
} from './link-forms.ts';
import { mastProfile } from './mast-shapes.ts';
import { cableBetween, unitCable, type Detail, type PartMaker, type Workshop } from './part.ts';

export function linkParts({ geometry, flip, drawing, detailReach }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, mastRadius } = geometry, n = (id: string): number => parameters.number(id), draw = drawing('liaisons');
  const light = draw('clair'), middle = draw('moyen'), dark = draw('sombre');
  const fine = (d: Detail): Grid => grid(d, draw('mailles_long'), draw('mailles_tour')), coarse = (d: Detail): Grid => grid(d, draw('mailles_long'), draw('mailles_tour'), true);

  // ─── Vaisseaux de débarquement ────────────────────────────────────────────────────────────────────────────────
  const beams = n('mat.nombre_poutres'), landers = n('navette.debarquement_nombre'), L = n('navette.debarquement_longueur'), gap = draw('debarquement_ecart'), arm = draw('debarquement_bras');
  /** Repère posé sur la ligne extérieure d'un tube du mât arrière, à tant de mètres du centre : X vers la proue, Y vers le tube (`inward`) ou vers le dehors. */
  function onTube(tube: number, distance: number, inward: boolean, lift = 0): LocalFrame {
    const lon = 360 * tube / beams, e = 1, out = radial(lon), slope = (mastRadius(distance + e) - mastRadius(distance - e)) / (2 * e);
    const X = normalize(addScaled([1, 0, 0], out, -slope)), away = normalize(addScaled(out, [1, 0, 0], slope)), Y = inward ? scale(away, -1) : away;
    return { position: addScaled(polarPoint(-distance, mastRadius(distance) + size.mastTube, lon), away, lift), X, Y, Z: cross(X, Y) };
  }
  // Près du renflement, à l'abri du cône ; jamais contre le corps, si le mât est court.
  const berth = Math.max(size.mastLength / 2, size.halfLength + size.corollaClearance + L) + draw('debarquement_recul') * L;
  const moored: readonly InstanceSpec[] = Array.from({ length: landers }, (_, k) => {
    // Un par tube. S'il y en a plus que de tubes, les suivants forment un second rang, derrière.
    const row = Math.floor(k / beams), inRow = Math.min(beams, landers - row * beams), f = onTube(Math.floor((k % beams) * beams / inRow), berth + row * L * 1.2, true, gap + LANDER_BACK * L);
    return { id: `lander-${k}`, anchor: f.position, quaternion: frameQuaternion(f) };
  });
  const landerPlacement = { list: () => moored };
  const landerShades = { back: light, belly: draw('ventre'), dark }, span = draw('debarquement_envergure') * L, seam = draw('debarquement_joint');

  // ─── Ligne des navettes de service ────────────────────────────────────────────────────────────────────────────
  const length = n('navette.service_longueur'), shuttle: ShuttleSize = { length, width: length * draw('navette_largeur'), water: length * draw('navette_eau'), line: length * draw('ligne_cercle'), cables: n('navette.service_cables') };
  const strut = draw('montant_rayon'), water = n('bouclier_eau.epaisseur'), hub = draw('station_tambour'), neck = draw('station_col'), sweep = stationReach(hub, neck, shuttle);
  // Assez haut pour que la station pivote sans toucher la jupe.
  const line: LineSize = { height: sweep + neck, line: shuttle.line, cables: shuttle.cables, strut, sink: water / 2, shuttle };
  const quaySize: QuaySize = { width: draw('quai_largeur'), depth: draw('quai_profondeur'), cabin: draw('quai_salle'), airlock: draw('quai_sas'), berths: draw('quai_postes') };
  // À cheval sur un joint entre deux secteurs de la jupe : la nervure passe entre les pieds, et la face y est exactement à sa cote.
  const sectors = n('cables.haubans_corolle_nombre'), lineLongitude = Math.round(draw('ligne_longitude') * sectors / 360) * 360 / sectors;
  const skirtLength = Math.hypot(size.skirtRadius - size.corollaRadius, Math.abs(size.skirtX) - size.halfLength);
  // Le quai se tient assez loin du pied de la jupe pour garder deux fois le jeu avec la coque, qui tourne.
  const rise = (size.skirtRadius - size.corollaRadius) / skirtLength, footGap = 2 * size.corollaClearance / rise;

  interface Line {
    /** Pied de la partie en place, sur la face de la jupe qui regarde le corps ; X le long de la jupe vers son bord libre, Y vers le corps. */ readonly frame: LocalFrame; readonly quaternion: Quat;
    /** Taille des pièces : 1, moins quand la jupe se vide. */ readonly share: number;
    /** Du pied au quai, au pivot de la station et au bord libre, en mètres. */ readonly quay: number; readonly station: number; readonly edge: number;
  }
  /**
   * La ligne, dans cet état. Pendant le passage de la corolle, la jupe se vide depuis son pied : le quai remonte avec le bord de l'eau, la
   * ligne raccourcit, puis tout se replie au bord libre ; et se redéploie de l'autre côté du corps.
   */
  function lineAt(state: ArkState): Line | null {
    const { side, extent } = flip.waterShield(state.flip), full = skirtLength * extent, attach = size.halfLength + size.corollaClearance, out = radial(lineLongitude);
    const at = (fromEdge: number): Vec3 => { const t = 1 - fromEdge / skirtLength; return polarPoint(side * (attach + (Math.abs(size.skirtX) - size.halfLength) * t), size.corollaRadius + (size.skirtRadius - size.corollaRadius) * t, lineLongitude); };
    const edge = at(0), X = normalize(sub(edge, at(skirtLength))), Y = normalize(addScaled(addScaled([0, 0, 0], [-side, 0, 0], dot(X, out)), out, Math.abs(X[0])));
    // La station reste sous la droite d'ombre, du bord de la jupe au bord opposé du corps, quelle que soit sa position autour du pivot.
    const ray = normalize(sub(polarPoint(-side * size.halfLength, size.radius, lineLongitude), edge)), toLight = normalize(addScaled(out, ray, -dot(out, ray)));
    const station = (reach: number): number => full - (reach + (water + line.height) * dot(Y, toLight)) / dot(X, toLight);
    const room = station(sweep + neck) - footGap;
    if (room <= 0) return null;
    // Le cône que donnent les cotes est la face tournée vers les moteurs : l'autre en est séparée par l'épaisseur d'eau.
    return { frame: { position: addScaled(at(full), Y, water), X, Y, Z: cross(X, Y) }, quaternion: frameQuaternion({ position: edge, X, Y, Z: cross(X, Y) }), share: smoothstep(0, draw('station_repli'), room), quay: footGap, station: station(sweep + neck), edge: full };
  }
  const on = ['flip'] as const;
  /** Point de la ligne : `along` depuis le pied, puis un écart dans le repère d'une pièce, réduit avec elle. */
  const pointOn = ({ frame, share }: Line, along: number, [x, y, z]: Vec3): Vec3 => pointIn(frame, [along + x * share, y * share, z * share]);
  const put = (id: string, l: Line, along: number, local: Vec3 = [0, 0, 0], box: Vec3 = [1, 1, 1], share = l.share): InstanceSpec =>
    ({ id, anchor: pointIn(l.frame, [along + local[0] * share, local[1] * share, local[2] * share]), quaternion: l.quaternion, scale: scale(box, share) });
  const onLine = (list: (l: Line) => InstanceSpec[]) => ({ on, list: (state: ArkState): InstanceSpec[] => { const l = lineAt(state); return l ? list(l) : []; } });

  // Les navettes : une à quai, l'arrière branché au sas ; les autres en route, à l'écart que dit le récit.
  const dock = quayDock(quaySize) + shuttle.length / 2, spacing = n('navette.espacement'), running = draw('navettes_en_route'), latches = draw('navette_fermetures');
  const shuttles = onLine((l) => Array.from({ length: 1 + running }, (_, k) => put(`service-shuttle-${k}`, l, l.quay, [dock + k * spacing, line.height, 0])));
  /**
   * Portiques, à pas égaux depuis le quai, et toujours à mi-chemin de deux navettes : leur pas est un multiple de l'écart entre elles. Ils
   * avancent avec la ligne, et se replient l'un après l'autre en arrivant à la station.
   */
  const gantryStep = Math.max(1, Math.round(draw('portique_pas') / spacing)) * spacing, lineEnd = stationEnd(hub, neck, line);
  const gantries = (l: Line): { along: number; share: number; k: number }[] => Array.from({ length: Math.floor(skirtLength / gantryStep) }, (_, k) => {
    const along = l.quay + (dock + spacing / 2 + k * gantryStep) * l.share;
    return { k, along, share: l.share * smoothstep(0, spacing / 2, l.station - lineEnd * l.share - along) };
  }).filter((g) => g.share > 1e-3);
  const cableEnds = (l: Line, k: number): readonly [Vec3, Vec3] => {
    const a = 2 * Math.PI * cableTurn(k, shuttle.cables), o: Vec3 = [0, line.height + line.line * Math.cos(a), line.line * Math.sin(a)];
    return [pointOn(l, l.quay, [quayPlate(quaySize, strut), o[1], o[2]]), pointOn(l, l.station, [-lineEnd, o[1], o[2]])];
  };
  const rail = draw('garde_corps'), railRadius = draw('garde_corps_rayon'), cableRadius = draw('cable_rayon'), window = quaySize.cabin / 2;

  // ─── Émetteur et sas du mât ───────────────────────────────────────────────────────────────────────────────────
  const aperture = 2 * n('communications.rayon_faisceau_emission'), eyeWidth = draw('sas_mat_largeur');
  /** Sur la boule où se joignent les tubes, à l'arrière du mât. */
  const ballEnd = size.sternTip - mastProfile(geometry, drawing('mat')).nodeRadius;
  const tipFrame: LocalFrame = { position: [ballEnd, 0, 0], X: [-1, 0, 0], Y: radial(lineLongitude), Z: cross([-1, 0, 0], radial(lineLongitude)) };
  // Là où arriveraient les lignes venues du quai : entre le corps et le cône du bouclier d'eau.
  const eyeAt = clamp(size.halfLength + 5 * size.corollaClearance, 0, size.mastLength - eyeWidth);

  /** Au-delà, aucun joint du vaisseau ne se voit : la portée d'un joint, et la longueur du vaisseau. */
  const seamReach = detailReach(seam) + L;

  return [
    make({
      id: 'mast-landers', element: 'navette', frame: 'fixed', material: 'link-structure', smallest: LANDER_BACK * L, fades: true, placement: landerPlacement,
      shape: { fill: (b, d) => lander(b, L, span, fine(d), landerShades, true), coarser: [{ loses: L / 90, fill: (b, d) => lander(b, L, span, coarse(d), landerShades, false) }] },
    }),
    make({
      id: 'lander-seams', element: 'navette', frame: 'fixed', material: 'link-structure', smallest: seam, fades: true,
      // Sur le seul vaisseau dont on est près : ses voisins sont plus loin que la portée d'un joint.
      placement: { follow: { step: seam * 8, most: 1, place(out, eye) {
        let best = -1, least = Infinity;
        for (let k = 0; k < moored.length; k++) { const a = moored[k].anchor!, d = Math.hypot(eye[0] - a[0], eye[1] - a[1], eye[2] - a[2]); if (d < least) { least = d; best = k; } }
        if (best < 0 || least > seamReach) return;
        const { anchor: a, quaternion: q } = moored[best];
        out.add(a![0], a![1], a![2], q![0], q![1], q![2], q![3]);
      } } },
      shape: { fill: (b, d) => landerSeams(b, L, seam, fine(d), draw('debarquement_panneau'), dark / 2) },
    }),
    make({
      id: 'lander-moorings', element: 'navette', frame: 'fixed', material: 'link-structure', smallest: 2 * arm, fades: true, placement: landerPlacement,
      shape: { fill: (b, d) => mooring(b, L, gap, size.mastTube, arm, draw('debarquement_tunnel'), coarse(d), middle, dark) },
    }),
    make({
      id: 'shuttle-quay', element: 'navette', frame: 'fixed', material: 'link-structure', smallest: 2 * quaySize.cabin, fades: true,
      shape: { fill: (b, d) => quay(b, quaySize, line, fine(d), middle, dark, light), coarser: [{ loses: strut, fill: (b, d) => quay(b, quaySize, line, coarse(d), middle, dark, light) }] },
      placement: onLine((l) => [put('shuttle-quay', l, l.quay)]),
    }),
    make({
      id: 'shuttle-station', element: 'navette', frame: 'fixed', material: 'link-structure', smallest: 2 * hub, fades: true,
      shape: { fill: (b, d) => station(b, hub, neck, quaySize.airlock, line, fine(d), middle, dark, light), coarser: [{ loses: strut, fill: (b, d) => station(b, hub, neck, quaySize.airlock, line, coarse(d), middle, dark, light) }] },
      placement: onLine((l) => [put('shuttle-station', l, l.station)]),
    }),
    make({
      id: 'line-gantries', element: 'navette', frame: 'fixed', material: 'link-structure', smallest: 2 * strut, fades: true,
      shape: { fill: (b, d) => gantry(b, 0, line, coarse(d), middle, dark) },
      placement: onLine((l) => gantries(l).map((g) => put(`gantry-${g.k}`, l, g.along, [0, 0, 0], [1, 1, 1], g.share))),
    }),
    make({
      id: 'line-cables', element: 'navette', frame: 'fixed', material: 'link-cable', thin: { radius: cableRadius }, smallest: 2 * shuttle.line, fades: true, shape: { fill: unitCable },
      placement: onLine((l) => Array.from({ length: shuttle.cables }, (_, k) => cableBetween(`line-cable-${k}`, ...cableEnds(l, k), cableRadius))),
    }),
    make({
      id: 'quay-rails', element: 'navette', frame: 'fixed', material: 'link-rail', thin: { radius: railRadius }, smallest: rail / 4, fades: true, shape: { fill: unitCable },
      placement: onLine((l) => quayRails(quaySize, line, rail).map(([p, q], k) => cableBetween(`quay-rail-${k}`, pointOn(l, l.quay, p), pointOn(l, l.quay, q), railRadius))),
    }),
    make({
      id: 'service-lights', element: 'navette', frame: 'fixed', material: 'link-light', smallest: window, fades: true, shape: { fill: lamp },
      placement: onLine((l) => [
        ...quayLights(quaySize, line).map(([p, box], k) => put(`quay-light-${k}`, l, l.quay, p, box)), ...stationLights(hub, line).map(([p, box], k) => put(`station-light-${k}`, l, l.station, p, box)),
        ...gantries(l).map((g) => put(`gantry-light-${g.k}`, l, g.along, ...gantryLight(line), g.share)),
      ]),
    }),
    make({
      // De près, avec ce qu'on voit à travers la coque : plancher, banquettes, occupants.
      id: 'service-shuttle-frames', element: 'navette', frame: 'fixed', material: 'link-structure', smallest: shuttle.width, fades: true, placement: shuttles,
      shape: {
        fill: (b, d) => { shuttleFrame(b, shuttle, latches, fine(d), middle, dark, light); shuttleCabin(b, shuttle, n('navette.service_places'), grid(d, draw('mailles_long') / 2, draw('mailles_tour')), middle, dark, light); },
        coarser: [{ loses: shuttle.water / 2, fill: (b, d) => shuttleFrame(b, shuttle, latches, coarse(d), middle, dark, light) }],
      },
    }),
    // Après ce qu'elle entoure : elle est transparente.
    make({ id: 'service-shuttle-shells', element: 'navette', frame: 'fixed', material: 'link-water', smallest: shuttle.width, fades: true, placement: shuttles, shape: { fill: (b, d) => shuttleShell(b, shuttle, fine(d)) } }),
    make({
      id: 'emitter', element: 'communications', frame: 'fixed', material: 'link-structure', smallest: aperture, fades: true, shape: { fill: (b, d) => emitter(b, aperture, grid(d, draw('mailles_long') / 2, draw('mailles_tour') / 2), middle, dark, draw('miroir')) },
      // Il se replie à mesure que la sphère des métaux approche : au freinage, elle tient à cette même boule.
      placement: { on, list: (state) => {
        const share = smoothstep(2 * size.sphereRadius, size.sphereX - ballEnd, flip.spherePosition(state.flip)[0] - ballEnd);
        return share > 0 ? [{ id: 'emitter', anchor: tipFrame.position, quaternion: frameQuaternion(tipFrame), scale: [share, share, share] }] : [];
      } },
    }),
    make({
      id: 'mast-airlocks', element: 'sas', frame: 'fixed', material: 'link-structure', smallest: eyeWidth / 4, fades: true, shape: { fill: (b, d) => eye(b, eyeWidth, size.mastTube, grid(d, draw('mailles_long') / 2, draw('mailles_tour') / 2), light, dark) },
      placement: { list: () => Array.from({ length: beams }, (_, k) => { const f = onTube(k, eyeAt, false); return { id: `mast-airlock-${k}`, anchor: f.position, quaternion: frameQuaternion(f) }; }) },
    }),
  ];
}
