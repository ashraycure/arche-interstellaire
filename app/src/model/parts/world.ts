// Le monde intérieur : océan, plates-formes, lacs, bordures, reliefs, ville, lignes de cabines, voiles climatiques, tente froide, silhouette.
import type { Part, Vec3 } from '../../app/contracts.ts';
import type { Cell } from '../../data/content.ts';
import { clamp, createRandom, cross, DEG, dot, hashString, hexToLinear, lerp, normalize, scale as scaled, smoothstep, sub, wrapDegrees } from '../math.ts';
import { longitudeQuaternion, polarPoint } from '../frames.ts';
import { frameQuaternion } from '../geometry.ts';
import type { Flank, Relief } from '../relief.ts';
import { straight, type Builder, type InstanceSpec } from '../mesh.ts';
import { cableBetween, unitCable, type PartMaker, type Workshop } from './part.ts';

type Pair = readonly [number, number];
/** Un peu au-delà de la face d'un fond, pour que la surface y entre sans laisser de jour. */
const OVERLAP = 2;
/** Clarté des deux teintes qui alternent d'un contrefort de relief au suivant. */
const SHADES = [0.88, 1.08] as const;

export function worldParts({ geometry, biomeColor }: Workshop, make: PartMaker): Part[] {
  const { size, parameters, settings, cells, capAirAt, arcsBetweenReliefs, river, surfaceFrame, surfacePoint } = geometry;
  const n = (id: string): number => parameters.number(id), R = size.seaRadius;
  const seaEnd = capAirAt(R).x + OVERLAP;

  // ─── Plates-formes ────────────────────────────────────────────────────────────────────────────────────────────
  const gap = n('bordure_plateforme.ecart'), rimWidth = n('bordure_plateforme.largeur'), crest = n('bordure_plateforme.crete');
  /** Point du sol courbe, repère X est, Y haut, Z sud, origine au niveau de l'océan. Écarts en mètres de la carte. */
  const bent = (e: number, north: number, altitude: number): Vec3 => { const f = e / size.degree * DEG, r = R - altitude; return [r * Math.sin(f), R - r * Math.cos(f), -north]; };
  const upAt = (e: number): Vec3 => { const f = e / size.degree * DEG; return [-Math.sin(f), Math.cos(f), 0]; };
  /** Six sommets d'une case de cette taille, rentrée de `inset` mètres, dans le sens direct depuis l'est. Les cases sont un peu étirées : leurs côtés ne se valent pas. */
  const slant = Math.hypot(size.tileHalf, size.tileRadius / 2), sideNormal: Pair = [size.tileHalf / slant, size.tileRadius / 2 / slant];
  function outline(factor: number, inset: number): Pair[] {
    const half = size.tileHalf * factor - inset, reach = size.tileRadius * factor * sideNormal[0] - inset, tip = reach / sideNormal[0], top = (reach - sideNormal[1] * half) / sideNormal[0];
    return [[tip, 0], [top, half], [-top, half], [-tip, 0], [-top, -half], [top, -half]];
  }
  const onSide = (corners: readonly Pair[], side: number, t: number, share = 1): Pair => {
    const p = corners[side], q = corners[(side + 1) % 6];
    return [lerp(p[0], q[0], t) * share, lerp(p[1], q[1], t) * share];
  };
  /** Normale d'un côté, vers le dehors : [est, nord]. */
  const outwardOf = (side: number): Pair => (side % 3 === 1 ? [0, side === 1 ? 1 : -1] : [side === 0 || side === 5 ? sideNormal[0] : -sideNormal[0], side < 3 ? sideNormal[1] : -sideNormal[1]]);
  /** Hexagone plein, en anneaux concentriques, à une altitude. */
  function hexagonTop(b: Builder, corners: readonly Pair[], altitude: number, rings: number): void {
    const index: number[][] = [];
    for (let k = 0; k <= rings; k++) {
      const ring: number[] = [];
      if (k === 0) ring.push(b.vertex(bent(0, 0, altitude), upAt(0), [0, 0]));
      else for (let s = 0; s < 6; s++) for (let j = 0; j < k; j++) { const [e, north] = onSide(corners, s, j / k, k / rings); ring.push(b.vertex(bent(e, north, altitude), upAt(e), [e, north])); }
      index.push(ring);
    }
    for (let k = 1; k <= rings; k++) for (let s = 0; s < 6; s++) for (let j = 0; j < k; j++) {
      const outer = index[k], inner = index[k - 1], o = (q: number): number => outer[(s * k + q) % outer.length];
      const i = (q: number): number => (k === 1 ? inner[0] : inner[(s * (k - 1) + q) % inner.length]);
      b.triangle(o(j), o(j + 1), i(j));
      if (j < k - 1) b.triangle(i(j), o(j + 1), i(j + 1));
    }
  }
  /** Flanc d'un hexagone : bande entre deux contours [retrait depuis le bord de la case, altitude]. */
  function hexagonFlank(b: Builder, factor: number, [d0, a0]: Pair, [d1, a1]: Pair, divisions: number): void {
    const l = Math.hypot(d1 - d0, a1 - a0), outward = (a0 - a1) / l, upward = (d0 - d1) / l;
    for (let s = 0; s < 6; s++) {
      const [eastward, northward] = outwardOf(s), start = b.count;
      for (const [d, a] of [[d0, a0], [d1, a1]] as const) for (let j = 0, corners = outline(factor, d); j <= divisions; j++) {
        const [e, north] = onSide(corners, s, j / divisions), u = upAt(e), o = outward * eastward;
        // Base locale au point : est (u[1], -u[0]), haut u, nord.
        b.vertex(bent(e, north, a), normalize([o * u[1] + upward * u[0], -o * u[0] + upward * u[1], -outward * northward]), [e, north]);
      }
      b.grid(start, 1, divisions);
    }
  }
  function tile(b: Builder, rings: number, factor: number): void {
    const edge = gap / 2, ground = size.groundAltitude, deep = -size.draught;
    hexagonTop(b, outline(factor, edge + rimWidth), ground, rings);
    // Boudin : talus, crête, pointe tournée vers le chenal à mi-hauteur, flanc rentrant.
    const section = ([[rimWidth, ground], [rimWidth * 0.55, crest], [rimWidth * 0.3, crest - (crest - ground) / 4], [0, (crest + deep) / 2], [rimWidth * 0.35, deep]] as const).map(([d, a]): Pair => [edge + d, a]);
    for (let q = 0; q + 1 < section.length; q++) hexagonFlank(b, factor, section[q], section[q + 1], rings);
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
  const rock = hexToLinear(settings.rockColor), water = hexToLinear(settings.natureColors.eau_douce), vault = settings.relief.vault;
  const blend = (a: Vec3, c: Vec3, t: number): Vec3 => [lerp(a[0], c[0], t), lerp(a[1], c[1], t), lerp(a[2], c[2], t)];
  /** Quatre points dans l'ordre, une seule normale : les facettes restent franches. */
  function facet(b: Builder, points: readonly Vec3[], color: Vec3, toward: Vec3): void {
    let normal = cross(sub(points[2], points[0]), sub(points[3], points[1]));
    if (dot(normal, toward) < 0) normal = scaled(normal, -1);
    normal = normalize(normal);
    const at = points.map((p) => b.vertex(p, normal, [p[0], -p[2]], color));
    // Diagonale du deuxième au quatrième point : celle que lit `flankAltitude`.
    b.triangle(at[0], at[1], at[3]); b.triangle(at[1], at[2], at[3]);
  }
  function flank(b: Builder, center: number, { side, bands, x, s, h, strip, steep, portal }: Flank): void {
    const width = bands.length + 1, own = cells.filter((c) => c.nature === 'relief' && side * wrapDegrees(c.lon - center) > 0 && Math.abs(wrapDegrees(c.lon - center)) * size.degree < size.reliefTip);
    const tint = (at: number): Vec3 => hexToLinear(cellColor(own.reduce((a, c) => (Math.abs(c.x - at) < Math.abs(a.x - at) ? c : a))));
    for (let i = 0; i + 1 < x.length; i++) {
      const random = createRandom(hashString(`relief-${center}-${side}-${i}`)), middle = (x[i] + x[i + 1]) / 2, land = tint(middle);
      // Deux teintes alternées, comme les rectangles de la carte de l'auteur.
      const shade = strip[i] % 2 ? SHADES[0] : SHADES[1], a = i * width, c = a + width;
      for (let k = 0; k < bands.length; k++) {
        if (portal && bands[k] !== 'apron' && Math.abs(middle - portal.x) < portal.half && s[a + k] === portal.s && s[a + k + 1] === portal.s) continue;
        const point = (m: number, at: number): Vec3 => bent(side * s[m + k + at], x[m === a ? i : i + 1], h[m + k + at]);
        // La roche affleure dès que la pente ne retient plus la terre : à partir de 35°, tout à fait vers 55°.
        const corners = [point(a, 0), point(a, 1), point(c, 1), point(c, 0)], across = normalize(cross(sub(corners[2], corners[0]), sub(corners[3], corners[1])));
        const bare = smoothstep(0.82, 0.57, Math.abs(across[1])), stone = bands[k] === 'crest' ? 0.9 : Math.max(bare * (steep ? 0.9 : 0.5), steep && bands[k] === 'terrace' ? 0.3 : 0);
        facet(b, corners, scaled(blend(land, rock, stone), shade * lerp(0.92, 1.08, random())), [0, 1, 0]);
      }
      const last = bands.length, foot = (m: number, n: number, deep: boolean): Vec3 => bent(side * s[m + last], x[n], deep ? -size.draught : h[m + last]);
      facet(b, [foot(a, i, false), foot(a, i, true), foot(c, i + 1, true), foot(c, i + 1, false)], scaled(rock, SHADES[0]), [side, 0, 0]);
    }
  }
  /** Le passage du fleuve : deux façades, un berceau en plein cintre surbaissé entre elles, le lit et ses rives. */
  function tunnel(b: Builder, { west, east }: Relief, arch: number): void {
    if (!west.portal || !east.portal) return;
    const ground = size.groundAltitude, { x } = west.portal, half = vault.width / 2, spring = vault.height / 2, length = west.portal.s + east.portal.s;
    /** Contour de la voûte, de la rive sud à la rive nord : [écart à l'axe, hauteur]. */
    const outline: Pair[] = [[-half, 0], ...Array.from({ length: arch + 1 }, (_, k): Pair => { const a = Math.PI * k / arch; return [-half * Math.cos(a), spring + (vault.height - spring) * Math.sin(a)]; }), [half, 0]];
    for (const { side, portal } of [west, east]) if (portal) {
      const at = ([w, v]: Pair): Vec3 => bent(side * portal.s, x + w, ground + v), top = portal.top - ground;
      const frame: Pair[] = outline.map(([w], k) => (k === 0 || k === outline.length - 1 ? [Math.sign(w) * portal.half, 0] : [w / half * portal.half, top]));
      for (let k = 0; k + 1 < outline.length; k++) facet(b, [at(outline[k]), at(outline[k + 1]), at(frame[k + 1]), at(frame[k])], scaled(rock, SHADES[1]), [side, 0, 0]);
    }
    const pieces = Math.ceil(length / vault.width / 2), bed = (parameters.entry('reseau_fluvial.largeur').value as number) / 2;
    for (let i = 0; i < pieces; i++) {
      const place = (t: number): number => lerp(-west.portal!.s, east.portal!.s, t / pieces), [from, to] = [place(i), place(i + 1)];
      // Aucune ombre n'est calculée là-dedans : la pénombre est peinte, plus dense au milieu.
      const dim = lerp(0.35, 0.08, Math.sin(Math.PI * (i + 0.5) / pieces));
      for (let k = 0; k + 1 < outline.length; k++) {
        const [p, q] = [outline[k], outline[k + 1]];
        facet(b, [bent(from, x + p[0], ground + p[1]), bent(from, x + q[0], ground + q[1]), bent(to, x + q[0], ground + q[1]), bent(to, x + p[0], ground + p[1])], scaled(rock, dim), sub(bent((from + to) / 2, x, ground + spring), bent((from + to) / 2, x + (p[0] + q[0]) / 2, ground + (p[1] + q[1]) / 2)));
      }
      for (const [w0, w1, color] of [[-half, -bed, rock], [-bed, bed, water], [bed, half, rock]] as const) facet(b, [bent(from, x + w0, ground), bent(from, x + w1, ground), bent(to, x + w1, ground), bent(to, x + w0, ground)], scaled(color, dim), [0, 1, 0]);
    }
    // Le lit, à ciel ouvert, du pied du relief à la façade.
    for (const { side, portal, x: lines, s, bands } of [west, east]) if (portal) {
      const line = lines.indexOf(x), end = s[line * (bands.length + 1) + bands.length] - bed, lift = ground + 0.5;
      facet(b, [bent(side * portal.s, x - bed, lift), bent(side * portal.s, x + bed, lift), bent(side * end, x + bed, lift), bent(side * end, x - bed, lift)], water, [0, 1, 0]);
    }
  }

  // ─── Ville ────────────────────────────────────────────────────────────────────────────────────────────────────
  const town = cells.find((c) => c.nature === 'ville');
  function city(): InstanceSpec[] {
    if (!town) return [];
    const rule = settings.city, random = createRandom(hashString(town.id)), list: InstanceSpec[] = [], colors = rule.colors.map(hexToLinear);
    const radius = rule.radius * town.scale, steps = Math.ceil(radius / rule.pitch), sink = rule.storey / 2;
    for (let i = -steps; i <= steps; i++) for (let j = -steps; j <= steps; j++) {
      const e = i * rule.pitch, north = j * rule.pitch, d = Math.max(Math.abs(north) * 2 / Math.sqrt(3), Math.abs(e) + Math.abs(north) / Math.sqrt(3));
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
    // Le long du fleuve, d'amont en aval, voûtes sous les reliefs comprises : chaque voie reste à la même distance du lit, coudes compris.
    const bank = parameters.entry('reseau_fluvial.largeur').max ?? n('reseau_fluvial.largeur');
    /** Normale vers la rive gauche, le nord quand l'eau va vers l'est, du segment qui part du point k. */
    const normals = river.slice(1).map(([lon, x], k): Pair => { const e = (lon - river[k][0]) * size.degree, north = x - river[k][1], l = Math.hypot(e, north); return [-north / l, e / l]; });
    const beside = (side: number): Pair[] => river.map(([lon, x], k) => {
      const a = normals[Math.max(0, k - 1)], c = normals[Math.min(k, normals.length - 1)], stretch = side * bank / (1 + a[0] * c[0] + a[1] * c[1]);
      return [lon + (a[0] + c[0]) * stretch / size.degree, x + (a[1] + c[1]) * stretch];
    });
    for (const [side, name] of [[1, 'river-north'], [-1, 'river-south']] as const) follow(name, beside(side));
    const along = size.halfLength - size.borderWidth / 2;
    for (const [side, name] of [[1, 'north'], [-1, 'south']] as const) arcsBetweenReliefs.forEach((arc, k) => follow(`${name}-${k}`, [[arc.from, side * along], [arc.to, side * along]]));
    return list;
  }

  // ─── Voiles climatiques et tente froide ───────────────────────────────────────────────────────────────────────
  /** Un voile, à la longitude 0 : de la crête du relief au soleil intérieur, où il arrive tangent, décalé vers l'ouest. */
  function climateVeil(b: Builder, rows: number, columns: number): void {
    // Le pied est au niveau du plus bas des cols : sous les sommets, il est dans la roche.
    const foot = polarPoint(0, R - size.reliefHeight + settings.relief.saddle, 0), topLongitude = -n('voile_climatique.decalage_sommet') / DEG;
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
    const [from, to] = parameters.list<number>('tente_froide.longitudes'), lon0 = (from + to) / 2;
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
    // Îles du lac, réduites pour ne pas mordre sur la rive : un maillage chacun, pour que le bord garde sa largeur.
    ...reduced.map((c) => make({
      id: `tile-${c.id}`, element: 'plateforme', includes: tileIncludes, frame: 'body', material: 'ground', cut: true,
      shape: { fill: (b, d) => tile(b, d.count('tile'), c.scale) }, placement: { list: () => [onCell(c, true)] },
    })),
    make({
      id: 'lakes', element: 'reseau_fluvial', frame: 'body', material: 'fresh-water', cut: true,
      shape: { fill: (b, d) => { const rings = d.count('tile'); hexagonTop(b, outline(1, 0), lakeLevel, rings); hexagonFlank(b, 1, [0, lakeLevel], [0, -size.draught], rings); } },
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
    ...geometry.reliefs.map((shape, k) => { const lon = shape.longitude; return make({
      id: `relief-${k}`, element: 'relief', frame: 'body', material: 'ground', cut: true,
      shape: { fill: (b, d) => { flank(b, lon, shape.west); flank(b, lon, shape.east); tunnel(b, shape, d.count('vaultArch')); } },
      placement: { list: () => { const f = surfaceFrame(lon, 0); return [{ id: `relief-${k}`, anchor: f.position, quaternion: frameQuaternion(f) }]; } },
    }); }),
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
