# Application

L'arche en 3D dans le navigateur, calculée depuis `docs/arche/`. Conception d'ensemble : `docs/projet/architecture.md`.

État : maquette jouable. Toute l'arche à ses cotes, en formes simples ; un parcours guidé de vingt et une étapes, 32 lieux, le vol libre, les fiches ; les quatre configurations du voyage. Le rendu se fait en WebGPU, en WebGL 2 si le navigateur ne l'a pas.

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
| `npm run balayage` | déplace une à une les valeurs que le modèle lit et dit ce qui ne suit pas ; compris dans `npm test` (voir « Balayer les valeurs ») |
| `npm run capturer` | une image par étape du parcours, dans `captures/` (après `npm run build` ; options en tête de `outils/capturer.mjs`) |
| `npm run mesurer` | rejoue le parcours et compare la fluidité au budget, sans fenêtre (après `npm run build`, machine au repos) |
| `node outils/mesurer-chargement.mjs` | temps jusqu'à la première image et où il passe, et contrôle de la barre de chargement (après `npm run build`) |
| `npm run controler-rendu` | compare l'image aux formules de référence, dans les deux modes de rendu, sans fenêtre (voir « Contrôler le rendu ») |
| `node outils/vues-rendu.mjs --dossier <dossier> --detail` | chaque pièce du dehors à 45 km, 5 km, 50 m et au contact, avec ses comptes (voir « Détailler une pièce ») |
| `npx vitest run tests/cotes.test.ts` | un seul fichier de contrôles, sur les données déjà compilées |

La compilation dit ce qui ne va pas, fichier et champ, et n'écrit rien tant qu'il reste une erreur. Après un changement de cote, elle avertit de ce qui redit l'ancienne valeur (contrôles des calques et du simulateur, `liaisons.yaml`) sans s'arrêter ; `npm test` exige que tout soit remis d'accord.

## Où modifier quoi

| Pour changer… | Fichier |
|---|---|
| une dimension de l'arche | `docs/arche/parametres/<domaine>.yaml`, avec sa source |
| le nom ou la phrase de présentation d'un élément | `contenu/elements/` |
| une étape du parcours guidé, son texte, sa vue | `contenu/parcours/`, un fichier par chapitre |
| un point d'intérêt | `contenu/points/` |
| les mots liés et les chiffres clés d'une étape | `contenu/parcours/` : `liens`, `chiffres` (voir « Habillage ») |
| le rythme de la lecture automatique, les vitesses d'animation | `contenu/lecture.yaml` |
| un texte de l'interface | `contenu/interface/fr.yaml` et `en.yaml`, mêmes clés |
| un calque, un modèle du simulateur | `contenu/calques/`, `contenu/simulateur/` : voir leur `LISEZMOI.md` |
| une couleur, une matière | `contenu/representation/matieres/`, un fichier par groupe de pièces ; format dans son `LISEZMOI.md` |
| un motif de matière (bourrelets, alvéoles…) | `src/render/materials/patterns/`, un fichier par motif |
| la distance où les détails apparaissent | `contenu/representation/details.yaml` |
| un nombre de dessin propre à un groupe de pièces | `contenu/representation/dessin/` ; format dans son `LISEZMOI.md` |
| la finesse des formes, les niveaux de qualité | `contenu/representation/finesse.yaml`, `qualite.yaml` |
| la lumière du dedans et du dehors, l'exposition, le voile d'air, l'éclat des étoiles | `contenu/representation/lumiere.yaml` |
| les étoiles | `contenu/etoiles/`, tiré d'un catalogue par `outils/ciel/` ; source et licence dans son `LISEZMOI.md` |
| un choix de dessin (jeu entre pièces, silhouette, ville) | `contenu/representation/maquette.yaml` |
| le rythme du passage de la corolle à la proue | `contenu/representation/bascule.yaml` |
| ce qui suit quand le corps change de taille | `contenu/representation/liaisons.yaml` |
| ce qui ne suit pas quand une valeur change, et pourquoi | `contenu/representation/ecarts.yaml` ; règles du contrôle : `balayage.yaml` |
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
| pris sur une pièce : `bloc_coupe`, `passerelle` (la personne en scaphandre), `bride` (du corps) ; `quai`, `station`, `emetteur`, `vaisseau_mat`, `telescope`, `parabole` (fixes) | de même, à la longitude de la pièce. « Autour » va vers les longitudes décroissantes |
| `attache_petale`, `milieu_petale`, `bord_petale` | en travers du pétale ; vers son grand bord ; du côté des moteurs |
| `silhouette`, `ville`, `tente_froide`, `relief_1` à `relief_3` | est ; haut ; sud |

**État d'une étape** (`etat`) : `date` en années depuis le Départ fixe la glace, la corolle et les moteurs d'après la documentation ; `glace`, `bascule`, `moteurs` (de 0 à 1), `ouverture: {longitude, largeur}` et `rotation` les fixent à la main. `oeil_nu: 1` montre le dehors comme un œil le verrait, au lieu de la lumière retenue par le projet (voir « La lumière du dehors ») ; `croissance`, `eclate` et `heure` sont acceptés, sans effet pour l'instant.

**Transition** (`transition`) : elle mène à l'étape depuis la précédente. `duree` en secondes ; `passage`, des points de passage facultatifs. La caméra évite d'elle-même les obstacles et ouvre la coque le temps de la traverser : `direct` et `tour` ne diffèrent que par l'intention, `axe` passe par le tunnel central. Dehors, garder des longitudes positives : la corolle est alors à gauche et la proue à droite, comme sur les plans de l'auteur ; du côté négatif, l'image se retourne.

**Ni vide, ni vertige.** En chemin, le regard garde l'arche ou l'un des deux sujets dans l'image, et rien ne défile trop vite : près d'une surface la caméra ralentit, ou prend d'abord du champ. `duree` est donc un souhait : si elle ne suffit pas, le trajet s'allonge, et un contrôle demande alors d'écrire une durée plus longue. Bornes : `FLOW` (`src/tour/path.ts`), `framing.ts`.

**Ce qui change se joue sous les yeux.** Quand la glace, la corolle ou les moteurs changent d'une étape à la suivante, la caméra arrive d'abord, puis le changement se joue, en six secondes. `changement: {debut, duree}` dans `transition` en décide autrement : `debut`, part du trajet faite quand il commence (0 : au départ ; 1, d'office : à l'arrivée) ; `duree`, ses secondes à lui, même après l'arrivée. Il vaut aussi pour `ouverture` et `oeil_nu`, qui sans lui changent pendant le trajet. Exemple : `transition: {duree: 9, trajet: tour, changement: {debut: 1, duree: 8}}`. La lecture automatique attend la fin du changement ; « Suivant » en plein changement l'achève pendant le trajet, sans retour en arrière ; un saut vers une autre étape que la suivante change tout pendant le trajet. Logique : `changeOf` (`src/tour/timeline.ts`).

Pour juger un cadrage ou l'interface sans attendre le rendu : `npm run dev`, puis `/dev-parcours.html` (afficheur factice) ou `/dev-parcours.html?esquisse=1` (esquisse en couleurs à plat).

## Commandes du visiteur

| Geste | Dans une vue du parcours ou un lieu | « Se déplacer » | « Piloter un vaisseau » |
|---|---|---|---|
| glisser, bouton gauche | dehors : tourner autour du sujet ; dans l'arche : regarder autour de soi | tourner la tête | regarder |
| glisser, bouton droit | déplacer la vue | aller de côté, monter, descendre | |
| glisser, bouton du milieu ou `Maj` | l'inverse | tourner la tête | |
| molette | s'approcher, s'éloigner | avancer, reculer | régler l'allure |
| flèches | changer d'étape | avancer, reculer, tourner | regarder |
| `Maj`, `Ctrl`, `Ctrl` + `Maj` et flèches | comme les boutons gauche, droit et du milieu | | |
| `+`, `-` | s'approcher, s'éloigner | avancer, reculer | |
| double clic, `R`, bouton « Revenir au cadrage » | revenir au cadrage de la vue | | |
| clic sans glisser | ouvrir la fiche de l'élément | de même | de même |
| `Espace` | lecture, pause | | monter |
| `Échap` | fermer ce qui est ouvert, sinon revenir au parcours | de même | de même |

Le rappel de ces gestes s'affiche au survol de la petite souris, en bas à droite de l'image.

Partout : `V` se déplacer, `L` lieux, `I` à propos, `E` étiquettes, `H` vue dégagée, `P` panneau, `F` plein écran.

La caméra ne traverse aucun obstacle que le modèle connaît : elle freine à son approche, s'arrête à distance de garde, et repart dès qu'un geste l'en éloigne (`src/tour/room.ts`). Les gestes sont sans effet pendant un trajet, mais pas pendant le changement qui se joue après l'arrivée. **Le seul bouton gauche montre tout** : dans l'arche il tourne la tête, dans toutes les directions ; dehors il fait le tour du sujet, et si une paroi arrête la caméra, le même geste continue en tournant la tête, du même côté. Partout, l'image suit la main. Après avoir tourné la tête, on tourne autour de ce qu'on a devant soi, et l'on s'en approche. L'étape suivante part de la pose où l'on est. Réglages : `src/tour/orbit.ts` (bornes), `src/app/view-controls.ts` (sensibilité), `src/flight/flight.ts` (élans de « Se déplacer »).

**Lecture automatique.** En marche à l'ouverture, sauf réglage contraire ou si le visiteur ou son système demande moins d'animations. L'attente sur une étape compte à partir de l'arrivée de la caméra, et de la fin du changement qu'elle montre : temps de lecture du titre et du texte dans la langue affichée, au rythme choisi, plus une marge (`contenu/lecture.yaml`). Poser le pointeur sur le texte suspend le compte. Déplacer la caméra, ouvrir un menu ou une fiche, revenir en arrière, choisir un passage ou un lieu, entrer en vol libre, cacher l'onglet mettent en pause ; seuls « Lecture » et « Suivant » la relancent. « Pause » arrête aussi le trajet en cours. Logique : `src/tour/autoplay.ts`. Le parcours rejoué par les outils (`?banc=1`, `capturer`, `mesurer`) n'en dépend pas.

**Réglages.** Langue, vitesse des animations (à partir du trajet suivant ; le corps tourne toujours à sa vitesse réelle), rythme de lecture, lecture automatique, qualité, moins d'animations : gardés d'une visite à l'autre, comme le panneau replié et les étiquettes.

## Habillage

Tout ce qui n'est pas l'image 3D : `src/ui/`. Forme et couleurs arrêtées : `docs/projet/briefs/2.3bis-habillage.md`.

- **« En savoir plus »** ouvre le détail de l'étape : son champ `detail` (`fr`, `en`, paragraphes séparés par une ligne vide), ses chiffres, ses sources. Rien dans `detail` qui ne soit dans `docs/arche/` ; ce que le projet a choisi y est dit tel. Les sources viennent de `genere/sources.json`, en liens, sans jamais montrer d'identifiant.
- **Survoler un mot lié** montre toujours quelque chose : l'étiquette sur la pièce, en pointillé si une autre la cache, ou une marque au bord de l'écran si elle est hors champ.
- **Désigner une pièce.** Un contour fin et un nom près du pointeur ; jamais d'aplat. On désigne l'exemplaire sous le pointeur (un pétale, une plate-forme, un hauban), avec tout ce qui porte son nom ; un mot du texte, lui, entoure tout l'élément. Une petite pièce se désigne à quelques pixels près et passe avant la grande qui est derrière. D'un élément filiforme ou répété (passerelles, haubans, cabines), on n'entoure qu'un tronçon, autour du pointeur, ou là où il se voit de plus près s'il est cité par le texte ou par une fiche ; son étiquette y est. Un fond ne s'annonce pas au survol, mais un clic l'ouvre : `survol: {de, a}` d'un élément (`contenu/elements/`) donne les distances, en mètres, entre lesquelles le survol le désigne. `{a: 0}` : jamais (l'océan) ; `{a: 700}` : de près seulement (une plate-forme) ; `{de: 1500}` : de loin seulement (la coque). Logique : `src/render/picking.ts`.
- **Mots liés et chiffres clés** d'une étape se déclarent dans `contenu/parcours/`. `liens` : `{element, fr, en}`, chaque expression se trouvant une fois, telle quelle, dans le texte de sa langue. `chiffres`, trois au plus : `{parametre, nom: {fr, en}}`, avec au besoin `facteur`, `unite`, `precision` (chiffres significatifs, 3 d'office) et `sans_unite: true` quand le nom dit l'unité ; sans paramètre dans la documentation, `{valeur: {fr, en}, nom: {fr, en}}`. La compilation vérifie tout cela.
- **Marges.** L'habillage dit au rendu quelle place il prend (`setInsets`), et la fait glisser (`insets.ts`) ; les cotes se lisent dans `style.css` (`--panel`, `--strip`, `--bar`…). Le banc et `capturer --sans-interface` dessinent sans marge.
- **Étiquettes et fiche** suivent les pièces d'après `anchors`, par transformation, sans mise en page à chaque image. Les étiquettes ne se couvrent jamais, ni leurs traits, ni la fiche : quand la place manque, l'élément de l'étape garde la sienne, puis les mots liés dans l'ordre du texte (`arrange`, `src/ui/labels.ts`).
- **Polices et icônes** embarquées, sous licence libre : `src/ui/polices/`, `src/ui/icons.ts`, textes dans `public/licences.txt`. Rien ne se charge depuis un autre site.

## Essayer et mesurer

Dans l'adresse de la page :

| Paramètre | Effet |
|---|---|
| `?rendu=webgpu` ou `webgl2` | impose le mode de rendu, sans repli |
| `?qualite=bas`, `moyen` ou `haut` | tient ce niveau ; sinon l'application mesure quelques dizaines d'images au premier lancement et choisit |
| `?banc=1` | rejoue le parcours entier et affiche un résultat court à recopier, pour mesurer n'importe quelle machine |
| `#coque` | ouvre le parcours à cette étape |

`npm run mesurer` relève aussi ce qui occupe le processeur en dehors de son navigateur. Un passage où cette charge dépasse 15 % de la machine en moyenne, ou 50 % pendant une seconde, est dit pollué et refait, deux fois au plus (`--reprises`) ; il reste dans les résultats, à part. Chaque passage détaille ses cinq images les plus longues : travail de la page, navigateur, attente de la carte. `--de 10 --a 14` ne joue qu'un tronçon, en secondes : à préférer pour chercher une cause. `--verrou <fichier>` tient un fichier présent pendant les passages, pour que d'autres programmes attendent.

## Contrôler le rendu

`npm run controler-rendu` ouvre un navigateur sans fenêtre et lit l'écran : éclairement (corps arrêté et tourné), ombre, voile d'air, secteur ouvert, bourrelets, moteurs, haubans, toile des voiles, blanc de référence, courbe de tons, égalité des deux modes, console sans erreur. Il sort en erreur si un écart dépasse sa limite. `-- --panne corps` (ou `profil`, `air`, `bourrelets`, `secteur`, `moteurs`, `cables`, `voiles`, `tons`, `cadrage`, `decoupe`, `couture`, `avant`, `portee`, `fondu`, `suiveuse`, `grain`, `etoiles`, `ombre-soleil`, `lueur`, `ciel-devant`, `reflet`, `alveoles`, `caillebotis`, `torons`, `glace`, `segments`, `caissons`, `enroulement`) introduit une faute volontaire : le contrôle concerné doit alors échouer. Les contrôles sont dans `outils/rendu/controles/`, un fichier par groupe ; `-- --groupes corps,mat` n'en passe que certains, et `--rendu webgl2` qu'un mode.

Pour regarder le rendu sans parcours ni interface : `npm run dev`, puis `/dev-rendu.html?vue=corolle` ou `/dev-rendu.html?piece=moteurs&distance=50m` (vues dans `src/render/dev/views/`, un fichier par groupe). `node outils/vues-rendu.mjs --dossier <dossier>` capture toutes les vues, avec leurs comptes. `&lumiere=oeil_nu` y montre un autre parti de lumière du dehors, et `node outils/planche-lumiere.mjs --dossier <dossier>` les mêmes vues sous chacun.

Règles des matériaux (`src/render/materials/`) : tout calcul s'écrit une fois, en nœuds, avec les fonctions de `graph.ts` ; ce qui ne varie que d'une pièce à l'autre (couleur, rugosité, métal, émission, opacité, portée d'un fondu) passe par les exemplaires et n'ajoute pas de matériau, et c'est le seul chemin : tout autre réglage, celui d'un motif compris, est une constante du programme, et chaque valeur différente en compile un ; un calcul nouveau a son contrôle chiffré.

## La lumière du dehors

Il n'y a pas de soleil proche pendant le voyage. L'application enchaîne les vraies sources et y ajoute la moitié d'une lumière d'appoint : c'est le parti `relais_relief` de `contenu/representation/lumiere.yaml`, bloc `dehors`, où sont aussi les autres. Calculs de référence : `src/model/exterior-light.ts`, `sky.ts`, `corolla-glow.ts`.

- **Changer de parti pour toute l'application** : `parti`, dans ce fichier. Pour comparer sans rien modifier : `?lumiere=oeil_nu` dans l'adresse de l'application comme dans celle de `dev-rendu.html`.
- **Montrer ce que l'œil verrait, à une étape ou à un lieu** : `oeil_nu: 1` dans son `etat`. C'est une variable d'état comme `moteurs`, de 0 à 1 : la lumière passe de l'une à l'autre pendant le trajet, revient à l'étape suivante, et rien ne se compile.

```yaml
etat: {date: 800, oeil_nu: 1}
```

Une pièce du dehors n'a rien à faire pour suivre. Sa lueur propre (`emission`) est réglée par l'exposition : gardée par la lumière retenue, éteinte pour l'œil, sauf celle qui suit les moteurs.

**Chargement** : dix secondes au plus jusqu'à la première image, barre comprise. Étapes et poids de la barre dans `src/app/loading.ts`, textes sous `chargement.*` dans `contenu/interface/`. Un long travail fait au chargement appelle `createBreather`, pour que la barre se redessine, et rien n'est remis à plus tard : tout programme et tout maillage est prêt avant la première image.

**Écrire un matériau** : toujours par `createNodeMaterial` (`materials/node-material.ts`). Le moteur, seul, reparcourt tout ce dont dépend une valeur chaque fois qu'elle est employée : un bruit à cinq octaves demandait vingt secondes au chargement.

## Détailler une pièce

Une pièce se regarde de 45 km comme au contact, sans que rien n'apparaisse d'un coup et sans rien coûter de loin. Trois moyens, du moins cher au plus cher.

**Un motif de matière.** Un fichier dans `src/render/materials/patterns/`, une ligne dans son `index.ts`. Il déclare ses réglages, que la compilation vérifie, et rend ce qu'il change parmi la normale, la couleur, l'émission, la rugosité et l'opacité ; il peut aussi déplacer les sommets. Le vocabulaire lui est passé (`vocabulary.ts` : opérations, `blurred`, `covered`, `tilt`, `valueNoise`, `fractalNoise`, `cellHash`) : il n'importe pas le moteur. Modèle à suivre : `grain.ts`. Un motif répété doit se fondre en sa moyenne avant de passer sous le pixel.

**Une pièce à portée.** Elle donne la taille de son plus petit détail, tirée des paramètres :

```ts
make({
  id: 'walkway-rails', element: 'passerelle', frame: 'body', material: 'walkway', cut: true,
  smallest: railDiameter, fades: true,       // dessinée à moins de 1800 fois cette taille, et fondue avant la fin
  shape: { fill: fineRails, coarser: [{ loses: railDiameter * 2, fill: coarseRails }] },   // niveaux de détail, facultatifs
  placement: { list: … },
})
```

La distance se compte depuis la sphère qui entoure **tous** les exemplaires : une pièce répandue sur toute l'arche est donc toujours à portée. Dans ce cas, c'est une pièce suiveuse qu'il faut. `fades` rend la pièce transparente à l'approche de sa limite ; sans lui, choisir une taille honnête suffit.

**Une pièce suiveuse.** Un morceau de vraie forme, le même maillage, que l'on replace près de la caméra :

```ts
placement: { follow: { step: pitch / 8, most: 3, place(out, eye) {
  if (eyeRadius(eye) > radius + reach) return;                       // trop loin : aucun exemplaire
  const x = snapToPeriod(eye[0], pitch, firstRidge, -L, L);          // saute d'une période entière : cela ne se voit pas
  out.addAround(x, radius, snapToPeriod(eyeLongitude(eye), turn));
} } }
```

`eye` est dans le référentiel de la pièce. `place` tourne à chaque image : ni tableau, ni objet, ni fonction créés dedans. Le maillage se dessine autour de son propre point d'attache, pas depuis l'axe de l'arche, pour rester exact au millimètre. Aides : `src/model/follow.ts` (`snapToPeriod`, `reliefShare`, `nearestInLattice`). Exemples complets et contrôlés : `src/render/dev/samples.ts`.

Après tout changement : `node outils/vues-rendu.mjs --dossier <dossier> --pieces <groupe>`, et regarder les images.

### Qui tient quels fichiers

| Groupe | Modèle, `src/model/parts/` | Vues, `src/render/dev/views/` | Autres fichiers du groupe |
|---|---|---|---|
| `corps` : coque, fonds, col, paroi axiale, passerelles | `hull.ts`, `walkways.ts` | `body.ts` | `src/model/hull-surface.ts` (bourrelets, bord, étages : la coupe s'y réfère aussi), `patterns/ridges.ts`, `grating.ts` |
| `coupe` : paroi en coupe | `cutaway.ts`, `wall-layers.ts`, `wall-edge.ts`, `wall-block.ts` | `cutaway.ts` | `patterns/strands.ts` |
| `liaisons` : quais, navettes, station, émetteur | `links.ts` | `links.ts` | |
| `propulsion` : corolle, moteurs, haubans | `propulsion.ts` | `propulsion.ts` | `src/model/petal-paving.ts`, `patterns/hexagons.ts` |
| `mat` : mât, palier, sphère des métaux | `mast.ts`, `mast-shapes.ts` | `mast.ts` | `patterns/winding.ts`, `streaks.ts` |
| `boucliers` : glace et ses câbles, bouclier d'eau, télescopes, radars | `shields.ts` | `shields.ts` | `src/model/ice.ts`, `ice-benches.ts`, `water-shield.ts`, `patterns/ice.ts`, `hex-grid.ts`, `hex-joints.ts`, `panels.ts` |
| `ciel` : étoiles, lumière du dehors | | `sky.ts` | `src/model/sky.ts`, `exterior-light.ts`, `corolla-glow.ts`, `contenu/etoiles/`, `src/render/stars.ts`, `materials/stars.ts`, `materials/exterior-light.ts`, `contenu/representation/lumiere.yaml` |
| `monde-interieur`, région de l'axe comprise | `world.ts`, `axis.ts` | `interior.ts` | |

Chaque groupe a aussi, à son nom : `contenu/representation/matieres/<groupe>.yaml` (sauf `ciel`), `contenu/representation/dessin/<groupe>.yaml` au besoin, `outils/rendu/controles/<groupe>.mjs`, `tests/groupes/<groupe>.test.ts`.

**Communs, à ne toucher que pour ajouter une ligne** : `materials/patterns/index.ts` ; `contenu/representation/couverture.yaml` et `maquette.yaml` ; `tests/independance.test.ts` (nombres admis dans un fichier du modèle) ; `contenu/elements/`, où un groupe peut aussi créer son fichier.

**Communs, à ne pas toucher sans le dire** : `src/app/contracts.ts`, `src/model/parts/part.ts`, `mesh.ts`, `follow.ts`, `index.ts`, `anchors.ts` ; `src/render/viewer.ts`, `part-object.ts`, `levels.ts`, `materials/` hors des fichiers ci-dessus ; `outils/compilation/` ; les fichiers `index` des vues et des contrôles, où chaque groupe est déjà inscrit ; `contenu/representation/details.yaml`, `finesse.yaml`, `qualite.yaml`.

## Balayer les valeurs

Le visiteur pourra changer toute valeur de l'arche. Le balayage vérifie que les pièces suivent : chaque nombre que le modèle lit, et chaque nombre dont il dépend, est déplacé seul de 10 % vers le haut puis vers le bas (d'une unité pour un nombre de pièces), l'arche est refaite en mémoire, et des invariants généraux sont vérifiés. Les valeurs sont relevées à l'exécution : une valeur lue demain par une pièce nouvelle y entre d'elle-même. Une valeur que le projet a déduite d'autres, déplacée seule, contredit sa propre formule : ses défauts ne sont donnés que pour information (`--tout`), sauf si l'arche ne se calcule plus. Un calcul qui consomme plus de trente secondes de processeur est tenu pour sans fin ; l'horloge ne compte pas, si bien que la liste est la même sur une machine chargée.

**Pendant qu'on travaille sur une pièce** :

```
npm run compiler                                          après un changement dans contenu/
npm run balayage -- --pieces skirt,rear-cone              ces pièces et ce qu'elles touchent
npm run balayage -- --pieces skirt --valeurs "^corps\."   et seulement ces valeurs
npm run balayage -- --pieces skirt --tout                 montre aussi ce qui est déjà inscrit
```

Avant de rendre, `npm run balayage` sans option : les masses volumiques, les parts et l'encombrement ne se jugent que sur l'arche entière. `--complet` ajoute un déplacement de 30 %, pour information, hors de la liste ; `--bilan` donne les valeurs lues, leurs effets et les nombres en dur des formules.

Durées mesurées, sur huit fils d'un processeur à vingt-quatre :

| Mode | Durée |
|---|---|
| `--pieces skirt,rear-cone --valeurs "^(corps\|arche\|corolle)"` | 3 s |
| `npm run balayage`, toute l'arche | 65 s |
| `npm run balayage -- --complet` | 2 min environ |
| `npm test`, balayage compris | 1 min 45 |

**Lire un défaut** : `valeur | contrôle | sujet : ↑ mesure ; ↓ mesure` (↑ vers le haut, ↓ vers le bas). La valeur `documentation` désigne un défaut présent sans rien déplacer. `corps.profil_fond#2` est la deuxième colonne de la table, `relief.longitudes#2` le deuxième nombre de la liste.

| Contrôle | En défaut quand |
|---|---|
| `calcul` | une erreur, un nombre non fini, un maillage malsain, une pièce disparue, une grandeur qui change de signe |
| `traversee` | deux pièces se percent de plus d'un mètre, ou l'une est enfermée dans l'autre ou dans le corps |
| `contact` | deux pièces qui se tiennent par construction (`balayage.yaml`) ne se touchent plus |
| `jeu` | l'écart fixé par le document 02 entre une pièce fixe et le corps n'est plus tenu |
| `cable_libre` | plus de bouts de câbles qu'avant ne touchent rien |
| `cone_ombre`, `silhouette` | une pièce sort du cône d'ombre ; une pièce qui en touchait le bord ne le touche plus |
| `encombrement`, `ordre_axial` | le rayon ou la longueur hors tout ne suit pas ; deux pièces ont changé d'ordre le long de l'axe |
| `masse_volumique`, `parts`, `symetrie` | une matière change de densité ; des parts ne font plus un ; un nombre de pièces ne suit pas l'ordre de symétrie |
| `sans_effet` | le modèle lit la valeur, et aucune pièce n'en dépend |

**Corriger, sinon inscrire.** D'abord la pièce, ou une liaison dans `liaisons.yaml` ; une liaison ne remplace pas une formule de la documentation, qui se corrige là-bas. Ce qui reste s'écrit dans `contenu/representation/ecarts.yaml`, d'après les lignes que la commande propose. `sort` dit qui s'en charge : `etape` (l'extérieur, dans l'étape en cours), `P4` (l'intérieur), `P7` (relation générale ; `famille` est alors obligatoire), `admis` (rien à corriger, la raison dit pourquoi). Le contrôle échoue aussi quand une ligne n'a plus de défaut : la retirer fait partie de la correction. Deux pièces qui se percent par construction se déclarent dans `balayage.yaml`, `constructions`.

Ce que le balayage ne voit pas : une paire déclarée par construction qui se percerait davantage ; un défaut de moins d'un mètre ; ce qui n'arrive qu'entre les états examinés (`sweepStates`) ; un réglage de `representation/` mal choisi tant qu'il ne casse aucun invariant.

## Arborescence

```
contenu/      écrit à la main, champs en français
genere/       produit par la compilation, non versionné ; couverture.json dit quels éléments sont montrés, et par quoi
outils/       compiler-donnees.mjs et ses modules (compilation/) ; controler-rendu, vues-rendu, capturer, mesurer ; navigateur et serveur
src/data/     paramètres en SI, évaluateur de formules, types du contenu. Entrée : index.ts
src/model/    l'arche : repères, état, pièces, points, obstacles, lumière de référence. Entrée : index.ts
src/app/      contracts.ts (types partagés), fake-viewer.ts (afficheur factice)
src/tour/     parcours guidé : trajets, transitions, séquence rejouable, navigation, caméra autour d'une vue, lecture automatique. Logique pure. Entrée : index.ts
src/flight/   vol libre : pilotage (logique pure) et commandes. Entrée : index.ts
src/render/   Babylon.js : moteur, passes, matériaux, pièces, désignation, qualité ; dev/ (page de développement). Entrée : index.ts
src/ui/       interface visiteur : textes, frise, fiches, lieux, style. Entrée : index.ts
src/app/      aussi : experience.ts (relie tout à un afficheur), view-controls.ts (gestes dans une vue), hooks.ts (crochets window.__arche), bench.ts (?banc=1), dev/ (page de développement)
src/main.ts   assemblage
tests/        contrôles sous node ; balayage/ : valeurs, formes, invariants, liste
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
