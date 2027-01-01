# Essai des matériaux propres au projet avec Babylon.js : notes

Brief : `docs/projet/briefs/2.2-essai-materiaux.md`. Moteur : `@babylonjs/core` 9.40.0. Prototype jetable.

## Résultat

**Les trois voies marchent**, dans les deux modes de rendu, sur les cinq calculs demandés. Justesse et cadence ne les départagent pas. **Voie recommandée : `noeuds`**, parce que chaque calcul n'y est écrit qu'une fois et n'y dépend d'aucun texte interne du moteur. Repli, calcul par calcul : `complet`.

## Refaire les contrôles

À la racine du dépôt :

```
npm ci --prefix prototypes/commun
npm ci --prefix prototypes/babylon && npm run build --prefix prototypes/babylon
npm ci --prefix prototypes/babylon-materiaux && npm run build --prefix prototypes/babylon-materiaux
node prototypes/babylon-materiaux/outils/controler.mjs
node prototypes/babylon-materiaux/outils/mesurer.mjs --tours 3 --duree 10
```

`controler.mjs` prend environ deux minutes, n'ouvre aucune fenêtre et sort avec le code 1 si une limite est dépassée. `--sans-images` saute les captures, `--panne corps|profil|air|bourrelets` introduit une faute volontaire : les contrôles concernés doivent alors échouer. Les quatre fautes ont été essayées, toutes sont détectées dans les trois voies et les deux modes.

Pour voir une voie : `node prototypes/commun/servir.mjs`, puis `/babylon-materiaux/?voie=noeuds&scene=interieur&backend=webgpu&corps=37&secteur=10,60&ombre-coupee=1`. Paramètres en tête de `src/main.js`.

## Justesse

Tout en blanc mat, sans ambiante ni air, sans halo ni courbe de tons : le moteur écrit alors `255 × valeur^(1/2,2)`, comparé à `ark.irradiance`. Pire écart en niveaux sur 255, le même en WebGL 2 et en WebGPU. L'arrondi de l'écran compte à lui seul pour 0,5.

| Contrôle | `noeuds` | `greffon` | `complet` |
|---|---|---|---|
| Éclairement, sept points de référence, corps à 0° | 0,53 | 0,53 | 0,53 |
| Éclairement, trois plates-formes réelles (instances), corps à 0° | 0,52 | 0,52 | 0,52 |
| Les mêmes, corps tourné de 37° | 0,53 et 0,52 | 0,53 et 0,52 | 0,53 et 0,52 |
| Ombre pleine, corps tourné (niveau lu, attendu 0) | 0 | 0 | 0 |
| Éclairement à côté de l'ombre | 0,20 | 0,20 | 0,20 |
| Voile d'air à 1, 5, 10 et 25 km | 0,44 | 0,44 | 0,44 |
| Voile d'air, trajet en partie hors du cylindre | 0,55 | 0,55 | 0,55 |
| Secteur ouvert : lectures fausses sur 26, dont 21 pendant l'ouverture animée | 0 | 0 | 0 |
| Programmes recompilés par le secteur | 0 | 0 | 0 |
| Plate-forme écartée : son ombre disparaît aussi | 0,20 | 0,20 | 0,20 |
| Bourrelets, onze points d'une période | 1,84 | 1,84 | 1,84 |

Les sept points sont lus sur des plaques blanches posées 5 m au-dessus du terrain, normale vers l'axe : la valeur de référence y est exacte, alors qu'un relief a sa propre pente. Les 25 km sont mesurés dans un cylindre d'air agrandi : l'arche n'offre pas ce trajet.

## Égalité des images

Pixels qui diffèrent de plus de 8/255, sur 2 073 600, et pire écart.

| Vue | `noeuds` | `greffon` | `complet` |
|---|---|---|---|
| WebGL 2 contre WebGPU, `sol-nord` | 0 (1) | 0 (3) | 0 (1) |
| … `sol-est` | 0 (1) | 0 (1) | 0 (1) |
| … `relief-2000m` | 0 (1) | 3 (18) | 0 (1) |
| … `coque-50m` | 0 (1) | 28 (12) | 0 (1) |
| Corps à 0° contre 37°, pire des trois vues intérieures | 17 | 17 | 17 |
| Contre le prototype P1, pire des quatre vues | 239 (0,012 %) | 275 (0,013 %) | 238 (0,011 %) |

`coque-50m` est presque noire : pour les bourrelets, le contrôle probant est celui des onze points, pas cette comparaison.

## Coût

`trajet-interieur`, cadence débridée, 10 s, médiane de trois tours alternés, même séance. `p1` : prototype de l'étape P1. `témoin` : son matériau dans le banc de cet essai, seule comparaison à géométrie égale (`p1` n'envoie pas les mêmes triangles, 179 000 contre 218 000). Machine partagée : chiffres indicatifs.

| | `p1` | témoin | `noeuds` | `greffon` | `complet` |
|---|---|---|---|---|---|
| Images/s, WebGL 2, 1920×1080 | 1081 | 1163 | 1132 | 1106 | 1214 |
| Images/s, WebGPU, 1920×1080 | 905 | 911 | 939 | 913 | 930 |
| Images/s, WebGL 2, 3840×2160 | 608 | 609 | 612 | 605 | 607 |
| Images/s, WebGPU, 3840×2160 | 521 | 526 | 528 | 521 | 529 |
| Temps de page par image, WebGL 2, 1920×1080 | 0,43 ms | 0,38 ms | 0,42 ms | 0,40 ms | 0,33 ms |
| Temps de page par image, WebGPU, 1920×1080 | 0,56 ms | 0,53 ms | 0,52 ms | 0,54 ms | 0,46 ms |
| Création des maillages et matériaux, WebGL 2 / WebGPU | – | 167 / 167 ms | 231 / 232 ms | 169 / 159 ms | 157 / 159 ms |
| Attente des programmes, WebGL 2 / WebGPU | – | 186 / 105 ms | 108 / 50 ms | 220 / 115 ms | 95 / 31 ms |
| Prête en, WebGL 2 / WebGPU | 1,11 / 1,52 s | 0,92 / 1,24 s | 1,01 / 1,46 s | 1,00 / 1,31 s | 0,84 / 1,19 s |

En 3840×2160, où le calcul par pixel pèse le plus, les écarts entre voies sont de l'ordre de 1 %, dans la dispersion des tours. En 1920×1080, `complet` économise environ 0,06 à 0,08 ms de page par image sur `noeuds`. Construire les graphes coûte environ 70 ms de plus au chargement, que la compilation plus courte que celle du matériau physique compense.

## Écriture

| | `noeuds` | `greffon` | `complet` |
|---|---|---|---|
| Lignes | 130, plus 103 d'outillage (`graph.js`) | 153, plus 118 de calculs (`chunks.js`) | 220, plus 118 de calculs (`chunks.js`) |
| Écrit deux fois (GLSL et WGSL) | rien | environ 80 lignes par langage | environ 130 lignes par langage |
| Dépend de l'intérieur du moteur | rien dans les calculs | cinq points d'insertion, neuf variables locales | rien dans les calculs ; convention de profondeur de la carte d'ombres |
| Repris du moteur | carte d'ombres (`LightBlock`) | matériau physique, carte d'ombres | fabrication de la carte d'ombres seulement |

### `noeuds`

Tout marche. `graph.js` donne une fonction par opération : le code se lit comme un programme de rendu (`mul(e, nl)`, `smoothstep(a, b, v)`). Ni éditeur, ni JSON. Pièges, tous contournés :

1. **`LightBlock.light = …` est cassé avec des ombres.** Le bloc oublie la définition `SHADOWS` : `'computeShadowWithPCF5' : no matching overloaded function found`. Sans lumière désignée, il prend celles du maillage et fonctionne.
2. **Le bloc `mod` n'a pas le même sens dans les deux modes** pour un nombre négatif : `mod()` en GLSL, `%` en WGSL (`modBlock.pure.js`). Passer par `fract`. C'est la seule divergence vue entre langages ; elle serait muette.
3. **Noms d'uniformes réservés.** Une matrice nommée `world…`, `view…` ou `viewProjection…` est décalée sans message par le mode grands mondes (`floatingOriginMatrixOverrides.js`). D'où le préfixe `arche`.
4. `NodeMaterial.UseNativeShaderLanguageOfEngine = true` est indispensable : par défaut le bloc écrit du GLSL, que WebGPU doit traduire avec une bibliothèque téléchargée.
5. `ArcTan2Block` nomme ses entrées `x` et `y`, mais écrit `atan(x, y)` : la première est l'ordonnée.
6. Chaque matériau compile son propre programme, même si deux graphes sont identiques. Sans effet ici (12 programmes, comme les autres voies) ; à surveiller si l'application crée des dizaines de matériaux.

Les points 2 à 5 ont été lus dans le paquet et évités, non subis.

### `greffon`

Tout marche, sans expression régulière. L'astuce : la lumière du moteur est noire et ne porte que la carte d'ombres ; le greffon ajoute son éclairement à `finalDiffuse`, multiplié par `shadow`.

- Points d'insertion : `CUSTOM_FRAGMENT_DEFINITIONS`, `_MAIN_BEGIN`, `_BEFORE_LIGHTS`, `_BEFORE_FINALCOLORCOMPOSITION`, `_BEFORE_FOG`.
- Variables du moteur : `vPositionW`, `vMainUV1`, `normalW`, `viewDirectionW`, `surfaceAlbedo`, `specularEnvironmentR0`, `shadow`, `finalDiffuse`, `finalColor`.
- Une variable renommée empêche la compilation, donc se voit. Un point d'insertion supprimé serait ignoré sans message : le contrôle chiffré reste nécessaire.
- Le moteur calcule pour rien un éclairage complet avec la lumière noire. C'est la voie dont la compilation est la plus longue.
- Seul avantage propre : les fonctions du matériau physique (textures, reflets d'environnement) viennent avec.

### `complet`

Tout marche ; c'est la voie la plus légère. Mais tout est à notre charge, en deux langages, lecture filtrée de la carte d'ombres comprise. Pièges rencontrés :

1. Déclarer l'attribut `instanceColor` casse WebGPU (`Attribute shader location (4) is used more than once`) : le moteur l'ajoute lui-même. WebGL 2 l'accepte sans rien dire.
2. `setTexture` ne convient pas à une carte d'ombres ; il faut `effect.setDepthStencilTexture` à chaque liaison (`onBindObservable`).
3. Dans la passe d'ombres, le programme lirait la carte qu'il est en train d'écrire. Ombres absentes en WebGL 2, secteur sans effet en WebGPU, aucun message. Réglé en retirant cette lecture quand `SM_DEPTHTEXTURE` est défini.

## Recommandation

**Écrire les matériaux de l'application en nœuds, par du code.**

- Justesse identique, et le meilleur accord entre les deux modes (pire écart : 1 niveau), à égalité avec `complet`.
- Une seule écriture. Les deux autres voies demandent 80 et 130 lignes en double, à garder égales à chaque modification, par des contributeurs qui n'auront souvent qu'un des deux modes sous les yeux.
- Aucun nom interne du moteur dans les calculs.
- Prix : environ 0,07 ms de page par image sur `complet`, et 70 ms au chargement. Négligeable pour l'application.

À reprendre : `graph.js`, `noeuds.js` et le principe de `controler.mjs`. Une seule matrice, calculée en double précision (position relative à la caméra → repère du corps), suffit à la rotation du corps, au voile d'air et au secteur. Les pièces que le secteur écarte doivent recevoir un `ShadowDepthWrapper`, sinon elles gardent leur ombre ; essayé avec succès dans les trois voies.

### Ce que cela implique pour l'océan et la végétation (non essayés)

- **Océan.** Vagues, rides, reflet du fuseau et écume sont des sommes de fonctions que `graph.js` sait déjà écrire, avec des blocs de texture en plus. À vérifier en premier : lire la profondeur résolue, qui est une texture `r32float` en WebGPU, et la carte cubique avec sa direction corrigée.
- **Végétation.** C'est le point incertain. Le prototype P1 lit des textures texel par texel dans le programme de sommets (`texelFetch`, `textureLoad`) ; aucun bloc du paquet n'écrit ces lectures. Trois issues : lire au centre du texel avec un bloc de texture ordinaire, passer ces données en attributs d'instance, ou écrire ce seul morceau dans un `CustomBlock`, donc en deux langages. L'ombre d'arbres déplacés passe par `ShadowDepthWrapper`, éprouvé ici sur des pièces fixes.
- **Repli.** Si l'un des deux résiste, l'écrire en `complet`. Rien dans cet essai n'empêche de mêler `noeuds` et `complet` dans une scène (non essayé), les contrôles sont les mêmes, et `chunks.js` contient déjà lumière et voile. La lumière du fuseau existerait alors en trois textes : à n'accepter que pour un matériau.

Un essai court de l'océan, puis d'une case d'arbres, devrait précéder l'écriture de ces deux parties.

## Réserves

- Une seule machine, puissante et partagée ; aucune mesure sur machine modeste ou mobile, ni dans Firefox ou Safari. Cadence mesurée sur la scène intérieure seulement.
- La cadence de `complet` a été mesurée avant la correction du piège 3, qui ne change pas le programme de la passe principale.
- Le coût de `ShadowDepthWrapper` n'a pas été mesuré. En nœuds, le décalage d'ombre le long de la normale n'est pas appliqué à travers lui (aucun repère où l'injecter) : surveiller les fausses ombres sur les plates-formes.
- Non repris du prototype : alvéoles des pétales, épaississement des haubans, sans objet pour la question. Les reflets d'environnement n'ont été essayés dans aucune voie.
- `outils/controler.mjs` lit un membre interne du moteur (`_compiledEffects`) pour compter les programmes : réservé à l'essai.
