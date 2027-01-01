# Plan

Chaque étape a un livrable et un modèle. Les étapes confiées à Opus ou Sonnet sont lancées depuis une session de conception par sous-agent, ou dans une session dédiée à partir de leur brief (`docs/projet/briefs/`).

## Phase 0 — Cadrage

| # | Étape | Livrable | Modèle |
|---|---|---|---|
| 0.1 | Reconnaissance du fil, questions, cadrage | `01-cahier-des-charges.md`, `03-decisions.md`, `04-sources.md` | Fable |
| 0.2 | Ouverture aux contributions : licences, guide pour débutant complet dans le `README.md` (installer Claude Code, récupérer le dépôt, mise en place assistée des outils, exemples de demandes), guide de contribution, modèles de proposition et de signalement, contrôles automatiques de base (format, confidentialité) | fichiers de licence, rubrique du `README.md`, script de mise en place, `CONTRIBUER.md`, `.github/` | Fable (règles, guide), Opus (script, contrôles) |

L'étape 0.2 est reportée : elle se fait juste avant l'ouverture du projet, qui n'aura lieu que sur décision explicite, après les premiers rendus 3D et la mise en ligne d'une page (décision D23). D'ici là, rien n'est annoncé. Les contrôles automatiques s'enrichissent ensuite à chaque étape (traçabilité en phase 1, construction et performance en phase 2).

## Phase 1 — Documentation

| # | Étape | Livrable | Modèle |
|---|---|---|---|
| 1.1 | Archivage brut du fil et extraction des messages | `sources/hfr/raw/`, `sources/hfr/messages.jsonl`, inventaire des médias et des liens | Opus |
| 1.2 | Récupération des médias : téléchargement des images vivantes, recherche des disparues dans les archives du web | `sources/hfr/medias/`, manifeste avec statut | Opus |
| 1.3 | Collecte des autres sources : PDF, chaîne YouTube (liste des vidéos, transcriptions), wiki, fils d'autres forums, anciens prototypes | `sources/<source>/` | Opus |
| 1.4 | Tri et étiquetage de chaque message de l'auteur : technique / humain / hors sujet, thèmes | `sources/hfr/etiquettes.jsonl` | Sonnet |
| 1.5 | Analyse de chaque image dans le contexte de son message, et de chaque PDF : description, cotes, texte lisible, provenance | `sources/analyses/` | Sonnet (outillage Opus) |
| 1.6 | Extraction des faits : nomenclature provisoire des éléments, puis une ligne par fait avec citation exacte vérifiée par programme ; essai en double extraction, extraction complète, relecture des oublis | `docs/arche/nomenclature.yaml`, `sources/faits/` | Sonnet (outillage Opus, arbitrage Fable) |
| 1.7 | Structure de la documentation, arbitrage des contradictions, relecture des schémas décisifs pour la géométrie | plan de `docs/arche/`, liste des contradictions tranchées | Fable |
| 1.8 | Rédaction des documents par thème et des fichiers de paramètres | `docs/arche/*.md`, `docs/arche/parametres/*.yaml` | Opus |
| 1.9 | Vérification : recalcul de cohérence des chiffres, contrôle de traçabilité, sondages indépendants | `outils/documentation/`, corrections | Opus |

Ordre réel d'exécution, qui diffère de la numérotation : on collecte tout (1.2 puis 1.3), puis on lit (1.4 pour les nouveaux textes, 1.5), puis on extrait (1.6), puis on arbitre et on rédige (1.7 à 1.9). L'analyse des images attend la collecte des autres sources, pour porter sur la meilleure version de chaque image ; l'extraction attend l'analyse des images, dont les descriptions sont insérées dans les messages. Ces étapes sont regroupées en quatre sessions : voir `05-sessions.md`.

**Jalon de validation.** La documentation est relue et validée avant toute 3D.

### Structure prévue de `docs/arche/`

Vue d'ensemble · géométrie et dimensions · paroi et structure · habitat intérieur (océan, plaques, sol, écosystème, climat, éclairage) · rotation et gravité · propulsion (réacteur, corolle, poutre, haubans, palier) · carburant · énergie et thermique · protection et risques · construction et croissance · mission et trajectoire · variantes étudiées (voile, laser…) · glossaire et nommage · chronologie du design · contradictions et questions ouvertes · registre des lacunes.

Structure arrêtée à l'étape E4 : vingt documents, listés dans `docs/arche/README.md` (décision D62).

## Phase 2 — Application 3D

| # | Étape | Livrable | Modèle |
|---|---|---|---|
| 2.1 | Comparatif des technologies : critères, prototypes mesurés sur les points durs, recommandation | `docs/projet/techno.md` + prototypes | Fable (protocole, conclusion), Opus (prototypes) |
| 2.2 | Architecture de l'application, budget de performance, niveaux de qualité, catalogues des calques et des modèles du simulateur | `docs/projet/architecture.md`, `app/contenu/calques/`, `app/contenu/simulateur/` | Fable (architecture), Opus (essai des matériaux, catalogues) |
| 2.3 | Maquette aux dimensions exactes en formes simples : parcours guidé, vol libre, points d'intérêt | application jouable, `app/` | Opus |
| 2.4 | Extérieur détaillé, et les chapitres du parcours qui le montrent | — | Opus |
| 2.5 | Intérieur détaillé, et les chapitres du parcours qui le montrent | — | Opus |
| 2.6 | Interface et information : fiches, frise, vol libre complet, manette, deux langues | — | Opus |
| 2.7 | Construction et voyage : croissance, phases animées, parcours guidé complet | — | Opus |
| 2.8 | Éclatés, calques, simulateur, comparateur d'échelle, vue infrarouge | — | Opus |
| 2.9 | Optimisation, mobile si possible, mise en ligne | — | Opus |

Depuis la décision D72, le parcours guidé est le mode par défaut et le vol libre une option. Le découpage a été revu en conséquence à la fin de l'étape P2 : le parcours n'est pas une étape à part, chaque étape de détail (2.4, 2.5) écrit les passages qui montrent ce qu'elle construit, et l'étape 2.7 le complète de la construction à l'arrivée. Détail de chaque étape : `05-sessions.md`, étapes P3 à P8.

Le choix de la technologie est arrêté depuis l'étape 2.1 : Babylon.js (décision D76, `techno.md`). Il a été fait sur la base de mesures et non d'a priori. La facilité de contribution est un critère du comparatif au même rang que le rendu et la fluidité : scènes et contenus en fichiers texte fusionnables, outils libres sans licence ni éditeur obligatoire, construction automatisable, hébergement statique gratuit (voir le cahier des charges, section 4). Points durs à tester : échelle (habitat d'une dizaine de kilomètres, structures de plusieurs centaines), éclairage d'un monde intérieur courbe, océan, végétation en masse, temps de chargement.

Chaque étape de code se termine par une mesure de fluidité et des captures d'écran relues.
