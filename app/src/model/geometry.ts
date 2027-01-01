// L'arche en formules : cotes lues dans les paramètres, profils, sol. Aucun maillage, aucun état.
import type { Quat, Vec3 } from '../app/contracts.ts';
import type { Cell, Dataset, Representation } from '../data/content.ts';
import type { Parameters } from '../data/parameters.ts';
import { addScaled, clamp, lerp, monotoneCurve, quaternionFromBasis, scale, wrapDegrees } from './math.ts';
import { groundAxes, polarPoint, toPolar, type LocalFrame } from './frames.ts';
import type { ProfilePoint } from './mesh.ts';
import { createCrest, createFlank, flankAltitude, type Flank, type Relief } from './relief.ts';

type Pair = readonly [number, number];
/** Intervalle de longitudes, en degrés ; `to` peut dépasser 180. */
export interface Arc { readonly from: number; readonly to: number }

const PROFILE_STEPS = 400;

/** Cotes de la maquette, en mètres et en radians. Chacune vient d'un paramètre. */
function readSize(p: Parameters, settings: Representation['model']) {
  const n = (id: string): number => p.number(id);
  return {
    radius: n('corps.rayon'), halfLength: n('corps.longueur') / 2, capDepth: n('corps.profondeur_fond'),
    neckRadius: n('corps.rayon_col'), neckAirRadius: n('corps.rayon_col_face_air'), neckHalf: n('corps.longueur_col') / 2,
    wallInnerRadius: n('paroi_perimetrique.rayon_interieur'), seaRadius: n('ocean.rayon_surface'),
    hubHalf: n('moyeu.longueur') / 2, hubInner: n('moyeu.rayon_interieur'), hubOuter: n('moyeu.rayon_exterieur'), jacket: n('chemise_eau.epaisseur'),
    sourceHalf: n('source_lumineuse.longueur') / 2, sourceEnd: n('source_lumineuse.rayon_dessin'), sourceMiddle: n('source_lumineuse.rayon_max_dessin'),
    mastLength: n('mat.longueur_fuseau'), mastEnd: n('mat.rayon_bouts'), mastMiddle: n('mat.rayon_renflement'), mastTube: n('mat.diametre_poutre') / 2,
    sternTip: n('arche.position_pointe_poupe'), sphereX: n('arche.position_sphere_metaux'), sphereRadius: n('proue.sphere_rayon'),
    petalLength: n('petale.longueur'), petalInner: n('petale.petit_cote') / 2, petalOuter: n('petale.grand_cote') / 2,
    petalAngle: n('corolle.angle_axe'), petalCount: n('corolle.nombre_petales'), corollaRadius: n('corolle.rayon_interieur'),
    flipRadius: n('corolle.bascule_rayon_bord'),
    coneX: n('arche.position_cone_arriere'), coneRadius: n('arche.rayon_cone_arriere'), skirtX: n('arche.position_bord_jupe'), skirtRadius: n('arche.rayon_bord_jupe'),
    /** Jeu entre pièces fixes et corps : règle pour le modèle du document 02. */
    corollaClearance: settings.corollaClearance, iceClearance: settings.iceClearance,
    /** Mètres de la carte par degré de longitude. */
    degree: n('sol.degre_longitude'), groundAltitude: n('plateforme.altitude_sol'), draught: n('plateforme.tirant_eau'),
    reliefHeight: n('relief.hauteur'), crestHalf: n('relief.longueur_crete') / 2, borderWidth: n('bordure.largeur'),
    ...readPaving(n),
  };
}
/** Pavage : tant de colonnes sur le tour, tant de rangées entre les bandes d'eau. Les cases s'étirent avec le corps, leur nombre ne change pas. */
function readPaving(n: (id: string) => number) {
  const columns = n('plateforme.colonnes'), rows = n('plateforme.rangees'), columnStep = 360 / columns * n('sol.degre_longitude'), rowStep = n('plateforme.pas_nord_sud_represente');
  const tileRadius = columnStep * 2 / 3;
  return {
    columns, rows, columnStep, rowStep,
    /** Demi-largeur d'une case, d'est en ouest et de sommet à sommet ; demi-hauteur, entre côtés plats. */
    tileRadius, tileHalf: rowStep / 2,
    /** De la crête d'un relief à son pied : aux pointes et aux creux des cases de flanc. */
    reliefTip: columnStep / 2 + tileRadius, reliefNotch: columnStep / 2 + tileRadius / 2,
  };
}
export type Size = ReturnType<typeof readSize>;

export function createGeometry(data: Dataset, parameters: Parameters) {
  const settings = data.content.representation.model, size = readSize(parameters, settings);
  const cells: readonly Cell[] = data.cells.map((c) => ({ ...c, x: c.rank * size.rowStep }));
  const cellsById = new Map(cells.map((c) => [c.id, c]));
  const cell = (id: string): Cell => {
    const found = cellsById.get(id);
    if (!found) throw new Error(`case inconnue : ${id}`);
    return found;
  };

  // ─── Sol ──────────────────────────────────────────────────────────────────────────────────────────────────────
  /** Point de l'intérieur : longitude (°), x (m, nord positif), altitude au-dessus de l'océan (m). */
  const surfacePoint = (lon: number, x: number, altitude: number): Vec3 => polarPoint(x, size.seaRadius - altitude, lon);
  const toSurface = (p: Vec3) => { const q = toPolar(p); return { lon: q.lon, x: q.x, altitude: size.seaRadius - q.r }; };
  /** Repère posé au sol : X est, Y haut, Z sud. yaw : angle autour de la verticale, en radians, sens direct vu d'en haut. */
  function surfaceFrame(lon: number, x: number, altitude = 0, yaw = 0): LocalFrame {
    const { X, Y, Z } = groundAxes(lon), c = Math.cos(yaw), s = Math.sin(yaw);
    return { position: surfacePoint(lon, x, altitude), X: addScaled(scale(X, c), Z, -s), Y, Z: addScaled(scale(Z, c), X, s) };
  }
  const cellLongitude = (c: Cell, eastOffset: number): number => c.lon + eastOffset / size.degree;
  /** Point d'une case : écarts est et nord en mètres de la carte, altitude au-dessus du sol de la plate-forme. */
  const cellPoint = (c: Cell, eastOffset: number, northOffset: number, altitude: number): Vec3 =>
    surfacePoint(cellLongitude(c, eastOffset), c.x + northOffset, size.groundAltitude + altitude);

  // ─── Fonds ────────────────────────────────────────────────────────────────────────────────────────────────────
  // Le profil mesuré est ramené aux cotes du corps : il suit si le rayon, le col ou la profondeur changent.
  const measured = [...parameters.list<Pair>('corps.profil_fond')].sort((a, b) => a[0] - b[0]);
  const [firstRadius, deepest] = measured[0], [lastRadius] = measured[measured.length - 1];
  const capDepth = monotoneCurve(
    measured.map(([r]) => lerp(size.neckRadius, size.radius, (r - firstRadius) / (lastRadius - firstRadius))),
    measured.map(([, depth]) => depth / deepest * size.capDepth),
  );
  const capThickness = size.neckAirRadius - size.neckRadius;
  /** Profils du fond avant, du col vers le bord : face côté espace, face côté air. Normales vers le volume habité. Même indice, points en vis-à-vis. */
  const capOuter: ProfilePoint[] = [], capAir: ProfilePoint[] = [];
  for (let i = 0; i <= PROFILE_STEPS; i++) {
    const r0 = size.neckRadius, r1 = size.radius, r = lerp(r0, r1, i / PROFILE_STEPS), e = (r1 - r0) / PROFILE_STEPS / 4;
    const a = Math.max(r0, r - e), b = Math.min(r1, r + e), slope = -(capDepth(b) - capDepth(a)) / (b - a), n = Math.hypot(1, slope);
    const x = size.halfLength - capDepth(r), nx = -1 / n, nr = slope / n;
    capOuter.push({ r, x, nx, nr });
    capAir.push({ r: r + capThickness * nr, x: x + capThickness * nx, nx, nr });
  }
  const sample = (points: readonly ProfilePoint[], r: number): ProfilePoint => {
    let lo = 0, hi = points.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (points[mid].r <= r) lo = mid; else hi = mid; }
    const a = points[lo], b = points[hi], t = clamp((r - a.r) / (b.r - a.r), 0, 1);
    const nx = lerp(a.nx, b.nx, t), nr = lerp(a.nr, b.nr, t), n = Math.hypot(nx, nr);
    return { r: lerp(a.r, b.r, t), x: lerp(a.x, b.x, t), nx: nx / n, nr: nr / n };
  };
  /** Face côté espace et face côté air d'un fond au rayon r : x est positif, à opposer pour le fond arrière. */
  const capOuterAt = (r: number): ProfilePoint => sample(capOuter, r);
  const capAirAt = (r: number): ProfilePoint => sample(capAir, r);

  // ─── Soleil intérieur et mât ──────────────────────────────────────────────────────────────────────────────────
  const sourceAxis = size.sourceHalf / Math.sqrt(1 - (size.sourceEnd / size.sourceMiddle) ** 2);
  /** Rayon du soleil intérieur : ellipsoïde tronqué. */
  const sourceRadius = (x: number): number => size.sourceMiddle * Math.sqrt(Math.max(0, 1 - (x / sourceAxis) ** 2));
  /** Distance de l'axe d'un tube du mât à l'axe de l'arche. */
  const mastRadius = (x: number): number =>
    size.mastEnd + (size.mastMiddle - size.mastEnd) * (1 - ((Math.abs(x) - size.mastLength / 2) / (size.mastLength / 2)) ** 2);

  // ─── Reliefs, plates-formes, bordures ─────────────────────────────────────────────────────────────────────────
  const reliefLongitudes = parameters.list<number>('relief.longitudes');
  /**
   * De la crête d'un relief à son pied, du côté de s, à la position x : il suit le bord des cases de flanc, une pointe par case. À l'ouest de
   * la crête, une colonne entière ; à l'est, une colonne décalée d'une demi-case. Au-delà des cases, le pied gagne l'alignement des pointes.
   */
  function reliefFoot(s: number, x: number): number {
    const place = x / size.rowStep + (size.rows - 1) / 2 + (s < 0 ? 0 : 0.5), last = size.rows * size.tileHalf, strip = size.halfLength - size.borderWidth - last;
    const beyond = Math.abs(x) - last, depth = size.reliefTip - size.reliefNotch;
    if (beyond > 0) return s < 0 ? size.reliefNotch + depth * clamp(beyond / strip, 0, 1) : size.reliefTip;
    return size.reliefTip - depth * 2 * Math.abs(place - Math.round(place));
  }
  /** L'Euphrate, d'amont en aval : longitudes déroulées vers l'est, x en mètres. Deux points de suite ne sont jamais confondus. */
  const river: readonly Pair[] = (() => {
    const list: [number, number][] = [];
    for (const { lon, rank } of data.river) {
      const last = list.at(-1), next: [number, number] = [last ? last[0] + wrapDegrees(lon - last[0]) : lon, rank * size.rowStep];
      if (!last || Math.hypot((next[0] - last[0]) * size.degree, next[1] - last[1]) > 1) list.push(next);
    }
    return list;
  })();
  /** Position x où le fleuve passe sous un relief, ou null. */
  const passageUnder = (center: number): number | null => {
    for (let k = 1; k < river.length; k++) {
      const [a, b] = [river[k - 1], river[k]], from = wrapDegrees(a[0] - center), to = wrapDegrees(b[0] - center);
      if (from * to < 0 && Math.abs(from) + Math.abs(to) < 2 * size.reliefTip / size.degree + 1) return (a[1] + b[1]) / 2;
    }
    return null;
  };
  const reliefs: readonly Relief[] = reliefLongitudes.map((longitude, k) => {
    const passage = passageUnder(longitude), { relief: rule } = settings, crest = createCrest(`relief-${k}`, size, rule);
    const make = (side: 1 | -1, name: 'west' | 'east'): Flank => createFlank(`relief-${k}-${name}`, side, size, rule, rule.steepFlanks.some(([lon, flank]) => lon === longitude && flank === name), (x) => reliefFoot(side, x), crest, passage);
    return { longitude, west: make(-1, 'west'), east: make(1, 'east') };
  });
  const tiles = cells.filter((c) => c.tile);
  /** Case dont la plate-forme porte ce point, ou null s'il est au-dessus de l'eau ou d'un relief. */
  function tileAt(lon: number, x: number): Cell | null {
    for (const c of tiles) {
      const north = Math.abs(x - c.x) / (size.tileHalf * c.scale);
      if (north < 1 && Math.abs(wrapDegrees(lon - c.lon)) * size.degree / (size.tileRadius * c.scale) + north / 2 < 1) return c;
    }
    return null;
  }
  /** Altitude au-dessus de l'océan de ce qui porte en ce point : relief, plate-forme, bordure, ou 0 sur l'eau. */
  function terrainAltitude(lon: number, x: number): number {
    for (const { longitude, west, east } of reliefs) {
      const s = wrapDegrees(lon - longitude) * size.degree, distance = Math.abs(s);
      if (distance > size.reliefTip) continue;
      const altitude = flankAltitude(s < 0 ? west : east, distance, x);
      if (altitude >= 0) return altitude;
    }
    return Math.abs(x) > size.halfLength - size.borderWidth || tileAt(lon, x) ? size.groundAltitude : 0;
  }
  /** Longitudes libres entre les reliefs au droit des bordures, d'ouest en est. */
  const arcsBetweenReliefs: readonly Arc[] = (() => {
    const margin = size.reliefTip / size.degree, lons = [...reliefLongitudes].sort((a, b) => a - b);
    return lons.map((lon, k) => ({ from: lon + margin, to: (k + 1 < lons.length ? lons[k + 1] : lons[0] + 360) - margin }));
  })();

  return {
    parameters, settings, size, cells, cell, river, surfacePoint, toSurface, surfaceFrame, cellLongitude, cellPoint,
    capOuter, capAir, capOuterAt, capAirAt, sourceRadius, mastRadius, reliefLongitudes, reliefs, reliefFoot, tileAt, terrainAltitude, arcsBetweenReliefs,
  };
}
export type Geometry = ReturnType<typeof createGeometry>;

export const frameQuaternion = (f: LocalFrame): Quat => quaternionFromBasis(f.X, f.Y, f.Z);
