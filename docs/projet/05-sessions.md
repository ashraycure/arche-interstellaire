# Feuille de route : une session par grande étape

La phase 1 se termine en quatre étapes. Chacune se lance par **un seul prompt**, dans une session ouverte dans le dossier du projet avec le modèle indiqué. La session d'étape orchestre elle-même ses sous-tâches et les confie au bon modèle. On ne lance pas deux étapes en même temps.

| Étape | Contenu | Modèle de la session | Dépend de | Ordre de grandeur |
|---|---|---|---|---|
| E1 | **Collecte complète** : autres sources, mise à jour du fil, dernière reprise dans les archives du web | Opus | — | 1 à 2 millions de jetons Opus |
| E2 | **Lecture** : tri des nouveaux textes, analyse de toutes les images et des PDF | Opus | E1 | 4 à 6 millions de jetons Sonnet |
| E3 | **Extraction des faits**, toutes sources | Opus | E2 | 8 à 16 millions de jetons Sonnet annoncés ; une trentaine mesurés |
| E4 | **Documentation** : arbitrage, rédaction, vérification des chiffres | Opus (D60) | E3 | 1 à 2 millions Fable et 3 millions Opus annoncés ; environ 11 millions Opus mesurés |

Les ordres de grandeur sont des estimations tirées du coût mesuré pendant le tri des messages ; ils servent à décider du moment où lancer une étape, pas à la facturer.

On collecte tout avant de lire : une image retrouvée en taille réelle sur une autre source remplace la vignette du fil, et l'outillage de lecture n'est réglé qu'une fois, sur l'ensemble.

Après E4 vient le jalon : la documentation est relue et validée avant toute 3D.

## Prompts

```text
Exécute l'étape E1 de docs/projet/05-sessions.md.
```

Même phrase pour E2, E3 et E4, en changeant le numéro. Pour savoir où on en est, dans n'importe quelle session : « Lis docs/projet/ETAT.md et dis-moi quelle étape lancer. »

## Point de départ

La phase 1 est faite : sources collectées (E1), lues (E2), transformées en faits (E3), arbitrées et rédigées (E4). La documentation est dans `docs/arche/`, à commencer par `README.md` et `01-vue-d-ensemble.md`. Le responsable du projet l'a validée le 2027-01-01 (décision D70). La phase 2 a commencé : Babylon.js est retenu (étape P1, décision D76), l'architecture est arrêtée et la maquette tourne (étape P2, `architecture.md`, `app/`). La suite est l'étape P3.

## Règles de la session d'étape

1. **Lire** `CLAUDE.md`, `ETAT.md`, la section de l'étape ci-dessous, puis les briefs qu'elle cite. Les briefs fixent le détail ; cette page fixe l'enchaînement.
2. **Reprendre avant de produire.** Regarder l'état du dépôt. S'il reste du travail non publié d'une session précédente, le vérifier puis le publier avant toute autre chose ; pour des scripts modifiés, la vérification est une non-régression : relancés, ils doivent reproduire à l'identique les fichiers déjà publiés, et les validateurs doivent accepter les données existantes. Ne jamais refaire ce qui est déjà fait : repartir de ce que `ETAT.md` et les fichiers présents attestent.
3. **Déléguer au bon modèle**, par sous-agents :
   - code et outillage : Opus ;
   - lecture en volume (tri, images, PDF, extraction) : Sonnet, un sous-agent par lot, par vagues de huit au plus, chaque lot contrôlé par son validateur, un lot non conforme relancé une fois ;
   - jugement d'un essai et révision d'un brief : un sous-agent Fable, à qui l'on donne l'essai et les sources, et qui regarde lui-même les pièces.

   Un passage complet de plusieurs dizaines de lots peut être confié à un agent orchestrateur par volet, qui lance lui-même les sous-agents de lecture par vagues de cinq, contrôle chaque lot par son validateur, relance une fois un lot non conforme et fait la fusion. La session d'étape garde les essais, leur jugement, les briefs et la vérification finale (décision D49).

   Cette répartition est la règle par défaut, pas une obligation de découpage : quand une sous-tâche mêle deux types de travail et qu'un seul agent, sur un seul modèle, donne un résultat plus fiable, plus pertinent ou plus rapide, on ne la coupe pas en deux pour suivre le tableau à la lettre. Le critère est la qualité du résultat, jamais la facilité de mise en œuvre (décisions D37 et D38).
4. **Ne pas faire la queue.** Les sous-tâches indépendantes se lancent en même temps, dès le début de l'étape : une sous-tâche n'attend une autre que si elle a besoin de son résultat, et seulement le temps que ce résultat existe sur le disque. Pendant que les sous-agents travaillent, la session fait elle-même ce qui peut l'être (documentation, rapport, contrôles). Deux limites : un seul demandeur à la fois par site ou service externe, et jamais deux agents qui écrivent le même fichier. Chaque point d'étape dit d'abord si l'on a presque fini, ce qui reste réellement à faire et une durée estimée ; un statut de données (« à reprendre », « perdu ») n'est pas du travail restant et se dit autrement (décision D42).
5. **Essai avant exécution.** Toute lecture en volume commence par un essai sur trois lots, jugé avant de traiter le reste. Si le jugement révise le brief, l'essai est refait une fois.
6. **Ne s'arrêter pour demander que si** une décision revient au responsable du projet : accès qui exige un compte, téléchargement de vidéos, dépense très supérieure à l'ordre de grandeur annoncé, contradiction que les sources ne tranchent pas. Le reste se décide dans l'étape et se consigne dans `03-decisions.md`.
7. **Vérifier indépendamment** avant de clore : un sous-agent qui n'a pas produit le résultat le recontrôle sur les fichiers (couverture, cohérence avec les sources par sondage), en plus des validateurs.
8. **Clore** : mettre à jour `ETAT.md` et cette page (étape faite, écarts, ce qui reste), contrôler l'absence de données personnelles dans les fichiers suivis, puis commit et envoi sur le dépôt. L'identité et l'accès sont réglés dans le dépôt : ne jamais toucher à la configuration globale de git ni utiliser l'outil `gh`.
9. **Rendre un bilan court** : ce qui est fait, les chiffres, ce qui n'a pas pu être fait ou vérifié, les décisions prises en route.
10. **Tailler les tests.** Aucun test, aucune mesure, aucune série de captures prévus pour durer plus de 20 minutes ne se lance sans l'accord explicite du responsable du projet, demandé avant le lancement avec la durée annoncée ; cela vaut pour la session et pour chaque sous-agent, dont le brief porte la règle et un plafond de temps. Un test se taille à la question posée : on cherche d'abord le plus court essai qui y répond (décision D104).

### Deux régimes de travail

Ce qui prend du temps n'est pas la difficulté d'une tâche mais le nombre de pas qu'elle demande à un agent et le poids de chaque pas (décision D114). Mesuré à l'étape P3 : un pas d'agent coûte 35 à 60 secondes quel que soit son contenu, parce que l'agent relit à chaque fois tout ce qu'il a accumulé (400 000 à 750 000 jetons après un ou deux tours) ; une correction de quelques dizaines de lignes en demande quinze à trente, soit vingt à trente minutes. La même correction faite directement par la session : quelques minutes.

1. **Construire ou retoucher.** *Construire* (un lot de pièces, un mécanisme, plusieurs centaines de lignes, plusieurs fichiers que personne d'autre ne touche) se confie à des agents en parallèle, chacun dans sa copie de travail, avec un brief. *Retoucher* (une remarque après essai, un réglage, un défaut localisé : quelques dizaines de lignes, un à trois fichiers, endroit connu) se fait **directement par la session**, dans le dépôt principal, une remarque à la fois : ni agent, ni copie, ni fusion. Dans le doute, c'est une retouche.
2. **Les remarques du responsable du projet sont des retouches**, traitées dès qu'elles arrivent et avant le reste, sauf si l'une d'elles demande manifestement de construire ; dans ce cas on le lui dit, avec la durée prévue, avant de lancer.
3. **La boucle la plus courte passe par son écran.** Le serveur de développement recharge l'application à chaque fichier modifié : pour une retouche, on modifie, il regarde. Pas de capture ni de planche pour lui montrer ce qu'il verra lui-même ; une capture sert quand il n'est pas devant l'application, ou pour comparer deux partis.
4. **Vérifier léger en cours de route, complet aux jalons.** Pendant le travail : les types et le seul fichier de contrôles concerné (`npm run types`, `npx vitest run tests/<fichier>`), soit quelques secondes. Avant de valider une retouche : `npm run controle`, une demi-minute (compilation, types, et tous les contrôles sauf les trois fichiers lourds : parcours, balayage, bascule). La suite entière (`npm test`), une fois, avant de valider dans le dépôt principal un changement qui touche au modèle ou au rendu. Le balayage, le contrôle du passage de la corolle et le contrôle de rendu dans les deux modes, à la fusion d'un lot et à la clôture.
5. **Proportionner les exigences.** Un contrôle chiffré avec sa faute volontaire vaut pour un calcul (rendu, cote, formule, trajet) : une erreur y est invisible à l'œil. Un réglage d'interface ou d'aspect se juge à l'écran, par le responsable du projet ; on n'en fait pas un mini-projet.
6. **Des agents neufs, des consignes courtes.** On ne relance pas un agent au-delà d'un second tour : son contexte rend chaque pas plus lent. Pour une tâche ciblée, le brief désigne les deux ou trois fichiers utiles au lieu de faire relire toute l'architecture. À l'essai depuis l'étape P3, sur accord du responsable du projet : une petite tâche confiée à un agent peut l'être à un modèle plus rapide qu'Opus (Sonnet) ; on note la durée et les erreurs, pour juger.
7. **Montrer tôt, couper tôt.** Chaque lancement annonce sa durée. Un agent rend un premier résultat au bout de quinze à vingt minutes, même incomplet ; passé la durée annoncée, la session le fait rendre sans attendre qu'on le lui demande.
8. **Fusionner peu.** Chaque copie de travail à réunir coûte (conflits dans les fichiers communs, contrôles rejoués) : vingt à cinquante-cinq minutes pour sept à dix copies à l'étape P3. Les copies se réservent aux lots qui construisent ; les contrôles complets se rejouent une fois à la fin de la réunion, pas après chaque fusion.
9. **Un agent seulement quand il apporte quelque chose** (décision D119). Il se justifie dans trois cas : plusieurs lots à construire en même temps, que personne d'autre ne touche (c'est le cas de l'étape P4) ; une lecture large, dont seule la conclusion compte ; une vérification qui doit rester indépendante de celui qui a produit. Hors de ces cas, la session fait elle-même : une retouche, une tâche dont l'endroit est connu, un travail pour lequel elle a déjà le contexte, ou dont le brief serait plus long à écrire que le travail à faire. Le tableau des modèles par type de tâche dit quel modèle prend une tâche confiée, pas qu'il faut la confier.

## E1 — Collecte complète

Briefs : `1.3-autres-sources.md`, et pour le fil `outils/collecte/LISEZMOI.md`.

1. Reprise des travaux préalables (règle 2) : non-régression des scripts réécrits en anglais, contrôle de l'outillage des images, publication. La reconnaissance des autres sources est faite : ne pas la refaire.
2. Collecte de chaque source d'après `sources/autres/reconnaissance.md`, dans l'ordre de priorité du brief : pages brutes, textes au format des messages du fil, images et pièces jointes avec leur manifeste.
3. Mise à jour du fil HardWare.fr (pages, messages, nouveaux médias), s'il a bougé depuis la reconnaissance.
4. Dernière reprise dans les archives du web pour les adresses `a_reprendre` et les images perdues de l'auteur, si l'index des captures répond ; sinon elles restent `a_reprendre`.
5. Rapprochement : pour chaque image manquante ou en vignette sur le fil, chercher sa version dans les autres sources. Résultat dans un inventaire unique de tous les médias, toutes sources, qui indique pour chaque image sa meilleure version disponible.

Fait quand : chaque source du brief a un statut (collectée, vide, inaccessible et pourquoi), l'inventaire unique existe, le rapport 1.3 liste les images du fil retrouvées ailleurs.

## E2 — Lecture

Briefs : `1.4-tri-messages.md` (grille), `1.5-analyse-images.md`.

1. Revoir et adapter l'outillage existant de `outils/analyse` à toutes les sources, sans le réécrire. Il a été écrit pour le fil seul, avant la collecte des autres sources ; la revue porte au moins sur ces points :
   - **lots d'images** (`preparer_lots_images.py`) : il ne lit que le manifeste et les messages du fil, et refuse tout identifiant de message qui n'est pas de la forme `t<nombre>`. Il doit partir de l'inventaire unique `sources/medias.jsonl` : fichier à décrire = `meilleure_version` ; substitution du fichier dans les lots déjà composés quand une meilleure version vient d'une autre source (liste dans `sources/medias-rapport.md`) ; images nouvelles et `versions_voisines` dans des lots ajoutés à la suite, sans renuméroter les 38 lots ; contexte pris dans les messages et les pages de la source qui porte l'image (identifiants `fs-`, `sp-`, `cs-`, `sn-` ; pièces jointes ; images d'une page de wiki ou de l'article, qui n'ont pas de message) ;
   - **fiches d'images** (`valider_fiches_images.py`) : les champs `message` et `rang` doivent accepter ces sources, et `sources/analyses/images.jsonl` doit donner les occurrences dans toutes les sources, pour que l'étape E3 retrouve la description d'un repère `[image N]` quel que soit le message ;
   - **brief 1.5** : à réviser pour les cas que le fil n'avait pas : versions voisines d'un même schéma (décrire chacune et dire ce qui change), formules qui n'existent qu'en image (23 sur strangepaths : en transcrire la source), images au texte anglais, images sans message ;
   - **lots de textes** (`preparer_lots.py`, `valider_etiquettes.py`) : chemins fixés sur `sources/hfr` ; il faut des lots par source pour les messages des trois forums, et une forme de lot pour les pages (`pages.jsonl`, `blog.jsonl`) et les sous-titres ; tenir compte de `langue` et de `retrolien` ; intégrer à la grille les thèmes libres apparus au premier tri (`ETAT.md`) sans toucher aux 53 lots déjà étiquetés ;
   - **tri des PDF** : pas encore outillé ; 36 PDF acquis, toutes sources ;
   - **non-régression** : relancés, les scripts adaptés redonnent à l'identique les 53 lots de textes et les étiquettes du fil ; les 38 lots d'images ne changent que par les substitutions voulues.
   L'essai sur trois lots d'images comprend au moins un lot venu des nouvelles sources.
2. Tri des textes de l'auteur venus des autres sources et des nouveaux messages du fil, avec la grille 1.4.
3. Images : essai sur trois lots, dont celui de `t74556255-01.png` ; jugement ; analyse de toutes les images dans leur meilleure version ; double description des schémas de référence et comparaison des deux.
4. PDF : tri de pertinence, puis lecture des seuls documents liés à l'arche.

Fait quand : chaque texte de l'auteur a son étiquette, chaque image distincte sa fiche, chaque PDF sa ligne de tri, et les désaccords entre doubles descriptions sont listés.

## E3 — Extraction des faits

Brief : `1.6-extraction-faits.md`, sous-étapes B à F.

1. Outillage : lots d'extraction avec les descriptions d'images insérées et la nomenclature en tête, validateur avec contrôle des citations, fusion, comparateur.
2. Essai en double extraction sur trois lots ; jugement, qui fixe aussi l'ampleur de la relecture des oublis.
3. Extraction complète des messages du fil, relecture des oublis, puis extraction des autres sources et des PDF de l'auteur.
4. Fusion en une base unique de faits, avec son rapport.

Fait quand : chaque message retenu a au moins une ligne, toutes les citations sont vérifiées, le rapport donne les faits par élément, par thème et par année, et un sondage indépendant de cinquante faits confirme leur fidélité.

## E4 — Documentation

Briefs : à écrire dans l'étape, après l'arbitrage.

Avant de lancer une lecture en volume, mesurer le coût sur l'essai et le rapporter à la limite d'usage : pendant E3, une trentaine d'agents de lecture lancés ensemble ont épuisé la fenêtre d'usage en cours. Les passages complets se reprennent sans perte si chaque orchestrateur écarte d'abord les lots déjà conformes (D56).

1. Arbitrage, par la session elle-même : regrouper les faits par élément et par grandeur, établir l'historique de chaque valeur, trancher les contradictions, fixer la géométrie en regardant les schémas de référence, arrêter la nomenclature définitive et le plan de `docs/arche/`.
2. Questions au responsable du projet, groupées en une fois, sur ce que les sources ne tranchent pas.
3. Rédaction des documents par thème et du fichier de paramètres, confiée à Opus.
4. Vérification : recalcul de cohérence des chiffres et contrôle de traçabilité, confiés à Opus ; relecture finale par la session.

Fait quand : la documentation se suffit à elle-même, chaque fait renvoie à sa source avec son niveau de confiance, le registre des lacunes et la liste des questions ouvertes existent.

## Phase 2 — Application 3D

Même fonctionnement : un prompt par étape, « Exécute l'étape P3 de docs/projet/05-sessions.md ». Le découpage suit le plan (`02-plan.md`, étapes 2.1 à 2.9), revu à la fin de l'étape P2 pour le parcours guidé (décision D72) : chaque étape de détail écrit aussi les étapes du parcours qui montrent ce qu'elle construit.

| Étape | Contenu | Plan | Modèle de la session | Dépend de |
|---|---|---|---|---|
| P1 | **Comparatif mesuré des technologies** : protocole, prototypes sur les points durs, recommandation. **Fait : Babylon.js** | 2.1 | Fable | validation de la documentation |
| P2 | **Architecture et maquette** : architecture, budget de performance, catalogues des calques et du simulateur, maquette jouable aux cotes exactes. **Faite** | 2.2, 2.3 | Fable | P1 |
| P2bis | **Habillage** : tout ce qui n'est pas l'image 3D (titre, frise, panneau de texte, fiches, menus, fenêtres, commandes), refait d'après des croquis arrêtés avec le responsable du projet. **Faite** | 2.3 | Fable | P2 |
| P3 | **Extérieur détaillé** : coque, corolle et moteurs, mât, câbles, boucliers, glace, sphère, radars, quais et navettes, ciel | 2.4 | Opus | P2 |
| P4 | **Intérieur détaillé** : océan, plates-formes, reliefs, milieux et végétation, fleuve, ville, voiles, tente froide, soleil intérieur, jour et nuit | 2.5 | Opus | P3 |
| P5 | **Interface et information** : fiches, « en savoir plus », frise, vol libre complet, manette, deux langues, accessibilité, mode photo | 2.6 | Opus | P4 |
| P6 | **Construction et voyage** : croissance, Départ, phases, passage de la corolle à la proue, arrivée, deux destinations ; décor en 3D (astéroïde du chantier, Jupiter, Soleil, système d'arrivée) ; parcours guidé complet | 2.7 | Opus | P5 |
| P7 | **Fonctions complémentaires** : éclatés et coupes, calques, simulateur, comparateur d'échelle, vue infrarouge | 2.8 | Opus | P6 |
| P8 | **Optimisation et ouverture** : machines modestes, mise en ligne, guide de contribution, contrôles automatiques | 2.9, 0.2 | Opus | P7 |

Règles propres à la phase 2, en plus des neuf règles de la session d'étape :

- **L'architecture fait foi** (`architecture.md`). Une étape qui doit s'en écarter l'écrit dans `03-decisions.md` et met le document à jour ; elle ne le contourne pas dans le code.
- **Rien ne se clôt sans mesure ni captures.** Chaque étape rejoue les contrôles (`npm test`, `npm run controler-rendu`), mesure le parcours contre le budget, une fois, à la clôture, dans une forme courte proposée au responsable du projet et sur son accord (`npm run mesurer`, architecture 10.2, décision D104 ; les causes se cherchent par essais de quelques dizaines de secondes sur un tronçon) et relit une capture par étape du parcours. Un agent qui n'a rien produit regarde les images : à l'étape P1, une lumière fausse avait échappé à celui qui l'avait écrite.
- **Chaque calcul de rendu nouveau a son contrôle chiffré**, ajouté à `controler-rendu`.
- **Un navigateur piloté ne montre jamais de fenêtre.**
- **Le contenu suit le code.** Une pièce nouvelle a sa présentation dans `app/contenu/elements/`, dans les deux langues, avec les termes du glossaire ; ce qu'une étape rend visible a ses étapes de parcours et ses points d'intérêt.
- **Toute pièce suit ses paramètres, en mémoire** (décision D88, architecture 12.4). Cela vaut pour toute valeur que le visiteur pourra changer, pas seulement pour la taille du corps. Rien n'est construit pour une seule arche : ni maillage, ni texture, ni réglage, ni nombre de pièces, ni valeur recopiée en dur dans une formule ou dans le code. Une valeur liée à une autre par construction reçoit sa liaison (`representation/liaisons.yaml`) quand la pièce est écrite. Le contrôle « une cote modifiée », qui n'essayait qu'un cas, devient un **balayage** : chaque valeur numérique que le modèle lit est déplacée seule, vers le haut puis vers le bas, l'arche est refaite en mémoire, et des invariants généraux sont vérifiés (tout reste calculable, aucune pièce n'en traverse une autre ni ne sort de l'enveloppe que l'auteur lui fixe, les masses volumiques des matières ne changent pas, les parts font un, les nombres de pièces suivent). Chaque étape le rejoue sur ce qu'elle construit et tient la liste de ce qui ne suit pas, avec la raison : relation écrite dans l'étape, ou renvoyée à l'étape P7.
- **Les images se montrent.** Le responsable du projet juge sur des captures et des chiffres, pas sur des choix techniques : chaque bilan d'étape lui montre ce qui a changé à l'écran.

### P1 — Comparatif des technologies

1. Protocole : critères (rendu, fluidité, temps de chargement, facilité de contribution au même rang, cahier des charges section 4), machines et mesures, candidats.
2. Prototypes jetables sur les points durs, avec les vraies cotes de `docs/arche/parametres/` : la silhouette entière (25 km) et un hexagone (960 m) dans la même scène ; le monde intérieur courbe éclairé par le fuseau ; un océan ; de la végétation en masse.
3. Mesures sur la même machine, captures relues, recommandation dans `docs/projet/techno.md`.

Fait quand : chaque candidat a ses mesures sur les mêmes scènes et le responsable du projet a choisi.

### P2 — Architecture et maquette

Briefs : `2.2-essai-materiaux.md`, `2.2-calques-et-modeles.md`, `2.3-maquette.md`. Résultat : `architecture.md`, `app/`, `mesures/`.

### P2bis — Habillage

Le premier habillage de la maquette a été jugé générique par le responsable du projet : il est refait entièrement (décision D92). L'étape a deux temps.

1. **Audit et maquettes.** Audit court de l'habillage existant ; cadrage (à qui l'on parle, principes, organisation de l'information) ; trois maquettes nettement différentes, à regarder dans un navigateur, sur de vraies images et de vrais textes : `prototypes/habillage/`. Elles portent le parcours (étape, frise, retour au cadrage, lecture automatique avec sa pause, vitesse des animations), le texte lié à l'image, la fiche d'un élément et ses sources en liens, les lieux, le vol libre, les deux langues, le crédit à l'auteur, et prévoient la place des calques, du simulateur, des coupes et du mode photo. Le responsable du projet choisit.
2. **Réalisation.** La maquette choisie remplace l'habillage de `app/src/ui/`, sans bibliothèque d'interface, textes dans `app/contenu/interface/`. Rien de l'habillage ne doit coûter à l'image 3D. Avec elle, deux fonctions du parcours (cahier des charges, 3.2) : la lecture automatique, mode par défaut, dont l'attente sur chaque étape se calcule d'après la longueur du texte affiché dans la langue en cours, et qui se met en pause dès que le visiteur prend la main ; la vitesse des animations, réglable. Leur logique est pure et contrôlée sous `node`, comme le reste du parcours ; le banc intégré garde son propre rythme, fixe.

Fait quand : une maquette est choisie ; l'application la porte dans les deux langues, avec la lecture automatique et le réglage de vitesse, au clavier comme à la souris ; les contrastes sont contrôlés par le calcul ; le budget de fluidité tient toujours ; les captures du parcours sont relues. L'étape P5 (fiches complètes, frise complète, vol libre complet) construit ensuite sur cet habillage.

### P3 — Extérieur détaillé

Brief à écrire dans l'étape, d'après les documents 03 (coque, torons, épiderme), 08 et 09 (corolle, moteurs, mât, câbles, palier), 10 et 12 (glace, bouclier d'eau), 18 (radars, quais, navettes) et 14 (« Le ciel pendant le voyage »).

0. D'abord la fluidité, restée sans preuve depuis l'étape P2 (D86, D97, `mesures/maquette.md` et `mesures/p2bis.md`) : campagne complète, trois passages, machine au repos, dans les deux modes ; établir la cause des images isolées trop longues et de la baisse mesurée au processeur ralenti en WebGPU ; corriger ; remesurer avant d'ajouter du détail.
1. Matières et détail de chaque pièce extérieure, du plus loin au plus près : ce qu'on voit à 45 km, à 5 km, à 50 m, au contact. Coque striée de loin, bourrelets réels de près ; corolle allumée et éteinte, jets ; glace ; ciel et étoiles vus de l'arche.
2. Lumière du dehors : il n'y a pas de soleil proche pendant le voyage. Décider, images à l'appui, comment l'arche se voit (lueur de la corolle, étoiles, appoint), et le soumettre au responsable du projet.
3. Chapitres du parcours sur l'extérieur ; points d'intérêt ; présentations des éléments. Parmi eux, **la paroi en coupe** : ses couches, du vide au sol (document 03), montrées dans le parcours et non reportées à l'étape P7 (cahier des charges, 3.2).
4. Première mesure sur une machine modeste, par le banc intégré (`?banc=1`, architecture 10.3).

Fait quand : chaque pièce extérieure de la table de couverture a son niveau de détail proche ; le budget tient dans les deux modes de rendu ; les captures du parcours sont relues ; la mesure sur machine modeste est consignée, ou son absence dite.

### P4 — Intérieur détaillé

Brief à écrire dans l'étape, d'après les documents 04, 05, 06, 07 et 17, `docs/arche/carte/` et `docs/arche/milieux/`.

À trancher en ouvrant l'étape, avant tout détail : **comment les données qui ne sont pas des formules suivent une valeur changée** (décision D88). Le monde intérieur repose sur des fichiers et des nombres fixes, faits en partie à la main : la carte du sol et ses cases, leur nombre, le tracé du fleuve, la place des milieux, de la ville et des îlots (`docs/arche/carte/`, `docs/arche/milieux/`). Quand une valeur dont ils dépendent change (taille du corps, taille d'un hexagone, part des terres, nombre de reliefs ou de compartiments), le recalcul ne peut que les étirer : un corps plus long garde ses 11 rangées, plus larges. Deux voies, soumises au responsable du projet, images à l'appui : étirer, dans une plage bornée et dite au visiteur ; ou produire ces données depuis les paramètres, avec des règles de placement. Le choix peut différer d'une donnée à l'autre ; il s'inscrit dans `03-decisions.md` et précède l'écriture des hexagones, de leur assemblage et de la végétation, qui se construisent dessus.

0. Deux essais courts avant d'écrire : l'océan, puis une case d'arbres, en matériaux par nœuds (architecture, 12.1). Si l'un résiste, il s'écrit en programme complet, par décision écrite.
1. Océan (vagues, rives, bordures des plates-formes), puis sol et reliefs. Les reliefs sont, selon l'auteur, des crêtes de section triangulaire aux flancs étagés en terrasses, sans roche massive, chaque flanc large d'environ un hexagone : le détail part de là et de la carte régularisée (`ETAT.md`), et se soumet au responsable du projet, images à l'appui. Dans la maquette, des terrasses fines et grises, vues de loin, ont été prises pour un défaut d'affichage : c'est la lisibilité qui est à soigner, pas le principe. La forme générale redessinée ensuite (contreforts, replats et abrupts, sommets et cols) est validée par le responsable du projet ; son aspect ne l'est pas : à l'écran, un relief doit ressembler à une montagne, pas à un escalier. C'est le travail de cette étape (pentes, roche, végétation d'altitude, terrasses fondues dans le relief).
2. Milieux naturels et végétation en masse, case par case ; fleuve ; ville ; îlots ; cabines et leurs câbles.
3. Soleil intérieur (mosaïque, éclat), voiles climatiques, tente froide, ciel intérieur : le sol d'en face, à dix kilomètres. Jour, aube, soir et nuit (`heure`). L'air bleuit le lointain sans le blanchir : le voile se calcule couleur par couleur, et son dosage se juge sur des images.
4. Chapitres du parcours sur l'intérieur ; points d'intérêt ; présentations. Parmi eux, deux vues en coupe montrées dans le parcours : **un hexagone du sol**, avec la mer dessous et la paroi, et **l'assemblage des hexagones** entre eux (documents 04 et 05).

Fait quand : le monde intérieur se lit de 5 km comme du sol ; le budget tient avec toute la végétation ; les données de l'intérieur suivent une valeur changée de la façon arrêtée, et le balayage le vérifie ; ne sont repris ni les défauts relevés sur le prototype (`ETAT.md`), ni aucune image des sources.

### P5 — Interface et information

1. Fiches des éléments : ce que c'est d'abord, les chiffres ensuite, la source et la confiance derrière « en savoir plus » (cahier des charges, 3.3 ; architecture, 4.3 et 8). Passages cités tirés des références de la documentation. Une source est un lien vers le message ou le média, avec un court texte qui dit ce que c'est ; jamais un identifiant technique.
2. Texte et image liés : dans le texte d'une étape, les mots qui désignent un élément visible sont mis en avant, et les survoler met l'élément en avant sur l'arche (et l'inverse). Les éléments cités sont déclarés dans le contenu du parcours, pas devinés dans le texte.
3. Frise complète ; désignation des éléments ; raccourcis vers les points d'intérêt. Caméra d'une vue du parcours : glisser, molette, retour au cadrage, au doigt et à la manette comme à la souris.
4. Vol libre complet : vaisseau dehors, drone dedans, clavier et manette, pilotage arcade et pilotage à physique réaliste.
5. Deux langues partout ; accessibilité ; mode photo.

Fait quand : chaque élément représenté a sa fiche dans les deux langues, et tout se fait au clavier comme à la manette.

### P6 — Construction et voyage

D'après les documents 13, 14, 16 et 09 (« Passer la corolle à la proue »).

1. Variables d'état `croissance`, `date` et `destination` mises en œuvre : chantier, corps qui grandit, glace qui s'accumule puis fond, quatre phases, passage de la corolle (paires de pétales, reprise des haubans), arrivée.
2. Les calculs pas à pas (croissance, usure de la glace, profil du voyage) programmés dans le modèle et contrôlés contre la documentation.
3. **Le décor autour de l'arche, en 3D** (décision D94) : l'astéroïde glacé du chantier et ses installations, Jupiter et le Soleil vus de là, à leur taille apparente calculée ; à l'arrivée, l'étoile (Epsilon Eridani ou Proxima) et les petits corps glacés près desquels l'arche se met en orbite. L'auteur donne le lieu du chantier et ce que l'arche cherche à l'arrivée, pas leur aspect : ce qui est imaginé est un choix du projet, inscrit au registre, soumis au responsable du projet images à l'appui, et signalé comme tel au visiteur. Derrière le panneau de l'habillage, seules les étoiles se voient (brief 2.3 bis).
4. Parcours guidé complet, de la construction à l'arrêt, pour les deux destinations ; frise du voyage.

Fait quand : le parcours raconte l'arche d'un bout à l'autre sans coupure, dans son décor (chantier, voyage, arrivée), et chaque état affiché retombe sur les valeurs de la documentation.

### P7 — Fonctions complémentaires

1. Calques : affichage des supports, d'abord les calques prêts de priorité 1 (`app/contenu/calques/`).
2. Simulateur : les modèles prêts de priorité 1 d'abord (`app/contenu/simulateur/`), avec leurs effets visibles sur le modèle. La compilation gagne un contrôle aux bornes de chaque entrée (part au-delà de 100 %, vitesse au-delà de celle de la lumière, valeur négative ou non calculable) : la vérification de l'étape P2 a montré que les modèles, justes aux valeurs par défaut, peuvent déraper au bout des curseurs.
3. Essai de valeurs (décision D88, architecture 12.4) : relier chaque valeur à ce dont elle dépend, domaine par domaine, partout où une relation existe ; dire pour chaque chaîne ce qui est tenu fixe ; contrôle de cohérence du recalcul aux bornes ; un seul jeu de valeurs modifiées pour l'arche, les calques et les modèles ; transition animée d'une arche à l'autre ; bouton de retour aux valeurs de la documentation. Rien n'est écrit dans les fichiers de l'arche. Les sens de lecture des relations sont soumis au responsable du projet.
   Point de départ : la liste tenue depuis l'étape P3 par le balayage (règle « Toute pièce suit ses paramètres »), étendue ici aux calques et aux modèles. Elle n'est pas à refaire à la main, valeur par valeur. Ce qui ne suit pas relève de quatre familles, quelle que soit la valeur changée :
   - **Valeurs données comme des chiffres**, sans relation écrite avec ce dont elles dépendent (masses, population, débits, puissances, durées du voyage) : une liaison, ou le statut d'entrée libre.
   - **Boucles**, où plusieurs valeurs se définissent l'une par l'autre (masses de départ, finale et de glace) : le recalcul les coupe aujourd'hui selon l'ordre alphabétique ; chaque boucle reçoit sa grandeur tenue fixe, choisie et affichée.
   - **Relations enfermées dans un modèle du simulateur** et absentes du recalcul général (règle d'échelle des masses, durées des phases) : elles passent dans le recalcul, et le modèle les lit.
   - **Grandeurs qu'une pièce déduit au lieu de les tenir** (masse volumique tirée d'une masse et d'un volume) et **données en fichiers ou en nombres fixes** (carte, nombres de pièces) : selon les choix faits à l'étape P4.
   Exemple qui a servi à établir ces familles : un corps allongé de 1 km. Les formes suivent ; la masse du corps, la glace, la durée du voyage, la population, la pluie et la carte ne suivent pas, et la masse volumique de la glace tombe de 927 à 897 kg/m³.
4. Éclatés et coupes (`eclate`), en outil libre : les coupes du parcours (paroi, hexagone, assemblage) sont livrées aux étapes P3 et P4 ; comparateur d'échelle ; vue infrarouge (décision D71).

Fait quand : chaque calque et chaque modèle affiché passe ses contrôles dans l'application, et ce qui n'est pas affiché est listé avec la raison ; une valeur changée à l'écran transforme l'arche sans rechargement, aucun invariant du recalcul n'est rompu aux bornes, et les valeurs restées sans relation sont listées avec la raison.

### P8 — Optimisation et ouverture

Mesures sur machines modestes, corrections ; mise en ligne automatique depuis la branche principale ; puis l'étape 0.2 du plan (licences, guide pour débutant, guide de contribution, contrôles automatiques), sur décision d'ouvrir (D23).

### Ce que la phase 1 donne à l'application

- `docs/arche/parametres/*.yaml` : valeurs, unités, confiance, sources, historique ; les formules alimentent le simulateur (`{id}` en unités SI).
- `docs/arche/nomenclature.yaml` : éléments, parents, noms ; identifiants des fiches.
- `docs/arche/registres/*.yaml`, champ `reponse` : choix de représentation arrêtés par le responsable du projet.
- Silhouette et repères le long de l'axe : document 02. Couches de la paroi : 03. Carte du sol : 05. Lumière et climat : 06, 07. Frise du voyage : 14. Étapes de croissance : 13.

## Suivi

| Étape | État |
|---|---|
| Préalable, publié | archive du fil, tri des 1 317 messages, nomenclature provisoire, médias du fil, outillage des images, scripts aux identifiants anglais, reconnaissance des autres sources |
| E1 | **faite le 2026-12-31.** Toutes les sources du brief ont un statut ; inventaire unique dans `sources/medias.jsonl` ; bilan dans `sources/autres/rapport-1.3.md`. Écarts : 28 fils de plus que prévu dans les forums (D39, D40, D41) ; sous-titres relevés par navigateur piloté ; aucune image nouvelle pour le fil dans les archives du web. Reste : 23 adresses du fil et six fils de groupes de discussion à reprendre, sans enjeu ; éditions de messages anciens du fil non recherchées. |
| E2 | **faite le 2026-12-31.** 871 textes des autres sources étiquetés (grille en version 3), 421 images décrites dans leur meilleure version (481 fichiers couverts), 36 PDF triés dont un document de l'auteur lu en entier, 65 schémas de référence décrits deux fois et leurs désaccords listés. Écarts : essai des images refait sur deux lots et non trois (D45) ; passages complets confiés à des agents orchestrateurs (D49) ; treize pages du wiki d'attribution incertaine (D47). Reste : rien de bloquant ; les désaccords de géométrie se tranchent à l'étape E4, image sous les yeux. |
| E3 | **faite le 2026-12-31.** 20 267 faits tirés de 1 271 textes, toutes sources, en 241 lots ; chaque citation contrôlée par programme ; rapport dans `sources/faits/rapport-1.6.md`. Écarts : essai sur quatre lots et non trois (D52) ; brief révisé après l'essai, surtout pour les images (D53) ; pas de relecture complète des oublis, remplacée par un contrôle de couverture par programme, une relecture ciblée et des lots témoins (D55, D57) ; coût double de l'annonce, les descriptions d'images n'ayant pas été comptées (D56) ; une interruption par la limite d'usage, reprise sans perte. Reste : rien de bloquant ; nomenclature définitive, dédoublonnage et arbitrage des valeurs se font à l'étape E4. |
| E4 | **faite le 2027-01-01.** Vingt documents, paramètres, registres et nomenclature définitive dans `docs/arche/` ; outillage dans `outils/documentation/`. Écarts : étape menée sous Opus (D60) ; un fichier de paramètres par domaine (D61) ; chaque document rédigé par l'agent qui avait arbitré le domaine (D62) ; coût d'environ 11 millions de jetons Opus, pour 4 à 5 annoncés. Ajouts demandés en cours d'étape : relevé des hexagones, milieux naturels, fonte de la glace, ciel vu de l'arche (D67). Documentation validée le même jour (D70). Reste : 61 questions prêtes pour l'auteur, qui n'est pas sollicité pour l'instant (D4). |
| P1 | **faite le 2027-01-01.** Babylon.js retenu (D76) ; comparatif dans `techno.md`, protocole dans `briefs/2.1-comparatif-techno.md`, prototypes, banc et mesures dans `prototypes/`. Écarts (D77) : campagne réduite à quatre scènes et à des trajets de 8 secondes ; régime synchronisé sur l'écran abandonné ; navigateur sans fenêtre ; réglages d'image alignés après une première comparaison. Godot non mesuré (D73). Vérification indépendante revenue après le choix (D78) : la vitesse ne départage pas les moteurs, le motif de vitesse est retiré de la recommandation, le choix tient par ses autres motifs. Reste : aucune mesure sur machine modeste ni sur mobile ; pas de chiffres de référence à charge strictement égale (un passage par case, chaînes de halo différentes). |
| P2 | **faite le 2027-01-01.** Architecture (`architecture.md`, D79), budget de performance (D80), matériaux par nœuds après essai de trois voies (D81), catalogues de 130 calques et 84 modèles (D82), maquette jouable dans `app/` (45 pièces aux cotes, parcours de 13 étapes, vol libre, deux langues), feuille de route P3 à P8 (D85). Deux vérifications indépendantes, corrigées. Écarts : écarts des catalogues portés à la documentation dans l'étape (D83) ; glossaire anglais unique (D84) ; une première campagne de mesure faussée par d'autres travaux sur le poste, refaite ; **un seuil de fluidité non tenu à la clôture** : en WebGL 2, pire image au-dessus du seuil dans trois passages sur six, cause non établie, budget non révisé (D86). Reste : cette pire image, en premier à l'étape P3 ; aucune mesure sur machine modeste ; mémoire de la carte graphique non mesurée ; océan et végétation non essayés en matériaux par nœuds. |
| P2, suite | **le 2027-01-01.** Corrections après essai de la maquette par le responsable du projet : jeu de la corolle (D89), carte du sol régularisée (D91) avec documents, registre et descriptif, reliefs, voile d'air, haubans, caméra du parcours, lecture automatique et vitesse des animations ; exigences nouvelles au cahier des charges (D88, D90). Reste : les points rangés dans les étapes P3 à P7 ; la pire image en WebGL 2 (D86). |
| P2bis | **faite le 2027-01-01**, dans la session de l'étape P2. Habillage arrêté par croquis puis réalisé (D96, `briefs/2.3bis-habillage.md`) : panneau, frise en bas, menu en trois groupes, fiche en fenêtre, étiquettes, vue dégagée, cadrage dans la zone libre, deux modes de vol libre, sources en liens lisibles (avancées de l'étape P5), textes de détail des treize étapes relus par un agent indépendant. Écarts : trois maquettes détaillées rejetées avant les croquis ; téléphone hors périmètre (D95) ; mesure de fluidité réduite, non concluante (D97). Reste : campagne complète et causes, en tête de l'étape P3 ; manette ; essai avec un lecteur d'écran ; page « À propos » à étoffer. |
| P3 | **faite le 2027-01-01, avec réserves.** Socle du détail selon la distance (D103), balayage des valeurs et sa liste (D101, `app/contenu/representation/ecarts.yaml`), formules sans nombre en dur (D102), pièces extérieures détaillées par huit groupes, lumière du dehors arrêtée sur images (D107, D111), coque en noir réel (D108), ciel de 9 087 étoiles (D106) et Voie lactée (D117), paroi en coupe dans le parcours (D115), parcours de 21 étapes, désignation en contour (D112), changements joués à l'arrivée (D113), trajets en une courbe (D116), barre de chargement (D110). Écarts : campagne de fluidité du point 0 arrêtée avant son premier résultat, remplacée par des essais courts puis par une mesure réduite à la clôture (D104, D105, D118) ; règle des trois passages suspendue ; une exception à la règle des matériaux par nœuds (D109) ; deux régimes de travail inscrits en cours d'étape (D114) ; pas de relecture des captures ni de vérification par un agent indépendant ; aucune mesure sur machine modeste. Reste : liste dans `ETAT.md`, « Ce que l'étape P3 laisse ». |
