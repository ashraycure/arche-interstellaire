// La carte du sol sur son pavage régulier : trois reliefs semblables, des pieds posés sur le bord des cases, et tout qui suit quand le corps
// change de taille.
import { describe, expect, it } from 'vitest';
import type { Ark } from '../src/model/index.ts';
import { instanceMatrix, toPolar, wrapDegrees } from '../src/model/index.ts';
import type { Vec3 } from '../src/app/contracts.ts';
import { ark, partOf } from './outils.ts';

const wider = ark.withParameters({ 'corps.rayon': 5400, 'corps.longueur': 11000 }), smaller = ark.withParameters({ 'corps.rayon': 4600, 'corps.longueur': 9000 });
const arks: [string, Ark][] = [['documentation', ark], ['corps agrandi', wider], ['corps réduit', smaller]];

/** Sommets placés d'une pièce, en longitude, x et altitude. */
function onGround(from: Ark, id: string) {
  const state = from.stateAt(0), part = partOf(id, from), { mesh } = part.shape(state, 'haut')[0], instances = part.placement(state), m = new Float64Array(16), p = mesh.positions, out: { lon: number; x: number; altitude: number }[] = [];
  for (let i = 0; i < instances.count; i++) {
    instanceMatrix(instances, i, [0, 0, 0], m);
    for (let v = 0; v < mesh.vertexCount; v++) {
      const at = (k: number): number => m[k] * p[3 * v] + m[4 + k] * p[3 * v + 1] + m[8 + k] * p[3 * v + 2] + m[12 + k], q = toPolar([at(0), at(1), at(2)] as Vec3);
      out.push({ lon: q.lon, x: q.x, altitude: from.geometry.size.seaRadius - q.r });
    }
  }
  return out;
}

it('a 42 colonnes de 748 m et 11 rangées de 831 m, des reliefs de 1745 m entre pointes et de 1496 m en section', () => {
  const { size, reliefFoot } = ark.geometry, n = (id: string): number => ark.parameters.number(id);
  expect([size.columns, size.rows]).toEqual([42, 11]);
  // Le degré de longitude est arrondi au décimètre dans la documentation : 0,3 m d'écart sur une colonne.
  for (const [value, id] of [[size.columnStep, 'plateforme.pas_est_ouest_represente'], [2 * size.tileRadius, 'plateforme.largeur_representee'], [2 * size.reliefTip, 'relief.largeur_pointes']] as const) expect(Math.abs(value - n(id)), id).toBeLessThan(1.5);
  for (const x of [0, 400, 1000, -2222, 4500]) expect(Math.abs(reliefFoot(-1, x) + reliefFoot(1, x) - n('relief.largeur_section')), `x = ${x}`).toBeLessThan(1);
});

describe.each(arks)('%s', (_, from) => {
  const { geometry } = from, { size, cells, reliefLongitudes, reliefFoot, terrainAltitude, tileAt } = geometry;
  const nearestRelief = (lon: number): number => reliefLongitudes.map((center) => wrapDegrees(lon - center) * size.degree).reduce((a, b) => (Math.abs(a) < Math.abs(b) ? a : b));

  it('pose les trois reliefs de la même façon sur les cases', () => {
    const layouts = reliefLongitudes.map((center) => cells.filter((c) => c.nature === 'relief' && Math.abs(wrapDegrees(c.lon - center)) < 15)
      .map((c) => `${Math.round(wrapDegrees(c.lon - center) * size.degree)} ; ${Math.round(c.x)}`).sort());
    expect(layouts[0]).toHaveLength(21);
    expect(layouts[1]).toEqual(layouts[0]); expect(layouts[2]).toEqual(layouts[0]);
  });

  it('remplit la longueur entre les deux bandes d\'eau, à largeur constante', () => {
    const edge = Math.max(...cells.filter((c) => c.onGrid).map((c) => c.x)) + size.tileHalf;
    expect(size.halfLength - size.borderWidth - edge).toBeCloseTo(from.parameters.number('plateforme.bande_eau'), 0);
  });

  it('ne fait entrer aucune plate-forme dans un relief, ni l\'une dans l\'autre', () => {
    for (const part of from.parts.filter((p) => p.element === 'plateforme')) for (const { lon, x } of onGround(from, part.id)) {
      const s = nearestRelief(lon);
      expect(Math.abs(s), `${part.id}, ${lon} ; ${x}`).toBeGreaterThan(reliefFoot(s, x));
    }
    const tiles = cells.filter((c) => c.tile);
    for (const a of tiles) for (const b of tiles) if (a.id < b.id) {
      const across = Math.abs(wrapDegrees(a.lon - b.lon)) * size.degree / (2 * size.tileRadius), along = Math.abs(a.x - b.x) / (2 * size.tileHalf);
      expect(Math.max(along, across + along / 2), `${a.id}, ${b.id}`).toBeGreaterThan((a.scale + b.scale) / 2 - 0.002);
    }
  });

  it('dessine les reliefs à la hauteur que le sol connaît', () => {
    for (const k of [0, 1, 2]) for (const { lon, x, altitude } of onGround(from, `relief-${k}`)) {
      const s = nearestRelief(lon), inside = reliefFoot(s, x) - Math.abs(s), portal = geometry.reliefs[k][s < 0 ? 'west' : 'east'].portal;
      // Au droit de la voûte, plusieurs surfaces se superposent : berceau, lit, façades. Aucune ne dépasse le sol connu, façades à part.
      if (portal && Math.abs(x - portal.x) < portal.half + 0.01 && Math.abs(s) < portal.s + 0.01) { expect(altitude, `${lon} ; ${x}`).toBeLessThan(Math.max(terrainAltitude(lon, x), portal.top) + 0.1); continue; }
      if (portal && Math.abs(x - portal.x) < portal.half && inside > 0.01) { expect(Math.abs(altitude - terrainAltitude(lon, x))).toBeLessThan(1); continue; }
      expect(inside, `${lon} ; ${x}`).toBeGreaterThan(-0.01);
      if (inside > 0.01) expect(Math.abs(altitude - terrainAltitude(lon, x)), `${lon} ; ${x}`).toBeLessThan(0.1);
    }
  });

  it('perce sous deux reliefs une voûte où passent le fleuve et ses deux lignes de cabines', () => {
    const { voute, cabins } = { voute: geometry.settings.relief.vault, cabins: partOf('cabin-lines', from).placement(from.stateAt(0)) }, { anchors } = cabins;
    const pierced = geometry.reliefs.filter((r) => r.west.portal && r.east.portal);
    expect(pierced.map((r) => r.longitude)).toEqual([120, -120]);
    for (const { longitude, west, east } of pierced) {
      const inside = cabins.ids.map((_, i) => toPolar([anchors[3 * i], anchors[3 * i + 1], anchors[3 * i + 2]])).map((q) => ({ s: wrapDegrees(q.lon - longitude) * size.degree, x: q.x, height: size.seaRadius - q.r - size.groundAltitude }))
        .filter((p) => p.s > -west.portal!.s && p.s < east.portal!.s && Math.abs(p.x) < size.halfLength - size.borderWidth);
      expect(inside.length, `${longitude}`).toBeGreaterThan(3);
      for (const { x, height } of inside) {
        const aside = Math.abs(x - west.portal!.x) / (voute.width / 2), roof = voute.height / 2 * (1 + Math.sqrt(1 - aside ** 2));
        expect(aside, `${longitude}`).toBeLessThan(1); expect(height, `${longitude}`).toBeLessThan(roof - 2);
      }
      for (const { portal } of [west, east]) expect(portal!.top - size.groundAltitude).toBeGreaterThan(voute.height);
    }
  });

  it('étage chaque flanc en replats horizontaux, sous une crête qui ne dépasse pas la hauteur du relief', () => {
    for (const { west, east } of geometry.reliefs) for (const { bands, x, h } of [west, east]) {
      const width = bands.length + 1;
      expect(Math.max(...h)).toBeCloseTo(size.reliefHeight, 6);
      for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) < size.crestHalf) bands.forEach((band, k) => {
        if (band === 'terrace') expect(h[i * width + k]).toBe(h[i * width + k + 1]);
        expect(h[i * width + k]).toBeGreaterThanOrEqual(h[i * width + k + 1]);
      });
    }
  });

  it('reconnaît chaque case en son centre et près de ses bords', () => {
    for (const c of cells.filter((cell) => cell.tile && cell.onGrid)) for (const [east, north] of [[0, 0], [0.97, 0], [0.48, 0.97], [-0.48, -0.97]]) {
      expect(tileAt(c.lon + east * size.tileRadius / size.degree, c.x + north * size.tileHalf)?.id, c.id).toBe(c.id);
    }
  });

  it('suit le fleuve du lac émissaire au lac exutoire, entre deux terres, et passe droit sous deux reliefs', () => {
    const { river } = geometry, first = geometry.cell('CH-04-04'), last = geometry.cell('CS-07-07');
    const gap = (p: readonly [number, number], lon: number, x: number): number => Math.hypot(wrapDegrees(p[0] - lon) * size.degree, p[1] - x);
    expect(gap(river[0], first.lon + size.tileRadius / size.degree, first.x)).toBeLessThan(1);
    expect(gap(river.at(-1)!, last.lon + size.tileRadius / 2 / size.degree, last.x - size.tileHalf)).toBeLessThan(1);
    const vaults = river.slice(1).filter(([lon], k) => Math.sign(nearestRelief(river[k][0])) < 0 && Math.sign(nearestRelief(lon)) > 0 && Math.abs(nearestRelief(lon)) < 2000);
    expect(vaults).toHaveLength(2);
    for (let k = 1; k < river.length; k++) expect(river[k][0], `point ${k}`).toBeGreaterThanOrEqual(river[k - 1][0] - 360 / size.columns);
  });
});
