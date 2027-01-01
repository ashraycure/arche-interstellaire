// Le ciel vu de l'arche : où elle est à une date, d'où lui vient la lumière du Soleil, et chaque étoile telle qu'elle paraît alors. Référence
// des calculs de render/stars.ts. Distances en années-lumière, éclairements en lux, luminances en cd/m², directions dans le référentiel fixe.
// Trajet rectiligne, étoiles immobiles, comme dans `ciel.constellations`. Étoiles : contenu/etoiles/, groupe « ciel ».
import type { Destination, Vec3 } from '../app/contracts.ts';
import type { OutsideSettings } from '../data/content.ts';
import type { Parameters } from '../data/parameters.ts';
import { CONSTANTS } from '../data/formula.ts';
import { UNITS } from '../data/units.ts';
import { addScaled, clamp, cross, DEG, dot, length, normalize, rotateAround, scale, sub } from './math.ts';
import type { States } from './state.ts';

const LIGHT_YEAR = UNITS['al'], AU = UNITS['UA'] / LIGHT_YEAR;
/** Dix parsecs, en années-lumière : d'où se comptent les magnitudes absolues. Un parsec vaut 648 000 / π unités astronomiques. */
const TEN_PARSECS = 10 * 648000 / Math.PI * AU;
/** Éloignement donné à une étoile dont la distance est inconnue : elle ne bouge pas. */
const FAR = 1e5;
/** Couleur d'une étoile sans indice connu : celle du Soleil. */
const SUN_COLOR_INDEX = 0.656;
/** Écart de direction (°), et écart relatif de distance, sous lesquels une étoile du catalogue est celle dont parle la documentation. */
const SAME_STAR = 0.1;

type StarRow = readonly [name: string, rightAscension: number, declination: number, distance: number, absolute: number];
/** Étoile visée par chaque voyage : son nom dans `ciel.etoiles`, et le paramètre qui donne sa distance. */
const TARGETS: Readonly<Record<Destination, readonly [name: string, distance: string]>> = {
  epsilon_eridani: ['Epsilon Eridani', 'trajet.distance'], proxima: ['Proxima du Centaure', 'proxima.distance'],
};

/** Étoile dans les axes de l'arche : place depuis le Soleil, flux (éclairement qu'elle donnerait à une année-lumière), couleur de luminance 1. */
export interface Star { readonly position: Vec3; readonly flux: number; readonly color: Vec3 }
/** Ligne du catalogue, telle qu'écrite. */
export interface CatalogueStar { readonly id: number; readonly rightAscension: number; readonly declination: number; readonly distance: number | null; readonly magnitude: number; readonly colorIndex: number | null }

export function parseCatalogue(text: string): CatalogueStar[] {
  const stars: CatalogueStar[] = [], lines = text.split('\n');
  for (let k = 1; k < lines.length; k++) {
    if (!lines[k]) continue;
    const [id, ra, dec, distance, magnitude, color] = lines[k].split(',');
    stars.push({ id: Number(id), rightAscension: Number(ra), declination: Number(dec), distance: distance ? Number(distance) : null, magnitude: Number(magnitude), colorIndex: color?.trim() ? Number(color) : null });
  }
  return stars;
}

/** Direction équatoriale : x vers le point vernal, z vers le pôle nord céleste. */
export const equatorial = (rightAscension: number, declination: number): Vec3 => {
  const a = rightAscension * DEG, d = declination * DEG;
  return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
};
/** Température (K) d'après l'indice de couleur B-V : formule de Ballesteros (2012). */
export const starTemperature = (bv: number): number => 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));

/** Luminance énergétique d'un corps noir, W/(m²·sr) par mètre de longueur d'onde. */
function planck(wavelength: number, temperature: number): number {
  const h = 6.62607015e-34, k = 1.380649e-23, { c } = CONSTANTS;
  return 2 * h * c * c / wavelength ** 5 / Math.expm1(h * c / (wavelength * k * temperature));
}
/** Luminance (cd/m²) d'un corps noir. Sensibilité de l'œil en plein jour : approximation usuelle, une gaussienne centrée sur 559 nm. */
export function blackbodyLuminance(temperature: number): number {
  const from = 380e-9, to = 780e-9, step = 5e-9;
  let sum = 0;
  for (let w = from; w <= to; w += step) sum += planck(w, temperature) * 1.019 * Math.exp(-285.4 * (w * 1e6 - 0.559) ** 2) * step;
  return 683 * sum;
}
const LUMINANCE: Vec3 = [0.2126, 0.7152, 0.0722];
/** Couleur d'un corps noir, en RVB linéaire de luminance 1 ; blanche à 6500 K. Lue aux longueurs d'onde des trois couleurs de l'écran. */
export function blackbodyColor(temperature: number): Vec3 {
  const color = [611e-9, 549e-9, 465e-9].map((w) => planck(w, temperature) / planck(w, 6500)) as unknown as Vec3;
  return scale(color, 1 / dot(color, LUMINANCE));
}

export function createSky(p: Parameters, { voyages }: Pick<States, 'voyages'>, settings: OutsideSettings) {
  const rows = p.list<StarRow>('ciel.etoiles'), row = (name: string): StarRow => { const found = rows.find((r) => r[0] === name); if (!found) throw new Error(`étoile absente de ciel.etoiles : ${name}`); return found; };
  const sunMagnitude = row('Soleil')[4], start = p.number('chantier.distance_soleil') / LIGHT_YEAR, arrival = settings.arrivalDistance * AU;
  /** Flux du Soleil, d'où se déduit celui de toute étoile par la différence des magnitudes absolues. */
  const sunFlux = settings.sunIlluminance * AU * AU;
  const fluxOf = (absolute: number): number => sunFlux * 10 ** ((sunMagnitude - absolute) / 2.5);
  /** Magnitude d'un astre qui donne cet éclairement, et l'inverse. */
  const magnitudeOf = (illuminance: number): number => sunMagnitude - 2.5 * Math.log10(illuminance * TEN_PARSECS ** 2 / sunFlux);
  const illuminanceOf = (magnitude: number): number => sunFlux / TEN_PARSECS ** 2 * 10 ** ((sunMagnitude - magnitude) / 2.5);

  // ─── Axes ─────────────────────────────────────────────────────────────────────────────────────────────────────
  const ecliptic = equatorial(...settings.eclipticPole);
  const routes = Object.fromEntries((Object.keys(TARGETS) as Destination[]).map((destination) => {
    const [name, distanceId] = TARGETS[destination], [, rightAscension, declination, , absolute] = row(name), X = equatorial(rightAscension, declination);
    // Le chantier tourne autour du Soleil dans le plan des planètes ; on part du point de l'orbite le plus proche de la route.
    const fromSun = scale(normalize(addScaled(X, ecliptic, -dot(X, ecliptic))), start), aside = normalize(addScaled(scale(fromSun, -1), X, dot(fromSun, X)));
    // X vers l'étoile visée. Le roulis met le Soleil du Départ, qui n'est pas tout à fait derrière, à la longitude demandée.
    const Y = rotateAround(aside, X, settings.sunLongitude * DEG - Math.PI), Z = cross(X, Y);
    const toArk = (v: Vec3): Vec3 => [dot(v, X), dot(v, Y), dot(v, Z)], site = toArk(fromSun);
    return [destination, { name, absolute, toArk, axes: [X, Y, Z] as const, site, distance: p.number(distanceId) / LIGHT_YEAR, leg: legs(destination) }];
  })) as Readonly<Record<Destination, { name: string; absolute: number; toArk: (v: Vec3) => Vec3; axes: readonly [Vec3, Vec3, Vec3]; site: Vec3; distance: number; leg: ReturnType<typeof legs> }>>;

  // ─── Mouvement ────────────────────────────────────────────────────────────────────────────────────────────────
  /**
   * Vitesse et chemin parcouru, d'après les lois du document 14 (acceleration.loi_a1) : vitesse d'éjection constante en A1 et en A3,
   * accélération constante en A2. Chemin ramené à la distance du voyage, dont la somme des phases s'écarte d'un demi pour cent.
   */
  function legs(destination: Destination) {
    const { endA1, endA2, braking, arrival: end, speedA1, speedMax } = voyages[destination], dry = p.number('arche.masse_finale');
    const departure = p.number('bouclier_carburant.masse') + dry, afterA1 = p.number('bouclier_carburant.masse_fin_a1') + dry, coasting = p.number('bouclier_carburant.masse_vol_libre') + dry;
    /** Fusée à débit constant : gain de vitesse et chemin après une part `s` de la poussée, qui dure `time`. */
    const burn = (from: number, to: number, gain: number, time: number) => {
      const exhaust = gain / Math.log(from / to), lost = 1 - to / from;
      return (s: number): { speed: number; path: number } => { const log = -Math.log1p(-lost * s); return { speed: exhaust * log, path: exhaust * time * (s + s * log - log / lost) }; };
    };
    const first = burn(departure, afterA1, speedA1, endA1), last = burn(coasting, dry, speedMax, end - braking);
    /** Vitesse en m/s, chemin en mètres par seconde × années. */
    function raw(date: number): { speed: number; path: number } {
      const t = clamp(date, 0, end);
      if (t <= endA1) return first(t / endA1);
      const atA1 = first(1).path, u = clamp((t - endA1) / (endA2 - endA1), 0, 1), gained = speedMax - speedA1;
      const toA2 = atA1 + (endA2 - endA1) * u * (speedA1 + gained * u / 2);
      if (t <= endA2) return { speed: speedA1 + gained * u, path: toA2 };
      if (t <= braking) return { speed: speedMax, path: toA2 + speedMax * (t - endA2) };
      const { speed, path } = last((t - braking) / (end - braking));
      return { speed: speedMax - speed, path: toA2 + speedMax * (t - endA2) - path };
    }
    return { raw, total: raw(end).path };
  }
  /** Chemin parcouru (al) et vitesse (part de celle de la lumière). */
  const travelled = (date: number, destination: Destination): number => {
    const { leg, distance } = routes[destination];
    return Math.min(distance - arrival, distance * leg.raw(date).path / leg.total);
  };
  const speedAt = (date: number, destination: Destination): number => routes[destination].leg.raw(date).speed / CONSTANTS['c'];
  /** Place de l'arche depuis le Soleil. */
  const arkPosition = (date: number, destination: Destination): Vec3 => { const { site } = routes[destination]; return [site[0] + travelled(date, destination), site[1], site[2]]; };

  /** Le Soleil vu de l'arche : vers lui, sa distance (al), l'éclairement qu'il donne face à lui. */
  function sunAt(date: number, destination: Destination): { direction: Vec3; distance: number; illuminance: number } {
    const p0 = arkPosition(date, destination), d = length(p0);
    return { direction: scale(p0, -1 / d), distance: d, illuminance: sunFlux / (d * d) };
  }

  // ─── Étoiles ──────────────────────────────────────────────────────────────────────────────────────────────────
  const close = Math.cos(SAME_STAR * DEG), documented = rows.filter((r) => r[3] > 0).map((r) => ({ name: r[0], toward: equatorial(r[1], r[2]), distance: r[3] }));
  /**
   * Le catalogue dans les axes d'un voyage. Le Soleil, qui y manque, vient en dernier. Les étoiles que cite la documentation sont à la distance
   * qu'elle donne : les deux sources diffèrent d'un demi pour cent, ce qui compte pour Alpha du Centaure vue de sa voisine Proxima. L'étoile
   * visée est exactement au bout de la route.
   */
  function starsFor(catalogue: readonly CatalogueStar[], destination: Destination): Star[] {
    const { toArk, name, site, distance, absolute } = routes[destination], stars: Star[] = [];
    for (const s of catalogue) {
      const toward = equatorial(s.rightAscension, s.declination), written = s.distance ?? FAR, listed = documented.find((d) => dot(toward, d.toward) > close && Math.abs(written / d.distance - 1) < SAME_STAR), away = listed?.distance ?? written, color = blackbodyColor(starTemperature(s.colorIndex ?? SUN_COLOR_INDEX));
      if (listed?.name === name) stars.push({ position: [site[0] + distance, site[1], site[2]], flux: fluxOf(absolute), color });
      else stars.push({ position: scale(toArk(toward), away), flux: illuminanceOf(s.magnitude) * away * away, color });
    }
    stars.push({ position: [0, 0, 0], flux: sunFlux, color: blackbodyColor(starTemperature(SUN_COLOR_INDEX)) });
    return stars;
  }
  /** Une étoile telle qu'on la voit : direction, aberration due à la vitesse comprise, et éclairement. */
  function appearance(star: Star, date: number, destination: Destination): { direction: Vec3; illuminance: number } {
    const offset = sub(star.position, arkPosition(date, destination)), d = length(offset), [x, y, z] = scale(offset, 1 / d);
    return { direction: normalize([x + speedAt(date, destination), y, z]), illuminance: star.flux / (d * d) };
  }
  /** Clarté moyenne (cd/m²) des étoiles trop faibles pour être au catalogue. */
  const faintLuminance = (catalogue: readonly CatalogueStar[]): number =>
    Math.max(0, settings.skyLuminance - catalogue.reduce((sum, s) => sum + illuminanceOf(s.magnitude), 0) / (4 * Math.PI));

  return { routes, travelled, speedAt, arkPosition, sunAt, starsFor, appearance, faintLuminance, magnitudeOf, illuminanceOf, astronomicalUnit: AU };
}
export type Sky = ReturnType<typeof createSky>;
