// Valeurs communes à tous les matériaux, tenues à jour une fois par image. Aucun programme de rendu ici.
import { Matrix, Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import type { Ark } from '../../model/index.ts';
import type { Opening, Vec3 } from '../../app/contracts.ts';
import type { OutsideLight } from './exterior-light.ts';

/** Fautes volontaires, pour prouver que les contrôles de rendu savent échouer (outils/controler-rendu.mjs --panne). Un motif peut avoir la sienne, à son nom. */
export type Fault = 'corps' | 'profil' | 'air' | 'secteur' | 'moteurs' | 'cables' | 'voiles' | 'cadrage' | 'decoupe' | 'couture' | 'avant' | 'tons' | 'portee' | 'fondu' | 'suiveuse' | 'etoiles' | 'ombre-soleil' | 'lueur' | (string & {});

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
  /** Caméra dans le référentiel fixe. */
  readonly fixedEye = new Vector3();
  /** Lumière du dehors et ciel ; null dans les contrôles de rendu qui n'en veulent pas. */
  outside: OutsideLight | null = null;
  /** Secteur ouvert : longitude de départ et largeur, en degrés. Largeur nulle : rien n'est écarté. */
  sectorFrom = 0;
  sectorWidth = 0;
  /** Moteurs, de 0 à 1. */
  engines = 0;
  /** Ombres, de 0 (aucune) à 1. */
  shadowStrength = 0;
  /** Angle vu par un pixel, en radians : épaisseur minimale des câbles. */
  pixelAngle = 0.001;
  /** Mise en avant limitée aux alentours d'un point : lui, compté depuis la caméra dans les axes fixes, et le rayon (m). */
  readonly spot = new Vector3();
  spotReach = Infinity;
  /** Force de la mise en avant : 1, sauf faute volontaire. */
  get markStrength(): number { return this.fault === 'avant' ? 0.7 : 1; }
  /** Correction de l'obliquité d'une toile : 1, sauf faute volontaire. */
  get filmTilt(): number { return this.fault === 'voiles' ? 0.7 : 1; }
  /** Part de la portée où une pièce commence à se fondre, et erreur sur cette portée : 1, sauf faute volontaire. */
  readonly fadeFrom: number;
  get fadeReach(): number { return this.fault === 'fondu' ? 1.1 : 1; }
  get cablePixel(): number { return this.fault === 'cables' ? this.pixelAngle * 1.3 : this.pixelAngle; }
  /** Extinction de l'air, par mètre : rouge, vert, bleu. */
  readonly airExtinction = new Vector3();
  airRadius: number;
  airHalfLength: number;
  readonly gain: Gain;
  private readonly fault: Fault | null;
  private readonly translation = Matrix.Identity();
  private readonly inverse = Matrix.Identity();

  constructor(ark: Ark, fault: Fault | null = null) {
    const { size } = ark.geometry, table = ark.light.gainTable;
    this.fault = fault;
    this.fadeFrom = ark.data.content.representation.details.fadeFrom;
    this.airExtinction.set(...ark.light.settings.airExtinction);
    this.airRadius = size.seaRadius;
    this.airHalfLength = size.halfLength;
    this.gain = gainRamps(fault === 'profil' ? table.map(([lon, g]) => [lon, g * 0.97]) : table);
  }

  setAir([red, green, blue]: Vec3, radius: number, halfLength: number): void {
    this.airExtinction.set(red, green, blue).scaleInPlace(this.fault === 'air' ? 1.1 : 1);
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
    this.fixedEye.copyFrom(eye);
    Matrix.TranslationToRef(eye.x, eye.y, eye.z, this.translation);
    this.translation.multiplyToRef(this.inverse, this.body);
    this.body.getTranslationToRef(this.eye);
  }
}
