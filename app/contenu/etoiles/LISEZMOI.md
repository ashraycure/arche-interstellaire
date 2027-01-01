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
