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
| 1.5 | Analyse de chaque image et de chaque PDF : description, cotes, chiffres, lien avec les messages | `sources/analyses/` | Sonnet |
| 1.6 | Extraction des faits : une fiche par fait (grandeur, valeur, unité, source, date, citation) | `sources/faits/` | Sonnet |
| 1.7 | Structure de la documentation, arbitrage des contradictions, relecture des schémas décisifs pour la géométrie | plan de `docs/arche/`, liste des contradictions tranchées | Fable |
| 1.8 | Rédaction des documents par thème et du fichier de paramètres | `docs/arche/*.md`, `docs/arche/parametres.yaml` | Opus |
| 1.9 | Vérification : recalcul de cohérence des chiffres, contrôle de traçabilité | `outils/calculs/`, rapport d'écarts | Opus, revue Fable |

**Jalon de validation.** La documentation est relue et validée avant toute 3D.

### Structure prévue de `docs/arche/`

Vue d'ensemble · géométrie et dimensions · paroi et structure · habitat intérieur (océan, plaques, sol, écosystème, climat, éclairage) · rotation et gravité · propulsion (réacteur, corolle, poutre, haubans, palier) · carburant · énergie et thermique · protection et risques · construction et croissance · mission et trajectoire · variantes étudiées (voile, laser…) · glossaire et nommage · chronologie du design · contradictions et questions ouvertes · registre des lacunes.

Cette structure sera révisée à l'étape 1.7 d'après le contenu réel des sources.

## Phase 2 — Application 3D

| # | Étape | Livrable | Modèle |
|---|---|---|---|
| 2.1 | Comparatif des technologies : critères, prototypes mesurés sur les points durs, recommandation | `docs/projet/techno.md` + prototypes | Fable (protocole, conclusion), Opus (prototypes) |
| 2.2 | Architecture de l'application, budget de performance, niveaux de qualité | document d'architecture | Fable |
| 2.3 | Maquette aux dimensions exactes en formes simples, navigation, points d'intérêt | application jouable | Opus |
| 2.4 | Extérieur détaillé | — | Opus |
| 2.5 | Intérieur détaillé | — | Opus |
| 2.6 | Interface : fiches, raccourcis, manette, bilingue | — | Opus |
| 2.7 | Phases animées et frise | — | Opus |
| 2.8 | Éclatés, calques, simulateur, visite guidée, comparateur d'échelle | — | Opus |
| 2.9 | Optimisation, mobile si possible, mise en ligne | — | Opus |

Le choix de la technologie n'est pas arrêté. Il fait l'objet de l'étape 2.1, sur la base de mesures et non d'a priori. La facilité de contribution est un critère du comparatif au même rang que le rendu et la fluidité : scènes et contenus en fichiers texte fusionnables, outils libres sans licence ni éditeur obligatoire, construction automatisable, hébergement statique gratuit (voir le cahier des charges, section 4). Points durs à tester : échelle (habitat d'une dizaine de kilomètres, structures de plusieurs centaines), éclairage d'un monde intérieur courbe, océan, végétation en masse, temps de chargement.

Chaque étape de code se termine par une mesure de fluidité et des captures d'écran relues.
