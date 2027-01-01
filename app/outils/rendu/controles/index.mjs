// Les contrôles de rendu, un fichier par groupe de pièces. Chacun donne `vues`, comparées d'un mode de rendu à l'autre, et
// `controler({ call, mode, fault })`, qui ouvre ce qu'il lui faut et appelle `report`. Ajouter un contrôle ne touche que le fichier de son groupe.
import * as boucliers from './boucliers.mjs';
import * as ciel from './ciel.mjs';
import * as corps from './corps.mjs';
import * as coupe from './coupe.mjs';
import * as habillage from './habillage.mjs';
import * as liaisons from './liaisons.mjs';
import * as mat from './mat.mjs';
import * as interieur from './monde-interieur.mjs';
import * as propulsion from './propulsion.mjs';
import * as socle from './socle.mjs';
import * as tons from './tons.mjs';

export const GROUPES = { 'monde-interieur': interieur, corps, coupe, propulsion, mat, boucliers, liaisons, ciel, socle, tons, habillage };
