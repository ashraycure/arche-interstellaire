# Générateur du descriptif technique

Produit `docs/descriptif/arche-descriptif-technique.pdf` à partir de la documentation validée. Tous les schémas et toutes les images sont créés ici ; aucune image des sources n'est reprise.

Il faut Python 3.9 ou plus avec PyYAML, NumPy et Pillow (`python -m pip install pyyaml numpy pillow`), et un navigateur de la famille Chromium (Chromium, Chrome ou Edge) pour écrire le PDF.

```
python -X utf8 outils/descriptif/rendu3d.py      # images de synthèse : une dizaine de minutes, une seule fois
python -X utf8 outils/descriptif/generer.py      # le PDF : quelques secondes
python -X utf8 outils/descriptif/controler.py    # débordements, étiquettes coupées ou superposées
```

| Fichier | Rôle |
|---|---|
| `contenu.html` | tous les textes et l'ordre des pages ; `{{figure:nom}}` place une figure |
| `style.css` | mise en page |
| `commun.py` | cotes lues dans `docs/arche/parametres/`, une couleur par pièce |
| `sol.py` | le sol représenté : pavage, cases, reliefs et fleuve, lus dans `docs/arche/carte/` et les paramètres |
| `profil.py` | profil de l'arche en coupe, commun à toutes les figures |
| `figures_vaisseau.py`, `figures_monde.py`, `figures_vie.py` | les schémas vectoriels |
| `rendu3d.py` | couverture, écorché et vue intérieure ; `--echelle 0.3` pour un essai rapide |
| `planche.py` | affiche quelques figures seules : `planche.py paroi fonds` |
| `_rendu/` | images et pages intermédiaires, non versionnées |

## Modifier

- **Un texte** : `contenu.html`, puis `generer.py` et `controler.py`. Les espaces insécables et les apostrophes sont posées automatiquement.
- **Une valeur** : d'abord dans la documentation (`outils/documentation/LISEZMOI.md`). Les cotes principales du vaisseau, la carte du sol et les surfaces des milieux suivent seules ; après un changement de la carte, relancer aussi `rendu3d.py`. Les nombres écrits dans les textes, les tableaux et les étiquettes se corrigent à la main : chercher l'ancienne valeur dans ce dossier.
- **Une image de synthèse** : relancer `rendu3d.py` avec son nom (`couverture`, `ecorche` ou `interieur`).

## Règles du document

- On dit ce qu'est l'arche, pas d'où vient chaque information. Aucune marque de source dans le texte.
- Ce qui est un choix de représentation, et non une donnée de l'auteur, est signalé en petit en bas de page.
- Les trois dernières pages (25 à 27) disent où le document s'écarte d'un chiffre de l'auteur, quels calculs ne redonnent pas le résultat écrit, et quelles questions lui poser. Elles se tiennent à jour à la main, depuis `docs/arche/registres/` : quand un registre change, relire ces pages. Les époques y sont dites en clair (« plan de 2015 »), toujours sans marque de source.
- Polices : Bahnschrift et Sitka si elles sont installées, sinon les polices de repli listées dans `style.css`. La mise en page peut alors bouger un peu : relancer `controler.py`.
