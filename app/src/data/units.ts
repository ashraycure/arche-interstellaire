// Unités et conversion vers le SI. Table portée de outils/documentation/valider_registres.py (UNITS) : garder les deux d'accord.
// Les unités de la dernière ligne ne servent qu'aux calques et au simulateur (briefs/2.2-calques-et-modeles.md).

const YEAR = 365.25 * 86400;

/** Facteur qui fait passer une valeur de l'unité au SI. Un degré Celsius se convertit à part, par un décalage. */
export const UNITS: Readonly<Record<string, number>> = {
  '': 1, '%': 0.01, 'ppm': 1e-6, '°': Math.PI / 180, 'rad': 1, 'tr/min': 2 * Math.PI / 60, 'rad/s': 1,
  'nm': 1e-9, 'µm': 1e-6, 'mm': 1e-3, 'cm': 1e-2, 'm': 1, 'km': 1e3, 'UA': 1.495978707e11, 'al': 9.4607304725808e15,
  'mm²': 1e-6, 'cm²': 1e-4, 'm²': 1, 'ha': 1e4, 'km²': 1e6, 'L': 1e-3, 'm³': 1, 'km³': 1e9,
  'µg': 1e-9, 'mg': 1e-6, 'g': 1e-3, 'kg': 1, 't': 1e3, 'kt': 1e6, 'Mt': 1e9, 'Gt': 1e12, 'Tt': 1e15,
  's': 1, 'min': 60, 'h': 3600, 'j': 86400, 'an': YEAR, 'Hz': 1, 'kHz': 1e3, 'MHz': 1e6, 'GHz': 1e9,
  'm/s': 1, 'km/h': 1 / 3.6, 'km/s': 1e3, 'c': 299792458, 'm/s²': 1, 'g0': 9.80665, 'km/s/an': 1e3 / YEAR,
  'N': 1, 'kN': 1e3, 'MN': 1e6, 'GN': 1e9, 'tf': 9806.65, 'Mtf': 9806.65e6, 'Pa': 1, 'hPa': 100, 'kPa': 1e3,
  'bar': 1e5, 'atm': 101325, 'MPa': 1e6, 'GPa': 1e9, 'J': 1, 'kJ': 1e3, 'MJ': 1e6, 'GJ': 1e9, 'TJ': 1e12,
  'PJ': 1e15, 'EJ': 1e18, 'ZJ': 1e21, 'YJ': 1e24, 'kWh': 3.6e6, 'eV': 1.602176634e-19, 'keV': 1.602176634e-16,
  'MeV': 1.602176634e-13, 'W': 1, 'kW': 1e3, 'MW': 1e6, 'GW': 1e9, 'TW': 1e12, 'PW': 1e15, 'EW': 1e18,
  'W/m²': 1, 'kW/m²': 1e3, 'MW/m²': 1e6, 'W/kg': 1, 'kW/kg': 1e3, 'K': 1, 'kg·m²': 1, '°C': 1, 'kg/m³': 1, 'kg/m²': 1,
  't/m²': 1e3, 'kg/s': 1, 't/s': 1e3, 'g/s': 1e-3, 'cm/j': 0.01 / 86400, 'mm/an': 1e-3 / YEAR, 'm/an': 1 / YEAR,
  't/an': 1e3 / YEAR, 'm³/s': 1, 'T': 1, 'V': 1, 'kV': 1e3, 'MV': 1e6, 'A': 1, 'hab': 1, 'hab/km²': 1e-6,
  'mm/s²': 1e-3, 't/m': 1e3, 'bit/s': 1, 'J/K': 1, 'mSv/an': 1e-3 / YEAR, 'neutrons/(m²·s)': 1,
};

const CELSIUS_OFFSET = 273.15;

/** Durée d'une année, en secondes : la même que la constante « an » des formules. */
export const SECONDS_PER_YEAR = YEAR;

export const isKnownUnit = (unit: string): boolean => Object.hasOwn(UNITS, unit);

function factor(unit: string): number {
  if (!isKnownUnit(unit)) throw new Error(`unité hors liste : ${unit}`);
  return UNITS[unit];
}

/** Valeur en SI d'une valeur exprimée dans l'unité donnée. */
export const toSI = (value: number, unit: string): number => (unit === '°C' ? value + CELSIUS_OFFSET : value * factor(unit));

/** Valeur dans l'unité donnée d'une valeur en SI. */
export const fromSI = (value: number, unit: string): number => (unit === '°C' ? value - CELSIUS_OFFSET : value / factor(unit));
