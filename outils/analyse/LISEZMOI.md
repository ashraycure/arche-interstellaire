# Analyse des textes, des images et des PDF

Douze scripts, sans dépendance hors bibliothèque standard (Python 3.9 ou plus). À lancer depuis la racine du projet, après `outils/collecte/extraire.py`. Cahier des charges et schéma des étiquettes (grille en version 2 pour le fil, en version 3 pour les autres sources) : `docs/projet/briefs/1.4-tri-messages.md`. Si la grille change, reporter ses listes de valeurs en tête de `valider_etiquettes.py`.

| Script | Lit | Écrit |
|---|---|---|
| `preparer_lots.py` | `sources/hfr/messages.jsonl` ; avec `--source`, les textes d'une autre source | `lots/lot-NNN.md` et `lots/index.jsonl` dans `sources/hfr/` ou dans le dossier de la source (autre dossier avec `--sortie`) |
| `valider_etiquettes.py` | les lots, `etiquettes/lot-NNN.jsonl` du même dossier | `etiquettes.jsonl` et `rapport-1.4.md` dans ce dossier |
| `valider_nomenclature.py` | les lots du relevé, `sources/faits/nomenclature/lot-NNN.jsonl` | `releve.jsonl` et `rapport.md` dans `sources/faits/nomenclature/` |
| `preparer_lots_images.py` | `sources/medias.jsonl`, les messages, pages et articles de toutes les sources, `sources/videos-auteur.jsonl`, les fichiers médias | `index.jsonl` et `lots/lot-NNN.md` dans `sources/analyses/images/` |
| `valider_fiches_images.py` | cet index, l'inventaire et les sources, `sources/analyses/images/fiches/lot-NNN.jsonl` | `sources/analyses/images.jsonl`, `sources/analyses/rapport-1.5-images.md` |
| `comparer_fiches_images.py` | `sources/analyses/images.jsonl`, l'index et la fusion de `sources/analyses/images-relecture/`, les désaccords écrits par les agents | `index.jsonl`, `une-seule-serie.jsonl` et `lots/lot-NNN.md` dans `sources/analyses/images-relecture/comparaison/` ; `sources/analyses/desaccords-images.jsonl`, `sources/analyses/rapport-1.5-relecture.md` |
| `preparer_lots_pdf.py` | `sources/medias.jsonl`, les messages et pages de toutes les sources, les PDF récupérés | `index.jsonl` et `lots/lot-NNN.md` dans `sources/analyses/pdf/` |
| `valider_pdf.py` | cet index, `sources/analyses/pdf/tri/lot-NNN.jsonl`, `sources/analyses/pdf/lectures/` | `sources/analyses/pdf.jsonl`, `sources/analyses/rapport-1.5-pdf.md` |
| `preparer_lots_faits.py` | les textes et les étiquettes de toutes les sources, `images.jsonl`, `desaccords-images.jsonl`, `pdf.jsonl` et `pdf/lectures/` dans `sources/analyses/`, `docs/arche/nomenclature.yaml` | `index.jsonl` et `lot-NNN.md` dans `sources/faits/lots/` |
| `valider_faits.py` | cet index et les mêmes sources, `extraction/lot-NNN.jsonl` et `relecture/lot-NNN.jsonl` dans `sources/faits/` | `faits.jsonl`, `rapport-1.6.md` et `remarques.md` dans `sources/faits/` |
| `comparer_faits.py` | cet index et les mêmes sources, deux dossiers d'extraction | `comparaison.jsonl` et `comparaison.md` dans `sources/faits/essai/` |
| `controler_couverture_faits.py` | cet index et les mêmes sources, `extraction/lot-NNN.jsonl` et `relecture/lot-NNN.jsonl` dans `sources/faits/` | `couverture.jsonl` et `couverture.md` dans `sources/faits/` |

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

### Autres sources

Sans option, les deux scripts traitent le fil HardWare.fr. `--source` les applique aux autres textes de l'auteur :

```
python -I -X utf8 outils/analyse/preparer_lots.py --source futura
python -I -X utf8 outils/analyse/valider_etiquettes.py --source futura --lot 1
python -I -X utf8 outils/analyse/valider_etiquettes.py --source futura
```

| `--source` | Textes | Dossier | Identifiants |
|---|---|---|---|
| `hfr` (défaut) | messages du fil | `sources/hfr/` | `t<n>` |
| `futura` | messages de Futura-Sciences | `sources/futura/` | `fs-<n>` |
| `strangepaths` | messages du forum et commentaires de l'article, en trois langues | `sources/strangepaths/` | `sp-<n>`, `sp-c<n>`, `sp-ce<n>`, `sp-ci<n>` |
| `astronautique` | messages du Forum de la conquête spatiale | `sources/astronautique/` | `cs-<n>` |
| `pages` | textes qui ne sont pas des messages | `sources/autres/pages/` | celui de la page, ou `yt-<identifiant de la vidéo>` |

Chaque dossier reçoit `lots/`, `etiquettes/` (à remplir), `etiquettes.jsonl` et `rapport-1.4.md`. Pour les forums, seuls les messages de l'auteur de l'arche sont retenus ; les rétroliens de strangepaths sont écartés.

`pages` réunit :

- l'article de 2007 en français (`sources/strangepaths/pages.jsonl`) ; ses traductions ne sont pas de l'auteur ;
- les pages converties du wiki et les articles convertis du blog (`sources/space-nation/`) ;
- les sous-titres français des vidéos (`sources/videos/sous-titres/*.fr.txt`, décrits dans `sources/videos-auteur.jsonl`).

Une étiquette par page ou par vidéo, avec les mêmes huit champs. Le wiki a eu au moins un autre contributeur, actif en juillet et août 2011 d'après l'historique archivé de sa page d'accueil ; l'archive ne donne pas l'auteur de chaque page. Avant d'attribuer à l'auteur de l'arche le contenu d'une page du wiki, le vérifier.

## Lots

Un lot contient au plus 45 000 caractères, délimiteurs, citations et liens compris, en-tête du lot exclu. Un texte plus long forme un lot à lui seul. Les lots se remplissent dans l'ordre chronologique : des messages ajoutés à la fin du fil ne changent que le dernier lot et les suivants. Un ancien message édité peut en revanche décaler tous les lots qui le suivent ; les étiquettes de ces lots seront alors signalées par le validateur. De même, une page ajoutée à une source décale les lots à partir de sa date.

Le texte est celui de l'archive, à quatre détails près :

- les caractères Windows-1252 mal codés sont rétablis (`’`, `€`, `…`) et les autres caractères de contrôle retirés ;
- les lignes de plus de 1 500 caractères sont repliées, la suite étant marquée `↪`, car les outils de lecture coupent les lignes très longues ;
- les citations sont tronquées à 800 caractères, avec mention de la longueur d'origine ;
- le caractère `━`, réservé aux délimiteurs, serait remplacé par `-` s'il apparaissait dans un message.

Les liens de la signature et les liens internes au site ne sont pas listés.

Selon la source, le lot donne en plus :

- **forums** : le titre du fil et, pour strangepaths, la langue, sur la ligne d'en-tête du message. Une pièce jointe figure dans la liste des images avec `contexte : piece_jointe` ;
- **pages** : un bloc PRÉSENTATION avec la nature du texte, son titre, sa date et le sens de cette date (publication, dernière modification ou mise en ligne), sa langue. S'il y a lieu : autres versions archivées (seule la version courante est à étiqueter), passages retirés, page jugée hors du périmètre technique à la collecte, sous-titres automatiques ou manuels, titres de chapitre générés par la plateforme. Les légendes suivent l'adresse des images.

Les formules restent en LaTeX entre `[TEX]` et `[/TEX]`. Celles de strangepaths qui n'existent qu'en image apparaissent comme des images.

`index.jsonl`, un lot par ligne : `lot`, `fichier`, `messages` (nombre de textes), `debut`, `fin`, `caracteres`, `ids`.

## Contrôles

Outre le schéma et la couverture exacte des identifiants, le validateur refuse un champ inconnu ou répété, une valeur en double dans une liste, un thème libre qui n'est pas de la forme `autre:<un ou deux mots>` ou qui reprend un thème de la liste, un drapeau `valeur_divergente` sans `note`, et un fichier qui ne correspond à aucun lot. L'ordre des lignes n'est pas contrôlé : la fusion le rétablit. Le rapport liste les messages d'importance 3, les classements `a_revoir` et les `note` non vides.

Le fil est contrôlé avec les thèmes de la version 2 de la grille (`THEMES`), les autres sources avec ceux de la version 3 (`THEMES_V3`), qui ajoute `conscience`, `science_fiction`, `exploitation_asteroides`, `noms_des_arches`, `habitats_spatiaux` et `technologie_spatiale`. Un même sujet peut donc s'écrire `autre:conscience` dans le fil et `conscience` ailleurs : en tenir compte en réunissant les étiquettes de toutes les sources.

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

Méthode et sens des champs : `docs/projet/briefs/1.5-analyse-images.md`. Les PDF ont leurs propres scripts (section « PDF »). À lancer après `outils/collecte/inventaire.py`.

```
python -I -X utf8 outils/analyse/preparer_lots_images.py
python -I -X utf8 outils/analyse/valider_fiches_images.py --lot 1
python -I -X utf8 outils/analyse/valider_fiches_images.py --partiel
python -I -X utf8 outils/analyse/valider_fiches_images.py
```

La première commande prépare les lots, la deuxième contrôle un lot décrit sans fusionner, la troisième fusionne les lots déjà décrits et liste les autres, la quatrième exige tous les lots. Un lot fautif empêche toute fusion. `--dossier` (index et fiches) et `--sortie` changent les dossiers, pour une relecture ou un essai.

### Composition des lots

- **Unité** : une entrée de l'inventaire unique `sources/medias.jsonl`, de type `image` ou `formule`, dont un fichier est disponible. On décrit sa `meilleure_version` ; ses autres fichiers (mêmes octets, vignette, version réduite, autre source) sont ses `copies`, auxquelles la fusion recopie la fiche.
- **Message de référence** : la première apparition, par date et toutes sources confondues, dans le corps d'un message (pièces jointes comprises) ou d'une page, à défaut la première citation. Le fichier décrit peut venir d'un autre message ou d'une autre source : le lot le dit et donne la note du rapprochement.
- **Identifiants** : ceux des sources, `t…`, `fs-…`, `sp-…`, `cs-…`, `sn-…`, pages comprises ; `yt-<identifiant de la vidéo>` pour une image de présentation, comme pour les sous-titres. Une image sans aucune apparition connue a `message` à `""` et `rang` à `null`.
- **Rang** : N quand l'image, ou la vignette cliquable qui y mène, est au repère `[image N]` ; `null` sinon (image seulement liée, logo du site, présentation d'une vidéo). L'inventaire ne donne qu'un rang par adresse et par message, et le plus souvent aucun pour les images que le wiki affiche en largeur réduite : le script retrouve les rangs manquants.
- **Séries** : `auteur` (entrée `auteur_arche`), `autres`, `formules`, par date du message de référence dans chacune. Huit images au plus par lot, jamais deux séries dans un même lot. Une formule déjà rangée dans un lot d'images y reste.
- **Versions antérieures** : les `versions_voisines` de l'inventaire qui ont un fichier et une date antérieure (à date égale ou absente, l'identifiant départage). Une paire n'est donc listée que d'un côté. La note du rapprochement oppose une « image » et un « candidat » : le lot dit lequel des deux est l'image à décrire, de même pour un fichier venu d'ailleurs.
- **Contexte** : texte entier jusqu'à 5 000 caractères, sinon le début et des extraits autour des images du lot. Si l'image n'est que citée, le message d'origine suit, quand la citation le désigne. Les autres apparitions sont listées sans leur texte. La date d'une page du wiki est celle de sa dernière modification.

`index.jsonl` fait foi et il est versionné ; les fichiers `.md` se reconstruisent. Relancer le script garde les lots existants, avec leurs messages et leurs rangs, et range les images nouvelles dans des lots ajoutés à la suite. Un emplacement suit son image : si l'inventaire en a une meilleure version, elle remplace le fichier sur place ; si deux emplacements se révèlent être la même image, seul le premier reste. Rien n'est renuméroté. Le script affiche chaque substitution et chaque retrait, et nomme les lots dont les fiches sont à reprendre. `--tout` recompose depuis le lot 1 : les fiches déjà écrites ne correspondraient plus, ne l'employer qu'avant l'analyse.

Une ligne d'index par lot : `lot`, `fichier`, `serie`, `images` ; pour chaque image `fichier`, `sha256`, `media` (identifiant d'inventaire), `type`, `message`, `rang`, `copies`, `versions_anterieures` (`fichier`, `date`, `note`, `role_dans_la_note` : `image` ou `candidat`, le terme qui désigne la version antérieure dans la note), `occurrences` (`source`, `message`, `date`, `contexte`, `origine`, `rang`).

### Formats contrôlés

Une fiche JSON par ligne, une par fichier attendu. Les 17 champs sont tous obligatoires, sans aucun autre. Un champ sans objet s'écrit `""` ou `[]`, jamais `null` (sauf `rang`).

| Champ | Format |
|---|---|
| `fichier`, `message`, `rang` | recopiés du lot ; `message` peut être `""` et `rang` `null`, si le lot le dit ; `rang` s'écrit sans guillemets |
| `genre` | `schema_cote`, `schema`, `coupe`, `rendu_3d`, `graphique`, `tableau`, `capture`, `photo`, `illustration`, `formule`, `autre` |
| `provenance` | `auteur`, `participant`, `externe`, `incertaine` |
| `montre` | chaîne non vide |
| `vue` | `coupe_longitudinale`, `coupe_transversale`, `exterieur_profil`, `exterieur_face`, `perspective`, `interieur`, `detail` ou `sans_objet`, seul ou suivi de ` : ` et d'une précision : `coupe_longitudinale : axe horizontal, avant à droite` |
| `formes` | liste d'objets à six chaînes : `quoi`, `contour`, `position` (non vides), `role_dans_le_dessin`, `aspect`, `proportion`. `role_dans_le_dessin` : `silhouette_exterieure`, `surface_interieure`, `axe`, `piece`, `faisceau`, `cote`, `decor`. Au moins une forme si l'utilité est de 1 ou plus et le genre `schema_cote`, `schema` ou `coupe` |
| `description` | chaîne, non vide si l'utilité est de 1 ou plus |
| `texte_lisible`, `echelle`, `incertitudes` | chaînes, éventuellement vides ; `texte_lisible` est non vide pour une formule |
| `cotes` | liste d'objets `quoi`, `valeur` (non vides), `unite` (éventuellement vide). `valeur` est une chaîne, telle qu'écrite sur l'image : `"3,8"` et non `3.8` |
| `elements` | liste de chaînes non vides, sans doublon |
| `lisibilite` | `bonne`, `moyenne`, `mauvaise` |
| `utilite` | entier de 0 à 3, sans guillemets |
| `versions` | liste d'objets `fichier`, `ecart` (non vides) : exactement un par version antérieure donnée dans le lot, `[]` s'il n'y en a pas |

Fiche minimale (image hors propos, `utilite` 0) : `vue`, `description`, `texte_lisible`, `echelle`, `lisibilite` et `incertitudes` valent `""` ; `formes`, `cotes` et `elements` valent `[]`. `vue` et `lisibilite` ne peuvent être vides que dans ce cas. `versions` reste dû s'il y a des versions antérieures.

Formule : quand le lot donne une image pour une formule, `genre` vaut `formule`. Toute fiche de ce genre a, même à l'utilité 0, `texte_lisible` rempli (transcription LaTeX), `vue` à `sans_objet` sans précision et `lisibilite` remplie ; `formes` et `cotes` peuvent rester vides.

Le validateur vérifie aussi que chaque fichier existe et n'a pas changé depuis la préparation du lot, et que l'index correspond à l'inventaire. Il ne juge pas la justesse des descriptions.

**Avertissements**, qui ne bloquent pas : utilité 0 avec `formes`, `description` ou `cotes` remplis ; `schema_cote` sans cote, si l'utilité est de 1 ou plus ; `valeur` absente de `texte_lisible` (espaces ignorés) ; utilité 3 et lisibilité mauvaise ; utilité 2 ou 3 sans forme, sauf pour une formule.

### Résultat

`images.jsonl` : une ligne par fichier, copies comprises, avec les 17 champs puis `lot`, `copie_de` (vide, ou le fichier dont la fiche est recopiée), `media` et `occurrences` (`source`, `message`, `rang`, `contexte`). Les copies portent le `message`, le `rang` et les `occurrences` de l'image décrite.

Pour retrouver ce que montre `[image N]` dans un message ou une page, de n'importe quelle source, chercher parmi les lignes où `copie_de` est vide l'occurrence de ce message et de ce rang. Aucune réponse : l'image n'a pas été récupérée.

Le rapport donne la couverture, la répartition par source, genre, provenance, vue, lisibilité et utilité, les images d'utilité 3, les images à versions avec leurs écarts, les images utiles disponibles seulement en petite taille, les incertitudes et les avertissements.

### Seconde description

Les images d'utilité 3 et de genre `schema_cote`, `schema` ou `coupe` sont décrites une seconde fois, par un autre agent, avec les mêmes `message` et `rang`. Après la fusion :

```
python -I -X utf8 outils/analyse/preparer_lots_images.py --relecture --sortie sources/analyses/images-relecture
python -I -X utf8 outils/analyse/valider_fiches_images.py --dossier sources/analyses/images-relecture --sortie sources/analyses/images-relecture
```

### Comparaison des deux séries

Une fois les deux séries fusionnées :

```
python -I -X utf8 outils/analyse/comparer_fiches_images.py
python -I -X utf8 outils/analyse/comparer_fiches_images.py --lot 1
python -I -X utf8 outils/analyse/comparer_fiches_images.py --fusion --partiel
python -I -X utf8 outils/analyse/comparer_fiches_images.py --fusion
```

La première commande prépare les lots, la deuxième contrôle les désaccords d'un lot sans fusionner, la troisième fusionne les lots déjà comparés et liste les autres, la quatrième exige tous les lots. Un lot fautif empêche toute fusion. Pour un essai : `--premiere` (fichier de la première série), `--dossier` (dossier de la seconde, qui reçoit `comparaison/`), `--sortie` (fusion et rapport).

**Lots.** Six images au plus, dans l'ordre de l'index de relecture. « Fiche A » est celle de la première série, « fiche B » celle de la seconde. Une image présente dans une seule série n'est pas comparée : le script la signale et l'inscrit dans `une-seule-serie.jsonl`. Relancer le script garde la composition des lots existants, ajoute les images nouvelles dans des lots à la suite et nomme les lots dont les désaccords sont à reprendre parce qu'une fiche a changé ; `--tout` recompose depuis le lot 1.

**Écarts mécaniques.** Calculés par le script, ce sont des pistes à vérifier :

- `genre`, `provenance`, `vue`, `lisibilite`, `utilite` et nombre de formes ;
- cotes, rapprochées par valeur et unité, le libellé ne servant qu'à départager les valeurs répétées. Espaces, virgule ou point décimal et écriture de l'unité (`km²` et `km2`, `m/s2` et `m.s-2`) ne comptent pas. Un même nombre rattaché à deux objets différents n'est pas signalé : le tableau des cotes, face à face, permet de le voir ;
- fragments de `texte_lisible`, comparés sans tenir compte des espaces, de la casse, de l'ordre ni du découpage en lignes. L'oubli d'une étiquette n'est donc pas signalé si le même texte figure ailleurs sur l'image, fût-ce dans une autre casse (`M1` et `m1`) ;
- `elements`, sans tenir compte des accents, des tirets, du pluriel simple ni de la précision entre parenthèses.

Ni les formes, ni la disposition, ni les descriptions ne sont comparées par le script.

**Désaccords.** Un agent écrit `comparaison/desaccords/lot-NNN.jsonl` : une ligne JSON par désaccord, ou une seule ligne de `nature` `aucun` pour une image sans désaccord. Les huit champs sont tous obligatoires, sans aucun autre.

| Champ | Format |
|---|---|
| `fichier` | une image du lot |
| `nature` | `aucun`, `forme` (décrite d'un seul côté, ou de contour différent), `disposition` (position, orientation, emboîtement, symétrie, nombre de pièces), `proportion`, `cote` (valeur, unité ou objet coté), `texte` (transcription), `interpretation` (ce que la forme représente, vue, sens avant-arrière), `classement` (genre, provenance, utilité) |
| `gravite` | `majeur` (changerait la modélisation ou une valeur) ou `mineur` ; `""` si `nature` vaut `aucun` |
| `objet` | chaîne non vide : sur quoi porte le désaccord (« corps central », « cote L ») ; `""` si `aucun` |
| `fiche_a`, `fiche_b` | chaînes non vides : ce que dit chaque fiche, cité ou résumé fidèlement, « non mentionné » si elle n'en dit rien ; `""` si `aucun` |
| `constat` | chaîne : ce que le comparateur voit lui-même sur l'image ; ne peut être vide que si `aucun` |
| `avis` | `a`, `b`, `aucune_des_deux`, `indecidable` ; `""` si `aucun` |

Le script refuse aussi une image sans aucune ligne, une ligne `aucun` accompagnée d'une autre pour la même image, une ligne répétée, et des lots préparés sur des fiches modifiées depuis. Il ne juge pas la justesse des constats.

**Résultat.** `desaccords-images.jsonl` : toutes les lignes, `aucun` compris, avec les huit champs puis `lot` et `message`. Le rapport donne la couverture, la répartition par nature et gravité, les désaccords majeurs par image et les images présentes dans une seule série. Le modèle de conception tranche ensuite, image sous les yeux.

## PDF (étape 1.5)

Méthode : `docs/projet/briefs/1.5-analyse-images.md`, section « PDF ».

```
python -I -X utf8 outils/analyse/preparer_lots_pdf.py
python -I -X utf8 outils/analyse/valider_pdf.py --lot 1
python -I -X utf8 outils/analyse/valider_pdf.py --partiel
python -I -X utf8 outils/analyse/valider_pdf.py
```

La première commande prépare les lots, la deuxième contrôle un lot trié sans fusionner, la troisième fusionne les lots déjà triés et liste les autres, la quatrième exige tous les lots. Un lot fautif empêche toute fusion. Pour un essai, `--sortie` (préparation) change le dossier de l'index et des lots ; `--dossier` (index, tri, lectures) et `--sortie` (fusion, rapport) changent ceux du validateur.

### Composition des lots de PDF

- **Unité** : une entrée `pdf` de `sources/medias.jsonl` qui a un fichier, représentée par sa meilleure version. Ses autres fichiers éventuels sont ses `copies` : on ne les trie pas, la fusion recopie la ligne.
- **Référence** : la première occurrence par date, toutes sources confondues. Une page du wiki `space-nation.org` sans date d'occurrence prend celle de sa dernière modification.
- **Ordre** : documents présents dans un message ou une page de l'auteur de l'arche (`auteur_arche` de l'inventaire, vrai aussi pour les pages du wiki), puis les autres ; par date dans chaque série. Six PDF au plus par lot, jamais deux séries dans un même lot.
- **Contexte** : texte entier jusqu'à 5 000 caractères, sinon le début et des extraits autour des liens vers les PDF du lot ; puis les autres occurrences, avec leur extrait s'il diffère. Quand le message de référence vient d'un autre participant, le message suivant de l'auteur dans le même fil est joint : il peut porter sur autre chose.
- **Première page et nombre de pages** : donnés par l'outil libre `pdftotext` (Poppler ou Xpdf), cherché dans le chemin de recherche puis dans l'installation de Git pour Windows. Sans lui, ou pour une page numérisée, le lot renvoie au fichier. Seuls les `.md` en dépendent, jamais l'index.

`index.jsonl` fait foi et il est versionné ; les fichiers `.md` se reconstruisent. Relancer le script garde les lots existants et range les PDF nouveaux dans des lots ajoutés à la suite, sans renumérotation. Un PDF disparu de l'inventaire, ou dont le contenu a changé, est retiré de son lot ; le script nomme alors les lots à retrier.

Une ligne d'index par lot : `lot`, `fichier`, `serie` (`auteur` ou `autres`), `pdf` ; pour chaque PDF `fichier`, `sha256`, `media` (identifiant dans l'inventaire), `message`, `copies`, `occurrences`.

### Formats contrôlés pour les PDF

Une ligne JSON par PDF attendu, dans `sources/analyses/pdf/tri/lot-NNN.jsonl`. Les dix champs sont tous obligatoires, sans aucun autre.

| Champ | Format |
|---|---|
| `fichier`, `message` | recopiés du lot ; `message` vaut `""` si le lot le dit |
| `titre` | chaîne non vide : titre tel qu'écrit dans le document ; à défaut, description entre crochets |
| `auteur`, `date` | chaînes, éventuellement vides, telles qu'écrites dans le document |
| `nature` | `article_scientifique`, `rapport_technique`, `presentation`, `document_de_l_auteur`, `ouvrage`, `presse`, `autre` |
| `lie_a_l_arche` | `oui` (document de l'auteur sur l'arche, ou étude qui la décrit), `appui` (source sur laquelle il fonde un choix), `non` |
| `presentation` | chaîne non vide : une phrase disant de quoi il s'agit et pourquoi il est cité |
| `apport` | chaîne, non vide si et seulement si `lie_a_l_arche` vaut `appui` : un paragraphe sur ce que l'auteur de l'arche en retient, avec la page |
| `pages` | entier positif sans guillemets, ou `null` si le nombre n'a pas pu être déterminé |

Le validateur vérifie aussi que chaque fichier existe et n'a pas changé depuis la préparation du lot, et que l'index correspond à l'inventaire. Il ne juge pas la justesse du tri.

**Lectures complètes.** Celle d'un document `oui` s'écrit dans `sources/analyses/pdf/lectures/`, sous le nom du PDF, en `.md`. Elles sont contrôlées au passage complet seulement (sans option) : tout fichier de ce dossier qui ne correspond à aucun document `oui` est refusé.

**Avertissements**, qui ne bloquent pas : lecture d'un document `oui` absente ou vide ; `apport` sans mention de page (`p.`, `page`).

### Résultat du tri

`pdf.jsonl` : une ligne par fichier, copies comprises, dans l'ordre des lots, avec les dix champs puis `lot`, `media` et `occurrences` (`source`, `message`, `date`, `contexte`). Le rapport donne la répartition par `nature` et par `lie_a_l_arche`, et la liste des documents `oui` et `appui`.

## Faits (étape 1.6)

Méthode, schéma d'un fait et règles d'extraction : `docs/projet/briefs/1.6-extraction-faits.md`. À lancer après le tri de toutes les sources, l'analyse des images et la lecture des PDF.

```
python -I -X utf8 outils/analyse/preparer_lots_faits.py
python -I -X utf8 outils/analyse/valider_faits.py --lot 1
python -I -X utf8 outils/analyse/valider_faits.py --passe relecture --lot 1
python -I -X utf8 outils/analyse/valider_faits.py --partiel
python -I -X utf8 outils/analyse/valider_faits.py
```

La première commande prépare les lots, la deuxième contrôle l'extraction d'un lot sans fusionner, la troisième contrôle sa relecture, la quatrième fusionne les lots déjà extraits et liste les autres, la dernière exige l'extraction de tous les lots. Un lot fautif empêche toute fusion. `--passe` sans `--lot` contrôle tous les lots de cette passe, sans fusionner. La relecture peut ne porter que sur un échantillon : la fusion prend les fichiers de relecture présents, sans réclamer les autres.

Pour un essai, `--faits` désigne un dossier qui contient `extraction/` et `relecture/` ; pour fusionner, il exige `--sortie`, vers un autre dossier que `sources/faits`.

### Composition des lots de faits

- **Corpus** : textes de l'auteur d'importance 1 à 3, ou de nature `technique_arche` ou `fiction`, ou portant une image de sa main d'utilité 2 ou 3. Une image qui ne figure que dans un message cité ne compte pas. S'y ajoutent les lectures de `sources/analyses/pdf/lectures/`, sous l'identifiant `pdf-<nom du fichier>`, datées du message qui présente le document.
- **Séries** : `hfr`, `futura`, `strangepaths`, `astronautique`, `pages`, `pdf`, à la suite dans une seule numérotation, jamais deux dans un même lot ; ordre chronologique dans chacune.
- **Taille** : 25 000 caractères au plus, descriptions d'images comprises, en-tête du lot et nomenclature exclus. Un texte qui dépasse à lui seul cette taille est découpé en parties de tailles voisines, une par lot : aux paragraphes, aux lignes pour des sous-titres, aux titres de page pour un PDF. Une image ou une citation va dans la partie où se trouve son repère, les liens dans la dernière.
- **Images** : un bloc `IMAGE N` par repère `[image N]`. Les images sans repère (seulement liées, citées, vignette d'une vidéo) prolongent la numérotation, avec la mention `(sans repère)`, pour qu'un fait puisse les désigner par son champ `image`. « Image non récupérée » : aucune fiche. « Points contestés » : désaccords majeurs de `desaccords-images.jsonl`, la fiche A étant celle du bloc.
- **Nomenclature** : recopiée en tête de chaque lot depuis `docs/arche/nomenclature.yaml`. Le lecteur ne connaît que la forme de ce fichier (scalaires, listes et correspondances en ligne) et s'arrête sur toute autre construction, avec le numéro de ligne. Après une modification de la nomenclature, relancer la préparation pour mettre les lots à jour.

`index.jsonl` fait foi et il est versionné ; les fichiers `.md` se reconstruisent. Relancer le script garde les lots existants et range les textes nouveaux dans des lots ajoutés à la suite. Un texte sorti du corpus quitte son lot. Rien n'est renuméroté. Le script nomme les lots déjà extraits dont la composition ou la taille a changé. `--tout` recompose depuis le lot 1 : ne l'employer qu'avant l'extraction.

Une ligne d'index par lot : `lot`, `fichier`, `serie`, `textes` (nombre), `debut`, `fin`, `caracteres`, `ids`, et pour un texte découpé `parties` (`id`, `rang` de la partie, `nombre` de parties).

### Formats contrôlés pour les faits

Un fait JSON par ligne, dans `extraction/lot-NNN.jsonl` ou `relecture/lot-NNN.jsonl`. Les vingt champs du schéma sont tous obligatoires, sans aucun autre.

| Champ | Format |
|---|---|
| `message` | un identifiant du lot |
| `type` | `grandeur`, `hypothese_calcul`, `exigence`, `description`, `relation`, `fonction`, `fonctionnement`, `justification`, `nom`, `changement`, `question_ouverte`, `aucun` |
| `element` | identifiant d'un élément ou d'une phase de la nomenclature, ou `nouveau:<nom>` |
| `element_lie` | de même, pour le type `relation` ; `""` pour tout autre type |
| `theme` | un des vingt thèmes de conception du tri, de `geometrie_dimensions` à `bilan_masse` |
| `enonce` | chaîne non vide |
| `valeur`, `valeur_max` | nombre sans guillemets, ou `null`. `valeur` est due pour le type `grandeur`, facultative pour `hypothese_calcul` et `changement`, `null` pour tout autre type ; remplie, elle exige les champs `grandeur` et `precision` ; `valeur_max` exige `valeur` |
| `precision` | `exacte`, `arrondie`, `ordre_de_grandeur`, `borne_min`, `borne_max`, ou `""` |
| `statut` | `affirme`, `envisage`, `abandonne`, `ancien`, `fiction`, `tiers` |
| `origine` | `texte`, `image`, `texte_et_image` |
| `image` | le N d'un bloc `IMAGE N` décrit, pour les origines `image` et `texte_et_image` ; `null` pour l'origine `texte` et pour toute la série `pdf` |
| `visuel` | `true` ou `false` |
| `citation` | passage exact, 300 caractères au plus |
| `grandeur`, `unite`, `calcul`, `variante`, `condition`, `remarque` | chaînes, éventuellement vides |

- **Citation** : cherchée dans le bloc TEXTE du message entier, toutes parties réunies, ou dans le bloc `IMAGE N` pour l'origine `image` ; dans toute la lecture pour un PDF. Mêmes tolérances que le relevé de nomenclature. Un passage tiré d'une citation d'un autre participant est refusé, sauf s'il figure aussi dans le texte de l'auteur.
- **Fait d'origine `image`** : le bloc doit être de provenance `auteur` ou `incertaine`, et ne pas être « hors propos ». Si le fait porte une `valeur`, sa citation doit se trouver dans `texte_lisible` ou dans la liste `cotes` du bloc : une proportion estimée sur le dessin n'est pas une valeur. Sans objet pour la série `pdf`.
- **Message sans fait** : une seule ligne de type `aucun`, où seuls `message`, `type` et `enonce` sont remplis (`visuel` y vaut `false`). Dans la passe `extraction`, chaque message du lot a au moins une ligne ; pour un texte découpé, chaque partie.
- **Relecture** : seulement ce qui manque, donc ni ligne `aucun`, ni ligne déjà présente dans l'extraction du même lot. Sans ajout, le fichier est vide, mais il existe.
- **Doublon** : même message, même citation et même énoncé ; cherché aussi d'une partie à l'autre d'un texte découpé, à la fusion.

Le script reconstruit les textes et les blocs d'images depuis les sources, comme le fait la préparation des lots : il n'a pas besoin des `.md`. Il ne juge ni la justesse des énoncés ni l'exhaustivité, et ne sait pas reconnaître le nom civil de l'auteur ni les phrases d'autrui citées sans balise.

**Avertissements**, qui ne bloquent pas :

- type `grandeur` sans unité, sauf si le champ `grandeur` commence par « rapport », « rendement », « facteur », « densité », « part » ou « nombre » ; `unite` qui vaut « rendement », « ratio » ou « sans unité », ou qui commence par « fois », « du » ou « de la » ; `unite` ou `precision` sans valeur ; `valeur_max` qui n'est pas plus grande que `valeur` ;
- statut `abandonne` avec le type `justification` ou `exigence` ;
- énoncé de moins de vingt caractères, ou qui commence par un pronom ; « barre d'échelle » dans l'énoncé ou la grandeur ;
- `nouveau:` suivi d'un nom ou d'un alias de la nomenclature ;
- à l'échelle du lot, signalés à la ligne du premier cas : une même remarque sur plus de dix faits ; plus de soixante-dix faits d'origine `image` pour une même image.

### Base des faits

`faits.jsonl` : une ligne par fait, dans l'ordre des lots, l'extraction d'un lot avant sa relecture. Avant les vingt champs : `id` (`<message>-<rang>`, l'extraction étant numérotée avant la relecture), `source` (la série), `date`, `lot`, `passe`. Après : `fichier_image` (`""` sans image), `image_contestee`, `page` (série `pdf` seulement ; `null` hors des pages, par exemple dans le plan), `attribution` (`auteur` ou `incertaine`).

Une ligne `aucun` disparaît de la base si le message a un fait ailleurs, dans une autre partie ou à la relecture. Les identifiants ne sont stables qu'une fois tous les lots extraits.

Le rapport donne la couverture, les répartitions (série, passe, type, statut, origine, thème, année, élément), les éléments nouveaux et les avertissements ; `remarques.md` liste les faits qui portent une remarque.

### Contrôle de couverture

```
python -I -X utf8 outils/analyse/controler_couverture_faits.py --strict
python -I -X utf8 outils/analyse/controler_couverture_faits.py --strict --lot 7 12 --sortie DOSSIER
```

Repère ce qu'une extraction a pu oublier, dans les lots déjà extraits, relecture comprise si elle existe. Un signalement est un passage à relire, pas une erreur : le code de sortie reste 0. Il vaut 1 si un fichier est illisible ou si un lot demandé n'est pas extrait ; rien n'est alors écrit. `--faits` désigne un autre dossier contenant `extraction/` ; les résultats vont dans ce dossier, ou dans celui de `--sortie`. `--lot` réécrit les résultats avec ces seuls lots.

- **Nombres** : tout nombre suivi d'une unité (ou d'une pièce de l'arche comptée, comme « douze pétales ») dans le bloc TEXTE, en chiffres ou en lettres. Il est couvert si la citation d'un fait du message le contient, ou si un champ `calcul` le reprend avec la même unité ou sans unité. Dates, heures, adresses, numéros de page et repères sont ignorés. Un texte découpé est contrôlé partie par partie, avec les faits de toutes ses parties extraites.
- **Cotes** : chaque ligne `cotes` des images de l'auteur d'utilité 2 ou 3, sauf les barres d'échelle. Elle est reprise si un fait de cette image en porte la valeur, dans `valeur`, `valeur_max` ou sa citation. Deux cotes de même valeur demandent deux faits.
- **`--strict`**, employé pour le passage complet : signale aussi un nombre cité ou repris dans un calcul, mais qu'aucun fait du message ne donne dans `valeur`, `valeur_max` ou `enonce`. À la contre-épreuve (dix faits chiffrés retirés de quatre fichiers), il en retrouve 35 sur 40, contre 27 sans l'option.

`couverture.jsonl` : `lot`, `message`, `nature` (`nombre` ou `cote`), `image` (N ou `null`), `passage`, `valeur`. `couverture.md` donne les comptes par série et par lot, la liste des lots signalés, puis les passages lot par lot. « Valeur déjà portée » : un autre fait du message a la même valeur dans la même unité, souvent une redite.

Les deux fichiers de résultat ne sont pas versionnés : ils se reconstruisent, et ils recopient des passages bruts des sources, dont un qui porte le nom civil de l'auteur de l'arche.

Limites : le script ne voit ni les oublis sans nombre, ni les nombres sans unité (rapports, rendements, « 5 fois »). Un fait manquant lui échappe si un autre fait du message donne le même nombre pour autre chose.

### Comparaison de deux extractions

```
python -I -X utf8 outils/analyse/comparer_faits.py --a sources/faits/essai/a/extraction --b sources/faits/essai/b/extraction --lot 1 2 73 127 --sans-controle
```

`--a` (par défaut `sources/faits/extraction`) et `--b` désignent les dossiers qui contiennent directement les `lot-NNN.jsonl`. Sans `--lot`, tous les lots présents des deux côtés sont comparés. `comparaison.jsonl` et `comparaison.md` vont dans `sources/faits/essai`, ou dans le dossier de `--sortie`.

Les fichiers doivent être conformes au validateur. `--sans-controle` lève cette exigence pour des fichiers écrits sous un autre état du schéma : il suffit que chaque ligne soit du JSON lisible, qu'elle désigne un message du lot et que sa citation se retrouve à l'endroit que dit l'origine. Un champ absent est tenu pour vide. Une ligne qui ne remplit pas ces conditions est signalée et bloque la comparaison.

Deux faits d'un même message sont appariés en trois passes, un fait ne servant qu'une fois :

1. leurs citations se recouvrent d'au moins la moitié de la plus courte, au même endroit (texte ou même image) ;
2. à défaut, ils ont le même type et la même valeur chiffrée ;
3. à défaut, ils sont au même endroit, ont le même élément ou la même valeur, et leurs énoncés partagent au moins la moitié de leurs mots. Deux énoncés qui s'opposent par un mot (avant et arrière…), par leurs nombres ou par leur valeur ne sont pas appariés : un isolé de trop vaut mieux qu'une paire fausse.

Quand plusieurs faits s'appuient sur la même phrase, le recouvrement des citations départage, puis la ressemblance des énoncés ; deux valeurs contraires passent en dernier. Les lignes `aucun` ne sont pas comparées.

Un fait sans pendant est dit **contenu** si sa citation est contenue dans celle d'un fait de l'autre côté, ou la contient : en général un découpage différent du même passage, pas un oubli. Le fait voisin est donné pour en juger, car il peut dire autre chose du même passage. Les autres sont dits **seuls**. Un fait seul n'est pas toujours un oubli : son pendant peut être fondu dans un fait plus large, cité dans une autre ligne du bloc d'image.

`comparaison.jsonl` : `lot`, `message`, `nature` (`paire`, `a_contenu`, `b_contenu`, `a_seul`, `b_seul`), `passe` (1 à 3 pour une paire), `recouvrement`, `ecarts` (champs qui diffèrent, `origine` et `precision` compris), `a`, `b` (les deux faits), `sens` (`contenue` ou `contient`, pour la citation d'un fait contenu) et `voisin` (le fait de l'autre côté). Le rapport donne les comptes et l'accord par lot, puis séparément pour le texte et pour les images (`texte_et_image` compte dans le texte), les paires par passe, les écarts par champ, le détail des paires en écart ou issues des passes 2 et 3, enfin les faits seuls et les faits contenus, message par message. L'« accord » ne compte que les faits appariés ; l'« accord large » y ajoute les faits contenus.
