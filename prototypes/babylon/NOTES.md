# Prototype Babylon.js : notes

Comparatif : `docs/projet/briefs/2.1-comparatif-techno.md`. Socle : `prototypes/commun/CONTRAT.md`.

## Version, licence, construction

- `@babylonjs/core` 9.40.0, licence Apache-2.0. Aucune autre dépendance à l'exécution ; `vite` 8.4.6 pour construire.
- `npm ci`, `npm run dev` (port 5172), `npm run build` (vers `dist/`, chemins relatifs).
- Poids de `dist/` : 133 fichiers, 2,83 Mo bruts, 0,69 Mo gzip, 0,58 Mo brotli. Une page en télécharge 0,50 Mo en WebGL 2 et 0,58 Mo en WebGPU : chaque moteur et chaque langage de programme de rendu est dans son propre fichier, chargé à la demande.
- Le code du prototype fait environ 1420 lignes.

## Ce qui marche

Les six passages (`exterieur`, `interieur`, `ocean=1`, `vegetation=A|B|C`) atteignent `ready` en WebGL 2 et en WebGPU, avec les quinze vues fixes, les quatre trajets et le vol libre. Les captures des deux modes ont été comparées : moins de 0,01 % des pixels diffèrent de plus de 8/255, sauf dans les deux vues d'océan (0,36 et 1,48 %), sur les rides et le reflet du fuseau.

Un mode demandé et non obtenu met la page en erreur. En WebGL 2, l'absence de `EXT_clip_control` aussi.

## Points durs

| Point | Fourni par le moteur | Écrit ici | Lignes |
|---|---|---|---|
| Positions loin de l'origine | `useLargeWorldRendering` : matrices en 64 bits, origine à la caméra, lumières et ombres comprises | caméra posée depuis le socle (`camera.js`) | 29 |
| Profondeur de 0,5 m à 45 km | `useReverseDepthBuffer`, et `useNDCHalfZRange` en WebGL 2 ; plans fixes à 0,1 m et 1000 km, tampon en flottants | choix des options (`engine.js`) | 51 |
| Enchaînement des passes | `FrameGraph` : ombres, opaque, eau, halo, courbe de tons, MSAA ×4, résolution de la profondeur | assemblage (`pipeline.js`) | 99 |
| Lumière du fuseau, voile d'air, bourrelets, alvéoles | matériau physique et points d'insertion (`MaterialPluginBase`) | tout le calcul, en GLSL **et** en WGSL (`lighting.js`) | 287 |
| Ombres | `ShadowGenerator`, filtrage PCF, lumière directionnelle | placement de la carte, calée sur ses texels | 15 |
| Océan | sonde d'environnement (`ReflectionProbe`), profondeur résolue | vagues, rides, reflets, teinte, écume, en deux langages (`ocean.js`) | 325 |
| Végétation | dessin instancié, `ShadowDepthWrapper` pour l'ombre de sommets déplacés | instances de 24 octets, tri par case et par bloc, niveaux de détail (`forest.js`) | 280 |
| Haubans sous le pixel | rien | épaississement dans le programme de sommets (`cables.js`) | 33 |
| Compteurs | appels de dessin seulement | triangles et instances (`counters.js`) | 19 |

**Lumière.** Le moteur n'a pas de lumière de cette forme. On garde une lumière directionnelle, qui porte la carte d'ombres, et une expression régulière remplace dans le programme de rendu sa direction par celle du point le plus proche du fuseau. C'est court, mais cela dépend du texte interne des programmes du moteur : une nouvelle version peut le casser sans message.

**Végétation.** Les arbres proches sont recopiés bout à bout dans un tampon, seulement quand la liste des blocs visibles change. Les arbres lointains sont un appel par case, sur un tampon fixe ; le programme de sommets écarte les blocs trop proches ou trop loin. Au niveau C : 3,37 millions d'arbres en mémoire, moins de 40 appels de dessin dans chacune des trois vues fixes.

## Écarts au budget de rendu, et choix

- **Courbe de tons et étalonnage.** La courbe ACES de Babylon.js n'a pas le gain de 1/0,6 de three.js. L'exposition commune est multipliée par 2,25 (`EXPOSURE_GAIN`, `pipeline.js`) pour tenir la règle commune : un blanc diffus en pleine lumière du fuseau, sans ambiante ni air, doit sortir à 232 ± 6. Mesuré sur une plate-forme blanche : **230, 230, 229** dans les deux modes.
- **Diffus de Lambert**, et non le modèle par défaut du moteur, pour suivre la recette commune (albédo / π × éclairement).
- **Contrôle de la lumière.** Tout en blanc mat, à quatre longitudes, comparé à `ark.irradiance` : écart de 1 à 5 sur 255.
- **Reflet du fuseau.** Bord adouci avec la distance, éclat réduit d'autant. Une bande étroite reste saturée au loin dans `ocean-rive`.
- **Reflets de l'océan.** La carte cubique est prise au centre de l'arche, comme demandé. Ce point est à l'intérieur du fuseau : le fuseau et la colonne en sont donc retirés, et le reflet du fuseau est calculé à part. La direction de lecture est corrigée par l'intersection avec le cylindre, sinon les reflets sont faux de plusieurs kilomètres. La carte a des niveaux réduits, employés au loin.
- **Ombres des arbres.** Elles sont portées par le maillage moyen, même pour les arbres fins, et seulement à moins de 800 m d'une case plantée.
- **Niveau de détail** choisi par bloc de 120 m, sur la distance à son centre, et non arbre par arbre. La limite de 4000 m se voit donc en escalier dans `foret-1500m`.
- **Instances comptées** : celles des cases lointaines comprennent les arbres que le programme de sommets écarte.
- **Croix lointaines** : test d'alpha à 0,35 au lieu de 0,5, pour que les niveaux réduits de la texture gardent leurs arbres.
- **Halo** : force et seuil du socle ; la largeur (96 pixels en 1080p, proportionnelle à la hauteur) est un choix d'ici.
- Ni voiles climatiques ni tente froide (facultatifs).

## Ce qui ne va pas, ou reste à faire

- Le sous-bois (`foret-sol`) reste sombre, mais lisible, avec l'ambiante commune relevée à 0,9.
- Loin du centre, les mailles de l'océan proche sont plus larges que les petites vagues : la surface y est mal échantillonnée. Les normales, calculées par pixel, le cachent.
- L'écume n'apparaît qu'au contact des plates-formes ; elle est très fine vue de 300 m.
- Non essayés : tri sur la carte graphique en WebGPU, `snapshotRendering` (enregistrement des commandes), Firefox, tout autre système que Windows.

## Cadences indicatives

Relevées par `mesurer.mjs` (régime `libre`, 6 s, 1920×1080, après l'étalonnage) sur une carte partagée avec d'autres sessions : à ne pas citer comme mesures.

| Passage | WebGL 2, images/s | WebGPU, images/s | Temps de page par image (WebGL 2 / WebGPU) |
|---|---|---|---|
| `exterieur` | 667 | 625 | 0,95 / 1,27 ms |
| `interieur` | 1000 | 833 | 0,47 / 0,64 ms |
| `ocean` | 1000 | 769 | 0,52 / 0,85 ms |
| `vegetation-A` | 625 | 588 | 0,81 / 0,90 ms |
| `vegetation-B` | 345 | 417 | 1,16 / 1,16 ms |
| `vegetation-C` | 323 | 370 | 1,04 / 1,40 ms |

Chargement jusqu'à `ready` : 0,7 à 2,1 s en WebGL 2, 1,1 à 3,0 s en WebGPU. Stabilité d'image : 0,017 % de pixels au pire, sur l'océan ; 0,007 % ailleurs.

## Journal des difficultés

Erreurs d'interface commises, et pièges :

1. **Extension non importée.** En WebGL 2, le graphe de rendu échoue avec `buildTextureLayout is not a function` : il dépend de `engine.multiRender.js` sans l'importer. Les imports modulaires allègent la page, mais un oubli ne se voit qu'à l'exécution.
2. **Sens des faces.** Même avec `useRightHandedSystem`, le moteur attend des faces en sens horaire. Il faut `sideOrientation = CounterClockWiseSideOrientation` sur chaque matériau.
3. **Points d'insertion relevés trop tôt, la faute la plus grave.** Le moteur appelle `getCustomCode` pendant `super()`, avant que les champs de la classe existent. Un point ajouté selon `this` est ignoré sans message. La première version a donc éclairé tout l'intérieur par la lumière directionnelle de la caméra : océan d'en face trop sombre, tache blanche dans `sol-est`. L'agent ne l'a pas vu sur ses captures ; la comparaison avec les deux autres prototypes l'a montré. Les variantes se règlent par `#ifdef`, et l'éclairage se vérifie par le calcul.
4. **Sonde d'environnement noire** si `scene.activeCamera` est vide, ce qui est le cas avec un graphe de rendu. Aucun message.
5. **Orientation de la carte cubique** en main droite : il faut lire en (x, −y, −z). Trouvé en essayant les huit combinaisons de signes.
6. **`RawTexture` borne ses coordonnées** par défaut, au contraire de `Texture`. L'océan en était strié ; longtemps cherché ailleurs.
7. **Profondeur résolue en WebGPU** : c'est une texture `r32float`, à déclarer `texture_2d<f32>` et non `texture_depth_2d`.
8. **Listes surveillées.** `push` sur une liste confiée à une carte d'ombres fait recomposer les définitions de tous les matériaux à chaque image, soit environ un tiers du temps de script. Même effet avec une seconde lumière dont `shadowEnabled` reste vrai. Trouvé au profileur ; les listes sont maintenant écrites par indices (`lists.js`).
9. **`forcedInstanceCount`** fait croire au moteur à des matrices par instance. Il faut masquer `hasThinInstances` sur le maillage, ce qui n'est pas prévu.

Bon côté : les fichiers de types sont complets et commentés, et le code publié est lisible ; presque tout s'y est trouvé sans documentation externe. La grande échelle, d'ordinaire le point le plus dur, s'est réglée par trois options.

Mauvais côté : tout programme de rendu propre au projet s'écrit deux fois, en GLSL et en WGSL. Les matériaux par nœuds l'évitent, mais ils n'ont pas été essayés ici.

## Contenu en fichiers texte

Le prototype n'a aucun fichier de scène : tout est produit au chargement depuis `scene.json` et les générateurs du socle. Rien n'exige l'éditeur du moteur. Les programmes de rendu sont du texte dans les modules JavaScript et peuvent être déplacés dans des fichiers `.glsl` et `.wgsl`. Les coordonnées, réglages, fiches et traductions resteraient dans leurs propres fichiers de données, lus de la même façon.
