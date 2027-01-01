// Le monde intérieur : océan, plates-formes, lacs, bordures, reliefs, ville, lignes de cabines, voiles climatiques, tente froide, silhouette.
import type { Part, Vec3 } from '../../app/contracts.ts';
import type { Cell } from '../../data/content.ts';
import { clamp, createRandom, DEG, hashString, hexToLinear, lerp, normalize, wrapDegrees } from '../math.ts';
import { longitudeQuaternion, polarPoint } from '../frames.ts';
import { frameQuaternion } from '../geometry.ts';
import { straight, type Builder, type InstanceSpec } from '../mesh.ts';
import { cableBetween, unitCable, type PartMaker, type Workshop } from './part.ts';

type Pair = readonly [number, number];
/** Un peu au-delà de la face d'un fond, pour que la surface y entre sans laisser de jour. */
const OVERLAP = 2;
/** Passe du rayon inscrit au rayon circonscrit d'un hexagone. */
const CORNER = 2 / Math.sqrt(3);

export function worldParts({ geometry, biomeColor }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings, cells, capAirAt, arcsBetweenReliefs, reliefAltitude, mapShift, surfaceFrame, surfacePoint } = geometry;
  const n = (id: string): number => parameters.number(id), R = size.seaRadius;
  const seaEnd = capAirAt(R).x + OVERLAP;

  // ─── Plates-formes ────────────────────────────────────────────────────────────────────────────────────────────
  const gap = n('bordure_plateforme.ecart'), rimWidth = n('bordure_plateforme.largeur'), crest = n('bordure_plateforme.crete');
  /** Point du sol courbe, repère X est, Y haut, Z sud, origine au niveau de l'océan. Écarts en mètres de la carte. */
  const bent = (e: number, north: number, altitude: number): Vec3 => { const f = e / size.degree * DEG, r = R - altitude; return [r * Math.sin(f), R - r * Math.cos(f), -north]; };
  const upAt = (e: number): Vec3 => { const f = e / size.degree * DEG; return [-Math.sin(f), Math.cos(f), 0]; };
  const onHexagon = (radius: number, side: number, t: number): Pair => {
    const a = side * 60 * DEG, c = (side + 1) * 60 * DEG;
    return [lerp(Math.cos(a), Math.cos(c), t) * radius, lerp(Math.sin(a), Math.sin(c), t) * radius];
  };
  /** Hexagone plein, en anneaux concentriques, à une altitude. */
  function hexagonTop(b: Builder, radius: number, altitude: number, rings: number): void {
    const index: number[][] = [];
    for (let k = 0; k <= rings; k++) {
      const ring: number[] = [];
      if (k === 0) ring.push(b.vertex(bent(0, 0, altitude), upAt(0), [0, 0]));
      else for (let s = 0; s < 6; s++) for (let j = 0; j < k; j++) { const [e, north] = onHexagon(radius * k / rings, s, j / k); ring.push(b.vertex(bent(e, north, altitude), upAt(e), [e, north])); }
      index.push(ring);
    }
    for (let k = 1; k <= rings; k++) for (let s = 0; s < 6; s++) for (let j = 0; j < k; j++) {
      const outer = index[k], inner = index[k - 1], o = (q: number): number => outer[(s * k + q) % outer.length];
      const i = (q: number): number => (k === 1 ? inner[0] : inner[(s * (k - 1) + q) % inner.length]);
      b.triangle(o(j), o(j + 1), i(j));
      if (j < k - 1) b.triangle(i(j), o(j + 1), i(j + 1));
    }
  }
  /** Flanc d'un hexagone : bande entre deux contours [retrait depuis le bord, altitude]. */
  function hexagonFlank(b: Builder, corner: number, [d0, a0]: Pair, [d1, a1]: Pair, divisions: number): void {
    const l = Math.hypot(d1 - d0, a1 - a0), outward = (a0 - a1) / l, upward = (d0 - d1) / l;
    for (let s = 0; s < 6; s++) {
      const m = (s * 60 + 30) * DEG, start = b.count;
      for (const [d, a] of [[d0, a0], [d1, a1]] as const) for (let j = 0; j <= divisions; j++) {
        const [e, north] = onHexagon(corner - d * CORNER, s, j / divisions), u = upAt(e), o = outward * Math.cos(m);
        // Base locale au point : est (u[1], -u[0]), haut u, nord.
        b.vertex(bent(e, north, a), normalize([o * u[1] + upward * u[0], -o * u[0] + upward * u[1], -outward * Math.sin(m)]), [e, north]);
      }
      b.grid(start, 1, divisions);
    }
  }
  function tile(b: Builder, rings: number, factor: number): void {
    const corner = size.tileRadius * factor - gap / Math.sqrt(3), ground = size.groundAltitude, deep = -size.draught;
    hexagonTop(b, corner - rimWidth * CORNER, ground, rings);
    // Boudin : talus, crête, pointe tournée vers le chenal à mi-hauteur, flanc rentrant.
    const section: Pair[] = [[rimWidth, ground], [rimWidth * 0.55, crest], [rimWidth * 0.3, crest - (crest - ground) / 4], [0, (crest + deep) / 2], [rimWidth * 0.35, deep]];
    for (let q = 0; q + 1 < section.length; q++) hexagonFlank(b, corner, section[q], section[q + 1], rings);
  }
  const cellColor = (c: Cell): string => biomeColor(c.biome) ?? settings.natureColors[c.nature as 'ilot' | 'ville' | 'eau_douce'];
  const onCell = (c: Cell, tinted: boolean): InstanceSpec => {
    const f = surfaceFrame(c.lon, c.x);
    return { id: c.id, anchor: f.position, quaternion: frameQuaternion(f), ...(tinted ? { color: hexToLinear(cellColor(c)) } : {}) };
  };
  const whole = cells.filter((c) => c.tile && c.scale === 1), reduced = cells.filter((c) => c.tile && c.scale !== 1);
  const tileIncludes = ['bordure_plateforme', 'sol_naturel', 'ecosysteme'];

  // ─── Lacs ─────────────────────────────────────────────────────────────────────────────────────────────────────
  const lakes = cells.filter((c) => c.nature === 'eau_douce'), lakeLevel = n('reseau_fluvial.niveau');

  // ─── Reliefs ──────────────────────────────────────────────────────────────────────────────────────────────────
  const flanks = cells.filter((c) => c.nature === 'relief').map((c) => ({ lon: c.lon, x: c.x, rgb: hexToLinear(cellColor(c)) })), rock = hexToLinear(settings.rockColor);
  function relief(b: Builder, center: number, rows: number, columns: number): void {
    /** Teinte de la case de flanc la plus proche, du même côté de la crête. */
    const tint = (s: number, x: number): Vec3 => {
      let best: Vec3 = rock, nearest = Infinity;
      for (const c of flanks) {
        const e = wrapDegrees(c.lon - center) * size.degree;
        if (Math.abs(e) > size.reliefHalf || (e >= 0) !== (s >= 0)) continue;
        const d = Math.abs(c.x - x);
        if (d < nearest) { nearest = d; best = c.rgb; }
      }
      return best;
    };
    for (let i = 0; i <= rows; i++) {
      const x = lerp(-size.halfLength, size.halfLength, i / rows);
      for (let j = -1; j <= columns + 1; j++) {
        const s = lerp(-size.reliefHalf, size.reliefHalf, clamp(j, 0, columns) / columns), altitude = j < 0 || j > columns ? -size.draught : reliefAltitude(s, x);
        const e = size.reliefHalf / columns / 2, slope = Math.hypot(reliefAltitude(s + e, x) - reliefAltitude(s - e, x), reliefAltitude(s, x + e) - reliefAltitude(s, x - e)) / (2 * e);
        const bare = clamp((slope - 0.9) * 1.1, 0, 0.85), base = tint(s, x);
        b.vertex(bent(s, x, altitude), [0, 1, 0], [s, x], [lerp(base[0], rock[0], bare), lerp(base[1], rock[1], bare), lerp(base[2], rock[2], bare)]);
      }
    }
    b.grid(0, rows, columns + 2);
    b.smoothNormals(() => [0, 1, 0]);
  }

  // ─── Ville ────────────────────────────────────────────────────────────────────────────────────────────────────
  const town = cells.find((c) => c.nature === 'ville');
  function city(): InstanceSpec[] {
    if (!town) return [];
    const rule = settings.city, random = createRandom(hashString(town.id)), list: InstanceSpec[] = [], colors = rule.colors.map(hexToLinear);
    const radius = rule.radius * town.scale, steps = Math.ceil(radius / rule.pitch), sink = rule.storey / 2;
    for (let i = -steps; i <= steps; i++) for (let j = -steps; j <= steps; j++) {
      const e = i * rule.pitch, north = j * rule.pitch, d = Math.max(Math.abs(north) * CORNER, Math.abs(e) + Math.abs(north) / Math.sqrt(3));
      const width = lerp(...rule.size, random()), depth = lerp(...rule.size, random()), color = colors[Math.floor(random() * colors.length)];
      // Le centre reste libre : c'est la place du grand amphithéâtre.
      if (d > radius || d < rule.pitch) continue;
      // Un seul étage en surface, le reste de la ville est sous l'eau. Enfoncé d'un demi-étage : le sol est courbe, le bloc est plat.
      const f = surfaceFrame(geometry.cellLongitude(town, e), town.x + north, size.groundAltitude - sink);
      list.push({ id: `city-${list.length}`, anchor: f.position, quaternion: frameQuaternion(f), scale: [width, rule.storey + sink, depth], color });
    }
    return list;
  }
  /** Cube unité posé sur le sol : x et z de -0,5 à 0,5, y de 0 à 1. */
  function box(b: Builder): void {
    for (const [normal, u, v] of [[[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]] as const) {
      const at = (s: number, t: number): Vec3 => [normal[0] / 2 + u[0] * s + v[0] * t, 0.5 + normal[1] / 2 + u[1] * s + v[1] * t, normal[2] / 2 + u[2] * s + v[2] * t];
      b.polygon([at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)], normal, [[0, 0], [1, 0], [1, 1], [0, 1]]);
    }
  }

  // ─── Lignes de cabines ────────────────────────────────────────────────────────────────────────────────────────
  // Un trait par voie : les deux rives du fleuve, et une ligne au milieu de chaque bordure, interrompue par les reliefs.
  function cabinLines(): InstanceSpec[] {
    const span = n('transports_internes.portee_cables'), altitude = size.groundAltitude + n('transports_internes.hauteur_cabines'), list: InstanceSpec[] = [];
    const follow = (name: string, path: readonly Pair[]): void => {
      let previous: Pair | null = null, count = 0;
      for (let k = 0; k + 1 < path.length; k++) {
        const [a, b] = [path[k], path[k + 1]], steps = Math.max(1, Math.round(Math.hypot((b[0] - a[0]) * size.degree, b[1] - a[1]) / span));
        for (let i = 1; i <= steps; i++) {
          const from: Pair = previous ?? a, to: Pair = [lerp(a[0], b[0], i / steps), lerp(a[1], b[1], i / steps)];
          list.push(cableBetween(`${name}-${count++}`, surfacePoint(from[0], from[1], altitude), surfacePoint(to[0], to[1], altitude), settings.cabinLineRadius));
          previous = to;
        }
      }
    };
    // Tracé du fleuve, d'amont en aval, longitudes déroulées vers l'est ; les voûtes sous les reliefs y prennent leur rang.
    const unroll = (lon: number): number => (lon < 0 ? lon + 360 : lon);
    const river = [
      ...parameters.list<Pair>('reseau_fluvial.trace').map(([lon, x]): Pair => [unroll(lon) + mapShift(lon), x]),
      ...parameters.list<Pair>('relief.passages_fleuve').map(([lon, x]): Pair => [unroll(lon), x]),
    ].sort((a, b) => a[0] - b[0]);
    const bank = parameters.entry('reseau_fluvial.largeur').max ?? n('reseau_fluvial.largeur');
    for (const [side, name] of [[1, 'river-north'], [-1, 'river-south']] as const) follow(name, river.map(([lon, x]): Pair => [lon, x + side * bank]));
    const along = size.halfLength - size.borderWidth / 2;
    for (const [side, name] of [[1, 'north'], [-1, 'south']] as const) arcsBetweenReliefs.forEach((arc, k) => follow(`${name}-${k}`, [[arc.from, side * along], [arc.to, side * along]]));
    return list;
  }

  // ─── Voiles climatiques et tente froide ───────────────────────────────────────────────────────────────────────
  /** Un voile, à la longitude 0 : de la crête du relief au soleil intérieur, où il arrive tangent, décalé vers l'ouest. */
  function climateVeil(b: Builder, rows: number, columns: number): void {
    const foot = polarPoint(0, R - size.reliefHeight, 0), topLongitude = -n('voile_climatique.decalage_sommet') / DEG;
    const top = polarPoint(0, size.sourceMiddle, topLongitude), reach = Math.hypot(foot[1] - top[1], foot[2] - top[2]) / 2;
    // Point de contrôle sur la tangente au soleil, vers l'est : la courbe y arrive sans angle.
    const control: Pair = [top[1] + Math.sin(topLongitude * DEG) * reach, top[2] + Math.cos(topLongitude * DEG) * reach];
    for (let i = 0; i <= rows; i++) {
      const t = i / rows, u = 1 - t;
      const y = u * u * foot[1] + 2 * u * t * control[0] + t * t * top[1], z = u * u * foot[2] + 2 * u * t * control[1] + t * t * top[2];
      const dy = u * (control[0] - foot[1]) + t * (top[1] - control[0]), dz = u * (control[1] - foot[2]) + t * (top[2] - control[1]);
      const half = capAirAt(Math.hypot(y, z)).x;
      for (let j = 0; j <= columns; j++) { const x = lerp(-half, half, j / columns); b.vertex([x, y, z], normalize([0, -dz, dy]), [x, t * 2 * reach]); }
    }
    b.grid(0, rows, columns);
  }
  function coldTent(b: Builder, rows: number, columns: number): void {
    const [from, to] = parameters.list<number>('tente_froide.longitudes'), center = (from + to) / 2, lon0 = center + mapShift(center);
    const half = (to - from) / 2 * size.degree, L = Math.min(n('tente_froide.longueur') / 2, seaEnd), ridge = n('tente_froide.faitage') / 2, full = n('tente_froide.longueur') / 2;
    const even = 2 * Math.ceil(columns / 2);
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= even; j++) {
      const x = lerp(-L, L, i / rows), s = lerp(-half, half, j / even);
      const altitude = n('tente_froide.hauteur') * clamp(Math.min(1 - Math.abs(s) / half, (full - Math.abs(x)) / (full - ridge)), 0, 1);
      b.vertex(surfacePoint(lon0 + s / size.degree, x, size.groundAltitude + altitude), [0, 0, 0], [s, x]);
    }
    b.grid(0, rows, even);
    b.smoothNormals((v) => { const p = b.position(v); return [0, -p[1], -p[2]]; });
  }

  // ─── Silhouette ───────────────────────────────────────────────────────────────────────────────────────────────
  function person(b: Builder): void {
    const h = settings.silhouetteHeight, at = (x: number, y: number, z: number): Vec3 => [x * h, y * h, z * h];
    for (const s of [1, -1]) {
      b.tube(at(0, 0, 0.055 * s), at(0, 0.48, 0.05 * s), 0.035 * h, 0.05 * h, 10);
      b.ellipsoid(at(-0.03, 0.018, 0.055 * s), at(0.07, 0.018, 0.03), 10, 6);
      b.tube(at(0, 0.45, 0.135 * s), at(0, 0.8, 0.115 * s), 0.022 * h, 0.03 * h, 8);
    }
    b.tube(at(0, 0.46, 0), at(0, 0.8, 0), 0.085 * h, 0.1 * h, 12);
    b.ellipsoid(at(0, 0.8, 0), at(0.1, 0.035, 0.1), 12, 6);
    b.tube(at(0, 0.8, 0), at(0, 0.88, 0), 0.03 * h, 0.03 * h, 8);
    b.ellipsoid(at(0, 0.935, 0), at(0.052, 0.065, 0.05), 14, 10);
  }
  const silhouetteCell = geometry.cell(settings.silhouetteCell);

  const lineRadius = settings.cabinLineRadius;
  return [
    make({
      id: 'ocean', element: 'ocean', frame: 'body', material: 'ocean', cut: true,
      shape: { fill: (b, d) => b.lathe(straight(-seaEnd, R, seaEnd, R, d.count('oceanAlong'), 0, -1), d.around, { from: -180, to: 180, uvRadius: R }) },
    }),
    make({
      id: 'tiles', element: 'plateforme', includes: tileIncludes, frame: 'body', material: 'ground', cut: true,
      shape: { fill: (b, d) => tile(b, d.count('tile'), 1) }, placement: { list: () => whole.map((c) => onCell(c, true)) },
    }),
    // Objets hors pavage, réduits pour ne pas mordre sur leurs voisins : un maillage chacun, pour que le bord garde sa largeur.
    ...reduced.map((c) => make({
      id: `tile-${c.id}`, element: 'plateforme', includes: tileIncludes, frame: 'body', material: 'ground', cut: true,
      shape: { fill: (b, d) => tile(b, d.count('tile'), c.scale) }, placement: { list: () => [onCell(c, true)] },
    })),
    make({
      id: 'lakes', element: 'reseau_fluvial', frame: 'body', material: 'fresh-water', cut: true,
      shape: { fill: (b, d) => { const rings = d.count('tile'); hexagonTop(b, size.tileRadius, lakeLevel, rings); hexagonFlank(b, size.tileRadius, [0, lakeLevel], [0, -size.draught], rings); } },
      placement: { list: () => lakes.map((c) => onCell(c, false)) },
    }),
    make({
      id: 'borders', element: 'bordure', frame: 'body', material: 'border', cut: true,
      shape: {
        fill: (b, d) => {
          const x0 = size.halfLength - size.borderWidth, r = R - size.groundAltitude, x1 = capAirAt(r).x + OVERLAP;
          for (const s of [1, -1]) for (const arc of arcsBetweenReliefs) {
            b.lathe(straight(s * x0, r, s * x1, r, 2, 0, -1), d.around, { ...arc, uvRadius: R });
            b.lathe(straight(s * x0, r, s * x0, R + size.draught, 1, -s, 0), d.around, { ...arc, uvRadius: R });
          }
        },
      },
    }),
    ...geometry.reliefLongitudes.map((lon, k) => make({
      id: `relief-${k}`, element: 'relief', frame: 'body', material: 'ground', cut: true,
      shape: { fill: (b, d) => relief(b, lon, d.count('reliefAlong'), 2 * Math.ceil(d.count('reliefAcross') / 2)) },
      placement: { list: () => { const f = surfaceFrame(lon, 0); return [{ id: `relief-${k}`, anchor: f.position, quaternion: frameQuaternion(f) }]; } },
    })),
    make({ id: 'city', element: 'ville', frame: 'body', material: 'building', cut: true, shape: { fill: box }, placement: { list: city } }),
    make({ id: 'cabin-lines', element: 'transports_internes', frame: 'body', material: 'cabin-line', cut: true, thin: { radius: lineRadius }, shape: { fill: unitCable }, placement: { list: cabinLines } }),
    make({
      id: 'climate-veils', element: 'voile_climatique', frame: 'body', material: 'climate-veil', cut: true,
      shape: { fill: (b, d) => climateVeil(b, d.count('veilAlong'), d.count('veilAcross')) },
      placement: { list: () => parameters.list<number>('voile_climatique.longitudes').map((lon, k) => ({ id: `veil-${k}`, quaternion: longitudeQuaternion(lon) })) },
    }),
    make({ id: 'cold-tent', element: 'tente_froide', frame: 'body', material: 'cold-tent', cut: true, shape: { fill: (b, d) => coldTent(b, d.count('tentAlong'), d.count('tentAcross')) } }),
    make({
      id: 'person', element: 'population', frame: 'body', material: 'person', cut: true, shape: { fill: person },
      placement: { list: () => { const f = surfaceFrame(silhouetteCell.lon, silhouetteCell.x, size.groundAltitude); return [{ id: 'person', anchor: f.position, quaternion: frameQuaternion(f) }]; } },
    }),
  ];
}
