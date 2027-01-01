# Choix de représentation : ciel et lumière du dehors (lot L)

Rien ici ne vient de Gilgamesh d'Uruk, qui ne décrit ni le ciel ni l'éclairage extérieur. Réglages : `app/contenu/representation/lumiere.yaml`, bloc `dehors`, sauf mention.

## La lumière du dehors : retenue

**`relais_relief`**, choisi sur images par le responsable du projet : une vraie source à chaque moment, plus la moitié de la lumière d'appoint, dite au visiteur. Les six autres partis restent, pour comparer : `&lumiere=<nom>` dans l'adresse, ou `node outils/planche-lumiere.mjs --dossier <dossier>`. `oeil_nu` se demande aussi dans une étape ou un lieu : `etat: {oeil_nu: 1}` (`app/LISEZMOI.md`, « La lumière du dehors »).

| Option de la fiche | Nom | Ce qu'il montre | Ce qu'il fausse ou perd |
|---|---|---|---|
| A. Œil nu | `oeil_nu` | Ce que verrait un œil : au Départ, l'arche au soleil, coupée par l'ombre de la jupe ; moteurs allumés, la seule corolle ; en vol libre, une silhouette sombre à peine lisible sur le ciel | Rien. Mais presque aucun détail ne se voit en vol libre |
| B. Longue pose | `longue_pose` | La glace, les pétales et le bouclier d'eau, à la lumière des étoiles | Aucun relief : la lumière vient de partout. Ciel gris uni, plus clair que l'arche : sa clarté est moyennée, faute de carte de la Voie lactée |
| C. Lumière d'appoint | `appoint` | Tout, avec du relief | Laisse croire à un soleil proche, sur le côté, pendant tout le voyage |
| D. Lueur de la corolle | `corolle` | L'éclat des moteurs, le cône et les haubans qu'ils éclairent | Ni corps, ni glace, ni étoiles ; image noire moteurs éteints |
| E. Soleil réel | `soleil` | Au Départ : lumière dure et juste, ombre de la jupe sur la coque | Ne vaut que quelques années ; ensuite l'arche est dans l'ombre de sa propre corolle |
| E, D, B enchaînés | `relais` | Le Soleil au Départ, la corolle quand elle marche, les étoiles le reste du temps : toujours de vraies sources | C'est une composition : chaque source a son exposition, et le fond gris de B est retiré. Peu de relief en vol libre |
| Les mêmes, avec de l'appoint | `relais_relief` | Comme `relais`, avec assez de modelé pour lire les formes | La moitié de la lumière d'appoint reste, à dire au visiteur |

F (projecteurs de bord) n'est pas construit : ce seraient des objets que l'auteur ne décrit pas, et ils n'éclairent que de près.

**Aucune exposition ne montre à la fois la corolle et la coque sous les étoiles** : environ quatorze ordres de grandeur les séparent. `oeil_nu` et `longue_pose` moteurs allumés le font voir, l'un par le noir, l'autre par le blanc brûlé.

## Choix faits

| Sujet | Choix | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|---|
| Roulis de l'arche | Le Soleil du Départ est à la longitude 120 | Indéterminé dans les sources. Il éclaire ainsi le côté que montrent les vues, dans les deux voyages | `soleil_depart_longitude` | Nord de la Galaxie vers le haut (proposition de la fiche) : vers Epsilon Eridani, le Soleil du Départ serait derrière l'arche |
| Place du Soleil au Départ | À 28° de l'axe vers Epsilon Eridani, 45° vers Proxima ; puis derrière, à 2° en l'an 18 | Départ du point de l'orbite du chantier le plus proche de la route | `pole_ecliptique` ; `chantier.distance_soleil` | Un autre point de l'orbite : angle plus grand |
| Part de la puissance rayonnée par la corolle | 1, soit 5400 K et 1,4 milliard de cd/m² | Inconnue de l'auteur ; c'est son propre calcul, et un maximum | `part_chaleur` | 0,1 : 3050 K, lumière jaune |
| Corolle tenue pour ronde | Sa lueur ne varie pas autour de l'axe | Douze pétales serrés ; une table unique suffit | – | Calcul pétale par pétale, plus coûteux |
| Clarté du ciel | Uniforme : 7×10⁻⁵ cd/m², moins ce que les étoiles dessinées apportent | Seule la moyenne est connue | `ciel_luminance`, `fond` | Carte de la Voie lactée |
| Étoiles brillantes | Au-delà du blanc, elles grossissent | L'écran ne peut pas briller davantage ; le Soleil doit rester reconnaissable | `etoiles` | Taille fixe |
| Arrivée | À 1 UA de l'étoile visée | L'auteur ne dit pas où (arrivee-q01) | `arrivee_distance` | – |
| Décalage de couleur dû à la vitesse | Non appliqué | 1 % au plus : invisible. Le déplacement des étoiles vers l'avant, 0,57° au plus, est appliqué | – | – |
| Étoiles affaiblies dans l'axe du jet | Moteurs allumés, un quart de leur éclat jusqu'à 4° de l'axe, tout au-delà de 14° | Le jet se voit à peine, mais il est là ; sa brillance n'est pas évaluée par l'auteur | `jet` | Aucun voile |
| Lueur du cône et des haubans pendant l'extinction | Elle rougit et baisse comme celle des moteurs | Ce qui est éclairé doit ressembler à ce qui éclaire | matière des moteurs, `matieres/propulsion.yaml` | – |
| Reflet du ciel | Toute pièce du dehors renvoie en reflet sa part de la clarté des étoiles, selon sa rugosité et son métal ; retenu par le responsable du projet | C'est la même lumière, pas une source de plus. Sans lui, une coque noire n'a aucun relief en vol libre | `src/model/exterior-light.ts`, `surroundings` | – |
| Miroirs | Ils reflètent un ciel noir et les vraies étoiles, vues du Soleil ; un dixième de la lumière s'y diffuse | Tout à fait noirs, ils passeraient pour des trous dans la glace | `telescope-mirror`, `radar-mirror`, `shield-mirror` dans `matieres/boucliers.yaml` | – |
| Feux et reflets de la maquette | Gardés par la lumière retenue, éteints sous `oeil_nu` | Leur vraie clarté n'est pas connue | `lueurs` | – |

## Ce qu'on dit au visiteur

À placer par le lot du parcours. Rien n'y vient de Gilgamesh d'Uruk, et le texte le dit.

**Page « À propos »**

- fr : « La lumière du dehors. L'arche voyage loin de tout soleil. Nous montrons la vraie source de chaque moment : le Soleil au Départ, l'éclat des moteurs quand ils marchent, les étoiles le reste du temps. Nous y ajoutons une lumière douce, qui n'existe pas, pour que les formes se lisent. L'œil, lui, ne verrait souvent qu'une ombre devant les étoiles. Ce choix est celui du projet, pas celui de l'auteur. »
- en : "Light outside. The Ark travels far from any sun. We show the real source at each moment: the Sun at Departure, the glare of the engines while they run, the stars the rest of the time. We add a soft light that does not exist, so that shapes can be read. The eye itself would often see only a shadow against the stars. This is the project's choice, not the author's."

**Texte de détail d'une étape**

- fr : « Au Départ, le Soleil éclaire l'arche de biais : il est à 28 degrés de l'axe, et la jupe jette son ombre sur l'arrière de la coque. Quelques années plus tard il est juste derrière, et le corps passe dans l'ombre. Trois siècles après le Départ, il n'éclaire pas plus que les étoiles.

  Moteurs allumés, la corolle brille à peu près autant que la surface du Soleil. Elle inonde le cône et les haubans, mais pas la coque ni la glace, que le bouclier d'eau tient dans l'ombre. Aucune image ne peut montrer à la fois la corolle et la coque : la première est environ cent mille milliards de fois plus brillante que la seconde sous les étoiles. Pour voir l'une, il faut perdre l'autre. Ce que vous voyez ici est donc une composition : chaque source y a son propre réglage.

  Entre les deux, pendant le vol libre, il ne reste que les étoiles. Une lumière d'appoint, ajoutée par le projet, donne alors leur relief aux formes. »
- en : "At Departure the Sun lights the Ark at an angle: it stands 28 degrees off the axis, and the skirt casts its shadow over the rear of the hull. A few years later it is directly behind, and the body falls into shadow. Three centuries after Departure, it gives no more light than the stars.

  With the engines running, the corolla shines about as brightly as the surface of the Sun. It floods the cone and the stays, but not the hull or the ice, which the water shield keeps in shadow. No image can show both the corolla and the hull: the first is about a hundred trillion times brighter than the second under starlight. To see one, you must lose the other. What you see here is therefore a composite, with a separate setting for each source.

  In between, during the coast, only the stars remain. A fill light added by the project then gives the shapes their relief."

Chiffres : 28° et dates, `src/model/sky.ts`, vers Epsilon Eridani (45° vers Proxima) ; éclat de la corolle, maximum qui suppose toute la puissance rayonnée ; rapport de 10¹⁴, `boucliers-et-ciel.md`, « La lumière du dehors ».

## Teinte de la coque : noir réel

Retenu par le responsable du projet, sur images : `#1c1c1e`, la couleur de l'auteur.
