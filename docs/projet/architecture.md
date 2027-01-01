# Architecture de l'application

Étape P2, 2027-01-01. Technologie : Babylon.js, WebGPU d'abord, WebGL 2 en repli (décision D76, `techno.md`). Ce document fixe comment l'application est construite, ce qu'elle doit tenir en performance et comment on le contrôle. Il fait foi pour les étapes P3 et suivantes ; on le modifie par une décision datée dans `03-decisions.md`, pas au fil du code.

Exigences d'origine : `01-cahier-des-charges.md`, sections 3 et 4. Acquis de l'étape P1 : `techno.md`, `prototypes/commun/CONTRAT.md`, `prototypes/babylon/NOTES.md`.

## 1. Principes

1. **L'arche est calculée, jamais dessinée.** Aucune cote n'est écrite dans le code : toute dimension se lit dans `docs/arche/parametres/` par son identifiant. Changer une valeur dans un fichier de paramètres change l'arche affichée.
2. **Le modèle ne connaît pas le moteur.** Le code qui transforme les paramètres en formes, repères et positions n'importe rien de Babylon.js et tourne aussi sous `node`. Le moteur ne fait qu'afficher ce que le modèle décrit.
3. **Le contenu est hors du code.** Étapes du parcours, points d'intérêt, noms, textes, calques, modèles du simulateur, réglages de représentation : des fichiers YAML courts, dans `app/contenu/`.
4. **Un réglage de représentation n'est pas une donnée de l'arche.** Couleurs, finesse des maillages, exposition, densité des arbres vivent à part (`app/contenu/representation/`), et ne sont jamais montrés au visiteur comme venant de l'auteur.
5. **Tout calcul propre au projet a son contrôle chiffré.** Un calcul de rendu se compare à sa formule de référence, une forme à ses cotes, une formule à sa valeur. Un contrôle qui n'existe pas est une faute silencieuse en attente (leçon de l'étape P1).
6. **La fluidité se mesure à chaque étape**, contre le budget de la section 10, avant de clore.

## 2. Vue d'ensemble

```
docs/arche/parametres/*.yaml ─┐
docs/arche/nomenclature.yaml ─┤
docs/arche/carte, milieux    ─┼─► compilation (node) ─► app/genere/*.json ─┬─► modèle (sans moteur)
app/contenu/**/*.yaml        ─┘    validation, SI,        (non versionné)  │     formes, repères, état
                                   formules recalculées                    │        │
                                                                           │        ▼
                                                                           ├─► rendu (Babylon.js)
                                                                           ├─► parcours guidé, vol libre
                                                                           └─► interface (HTML), fiches,
                                                                               calques, simulateur
```

La compilation est le seul point d'entrée des données. Elle valide tout, convertit les valeurs en unités SI, recalcule chaque formule et refuse de produire quoi que ce soit s'il reste une erreur. Elle tourne au lancement, à la construction, et de nouveau dès qu'un fichier source change pendant le développement : corriger une valeur recharge l'arche.

## 3. Arborescence

```
app/
  package.json  package-lock.json  vite.config.ts  tsconfig.json  index.html
  LISEZMOI.md            lancer, construire, contrôler, mesurer ; où modifier quoi
  contenu/               écrit à la main, YAML, champs en français
    parcours/            étapes du parcours guidé, un fichier par chapitre, préfixe numérique pour l'ordre
    points/              points d'intérêt, par zone
    elements/            nom court et phrase de présentation de chaque élément, en deux langues
    interface/           fr.yaml, en.yaml : textes de l'interface
    calques/             définition des calques, par domaine
    simulateur/          un modèle par fichier
    representation/      couleurs, matières, finesse, lumière d'appoint, niveaux de qualité
  genere/                produit par la compilation, non versionné
  outils/                scripts node : compiler-donnees.mjs, mesurer.mjs, capturer.mjs, controler-rendu.mjs…
  src/
    data/                accès typé aux données compilées ; évaluateur de formules
    model/               l'arche : repères, état, pièces, maillages, points nommés. Aucun import du moteur
    render/              Babylon.js : moteur, passes, matériaux, application des pièces et de l'état, qualité
    tour/                parcours guidé : séquenceur, trajets de caméra (logique pure, sans moteur)
    flight/              vol libre
    ui/                  interface HTML et CSS, langues
    app/                 contrats entre modules, assemblage, crochets du banc
    main.ts
  tests/                 contrôles sous node (Vitest)
```

Code : TypeScript strict, modules ES, construit par Vite. Les types complets du moteur sont ce qui attrape les erreurs d'interface que les agents de l'étape P1 ont commises ; `tsc --noEmit` fait partie des contrôles. Pas de bibliothèque d'interface : l'interface est du HTML et du CSS, assez petite pour s'en passer, et cela fait une dépendance de moins à suivre. Dépendances d'exécution : `@babylonjs/core` seul. Versions figées, `package-lock.json` versionné.

Langues du code, règle 7 de `CLAUDE.md` : identifiants, modules et dossiers de `src/` en anglais ; commentaires et messages en français ; noms de fichiers des outils, options de commande et champs des fichiers de contenu en français, comme dans le reste du dépôt.

Les prototypes (`prototypes/`) restent jetables : l'application reprend leur code utile en le portant, elle n'en dépend pas.

## 4. Données

### 4.1 Paramètres

Source unique : `docs/arche/parametres/*.yaml` (format : `briefs/1.7-arbitrage.md`). La compilation en tire :

- `genere/parametres.json` : pour chaque identifiant, la valeur **en SI** (ou telle quelle si elle n'est pas un nombre : liste, table, texte), l'unité d'affichage, la confiance, la condition, la formule. C'est ce que le modèle et le simulateur chargent au démarrage.
- `genere/details/<domaine>.json` : nom, note, sources, historique ; chargé à la demande, quand une fiche s'ouvre.
- `genere/carte.json`, `fleuve.json`, `milieux.json`, `nomenclature.json` : cases de la carte du projet (pavage fermé, décision D91), tracé du fleuve, milieux naturels, éléments.

Le modèle lit une cote par `param('corps.rayon')` ; un identifiant inconnu est une erreur à la compilation, jamais une valeur par défaut.

### 4.2 Formules

Le champ `formule` des paramètres, les expressions des calques et celles du simulateur partagent une seule syntaxe (`briefs/1.7-arbitrage.md`, `briefs/2.2-calques-et-modeles.md`) et **un seul évaluateur**, `src/data/formula.ts` : un analyseur écrit pour le projet, sans `eval`, qui rend aussi la liste des identifiants dont une expression dépend. Il sert trois fois :

- à la compilation, pour recalculer toutes les formules des paramètres et les comparer aux valeurs, avec la même tolérance que `outils/documentation/valider_registres.py` : les deux outils doivent être d'accord ;
- dans le simulateur, pour recalculer les sorties quand le visiteur change une entrée. Les modèles écrits à l'étape P2 se suffisent : leurs expressions recalculent elles-mêmes ce qui dépend de leurs entrées, et un `{id}` qui n'est pas une entrée vaut la valeur de la documentation. La décision D88 demande davantage, un essai de valeurs qui se propage à toute l'arche : section 12.4 ;
- dans les calques, pour évaluer une grandeur en un point.

Une valeur sourcée qui porte une formule reste la valeur de l'auteur tant que personne ne touche à ses entrées : on ne corrige pas l'auteur. Dès qu'une entrée est modifiée par le simulateur, la valeur affichée est celle de la formule, et l'interface le dit.

### 4.3 Contenu

Chaque dossier de `app/contenu/` a son schéma, vérifié à la compilation : champs obligatoires, identifiants uniques, éléments présents dans la nomenclature, paramètres cités existants, textes dans les deux langues. Les textes destinés au visiteur sont portés par le fichier qui les emploie, sous la forme `{fr: "…", en: "…"}` : on voit d'un coup d'œil une traduction manquante. Seuls les textes de l'interface elle-même (boutons, menus) sont groupés par langue.

Règles d'écriture du contenu public (cahier des charges, 3.3) : dire d'abord ce que la chose est ; pas de marque de source dans le texte ; la source et la confiance restent accessibles derrière « en savoir plus », tirées des paramètres et non recopiées ; ce que le projet a choisi lui-même est signalé par l'interface à partir du champ `confiance`.

## 5. Modèle de l'arche

`src/model/` est le successeur du socle commun de l'étape P1 (`prototypes/commun/ark.mjs`, `meshes.mjs`, `math.mjs`, `views.mjs`), porté en TypeScript et réorganisé autour de l'état.

### 5.1 Repères

Ceux de `prototypes/commun/CONTRAT.md`, inchangés : mètres, repère main droite, x le long de l'axe vers la proue, origine au centre du corps ; à la longitude λ et au rayon r, `y = -r cos λ`, `z = r sin λ` ; au sol, haut × est = nord. Vu de la poupe en regardant la proue, l'est est à droite au sol.

**Deux référentiels.** Le corps, le Moyeu, le soleil intérieur et tout le monde intérieur tournent ensemble ; le mât, la corolle, les deux boucliers et la sphère des métaux sont fixes. Chaque pièce déclare son référentiel, `body` ou `fixed`. Les pièces du corps pendent à un nœud racine que le rendu fait tourner autour de x ; le modèle, lui, décrit toujours le corps dans son propre repère, et la lumière intérieure se calcule dans ce repère. La caméra suit l'un ou l'autre : à l'intérieur, celui du corps (le sol est immobile, les étoiles défilent) ; dehors, le fixe (le corps tourne sous les yeux). Le passage de l'un à l'autre est une transition comme une autre, où la vitesse angulaire de la caméra passe continûment de l'une à l'autre.

### 5.2 État

L'arche affichée est une fonction des paramètres **et d'un état** : un petit nombre de variables nommées, toutes continues sauf mention, que le parcours guidé, la frise et le simulateur font varier.

| Variable | Sens | Plage |
|---|---|---|
| `date` | années depuis le Départ ; négative pendant le chantier | −500 à la fin du voyage |
| `destination` | voyage montré (discrète) | `epsilon_eridani`, `proxima` |
| `glace` | part de la glace déjà consommée | 0 à 1 |
| `bascule` | avancement du passage de la corolle à la proue | 0 à 1 |
| `moteurs` | corolle éteinte ou allumée | 0 à 1 |
| `croissance` | taille du corps pendant le chantier | 0 à 1 |
| `ouverture` | secteur ouvert dans le corps, pour voir dedans : longitude du milieu et largeur | largeur 0 à 180° |
| `eclate` | écartement des pièces ou des couches, pour les éclatés | 0 à 1 |
| `heure` | heure du jour intérieur | 0 à 24 |
| `rotation` | angle du corps ; avance seul, à la vitesse des paramètres | — |

`stateAt(date, destination)` donne la valeur que la documentation fixe pour les variables qui dépendent du temps (`croissance`, `glace`, `bascule`, `moteurs`) ; une étape du parcours peut donner une date, ou fixer une variable à la main. Passer d'une étape à l'autre, c'est interpoler l'état : c'est ainsi que les pièces se construisent, que la glace fond et que la corolle bascule pendant que la caméra se déplace, sans code d'animation propre à chaque étape.

### 5.3 Pièces

Le modèle rend une liste de pièces. Une pièce porte : son identifiant, l'élément de la nomenclature qu'elle représente (pour les fiches et la désignation à la souris), son référentiel, sa matière (un identifiant de `representation/`), ses maillages par niveau de détail, ses instances (ancres en double précision, rotations, échelles, couleurs), les variables d'état dont dépendent sa forme d'une part, la place de ses instances d'autre part, et si elle est coupée par le secteur ouvert.

Trois sortes de changement, du moins cher au plus cher :

- **placement** : seules les matrices des instances changent (un pétale qui bascule) ; elles se recalculent à chaque image ;
- **matière** : un paramètre de matériau change (moteurs qui s'allument, secteur qui s'ouvre, calque) ; aucun maillage n'est touché ;
- **forme** : le maillage est refait (la glace qui fond, le corps qui grandit) ; le modèle refait la seule pièce concernée, à une cadence bornée, et le rendu remplace ses tampons.

**Détail selon la distance** (décision D103, section 13.1). Une pièce peut déclarer la taille de son plus petit détail : elle n'est alors dessinée qu'à portée, avec des niveaux de détail préparés au chargement. Une pièce peut aussi suivre l'œil : son placement reçoit la position de la caméra dans son propre référentiel, et replace près d'elle un morceau de vraie forme, le même maillage, le long d'une surface répétitive. C'est le rendu qui passe l'œil ; le modèle reste sans moteur.

Le secteur ouvert est une affaire de matière : les fragments des pièces coupées sont écartés selon leur longitude, ce qui permet d'ouvrir et de refermer le corps en continu. Le modèle fournit les tranches qui ferment la coupe.

Toute génération est déterministe (mêmes paramètres, même état, mêmes octets) et sans accès au document : elle peut passer dans un fil de calcul séparé dès qu'elle dépasse le budget d'une image.

### 5.4 Points nommés et vues

Un point se donne dans le repère de l'arche, jamais en coordonnées brutes d'écran ou de moteur : `polaire` (x, r, longitude), `sol` (longitude, x, altitude au-dessus de l'océan), `case` et `ecart` (est, nord, altitude depuis une case du sol), `point` (un point nommé que le modèle calcule : bord d'un pétale, pointe du mât, centre de la ville…). Une vue est une position, une cible, un « haut » (`axe`, `interieur`, `exterieur`), un champ et un référentiel. Les points suivent les paramètres et l'état : si le corps grandit, la vue « au bord du pétale » reste au bord du pétale.

### 5.5 Couverture

La maquette représente chaque élément `actuel` de la nomenclature dont les paramètres suffisent à fixer la place et la taille. Un contrôle dresse la table élément → pièces, et la liste de ceux qui ne sont pas représentés avec la raison (pas de cote, élément non matériel, trop petit pour une forme simple). Cette table est la mesure de l'avancement des étapes de détail.

## 6. Rendu

### 6.1 Moteur et échelle

Réglages éprouvés à l'étape P1 (`prototypes/babylon/NOTES.md`) : repère main droite, faces en sens direct, matrices en double précision avec origine à la caméra (`useLargeWorldRendering`), profondeur inversée en flottants, plans fixes à 0,1 m et 1000 km. WebGPU est demandé d'abord ; si le navigateur ne l'a pas, WebGL 2, avec un message seulement si aucun des deux ne marche. Le mode obtenu est affiché dans le panneau de diagnostic.

Une seule scène contient l'extérieur et l'intérieur : la caméra passe de l'un à l'autre sans rechargement.

### 6.2 Passes

Ombres, opaques, transparents (eau, voiles climatiques), halo, courbe de tons, anticrénelage. L'exposition est étalonnée sur un blanc de référence : un blanc diffus en pleine lumière du soleil intérieur, sans ambiante ni air, sort à 232 ± 6 sur 255.

### 6.3 Matériaux

Un matériau de l'application est défini une fois, dans `src/render/materials/`, et paramétré par `representation/`. Les calculs propres au projet sont : la lumière du soleil intérieur (segment lumineux, profil par longitude, dans le repère du corps), le voile d'air, le secteur ouvert, les motifs de coque, puis, aux étapes de détail, l'océan, la végétation et les calques.

**Voie d'écriture : matériaux par nœuds, construits par du code** (`NodeMaterial`, jamais l'éditeur en ligne ni un fichier sorti de cet éditeur). Chaque calcul est écrit une fois, pour les deux modes de rendu, dans un petit vocabulaire de fonctions (`mul`, `smoothstep`…) qui se lit comme un programme de rendu. Repli admis, calcul par calcul et par décision écrite : un programme complet en deux langages. L'essai et ses chiffres : section 12.

Un motif (bourrelets, alvéoles, grain…) est un fichier de `src/render/materials/patterns/`, qui déclare ses réglages et ce qu'il change, branché par une ligne ; il reçoit le vocabulaire commun (opérations, bruit, filtrage à la taille du pixel) et n'importe pas le moteur. Une cote de motif s'écrit dans le contenu comme une formule sur les paramètres. Les matières sont dans `representation/matieres/`, un fichier par groupe de pièces. Ce qui ne varie que d'une pièce à l'autre passe par les exemplaires ; tout autre réglage compile un programme par valeur.

Deux règles, quelle que soit la voie : rien ne dépend du texte interne d'un programme du moteur, et chaque calcul a son contrôle chiffré, rejoué sur les deux modes de rendu, avec une faute volontaire qui prouve que le contrôle détecte.

### 6.4 Application de l'état

`src/render/` tient la correspondance pièce → objets du moteur, et applique les trois sortes de changement de la section 5.3. Il ne contient aucune règle sur l'arche : il ne sait pas ce qu'est un pétale.

### 6.5 Niveaux de qualité

Trois niveaux, `bas`, `moyen`, `haut`, définis dans `representation/qualite.yaml` : échelle de rendu, anticrénelage, ombres, halo, finesse des maillages, puis distances de détail de la végétation et de l'océan quand ils existeront. Au premier lancement, l'application mesure quelques dizaines d'images et choisit ; ensuite elle n'ajuste en continu que l'échelle de rendu, entre deux bornes, et ne change de niveau qu'entre deux étapes du parcours, jamais en plein mouvement. Le visiteur peut fixer le niveau à la main ; son choix est gardé.

## 7. Parcours guidé et vol libre

### 7.1 Étapes

Le parcours guidé est le mode par défaut (décision D72). Une étape est du contenu :

```yaml
# app/contenu/parcours/20-vue-d-ensemble.yaml
chapitre: {id: ensemble, titre: {fr: "Vue d'ensemble", en: "Overview"}}
etapes:
  - id: arche-entiere
    titre: {fr: "Vingt-cinq kilomètres", en: "Twenty-five kilometres"}
    texte: {fr: "Un texte court sur ce qu'on voit.", en: "…"}
    element: arche                 # fiche ouverte par « en savoir plus »
    vue:
      position: {polaire: [-22800, 38800, -66]}
      cible: {point: centre_corps}
      haut: axe
      champ: 45
      referentiel: fixe            # fixe | corps
    etat: {date: 0, ouverture: {largeur: 0}}
    transition: {duree: 6, trajet: tour}   # direct | tour | axe ; points de passage facultatifs
```

L'ordre est celui des fichiers, puis des étapes dans le fichier. Les chapitres sont les repères de la frise.

### 7.2 Séquenceur

`src/tour/` est de la logique pure : il reçoit les étapes, rend à chaque instant une vue et un état. Une transition a une durée et une loi d'aisance ; l'état s'interpole variable par variable ; la caméra se déplace **en coordonnées de l'arche** (x, r, longitude), ce qui l'empêche de traverser l'axe ou la coque par une ligne droite : `tour` contourne l'axe à rayon croissant ou décroissant, `axe` emprunte le tunnel, `direct` vaut pour deux vues proches. Le regard et le champ s'interpolent de même. On ne coupe jamais : Suivant, Précédent et un saut par la frise déclenchent tous une transition, plus courte pour un saut lointain. Pour qui a demandé moins d'animations à son système, la transition devient un fondu.

Un changement d'état que l'étape veut montrer (glace, moteurs, passage de la corolle, bascule sur l'œil nu) ne se joue pas pendant le trajet, où on ne le verrait pas : le champ `changement: {debut, duree}` de la transition dit quand il commence (1 : à l'arrivée de la caméra) et combien il dure (décision D113). La lecture automatique attend sa fin. Pendant un trajet, l'allure ne retombe pas près de zéro et la distance à la destination ne fait pas d'aller-retour : deux contrôles le vérifient sur tous les enchaînements.

Le séquenceur est rejouable : à un instant donné du parcours correspond toujours la même image. C'est ce qui permet au banc de mesurer le parcours entier et aux captures de se comparer d'une étape à l'autre. L'étape courante est dans l'adresse de la page, pour partager un lien vers un passage.

### 7.3 Vol libre

En option, depuis n'importe quelle étape. Un seul pilote en mode arcade, dont la vitesse suit la distance au plus proche obstacle ; dehors le « haut » est l'axe, dedans il pointe vers l'axe. Le clavier d'abord ; la manette, le pilotage à physique réaliste (inertie, pesanteur centrifuge, Coriolis) et les deux engins (vaisseau, drone) viennent à l'étape d'interface. « Aller à » un point d'intérêt est une transition du séquenceur. Revenir au parcours reprend l'étape quittée.

## 8. Interface

HTML et CSS par-dessus le canevas ; aucun texte n'est dessiné dans la scène 3D. Au démarrage : le titre, le crédit « une arche imaginée par Gilgamesh d'Uruk » avec le lien vers son fil, visible dès le premier écran et rappelé dans le panneau d'information ; le texte de l'étape ; Suivant et Précédent ; la frise des chapitres ; le choix de la langue ; l'entrée en vol libre ; la liste des points d'intérêt. Un élément désigné à la souris montre son nom et un contour fin, jamais un aplat : on désigne l'exemplaire sous le pointeur, une petite pièce passe avant la grande surface derrière elle, et les fonds (océan, ciel, sol vu de loin) ne s'annoncent pas au survol (décision D112) ; « en savoir plus » ouvre sa fiche.

Tout se fait au clavier ; les contrastes et les tailles de texte suivent les recommandations d'accessibilité usuelles. Langue : celle du navigateur si c'est le français, l'anglais sinon ; le choix du visiteur est gardé.

## 9. Calques et simulateur

Définis comme du contenu (`briefs/2.2-calques-et-modeles.md`) : un calque nomme une grandeur, son support et son expression ; un modèle nomme ses entrées, ses sorties et leurs expressions. L'application n'a donc pas un code par calque : `src/render/` sait colorer un support selon une expression évaluée par l'évaluateur commun (sur la carte graphique quand l'expression s'y prête, par sommet sinon), et le simulateur sait recalculer un graphe de formules puis pousser les entrées qui changent la forme de l'arche dans les paramètres du modèle. Ce qui demande un calcul pas à pas (profil de poussée, fonte de la glace, croissance) est programmé une fois dans `src/model/` et contrôlé contre les valeurs de la documentation.

Les catalogues sont établis à l'étape P2 ; l'affichage vient à l'étape des fonctions complémentaires.

## 10. Budget de performance

### 10.1 Cibles

| Machine | Cible |
|---|---|
| Ordinateur de bureau avec une carte graphique dédiée de milieu de gamme de cinq ans d'âge, 1920×1080 | 60 images par seconde en qualité `haut`, sans à-coup |
| Ordinateur portable à carte graphique intégrée de cinq ans d'âge, 1920×1080 | 30 images par seconde au moins en qualité `bas`, parcours guidé entier |
| Téléphone | hors périmètre (décision D95) : aucune disposition ni mesure dédiée |

### 10.2 Seuils mesurés à chaque étape

La machine de mesure du projet est très au-dessus de ces cibles (`techno.md`). On tient donc des seuils qui s'en approchent, mesurés sur **le parcours guidé entier rejoué par le banc**, dans les deux modes de rendu :

| Régime | Réglage | Seuil |
|---|---|---|
| `4k` | 3840×2160, qualité `haut`, cadence débridée | ≥ 120 images par seconde en moyenne ; aucune image au-delà de 25 ms |
| `cpu4` | 1280×720, qualité `haut`, processeur ralenti quatre fois | ≥ 90 images par seconde en moyenne ; aucune image au-delà de 33 ms |
| `1080` | 1920×1080, qualité `haut` | travail de la page ≤ 3 ms par image en moyenne ; aucune tâche de plus de 50 ms pendant une transition ; aucune image de plus de 25 ms, soit aucune image sautée à 60 par seconde (D121) |

Le régime `4k` tient lieu d'une carte quatre fois moins puissante en 1920×1080 ; le régime `cpu4`, d'un processeur modeste. C'est au processeur ralenti que le prototype Babylon.js de l'étape P1 avait le moins de marge (5 à 7 ms de travail de page par image sur la scène extérieure) : ce régime est celui à surveiller.

Règles de mesure tirées de la vérification du comparatif (décision D78) : la moyenne et non la médiane, trois passages par régime, machine au repos ; on retient le moins bon des trois. D'un passage à l'autre, la même mesure varie de 20 % : un écart plus petit ne prouve rien.

| Ressource | Plafond |
|---|---|
| Appels de dessin par image | 400 |
| Triangles dessinés par image | 3 millions en `haut`, 1 million en `bas` |
| Mémoire du script | 400 Mo |
| Mémoire de la carte graphique (tampons et textures) | 1 Go en `haut`, 300 Mo en `bas` |
| Téléchargé avant la première image, compressé | 1,5 Mo, moteur compris |
| Première image complète, serveur local, à froid | 10 s, avec une barre de chargement qui avance (décision D110 ; 3 s jusqu'à l'étape P2) |
| Site entier | 30 Mo |

**Durée des mesures** (décision D104). Aucune mesure prévue pour durer plus de 20 minutes ne se lance sans l'accord explicite du responsable du projet, et une mesure se taille à la question posée : pour chercher une cause, un tronçon du parcours et un régime, quelques dizaines de secondes (`npm run mesurer -- --de 10 --a 14`). La règle des trois passages par régime ci-dessus, qui demande trois quarts d'heure pour les deux modes, est suspendue : la mesure du parcours se fait une fois, à la clôture de l'étape, dans une forme courte proposée au responsable du projet. Le banc relève la charge de la machine à chaque passage (`mesures/p3-fluidite.md`).

Une étape de code qui dépasse un seuil ne se clôt pas : on corrige, ou on baisse ce que dessine le niveau `haut`, ou on révise le budget par une décision écrite.

### 10.3 Mesure sur une machine modeste

Aucune machine modeste n'a encore servi à mesurer. L'application porte donc son propre banc : ouverte avec `?banc=1`, elle rejoue le parcours, mesure les intervalles entre images et affiche un résultat court à recopier (machine déclarée par le navigateur, mode de rendu, niveau de qualité, médiane, pire image). N'importe qui peut ainsi mesurer depuis la page en ligne, sans rien installer. La première mesure sur une machine modeste est due à la fin de l'étape P3 (extérieur détaillé), puis à chaque étape qui ajoute une charge lourde (océan, végétation) ; ses résultats vont dans `docs/projet/mesures/`. Tant qu'elle manque, le budget repose sur les régimes `4k` et `cpu4`, et `ETAT.md` le dit.

## 11. Contrôles

| Contrôle | Garantit | Commande |
|---|---|---|
| Compilation des données | formats, identifiants, deux langues, paramètres cités existants | `npm run compiler` |
| Formules | toutes les formules des paramètres redonnent leur valeur ; accord avec l'outil de la documentation | `npm test` |
| Cotes | les bornes de chaque pièce retombent sur les paramètres | `npm test` |
| Balayage | chaque valeur que le modèle lit est déplacée seule, l'arche refaite, les invariants vérifiés ; la liste de ce qui ne suit pas est exacte (`representation/ecarts.yaml`) | `npm test`, `npm run balayage` |
| Maillages | sens des faces, normales, indices, déterminisme | `npm test` |
| Indépendance | aucun import du moteur dans `src/model/`, `src/tour/`, `src/data/` ; aucune cote en dur dans `src/model/` hors d'une liste d'exceptions justifiées | `npm test` |
| Couverture | table élément → pièces | `npm test` |
| Types | `tsc --noEmit` | `npm test` |
| Rendu | éclairement aux points de référence, voile d'air, blanc de référence, égalité des deux modes de rendu | `npm run controler-rendu` |
| Captures | une image par étape du parcours, à relire | `npm run capturer` |
| Fluidité | seuils de la section 10.2 | `npm run mesurer` |

Les contrôles sous `node` durent quelques secondes et tourneront sur chaque proposition de modification (cahier des charges, 4.4). Ceux qui demandent un navigateur le pilotent sans fenêtre, sur la carte graphique réelle.

## 12. Points arrêtés pendant l'étape P2

### 12.1 Voie d'écriture des matériaux

Essai : `briefs/2.2-essai-materiaux.md` ; prototype et notes : `prototypes/babylon-materiaux/`. Trois voies ont rendu les mêmes cinq calculs (lumière du soleil intérieur dans le repère du corps tournant, ombre reçue, voile d'air, secteur ouvert animé, bourrelets de la coque), sur les deux modes de rendu.

| | Nœuds par le code | Greffon sur le matériau du moteur | Programme complet |
|---|---|---|---|
| Éclairement aux sept points de référence, pire écart sur 255 | 0,53 | 0,53 | 0,53 |
| WebGL 2 contre WebGPU, pixels au-delà de 8/255, pire vue | 0 | 28 | 0 |
| Images par seconde, 1920×1080, WebGL 2 / WebGPU | 1132 / 939 | 1106 / 913 | 1214 / 930 |
| Lignes écrites deux fois (GLSL et WGSL) | aucune | environ 80 | environ 130 |
| Dépendance à l'intérieur du moteur | aucune dans les calculs | cinq points d'insertion, neuf variables | convention de profondeur des ombres |

Ni la justesse ni la cadence ne départagent les voies (à 1 % près en 3840×2160). Les nœuds sont retenus parce qu'ils s'écrivent une fois : un contributeur n'a souvent qu'un des deux modes sous les yeux, et deux textes à tenir égaux finissent par diverger. Six pièges du moteur sont consignés dans les notes de l'essai ; quatre fautes volontaires sont toutes détectées par les contrôles.

Réserves : l'océan et la végétation n'ont pas été essayés. La végétation est le point incertain (lecture de textures texel par texel dans le programme de sommets, qu'aucun bloc ne fournit). Un essai court de chacun précède leur écriture, à l'étape de l'intérieur détaillé.

### 12.2 Ce que le socle a fixé

- **Changer une cote.** La compilation refuse une documentation incohérente : si l'on change une cote dont d'autres valeurs découlent par formule, elle nomme les valeurs à mettre à jour. C'est la règle de la documentation elle-même (`outils/documentation/LISEZMOI.md`). Le simulateur, lui, recalcule en mémoire sans toucher aux fichiers.
- **Liaisons de représentation.** Quelques cotes sans formule dans la documentation suivent une autre cote quand le simulateur la change (par exemple le rayon d'attache de la corolle suit celui du corps). Ces liaisons sont des choix du projet ; elles vivent dans `app/contenu/representation/liaisons.yaml` et ne servent qu'au recalcul.
- **Passage de la corolle à la proue.** Le pivot de 120° décrit par la documentation laisse la face des moteurs tournée vers l'arrière. La maquette y ajoute un demi-tour de chaque pétale sur sa longueur, et vide le bouclier d'eau pendant le passage. Choix de représentation arrêté par le responsable du projet (D87, registre `propulsion-q11`).

### 12.3 Mesure de la maquette

Campagne finale : `mesures/maquette.md`. WebGPU tient tous les seuils de la section 10.2. WebGL 2 tient les moyennes et les plafonds, mais sa pire image dépasse le seuil dans trois passages sur six (33,2 et 52,4 ms pour 25 en `4k`, 37,2 ms pour 33 en `cpu4`). L'étape s'est close sans révision du budget, par la décision D86 : la cause est à établir en premier à l'étape suivante.

Ce que la mesure a appris : les moyennes ont une marge de trois à huit fois ; seules les images isolées menacent le budget. Elles viennent du ramasse-miettes (rien ne s'alloue par image dans la boucle), des pièces dessinées sans être visibles, et de la mise en page du texte au changement d'étape.

### 12.4 Essai de valeurs : ce qui est demandé et ce qui manque

Décision D88, cahier des charges 3.5 : le visiteur change une valeur, l'arche se transforme par une transition animée, tout ce qui en dépend suit, et rien n'est écrit dans les fichiers.

**Ce qui existe.** `Parameters.with()` rend un nouveau jeu de valeurs en mémoire, où tout ce qui dépend des valeurs changées par une formule est recalculé ; `ark.withParameters()` refait l'arche depuis ce jeu ; le jeu d'origine n'est pas touché (contrôle « une cote modifiée »). Rien de cela n'écrit dans un fichier.

**Ce que la mesure montre** (corps agrandi de 20 % en rayon et en longueur) : 112 valeurs suivent le rayon et 84 la longueur, surtout des cotes, des surfaces et des volumes. Les masses, le carburant, la population et le voyage ne suivent pas : l'auteur les donne comme des chiffres, sans formule qui les relie aux dimensions. Le recalcul partiel donne alors un résultat faux : le volume du bouclier de glace grandit, sa masse non, et sa masse volumique tombe de 927 à 670 kg/m³.

**Avancé à l'étape P3** (décision D101, section 13.2) : le contrôle de cohérence du point 3 ci-dessous existe depuis l'étape P3 pour les pièces de l'arche, sous la forme d'un balayage de toutes les valeurs que le modèle lit. L'étape P7 l'étend aux calques et aux modèles du simulateur, et part de sa liste.

**Ce qui est à faire, à l'étape P7 :**

1. **Relier partout où une relation existe.** Domaine par domaine, chaque valeur sans formule est examinée : ou bien elle dépend d'autres valeurs et reçoit une liaison, ou bien elle est une donnée libre et reste une entrée. Les liaisons sont des choix du projet, jamais attribués à l'auteur : elles vivent dans `app/contenu/representation/liaisons.yaml`, redonnent la valeur de la documentation aux valeurs par défaut (la compilation le vérifie), et ne changent aucune valeur de `docs/arche/`.
2. **Dire dans quel sens une relation se lit.** Si le corps grandit, ou bien le carburant grandit pour garder le même voyage, ou bien le carburant reste et le voyage s'allonge : chaque chaîne a une grandeur tenue fixe, choisie et affichée.
3. **Contrôler la cohérence du recalcul.** À la compilation, chaque entrée est poussée à ses bornes, et des invariants sont vérifiés : masses volumiques des matières inchangées, parts dont la somme vaut un, aucune valeur négative ni impossible. Un invariant rompu désigne une liaison manquante.
4. **Un seul jeu de valeurs modifiées** pour la visite : l'arche affichée, les calques et les modèles du simulateur le lisent tous. Les modèles de l'étape P2, qui se suffisent, sont alors comparés au recalcul général : ils doivent donner les mêmes résultats. L'interface liste ce qui a changé par rapport à la documentation, ce qui répond au motif de D82 (rien ne se propage en silence).
5. **La transition animée.** D'un jeu de valeurs à l'autre, le modèle calcule des arches intermédiaires et ne refait que les pièces dont la forme change, à cadence bornée (section 5, changement de forme). Le coût de cette reconstruction entre dans le budget.

**Ce qui vaut dès maintenant, pour les étapes P3 à P6 :** toute pièce ajoutée ou détaillée reste calculée depuis les paramètres et se refait en mémoire quand une valeur change, quelle que soit cette valeur. Pas de maillage, de texture, de réglage ni de nombre de pièces construit pour une seule arche, pas de valeur recopiée en dur dans une formule ou dans le code ; une valeur liée à une autre par construction reçoit sa liaison au moment où la pièce est écrite ; chaque étape rejoue le balayage sur ce qu'elle construit et tient sa liste.

## 13. Points arrêtés pendant l'étape P3

### 13.1 Détail selon la distance

Décision D103 ; mode d'emploi : `app/LISEZMOI.md`, « Détailler une pièce » ; règles du détail : `briefs/2.4-exterieur-detaille.md`, section 3.

Le contrat des pièces (`src/app/contracts.ts`) gagne :

| Champ | Sens |
|---|---|
| `reach` | portée en mètres : la pièce n'est dessinée que si la caméra est à moins de cette distance de la sphère qui entoure tous ses exemplaires. Elle vaut la taille du plus petit détail multipliée par le facteur de `representation/details.yaml` (1800 : un pixel et demi en 3840×2160 à 45° de champ) |
| `fades` | la pièce devient transparente à l'approche de sa portée, point par point |
| `follows` | le placement dépend de l'œil ; `step` : déplacement de l'œil, en mètres, au-delà duquel le rendu le rappelle (0 : à chaque image) |
| `shape(état, qualité, reuse)` | rend plusieurs niveaux de détail (`MeshLevel`), tous préparés au chargement ; le rendu choisit par la distance, avec une marge contre le clignotement, sans rien créer ni envoyer |
| `placement(état, reuse, œil)` | l'œil est donné dans le référentiel de la pièce ; sans œil, une pièce suiveuse n'a aucun exemplaire |

Une pièce répandue sur toute l'arche est toujours à portée : son détail proche est une pièce suiveuse. Les matrices des exemplaires étant en simple précision, le nœud d'une pièce à portée ou suiveuse est posé près d'elle en double précision. Le compte des triangles dessinés que donne la compilation ne comprend ni les pièces à portée ni les suiveuses : elles se mesurent sur les vues de contrôle (`node outils/vues-rendu.mjs --detail`), aux quatre distances de référence (45 km, 5 km, 50 m, contact).

Coût mesuré du mécanisme sur des pièces d'essai : aucun tampon ni programme créé en mouvement, environ 0,03 ms de travail de page par image, moins d'un kilo-octet alloué par image, dont la plus grande part dans le moteur.

Limites connues : la portée ne dépend ni de la taille de l'écran ni du champ ; le fondu n'existe qu'en bout de portée, pas entre deux niveaux ; la silhouette de mise en avant ignore le déplacement des sommets ; un élément montré par une seule pièce suiveuse n'a pas d'étiquette.

### 13.2 Balayage des valeurs

Décision D101 ; mode d'emploi : `app/LISEZMOI.md`, « Balayer les valeurs ».

- **Valeurs** : relevées à l'exécution, en enveloppant l'accès aux paramètres pendant que l'arche, ses pièces à huit états du voyage, ses points et ses obstacles se construisent ; s'y ajoutent les valeurs dont elles dépendent par formule ou par liaison. Une valeur lue par une pièce nouvelle entre d'elle-même dans le balayage. Les réglages de `representation/` ne sont pas déplacés : un réglage fait pour une seule arche se trahit par le défaut qu'il cause.
- **Déplacement** : 10 % vers le haut puis vers le bas, une unité pour un nombre de pièces, nombre par nombre dans une liste. Une valeur que le projet a déduite d'autres, déplacée seule, contredit sa propre formule : ses défauts ne sont donnés que pour information.
- **Invariants** : tout reste calculable ; aucune pièce n'en traverse une autre (une arête perce un triangle de plus d'un mètre, ou une pièce est enfermée dans une autre ; entre le corps qui tourne et une pièce fixe, même rayon au même point de l'axe) ; rien ne sort de son enveloppe (droite du cône d'ombre, silhouette, rayon hors tout, longueur tracée, jeux et ordre des pièces le long de l'axe, à 50 m près) ; les masses volumiques ne changent pas ; les parts font un ; les nombres de pièces suivent (ordre de symétrie, bouts de câble libres).
- **Liste** : `app/contenu/representation/ecarts.yaml` ; règles : `representation/balayage.yaml`. Chaque ligne a sa raison et son sort : `etape`, `P4`, `P7` avec l'une des quatre familles de la feuille de route, ou `admis`.
- **Ce qu'il ne voit pas** : un défaut de moins d'un mètre ; ce qui n'arrive qu'entre deux des huit états ; l'aggravation d'une paire déjà en défaut ; le secteur ouvert ; un réglage mal choisi qui ne casse aucun invariant.

### 13.3 Fichiers par groupe de pièces

Huit groupes (`corps`, `coupe`, `liaisons`, `propulsion`, `mat`, `boucliers`, `ciel`, `monde-interieur`) ont chacun leur fichier de pièces (`src/model/parts/`), de matières, de réglages de dessin (`representation/dessin/`), de vues de développement, de contrôles de rendu (`outils/rendu/controles/`) et de contrôles sous `node` (`tests/groupes/`). Le tableau de `app/LISEZMOI.md`, « Qui tient quels fichiers », fait foi.
