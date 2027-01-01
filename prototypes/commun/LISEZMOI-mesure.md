# Mesurer et montrer les prototypes

Protocole : `docs/projet/briefs/2.1-comparatif-techno.md`, sections 4 et 7. Toutes les commandes se lancent à la racine du dépôt.

Il faut Node 22.12 ou plus récent, Microsoft Edge (à défaut Google Chrome, ou un autre Chromium désigné par la variable `NAVIGATEUR`), et pour la synthèse Python 3 avec Pillow.

```
npm ci --prefix prototypes/commun
npm ci --prefix prototypes/three && npm run build --prefix prototypes/three
```

La seconde ligne est à refaire pour `babylon` et `playcanvas`.

## Ouvrir les démonstrations

```
node prototypes/commun/servir.mjs
```

Puis ouvrir `http://127.0.0.1:5180/` dans son navigateur : chaque scène y est à un clic, par moteur et par mode de rendu, en vol libre, en trajet ou en vue fixe. `--port` change de port.

## Lancer la campagne

Machine au repos, un candidat à la fois :

```
node prototypes/commun/mesurer.mjs --candidat three --visible
node prototypes/commun/mesurer.mjs --candidat babylon --visible
node prototypes/commun/mesurer.mjs --candidat playcanvas --visible
```

**Fenêtres.** Tout se passe sans fenêtre, sauf le régime `ecran` : seule une vraie fenêtre est synchronisée sur l'écran. Il n'est mesuré qu'avec `--visible`, et il est omis sans cette option. Pendant ce régime, une fenêtre s'ouvre à chaque passage (12 par candidat, une demi-minute chacune) et prend le clavier : ne pas se servir du poste, ne pas la recouvrir. Pour le faire à part :

```
node prototypes/commun/mesurer.mjs --candidat three
node prototypes/commun/mesurer.mjs --candidat three --regime ecran --visible
```

| Régime | Contenu | Fenêtre |
|---|---|---|
| `poids` | fichiers de `dist/` : bruts, gzip, brotli | non |
| `chargement` | navigateur et profil neufs : délai jusqu'à `ready`, octets transférés ; trois répétitions | non |
| `libre` | trajet, cadence débridée, 1920×1080 et 3840×2160 | non |
| `ecran` | trajet synchronisé, 1920×1080, carte graphique relevée par `nvidia-smi` toutes les 500 ms | **oui** |
| `cpu4` | trajet débridé, 1280×720, processeur ralenti quatre fois après le chargement | non |
| `vues` | capture et stabilité de chaque vue fixe, 1920×1080 | non |

Options, plusieurs valeurs séparées par des virgules :

- `--regime`, `--scene` (`exterieur`, `interieur`, `ocean`, `vegetation-A`, `vegetation-B`, `vegetation-C`), `--backend` (`webgl2`, `webgpu`), `--res 1920x1080` ;
- `--liste` : montre les passages sans les lancer ; `--reprendre` : saute ceux qui ont déjà réussi, après une interruption ;
- `--duree` (20 s), `--repetitions` (3), `--delai` (chargement maximal, 120 s) ; `--variante nom` : ajoute `variante=nom` à l'adresse, résultats rangés à part ;
- `--sortie dossier` : écrit ailleurs que dans `prototypes/mesures/`. À employer pour tout essai.

Un passage qui échoue est consigné avec sa raison et la campagne continue (code de sortie 2 à la fin). Sont des échecs : une page en erreur, un délai dépassé, un canevas à la mauvaise taille, un mode de rendu demandé et non obtenu, et tout rendu logiciel, sans la carte graphique.

## Refaire la synthèse

```
python -X utf8 prototypes/commun/synthese.py
```

Écrit `prototypes/mesures/synthese.md` et les planches `prototypes/mesures/planches/<scene>-<vue>.jpg`. Les résultats sont dans `prototypes/mesures/resultats/<candidat>/`, les captures d'origine dans `prototypes/mesures/captures/` (non versionnées).

## Une capture, ou un contrôle dans Firefox

`capturer.mjs` : voir `PRET-capture.md`.

```
node prototypes/commun/verifier-firefox.mjs --candidat three --captures <dossier temporaire>
```

Dit si chaque scène s'affiche dans Firefox installé, sans fenêtre. Pas de mesure de cadence. Un échec en WebGPU n'y prouve rien à lui seul : sans fenêtre, Firefox peut ne proposer aucun adaptateur ; vérifier à la main avec `servir.mjs`.

## Lire les chiffres

- **Machine occupée.** Avant chaque passage, l'outil relève la charge du processeur et de la carte. Au-delà de 15 % de l'un ou de l'autre, ou de la moitié de la mémoire de la carte, le passage est marqué et listé en fin de synthèse : à refaire.
- **Cadence débridée.** Sans synchronisation, Chromium rappelle la page sans attendre la carte graphique, et la cadence brute ne mesure rien. `cadence.mjs`, injecté avant la page dans les régimes `libre` et `cpu4`, ne laisse partir une image que si deux au plus sont encore en calcul sur la carte. La part du temps passée à attendre dit qui limite : la carte (part élevée) ou le processeur (près de 0 %). L'attente occupe le fil principal : dans ces deux régimes, le coût du moteur côté processeur se lit dans `rappels_ms_par_image`, chronométré attente exclue ; `script_ms_par_image` et `tache_ms_par_image`, comptés par le navigateur, la contiennent et ne valent que pour `ecran`. Les dates des images sont arrondies à 0,1 ms par le navigateur : au-delà de 500 images par seconde, la médiane avance par paliers.
- **Carte graphique.** `nvidia-smi` donne la charge de toute la machine, et la carte baisse sa fréquence quand on lui demande peu : comparer la charge avec la fréquence et la puissance. Sans carte NVIDIA, ces valeurs manquent et le reste fonctionne.
- **Processeur ralenti.** Le ralentissement porte sur le fil principal de la page, pas sur les fils secondaires ni sur le processus graphique du navigateur.
- **Chargement.** Le serveur est local : le délai compte le calcul, pas le réseau. Le profil est neuf, mais le pilote de la carte garde son propre cache de programmes : la première répétition peut être plus lente. Les octets demandés par des fils secondaires ne sont pas comptés.
- **Stabilité.** Le témoin reprend deux fois la même pose. S'il n'est pas nul, l'image bouge toute seule et la valeur de stabilité ne dit rien de la précision.

## Éprouver les outils

`factice/` est une page minimale qui respecte le contrat, sans moteur. Elle n'a pas de WebGPU et se rabat exprès sur WebGL 2, pour vérifier que l'outil le refuse : les échecs `webgpu` y sont normaux.

```
node prototypes/commun/mesurer.mjs --candidat factice --duree 3 --sortie <dossier temporaire>
```
