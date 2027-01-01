# Capture : prêt

Node 22.12 ou plus récent. Une seule fois : `npm ci --prefix prototypes/commun`.

```
node prototypes/commun/capturer.mjs <adresse> <fichier.png> [--attente ms] [--res LxH] [--delai s] [--interface] [--visible]
```

Exemple :

```
node prototypes/commun/capturer.mjs "http://localhost:5171/index.html?scene=exterieur&backend=webgpu&mode=vue&vue=<identifiant>" <dossier temporaire>/vue.png
```

- Mettre l'adresse entre guillemets (elle contient des `&`).
- **Aucune fenêtre ne s'ouvre** : Microsoft Edge installé est lancé sans affichage, avec un profil temporaire supprimé à la fin. WebGPU et WebGL 2 tournent sur la vraie carte graphique ; si le rendu est logiciel, l'outil refuse et le dit.
- `--visible` ouvre une vraie fenêtre. Ne pas s'en servir pour des essais courants : elle surgit à l'écran et prend le clavier.
- Ne pas lancer non plus d'autre navigateur à la main : passer par cet outil.
- Attend `window.__bench.ready`, puis `--attente` millisecondes (300 par défaut), et enregistre **le canevas seul**, à sa résolution de dessin. `--interface` garde le compteur.
- `--res` est ajouté à l'adresse s'il n'y est pas (1920x1080 par défaut). `--delai` : attente maximale du chargement, 120 s par défaut.
- Affiche `window.__bench.info`, puis les avertissements et erreurs de la console de la page.
- Code de sortie 1, avec le message et toute la console, si la page échoue, ne devient jamais prête, ou si `info.backend` diffère du `backend` demandé.
- Plusieurs captures peuvent tourner en même temps. Autre navigateur Chromium : variable `NAVIGATEUR` (chemin de l'exécutable).
- Ce que l'outil lit dans la page : `state`, `error`, `ready`, `info.backend` valant `webgl2` ou `webgpu`. Voir `factice/` pour une page minimale.
