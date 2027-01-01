# Relevé des hexagones du sol

`hexagones.csv` décrit, case par case, la carte du sol publiée par Gilgamesh d'Uruk en janvier 2020 (`sources/hfr/medias/t58487733-07.png`). Le relevé est fait par programme ; c'est une mesure sur son dessin, pas une donnée qu'il aurait écrite. Explications sur la carte : [05 — Carte du monde intérieur](../05-carte-interieure.md).

`controle.png` montre l'original en haut et, en bas, la carte redessinée à partir du seul fichier CSV. Les îlots cerclés de blanc sont ceux que le projet ajoute.

## Colonnes

| Champ | Contenu |
|---|---|
| `identifiant` | `CH-03-07` : compartiment, colonne, rangée. `IM` îlot mobile, `VI` ville, `GL` champ de glace, `IL` île du lac |
| `compartiment` | `chaud_humide` (CH), `tempere` (TF), `chaud_sec` (CS) |
| `rangee` | du nord au sud, à partir de 1 ; vide pour un objet hors pavage |
| `colonne` | d'ouest en est ; 0 et la dernière sont les flancs des deux reliefs voisins ; vide pour un objet hors pavage |
| `longitude` | du centre, en degrés, positive vers l'est |
| `distance_equateur` | du centre, en mètres, positive vers le nord |
| `nature` | `terre`, `eau_douce`, `ocean`, `relief`, `ilot`, `ville` |
| `biome` | suffixe des paramètres `ecosysteme.biome_…` de `climat.yaml` ; vide pour l'eau, les îlots et la ville |
| `confiance` | `deduit` (lu sur une carte) ou `extrapole` (placé par le projet) |
| `remarque` | flanc de relief, objet posé dessus, décalage du dessin, doute |

`prairie_montagne` n'a pas de paramètre `ecosysteme.biome_…` : ce milieu n'existe que sur un flanc de relief (`ecosysteme.flancs_reliefs`).

## À savoir

- **Échelle.** Le centre d'une case est celui du pavage dessiné : colonnes tous les 8,29°, hexagones tous les 835 m. Pour un pavage exact d'hexagones de 960 m, repartir des numéros de colonne et de rangée, avec des pas de 720 et 831 m.
- **Rangées décalées.** Une soixantaine de cases sont dessinées à côté de leur place, de 130 m au plus. La remarque le dit ; la case, elle, n'est pas déplacée.
- **Reliefs.** Chaque flanc occupe une colonne d'hexagones. Ceux des deux bouts sont coupés par la face en biseau.
- **Objets hors pavage.** Un îlot, la ville, une île du lac ou un champ de glace a sa propre ligne. La case d'eau qu'il recouvre garde la sienne.
- **Bande d'océan au bord.** Les bouts de cases coupés par les bordures nord et sud ne sont pas des lignes : c'est de l'océan.
- **Couture de 60° ouest.** La carte y est coupée au milieu d'une colonne. Sa trace ne se voit qu'au bord droit, un coin de lac de 6 pixels. La carte de détail `t58487733-06.png` montre cette colonne entière, avec un lac de plus. Elle ne tient pas entre ses voisines sur la carte d'ensemble : elle n'est pas dans le fichier.
- **Cases douteuses.** `CS-07-11` : désert sur la carte d'ensemble, océan sur la carte de détail, qui dessine cet hexagone plus au nord. `CS-07-03` : cachée par un îlot, supposée océan. La limite entre feuillus, conifères et toundra est nette, mais la savane inondée, la forêt tropicale sèche et les conifères tempérés ne sont nommés que sur les cartes de 2008 et 2011.
- **Ce qui n'y est pas** : les bordures nord et sud, le tracé du fleuve, les faces en biseau des reliefs. Voir `docs/arche/parametres/sol.yaml`.
- **Longitude du relief de l'est.** Les positions sont celles du dessin, qui le met à 116°. Pour des reliefs espacés de 120°, appliquer `plateforme.pavage_decalage`.

## Refaire le relevé

```
python -X utf8 outils/documentation/relever_hexagones.py
```

Le script réécrit les deux fichiers, compare la carte redessinée à l'original et chaque case aux cartes de détail légendées. `--controle-seul` relit le CSV sans refaire le relevé, par exemple après une correction à la main.
