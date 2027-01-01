# Choix de représentation : ciel et lumière du dehors (lot L)

Rien ici ne vient de Gilgamesh d'Uruk, qui ne décrit ni le ciel ni l'éclairage extérieur. Réglages : `app/contenu/representation/lumiere.yaml`, bloc `dehors`, sauf mention.

## À trancher : la lumière du dehors

Sept partis sont construits ; aucun n'est choisi. L'application garde `appoint`. Dans la page de développement : `&lumiere=<nom>`. Planche : `node outils/planche-lumiere.mjs --dossier <dossier>`.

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
| Étoiles affaiblies dans l'axe du jet | Non fait | Luminosité du jet non évaluée par l'auteur | – | À reprendre avec les jets |
