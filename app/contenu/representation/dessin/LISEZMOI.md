# Réglages de dessin par groupe de pièces

Un fichier par groupe (`corps.yaml`, `coupe.yaml`, `liaisons.yaml`, `propulsion.yaml`, `mat.yaml`, `boucliers.yaml`…), créé quand le groupe en a besoin : des nombres nommés, chacun avec sa raison en commentaire.

```yaml
# Choix de dessin des passerelles : la documentation n'en donne que la largeur et la hauteur.
garde_corps_hauteur: 1.1     # m, usage courant
garde_corps_cotes: 6         # mailles autour d'une lisse, en qualité « haut »
```

Dans le modèle : `const draw = workshop.drawing('corps');`, puis `draw('garde_corps_hauteur')`. Un nom inconnu arrête la compilation. Un nombre de mailles passe par `detail.scaled(draw('garde_corps_cotes'), 3)`, qui le ramène au niveau de qualité.

Ce ne sont pas des données de l'arche : une cote que la documentation donne se lit dans les paramètres. Les réglages partagés par plusieurs groupes restent dans `maquette.yaml` et `finesse.yaml`.
