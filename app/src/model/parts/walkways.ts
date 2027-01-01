// Les passerelles : cent anneaux suspendus sous la coque. De loin, un plancher à claire-voie ; près de la caméra, les montants pris dans les
// sillons de part et d'autre d'un toron, les mains courantes, et à chaque peigne une trappe, une échelle et deux conduites d'eau.
import type { Part, Vec3 } from '../../app/contracts.ts';
import { eyeLongitude, eyeRadius, snapToPeriod } from '../follow.ts';
import { longitudeQuaternion, polarPoint } from '../frames.ts';
import { DEG } from '../math.ts';
import { straight, type Builder } from '../mesh.ts';
import type { Geometry } from '../geometry.ts';
import type { HullSurface } from '../hull-surface.ts';
import type { Detail, Drawing, PartMaker } from './part.ts';

/** Travées dessinées de part et d'autre de celle de l'œil, et anneaux. */
const BAYS = 1, RINGS = 2;

export function walkwayParts(skin: HullSurface, { size, parameters }: Geometry, draw: Drawing, make: PartMaker): Part[] {
  const R = size.radius, L = size.halfLength, width = parameters.number('passerelle.largeur'), drop = parameters.number('passerelle.hauteur'), pitch = parameters.number('passerelle.espacement');
  const { period, groove, combAngle, combCount, combPitch, nearestCrest, ledgeX } = skin, floor = R + drop;
  // Chaque anneau passe sous la crête la plus proche de sa place : ses montants tombent dans les deux sillons voisins. Aucun au-delà de la marche.
  const rings = Array.from({ length: Math.round(2 * L / pitch) }, (_, k) => nearestCrest(-L + (k + 0.5) * pitch)).filter((x) => Math.abs(x) + period < ledgeX);
  const posts = Math.max(1, Math.round(combPitch / draw('montant_pas'))), postStep = combPitch / posts, postRadius = draw('montant_rayon'), railRadius = draw('lisse_rayon'), railHeight = draw('lisse_hauteur');

  /**
   * Le plancher est fait de mailles droites : entre deux de leurs bouts, il passe un peu au-dessus du cercle. Ce qui s'y appuie suit la même corde,
   * à tous les niveaux de qualité. `a` : mètres le long du tour, depuis un peigne.
   */
  const turns = (d: Detail): number => d.scaled(draw('plancher_tours'), 1);
  const chordLift = (d: Detail, a: number): number => { const c = combPitch / turns(d), u = (a + combPitch / 2) % c; return u * (c - u) / 2 / R; };

  /** Une travée, centrée sur un peigne. Origine : le plancher, sous la crête. `up` : vers la coque, depuis le cercle que suit le plancher. */
  function bay(b: Builder, d: Detail): void {
    const sides = d.scaled(6, 3);
    const at = (x: number, up: number, a: number): Vec3 => { const t = a / R, r = floor - up; return [x, floor - r * Math.cos(t), r * Math.sin(t)]; };
    const bar = (x0: number, up0: number, a0: number, x1: number, up1: number, a1: number, radius: number, sides: number): void => b.tube(at(x0, up0, a0), at(x1, up1, a1), radius, radius, sides);
    const anchored = drop + groove, rail = Math.max(4, Math.round(8 / turns(d))), half = combPitch / 2;
    for (const side of [-1, 1]) {
      const x = side * period / 2;
      for (let k = 0; k < posts; k++) { const a = -half + (k + 0.5) * postStep; bar(x, chordLift(d, a), a, x, anchored, a, postRadius, sides); }
      for (let k = 0; k < posts; k += rail) { const a = -half + k * postStep, end = -half + Math.min(posts, k + rail) * postStep - 1e-6; for (const up of [railHeight, railHeight / 2]) bar(x, up + chordLift(d, a), a, x, up + chordLift(d, end), end, railRadius, Math.min(sides, 4)); }
    }
    // L'accès, au droit du peigne : cadre et panneau de la trappe contre la coque, échelle, conduites.
    const long = draw('trappe_longueur') / 2, wide = draw('trappe_largeur') / 2, roof = drop + groove * (1 - draw('peigne_niveau')), frame = postRadius, lid = roof - frame;
    for (const s of [-1, 1]) { bar(-wide, lid, s * long, wide, lid, s * long, frame, 6); bar(s * wide, lid, -long, s * wide, lid, long, frame, 6); }
    b.polygon([at(-wide, lid, -long), at(wide, lid, -long), at(wide, lid, long), at(-wide, lid, long)], [0, -1, 0]);
    const rung = draw('echelle_pas'), ladder = draw('echelle_largeur') / 2, foot = chordLift(d, long - rung), count = Math.floor((lid - foot) / rung);
    for (const s of [-1, 1]) bar(s * ladder, foot, long - rung, s * ladder, lid, long - rung, railRadius, 6);
    for (let k = 1; k <= count; k++) bar(-ladder, foot + k * rung, long - rung, ladder, foot + k * rung, long - rung, railRadius / 2, 4);
    const pipe = draw('conduite_rayon');
    for (const s of [1, 2]) bar(-wide, chordLift(d, -long - 3 * s * pipe), -long - 3 * s * pipe, -wide, roof, -long - 3 * s * pipe, pipe, 8);
  }

  /** En scaphandre, debout sur le plancher, la tête vers la coque : deux jambes, un torse, un sac dorsal, un casque, un bras sur la main courante. Origine aux pieds, x vers la rive, -y vers le vide. */
  const tall = draw('silhouette_taille');
  function suited(b: Builder, d: Detail): void {
    const n = d.scaled(draw('silhouette_mailles'), 6), h = tall / 8, lift = chordLift(d, away), blob = (x: number, y: number, z: number, rx: number, ry: number, rz: number): void => b.ellipsoid([x * h, y * h + lift, z * h], [rx * h, ry * h, rz * h], n, n);
    for (const s of [-1, 1]) { b.tube([s * h / 2, lift, 0], [s * h / 2, 4 * h + lift, 0], 0.4 * h, 0.5 * h, n); blob(s / 2, 0.2, 0.25, 0.4, 0.25, 0.75); }
    blob(0, 5, 0, 1.1, 1.7, 0.8); blob(0, 5.3, -0.95, 0.85, 1.2, 0.5); blob(0, 7.2, 0, 0.75, 0.8, 0.8);
    b.tube([-h, 6 * h + lift, 0], [-1.4 * h, 3.6 * h + lift, 0.3 * h], 0.35 * h, 0.3 * h, n);
    b.tube([h, 6 * h + lift, 0], [1.7 * h, railHeight + lift, 1.5 * h], 0.35 * h, 0.3 * h, n);
  }
  const wantedX = draw('silhouette_axe') * L, place = rings.reduce((best, x, k) => (Math.abs(x - wantedX) < Math.abs(rings[best] - wantedX) ? k : best), 0), away = draw('silhouette_ecart'), suitAt = (Math.floor(draw('silhouette_longitude') / combAngle) + 0.5) * combAngle + away / R / DEG;

  return [
    make({
      id: 'walkway-suit', element: 'passerelle', frame: 'body', material: 'walkway-suit', cut: true, smallest: tall / 8, fades: true,
      // Le maillage a la tête en +y, comme la coque au droit de la longitude 0 : c'est « vers l'axe ».
      shape: { fill: suited }, placement: { list: () => (rings.length ? [{ id: 'suit', anchor: polarPoint(rings[place] + period / 2 - tall / 4, floor, suitAt), quaternion: longitudeQuaternion(suitAt) }] : []) },
    }),
    make({
      id: 'walkways', element: 'passerelle', frame: 'body', material: 'walkway', cut: true, band: width,
      shape: { fill: (b, d) => b.lathe(straight(-width / 2, floor, width / 2, floor, 1, 0, 1), combCount * turns(d), { uvRadius: R }) },
      placement: { list: () => rings.map((x, k) => ({ id: `walkway-${k}`, anchor: [x, 0, 0] as Vec3 })) },
    }),
    make({
      id: 'walkway-bays', element: 'passerelle', includes: ['sas'], frame: 'body', material: 'walkway-frame', cut: true, smallest: 2 * postRadius, fades: true,
      shape: { fill: bay },
      placement: { follow: { step: postStep / 2, most: RINGS * (2 * BAYS + 1), place(out, eye) {
        const r = eyeRadius(eye);
        if (r < R - groove || r > floor + combPitch * 1.5 || !rings.length) return;
        const near = Math.round((eye[0] - rings[0]) / pitch), lon = snapToPeriod(eyeLongitude(eye), combAngle, combAngle / 2);
        for (let k = 0; k < RINGS; k++) {
          const i = near + (k ? (eye[0] > rings[0] + near * pitch ? 1 : -1) : 0);
          if (i >= 0 && i < rings.length) for (let bayAt = -BAYS; bayAt <= BAYS; bayAt++) out.addAround(rings[i], floor, lon + bayAt * combAngle);
        }
      } } },
    }),
  ];
}
