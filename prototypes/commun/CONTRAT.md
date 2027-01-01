# Contrat du socle « géométrie »

Tout s'importe de `index.mjs` : modules ES sans dépendance ni moteur, pour le navigateur comme pour `node`. Les données sont dans `scene.json`, produit par `python -X utf8 prototypes/commun/generer_scene.py`. Ne pas écrire de cote dans un prototype : `ark.param('corps.rayon')` rend une cote de la documentation, `ark.bench('airExtinction')` un réglage de banc d'essai. Un réglage n'est **pas** une donnée de l'arche.

## Conventions

- **Unités** : mètres, degrés pour les longitudes et le champ, secondes. Couleurs `colorLinear`, `colors`, `tint` : RVB linéaire. Couleurs `"#rrggbb"` : sRGB.
- **Repère main droite.** x : axe de l'arche, positif vers la proue (nord), origine au centre du corps. À la longitude λ et au rayon r : `y = -r cos λ`, `z = r sin λ`. Au sol, à la longitude 0, le haut est +y, l'est est +z, le nord est +x. Partout : haut × est = nord.
- **Repère local** d'une case, d'un arbre ou d'un bâtiment : X est, Y haut (vers l'axe), Z sud ; donc -Z vers le nord.
- **Sens des triangles** : face avant en sens direct (CCW) vue du côté de la normale, dans le repère main droite. Contrôlé sur tous les maillages.
- **Selon le moteur** : three.js et PlayCanvas travaillent main droite. Babylon.js travaille main gauche par défaut : mettre `scene.useRightHandedSystem = true` avant de créer quoi que ce soit, et vérifier l'élimination des faces arrière. Ne pas inverser z à la main : la carte serait vue dans un miroir.
- **Matrices** : 16 nombres, colonnes d'abord, translation en 12, 13, 14.
- **Distances est-ouest** en « mètres de la carte » : 87,3 m par degré (`sol.degre_longitude`). Au niveau du sol, le mètre de la carte ne vaut que 0,985 m : c'est l'écart de 75 m sur 5000 que la documentation néglige, et c'est ce qui fait tomber juste le pavage.
- **Altitude** : `surfacePoint(lon, x, altitude)` compte depuis l'océan (rayon 4925 m) ; `cellPoint(case, est, nord, altitude)` depuis le sol de la plate-forme (+3,2 m).
- **Précision** : `positions` en Float32, relatives à l'ancre de l'instance, qui est en Float64. Pour éviter tout tremblement, calculer `ancre - caméra` en double, puis l'envoyer à la carte : c'est le rôle du paramètre `origin` d'`instanceMatrix`. Dans la grande coque, la mire ou la sphère, la position locale reste exacte à mieux que 0,5 mm.

## Démarrer

```js
import { createArk, loadSceneData, buildScene, buildTreeMeshes, createBench, fitCanvas, readParams } from '../commun/index.mjs';

const params = readParams();
const bench = createBench(params, {            // crée window.__bench : à appeler en premier
  applyPose(pose, time) { /* placer la caméra ; time = horloge des animations, constante si elles sont figées */ },
  renderFrame() { /* dessiner une image */ },
  getCounters: () => ({ drawCalls, triangles, instances }),
  getInfo: () => ({ engine: 'three', version, backend }),   // backend réellement obtenu : 'webgl2' ou 'webgpu'
  settle: async () => { /* facultatif : attendre programmes de rendu et téléversements */ },
});
try {
  const canvas = document.querySelector('canvas');
  fitCanvas(canvas, params);                   // tampon de dessin = res ; garder un rapport de pixels de 1
  const ark = createArk(await loadSceneData()); // ou createArk(sceneJson) si l'empaqueteur importe le JSON
  for (const part of buildScene(ark, params.scene)) { /* créer maillage et instances */ }
  await bench.start(ark, canvas);              // pose initiale, « ready », puis libre, vue ou trajet
} catch (error) { bench.fail(error); }
```

`loadSceneData(url)` lit par défaut `scene.json` à côté du module. Avec un empaqueteur, le plus sûr est `import sceneJson from '../commun/scene.json'`.

## Signatures

### Arche (`ark.mjs`)

`createArk(data) → ark`. Une « case » est une entrée de `scene.json/cells` : `{ id, lon, x, nature, biome, color, tile, onGrid, scale, density }`.

| Membre | Rend |
|---|---|
| `param(id)`, `bench(id)` | valeur d'une cote, d'un réglage ; erreur si l'identifiant n'existe pas |
| `materials[id]` | `{ id, color, colorLinear, roughness, metalness, lighting, emissive, doubleSided, pattern }` |
| `cells`, `cell(id)`, `detailCell`, `forestCell` | cases |
| `size` | `R, halfLength, seaRadius, degree, groundAltitude, spindleHalf, sternShift, iceShift…` |
| `radial(lon)`, `east(lon)` | vecteurs unitaires ; `radial` s'éloigne de l'axe |
| `polarPoint(x, r, lon)`, `toPolar(p) → {x, r, lon}` | |
| `surfacePoint(lon, x, alt)`, `toSurface(p) → {lon, x, altitude}`, `cellPoint(case, est, nord, alt)` | |
| `surfaceFrame(lon, x, alt) → {position, east, up, north, quaternion}` | repère local |
| `terrainAltitude(lon, x)`, `tileAt(lon, x)` | relief, plate-forme ou 0 sur l'eau ; case ou `null` |
| `cutaway {center, from, to, halfLength}`, `inCutaway(lon, marge)` | secteur ouvert |
| `lightGain(lon)`, `lightAt(p) → {direction, distance, gain}`, `irradiance(p, n)` | éclairement de référence |
| `airDistance(camera, p)`, `airTransmittance(m)`, `applyAir(color, m)` | voile d'air |
| `shadowFrame(camera) → {center, direction, up, width, depth, mapSize}` | cadre de la carte d'ombres ; `direction` va VERS la lumière |
| `waves`, `wavePhase(onde, u0, v0, t)`, `waveAt(u, v, t, fade)` | vagues |
| `obstacleDistance(p, sceneKey)` | distance approchée, jamais nulle (0,05 m au moins) |

### Maillages (`meshes.mjs`)

- `buildScene(ark, 'exterieur' | 'interieur') → Part[]` (ou `buildExterior(ark)`, `buildInterior(ark)`).
- `Part = { id, mesh, material, instances }` ; les haubans ont en plus `thin: true` et `radius` : leur donner une épaisseur minimale à l'écran.
- `Mesh = { id, material, color, anchor, positions: Float32Array, normals: Float32Array, uvs: Float32Array, colors: Float32Array | null, indices: Uint16Array | Uint32Array, vertexCount, triangleCount, bounds: { min, max, center, radius } }`.
- `Instances = { count, ids, anchors: Float64Array(3n), quaternions: Float64Array(4n) xyzw, scales: Float32Array(3n), colors: Float32Array(3n) | null }`. **Toute pièce en a**, au moins une : employer `instances.anchors`, pas `mesh.anchor`.
- `instanceMatrix(instances, i, origin = [0,0,0], out?, offset?) → Float32Array(16)`.
- Couleur finale = `materials[...].colorLinear` × `mesh.colors` × `instances.colors`.
- `buildOceanPatch(ark) → Mesh`, `oceanPatchPlacement(ark, positionCamera) → { u, v, lon, x, half, anchor, quaternion }`.
- `petalFrame(ark, k)`, `countParts(parts)`.

### Arbres (`trees.mjs`)

- `buildTreeMeshes(ark) → { fine, medium, low }` : 1500, 150 et 4 triangles, pied à l'origine, Y en haut.
- `treeBillboard(ark, meshes) → { size, data: Uint8Array }` : texture RGBA sRGB de `low` ; alpha 0 ou 255 (test à 0,5) ; **première rangée = pied de l'arbre** (v = 0). Selon le moteur, désactiver le retournement vertical.
- `levelCells(ark, 'A' | 'B' | 'C') → case[]`.
- `generateTrees(ark, case) → Trees`, `generateDetailTrees(ark) → Trees` (les 200 de l'hexagone détaillé, scène `exterieur`).
- `Trees = { cell, count, stride: 6, data: Float32Array [x, y, z, échelle, rotation, inclinaison], blocks: [{ start, count, center, radius }], anchor, quaternion, tint }`. Positions dans le repère local de la case, origine sur l'océan. Les arbres d'un bloc se suivent : un bloc (120 m) est l'unité commode pour choisir le niveau de détail. `data` peut partir tel quel à la carte graphique.
- `writeTreeMatrices(trees, start, count, out?, offset?)` : matrices locales à la case, à multiplier par celle de la case.
- `treeLod(ark, mètres) → 'fine' | 'medium' | 'low' | null`, `treeTint(case)`, `treeTarget(ark, case)`.
- Ne pas garder les matrices de 3,4 millions d'arbres : 64 octets chacune. `data` en fait 24, et `generateTrees` refait une case en quelques millisecondes.

### Vues et trajets (`views.mjs`)

- `Pose = { position, target, up, fov, clearance }` : nombres en double ; `fov` vertical en degrés ; `clearance` : distance au plus proche obstacle, utile pour le plan proche.
- `viewPose(ark, id)`, `pathPose(ark, id, u, duration)`, `resolvePose(ark, id, u, epsilon, duration)`, `poseBasis(pose) → { right, up, forward }`. `up` n'est pas forcément perpendiculaire au regard ; `poseBasis` le redresse.
- `groupFor(params)`, `listViews(ark, groupe)`, `pathOfGroup(ark, groupe)`.
- Dans `scene.json`, `views[]` et `paths[]` portent `id`, `label` et `group` : `exterieur`, `interieur`, `ocean` (`ocean=1`) ou `vegetation` (`vegetation=A|B|C`, prioritaire sur l'océan).

### Vol libre (`flight.mjs`)

`createFlight(ark, sceneKey, pose, element) → { update(dt) → Pose, setPose(pose), dispose(), speedFactor }`. Le banc s'en charge en `mode=libre`. Touches physiques ZQSD ou WASD, flèches pour regarder, espace et C pour monter et descendre, Maj pour accélérer ; glisser pour regarder, molette pour la vitesse. Écrans tactiles : non prévus.

### Banc (`banc.mjs`)

- `readParams(search?) → { scene, ocean: booléen, vegetation, backend, mode, width, height, view, u, duration, variant, hud }`. Défauts : `exterieur`, `0`, `0`, `webgl2`, `libre`, `1920x1080`, 20 s. Une valeur inconnue lève une erreur. `compteur=0` cache le compteur.
- `createBench(params, hooks) → { start(ark, canvas), fail(error) }`. Un `backend` obtenu différent du demandé met la page en erreur.
- `window.__bench` : `state`, `error`, `ready`, `setView(id, u, epsilon)`, `result`, `info`. `setView` accepte aussi l'identifiant d'un trajet, avec `u`. Il arrête la boucle, cache le compteur, appelle `applyPose(pose, 0)` et dessine trois images avant de tenir sa promesse. `epsilon` décale la caméra vers sa droite, de `epsilon` fois la distance à la cible.
- `result = { path, scene, ocean, vegetation, warmup, duration, intervals: [ms…], counters: { drawCalls, triangles, instances : { min, mean, max } }, info }`. La chauffe de 3 s se fait au départ du trajet, animations en marche.
- `renderFrame` ne doit pas faire attendre la boucle : sa promesse n'est attendue que hors de la mesure.

## Recettes communes

**Lumière** (à recopier dans le shader, `lighting: 'interior'`), P position dans le repère de l'arche, N normale unitaire :

```
S = vec3(clamp(P.x, -spindleHalf, spindleHalf), 0, 0)      // spindleHalf = ark.size.spindleHalf
E = lightIntensity * lightColor * max(dot(N, normalize(S - P)), 0) * g(lon)
g(lon) = plancher + (1 - plancher) * profil(lon)           // lon = degrees(atan(P.z, -P.y)), ramenée dans [0, 360[
```

`profil` relie par des droites les points de `source_lumineuse.profil_eclairement`. La forme « 0,3 + 0,7 × profil » est celle du paramètre `source_lumineuse.rendu_plancher`. E est un éclairement : un diffus renvoie `albédo / π × E`. Ambiante : `ambientIntensity × ambientColor`, même unité. Valeurs de contrôle plus bas. P n'a pas besoin de la double précision : un mètre d'erreur ne se voit pas.

**Dehors** (`lighting: 'exterior'`) : lumière d'appoint directionnelle `spaceLightDirection` (vers la lumière), `spaceLightIntensity`, sans ombre, et `spaceAmbientIntensity`. Ni fuseau, ni voile d'air. C'est un choix de banc : le brief n'en dit rien.

**Émissifs** : `materials.spindle.emissive` et `materials['petal-cell'].emissive` sont des radiances, 1 étant le blanc de l'écran.

**Air** : `color × T + airColor × (1 - T)`, T = exp(-d × `airExtinction`), en linéaire, avant la courbe de tons. d est la part du trajet caméra-point dans le cylindre de l'océan (`airDistance`). Dans `interieur`, c'est simplement la distance. Ne s'applique qu'aux matériaux `interior` ; au fuseau aussi.

**Motifs** (`material.pattern`) : `ridges`, bourrelets de période `period` mètres le long de l'uv `axis`, flèche `height`, estompés entre `fade[0]` et `fade[1]` mètres ; `hexagons`, moteurs larges de `width` sur une ouverture `opening`, uv en mètres depuis le centre du grand hexagone. Les uv sont en mètres, sauf pour les câbles, la silhouette, la sphère et les cubes.

**Océan** (`ocean=1`) : la pièce `ocean` est lisse et couvre tout. Poser dessus `buildOceanPatch` au `oceanPatchPlacement` de la caméra, et écarter la pièce `ocean` dans le carré |est| < half, |nord| < half autour du centre (rejet de fragments, par exemple). Dans le shader du maillage proche, pour chaque onde :

```
phase = wavePhase(onde, u, v, t)  [calculée en double, par image] + onde.ku * uv.x + onde.kv * uv.y
a = onde.amplitude * fade                                  // fade : 1 avant waveFade[0], 0 après waveFade[1] (distance au centre)
est  -= onde.horizontal * a * onde.du * sin(phase)
nord -= onde.horizontal * a * onde.dv * sin(phase)
haut += a * cos(phase)
```

Ajouter ces écarts dans le repère local : X est, Y haut, Z = -nord. `waveAt` donne la même chose et la normale, pour contrôle. Sans `ocean=1`, la pièce `ocean` garde son matériau simple.

**Végétation** : `vegetation=` ne s'emploie qu'avec `interieur`. Les 200 arbres de l'hexagone détaillé sont toujours dans `exterieur`, avec les mêmes seuils de distance.

## Ce que contiennent les scènes

- Le secteur ouvert va de 90° à 30° ouest. La paroi, l'océan et les plates-formes y manquent ; les fonds restent entiers. Les tranches `hull-cut` et `water-cut` ferment la coupe.
- L'hexagone détaillé est `CH-06-04`, face à l'ouverture, au bord de l'océan. La silhouette est au centre, la mire du sol à 1,5 m au nord, tournée vers l'ouest.
- Lacs : même surface d'eau que l'océan. Les îlots, îles et champs de glace hors pavage sont réduits quand ils mordraient sur une plate-forme voisine (`scale`), d'où huit petites pièces `tile-…`.

## Contrôles

`node prototypes/commun/controles.mjs` ; avec `--arbres`, produit aussi tous les arbres du niveau C. Sortie du dernier passage :

```
Scène exterieur
  hull                      6 565 sommets   12 240 triangles ×    1 =   12 240
  hull-cut                    252 sommets      244 triangles ×    1 =      244
  water-cut                   252 sommets      244 triangles ×    1 =      244
  hull-caps                23 826 sommets   46 080 triangles ×    1 =   46 080
  neck                      3 249 sommets    5 760 triangles ×    1 =    5 760
  hub                       7 942 sommets   12 960 triangles ×    1 =   12 960
  caps-air                 23 826 sommets   46 080 triangles ×    1 =   46 080
  column-air                3 249 sommets    5 760 triangles ×    1 =    5 760
  spindle                   7 581 sommets   12 960 triangles ×    1 =   12 960
  water-shield              6 498 sommets   11 520 triangles ×    1 =   11 520
  petal-slab                6 896 sommets    3 444 triangles ×   12 =   41 328
  petal-cells                 860 sommets      570 triangles ×   12 =    6 840
  ice-shield               12 996 sommets   23 040 triangles ×    1 =   23 040
  mast-tube                   661 sommets    1 172 triangles ×   24 =   28 128
  cable                        34 sommets       28 triangles ×   12 =      336
  metal-sphere              2 145 sommets    3 968 triangles ×    1 =    3 968
  sphere-target               400 sommets      200 triangles ×    1 =      200
  ocean                     7 769 sommets   14 640 triangles ×    1 =   14 640
  tile                        649 sommets      768 triangles ×  212 =  162 816
  tile-… (réduites)         5 192 sommets    6 144 triangles ×    8 =    6 144
  borders                   2 500 sommets    2 952 triangles ×    1 =    2 952
  relief-0…2               27 531 sommets   53 760 triangles ×    3 =   53 760
  detail-tile               1 633 sommets    2 304 triangles ×    1 =    2 304
  building                     24 sommets       12 triangles ×    8 =       96
  person                      646 sommets      772 triangles ×    1 =      772
  ground-target               400 sommets      200 triangles ×    1 =      200
  total : 35 pièces, 309 instances, 267 822 triangles stockés, 501 372 dessinés

Scène interieur
  caps-air                 23 826 sommets   46 080 triangles ×    1 =   46 080
  column-air                3 249 sommets    5 760 triangles ×    1 =    5 760
  spindle                   7 581 sommets   12 960 triangles ×    1 =   12 960
  ocean                     9 025 sommets   17 280 triangles ×    1 =   17 280
  tile                        649 sommets      768 triangles ×  259 =  198 912
  tile-… (réduites)         5 192 sommets    6 144 triangles ×    8 =    6 144
  borders                   3 090 sommets    3 672 triangles ×    1 =    3 672
  relief-0…2               27 531 sommets   53 760 triangles ×    3 =   53 760
  city                         24 sommets       12 triangles ×  160 =    1 920
  total : 18 pièces, 435 instances, 146 436 triangles stockés, 346 488 dessinés

Océan proche : 25 921 sommets, 51 200 triangles
Corolle : recule jusqu'à x = -10396 m

Éclairement de référence (fraction de E0, sol horizontal)
  longitude     0°, x      0 m : g = 1.0000, E/E0 = 1.0000
  longitude    75°, x      0 m : g = 0.6477, E/E0 = 0.6477
  longitude   149°, x      0 m : g = 0.3000, E/E0 = 0.3000
  longitude  -174°, x      0 m : g = 0.3000, E/E0 = 0.3000
  longitude   -62°, x      0 m : g = 0.7060, E/E0 = 0.7060
  longitude     0°, x   3000 m : g = 1.0000, E/E0 = 0.9511
  longitude    90°, x  -4500 m : g = 0.5772, E/E0 = 0.4885
Voile d'air : transmittance à 1, 5, 10 et 25 km : 0.9608, 0.8187, 0.6703, 0.3679
Vagues : 37.8 m / 4.9 s / 0.34 m ; 22.6 m / 3.8 s / 0.2 m ; 14.0 m / 3.0 s / 0.11 m ; 8.7 m / 2.4 s / 0.06 m

Arbre fine   : 798 sommets, 1500 triangles, hauteur 14.9 m
Arbre medium : 96 sommets, 150 triangles, hauteur 15.0 m
Arbre low    : 8 sommets, 4 triangles, hauteur 14.9 m
Niveau A : 1 cases, visé 23 944 arbres, produits 23 951 en 56 blocs (28 ms)
Niveau B : 13 cases, visé 311 272 arbres, produits 311 381 en 728 blocs (153 ms)
Niveau C : 213 cases, visé 3 369 411 arbres, produits 3 370 674 en 11814 blocs (1381 ms)
Hexagone détaillé : 200 arbres

Vues
  ensemble-45km     exterieur   x -22800.0, r 38800.0, lon -66.00°, altitude -33875.0 ; cible à 4.500e+4 m ; obstacle à 3.32e+4 m
  petale-bord       exterieur   x -11331.7, r 8224.3, lon -150.12°, altitude -3299.3 ; cible à 1691 m ; obstacle à 962 m
  coque-50m         exterieur   x 1200.0, r 5050.0, lon -115.00°, altitude -125.0 ; cible à 275.4 m ; obstacle à 50.0 m
  hexagone-300m     exterieur   x 1156.5, r 4716.8, lon 53.13°, altitude 208.2 ; cible à 311.4 m ; obstacle à 205 m
  silhouette-pied   exterieur   x 1215.9, r 4920.1, lon 55.50°, altitude 4.9 ; cible à 3.261 m ; obstacle à 1.70 m
  mire-sol          exterieur   x 1218.0, r 4921.1, lon 55.53°, altitude 3.9 ; cible à 0.5000 m ; obstacle à 0.400 m
  mire-sphere       exterieur   x 12500.0, r 70.5, lon -60.00°, altitude 4854.4 ; cible à 0.5000 m ; obstacle à 0.400 m
  sol-nord          interieur   x 0.0, r 4920.1, lon 15.50°, altitude 4.9 ; cible à 200.1 m ; obstacle à 1.70 m
  sol-est           interieur   x 0.0, r 4920.1, lon 15.50°, altitude 4.9 ; cible à 197.6 m ; obstacle à 1.70 m
  relief-2000m      interieur   x -1500.0, r 2925.0, lon 22.00°, altitude 2000.0 ; cible à 2933 m ; obstacle à 1.05e+3 m
  ocean-rive        ocean       x 1792.0, r 4923.0, lon -61.59°, altitude 2.0 ; cible à 384.5 m ; obstacle à 2.00 m
  ocean-300m        ocean       x 1512.0, r 4624.8, lon -63.35°, altitude 300.2 ; cible à 460.6 m ; obstacle à 297 m
  foret-sol         vegetation  x -2523.0, r 4920.1, lon 47.29°, altitude 4.9 ; cible à 49.52 m ; obstacle à 1.70 m
  foret-canopee     vegetation  x -2603.0, r 4871.8, lon 46.60°, altitude 53.2 ; cible à 464.0 m ; obstacle à 50.0 m
  foret-1500m       vegetation  x -1423.0, r 3421.8, lon 20.94°, altitude 1503.2 ; cible à 2703 m ; obstacle à 1.32e+3 m

Trajets
  trajet-exterieur   rotation la plus vive 15°/s en 20 s ; au plus bas 1.70 m ; entre à x 346, longitude -60.2°
  trajet-interieur   rotation la plus vive 14°/s en 20 s ; au plus bas 1.70 m
  trajet-ocean       rotation la plus vive 1°/s en 20 s ; au plus bas 10.00 m
  trajet-vegetation  rotation la plus vive 17°/s en 20 s ; au plus bas 1.70 m

Tout est bon.
```
