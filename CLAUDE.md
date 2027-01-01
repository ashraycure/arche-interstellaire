# Projet Arche

Interface web 3D permettant de naviguer autour et à l'intérieur de l'arche interstellaire conçue par « Gilgamesh d'Uruk » (alias « Gilga ») sur le forum HardWare.fr, avec une représentation aussi fidèle que possible à sa conception.

## Reprendre le travail

Toute session commence par lire, dans cet ordre :

1. `docs/projet/ETAT.md` — où en est le projet, prochaine étape, points bloquants.
2. `docs/projet/02-plan.md` — les étapes, leurs livrables, le modèle prévu pour chacune.
3. `docs/projet/01-cahier-des-charges.md` — ce que le projet doit faire.
4. `docs/projet/03-decisions.md` — ce qui a été tranché et pourquoi.
5. `docs/projet/05-sessions.md` — quelle session lancer ensuite, avec quel modèle et quel prompt.

Toute session se termine en mettant à jour `ETAT.md`, et `03-decisions.md` si quelque chose a été tranché. Le contexte du projet vit dans ces fichiers, pas dans l'historique des conversations.

## Règles

1. **Documentation avant 3D.** Aucune modélisation ni code d'affichage tant que la documentation de la phase 1 n'a pas été validée (jalon du plan).
2. **Traçabilité.** Chaque fait technique cite sa source : identifiant du message, date, auteur, ou fichier média. Trois niveaux de confiance, toujours indiqués : `sourcé` (dit par l'auteur), `déduit` (calculé à partir de données sourcées, calcul montré), `extrapolé` (choix de représentation faute d'information). Cette règle vaut pour la documentation technique. Dans tout ce qui est destiné au public (application, descriptif PDF), les sources sont discrètes : masquées par défaut ou en petit en bas, jamais de marques dans le texte.
3. **Évolutions du design.** La déclaration la plus récente de l'auteur fait foi. Les valeurs remplacées sont conservées dans l'historique, jamais effacées.
4. **Exhaustivité technique.** Tout ce qui touche à la technique de l'arche est documenté. Les aspects humains (gouvernement, nation, société) sont hors périmètre ; on peut les garder en archive mais ils ne sont pas synthétisés.
5. **Confidentialité.** Ce dossier est destiné à être partagé. Il ne contient aucune donnée personnelle sur ses contributeurs (nom, adresse électronique, identifiants, chemins absolus de machine) et aucune copie de prompts ou de conversations : les demandes sont reformulées en exigences et décisions neutres. Les scripts n'utilisent que des chemins relatifs à la racine du projet. Les dossiers `.claude/` et `_prive/` ne sont pas partagés.
6. **Accès au forum.** Le forum est protégé contre les robots : on y accède par un vrai navigateur, à rythme lent, sans technique de contournement. En cas de blocage, on s'arrête et on le signale.
7. **Langues.** Documentation en français. Interface en français et en anglais. Identifiants de code en anglais partout, dans l'application comme dans les scripts de `outils/` : variables, fonctions, classes, constantes. Commentaires et messages affichés en français. Restent tels qu'ils sont, en français, parce que les données déjà produites en dépendent : les noms de fichiers, les options de commande et les noms de champs des fichiers de données.
8. **Performance.** La fluidité est une exigence de premier rang, mesurée à chaque étape de la phase 2, pas une optimisation finale.

9. **Contributions.** Le dépôt est public et pensé pour être repris par d'autres. Le contenu (paramètres, fiches, traductions, visites) vit dans des fichiers texte séparés du code, et le modèle 3D est généré depuis les paramètres. Fichiers petits et fusionnables, générateurs déterministes, outils libres uniquement, rien qui exige un éditeur ou une licence. Détail : `docs/projet/01-cahier-des-charges.md`, section 4.
10. **Crédit à l'auteur.** L'arche est l'œuvre de Gilgamesh d'Uruk. Il est crédité en tête du `README.md` et, de façon visible, dans l'application. On écrit « Gilgamesh d'Uruk », ou « Gilgamesh » quand le nom revient ; la forme longue « Gilgamesh d'Uruk (alias Gilga) » ne s'emploie qu'à deux endroits : l'en-tête du `README.md` et le crédit « À propos » de l'application. On n'emploie que son pseudonyme, sauf s'il demande autre chose. « Humwawa », son second compte sur le forum, ne sert qu'à identifier ses messages dans l'archive. Ce que le projet extrapole n'est jamais présenté comme venant de lui.
11. **Tests.** Après un changement, on ne rejoue que le contrôle qui le concerne ; la batterie entière tourne une fois, à la clôture d'une étape. Aucun test ni mesure de plus de 20 minutes ne se lance sans l'accord du responsable du projet. Détail : `docs/projet/05-sessions.md`, règle 10.

## Modèles par type de tâche

| Type de tâche | Modèle |
|---|---|
| Conception, architecture, spécification, arbitrage des contradictions, revue finale | Fable |
| Écriture et exécution de code (scripts de collecte, calculs, application 3D) | Opus |
| Rédaction des synthèses techniques à partir des faits extraits | Opus |
| Analyse d'images, lecture de PDF, tri et étiquetage de messages, extraction de faits | Sonnet |

Le travail avance par grandes étapes, une session par étape (`docs/projet/05-sessions.md`). La session d'étape orchestre : elle confie chaque sous-tâche à un sous-agent lancé avec le modèle de ce tableau, y compris un sous-agent Fable pour juger un essai ou réviser un brief. Les briefs de `docs/projet/briefs/` fixent le détail de chaque sous-tâche. Cela vaut pour ce qui se construit ; une retouche (une remarque après essai, un réglage, un défaut localisé) se fait directement par la session, sans sous-agent (`docs/projet/05-sessions.md`, « Deux régimes de travail »). Un sous-agent ne se lance que s'il apporte quelque chose : des lots à construire en parallèle, une lecture large, une vérification indépendante.

Ce tableau est la règle par défaut, pas une obligation de découpage. Quand une sous-tâche mêle deux types de travail et qu'un seul agent, sur un seul modèle, donne un résultat plus fiable, plus pertinent ou plus rapide, on ne la coupe pas en deux pour suivre le tableau à la lettre. Le critère est la qualité du résultat, jamais la facilité de mise en œuvre.

Les sous-tâches indépendantes d'une étape se lancent en parallèle, sans attendre la fin de l'une pour commencer l'autre. Détail : `docs/projet/05-sessions.md`, règles 3 et 4.

## Structure du dossier

```
CLAUDE.md              ce fichier
docs/projet/           pilotage : cahier des charges, plan, décisions, état, briefs
docs/arche/            documentation technique de l'arche (livrable de la phase 1)
docs/descriptif/       descriptif technique illustré, en PDF, pour tous (généré par outils/descriptif/)
sources/               archives brutes et dérivées (forum, médias, PDF, autres sources)
outils/                scripts de collecte, d'extraction et de calcul
app/                   application web 3D (phase 2)
prototypes/            prototypes jetables du comparatif des technologies (étape P1)
_prive/                non partagé
```
