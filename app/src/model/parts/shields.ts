// Le bouclier de glace, les câbles qui le tiennent, ce qu'il porte (télescopes, radars), et le bouclier d'eau. Groupe « boucliers ».
import type { ArkState, Part, Pattern } from '../../app/contracts.ts';
import { add, lerp, scale, sub } from '../math.ts';
import { polarPoint, radial, type LocalFrame } from '../frames.ts';
import { frameQuaternion } from '../geometry.ts';
import { benchCrowns, createRails, fillBenches, fillIceFace, iceCutting, mostRails, planBenches, unrolledCone } from '../ice-benches.ts';
import { createMaterials } from '../materials.ts';
import { ring, straight, type Builder, type InstanceSpec } from '../mesh.ts';
import { fillShieldFace, shieldRibs, slitLength, type ShieldCone, type ShieldDrawing } from '../water-shield.ts';
import { cableBetween, unitCable, type Detail, type PartMaker, type Workshop } from './part.ts';

/** Glace trop mince pour qu'un maillage ait un sens, en mètres. */
const NEGLIGIBLE = 1e-3;
/** Glace, en hauteurs de gradin, sous laquelle les gradins s'aplatissent avec elle. */
const FLATTENING = 4;
/** Essais de décalage d'un hauban de proue, de part et d'autre du milieu entre deux télescopes, et épaisseurs de glace où l'on vérifie qu'il passe. */
const SHIFTS = 60, THICKNESSES = 6;
/** Côtés d'un tube d'un support de miroir ; pieds, et barres qui tiennent le foyer. */
const TUBE_SIDES = 8, LEGS = 3;

export function shieldParts({ geometry, ice, flip, representation, drawing, detailReach }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings } = geometry, draw = drawing('boucliers');
  const n = (id: string): number => parameters.number(id);
  const symmetry = n('arche.symetrie');
  /** Motif d'une matière du groupe, ses formules calculées : la forme et le dessin se taillent aux mêmes cotes. */
  const patternOf = (id: string): Pattern | null => createMaterials(representation.materials.filter((m) => m.id === id), parameters)[id]?.pattern ?? null;

  // ─── Bouclier de glace ────────────────────────────────────────────────────────────────────────────────────────
  const edge = size.halfLength + size.iceClearance;
  const remaining = (state: ArkState): { bow: number; stern: number } => { const m = ice.mass * (1 - state.ice), t = flip.iceTransfer(state.flip); return { bow: m * (1 - t), stern: m * t }; };
  const cutting = iceCutting(patternOf('ice'));
  /** Coordonnées de matière d'un cylindre : un nombre entier d'hexagones en fait le tour. */
  const wrapped = (r: number): number => cutting.width * Math.max(1, Math.round(2 * Math.PI * r / cutting.width)) / (2 * Math.PI);
  const wellRadius = wrapped(ice.bore);
  const flankSlope = (ice.base - ice.frontRadius(ice.outside)) / ice.outside, flankSheet = unrolledCone(flankSlope / Math.hypot(1, flankSlope), ice.base, cutting.width) ?? wrapped(ice.base);
  function iceBlock(b: Builder, d: Detail, state: ArkState): void {
    const masses = remaining(state);
    for (const [side, mass] of [[1, masses.bow], [-1, masses.stern]] as const) {
      const { thickness: t, depth } = ice.shape(mass);
      if (t <= NEGLIGIBLE) continue;
      const back = edge - depth, front = edge + t, rBack = ice.innerRadius(depth), rFront = ice.frontRadius(t);
      if (depth > NEGLIGIBLE) fillIceFace(b, side, back, rBack, edge, ice.base, -1, 1, d.around);
      // Petit bout (réduit à une arête au départ, où il a le rayon du passage), flanc, face libre, passage du mât.
      if (rBack > ice.bore + NEGLIGIBLE) fillIceFace(b, side, back, ice.bore, back, rBack, -1, 0, d.around);
      fillIceFace(b, side, edge, ice.base, front, rFront, 0, 1, d.around, flankSheet);
      fillIceFace(b, side, front, rFront, front, ice.bore, 1, 0, d.around);
      fillIceFace(b, side, back, ice.bore, front, ice.bore, 0, -1, d.around, wellRadius);
    }
  }
  const benchHeight = cutting.block, benchLevels = draw('gradins');
  const firstRim = ice.frontRadius(ice.outside), crowns = benchCrowns(planBenches({ width: cutting.width, block: cutting.block, inner: ice.bore, outer: ice.base, sectors: symmetry, levels: benchLevels, working: draw('part_en_taille') }), cutting.width, cutting.block, firstRim, Math.max(firstRim, ice.frontRadius(ice.disc) - benchHeight)); // la dernière couronne est sortie quand il ne reste que le disque
  const benches = crowns[0].benches;
  /** En qualité « bas », un hexagone entamé reste d'un seul tenant, à mi-hauteur : ses blocs ne sont plus que dans la matière. */
  const showsBlocks = (d: Detail): boolean => d.scaled(4) > 2;
  /** Les gradins suivent la face libre, à la proue et, pendant le transfert, à la poupe. Un demi-tour les y retourne : le pavage se superpose à lui-même. Une couronne sort de la face quand le bord s'élargit assez pour elle. */
  const benchPlaces = (crown: number) => (state: ArkState): InstanceSpec[] => {
    const { bow, stern } = remaining(state);
    return ([[1, bow], [-1, stern]] as const).flatMap(([side, mass]) => {
      const { thickness: t } = ice.shape(mass), room = crown ? (ice.frontRadius(t) - crowns[crown].rim) / benchHeight : 1, rise = Math.min(1, t / benchHeight / FLATTENING, room);
      return t <= NEGLIGIBLE || rise <= 0 ? [] : [{ id: side > 0 ? 'ice-benches-bow' : 'ice-benches-stern', anchor: [side * (edge + t), 0, 0] as const, quaternion: side > 0 ? [0, 0, 0, 1] as const : [0, 1, 0, 0] as const, scale: [rise, 1, 1] as const }];
    });
  };

  const railDiameter = draw('main_courante_diametre'), rails = { height: draw('main_courante_hauteur'), inset: draw('main_courante_retrait'), spacing: draw('main_courante_poteaux'), radius: railDiameter / 2, reach: detailReach(railDiameter) };
  const putRails = createRails(benches, cutting.width, cutting.joint, rails);

  // ─── Télescopes et radars ─────────────────────────────────────────────────────────────────────────────────────
  /** Distance du fond d'un miroir à son foyer, en part du diamètre : parabole de creux connu. */
  const focus = 1 / 8 / 2 / settings.dishDepth, lift = benchHeight + draw('miroir_degagement');
  interface Dishes { readonly name: string; readonly count: number; readonly circle: number; readonly diameter: number; /** Décalage, en part du pas. */ readonly offset: number }
  const telescopes: Dishes = { name: 'telescope', count: n('proue.telescopes_nombre'), circle: n('proue.telescopes_rayon_cercle'), diameter: n('proue.telescopes_diametre_trace'), offset: 0 };
  // Décalés d'un demi-pas : chaque parabole tombe entre deux télescopes.
  const radars: Dishes = { name: 'radar', count: n('radar.nombre_dessine'), circle: n('radar.rayon_cercle'), diameter: n('radar.diametre'), offset: 0.5 };
  /** Posés sur la face avant de la glace. Ils reculent avec elle, et n'ont plus de place une fois la glace partie. `unit` : le maillage est au diamètre 1. */
  const onIce = ({ name, count, circle, diameter, offset }: Dishes, unit: boolean) => ({
    on: ['ice', 'flip'] as const, around: ring(count, [(k) => `${name}-${k}`]),
    list(state: ArkState): InstanceSpec[] {
      const { thickness: t } = ice.shape(remaining(state).bow), gear = flip.iceGear(state.flip);
      if (t <= 0 || gear <= 0) return [];
      // En se rangeant, ils se réduisent au-dessus des gradins.
      const lon = 360 * offset / count, Y = radial(lon), f: LocalFrame = { position: polarPoint(edge + t + benchHeight * (1 - gear) + (unit ? lift * gear : 0), circle, lon), X: [1, 0, 0], Y, Z: [0, -Y[2], Y[1]] }, s = (unit ? diameter : 1) * gear;
      return [{ id: name, anchor: f.position, quaternion: frameQuaternion(f), scale: [s, s, s] }];
    },
  });
  const bowl = (rings: number, side: 1 | -1, behind: number) => Array.from({ length: rings + 1 }, (_, k) => { const r = 0.5 * k / rings, slope = 8 * settings.dishDepth * r, l = Math.hypot(1, slope); return { x: 4 * settings.dishDepth * r * r - behind, r, nx: side / l, nr: -side * slope / l }; });
  /** Face réfléchissante de diamètre 1, creuse vers +X, fond en 0. uv : le plan du miroir, en diamètres, pour ses segments. */
  function dish(b: Builder, d: Detail): void {
    const rings = d.count('dishRings'), sides = Math.max(TUBE_SIDES, d.count('dishSides')), start = b.count;
    for (const { x, r, nx, nr } of bowl(rings, 1, 0)) for (let c = 0; c <= sides; c++) { const [, y, z] = polarPoint(0, 1, 360 * c / sides); b.vertex([x, y * r, z * r], [nx, y * nr, z * nr], [y * r, z * r]); }
    b.grid(start, rings, sides);
  }
  /** Coque du miroir, trois barres et le récepteur au foyer, trois pieds et leurs semelles. En mètres, depuis la face de la glace. `bars` : avec les barres. */
  const frame = ({ diameter: D }: Dishes, bars: boolean) => (b: Builder, d: Detail): void => {
    const sides = Math.max(TUBE_SIDES, d.count('dishSides')), tube = d.scaled(TUBE_SIDES, 4), shell = draw('miroir_coque'), bar = draw('miroir_barre') * D / 2, foot = draw('miroir_pied') * D / 2, receiver = draw('miroir_recepteur') * D / 2;
    const put = ({ x, r, nx, nr }: { x: number; r: number; nx: number; nr: number }) => ({ x: lift + x * D, r: r * D, nx, nr });
    const rim = lift + settings.dishDepth * D, f = lift + focus * D, legRadius = D / 4, under = lift + (4 * settings.dishDepth / 4 ** 2 - shell / 2) * D;
    b.lathe(bowl(d.count('dishRings'), -1, shell).map(put), sides);
    b.lathe(straight(rim - shell * D, D / 2, rim, D / 2, 1, 0, 1), sides);
    b.tube([f - receiver, 0, 0], [f + receiver, 0, 0], receiver, receiver, tube);
    for (let k = 0; k < LEGS; k++) {
      const turn = 360 * k / LEGS;
      if (bars) b.tube(polarPoint(rim, D / 2 - bar, turn), polarPoint(f, receiver / 2, turn), bar, bar, tube);
      b.tube(polarPoint(0, legRadius * 3 / 2, turn), polarPoint(under, legRadius, turn), foot, foot, tube);
      b.tube(polarPoint(0, legRadius * 3 / 2, turn), polarPoint(foot, legRadius * 3 / 2, turn), 3 * foot, 3 * foot, tube);
    }
  };
  const frameShape = (dishes: Dishes) => ({ fill: frame(dishes, true), coarser: [{ loses: draw('miroir_barre') * dishes.diameter, fill: frame(dishes, false) }] });

  // ─── Haubans de proue ─────────────────────────────────────────────────────────────────────────────────────────
  const fullFront = ice.frontRadius(ice.outside), circles = Array.from({ length: draw('haubans_proue_cercles') }, (_, k) => draw(`haubans_proue_cercle_${k + 1}`));
  /** Câbles d'un cercle : un par jour entre deux télescopes, dont le nombre suit l'ordre de symétrie. */
  const stayCount = telescopes.count;
  // Diamètre à la contrainte de l'auteur : la traction du départ, partagée entre les câbles.
  const bowStayRadius = Math.sqrt(n('cables.haubans_proue_traction') / n('cables.contrainte') / (stayCount * circles.length) / Math.PI);
  /** Le premier cercle suit le bord de la face ; les autres sont pris dans la glace, à un rayon qui ne change pas quand elle s'use. */
  const anchorRadius = (share: number, t: number): number => (share === 1 ? ice.frontRadius(t) : share * fullFront);
  const guard = draw('haubans_proue_garde') + bowStayRadius;
  /** Miroirs, chacun dans un cylindre jusqu'à son bord, puis dans un cône qui se referme à son foyer. Hauteurs comptées depuis la face. */
  const envelopes = [telescopes, radars].flatMap(({ count, circle, diameter, offset }) => Array.from({ length: count }, (_, k) => {
    const [, y, z] = polarPoint(0, circle, 360 * (k + offset) / count);
    return { y, z, radius: diameter / 2, rim: lift + settings.dishDepth * diameter, top: lift + focus * diameter };
  }));
  /** Un câble tendu depuis ce rayon passe-t-il au large des miroirs et de leurs foyers, quelle que soit l'épaisseur de la glace ? */
  function clears(share: number, lon: number): boolean {
    const [, dy, dz] = radial(lon), near = envelopes.filter(({ y, z, radius }) => y * dy + z * dz > 0 && Math.abs(y * dz - z * dy) <= radius + guard);
    for (let k = 0; k < THICKNESSES; k++) {
      const t = lerp(ice.disc, ice.outside, k / (THICKNESSES - 1)), r0 = anchorRadius(share, t), reach = size.sphereX - edge - t;
      for (const { y, z, radius, rim, top } of near) for (let i = 0; i < SHIFTS; i++) {
        const h = (top + guard) * i / (SHIFTS - 1), r = lerp(r0, size.sphereRadius, h / reach), wide = h <= rim ? radius : radius * Math.max(0, (top - h) / (top - rim));
        if (Math.hypot(dy * r - y, dz * r - z) <= wide + guard) return false;
      }
    }
    return true;
  }
  /** Longitude de chaque cercle : au milieu de deux télescopes, ou le plus près possible si un miroir est sur le chemin. */
  const stayLongitudes = circles.map((share) => {
    const step = 360 / stayCount, middle = step / 2;
    for (let k = 0; k <= SHIFTS; k++) { const shift = step / 2 * k / SHIFTS; if (clears(share, middle - shift)) return middle - shift; }
    return middle;
  });
  function bowStays(state: ArkState): InstanceSpec[] {
    const { side, extent } = flip.iceStays(state.flip), masses = remaining(state), { thickness: t } = ice.shape(side > 0 ? masses.bow : masses.stern);
    if (extent <= 0 || t <= 0) return [];
    const [sphere] = flip.spherePosition(state.flip);
    return circles.map((share, k) => {
      // Attachés sur le tour de la sphère, et non en son centre : ils passent ainsi au large du bout du mât.
      // Leur bout s'enfonce dans la glace : on n'en voit pas la tranche.
      const end = polarPoint(side * (edge + t - cutting.joint), anchorRadius(share, t) - cutting.joint, stayLongitudes[k]), collar = polarPoint(sphere, size.sphereRadius, stayLongitudes[k]);
      return cableBetween('ice-stay', end, add(end, scale(sub(collar, end), extent)), bowStayRadius);
    });
  }

  // ─── Bouclier d'eau ───────────────────────────────────────────────────────────────────────────────────────────
  const attach = size.halfLength + size.corollaClearance, corollaTip = Math.abs(size.sternTip);
  const sheet: ShieldDrawing = { sectors: n('cables.haubans_corolle_nombre'), slitWidth: draw('fente_largeur'), panel: panelSize(), bandPanels: draw('couronne_caissons') };
  function panelSize(): number {
    const period = patternOf('shield-mirror')?.period;
    if (typeof period !== 'number') throw new Error('matière « shield-mirror » : il lui faut le motif « caissons »');
    return period;
  }
  /** Un cône du bouclier, vu du côté de la proue (x positif) ; `outward` : sa face tournée vers les moteurs regarde-t-elle au large de l'axe ? */
  function shieldCone(freeX: number, freeRadius: number, outward: boolean, attachments: readonly (readonly [number, number])[]): ShieldCone {
    const free = [attach + Math.abs(freeX) - size.halfLength, freeRadius] as const, from = [attach, size.corollaRadius] as const, dx = free[0] - from[0], dr = free[1] - from[1], length = Math.hypot(dx, dr);
    const bare = { free, attach: from, length, engineSide: (outward ? [-dr / length, dx / length] : [dr / length, -dx / length]) as readonly [number, number] }, crossed = slitLength(bare, corollaTip, attachments);
    return { ...bare, slit: crossed > 0 ? Math.min(length, crossed + sheet.slitWidth) : 0 };
  }
  // Attaches des haubans de la corolle, du petit bord des pétales au grand, dans le plan du milieu d'un vide. Le premier brin est exclu : il
  // court sous le cône et sort par le jour entre le cône et le petit bord.
  const attachments = n('cables.haubans_corolle_attaches'), petalPoints = Array.from({ length: attachments - 1 }, (_, k) => {
    const along = size.petalLength * (k + 1) / (attachments - 1);
    return [attach + along * Math.cos(size.petalAngle), size.corollaRadius + along * Math.sin(size.petalAngle)] as const;
  });
  const rearCone = shieldCone(size.coneX, size.coneRadius, true, petalPoints), skirt = shieldCone(size.skirtX, size.skirtRadius, false, petalPoints);
  const waterThickness = n('bouclier_eau.epaisseur'), ribRadius = draw('nervure_rayon');
  /** Il se vide à partir de son attache et s'y remplit en dernier : la place est libre quand les pétales s'écartent. Le reste ne bouge pas. */
  const face = (cones: readonly ShieldCone[], engines: boolean) => ({
    on: ['flip'] as const,
    fill(b: Builder, d: Detail, state: ArkState): void {
      const { side, extent } = flip.waterShield(state.flip);
      if (extent > 0) for (const cone of cones) fillShieldFace(b, cone, side, cone.length * extent, engines, engines ? 0 : waterThickness, d.around, sheet);
    },
  });
  const ribsOf = (side: 1 | -1, extent: number): InstanceSpec[] => (extent > 0 ? [rearCone, skirt].flatMap((cone) => shieldRibs(cone, side, cone.length * extent, ribRadius, sheet)) : []).map(([from, to]) => cableBetween('rib', from, to, ribRadius));
  const ribNames = ribsOf(-1, 1).map((_, i) => (k: number) => `water-shield-rib-${k}-${i}`);

  return [
    make({ id: 'ice-stays', element: 'cables', frame: 'fixed', material: 'cable', thin: { radius: bowStayRadius }, shape: { fill: unitCable }, placement: { on: ['ice', 'flip'], around: ring(stayCount, circles.map((_, c) => (k) => `ice-stay-${k}-${c}`)), list: bowStays } }),
    make({ id: 'rear-cone', element: 'cone_arriere', frame: 'fixed', material: 'shield-mirror', shape: face([rearCone], true) }),
    make({ id: 'skirt', element: 'jupe', frame: 'fixed', material: 'shield-mirror', shape: face([skirt], true) }),
    // L'autre face, une pièce par cône : désigner ou mettre en avant la jupe doit marcher des deux côtés.
    make({ id: 'rear-cone-back', element: 'cone_arriere', frame: 'fixed', material: 'shield-graphite', shape: face([rearCone], false) }),
    make({ id: 'skirt-back', element: 'jupe', frame: 'fixed', material: 'shield-graphite', shape: face([skirt], false) }),
    make({
      id: 'water-shield-ribs', element: 'bouclier_eau', frame: 'fixed', material: 'shield-rib', thin: { radius: ribRadius }, shape: { fill: unitCable },
      placement: { on: ['flip'], around: ring(sheet.sectors, ribNames), list: (state) => { const { side, extent } = flip.waterShield(state.flip); return ribsOf(side, extent); } },
    }),
    make({ id: 'ice-shield', element: 'bouclier_carburant', frame: 'fixed', material: 'ice', shape: { on: ['ice', 'flip'], fill: iceBlock } }),
    ...crowns.map((crown, k) => make({
      id: k ? `ice-benches-${k}` : 'ice-benches', element: 'bouclier_carburant', frame: 'fixed', material: 'ice', placement: { on: ['ice', 'flip'], list: benchPlaces(k) },
      shape: {
        fill: (b, d) => fillBenches(b, crown.benches, cutting.width, cutting.block, cutting.joint, showsBlocks(d)),
        coarser: [{ loses: cutting.joint, fill: (b, d) => fillBenches(b, crown.benches, cutting.width, cutting.block, 0, showsBlocks(d)) }, { loses: benchHeight / benchLevels / 2, fill: (b) => fillBenches(b, crown.benches, cutting.width, cutting.block, 0, false) }],
      },
    })),
    make({
      id: 'ice-rails', element: 'bouclier_carburant', frame: 'fixed', material: 'bow-structure', smallest: railDiameter, fades: true, shape: { fill: unitCable },
      placement: {
        // L'état n'est pas déclaré : le contrôle des dépendances ne donne pas d'œil aux suiveuses. Elles se replacent au premier pas de la caméra.
        follow: { step: rails.spacing / 2, most: mostRails(rails), place(out, eye, state) {
          // À la proue seulement, tant que la glace y est entière : pendant son transfert, personne n'y travaille plus.
          if (flip.iceTransfer(state.flip) > 0) return;
          const { thickness: t } = ice.shape(ice.mass * (1 - state.ice));
          if (t > benchHeight * FLATTENING) putRails(out, edge + t, eye[0] - edge - t, eye[1], eye[2]);
        } },
      },
    }),
    make({ id: 'telescopes', element: 'proue', frame: 'fixed', material: 'telescope-mirror', shape: { fill: dish }, placement: onIce(telescopes, true) }),
    make({ id: 'radars', element: 'radar', frame: 'fixed', material: 'radar-mirror', shape: { fill: dish }, placement: onIce(radars, true) }),
    make({ id: 'telescope-frames', element: 'proue', frame: 'fixed', material: 'bow-structure', shape: frameShape(telescopes), placement: onIce(telescopes, false) }),
    make({ id: 'radar-frames', element: 'radar', frame: 'fixed', material: 'bow-structure', shape: frameShape(radars), placement: onIce(radars, false) }),
  ];
}
