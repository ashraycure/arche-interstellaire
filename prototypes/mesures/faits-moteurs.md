# Moteurs 3D web : faits vérifiés (facilité de contribution)

Date de consultation de toutes les sources : **2027-01-01**.
Versions des prototypes : three 0.188.0, @babylonjs/core 9.40.0, playcanvas 2.25.0.

Les citations sont en anglais, telles que lues. « (extraction) » : citation rendue par l'outil de lecture de pages, qui résume avec un petit modèle ; à relire sur la page avant de la reprendre mot pour mot. Les autres citations ont été lues dans le fichier brut.
« Dépôt » désigne le dépôt GitHub officiel, donné par `npm view <paquet> repository.url`.

## 1. Licence

| Moteur | Fait | Source |
|---|---|---|
| three | `MIT` (champ du paquet) ; fichier `LICENSE` : licence MIT, « three.js authors », 2010-2026 | `npm view three@0.188.0 license` ; `prototypes/three/node_modules/three/LICENSE` |
| Babylon.js | `Apache-2.0` ; fichier `license.md` : Apache 2.0 | `npm view @babylonjs/core@9.40.0 license` ; `node_modules/@babylonjs/core/license.md` |
| PlayCanvas | `MIT` ; fichier `LICENSE`, « PlayCanvas Ltd. », 2011-2026 | `npm view playcanvas@2.25.0 license` ; `node_modules/playcanvas/LICENSE` |

## 2. Rythme des versions (`npm view <paquet> time --json`, versions stables)

| Moteur | 12 dernières versions (date de publication) |
|---|---|
| three | 0.188.0 (2026-12-21), 0.187.0 (10-30), 0.186.1 (09-24), 0.186.0 (09-08), 0.185.1 (07-01), 0.185.0 (06-25), 0.184.0 (04-16), 0.183.2 (02-28), 0.183.1 (02-20), 0.183.0 (02-18), 0.182.0 (2025-12-10), 0.181.2 (2025-11-19) |
| @babylonjs/core | 9.40.0 (2026-12-14), 9.39.0 (12-08), 9.38.1 (12-01), 9.38.0 (11-26), 9.37.2 (11-23), 9.37.1 (11-18), 9.37.0 (11-16), 9.36.0 (11-12), 9.35.0 (11-06), 9.34.0 (11-05), 9.33.3 (11-05), 9.33.2 (11-02) |
| playcanvas | 2.25.0 (2026-12-17), 2.24.4 (12-09), 2.24.3 (11-23), 2.24.2 (11-18), 2.24.1 (11-12), 2.24.0 (11-09), 2.23.3 (10-15), 2.23.2 (10-09), 2.23.1 (10-07), 2.23.0 (10-01), 2.22.6 (09-28), 2.22.5 (09-28) |

| Moteur | Numérotation et compatibilité déclarée | Source |
|---|---|---|
| three | Numérotation `0.x.y` (numéro de révision) | npm |
| three | « When updating old projects, it's recommended to update the library in increments of 10 » ; « deprecation warnings last for 10 releases » | guide de migration, page wiki « Migration-Guide » du dépôt (`raw.githubusercontent.com/wiki/<dépôt>/Migration-Guide.md`) |
| three | Phrase officielle disant « pas de versionnage sémantique » : **non vérifié** (aucune trouvée dans le README ni le guide) | |
| Babylon.js | « You cannot add code that will break backward compatibility » ; « even if something could be simpler to do by breaking the backward compatibility, we will not do it (exceptions may apply …) » (performance ou bogue) | `https://raw.githubusercontent.com/BabylonJS/Babylon.js/master/contributing.md` |
| Babylon.js | Versionnage sémantique déclaré : **non vérifié**. Une future version 10 avec ruptures est évoquée par un résultat de recherche (blog de l'équipe) : **non vérifié** (page refusée, erreur 403) | |
| PlayCanvas | « The PlayCanvas Engine follows semantic versioning. » ; « In rare cases, a minor release has included a breaking change. » (extraction) ; une version mineure peut déprécier des API, qui continuent de fonctionner | `https://developer.playcanvas.com/user-manual/engine/versioning/` |

## 3. Types TypeScript

| Moteur | Fait | Source |
|---|---|---|
| three | Aucun `.d.ts` dans le paquet ; paquet séparé `@types/three` (MIT), 0.188.0 publié le 2026-12-21, le même jour que three 0.188.0 | `node_modules/three` ; `npm view @types/three time --json` |
| Babylon.js | Types fournis (`index.d.ts`) | `node_modules/@babylonjs/core/package.json` |
| PlayCanvas | Types fournis (`build/playcanvas.d.ts`) | `npm view playcanvas@2.25.0 types` |

## 4. Dépendances et taille

| Moteur | Dépendances à l'exécution | Taille décompressée du paquet | Source |
|---|---|---|---|
| three | 0 | 19 225 311 octets (1 271 fichiers), hors `@types/three` | `npm view three@0.188.0 dependencies dist.unpackedSize dist.fileCount` |
| @babylonjs/core | 0 | 75 741 813 octets (10 190 fichiers) | idem |
| playcanvas | 1 (`@types/webxr`, types seuls) | 54 605 010 octets (4 384 fichiers) | idem |

La taille du paquet publié n'est pas le poids envoyé au navigateur.

## 5. Audience et activité

| Indicateur | three | Babylon.js | PlayCanvas | Source |
|---|---|---|---|---|
| Téléchargements npm, 24 au 30 déc. 2026 (semaine de fêtes) | 50 859 490 | 527 004 (`@babylonjs/core` seul) | 192 145 | `https://api.npmjs.org/downloads/point/last-week/<paquet>` |
| Étoiles | 123 694 | 26 916 | 17 694 | `https://api.github.com/repos/<dépôt>` |
| Forks | 37 684 | 3 837 | 2 137 | idem |
| Tickets et demandes de fusion ouverts | 418 | 100 | 568 | idem (`open_issues_count`) |
| Contributeurs (comptes GitHub reconnus) | 363 | 311 | 158 | pagination de `/contributors?per_page=1&anon=false` ; chiffre à lire comme un ordre de grandeur (l'API ne rattache pas tous les auteurs) |
| Dernier commit de la branche par défaut | 2026-12-31 | 2026-12-30 | 2026-12-25 | `/commits?per_page=1` |

## 6. Qui porte le projet

| Moteur | Fait | Source |
|---|---|---|
| three | Licence au nom de « three.js authors » ; financement par parrainage individuel de mainteneurs (GitHub Sponsors) | `LICENSE` ; `.github/FUNDING.yml` du dépôt |
| three | Déclaration officielle « fondation / entreprise / bénévoles » : **non vérifié** (rien dans le README) | |
| Babylon.js | Le site officiel déclare `parentOrganization: Microsoft` | données structurées de `https://www.babylonjs.com/` |
| Babylon.js | Né comme projet personnel d'un ingénieur de Microsoft ; utilisé dans des produits Microsoft (article de 2021) | `https://opensource.microsoft.com/blog/2021/02/22/microsoft-open-source-success-story-babylon/` |
| PlayCanvas | Société « PlayCanvas Ltd. » (droits d'auteur) | `LICENSE` ; pied de `https://developer.playcanvas.com/user-manual/engine/` |
| PlayCanvas | Propriétaire actuel de la société : **non vérifié** | |

## 7. WebGPU déclaré

| Moteur | Fait | Source |
|---|---|---|
| three | `WebGPURenderer` : « designed to be the modern alternative to the long-standing `WebGLRenderer` » | `https://threejs.org/manual/pages/webgpurenderer.html` |
| three | « The renderer itself is still in an experimental state although its maturity level has been greatly improved in the last years. Still, depending on your application and scene setup, you will encounter missing features or a better performance with `WebGLRenderer`. » | idem |
| three | `WebGLRenderer` « is still maintained » ; le manuel le recommande pour un projet purement WebGL 2 et annonce que l'effort porte sur `WebGPURenderer` | idem |
| three | TSL : code écrit en JavaScript, « can be transpiled to WGSL or GLSL depending on the available backend » | idem |
| three | `ShaderMaterial`, `RawShaderMaterial` et `onBeforeCompile` « are not supported in `WebGPURenderer` » (à porter en TSL) ; `EffectComposer` remplacé aussi | idem |
| Babylon.js | « WebGPU support has been available and backward compatible with the WebGL implementation of the engine. » (depuis 5.0) (extraction) ; aucune mention « expérimental » pour le rendu | `https://doc.babylonjs.com/setup/support/webGPU` |
| Babylon.js | Limites annoncées : WebXR sur WebGPU expérimental ; lancer de rayons « in progress » ; « Babylon cannot swap an existing WebGPU scene to WebGL » (extraction) | idem |
| PlayCanvas | Moteur « renders with WebGPU or WebGL 2 », repli automatique sur WebGL 2 ; pas d'étiquette bêta sur les pages lues | `https://developer.playcanvas.com/user-manual/engine/` et `/user-manual/graphics/` |
| PlayCanvas | Mention « WebGPU (Beta) » ailleurs dans le manuel : vue seulement dans un résultat de recherche, **non vérifié** | |

## 8. PlayCanvas : sans l'éditeur, et GLSL vers WGSL

| Fait | Source |
|---|---|
| « It is possible to build applications on the PlayCanvas Engine without using the Editor. » (npm + outil de build, ou import map sans build) | `https://developer.playcanvas.com/user-manual/engine/standalone/` |
| La classe `Application` « is expected to be deprecated in a future release » (extraction) | idem |
| « Deprecated: GLSL to WGSL transpilation on WebGPU will be removed in Engine V3, provide user-defined shaders and shader chunk overrides in WGSL instead. » (options `glslangUrl` et `twgslUrl`) | `node_modules/playcanvas/build/playcanvas.d.ts`, vers la ligne 85049 ; même texte dans `build/playcanvas/src/platform/graphics/graphics-device-create.d.ts` |
| La page « Shaders » du manuel décrit encore la transpilation sans parler de retrait | `https://developer.playcanvas.com/user-manual/graphics/shaders/` |
| Date de sortie de la version 3 : **non vérifié** | |

Conséquence : avec PlayCanvas, un shader propre au projet devra à terme exister en WGSL (WebGPU) et en GLSL (repli WebGL 2).

## 9. Babylon.js : Node Material

| Fait | Source |
|---|---|
| « By default, the node material will generate GLSL shaders. » ; l'option `shaderLanguage` réglée sur WGSL produit directement des shaders WebGPU, sans conversion (extraction) | `https://doc.babylonjs.com/features/featuresDeepDive/materials/node_material/nodeMaterial` |
| Le même graphe peut donc viser WebGL ou WebGPU ; le choix du moteur n'est pas enregistré dans le JSON exporté, il se fait à l'exécution (extraction) | idem |
| Les shaders GLSL écrits à la main sont convertis en WGSL par des outils internes ; écrire en WGSL réduit démarrage et téléchargement (extraction) | `https://doc.babylonjs.com/setup/support/webGPU/webGPUWGSL` |

## Moteurs écartés

| Moteur | Fait | Source (version de la page) |
|---|---|---|
| Godot | Toujours vrai : « Godot 4 can only target WebGL 2.0 (using the Compatibility rendering method). » ; « Forward+/Mobile are not supported on the web platform » ; « Godot currently does not support WebGPU » (extraction) | `https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html` (en-tête : 4.8) |
| Godot | Les projets C# ne peuvent pas être exportés vers le web (extraction) | idem |
| Unreal 5.9 | « Web Platform (Experimental) » : « experimental support for building and running projects in the browser on WebAssembly and WebGPU » (extraction) | `https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-9-release-notes` |
| Unreal 5.9 | Deux niveaux de rendu : « mobile deferred » (ordinateurs) et « mobile forward » (mobiles) ; projets avec code seulement (extraction) | idem |
| Unreal 5.9 | « Nanite, virtual shadow maps and hardware ray tracing aren't supported. » (extraction) | idem |
| Unreal 5.9 | « It currently requires a source build and a C++ project. » (extraction) | `https://forums.unrealengine.com/t/unreal-engine-5-9-released/2880274` |
| Unreal 5.9 | Absence de **Lumen** sur le web : **non vérifié** (aucune page officielle lue ne le dit ; affirmé seulement par des articles tiers) | |
| Unity 6.6 | « WebGPU is now out of experimental release. » (extraction) ; WebGL 2 reste l'API web par défaut | `https://docs.unity.com/en-us/engine/6000.6/manual/whats-new/unity66` et `.../platform-specific/webgl/develop/graphics/web-gpu` |
| Unity 6.6 | « Unity Web only supports Baked Global Illumination. Realtime Global Illumination isn't currently supported in Web. Also, Unity Web supports non-directional lightmaps only. » (extraction) | `.../6000.6/manual/platform-specific/webgl/develop/graphics/web-gpu/limitations` |
| Unity 6.6 | Non pris en charge en WebGPU : calcul asynchrone, résolution dynamique, tableaux de cubemaps ; pas de relecture GPU synchrone (extraction) | idem |
| Unity 6.6 | Le sélecteur de la documentation marque 6000.6 « Unsupported » (des versions plus récentes existent) (extraction) ; version stable courante exacte : **non vérifié** | page web-gpu ci-dessus |
