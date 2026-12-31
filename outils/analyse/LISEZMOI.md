# Analyse des messages de l'auteur

Trois scripts, sans dépendance hors bibliothèque standard (Python 3.9 ou plus). À lancer depuis la racine du projet, après `outils/collecte/extraire.py`. Cahier des charges et schéma des étiquettes (grille en version 2) : `docs/projet/briefs/1.4-tri-messages.md`. Si la grille change, reporter ses listes de valeurs en tête de `valider_etiquettes.py`.

| Script | Lit | Écrit |
|---|---|---|
| `preparer_lots.py` | `sources/hfr/messages.jsonl` | `sources/hfr/lots/lot-NNN.md`, `sources/hfr/lots/index.jsonl` (autre dossier avec `--sortie`) |
| `valider_etiquettes.py` | les lots, `sources/hfr/etiquettes/lot-NNN.jsonl` | `sources/hfr/etiquettes.jsonl`, `sources/hfr/rapport-1.4.md` |
| `valider_nomenclature.py` | les lots du relevé, `sources/faits/nomenclature/lot-NNN.jsonl` | `releve.jsonl` et `rapport.md` dans `sources/faits/nomenclature/` |

## Tri (étape 1.4)

```
python -I -X utf8 outils/analyse/preparer_lots.py
```

Étiqueter ensuite chaque lot dans `sources/hfr/etiquettes/`, et contrôler les lots terminés (sans fusion) :

```
python -I -X utf8 outils/analyse/valider_etiquettes.py --lot 7 12
```

Une fois tous les lots étiquetés, contrôler l'ensemble et fusionner :

```
python -I -X utf8 outils/analyse/valider_etiquettes.py
```

La fusion n'a lieu que si tous les lots sont conformes. Le code de sortie vaut 1 à la moindre erreur. `--etiquettes` et `--sortie` changent les dossiers, pour faire un essai sans toucher aux vrais fichiers.

## Lots

Un lot contient au plus 45 000 caractères, délimiteurs, citations et liens compris, en-tête du lot exclu. Un message plus long forme un lot à lui seul. Les lots se remplissent dans l'ordre chronologique : des messages ajoutés à la fin du fil ne changent que le dernier lot et les suivants. Un ancien message édité peut en revanche décaler tous les lots qui le suivent ; les étiquettes de ces lots seront alors signalées par le validateur.

Le texte est celui de l'archive, à quatre détails près :

- les caractères Windows-1252 mal codés sont rétablis (`’`, `€`, `…`) et les autres caractères de contrôle retirés ;
- les lignes de plus de 1 500 caractères sont repliées, la suite étant marquée `↪`, car les outils de lecture coupent les lignes très longues ;
- les citations sont tronquées à 800 caractères, avec mention de la longueur d'origine ;
- le caractère `━`, réservé aux délimiteurs, serait remplacé par `-` s'il apparaissait dans un message.

Les liens de la signature et les liens internes au forum ne sont pas listés.

`index.jsonl`, un lot par ligne : `lot`, `fichier`, `messages` (nombre), `debut`, `fin`, `caracteres`, `ids`.

## Contrôles

Outre le schéma et la couverture exacte des identifiants, le validateur refuse un champ inconnu ou répété, une valeur en double dans une liste, un thème libre qui n'est pas de la forme `autre:<un ou deux mots>` ou qui reprend un thème de la liste, un drapeau `valeur_divergente` sans `note`, et un fichier qui ne correspond à aucun lot. L'ordre des lignes n'est pas contrôlé : la fusion le rétablit. Le rapport liste les messages d'importance 3, les classements `a_revoir` et les `note` non vides.

Le validateur ne juge pas la qualité du classement ni des résumés.

## Relevé de nomenclature (étape 1.6, sous-étape A)

Schéma d'une ligne : `docs/projet/briefs/1.6-extraction-faits.md`, section A. Le tri doit être fusionné, car la sélection se fait sur son drapeau `nomme_element`.

```
python -I -X utf8 outils/analyse/preparer_lots.py --drapeau nomme_element --sortie sources/faits/nomenclature/lots
python -I -X utf8 outils/analyse/valider_nomenclature.py --lot 1
python -I -X utf8 outils/analyse/valider_nomenclature.py
```

La première commande prépare les lots, la deuxième contrôle un lot relevé sans fusionner, la troisième contrôle tout et fusionne. Un message peut ne rien donner, mais chaque lot doit avoir son fichier, même vide. `--releves` et `--sortie` changent les dossiers, pour un essai.

- **Champs** : les huit sont obligatoires. `variantes` est une liste, éventuellement vide ; `fait_partie_de` et `remarque` peuvent être des chaînes vides.
- **Citation** : cherchée dans le bloc TEXTE du message, tel qu'il figure dans le lot, sans tenir compte des espaces multiples, des sauts de ligne, des replis `↪` ni de la forme typographique des apostrophes, guillemets et points de suspension. Casse, accents, ponctuation et mots doivent être exacts. Un passage tiré d'une citation d'un autre participant est refusé.
- **Doublon** : une même ligne (nom, message et citation) ne peut pas figurer deux fois dans un lot.
- **Regroupement du rapport** : minuscules, sans accents, tirets et espaces confondus, `s` final et `x` de `-aux` ou `-eux` retirés. « plate-forme » et « plates formes » sont donc réunis, mais pas « plateforme » : les synonymes relèvent de l'arbitrage.
