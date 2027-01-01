// Le corps vu du dehors : coque, fonds, col, paroi axiale, passerelles. Groupe « corps ».
// La surface de base passe au fond des sillons ; près de la caméra, des morceaux de vrai relief la couvrent jusqu'à la crête des bourrelets, et
// s'y fondent à leurs bords. Les deux portent le même calcul de normale (patterns/ridges.ts) : passer de l'un à l'autre ne change pas l'ombrage.
import type { Part, Vec3 } from '../../app/contracts.ts';
import { eyeLongitude, eyeRadius, reliefShare, snapToPeriod } from '../follow.ts';
import { createHullSurface, type Storey } from '../hull-surface.ts';
import { clamp, DEG, lerp, smoothstep } from '../math.ts';
import { straight, type Builder, type InstanceWriter, type ProfilePoint } from '../mesh.ts';
import type { Detail, PartMaker, Workshop } from './part.ts';
import { walkwayParts } from './walkways.ts';

/** Resserre les mailles d'un fond près du bord, où le profil tourne. */
const RIM_TIGHTENING = 1.6;
/** Le relief commence un peu au-dessus de la surface de base, pour que celle-ci ne le perce pas entre deux de ses mailles (m). */
const LIFT = 0.03;
/** Recul de la surface de base des fonds, dont les mailles ne suivent pas exactement celles du relief (m). */
const SINK = 0.15;

interface RowPoint extends ProfilePoint { /** Coordonnée de matière en travers des bourrelets, ou le long. */ readonly v: number }

/** Surface de révolution dont on donne la coordonnée de matière ; `turn` : longueur de matière d'un tour. */
function revolve(b: Builder, rows: readonly RowPoint[], columns: number, turn: number): void {
  const start = b.count;
  for (const q of rows) for (let c = 0; c <= columns; c++) {
    const a = 2 * Math.PI * c / columns, y = -Math.cos(a), z = Math.sin(a);
    b.vertex([q.x, y * q.r, z * q.r], [q.nx, y * q.nr, z * q.nr], [turn * c / columns, q.v]);
  }
  b.grid(start, rows.length - 1, columns);
}

/** Ce qu'il faut pour un morceau de relief. Toutes les distances en mètres, sauf mention. */
interface Patch {
  /** Bourrelets, comptés depuis le milieu du morceau, et mailles en travers de chacun. */
  readonly first: number; readonly last: number;
  segments(ridge: number): number;
  /** Le long des bourrelets : position, et distance au peigne le plus proche. */
  readonly rows: readonly { readonly along: number; readonly comb: number; readonly material: number }[];
  /** Point et normale de la surface des crêtes, `across` en bourrelets. */
  at(along: number, across: number): readonly [Vec3, Vec3];
  /** Part du relief, de 0 à 1. */
  share(along: number, across: number): number;
  /** Rang du premier bourrelet dans la répétition du grain : deux morceaux qui se relaient y montrent alors la même peau. */
  readonly shift?: number;
}

export function hullParts({ geometry, drawing, detailReach, representation }: Workshop, make: PartMaker): Part[] {
  const { size, capAir, capAirAt } = geometry, draw = drawing('corps'), skin = createHullSurface(geometry, draw);
  const { period, groove, ridgeHeight, combCount, combPitch, combWidth, ledgeX, capAt, storeys, neckEnd } = skin;
  const L = size.halfLength, R = size.radius, neck = size.neckRadius;

  // ─── Surfaces de base ─────────────────────────────────────────────────────────────────────────────────────────
  /** Coque : cylindre au fond des sillons, puis la marche du bord, en vraies formes. Le long d'un toron du bout, la matière reste à sa crête : rien à simuler. */
  function hullBase(b: Builder, d: Detail): void {
    const turn = combCount * combPitch, end = ledgeX - period, edge = skin.ledge(d.scaled(draw('toron_rangs'), 2));
    // Entre deux de ses rangs, le relief passe sous le cercle : la base descend d'autant, pour ne pas le percer.
    const base = R - groove - Math.max(0, (combPitch / ringSteps(d, combPitch)) ** 2 / 8 / R - LIFT);
    revolve(b, straight(-end, base, end, base, d.scaled(draw('coque_rangs'), 2), 0, 1).map((q) => ({ ...q, v: q.x + L })), d.around, turn);
    for (const s of [1, -1]) revolve(b, edge.map((q) => ({ ...q, x: s * q.x, nx: s * q.nx, v: period / 2 })), d.around, turn);
  }

  /** Le long d'un étage, d'un peigne au suivant : exact près des peignes, ramené entre eux à `length`, ce que la matière compte d'un peigne à l'autre. */
  const bandReach = 2 * (combWidth + draw('peigne_epaulement'));
  const alongStorey = (distance: number, extent: number, length: number, combs: readonly [boolean, boolean]): number => {
    const q = Math.min(bandReach, extent / 3), a = combs[0] ? 0 : q, z = length - (combs[1] ? 0 : q);
    return length / 2 + (distance < q ? a + distance : distance > extent - q ? z - (extent - distance) : lerp(a + q, z - q, (distance - q) / (extent - 2 * q)));
  };
  const combsOf = (k: number): readonly [boolean, boolean] => [k > 0, true];
  /** Rangs de mailles d'un étage : serrés aux peignes, et dans l'arrondi du bord. */
  function storeyRows(k: number, d: Detail, bands: boolean): number[] {
    const { from, to } = storeys[k], combs = combsOf(k), list = Array.from({ length: d.scaled(draw('etage_rangs'), 2) + 1 }, (_, i, all = d.scaled(draw('etage_rangs'), 2)) => lerp(from, to, i / all));
    const half = combWidth / 2, shoulder = half + draw('peigne_epaulement');
    if (bands) { if (combs[0]) list.push(from + half, from + shoulder); if (combs[1]) list.push(to - half, to - shoulder); }
    if (k === 0) { const around = d.scaled(draw('arrondi_rangs'), 6), start = skin.capProfile[1].s, turn = Math.PI / 2 * skin.rounding; for (let i = 0; i <= around + 1; i++) list.push(start + turn * i / around); }
    if (k === storeys.length - 1) { const turn = draw('col_arrondi') * Math.PI / 2; for (let i = 1; i <= 4; i++) list.push(to - turn * i / 4); }
    return [...new Set(list)].sort((a, b) => a - b).filter((s, i, all) => s >= from && s <= to && (!i || s - all[i - 1] > 0.1));
  }
  function capsBase(b: Builder, d: Detail): void {
    const capPeriod = 2 * Math.PI * R / Math.round(2 * Math.PI * R / period), chord = 1 - Math.cos(Math.PI / d.around);
    for (const side of [1, -1]) storeys.forEach(({ from, to, strands }, k) => {
      // Ici les bourrelets se comptent autour de l'axe (u) ; v suit le profil.
      revolve(b, storeyRows(k, d, false).map((s) => {
        const q = capAt(s), sink = groove + SINK + chord * q.r * Math.abs(q.nr);
        return { x: side * (q.x - sink * q.nx), r: q.r - sink * q.nr, nx: side * q.nx, nr: q.nr, v: alongStorey(s - from, to - from, combPitch, combsOf(k)) };
      }), d.around, strands * capPeriod);
    });
  }
  /** Le col : ses torons font le tour de l'axe. Un nombre entier d'un bout à l'autre, et de peignes sur le tour. */
  const neckCombs = Math.max(1, Math.round(2 * Math.PI * neck / combPitch)), neckStrands = Math.round(2 * neckEnd / period), neckPeriod = 2 * neckEnd / neckStrands;
  function neckBase(b: Builder, d: Detail): void {
    // Elle dépasse un peu dans le fond, qui la rejoint un rien plus loin de l'axe : aucun jour à l'entrée.
    const end = neckEnd + groove;
    revolve(b, straight(-end, neck + groove, end, neck + groove, d.count('columnAlong'), 0, -1).map((q) => ({ ...q, v: (q.x + neckEnd) / neckPeriod * period })), d.around, neckCombs * combPitch);
  }

  // ─── Vrai relief ──────────────────────────────────────────────────────────────────────────────────────────────
  const range = detailReach(groove), flat = draw('relief_plein') * range, edge = draw('relief_bord') * range, ceiling = draw('relief_altitude') * range;
  /** Torons au bout desquels le grain de la matière se répète : un morceau qui avance d'autant ne fait rien bouger. */
  const repeat = representation.materials.find(({ id }) => id === 'hull-near')!.pattern!.settings['repeat'] as number, patchPitch = repeat * period;
  const bandLevel = draw('peigne_niveau') * groove, bandHalf = combWidth / 2, bandEnd = bandHalf + draw('peigne_epaulement');

  /** Hauteur sur le fond des sillons : bourrelets, comblés au droit d'un peigne. */
  const height = (t: number, comb: number): number => lerp(ridgeHeight(t), bandLevel, 1 - smoothstep(bandHalf, bandEnd, comb));
  function relief(b: Builder, { first, last, segments, rows, at, share, shift = 0 }: Patch): void {
    for (let ridge = first; ridge < last; ridge++) {
      const cells = Math.max(2, segments(ridge)), start = b.count;
      for (const { along, comb, material } of rows) for (let i = 0; i <= cells; i++) {
        const across = ridge + i / cells, [p, n] = at(along, across), h = LIFT - groove + share(along, across) * height(2 * i / cells - 1, comb);
        b.vertex([p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h], n, [material, (across + shift) * period]);
      }
      b.grid(start, rows.length - 1, cells);
    }
  }
  /** Mailles en travers d'un bourrelet, selon sa distance au milieu du morceau. */
  const fineness = (d: Detail) => {
    const fine = d.scaled(draw('relief_fin'), 4), medium = d.scaled(draw('relief_moyen'), 3), coarse = d.scaled(draw('relief_grossier'), 2);
    return (distance: number, ample: number): number => (distance < ample ? fine : distance < flat ? medium : coarse);
  };
  const ringSteps = (d: Detail, pitch: number): number => Math.max(2, Math.round(pitch / draw('relief_rang') * clamp(d.scaled(8) / 8, 1 / 2, 1)));
  /** Rangs le long de bourrelets qui font le tour de l'axe : réguliers, et serrés aux peignes. `pitch` : d'un peigne au suivant. Le milieu est à mi-chemin de deux peignes. */
  function ringRows(d: Detail, pitch: number): Patch['rows'] {
    const list: number[] = [], count = Math.ceil(edge / pitch), steps = ringSteps(d, pitch), detailed = d.scaled(2) > 1;
    for (let k = -count; k <= count; k++) { for (let i = 0; i < steps; i++) list.push((k - 0.5 + i / steps) * pitch); for (const q of detailed ? [-bandEnd, -bandHalf, bandHalf, bandEnd] : [-bandEnd, bandEnd]) list.push((k - 0.5) * pitch + q); }
    return [...list.filter((a) => Math.abs(a) < edge), -edge, edge].sort((a, b) => a - b).map((along) => {
      const column = Math.floor(along / pitch + 0.5), within = along - (column - 0.5) * pitch;
      // La trace des peignes est au demi-écart de la matière (ridges.ts) : le milieu du morceau tombe donc sur un multiple entier.
      return { along, comb: Math.min(within, pitch - within), material: alongStorey(within, pitch, patchPitch, [true, true]) + (column - 1) * patchPitch };
    });
  }
  /**
   * Relief d'un cylindre à bourrelets circulaires, coque (`side` = 1, vue du dehors) ou col (-1, vu de l'axe) : un morceau courant, et un autre pour
   * les bouts, qui s'y arrête net. `span` : demi-longueur ; les sillons sont tous les `step` mètres à partir d'un bout.
   */
  function cylinderRelief(id: string, element: string, radius: number, side: 1 | -1, span: number, step: number, combs: number, includes: readonly string[] = []): Part[] {
    const pitch = 2 * Math.PI * radius / combs, turn = 360 / combs, half = Math.ceil(edge / step), jump = repeat * step, whole = Math.round(2 * span / step);
    const at = (along: number, x: number): readonly [Vec3, Vec3] => { const a = along / radius, c = Math.cos(a), s = Math.sin(a); return [[x, radius * (1 - c), radius * s], [0, -c * side, s * side]]; };
    const visible = (r: number): boolean => side * (r - radius) > -groove && side * (r - radius) < ceiling;
    /** Les bouts servent dès que le morceau courant en dépasserait. */
    const limit = span - half * step - jump / 2, tail = Math.min(whole, 2 * half + repeat), far = tail * step;
    /**
     * Le bout est en x = 0, le morceau s'étend vers le milieu du corps ; l'œil est au plus à `half` bourrelets et une demi-répétition de ce bout.
     * Un maillage par bout, et non le même retourné : le grain se poursuivrait en miroir, et changerait sous les yeux au passage du relais.
     */
    const endPart = (name: string, end: 1 | -1): Part => make({
      id: `${id}-${name}`, element, frame: 'body', material: 'hull-near', cut: true,
      shape: { fill: (b, d) => {
        const rank = fineness(d);
        relief(b, {
          first: end > 0 ? -tail : 0, last: end > 0 ? 0 : tail, shift: end > 0 ? whole % repeat : 0, segments: (k) => rank(Math.max(0, Math.abs(k + 0.5) * step - (far - edge) + flat / 2), 0),
          rows: ringRows(d, pitch), at: (along, across) => at(along, across * step), share: (along, across) => reliefShare(along, flat, edge) * (1 - smoothstep(far - edge + flat, far, Math.abs(across) * step)),
        });
      } },
      placement: { follow: { step: 1, most: 1, place(out, eye) {
        const x = eye[0] * end;
        if (x > limit && x <= span + flat && visible(eyeRadius(eye))) out.addAround(end * span, radius, snapToPeriod(eyeLongitude(eye), turn));
      } } },
    });
    return [
      make({
        id, element, includes, frame: 'body', material: 'hull-near', cut: true,
        shape: { fill: (b, d) => { const rank = fineness(d); relief(b, { first: -half, last: half, segments: (k) => rank(Math.abs(k + 0.5) * step, jump), rows: ringRows(d, pitch), at: (along, across) => at(along, across * step), share: (along, across) => reliefShare(along, flat, edge) * reliefShare(across * step, flat, edge) }); } },
        placement: { follow: { step: 1, most: 1, place(out, eye) {
          if (Math.abs(eye[0]) > limit || !visible(eyeRadius(eye))) return;
          out.addAround(snapToPeriod(eye[0], jump, -span), radius, snapToPeriod(eyeLongitude(eye), turn));
        } } },
      }),
      endPart('fore', 1), endPart('aft', -1),
    ];
  }
  /** Pose un maillage dessiné pour le bout avant ; au bout arrière, un demi-tour autour du rayon le retourne. */
  function placeEnd(out: InstanceWriter, end: number, x: number, r: number, lon: number): void {
    if (end > 0) { out.addAround(x, r, lon); return; }
    const a = lon * DEG / 2, c = Math.cos(a), s = Math.sin(a);
    // Demi-tour autour de Y, puis rotation autour de l'axe de l'arche.
    out.add(-x, -r * Math.cos(2 * a), r * Math.sin(2 * a), 0, c, -s, 0);
  }
  /** Un étage de fond : tous ses torons à portée, d'un peigne au suivant. Un morceau par étage, car leur nombre change de l'un à l'autre. */
  function storeyRelief(storey: Storey, k: number): Part {
    const { from, to, strands } = storey, middle = capAt((from + to) / 2), turn = 360 / strands, width = 2 * Math.PI * middle.r / strands, half = Math.min(Math.floor(strands / 2), Math.ceil(edge / width));
    const probes = Array.from({ length: 5 }, (_, i) => capAt(lerp(from, to, i / 4))), near = draw('relief_bord') * 1.2 * range;
    return make({
      id: `caps-near-${k}`, element: 'paroi_radiale', frame: 'body', material: 'hull-near', cut: true,
      shape: { fill: (b, d) => {
        const rank = fineness(d), combs = combsOf(k);
        relief(b, {
          first: -half, last: half, segments: (i) => rank(Math.abs(i + 0.5) * width, repeat * width),
          rows: storeyRows(k, d, true).map((s) => ({ along: s, comb: Math.min(combs[0] ? s - from : Infinity, to - s), material: alongStorey(s - from, to - from, patchPitch, combs) })),
          at: (s, across) => { const q = capAt(s), a = across * turn * DEG, c = Math.cos(a), z = Math.sin(a); return [[q.x - middle.x, middle.r - q.r * c, q.r * z], [q.nx, -q.nr * c, q.nr * z]]; },
          share: (_, across) => reliefShare(across * width, half * width < edge ? half * width * flat / edge : flat, Math.min(edge, half * width)),
        });
      } },
      placement: { follow: { step: 1, most: 1, place(out, eye) {
        const x = Math.abs(eye[0]), r = eyeRadius(eye);
        let best = Infinity, outside = false;
        for (let i = 0; i < probes.length; i++) { const q = probes[i], dx = x - q.x, dr = r - q.r, gap = Math.hypot(dx, dr); if (gap < best) { best = gap; outside = dx * q.nx + dr * q.nr > 0; } }
        if (best < near && outside) placeEnd(out, Math.sign(eye[0]) || 1, middle.x, middle.r, snapToPeriod(eyeLongitude(eye), turn * repeat));
      } } },
    });
  }

  // ─── Face côté air ────────────────────────────────────────────────────────────────────────────────────────────
  const airProfile = (r0: number, r1: number, side: 1 | -1, rings: number): ProfilePoint[] =>
    Array.from({ length: rings + 1 }, (_, k) => { const q = capAirAt(lerp(r0, r1, 1 - (1 - k / rings) ** RIM_TIGHTENING)); return { x: side * q.x, r: q.r, nx: side * q.nx, nr: q.nr }; });
  const neckAirEnd = capAir[0].x;

  return [
    make({ id: 'hull', element: 'paroi_perimetrique', frame: 'body', material: 'hull', cut: true, shape: { fill: hullBase } }),
    make({ id: 'caps-outer', element: 'paroi_radiale', frame: 'body', material: 'hull-cap', cut: true, shape: { fill: capsBase } }),
    ...cylinderRelief('hull-near', 'paroi_perimetrique', R, 1, ledgeX - period, period, combCount, ['toron', 'epiderme', 'peigne']),
    ...storeys.map(storeyRelief),
    make({
      id: 'sky-veil', element: 'voile_ciel', frame: 'body', material: 'sky-veil', cut: true,
      shape: { fill: (b, d) => { for (const side of [1, -1] as const) b.lathe(airProfile(size.neckAirRadius, size.wallInnerRadius, side, d.count('capRings')), d.around, { uvRadius: R }); } },
    }),
    make({ id: 'neck', element: 'col', frame: 'body', material: 'hull', shape: { fill: neckBase } }),
    ...cylinderRelief('neck-near', 'col', neck, -1, neckEnd, neckPeriod, neckCombs),
    make({
      id: 'column-air', element: 'paroi_axiale', frame: 'body', material: 'column-air',
      shape: { fill: (b, d) => b.lathe(straight(-neckAirEnd, size.neckAirRadius, neckAirEnd, size.neckAirRadius, d.count('columnAlong'), 0, 1), d.around, { uvRadius: size.neckAirRadius }) },
    }),
    ...walkwayParts(skin, geometry, draw, make),
  ];
}
