# Prototype three.js

three.js 0.188.0 (r188), licence MIT. Aucune autre dépendance à l'exécution ; Vite 8.4.6 (MIT) pour construire. `npm ci`, `npm run dev` (port 5171), `npm run build` (vers `dist/`, chemins relatifs).

Un seul code pour les deux modes : `WebGPURenderer` et matériaux TSL, `forceWebGL: true` pour `backend=webgl2`. Le mode est lu sur `renderer.backend` après `init()` : un repli, ou l'absence de profondeur inversée, met la page en erreur.

`variante=chrono` ajoute à `__bench.info` les médianes glissantes du temps de la carte graphique, du fil principal et de l'intervalle entre images (`gpuMs`, `cpuMs`, `intervalMs`). Ce n'est pas la mesure de base.

## Points durs

| Sujet | Fourni par le moteur | Écrit ici (lignes, commentaires compris) |
|---|---|---|
| Profondeur, 0,05 m à 200 km | `reversedDepthBuffer: true`, flottants 32 bits, sur les deux modes (`EXT_clip_control` en WebGL 2) | rien ; plans proche et lointain fixes |
| Précision des positions | pas d'origine flottante | `world.js`, 64 : caméra toujours à l'origine, `ancre - caméra` en double à chaque image. Les pièces répétées gardent des matrices fixes en simple précision : erreur constante sous le millimètre, sans tremblement |
| Lumière du fuseau | modèle physique, carte d'ombres et filtrage ; `Light.registerNode` accepte un nouveau type de lumière | `lighting.js`, 97 : direction et gain par pixel, cadrage de la carte d'ombres, voile d'air |
| Motifs (bourrelets, moteurs), câbles | TSL | `materials.js`, 78 |
| Halo, ACES, MSAA ×4 | `pass`, `BloomNode`, courbe de tons | `engine.js`, 46, dont la vérification du mode |
| Profondeur lue par l'océan | `viewportDepthTexture`, avec MSAA, sur les deux modes | texture de copie à fournir (voir le journal) |
| Océan | `CubeCamera`, textures | `ocean.js`, 198 : vagues, normales, Fresnel, reflet du fuseau, teinte, écume |
| Végétation | `InstancedBufferGeometry`, tampons dynamiques | `vegetation.js`, `treePacking.js`, `treeWorker.js`, 231 : production dans huit fils, 16 octets par arbre, tri, trois niveaux |

Végétation : la croix est un maillage en instances par case, tampon fixe, seuils de 800 et 4000 m dans le shader de sommets. Les maillages fin et moyen sont des listes exactes, recopiées à chaque image pour les seules cases à moins de 800 m, bloc par bloc, arbre par arbre sur les seuils. Environ 60 appels de dessin pour 3,37 millions d'arbres.

## Ce qui marche

Les quatre scènes, les niveaux A, B et C, les modes `libre`, `vue` et `trajet`, sur les deux modes de rendu. Toutes les vues fixes ont été relues à l'œil en WebGPU ; en WebGL 2, la plupart à l'œil, les vues de la coque et des deux mires seulement par comparaison de pixels avec WebGPU. Le vol libre a été vérifié à l'arrêt seulement : le clavier et la souris n'ont pas été essayés.

- Écart entre les deux modes, aux mêmes vues : de 0 à 1,7 % des pixels au-delà de 8/255 (le plus fort : couvert forestier vu de 30 m).
- Stabilité, caméra déplacée d'un dix-millionième de la distance : au pire 0,003 % des pixels. Essayé en WebGPU sur l'extérieur, sur les deux modes dans l'intérieur et la forêt. Océan, animations figées par le banc commun : 0,001 % sur les deux modes.

## Écarts au budget et limites

- **Ombres des arbres** : portées par le maillage moyen, même en deçà de 150 m. Le centre de la carte d'ombres est arrondi à son pixel. La carte est refaite à chaque image.
- **Carte d'environnement** : prise une fois sur l'axe, comme demandé, mais lue vers le point où le rayon réfléchi touche la paroi et non dans sa seule direction (correction de parallaxe, quelques opérations par pixel). Eau rendue mate pendant la prise ; le vide des bouts du col reçoit la couleur de l'air.
- **Reflet du fuseau** : rencontre du rayon réfléchi avec un cylindre, plus un scintillement (lobe de Beckmann, pente 0,25) renforcé quatre fois pour rester lisible et plafonné à une radiance de 2 : ce renfort est un choix d'image, pas un calcul physique. Bien visible à `ocean-300m`, faible à `ocean-rive` : vers l'est et au ras de l'eau, renvoyer le fuseau vers l'œil demanderait des pentes de plus de 0,4. Sans `ocean=1`, l'eau garde la tache spéculaire d'une lumière ponctuelle.
- **Océan lointain** : les deux couches de normales s'effacent plus tôt (de 88 à 385 m et de 376 à 1645 m). La trame régulière a presque disparu, au prix d'une eau plus lisse au loin.
- **MSAA avant la courbe de tons** : les bords du fuseau et des moteurs restent plus crénelés que les autres. Fin liseré clair possible entre eau et plate-forme : la profondeur relue est celle d'un seul échantillon.
- **Exposition étalonnée** : un blanc diffus en pleine lumière du fuseau, sans ambiante ni voile, sort à 231, 230, 230 sur 255 (pastille temporaire, mesurée sur les deux modes ; cible 232 ± 6). `exposure` du socle × 1,31, soit 1,18 ; la courbe de three.js divise en plus par 0,6.
- **Halo** : le moteur additionne cinq flous dont les poids totalisent 3 ; la force commune est divisée par 3, puis multipliée par 0,8, réglage fait à l'œil. Luminance moyenne d'`ensemble-45km` : 14,9 (25 avant ; 11 chez Babylon.js avant son propre étalonnage).
- **Ambiante** : diffuse seulement, par un type de lumière à part (voir le journal).
- **Sous-bois sombre** à `foret-sol`, lisible depuis que l'ambiante commune vaut 0,9.
- **Croix à 800 m et disparition à 4000 m** : limites nettes, telles que la règle commune les demande.
- **Ancien `WebGLRenderer`** : pas de variante écrite, donc aucune comparaison chiffrée. Il ne lit pas directement les matériaux TSL.
- **Tri sur la carte graphique** en WebGPU : non fait.

- **3840×2160, végétation C** : un essai court au banc commun, machine occupée, donne 204 images par seconde en WebGPU et 82 en WebGL 2. Les premiers essais, dix fois plus lents, avaient été faits mémoire vidéo presque pleine. Seule la campagne fait foi.

## Journal des difficultés

1. `viewportDepthTexture()` avec profondeur inversée : la texture de copie créée par défaut est en 24 bits, la source en flottants. Copie refusée (`formats do not match` en WebGPU, `glBlitFramebuffer` en WebGL 2), et l'image s'affiche quand même. Parade : passer `new DepthTexture(1, 1, FloatType)`. Bogue du moteur, non documenté.
2. Deux nœuds `viewportDepthTexture` : la seconde nappe d'eau lirait la profondeur de la première. Un nœud partagé suffit.
3. Face arrière d'un matériau double face : la normale est retournée, et la moitié des croix était noire. Il faut fixer `normalNode`.
4. Reflet éblouissant mal placé sur l'océan, l'erreur la plus longue à trouver : la carte d'environnement contenait le reflet spéculaire du fuseau dans l'eau. Erreur de ma part, pas du moteur.
5. Changements d'interface vus dans les sources avant d'écrire : `Light.registerNode` remplace `renderer.library.addLight` (r187), `GPUTimer` remplace `trackTimestamp` (r188), `RenderPipeline` remplace `PostProcessing`. L'interface WebGPU/TSL bouge à chaque version : figer le numéro et lire les sources, qui sont claires et commentées.
6. Depuis la r188, `AmbientLight` se reflète aussi sur les matériaux lisses : l'eau rasante était délavée. Remplacée par un type de lumière de dix lignes qui n'ajoute que l'éclairement diffus.
7. Le paquet npm ne contient pas de types TypeScript.

Aucune faute trouvée dans le socle.

## Contenu en texte

Le modèle est déjà produit à l'exécution depuis `scene.json`, sans fichier binaire ni éditeur. Le même chemin vaut pour l'application : paramètres en YAML, générateur déterministe, tableaux typés donnés à `BufferGeometry`. Les shaders sont du JavaScript (TSL), donc relisibles et fusionnables. Pour des maillages précalculés, three.js lit le glTF.
