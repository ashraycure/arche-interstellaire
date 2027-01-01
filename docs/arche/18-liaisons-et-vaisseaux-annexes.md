# Liaisons et vaisseaux annexes

## En bref

L'arche ne perd jamais le contact avec la Terre. Un faisceau laser infrarouge d'un mégawatt porte les échanges, avec un retard qui grandit d'une année par année-lumière parcourue [S [communications.principe], [communications.puissance], [fs-3740343-008]]. Le débit passe de 10 Mbit/s à une année-lumière à 100 kbit/s à dix : assez pour les nouvelles et le courrier, trop peu pour les films [S [communications.debit_1al], [communications.debit_10al], [fs-4097070-020]]. En se servant du Soleil comme d'une lentille, quelques dizaines de watts suffiraient [S [lentille.puissance]].

À la proue, la face avant du bouclier de glace porte douze grands télescopes et des paraboles radar ; au bout du mât se trouve une sphère de métaux [S [proue.contenu]]. L'arche se pilote peu, car son trajet est fixé au départ. Quand elle change de route, elle se décale « en crabe », sans tourner [S [pilotage.changement_cap]].

Deux sortes de navettes la desservent. La navette de service est une coque d'eau de six places, qui circule sur des câbles [S [navette.service_coque], [navette.service_places]]. Les navettes atmosphériques, une douzaine, servent à débarquer [S [navette.debarquement_nombre]]. Des sondes éclaireuses surveillent le vide loin devant, et des nuées de microsondes ont exploré la destination avant le départ [S [sonde.eclaireuse_role], [sonde.reconnaissance_role]].

**Avertissement.** L'aspect des navettes de service, de leurs câbles et de leurs quais vient presque entièrement des récits de fiction de l'auteur. Le projet les dessine d'après ces récits, avec une mention visible [E [liaisons-q04]]. Aucun plan de l'auteur ne montre une navette, un quai ou un télescope.

## Rester en contact avec la Terre

### Pourquoi

Le contact permanent est pour l'auteur « un aspect anthropologique fondamental » ; il reprend là une idée d'Argyre, participant du forum [S [cs-38654-001]]. Il juge non souhaitable que l'arche soit coupée de toute interaction avec la Terre [S [sp-c223621-002]], et ni juste ni digne d'imposer aux habitants l'ignorance de l'actualité terrestre [S [t17374091-001]]. Une petite humanité isolée serait plus fragile et plus portée à dériver [S [sp-c223621-010]]. Le lien évite le repli sur soi [S [t17405319-008]]. En septembre 2026, il répète que l'arche reste en communication avec la Terre et donc accessible au progrès scientifique [S [t75234865-003]].

Il y a aussi des raisons pratiques. L'arche profite des avancées scientifiques avec quelques années de retard, et la connaissance scientifique est très compacte à transmettre [S [t33711338-016], [t33711338-017]]. Elle fait profiter la Terre des siennes [S [sp-c1119-010]]. Le lien permet au besoin de compléter la [base de données génétiques](07-climat-et-vivant.md) [S [fs-5744626-007]].

Une coupure est très improbable, tant l'intérêt serait grand des deux côtés [S [fs-3177265-010]]. Convenir d'un protocole est facile, car chacun connaît à tout instant la distance de l'arche [S [fs-3177265-007]].

Deux idées sont écartées. Semer des satellites relais en route n'est pas réaliste, vu les distances, la durée sans entretien et le carburant nécessaire [S [t7646660-003]]. Et les particules intriquées ne permettent pas de communiquer plus vite que la lumière [S [sp-c19690-024]].

### Le faisceau laser

L'auteur parle souvent de « lien radio » pour désigner l'ensemble de la liaison. Le moyen qu'il a calculé est un laser, parce qu'un faisceau laser s'étale peu [S [t55290202-002]]. Les courtes longueurs d'onde font aussi passer plus d'information [S [t31375394-001]]. Il l'imagine dans l'infrarouge, sans doute le domaine le moins brouillé par le plasma que l'arche éjecte [S [t53525291-065]]. Moteurs allumés, l'arche est en effet très lumineuse en ondes radio, et sa corolle brille en ultraviolet, en rayons X et gamma [S [t31375394-003], [t31375394-004]].

| Grandeur | Valeur | Source |
|---|---|---|
| Puissance émise | 1 MW | [S [communications.puissance]] |
| Longueur d'onde | 1 µm, infrarouge proche, invisible à l'œil | [S [communications.longueur_onde]] |
| Rayon du faisceau à l'émission | 1 m, soit une optique de 2 m de diamètre environ | [S [communications.rayon_faisceau_emission]] |
| Rayon du faisceau à 10 années-lumière | 30 millions de km | [S [communications.rayon_faisceau_10al]] |
| Surface de réception, côté Terre | 10 000 m², un hectare | [S [communications.surface_reception]] |
| Éclairement reçu à 1 année-lumière | 7 × 10⁻¹⁴ W/m² | [S [communications.eclairement_1al]] |
| Photons nécessaires par impulsion | 100 | [S [communications.photons_par_impulsion]] |
| Précision de pointage | de l'ordre du nanoradian | [S [communications.pointage]] |

Un mégawatt est peu de chose à bord, où l'entretien du corps demande 100 GW [S [corps.puissance_entretien]]. La difficulté est de viser juste [S [sp-c223621-019]]. En 2011, l'auteur retrouve la même solution, avec des ordres de grandeur très voisins, dans une étude publiée par d'autres [S [fs-3751557-001]].

### Combien d'information passe

Le calcul qui suit est de **lambda0**, participant du forum de la conquête spatiale, en janvier 2007. L'auteur l'a adopté le jour même, puis recopié dans cinq messages jusqu'en 2018 [S [cs-38731-003], [fs-3739425-018], [t55290202-013]].

1. En s'éloignant, le faisceau s'élargit proportionnellement à la distance. Son demi-angle vaut 3,2 × 10⁻⁷ radian : la longueur d'onde divisée par π fois le rayon de départ [D [communications.divergence]].
2. L'énergie se répartit donc sur une surface qui croît comme le carré de la distance. Le débit décroît d'autant [S [t55290202-005]].
3. À une année-lumière, le récepteur d'un hectare recueille 3,5 milliards de photons par seconde [S [t55290202-012]].
4. Le message est numérique, codé en impulsions. Pour ne pas confondre un signal et une fluctuation, il faut quelques dizaines de photons par impulsion ; on en compte cent [S [fs-4536142-039]]. Le débit théorique est donc de 35 Mbit/s [S [communications.debit_theorique_1al]].
5. Le bruit, les pertes et un pointage imparfait ramènent ce chiffre à 10 Mbit/s [S [communications.debit_1al]].

![Le faisceau s'élargit et le débit baisse](schemas/faisceau.svg)

*Schéma du projet, tracé depuis les paramètres. La largeur du faisceau est très exagérée. Le récepteur garde la même taille : plus l'arche est loin, plus la part de lumière qu'il reçoit est petite.*

| Distance | Débit avec 1 MW | Aller simple d'un message | Source |
|---|---|---|---|
| 1 année-lumière | 10 Mbit/s | 1 an | [S [communications.debit_1al]] |
| 4,25 années-lumière, Proxima | 550 kbit/s (10 Mbit/s divisés par 4,25²) | 4,25 ans | [S [proxima.distance]] [D [t55290202-005], [t55290202-014]] |
| 10 années-lumière | 100 kbit/s | 10 ans | [S [communications.debit_10al]] |
| 10,5 années-lumière, Epsilon Eridani | 91 kbit/s | 10,5 ans | [D [communications.debit_destination], [communications.delai_aller]] |

À dix années-lumière, le débit utile ne dépasse pas celui d'un vieux modem, 56 kbit/s, parce que le message doit être redondant et porter des codes de correction : on ne peut pas attendre une demande de réémission [S [t55290202-016], [t55290202-017]]. Rapporté à la population, le canal reste très étroit [S [fs-3739425-026]]. On l'élargirait en agrandissant le récepteur ou le faisceau de départ [S [fs-4097070-021]], ou en augmentant la puissance.

Avec un gigawatt, l'auteur compte 1 Mbit/s à 100 années-lumière, et assez pour que chaque habitant entretienne une correspondance suivie jusqu'à 30 ou 40 années-lumière [S [communications.debit_100al], [communications.puissance_personnelle]]. À l'inverse, il cite 1 bit par seconde pour un kilowatt, de quoi « communiquer en Morse », sans préciser la distance ni le récepteur [S [t55290202-021]].

**Un écart d'unité.** L'article de présentation de l'auteur donne 10 Mo/s à une année-lumière [S [t53525291-069]]. C'est huit fois plus que le calcul détaillé, dont il reprend pourtant les données : des octets y ont sans doute pris la place des bits [D [liaisons-c01]].

### Où est l'émetteur

L'auteur ne le dit pas. Il a en revanche posé en 2008 une question restée sans réponse : pendant l'accélération, le cône de plasma éjecté vers l'arrière, donc vers la Terre, fait-il écran au laser ? [S [cs-108134-003], [cs-108134-005]]

Le projet place l'émetteur à la pointe arrière du mât, sur l'axe : c'est une pièce fixe, tournée vers la Terre pendant tout le voyage, au centre de la couronne de jets et non dans un jet [E [communications.emplacement_emetteur]]. Avec ses deux mètres, il est invisible de loin.

### Des capsules plutôt que des photons ?

L'auteur a comparé le laser à l'envoi de capsules d'un gramme, bourrées d'information et lancées à la moitié de la vitesse de la lumière [S [cs-38754-004], [cs-38754-005]]. Il les voit comme un complément, par exemple pour remettre à jour les encyclopédies tous les siècles [S [cs-38754-009], [cs-38754-012]]. Envoyer des objets ou des êtres vivants est difficilement imaginable : des photons suffisent bien plus facilement [S [sp-c223621-033]].

## Le Soleil comme antenne

La masse du Soleil courbe la lumière et les ondes radio qui passent près de lui, et les concentre de l'autre côté, comme une loupe. Tout se passe comme si l'on disposait d'une antenne en anneau, du diamètre du Soleil [S [lentille.principe]]. L'idée a été apportée sur le forum par Geb, un participant ; les calculs sont d'un physicien, Maccone [S [t60280981-001]]. L'auteur l'envisage pour l'arche depuis 2011 et la rappelle en 2022.

![Le Soleil comme lentille](schemas/lentille.svg)

*Schéma du projet, tracé depuis les paramètres. Rien n'est à l'échelle. La bande jaune est la demi-droite le long de laquelle la station peut se placer. La liaison fonctionne aussi dans l'autre sens.*

- **Le montage.** Une station d'écoute est placée à environ 700 UA du Soleil, c'est-à-dire 700 fois la distance de la Terre au Soleil, exactement à l'opposé de l'arche [S [lentille.distance_relais], [t28163402-014], [t55290202-024]]. Le minimum est de 550 UA [S [lentille.distance_min]]. Elle retransmet à la Terre par une liaison ordinaire [S [t28163402-015]].
- **La précision.** La station doit être placée à une dizaine de mètres près, mais sur deux axes seulement : l'effet s'exerce le long d'une demi-droite, pas en un point [S [lentille.precision_position], [t30474412-001]].
- **Le gain.** Il est d'environ 12,4 millions à 32 GHz [D [lentille.gain]].
- **La puissance.** Pour une sonde à Alpha du Centaure, avec une antenne de 12 m, 40 W suffiraient à transmettre 32 kbit/s presque sans erreur [S [lentille.puissance], [lentille.debit], [t55290202-033]]. L'antenne, en Mylar d'un micron d'épaisseur, pèserait 150 g [S [lentille.antenne_masse], [lentille.antenne_epaisseur]].
- **Le pont.** Avec une seconde antenne derrière l'étoile d'arrivée, les deux lentilles se multiplient : 0,1 mW suffirait [S [lentille.puissance_pont]]. Deux messages donnent ce chiffre sans mentionner la seconde lentille [S [fs-3752053-007], [fs-4536142-028]] ; le projet y voit un raccourci, car le calcul cité compte bien deux lentilles [D [liaisons-c04], [t60280981-001], [t60280981-005]].

Placer une station si loin n'effraie pas l'auteur : la mission va mille fois plus loin [S [fs-4536142-020]]. Il croyait d'abord que l'arche en mouvement ne pourrait qu'émettre vers la Terre. Il s'est corrigé en 2012 : la liaison doit fonctionner dans les deux sens [S [lentille.sens]].

La fréquence de cette liaison n'est pas fixée pour l'arche. L'exemple cité emploie des ondes radio de 32 GHz [S [lentille.frequence]], alors qu'en 2012 l'auteur préférait la lumière verte, pour un meilleur rapport entre signal et bruit [S [t31375394-007]]. Il pense de toute façon que l'arche sera « hyper équipée » à toutes les longueurs d'onde [S [t31375394-008]].

La même lentille permettrait d'observer en détail les planètes d'autres étoiles, et donc de choisir ses destinations [S [t67011549-002]].

## Le présent différé

L'auteur appelle « présent différé » l'actualité à laquelle l'arche a accès, d'autant plus décalée qu'elle s'éloigne [S [t53525291-063]]. À la distance d, une nouvelle met d/c années à arriver, et la réponse à un message revient après deux fois ce temps [S [fs-3740343-008], [fs-3740343-012]] : 21 ans à l'arrivée à Epsilon Eridani [D [communications.delai_reponse]].

La liaison transporte la position de l'arche, l'état civil, l'histoire et la chronique, un quotidien et les photos de chacun ; elle rapporte les principales nouvelles du monde [S [t55290202-019]]. Tout ne passe pas. On choisit, et l'on envoie surtout des synthèses : connaissances, actualité, débats d'idées, littérature [S [fs-4097070-024]]. L'usage serait centralisé, avec un ordre de priorité ; la voix et l'image personnelles passeraient de temps à autre, le texte peut-être à volonté [S [communications.organisation]].

Chaque habitant a une dizaine de correspondants sur Terre [S [communications.correspondants]]. Ensemble, ils forment le Réseau des Correspondants Terrestres, ou RCT [S [fs-4097070-033]]. Le gros des échanges est le Journal Personnel que chacun tient depuis l'école [S [fs-3740343-011]]. Un échange entre deux personnes n'a de sens que si l'aller-retour tient dans une vie, soit moins de 50 années-lumière [S [communications.distance_echange_personnel]] : aucun des deux voyages décrits dans [Mission et trajectoire](14-mission-et-trajectoire.md) n'approche cette limite.

Les arches correspondent aussi entre elles, et même à bas débit quelques décennies suffisent pour que chacune sache ce que font les autres [S [t47347835-001], [t47347835-002]]. Quand les échanges dépassent de beaucoup la durée d'une vie, il devient difficile de former une seule nation [S [t69809124-012]].

## La proue et l'observatoire

### Ce qu'on y trouve

Vue de l'avant, l'arche présente d'abord la sphère des métaux, un point sur l'axe. Des haubans en partent vers le bord de la face avant du [bouclier de glace](10-masses-et-carburant.md), un disque de 4000 m de rayon au départ [S [bouclier_carburant.rayon_avant], [t55774363-059]]. Sur cette face sont posés les télescopes et les radars.

| Objet | Ce que dit l'auteur | Ce que le projet dessine |
|---|---|---|
| Télescopes | douze, de grand diamètre [S [proue.telescopes_nombre]] ; le diamètre « pourrait dépasser le km » [S [proue.telescopes_diametre]] | douze miroirs de 1000 m, centrés sur un cercle de 2200 m de rayon [E [proue.telescopes_diametre_trace], [proue.telescopes_rayon_cercle]] |
| Radars | de très grandes paraboles de 200 m, en éveil permanent [S [radar.diametre], [fs-4537064-026]] | douze paraboles, centrées sur un cercle de 3000 m de rayon [E [radar.nombre_dessine], [radar.rayon_cercle]] |
| Sphère des métaux | réserve de métaux, 5 Mt [S [proue.sphere_role], [arche.masse_sphere_metaux]] | sphère de 70 m de rayon, centrée à x = +12 500 m [D [proue.sphere_rayon], [arche.position_sphere_metaux]] |

![La face avant du bouclier de glace](schemas/face_avant.svg)

*Schéma du projet, tracé depuis les paramètres. Vue de face, au départ. Le nombre de radars, la taille des miroirs et les deux cercles sont des choix du projet [E [radar.nombre_dessine], [proue.telescopes_diametre_trace], [proue.telescopes_rayon_cercle], [radar.rayon_cercle]]. L'auteur n'a dessiné ni télescope ni radar.*

Ces cercles ne se touchent pas : les télescopes occupent la couronne comprise entre 1700 et 2700 m de l'axe, les radars celle de 2900 à 3100 m [E [proue.telescopes_rayon_cercle], [radar.rayon_cercle]]. Le rayon de la sphère est mesuré sur le plan de 2019, où elle n'est qu'un point. Une boule de fer pleine de cette masse aurait 53 m de rayon, ce qui confirme l'ordre de grandeur [D [proue.sphere_rayon]]. Le radar et sa portée sont décrits dans [Protection et risques](12-protection-et-risques.md).

### Un lieu idéal pour l'astronomie

L'avant de l'arche réunit la micropesanteur, le vide, l'obscurité et le froid cryogénique, avec une structure où s'appuyer : « tout ce dont on peut rêver pour faire de l'astronomie » [S [proue.conditions_observation], [t40103369-006]]. Les miroirs peuvent rester très minces et se passer d'optique adaptative, la technique qui corrige sur Terre les remous de l'air [S [sp-c143-005], [sp-c143-006]]. Ils pourraient fonctionner ensemble, en interférométrie, comme un instrument unique [S [sp-c143-008]].

En 2019, l'auteur imagine un miroir unique de 7 km de diamètre [S [proue.miroir_geant]]. Il couvrirait presque toute la face avant. Le projet s'en tient aux douze télescopes ; la question reste posée à l'auteur ([liaisons-q02](vues/questions.md#liaisons-q02)).

L'observatoire suit la destination pendant tout le voyage, si bien que les écoliers connaîtront le nom de ses planètes [S [t40103369-004]]. Il observe aussi les systèmes voisins, pour préparer le trajet suivant [S [t38300570-007]]. L'auteur le range parmi les parties du mât [S [t17424164-021]]. Le [Moyeu](02-geometrie-et-rotation.md) sert également à observer l'espace [S [t23852960-004]].

La proue est enfin un lieu où l'on peut aller s'isoler, « face à l'infini qui vient vers soi » [S [t17421340-021]].

### Deux difficultés

- **La glace est consommée.** Pendant la première phase d'accélération, la face avant recule d'environ 4260 m, de x = +10 100 à x = +5840 m [D [arche.position_avant_bouclier_a1], [arche.position_avant_bouclier_a2]]. Le projet fait reculer télescopes et radars avec elle [E [liaisons-l06]].
- **La proue change de rôle.** Au freinage, la corolle allumée occupe l'avant et la glace restante est à l'arrière [S [proue.freinage]]. Durant ces 630 dernières années [S [freinage.duree]], les télescopes n'auraient donc plus ni support ni vue vers la destination [D [liaisons-c13]]. L'auteur n'en parle pas ; le projet ne montre l'observatoire qu'avant le freinage [E [liaisons-c13]].

## Piloter

### Presque rien à faire

Le cap, la durée de l'accélération et les dates du freinage sont fixés dès le départ [S [t38300570-004]]. Un bouton marche-arrêt suffirait donc, à presser quatre fois : allumer et éteindre pour accélérer, puis pour freiner [S [pilotage.commandes]]. Derrière cette simplicité, l'auteur voit une multitude de réglages fins, parfois de grands calculs [S [fs-4537064-011]].

L'arche doit surtout rester capable de réagir. Même éteints pendant des siècles, les moteurs doivent pouvoir repartir pour éviter un obstacle [S [t38654176-002]]. Le pilotage est donc avant tout une affaire d'organisation. L'auteur prévoit au moins quatre salles de pilotage, dans le Moyeu en apesanteur et dans le corps à pesanteur normale [D [pilotage.salles_nombre]], et peut-être une ou deux, mobiles, dans une navette [S [fs-4537064-067]]. Leur aspect n'est pas décrit.

L'auteur ne décrit aucune intelligence de bord, et le projet n'en invente pas [E [liaisons-l08]]. Zo est la mémoire embarquée, décrite dans [Population et vie à bord](17-population-et-vie-a-bord.md). Parmi les sous-systèmes de l'arche, l'auteur cite le pilotage, l'informatique et les automatismes [S [t60093543-007], [t60093543-012]].

### Se repérer

S'orienter dans l'espace est plus simple que sur l'océan : les étoiles sont des amers visibles de très loin [S [sn-trajet-de-l-arche-075]]. L'arche mesure sa vitesse, en grandeur et en direction, d'après le mouvement apparent des étoiles proches [S [sn-trajet-de-l-arche-082]]. Sa vitesse décale aussi la couleur des étoiles (effet Doppler) et déplace leur position apparente (aberration) [S [sn-trajet-de-l-arche-086]].

Elle dispose même d'un repère absolu, le fond radio cosmologique, ce rayonnement très froid qui baigne tout l'Univers [S [sn-trajet-de-l-arche-087]]. Il paraît plus chaud vers l'avant et plus froid vers l'arrière. À la vitesse de pointe actuelle, l'écart est de 1 % [D [pilotage.anisotropie_cmb]].

L'étoile visée bouge aussi, mais presque en ligne droite et à vitesse constante [S [sn-trajet-de-l-arche-078], [sn-trajet-de-l-arche-081]]. Il suffit de bien mesurer sa position et sa vitesse au départ [S [sn-trajet-de-l-arche-077]]. Depuis la Terre, l'arche elle-même serait située au mètre près pendant tout le voyage [S [fs-357643-002]].

### Changer de route

Le corps en rotation fait de l'arche un énorme gyroscope : elle ne peut pas pivoter comme un navire [S [t8790495-001]]. Elle se déplace « en crabe ». La poussée s'incline un peu, l'arche glisse de côté, et son axe reste parallèle à lui-même [S [pilotage.changement_cap]]. Sur le schéma de 2006, la route dessine un palier : un segment droit, un passage oblique, puis un segment droit parallèle au premier [S [t8790495-007]]. En 2013, il considérait encore que la question du pivotement restait à traiter [S [fs-4595978-012]]. La façon d'incliner la poussée est décrite dans [Corolle, mât et palier](09-corolle-mat-et-palier.md), la manœuvre d'évitement dans [Protection et risques](12-protection-et-risques.md).

![Changer de route sans tourner](schemas/crabe.svg)

*Schéma du projet, tracé depuis les paramètres. Le décalage et l'inclinaison de la poussée sont exagérés. Le tireté bleu est la route ; le trait fin est l'axe de l'arche, qui garde toujours la même direction.*

## Les navettes de service

### Ce qui est affirmé

L'auteur a décrit ces navettes en dehors de ses récits, une seule fois, en juin 2012 : de simples coques d'eau à six places, avec un bras pour s'accrocher aux câbles et un petit propulseur de secours pour s'éjecter dans l'espace [S [navette.service_coque], [navette.service_places]]. En 2020, il cite un parc de navettes parmi les sous-systèmes de l'arche [S [t60093543-001]].

Leur raison d'être est le rayonnement. Près de la [corolle](09-corolle-mat-et-palier.md) allumée, la moindre faiblesse du bouclier thermique peut être mortelle [S [t30533724-007]].

### Dans les récits

Tout ce qui suit vient de nouvelles écrites en 2009, 2012 et 2018. Ce sont des illustrations, que le projet reprend pour dessiner [E [liaisons-q04]].

**L'engin.** C'est un gros œuf, oblong et massif. Une lourde porte, à l'arrière, bascule et vient compléter l'œuf [S [navette.service_forme]] ; elle se ferme en huit points [S [t30532391-019]]. Le pilote et le copilote sont à l'avant, devant une console. Derrière eux, les passagers sont assis face à face sur des banquettes si basses qu'ils ont les genoux remontés [S [navette.service_interieur]]. Les parois sont transparentes [S [t53432851-050]]. Un tuyau, l'ombilic d'eau, relie chaque scaphandre à la paroi [S [t30532391-022]]. Certaines navettes transportent de l'eau, dont le réservoir protège l'équipage ; d'autres sont « sèches » et plus exposées [S [t30532391-009], [t30532391-010]].

**L'accroche.** Des bras courts, disposés en étoile, portent des moteurs électromagnétiques qui se referment comme des poings sur les câbles [S [navette.service_accroche]]. Il y a trois câbles par ligne, en carbone et aluminium, jaune vif [S [navette.service_cables], [t30532391-024], [t30532391-025]]. Ce ne sont pas les haubans de l'arche.

**Dimensions.** Aucune n'est donnée. Le projet dessine un œuf de 8 m de long et 4 m de large, avec trois bras [E [navette.service_longueur], [liaisons-l02]].

### Le trajet, du quai au Moyeu

![Le trajet d'une navette de service](schemas/trajet_navette.svg)

*Schéma du projet, tracé depuis les paramètres. Moitié de coupe de l'arrière de l'arche, l'avant à droite. Les étapes viennent des récits ; leur place sur l'arche actuelle est un choix du projet [E [liaisons-l04]]. Pastilles, dans l'ordre du tableau : ① quai de départ ; ② montée ; ③ station du haut ; ④ ligne de câbles vers le mât ; ⑤ sas du mât ; ⑥ tube ; ⑦ passage dans le Moyeu.*

| Étape | Dans le récit | Sur l'arche actuelle |
|---|---|---|
| Le quai de départ | La navette attend dans le vide, l'arrière branché sur un sas à fenêtre, à l'ombre du [bouclier d'eau](12-protection-et-risques.md) ; la paroi du corps défile en contrebas, noire et calme [S [navette.quai_depart]] | au pied de la jupe, à 5000 m de l'axe, derrière la face arrière du corps [E [liaisons-l04]] |
| La montée | deux minutes le long du bouclier, 100 m entre deux navettes [S [navette.trajet_bouclier_duree], [navette.espacement]] | 2580 m, soit 21 m/s en moyenne [D [navette.trajet_bouclier], [navette.trajet_bouclier_vitesse]] |
| La station du haut | petit quai d'aspect fragile, deux sas, deux navettes à la fois ; les navettes y complètent leur protection, puis la station pivote et les lance vers la corolle [S [navette.quai_haut]] | au bord libre de la jupe, à 7230 m de l'axe [D [arche.rayon_bord_jupe]] |
| Vers le mât | une ligne de câbles aboutit à chacun des tubes du mât [S [t30532391-065]] | douze lignes [D [navette.lignes_mat]], entre le corps et le bouclier d'eau [E [liaisons-l04]] |
| Le sas du mât | rond, à bords épais, il ressemble à un œil ; deux paupières s'ouvrent l'une après l'autre [S [navette.sas_mat]] | un par tube ; l'intérieur d'un tube mesure 24 m [S [mat.diametre_interieur_poutre]] |
| Le tube | cinq kilomètres sur câbles, dans l'air [S [navette.trajet_mat], [t30532391-066]] | 3500 m jusqu'au bout du Moyeu [D [t55774363-024], [t57003057-004]] |
| Le passage | un hall en forme d'anneau, un rail circulaire, puis quatre poteaux carrés, fixés au plafond tournant, saisissent la navette et la descendent dans le Moyeu [S [navette.passage_moyeu]] | au bout du Moyeu |

Les habitants appellent ce passage « le dessus dessous » : on y passe du mât immobile au Moyeu qui tourne, et ce qui était le plafond devient le plancher [S [t30532391-072], [t30532391-073]].

**Une adaptation.** Dans le récit, le bouclier d'eau penche vers l'avant et surplombe le quai comme un ciel oblique [S [t30532391-027]]. Il correspond au plan de l'époque. Depuis 2019, la jupe s'évase dans l'autre sens, vers la corolle [S [bouclier_eau.sens_jupe]]. Le projet garde le trajet et le reporte sur la jupe actuelle. L'auteur seul pourrait dire s'il est encore le bon ([liaisons-q03](vues/questions.md#liaisons-q03)).

### Les dangers

Une fuite dans la coque d'eau laisse passer un rayonnement mortel [S [t30532391-041]]. La navette quitte alors son câble et déclenche ses propulseurs d'urgence pour gagner l'ombre [S [t30532391-007]]. Un transpondeur la situe et des boîtes noires gardent la trace de l'accident [S [t30532391-048], [t30532391-050]]. Dans le vide, elle suit des robots de guidage et sa propre « intelligence pilote », sans contrôle de l'équipage [S [navette.guidage]]. Les secours s'abouchent à son sas, puis deux navettes s'attellent à elle pour la ramener [S [t30532391-114], [t30532391-056]].

Hors récit, l'auteur dit seulement que la perte d'une navette est surtout la perte de ses occupants [S [t30533724-005]].

Les récits montrent encore deux emplois. Des navettes servent de lents obus dans le canon du mât, pour conduire les morts jusqu'à la sphère de proue, qu'ils appellent la « sphère des Oboles » [S [t53432851-047], [t53432851-035]]. Et une « mule atmosphérique », ventrue comme un coléoptère métallique, descend du Moyeu et se pose sur une pelouse [S [t30580989-025], [t30580989-026], [t30580989-030]].

## Les navettes atmosphériques

L'arche ne peut pas se poser : c'est un petit astre, qui ne garde sa forme que dans le vide. On débarque donc au moyen de petits vaisseaux [S [sp-1329-001]]. Il en faut de toute façon au début, car un ascenseur spatial est bien plus difficile à installer [S [t9706608-005]].

| Grandeur | Valeur | Source |
|---|---|---|
| Nombre | douze, une par secteur de l'arche | [S [navette.debarquement_nombre], [t8516125-036]] |
| Place | sur le mât, à l'arrière | [S [navette.debarquement_place]] |
| Passagers | moins de 100 | [S [navette.debarquement_capacite]] |
| Charge utile | environ 100 t | [S [navette.debarquement_charge]] |
| Rotations | jusqu'à 200 par an | [S [navette.rotations]] |
| Propulsion | mixte : réacteurs à chaleur nucléaire dans l'air, fusée à hydrogène dans le vide | [S [navette.debarquement_propulsion]] |
| Impulsion spécifique de la fusée | 3000 s | [S [navette.debarquement_isp]] |
| Rapport de la masse pleine à la masse sèche, pour gagner l'orbite | 1,3 | [S [navette.debarquement_rapport_masse]] |

L'**impulsion spécifique** mesure l'efficacité d'un moteur-fusée : plus elle est élevée, moins il consomme pour une même poussée. Avec 3000 s, il suffit de 300 kg d'hydrogène pour mettre une tonne en orbite autour d'une planète comme la Terre [S [navette.debarquement_isp], [fs-3011121-007]].

Ces engins décolleraient à l'horizontale [S [fs-3011121-002]] et freineraient dans l'atmosphère pour descendre [S [t8516125-037]]. En 2013, l'auteur penche pour une tuyère réglable, capable d'une forte poussée brève ou d'une faible poussée prolongée, alimentée par une source nucléaire, si possible à fusion [S [fs-4556512-001], [fs-4556512-002], [fs-4556512-005]]. Ils pourraient aussi mener des missions dans le Système solaire, puis partir en reconnaissance à l'approche de la destination [S [sp-ce55404-013], [t17022773-001]]. Les habitants auraient les derniers siècles du voyage pour les améliorer ou les reconstruire [S [sp-ce55404-014]].

Leur forme n'est décrite nulle part. Le projet dessine un engin ailé de 60 m de long : c'est la navette spatiale américaine, agrandie pour la charge annoncée [E [navette.debarquement_longueur]]. Les douze sont amarrées au mât arrière, une par tube, à l'abri du bouclier d'eau [E [liaisons-l03]].

Le débarquement lui-même est traité dans [Arrivée](16-arrivee.md), l'évacuation de l'arche dans [Protection et risques](12-protection-et-risques.md), et les navettes interplanétaires du chantier dans [Construction et croissance](13-construction-et-croissance.md). Pour l'embarquement au départ de la Terre, l'auteur juge nécessaire d'atteindre d'abord le stade de l'avion orbital [S [t8516125-026]].

**Une confusion à éviter.** Les « anneaux d'amarrage » que les schémas de 2006 montrent dans le Moyeu ne sont pas des quais. Ces trois anneaux rapprochés tiennent des haubans [S [fs-707297-009], [fs-707297-010]] ; ils appartiennent à la cage qui entoure le [palier](09-corolle-mat-et-palier.md).

## Les sondes éclaireuses

### À quoi elles servent

Le radar de proue voit venir un corps d'un mètre, mais pas un corps d'un centimètre [S [t17527282-084], [t17527282-082]]. Des sondes radar doivent donc précéder l'arche, donner l'alerte et, si possible, détruire l'obstacle ou le percuter [S [sonde.eclaireuse_role]]. L'auteur les juge nécessaires en 2009, en 2013 et en 2015 [S [t17527282-085], [fs-4537064-025], [t43293132-022]], mais aucun plan de l'arche ne les montre.

### Leur disposition

Un corps dérivant de côté peut croiser la route de l'arche. Il faut donc surveiller un cône dont l'arche occupe la pointe, et qui s'ouvre vers l'avant [S [fs-3929258-004], [fs-3929258-025]]. Sa longueur est le chemin parcouru pendant une manœuvre d'évitement ; son rayon, la distance que franchit pendant ce temps un corps dérivant à 20 km/s [S [fs-3929258-005], [fs-3929258-006], [fs-3929258-011]]. Les sondes occupent seulement la base du cône, et leurs zones de détection se chevauchent [S [fs-3929258-022], [fs-3929258-027]]. Le schéma est [`fs-3929258-01.png`](../../sources/futura/medias/fs-3929258-01.png).

![Deux lignes de sondes devant l'arche](schemas/sondes.svg)

*Schéma du projet, tracé depuis les paramètres. Rien n'est à l'échelle : ni l'ouverture du cône, ni la taille des sondes, ni leur nombre, ni la place de la seconde ligne.*

Elles suivent l'arche, comme l'a fait remarquer arxiv, un participant [S [fs-3929258-001]]. Quand l'arche accélère, elles s'éloignent et se resserrent ; quand elle freine, c'est l'inverse [S [fs-3929258-002], [fs-3929258-003]].

L'auteur prévoit deux lignes. La première détecte, tire, suit les débris et alerte la seconde. Celle-ci, plus proche de l'arche, est faite de sondes légères et nerveuses, qui achèvent le travail au plus près [S [fs-3931239-024], [fs-3931239-025], [fs-3931239-026]].

### Une sonde

| Caractéristique | Valeur | Source |
|---|---|---|
| Taille | une dizaine de mètres | [D [sonde.eclaireuse_taille]] |
| Parabole radar | 10 m de diamètre | [S [sonde.eclaireuse_antenne]] |
| Radar | 100 kW, longueur d'onde de 0,1 mm | [S [sonde.eclaireuse_radar_puissance], [sonde.eclaireuse_radar_longueur_onde]] |
| Portée, pour un grain de 1 mm | 2800 km, parcourus en une demi-seconde | [S [sonde.eclaireuse_portee], [fs-3931239-020]] |
| Équipement | centrale à fusion, moteurs à plasma, réservoir d'hydrogène, lasers | [S [sonde.eclaireuse_architecture]] |

Une sonde doit pouvoir bondir en quelques secondes dans n'importe quelle direction [S [fs-3929534-004]]. Ses moteurs sont électriques, à plasma, du type VASIMR : ils savent échanger de l'efficacité contre de la poussée [S [fs-3929534-005]]. L'auteur écarte le moteur à fusion, parce que l'arche vole dans le panache des sondes et recevrait des particules de forte énergie [S [fs-3929534-003]]. Ces paraboles pourraient aussi former un excellent observatoire [S [fs-3931239-027]].

### Combien ?

En 2012, l'auteur trouve 220 sondes et retient « quelques centaines », espacées de quelques milliers de kilomètres, à 10 millions de kilomètres en avant [S [sonde.eclaireuse_nombre], [sonde.eclaireuse_espacement], [sonde.eclaireuse_distance]]. Il prévient que le chiffre est à peine indicatif [S [fs-3931239-015]].

Ce chiffre n'est plus valable pour deux raisons. Le calcul ne se reproduit pas avec les données écrites [D [liaisons-c07]]. Surtout, l'évitement prend aujourd'hui environ 6 heures au lieu de 35 minutes [D [evitement.duree_vol_libre]] [S [fs-3929258-016]]. La même méthode place alors les sondes à 67 millions de kilomètres et en demande environ 25 000 [D [cone_danger.longueur_vol_libre], [sonde.eclaireuse_nombre_actuel]].

À cette échelle, elles sont invisibles de l'arche et les unes des autres. Le projet les montrera par un schéma hors échelle [E [liaisons-l09]].

### Les satellites de l'arche

Des satellites d'observation tournent autour de l'arche, et de courts trajets spatiaux permettent de les rejoindre [S [sonde.satellites]]. Leur nombre, leur taille et leur orbite ne sont pas donnés.

## Les sondes de reconnaissance

### Ne pas partir vers l'inconnu

Aucun voyage n'est tenté avant qu'une armada de sondes automatiques ait reconnu le système de destination [S [t70023496-009]]. Ce travail ne revient pas à des humains : ce serait trop long, trop coûteux et moralement trop problématique [S [t33763388-008]]. Les sondes apprennent notamment si la planète est habitée, et par quel genre de vie [S [t33763388-012]]. Leurs résultats servent à choisir la cible [S [sp-c194368-006], [t38300570-020]]. Si l'on voulait transformer la planète, il faudrait encore deux sondes, l'une pour régler l'opération, l'autre pour vérifier qu'elle a réussi [S [sp-c26703-020]].

Elles partent vers toutes les cibles possibles pendant la croissance de l'arche [S [t33763388-004]], à un dixième de la vitesse de la lumière [S [sonde.reconnaissance_vitesse]]. Pour une cible à 10 années-lumière, l'attente est d'environ 110 ans, message de retour compris [D [sonde.reconnaissance_delai]]. L'auteur dit « un siècle ».

Elles mesureraient surtout ce qui échappe à distance : champ magnétique, sondage sismique, analyse chimique des surfaces [S [t40103369-014]].

L'arche en lance elle-même pour préparer le trajet suivant. Elle le fait avant de freiner, pour leur donner sa propre vitesse, par exemple avec le [canon](12-protection-et-risques.md) du mât [S [sonde.reconnaissance_lancement]]. En 2014, l'auteur les voyait partir 50 ans avant l'arrivée [S [t38300570-008]] ; cette date allait avec un freinage bien plus court que celui d'aujourd'hui [D [mission-c10]].

### Des nuées de microsondes

L'auteur envisage des sondes de quelques microns à une centaine de microns, envoyées par milliers de milliards [S [sonde.reconnaissance_taille], [sonde.reconnaissance_nombre]]. Plus elles sont légères et nombreuses, plus on peut en perdre [S [t33767417-011], [t33767417-032]]. Arrivées, elles s'assembleraient pour former des instruments et une antenne, et transmettraient par la lentille du Soleil [S [sonde.reconnaissance_assemblage]]. C'est cette lentille qui rend l'idée réaliste, car fabriquer une antenne sur place était le point difficile [S [t28163402-006]].

En mars 2013, il en a décrit un scénario complet. C'est une piste, la seule de ce détail.

- **La sonde.** Elle a la forme d'un T, noté `||-o` : une surface radioactive, un écran de plomb, une tige orientable et une charge utile [S [t33767417-005], [t33767417-015], [t33767417-022]]. La tige est un faisceau de tubes microscopiques, que de faibles courants déforment [S [t33767417-044]]. L'auteur l'appelle « micro arche » [S [t33767417-024]].
- **La propulsion.** La matière radioactive émet des particules alpha, que l'écran arrête vers l'avant : la poussée se fait vers l'arrière [S [t33767417-020]]. L'idée est de lambda0 [S [t33767417-014]]. Il reste à vérifier que ce moteur serait assez léger pour un voyage interstellaire [S [t22439601-018]]. Une substance de période d'un mois sert au rassemblement, une autre de 50 ans au pointage pendant tout le trajet [S [t33767417-016], [t33767417-017], [t33767417-018]].
- **Le lancement.** Un canon les accélère en bloc, chargées d'électricité [S [t33767417-025], [t33767417-026]]. L'accélération et la longueur annoncées sont incompatibles avec la vitesse visée [D [liaisons-c08]]. Le paquet doit rester très froid pour ne pas se disperser [S [t33767417-031]].
- **Le rassemblement.** Un laser ultraviolet d'au moins 100 MW suit le paquet et ramène les sondes au centre du faisceau [S [t33767417-034], [t33767417-035]]. Chacune émet de brefs signaux et se dirige vers les plus forts, grâce à une oreille à six compartiments [S [t33767417-037], [t33767417-040], [t33767417-043]]. Quand deux sondes se touchent, elles échangent leur adresse, puis s'assemblent secteur par secteur [S [t33767417-045], [t33767417-046], [t33767417-048]].
- **L'arrivée.** Un vaisseau d'une kilotonne au plus précède la nuée et la freine au laser, car les microsondes ne peuvent ralentir seules [S [sonde.vaisseau_accompagnateur], [t33767417-053], [t33767417-055]]. Les charges utiles forment un disque ; les parties propulsives rampent jusqu'à son bord [S [t33767417-049], [t33767417-050]].

L'auteur voulait pouvoir suivre la nuée d'année en année, viser une dizaine de cibles et ne jamais attendre un siècle pour apprendre un échec [S [t33767417-007], [t33767417-008], [t33767417-010]]. Il a aussi évoqué, sans les calculer, une accélération par nuages de plasma magnétisé, comme celle des rayons cosmiques, et une voile poussée par laser [S [t22439601-005], [t22439601-008], [t73105957-012]].

Le Système solaire peut enfin observer les cibles lui-même, avec un hypertélescope, réseau de miroirs très espacés qui donnerait une image de leur surface [S [fs-5169701-004]].

## Voyager en essaim

Depuis novembre 2025, l'auteur voit les longs voyages se faire à plusieurs arches [S [t73867083-001], [t73867083-039]]. Si l'une est détruite, les autres recueillent ses habitants [S [t73867083-031]].

Il compte une arche par siècle de voyage [S [flottille.ratio_alpha]] : leur nombre est ce rapport multiplié par la distance et divisé par la vitesse [S [t73867083-035]]. Cela en donne dix pour un trajet de 10 années-lumière parcouru en un millénaire [S [flottille.nombre_10al], [t73867083-034]]. Avec la durée de 1720 ans du voyage type, la même règle en donnerait dix-huit [D [flottille.nombre_trajet_type], [liaisons-c09]].

Avant de freiner, l'essaim se réduit à sept arches, une par siècle de freinage [S [flottille.nombre_freinage]]. Les autres, « sacrificielles », sont abandonnées en route [S [t74556255-012]]. Il y a ainsi moins de masse à ralentir, donc moins de carburant à emporter [S [t74556255-008]]. Une partie de leur matière pourrait renforcer la proue, sans protection à ce moment [S [t74556255-013]].

On passerait d'une arche à l'autre par un petit sas du Moyeu [S [flottille.accostage]]. Un aller-retour devrait prendre moins d'une demi-journée, et se faire sans rien éjecter, car toute matière perdue raccourcit la vie de l'arche [S [t38976009-062], [t38976009-063]]. La distance entre arches n'est pas donnée ([liaisons-q06](vues/questions.md#liaisons-q06)).

L'application ne montre qu'une seule arche, l'essaim étant expliqué dans les textes [E [liaisons-q05]]. Les vagues d'un million d'arches vers d'autres galaxies sont traitées dans [Variantes étudiées](19-variantes-etudiees.md).

## Historique

- **2005.** Trois arches voyagent de conserve, avec 150 000 habitants en tout [S [fs-322771-007], [fs-334323-032]]. Elles croisent des « stations-services », petits corps lancés d'avance [S [stations_services.principe]]. Le lien avec la Terre est un simple radiotélescope [S [fs-357643-010]]. Les télescopes sont en orbite autour de l'arche [S [fs-308669-004]]. Les cibles sont explorées par de grandes sondes d'une dizaine de mètres, qui lâchent un orbiteur, des atterrisseurs et des drones [S [fs-303324-020], [fs-322227-003], [fs-322227-005]].
- **2006.** Douze navettes de 25 places sur le mât arrière [S [fs-671026-016], [fs-671026-017]]. L'auteur avait d'abord pensé s'en tenir à moins de dix [S [t8516125-034]]. Manœuvre en crabe [S [t8790495-002]].
- **Janvier 2007.** Premier calcul de liaison, avec 1 kW [S [cs-38667-008]], puis calcul de lambda0, avec 1 MW.
- **Février 2007.** L'auteur envisage une douzaine de télescopes, au bout des pétales d'une corolle avant, avec des miroirs qui pourraient atteindre plusieurs centaines de mètres [S [sp-c143-002], [sp-c143-003], [sp-c143-007]]. Cette corolle disparaît ensuite du plan.
- **2009.** Premier récit des navettes de service. Les télescopes sont sur le bouclier carburant [S [t17424164-026]]. Le radar de proue est dimensionné [S [t17527282-076]]. Les navettes de débarquement passent à moins de 100 passagers [S [sp-1329-006]].
- **2011.** Lentille gravitationnelle du Soleil [S [t28163402-001]].
- **2012.** Sondes éclaireuses chiffrées ; message sur les coques d'eau ; liaison par lentille dans les deux sens. L'auteur penche un moment pour un laser visible [S [t31375394-009]], puis revient à l'infrarouge.
- **2013.** Scénario des microsondes, salles de pilotage.
- **2014.** Paraboles de plus d'un kilomètre [S [t40103369-005]].
- **2015 à 2019.** La sphère de proue est une réserve de métaux [S [t43293132-018]], nommée sur le plan de 2019 [S [t55774363-056]]. Le miroir de 7 km est imaginé la même année [S [proue.miroir_geant]].
- **2025 et 2026.** Les trois arches de conserve sont remplacées par l'essaim, puis par l'essaim qui se réduit avant de freiner.

## Ce qui reste ouvert

| Question ou manque | Renvoi | Choix d'attente |
|---|---|---|
| Place de l'émetteur laser, et effet du plasma sur le faisceau | [E [liaisons-q01], [liaisons-l01]] | pointe arrière du mât |
| Douze télescopes ou un miroir géant ; leur sort à mesure que la glace est consommée | [E [liaisons-q02], [liaisons-l05]] | douze miroirs, qui reculent avec la glace |
| Trajet des navettes de service avec le bouclier d'eau actuel | [E [liaisons-q03]] | trajet du récit, reporté sur la jupe |
| Formes et cotes des navettes, des quais, des sas | [E [liaisons-l02], [liaisons-l03], [liaisons-l04]] | proportions proposées par le projet |
| Place et aspect des salles de pilotage | [E [liaisons-l07]] | non dessinées |
| Distance entre les arches d'un essaim | [E [liaisons-q06]] | essaim non montré |

Les tableaux complets sont dans [contradictions](vues/contradictions.md), [questions](vues/questions.md) et [lacunes](vues/lacunes.md).

<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->

[arche.masse_sphere_metaux]: vues/parametres-carburant.md#arche.masse_sphere_metaux
[arche.position_avant_bouclier_a1]: vues/parametres-geometrie.md#arche.position_avant_bouclier_a1
[arche.position_avant_bouclier_a2]: vues/parametres-geometrie.md#arche.position_avant_bouclier_a2
[arche.position_sphere_metaux]: vues/parametres-geometrie.md#arche.position_sphere_metaux
[arche.rayon_bord_jupe]: vues/parametres-geometrie.md#arche.rayon_bord_jupe
[bouclier_carburant.rayon_avant]: vues/parametres-carburant.md#bouclier_carburant.rayon_avant
[bouclier_eau.sens_jupe]: vues/parametres-protection.md#bouclier_eau.sens_jupe
[communications.correspondants]: vues/parametres-liaisons.md#communications.correspondants
[communications.debit_100al]: vues/parametres-liaisons.md#communications.debit_100al
[communications.debit_10al]: vues/parametres-liaisons.md#communications.debit_10al
[communications.debit_1al]: vues/parametres-liaisons.md#communications.debit_1al
[communications.debit_destination]: vues/parametres-liaisons.md#communications.debit_destination
[communications.debit_theorique_1al]: vues/parametres-liaisons.md#communications.debit_theorique_1al
[communications.delai_aller]: vues/parametres-liaisons.md#communications.delai_aller
[communications.delai_reponse]: vues/parametres-liaisons.md#communications.delai_reponse
[communications.distance_echange_personnel]: vues/parametres-liaisons.md#communications.distance_echange_personnel
[communications.divergence]: vues/parametres-liaisons.md#communications.divergence
[communications.eclairement_1al]: vues/parametres-liaisons.md#communications.eclairement_1al
[communications.emplacement_emetteur]: vues/parametres-liaisons.md#communications.emplacement_emetteur
[communications.longueur_onde]: vues/parametres-liaisons.md#communications.longueur_onde
[communications.organisation]: vues/parametres-liaisons.md#communications.organisation
[communications.photons_par_impulsion]: vues/parametres-liaisons.md#communications.photons_par_impulsion
[communications.pointage]: vues/parametres-liaisons.md#communications.pointage
[communications.principe]: vues/parametres-liaisons.md#communications.principe
[communications.puissance]: vues/parametres-liaisons.md#communications.puissance
[communications.puissance_personnelle]: vues/parametres-liaisons.md#communications.puissance_personnelle
[communications.rayon_faisceau_10al]: vues/parametres-liaisons.md#communications.rayon_faisceau_10al
[communications.rayon_faisceau_emission]: vues/parametres-liaisons.md#communications.rayon_faisceau_emission
[communications.surface_reception]: vues/parametres-liaisons.md#communications.surface_reception
[cone_danger.longueur_vol_libre]: vues/parametres-protection.md#cone_danger.longueur_vol_libre
[corps.puissance_entretien]: vues/parametres-geometrie.md#corps.puissance_entretien
[cs-108134-003]: vues/references-astronautique.md#cs-108134-003
[cs-108134-005]: vues/references-astronautique.md#cs-108134-005
[cs-38654-001]: vues/references-astronautique.md#cs-38654-001
[cs-38667-008]: vues/references-astronautique.md#cs-38667-008
[cs-38731-003]: vues/references-astronautique.md#cs-38731-003
[cs-38754-004]: vues/references-astronautique.md#cs-38754-004
[cs-38754-005]: vues/references-astronautique.md#cs-38754-005
[cs-38754-009]: vues/references-astronautique.md#cs-38754-009
[cs-38754-012]: vues/references-astronautique.md#cs-38754-012
[evitement.duree_vol_libre]: vues/parametres-protection.md#evitement.duree_vol_libre
[flottille.accostage]: vues/parametres-liaisons.md#flottille.accostage
[flottille.nombre_10al]: vues/parametres-liaisons.md#flottille.nombre_10al
[flottille.nombre_freinage]: vues/parametres-liaisons.md#flottille.nombre_freinage
[flottille.nombre_trajet_type]: vues/parametres-liaisons.md#flottille.nombre_trajet_type
[flottille.ratio_alpha]: vues/parametres-liaisons.md#flottille.ratio_alpha
[freinage.duree]: vues/parametres-mission.md#freinage.duree
[fs-3011121-002]: vues/references-futura-2010.md#fs-3011121-002
[fs-3011121-007]: vues/references-futura-2010.md#fs-3011121-007
[fs-303324-020]: vues/references-futura-2005.md#fs-303324-020
[fs-308669-004]: vues/references-futura-2005.md#fs-308669-004
[fs-3177265-007]: vues/references-futura-2010.md#fs-3177265-007
[fs-3177265-010]: vues/references-futura-2010.md#fs-3177265-010
[fs-322227-003]: vues/references-futura-2005.md#fs-322227-003
[fs-322227-005]: vues/references-futura-2005.md#fs-322227-005
[fs-322771-007]: vues/references-futura-2005.md#fs-322771-007
[fs-334323-032]: vues/references-futura-2005.md#fs-334323-032
[fs-357643-002]: vues/references-futura-2005.md#fs-357643-002
[fs-357643-010]: vues/references-futura-2005.md#fs-357643-010
[fs-3739425-018]: vues/references-futura-2011.md#fs-3739425-018
[fs-3739425-026]: vues/references-futura-2011.md#fs-3739425-026
[fs-3740343-008]: vues/references-futura-2011.md#fs-3740343-008
[fs-3740343-011]: vues/references-futura-2011.md#fs-3740343-011
[fs-3740343-012]: vues/references-futura-2011.md#fs-3740343-012
[fs-3751557-001]: vues/references-futura-2011.md#fs-3751557-001
[fs-3752053-007]: vues/references-futura-2011.md#fs-3752053-007
[fs-3929258-001]: vues/references-futura-2012.md#fs-3929258-001
[fs-3929258-002]: vues/references-futura-2012.md#fs-3929258-002
[fs-3929258-003]: vues/references-futura-2012.md#fs-3929258-003
[fs-3929258-004]: vues/references-futura-2012.md#fs-3929258-004
[fs-3929258-005]: vues/references-futura-2012.md#fs-3929258-005
[fs-3929258-006]: vues/references-futura-2012.md#fs-3929258-006
[fs-3929258-011]: vues/references-futura-2012.md#fs-3929258-011
[fs-3929258-016]: vues/references-futura-2012.md#fs-3929258-016
[fs-3929258-022]: vues/references-futura-2012.md#fs-3929258-022
[fs-3929258-025]: vues/references-futura-2012.md#fs-3929258-025
[fs-3929258-027]: vues/references-futura-2012.md#fs-3929258-027
[fs-3929534-003]: vues/references-futura-2012.md#fs-3929534-003
[fs-3929534-004]: vues/references-futura-2012.md#fs-3929534-004
[fs-3929534-005]: vues/references-futura-2012.md#fs-3929534-005
[fs-3931239-015]: vues/references-futura-2012.md#fs-3931239-015
[fs-3931239-020]: vues/references-futura-2012.md#fs-3931239-020
[fs-3931239-024]: vues/references-futura-2012.md#fs-3931239-024
[fs-3931239-025]: vues/references-futura-2012.md#fs-3931239-025
[fs-3931239-026]: vues/references-futura-2012.md#fs-3931239-026
[fs-3931239-027]: vues/references-futura-2012.md#fs-3931239-027
[fs-4097070-020]: vues/references-futura-2012.md#fs-4097070-020
[fs-4097070-021]: vues/references-futura-2012.md#fs-4097070-021
[fs-4097070-024]: vues/references-futura-2012.md#fs-4097070-024
[fs-4097070-033]: vues/references-futura-2012.md#fs-4097070-033
[fs-4536142-020]: vues/references-futura-2013.md#fs-4536142-020
[fs-4536142-028]: vues/references-futura-2013.md#fs-4536142-028
[fs-4536142-039]: vues/references-futura-2013.md#fs-4536142-039
[fs-4537064-011]: vues/references-futura-2013.md#fs-4537064-011
[fs-4537064-025]: vues/references-futura-2013.md#fs-4537064-025
[fs-4537064-026]: vues/references-futura-2013.md#fs-4537064-026
[fs-4537064-067]: vues/references-futura-2013.md#fs-4537064-067
[fs-4556512-001]: vues/references-futura-2013.md#fs-4556512-001
[fs-4556512-002]: vues/references-futura-2013.md#fs-4556512-002
[fs-4556512-005]: vues/references-futura-2013.md#fs-4556512-005
[fs-4595978-012]: vues/references-futura-2013.md#fs-4595978-012
[fs-5169701-004]: vues/references-futura-2015.md#fs-5169701-004
[fs-5744626-007]: vues/references-futura-2016.md#fs-5744626-007
[fs-671026-016]: vues/references-futura-2006.md#fs-671026-016
[fs-671026-017]: vues/references-futura-2006.md#fs-671026-017
[fs-707297-009]: vues/references-futura-2006.md#fs-707297-009
[fs-707297-010]: vues/references-futura-2006.md#fs-707297-010
[lentille.antenne_epaisseur]: vues/parametres-liaisons.md#lentille.antenne_epaisseur
[lentille.antenne_masse]: vues/parametres-liaisons.md#lentille.antenne_masse
[lentille.debit]: vues/parametres-liaisons.md#lentille.debit
[lentille.distance_min]: vues/parametres-liaisons.md#lentille.distance_min
[lentille.distance_relais]: vues/parametres-liaisons.md#lentille.distance_relais
[lentille.frequence]: vues/parametres-liaisons.md#lentille.frequence
[lentille.gain]: vues/parametres-liaisons.md#lentille.gain
[lentille.precision_position]: vues/parametres-liaisons.md#lentille.precision_position
[lentille.principe]: vues/parametres-liaisons.md#lentille.principe
[lentille.puissance]: vues/parametres-liaisons.md#lentille.puissance
[lentille.puissance_pont]: vues/parametres-liaisons.md#lentille.puissance_pont
[lentille.sens]: vues/parametres-liaisons.md#lentille.sens
[liaisons-c01]: vues/contradictions-liaisons.md#liaisons-c01
[liaisons-c04]: vues/contradictions-liaisons.md#liaisons-c04
[liaisons-c07]: vues/contradictions-liaisons.md#liaisons-c07
[liaisons-c08]: vues/contradictions-liaisons.md#liaisons-c08
[liaisons-c09]: vues/contradictions-liaisons.md#liaisons-c09
[liaisons-c13]: vues/contradictions-liaisons.md#liaisons-c13
[liaisons-l01]: vues/lacunes.md#liaisons-l01
[liaisons-l02]: vues/lacunes.md#liaisons-l02
[liaisons-l03]: vues/lacunes.md#liaisons-l03
[liaisons-l04]: vues/lacunes.md#liaisons-l04
[liaisons-l05]: vues/lacunes.md#liaisons-l05
[liaisons-l06]: vues/lacunes.md#liaisons-l06
[liaisons-l07]: vues/lacunes.md#liaisons-l07
[liaisons-l08]: vues/lacunes.md#liaisons-l08
[liaisons-l09]: vues/lacunes.md#liaisons-l09
[liaisons-q01]: vues/questions.md#liaisons-q01
[liaisons-q02]: vues/questions.md#liaisons-q02
[liaisons-q03]: vues/questions.md#liaisons-q03
[liaisons-q04]: vues/questions.md#liaisons-q04
[liaisons-q05]: vues/questions.md#liaisons-q05
[liaisons-q06]: vues/questions.md#liaisons-q06
[mat.diametre_interieur_poutre]: vues/parametres-propulsion.md#mat.diametre_interieur_poutre
[mission-c10]: vues/contradictions-mission.md#mission-c10
[navette.debarquement_capacite]: vues/parametres-liaisons.md#navette.debarquement_capacite
[navette.debarquement_charge]: vues/parametres-liaisons.md#navette.debarquement_charge
[navette.debarquement_isp]: vues/parametres-liaisons.md#navette.debarquement_isp
[navette.debarquement_longueur]: vues/parametres-liaisons.md#navette.debarquement_longueur
[navette.debarquement_nombre]: vues/parametres-liaisons.md#navette.debarquement_nombre
[navette.debarquement_place]: vues/parametres-liaisons.md#navette.debarquement_place
[navette.debarquement_propulsion]: vues/parametres-liaisons.md#navette.debarquement_propulsion
[navette.debarquement_rapport_masse]: vues/parametres-liaisons.md#navette.debarquement_rapport_masse
[navette.espacement]: vues/parametres-liaisons.md#navette.espacement
[navette.guidage]: vues/parametres-liaisons.md#navette.guidage
[navette.lignes_mat]: vues/parametres-liaisons.md#navette.lignes_mat
[navette.passage_moyeu]: vues/parametres-liaisons.md#navette.passage_moyeu
[navette.quai_depart]: vues/parametres-liaisons.md#navette.quai_depart
[navette.quai_haut]: vues/parametres-liaisons.md#navette.quai_haut
[navette.rotations]: vues/parametres-liaisons.md#navette.rotations
[navette.sas_mat]: vues/parametres-liaisons.md#navette.sas_mat
[navette.service_accroche]: vues/parametres-liaisons.md#navette.service_accroche
[navette.service_cables]: vues/parametres-liaisons.md#navette.service_cables
[navette.service_coque]: vues/parametres-liaisons.md#navette.service_coque
[navette.service_forme]: vues/parametres-liaisons.md#navette.service_forme
[navette.service_interieur]: vues/parametres-liaisons.md#navette.service_interieur
[navette.service_longueur]: vues/parametres-liaisons.md#navette.service_longueur
[navette.service_places]: vues/parametres-liaisons.md#navette.service_places
[navette.trajet_bouclier]: vues/parametres-liaisons.md#navette.trajet_bouclier
[navette.trajet_bouclier_duree]: vues/parametres-liaisons.md#navette.trajet_bouclier_duree
[navette.trajet_bouclier_vitesse]: vues/parametres-liaisons.md#navette.trajet_bouclier_vitesse
[navette.trajet_mat]: vues/parametres-liaisons.md#navette.trajet_mat
[pilotage.anisotropie_cmb]: vues/parametres-liaisons.md#pilotage.anisotropie_cmb
[pilotage.changement_cap]: vues/parametres-liaisons.md#pilotage.changement_cap
[pilotage.commandes]: vues/parametres-liaisons.md#pilotage.commandes
[pilotage.salles_nombre]: vues/parametres-liaisons.md#pilotage.salles_nombre
[proue.conditions_observation]: vues/parametres-liaisons.md#proue.conditions_observation
[proue.contenu]: vues/parametres-liaisons.md#proue.contenu
[proue.freinage]: vues/parametres-liaisons.md#proue.freinage
[proue.miroir_geant]: vues/parametres-liaisons.md#proue.miroir_geant
[proue.sphere_rayon]: vues/parametres-liaisons.md#proue.sphere_rayon
[proue.sphere_role]: vues/parametres-liaisons.md#proue.sphere_role
[proue.telescopes_diametre]: vues/parametres-liaisons.md#proue.telescopes_diametre
[proue.telescopes_diametre_trace]: vues/parametres-liaisons.md#proue.telescopes_diametre_trace
[proue.telescopes_nombre]: vues/parametres-liaisons.md#proue.telescopes_nombre
[proue.telescopes_rayon_cercle]: vues/parametres-liaisons.md#proue.telescopes_rayon_cercle
[proxima.distance]: vues/parametres-mission.md#proxima.distance
[radar.diametre]: vues/parametres-protection.md#radar.diametre
[radar.nombre_dessine]: vues/parametres-protection.md#radar.nombre_dessine
[radar.rayon_cercle]: vues/parametres-protection.md#radar.rayon_cercle
[sn-trajet-de-l-arche-075]: vues/references-pages.md#sn-trajet-de-l-arche-075
[sn-trajet-de-l-arche-077]: vues/references-pages.md#sn-trajet-de-l-arche-077
[sn-trajet-de-l-arche-078]: vues/references-pages.md#sn-trajet-de-l-arche-078
[sn-trajet-de-l-arche-081]: vues/references-pages.md#sn-trajet-de-l-arche-081
[sn-trajet-de-l-arche-082]: vues/references-pages.md#sn-trajet-de-l-arche-082
[sn-trajet-de-l-arche-086]: vues/references-pages.md#sn-trajet-de-l-arche-086
[sn-trajet-de-l-arche-087]: vues/references-pages.md#sn-trajet-de-l-arche-087
[sonde.eclaireuse_antenne]: vues/parametres-liaisons.md#sonde.eclaireuse_antenne
[sonde.eclaireuse_architecture]: vues/parametres-liaisons.md#sonde.eclaireuse_architecture
[sonde.eclaireuse_distance]: vues/parametres-liaisons.md#sonde.eclaireuse_distance
[sonde.eclaireuse_espacement]: vues/parametres-liaisons.md#sonde.eclaireuse_espacement
[sonde.eclaireuse_nombre]: vues/parametres-liaisons.md#sonde.eclaireuse_nombre
[sonde.eclaireuse_nombre_actuel]: vues/parametres-liaisons.md#sonde.eclaireuse_nombre_actuel
[sonde.eclaireuse_portee]: vues/parametres-liaisons.md#sonde.eclaireuse_portee
[sonde.eclaireuse_radar_longueur_onde]: vues/parametres-liaisons.md#sonde.eclaireuse_radar_longueur_onde
[sonde.eclaireuse_radar_puissance]: vues/parametres-liaisons.md#sonde.eclaireuse_radar_puissance
[sonde.eclaireuse_role]: vues/parametres-liaisons.md#sonde.eclaireuse_role
[sonde.eclaireuse_taille]: vues/parametres-liaisons.md#sonde.eclaireuse_taille
[sonde.reconnaissance_assemblage]: vues/parametres-liaisons.md#sonde.reconnaissance_assemblage
[sonde.reconnaissance_delai]: vues/parametres-liaisons.md#sonde.reconnaissance_delai
[sonde.reconnaissance_lancement]: vues/parametres-liaisons.md#sonde.reconnaissance_lancement
[sonde.reconnaissance_nombre]: vues/parametres-liaisons.md#sonde.reconnaissance_nombre
[sonde.reconnaissance_role]: vues/parametres-liaisons.md#sonde.reconnaissance_role
[sonde.reconnaissance_taille]: vues/parametres-liaisons.md#sonde.reconnaissance_taille
[sonde.reconnaissance_vitesse]: vues/parametres-liaisons.md#sonde.reconnaissance_vitesse
[sonde.satellites]: vues/parametres-liaisons.md#sonde.satellites
[sonde.vaisseau_accompagnateur]: vues/parametres-liaisons.md#sonde.vaisseau_accompagnateur
[sp-1329-001]: vues/references-strangepaths.md#sp-1329-001
[sp-1329-006]: vues/references-strangepaths.md#sp-1329-006
[sp-c1119-010]: vues/references-strangepaths.md#sp-c1119-010
[sp-c143-002]: vues/references-strangepaths.md#sp-c143-002
[sp-c143-003]: vues/references-strangepaths.md#sp-c143-003
[sp-c143-005]: vues/references-strangepaths.md#sp-c143-005
[sp-c143-006]: vues/references-strangepaths.md#sp-c143-006
[sp-c143-007]: vues/references-strangepaths.md#sp-c143-007
[sp-c143-008]: vues/references-strangepaths.md#sp-c143-008
[sp-c194368-006]: vues/references-strangepaths.md#sp-c194368-006
[sp-c19690-024]: vues/references-strangepaths.md#sp-c19690-024
[sp-c223621-002]: vues/references-strangepaths.md#sp-c223621-002
[sp-c223621-010]: vues/references-strangepaths.md#sp-c223621-010
[sp-c223621-019]: vues/references-strangepaths.md#sp-c223621-019
[sp-c223621-033]: vues/references-strangepaths.md#sp-c223621-033
[sp-c26703-020]: vues/references-strangepaths.md#sp-c26703-020
[sp-ce55404-013]: vues/references-strangepaths.md#sp-ce55404-013
[sp-ce55404-014]: vues/references-strangepaths.md#sp-ce55404-014
[stations_services.principe]: vues/parametres-liaisons.md#stations_services.principe
[t17022773-001]: vues/references-hfr-2008.md#t17022773-001
[t17374091-001]: vues/references-hfr-2009.md#t17374091-001
[t17405319-008]: vues/references-hfr-2009.md#t17405319-008
[t17421340-021]: vues/references-hfr-2009.md#t17421340-021
[t17424164-021]: vues/references-hfr-2009.md#t17424164-021
[t17424164-026]: vues/references-hfr-2009.md#t17424164-026
[t17527282-076]: vues/references-hfr-2009.md#t17527282-076
[t17527282-082]: vues/references-hfr-2009.md#t17527282-082
[t17527282-084]: vues/references-hfr-2009.md#t17527282-084
[t17527282-085]: vues/references-hfr-2009.md#t17527282-085
[t22439601-005]: vues/references-hfr-2010.md#t22439601-005
[t22439601-008]: vues/references-hfr-2010.md#t22439601-008
[t22439601-018]: vues/references-hfr-2010.md#t22439601-018
[t23852960-004]: vues/references-hfr-2010.md#t23852960-004
[t28163402-001]: vues/references-hfr-2011.md#t28163402-001
[t28163402-006]: vues/references-hfr-2011.md#t28163402-006
[t28163402-014]: vues/references-hfr-2011.md#t28163402-014
[t28163402-015]: vues/references-hfr-2011.md#t28163402-015
[t30474412-001]: vues/references-hfr-2012.md#t30474412-001
[t30532391-007]: vues/references-hfr-2012.md#t30532391-007
[t30532391-009]: vues/references-hfr-2012.md#t30532391-009
[t30532391-010]: vues/references-hfr-2012.md#t30532391-010
[t30532391-019]: vues/references-hfr-2012.md#t30532391-019
[t30532391-022]: vues/references-hfr-2012.md#t30532391-022
[t30532391-024]: vues/references-hfr-2012.md#t30532391-024
[t30532391-025]: vues/references-hfr-2012.md#t30532391-025
[t30532391-027]: vues/references-hfr-2012.md#t30532391-027
[t30532391-041]: vues/references-hfr-2012.md#t30532391-041
[t30532391-048]: vues/references-hfr-2012.md#t30532391-048
[t30532391-050]: vues/references-hfr-2012.md#t30532391-050
[t30532391-056]: vues/references-hfr-2012.md#t30532391-056
[t30532391-065]: vues/references-hfr-2012.md#t30532391-065
[t30532391-066]: vues/references-hfr-2012.md#t30532391-066
[t30532391-072]: vues/references-hfr-2012.md#t30532391-072
[t30532391-073]: vues/references-hfr-2012.md#t30532391-073
[t30532391-114]: vues/references-hfr-2012.md#t30532391-114
[t30533724-005]: vues/references-hfr-2012.md#t30533724-005
[t30533724-007]: vues/references-hfr-2012.md#t30533724-007
[t30580989-025]: vues/references-hfr-2012.md#t30580989-025
[t30580989-026]: vues/references-hfr-2012.md#t30580989-026
[t30580989-030]: vues/references-hfr-2012.md#t30580989-030
[t31375394-001]: vues/references-hfr-2012.md#t31375394-001
[t31375394-003]: vues/references-hfr-2012.md#t31375394-003
[t31375394-004]: vues/references-hfr-2012.md#t31375394-004
[t31375394-007]: vues/references-hfr-2012.md#t31375394-007
[t31375394-008]: vues/references-hfr-2012.md#t31375394-008
[t31375394-009]: vues/references-hfr-2012.md#t31375394-009
[t33711338-016]: vues/references-hfr-2013.md#t33711338-016
[t33711338-017]: vues/references-hfr-2013.md#t33711338-017
[t33763388-004]: vues/references-hfr-2013.md#t33763388-004
[t33763388-008]: vues/references-hfr-2013.md#t33763388-008
[t33763388-012]: vues/references-hfr-2013.md#t33763388-012
[t33767417-005]: vues/references-hfr-2013.md#t33767417-005
[t33767417-007]: vues/references-hfr-2013.md#t33767417-007
[t33767417-008]: vues/references-hfr-2013.md#t33767417-008
[t33767417-010]: vues/references-hfr-2013.md#t33767417-010
[t33767417-011]: vues/references-hfr-2013.md#t33767417-011
[t33767417-014]: vues/references-hfr-2013.md#t33767417-014
[t33767417-015]: vues/references-hfr-2013.md#t33767417-015
[t33767417-016]: vues/references-hfr-2013.md#t33767417-016
[t33767417-017]: vues/references-hfr-2013.md#t33767417-017
[t33767417-018]: vues/references-hfr-2013.md#t33767417-018
[t33767417-020]: vues/references-hfr-2013.md#t33767417-020
[t33767417-022]: vues/references-hfr-2013.md#t33767417-022
[t33767417-024]: vues/references-hfr-2013.md#t33767417-024
[t33767417-025]: vues/references-hfr-2013.md#t33767417-025
[t33767417-026]: vues/references-hfr-2013.md#t33767417-026
[t33767417-031]: vues/references-hfr-2013.md#t33767417-031
[t33767417-032]: vues/references-hfr-2013.md#t33767417-032
[t33767417-034]: vues/references-hfr-2013.md#t33767417-034
[t33767417-035]: vues/references-hfr-2013.md#t33767417-035
[t33767417-037]: vues/references-hfr-2013.md#t33767417-037
[t33767417-040]: vues/references-hfr-2013.md#t33767417-040
[t33767417-043]: vues/references-hfr-2013.md#t33767417-043
[t33767417-044]: vues/references-hfr-2013.md#t33767417-044
[t33767417-045]: vues/references-hfr-2013.md#t33767417-045
[t33767417-046]: vues/references-hfr-2013.md#t33767417-046
[t33767417-048]: vues/references-hfr-2013.md#t33767417-048
[t33767417-049]: vues/references-hfr-2013.md#t33767417-049
[t33767417-050]: vues/references-hfr-2013.md#t33767417-050
[t33767417-053]: vues/references-hfr-2013.md#t33767417-053
[t33767417-055]: vues/references-hfr-2013.md#t33767417-055
[t38300570-004]: vues/references-hfr-2014.md#t38300570-004
[t38300570-007]: vues/references-hfr-2014.md#t38300570-007
[t38300570-008]: vues/references-hfr-2014.md#t38300570-008
[t38300570-020]: vues/references-hfr-2014.md#t38300570-020
[t38654176-002]: vues/references-hfr-2014.md#t38654176-002
[t38976009-062]: vues/references-hfr-2014.md#t38976009-062
[t38976009-063]: vues/references-hfr-2014.md#t38976009-063
[t40103369-004]: vues/references-hfr-2014.md#t40103369-004
[t40103369-005]: vues/references-hfr-2014.md#t40103369-005
[t40103369-006]: vues/references-hfr-2014.md#t40103369-006
[t40103369-014]: vues/references-hfr-2014.md#t40103369-014
[t43293132-018]: vues/references-hfr-2015.md#t43293132-018
[t43293132-022]: vues/references-hfr-2015.md#t43293132-022
[t47347835-001]: vues/references-hfr-2016.md#t47347835-001
[t47347835-002]: vues/references-hfr-2016.md#t47347835-002
[t53432851-035]: vues/references-hfr-2018.md#t53432851-035
[t53432851-047]: vues/references-hfr-2018.md#t53432851-047
[t53432851-050]: vues/references-hfr-2018.md#t53432851-050
[t53525291-063]: vues/references-hfr-2018.md#t53525291-063
[t53525291-065]: vues/references-hfr-2018.md#t53525291-065
[t53525291-069]: vues/references-hfr-2018.md#t53525291-069
[t55290202-002]: vues/references-hfr-2018.md#t55290202-002
[t55290202-005]: vues/references-hfr-2018.md#t55290202-005
[t55290202-012]: vues/references-hfr-2018.md#t55290202-012
[t55290202-013]: vues/references-hfr-2018.md#t55290202-013
[t55290202-014]: vues/references-hfr-2018.md#t55290202-014
[t55290202-016]: vues/references-hfr-2018.md#t55290202-016
[t55290202-017]: vues/references-hfr-2018.md#t55290202-017
[t55290202-019]: vues/references-hfr-2018.md#t55290202-019
[t55290202-021]: vues/references-hfr-2018.md#t55290202-021
[t55290202-024]: vues/references-hfr-2018.md#t55290202-024
[t55290202-033]: vues/references-hfr-2018.md#t55290202-033
[t55774363-024]: vues/references-hfr-2019.md#t55774363-024
[t55774363-056]: vues/references-hfr-2019.md#t55774363-056
[t55774363-059]: vues/references-hfr-2019.md#t55774363-059
[t57003057-004]: vues/references-hfr-2019.md#t57003057-004
[t60093543-001]: vues/references-hfr-2020.md#t60093543-001
[t60093543-007]: vues/references-hfr-2020.md#t60093543-007
[t60093543-012]: vues/references-hfr-2020.md#t60093543-012
[t60280981-001]: vues/references-hfr-2020.md#t60280981-001
[t60280981-005]: vues/references-hfr-2020.md#t60280981-005
[t67011549-002]: vues/references-hfr-2022.md#t67011549-002
[t69809124-012]: vues/references-hfr-2023.md#t69809124-012
[t70023496-009]: vues/references-hfr-2024.md#t70023496-009
[t73105957-012]: vues/references-hfr-2025.md#t73105957-012
[t73867083-001]: vues/references-hfr-2025.md#t73867083-001
[t73867083-031]: vues/references-hfr-2025.md#t73867083-031
[t73867083-034]: vues/references-hfr-2025.md#t73867083-034
[t73867083-035]: vues/references-hfr-2025.md#t73867083-035
[t73867083-039]: vues/references-hfr-2025.md#t73867083-039
[t74556255-008]: vues/references-hfr-2026.md#t74556255-008
[t74556255-012]: vues/references-hfr-2026.md#t74556255-012
[t74556255-013]: vues/references-hfr-2026.md#t74556255-013
[t75234865-003]: vues/references-hfr-2026.md#t75234865-003
[t7646660-003]: vues/references-hfr-2006.md#t7646660-003
[t8516125-026]: vues/references-hfr-2006.md#t8516125-026
[t8516125-034]: vues/references-hfr-2006.md#t8516125-034
[t8516125-036]: vues/references-hfr-2006.md#t8516125-036
[t8516125-037]: vues/references-hfr-2006.md#t8516125-037
[t8790495-001]: vues/references-hfr-2006.md#t8790495-001
[t8790495-002]: vues/references-hfr-2006.md#t8790495-002
[t8790495-007]: vues/references-hfr-2006.md#t8790495-007
[t9706608-005]: vues/references-hfr-2006.md#t9706608-005
