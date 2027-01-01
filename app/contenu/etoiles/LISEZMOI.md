# Étoiles

`etoiles.csv` : les étoiles que l'œil nu peut voir depuis un point quelconque des deux trajets, 9087 en tout. L'application les place dans l'espace, et non sur une image du ciel : les plus proches se déplacent pendant le voyage.

| Colonne | Sens |
|---|---|
| `hyg` | numéro dans le catalogue HYG ; les lignes sont dans cet ordre |
| `ad`, `dec` | ascension droite et déclinaison, en degrés, J2000 |
| `distance` | au Soleil, en années-lumière ; vide si le catalogue ne la connaît pas (205 étoiles, tenues pour très lointaines) |
| `magnitude` | éclat vu du Soleil ; plus le nombre est petit, plus l'étoile brille |
| `bv` | indice de couleur B-V ; vide s'il est inconnu |

## Source et licence

- **Source** : HYG Stellar Database, version 4.4, par David Nash (astronexus), `https://codeberg.org/astronexus/hyg`, fichier `data/hyg/CURRENT/hyg_v44.csv.gz`, 13 636 362 octets, SHA-256 `00b349893b9a53106dd488d8371e8d2fa586043e500bb3cdb8bff3931682197d`.
- **Licence** : Creative Commons Attribution – Partage dans les mêmes conditions 4.0 International (CC BY-SA 4.0), `https://creativecommons.org/licenses/by-sa/4.0/deed.fr`. `etoiles.csv` en est une adaptation et **reste sous cette licence**, quelle que soit celle du reste du dépôt.
- **Modifications** : sélection des étoiles, six colonnes gardées, ascension droite en degrés, distances en années-lumière, nombres arrondis.
- **Réserve** : HYG compile notamment le catalogue Hipparcos, que l'ESA dit distribuer sous CC BY-NC 3.0 IGO, licence qui exclut l'usage commercial. HYG est publié sous CC BY-SA 4.0 sans reprendre cette restriction ; le projet s'en tient à la licence annoncée par HYG et signale l'écart.

Le fichier d'origine n'est pas dans le dépôt.

## Refaire le fichier

Télécharger `hyg_v44.csv.gz` à l'adresse ci-dessus, puis, à la racine du projet :

```
python outils/ciel/deriver_etoiles.py <chemin du fichier>
```

Le script vérifie l'empreinte et rend toujours les mêmes octets.

**Critère** : magnitude 6,5 au plus, à l'endroit du trajet où l'étoile paraît la plus brillante. 167 étoiles trop faibles vues du Soleil entrent ainsi, dont Proxima (11,0 vue d'ici). Les trajets vont du Soleil à Epsilon Eridani et à Proxima, en ligne droite.

## Ce que l'application y change

- Le Soleil, absent du fichier, est ajouté d'après `ciel.etoiles` (`docs/arche/parametres/mission.yaml`).
- Les étoiles que cite `ciel.etoiles` sont à la distance que la documentation leur donne ; l'étoile visée est exactement au bout de la route, avec l'éclat de la documentation.
- Mouvement propre des étoiles négligé, comme dans `ciel.constellations`.

# Voie lactée

`voie-lactee.jpg` : la clarté du ciel sans ses étoiles brillantes, sur toute la sphère, 2048 × 1024 points. L'application la met derrière les étoiles : elle répartit la clarté des étoiles trop faibles pour être dessinées une à une, sans en ajouter. Par-dessus, l'application tire au sort une poussière d'étoiles fines, plus visible là où la carte est claire : la carte dit où elles sont nombreuses, pas où est chacune.

- **Projection** : plate carrée, coordonnées célestes J2000 ; 0 h d'ascension droite au centre, l'ascension droite croît vers la gauche, le nord est en haut.
- **Valeurs** : chaque point est enregistré par la racine carrée de sa clarté, et la clarté moyenne sur toute la sphère vaut 1/32. L'image paraît donc plus claire qu'une photographie.

## Source et licence

- **Source** : « Deep Star Maps 2020 », NASA/Goddard Space Flight Center Scientific Visualization Studio, `https://svs.gsfc.nasa.gov/4851/`, fichier `milkyway_2020_4k.exr`, 36 436 668 octets, SHA-256 `2eb802d6e68d170b410f766c7fec07f7518619f6b6708fdc81e9302d93e74fdb`. La carte est tirée des catalogues Hipparcos-2, Tycho-2 et Gaia DR2 (ESA/Gaia/DPAC).
- **Licence** : les images de la NASA ne sont en général pas soumises au droit d'auteur (`https://www.nasa.gov/nasa-brand-center/images-and-media/`) ; la NASA demande d'en citer la source. Crédit porté par l'application : NASA/Goddard Space Flight Center Scientific Visualization Studio ; Gaia DR2 : ESA/Gaia/DPAC. La formule exacte du crédit n'a pas été relue sur la page de la carte.
- **Modifications** : lissage du grain (0,15°), réduction de moitié, mise à l'échelle de la clarté, enregistrement par la racine carrée, compression JPEG.

Le fichier d'origine n'est pas dans le dépôt.

## Refaire le fichier

Télécharger `milkyway_2020_4k.exr` à l'adresse ci-dessus, puis, à la racine du projet (il faut `ffmpeg`, `numpy` et `Pillow`) :

```
python outils/ciel/deriver_voie_lactee.py <chemin du fichier>
```

Le script vérifie l'empreinte.
