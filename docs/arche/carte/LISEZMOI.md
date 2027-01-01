# La carte du sol, case par case

Deux cartes vivent ici. Le **relevé** dit ce que Gilgamesh d'Uruk a dessiné en janvier 2020. La **carte du projet** en reprend les terres, les eaux et les milieux sur un pavage qui se referme : c'est elle que l'application affiche.

Il en faut deux parce que le dessin de l'auteur ne fait pas un tour exact : ses colonnes d'hexagones, tous les 720 m, en donneraient 43,6. Ce que la carte du projet change est un choix du projet, jamais une donnée de l'auteur.

| Fichier | Contenu | Écrit par |
|---|---|---|
| `releve-2020.csv`, `releve-2020.png` | le relevé de la carte de l'auteur (`sources/hfr/medias/t58487733-07.png`), et son contrôle | `relever_hexagones.py` |
| `corrections.yaml` | les choix du projet : colonnes reprises, retirées ou ajoutées, tracé du fleuve, place de la tente | à la main |
| `hexagones.csv` | la carte du projet, une ligne par case ou par objet flottant | `refaire_carte.py` |
| `fleuve.csv` | le tracé de l'Euphrate, sommet de case par sommet de case | `refaire_carte.py` |
| `controle.png` | la carte de l'auteur en haut, celle du projet en bas | `refaire_carte.py` |

Ne pas corriger `hexagones.csv` ni `fleuve.csv` à la main : changer `corrections.yaml`, puis relancer le script.

## Le pavage du projet

- **42 colonnes de 748 m** sur le tour. Un multiple de 6 : pair pour que le pavage se referme, divisible par 3 pour que les trois reliefs tombent pareil.
- **14 colonnes par compartiment** : douze de paysage, et un flanc de relief à chaque bord, colonnes 0 et 13. La crête suit leur jonction.
- **11 rangées de 831 m**, le pas de l'auteur. Les colonnes impaires ont 11 cases, les paires 10, décalées d'une demi-case. Une bande d'eau de 180 m reste libre le long de chaque bordure.
- **Des hexagones un peu étirés** : 997 m de large pour 960 chez l'auteur, soit 62 ha au lieu de 60.

Ces valeurs sont des paramètres (`plateforme.colonnes`, `plateforme.rangees`, `plateforme.bande_eau` et ceux qui s'en déduisent, dans `docs/arche/parametres/sol.yaml`).

## Ce que la carte du projet change au dessin

- **Une colonne de feuillus disparaît** à l'est de la tente froide.
- **La moitié ouest du compartiment sec avance d'une colonne vers l'est**, pour que les lacs de la bande méditerranéenne restent sur leur rangée. La colonne du pied du relief est recopiée de sa voisine.
- **Le chenal de 60° ouest se ferme.** La carte de l'auteur y est coupée au milieu d'une colonne, que sa carte de détail `t58487733-06.png` montre entière, avec un lac de plus. Cette colonne manque toujours.
- **Le relief de l'est est à 120°**, et non à 116°.
- **Le fleuve reste entre deux hexagones** sous la tente froide, là où l'auteur lui fait longer l'océan sur deux côtés de case.
- **Vingt et un îlots**, comme dans le texte de l'auteur ; sa carte de 2020 n'en montre que onze.

## Colonnes de `hexagones.csv`

| Champ | Contenu |
|---|---|
| `identifiant` | `CH-03-07` : compartiment, colonne, rangée. `IM` îlot mobile, `VI` ville, `GL` champ de glace, `IL` île du lac |
| `compartiment` | `chaud_humide` (CH), `tempere` (TF), `chaud_sec` (CS) |
| `rangee` | du nord au sud, à partir de 1 ; vide pour un objet hors pavage |
| `colonne` | d'ouest en est, de 0 à 13 ; vide pour un objet hors pavage |
| `longitude` | du centre, en degrés, positive vers l'est |
| `distance_equateur` | du centre, en mètres, positive vers le nord |
| `nature` | `terre`, `eau_douce`, `ocean`, `relief`, `ilot`, `ville` |
| `biome` | suffixe des paramètres `ecosysteme.biome_…` de `climat.yaml` ; vide pour l'eau, les îlots et la ville |
| `confiance` | `deduit` (nature lue sur une carte de l'auteur) ou `extrapole` (case ajoutée ou déplacée, îlot placé par le projet) |
| `remarque` | flanc de relief, objet posé dessus, déplacement, doute |
| `case_du_releve` | la ligne de `releve-2020.csv` dont la case tient sa nature et son milieu |

`releve-2020.csv` a les mêmes champs, sauf le dernier. Ses numéros de colonne sont ceux du dessin : le compartiment tempéré y va jusqu'à 14.

`prairie_montagne` n'existe que sur un flanc de relief (`ecosysteme.flancs_reliefs`).

## Colonnes de `fleuve.csv`

`troncon` ; `nature` (`lit` le long des côtés des cases, `lac` en travers d'un lac, `voute` sous un relief) ; `case` et `sommet` (O, NO, NE, E, SE, SO) ; `longitude` et `distance_equateur` du point. Un tronçon part d'où finit le précédent, du lac émissaire au lac exutoire.

## À savoir

- **Objets hors pavage.** Un îlot, la ville, une île du lac ou un champ de glace a sa propre ligne. La case d'eau qu'il recouvre garde la sienne.
- **Îles du lac.** L'auteur les dessine contre la rive. L'application les réduit un peu, pour qu'elles n'y mordent pas.
- **Bouts des reliefs.** Les cases de flanc des deux bouts sont coupées par la face en biseau.
- **Cases douteuses du relevé.** `CS-07-11` : désert sur la carte d'ensemble, océan sur la carte de détail. `CS-07-03` : cachée par un îlot, supposée océan. La savane inondée, la forêt tropicale sèche et les conifères tempérés ne sont nommés que sur les cartes de 2008 et 2011.
- **Rangées décalées dans le relevé.** Une soixantaine de cases sont dessinées à côté de leur place, de 130 m au plus ; la remarque du relevé le dit.
- **Ce qui n'y est pas** : les bordures nord et sud, et les cours d'eau secondaires.

## Refaire les cartes

```
python -X utf8 outils/documentation/relever_hexagones.py
python -X utf8 outils/documentation/refaire_carte.py
```

Le premier ne sert que si l'on change la lecture de la carte de l'auteur ; `--controle-seul` relit le relevé sans le refaire. Le second est à relancer après tout changement de `corrections.yaml`, de la taille du corps ou du pavage. Il affiche les comptes, les surfaces et les emprises à reporter dans les paramètres. Il s'arrête si le fleuve quitte le bord de deux terres ou si un îlot ne tient plus.
