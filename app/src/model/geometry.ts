// L'arche en formules : cotes lues dans les paramètres, profils, sol. Aucun maillage, aucun état.
import type { Quat, Vec3 } from '../app/contracts.ts';
import type { Cell, Dataset, Representation } from '../data/content.ts';
import type { Parameters } from '../data/parameters.ts';
import { addScaled, clamp, lerp, monotoneCurve, quaternionFromBasis, scale, smoothstep, wrapDegrees } from './math.ts';
import { groundAxes, polarPoint, toPolar, type LocalFrame } from './frames.ts';
import type { ProfilePoint } from './mesh.ts';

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
    degree: n('sol.degre_longitude'), groundAltitude: n('plateforme.altitude_sol'), tileRadius: n('plateforme.largeur') / 2, draught: n('plateforme.tirant_eau'),
    reliefHeight: n('relief.hauteur'), reliefHalf: n('relief.largeur_base') / 2, crestHalf: n('relief.longueur_crete') / 2, borderWidth: n('bordure.largeur'),
  };
}
export type Size = ReturnType<typeof readSize>;

export function createGeometry(data: Dataset, parameters: Parameters) {
  const settings = data.content.representation.model, size = readSize(parameters, settings);
  const cellsById = new Map(data.cells.map((c) => [c.id, c]));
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
  /** Altitude d'un relief au-dessus de l'océan. s : distance à la crête, mètres de la carte, positive vers l'est. */
  function reliefAltitude(s: number, x: number): number {
    const t = Math.min(1 - Math.abs(s) / size.reliefHalf, (size.halfLength - Math.abs(x)) / (size.halfLength - size.crestHalf), 1);
    if (t <= 0) return size.groundAltitude;
    // Flancs en terrasses : paliers adoucis, mêlés à la pente moyenne.
    const step = t * settings.reliefTerraces, base = Math.floor(step);
    const terraced = lerp(t, (base + smoothstep(0.45, 0.95, step - base)) / settings.reliefTerraces, 0.7);
    return lerp(size.groundAltitude, size.reliefHeight, clamp(terraced, 0, 1));
  }
  const tiles = data.cells.filter((c) => c.tile);
  /** Case dont la plate-forme porte ce point, ou null s'il est au-dessus de l'eau ou d'un relief. */
  function tileAt(lon: number, x: number): Cell | null {
    for (const c of tiles) {
      const north = Math.abs(x - c.x), limit = size.tileRadius * c.scale;
      if (north > limit) continue;
      const eastward = Math.abs(wrapDegrees(lon - c.lon)) * size.degree;
      if (Math.max(north * 2 / Math.sqrt(3), eastward + north / Math.sqrt(3)) < limit) return c;
    }
    return null;
  }
  /** Altitude au-dessus de l'océan de ce qui porte en ce point : relief, plate-forme, bordure, ou 0 sur l'eau. */
  function terrainAltitude(lon: number, x: number): number {
    for (const center of reliefLongitudes) {
      const s = wrapDegrees(lon - center) * size.degree;
      if (Math.abs(s) < size.reliefHalf) return reliefAltitude(s, x);
    }
    return Math.abs(x) > size.halfLength - size.borderWidth || tileAt(lon, x) ? size.groundAltitude : 0;
  }
  /** Longitudes libres entre les bases des reliefs, d'ouest en est. */
  const arcsBetweenReliefs: readonly Arc[] = (() => {
    const margin = size.reliefHalf / size.degree, lons = [...reliefLongitudes].sort((a, b) => a - b);
    return lons.map((lon, k) => ({ from: lon + margin, to: (k + 1 < lons.length ? lons[k + 1] : lons[0] + 360) - margin }));
  })();
  /** Décalage vers l'est, en degrés, des objets lus sur la carte, selon leur compartiment. */
  const mapShift = (() => {
    const shifts = new Map(parameters.list<readonly [string, number]>('plateforme.pavage_decalage'));
    const blocks = [['chaud et humide', 'compartiment_climatique.chaud_humide'], ['tempéré et froid', 'compartiment_climatique.tempere'], ['chaud et sec', 'compartiment_climatique.chaud_sec']]
      .map(([label, id]) => { const [from, to] = parameters.list<number>(id); return { from, to, shift: shifts.get(label) ?? 0 }; });
    return (lon: number): number => blocks.find((b) => [0, 360, -360].some((turn) => lon + turn >= b.from && lon + turn < b.to))?.shift ?? 0;
  })();

  return {
    parameters, settings, size, cells: data.cells, cell, surfacePoint, toSurface, surfaceFrame, cellLongitude, cellPoint,
    capOuter, capAir, capOuterAt, capAirAt, sourceRadius, mastRadius, reliefLongitudes, reliefAltitude, tileAt, terrainAltitude, arcsBetweenReliefs, mapShift,
  };
}
export type Geometry = ReturnType<typeof createGeometry>;

export const frameQuaternion = (f: LocalFrame): Quat => quaternionFromBasis(f.X, f.Y, f.Z);
