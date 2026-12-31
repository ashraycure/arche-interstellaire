# Feuille de route des sessions

Comment enchaîner les étapes du plan, une session à la fois, avec le bon modèle. Le détail de chaque étape est dans son brief (`docs/projet/briefs/`) ; l'avancement réel est dans `ETAT.md`.

## Le principe

Chaque étape suit le même cycle :

| Temps | Qui | Quoi |
|---|---|---|
| 1. Conception | Fable | écrit ou révise le brief de l'étape |
| 2. Outillage | Opus | écrit les scripts : préparation des lots, validateur, fusion |
| 3. Essai | Sonnet (ou Opus selon l'étape) | traite un petit échantillon, puis s'arrête |
| 4. Jugement | Fable, avec le responsable du projet | lit l'essai, corrige le brief si besoin |
| 5. Exécution | même modèle qu'à l'essai | traite tout |
| 6. Clôture | Fable | vérifie indépendamment, met à jour `ETAT.md`, publie |

Les temps 2, 3 et 5 se lancent chacun dans une session dédiée, ouverte dans le dossier du projet avec le modèle indiqué. Les temps 1, 4 et 6 se font dans une session de conception.

Règles communes à toutes les sessions d'exécution :

- elles commencent par lire `CLAUDE.md`, puis le brief ;
- elles ne font pas de commit : la publication se fait à la clôture, après vérification par un autre que celui qui a produit ;
- elles mettent à jour `ETAT.md` en terminant ;
- deux sessions ne tournent en même temps que si elles n'écrivent pas dans les mêmes dossiers.

Pour savoir où reprendre, dans n'importe quelle session : « Lis docs/projet/ETAT.md et dis-moi quelle est la prochaine session à lancer. »

## Phase 1 — Documentation

| # | Étape | Modèle | Dépend de | Prompt |
|---|---|---|---|---|
| S1 | Images : outillage | Opus | médias (fait) | P1 |
| S2 | Images : essai sur trois lots | Sonnet | S1 | P2 |
| S3 | Images : jugement de l'essai | Fable | S2 | P3 |
| S4 | Images : analyse complète, et PDF | Sonnet | S3 | P4 |
| S5 | Autres sources : brief (fait) | Fable | — | — |
| S6a | Autres sources : reconnaissance, puis arrêt | Opus | — | P6a |
| S6b | Autres sources : collecte, après lecture de la reconnaissance | Opus | S6a | P6b |
| S6c | Autres sources : tri des textes de l'auteur avec la grille 1.4 | Sonnet | S6b | P6c |
| S7 | Faits : outillage | Opus | S4 | P7 |
| S8 | Faits : essai en double extraction sur trois lots | Sonnet | S7 | P8 |
| S9 | Faits : jugement de l'essai | Fable | S8 | P3 |
| S10 | Faits : extraction complète, puis relecture des oublis | Sonnet | S9 | P9 |
| S11 | Faits : autres sources | Sonnet | S6c, S10 | P10 |
| S12 | Arbitrage : nomenclature définitive, contradictions, géométrie, plan de la documentation | Fable | S10, S11 | P11 |
| S13 | Rédaction de la documentation et du fichier de paramètres | Opus | S12 | brief à écrire en S12 |
| S14 | Vérification des chiffres et de la traçabilité | Opus | S13 | brief à écrire en S12 |
| S15 | Clôture de la phase 1 et relecture | Fable | S14 | — |

S6a à S6c ne dépendent pas des images : elles peuvent se faire pendant S1 à S4, puisqu'elles écrivent dans d'autres dossiers.

Après S15 vient le jalon : la documentation est validée avant toute 3D.

## Prompts

**P1 — Opus**

```text
Exécute la partie « outillage » du brief docs/projet/briefs/1.5-analyse-images.md : préparation des lots d'images avec leur contexte, validateur des fiches, fusion et rapport. Ne fais pas l'analyse elle-même. Vérifie ton travail sur les fichiers réels, mets à jour docs/projet/ETAT.md, et ne fais pas de commit.
```

**P2 — Sonnet**

```text
Exécute l'analyse du brief docs/projet/briefs/1.5-analyse-images.md avec l'outillage en place dans outils/analyse, sur trois lots seulement, dont celui qui contient l'image t74556255-01.png. Délègue chaque lot à un sous-agent sous Sonnet, contrôle chaque lot avec le validateur, puis arrête-toi et montre-moi les fiches. Ne fais pas de commit.
```

**P3 — Fable** (jugement d'un essai ; remplacer le nom de l'étape)

```text
Lis docs/projet/ETAT.md. L'essai de l'étape « analyse des images » est fait. Juge sa qualité en regardant toi-même les sources, dis-moi ce qui ne va pas, et révise le brief si nécessaire. Ne lance pas la suite.
```

**P4 — Sonnet**

```text
Exécute l'analyse complète du brief docs/projet/briefs/1.5-analyse-images.md : toutes les images, puis le tri et la lecture des PDF. Délègue chaque lot à un sous-agent sous Sonnet par vagues de huit, contrôle chaque vague avec le validateur, relance une fois un lot non conforme, puis fusionne. Mets à jour docs/projet/ETAT.md, et ne fais pas de commit.
```

**P6a — Opus**

```text
Exécute le premier temps du brief docs/projet/briefs/1.3-autres-sources.md : la reconnaissance de chaque source, sans collecte en masse. Écris sources/autres/reconnaissance.md, puis arrête-toi et donne-moi le tableau. Ne fais pas de commit.
```

**P6b — Opus**

```text
Exécute le second temps du brief docs/projet/briefs/1.3-autres-sources.md : la collecte, dans l'ordre de priorité du brief, d'après sources/autres/reconnaissance.md. Mets à jour docs/projet/ETAT.md, et ne fais pas de commit.
```

**P6c — Sonnet**

```text
Applique la grille de tri du brief docs/projet/briefs/1.4-tri-messages.md (partie B) aux textes de l'auteur collectés à l'étape 1.3, avec les outils de outils/analyse adaptés si nécessaire par un sous-agent sous Opus. Un sous-agent sous Sonnet par lot, validateur après chaque vague, puis fusion. Mets à jour docs/projet/ETAT.md, et ne fais pas de commit.
```

**P7 — Opus**

```text
Exécute la sous-étape B (outillage) du brief docs/projet/briefs/1.6-extraction-faits.md : lots d'extraction avec les descriptions d'images insérées et la nomenclature en tête, validateur des faits avec contrôle des citations, fusion, comparateur de deux extractions. N'extrais rien toi-même. Vérifie sur les fichiers réels, mets à jour docs/projet/ETAT.md, et ne fais pas de commit.
```

**P8 — Sonnet**

```text
Exécute la sous-étape C du brief docs/projet/briefs/1.6-extraction-faits.md : trois lots, chacun extrait deux fois par deux sous-agents indépendants sous Sonnet, dans deux dossiers distincts. Contrôle avec le validateur, lance le comparateur, puis arrête-toi et donne-moi les écarts. Ne fais pas de commit.
```

**P9 — Sonnet**

```text
Exécute les sous-étapes D et E du brief docs/projet/briefs/1.6-extraction-faits.md : extraction de tous les lots, puis relecture des oublis selon ce que le brief fixe. Un sous-agent sous Sonnet par lot, par vagues de huit, validateur après chaque vague, une relance par lot non conforme, puis fusion. Mets à jour docs/projet/ETAT.md, et ne fais pas de commit.
```

**P10 — Sonnet**

```text
Exécute la sous-étape F du brief docs/projet/briefs/1.6-extraction-faits.md sur les autres sources collectées à l'étape 1.3. Même méthode que pour les messages du fil. Mets à jour docs/projet/ETAT.md, et ne fais pas de commit.
```

**P11 — Fable**

```text
Lis docs/projet/ETAT.md. Fais l'arbitrage de l'étape 1.7 : nomenclature définitive, contradictions entre faits, géométrie d'après les schémas de référence que tu regardes toi-même, plan de la documentation. Écris ensuite les briefs des étapes 1.8 et 1.9. Pose-moi les questions que les sources ne tranchent pas.
```

**Clôture d'une étape — Fable**

```text
Lis docs/projet/ETAT.md. L'étape qui vient d'être exécutée est à clôturer : vérifie le résultat indépendamment de son rapport, contrôle l'absence de données personnelles, mets à jour ETAT.md et publie.
```

## Phase 2 — Application 3D

Même cycle. La première session est une session de conception, qui écrit le protocole du comparatif des technologies (étape 2.1) ; les prototypes sont ensuite confiés à Opus. La feuille de route de la phase 2 sera écrite à la clôture de la phase 1.
