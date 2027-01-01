// Valeurs communes à tous les matériaux, tenues à jour une fois par image. Aucun programme de rendu ici.
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import type { Ark } from '../../model/index.ts';
import type { Opening } from '../../app/contracts.ts';

/** Fautes volontaires, pour prouver que les contrôles de rendu savent échouer (outils/controler-rendu.mjs --panne). */
export type Fault = 'corps' | 'profil' | 'air' | 'bourrelets' | 'secteur' | 'moteurs' | 'tons';

/** g(longitude) : somme de rampes, à partir de la valeur à la longitude 0. */
export interface Gain { readonly start: number; readonly ramps: readonly { readonly from: number; readonly slope: number; readonly rise: number }[] }

function gainRamps(table: readonly (readonly [number, number])[]): Gain {
  const ramps = [];
  for (let i = 0; i + 1 < table.length; i++) {
    const [a, va] = table[i], [b, vb] = table[i + 1];
    if (va !== vb) ramps.push({ from: a, slope: 1 / (b - a), rise: vb - va });
  }
  return { start: table[0][1], ramps };
}

export class SharedValues {
  /** (position - caméra), dans le référentiel fixe → repère du corps. Seule matrice dont la lumière, l'air et le secteur ont besoin. */
  readonly body = Matrix.Identity();
  /** Caméra dans le repère du corps. */
  readonly eye = new Vector3();
  /** Secteur ouvert : longitude de départ et largeur, en degrés. Largeur nulle : rien n'est écarté. */
  sectorFrom = 0;
  sectorWidth = 0;
  /** Moteurs, de 0 à 1. */
  engines = 0;
  /** Ombres, de 0 (aucune) à 1. */
  shadowStrength = 0;
  /** Angle vu par un pixel, en radians : épaisseur minimale des câbles. */
  pixelAngle = 0.001;
  airExtinction: number;
  airRadius: number;
  airHalfLength: number;
  readonly gain: Gain;
  private readonly fault: Fault | null;
  private readonly translation = Matrix.Identity();
  private readonly inverse = Matrix.Identity();

  constructor(ark: Ark, fault: Fault | null = null) {
    const { size } = ark.geometry, table = ark.light.gainTable;
    this.fault = fault;
    this.airExtinction = ark.light.settings.airExtinction;
    this.airRadius = size.seaRadius;
    this.airHalfLength = size.halfLength;
    this.gain = gainRamps(fault === 'profil' ? table.map(([lon, g]) => [lon, g * 0.97]) : table);
  }

  setAir(extinction: number, radius: number, halfLength: number): void {
    this.airExtinction = extinction * (this.fault === 'air' ? 1.1 : 1);
    this.airRadius = radius; this.airHalfLength = halfLength;
  }

  setOpening({ longitude, width }: Opening): void {
    this.sectorFrom = longitude - width / 2 + (this.fault === 'secteur' ? 0.3 : 0);
    this.sectorWidth = width;
  }

  setEngines(value: number): void { this.engines = this.fault === 'moteurs' ? value * 0.9 : value; }

  /** À appeler quand la caméra ou le corps a bougé. Tout est calculé en double précision ; seul le résultat part en simple. */
  place(eye: Vector3, bodyMatrix: Matrix): void {
    if (this.fault === 'corps') Matrix.IdentityToRef(this.inverse); else bodyMatrix.invertToRef(this.inverse);
    Matrix.TranslationToRef(eye.x, eye.y, eye.z, this.translation);
    this.translation.multiplyToRef(this.inverse, this.body);
    this.body.getTranslationToRef(this.eye);
  }
}
