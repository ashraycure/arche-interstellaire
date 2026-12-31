# Analyse des messages et des images

Cinq scripts, sans dépendance hors bibliothèque standard (Python 3.9 ou plus). À lancer depuis la racine du projet, après `outils/collecte/extraire.py`. Cahier des charges et schéma des étiquettes (grille en version 2) : `docs/projet/briefs/1.4-tri-messages.md`. Si la grille change, reporter ses listes de valeurs en tête de `valider_etiquettes.py`.

| Script | Lit | Écrit |
|---|---|---|
| `preparer_lots.py` | `sources/hfr/messages.jsonl` | `sources/hfr/lots/lot-NNN.md`, `sources/hfr/lots/index.jsonl` (autre dossier avec `--sortie`) |
| `valider_etiquettes.py` | les lots, `sources/hfr/etiquettes/lot-NNN.jsonl` | `sources/hfr/etiquettes.jsonl`, `sources/hfr/rapport-1.4.md` |
| `valider_nomenclature.py` | les lots du relevé, `sources/faits/nomenclature/lot-NNN.jsonl` | `releve.jsonl` et `rapport.md` dans `sources/faits/nomenclature/` |
| `preparer_lots_images.py` | `sources/hfr/medias-manifeste.jsonl`, `sources/hfr/messages.jsonl`, les fichiers de `sources/hfr/medias/` | `index.jsonl` et `lots/lot-NNN.md` dans `sources/analyses/images/` |
| `valider_fiches_images.py` | cet index, `sources/analyses/images/fiches/lot-NNN.jsonl` | `sources/analyses/images.jsonl`, `sources/analyses/rapport-1.5-images.md` |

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

## Images (étape 1.5)

Méthode et sens des champs : `docs/projet/briefs/1.5-analyse-images.md`. Les PDF ne passent pas par ces scripts.

```
python -I -X utf8 outils/analyse/preparer_lots_images.py
python -I -X utf8 outils/analyse/valider_fiches_images.py --lot 1
python -I -X utf8 outils/analyse/valider_fiches_images.py --partiel
python -I -X utf8 outils/analyse/valider_fiches_images.py
```

La première commande prépare les lots, la deuxième contrôle un lot décrit sans fusionner, la troisième fusionne les lots déjà décrits et liste les autres, la quatrième exige tous les lots. Un lot fautif empêche toute fusion. `--dossier` (index et fiches) et `--sortie` changent les dossiers, pour une relecture ou un essai.

### Composition des lots

- **Unité** : un contenu distinct, reconnu à son empreinte SHA-256. Les autres fichiers de mêmes octets sont ses `doublons` : on ne les décrit pas, la fusion recopie la fiche. Une vignette et sa taille réelle ont des octets différents : chacune a sa fiche, et le lot signale l'autre.
- **Message de référence** : le premier message qui porte l'image dans son corps, à défaut le premier qui la cite.
- **Rang** : N quand l'image, ou la vignette cliquable qui y mène, est au repère `[image N]` de ce message ; `null` quand elle est seulement liée. Le rang est cherché parmi les images de même contexte (corps ou citation).
- **Ordre** : images présentes dans un message de l'auteur de l'arche, puis les autres ; par date du message de référence dans chaque série. Huit images au plus par lot, jamais deux séries dans un même lot.
- **Contexte** : texte entier jusqu'à 5 000 caractères, sinon le début et des extraits autour des images du lot. Si l'image n'est que citée, le message d'origine suit.

`index.jsonl` fait foi et il est versionné ; les fichiers `.md` se reconstruisent. Relancer le script garde les lots existants tels quels et range les contenus nouveaux dans des lots ajoutés à la suite. Une image disparue du manifeste, ou dont le contenu a changé, est retirée de son lot sans renumérotation ; le script nomme alors les fiches à reprendre. `--tout` recompose depuis le lot 1 : les fiches déjà écrites ne correspondraient plus, ne l'employer qu'avant l'analyse.

Une ligne d'index par lot : `lot`, `fichier`, `serie` (`auteur` ou `autres`), `images` ; pour chaque image `fichier`, `sha256`, `message`, `rang`, `doublons`, `occurrences`.

### Formats contrôlés

Une fiche JSON par ligne, une par fichier attendu. Les 16 champs sont tous obligatoires, sans aucun autre. Un champ sans objet s'écrit `""` ou `[]`, jamais `null` (sauf `rang`).

| Champ | Format |
|---|---|
| `fichier`, `message`, `rang` | recopiés du lot ; `rang` est un entier ou `null`, sans guillemets |
| `genre` | `schema_cote`, `schema`, `coupe`, `rendu_3d`, `graphique`, `tableau`, `capture`, `photo`, `illustration`, `formule`, `autre` |
| `provenance` | `auteur`, `participant`, `externe`, `incertaine` |
| `montre` | chaîne non vide |
| `vue` | `coupe_longitudinale`, `coupe_transversale`, `exterieur_profil`, `exterieur_face`, `perspective`, `interieur`, `detail` ou `sans_objet`, seul ou suivi de ` : ` et d'une précision : `coupe_longitudinale : axe horizontal, avant à droite` |
| `formes` | liste d'objets à six chaînes : `quoi`, `contour`, `position` (non vides), `role_dans_le_dessin`, `aspect`, `proportion`. `role_dans_le_dessin` : `silhouette_exterieure`, `surface_interieure`, `axe`, `piece`, `faisceau`, `cote`, `decor`. Au moins une forme si l'utilité est de 1 ou plus et le genre `schema_cote`, `schema` ou `coupe` |
| `description` | chaîne, non vide si l'utilité est de 1 ou plus |
| `texte_lisible`, `echelle`, `incertitudes` | chaînes, éventuellement vides |
| `cotes` | liste d'objets `quoi`, `valeur` (non vides), `unite` (éventuellement vide). `valeur` est une chaîne, telle qu'écrite sur l'image : `"3,8"` et non `3.8` |
| `elements` | liste de chaînes non vides, sans doublon |
| `lisibilite` | `bonne`, `moyenne`, `mauvaise` |
| `utilite` | entier de 0 à 3, sans guillemets |

Fiche minimale (image hors propos, `utilite` 0) : `vue`, `description`, `texte_lisible`, `echelle`, `lisibilite` et `incertitudes` valent `""` ; `formes`, `cotes` et `elements` valent `[]`. `vue` et `lisibilite` ne peuvent être vides que dans ce cas.

Le validateur vérifie aussi que chaque fichier existe et n'a pas changé depuis la préparation du lot. Il ne juge pas la justesse des descriptions.

**Avertissements**, qui ne bloquent pas : utilité 0 avec `formes`, `description` ou `cotes` remplis ; `schema_cote` sans cote, si l'utilité est de 1 ou plus ; `valeur` absente de `texte_lisible` (espaces ignorés) ; utilité 3 et lisibilité mauvaise ; utilité 2 ou 3 sans forme.

### Résultat

`images.jsonl` : une ligne par fichier, doublons compris, avec les 16 champs puis `lot`, `copie_de` (vide, ou le fichier dont la fiche est recopiée) et `occurrences` (`message`, `rang`, `contexte`). Pour retrouver ce que montre `[image N]` dans un message, chercher l'occurrence de ce message et de ce rang. Il peut y en avoir plusieurs : vignette et taille réelle, ou copies de mêmes octets.

### Seconde description

Les images d'utilité 3 et de genre `schema_cote`, `schema` ou `coupe` sont décrites une seconde fois, par un autre agent. Après la fusion :

```
python -I -X utf8 outils/analyse/preparer_lots_images.py --relecture --sortie sources/analyses/images-relecture
python -I -X utf8 outils/analyse/valider_fiches_images.py --dossier sources/analyses/images-relecture --sortie sources/analyses/images-relecture
```

La comparaison des deux séries de fiches n'est pas outillée.
