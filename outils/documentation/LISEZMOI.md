# Outils de la documentation

Python 3.9 ou plus et PyYAML (`python -m pip install pyyaml`). À lancer depuis la racine du projet.

| Script | Rôle |
|---|---|
| `preparer_dossiers.py` | range les faits par domaine dans `sources/arbitrage/dossiers/` (reconstructibles, non versionnés) |
| `consulter_faits.py` | affiche des faits en entier, citation comprise, par identifiant, message ou recherche |
| `valider_registres.py` | contrôle `docs/arche/parametres/` et `docs/arche/registres/`, et recalcule les formules (`--recalculs` pour les lister, `--domaine` pour n'afficher qu'un domaine) |
| `valider_documents.py` | contrôle les marques de source, les nombres et les liens des documents ; `--couverture` compte les faits cités, `--couverture <domaine>` liste ceux qui ne le sont pas |
| `relever_hexagones.py` | relève les hexagones de la carte du sol de 2020 dans `docs/arche/carte/releve-2020.csv`, redessine la carte pour contrôle et la compare à l'original ; demande aussi Pillow et NumPy |
| `refaire_carte.py` | refait la carte du projet (`hexagones.csv`, `fleuve.csv`, `controle.png`) à partir du relevé, de `docs/arche/carte/corrections.yaml` et des paramètres ; affiche les comptes, surfaces et emprises à reporter dans les paramètres ; mêmes dépendances |
| `generer_vues.py` | écrit `docs/arche/vues/` ; `--verifier` signale une vue qui n'est pas à jour |

`domaines.yaml` répartit les faits et les éléments entre les quatorze domaines. `commun_doc.py` porte les fonctions partagées.

## Changer une valeur

1. Modifier le paramètre dans `docs/arche/parametres/<domaine>.yaml` : nouvelle valeur, sources, date ; l'ancienne valeur passe dans `historique`.
2. `python -X utf8 outils/documentation/valider_registres.py` : une formule qui ne tombe plus juste désigne les paramètres qui en dépendent.
3. Mettre à jour les documents qui citent ce paramètre (chercher son identifiant), puis `python -X utf8 outils/documentation/valider_documents.py`.
4. `python -X utf8 outils/documentation/generer_vues.py`.

Si la valeur touche au pavage ou à la taille du corps (`corps.rayon`, `corps.longueur`, `bordure.largeur`, `plateforme.colonnes`, `plateforme.rangees`, `plateforme.bande_eau`), relancer d'abord `refaire_carte.py`.
