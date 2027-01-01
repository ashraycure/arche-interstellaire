# 14 — Mission et trajectoire

L'arche va d'une étoile à une autre, lentement, en se passant de la Terre. Elle accélère pendant des siècles, freine pendant des siècles, et ses habitants naissent, vivent et meurent en route.

Le voyage que l'auteur a calculé en entier va vers Epsilon Eridani, à 10,5 années-lumière. Il dure 1720 ans et se découpe en quatre phases : deux d'accélération, A1 puis A2, un vol libre, B, et un freinage, A3. La vitesse de pointe est de 3000 km/s, un centième de celle de la lumière. L'arche part à 400 Gt et arrive à 20 Gt : elle a éjecté toute la glace qu'elle portait à l'avant [S [trajet.distance], [trajet.vitesse_pointe], [arche.masse_depart], [arche.masse_finale]] [D [trajet.duree]].

Le premier voyage réel irait plutôt vers Proxima, l'étoile la plus proche [S [arrivee.premiere_cible]]. L'auteur n'en donne qu'une adaptation rapide, de 980 ans, sans vol libre [S [proxima_auteur.duree]]. Ce projet l'a recalculée et y ajoute, par choix, une période moteurs éteints [E [mission-q06]] : le voyage dure alors 937 ans, avec une pointe à 2040 km/s [D [proxima.duree], [proxima.vitesse_pointe]]. L'application montre les deux voyages, au choix du visiteur [E [mission-q01]].

![Vitesse de l'arche au fil du voyage](schemas/vitesse.svg)

*Schéma du projet, tracé depuis les paramètres. En haut, le voyage vers Epsilon Eridani ; en bas, celui vers Proxima, recalculé par le projet avec un vol libre [E [mission-q06]]. Les deux sont à la même échelle.*

Les moteurs sont décrits dans [Propulsion](08-propulsion.md), la glace et les masses dans [Masses et carburant](10-masses-et-carburant.md), ce qui suit l'arrêt des moteurs dans [Arrivée](16-arrivee.md).

## Un voyage lent et sans retour

### Le trajet

Le trajet est un morceau d'orbite, une chute libre qui relie l'orbite du Soleil dans la Galaxie à celle de l'étoile visée. L'arche va si vite qu'il ressemble à une ligne droite tendue. Il n'y a ni courant, ni vent, ni obstacle à contourner : la seule force extérieure est la gravité, très faible, et l'on peut calculer la trajectoire avec une précision extrême [S [fs-4537064-001], [fs-4537064-002], [fs-4537064-004]].

Tout est fixé au départ : le cap, la durée de l'accélération, les dates de début et de fin du freinage. Le seul réglage libre est le rythme auquel on consomme le carburant [S [t38300570-002], [t38300570-003], [t38300570-004]]. La séquence tient en une phrase : plein gaz, arrêt complet, puis de nouveau plein gaz en sens inverse [S [fs-4537064-006]]. La société du bord doit donc planifier son avenir sur plusieurs siècles, à l'année près [S [t72960090-008], [t17021542-001]]. Chacun connaît d'avance l'année où il faudra inverser la corolle [S [t40103369-001]].

On ne se promène pas dans l'espace. Une arche qui partirait sans destination n'aboutirait nulle part [S [t38300570-001]]. Elle ne pourrait pas non plus chercher en route : un système détecté de près serait déjà derrière elle [S [t7646660-008]]. Il n'existe pas d'étape de service : s'arrêter coûterait tout le carburant du freinage, puis celui d'un nouveau départ [S [t44369131-001]]. Aucun détour ni étape intermédiaire n'est prévu : une base sur un corps lointain ne changerait rien, puisqu'on y resterait dans l'arche [S [fs-309622-007], [fs-309622-008]]. Même un petit corps glacé rencontré sur la trajectoire serait inabordable, faute de pouvoir ralentir [S [t55774363-004]].

### Sans retour

Le demi-tour n'est raisonnable que pendant l'accélération [S [trajet.demi_tour]]. Ensuite il faudrait annuler la vitesse acquise, puis repartir en arrière. Avec le peu de carburant de réserve, le retour prendrait des millénaires [S [fs-3338405-009]]. Reste le cas d'un désastre. L'auteur envisage alors d'embarquer toute la population dans le Moyeu, détaché du corps, pour la ramener vers la Terre ou la mener à destination, selon la phase du voyage. L'idée date de 2006 et revient en 2010 et en 2013 [S [t7722429-008], [fs-3230222-009], [fs-4537064-060]]. Ce secours est décrit dans [Protection et risques](12-protection-et-risques.md).

Aucun de ceux qui partent ne verra la destination, et personne ne reviendra [S [t22424802-005], [t73105002-001]]. Une fois la première génération passée, il est impossible de rentrer sur Terre dans une vie humaine [S [t75583650-011]]. Le voyage vers Epsilon Eridani couvre environ 63 générations, celui vers Proxima 34 [D [trajet.generations], [proxima.generations]].

## Pourquoi si lentement

### Le temps plutôt que l'énergie

L'auteur distingue trois stratégies [S [fs-4542364-010], [fs-4542364-011], [fs-4542364-012]] :

- **S0**, le trajet instantané, dont on ne peut rien dire de sérieux ;
- **S I**, la stratégie courte, dans une vie d'homme ;
- **S II**, la stratégie longue, sur plusieurs générations. C'est celle de l'arche.

Son raisonnement est le suivant. À l'échelle de l'espèce, c'est l'énergie qui manque, pas le temps [S [t8565524-006]]. Or l'énergie du voyage croît comme le carré de la vitesse et ne dépend pas de la distance [S [t47347602-009]]. Aller dix fois moins vite demande cent fois moins d'énergie. Si les voyageurs acceptent de passer leur vie entière à bord, la durée cesse d'être un obstacle, et il ne reste que l'énergie à réunir [S [sn-arche-interstellaire-article-020], [t10312270-014]].

Passé un siècle, la durée ne change plus rien pour l'individu : personne ne connaît à la fois le départ et l'arrivée, que le trajet prenne deux siècles ou dix [S [fs-334323-001], [t10312270-013]]. À l'inverse, vouloir aller vite réserve le voyage à très peu de monde [S [sp-ce164-013]].

La stratégie longue a aussi l'avantage de demander les techniques les plus classiques [S [t10312270-032]], et de ne rien parier sur l'arrivée : on emporte son chez-soi, « comme en camping-car » [S [fs-303200-015]]. « Tout le monde préfère l'option relativiste », écrit l'auteur, qui s'y compte ; mais il la tient pour impossible [S [fs-3009269-007]].

Pour donner l'échelle, l'auteur réduit la Galaxie à un disque de cent mètres. Dix années-lumière y font un centimètre, et l'arche avance d'un millimètre par siècle ; c'était 1,5 mm du temps de ses 4500 km/s [S [t10336504-003], [t10337195-003], [t10336504-002]].

### Ce que coûte la vitesse

Voici l'ordre de grandeur donné par l'auteur pour atteindre Proxima, en supposant que l'accélération et le freinage sont instantanés [S [sn-blog-question-denergie-005]]. L'énergie est comptée par kilogramme de masse utile, freinage compris.

| Vitesse | Durée vers Proxima | Énergie par kilogramme | Source |
|---|---|---|---|
| 1 km/s | 1,2 million d'années | 10⁶ J | [S [t59566708-005], [t59566708-006]] |
| 10 km/s | 120 000 ans | 10⁸ J | [S [t59566708-007], [t59566708-008]] |
| 100 km/s | 12 000 ans | 10¹⁰ J | [S [t59566708-009], [t59566708-010]] |
| 1000 km/s | 1200 ans | 10¹² J | [S [t59566708-011], [t59566708-012]] |
| 3000 km/s, un centième de la lumière | 420 ans | 10¹³ J | [S [t59566708-013], [t59566708-014]] |
| 10 000 km/s | 120 ans | 10¹⁴ J | [S [t59566708-015], [t59566708-016]] |
| 30 000 km/s, un dixième de la lumière | 42 ans | 10¹⁵ J | [S [t59566708-017], [t59566708-018]] |

La fusion ne permet guère de dépasser la dernière ligne [S [yt-cZlJAk8DUvQ-009]]. Il faut encore compter l'énergie perdue à pousser le carburant lui-même : l'auteur multiplie par trois environ [S [sn-blog-question-denergie-033]].

Pour l'arche entière, les moteurs fournissent environ 4×10²⁶ J, soit ce que le Soleil rayonne en une seconde [S [trajet.energie], [t61932983-001]]. Par rapport à l'énergie qui entretient la vie à bord, l'auteur donne deux ordres de grandeur : cent mille fois plus en 2016 et en 2025 [S [t47345234-001], [t73867083-014]], un million de fois en 2013 et de nouveau en 2026 [S [fs-4477172-005], [t75541520-006]]. Ses chiffres de 2025, 4×10²⁶ contre 4×10²¹ J pour un millénaire, donnent cent mille [S [t73867083-014], [t73867083-011]]. Rapporté à un seul kilogramme de masse utile, le besoin équivaut à celui d'une dizaine de fusées Ariane 5 [S [yt-cZlJAk8DUvQ-020], [yt-cZlJAk8DUvQ-021]]. Toute la production mondiale d'énergie d'une année propulserait un vaisseau de 20 000 tonnes à cette vitesse ; toutes les réserves fossiles prouvées, un vaisseau de 1,5 mégatonne [S [yt-cZlJAk8DUvQ-027], [yt-cZlJAk8DUvQ-032]].

### Ce qui limite la durée

Puisque l'énergie d'entretien est négligeable, voyager dix mille ans plutôt que mille ne coûterait presque rien de plus en carburant [S [t47347602-010], [t38976009-025]]. Trois autres raisons bornent la durée :

- **l'eau.** Les parois vivantes en laissent s'échapper un peu. C'est la principale limite technique, qui plaide pour un à deux millénaires, soit une dizaine d'années-lumière [S [t55774363-011], [trajet.duree_max], [trajet.distance_max]] ;
- **l'horizon d'une société.** Un millénaire est la durée des plus vieilles constructions humaines, nations ou empires. Au-delà, ceux qui partent ne peuvent plus se représenter la fin [S [t37816159-004], [yt-cZlJAk8DUvQ-013], [yt-cZlJAk8DUvQ-016]] ;
- **les accidents**, d'autant plus probables que le voyage est long [S [t47347835-005], [t38261426-004]].

Plus loin encore, on sort de tout projet concevable. Gagner les bras extérieurs de la Galaxie prendrait un million d'années [S [t10336504-001]], et une arche isolée serait depuis longtemps desséchée [S [t38976009-026], [t38976009-027]].

En 2023, l'auteur ajoute que la durée n'est « pas précisément bornée » : le frein aux très longs voyages serait surtout politique [S [t69540632-004]].

À la vitesse de l'arche, la relativité ne compte pas. Les horloges de bord prennent moins de deux jours de retard par siècle [D [trajet.facteur_lorentz]].

## Où aller

L'arche ne cherche pas une seconde Terre. L'auteur suppose qu'il n'en existe pas à portée, et l'arche est faite pour s'en passer [S [fs-4542364-013], [t69801797-001]]. La distance est donc le premier critère : chaque année-lumière de plus coûte un siècle, et l'on irait à chaque fois vers l'étoile la plus proche [S [t67014991-001], [t56839105-011]]. Viennent ensuite la présence de glace et de carburant, puis, en dernier, celle d'une planète que l'on pourrait rendre habitable [S [t47347602-004], [t47347602-007]].

Le système visé est reconnu longtemps d'avance par des sondes ; on ne part pas vers l'inconnu, et l'on continue de l'observer pendant tout le trajet [S [t70023496-009], [t40103369-015]]. Au départ, on saurait déjà quelles planètes pourraient être transformées pour l'homme, dans une sphère d'au moins cent années-lumière de diamètre [S [t60793835-002]].

Une arche ne s'arrête pas forcément à son premier port. L'auteur imagine une progression d'étoile en étoile, en gros vers une planète vivante si l'on en trouve une, avec un ravitaillement complet à chaque étape [S [t67014991-005], [t69540632-011], [t69540632-012]]. Il a cherché le chemin optimal, qui minimiserait durée et énergie tout en maximisant l'intérêt des cibles, sans trouver de réponse probante [S [t67014991-004]]. L'espace est si vide qu'aucune étoile n'est croisée en chemin [S [t56839105-012]]. Les critères de choix et les cibles sont détaillés dans [Arrivée](16-arrivee.md).

Deux destinations reviennent dans ses textes :

- **Epsilon Eridani**, à 10,5 années-lumière, est le « cas d'école » de tous ses calculs depuis 2007 [S [trajet.destination], [t10418249-002]]. Le schéma de ses quatre phases, republié en 2026, a été établi pour elle.
- **Proxima**, à 4,25 années-lumière, est la destination qu'il nomme depuis 2019 quand il parle d'un premier voyage [S [proxima.distance], [arrivee.premiere_cible]].

## Le Départ

Partir, c'est allumer les moteurs à pleine puissance [S [depart.definition]]. C'est l'an 0 de la frise.

L'arche part de l'endroit où elle a grandi : au-dessus d'un astéroïde troyen, à la distance de Jupiter [S [depart.lieu]]. Le Soleil est derrière elle, du côté des moteurs [S [sn-arche-interstellaire-article-332]]. L'auteur exclut de partir de la Terre, qui est un « énorme puits gravitationnel » [S [t72947341-001]]. Depuis Jupiter, il faut 18 km/s pour échapper au Soleil, cent fois moins que ce que demande le voyage [S [depart.vitesse_liberation]].

Des siècles passent avant ce jour, le temps que l'arche grandisse et que la glace s'accumule [S [t70023496-006]]. L'auteur ne donne pas de date. Il parle de cinq siècles au mieux, ou d'un millénaire si l'on attend que l'humanité produise assez d'énergie [S [depart.delai]]. Ce sont les descendants des bâtisseurs qui décident, vers la dixième génération ; personne n'est contraint [S [depart.generations], [t7722429-003], [fs-4098537-007]].

Le Départ est un moment solennel, mais il ne change presque rien à la vie à bord : seuls les motoristes ont du travail en plus [S [t70023496-008]]. La poussée est trop faible pour qu'on la sente. L'arche met plus d'un siècle à dépasser le bord intérieur du nuage de Oort [D [trajet.jalons]].

## Le voyage vers Epsilon Eridani

### Une accélération qu'on ne sent pas

L'accélération doit rester indécelable pour le corps humain [S [fs-300727-002], [fs-303200-001]]. Elle est dirigée le long de l'axe, donc parallèle au sol, et s'ajoute à la pesanteur créée par la rotation. Deux raisons la limitent :

- **l'océan.** Il s'incline et s'accumule à un bout. En 2008, avec 25 m d'eau, l'auteur fixe la limite à 2,4 cm/s², l'accélération qui viderait l'un des rivages [S [sp-ci29208-011]] ; en 2012, il dit 2 cm/s² [S [t31336483-006]]. L'arche actuelle reste plus de cinquante fois en dessous, 0,28 mm/s² au plus vers Epsilon Eridani et 0,42 vers Proxima [D [acceleration.acceleration_fin_a1_recalculee], [proxima.acceleration_fin_a1]] ;
- **les moteurs et la structure.** Accélérer comme une fusée, à 1 g, demandait en 2012 cinq mille fois plus de puissance et de moteurs [S [t30934031-009]]. Une forte poussée exige aussi une structure plus lourde [S [sn-arche-interstellaire-article-143]].

L'effet sur l'eau et les plates-formes est décrit dans [Sol et océan](04-sol-et-ocean.md).

### La frise

Durées, distances et vitesses viennent du schéma des quatre configurations, publié en 2015 et redonné sans changement en avril et mai 2026. L'année de début et le vol libre recalculé sont déduits.

| Phase | Années | Durée | Distance | Vitesse | Source |
|---|---|---|---|---|---|
| A1, accélération | 0 à 380 | 380 ans | 0,65 al | 0 à 1380 km/s | [S [acceleration.duree_a1], [acceleration.distance_a1], [acceleration.vitesse_fin_a1]] |
| A2, accélération | 380 à 670 | 290 ans | 2,1 al | 1380 à 3000 km/s | [S [acceleration.duree_a2], [acceleration.distance_a2], [acceleration.vitesse_fin_a1], [trajet.vitesse_pointe]] [D [acceleration.duree]] |
| B, vol libre | 670 à 1090 | 420 ans | 4,2 al | 3000 km/s | [S [vol_libre.duree]] [D [vol_libre.distance_recalculee], [freinage.debut]] |
| A3, freinage | 1090 à 1720 | 630 ans | 3,5 al | 3000 à 0 km/s | [S [freinage.duree], [freinage.distance]] [D [freinage.debut], [trajet.duree]] |

| Phase | Accélération | Masse de l'arche | Part de l'énergie | Part de la glace éjectée | Source |
|---|---|---|---|---|---|
| A1 | 1,8 à 8,9 km/s par an | 400 à 81 Gt | 29 % | 84 % | [S [acceleration.acceleration_depart], [acceleration.part_energie_a1], [bouclier_carburant.part_consommee_a1]] [D [acceleration.acceleration_fin_a1_recalculee], [arche.masse_fin_a1]] |
| A2 | 5,7 km/s par an | 81 à 37 Gt | 22 % | 12 % | [S [acceleration.acceleration_a2], [acceleration.part_energie_a2], [bouclier_carburant.part_consommee_a2]] [D [arche.masse_fin_a1], [arche.masse_vol_libre]] |
| B | nulle | 37 Gt | aucune | aucune | [S [t49828372-034]] [D [arche.masse_vol_libre]] |
| A3 | -3,5 à -6,6 km/s par an | 37 à 20 Gt | 49 % | 5 % | [S [freinage.acceleration_debut], [freinage.acceleration_fin], [freinage.part_energie], [bouclier_carburant.part_consommee_a3]] [D [arche.masse_vol_libre]] |

| Phase | Corolle | Glace |
|---|---|---|
| A1 | en poupe, allumée | complète : elle s'engage dans le creux avant du corps et dépasse largement devant [S [bouclier_carburant.longueur_exterieure]] |
| A2 | en poupe, allumée | un disque épais devant le corps [D [bouclier_carburant.epaisseur_a2]] |
| B | en poupe, éteinte | un disque très mince [D [bouclier_carburant.epaisseur_vol_libre]] |
| A3 | en proue, allumée vers l'avant [S [t74556255-059], [t74556255-060]] | un disque très mince, passé en poupe, qui finit de disparaître [S [bouclier_carburant.position_freinage]] |

![L'arche dans les quatre phases du voyage](schemas/configurations.svg)

*Schéma du projet, tracé depuis les paramètres. L'arche avance toujours vers la droite. La corolle est en rouge quand elle est allumée, en gris quand elle est éteinte ; la glace est en bleu.*

### A1 : arracher la montagne de glace

La première phase est la plus lente. Les moteurs éjectent 27 tonnes de matière par seconde, presque uniquement de l'eau, à une vitesse constante [S [moteur.debit_a1], [fs-5731383-010]]. La poussée ne varie pas : l'arche n'a pas de manette des gaz, elle est à l'arrêt ou à pleine puissance [S [moteur.regulation]]. Mais sa masse est divisée par cinq, donc l'accélération est multipliée par cinq.

Au bout de cent ans, l'arche ne va encore qu'à 200 km/s ; elle est à moins d'un mois-lumière du Soleil. Elle quitte le Système solaire bien protégée, sa glace devant elle [D [trajet.courbe]] [S [t74556255-010]].

### A2 : l'éjection suit la vitesse

À 1380 km/s, le réglage change [S [acceleration.vitesse_fin_a1]]. La vitesse d'éjection devient égale à celle de l'arche, et augmente avec elle [S [fs-5731383-011]]. Vue du point de départ, la matière éjectée reste alors sur place : toute l'énergie du jet est passée dans le vaisseau [S [pdf-t43183187-01-016]]. L'accélération est constante, ce que l'auteur a découvert avec plaisir en refaisant son calcul [S [t41164376-001]].

![Le jet comparé à la vitesse de l'arche](schemas/jet_et_vitesse.svg)

*Schéma du projet, tracé depuis les paramètres. Dans chaque colonne, la longueur des flèches suit la vitesse. La dernière colonne additionne les deux premières : elle montre ce que devient la matière éjectée.*

### B : quatre siècles moteurs éteints

L'arche file sur sa lancée. Elle serait sans doute l'objet macroscopique le plus rapide de la Galaxie [S [fs-4537064-003]]. Seules de petites poussées corrigent la trajectoire [S [vol_libre.corrections]]. La corolle a plus de trois siècles pour refroidir [S [t49830828-018]]. Les moteurs doivent pourtant pouvoir redémarrer à tout moment, pour éviter un obstacle [S [fs-4537064-028]] : voir [Protection et risques](12-protection-et-risques.md).

### Le passage de la corolle à la proue

L'arche ne se retourne pas pour freiner : c'est un énorme gyroscope, et il y a des gens à l'intérieur [S [t49830828-004]]. C'est la corolle qui change de bout, tandis que la glace restante passe à l'arrière, bloc par bloc [S [t49830828-006], [t49830828-008]]. L'auteur imagine une manœuvre de quelques mois, avec 10 000 personnes à l'œuvre [S [t49830828-012], [t49830828-013]]. La frise la place dans la dernière année du vol libre, moteurs éteints, ce que l'auteur ne précise pas [E [mission-q05]]. Les gestes sont décrits dans [Corolle, mât et palier](09-corolle-mat-et-palier.md).

### A3 : six siècles de freinage

Le freinage prend à lui seul la moitié de l'énergie. Le jet et la vitesse vont dans le même sens, vers l'étoile : l'astuce de la phase A2 ne marche plus [S [pdf-t43183187-01-020]]. Il faut éjecter peu de matière, très vite.

L'arche aborde cette phase à pleine vitesse, sans glace devant elle, alors qu'elle va traverser le nuage de comètes de l'étoile. L'auteur le relève lui-même : « ce n'est pas très cohérent » [S [t74556255-009], [t74556255-011]]. Vue depuis le système d'arrivée, elle serait un point pulsant très brillant, visible pendant plus de six siècles, jusque dans les rayons X [S [t75519231-003], [t75519231-004]].

L'arche s'arrête quand la glace est épuisée [S [fs-5731383-013]]. Elle se trouve alors à vitesse nulle, « au milieu de nulle part » [S [t17418530-005]] ; la suite est racontée dans [Arrivée](16-arrivee.md).

### Points de contrôle

Ce tableau est calculé par le projet avec les lois données plus bas. Il sert à vérifier l'application [D [trajet.courbe]].

| Année | Vitesse (km/s) | Distance au Soleil (al) | Masse (Gt) | Source |
|---|---|---|---|---|
| 100 | 204 | 0,03 | 316 | [D [trajet.courbe]] |
| 200 | 471 | 0,14 | 232 | [D [trajet.courbe]] |
| 300 | 859 | 0,36 | 149 | [D [trajet.courbe]] |
| 380 | 1380 | 0,65 | 81 | [D [trajet.courbe]] |
| 500 | 2050 | 1,34 | 55 | [D [trajet.courbe]] |
| 670 | 3000 | 2,77 | 37 | [D [trajet.courbe]] |
| 1000 | 3000 | 6,07 | 37 | [D [trajet.courbe]] |
| 1200 | 2594 | 8,00 | 34 | [D [trajet.courbe]] |
| 1400 | 1754 | 9,46 | 29 | [D [trajet.courbe]] |
| 1600 | 735 | 10,30 | 23 | [D [trajet.courbe]] |
| 1720 | 0 | 10,45 | 20 | [D [trajet.courbe]] |

Quelques jalons, calculés de la même façon [D [trajet.jalons]] :

- an 18, 65 unités astronomiques (UA, la distance de la Terre au Soleil) : la ceinture de Kuiper  [D [trajet.jalons]];
- an 24, 115 UA : la limite de l'héliosphère, la bulle soufflée par le Soleil  [D [trajet.jalons]];
- an 120, 3000 UA : le bord intérieur du nuage de Oort, à 250 km/s  [D [trajet.jalons]];
- an 447, une année-lumière : la limite extérieure de ce nuage, réservoir de comètes  [D [trajet.jalons]];
- an 915 : la mi-parcours  [D [trajet.jalons]];
- an 1399 : il reste une année-lumière, à 1760 km/s [D [trajet.jalons]].

L'arche passe 45 % du temps, pour 19 % de la distance, à moins d'une année-lumière de l'une des deux étoiles [D [trajet.jalons]]. L'auteur, qui prête à chacune un nuage de Oort, comptait que près de 20 % du trajet s'y déroule [S [fs-4537064-013]].

## Le voyage vers Proxima

### Ce que dit l'auteur

En 2019, l'auteur constate que son profil ne convient pas à Proxima. L'accélération et le freinage prendraient à eux seuls plus de place qu'il n'y en a : l'arche dépasserait l'étoile de deux années-lumière [S [t56998013-002], [t56998013-003]]. Il adapte les chiffres par une règle de trois : 980 ans, une pointe limitée à 2200 km/s, et aucun vol libre [S [proxima_auteur.duree], [proxima_auteur.vitesse_pointe], [t56998013-014]]. Garder quatre phases demanderait des moteurs plus puissants, ce qui ne lui paraît pas raisonnable [S [t56998013-017]].

### Le recalcul du projet

La règle de trois donne une durée plausible, mais des distances qui ne vont pas avec les vitesses. Le projet a donc refait le calcul, avec une hypothèse simple : **la même arche, la même puissance et les mêmes lois dans chaque phase** que vers Epsilon Eridani.

Quand on réduit toutes les vitesses dans un même rapport, y compris celle du jet, les masses ne changent pas, les durées motrices suivent le carré de ce rapport et les distances son cube [D [proxima.echelle]]. Il reste à choisir ce rapport, et c'est là que le projet s'écarte de l'auteur.

Chez l'auteur, la phase B disparaît : l'arche accélère, puis freine aussitôt. Le recalcul de ce voyage-là donne 1005 ans et une pointe à 2640 km/s, à 3 % près la durée de l'auteur [D [proxima_continu.duree], [proxima_continu.vitesse_pointe]]. Mais viser moins vite et couper les moteurs un temps est plus court. **Le responsable du projet a retenu ce voyage avec un vol libre, en quatre phases comme vers Epsilon Eridani. C'est un choix du projet, pas une déclaration de l'auteur** [E [proxima.choix_vol_libre]]. La durée du vol libre est celle qui rend le voyage le plus court possible ; tout le reste s'en déduit.

| Phase | Années | Durée | Distance | Vitesse | Source |
|---|---|---|---|---|---|
| A1, accélération | 0 à 176 | 176 ans | 0,20 al | 0 à 938 km/s | [D [proxima.duree_a1], [proxima.distance_a1], [proxima.vitesse_fin_a1]] |
| A2, accélération | 176 à 310 | 134 ans | 0,66 al | 938 à 2040 km/s | [D [proxima.duree_a1], [proxima.duree_acceleration], [proxima.duree_a2], [proxima.distance_a2], [proxima.vitesse_fin_a1], [proxima.vitesse_pointe]] |
| B, vol libre | 310 à 646 | 336 ans | 2,29 al | 2040 km/s | [D [proxima.duree_acceleration], [proxima.debut_freinage], [proxima.duree_b], [proxima.distance_b], [proxima.vitesse_pointe]] |
| A3, freinage | 646 à 937 | 291 ans | 1,10 al | 2040 à 0 km/s | [D [proxima.debut_freinage], [proxima.duree], [proxima.duree_a3], [proxima.distance_a3], [proxima.vitesse_pointe]] |

| Phase | Accélération | Masse de l'arche | Vitesse du jet | Débit | Poussée | Source |
|---|---|---|---|---|---|---|
| A1 | 2,68 à 13,1 km/s par an | 400 à 81 Gt | 590 km/s | 57,5 t/s | 3,46 Mt | [D [proxima.acceleration_depart], [proxima.acceleration_fin_a1], [proxima.masse_depart], [proxima.masse_fin_a1], [proxima.ejection_a1], [proxima.debit_a1], [proxima.poussee_a1]] |
| A2 | 8,3 km/s par an | 81 à 37 Gt | 938 à 2040 km/s | 22,7 à 4,8 t/s | 2,17 à 1,00 Mt | [D [proxima.acceleration_a2], [proxima.masse_fin_a1], [proxima.masse_freinage]] |
| B | nulle | 37 Gt | | | | [D [proxima.masse_freinage]] |
| A3 | -5,2 à -9,7 km/s par an | 37 à 20 Gt | 3264 km/s | 1,88 t/s | 0,625 Mt | [D [proxima.acceleration_debut_a3], [proxima.acceleration_fin_a3], [proxima.masse_freinage], [proxima.masse_finale], [proxima.ejection_a3], [proxima.debit_a3], [proxima.poussee_a3]] |

![Distance parcourue dans chaque phase](schemas/trajet.svg)

*Schéma du projet, tracé depuis les paramètres. Les deux voyages sont à la même échelle : en rouge et en orange l'accélération, en bleu le vol libre, en rouge sombre le freinage. L'unité est l'année-lumière (al).*

Une intégration pas à pas, menée à part sans employer de rapport d'échelle, retrouve la durée à moins de deux ans près et la distance à 0,2 % près, avec une arche à 20 Gt à l'arrivée [D [proxima.duree], [proxima.distance_b], [proxima.masse_finale]].

### Autant de glace, moins d'énergie

L'arche part avec les mêmes 380 Gt de glace, bien qu'elle aille moins vite [D [proxima.masse_glace_depart]]. Ce n'est pas une contradiction. La glace n'est presque que de l'eau, et cette eau sert à ralentir le jet. Avec autant d'eau et une arche plus lente, on ralentit le jet dans la même proportion, et il emporte moins d'énergie.

L'énergie suit donc le carré de la vitesse. À puissance égale, elle se lit dans la durée d'allumage : les moteurs ne tournent que 601 ans. Ils fournissent 1,9×10²⁶ J, moins de la moitié du voyage vers Epsilon Eridani, et 40 % de moins que sans vol libre [D [proxima.duree_propulsee], [proxima.energie], [proxima_continu.energie]].

On pourrait aussi garder le jet du premier voyage et n'emporter que 202 Gt de glace. Les moteurs dépenseraient alors 10 % de plus, pour 972 ans de trajet [D [proxima.masse_glace_depart]].

Ce réglage a une contrepartie : en A1, la poussée dépasse de 47 % celle du voyage vers Epsilon Eridani [D [proxima.poussee_a1]]. Le mât la supporterait : chaque tube porterait 2,8 GN pour 4,7 avant de flamber, une marge de 1,7 au lieu de 2,4 [D [mat.poussee_par_poutre_proxima], [mat.resistance_poutre]]. Les haubans de la corolle devraient passer de 2,6 à 3,2 m de diamètre [D [cables.haubans_corolle_diametre_proxima]].

### Comparaison avec l'auteur

Les chiffres de l'auteur sont conservés. Ils se comparent au calcul sans vol libre, qui suit la même hypothèse que lui.

| | Auteur (2019), sans vol libre | Recalcul sans vol libre | Voyage montré, avec vol libre | Source |
|---|---|---|---|---|
| Durée totale | 980 ans | 1005 ans | 937 ans | [S [proxima_auteur.duree]] [D [proxima_continu.duree], [proxima.duree]] |
| Vitesse de pointe | 2200 km/s | 2640 km/s | 2040 km/s | [S [proxima_auteur.vitesse_pointe]] [D [proxima_continu.vitesse_pointe], [proxima.vitesse_pointe]] |
| A1 | 380 ans, 0,65 al | 294 ans, 0,44 al | 176 ans, 0,20 al | [S [proxima_auteur.duree_a1], [proxima_auteur.distance_a1]] [D [proxima_continu.duree], [proxima.duree_a1], [proxima.distance_a1]] |
| A2 | 150 ans, 1,10 al | 224 ans, 1,43 al | 134 ans, 0,66 al | [S [proxima_auteur.duree_a2], [proxima_auteur.distance_a2]] [D [proxima_continu.duree], [proxima.duree_a2], [proxima.distance_a2]] |
| B | aucune | aucune | 336 ans, 2,29 al | [S [t56998013-014]] [D [proxima.duree_b], [proxima.distance_b]] |
| A3 | 450 ans, 2,50 al | 487 ans, 2,38 al | 291 ans, 1,10 al | [S [proxima_auteur.duree_a3], [proxima_auteur.distance_a3]] [D [proxima_continu.duree], [proxima.duree_a3], [proxima.distance_a3]] |

Dans tous les cas, la conclusion de l'auteur tient : avec ces moteurs, l'arche n'atteint pas le centième de la vitesse de la lumière en allant vers Proxima [S [t69207882-002]].

### Ce que ce voyage a de particulier

- **Tout va plus vite au début.** L'accélération est une fois et demie plus forte que vers Epsilon Eridani, puisque la poussée est plus grande. Elle atteint 0,42 mm/s² à la fin de A1, la plus forte des deux voyages [D [proxima.acceleration_fin_a1]]. Personne ne la sent davantage.
- **La corolle change de bout** dans la dernière année du vol libre, vers l'an 645, comme dans l'autre voyage [D [proxima.debut_freinage]]. Elle a eu plus de trois siècles pour refroidir [D [proxima.duree_b]].
- **On ne quitte guère les nuages de comètes.** L'arche passe 65 % du temps à moins d'une année-lumière du Soleil ou de Proxima [D [proxima.jalons]]. L'auteur l'avait remarqué : on sort d'un nuage pour tomber dans l'autre [S [t56840491-001]].
- **Le trajet des messages reste court** : quatre ans et trois mois au plus, contre dix ans et demi vers Epsilon Eridani [S [proxima.distance]] [D [communications.delai_aller]].

| Année | Vitesse (km/s) | Distance au Soleil (al) | Masse (Gt) | Source |
|---|---|---|---|---|
| 100 | 358 | 0,05 | 218 | [D [proxima.courbe]] |
| 176 | 938 | 0,20 | 81 | [D [proxima.courbe]] |
| 200 | 1144 | 0,29 | 67 | [D [proxima.courbe]] |
| 310 | 2040 | 0,88 | 37 | [D [proxima.courbe]] |
| 500 | 2040 | 2,17 | 37 | [D [proxima.courbe]] |
| 646 | 2040 | 3,16 | 37 | [D [proxima.courbe]] |
| 700 | 1734 | 3,50 | 34 | [D [proxima.courbe]] |
| 800 | 1110 | 3,98 | 28 | [D [proxima.courbe]] |
| 900 | 338 | 4,23 | 22 | [D [proxima.courbe]] |
| 937 | 0 | 4,25 | 20 | [D [proxima.courbe]] |

Jalons du voyage [D [proxima.jalons]] :

- an 15, 65 UA : la ceinture de Kuiper [D [proxima.jalons]] ;
- an 20, 115 UA : la limite de l'héliosphère [D [proxima.jalons]] ;
- an 95, 3000 UA : le bord intérieur du nuage de Oort, à 330 km/s [D [proxima.jalons]] ;
- an 328, une année-lumière du Soleil [D [proxima.jalons]] ;
- an 493 : la mi-parcours, moteurs éteints [D [proxima.jalons]] ;
- an 659 : il reste une année-lumière [D [proxima.jalons]].

## Le ciel pendant le voyage

L'auteur ne décrit pas ce ciel. Ce qui suit est un calcul du projet, fait avec des données d'astronomie courantes qui ne viennent pas de lui [D [ciel.etoiles]].

### D'où on le voit

Pas du sol : la coque n'a pas de hublot [S [paroi.hublots]]. On voit les étoiles du dehors, depuis une navette ou par les [télescopes de la proue](18-liaisons-et-vaisseaux-annexes.md), et c'est ainsi que l'application les montre [E [ciel.point_de_vue]]. Il faut aussi que le jet ne gêne pas. Il part du côté du Soleil pendant l'accélération, et du côté de l'étoile visée pendant le freinage [S [moteur.direction_jet]]. Le vol libre est donc le meilleur moment pour voir les deux.

### L'éclat du Soleil et de l'étoile visée

Les astronomes mesurent l'éclat par la magnitude : plus le nombre est petit, plus l'astre brille. Sirius, l'étoile la plus brillante de notre nuit, est à -1,5 ; l'œil nu s'arrête vers 6 [D [ciel.etoiles], [ciel.eri_eclats]].

**Vers Epsilon Eridani**

| Année | Distance au Soleil | Soleil | Epsilon Eridani | Sirius | Source |
|---|---|---|---|---|---|
| 120, bord intérieur du nuage de Oort | 0,05 al | -9,3 | 3,7 | -1,5 | [D [ciel.eri_eclats]] |
| 380, début de A2 | 0,65 al | -3,7 | 3,6 | -1,6 | [D [ciel.eri_eclats]] |
| 535 | 1,6 al | -1,7 | 3,4 | -1,7 | [D [ciel.eri_eclats]] |
| 670, début du vol libre | 2,8 al | -0,5 | 3,1 | -1,9 | [D [ciel.eri_eclats]] |
| 915, mi-parcours | 5,25 al | 0,9 | 2,2 | -2,1 | [D [ciel.eri_eclats]] |
| 1090, début du freinage | 7,0 al | 1,5 | 1,3 | -2,1 | [D [ciel.eri_eclats]] |
| 1300 | 8,8 al | 2,0 | -0,3 | -1,9 | [D [ciel.eri_eclats]] |
| 1430 | 9,7 al | 2,2 | -1,8 | -1,8 | [D [ciel.eri_eclats]] |
| 1600 | 10,35 al | 2,3 | -5,5 | -1,7 | [D [ciel.eri_eclats]] |
| 1700 | 10,5 al | 2,4 | -13,2 | -1,7 | [D [ciel.eri_eclats]] |

![Éclat du Soleil et de l'étoile visée pendant les deux voyages](schemas/eclats_ciel.svg)

*Schéma du projet, tracé depuis les paramètres. Les points noirs marquent les années où l'ordre des astres change dans le ciel de l'arche. À droite, le voyage vers Proxima, dont le tableau vient ensuite.*

Le Soleil reste l'étoile la plus brillante pendant plus de cinq siècles. Sirius le dépasse vers l'an 535 [D [ciel.eri_soleil_depasse]]. Epsilon Eridani, elle, change à peine pendant la première moitié du voyage. Elle égale le Soleil peu avant le freinage et ne domine le ciel que vers l'an 1430, trois siècles avant l'arrivée [D [ciel.eri_dominante]].

**Vers Proxima**

| Année | Distance au Soleil | Soleil | Proxima | Alpha du Centaure | Source |
|---|---|---|---|---|---|
| 95, bord intérieur du nuage de Oort | 0,05 al | -9,3 | 11,1 | -0,3 | [D [ciel.proxima_eclats]] |
| 176, début de A2 | 0,2 al | -6,2 | 11,0 | -0,4 | [D [ciel.proxima_eclats]] |
| 310, début du vol libre | 0,9 al | -3,0 | 10,6 | -0,8 | [D [ciel.proxima_eclats]] |
| 449 | 1,8 al | -1,4 | 9,9 | -1,4 | [D [ciel.proxima_eclats]] |
| 493, mi-parcours | 2,1 al | -1,1 | 9,6 | -1,7 | [D [ciel.proxima_eclats]] |
| 646, début du freinage | 3,15 al | -0,2 | 8,2 | -3,1 | [D [ciel.proxima_eclats]] |
| 768 | 3,85 al | 0,2 | 6,0 | -4,9 | [D [ciel.proxima_eclats]] |
| 893 | 4,2 al | 0,4 | 0,4 | -6,9 | [D [ciel.proxima_eclats]] |
| 929 | 4,245 al | 0,4 | -7,0 | -7,1 | [D [ciel.proxima_eclats]] |

Pendant presque tout ce trajet, on ne voit pas où l'on va. Proxima est une naine rouge si faible qu'elle ne devient visible à l'œil nu que vers l'an 768 [D [ciel.proxima_oeil_nu]]. Ce sont ses deux voisines, les étoiles d'Alpha du Centaure, qui signalent la direction. Elles prennent la première place au Soleil vers l'an 449 et la gardent presque jusqu'au bout [D [ciel.proxima_soleil_depasse]]. Proxima ne les dépasse que huit ans avant l'arrivée, vers l'an 929 [D [ciel.proxima_dominante]].

### À l'arrivée

| | Epsilon Eridani | Proxima |
|---|---|---|
| Largeur apparente de l'étoile | 0,39° à 1 UA, les trois quarts du Soleil vu de la Terre [D [ciel.eri_diametre]] | 1,7° à la distance de sa planète b, trois fois le Soleil vu de la Terre [D [ciel.proxima_diametre]] |
| Quand l'étoile devient un disque à l'œil nu | à moins de 24 UA, dans les six dernières années [D [ciel.eri_diametre]] | à moins de 5 UA, dans les deux ou trois dernières années [D [ciel.proxima_diametre]] |
| Le Soleil | étoile ordinaire, magnitude 2,4, dans le Serpent [D [ciel.eri_soleil_arrivee]] | étoile brillante, magnitude 0,4, dans Cassiopée [D [ciel.proxima_soleil_arrivee]] |

L'endroit où l'arche s'arrête n'est pas connu : les distances choisies ici servent d'exemple [E [arrivee-q01]].

### Ce qui change et ce qui ne change pas

- **Les constellations lointaines restent les mêmes.** Les étoiles brillantes d'Orion, comme Bételgeuse et Rigel, bougent de moins d'un degré [D [ciel.constellations]].
- **Les étoiles proches changent de place.** Vu d'Epsilon Eridani, Sirius s'est déplacé de 79°, Procyon de 54°, Véga de 14°. Vers Proxima, Alpha du Centaure se déplace de 58° et Sirius de 27°. La Grande Ourse se déforme un peu, de 7° au plus [D [ciel.constellations]].
- **La vitesse ne se voit pas.** Elle décale les étoiles vers l'avant de 0,57° au plus [D [ciel.aberration_max]] et leurs couleurs de 1 %, ce que l'œil ne perçoit pas [D [ciel.doppler_max]]. L'auteur parle d'un « fort effet Doppler » et d'une forte aberration [S [fs-3927578-015]] : c'est vrai pour des instruments, qui en tirent la vitesse de l'arche.

## Comment le profil est optimisé

### Le problème

Une fusée avance en jetant de la matière derrière elle. Si le jet est très rapide, presque toute l'énergie part avec lui et le vaisseau n'en garde qu'une petite part. S'il est lent, il faut jeter beaucoup de matière, donc en emporter beaucoup. L'auteur cherche le partage qui dépense le moins d'énergie, en ne comptant que celle qui sert à la masse utile, une fois les réservoirs à sec [S [t41276222-001], [t41281766-001]].

L'idéal serait un jet toujours égal à la vitesse du vaisseau. Mais au départ, la vitesse est nulle : il faudrait une quantité infinie de matière [S [pdf-t43183187-01-017]]. D'où le compromis en deux étages, réglé par un nombre appelé r, la part de la vitesse de pointe déjà atteinte quand on passe de A1 à A2 [S [pdf-t43183187-01-018], [pdf-t43183187-01-019]].

### Le réglage choisi

| r | Masse de départ rapportée à la masse finale | Énergie dépensée, en multiples de l'énergie utile | Source |
|---|---|---|---|
| 0,1 | 95,4 | 2,09 | [S [pdf-t43183187-01-029], [pdf-t43183187-01-030]] |
| 0,25 | 37,5 | 2,17 | [S [pdf-t43183187-01-031], [pdf-t43183187-01-032]] |
| 0,5 | 18,3 | 2,30 | [S [pdf-t43183187-01-033], [pdf-t43183187-01-034]] |
| 0,75 | 11,9 | 2,42 | [S [pdf-t43183187-01-035], [pdf-t43183187-01-036]] |
| 1 | 8,9 | 2,54 | [S [pdf-t43183187-01-037], [pdf-t43183187-01-025]] |

L'auteur retient r voisin de 0,5 ; ses chiffres donnent 0,46 [D [trajet.rapport_vitesse_a1]]. L'arche part alors vingt fois plus lourde qu'elle n'arrive, avec un rendement de 0,44 et une économie d'énergie de 10 % par rapport au réglage le plus simple [S [arche.masse_rapport], [trajet.rendement_propulsif], [fusion.economie_energie]]. Comme cette masse en plus n'est que de l'eau, l'accumuler ne serait pas excessivement coûteux [S [t73867083-019]].

La vitesse du jet se règle ensuite en proportion : 0,6275 fois la vitesse de fin de phase en A1, environ 1,6 fois la vitesse de pointe au freinage [S [pdf-t43183187-01-027], [pdf-t43183187-01-049]]. Ce sont ces rapports que le projet conserve vers Proxima. Une planche de l'exposé dit que le rendement augmente avec r ; les nombres qui l'accompagnent montrent l'inverse [S [pdf-t43183187-01-024], [pdf-t43183187-01-025]].

Avant 2014, l'auteur cherchait un autre équilibre, entre la masse à réunir et la durée. Son abaque de 2007 montre la durée tomber de dix à cinq siècles quand le carburant passe de 15 à 40 Gt [S [sp-article-fr-139]]. Une étude de 2006 trouvait même que, pour une cible à dix années-lumière, le mieux serait une arche bien plus légère et plus rapide : 7 Gt avec son carburant, à 0,08 fois la vitesse de la lumière [S [cs-21172-026], [cs-21172-027]]. Elle ajoutait que « plus c'est loin, plus la stratégie lente s'impose » [S [cs-21172-031]]. L'arche légère est restée à l'état de calcul.

Reste le vol libre. À vitesse de pointe égale, plus on passe de temps moteurs éteints à cette vitesse, plus on va loin dans le même temps [S [pdf-t43183187-01-022]]. C'est ce principe que le projet applique vers Proxima. Ce qui limite l'accélération est la puissance, déjà énorme, et la chaleur à évacuer. C'est pourquoi l'auteur a choisi en 2015 de l'étaler au maximum [S [t41167732-001]]. Jusqu'où préférer le temps ou l'énergie reste pour lui une question sans réponse [S [fs-5166290-012]].

### Les lois du mouvement

Pour une phase à jet constant, l'auteur donne les formules de la fusée [S [acceleration.loi_a1]], où `m` est la masse au début de la phase, `q` le débit, `u` la vitesse du jet et `t` le temps :

```
a = u q / (m - q t)
v = u ln( m / (m - q t) )
x = u t [1 + ln( m / (m - q t) )] - (u m / q) ln( m / (m - q t) )
```

Elles valent telles quelles pour A1. Pour A3, `v` se retranche de la vitesse de pointe. En A2, l'accélération est constante et la masse diminue comme l'inverse de la vitesse [S [t41164376-001]].

## Freiner autrement

L'arche n'a pas d'autre moyen de s'arrêter que ses moteurs [S [t17418530-004]]. L'auteur a examiné et écarté :

- **la gravité de l'étoile**, qui l'attire et l'accélère au lieu de la ralentir : 0,9 % de vitesse en plus à annuler [S [sp-ce166-001], [sp-ce166-005]] ;
- **la fronde gravitationnelle** autour d'une planète, mille fois trop faible [S [t17418530-002], [t17418530-003]] ;
- **le choc avec de petits corps**, exclu pour une structure creuse et habitée, et impossible à organiser [S [fs-309622-002], [fs-309622-004]] ;
- **une voile magnétique** gonflée par le vent de l'étoile, bien trop lourde [S [fs-309622-001]] ;
- **un ravitaillement en route** : il devrait déjà voler à la vitesse de l'arche, soit 10 TJ d'énergie par kilogramme [S [t30829547-002], [t30829547-003]].

La voile poussée par la lumière a été étudiée en 2006 : voir [Variantes étudiées](19-variantes-etudiees.md). L'idée la plus récente concerne un groupe d'arches : on en abandonnerait une partie avant de freiner, pour concentrer le carburant sur les autres [S [t74556255-008]]. Elle est décrite dans [Liaisons et vaisseaux annexes](18-liaisons-et-vaisseaux-annexes.md).

L'auteur en donne la formule en avril 2026 [S [t74556255-014]] :

```
M0/M = [1 + N/n (exp(v/u) - 1)] exp(v/u)
```

N est le nombre d'arches au départ et n le facteur de réduction : il en reste N/n pour freiner, sept dans son exemple. La vitesse de pointe est v, celle du jet u. Pour une seule arche, on retrouve la règle ordinaire, exp(2v/u), comme il le dit [S [t74556255-014]].

Pour un groupe, l'écriture pose une difficulté. Sept arches qui freineraient toutes devraient avoir chacune le rapport d'une arche seule ; la formule donne plus. Et si le nombre final reste à sept, elle ne change plus avec n, alors que l'auteur annonce une baisse. Le bilan refait par le projet donne 1/n à la place de N/n, si l'on compte la masse par arche partie. Le message ne définit pas M : l'auteur l'entend peut-être autrement. Le principe reste valable : moins il y a d'arches à freiner, moins il faut de carburant au départ [D [mission-c18]].

Au départ, le même raisonnement écarte l'aide des planètes : une dizaine de kilomètres par seconde au mieux, à peine quelques millièmes de la vitesse visée [S [t10278376-002], [sp-1327-009]]. Tirer parti de la rotation de la Galaxie, ou d'une orbite de transfert classique, n'a pas de sens sur de telles distances : le transfert durerait environ 130 millions d'années [S [t10345642-001], [t10332420-002], [t10332420-005]].

## Tenir le cap

Viser une étoile est un problème de précision, pas de principe. Vue du départ, la cible n'a que quelques microsecondes d'angle [S [sp-914-002]]. On ne vise pas où elle est, mais où elle sera : son mouvement est stable à l'échelle du millénaire et se calcule [S [sp-c38396-002], [sp-c38396-003]]. L'erreur commise en négligeant sa vitesse, 15 km/s pour Epsilon Eridani, est d'un demi pour cent de la vitesse de l'arche [S [fs-5166290-003]].

En route, l'arche mesure sa position et sa vitesse par rapport aux étoiles proches, et par rapport au rayonnement qui baigne tout l'Univers, qui sert de repère absolu [S [fs-3927578-012], [fs-3927578-016]]. Elle peut toujours corriger sa dérive [S [fs-3927662-008]]. Une seule journée de voyage à pleine vitesse suffit à voir bouger les étoiles proches [S [fs-3927578-014]]. L'arche parcourait environ 1000 UA par an dans l'ancien profil, à 4500 km/s [S [sn-trajet-de-l-arche-083]] ; à 3000 km/s, c'est un tiers de moins [S [trajet.vitesse_pointe]].

L'arche change de trajectoire « en crabe » : elle incline la poussée et se décale sans tourner [S [t8790495-002], [pilotage.changement_cap]]. Ces manœuvres sont traitées avec le pilotage, dans [Liaisons et vaisseaux annexes](18-liaisons-et-vaisseaux-annexes.md).

## Écarts et corrections

Le schéma de l'auteur est cohérent : en repartant des masses et de la puissance, on retrouve ses durées, ses vitesses et ses distances à moins de 5 % près. Deux nombres font exception.

- **La distance du vol libre.** Le schéma écrit 4,0 années-lumière ; 420 ans à 3000 km/s en font 4,2. Avec cette valeur, le total retombe sur les 10,5 années-lumière d'Epsilon Eridani, à peu de chose près [S [vol_libre.distance], [vol_libre.duree]] [D [vol_libre.distance_recalculee]].
- **L'accélération à la fin de A1.** Le schéma écrit 2,3 km/s par an. Passer de 0 à 1380 km/s en 380 ans en demande déjà 3,6 en moyenne, et la poussée divisée par la masse donne 8,9 à la fin. La courbe de vitesse publiée par l'auteur est d'accord avec ce second chiffre [S [pdf-t43183187-01-053]]. C'est donc à la fin de A1, et non du freinage comme il l'écrit, que l'accélération est la plus forte [S [acceleration.acceleration_fin_a1], [fs-5731383-009], [acceleration.duree_a1]] [D [acceleration.acceleration_fin_a1_recalculee], [mission-c05]].

![Gain de vitesse par an pendant la phase A1](schemas/acceleration_a1.svg)

*Schéma du projet, tracé depuis les paramètres. La courbe est celle que donnent la poussée et les masses. Les deux traits pointillés sont la valeur écrite par l'auteur et la moyenne nécessaire pour atteindre la vitesse de fin de phase.*

Cette plus forte accélération, 0,28 mm/s², reste imperceptible : trente millionièmes de la pesanteur [D [acceleration.acceleration_fin_a1_recalculee]]. Une phrase de 2025 parle de « quelques mm/s² en fin de trajet » ; c'est l'ordre de grandeur des profils d'avant 2015 [S [t73105002-013]] [D [mission-c16]].

L'auteur conseille aussi de lancer des sondes vers les étoiles suivantes cinquante ans avant l'arrivée, avant de freiner, pour profiter de la vitesse de l'arche. Avec un freinage de 630 ans, il faut le faire bien plus tôt, avant l'an 1090 [S [t38300570-008], [t38300570-013], [freinage.duree]] [D [freinage.debut]].

## Historique

| Date | Profil | Source |
|---|---|---|
| 2005-07 | deux moitiés symétriques, accélération puis freinage ; un dixième de la vitesse de la lumière ; 100 al ; deux millénaires | [S [fs-303200-004], [fs-303200-005], [fs-303200-008], [fs-303324-002]] |
| 2005-09 à 2005-11 | un centième de la vitesse de la lumière, pour diviser le carburant par dix ; 10 à 100 al ; 2000 à 3000 ans | [S [fs-358425-002], [fs-358425-006], [fs-415137-003], [fs-415137-004]] |
| 2006-02 | premier message du fil : 4000 ou 4500 km/s ; 670 ans de moteurs, 330 de vol libre, 1000 ans pour 10 al | [S [t7640805-051], [t7640805-058], [t7640805-059], [t7640805-060], [t7640805-061]] |
| 2006-06 | moteurs beaucoup plus forts, 7 mm/s² ; 20 à 30 ans d'accélération, autant de freinage ; un an pour la montée en régime | [S [fs-895534-012], [fs-671026-010], [fs-671026-011], [fs-671026-001]] |
| 2007-01 | Epsilon Eridani devient le cas d'école ; 740 ans | [S [t10418249-002], [t10418249-009]] |
| 2006-07 à 2007-10 | pour comparaison, Alpha du Centaure en 300 à 350 ans | [S [t8867359-002], [sp-c19774-024]] |
| 2008-11 | profil calculé à poussée constante, stable jusqu'en 2013 (tableau suivant) | [S [t16747939-001], [t16747939-019]] |
| 2012-08 | jet dilué par l'eau : l'arche passe à 100 Gt au départ, l'accélération à 1,8 mm/s² au départ, puis 9 mm/s² à la fin du freinage | [S [t31320566-047], [t31322528-011], [t40113687-008]] |
| 2014-07 | retour au centième de la vitesse de la lumière | [S [t38976009-020]] |
| 2015-02 | accélération étalée sur des siècles | [S [t41167732-001]] |
| 2015-09 | profil actuel, présenté au Starship Congress | [S [pdf-t43183187-01-123], [fs-5731383-008]] |
| 2019-07 | adaptation à Proxima | [S [t56998013-012]] |
| 2026-04, 2026-05 | schéma republié sans changement | [S [t74556255-042], [t74653641-065]] |

Le premier message du fil, qu'on lit encore en ouvrant la discussion, décrit donc l'arche de 2006. Ses 4000 km/s servent à calculer la masse et ses 4500 km/s la durée, ce qui ne s'accorde pas [S [t7640805-051], [t7640805-058]] ; les 670 ans couvrent l'accélération et le freinage ensemble [S [t7640805-059]].

Le profil de 2008 à 2013, longtemps donné en référence :

| Phase | Durée | Distance | Vitesse | Accélération | Source |
|---|---|---|---|---|---|
| Accélération | 57 ans | 0,41 al | 0 à 4500 km/s | 2,15 à 2,91 mm/s² | [S [t16747939-005], [t16747939-008], [t16747939-009], [t16747939-011], [t16747939-012]] |
| Vol libre | 653 ans | 9,8 al | 4500 km/s | nulle | [S [t16747939-005], [t16747939-013], [t16747939-014], [fs-4477172-038]] |
| Freinage | 42 ans | 0,30 al | 4500 à 0 km/s | 2,91 à 3,9 mm/s² | [S [t16747939-005], [t16747939-012], [t16747939-016], [t16747939-017], [fs-3866638-053]] |
| Total | 752 ans | 10,5 al | 4187 km/s de moyenne | | [S [t16747939-006], [t16747939-019], [t16747939-020]] |

L'accélération tenait dans la vie d'une seule génération, dite G1 [S [t30533724-010]]. L'arche passait alors de 36,4 à 27, puis 20 Gt [S [sp-1290-007], [sp-1290-015], [arche.masse_finale]]. Quelques textes écrivent 4,47 mm/s² pour la fin du freinage, valeur fausse d'après leurs propres données [S [t16747939-018]] [D [mission-c06]].

La grande différence avec le profil actuel tient au vol libre. Il occupait 90 % du trajet, et l'auteur voulait des phases motrices aussi courtes que possible [S [sp-692-037], [sn-arche-interstellaire-article-403]]. Il n'en occupe plus que 24 % vers Epsilon Eridani [D [vol_libre.part_du_trajet]]. Des textes de 2014 et de 2018 répètent encore l'ancien principe ; ils recopient l'article de 2007 [S [t38355496-006], [t53525291-044]].

> **Dans les récits.** L'arche rencontre Némesis et l'Épidémie en l'an trente, à un mois-lumière de la Terre et déjà à 2200 km/s [S [t30552211-002], [t30552211-003], [t30552211-053]]. C'est la vitesse de l'ancien profil. Aujourd'hui elle n'y passerait qu'en l'an 156, à 340 km/s [D [trajet.jalons]]. Depuis la pièce des Baumes, une mince échappée laisse voir l'Origine du Trajet : le Soleil, petite étoile très brillante [S [t53432851-025], [t30547516-057]].

## Ce qui reste ouvert

- **Le profil du premier voyage.** Seul l'auteur peut dire comment il réglerait l'arche pour Proxima, et s'il accepterait le vol libre que le projet y a mis [E [mission-q02], [mission-q06]].
- **L'accélération de fin de A1**, que l'on aimerait lui faire confirmer [E [mission-q04]].
- **La date de la bascule** et sa durée avec l'arche actuelle [E [mission-q05]].
- **Le ciel vu de l'arche** est un calcul du projet. Il laisse de côté l'éblouissement du jet et le lent déplacement des étoiles pendant le voyage [E [mission-l04]].

<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->

[acceleration.acceleration_a2]: vues/parametres-mission.md#acceleration.acceleration_a2
[acceleration.acceleration_depart]: vues/parametres-mission.md#acceleration.acceleration_depart
[acceleration.acceleration_fin_a1]: vues/parametres-mission.md#acceleration.acceleration_fin_a1
[acceleration.acceleration_fin_a1_recalculee]: vues/parametres-mission.md#acceleration.acceleration_fin_a1_recalculee
[acceleration.distance_a1]: vues/parametres-mission.md#acceleration.distance_a1
[acceleration.distance_a2]: vues/parametres-mission.md#acceleration.distance_a2
[acceleration.duree]: vues/parametres-mission.md#acceleration.duree
[acceleration.duree_a1]: vues/parametres-mission.md#acceleration.duree_a1
[acceleration.duree_a2]: vues/parametres-mission.md#acceleration.duree_a2
[acceleration.loi_a1]: vues/parametres-mission.md#acceleration.loi_a1
[acceleration.part_energie_a1]: vues/parametres-mission.md#acceleration.part_energie_a1
[acceleration.part_energie_a2]: vues/parametres-mission.md#acceleration.part_energie_a2
[acceleration.vitesse_fin_a1]: vues/parametres-mission.md#acceleration.vitesse_fin_a1
[arche.masse_depart]: vues/parametres-carburant.md#arche.masse_depart
[arche.masse_fin_a1]: vues/parametres-carburant.md#arche.masse_fin_a1
[arche.masse_finale]: vues/parametres-carburant.md#arche.masse_finale
[arche.masse_rapport]: vues/parametres-carburant.md#arche.masse_rapport
[arche.masse_vol_libre]: vues/parametres-carburant.md#arche.masse_vol_libre
[arrivee-q01]: vues/questions.md#arrivee-q01
[arrivee.premiere_cible]: vues/parametres-arrivee.md#arrivee.premiere_cible
[bouclier_carburant.epaisseur_a2]: vues/parametres-carburant.md#bouclier_carburant.epaisseur_a2
[bouclier_carburant.epaisseur_vol_libre]: vues/parametres-carburant.md#bouclier_carburant.epaisseur_vol_libre
[bouclier_carburant.longueur_exterieure]: vues/parametres-carburant.md#bouclier_carburant.longueur_exterieure
[bouclier_carburant.part_consommee_a1]: vues/parametres-carburant.md#bouclier_carburant.part_consommee_a1
[bouclier_carburant.part_consommee_a2]: vues/parametres-carburant.md#bouclier_carburant.part_consommee_a2
[bouclier_carburant.part_consommee_a3]: vues/parametres-carburant.md#bouclier_carburant.part_consommee_a3
[bouclier_carburant.position_freinage]: vues/parametres-carburant.md#bouclier_carburant.position_freinage
[cables.haubans_corolle_diametre_proxima]: vues/parametres-propulsion.md#cables.haubans_corolle_diametre_proxima
[ciel.aberration_max]: vues/parametres-mission.md#ciel.aberration_max
[ciel.constellations]: vues/parametres-mission.md#ciel.constellations
[ciel.doppler_max]: vues/parametres-mission.md#ciel.doppler_max
[ciel.eri_diametre]: vues/parametres-mission.md#ciel.eri_diametre
[ciel.eri_dominante]: vues/parametres-mission.md#ciel.eri_dominante
[ciel.eri_eclats]: vues/parametres-mission.md#ciel.eri_eclats
[ciel.eri_soleil_arrivee]: vues/parametres-mission.md#ciel.eri_soleil_arrivee
[ciel.eri_soleil_depasse]: vues/parametres-mission.md#ciel.eri_soleil_depasse
[ciel.etoiles]: vues/parametres-mission.md#ciel.etoiles
[ciel.point_de_vue]: vues/parametres-mission.md#ciel.point_de_vue
[ciel.proxima_diametre]: vues/parametres-mission.md#ciel.proxima_diametre
[ciel.proxima_dominante]: vues/parametres-mission.md#ciel.proxima_dominante
[ciel.proxima_eclats]: vues/parametres-mission.md#ciel.proxima_eclats
[ciel.proxima_oeil_nu]: vues/parametres-mission.md#ciel.proxima_oeil_nu
[ciel.proxima_soleil_arrivee]: vues/parametres-mission.md#ciel.proxima_soleil_arrivee
[ciel.proxima_soleil_depasse]: vues/parametres-mission.md#ciel.proxima_soleil_depasse
[communications.delai_aller]: vues/parametres-liaisons.md#communications.delai_aller
[cs-21172-026]: vues/references-astronautique.md#cs-21172-026
[cs-21172-027]: vues/references-astronautique.md#cs-21172-027
[cs-21172-031]: vues/references-astronautique.md#cs-21172-031
[depart.definition]: vues/parametres-mission.md#depart.definition
[depart.delai]: vues/parametres-mission.md#depart.delai
[depart.generations]: vues/parametres-mission.md#depart.generations
[depart.lieu]: vues/parametres-mission.md#depart.lieu
[depart.vitesse_liberation]: vues/parametres-mission.md#depart.vitesse_liberation
[freinage.acceleration_debut]: vues/parametres-mission.md#freinage.acceleration_debut
[freinage.acceleration_fin]: vues/parametres-mission.md#freinage.acceleration_fin
[freinage.debut]: vues/parametres-mission.md#freinage.debut
[freinage.distance]: vues/parametres-mission.md#freinage.distance
[freinage.duree]: vues/parametres-mission.md#freinage.duree
[freinage.part_energie]: vues/parametres-mission.md#freinage.part_energie
[fs-300727-002]: vues/references-futura-2005.md#fs-300727-002
[fs-3009269-007]: vues/references-futura-2010.md#fs-3009269-007
[fs-303200-001]: vues/references-futura-2005.md#fs-303200-001
[fs-303200-004]: vues/references-futura-2005.md#fs-303200-004
[fs-303200-005]: vues/references-futura-2005.md#fs-303200-005
[fs-303200-008]: vues/references-futura-2005.md#fs-303200-008
[fs-303200-015]: vues/references-futura-2005.md#fs-303200-015
[fs-303324-002]: vues/references-futura-2005.md#fs-303324-002
[fs-309622-001]: vues/references-futura-2005.md#fs-309622-001
[fs-309622-002]: vues/references-futura-2005.md#fs-309622-002
[fs-309622-004]: vues/references-futura-2005.md#fs-309622-004
[fs-309622-007]: vues/references-futura-2005.md#fs-309622-007
[fs-309622-008]: vues/references-futura-2005.md#fs-309622-008
[fs-3230222-009]: vues/references-futura-2010.md#fs-3230222-009
[fs-3338405-009]: vues/references-futura-2010.md#fs-3338405-009
[fs-334323-001]: vues/references-futura-2005.md#fs-334323-001
[fs-358425-002]: vues/references-futura-2005.md#fs-358425-002
[fs-358425-006]: vues/references-futura-2005.md#fs-358425-006
[fs-3866638-053]: vues/references-futura-2012.md#fs-3866638-053
[fs-3927578-012]: vues/references-futura-2012.md#fs-3927578-012
[fs-3927578-014]: vues/references-futura-2012.md#fs-3927578-014
[fs-3927578-015]: vues/references-futura-2012.md#fs-3927578-015
[fs-3927578-016]: vues/references-futura-2012.md#fs-3927578-016
[fs-3927662-008]: vues/references-futura-2012.md#fs-3927662-008
[fs-4098537-007]: vues/references-futura-2012.md#fs-4098537-007
[fs-415137-003]: vues/references-futura-2005.md#fs-415137-003
[fs-415137-004]: vues/references-futura-2005.md#fs-415137-004
[fs-4477172-005]: vues/references-futura-2013.md#fs-4477172-005
[fs-4477172-038]: vues/references-futura-2013.md#fs-4477172-038
[fs-4537064-001]: vues/references-futura-2013.md#fs-4537064-001
[fs-4537064-002]: vues/references-futura-2013.md#fs-4537064-002
[fs-4537064-003]: vues/references-futura-2013.md#fs-4537064-003
[fs-4537064-004]: vues/references-futura-2013.md#fs-4537064-004
[fs-4537064-006]: vues/references-futura-2013.md#fs-4537064-006
[fs-4537064-013]: vues/references-futura-2013.md#fs-4537064-013
[fs-4537064-028]: vues/references-futura-2013.md#fs-4537064-028
[fs-4537064-060]: vues/references-futura-2013.md#fs-4537064-060
[fs-4542364-010]: vues/references-futura-2013.md#fs-4542364-010
[fs-4542364-011]: vues/references-futura-2013.md#fs-4542364-011
[fs-4542364-012]: vues/references-futura-2013.md#fs-4542364-012
[fs-4542364-013]: vues/references-futura-2013.md#fs-4542364-013
[fs-5166290-003]: vues/references-futura-2015.md#fs-5166290-003
[fs-5166290-012]: vues/references-futura-2015.md#fs-5166290-012
[fs-5731383-008]: vues/references-futura-2016.md#fs-5731383-008
[fs-5731383-009]: vues/references-futura-2016.md#fs-5731383-009
[fs-5731383-010]: vues/references-futura-2016.md#fs-5731383-010
[fs-5731383-011]: vues/references-futura-2016.md#fs-5731383-011
[fs-5731383-013]: vues/references-futura-2016.md#fs-5731383-013
[fs-671026-001]: vues/references-futura-2006.md#fs-671026-001
[fs-671026-010]: vues/references-futura-2006.md#fs-671026-010
[fs-671026-011]: vues/references-futura-2006.md#fs-671026-011
[fs-895534-012]: vues/references-futura-2006.md#fs-895534-012
[fusion.economie_energie]: vues/parametres-carburant.md#fusion.economie_energie
[mat.poussee_par_poutre_proxima]: vues/parametres-propulsion.md#mat.poussee_par_poutre_proxima
[mat.resistance_poutre]: vues/parametres-propulsion.md#mat.resistance_poutre
[mission-c05]: vues/contradictions-mission.md#mission-c05
[mission-c06]: vues/contradictions-mission.md#mission-c06
[mission-c16]: vues/contradictions-mission.md#mission-c16
[mission-c18]: vues/contradictions-mission.md#mission-c18
[mission-l04]: vues/lacunes.md#mission-l04
[mission-q01]: vues/questions.md#mission-q01
[mission-q02]: vues/questions.md#mission-q02
[mission-q04]: vues/questions.md#mission-q04
[mission-q05]: vues/questions.md#mission-q05
[mission-q06]: vues/questions.md#mission-q06
[moteur.debit_a1]: vues/parametres-propulsion.md#moteur.debit_a1
[moteur.direction_jet]: vues/parametres-propulsion.md#moteur.direction_jet
[moteur.regulation]: vues/parametres-propulsion.md#moteur.regulation
[paroi.hublots]: vues/parametres-paroi.md#paroi.hublots
[pdf-t43183187-01-016]: vues/references-pdf.md#pdf-t43183187-01-016
[pdf-t43183187-01-017]: vues/references-pdf.md#pdf-t43183187-01-017
[pdf-t43183187-01-018]: vues/references-pdf.md#pdf-t43183187-01-018
[pdf-t43183187-01-019]: vues/references-pdf.md#pdf-t43183187-01-019
[pdf-t43183187-01-020]: vues/references-pdf.md#pdf-t43183187-01-020
[pdf-t43183187-01-022]: vues/references-pdf.md#pdf-t43183187-01-022
[pdf-t43183187-01-024]: vues/references-pdf.md#pdf-t43183187-01-024
[pdf-t43183187-01-025]: vues/references-pdf.md#pdf-t43183187-01-025
[pdf-t43183187-01-027]: vues/references-pdf.md#pdf-t43183187-01-027
[pdf-t43183187-01-029]: vues/references-pdf.md#pdf-t43183187-01-029
[pdf-t43183187-01-030]: vues/references-pdf.md#pdf-t43183187-01-030
[pdf-t43183187-01-031]: vues/references-pdf.md#pdf-t43183187-01-031
[pdf-t43183187-01-032]: vues/references-pdf.md#pdf-t43183187-01-032
[pdf-t43183187-01-033]: vues/references-pdf.md#pdf-t43183187-01-033
[pdf-t43183187-01-034]: vues/references-pdf.md#pdf-t43183187-01-034
[pdf-t43183187-01-035]: vues/references-pdf.md#pdf-t43183187-01-035
[pdf-t43183187-01-036]: vues/references-pdf.md#pdf-t43183187-01-036
[pdf-t43183187-01-037]: vues/references-pdf.md#pdf-t43183187-01-037
[pdf-t43183187-01-049]: vues/references-pdf.md#pdf-t43183187-01-049
[pdf-t43183187-01-053]: vues/references-pdf.md#pdf-t43183187-01-053
[pdf-t43183187-01-123]: vues/references-pdf.md#pdf-t43183187-01-123
[pilotage.changement_cap]: vues/parametres-liaisons.md#pilotage.changement_cap
[proxima.acceleration_a2]: vues/parametres-mission.md#proxima.acceleration_a2
[proxima.acceleration_debut_a3]: vues/parametres-mission.md#proxima.acceleration_debut_a3
[proxima.acceleration_depart]: vues/parametres-mission.md#proxima.acceleration_depart
[proxima.acceleration_fin_a1]: vues/parametres-mission.md#proxima.acceleration_fin_a1
[proxima.acceleration_fin_a3]: vues/parametres-mission.md#proxima.acceleration_fin_a3
[proxima.choix_vol_libre]: vues/parametres-mission.md#proxima.choix_vol_libre
[proxima.courbe]: vues/parametres-mission.md#proxima.courbe
[proxima.debit_a1]: vues/parametres-mission.md#proxima.debit_a1
[proxima.debit_a3]: vues/parametres-mission.md#proxima.debit_a3
[proxima.debut_freinage]: vues/parametres-mission.md#proxima.debut_freinage
[proxima.distance]: vues/parametres-mission.md#proxima.distance
[proxima.distance_a1]: vues/parametres-mission.md#proxima.distance_a1
[proxima.distance_a2]: vues/parametres-mission.md#proxima.distance_a2
[proxima.distance_a3]: vues/parametres-mission.md#proxima.distance_a3
[proxima.distance_b]: vues/parametres-mission.md#proxima.distance_b
[proxima.duree]: vues/parametres-mission.md#proxima.duree
[proxima.duree_a1]: vues/parametres-mission.md#proxima.duree_a1
[proxima.duree_a2]: vues/parametres-mission.md#proxima.duree_a2
[proxima.duree_a3]: vues/parametres-mission.md#proxima.duree_a3
[proxima.duree_acceleration]: vues/parametres-mission.md#proxima.duree_acceleration
[proxima.duree_b]: vues/parametres-mission.md#proxima.duree_b
[proxima.duree_propulsee]: vues/parametres-mission.md#proxima.duree_propulsee
[proxima.echelle]: vues/parametres-mission.md#proxima.echelle
[proxima.ejection_a1]: vues/parametres-mission.md#proxima.ejection_a1
[proxima.ejection_a3]: vues/parametres-mission.md#proxima.ejection_a3
[proxima.energie]: vues/parametres-mission.md#proxima.energie
[proxima.generations]: vues/parametres-mission.md#proxima.generations
[proxima.jalons]: vues/parametres-mission.md#proxima.jalons
[proxima.masse_depart]: vues/parametres-mission.md#proxima.masse_depart
[proxima.masse_fin_a1]: vues/parametres-mission.md#proxima.masse_fin_a1
[proxima.masse_finale]: vues/parametres-mission.md#proxima.masse_finale
[proxima.masse_freinage]: vues/parametres-mission.md#proxima.masse_freinage
[proxima.masse_glace_depart]: vues/parametres-mission.md#proxima.masse_glace_depart
[proxima.poussee_a1]: vues/parametres-mission.md#proxima.poussee_a1
[proxima.poussee_a3]: vues/parametres-mission.md#proxima.poussee_a3
[proxima.vitesse_fin_a1]: vues/parametres-mission.md#proxima.vitesse_fin_a1
[proxima.vitesse_pointe]: vues/parametres-mission.md#proxima.vitesse_pointe
[proxima_auteur.distance_a1]: vues/parametres-mission.md#proxima_auteur.distance_a1
[proxima_auteur.distance_a2]: vues/parametres-mission.md#proxima_auteur.distance_a2
[proxima_auteur.distance_a3]: vues/parametres-mission.md#proxima_auteur.distance_a3
[proxima_auteur.duree]: vues/parametres-mission.md#proxima_auteur.duree
[proxima_auteur.duree_a1]: vues/parametres-mission.md#proxima_auteur.duree_a1
[proxima_auteur.duree_a2]: vues/parametres-mission.md#proxima_auteur.duree_a2
[proxima_auteur.duree_a3]: vues/parametres-mission.md#proxima_auteur.duree_a3
[proxima_auteur.vitesse_pointe]: vues/parametres-mission.md#proxima_auteur.vitesse_pointe
[proxima_continu.duree]: vues/parametres-mission.md#proxima_continu.duree
[proxima_continu.energie]: vues/parametres-mission.md#proxima_continu.energie
[proxima_continu.vitesse_pointe]: vues/parametres-mission.md#proxima_continu.vitesse_pointe
[sn-arche-interstellaire-article-020]: vues/references-pages.md#sn-arche-interstellaire-article-020
[sn-arche-interstellaire-article-143]: vues/references-pages.md#sn-arche-interstellaire-article-143
[sn-arche-interstellaire-article-332]: vues/references-pages.md#sn-arche-interstellaire-article-332
[sn-arche-interstellaire-article-403]: vues/references-pages.md#sn-arche-interstellaire-article-403
[sn-blog-question-denergie-005]: vues/references-pages.md#sn-blog-question-denergie-005
[sn-blog-question-denergie-033]: vues/references-pages.md#sn-blog-question-denergie-033
[sn-trajet-de-l-arche-083]: vues/references-pages.md#sn-trajet-de-l-arche-083
[sp-1290-007]: vues/references-strangepaths.md#sp-1290-007
[sp-1290-015]: vues/references-strangepaths.md#sp-1290-015
[sp-1327-009]: vues/references-strangepaths.md#sp-1327-009
[sp-692-037]: vues/references-strangepaths.md#sp-692-037
[sp-914-002]: vues/references-strangepaths.md#sp-914-002
[sp-article-fr-139]: vues/references-pages.md#sp-article-fr-139
[sp-c19774-024]: vues/references-strangepaths.md#sp-c19774-024
[sp-c38396-002]: vues/references-strangepaths.md#sp-c38396-002
[sp-c38396-003]: vues/references-strangepaths.md#sp-c38396-003
[sp-ce164-013]: vues/references-strangepaths.md#sp-ce164-013
[sp-ce166-001]: vues/references-strangepaths.md#sp-ce166-001
[sp-ce166-005]: vues/references-strangepaths.md#sp-ce166-005
[sp-ci29208-011]: vues/references-strangepaths.md#sp-ci29208-011
[t10278376-002]: vues/references-hfr-2007.md#t10278376-002
[t10312270-013]: vues/references-hfr-2007.md#t10312270-013
[t10312270-014]: vues/references-hfr-2007.md#t10312270-014
[t10312270-032]: vues/references-hfr-2007.md#t10312270-032
[t10332420-002]: vues/references-hfr-2007.md#t10332420-002
[t10332420-005]: vues/references-hfr-2007.md#t10332420-005
[t10336504-001]: vues/references-hfr-2007.md#t10336504-001
[t10336504-002]: vues/references-hfr-2007.md#t10336504-002
[t10336504-003]: vues/references-hfr-2007.md#t10336504-003
[t10337195-003]: vues/references-hfr-2007.md#t10337195-003
[t10345642-001]: vues/references-hfr-2007.md#t10345642-001
[t10418249-002]: vues/references-hfr-2007.md#t10418249-002
[t10418249-009]: vues/references-hfr-2007.md#t10418249-009
[t16747939-001]: vues/references-hfr-2008.md#t16747939-001
[t16747939-005]: vues/references-hfr-2008.md#t16747939-005
[t16747939-006]: vues/references-hfr-2008.md#t16747939-006
[t16747939-008]: vues/references-hfr-2008.md#t16747939-008
[t16747939-009]: vues/references-hfr-2008.md#t16747939-009
[t16747939-011]: vues/references-hfr-2008.md#t16747939-011
[t16747939-012]: vues/references-hfr-2008.md#t16747939-012
[t16747939-013]: vues/references-hfr-2008.md#t16747939-013
[t16747939-014]: vues/references-hfr-2008.md#t16747939-014
[t16747939-016]: vues/references-hfr-2008.md#t16747939-016
[t16747939-017]: vues/references-hfr-2008.md#t16747939-017
[t16747939-018]: vues/references-hfr-2008.md#t16747939-018
[t16747939-019]: vues/references-hfr-2008.md#t16747939-019
[t16747939-020]: vues/references-hfr-2008.md#t16747939-020
[t17021542-001]: vues/references-hfr-2008.md#t17021542-001
[t17418530-002]: vues/references-hfr-2009.md#t17418530-002
[t17418530-003]: vues/references-hfr-2009.md#t17418530-003
[t17418530-004]: vues/references-hfr-2009.md#t17418530-004
[t17418530-005]: vues/references-hfr-2009.md#t17418530-005
[t22424802-005]: vues/references-hfr-2010.md#t22424802-005
[t30533724-010]: vues/references-hfr-2012.md#t30533724-010
[t30547516-057]: vues/references-hfr-2012.md#t30547516-057
[t30552211-002]: vues/references-hfr-2012.md#t30552211-002
[t30552211-003]: vues/references-hfr-2012.md#t30552211-003
[t30552211-053]: vues/references-hfr-2012.md#t30552211-053
[t30829547-002]: vues/references-hfr-2012.md#t30829547-002
[t30829547-003]: vues/references-hfr-2012.md#t30829547-003
[t30934031-009]: vues/references-hfr-2012.md#t30934031-009
[t31320566-047]: vues/references-hfr-2012.md#t31320566-047
[t31322528-011]: vues/references-hfr-2012.md#t31322528-011
[t31336483-006]: vues/references-hfr-2012.md#t31336483-006
[t37816159-004]: vues/references-hfr-2014.md#t37816159-004
[t38261426-004]: vues/references-hfr-2014.md#t38261426-004
[t38300570-001]: vues/references-hfr-2014.md#t38300570-001
[t38300570-002]: vues/references-hfr-2014.md#t38300570-002
[t38300570-003]: vues/references-hfr-2014.md#t38300570-003
[t38300570-004]: vues/references-hfr-2014.md#t38300570-004
[t38300570-008]: vues/references-hfr-2014.md#t38300570-008
[t38300570-013]: vues/references-hfr-2014.md#t38300570-013
[t38355496-006]: vues/references-hfr-2014.md#t38355496-006
[t38976009-020]: vues/references-hfr-2014.md#t38976009-020
[t38976009-025]: vues/references-hfr-2014.md#t38976009-025
[t38976009-026]: vues/references-hfr-2014.md#t38976009-026
[t38976009-027]: vues/references-hfr-2014.md#t38976009-027
[t40103369-001]: vues/references-hfr-2014.md#t40103369-001
[t40103369-015]: vues/references-hfr-2014.md#t40103369-015
[t40113687-008]: vues/references-hfr-2014.md#t40113687-008
[t41164376-001]: vues/references-hfr-2015.md#t41164376-001
[t41167732-001]: vues/references-hfr-2015.md#t41167732-001
[t41276222-001]: vues/references-hfr-2015.md#t41276222-001
[t41281766-001]: vues/references-hfr-2015.md#t41281766-001
[t44369131-001]: vues/references-hfr-2016.md#t44369131-001
[t47345234-001]: vues/references-hfr-2016.md#t47345234-001
[t47347602-004]: vues/references-hfr-2016.md#t47347602-004
[t47347602-007]: vues/references-hfr-2016.md#t47347602-007
[t47347602-009]: vues/references-hfr-2016.md#t47347602-009
[t47347602-010]: vues/references-hfr-2016.md#t47347602-010
[t47347835-005]: vues/references-hfr-2016.md#t47347835-005
[t49828372-034]: vues/references-hfr-2017.md#t49828372-034
[t49830828-004]: vues/references-hfr-2017.md#t49830828-004
[t49830828-006]: vues/references-hfr-2017.md#t49830828-006
[t49830828-008]: vues/references-hfr-2017.md#t49830828-008
[t49830828-012]: vues/references-hfr-2017.md#t49830828-012
[t49830828-013]: vues/references-hfr-2017.md#t49830828-013
[t49830828-018]: vues/references-hfr-2017.md#t49830828-018
[t53432851-025]: vues/references-hfr-2018.md#t53432851-025
[t53525291-044]: vues/references-hfr-2018.md#t53525291-044
[t55774363-004]: vues/references-hfr-2019.md#t55774363-004
[t55774363-011]: vues/references-hfr-2019.md#t55774363-011
[t56839105-011]: vues/references-hfr-2019.md#t56839105-011
[t56839105-012]: vues/references-hfr-2019.md#t56839105-012
[t56840491-001]: vues/references-hfr-2019.md#t56840491-001
[t56998013-002]: vues/references-hfr-2019.md#t56998013-002
[t56998013-003]: vues/references-hfr-2019.md#t56998013-003
[t56998013-012]: vues/references-hfr-2019.md#t56998013-012
[t56998013-014]: vues/references-hfr-2019.md#t56998013-014
[t56998013-017]: vues/references-hfr-2019.md#t56998013-017
[t59566708-005]: vues/references-hfr-2020.md#t59566708-005
[t59566708-006]: vues/references-hfr-2020.md#t59566708-006
[t59566708-007]: vues/references-hfr-2020.md#t59566708-007
[t59566708-008]: vues/references-hfr-2020.md#t59566708-008
[t59566708-009]: vues/references-hfr-2020.md#t59566708-009
[t59566708-010]: vues/references-hfr-2020.md#t59566708-010
[t59566708-011]: vues/references-hfr-2020.md#t59566708-011
[t59566708-012]: vues/references-hfr-2020.md#t59566708-012
[t59566708-013]: vues/references-hfr-2020.md#t59566708-013
[t59566708-014]: vues/references-hfr-2020.md#t59566708-014
[t59566708-015]: vues/references-hfr-2020.md#t59566708-015
[t59566708-016]: vues/references-hfr-2020.md#t59566708-016
[t59566708-017]: vues/references-hfr-2020.md#t59566708-017
[t59566708-018]: vues/references-hfr-2020.md#t59566708-018
[t60793835-002]: vues/references-hfr-2020.md#t60793835-002
[t61932983-001]: vues/references-hfr-2021.md#t61932983-001
[t67014991-001]: vues/references-hfr-2022.md#t67014991-001
[t67014991-004]: vues/references-hfr-2022.md#t67014991-004
[t67014991-005]: vues/references-hfr-2022.md#t67014991-005
[t69207882-002]: vues/references-hfr-2023.md#t69207882-002
[t69540632-004]: vues/references-hfr-2023.md#t69540632-004
[t69540632-011]: vues/references-hfr-2023.md#t69540632-011
[t69540632-012]: vues/references-hfr-2023.md#t69540632-012
[t69801797-001]: vues/references-hfr-2023.md#t69801797-001
[t70023496-006]: vues/references-hfr-2024.md#t70023496-006
[t70023496-008]: vues/references-hfr-2024.md#t70023496-008
[t70023496-009]: vues/references-hfr-2024.md#t70023496-009
[t72947341-001]: vues/references-hfr-2025.md#t72947341-001
[t72960090-008]: vues/references-hfr-2025.md#t72960090-008
[t73105002-001]: vues/references-hfr-2025.md#t73105002-001
[t73105002-013]: vues/references-hfr-2025.md#t73105002-013
[t73867083-011]: vues/references-hfr-2025.md#t73867083-011
[t73867083-014]: vues/references-hfr-2025.md#t73867083-014
[t73867083-019]: vues/references-hfr-2025.md#t73867083-019
[t74556255-008]: vues/references-hfr-2026.md#t74556255-008
[t74556255-009]: vues/references-hfr-2026.md#t74556255-009
[t74556255-010]: vues/references-hfr-2026.md#t74556255-010
[t74556255-011]: vues/references-hfr-2026.md#t74556255-011
[t74556255-014]: vues/references-hfr-2026.md#t74556255-014
[t74556255-042]: vues/references-hfr-2026.md#t74556255-042
[t74556255-059]: vues/references-hfr-2026.md#t74556255-059
[t74556255-060]: vues/references-hfr-2026.md#t74556255-060
[t74653641-065]: vues/references-hfr-2026.md#t74653641-065
[t75519231-003]: vues/references-hfr-2026.md#t75519231-003
[t75519231-004]: vues/references-hfr-2026.md#t75519231-004
[t75541520-006]: vues/references-hfr-2026.md#t75541520-006
[t75583650-011]: vues/references-hfr-2026.md#t75583650-011
[t7640805-051]: vues/references-hfr-2006.md#t7640805-051
[t7640805-058]: vues/references-hfr-2006.md#t7640805-058
[t7640805-059]: vues/references-hfr-2006.md#t7640805-059
[t7640805-060]: vues/references-hfr-2006.md#t7640805-060
[t7640805-061]: vues/references-hfr-2006.md#t7640805-061
[t7646660-008]: vues/references-hfr-2006.md#t7646660-008
[t7722429-003]: vues/references-hfr-2006.md#t7722429-003
[t7722429-008]: vues/references-hfr-2006.md#t7722429-008
[t8565524-006]: vues/references-hfr-2006.md#t8565524-006
[t8790495-002]: vues/references-hfr-2006.md#t8790495-002
[t8867359-002]: vues/references-hfr-2006.md#t8867359-002
[trajet.courbe]: vues/parametres-mission.md#trajet.courbe
[trajet.demi_tour]: vues/parametres-mission.md#trajet.demi_tour
[trajet.destination]: vues/parametres-mission.md#trajet.destination
[trajet.distance]: vues/parametres-mission.md#trajet.distance
[trajet.distance_max]: vues/parametres-mission.md#trajet.distance_max
[trajet.duree]: vues/parametres-mission.md#trajet.duree
[trajet.duree_max]: vues/parametres-mission.md#trajet.duree_max
[trajet.energie]: vues/parametres-mission.md#trajet.energie
[trajet.facteur_lorentz]: vues/parametres-mission.md#trajet.facteur_lorentz
[trajet.generations]: vues/parametres-mission.md#trajet.generations
[trajet.jalons]: vues/parametres-mission.md#trajet.jalons
[trajet.rapport_vitesse_a1]: vues/parametres-mission.md#trajet.rapport_vitesse_a1
[trajet.rendement_propulsif]: vues/parametres-mission.md#trajet.rendement_propulsif
[trajet.vitesse_pointe]: vues/parametres-mission.md#trajet.vitesse_pointe
[vol_libre.corrections]: vues/parametres-mission.md#vol_libre.corrections
[vol_libre.distance]: vues/parametres-mission.md#vol_libre.distance
[vol_libre.distance_recalculee]: vues/parametres-mission.md#vol_libre.distance_recalculee
[vol_libre.duree]: vues/parametres-mission.md#vol_libre.duree
[vol_libre.part_du_trajet]: vues/parametres-mission.md#vol_libre.part_du_trajet
[yt-cZlJAk8DUvQ-009]: vues/references-pages.md#yt-cZlJAk8DUvQ-009
[yt-cZlJAk8DUvQ-013]: vues/references-pages.md#yt-cZlJAk8DUvQ-013
[yt-cZlJAk8DUvQ-016]: vues/references-pages.md#yt-cZlJAk8DUvQ-016
[yt-cZlJAk8DUvQ-020]: vues/references-pages.md#yt-cZlJAk8DUvQ-020
[yt-cZlJAk8DUvQ-021]: vues/references-pages.md#yt-cZlJAk8DUvQ-021
[yt-cZlJAk8DUvQ-027]: vues/references-pages.md#yt-cZlJAk8DUvQ-027
[yt-cZlJAk8DUvQ-032]: vues/references-pages.md#yt-cZlJAk8DUvQ-032
