# Application

L'arche en 3D dans le navigateur, calculée depuis `docs/arche/`. Conception d'ensemble : `docs/projet/architecture.md`.

État : maquette jouable. Toute l'arche à ses cotes, en formes simples ; un parcours guidé de treize étapes, vingt et un lieux, le vol libre, les fiches ; les quatre configurations du voyage. Le rendu se fait en WebGPU, en WebGL 2 si le navigateur ne l'a pas.

## Lancer

Sous Windows, double-cliquer sur `lancer.cmd`, à la racine du dépôt : un menu propose de voir l'arche, d'essayer la version à publier, de mesurer la machine, de contrôler, de capturer le parcours. Il installe les dépendances au premier lancement. `lancer.cmd 4` fait le choix 4 sans passer par le menu ; `--sans-ouvrir` n'ouvre pas le navigateur. Le menu est `outils/lancer.mjs` ; sur un autre système : `node app/outils/lancer.mjs`.

Les commandes qu'il lance sont celles du tableau ci-dessous.

## Commandes

Node 22.18 ou plus récent. Dans ce dossier :

| Commande | Effet |
|---|---|
| `npm ci` | installe les dépendances, aux versions figées |
| `npm start` | comme le choix 1 du menu : sert l'application et ouvre le navigateur |
| `npm run dev` | sert l'application ; se recharge quand un paramètre ou un contenu change |
| `npm run build` | construit le site dans `dist/` |
| `npm run compiler` | valide la documentation et le contenu, et écrit `genere/` |
| `npm test` | compile, vérifie les types, puis passe tous les contrôles, sans navigateur |
| `npm run capturer` | une image par étape du parcours, dans `captures/` (après `npm run build` ; options en tête de `outils/capturer.mjs`) |
| `npm run mesurer` | rejoue le parcours et compare la fluidité au budget, sans fenêtre (après `npm run build`, machine au repos) |
| `npm run controler-rendu` | compare l'image aux formules de référence, dans les deux modes de rendu, sans fenêtre (voir « Contrôler le rendu ») |
| `npx vitest run tests/cotes.test.ts` | un seul fichier de contrôles, sur les données déjà compilées |

La compilation dit ce qui ne va pas, fichier et champ, et n'écrit rien tant qu'il reste une erreur. Après un changement de cote, elle avertit de ce qui redit l'ancienne valeur (contrôles des calques et du simulateur, `liaisons.yaml`) sans s'arrêter ; `npm test` exige que tout soit remis d'accord.

## Où modifier quoi

| Pour changer… | Fichier |
|---|---|
| une dimension de l'arche | `docs/arche/parametres/<domaine>.yaml`, avec sa source |
| le nom ou la phrase de présentation d'un élément | `contenu/elements/` |
| une étape du parcours guidé, son texte, sa vue | `contenu/parcours/`, un fichier par chapitre |
| un point d'intérêt | `contenu/points/` |
| un texte de l'interface | `contenu/interface/fr.yaml` et `en.yaml`, mêmes clés |
| un calque, un modèle du simulateur | `contenu/calques/`, `contenu/simulateur/` : voir leur `LISEZMOI.md` |
| une couleur, une matière | `contenu/representation/matieres.yaml` |
| la finesse des formes, les niveaux de qualité | `contenu/representation/finesse.yaml`, `qualite.yaml` |
| la lumière du dedans et du dehors, l'exposition, le voile d'air, le fond d'étoiles | `contenu/representation/lumiere.yaml` |
| un choix de dessin (jeu entre pièces, silhouette, ville) | `contenu/representation/maquette.yaml` |
| le rythme du passage de la corolle à la proue | `contenu/representation/bascule.yaml` |
| ce qui suit quand le corps change de taille | `contenu/representation/liaisons.yaml` |
| pourquoi un élément n'est pas montré | `contenu/representation/couverture.yaml` |

Rien de ce qui est dans `contenu/representation/` n'est une donnée de l'auteur de l'arche.

## Écrire une vue

Une vue est une `position`, une `cible`, un `haut`, un `champ` vertical en degrés et un `referentiel`.

- **Un point** se donne de quatre façons :
  - `{polaire: [x, r, longitude]}`, dans le référentiel de la vue ;
  - `{sol: [longitude, x, altitude]}`, altitude au-dessus de l'océan ;
  - `{case: CH-06-04, ecart: [est, nord, altitude]}`, altitude au-dessus du sol de la plate-forme ;
  - `{point: bord_petale, decalage: [a, b, c]}`, un point que le modèle calcule et qui suit l'état.
- **`haut`** : `axe` (l'axe de l'arche reste horizontal), `interieur` (vers l'axe : debout sur le sol), `exterieur` (l'inverse).
- **`referentiel`** : `corps` tourne avec le monde intérieur ; `fixe` regarde le corps tourner.

Points nommés et sens du `decalage` :

| Points | a, b, c |
|---|---|
| `centre_corps`, `palier`, `pointe_poupe`, `pointe_proue`, `sphere_metaux`, `centre_masse`, `bord_jupe`, `bord_cone`, `face_glace`, `bord_glace` (fixes) ; `coque`, `bord_avant`, `bord_arriere`, `fond_avant`, `fond_arriere`, `col_avant`, `col_arriere`, `moyeu`, `soleil_interieur` (du corps) | vers la proue ; en s'éloignant de l'axe ; autour de l'axe. Pris à la longitude 90° est |
| `attache_petale`, `milieu_petale`, `bord_petale` | en travers du pétale ; vers son grand bord ; du côté des moteurs |
| `silhouette`, `ville`, `tente_froide`, `relief_1` à `relief_3` | est ; haut ; sud |

**État d'une étape** (`etat`) : `date` en années depuis le Départ fixe la glace, la corolle et les moteurs d'après la documentation ; `glace`, `bascule`, `moteurs` (de 0 à 1), `ouverture: {longitude, largeur}` et `rotation` les fixent à la main. `croissance`, `eclate` et `heure` sont acceptés, sans effet pour l'instant.

**Transition** (`transition`) : elle mène à l'étape depuis la précédente. `duree` en secondes ; `passage`, des points de passage facultatifs. La caméra évite d'elle-même les obstacles et ouvre la coque le temps de la traverser : `direct` et `tour` ne diffèrent que par l'intention, `axe` passe par le tunnel central. Dehors, garder des longitudes positives : la corolle est alors à gauche et la proue à droite, comme sur les plans de l'auteur ; du côté négatif, l'image se retourne.

Pour juger un cadrage ou l'interface sans attendre le rendu : `npm run dev`, puis `/dev-parcours.html` (afficheur factice) ou `/dev-parcours.html?esquisse=1` (esquisse en couleurs à plat).

## Essayer et mesurer

Dans l'adresse de la page :

| Paramètre | Effet |
|---|---|
| `?rendu=webgpu` ou `webgl2` | impose le mode de rendu, sans repli |
| `?qualite=bas`, `moyen` ou `haut` | tient ce niveau ; sinon l'application mesure quelques dizaines d'images au premier lancement et choisit |
| `?banc=1` | rejoue le parcours entier et affiche un résultat court à recopier, pour mesurer n'importe quelle machine |
| `#coque` | ouvre le parcours à cette étape |

## Contrôler le rendu

`npm run controler-rendu` ouvre un navigateur sans fenêtre et lit l'écran : éclairement (corps arrêté et tourné), ombre, voile d'air, secteur ouvert, bourrelets, moteurs, blanc de référence, courbe de tons, égalité des deux modes, console sans erreur. Il sort en erreur si un écart dépasse sa limite. `-- --panne corps` (ou `profil`, `air`, `bourrelets`, `secteur`, `moteurs`, `tons`) introduit une faute volontaire : le contrôle concerné doit alors échouer.

Pour regarder le rendu sans parcours ni interface : `npm run dev`, puis `/dev-rendu.html?vue=corolle` (vues dans `src/render/dev/views.ts`). `node outils/vues-rendu.mjs --dossier <dossier>` les capture toutes, avec leurs comptes.

Règles des matériaux (`src/render/materials/`) : tout calcul s'écrit une fois, en nœuds, avec les fonctions de `graph.ts` ; ce qui ne varie que d'une pièce à l'autre (couleur, rugosité, métal, émission) passe par les exemplaires et n'ajoute pas de matériau ; un calcul nouveau a son contrôle chiffré.

## Arborescence

```
contenu/      écrit à la main, champs en français
genere/       produit par la compilation, non versionné ; couverture.json dit quels éléments sont montrés, et par quoi
outils/       compiler-donnees.mjs et ses modules (compilation/) ; controler-rendu, vues-rendu, capturer, mesurer ; navigateur et serveur
src/data/     paramètres en SI, évaluateur de formules, types du contenu. Entrée : index.ts
src/model/    l'arche : repères, état, pièces, points, obstacles, lumière de référence. Entrée : index.ts
src/app/      contracts.ts (types partagés), fake-viewer.ts (afficheur factice)
src/tour/     parcours guidé : trajets, transitions, séquence rejouable, navigation. Logique pure. Entrée : index.ts
src/flight/   vol libre : pilotage (logique pure) et commandes. Entrée : index.ts
src/render/   Babylon.js : moteur, passes, matériaux, pièces, désignation, qualité ; dev/ (page de développement). Entrée : index.ts
src/ui/       interface visiteur : textes, frise, fiches, lieux, style. Entrée : index.ts
src/app/      aussi : experience.ts (relie tout à un afficheur), hooks.ts (crochets window.__arche), bench.ts (?banc=1), dev/ (page de développement)
src/main.ts   assemblage
tests/        contrôles sous node
```

`src/data/`, `src/model/` et `src/tour/` n'importent jamais le moteur de rendu : un contrôle le vérifie.

## Se servir du modèle

```ts
import { loadDataset } from './data/index.ts';
import { createArk, partChanges } from './model/index.ts';

const ark = createArk(await loadDataset());
let state = ark.resolveState(step.state);              // état complet d'une étape
const pose = ark.resolveView(step.view, state);        // caméra, dans le référentiel de la vue
for (const change of partChanges(ark.parts, null, state)) {
  // change.shape : refaire le maillage ; change.placement : les matrices ; change.material : les réglages de matière
  const { mesh } = change.part.shape(state, 'haut')[0], instances = change.part.placement(state);
}
state = ark.advanceRotation(state, seconds);           // le corps tourne : seul le nœud du corps est concerné
const wider = ark.withParameters({ 'corps.rayon': 5400 });   // une autre arche, tout ce qui en dépend recalculé
```
