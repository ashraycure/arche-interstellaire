// État de l'arche : valeur à une date, complétion d'un état partiel, interpolation, rotation, et pièces qu'un changement touche.
import type { ArkState, Destination, Opening, Part, PartChange, StateSpec, StateVariable } from '../app/contracts.ts';
import type { Parameters } from '../data/parameters.ts';
import type { FlipTimeline } from '../data/content.ts';
import { SECONDS_PER_YEAR } from '../data/units.ts';
import { clamp, DEG, lerp, smoothstep, wrapDegrees } from './math.ts';
import type { Ice } from './ice.ts';

const NOON = 12;
/** Les quatre configurations du voyage (document 02) : début de A1, début de A2, vol libre, début du freinage. */
export type VoyageConfiguration = 'a1' | 'a2' | 'b' | 'a3';

export function createStates(p: Parameters, ice: Ice, timeline: FlipTimeline, defaultOpening: Opening) {
  const years = (id: string): number => p.number(id) / SECONDS_PER_YEAR;
  const voyage = (a1: string, a2: string, brakingStart: string, brakingLength: string, v1: string, v2: string) => {
    const endA1 = years(a1), endA2 = endA1 + years(a2), braking = years(brakingStart);
    return { endA1, endA2, braking, arrival: braking + years(brakingLength), speedA1: p.number(v1), speedMax: p.number(v2) };
  };
  /** Dates des phases, en années depuis le Départ ; vitesses en m/s. */
  const voyages: Readonly<Record<Destination, ReturnType<typeof voyage>>> = {
    epsilon_eridani: voyage('acceleration.duree_a1', 'acceleration.duree_a2', 'freinage.debut', 'freinage.duree', 'acceleration.vitesse_fin_a1', 'trajet.vitesse_pointe'),
    proxima: voyage('proxima.duree_a1', 'proxima.duree_a2', 'proxima.debut_freinage', 'proxima.duree_a3', 'proxima.vitesse_fin_a1', 'proxima.vitesse_pointe'),
  };
  const dry = p.number('arche.masse_finale'), afterA1 = p.number('bouclier_carburant.masse_fin_a1'), coasting = p.number('bouclier_carburant.masse_vol_libre');

  /** Masse de glace à une date : lois de bouclier_carburant.loi_usure. */
  function iceMass(date: number, destination: Destination): number {
    const v = voyages[destination];
    if (date <= 0) return ice.mass;
    if (date < v.endA1) return lerp(ice.mass, afterA1, date / v.endA1);
    if (date < v.endA2) {
      // Jet à la vitesse de l'arche : accélération constante, masse en raison inverse de la vitesse.
      const speed = lerp(v.speedA1, v.speedMax, (date - v.endA1) / (v.endA2 - v.endA1));
      return Math.max(coasting, (afterA1 + dry) * v.speedA1 / speed - dry);
    }
    return coasting * (1 - clamp((date - v.braking) / (v.arrival - v.braking), 0, 1));
  }

  /** État que la documentation fixe à cette date (années depuis le Départ). Les variables qui n'en dépendent pas ont leur valeur de départ. */
  function stateAt(date: number, destination: Destination = 'epsilon_eridani'): ArkState {
    const v = voyages[destination];
    return {
      date, destination,
      ice: 1 - iceMass(date, destination) / ice.mass,
      flip: smoothstep(v.braking - timeline.years, v.braking, date),
      engines: (date >= 0 && date < v.endA2) || (date >= v.braking && date < v.arrival) ? 1 : 0,
      nakedEye: 0, growth: 1, opening: { longitude: defaultOpening.longitude, width: 0 }, exploded: 0, hour: NOON, rotation: 0,
    };
  }

  /** Complète l'état partiel d'une étape : ce qu'elle fixe, et le reste d'après sa date (le Départ si elle n'en donne pas). */
  function resolveState(spec: StateSpec): ArkState {
    const base = stateAt(spec.date ?? 0, spec.destination ?? 'epsilon_eridani'), { opening, ...rest } = spec;
    return { ...base, ...rest, opening: { ...base.opening, ...opening } };
  }

  /** Une des quatre configurations, exactement aux cotes de la documentation : disques plats contre le corps, creux vide dès A2. */
  function voyageState(name: VoyageConfiguration, destination: Destination = 'epsilon_eridani'): ArkState {
    const v = voyages[destination];
    const consumed = (thicknessId: string): number => 1 - ice.discMass(p.number(thicknessId)) / ice.mass;
    switch (name) {
      case 'a1': return stateAt(0, destination);
      case 'a2': return { ...stateAt(v.endA1, destination), ice: consumed('bouclier_carburant.epaisseur_a2') };
      case 'b': return { ...stateAt(v.endA2, destination), ice: consumed('bouclier_carburant.epaisseur_vol_libre') };
      case 'a3': return { ...stateAt(v.braking, destination), ice: consumed('bouclier_carburant.epaisseur_vol_libre') };
    }
  }

  const degreesPerSecond = p.number('corps.vitesse_angulaire') / DEG;
  /** Fait tourner le corps pendant `seconds` secondes de temps réel, à sa vitesse. */
  const advanceRotation = (state: ArkState, seconds: number): ArkState => ({ ...state, rotation: state.rotation + degreesPerSecond * seconds });

  return { voyages, iceMass, stateAt, resolveState, voyageState, advanceRotation, degreesPerSecond };
}
export type States = ReturnType<typeof createStates>;

/** État intermédiaire, variable par variable. La destination change à mi-chemin ; un secteur fermé s'ouvre là où l'autre est ouvert. */
export function interpolateState(a: ArkState, b: ArkState, t: number): ArkState {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const from = a.opening.width > 0 || b.opening.width === 0 ? a.opening.longitude : b.opening.longitude;
  const to = b.opening.width > 0 ? b.opening.longitude : from;
  return {
    date: lerp(a.date, b.date, t), destination: t < 0.5 ? a.destination : b.destination,
    ice: lerp(a.ice, b.ice, t), flip: lerp(a.flip, b.flip, t), engines: lerp(a.engines, b.engines, t), nakedEye: lerp(a.nakedEye, b.nakedEye, t), growth: lerp(a.growth, b.growth, t),
    opening: { longitude: wrapDegrees(from + wrapDegrees(to - from) * t), width: lerp(a.opening.width, b.opening.width, t) },
    exploded: lerp(a.exploded, b.exploded, t), hour: lerp(a.hour, b.hour, t), rotation: lerp(a.rotation, b.rotation, t),
  };
}

const sameValue = (a: ArkState, b: ArkState, key: StateVariable): boolean =>
  (key === 'opening' ? a.opening.longitude === b.opening.longitude && a.opening.width === b.opening.width : a[key] === b[key]);

/** Pièces à reprendre en passant d'un état à l'autre, et ce qu'il faut y refaire. Sans état précédent : tout. */
export function partChanges(parts: readonly Part[], previous: ArkState | null, next: ArkState): PartChange[] {
  const touched = (keys: readonly StateVariable[]): boolean => !previous || keys.some((key) => !sameValue(previous, next, key));
  return parts.map((part) => ({
    part, shape: touched(part.dependsOn.shape), placement: touched(part.dependsOn.placement), material: touched(part.dependsOn.material),
  })).filter((c) => c.shape || c.placement || c.material);
}
