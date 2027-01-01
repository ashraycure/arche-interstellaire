# Prototype PlayCanvas — notes

## Version, licence, lancement

- Moteur : `playcanvas` 2.25.0 (npm), licence MIT. Moteur seul, sans éditeur ni compte. Seul autre paquet : `vite` 8.4.6 (MIT), pour construire.
- `npm ci`, puis `npm run dev` (port 5173) ou `npm run build` (`dist/`, chemins relatifs).
- Poids : un fichier JavaScript de 1463 Ko, 370 Ko en gzip, 286 Ko en brotli, données de scène comprises. `dist/` contient aussi une copie de `scene.json` (108 Ko) que la page ne demande pas : elle vient du `new URL('./scene.json')` du socle. Une bonne part du poids est du moteur inutilisé (nuages de gaussiennes, particules), que l'élagage ne retire pas.
- Code : environ 1300 lignes dans `src/`, commentaires compris.

## Points durs

| Point | Solution | Fourni par le moteur | Écrit ici |
|---|---|---|---|
| Profondeur de 1 m à 45 km | profondeur inversée, flottants 32 bits, plan proche 0,05 m, lointain 400 km, les mêmes partout | `camera.reverseZ`, **WebGPU seulement** ; tampon en 32 bits flottants sur les deux modes | WebGL 2 : extension `EXT_clip_control` branchée sur le périphérique du moteur (test, effacement, biais), 65 lignes dans `device.js` |
| Précision des positions | origine flottante : elle suit la caméra par pas de 16 m dès que l'écart passe 64 m ; ancres en double précision | rien (matrices en 32 bits) | 40 lignes dans `stage.js` |
| Lumière du fuseau | la lumière directionnelle du moteur, dont la direction et le gain sont recalculés au pixel | matériau physique, morceaux de shader remplaçables | `light-chunks.js`, 2 substitutions de texte par langage |
| Carte d'ombres de 600 m | `light.shadowBounds` (boîte fixe), 2048², PCF 5×5 | tout, sauf la borne de profondeur | 20 lignes : centrage et profondeur limitée à 1400 m |
| Voile d'air | morceau `fogPS` remplacé, pour tous les matériaux à la fois | le point d'accroche | distance dans le cylindre, 25 lignes |
| Halo, ACES, MSAA ×4, HDR | `CameraFrame` | tout | rien |
| Profondeur de scène pour l'océan | prépasse de `CameraFrame` (obligatoire avec le MSAA) | tout, mais elle ignore `reverseZ` | 4 lignes pour l'accorder ; arbres placés après la couche « Depth » pour ne pas être dessinés deux fois |
| Océan | matériau écrit à la main ; carte cubique par six caméras, reprojetée sur le cylindre | `ShaderMaterial`, cible cubique | 330 lignes. Le script `water.mjs` livré avec le moteur ne sert que sur un plan horizontal |
| Végétation | fins et moyens triés arbre par arbre sur le processeur, après tri des blocs de 120 m contre le champ ; croix en un tampon fixe par case, tranche de distance appliquée dans le shader | instances matérielles, téléversement partiel | 245 lignes ; ni niveaux de détail ni tri d'instances fournis |
| Compilation avant la première image | `app.precompile()` | tout, sauf ce qui est masqué | rendre les arbres visibles pendant la précompilation : sans cela, à-coup net sur le trajet extérieur |

### Ce qui doit être écrit deux fois

Le moteur demande chaque shader en GLSL (WebGL 2) et en WGSL (WebGPU) ; sa traduction automatique est annoncée comme retirée en version 3. `dialect.js` (38 lignes) traduit un GLSL restreint vers WGSL : toutes les formules n'existent qu'une fois. Restent doublés à la main : les points d'entrée de l'océan (50 lignes par langage) et les lignes de raccord. Ce traducteur est fait de remplacements de texte : il tient pour ce prototype, pas pour une application.

## État

Les quatre scènes, les trois niveaux de végétation et les modes `libre`, `vue`, `trajet` tournent sur `webgl2` et `webgpu`. Les quinze vues fixes ont été regardées sur les deux modes : images équivalentes à l'œil. Stabilité (caméra déplacée d'un dix-millionième de la distance) : au plus 0,004 % de pixels changés, sur les deux modes.

Cadences **indicatives**, relevées avant la passe d'alignement par `mesurer.mjs` (régime `libre`, 1920×1080, trajet de 8 s, sans fenêtre), sur une machine partagée, occupée à 90 % de sa mémoire graphique pour les cinq premières lignes de mesure. Elles ne remplacent pas la campagne.

| Passage | WebGL 2, images/s (centième le plus lent) | WebGPU, images/s (centième le plus lent) | Appels | Triangles au plus |
|---|---|---|---|---|
| extérieur | 833 (176) | 526 (61) | 48 | 0,7 M |
| intérieur | 1000 (160) | 526 (12) | 29 | 0,5 M |
| océan | 1111 (179) | 1111 (101) | 38 | 0,8 M |
| végétation A | 833 (269) | 714 (103) | 31 | 9,3 M |
| végétation B | 556 (216) | 500 (103) | 39 | 12,4 M |
| végétation C | 417 (197) | 313 (103) | 51 | 13,9 M |

L'intérieur en WebGPU a connu une image de 1,26 s, machine occupée ; cause non cherchée, à surveiller dans la campagne.

## Écarts au budget de rendu, et limites

- **Étalonnage de l'exposition** : un blanc diffus en pleine lumière du fuseau, sans ambiante ni voile, sort à **233 sur 255** sur les deux modes (cible commune 232 ± 6, mesuré au pixel sur un sol blanc temporaire). Courbe `TONEMAP_ACES2` (ajustement de Hill, celui de three.js) au lieu de `TONEMAP_ACES`, plus claire dans les tons moyens ; l'exposition du socle est multipliée par 1,35.
- **Halo** : le moteur additionne ses niveaux de flou et applique le seuil après une première réduction, ce qui efface l'excès de lumière des alvéoles fines. Réglage à l'œil sur Babylon.js : quatre niveaux, force 0,35 × 2,5 / 4. Seuil du socle respecté.
- **Spéculaire** : le moteur ne divise pas la diffusion par pi, mais divise le lobe spéculaire. Avec les éclairements du socle divisés par pi, les reflets directs sont pi fois trop faibles. Peu visible sur ces matériaux mats, non corrigé.
- **Ombres des arbres** : projetées par le maillage moyen, même près de la caméra, et refaites quand elle a bougé de 8 m.
- **Océan** : réflexion reprojetée sur le cylindre (quelques opérations de plus que la recette commune) ; le fuseau est réfléchi par calcul, car il manque à la carte cubique, prise à l'intérieur du fuseau. Il se voit en regardant l'eau de haut, pas à `ocean-rive`, où les vagues sont trop peu inclinées pour le renvoyer vers l'œil. Les quatre vagues suivent le socle ; les deux couches de rides (11 et 47 m) sont un choix, accordé à celui de three.js. Le fond de l'océan n'étant pas modélisé, l'eau est « profonde » partout sauf au bord des plates-formes. Pas d'ombres sur l'eau.
- **Mémoire au niveau C** : 3,4 millions d'arbres à 24 octets, soit 81 Mo sur la carte, et autant gardés en mémoire par le moteur. Leur production bloque le fil principal par tranches au chargement (2 à 3 s).
- **Passage du maillage moyen aux croix**, à 800 m : changement de teinte visible, les croix étant éclairées comme une surface horizontale.
- **Sous-bois** sombre : c'est l'ambiante du socle.
- **Sans `EXT_clip_control`** en WebGL 2 : profondeur ordinaire, scintillement probable au loin. La page le signale dans la console et par `reverseDepth: false` dans `__bench.info`, sans s'arrêter.
- **Firefox 162**, sans fenêtre : les six passages s'affichent en WebGL 2 (deux captures regardées, extérieur et océan) ; WebGPU absent de ce navigateur dans ce mode, la page le dit.
- **Safari, macOS, Linux, écrans tactiles** : non essayés. Le vol libre s'ouvre, mais les commandes n'ont pas été éprouvées à la main.
- Pas de variante avec tri sur la carte graphique. Voiles climatiques et tente froide absents.

## Journal des difficultés

Erreurs d'interface commises :

1. `useMetalness = true` laisse `metalness` à 1 : tout est noir tant qu'on ne le met pas à 0.
2. `customAabb` donnée à `addComponent` en même temps que `meshInstances` est ignorée : les 259 plates-formes disparaissaient selon la vue. Il faut `meshInstance.setCustomAabb()`.
3. Un morceau `transformInstancingVS` propre à un matériau supprime le lien automatique des attributs d'instance : `material.setAttribute()` est alors nécessaire.
4. `castShadow` est devenu `castShadows` sur `MeshInstance`.
5. Direction de la lumière passée à l'envers à la carte d'ombres ; ouverture des alvéoles prise pour une proportion alors qu'elle est en mètres, ce qui noyait l'image dans le halo.

6. Spéculaire de la lumière laissé actif pendant la prise de la carte cubique : vue de l'axe, l'eau y était blanche, d'où un large faux reflet à `ocean-rive`. Il est coupé le temps de la prise.

Limites du moteur rencontrées :

1. `reverseZ` : WebGPU seulement, et la documentation prévient que la prépasse ne le prend pas en charge.
2. `shadowBounds` étire la profondeur de la carte jusqu'au porteur d'ombre le plus lointain vers la lumière. Dans un cylindre, les plates-formes d'en face projetaient leurs flancs sur notre sol, en pointillés noirs. Corrigé en enveloppant `_shadowRendererDirectional.cullBounds`.
3. Les compteurs de triangles sont vides dans la construction de production : comptés ici en enveloppant `device.draw`.
4. `createGraphicsDevice` ajoute toujours WebGL 2 en repli : le mode obtenu est contrôlé, et un écart est une erreur.
5. Les uv ne sont transmis au shader que si une texture les demande : une texture blanche d'un pixel sert de prétexte pour la corolle.

Fragilité : la profondeur inversée en WebGL 2, la borne des ombres et le comptage s'appuient sur des membres internes du moteur, et la lumière du fuseau sur le texte exact d'un de ses shaders. Une mise à jour peut les casser. Le remplacement de texte échoue avec un message clair, les autres non.

Documentation : les commentaires du code source, livrés dans le paquet avec les types, ont suffi ; ils sont complets et disent les limites. Aucune recherche en ligne.

## Contenu en fichiers texte

Rien ne dépend d'un format du moteur. `scene.json` est importé tel quel, les maillages sont produits au chargement depuis ses cotes, les matériaux viennent de sa table. Les shaders sont du texte dans des modules JavaScript. L'éditeur en ligne n'est utile à aucune étape.
