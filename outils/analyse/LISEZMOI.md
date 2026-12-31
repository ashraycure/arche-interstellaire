# Tri des messages de l'auteur

Deux scripts, sans dépendance hors bibliothèque standard (Python 3.9 ou plus). À lancer depuis la racine du projet, après `outils/collecte/extraire.py`. Cahier des charges et schéma des étiquettes (grille en version 2) : `docs/projet/briefs/1.4-tri-messages.md`. Si la grille change, reporter ses listes de valeurs en tête de `valider_etiquettes.py`.

| Script | Lit | Écrit |
|---|---|---|
| `preparer_lots.py` | `sources/hfr/messages.jsonl` | `sources/hfr/lots/lot-NNN.md`, `sources/hfr/lots/index.jsonl` |
| `valider_etiquettes.py` | les lots, `sources/hfr/etiquettes/lot-NNN.jsonl` | `sources/hfr/etiquettes.jsonl`, `sources/hfr/rapport-1.4.md` |

## Enchaînement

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
