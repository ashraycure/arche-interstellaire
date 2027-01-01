# Milieux naturels

`milieux.yaml` décrit ce qui pousse et ce qui vit dans chacun des quinze milieux de l'arche, plus l'océan. L'application s'en sert pour planter le décor ; un contributeur peut y corriger une espèce, une hauteur ou une couleur sans toucher au code.

## D'où cela vient

L'auteur donne les milieux et leur place. Il cite soixante-treize animaux, mais presque aucune plante, et ne dit pas où vit chacun.

| Champ | Confiance |
|---|---|
| `parametre` | renvoie au biome mesuré sur la carte : surface, emprise, sources |
| `animaux_cites` | l'animal est cité par l'auteur (`sources`) ; l'espèce exacte et le milieu sont choisis par le projet |
| `aspect`, `plantes`, `animaux_typiques` | choix du projet, d'après les espèces dominantes du même biome dans la liste du WWF que l'auteur reproduit |

Un même milieu mêle des espèces de plusieurs continents : l'arche conserve des espèces, elle ne copie pas un lieu.

## Un bloc

| Champ | Contenu |
|---|---|
| `id` | identifiant du milieu, le même que dans les tables de climat |
| `zone` | `chaud_humide`, `tempere`, `tente_froide` ou `chaud_sec` |
| `aspect.couvert_arbore` | part du sol sous les arbres, en % |
| `aspect.hauteur_couvert` | hauteur courante du couvert, en mètres ; de l'herbe s'il n'y a pas d'arbres |
| `aspect.couleur_ete`, `couleur_hiver` | teinte d'ensemble vue de haut |
| `plantes[].hauteur` | hauteur d'un pied adulte, minimum et maximum, en mètres |
| `plantes[].densite` | pieds par hectare, ou mode de couverture en toutes lettres |
| `plantes[].couleur` | feuillage en saison verte, sauf note |

Température, humidité, pluie et vent sont dans `../parametres/climat.yaml` : `ecosysteme.temperatures`, `ecosysteme.humidite`, `ecosysteme.pluie`, `ecosysteme.vent`. La place de chaque hexagone est à part, dans [la carte du projet](../carte/LISEZMOI.md).

Règle à respecter en modifiant : un animal ne passe dans `animaux_cites` qu'avec l'identifiant du passage où l'auteur le nomme.
