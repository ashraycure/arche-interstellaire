<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Questions ouvertes

[Retour à la documentation](../README.md)

Ce que les sources ne tranchent pas. « Pour l'auteur » : lui seul peut répondre. « Pour le projet » : choix de représentation. Tiré de `docs/arche/registres/`. « Documents » : ceux qui citent l'entrée.

## Géométrie, dimensions, rotation et gravité

### <a id="geometrie-q01"></a>geometrie-q01 (pour l'auteur)

**La longueur hors tout de 18 000 m, encore écrite en 2026, est-elle un reste du plan à mât unique de 2013 ? Le mât actuel fait-il environ 25 km ?**

Fixe la longueur du mât et la position de la sphère des métaux et des haubans. Sans réponse, on dessine 25 000 m, comme sur les plans, et on signale l'écart avec la cote.

- 25 km, comme dessiné
- 24 km, deux mâts de 12 km
- 18 km, et le dessin est à refaire

Sources : [t55774363-022], [t55774363-055], [t74653641-098]<br>
Documents : [02]

### <a id="geometrie-q02"></a>geometrie-q02 (pour l'auteur)

**Dans quel sens le corps tourne-t-il, vu de la poupe ?**

Sens de l'animation, et position de l'est et de l'ouest sur les cartes de l'intérieur. Les coupes montrent une flèche antihoraire sans dire de quel bout on regarde. Le schéma climatique de 2020 et la carte conduisent à un sens antihoraire vu de poupe, le sol avançant vers l'est.

Sources : [fs-1797770-027], [fs-5744623-012], [fs-3737252-116]<br>
Documents : [02]

### <a id="geometrie-q05"></a>geometrie-q05 (pour l'auteur)

**Quelle largeur a le vide entre le Moyeu et le corps, et par quoi le Moyeu est-il tenu et relié au corps ?**

Raccord visible depuis l'intérieur comme depuis le mât, et passage des habitants entre le Moyeu et le sol. Sans réponse, vide de 50 m et liaisons à inventer. Ce vide est le paramètre [moyeu.jeu_col], extrapolé.

Sources : [fs-5744626-046], [fs-3934122-042], [fs-3934122-043]<br>
Documents : [02]

### <a id="geometrie-q06"></a>geometrie-q06 (pour l'auteur)

**Les rectangles turquoise de 1170 m dessinés autour du mât en 2019 sont-ils le Moyeu, et faut-il les porter aux 3000 m donnés cinq mois plus tard ?**

Taille du Moyeu sur la coupe. Le texte de 2019-07 étant plus récent et plus précis, on dessine 3000 m.

Sources : [t55774363-036], [t57003057-004]<br>
Documents : [02]

## Paroi et structure

### <a id="paroi-q01"></a>paroi-q01 (pour l'auteur)

**Comment sont rangées les couches de la paroi sous l'océan ? Combien de rangs de torons périmétriques, et où passent les torons radiaux ?**

Fixe la coupe éclatée de la paroi. Sans réponse, dix rangs en 4-2-4 séparés par deux bandes radiales, 50 m en tout.

- 4-2-4, comme écrit en 2009
- 1-1-5 ou davantage à l'extérieur, comme dessiné en 2011
- neuf rangs sans torons radiaux, comme dessiné en 2017

Sources : [sp-1316-048], [fs-3737252-099], [t50363041-014]<br>
Documents : [03]

### <a id="paroi-q02"></a>paroi-q02 (pour l'auteur)

**Les torons radiaux courent-ils sous l'océan sur toute la longueur du corps, ou s'arrêtent-ils à quelque distance des fonds ?**

Change la coupe du milieu du corps, et ajoute environ 1,8 Gt s'ils vont d'un fond à l'autre. La coupe de 2007 les prolonge jusqu'au bord du dessin ; celle de 2017 n'en montre pas. À défaut, on les fait courir partout.

- d'un fond à l'autre
- sur une bande près de chaque fond

Sources : [sp-article-fr-312], [t32528633-005], [t50363041-014]<br>
Documents : [03]

### <a id="paroi-q03"></a>paroi-q03 (pour l'auteur)

**Un toron fait-il toujours 4,5 m de diamètre, ou 2,4 m comme dans la simulation de croissance de 2016 ? Et quelle est sa longueur, 100 ou 220 m ?**

Taille des bourrelets visibles sur la coque, nombre de rangs dans 50 m, nombre de peignes. À défaut, 4,5 m et 220 m.

Sources : [fs-4598135-030], [t47933709-011], [t47933709-012], [t22428496-002]<br>
Documents : [03]

### <a id="paroi-q04"></a>paroi-q04 (pour l'auteur)

**Le calcul de la tension des parois annoncé en août 2019 peut-il être retrouvé ? Quelle contrainte et quelle épaisseur donne-t-il ?**

L'auteur dit y être « enfin parvenu » et que cette tension dimensionne toute la masse. Aucun résultat n'est publié. À défaut, on affiche notre recalcul de 64 MPa sur les données de 2015.

Sources : [t57292985-002]<br>
Documents : [03]

### <a id="paroi-q05"></a>paroi-q05 (pour l'auteur)

**Que devient le nombre de torons radiaux entre le col et le sol, où le tour est dix fois plus grand ?**

Des torons de diamètre constant ne peuvent couvrir les deux. L'auteur envisage en 2008 plus de couches au centre qu'au bord, mais ne donne que deux rangs. À défaut, deux rangs partout, et de nouveaux torons insérés à chaque étage de peignes. L'application suit ce choix : un compte de torons par étage, multiple de 12, pour une largeur de 4,5 m au milieu de l'étage (docs/projet/briefs/2.4-pieces/choix-c1.md).

- plus de rangs près du col
- torons ajoutés à chaque peigne
- torons plus fins près du col

Sources : [cs-113926-002], [cs-113926-004], [cs-40031-020]<br>
Documents : [03]

### <a id="paroi-q06"></a>paroi-q06 (pour l'auteur)

**Quelle épaisseur a l'épiderme, 50 cm ou 80 cm ?**

Peu visible sur la représentation, mais l'épaisseur commande l'évacuation de la chaleur. À défaut, 50 cm.

Sources : [t34648951-009], [t17527282-028], [t42071033-008]<br>
Documents : [03]

### <a id="paroi-q08"></a>paroi-q08 (pour l'auteur)

**La coque pousse-t-elle à partir d'une seule souche, ou de plusieurs souches génétiquement différentes ?**

Sans effet sur le dessin, mais décide de la réponse aux maladies. À défaut, plusieurs souches.

- plusieurs souches mêlées, comme en 2007
- un seul clone, comme écrit en 2014

Sources : [t10503624-024], [t40103934-011]

### <a id="paroi-q10"></a>paroi-q10 (pour l'auteur)

**Y a-t-il des passerelles sur la face extérieure des fonds, et sous quelle forme, puisqu'elles ne peuvent pas y être suspendues ?**

Le dessin de 2008 montre une passerelle suspendue à 3,5 m sous la paroi externe, et le document 03 la range parmi les couches des fonds. Sous le cylindre, elle pend vers le vide. Sur un fond rentrant, le vide est du côté de l'axe : la pesanteur plaque contre la paroi, et l'on se tient debout sur une pente (déduit de [corps.profil_fond]). Simplification du dessin, ou dessin valable pour le seul cylindre ? Sans réponse, l'application ne montre aucune passerelle sur les fonds (choix du projet, docs/projet/briefs/2.4-pieces/choix-c1.md ; raisonnement : corps.md, question Q1).

- aucune passerelle sur les fonds
- un sentier posé sur la paroi
- une autre disposition

Sources : [sp-1247-014], [sp-1247-023], [fs-4536149-006]

## Sol, océan, plates-formes et cours d'eau

### <a id="sol-q01"></a>sol-q01 (pour l'auteur)

**Le sud de la carte est-il bien du côté de la corolle, et l'arche tourne-t-elle vers l'est ?**

Fixe de quel côté du vaisseau se trouve le nord de la carte. La rotation vers l'est se lit sur la section de 2020 et ne dépend pas de ce choix ; la carte elle-même ne changerait pas. Sans réponse, on suit la déduction tirée de la vue de trois quarts, qu'un récit confirme.

- sud à la corolle, rotation vers l'est (déduit)
- nord à la corolle

Documents : [05]

### <a id="sol-q02"></a>sol-q02 (pour l'auteur)

**Comment l'Euphrate, l'océan et les hexagones mobiles franchissent-ils les reliefs et les voiles de 120° est et 120° ouest ?**

La carte arrête le fleuve au pied des reliefs et le reprend derrière ; la ville est dite capable d'aller d'un bout à l'autre de l'arche. Sans réponse, le projet retient une voûte droite de 1 496 m sous chaque relief pour le fleuve et les cabines ([relief.passages_fleuve]) ; l'océan communique par-dessous, dans les 5 m d'eau laissés sous les plates-formes ; la ville et les îlots restent dans leur compartiment.

- passage voûté sous le relief
- écluse ou porte dans le relief
- déplacement limité à chaque compartiment

Sources : [t58487733-084], [fs-4556507-018], [fs-1010703-016]<br>
Documents : [04], [05], [07]

### <a id="sol-q05"></a>sol-q05 (pour l'auteur)

**Quelle est la largeur des reliefs à la base, 1 650 m ou 720 m ?**

Change la silhouette des trois crêtes, seuls reliefs de l'arche, et les pentes habitables. Sans réponse, le projet suit la carte : 1 650 m contre les parois, et deux colonnes de flanc entre elles, soit 1 496 m sur toute ligne est-ouest et 1 745 m de pointe à pointe.

Documents : [04]

### <a id="sol-q09"></a>sol-q09 (pour l'auteur)

**Combien de colonnes d'hexagones, et combien de lacs, le compartiment chaud et sec compte-t-il d'ouest en est ?**

La carte d'ensemble est coupée à 60° ouest et montre quatre lacs dans la bande méditerranéenne, lac exutoire compris. La carte de détail du même message en montre cinq, avec une colonne de plus à l'endroit de la coupure. Sans réponse, le projet suit la carte d'ensemble : douze colonnes de paysage et quatre lacs, comme il faut aussi pour que le pavage se referme ([sol-q03]).

- quatre lacs, comme sur la carte d'ensemble
- cinq lacs, comme sur la carte de détail

Sources : [t58487733-137], [t58487733-082]<br>
Documents : [05]

### <a id="sol-q10"></a>sol-q10 (pour l'auteur)

**Sous la tente froide, l'Euphrate longe-t-il vraiment l'océan, ou passe-t-il entre deux hexagones ?**

Sur la carte de 2020, il passe au sud de deux hexagones de taïga, au bord de l'océan. Or son lit est une jupe tendue entre les boudins de deux plates-formes voisines : il lui faut une terre de chaque côté. Sans réponse, le projet le fait passer au nord de ces deux hexagones, entre deux terres.

- entre deux hexagones
- le long de l'océan, retenu par un bord particulier

Sources : [t58487733-121], [sn-sol-de-l-arche-025]<br>
Documents : [05]

## Climat, écosystème et éclairage

### <a id="climat-q01"></a>climat-q01 (pour l'auteur)

**Quelles sont aujourd'hui la longueur et l'épaisseur du fuseau solaire : 1 200 m (dernier texte) ou 2 800 m (plans de 2015 et 2019) ?**

C'est l'objet le plus visible de l'intérieur. La réponse change son étendue dans le ciel de 15 à 35° et sa brillance d'un facteur deux. Sans réponse : 2 800 m.

- 1 200 m
- 2 800 m, comme sur le plan
- toute la longueur du col, 3 800 m

Sources : [sn-anneau-solaire-009], [t55774363-035]<br>
Documents : [06]

### <a id="climat-q02"></a>climat-q02 (pour l'auteur)

**La pluie se forme-t-elle seule dans l'air de l'arche, ou est-elle versée par un dispositif, et lequel ?**

Décide si l'on montre de vrais nuages de pluie, une pluie qui tombe des voiles et des fonds, ou des rampes. L'auteur disait encore en 2019 ne pas savoir s'il peut pleuvoir ; en 2020 il cite « un système de précipitation ». Sans réponse : nuages et pluie dessinés en 2020.

- pluie naturelle, condensée sur le voile du ciel réfrigéré
- eau condensée dans la double paroi et relâchée en hauteur
- les deux

Sources : [t58053251-081], [t60093543-011], [fs-2541886-002], [fs-2541886-004]<br>
Documents : [07]

### <a id="climat-q03"></a>climat-q03 (pour l'auteur)

**Quelles sont les températures et les saisons de chaque compartiment ?**

Seules valeurs écrites : 30, 10 et -10 °C, en 2008, pour une arche sans cloison. Décide de la neige, de la brume, des couleurs d'automne.

Sources : [fs-1797770-008], [fs-1797770-009], [fs-1797770-010]<br>
Documents : [07]

### <a id="climat-q04"></a>climat-q04 (pour l'auteur)

**La tente froide est-elle un toit de 600 à 700 m de haut, et comment le fleuve, l'océan et les gens la traversent-ils ?**

Hauteur lue sur un schéma. La carte fait passer l'Euphrate dessous, le texte de 2020 dit « à côté ». Un récit met un tunnel transparent sur le fleuve. Sans réponse : toit de 650 m, fleuve dessous.

- toit haut, comme sur la section
- tente basse, tendue près du sol

Sources : [t58487733-021], [t58487733-046], [t30580989-022], [t30580989-023]<br>
Documents : [05], [07]

### <a id="climat-q07"></a>climat-q07 (pour l'auteur)

**Les voiles s'attachent-ils au fuseau lui-même, au col, ou à un support entre les deux ?**

La section les fait toucher l'anneau jaune ; la carte leur donne 3 800 m en haut, plus que le fuseau. L'attache coupe la mosaïque lumineuse. Sans réponse : ligne d'attache sur le fuseau, prolongée sur le col.

Sources : [t58487733-036], [t58487733-143]<br>
Documents : [06], [07]

## Propulsion, corolle, mât, palier et haubans

### <a id="propulsion-q01"></a>propulsion-q01 (pour l'auteur)

**Quelle taille ont les « boules de neige », et à quel rythme la corolle tire-t-elle ? Tous les pétales sont-ils allumés en même temps ?**

C'est l'aspect le plus voyant de l'arche en marche. Avec des boules de 10 m, on verrait un éclair isolé toutes les 18 s quelque part sur la corolle ; avec une quinzaine de kilos par grand hexagone et par seconde, un scintillement continu. Sans réponse, le projet montre une mosaïque qui scintille, comme sur les rendus de 2008, et le dit extrapolé.

- boules de 10 m, tirs rares et énormes
- petites boules, scintillement continu de toute la corolle

Sources : [t56725817-018], [t75539719-003], [t55913254-006]<br>
Documents : [08]

### <a id="propulsion-q02"></a>propulsion-q02 (pour l'auteur)

**Avec la propulsion pulsée, combien d'alvéoles la corolle porte-t-elle : les 1728 grands hexagones, ou toujours environ 100 000 moteurs ?**

Fixe le grain visible des pétales : hexagones de 370 m ou de 50 m. Sans réponse, on dessine les deux niveaux, l'un dans l'autre.

- 1728 alvéoles de 370 m
- 93 312 moteurs de 50 m, groupés par 54
- un autre nombre

Sources : [t55913254-006], [cs-90077-005]<br>
Documents : [08], [09]

### <a id="propulsion-q03"></a>propulsion-q03 (pour l'auteur)

**Pour freiner, la corolle bascule-t-elle d'un bloc par les câbles, comme en 2017, ou démonte-t-on les moteurs pour les remonter en proue, comme sur le schéma ?**

Décide de l'animation la plus spectaculaire de la visite. Sans réponse, l'application montre le retournement par câbles, pétale par pétale, et mentionne l'autre version.

- retournement d'un bloc, sans démonter
- démontage et remontage des moteurs
- pétale par pétale

Sources : [t49830828-006], [t74653641-078]<br>
Documents : [09]

### <a id="propulsion-q04"></a>propulsion-q04 (pour l'auteur)

**Où est aujourd'hui le palier de poussée : au centre du corps, au centre de gravité ou à la proue ? Et que sont le « palier porteur » et le « palier de butée » du plan de 2015 ?**

Au centre du corps, l'arche serait poussée 6300 m derrière son centre de gravité au départ, ce que l'auteur jugeait instable en 2013. La réponse déplace le palier, la jonction des fuseaux et la cage. Sans réponse, on suit les plans.

Sources : [fs-4595086-001], [fs-4595978-002], [t43293132-019]<br>
Documents : [09]

### <a id="propulsion-q05"></a>propulsion-q05 (pour l'auteur)

**De combien le mât peut-il s'incliner aujourd'hui, 10° ou 3° ?**

Amplitude de la manœuvre d'évitement et place à laisser autour du mât. Le Moyeu de 2019 est trop étroit pour 10°.

- 10°
- 3°
- une autre valeur

Sources : [fs-4595042-003], [fs-4597112-002]<br>
Documents : [09]

### <a id="propulsion-q06"></a>propulsion-q06 (pour l'auteur)

**Les pétales étant inclinés à 30° de l'axe, les alvéoles éjectent-elles droit vers l'arrière, en biais par rapport au pétale, ou perpendiculairement à lui ?**

Perpendiculaires au pétale, les jets partiraient à 60° de l'axe et la moitié de la poussée utile serait perdue. Tous les schémas montrent une éjection vers l'arrière. Sans réponse, jets parallèles à l'axe et alvéoles en marches d'escalier.

- parallèles à l'axe
- perpendiculaires au pétale
- la corolle s'ouvre à plat en marche

Sources : [t42071033-063], [sp-686-022]<br>
Documents : [08], [09]

### <a id="propulsion-q14"></a>propulsion-q14 (pour le projet)

**Faut-il réécrire l'étape 5 du passage de la corolle, dans le document 09, selon l'ordre que montre l'application ?**

Le document 09 fait changer de bout le bouclier d'eau, puis la glace, après les pétales. Dans cet ordre, la glace traverserait les haubans et le bouclier d'eau déjà en place. L'auteur écrit en 2013 que les masses de carburant passent à l'arrière « simultanément » au transfert des moteurs. L'application suit trois temps, moteurs éteints : tout se détend (bouclier d'eau vidé, haubans rentrés, télescopes et radars rangés) ; tout se croise (les pétales vont à la proue pendant que la glace et la sphère des métaux vont à la poupe) ; tout se retend (haubans ressortis, bouclier d'eau rempli à la proue). Ordre choisi par le projet (docs/projet/briefs/2.4-pieces/choix-t.md). Il touche aussi les étapes 2 à 4 du document, où les pétales partent par paires. Sans réponse, le document 09 reste tel quel et diffère de l'application.

- réécrire les étapes selon les trois temps de l'application
- garder le texte actuel et signaler l'écart

Sources : [fs-4477172-023], [t49830828-006], [t49830828-008]

## Carburant, fusion et bilan de masse

### <a id="carburant-q01"></a>carburant-q01 (pour l'auteur)

**Le bore 10 qui capture un neutron thermique donne surtout du lithium 7 et un noyau d'hélium, pas du bore 11. D'où viendrait alors le carburant du freinage ?**

La section efficace de 3840 barns citée par l'auteur est celle de cette réaction ; la capture simple qui produit du bore 11 est plusieurs milliers de fois plus rare (remarque du projet, physique générale, hors sources). Si l'objection tient, les 3,2 Gt de bore 11 surgénéré n'existent pas et il faut embarquer environ 2,6 Gt de bore 11. Sans réponse, le projet présente l'idée comme une piste.

- embarquer le bore 11 du freinage
- brûler le lithium 7 produit
- autre idée

Sources : [t74653641-018], [t74653641-032]<br>
Documents : [10]

### <a id="carburant-q02"></a>carburant-q02 (pour l'auteur)

**Quelle teneur en deutérium la glace embarquée a-t-elle, et l'enrichissement se fait-il avant le départ ?**

Le calcul du projet donne 2,7 % de deutérium dans l'hydrogène, 270 fois la teneur naturelle, soit le deutérium de 100 000 Gt de glace. C'est un dixième de l'astéroïde de 10¹⁸ kg des schémas de 2019 et 2022, mais dix fois celui de 10¹⁶ kg des schémas antérieurs. Sans réponse, la valeur reste déduite.

Sources : [t70023496-007], [t73867083-020]<br>
Documents : [10]

### <a id="carburant-q03"></a>carburant-q03 (pour l'auteur)

**Le jeu 20 + 380 Gt, calculé pour du bore 11, est-il à revoir avec le deutérium, les 2,9 Gt de bore 10 et le bouclier d'eau borée ?**

Les masses, vitesses et puissances du schéma restent cohérentes quel que soit le combustible, et l'auteur a republié le schéma tel quel en 2026. Le projet garde donc 400 Gt. Une révision déplacerait tout le bilan.

- inchangé
- à recalculer

Sources : [t74653641-035], [t74653641-037]<br>
Documents : [10]

### <a id="carburant-q04"></a>carburant-q04 (pour l'auteur)

**Les 20 Gt comprennent-elles la corolle, le mât, les câbles et le bouclier d'eau ?**

Paroi, océan, atmosphère et Moyeu suffisent à faire 20 Gt. Le bâti de 3,1 Gt (2011) inclut le mât et la câblerie, mais aucune masse de moteurs ni de corolle n'est donnée depuis 2006. S'y ajoutent les 2,9 Gt de bore 10, un septième des 20 Gt. Sans réponse, le projet n'affiche pas de masse pour ces pièces.

Documents : [10]

### <a id="carburant-q06"></a>carburant-q06 (pour l'auteur)

**Quelle perte d'eau l'arche peut-elle supporter sur un voyage de 1720 ans, et à quel taux faut-il la tenir ?**

À 1 % par siècle, l'arche perdrait 16 % de sa masse vers Epsilon Eridani, plus que le dixième jugé dangereux en 2008 et que les « quelques pour cent » de 2023 ([carburant-c15]). Sans réponse, le simulateur montre le calcul avec ces valeurs et laisse le visiteur changer le taux.

- un taux plus bas, d'environ 0,2 % par siècle
- une perte compensée par la glace du bouclier
- un seuil plus élevé

Sources : [t30749718-015], [t14471860-004], [t69540632-009], [t55774363-017]<br>
Documents : [10]

### <a id="carburant-q07"></a>carburant-q07 (pour l'auteur)

**Les 1,9 Gt d'« eau lumineuse » de 2012 sont-elles l'eau du canal central des torons ?**

C'est la lecture du projet. Avec un canal de 1,5 m et 860 000 km de torons, longueur calculée par le projet, les canaux centraux contiennent 1,5 Gt ; les petits canaux, dont la taille n'est pas donnée, peuvent faire la différence. Sans réponse, on garde 1,9 Gt.

- le canal central seul
- tous les canaux du toron
- une autre eau

Sources : [t31320566-052], [t34629892-002]<br>
Documents : [10]

### <a id="carburant-q08"></a>carburant-q08 (pour l'auteur)

**À quelle température la glace est-elle vraiment tenue, puisqu'à -60 °C, dans le vide, elle se sublimerait vite ?**

-60 °C est un maximum donné par l'auteur ; la température réelle ne l'est pas. Calcul du projet (formule de Hertz-Knudsen, pression de vapeur de 1,1 Pa, physique générale, hors sources) : à 213 K, une face nue perdrait environ 46 m par an. Pour perdre moins d'un mètre par siècle, il faudrait rester sous 160 K environ, soit -113 °C. De plus, un fond de corps tiède enverrait jusqu'à 390 W/m² à la glace qui lui fait face ; un écran réfléchissant semble nécessaire, aucune source n'en parle, et la température des fonds est inconnue ([energie-l07]). Sans réponse, le projet garde -60 °C comme maximum et ne montre ni vapeur ni écran (docs/projet/briefs/2.4-pieces/choix-boucliers.md ; calculs : boucliers-et-ciel.md, questions 6 et 7).

- bien plus froide que -60 °C
- protégée par un film ou un écran
- perte acceptée et comptée

Sources : [t56979229-008], [t42071033-015], [t31320566-037]

## Énergie de bord et évacuation de la chaleur

### <a id="energie-q01"></a>energie-q01 (pour l'auteur)

**Les radiateurs couvrent-ils presque tout le cylindre, ou une partie seulement ? Et sont-ils les passerelles elles-mêmes, ou des panneaux posés entre elles ?**

Change l'aspect de tout l'extérieur : écorce noire et festonnée, cerclée de passerelles, ou peau de métal. Sans réponse, on dessine l'écorce noire et des passerelles tous les 100 m, en signalant qu'elles ne suffisent pas à évacuer la chaleur.

- écorce noire et passerelles tous les 100 m
- panneaux de métal sur la plus grande partie du cylindre

Sources : [t53453313-002], [t58358962-006], [t34648951-010]<br>
Documents : [11]

### <a id="energie-q02"></a>energie-q02 (pour l'auteur)

**Quelle réaction les centrales de bord brûlent-elles depuis que la propulsion est au deutérium ?**

Le deutérium dégage des neutrons, au milieu du Moyeu habité ; le bore 11 n'en dégage pas mais ne serait produit qu'en route (2026). Sans réponse, on garde la réaction sans neutrons de 2018.

- proton et bore 11
- deutérium, avec une protection contre les neutrons

Sources : [t53558015-002], [t53558015-004]<br>
Documents : [11]

### <a id="energie-q03"></a>energie-q03 (pour l'auteur)

**Le bilan thermique est-il de 100 GW ou de 200 GW, et les fonds du corps participent-ils au rayonnement ?**

Décide de la température de surface, 1, 15 ou 52 °C, et donc de la possibilité de garder un intérieur tempéré. Sans réponse, on affiche les 200 GW et les 15 °C de l'auteur, avec la réserve.

Sources : [t56979229-005], [t53454518-004], [t42070447-008]<br>
Documents : [11]

### <a id="energie-q04"></a>energie-q04 (pour l'auteur)

**Le matelas de plasma et les membranes réfléchissantes sont-ils toujours prévus, avec des moteurs pulsés et un bouclier d'eau borée ?**

Ce qu'on verrait entre la corolle et le corps. Sans réponse, on ne les dessine pas.

Sources : [t42070447-017], [t42070447-020], [t74653641-023]<br>
Documents : [08], [11]

### <a id="energie-q05"></a>energie-q05 (pour l'auteur)

**Reste-t-il une nappe d'eau douce sous l'océan et au bas des flancs, comme sur les schémas de circuits ?**

C'est là que l'océan cède sa chaleur et que l'interparoi puise l'eau de la pluie. Sans réponse, on ne la dessine pas dans la coupe et on garde le schéma comme schéma de principe.

Sources : [t30748051-045], [t30748051-029]<br>
Documents : [11]

## Protection, risques et pannes

### <a id="protection-q01"></a>protection-q01 (pour l'auteur)

**Où est stockée la réserve de 2,9 Gt de bore 10, et comment l'eau borée du bouclier est-elle rechargée pendant les 670 ans d'accélération ?**

La masse est plus de dix fois celle de l'eau du bouclier. Selon la réponse, il faut ajouter une réserve et un circuit au modèle, ou épaissir le bouclier (2,9 Gt de bore solide feraient près de 5 m sur 251 km²). Sans réponse : bouclier mince, sans réserve dessinée.

- circulation avec recharge continue
- bouclier bien plus épais
- réserve de bore dans la glace carburant

Sources : [t74653641-035], [t74653641-021]<br>
Documents : [12]

### <a id="protection-q02"></a>protection-q02 (pour l'auteur)

**Comment le bouclier d'eau est-il refroidi ?**

Chaque capture par le bore 10 dégage 2,8 MeV. Si les 1,7e38 neutrons y sont arrêtés, cela fait 3,6 PW sur 670 ans, soit 14 MW/m², un tiers de la puissance de propulsion : 1 m d'eau bouillirait en moins d'une minute. L'auteur jugeait déjà ce refroidissement problématique en 2009 et compte en 2026 en tirer de l'électricité, sans radiateur. Sans réponse, le projet n'affiche ni température ni circuit. S'y ajoute la lumière des moteurs sur le cône arrière. Calculs du projet, si les 10 PW étaient tous rayonnés : 20 MW/m² en moyenne par tirage de rayons, 37 au plus par facteur de forme, mais moins de 3 si les moteurs rayonnent vers l'arrière et non perpendiculairement au pétale (docs/projet/briefs/2.4-pieces/propulsion.md, section 13 ; boucliers-et-ciel.md, question 5). À 37 MW/m², une paroi noire s'équilibrerait vers 4300 K, plus que n'en supporte le graphite (environ 3900 K, physique générale). L'application montre donc un miroir clair du côté des moteurs, choix du projet (choix-boucliers.md) ; en 2008, l'auteur plaçait là un cône miroir.

- les neutrons sont surtout arrêtés dans la boule de neige
- circuit caloporteur et radiateurs
- à revoir
- pour la lumière des moteurs : une face miroir, comme en 2008

Sources : [cs-112268-065], [sp-1301-005], [t74653641-023], [t74653641-030], [t14646181-006]<br>
Documents : [11], [12]

### <a id="protection-q03"></a>protection-q03 (pour l'auteur)

**Reste-t-il un disque plein contre la face arrière du corps, en plus de la jupe et du cône ?**

Il est dessiné jusqu'en 2015 ; ensuite, le trapèze légendé « Bouclier d'eau » descend jusqu'à l'axe, ce qui peut être un disque ou la jupe vue de profil. Géométriquement le cône suffit : aucun rayon venu des pétales n'atteint la face arrière sans le traverser. Le disque pèserait 0,08 Gt par mètre d'eau. À défaut, pas de disque.

- jupe et cône seuls
- jupe, cône et disque

Sources : [t74653641-017], [t74653641-106], [t42071033-071]<br>
Documents : [12]

### <a id="protection-q04"></a>protection-q04 (pour l'auteur)

**Quelle protection placer devant l'arche au freinage si elle voyage seule ?**

La plus longue des phases propulsées, et des risques « au moins aussi élevés » qu'à l'accélération : arrivée à pleine vitesse dans le nuage de Oort de la cible. Sa seule piste demande des arches sacrifiées. À défaut, rien n'est dessiné et la vulnérabilité est dite.

- surcouche de carbone derrière la corolle
- garder de la glace à la proue
- s'en remettre aux sondes et à l'évitement

Sources : [t74556255-009], [t74556255-011], [t74556255-013]<br>
Documents : [12]

### <a id="protection-q05"></a>protection-q05 (pour l'auteur)

**Avec la poussée actuelle, l'évitement prend environ 6 h et non 1 à 2 h : faut-il des sondes plus lointaines, ou une poussée d'urgence plus forte ?**

Le préavis passe à 67 millions de km, le double de la portée du radar de proue pour un corps de 1 m². Diluer davantage le jet, comme en A1, ramène à 3,4 h pour une consommation de glace négligeable. Le débattement de 10° n'est pas acquis non plus : le Moyeu actuel n'en laisse pas 5, ce qui porterait la durée à 9 h ([propulsion-q05]). Fixe la longueur du cône de danger dans l'application ; à défaut, 6 h et 67 millions de km, marqués « déduit ». Cette distance est aussi celle où se placeraient les sondes, contre 10 millions de km chez l'auteur en 2012 ([sonde.eclaireuse_distance]) : les 67 millions sont un calcul du projet, à confirmer. L'application ne dessine pas les sondes, trop lointaines pour être vues (docs/projet/briefs/2.4-pieces/choix-c3.md, section 4).

- poussée d'urgence à jet dilué
- sondes plus loin en avant
- accepter 6 h

Sources : [fs-4537064-022], [t74653641-059], [t17527282-083], [fs-3929258-017]<br>
Documents : [12]

### <a id="protection-q08"></a>protection-q08 (pour l'auteur)

**Les fonds du corps protègent-ils assez du rayonnement cosmique, avec deux fois 8 m de torons au lieu des 50 m du cylindre ?**

D'après ses cotes, un fond n'oppose que 13 t/m², contre 65 vers le sol et 10 pour l'atmosphère terrestre. L'auteur raisonne avec les 50 m de paroi, l'océan et la glace de l'avant, sans chiffrer les fonds à part. Le bloc de glace couvre le fond avant jusqu'à la fin du vol libre ; au freinage il est en poupe. Sans réponse, le calque montre les 13 t/m² et les compare à la Terre.

- oui, l'équivalent de l'atmosphère suffit
- les fonds sont plus épais que 2 × 8 m
- une protection de plus est prévue

Sources : [sp-1316-049], [sp-1316-052], [t66225992-004], [fs-3596452-004]<br>
Documents : [12]

## Construction, croissance et précurseurs

### <a id="construction-q01"></a>construction-q01 (pour l'auteur)

**Le chantier de 2022 doit-il se lire avec 6,6 heures ou 10 jours, et avec 35 ou 100 km de conduite ?**

Fixe l'échelle de la scène du chantier : taille apparente de l'astéroïde (130 km de large) vu de l'arche, vitesse à laquelle il tourne. Sans réponse, le projet dessine 6,6 h et 35 km, seules valeurs compatibles avec la masse et le rayon.

- 65 km, 100 km, 6,6 h
- un astéroïde plus petit et plus lent
- une orbite à 1080 km et 10 jours

Sources : [t67018762-020], [t67018762-021], [t56999334-009]<br>
Documents : [13]

### <a id="construction-q02"></a>construction-q02 (pour l'auteur)

**Quelle forme a le corps quand il n'a que quelques centaines de mètres ou un kilomètre de rayon ?**

En 2006 l'arche grandit semblable à elle-même. Depuis 2016 elle pousse autour d'un Moyeu déjà fini, de 3000 m sur 450 m de rayon : à 1 km de rayon, une réduction exacte de l'arche ne ferait que 2 km de long et n'aurait pas la place du Moyeu. Sans réponse, le projet garde le col de 500 m et fait grandir ensemble longueur et rayon à partir d'un manchon de 3800 m.

- manchon autour du Moyeu qui s'évase
- réduction exacte, avec un Moyeu partiel agrandi segment par segment
- autre

Sources : [fs-490833-021], [t57003057-013], [t70023496-002]<br>
Documents : [13]

### <a id="construction-q03"></a>construction-q03 (pour l'auteur)

**La croissance utilise-t-elle encore un peu la lumière du Soleil ?**

Écarté pour l'éclairage intérieur en 2016 et attribué au Moyeu en 2024 ; à 5,2 UA le Soleil est 27 fois plus faible. Mais plusieurs textes de référence, republiés, parlent toujours d'énergie solaire. Sans réponse, aucun miroir n'est dessiné autour de l'arche en croissance.

- fusion seule
- fusion et miroirs

Sources : [t47342615-010], [t70023496-003], [sn-arche-interstellaire-article-309]<br>
Documents : [13]

### <a id="construction-q04"></a>construction-q04 (pour l'auteur)

**Quand installe-t-on le mât, la corolle et les moteurs, et le fuseau des schémas de croissance est-il le mât ?**

Aucune date depuis 2008. Sans réponse, l'application montre une amorce de mât dès le début et fait paraître la corolle dans les cinquante dernières années.

Sources : [cs-111968-044], [t67018762-025]<br>
Documents : [13]

### <a id="construction-q05"></a>construction-q05 (pour l'auteur)

**Combien de personnes le Camp de base accueille-t-il ?**

Jamais dit. 512 m² de sol pour deux modules. Le schéma montre une dizaine de silhouettes. Sans réponse, le projet n'affiche pas de population.

Sources : [t60608327-003]<br>
Documents : [13]

### <a id="construction-q06"></a>construction-q06 (pour l'auteur)

**Le Camp de base de 2007 existe-t-il encore, ou est-il remplacé par les segments du Moyeu à 1 g ?**

L'auteur a republié le texte du Camp de base en 2020, puis décrit en 2025 un habitat intermédiaire bien plus grand, sans relier les deux. Sans réponse, le projet les présente comme deux étapes : Camp de base en orbite terrestre, puis segments pour le trajet vers Jupiter.

- deux étapes successives
- le segment remplace le Camp de base

Sources : [t60608327-002], [t72340518-001], [t72340518-005]<br>
Documents : [13]

## Mission, trajectoire et phases du voyage

### <a id="mission-q02"></a>mission-q02 (pour l'auteur)

**Le profil en quatre phases (380, 290, 420 et 630 ans) est-il toujours celui de l'arche, ou un premier voyage vers Proxima demande-t-il un autre réglage ?**

Le dernier calcul vers Proxima est une règle de trois, que l'auteur qualifie d'adaptation « à l'arrache ». Un profil propre donnerait la frise du premier voyage. Sans réponse, le projet garde le schéma de 2015.

- profil inchangé
- Proxima à 10 PW, sans phase B
- moteurs plus puissants

Sources : [t56998013-012], [t69207882-002]<br>
Documents : [14]

### <a id="mission-q04"></a>mission-q04 (pour l'auteur)

**L'accélération de fin de A1 est-elle bien d'environ 9 km/s par an, et non de 2,3 ?**

Le calcul ne laisse guère de doute, mais la valeur figure sur tous les schémas de 2015 à 2026. Elle fixe l'accélération maximale que la structure et l'océan doivent supporter.

Sources : [t74653641-047], [fs-5731383-009]<br>
Documents : [14]

### <a id="mission-q05"></a>mission-q05 (pour l'auteur)

**Le changement de configuration avant le freinage se fait-il à la fin de la phase B, moteurs encore éteints, et combien de temps prend-il aujourd'hui ?**

L'auteur parle en 2017 de quelques mois avec 10 000 personnes ([t49830828-012], [t49830828-013]). La frise place donc la manœuvre dans la dernière année de B, vers l'an 1089. Sans réponse, elle est signalée comme déduite.

Sources : [t49830828-006], [t74653641-078]<br>
Documents : [09], [14]

## Arrivée et installation

### <a id="arrivee-q01"></a>arrivee-q01 (pour l'auteur)

**Où l'arche s'arrête-t-elle : autour de l'étoile, autour d'une planète, ou près du petit corps qu'elle exploite ?**

Fixe le décor de toute la scène d'arrivée et la durée des navettes. Sans réponse, le projet la montre près du petit corps glacé, dont dépend le seul programme impératif, avec la planète au loin. Pour la seule lumière du ciel, l'application place l'arche à 1 unité astronomique de l'étoile visée (choix du projet, docs/projet/briefs/2.4-pieces/choix-ciel.md).

- orbite autour de l'étoile
- orbite autour d'une planète
- voisinage d'un petit corps glacé

Sources : [t75542539-010], [sp-ce166-006], [sp-1329-016], [t19927177-015]<br>
Documents : [14], [16]

### <a id="arrivee-q02"></a>arrivee-q02 (pour l'auteur)

**Que deviennent la corolle, le mât et le bouclier d'eau une fois l'arche arrivée : gardés en place, démontés, réemployés pour l'arche fille ?**

Change la silhouette de l'arche au port. L'auteur dit seulement qu'elle doit pouvoir s'en passer, et qu'une partie de son industrie est prélevée pour la fille puis remplacée. Sans réponse, on garde la silhouette du freinage, moteurs éteints.

Sources : [sp-867-033], [fs-5459997-028]<br>
Documents : [16]

### <a id="arrivee-q03"></a>arrivee-q03 (pour l'auteur)

**Le calendrier de 2014 (croissance en un à deux siècles, départ à trois) doit-il être étiré à cinq siècles avec les durées de 2025 ?**

Dates de la frise après l'arrivée. Sans réponse, on garde l'ordre des étapes de 2014 et les durées de 2025.

- trois siècles
- cinq siècles

Documents : [16]

## Variantes étudiées

### <a id="variantes-q01"></a>variantes-q01 (pour l'auteur)

**La voile du schéma de 2006 s'ouvre-t-elle vers l'avant ou vers l'arrière ?**

Le dessin se lit dans les deux sens. Ne compte que si l'application montre cette version. Sans réponse : le trou central à l'arrière, côté laser, et le bord en avant, car la voile tire alors l'arche par des câbles tendus.

- la voile tire l'arche, bord en avant
- la voile pousse l'arche, bord en arrière

Documents : [19]

### <a id="variantes-q02"></a>variantes-q02 (pour l'auteur)

**Une arche de 1 Gt sans changer énormément le concept (2009) est-elle toujours envisageable, et avec quelles dimensions ?**

Depuis, l'auteur a écrit qu'une mini-arche n'a pas vraiment de sens (2012), que l'arche est la masse minimale d'une colonie durable (2023), et demandé de ne pas « fétichiser » 10 km et 20 Gt (2020). Sans réponse : la variante est citée en une ligne, sans dessin.

Sources : [sp-1316-002], [fs-4092739-002], [t69544138-003], [yt-cZlJAk8DUvQ-056]<br>
Documents : [19]

### <a id="variantes-q04"></a>variantes-q04 (pour l'auteur)

**Comment le Moyeu actuel, de 130 Mt, se dégage-t-il du corps, et comment y tient-on debout pendant le freinage ?**

Le repli dans le Moyeu est actuel ([repli.lieu], 2019), mais ses seuls chiffres datent de 2010, pour un Moyeu de 2 Mt : accélération, et planchers qui pivotent de 90°. Rien ne dit comment le Moyeu quitte le col ni comment il reprend le mât et les haubans. Sans réponse : la manœuvre est décrite en texte, sans détail mécanique.

Documents : [19]

## Population, vie à bord et systèmes internes

### <a id="vie-q01"></a>vie-q01 (pour l'auteur)

**L'arche part-elle avec 50 000 habitants ou avec 100 000 ?**

Change la densité affichée, la taille des logements et le rendement demandé aux cultures. Rien dans la forme de l'arche n'en dépend. Sans réponse : 50 000, avec un curseur de 10 000 à un million, comme l'auteur le conçoit.

- 50 000
- 100 000
- une fourchette, sans valeur nominale

Documents : [17]

### <a id="vie-q02"></a>vie-q02 (pour l'auteur)

**Comment monte-t-on aujourd'hui du sol au Moyeu : combien de lignes, sur quelles longitudes, et le câble suit-il la paroi ou traverse-t-il l'air ?**

C'est le trajet le plus spectaculaire d'une visite et il se voit de partout. Sans réponse : six lignes par paroi radiale, tous les 60°, câbles posés sur des appuis le long de la paroi. Ce serait un choix du projet.

- lignes au contact de la paroi, sur appuis
- lignes tendues en l'air entre le bord du sol et le col
- les cabines du réseau du sol, sans correspondance

Sources : [fs-4556507-035], [t27342949-008]<br>
Documents : [17]

### <a id="vie-q03"></a>vie-q03 (pour l'auteur)

**Comment les cabines passent-elles les trois reliefs et les voiles climatiques ?**

Même difficulté que pour le fleuve ([sol-q02]). Un récit montre un tunnel transparent à travers la zone froide, commun au fleuve et aux cabines. Sans réponse, le projet le reprend en le signalant comme venu d'un récit.

- tunnel transparent, comme dans le récit
- passage par-dessus la crête
- porte dans le voile

Sources : [t30580989-022], [t30580989-023], [t30580989-024]<br>
Documents : [17]

## Navigation, communications et vaisseaux annexes

### <a id="liaisons-q01"></a>liaisons-q01 (pour l'auteur)

**Où est l'émetteur laser sur l'arche, et le plasma des moteurs laisse-t-il passer le faisceau vers la Terre pendant l'accélération ? Et où passe-t-il au freinage, quand la sphère des métaux prend sa place ?**

La Terre est exactement dans l'axe des jets pendant 670 ans. L'auteur pose la question en 2008 sans y répondre. Sans réponse, émetteur à la pointe arrière du mât, au centre de la couronne de jets. Au freinage, la sphère des métaux et le fût qui la porte viennent à cette même pointe arrière et cacheraient la Terre : l'application replie alors l'émetteur et ne le montre plus, sans dire où il est (choix du projet, docs/projet/briefs/2.4-pieces/choix-c3.md, sections 3 et 5).

- à la pointe arrière du mât
- au bord de la corolle
- sur un satellite ou une navette à distance
- au freinage : derrière la sphère des métaux, au bout du fût qui la porte
- au freinage : ailleurs

Sources : [cs-108134-003], [cs-108134-005]<br>
Documents : [18]

### <a id="liaisons-q02"></a>liaisons-q02 (pour l'auteur)

**Télescopes de proue : douze grandes paraboles, ou un miroir géant de 7 km ? Et que deviennent-ils à mesure que la glace est consommée, puis quand la corolle passe devant ?**

Objet le plus visible de la face avant, sur aucun plan. Sans réponse, douze paraboles de 1000 m sur la glace, ramenées avec elle, absentes au freinage. Même question pour les radars de proue. L'application les range avec les télescopes au début du passage de la corolle, parce que la glace qui les porte s'en va, et ne les remonte pas à la poupe (choix du projet, docs/projet/briefs/2.4-pieces/choix-t.md). L'arche freine alors sans télescope ni radar de proue dessinés (voir [protection-q04]).

- douze paraboles
- un miroir de 7 km
- les deux, au choix de l'affichage
- au freinage : remontés à la poupe avec la glace
- au freinage : démontés

Sources : [t17424164-026], [t56839105-010], [t40103369-005]<br>
Documents : [18]

### <a id="liaisons-q03"></a>liaisons-q03 (pour l'auteur)

**Où sont aujourd'hui les quais des navettes de service, et le trajet du récit de 2012 vaut-il encore avec le bouclier d'eau de 2019 ?**

Place des quais, des câbles jaunes et de la station. Sans réponse, trajet reporté sur la jupe actuelle, signalé comme adaptation.

Sources : [t30532391-026], [t30532391-027], [t55774363-046]<br>
Documents : [18]

### <a id="liaisons-q06"></a>liaisons-q06 (pour l'auteur)

**Les arches d'un essaim volent-elles à quelle distance les unes des autres ?**

Nécessaire à toute vue d'ensemble. On sait seulement qu'un aller-retour doit prendre moins d'une demi-journée.

Sources : [t38976009-062]<br>
Documents : [18]

## Tranchées par le projet

Choix de représentation du projet, faute d'indication de l'auteur. Ils ne l'engagent pas.

| Question | Réponse | Date | Documents |
|---|---|---|---|
| <a id="geometrie-q03"></a>geometrie-q03 — Le rayon de 5000 m est-il celui de la face extérieure de la paroi ou celui du sol ? | 5000 m à la face extérieure de la paroi, comme sur les plans. | 2027-01-01 | [02], [03] |
| <a id="geometrie-q04"></a>geometrie-q04 — Faut-il dessiner les fonds bombés des plans, qui donnent 510 km³, ou des fonds coniques, qui donnent les 610 km³ écrits ? | Fonds bombés, comme dessinés ; les 610 km³ restent affichés comme valeur de l'auteur, avec l'écart signalé. | 2027-01-01 | [02], [03] |
| <a id="geometrie-q07"></a>geometrie-q07 — Quelles pièces reculer pour laisser un jeu entre le corps, qui tourne, et ses voisines fixes ? | Les pièces fixes : corolle et bouclier d'eau reculés de 20 m, glace avancée de 150 m ; le corps garde ses 10 000 m. | 2027-01-01 | [02] |
| <a id="geometrie-q08"></a>geometrie-q08 — Le trait des fonds, sur le plan de l'auteur, est-il la face côté espace ou la face côté habitants de leur paroi de 46 m ? | Face côté espace : la paroi s'épaissit vers les habitants. | 2027-01-01 | [02] |
| <a id="geometrie-q09"></a>geometrie-q09 — Quelle longueur hors tout dessiner ? | 25 000 m, comme dessiné ; les 18 000 m restent affichés comme valeur de l'auteur, avec l'écart. | 2027-01-01 | [02] |
| <a id="paroi-q07"></a>paroi-q07 — Faut-il montrer dans l'application les bourrelets de la coque, larges de 4,5 m, ou un simple cylindre noir ? | Matière striée de loin, vrais bourrelets de près. | 2027-01-01 | [03] |
| <a id="paroi-q09"></a>paroi-q09 — Quel empilement montrer dans la vue éclatée de la paroi sous l'océan ? | 4-2-4 avec deux bandes d'un toron d'épaisseur, 50 m en tout. | 2027-01-01 | [03] |
| <a id="sol-q03"></a>sol-q03 — Comment fermer le pavage sur le tour, qui ferait 43,6 colonnes d'hexagones ? | Un pavage unique de 42 colonnes de 748 m (12 de paysage et 2 de flanc par compartiment) et 11 rangées de 831 m. Hexagones de 997 m sur 831, soit 62,2 ha, au lieu de 960 m et 60 ha chez l'auteur. Le relevé de sa carte est conservé à part. | 2027-01-01 | [05] |
| <a id="sol-q04"></a>sol-q04 — Faut-il dessiner 21 îlots mobiles, comme dans le texte, ou les 11 de la carte de 2020 ? | 21 îlots, comme dans le texte ; positions manquantes complétées par la carte de 2008. | 2027-01-01 | [05] |
| <a id="sol-q06"></a>sol-q06 — Le relief de l'est se place-t-il à 116°, comme sur la carte de 2020, ou à 120°, comme dans le texte ? | À 120° : trois compartiments égaux, de 14 colonnes chacun. Le pavage unique place le relief de lui-même, sans décalage ([sol-q03]). | 2027-01-01 | [05] |
| <a id="sol-q07"></a>sol-q07 — Comment le fleuve, les cabines et l'océan franchissent-ils les reliefs ? | Voûtes droites de 60 m de large et 40 m de haut, longues de 1 496 m, pour le fleuve et les cabines : à 2 078 m au nord de l'équateur sous la crête de 120° est, à 1 246 m au sud sous celle de 120° ouest ; l'océan communique sous les plates-formes ; la ville et les îlots restent dans leur compartiment. | 2027-01-01 | [05] |
| <a id="sol-q08"></a>sol-q08 — En attendant l'auteur, de quel côté du vaisseau placer le sud de la carte ? | Côté corolle. | 2027-01-01 | [05] |
| <a id="sol-q11"></a>sol-q11 — Quelle forme générale donner aux trois reliefs entre leur pied et leur crête ? | Un contrefort par demi-case, d'après les rectangles de la carte de l'auteur. Sur chaque contrefort, des replats séparés par des abrupts. La ligne de crête alterne sommets et cols : les sommets atteignent 600 m, les cols descendent jusqu'à 90 m plus bas. Le pied du voile est au niveau du col le plus bas. Choix validé par le responsable du projet pour la forme générale seulement ; l'aspect reste à reprendre à l'étape P4. | 2027-01-01 | [04] |
| <a id="climat-q05"></a>climat-q05 — Faut-il appliquer à la lettre le profil d'éclairement du schéma, qui tombe à zéro à la tente froide ? | Profil exact dans le calque de données, adouci dans le rendu. | 2027-01-01 | [06] |
| <a id="climat-q06"></a>climat-q06 — Comment montrer l'aube et le soir, avec un soleil qui ne bouge pas ? | Variation d'intensité et de couleur, lumière plus rouge le matin et le soir. | 2027-01-01 | [06] |
| <a id="propulsion-q07"></a>propulsion-q07 — Faut-il dessiner les pétales avec le grand côté coté (3900 m, vides qui se resserrent vers le bord) ou comme sur la vue de profil et les rendus (environ 2800 m, vides qui s'élargissent) ? | 3900 m, comme coté. | 2027-01-01 | [09] |
| <a id="propulsion-q08"></a>propulsion-q08 — Quel aspect donner à la corolle allumée : blanc éblouissant comme sur les rendus de 2008, ou rouge comme sur les schémas ? | Blanche en vue réaliste, rouge dans les vues schématiques. | 2027-01-01 | [09] |
| <a id="propulsion-q09"></a>propulsion-q09 — Où dessiner le palier ? | Au centre du corps, comme dessiné ; l'objection de 2013 est expliquée dans la fiche. | 2027-01-01 | [09] |
| <a id="propulsion-q10"></a>propulsion-q10 — Comment animer le passage de la corolle à la proue ? | Comme un parapluie qui se retourne : les pétales glissent le long du corps en pivotant. | 2027-01-01 | [09] |
| <a id="propulsion-q11"></a>propulsion-q11 — Pendant le passage de la corolle à la proue, comment les moteurs se retrouvent-ils tournés vers l'avant, et comment les pétales franchissent-ils la jupe du bouclier d'eau ? | Demi-tour de chaque pétale sur sa longueur, et bouclier d'eau vidé pendant le passage, comme dans la maquette. | 2027-01-01 | [09] |
| <a id="propulsion-q12"></a>propulsion-q12 — Où attacher les haubans de proue sur la face avant de la glace, et combien en dessiner ? | Six cercles de douze câbles, à 1, 0,89, 0,79, 0,68, 0,52 et 0,34 du rayon de la face, à section totale inchangée : choix du projet (choix-boucliers.md), gardé à la clôture de l'étape P3 (D118). | 2027-01-01 |  |
| <a id="propulsion-q13"></a>propulsion-q13 — Comment éviter que les pétales, plats, et la jupe du bouclier d'eau, conique, se traversent là où ils s'attachent au même cercle ? | Petit bord taillé en arc, à 5 m au moins de la jupe, et pétale mince qui atteint 100 m d'épaisseur environ 230 m plus loin : choix du projet (choix-P1.md), gardé à la clôture de l'étape P3 (D118). | 2027-01-01 |  |
| <a id="carburant-q05"></a>carburant-q05 — Pendant l'accélération, la glace est-elle prélevée d'abord dans le creux du corps ou sur la face avant ? | La face avant recule d'abord, le creux se vide ensuite. | 2027-01-01 | [10] |
| <a id="energie-q06"></a>energie-q06 — Faut-il proposer une vue infrarouge de l'arche, en fausses couleurs ? | Oui, une vue infrarouge parmi les calques de données. | 2027-01-01 | [11] |
| <a id="energie-q07"></a>energie-q07 — Quelle température de surface montrer dans la vue infrarouge et le simulateur ? | 15 °C, valeur de l'auteur, avec l'écart affiché : 78 GW manquent si seul le cylindre rayonne. Les 52 °C, d'abord retenus, sont abandonnés le même jour. | 2027-01-01 | [11] |
| <a id="protection-q06"></a>protection-q06 — Faut-il dessiner le canon électromagnétique ? | En option, affichable ou non, marqué « envisagé ». | 2027-01-01 | [12] |
| <a id="protection-q07"></a>protection-q07 — Combien de paraboles radar dessiner sur le bouclier carburant, et où ? | 12 paraboles de 200 m sur la face avant du bouclier de glace, marquées comme un choix du projet. | 2027-01-01 | [10], [12] |
| <a id="construction-q07"></a>construction-q07 — Quel calendrier l'application anime-t-elle pour la phase de croissance ? | 500 ans, avec la courbe proposée, affichée comme un choix du projet. | 2027-01-01 | [13] |
| <a id="mission-q01"></a>mission-q01 — Quel voyage l'application doit-elle montrer : Epsilon Eridani, seul profil calculé, ou Proxima, destination que l'auteur juge aujourd'hui la plus probable ? | Les deux, au choix du visiteur. Le profil vers Proxima est recalculé par le projet et marqué « déduit ». | 2027-01-01 | [01], [08], [14] |
| <a id="mission-q06"></a>mission-q06 — Vers Proxima, faut-il garder un voyage sans phase B, comme l'auteur, ou couper les moteurs un temps, ce qui serait à la fois plus court et plus économe ? | Avec un vol libre, en quatre phases comme vers Epsilon Eridani : 937 ans, dont environ 335 moteurs éteints. Choix du projet, à dire comme tel ; l'auteur n'a pas de vol libre vers Proxima. | 2027-01-01 | [08], [09], [14] |
| <a id="mission-q07"></a>mission-q07 — Faut-il garder le voyage vers Proxima, dont la poussée dépasse de 47 % celle du voyage vers Epsilon Eridani ? | On le garde ; le vaisseau a les haubans les plus épais, 3,2 m, pour les deux voyages. | 2027-01-01 | [09] |
| <a id="arrivee-q04"></a>arrivee-q04 — Quel système et quelle planète l'application montre-t-elle à l'arrivée ? | Les deux, au choix du visiteur (même décision que [mission-q01]). | 2027-01-01 | [16] |
| <a id="arrivee-q05"></a>arrivee-q05 — L'installation au sol (stations, membranes, ville préfabriquée) entre-t-elle dans l'application ? | Texte seulement. | 2027-01-01 | [16] |
| <a id="variantes-q03"></a>variantes-q03 — L'application doit-elle montrer une variante, et laquelle ? | Aucune variante montrée ; un texte suffit. | 2027-01-01 | [19] |
| <a id="vie-q04"></a>vie-q04 — Montre-t-on les lieux des récits dans l'application ? | Absents du modèle ; cités dans la documentation. | 2027-01-01 | [17] |
| <a id="vie-q05"></a>vie-q05 — Quel réseau de câbles dessiner : le seul circuit de l'Euphrate, ou aussi les deux lignes le long des parois ? | Trois lignes est-ouest et une branche vers chaque milieu habité. | 2027-01-01 | [17] |
| <a id="liaisons-q04"></a>liaisons-q04 — Peut-on dessiner quais, câbles et navettes de service d'après les récits, en l'indiquant ? | Oui, avec une mention visible « d'après un récit ». | 2027-01-01 | [18] |
| <a id="liaisons-q05"></a>liaisons-q05 — Montrer une arche seule, ou un essaim ? | Une seule arche ; l'essaim est expliqué dans les textes. | 2027-01-01 | [18] |

[carburant-c15]: contradictions-carburant.md#carburant-c15
[corps.profil_fond]: parametres-geometrie.md#corps.profil_fond
[cs-108134-003]: references-astronautique.md#cs-108134-003
[cs-108134-005]: references-astronautique.md#cs-108134-005
[cs-111968-044]: references-astronautique.md#cs-111968-044
[cs-112268-065]: references-astronautique.md#cs-112268-065
[cs-113926-002]: references-astronautique.md#cs-113926-002
[cs-113926-004]: references-astronautique.md#cs-113926-004
[cs-40031-020]: references-astronautique.md#cs-40031-020
[cs-90077-005]: references-astronautique.md#cs-90077-005
[energie-l07]: lacunes.md#energie-l07
[fs-1010703-016]: references-futura-2007.md#fs-1010703-016
[fs-1797770-008]: references-futura-2008.md#fs-1797770-008
[fs-1797770-009]: references-futura-2008.md#fs-1797770-009
[fs-1797770-010]: references-futura-2008.md#fs-1797770-010
[fs-1797770-027]: references-futura-2008.md#fs-1797770-027
[fs-2541886-002]: references-futura-2009.md#fs-2541886-002
[fs-2541886-004]: references-futura-2009.md#fs-2541886-004
[fs-3596452-004]: references-futura-2011.md#fs-3596452-004
[fs-3737252-099]: references-futura-2011.md#fs-3737252-099
[fs-3737252-116]: references-futura-2011.md#fs-3737252-116
[fs-3929258-017]: references-futura-2012.md#fs-3929258-017
[fs-3934122-042]: references-futura-2012.md#fs-3934122-042
[fs-3934122-043]: references-futura-2012.md#fs-3934122-043
[fs-4092739-002]: references-futura-2012.md#fs-4092739-002
[fs-4477172-023]: references-futura-2013.md#fs-4477172-023
[fs-4536149-006]: references-futura-2013.md#fs-4536149-006
[fs-4537064-022]: references-futura-2013.md#fs-4537064-022
[fs-4556507-018]: references-futura-2013.md#fs-4556507-018
[fs-4556507-035]: references-futura-2013.md#fs-4556507-035
[fs-4595042-003]: references-futura-2013.md#fs-4595042-003
[fs-4595086-001]: references-futura-2013.md#fs-4595086-001
[fs-4595978-002]: references-futura-2013.md#fs-4595978-002
[fs-4597112-002]: references-futura-2013.md#fs-4597112-002
[fs-4598135-030]: references-futura-2013.md#fs-4598135-030
[fs-490833-021]: references-futura-2006.md#fs-490833-021
[fs-5459997-028]: references-futura-2016.md#fs-5459997-028
[fs-5731383-009]: references-futura-2016.md#fs-5731383-009
[fs-5744623-012]: references-futura-2016.md#fs-5744623-012
[fs-5744626-046]: references-futura-2016.md#fs-5744626-046
[mission-q01]: questions.md#mission-q01
[moyeu.jeu_col]: parametres-geometrie.md#moyeu.jeu_col
[propulsion-q05]: questions.md#propulsion-q05
[protection-q04]: questions.md#protection-q04
[relief.passages_fleuve]: parametres-sol.md#relief.passages_fleuve
[repli.lieu]: parametres-protection.md#repli.lieu
[sn-anneau-solaire-009]: references-pages.md#sn-anneau-solaire-009
[sn-arche-interstellaire-article-309]: references-pages.md#sn-arche-interstellaire-article-309
[sn-sol-de-l-arche-025]: references-pages.md#sn-sol-de-l-arche-025
[sol-q02]: questions.md#sol-q02
[sol-q03]: questions.md#sol-q03
[sonde.eclaireuse_distance]: parametres-liaisons.md#sonde.eclaireuse_distance
[sp-1247-014]: references-strangepaths.md#sp-1247-014
[sp-1247-023]: references-strangepaths.md#sp-1247-023
[sp-1301-005]: references-strangepaths.md#sp-1301-005
[sp-1316-002]: references-strangepaths.md#sp-1316-002
[sp-1316-048]: references-strangepaths.md#sp-1316-048
[sp-1316-049]: references-strangepaths.md#sp-1316-049
[sp-1316-052]: references-strangepaths.md#sp-1316-052
[sp-1329-016]: references-strangepaths.md#sp-1329-016
[sp-686-022]: references-strangepaths.md#sp-686-022
[sp-867-033]: references-strangepaths.md#sp-867-033
[sp-article-fr-312]: references-pages.md#sp-article-fr-312
[sp-ce166-006]: references-strangepaths.md#sp-ce166-006
[t10503624-024]: references-hfr-2007.md#t10503624-024
[t14471860-004]: references-hfr-2008.md#t14471860-004
[t14646181-006]: references-hfr-2008.md#t14646181-006
[t17424164-026]: references-hfr-2009.md#t17424164-026
[t17527282-028]: references-hfr-2009.md#t17527282-028
[t17527282-083]: references-hfr-2009.md#t17527282-083
[t19927177-015]: references-hfr-2009.md#t19927177-015
[t22428496-002]: references-hfr-2010.md#t22428496-002
[t27342949-008]: references-hfr-2011.md#t27342949-008
[t30532391-026]: references-hfr-2012.md#t30532391-026
[t30532391-027]: references-hfr-2012.md#t30532391-027
[t30580989-022]: references-hfr-2012.md#t30580989-022
[t30580989-023]: references-hfr-2012.md#t30580989-023
[t30580989-024]: references-hfr-2012.md#t30580989-024
[t30748051-029]: references-hfr-2012.md#t30748051-029
[t30748051-045]: references-hfr-2012.md#t30748051-045
[t30749718-015]: references-hfr-2012.md#t30749718-015
[t31320566-037]: references-hfr-2012.md#t31320566-037
[t31320566-052]: references-hfr-2012.md#t31320566-052
[t32528633-005]: references-hfr-2012.md#t32528633-005
[t34629892-002]: references-hfr-2013.md#t34629892-002
[t34648951-009]: references-hfr-2013.md#t34648951-009
[t34648951-010]: references-hfr-2013.md#t34648951-010
[t38976009-062]: references-hfr-2014.md#t38976009-062
[t40103369-005]: references-hfr-2014.md#t40103369-005
[t40103934-011]: references-hfr-2014.md#t40103934-011
[t42070447-008]: references-hfr-2015.md#t42070447-008
[t42070447-017]: references-hfr-2015.md#t42070447-017
[t42070447-020]: references-hfr-2015.md#t42070447-020
[t42071033-008]: references-hfr-2015.md#t42071033-008
[t42071033-015]: references-hfr-2015.md#t42071033-015
[t42071033-063]: references-hfr-2015.md#t42071033-063
[t42071033-071]: references-hfr-2015.md#t42071033-071
[t43293132-019]: references-hfr-2015.md#t43293132-019
[t47342615-010]: references-hfr-2016.md#t47342615-010
[t47933709-011]: references-hfr-2016.md#t47933709-011
[t47933709-012]: references-hfr-2016.md#t47933709-012
[t49830828-006]: references-hfr-2017.md#t49830828-006
[t49830828-008]: references-hfr-2017.md#t49830828-008
[t49830828-012]: references-hfr-2017.md#t49830828-012
[t49830828-013]: references-hfr-2017.md#t49830828-013
[t50363041-014]: references-hfr-2017.md#t50363041-014
[t53453313-002]: references-hfr-2018.md#t53453313-002
[t53454518-004]: references-hfr-2018.md#t53454518-004
[t53558015-002]: references-hfr-2018.md#t53558015-002
[t53558015-004]: references-hfr-2018.md#t53558015-004
[t55774363-017]: references-hfr-2019.md#t55774363-017
[t55774363-022]: references-hfr-2019.md#t55774363-022
[t55774363-035]: references-hfr-2019.md#t55774363-035
[t55774363-036]: references-hfr-2019.md#t55774363-036
[t55774363-046]: references-hfr-2019.md#t55774363-046
[t55774363-055]: references-hfr-2019.md#t55774363-055
[t55913254-006]: references-hfr-2019.md#t55913254-006
[t56725817-018]: references-hfr-2019.md#t56725817-018
[t56839105-010]: references-hfr-2019.md#t56839105-010
[t56979229-005]: references-hfr-2019.md#t56979229-005
[t56979229-008]: references-hfr-2019.md#t56979229-008
[t56998013-012]: references-hfr-2019.md#t56998013-012
[t56999334-009]: references-hfr-2019.md#t56999334-009
[t57003057-004]: references-hfr-2019.md#t57003057-004
[t57003057-013]: references-hfr-2019.md#t57003057-013
[t57292985-002]: references-hfr-2019.md#t57292985-002
[t58053251-081]: references-hfr-2019.md#t58053251-081
[t58358962-006]: references-hfr-2019.md#t58358962-006
[t58487733-021]: references-hfr-2020.md#t58487733-021
[t58487733-036]: references-hfr-2020.md#t58487733-036
[t58487733-046]: references-hfr-2020.md#t58487733-046
[t58487733-082]: references-hfr-2020.md#t58487733-082
[t58487733-084]: references-hfr-2020.md#t58487733-084
[t58487733-121]: references-hfr-2020.md#t58487733-121
[t58487733-137]: references-hfr-2020.md#t58487733-137
[t58487733-143]: references-hfr-2020.md#t58487733-143
[t60093543-011]: references-hfr-2020.md#t60093543-011
[t60608327-002]: references-hfr-2020.md#t60608327-002
[t60608327-003]: references-hfr-2020.md#t60608327-003
[t66225992-004]: references-hfr-2022.md#t66225992-004
[t67018762-020]: references-hfr-2022.md#t67018762-020
[t67018762-021]: references-hfr-2022.md#t67018762-021
[t67018762-025]: references-hfr-2022.md#t67018762-025
[t69207882-002]: references-hfr-2023.md#t69207882-002
[t69540632-009]: references-hfr-2023.md#t69540632-009
[t69544138-003]: references-hfr-2023.md#t69544138-003
[t70023496-002]: references-hfr-2024.md#t70023496-002
[t70023496-003]: references-hfr-2024.md#t70023496-003
[t70023496-007]: references-hfr-2024.md#t70023496-007
[t72340518-001]: references-hfr-2025.md#t72340518-001
[t72340518-005]: references-hfr-2025.md#t72340518-005
[t73867083-020]: references-hfr-2025.md#t73867083-020
[t74556255-009]: references-hfr-2026.md#t74556255-009
[t74556255-011]: references-hfr-2026.md#t74556255-011
[t74556255-013]: references-hfr-2026.md#t74556255-013
[t74653641-017]: references-hfr-2026.md#t74653641-017
[t74653641-018]: references-hfr-2026.md#t74653641-018
[t74653641-021]: references-hfr-2026.md#t74653641-021
[t74653641-023]: references-hfr-2026.md#t74653641-023
[t74653641-030]: references-hfr-2026.md#t74653641-030
[t74653641-032]: references-hfr-2026.md#t74653641-032
[t74653641-035]: references-hfr-2026.md#t74653641-035
[t74653641-037]: references-hfr-2026.md#t74653641-037
[t74653641-047]: references-hfr-2026.md#t74653641-047
[t74653641-059]: references-hfr-2026.md#t74653641-059
[t74653641-078]: references-hfr-2026.md#t74653641-078
[t74653641-098]: references-hfr-2026.md#t74653641-098
[t74653641-106]: references-hfr-2026.md#t74653641-106
[t75539719-003]: references-hfr-2026.md#t75539719-003
[t75542539-010]: references-hfr-2026.md#t75542539-010
[yt-cZlJAk8DUvQ-056]: references-pages.md#yt-cZlJAk8DUvQ-056
[01]: ../01-vue-d-ensemble.md
[02]: ../02-geometrie-et-rotation.md
[03]: ../03-paroi-et-structure.md
[04]: ../04-sol-et-ocean.md
[05]: ../05-carte-interieure.md
[06]: ../06-soleil-interieur.md
[07]: ../07-climat-et-vivant.md
[08]: ../08-propulsion.md
[09]: ../09-corolle-mat-et-palier.md
[10]: ../10-masses-et-carburant.md
[11]: ../11-energie-et-chaleur.md
[12]: ../12-protection-et-risques.md
[13]: ../13-construction-et-croissance.md
[14]: ../14-mission-et-trajectoire.md
[16]: ../16-arrivee.md
[17]: ../17-population-et-vie-a-bord.md
[18]: ../18-liaisons-et-vaisseaux-annexes.md
[19]: ../19-variantes-etudiees.md
