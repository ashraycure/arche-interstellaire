# 02 — Géométrie et rotation

## En bref

L'arche est un assemblage de six objets de révolution enfilés sur un même axe : le corps, le Moyeu, le bouclier carburant, le mât, la corolle et le bouclier d'eau [S arche.nombre_objets]. Des câbles relient le tout [S t58377840-006].

Le corps, où vivent les habitants, est un cylindre de 10 000 m de long et de 5000 m de rayon [S corps.longueur, corps.rayon]. Vu de profil, c'est donc un carré. Ses deux bouts sont creusés par des fonds rentrants qui se rejoignent près de l'axe en un tunnel étroit, le col [S corps.forme]. Le bouclier carburant, une montagne de glace, s'engage de 3100 m dans le creux avant, sans en épouser le fond, et dépasse de 5100 m [S t55774363-039, t55774363-040]. À l'arrière, la corolle motrice s'évase jusqu'à 8000 m de l'axe [S arche.rayon_hors_tout].

Le corps et le Moyeu tournent ensemble, en 2 minutes et 22 secondes, pour recréer au sol la pesanteur terrestre [S corps.periode_rotation, moyeu.rotation]. Tout le reste est immobile. Sur l'axe, on flotte.

Ce document donne les formes, les cotes et la position de chaque pièce, de façon à pouvoir tracer l'arche, puis explique ce que la rotation change pour ses habitants et pour son pilotage.

## Repère et conventions

- L'axe **x** est l'axe de révolution. Son origine est le centre du corps ; il est positif vers la **proue**, l'avant au départ, et négatif vers la **poupe**, où se trouve la corolle au départ. Sur les schémas en anglais, les pointes du mât sont nommées « bow pole » à l'avant et « stern pole » à l'arrière [S t24363491-032].
- **r** est la distance à l'axe. L'altitude d'un point de l'intérieur, comptée depuis le sol, vaut donc à peu près 5000 m moins r [S corps.rayon].
- Ce repère est une convention du projet. Les longueurs viennent des plans cotés de l'auteur. Quand une position n'y est pas cotée, elle a été mesurée sur le dessin, à 50 m près environ, avec pour échelle les 10 000 m du corps [S corps.longueur] ; elle est alors marquée comme déduite.

Le plan de référence est celui de février 2019 (`t55774363-01.png`). Il reprend sans changement de cote la page 20 de l'exposé de septembre 2015 [S pdf-t43183187-01-082, pdf-t43183187-01-083] ; l'auteur a republié la partie arrière, sans réserve, en mai 2026 (`t74653641-01.png`).

## Les six objets

L'auteur a résumé lui-même la structure en 2019 : trois tores sur le même axe (le corps, le Moyeu, le bouclier carburant), une poutre centrale, une corolle plate et un bouclier d'eau plat ; les câbles peuvent compter pour un septième objet [S t58377840-002, t58377840-005, t58377840-007].

Dire que le corps est un tore, au sens de la topologie, signifie qu'il est percé de part en part. L'enveloppe est fermée, mais on peut voir au travers de l'arche en regardant le long de son axe [S t58377547-001, t58377547-002, t58377547-003].

De la poupe à la proue se succèdent la pointe du mât, le cône gris du bouclier d'eau, les pétales de la corolle, la jupe grise du bouclier d'eau, le corps, le bouclier de glace et la sphère des métaux [S arche.ordre_axial]. Le « double cône gris de part et d'autre de la corolle » est bien le bouclier d'eau borée : l'auteur l'a écrit en 2026 [S t74653641-017]. Les noms « jupe » et « cône arrière » sont ceux du projet.

Les éléments répétés autour de l'axe, dans la structure comme dans la propulsion, vont par douze ou par multiples de douze [S arche.symetrie]. Le paysage intérieur fait exception : il est divisé en trois [S t58495015-006]. Le nombre a été choisi parce qu'il a beaucoup de diviseurs [S sp-290-008].

## Tracer l'arche

### Repères le long de l'axe, au départ

Configuration A1, au début de l'accélération. Les points d'une même pièce se relient par des droites, sauf pour les fonds du corps, dont le profil est donné plus bas.

| Pièce | Repère | x (m) | r (m) | Source |
|---|---|---|---|---|
| Mât | pointe arrière | -12 400 | 0 | [D arche.position_pointe_poupe] |
| Mât | renflement arrière | vers -6200 | 190 | [D mat.rayon_renflement, mat.longueur_fuseau] |
| Mât | jonction des deux fuseaux, palier | 0 | 0 | [D arche.position_palier] |
| Mât | renflement avant | vers +6200 | 190 | [D mat.rayon_renflement, mat.longueur_fuseau] |
| Bouclier d'eau, cône arrière | petit bout | -12 000 | 1000 | [D arche.position_cone_arriere, arche.rayon_cone_arriere] |
| Bouclier d'eau, cône arrière | grand bout, contre le corps | -5000 | 5000 | [D t55774363-047, corolle.rayon_interieur] |
| Corolle | bord extérieur des pétales | -10 200 | 8000 | [D arche.position_bord_corolle] [S arche.rayon_hors_tout] |
| Corolle | attache des pétales | -5000 | 5000 | [D corolle.rayon_interieur] |
| Bouclier d'eau, jupe | bord libre | -6290 | 7230 | [D arche.position_bord_jupe, arche.rayon_bord_jupe] |
| Bouclier d'eau, jupe | attache | -5000 | 5000 | [D t55774363-046, corolle.rayon_interieur] |
| Corps | face arrière, bord | -5000 | 5000 | [S corps.longueur, corps.rayon] |
| Corps | bout arrière du col, face côté axe | -1900 | 500 | [S corps.longueur_col] [D corps.rayon_col] |
| Corps | col, face côté air | -1900 à +1900 | 546 | [S corps.longueur_col] [E corps.rayon_col_face_air] |
| Moyeu | les deux bouts | -1500 et +1500 | 250 à 450 | [S moyeu.longueur, moyeu.rayon_interieur, moyeu.rayon_exterieur] |
| Corps | bout avant du col, face côté axe | +1900 | 500 | [S corps.longueur_col] [D corps.rayon_col] |
| Bouclier carburant | bout intérieur, dans le creux | +1900 | 500 | [D arche.position_fond_bouclier, bouclier_carburant.rayon_petit_bout] |
| Corps | face avant, bord | +5000 | 5000 | [S corps.longueur, corps.rayon] |
| Bouclier carburant | plus grand rayon | +5000 | 5000 | [D bouclier_carburant.rayon_base] |
| Bouclier carburant | face avant, plane | +10 100 | 4000 | [D arche.position_avant_bouclier_a1] [S bouclier_carburant.rayon_avant] |
| Mât | pointe avant | +12 400 | 0 | [D mat.longueur_fuseau] |
| Sphère des métaux | centre d'une boule de 70 m de rayon | +12 500 | 0 | [D arche.position_sphere_metaux, proue.sphere_rayon] |

Quelques précisions pour le modeleur :

- La corolle n'est pas un cône plein, mais douze pétales plats, inclinés de 30° sur l'axe et séparés par des vides [S corolle.nombre_petales, corolle.angle_axe]. Leur forme est décrite dans [Corolle, mât et palier](09-corolle-mat-et-palier.md).
- Les pièces fixes ne touchent pas le corps, qui tourne. Le jeu n'est coté nulle part, et le tableau ci-dessus le néglige. **Règle pour le modèle** : le corps reste en place ; la corolle et le bouclier d'eau reculent ensemble de 20 m vers la poupe : le plan coté de 2015, agrandi, montre la jupe à moins de 10 m de la face arrière du corps et le petit bord des pétales à une trentaine de mètres ; la glace avance d'un bloc de 150 m vers la proue, comme sur le plan de 2019, où son plus grand rayon est vers +5150 m et sa face avant vers +10 180 m. Le mât et la sphère ne bougent pas. Ces décalages font dépasser la glace du cône d'ombre d'une trentaine de mètres au plus, ce qui est négligeable [E geometrie-q07, geometrie-l03].
- Dans le creux avant, le flanc de la glace est un cône droit, alors que le fond du corps est bombé. Un vide les sépare, large d'environ 900 m au plus dans le sens de l'axe : 90 km³ de glace occupent un creux d'environ 136 km³ [D arche.position_fond_bouclier].
- La sphère des métaux est un simple point noir au bout du mât, d'où partent des haubans vers la face avant du bouclier de glace [S t55774363-057, t55774363-059]. Son rayon n'est pas coté : les 70 m du tableau sont mesurés sur ce point, qui n'est peut-être qu'un symbole [D proue.sphere_rayon].
- Le bouclier d'eau est une coque mince : 0,5 à 1 m d'eau borée [S bouclier_eau.epaisseur]. Il se dessine donc comme une surface ; voir [Protection et risques](12-protection-et-risques.md).
- La face avant de la glace porte 12 paraboles radar de 200 m de diamètre. Le diamètre est de l'auteur ; le nombre et la place sont des choix du projet, décrits dans le même document [S radar.diametre] [E radar.nombre_dessine, radar.rayon_cercle].

### La ligne qui fixe la silhouette

Une seule droite touche le bout de la corolle, le bord de la jupe, le bord avant du corps et l'arête avant du bouclier carburant. Elle fait un angle de 11° avec l'axe [S arche.angle_cone_ombre]. C'est la limite d'un **cône d'ombre** : la corolle rayonne une chaleur énorme, et rien ne doit dépasser de cette ligne, sous peine de brûler le corps ou d'évaporer la glace [S t42071033-013]. Tout le vaisseau tient à l'intérieur [S t42071033-078]. C'est aussi la raison pour laquelle on ne peut pas étaler de grands radiateurs autour de l'arche.

Cette contrainte suffit à retrouver des cotes que le plan ne donne pas. La jupe, inclinée de 60° sur l'axe [S bouclier_eau.inclinaison_jupe], s'arrête là où elle rencontre la droite, à 7230 m de l'axe [D arche.rayon_bord_jupe]. De même, le flanc du bouclier carburant descend de 5000 à 4000 m sur 5100 m, ce qui fait le même angle [D bouclier_carburant.demi_angle_avant].

### Longueur hors tout : une cote qui ne correspond plus au dessin

Les plans de 2013 à 2026 portent tous une « longueur hors tout » de 18 000 m [S arche.longueur_hors_tout]. Le dessin dit autre chose. Avec l'échelle du corps, l'arche de 2019 mesure 25 000 m d'une pointe du mât à l'autre [D arche.longueur_tracee]. Les cotes écrites sur ce même plan suffisent d'ailleurs à dépasser 18 000 m : la corolle, le corps et la glace occupent à eux seuls 5200 + 10 000 + 5100 = 20 300 m [D arche.longueur_tracee, arche.position_bord_corolle]. Le projet dessine 25 000 m [E geometrie-q09].

L'explication probable est un oubli. En septembre 2013, l'auteur avait réduit le mât à un seul fuseau de 18 km, qui s'arrêtait juste devant le corps [S fs-4595978-010]. Le mât avant et le long bouclier de glace sont revenus dès 2015, mais pas la cote. Le projet dessine 25 000 m et conserve les 18 000 m comme valeur écrite de l'auteur [E geometrie-c01]. La question reste ouverte pour lui [E geometrie-q01].

### Les quatre configurations du voyage

La diapositive « Configurations de l'Arche » (`t56998013-01.png`), montrée en 2019 et republiée en avril et mai 2026, donne l'arche à quatre moments. Le corps, le Moyeu et le mât ne changent pas. Ce qui change, c'est la glace, consommée peu à peu, et la place de la corolle.

| | A1, début | A2, début | B, vol libre | A3, début |
|---|---|---|---|---|
| Ce que fait l'arche | accélère | accélère | avance sur son élan | freine |
| Corolle | poupe, allumée | poupe, allumée | poupe, éteinte | proue, allumée |
| Bouclier d'eau | poupe | poupe | poupe | proue |
| Glace, de… | +1900 m [D arche.position_fond_bouclier] | +5000 m [D bouclier_carburant.rayon_base] | +5000 m | -5000 m |
| Glace, à… | +10 100 m [D arche.position_avant_bouclier_a1] | +5840 m [D arche.position_avant_bouclier_a2] | +5240 m [D arche.position_avant_bouclier_b] | -5240 m |
| Forme de la glace | bloc entier | disque plat | disque mince | disque mince |
| Sphère des métaux | +12 500 m [D arche.position_sphere_metaux] | +12 500 m | +12 500 m | -12 500 m |
| Centre de masse | +6300 m [D arche.position_centre_masse_a1] | +4100 m [D arche.position_centre_masse_a2] | +2400 m [D arche.position_centre_masse_b] | -2400 m |

La place de la corolle et celle du bouclier d'eau sont celles du schéma [S t74556255-059, t74653641-078, bouclier_eau.position_phases].

En A3, l'arche est donc l'image dans un miroir de ce qu'elle était en B : les positions de la corolle et du bouclier d'eau changent de signe. Le corps, lui, **ne se retourne pas**. L'arche n'a pas à faire demi-tour, ce que sa rotation rendrait très difficile (voir plus bas) : c'est la corolle qui passe de l'arrière à l'avant [S arche.retournement]. Le reste de glace passe alors à la poupe [S bouclier_carburant.position_freinage].

L'épaisseur des disques de glace n'est cotée nulle part. Celle du tableau est calculée à partir de la masse restante ; le dessin les montre un peu plus épais, environ 1100 puis 300 m [D arche.position_avant_bouclier_a2, geometrie-l04]. L'ordre dans lequel la glace est entamée est traité dans [Masses et carburant](10-masses-et-carburant.md), et le passage de la corolle à la proue dans [Corolle, mât et palier](09-corolle-mat-et-palier.md).

## Le corps

### Enveloppe

Le corps est un cylindre fermé, « l'habitacle principal » de l'arche [S sn-arche-de-gilgamesh-002, t55774363-002]. Sa longueur est égale à son diamètre [S sn-arche-de-gilgamesh-005]. Une paroi cylindrique droite de 314 km² porte le sol [S corps.surface_sol] ; elle fait 31,4 km de tour [S corps.circonference].

Le rayon de 5000 m est compté à la face extérieure de la paroi, comme sur les plans où l'auteur écrit « rayon extérieur » [S t42071033-049] ; c'est le choix retenu par le projet, car les calculs de pesanteur prennent aussi 5000 m au sol [E geometrie-q03]. La face intérieure de la paroi, qui est le fond de l'océan, se trouve alors à 4950 m de l'axe [D paroi_perimetrique.rayon_interieur], et la surface de l'eau 25 m plus haut [S ocean.profondeur]. L'écart ne se voit que de près.

Vu de l'extérieur, le corps est noir mat et grenu [S epiderme.couleur]. Les rendus de 2008 et de 2015 le montrent d'un vert olive presque noir ; le projet retient le noir, qui est celui des textes et du dernier rendu, en 2016 [S t14640506-013, pdf-t43183187-01-207] [D paroi-c10]. De trois quarts arrière, l'arche se fond dans le noir de l'espace et on n'en voit presque rien [S t16839090-004]. Un télescope lointain y verrait un astre atypique [S t16839090-009]. La matière et le relief de la coque sont décrits dans [Paroi et structure](03-paroi-et-structure.md).

### Fonds rentrants

Pour obtenir le corps, l'auteur propose d'imaginer un cylindre dont on enfonce les « joues » des deux côtés [S fs-422640-002]. Chaque fond s'enfonce de 3100 m, jusqu'au col [D corps.profondeur_fond]. En coupe, le volume habité ressemble à un diabolo ; de l'extérieur, l'arche reste un cylindre, « comme un diabolo inclus dans un tube » [S fs-422640-003].

Le fond part du bord presque perpendiculairement au sol, sur 200 à 300 m, comme une lèvre. Il s'incline ensuite brusquement et part presque parallèle au sol, puis se redresse peu à peu, jusqu'à descendre presque droit vers l'axe en arrivant au col. Il est bombé vers l'intérieur du corps, donc creux vu de l'espace [S t42071033-055].

Profil mesuré sur le plan de 2019, à relier par une courbe régulière. Il décrit la face du fond tournée vers l'espace. Le plan trace un seul trait ; la face côté air se place 46 m plus à l'intérieur du corps, soit l'épaisseur d'un fond avec son épiderme [E geometrie-q08] [D corps.profil_fond] [S paroi_radiale.epaisseur_totale] :

| r (m) | Profondeur sous la face du corps (m) | Source |
|---|---|---|
| 5000 | 0 | [D corps.profil_fond] |
| 4900 | 20 | [D corps.profil_fond] |
| 4800 | 80 | [D corps.profil_fond] |
| 4700 | 250 | [D corps.profil_fond] |
| 4600 | 500 | [D corps.profil_fond] |
| 4500 | 730 | [D corps.profil_fond] |
| 4250 | 1150 | [D corps.profil_fond] |
| 4000 | 1460 | [D corps.profil_fond] |
| 3500 | 1930 | [D corps.profil_fond] |
| 3000 | 2260 | [D corps.profil_fond] |
| 2500 | 2490 | [D corps.profil_fond] |
| 2000 | 2680 | [D corps.profil_fond] |
| 1500 | 2820 | [D corps.profil_fond] |
| 1000 | 2940 | [D corps.profil_fond] |
| 500 | 3100 | [D corps.profil_fond] |

La position d'un point du fond avant est x = 5000 m moins la profondeur [D corps.profil_fond] ; celle du fond arrière en est l'opposée.

Cette courbe a une raison mécanique. Un fond se comporte comme un fil pesant suspendu près de l'axe et tiré vers l'extérieur par la rotation [S cs-113884-002]. L'auteur a d'abord parlé de chaînette, et de caténoïde pour la surface obtenue, « à peu près » seulement, car la pesanteur varie avec le rayon [S t8719593-026] ; puis, plus justement, de la courbe d'une corde à sauter [S paroi_radiale.profil]. Le caténoïde a aussi l'intérêt d'être une surface minimale, c'est-à-dire la plus petite pour un contour donné [S t8719593-028]. De là viennent les noms « caténoïde » et « alysséide » donnés au corps, soit deux flancs et un cylindre [S cs-18084-002, sp-989-001].

### Volume : dessin et calcul ne se rejoignent pas

L'auteur donne au corps un volume intérieur de 610 km³ [S corps.volume] et à chaque fond une surface de 92 km² [S t55774363-029]. Ces deux valeurs sont celles de fonds coniques, tracés tout droit du bord au col. Avec les fonds bombés que montrent ses plans, on trouve 510 km³ [D corps.volume_trace] et 109 km² [D paroi_radiale.surface_tracee]. Ces volumes ne retirent pas l'épaisseur des parois. Le projet dessine les fonds bombés et affiche 610 km³ comme valeur de l'auteur [E geometrie-q04].

La surface extérieure totale du corps, cylindre et fonds, est de 498 km² pour l'auteur [S arche.surface_exterieure]. Ce chiffre suppose lui aussi des fonds coniques ; avec les fonds dessinés, elle est d'environ 532 km² [D arche.surface_exterieure_tracee].

### Le col

Le col, ou tunnel axial, est le segment droit de 3800 m qui relie les deux fonds au milieu du corps [S corps.longueur_col]. Sa paroi se prolonge à chaque bout par les fonds [S cs-17994-015]. Les figures de structure le montrent formé d'une dizaine d'anneaux mis bout à bout [S pdf-t43183187-01-196, fs-3737252-084]. L'intérieur du col est au vide spatial, hors du Moyeu [S fs-4595042-010].

Trois cotes le concernent, notées R, r et b sur les plans [S t42071033-049, t42071033-050, t42071033-057] :

- **R = 5000 m**, le rayon extérieur du corps [S corps.rayon] ;
- **r = 4550 m**, la distance du Moyeu à la paroi extérieure, ce qui place la face extérieure du Moyeu à 450 m de l'axe [S corps.hauteur_moyeu] ;
- **b = 1000 m**, le diamètre de l'ouverture axiale, au bout du col et à la pointe du bouclier carburant [S moyeu.diametre_evidement].

Le projet donne au col 500 m de rayon côté axe, la moitié de b [D corps.rayon_col]. L'épaisseur de sa paroi n'est pas connue ; elle est prise égale à celle d'un fond, environ 46 m, ce qui place la face côté air vers 546 m [E corps.rayon_col_face_air]. C'est la seule lecture où les trois cotes tiennent ensemble et où il reste un vide entre le Moyeu et le corps. Les plans dessinent pourtant le col plus étroit, à 364 m de l'axe, sans le coter [D corps.rayon_col, geometrie-c03].

Le soleil intérieur entoure le col, du côté habité ; voir [Soleil intérieur](06-soleil-interieur.md).

## Le Moyeu et la région de l'axe

### Un mot, deux sens

Dans les textes et les fiches de lecture des schémas, « moyeu » désigne tantôt le tunnel de 3800 m, tantôt le tube habité qui s'y loge. Cette documentation réserve **col** au premier et **Moyeu** au second [D geometrie-c06].

### Le Moyeu

Le Moyeu est un tube pressurisé, en micropesanteur [S moyeu.definition]. On n'y vit pas, on y travaille [S t8531967-001]. Depuis juillet 2019, ses dimensions sont les suivantes :

| Grandeur | Valeur | Source |
|---|---|---|
| Longueur | 3000 m | [S moyeu.longueur] |
| Rayon extérieur | 450 m | [S moyeu.rayon_exterieur] |
| Rayon intérieur | 250 m | [S moyeu.rayon_interieur] |
| Volume intérieur disponible | 1,25 km³ | [S moyeu.volume_interieur] |
| Niveaux concentriques | 20 | [S moyeu.nombre_niveaux] |
| Hauteur d'un niveau | 10 m | [S moyeu.hauteur_niveau] |
| Surface développée | environ 100 km² | [S moyeu.surface_developpee] |
| Masse | 130 Mt | [S arche.masse_moyeu] |
| Pesanteur | 0,05 g au niveau intérieur, 0,09 g au niveau extérieur | [D moyeu.pesanteur_min] [S moyeu.pesanteur_max] |

Le volume tombe juste si l'on retire les 10 m de la chemise d'eau qui enveloppe le tube [D t57003057-004, t57003057-005, t57003057-021]. Le nombre et la hauteur des niveaux datent de 2010, mais s'accordent avec les 200 m d'épaisseur actuels ; vingt niveaux donneraient alors 132 km² [D geometrie-c07].

Le Moyeu est une structure non organique, en carbone, à fabriquer de toutes pièces, au contraire du corps vivant qui l'entoure [S moyeu.materiau]. Un vide l'en sépare [S moyeu.separation]. Sa largeur n'est pas donnée ; elle serait de 50 m avec les cotes retenues ici [D corps.rayon_col]. L'auteur ne dit pas non plus par quoi les deux sont reliés [E geometrie-q05], ni comment sont fermés les bouts du col et du Moyeu [E geometrie-l05].

Sur le plan de 2019, le Moyeu est figuré par deux rectangles turquoise de part et d'autre du mât, longs d'un tiers du col seulement [S t55774363-036]. C'est à peu près la longueur que l'auteur lui donnait en 2009. Le texte de juillet 2019, plus récent et plus précis, l'emporte : on dessine 3000 m [E geometrie-q06].

Le Moyeu est difficilement habitable à long terme, sauf urgence : la pesanteur y est trop faible [S fs-3230222-007]. L'auteur ne croit pas non plus qu'on puisse y élever des milliers d'espèces, faute d'en connaître les effets [S t73341136-006]. L'usage du Moyeu est décrit dans [Population et vie à bord](17-population-et-vie-a-bord.md) et dans [Énergie et chaleur](11-energie-et-chaleur.md).

### De l'axe vers le sol

La coupe de la région de l'axe (`fs-3934122-02.png`) montre, en s'éloignant de l'axe :

1. le mât, fixe, avec le palier central [S fs-4595042-041] ;
2. des câbles, puis la **cage d'écureuil**, une cage de tiges parallèles à l'axe qui reçoit la poussée [S fs-4595042-041, cage_ecureuil.definition] ;
3. le Moyeu, cylindre creux juste à l'extérieur de la cage, avec une liaison très mince à barreaux au droit du palier [S t30748051-082, t30748051-083] ;
4. un vide, puis la paroi du col, d'où partent les fonds [S moyeu.separation, fs-3934122-028] ;
5. le soleil intérieur, posé contre le col du côté de l'atmosphère [S t55774363-035].

Près de chaque bout de la cage, des schémas de 2006 à 2008 dessinent un groupe de trois anneaux d'amarrage, reliés à la paroi du col par des câbles obliques croisés, avec des renforts épais sur la face extérieure de cette paroi [S sp-1248-044, sp-1248-045, sp-1248-046]. Voir [Corolle, mât et palier](09-corolle-mat-et-palier.md).

Ce dispositif est symétrique par rapport à l'axe et par rapport au plan du palier [S t30748051-084]. Le palier est au centre du corps, là où se rejoignent les deux fuseaux du mât [D arche.position_palier].

L'ouverture autour du mât sert à insérer les paliers et à laisser le mât s'incliner légèrement pour orienter la poussée [S t14640506-007, t14640506-009].

### Pistes ouvertes

En 2025, l'auteur envisage de découper le Moyeu en segments cylindriques de quelques dizaines de mètres de large et de quelques centaines de mètres de diamètre [S t72340518-006, t72340518-007]. Il regarde aussi du côté de Chrysalis, un projet d'habitat dû à d'autres, fait de coques concentriques : moins pour son zonage que pour ses couches tournant à des vitesses différentes [S t73341136-001, t73341136-003].

## Pourquoi cette forme et cette taille

**La taille vient du regard.** L'arche doit être assez vaste pour que, debout à l'intérieur, on ait l'impression d'être dehors [S t75582952-005]. L'auteur appelle « horizon visuel » cette exigence, « qui dimensionne tout le projet » [S t75582952-006]. Sur Terre, le regard porte à une dizaine de kilomètres en ordre de grandeur ; le diamètre du corps reprend cette distance [S arche.horizon_visuel, t53448408-002]. Pour un trajet qui se compte en siècles, c'est la condition pour effacer le sentiment d'enfermement [S yt-cZlJAk8DUvQ-046].

La même taille offre la place nécessaire au nombre d'habitants [S sp-843-024]. Mais l'ordre du raisonnement compte : les dimensions sont fixées avant la population, et seraient à la limite exigibles pour une seule personne [S t8584571-007, t8584571-008]. L'auteur reconnaît qu'une arche plus petite serait plus facile à construire, et que celle qui se fera sera peut-être plus petite [S t8601377-004, t8601377-001]. Il a examiné un rayon de 1 km et l'a jugé insuffisant [S t8525564-019]. La taille minimale acceptable reste pour lui une question ouverte [S fs-1788686-001]. Ces idées sont développées dans [Principes de conception](15-principes-de-conception.md).

**Le cylindre vient de la rotation.** L'auteur situe l'arche parmi les cylindres d'O'Neill, avec quelques différences [S t58953766-001]. Une sphère aurait un meilleur rapport entre volume et surface, mais ne donnerait pas une pesanteur uniforme au sol [S t8601377-003, sp-ce232-012]. Un tore, comme celui de Stanford, poserait un toit au-dessus des têtes et multiplierait les raccords dans une structure vivante [S fs-333904-024, fs-333904-023], et la poutre centrale qui transmet la poussée demande de toute façon un intérieur ouvert [S t58053251-076, t58053251-077]. Une section carrée, aussi longue que large, donne le meilleur rapport entre le volume et la surface de paroi à construire [S t7640805-020].

**Les fonds rentrants** apparaissent fin 2005. Avec un simple cylindre, le moyeu aurait dû courir sur 10 km [S t7647180-002]. Un moyeu court se construit avec moins d'effort et n'a pas besoin de parois épaissies contre le flambage, c'est-à-dire contre le risque de plier sous la charge [S t7647180-005, t7647180-007]. Un cylindre droit n'offrirait pas non plus de paroi froide ni de pression variant avec l'altitude [S t8719593-005]. Enfin, les creux laissent plus de débattement au mât [S fs-4595042-002].

**Quelques comparaisons de l'auteur.** Le volume de l'arche est à peu près celui d'un cumulo-nimbus [S t9043273-001]. Vue de face, l'arche se compare à Paris, dont la silhouette est à peine plus large que le corps [S t8574490-007]. En comptant tous ses niveaux, du centre à la périphérie, elle offre un espace de circulation comparable à un département français de taille moyenne [S t53525291-026] ; les surfaces développées décuplent en effet le rayon où l'on peut se déplacer [S t53525291-025]. Le plus long périple au sol, un tour complet, fait une trentaine de kilomètres [S t20236183-005].

## La rotation

### Vitesse et pesanteur

Un long voyage, à plus forte raison sur plusieurs générations, ne s'envisage qu'avec une pesanteur artificielle [S fs-4084219-001] : un an en apesanteur est déjà une limite extrême, même pour des athlètes [S t7641828-004]. La masse de l'arche est bien trop faible pour attirer ses habitants. La seule solution est de les faire tourner sur la face intérieure d'un cylindre : la force centrifuge les plaque au sol [S sp-article-fr-168, sn-arche-interstellaire-article-182].

| Grandeur | Valeur | Source |
|---|---|---|
| Pesanteur au sol | 9,81 m/s², comme sur Terre | [S corps.pesanteur_sol] |
| Vitesse angulaire | 0,044 rad/s | [S corps.vitesse_angulaire] |
| Durée d'un tour | 142 s, soit 2 min 22 s | [S corps.periode_rotation, sn-arche-interstellaire-article-186] |
| Tours par minute | environ 0,4 | [S corps.frequence_rotation] |
| Vitesse du sol | 220 m/s, soit 800 km/h | [S corps.vitesse_tangentielle] |

Le rayon doit aussi être assez grand pour que l'on ne sente pas trop l'effet de Coriolis entre la tête et les pieds [S fs-4084433-002]. Interrogé sur une pesanteur plus forte, l'auteur juge qu'une vie normale est inenvisageable au-delà de 2 g [S sp-c8313-006].

La vitesse angulaire est choisie pour que l'accélération au rayon de 5000 m égale la pesanteur terrestre ; elle reste constante [S t40113687-001, t33711467-002]. L'accélération est proportionnelle à la distance à l'axe, g(r) = ω² r. À l'altitude z, elle vaut donc la pesanteur du sol multipliée par (1 − z/R) [S t10099649-002, fs-1798321-004].

| Lieu | r (m) | Pesanteur |
|---|---|---|
| Axe | 0 | 0 [S t8411263-005] |
| Moyeu, niveau intérieur | 250 | 0,05 g [D moyeu.pesanteur_min] |
| Moyeu, niveau extérieur | 450 | 0,09 g [S moyeu.pesanteur_max] |
| À mi-hauteur | 2500 | 0,5 g [D t10099649-002, sp-292-061] |
| Sol | 5000 | 1 g [S corps.pesanteur_sol] |

Conséquence utile aux circuits : comme la pesanteur s'annule sur l'axe, faire monter de l'eau du sol au Moyeu, sur 5000 m, demande autant de travail que la monter de 2500 m sur Terre [S t11770678-047, t11770783-020].

### Sens de rotation

Vu de la poupe en regardant vers la proue, le corps tourne dans le sens inverse des aiguilles d'une montre ; pour un habitant, le sol avance vers l'est [D corps.sens_rotation]. L'auteur ne l'a pas écrit. Ses coupes portent toutes une flèche dans ce sens, sans préciser de quel bout on regarde ; la carte de l'intérieur et le schéma climatique de 2020 ont permis de choisir. La rotation vers l'est se lit directement sur la section ; le bout d'où l'on regarde est supposé, et la question lui reste posée [E geometrie-q02].

### Ce qui tourne et ce qui ne tourne pas

Tournent ensemble le corps, le Moyeu, la cage d'écureuil et les câbles qui les lient à la paroi. Le mât est fixe [S fs-4595042-048, fs-4595042-047]. La corolle, le bouclier d'eau et le bouclier carburant, portés par le mât, le sont aussi [S cs-112268-019, cs-112268-018, fs-3930449-001].

Ce partage évite un poids inutile. Une corolle en rotation serait soumise à une force centrifuge énorme, qu'il faudrait contenir par une structure renforcée sans aucun bénéfice [S t14640506-004, sn-arche-de-gilgamesh-023]. Le même raisonnement vaut pour la glace [S sn-arche-de-gilgamesh-025]. Le moment d'inertie de la corolle, qui mesure sa résistance à la mise en rotation, dépasse d'ailleurs celui du corps [S t8818961-011]. En 2013, l'auteur a seulement envisagé de donner au bouclier carburant une très légère rotation, pour le stabiliser [S fs-4595042-029].

Le Moyeu, d'abord prévu fixe, tourne avec le corps depuis 2006. L'énergie passe ainsi sans contact glissant, et hommes et matériel vont librement de l'un à l'autre [S fs-1445172-009, fs-1445172-015]. Une pesanteur faible mais non nulle est aussi jugée commode, notamment pour l'agriculture intensive [S t8814303-010]. Qui voudrait une zone sans aucune pesanteur l'installerait sur le mât [S t8814303-013]. La masse de l'arche n'y crée qu'une attraction infime, de l'ordre d'un millionième de g [S arche.pesanteur_propre].

### Lancer et entretenir la rotation

Une fois lancée, la rotation se maintient d'elle-même, sans dépense d'énergie [S fs-3007317-001, t38382514-004]. Il faut seulement compenser les frottements internes, que l'auteur estime faibles sans les avoir calculés [S t8818089-007, t8818089-008]. Elle s'accélère un peu quand des masses montent vers le Moyeu et ralentit quand elles redescendent, avec un bilan nul [S fs-3007945-001]. L'air tourne avec le reste, par inertie [S t10144871-003].

En 2005, l'auteur envisageait de lancer et de corriger la rotation par des tuyères à vapeur placées en périphérie, alimentées par la glace du chantier [S fs-309411-015, fs-309411-016, fs-309411-017]. La mise en rotation pendant la croissance est décrite dans [Construction et croissance](13-construction-et-croissance.md).

## L'arche est un gyroscope

Le corps, 20 Gt en rotation, est « un énorme gyroscope » [S t49830828-002, arche.masse_corps]. Son moment d'inertie est de l'ordre de 3,5 × 10²⁰ kg·m² [S corps.moment_inertie]. Un gyroscope garde son axe : c'est un avantage pour la stabilité [S fs-670746-004], et une difficulté pour manœuvrer.

- **On ne retourne pas l'arche.** Elle se mettrait à précesser, son axe décrivant un cône comme celui d'une toupie, avec des gens à l'intérieur [S t49830828-004]. L'axe reste parallèle à lui-même pendant tout le trajet [S sn-arche-interstellaire-article-207]. Le réorienter coûterait cher [S fs-3927662-006].
- **La poussée doit être bien placée.** Exercée hors du centre de masse, elle ferait précesser l'ensemble, d'autant plus que la poussée est forte et l'écart grand [S t8818961-028]. Parallèle à l'axe, elle tolère un certain décalage ; de biais et décentrée, elle serait catastrophique [S sp-911-065]. L'arche règle donc en permanence la poussée des différents points de la corolle, idée venue d'un participant [S t8822751-001].
- **Le palier transmet la poussée en un seul point**, le plus petit possible, pour limiter les frottements qui entraîneraient peu à peu la corolle [S sn-arche-interstellaire-article-205, t8794933-001]. Le couple restant est annulé en déviant légèrement une petite part des jets [S t8794933-002, t8818961-020].

Un point reste sans réponse. Le centre de masse est loin en avant du palier : 6300 m au départ, encore 2400 m en vol libre [D arche.position_centre_masse_a1, arche.position_centre_masse_b]. L'auteur l'avait vu en 2013, et avait alors déplacé le palier vers l'avant [S fs-4595086-001, fs-4595086-002]. Ses plans l'ont ramené au centre dès 2015, sans explication [D propulsion-c13].

### Équilibrer les masses

Un cylindre qui tourne ne supporte aucun **balourd**, c'est-à-dire aucune masse mal répartie autour de l'axe. C'est pourquoi l'arche est symétrique à un très haut degré [S t27738732-005, fs-4598135-059]. Des falaises de 100 m, par exemple, sont exclues [S t63182829-001].

L'océan résout l'essentiel du problème. L'auteur le compare à une « quille liquide » : l'eau se répartit d'elle-même, et une plate-forme flottante déplace exactement son propre poids [S t58495015-002, sp-905-012]. Le découpage du paysage en trois secteurs semblables est lui aussi symétrique. Il ne reste qu'un écart infime, près des cloisons, là où des masses s'approchent du centre [S t58495015-007, t58495015-005]. La structure peut enfin se régler partout en tension, dans une mesure qui dépasse de loin tout déséquilibre dû aux habitants [S fs-4598135-060]. L'objection d'un corps unique à équilibrer parfaitement n'inquiète pas l'auteur : on met justement des satellites en rotation pour les stabiliser [S t8801555-001]. L'arche, écrit-il, est « un monde de câbles » [S fs-4598135-058].

Un cas est plus délicat : descendre une plate-forme entière du Moyeu jusqu'au sol. Elle gagne de la vitesse aux dépens du corps, dont la rotation ralentit, d'où une baisse passagère de la pesanteur, « point faible du dispositif » [S t44357407-049, t44357407-052]. On remplit ses ballasts d'eau pendant la manœuvre [S t44357407-051].

### Annuler l'effet gyroscopique : une piste

En 2012, l'auteur a envisagé un **rotor contrarotatif** : 24 masses de 1 Mt disposées en deux couronnes étoilées, devant et derrière le corps, sur un cercle de 100 km de rayon, tournant en sens inverse à la même vitesse [S rotor_contrarotatif.nombre_masselottes, rotor_contrarotatif.masse_masselotte, rotor_contrarotatif.rayon]. Chacune tirerait 200 GN sur un câble en nanotubes de carbone de 1,6 m de diamètre [S rotor_contrarotatif.tension_cable, fs-3927736-015]. Avec deux éléments tournant en sens contraires, la précession disparaît [S t32526944-001]. L'auteur se demandait lui-même si cela en valait la peine [S t32528225-001], et aucun plan ne montre ce rotor.

À l'inverse, il a proposé d'exploiter une très légère précession, ou une rotation à peine excentrée, pour créer une marée artificielle dans l'océan [S sp-ce228-026, sn-sol-de-l-arche-056]. C'est resté une idée.

## Vivre dans un monde qui tourne

### La verticale

Partout à l'intérieur, on se tient debout la tête vers l'axe [S fs-5744621-055]. Le sol remonte devant soi et derrière soi, et l'antipode occupe toute la voûte du ciel, à 10 km, comme vu d'un avion de ligne [S corps.distance_antipode, t75583650-006]. Pour se figurer cet intérieur, l'auteur propose en 2007 de partir du tore de Stanford : un diamètre 6 fois plus grand, une largeur égale au diamètre, et « un "toit" qui va jusqu'à l'axe dans le plan médian » [S t12001409-003, t12001409-004, t12001409-006]. Autrement dit, à mi-longueur du corps, l'espace libre monte jusqu'au col et à son soleil. L'intérieur offre ainsi des centaines de kilomètres de balades à tous les degrés de pesanteur [S t7643861-014].

La poussée du moteur s'exerce le long de l'axe, donc à l'horizontale pour un habitant [S t8548062-002]. Elle est minuscule : l'équivalent de quelques grammes pour une personne de 70 kg [S fs-303200-003]. L'eau de l'océan s'incline d'autant, et les plates-formes qui flottent dessus avec elle, si bien que la verticale ressentie reste perpendiculaire au sol [S t49828372-014, t49828372-015, t40107265-001]. Les dénivelés sont donnés dans [Sol et océan](04-sol-et-ocean.md).

Sur les parois des fonds, on peut marcher et grimper à pesanteur intermédiaire [S t33779529-010]. À l'extérieur, la pesanteur est inversée : tout ce qui s'accroche à la coque pend comme à un plafond, et tomberait dans l'espace [S t33779529-006, t14272236-014].

### Coriolis

Dans un repère qui tourne, un objet en mouvement semble dévié : c'est l'effet de Coriolis. Il est bien plus marqué dans l'arche que sur Terre, à cause du petit rayon et de la rotation rapide [S fs-304115-034]. Sa direction diffère aussi. Pour un vent soufflant autour de l'arche, la déviation est verticale, et non horizontale [S fs-2542856-005]. Pour un air qui monte, elle est de côté [S fs-1797770-017]. Le long de l'axe, du nord au sud, il n'y en a aucune [S fs-304115-035].

L'effet concerne surtout l'air. Un courant ascendant est rabattu en turbulences, sur un rayon d'environ 20 cm pour les mouvements lents [S fs-1797770-018, fs-1797770-019] ; voir [Climat et vivant](07-climat-et-vivant.md). L'accélération de Coriolis vaut deux fois la vitesse angulaire multipliée par la vitesse de l'objet : pour de la vapeur montant à 1 m/s, environ 0,09 m/s², soit un centième de la pesanteur [S t11996177-024, t11996177-025]. À l'échelle d'une personne ou d'un animal, il reste faible [S t7647180-025].

Deux estimations de l'auteur ne se retrouvent pas au calcul. Un ballon tiré dans le sens de la rotation va plus loin, et dans l'autre sens il retombe plus vite [S fs-671701-005]. L'auteur chiffre cet effet, en 2006, à quelques millimètres sur quelques dizaines de mètres [S fs-671701-006]. Avec sa propre vitesse angulaire, un tir à 20 m/s sur 30 m dévie plutôt de 2 m en hauteur ; un tir le long de l'axe est bien moins touché [D geometrie-c13]. Son calcul du décalage à la chute, lors d'un saut de 5 m, donne 40 microns, par suite d'une division en trop. Avec ses propres données, on trouve de l'ordre du décimètre [D geometrie-c09].

### Voler et tomber

Celui qui quitte le sol garde sa vitesse et retombe, comme s'il pesait son poids [S t33744811-002]. Les oiseaux, partis du sol, volent donc normalement près de la surface, et en quasi-apesanteur s'ils montent jusqu'au centre [S t33711338-030, t33711338-031].

Partir du Moyeu est différent. On y flotte presque, et c'est l'air, en tournant, qui entraîne le sauteur et le précipite peu à peu vers le sol [S t33744811-005]. Un corps que l'air n'entraînerait pas resterait suspendu à toute altitude, remarque d'un participant que l'auteur a reprise [S t10146094-001]. Un objet très bien profilé tombe donc moins vite [S t10146007-001].

L'auteur a simulé une chute libre :

- il faut près d'une minute pour parcourir les 100 premiers mètres [S t10120651-003] ;
- on atteint 500 m, altitude conseillée pour ouvrir le parachute, au bout de 250 s [S corps.duree_chute, t33711467-009] ;
- sans parachute, on toucherait le sol à 35 m/s, contre 40 m/s sur Terre [S corps.vitesse_impact] ;
- à une vitesse de chute de 200 km/h, le vent de côté augmente de 8 à 10 km/h par seconde, ce qui paraît supportable [S t10148746-006, t10148746-007].

Ces calculs supposent un corps de 80 kg et de 1,79 m, avec un coefficient de traînée de 1 et un air moins dense en altitude [S sn-atmosphere-de-l-arche-007, sn-atmosphere-de-l-arche-008, sn-atmosphere-de-l-arche-010]. L'auteur ne dit pas d'où part le sauteur. Depuis la paroi du Moyeu, à 450 m de l'axe, le projet trouve 225 s au lieu de 250, dont 18 s pour les 100 premiers mètres ; en partant plus près de l'axe, on retrouve ses chiffres [E geometrie-l07]. Avec un parapente ou une aile donnant une finesse d'environ 6,2, un saut de 5000 m permettrait un tour complet de l'arche [S t10124290-005, t10124290-006]. Au départ du Moyeu, un planeur ne descend pas ; puis le poids revient et l'air siffle aux oreilles [S t7643861-041, t7643861-043].

> **Dans les récits.** Les nouvelles de 2012 font entrer le visiteur par le centre du Moyeu : le plafond du tunnel d'arrivée devient le plancher, et la verticale bascule de 180° [S t30532391-075, t30532391-076]. Le passage du mât fixe au Moyeu tournant y porte le nom de « dessus dessous » [S t30532391-073]. Depuis le quai des navettes, la coque qui défile ressemble à un fleuve d'eau calme et noire [S t17860802-026]. Ce sont des illustrations, pas des plans.

### Et si l'arche était posée ?

L'auteur s'est prêté à l'exercice en 2016. Couchée sur une planète, l'arche ferait subir à ses habitants, à chaque tour, une pesanteur passant de la somme à la différence des deux [S t44369227-005]. Dressée sur un bout, elle verrait la surface de son océan se creuser en parabole [S t44369227-007].

## Historique

### Avant l'arche actuelle

La réflexion est partie d'un tore de type Stanford, puis d'une cavité en forme de citron creusée dans un astéroïde [S t58053251-002, t58053251-005]. Un astéroïde est toutefois trop peu cohésif pour tourner sans voler en éclats [S fs-3590159-003, fs-4086965-002]. À l'été 2005, l'arche est un cylindre, proche de ceux d'O'Neill ou du *worldship* de Bond et Martin [S t58053251-010, t58053251-011].

| Date | Longueur | Rayon | Remarque |
|---|---|---|---|
| juillet 2005 | 50 km | 25 km | aussi large que long [S fs-299666-016, fs-299666-017] |
| juillet 2005 | 50 km | 7,5 km | un tour en 174 s [S fs-303691-006, fs-303691-007, sp-1063-034] |
| juillet 2005 | 30 km | 3 km | [S fs-308420-001, fs-308420-002] |
| juillet 2005 | 25 km | 2,5 km | dimensions intérieures, pour 100 Gt [S fs-313833-009, fs-313833-010] |
| depuis novembre 2005 | 10 km | 5 km | dimensions définitives [S fs-415137-011, fs-415137-012] |

L'allongement de 2005 donnait de la place aux moteurs sans leur imposer une accélération trop forte [S fs-311393-001]. Pour la première version, l'auteur donne un tour en 448 s [S sp-1063-015] ; c'est la durée qui convient à un rayon de 50 km, et non à un diamètre de 50 km [D geometrie-c08]. Une version à fond arrière conique et à talus intérieur, proche du Rama d'Arthur C. Clarke, a aussi existé [S sp-1063-054, sp-1063-010].

### Le corps et ses fonds

- **Novembre 2005.** Le corps prend sa forme en diabolo (`fs-422654-01.png`), avec des coins arrondis et des flancs presque droits [S fs-422654-006].
- **Juin 2006.** Les fonds se bombent vers l'intérieur, au moment où l'auteur parle de flancs qui retombent en chaînette [S t8719593-026]. Le changement de courbure entre les deux plans est réel, vérifié par mesure, mais l'auteur ne l'a pas annoncé [D geometrie-c05].
- **Octobre 2011.** Premier plan coté, avec R, r et la petite base de la glace [S fs-3737252-053, fs-3737252-054, fs-3737252-047].

Les schémas de 2008 à 2020 en vue de trois quarts semblent montrer des fonds bombés vers l'extérieur ou plats. C'est l'effet de la perspective sur le bord circulaire du cylindre, ou un dessin de principe.

### Le Moyeu

| Date | Longueur | Diamètre extérieur | Source |
|---|---|---|---|
| février à mai 2006 | 1 km | 500 m | [S t8531967-003, t8531967-004] |
| décembre 2008 | 4000 m | 900 m | [S fs-2052272-004, fs-2052272-005] |
| février 2009 | 1270 m | 350 m | [S t17424164-012, t17424164-013] |
| décembre 2010 | 1700 m | 700 m | [S fs-3338405-015, fs-3338405-016] |
| septembre 2013 | non dite | évidement de 1400 m | [S fs-4597112-017] |
| juillet 2019 | 3000 m | 900 m | [S moyeu.longueur, moyeu.rayon_exterieur] |

En septembre 2013, l'ouverture axiale est portée à 1400 m pour faciliter la manœuvre du mât ; la pesanteur maximale au Moyeu monte alors à 0,14 g [S fs-4597112-001, fs-4597112-005]. Sur ce plan, la cote r de 3650 m ne s'accorde pas avec les deux autres : il manque 650 m [S fs-4597112-020] [D geometrie-c02]. Le plan de 2015 revient aux valeurs de 2011.

### L'ensemble

- **2005.** Un anneau moteur, deux anneaux de carburant de part et d'autre du corps, deux poutres et un moyeu fixe [S cs-6669-071, fs-415137-027].
- **2006 et 2007.** Deux grandes corolles opposées, l'une motrice, l'autre repliée en bouclier à la proue (`t8718923-01.gif`, `sp-989-01.jpg`) [S t8718923-009].
- **2008 à 2011.** La corolle de proue laisse place à deux masses de carburant, M1 devant le corps et M2 dans le creux du fond avant [S cs-112268-094, cs-112268-091]. Longueur hors tout : 24 000 m, avec deux mâts de 12 km [S fs-3737252-037, fs-4595978-010].
- **Septembre 2013.** Essai d'un mât unique de 18 km, avec le palier à la proue [S fs-4595978-010, fs-4595978-005]. L'auteur annonce un raccourcissement de 5 km, alors que ses chiffres en donnent 6 [S fs-4595978-011] [D geometrie-c12].
- **Mai 2015.** Retour aux deux fuseaux, qui dépassent le corps aux deux bouts ; la glace ne forme plus qu'un bloc [S t42071033-060, t42071033-076].
- **Septembre 2015.** Plan actuel, montré au Starship Congress : toutes les cotes d'aujourd'hui y sont, avec la sphère des métaux et l'angle de 11° [S pdf-t43183187-01-082, pdf-t43183187-01-083]. La jupe du bouclier d'eau, encore inclinée vers l'avant le 26 mai, s'y ouvre vers l'arrière [S t42071033-072, bouclier_eau.sens_jupe]. Le plan est republié en 2016, 2017 et 2019, puis en partie en 2026. En janvier 2020, à propos de textures à appliquer, l'auteur dit que l'extérieur reste à redessiner, tâche à ses yeux bien plus simple que la carte du sol [S t58487130-002]. Aucun nouveau plan n'a suivi [E geometrie-l02].

L'histoire complète est dans la [Chronologie du design](20-chronologie.md).

## Calculs de l'auteur à relire

Ces écarts ne changent pas le dessin. Ils sont signalés pour qui voudrait refaire les comptes.

- **Tourner autour de l'arche.** L'auteur écrit que 20 km/h suffisent pour se mettre en orbite [S arche.vitesse_satellisation]. Avec les 400 Gt du départ, à 10 km du centre, il faudrait plutôt 6 km/h [D geometrie-c10].
- **Flambage du corps.** La force limite de 5,7 × 10¹⁶ N, donnée en 2007, ne se retrouve pas avec les données écrites, qui mènent à 4,8 × 10¹⁵ N et prennent un diamètre de 5000 m. La conclusion, une très grande marge devant la poussée, n'est pas remise en cause [S sp-905-008] [D geometrie-c11].
- **Épaisseur de 10 à 130 m.** Elle vient d'un modèle de 2006 qui assimile le corps à une coquille sphérique ; ce n'est pas l'épaisseur de la paroi [S t9051233-009, t9051233-011].
- **Circonférence de 62 km**, écrite en août 2007 : elle suppose un rayon de 10 km, qui n'a jamais été repris [S sp-c10918-019, sp-c10918-002].

## Ce qui manque

| Manque | Ce que fait le projet |
|---|---|
| Aucune cote intermédiaire sur le profil des fonds | profil mesuré sur le plan de 2019 [E geometrie-l01] |
| Longueur réelle du mât | 25 000 m d'une pointe à l'autre, comme dessiné [E geometrie-q01] |
| Largeur du vide autour du Moyeu, liaisons, cloisons d'extrémité | vide de 50 m, cloisons annulaires [E geometrie-q05, geometrie-l05] |
| Forme de la glace en cours de voyage | disques au rayon du corps [E geometrie-l04] |
| Déformation du corps pendant l'accélération, jamais calculée. En 2013, l'auteur parle de plusieurs dizaines de mètres dans le profil du cylindre, puis de quelques mètres à l'attache du Moyeu, pour 4 mm/s² au plus [S fs-4537064-057, fs-4598135-052, fs-4598135-053] | ignorée : l'accélération ne dépasse plus 0,28 mm/s², quatorze fois moins [E geometrie-l06] |

Voir aussi les tableaux des [paramètres](vues/parametres.md), des [contradictions](vues/contradictions.md) et des [questions ouvertes](vues/questions.md).
