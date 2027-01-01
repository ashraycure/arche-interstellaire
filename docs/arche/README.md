# Documentation technique de l'arche

L'arche interstellaire décrite ici est l'œuvre de **Gilgamesh d'Uruk**, qui la développe depuis 2005 sur plusieurs forums, surtout dans [son fil du forum HardWare.fr](https://forum.hardware.fr/hfr/Discussions/Sciences/interstellaire-arrieres-enfants-sujet_55411_1.htm). Cette documentation rassemble ce qu'il en a dit, dans son dernier état connu, avec l'histoire de chaque choix. Elle n'a pas été relue par lui.

Pour commencer : [Vue d'ensemble](01-vue-d-ensemble.md).

## Les documents

| Document | On y trouve |
|---|---|
| [01 — Vue d'ensemble](01-vue-d-ensemble.md) | l'arche en quelques pages, ses pièces, ses chiffres principaux |
| [02 — Géométrie et rotation](02-geometrie-et-rotation.md) | formes, cotes, repères le long de l'axe, pesanteur |
| [03 — Paroi et structure](03-paroi-et-structure.md) | la coque vivante, ses couches, ses torons, sa résistance |
| [04 — Sol et océan](04-sol-et-ocean.md) | océan, plates-formes hexagonales, bords, terre, reliefs |
| [05 — Carte du monde intérieur](05-carte-interieure.md) | longitudes, circuit de l'eau douce, ville, îlots |
| [06 — Soleil intérieur](06-soleil-interieur.md) | la source de lumière, les jours et les nuits |
| [07 — Climat et vivant](07-climat-et-vivant.md) | compartiments, voiles, air, pluie, milieux naturels, arche de Noé |
| [08 — Propulsion](08-propulsion.md) | principe du moteur, poussée, vitesses d'éjection |
| [09 — Corolle, mât et palier](09-corolle-mat-et-palier.md) | les pièces fixes, les câbles, la bascule |
| [10 — Masses et carburant](10-masses-et-carburant.md) | bilan de masse, bouclier de glace, fusion |
| [11 — Énergie et chaleur](11-energie-et-chaleur.md) | centrales de bord, évacuation de la chaleur |
| [12 — Protection et risques](12-protection-et-risques.md) | bouclier d'eau, chocs, rayonnement, pannes |
| [13 — Construction et croissance](13-construction-et-croissance.md) | chantier, étapes, camp de base |
| [14 — Mission et trajectoire](14-mission-et-trajectoire.md) | les phases du voyage, la frise |
| [15 — Principes de conception](15-principes-de-conception.md) | ce que l'auteur cherche, et pourquoi |
| [16 — Arrivée](16-arrivee.md) | cibles, installation, reproduction de l'arche |
| [17 — Population et vie à bord](17-population-et-vie-a-bord.md) | habitants, logements, nourriture, transports, mémoire |
| [18 — Liaisons et vaisseaux annexes](18-liaisons-et-vaisseaux-annexes.md) | communications, télescopes, navettes, sondes |
| [19 — Variantes étudiées](19-variantes-etudiees.md) | voile, autres moteurs, autres missions |
| [20 — Chronologie du design](20-chronologie.md) | les états successifs de l'arche depuis 2005 |

Tableaux tirés des fichiers de données : [glossaire](vues/glossaire.md), [paramètres](vues/parametres.md) par domaine, [contradictions](vues/contradictions.md), [questions ouvertes](vues/questions.md), [lacunes](vues/lacunes.md), et les passages exacts cités dans les documents, par source : [HardWare.fr](vues/references-hfr.md) et [Futura-Sciences](vues/references-futura.md), année par année, [strangepaths](vues/references-strangepaths.md), [conquête spatiale](vues/references-astronautique.md), [wiki, article, blog et vidéos](vues/references-pages.md), [exposé de 2015](vues/references-pdf.md).

## Ce que valent les informations

Chaque affirmation technique porte une marque :

| Marque | Sens |
|---|---|
| `[S …]` | **sourcé** : l'auteur l'a écrit ou dessiné |
| `[D …]` | **déduit** : calculé ou mesuré à partir de ce qu'il a donné |
| `[E …]` | **extrapolé** : choix de ce projet, faute d'information ; n'engage pas l'auteur |

Dans la marque, chaque identifiant se clique. [`t42071033-015`](vues/references-hfr-2015.md#t42071033-015) désigne un passage précis d'un message : le lien mène à la citation exacte, avec l'adresse du message. [`corps.longueur`](vues/parametres-geometrie.md#corps.longueur) désigne un paramètre : le lien mène à sa valeur, à ses sources et à ses valeurs antérieures. [`sol-q03`](vues/questions.md#sol-q03) désigne une entrée des registres : une contradiction (`c`), une question (`q`) ou une lacune (`l`). Chaque entrée donne en retour les documents qui la citent.

Les schémas des documents sont tracés par ce projet à partir des paramètres : aucun n'est de l'auteur, et leur légende le rappelle. Les dessins de l'auteur sont cités par leur nom de fichier, qui mène à l'image.

Trois règles expliquent le reste :

- **La dernière déclaration de l'auteur fait foi.** Les valeurs qu'elle remplace restent dans l'historique.
- **On ne corrige pas l'auteur.** Quand un de ses calculs ne tombe pas juste, sa valeur est conservée et l'écart est écrit.
- **Ses récits ne sont pas des plans.** Ce qui n'est connu que par une nouvelle est signalé comme tel.

## Les données

| Fichiers | Contenu |
|---|---|
| [`nomenclature.yaml`](nomenclature.yaml) | les éléments de l'arche, leurs noms et leur place |
| [`parametres/*.yaml`](parametres/) | les valeurs, par domaine : c'est ce que lit l'application |
| [`registres/*.yaml`](registres/) | contradictions, questions, lacunes, par domaine |
| [`milieux/`](milieux/LISEZMOI.md) | les milieux naturels : aspect, plantes, animaux |
| [`carte/`](carte/LISEZMOI.md) | les hexagones du sol, un par ligne, avec leur place et leur milieu naturel : le relevé de la carte de l'auteur, et la carte du projet, qui se referme sur le tour |
| [`schemas/`](schemas/) | les schémas des documents, générés ; ne pas les modifier à la main |
| [`vues/`](vues/) | tableaux générés ; ne pas les modifier à la main |

Format et règles : [`docs/projet/briefs/1.7-arbitrage.md`](../projet/briefs/1.7-arbitrage.md) et [`docs/projet/briefs/1.8-redaction.md`](../projet/briefs/1.8-redaction.md). Outils : [`outils/documentation/LISEZMOI.md`](../../outils/documentation/LISEZMOI.md).
