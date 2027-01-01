# Outils de la documentation

Python 3.9 ou plus et PyYAML (`python -m pip install pyyaml`). À lancer depuis la racine du projet.

| Script | Rôle |
|---|---|
| `preparer_dossiers.py` | range les faits par domaine dans `sources/arbitrage/dossiers/` (reconstructibles, non versionnés) |
| `consulter_faits.py` | affiche des faits en entier, citation comprise, par identifiant, message ou recherche |
| `valider_registres.py` | contrôle `docs/arche/parametres/` et `docs/arche/registres/`, et recalcule les formules (`--recalculs` pour les lister, `--domaine` pour n'afficher qu'un domaine) |
| `valider_documents.py` | contrôle les marques de source, les nombres et les liens des documents, et signale un document à relier ; `--couverture` compte les faits cités, `--couverture <domaine>` liste ceux qui ne le sont pas |
| `lier_documents.py` | met en liens les documents de `docs/arche/` : chaque identifiant mène à son entrée dans les vues, chaque fichier cité à ce fichier ; `--verifier` signale un document qui n'est pas à jour |
| `relever_hexagones.py` | relève les hexagones de la carte du sol de 2020 dans `docs/arche/carte/releve-2020.csv`, redessine la carte pour contrôle et la compare à l'original ; demande aussi Pillow et NumPy |
| `refaire_carte.py` | refait la carte du projet (`hexagones.csv`, `fleuve.csv`, `controle.png`) à partir du relevé, de `docs/arche/carte/corrections.yaml` et des paramètres ; affiche les comptes, surfaces et emprises à reporter dans les paramètres ; mêmes dépendances |
| `generer_vues.py` | écrit `docs/arche/vues/`, avec une ancre par entrée et les documents qui la citent ; supprime les vues devenues inutiles ; refuse une vue de plus de 160 Ko, que GitHub risquerait de ne pas afficher en rendu (une vue de 214 Ko et 1 400 liens ne l'était pas) ; `--verifier` signale une vue qui n'est pas à jour |
| `generer_schemas.py` | écrit dans `docs/arche/schemas/` un fichier SVG par schéma cité dans un document, et retire ceux qui ne le sont plus ; `--verifier` signale un schéma qui n'est pas à jour, `--liste` donne les figures disponibles, `--apercu <dossier>` en fait des images de contrôle hors du dépôt (il faut alors un navigateur de la famille Chromium) ; demande aussi NumPy |

`domaines.yaml` répartit les faits et les éléments entre les quatorze domaines. `commun_doc.py` porte les fonctions partagées, `liens_doc.py` celles qui concernent les liens : forme des marques, adresse de chaque identifiant.

## Changer une valeur

1. Modifier le paramètre dans `docs/arche/parametres/<domaine>.yaml` : nouvelle valeur, sources, date ; l'ancienne valeur passe dans `historique`.
2. `python -X utf8 outils/documentation/valider_registres.py` : une formule qui ne tombe plus juste désigne les paramètres qui en dépendent.
3. Mettre à jour les documents qui citent ce paramètre : la colonne « Documents » de `docs/arche/vues/parametres-<domaine>.md` en donne la liste.
4. `python -X utf8 outils/documentation/lier_documents.py` : met en liens ce qui vient d'être écrit.
5. `python -X utf8 outils/documentation/generer_vues.py`.
6. `python -X utf8 outils/documentation/valider_documents.py`, en dernier : il contrôle que les liens mènent bien à une entrée des vues.
7. `python -X utf8 outils/documentation/generer_schemas.py` : les schémas qui lisent ce paramètre sont retracés. Les nombres écrits en toutes lettres dans une étiquette se corrigent à la main, dans la figure.

Si la valeur touche au pavage ou à la taille du corps (`corps.rayon`, `corps.longueur`, `bordure.largeur`, `plateforme.colonnes`, `plateforme.rangees`, `plateforme.bande_eau`), relancer d'abord `refaire_carte.py`.

## Ajouter un schéma

Un schéma se place dans un document par une ligne d'image, suivie d'une légende en italique :

```
![Coupe longitudinale de l'arche](schemas/dimensions.svg)

*Schéma du projet, tracé depuis les paramètres. Ce qu'on y voit, en une ou deux phrases.*
```

Le nom du fichier est celui d'une figure : celles du descriptif (`outils/descriptif/figures_*.py`) ou celles de `outils/documentation/schemas/*.py`, où s'écrivent les figures propres à la documentation. Toute cote affichée se lit dans les paramètres. `generer_schemas.py` écrit ensuite le fichier, et `--apercu` permet de regarder la figure avant de la placer. La légende commence toujours par « Schéma du projet » : aucun schéma n'est de l'auteur.
