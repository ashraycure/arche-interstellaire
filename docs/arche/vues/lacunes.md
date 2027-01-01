<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Registre des lacunes

[Retour à la documentation](../README.md)

Ce que les sources ne disent pas, et ce que cela empêche. Tiré de `docs/arche/registres/`. « Documents » : ceux qui citent l'entrée.

## Géométrie, dimensions, rotation et gravité

### <a id="geometrie-l01"></a>geometrie-l01 (gênant)

Le profil des fonds rentrants n'a aucune cote intermédiaire. L'auteur en nomme la loi, chaînette en 2006 puis corde à sauter en 2013 et 2019, sans en donner les paramètres.

**Proposition du projet :** Profil relevé en quinze points sur le plan de 2019 ([corps.profil_fond]), recoupé en deux points sur celui de 2015, à 40 m près.

Documents : [02]

### <a id="geometrie-l02"></a>geometrie-l02 (gênant)

Aucun plan de l'extérieur n'a suivi l'annonce de janvier 2020 (« faut que je redessine »).

**Proposition du projet :** S'en tenir au plan de 2019, dont un morceau est republié sans réserve en mai 2026.

Sources : [t58487130-002]<br>
Documents : [02], [20]

### <a id="geometrie-l03"></a>geometrie-l03 (mineur)

Les jeux entre pièces voisines (corolle, bouclier d'eau, corps, bouclier carburant) ne sont pas cotés.

**Proposition du projet :** Le corps ne bouge pas. La corolle et le bouclier d'eau reculent ensemble de 20 m vers la poupe (plan de 2015, où ils sont presque au contact), la glace avance d'un bloc de 150 m vers la proue (plan de 2019). Mât et sphère des métaux restent en place. En A3, mêmes jeux, de l'autre côté.

Documents : [02], [09]

### <a id="geometrie-l04"></a>geometrie-l04 (mineur)

La forme du bouclier carburant en A2, B et A3 n'est cotée nulle part.

**Proposition du projet :** Forme à chaque date calculée par la masse restante : [bouclier_carburant.courbe_usure] et [bouclier_carburant.loi_usure] ; disques de 840 m au début de A2 et de 240 m en vol libre, à bord biseauté de 11°. Le dessin en montre 1100 et 300.

Sources : [t74653641-051], [t74653641-067]<br>
Documents : [02]

### <a id="geometrie-l05"></a>geometrie-l05 (gênant)

On ne sait pas comment sont fermés les deux bouts du col et ceux du Moyeu, ni quelle pièce sépare l'atmosphère du corps du vide de l'axe.

**Proposition du projet :** Prolonger la paroi des fonds par la paroi cylindrique du col, comme sur la coupe de la région de l'axe (fs-3934122-02.png), et fermer le Moyeu par deux cloisons annulaires.

Sources : [fs-3934122-028], [fs-3934122-042]<br>
Documents : [02]

### <a id="geometrie-l06"></a>geometrie-l06 (mineur)

La déformation du corps sous l'accélération n'a pas été calculée. En 2013, l'auteur l'estime à plusieurs dizaines de mètres dans le profil du cylindre (juin), puis à quelques mètres à l'attache du Moyeu (septembre), pour 4 mm/s² au plus.

**Proposition du projet :** L'ignorer dans la représentation ; l'accélération ne dépasse plus 0,28 mm/s², quatorze fois moins qu'alors.

Sources : [fs-4537064-057], [fs-4598135-052], [fs-4598135-053]<br>
Documents : [02]

### <a id="geometrie-l07"></a>geometrie-l07 (mineur)

Le point de départ et la méthode de la chute simulée depuis le Moyeu : l'auteur donne le résultat, 250 s jusqu'à 500 m du sol et 35 m/s à l'arrivée.

**Proposition du projet :** En partant de la paroi du Moyeu, à 450 m de l'axe, avec son corps de 80 kg et un air qui tourne, le projet trouve 225 s, 18 s pour les 100 premiers mètres et 34 m/s. Ses 250 s se retrouvent en partant à 320 m de l'axe environ, ou à 50 m dans un calcul purement radial, qui donne 43 s pour les 100 premiers mètres, près de sa « minute ». Le départ à 450 m est une hypothèse du projet : pas d'erreur à lui reprocher. Le simulateur laisse choisir le départ.

Sources : [t33711467-008], [t33711467-015], [t10120651-003], [t10108701-001]<br>
Documents : [02]

## Paroi et structure

### <a id="paroi-l01"></a>paroi-l01 (gênant)

Rien ne dit ce qui sépare l'eau salée de l'océan de la première couche de torons. Les vieux schémas dessinent une fine couche grise sans légende, les coupes récentes rien.

**Proposition du projet :** Prolonger le latex noir qui enrobe chaque toron en une pellicule continue au fond de l'océan, sans épaisseur propre.

Sources : [t7798987-029], [t42071033-029], [fs-4598135-090]<br>
Documents : [03]

### <a id="paroi-l02"></a>paroi-l02 (gênant)

Le raccord entre les fonds et le cylindre n'est montré que par un dessin de 2007, non coté.

**Proposition du projet :** Suivre ce dessin : les deux épaisseurs du fond s'arrondissent dans l'angle et se prolongent sous l'océan en deux bandes ; les torons périmétriques remplissent le coin et remontent un peu entre elles. Arrondi de 40 m pour l'épaisseur externe et de 35 m pour l'interne, d'après les proportions du dessin ; les quatre rangs extérieurs s'arrêtent où commence l'arrondi. Lèvre selon [corps.profil_fond]. Ce tracé et celui de [corps.profil_fond] ne se rejoignent pas près du bord. Choix de l'étape P3 : l'arrondi l'emporte, avec une marche de 16,7 m à 40,5 m de la face, et il rejoint le profil des fonds à 200 m du bord (docs/projet/briefs/2.4-pieces/choix-c1.md).

Sources : [sp-article-fr-312], [cs-17994-011], [sp-1316-047]<br>
Documents : [03]

### <a id="paroi-l03"></a>paroi-l03 (gênant)

Rien ne dit ce qui tient les deux épaisseurs d'une paroi radiale à 30 m l'une de l'autre, ni si l'on voit des entretoises.

**Proposition du projet :** Faire traverser le vide par les peignes, à chacun des 15 étages, puisqu'on y circule et qu'ils cloisonnent la paroi.

Sources : [t16918106-043], [fs-4598135-039]<br>
Documents : [03]

### <a id="paroi-l04"></a>paroi-l04 (gênant)

Forme, épaisseur et relief des peignes ne sont pas donnés ; seuls des schémas de travail en montrent le principe.

**Proposition du projet :** Mur creux de carbone de toute l'épaisseur de la paroi, épais d'un toron (4,5 m), parcouru par une galerie de 2 m à chaque rang, garni de 27 cavaliers par toron.

Sources : [fs-4598135-039], [t16920902-026], [fs-4598135-072]<br>
Documents : [03]

### <a id="paroi-l05"></a>paroi-l05 (mineur)

Les torons de la paroi axiale n'ont ni épaisseur ni nombre de rangs, et l'on ne sait pas si un vide sépare ses deux épaisseurs, comme dans les fonds, ou si des torons les joignent, comme dans la coque.

**Proposition du projet :** À défaut, même épaisseur que les parois radiales, dont elle prolonge les deux parois (coupe fs-3934122-02.png) : 46 m, de 500 à 546 m de l'axe. La composition reste ouverte, à demander à l'auteur : agrandie, la même coupe montre le long du col des torons vus en bout entre les deux parois, et d'autres côté atmosphère, sans le vide dessiné dans les fonds. Elle ressemble donc plutôt à la coque, et « 8 + 30 + 8 m » n'y est pas confirmé. Relevé du projet (docs/projet/briefs/2.4-pieces/corps.md, question Q2). L'application habille la face du col comme la coque, bourrelets autour de l'axe (choix-c1.md).

Sources : [fs-4595042-042], [sp-292-054], [fs-3934122-029]<br>
Documents : [03]

### <a id="paroi-l06"></a>paroi-l06 (mineur)

L'aspect des parois radiales vues de l'intérieur n'est pas décrit, sinon par le voile opaque bleu qui les couvre.

**Proposition du projet :** Montrer le voile (domaine climat) ; derrière lui, bois brun humide à torons rayonnants, noirci de latex.

Sources : [t58487733-012], [t58487733-013], [t43299857-022]<br>
Documents : [03]

### <a id="paroi-l07"></a>paroi-l07 (mineur)

Dimensions et mécanisme du grand sas du col ne sont pas donnés.

**Proposition du projet :** Le dimensionner sur la plus grande largeur d'une plate-forme, 960 m, ce que la circonférence du col (3140 m) permet.

Sources : [fs-5744626-047]<br>
Documents : [03]

## Sol, océan, plates-formes et cours d'eau

### <a id="sol-l01"></a>sol-l01 (mineur)

Le relevé des hexagones est fait (docs/arche/carte/releve-2020.csv). Restent inconnus la colonne coupée par le bord de la carte, à 60° ouest, que la carte de détail montre avec un cinquième lac ([sol-q09]), et le nom exact de trois milieux que les cartes de 2020 ne légendent plus.

**Proposition du projet :** Suivre la carte d'ensemble, sans la colonne manquante ; le pavage du projet se referme à 60° ouest, et le chenal que la coupure y laissait disparaît. Garder les noms de 2011 pour la savane inondée, la forêt tropicale sèche et les conifères tempérés.

Documents : [05]

### <a id="sol-l02"></a>sol-l02 (gênant)

Le rivage d'un hexagone littoral n'est pas décrit : la coupe de 2020 dessine l'océan contre le flanc extérieur du second boudin, sans dire si c'est un rivage voulu ou un raccourci de dessin ; les textes parlent de littoraux balayés par les vagues.

**Proposition du projet :** Digue visible par défaut ; plages et mangroves possibles là où le niveau de l'hexagone est abaissé, réglage que l'auteur prévoit.

Documents : [04]

### <a id="sol-l03"></a>sol-l03 (gênant)

Le modelé du terrain à l'intérieur d'un hexagone (collines, creux, pentes vers les drains) n'est pas donné.

**Proposition du projet :** Ondulations de quelques mètres, dans l'épaisseur de terre de 1 à 10 m des textes de 2005 à 2007 et sous la charge de 20 t/m².

Documents : [04]

### <a id="sol-l04"></a>sol-l04 (gênant)

La charpente intérieure du caisson n'est pas dimensionnée : nombre, espacement et section des poutres ou des anneaux.

**Proposition du projet :** Pavage triangulaire préféré par l'auteur en 2011, trois nappes de poutres courbes comme sur la coupe de 2020.

Documents : [04]

### <a id="sol-l05"></a>sol-l05 (mineur)

Profondeur des lacs et nature de leurs rives.

**Proposition du projet :** Fond d'hexagones noyés : prendre la profondeur du fleuve, de 6 à 11 m.

### <a id="sol-l06"></a>sol-l06 (mineur)

Tracé des cours d'eau secondaires qui partent de l'Euphrate et y reviennent.

**Proposition du projet :** Suivre les bords d'hexagones au sein d'un même biome, sans jamais atteindre l'océan.

Documents : [05]

### <a id="sol-l07"></a>sol-l07 (gênant)

Aspect des bordures nord et sud : la carte les hachure en vert et orangé, sans légende, et rien ne dit si elles sont fixes, plantées ou bâties.

**Proposition du projet :** Bande de terre végétalisée de 250 m au pied des parois radiales, support possible de hautes structures ([fs-4556507-016]).

Sources : [t58487733-146], [fs-4556507-016]<br>
Documents : [04]

### <a id="sol-l08"></a>sol-l08 (mineur)

Structure intérieure des reliefs et usage de leur volume creux.

**Proposition du projet :** Forêt de tubes et de câbles, d'après la description de 2011.

Sources : [t27738732-018], [sn-sol-de-l-arche-125]

### <a id="sol-l09"></a>sol-l09 (mineur)

Emplacement et taille des hameaux dispersés dans les milieux naturels.

**Proposition du projet :** Maisons basses avec jardin, sur moins de 10 % des terres, le long du fleuve et des stations de téléphérique.

Sources : [t47930901-014], [t54418433-017]<br>
Documents : [05]

### <a id="sol-l10"></a>sol-l10 (mineur)

Période et vitesse de l'onde d'altitude.

**Proposition du projet :** Deux cycles par jour, comme les marées terrestres qu'elle reproduit.

Documents : [04]

## Climat, écosystème et éclairage

### <a id="climat-l01"></a>climat-l01 (mineur)

L'auteur ne donne ni température, ni humidité, ni vent selon la zone, la saison et l'heure, hors trois valeurs de 2008 et un souhait pour la tente froide.

**Proposition du projet :** Comblée par le projet : tables par milieu, été et hiver, jour et nuit, dans [ecosysteme.temperatures], .humidite et .vent. Règle dans leurs notes. À remplacer si l'auteur donne ses valeurs ([climat-q03]).

Documents : [07]

### <a id="climat-l02"></a>climat-l02 (gênant)

Couverture nuageuse : quantité, type, répartition dans le temps.

**Proposition du projet :** Cumulus entre 1 300 et 3 500 m au-dessus de la forêt humide, de moins en moins vers l'est, ciel presque vide dans le chaud et sec. « Encombrée de nuages » ([t17421340-004]) vaut pour l'ensemble.

Sources : [t17421340-004], [t58487733-049]<br>
Documents : [07]

### <a id="climat-l03"></a>climat-l03 (mineur)

Durée du jour selon la saison, date du changement de saison, durée de l'aube et du soir.

**Proposition du projet :** Comblée par le projet : jour de 15 h l'été et de 9 h l'hiver, saison commune à toute l'arche ([source_lumineuse.duree_jour_saisons]) ; aube et soir d'une heure ([source_lumineuse.duree_aube]).

Documents : [06]

### <a id="climat-l04"></a>climat-l04 (gênant)

Teinte et force du bleu du voile du ciel, et sa transition avec le sol et le fuseau.

**Proposition du projet :** Bleu de ciel terrestre désaturé, plus clair vers le fuseau, éclairé par lui et donc noir la nuit ; ajouter la diffusion de 5 à 10 km d'air.

Sources : [t58487733-013], [t17421340-006]<br>
Documents : [07]

### <a id="climat-l05"></a>climat-l05 (mineur)

L'auteur cite 73 animaux et presque aucune plante, sans dire quelles espèces vont dans quel biome.

**Proposition du projet :** Comblée par le projet : docs/arche/milieux/milieux.yaml donne pour chaque milieu l'aspect du couvert, les plantes dominantes et des animaux typiques, choisis parmi les espèces du même biome dans la liste du WWF ; les animaux cités par l'auteur y sont tous placés.

Sources : [sn-interieur-de-l-arche-065], [t60081806-006]<br>
Documents : [07]

### <a id="climat-l06"></a>climat-l06 (gênant)

Aspect de l'éclairage nocturne : lumière résiduelle, lueur des parois nourries la nuit, lumières de la ville sur l'antipode.

**Proposition du projet :** Nuit noire, voulue par l'auteur ; seules lumières, celles de la ville et des hameaux. Les torons sont derrière le voile opaque et sous l'océan : aucune lueur visible.

Sources : [t9946941-003], [sp-ce56931-044]<br>
Documents : [06]

### <a id="climat-l07"></a>climat-l07 (mineur)

Structure des bords des voiles : attache à la crête, au fuseau et aux fonds, haubans, espacement des fibres.

**Proposition du projet :** Fibres visibles de près seulement ; bord renforcé de quelques mètres.

Sources : [sn-sol-de-l-arche-132], [sn-sol-de-l-arche-133]

### <a id="climat-l08"></a>climat-l08 (mineur)

Quantité et saison des pluies dans chaque compartiment depuis le cloisonnement en trois.

**Proposition du projet :** Comblée par le projet : [ecosysteme.pluie], d'après les qualificatifs de la carte : humide, semi-humide, semi-aride, aride, pluies d'hiver pour le méditerranéen.

Sources : [t58487733-130], [t58487733-132]

### <a id="climat-l09"></a>climat-l09 (mineur)

Disposition, taille et volume total des alvéoles de l'arche de Noé.

**Proposition du projet :** Un million d'alvéoles dans la moitié du Moyeu, soit 600 m³ en moyenne : ordre de grandeur à afficher comme tel.

Sources : [t57003057-029], [t57003057-030]<br>
Documents : [07]

## Propulsion, corolle, mât, palier et haubans

### <a id="propulsion-l01"></a>propulsion-l01 (gênant)

Le tracé des haubans de la corolle actuelle : nombre de brins, points d'attache, passage au travers du cône arrière du bouclier d'eau.

**Proposition du projet :** Douze faisceaux de quatre brins, dans le plan des vides entre pétales, de la pointe du mât (x = -12 400 m) aux rayons 5000, 6000, 7000 et 8000 m. Chaque brin finit en patte d'oie sur les bords des deux pétales voisins. Seul le brin extérieur passe librement derrière le cône gris (petit bout à x = -12 000 m, r = 1000 m) ; les autres doivent le traverser par des fentes, à signaler comme extrapolées. Retenu à l'étape P3, choix du projet : chaque brin est fait de quatre câbles parallèles écartés de 5 m ; le premier brin longe le cône du bouclier d'eau par le dehors et se noue au deuxième juste avant la fente, car une ligne droite percerait le cône (docs/projet/briefs/2.4-pieces/choix-P1.md).

Sources : [sp-290-005], [pdf-t43183187-01-179]<br>
Documents : [09]

### <a id="propulsion-l02"></a>propulsion-l02 (gênant)

L'intérieur d'une alvéole pulsée : barillet, laser, bobines, écran de glace, membranes réfléchissantes. L'auteur dit que la structure des moteurs est « un énorme point d'interrogation ».

**Proposition du projet :** Un puits hexagonal ouvert, avec un anneau de bobines et une ouverture de 30 m, sans prétendre au fonctionnement réel. Pas de vue de détail présentée comme sourcée. Retenu à l'étape P3, choix du projet : deux anneaux de bobines, une buse et quatre fenêtres de tir dans un puits parallèle à l'axe de l'arche (docs/projet/briefs/2.4-pieces/choix-P1.md).

Sources : [t49841064-012], [t55913254-007], [t55913254-009]<br>
Documents : [08], [09]

### <a id="propulsion-l03"></a>propulsion-l03 (mineur)

L'épaisseur des pétales et l'aspect de leur face avant, celle qui regarde le corps.

**Proposition du projet :** 100 m, d'après la tranche visible sur le rendu de 2008 ; face avant en filet de câbles apparent, avec les moteurs aux nœuds.

Sources : [fs-3934122-021], [t49830828-005]

### <a id="propulsion-l04"></a>propulsion-l04 (gênant)

Le profil du mât entre ses bouts et son renflement, et la pièce qui réunit les douze tubes aux pointes et au palier.

**Proposition du projet :** r(x) = 58 + 132 (1 - ((|x| - 6200) / 6200)²), en mètres, pour l'axe des tubes ; à chaque bout, un cône d'une centaine de mètres qui se referme vers la pointe ou vers les bagues du palier. Retenu à l'étape P3, choix du projet : les tubes s'amincissent eux-mêmes, sans pièce conique, sur une centaine de mètres vers une boule de 30 m à chaque pointe, et depuis le premier rang de colliers (1033 m) vers un faisceau de 13 m de diamètre au palier, car un cône de 100 m y couperait les câbles en X (docs/projet/briefs/2.4-pieces/choix-p2.md).

Sources : [t55774363-055], [sp-1173-027]<br>
Documents : [09]

### <a id="propulsion-l05"></a>propulsion-l05 (gênant)

L'aspect du jet : longueur visible, couleur, opacité, ouverture. La collimation n'a pas été étudiée.

**Proposition du projet :** Voile mauve pâle parallèle à l'axe, qui part des alvéoles et s'efface en une à deux longueurs de corps, comme sur les schémas de 2010 à 2012. L'auteur juge le jet et la corolle éblouissants, y compris en ultraviolet.

Sources : [cs-108134-006], [cs-108134-008], [fs-3930449-004]<br>
Documents : [08]

### <a id="propulsion-l06"></a>propulsion-l06 (gênant)

Les étapes du passage de la corolle en proue, et la façon dont elle franchit un corps aussi large que son ouverture.

**Proposition du projet :** Retournement en parapluie, décrit dans la note au rédacteur : le petit bord glisse le long du corps à 5200 m de rayon, le pétale pivote de 120° en passant par le plan perpendiculaire à l'axe. Ordre des opérations : [propulsion-q14]. La sphère des métaux passe par le dehors du corps, dans un vide entre deux pétales, parce que le mât et le palier lui barrent l'axe ; choix du projet (docs/projet/briefs/2.4-pieces/choix-t.md).

Sources : [t49830828-006], [t7640805-122]<br>
Documents : [09]

### <a id="propulsion-l07"></a>propulsion-l07 (gênant)

Le chemin des glaçons de la proue à la poupe (27 t/s au départ) : le long du mât, dans les tubes, à travers le Moyeu ?

**Proposition du projet :** Convoyage dans les tubes creux du mât, qui sont fixes et relient les deux bouts, puis le long des haubans. Extrapolé.

Sources : [t63140159-004], [fs-4595042-022], [fs-4536149-014]<br>
Documents : [08]

### <a id="propulsion-l08"></a>propulsion-l08 (gênant)

Les cotes de la cage d'écureuil, des anneaux et des brides depuis que le Moyeu fait 3000 m.

**Proposition du projet :** Cage de 240 m de rayon et 3700 m de long, douze tiges, deux groupes de trois anneaux entre 1600 et 1800 m du centre, brides en V jusqu'à la paroi du tunnel. Il ne reste que 370 m de paroi libre entre le Moyeu et le bout du tunnel : à l'étape P3, les brides sont inclinées à 45° quand la place le permet, et se redressent sinon (docs/projet/briefs/2.4-pieces/choix-p2.md).

Sources : [fs-4595042-052], [fs-4595042-054]<br>
Documents : [09]

### <a id="propulsion-l09"></a>propulsion-l09 (mineur)

La masse de la corolle et des moteurs. La seule valeur, 28 Gt en 2006, est celle d'une corolle faite de glace carburant.

**Proposition du projet :** Ne rien afficher (même avis que [carburant-l02]).

Sources : [t8818961-014]<br>
Documents : [09]

## Carburant, fusion et bilan de masse

### <a id="carburant-l01"></a>carburant-l01 (mineur)

L'auteur ne dessine que le début et la fin de la fonte du bouclier pendant A1, et ne dit pas comment on retire la glace engagée dans le creux du corps.

**Proposition du projet :** Comblé par le calcul : forme de la glace donnée tous les 20 ans pour les deux voyages ([bouclier_carburant.courbe_usure] et proxima_courbe_usure), avec sa loi (loi_usure). La masse est déduite ; seul l'ordre est un choix du projet ([carburant-q05]). Reste inconnu le moyen de prélever dans le creux, à ne pas montrer.

Documents : [10]

### <a id="carburant-l02"></a>carburant-l02 (mineur)

Masse de la corolle et des moteurs. Celles du mât et de l'eau du bouclier d'eau ne sont connues que par le calcul.

**Proposition du projet :** Ne rien afficher pour la corolle et les moteurs. Bouclier d'eau : 0,13 à 0,25 Gt d'eau ([bouclier_eau.masse_eau]), sans la réserve de bore 10. La valeur écrite du mât (0,52 Gt, [t33552735-020]) est quatre fois trop forte d'après ses propres données (0,13 Gt, [mat.masse]) et porte sur les deux demi-mâts de l'ancienne configuration ; celle de la corolle (28 Gt, [t8818961-014]) sur un état de 2006 où elle contenait le carburant.

Sources : [t33552735-020], [t8818961-014]

### <a id="carburant-l03"></a>carburant-l03 (gênant)

Forme du passage du mât dans le bouclier : l'évidement de 1 km (2013) n'est plus dessiné ensuite.

**Proposition du projet :** Dessiner un canal cylindrique de 1 km de diamètre, dans l'axe : il accorde le volume, la forme de tore dite en 2019 et le débattement du mât.

Sources : [fs-4595978-004], [t58377840-002]<br>
Documents : [10]

### <a id="carburant-l04"></a>carburant-l04 (gênant)

Aspect de surface du bouclier actuel : joints, blocs ou hexagones, couleur, éclairage, attaches des câbles.

**Proposition du projet :** Pavage de grands hexagones de glace (idée de 2013), teinte bleue des schémas, faisceau de câbles entre le bord de la face avant et la sphère des métaux (schémas de 2015 à 2019), feux de position des récits. Retenu à l'étape P3, choix du projet : hexagones de la largeur de ceux des pétales (370 m), découpés en blocs de 53 m, face avant en gradins comme une carrière, glace claire à peine bleutée plutôt que le bleu des schémas ; galeries et feux non montrés (docs/projet/briefs/2.4-pieces/choix-boucliers.md). Attaches des câbles : [propulsion-q12].

Sources : [fs-4595042-027], [t55774363-059], [t53432851-054]<br>
Documents : [10]

### <a id="carburant-l05"></a>carburant-l05 (mineur)

Tracé des galeries qui parcourent la glace, et leur existence dans le bouclier de 380 Gt.

**Proposition du projet :** Quelques galeries à main courante près du canal du mât, signalées comme extrapolées.

Sources : [fs-4536149-028], [t53525291-017]<br>
Documents : [10]

### <a id="carburant-l06"></a>carburant-l06 (mineur)

Répartition du corps par pièce depuis 2013. Le Moyeu a été multiplié par 65 sans que les autres masses soient reprises.

**Proposition du projet :** Garder le relevé de 2010-2013 : avec le Moyeu à 130 Mt, la somme fait 20,1 Gt.

Documents : [10]

### <a id="carburant-l07"></a>carburant-l07 (mineur)

Refroidissement de la glace au freinage, quand elle passe en poupe.

**Proposition du projet :** En 2008, l'auteur proposait d'utiliser le mât de poupe, libéré, comme radiateur ; à présenter comme piste ancienne.

Sources : [t14646181-009], [t14646181-010]<br>
Documents : [10]

## Énergie de bord et évacuation de la chaleur

### <a id="energie-l01"></a>energie-l01 (gênant)

Les centrales n'ont aucun dessin : ni orientation, ni position le long de l'axe, ni attache, ni câbles vers le fuseau solaire.

**Proposition du projet :** Un anneau de 12 cylindres de 100 m sur 25, parallèles à l'axe, contre la cage d'écureuil, d'après les cotes de 2008 et la description de 2013.

Documents : [11]

### <a id="energie-l02"></a>energie-l02 (gênant)

Le raccord entre l'eau des torons et le plancher des passerelles, à travers l'épiderme, n'est pas décrit.

**Proposition du projet :** Passage au droit des peignes, qui échangent déjà la chaleur et donnent accès aux passerelles ([fs-3737342-019], [t27342949-026]).

Sources : [fs-3737342-019], [t27342949-026]<br>
Documents : [11]

### <a id="energie-l03"></a>energie-l03 (gênant)

Aspect des radiateurs : teinte, relief, taille des panneaux.

**Proposition du projet :** Aluminium mat gris foncé, l'auteur voulant une émissivité proche de 1 ; quelques reflets, comme dans ses récits ([t17860802-027]).

Sources : [t34648951-013], [t17860802-027]<br>
Documents : [11]

### <a id="energie-l04"></a>energie-l04 (gênant)

Le bilan thermique n'est jamais bouclé : débit d'eau, puissance de pompage et température de surface ne sont pas donnés ensemble.

**Proposition du projet :** Le simulateur part des 15 °C de l'auteur ([energie-q07]), montre le calcul, surface, température et puissance, et laisse voir les 78 GW manquants.

### <a id="energie-l05"></a>energie-l05 (gênant)

Structure de la chemise d'eau : parois, cloisons, éclairage, circulation, raccord avec les bouts du Moyeu.

**Proposition du projet :** Double paroi transparente cloisonnée au pas des niveaux ou des segments, eau verte éclairée de l'intérieur.

Documents : [11]

### <a id="energie-l06"></a>energie-l06 (mineur)

Aucune réserve d'énergie ni moyen de redémarrer les centrales n'est décrit.

Documents : [11]

### <a id="energie-l07"></a>energie-l07 (gênant)

Pour la vue infrarouge, il manque la température du bouclier d'eau, du mât, des bouts du Moyeu, des fonds du corps, et celle de la corolle en vol libre.

**Proposition du projet :** Colorer selon les températures connues la corolle allumée, le corps et le bouclier carburant ; laisser les autres pièces en gris neutre, avec la mention « température inconnue ».

Sources : [t56979229-009], [t49830828-018]<br>
Documents : [11]

### <a id="energie-l08"></a>energie-l08 (mineur)

Le tracé des 30 km que parcourt l'eau des parois. L'auteur pose cette longueur comme hypothèse d'un calcul, sans la détailler.

**Proposition du projet :** Le trajet qu'il décrit, un fond, le cylindre, l'autre fond, fait 21,5 km sur le profil mesuré par le projet : 5750 + 10 000 + 5750 m. Un tour complet du cylindre ferait 31,4 km, mais ce n'est pas le trajet décrit. Garder 30 km pour la durée et la vitesse, et montrer le trajet décrit sans afficher sa longueur.

Sources : [t34629892-014], [t34655458-002], [t16919731-014]<br>
Documents : [11]

## Protection, risques et pannes

### <a id="protection-l01"></a>protection-l01 (gênant)

Structure du bouclier d'eau : enveloppe, épaisseur de la paroi solide, cloisonnement, attache au mât ou à la corolle, tuyauterie.

**Proposition du projet :** Coque de graphite grise, lisse, de 1 m d'épaisseur, tendue par les câbles de la corolle, dont la collerette « est une partie » en 2008. Marquer « extrapolé ». Retenu à l'étape P3, choix du projet : miroir clair vers les moteurs et graphite de l'autre côté, douze secteurs divisés en caissons d'environ 100 m, fentes de 10 m de large pour les haubans, bourrelets aux bords (docs/projet/briefs/2.4-pieces/choix-boucliers.md).

Sources : [cs-112268-020], [cs-112268-047], [cs-112268-070]<br>
Documents : [12]

### <a id="protection-l02"></a>protection-l02 (mineur)

Aucune mesure contre l'incendie n'est décrite hors des récits, où il n'existe que « des procédures approximatives ».

**Proposition du projet :** Le dire. Les plates-formes entourées d'eau font des coupe-feu naturels (remarque du projet).

Sources : [t30580989-039], [t30580989-086]<br>
Documents : [12]

### <a id="protection-l03"></a>protection-l03 (mineur)

Effet d'une onde de choc dans l'atmosphère après un impact traversant, que l'auteur dit vouloir calculer.

Sources : [t8931427-003], [t8931427-004]

### <a id="protection-l04"></a>protection-l04 (mineur)

Probabilité de rencontre d'un corps dangereux sur le trajet entier, nuages de Oort compris.

**Proposition du projet :** Citer les estimations partielles : une rencontre en 10 000 ans dans le Système solaire, moins d'un millième pour la ceinture d'astéroïdes, bien moins entre les étoiles.

Sources : [sp-ce232-006], [t13971229-004], [fs-2518356-014]<br>
Documents : [12]

### <a id="protection-l05"></a>protection-l05 (mineur)

Dose de rayonnement venant des moteurs, pour l'habitat comme pour les équipes d'entretien de la corolle.

**Proposition du projet :** Dire que l'auteur voyait en 2017 « sans doute » un milieu radioactif autour de la corolle, pour une fusion presque sans neutrons ; que le deutérium en produit bien davantage ; et que les trois siècles de refroidissement ne valent que vers Epsilon Eridani.

Sources : [sp-1242-017], [t49830828-015], [t49830828-018]

### <a id="protection-l06"></a>protection-l06 (mineur)

Écran du petit bout ouvert du cône arrière, 1000 m de rayon, par où passe le mât.

**Proposition du projet :** Laisser ouvert. Il est 1800 m en arrière du bord des pétales et ne voit que le jet.

Sources : [t74653641-109], [t55774363-047]<br>
Documents : [12]

### <a id="protection-l07"></a>protection-l07 (mineur)

Conduite à tenir si une panne arrête définitivement les moteurs avant le freinage.

**Proposition du projet :** Renvoyer au freinage du Moyeu seul, prévu en cas de perte de carburant ou de puissance.

Sources : [sp-c39120-011], [t57003057-041]

## Construction, croissance et précurseurs

### <a id="construction-l01"></a>construction-l01 (gênant)

Aucune courbe de taille ou de masse au cours du temps.

**Proposition du projet :** Courbe logistique calée sur 1 km à 250 ans et 5 km à 500 ans ([croissance.courbe_rayon]). La forme logistique est celle de l'auteur en 2014.

Documents : [13]

### <a id="construction-l02"></a>construction-l02 (gênant)

La forme du corps jeune et des fonds rentrants pendant la croissance n'est ni décrite ni dessinée ; les schémas montrent un pictogramme.

**Proposition du projet :** Col fixe de 500 m de rayon ; longueur de 3800 à 10 000 m et rayon de 500 à 5000 m, en proportion ; profil des fonds adulte réduit d'autant.

Documents : [13]

### <a id="construction-l03"></a>construction-l03 (gênant)

Aucune taille ni forme détaillée pour la centrale, la tour de distillation, la station de pompage, les puits et les tubes de la conduite.

**Proposition du projet :** Deux gros cylindres trapus accolés, comme sur les schémas (vapeur en rouge, distillation en bleu), à grossir pour rester visibles. À 1 m/s, 40 t/s d'eau demandent un tube de 7 m de diamètre, ou douze de 2 m.

Documents : [13]

### <a id="construction-l04"></a>construction-l04 (mineur)

La construction du Moyeu n'est pas décrite : nombre de segments, ordre, durée.

**Proposition du projet :** Segments de 50 m de large (« quelques dizaines de mètres »), soit 60 pour 3000 m, arrimés un à un pendant les 150 premières années.

Documents : [13]

### <a id="construction-l05"></a>construction-l05 (mineur)

Le raccord entre une conduite liée à l'astéroïde et une arche qui tourne n'est pas décrit, ni la tenue de l'arche contre la traction de la conduite.

**Proposition du projet :** Raccord à la pointe du mât, fixe, comme sur les schémas ; ne pas détailler l'articulation.

Documents : [13]

### <a id="construction-l06"></a>construction-l06 (gênant)

Le rythme de formation du bouclier de glace pendant la croissance, et le passage du disque des schémas au tronc de cône final.

**Proposition du projet :** L'auteur ne dit pas si les 40 t/s sont constants. S'ils l'étaient, avec la courbe de taille du projet, 85 Gt de glace seraient déjà là quand le corps n'a qu'un kilomètre de rayon et 0,16 Gt. Le projet dessine un disque au rayon du corps et de hauteur égale à ce rayon, comme sur les schémas ([croissance.courbe_glace]). Cette règle donne 364 Gt à la taille adulte ; les 16 Gt qui manquent pour faire 380 sont ajoutés à la mise en forme finale. Le débit passe par un maximum d'environ 110 t/s vers l'année 378. Autre solution, de l'auteur en 2010 : continuer d'accumuler après l'âge adulte.

Sources : [fs-5744621-014], [fs-5744621-015], [fs-3178412-002]<br>
Documents : [13]

### <a id="construction-l07"></a>construction-l07 (mineur)

Dimensions des câbles, des sas et des panneaux du Camp de base.

**Proposition du projet :** Panneaux de 8 m sur 32 m, taille du plancher d'un module ; câbles de quelques centimètres, épaissis à l'écran.

Documents : [13]

### <a id="construction-l08"></a>construction-l08 (mineur)

La chaleur dégagée par la croissance n'a pas été étudiée ; l'auteur le dit.

**Proposition du projet :** Mentionner son idée : renvoyer la chaleur par l'ombilic pour préchauffer le manteau de l'astéroïde.

Sources : [t47933709-019], [t47933709-022], [t47933709-023]

### <a id="construction-l09"></a>construction-l09 (mineur)

L'installation du chantier au départ, vaisseaux, équipages et masse envoyée depuis la Terre, n'est pas chiffrée.

## Mission, trajectoire et phases du voyage

### <a id="mission-l01"></a>mission-l01 (mineur)

Aucune date de départ, seulement des ordres de grandeur en siècles.

**Proposition du projet :** Compter les années depuis l'allumage des moteurs, sans date de calendrier.

Sources : [fs-3934122-015], [t33497792-002], [t70023496-006]

### <a id="mission-l02"></a>mission-l02 (gênant)

Les évènements du voyage, hors changements de phase, ne sont pas datés pour le profil actuel : sortie du Système solaire, évitements, exercices, naissances, lancement des sondes.

**Proposition du projet :** Jalons calculés par le projet à partir de la loi du mouvement (tableau de la note), marqués « déduit » ; les évènements de vie à bord restent au domaine vie.

### <a id="mission-l03"></a>mission-l03 (mineur)

La montée en régime des moteurs et leur extinction ne sont décrites que pour l'arche de 2006, environ un an chacune.

**Proposition du projet :** Reprendre un an, invisible à l'échelle de la frise.

Sources : [fs-671026-001], [fs-671026-013]

### <a id="mission-l04"></a>mission-l04 (mineur)

L'auteur ne décrit pas le ciel vu de l'arche. Le projet l'a calculé (paramètres ciel.…) ; restent hors du calcul l'éblouissement du jet et le mouvement propre des étoiles pendant le voyage.

**Proposition du projet :** Montrer les étoiles aux éclats calculés, du dehors, et atténuer celles qui sont dans la direction du jet quand les moteurs sont allumés.

Sources : [fs-3927578-015], [fs-3927578-014], [t75582952-004]<br>
Documents : [14]

## Arrivée et installation

### <a id="arrivee-l01"></a>arrivee-l01 (gênant)

Aucun dessin de l'arche arrivée : le dernier état montré est le freinage.

**Proposition du projet :** Reprendre la configuration A3 sans la dalle de glace de la poupe, moteurs éteints ; bouclier d'eau et haubans inchangés.

Documents : [16]

### <a id="arrivee-l02"></a>arrivee-l02 (mineur)

La mise en orbite n'est ni calculée ni décrite, hormis les 38 et 30 km/s de 2007 autour d'Epsilon Eridani.

**Proposition du projet :** Pas de scène propre : la frise passe de la fin du freinage à l'arche en orbite, avec la durée déduite d'environ 1,7 an.

Sources : [sp-ce166-003], [sp-ce166-006], [t7646660-005]<br>
Documents : [16]

### <a id="arrivee-l03"></a>arrivee-l03 (gênant)

Forme, couleur, propulsion et point d'attache des navettes de débarquement à l'arrivée ne sont pas décrits hors des récits.

**Proposition du projet :** S'en tenir aux navettes du domaine liaisons ; l'auteur doute que l'on descende avec des engins vieux d'un millénaire.

Sources : [fs-671154-001], [sp-1329-005]<br>
Documents : [16]

### <a id="arrivee-l04"></a>arrivee-l04 (mineur)

Le chantier d'une nouvelle arche n'est dessiné que dans le Système solaire (astéroïde troyen, Jupiter en fond).

**Proposition du projet :** Transposer le même schéma dans le système d'arrivée, sans Jupiter, avec l'arche mère à proximité : l'auteur dit que le procédé est le même.

Sources : [t60611944-002], [fs-5459997-035]<br>
Documents : [16]

### <a id="arrivee-l05"></a>arrivee-l05 (mineur)

Aucune image des membranes, du miroir spatial ni de la ville des colons.

**Proposition du projet :** Ne rien modéliser sans l'accord du responsable du projet ([arrivee-q05]).

Documents : [16]

### <a id="arrivee-l06"></a>arrivee-l06 (mineur)

Le temps nécessaire pour refaire le plein de carburant sur place, et le système qui le fournirait, ne sont pas chiffrés pour l'arrivée.

**Proposition du projet :** Au débit de 40 t/s du schéma de chantier (t67018762), 380 Gt demandent environ 300 ans, durée compatible avec une génération de 500 ans.

Documents : [16]

## Variantes étudiées

### <a id="variantes-l01"></a>variantes-l01 (mineur)

Aucun lien n'est dessiné ni décrit entre l'arche et la grande voile.

**Proposition du projet :** Si la voile est montrée : haubans du mât à chaque anneau, marqués comme extrapolés.

Documents : [19]

### <a id="variantes-l02"></a>variantes-l02 (mineur)

Largeur et écartement des anneaux de la voile, matériau du film, raidissement.

**Proposition du projet :** Dix-neuf anneaux de largeur presque égale, une dizaine de kilomètres, mesurés sur le schéma ; film aluminisé.

### <a id="variantes-l03"></a>variantes-l03 (mineur)

La distance du trajet de 77 ans du petit vaisseau de 2006 n'est pas écrite.

**Proposition du projet :** Une dizaine d'années-lumière, distance prise partout ailleurs à cette date ; cohérent avec 46 000 km/s.

### <a id="variantes-l04"></a>variantes-l04 (mineur)

Aucune forme ni dimension pour les vaisseaux rapides, l'arche de 1 Gt et l'arche consacrée à une vie extraterrestre (« éventuellement de petite taille »).

**Proposition du projet :** Ne pas les dessiner.

### <a id="variantes-l05"></a>variantes-l05 (mineur)

Le « petit calcul à faire » sur l'économie de carburant d'un essaim n'est pas publié dans ce dossier.

**Proposition du projet :** Voir le domaine liaisons, faits d'avril 2026 sur le nombre d'arches.

Sources : [t53564327-005], [t53564327-014]

## Population, vie à bord et systèmes internes

### <a id="vie-l01"></a>vie-l01 (gênant)

Aucun plan de Kaluga : forme des immeubles d'un étage en surface, rues ou canaux, puits de lumière, diamètre de l'amphithéâtre, forme des baies sous l'eau.

**Proposition du projet :** Hexagone de 960 m ; amphithéâtre rond d'environ 250 m, à 0,8 m² par place pour 50 000 personnes, profond de 20 m ; bâtiments bas en bois ; façades vitrées sur le pourtour immergé. Dix niveaux dans 20 m et un étage ne laissent qu'environ 2,2 m par niveau sous l'eau : en dessiner six ou sept.

Sources : [fs-4556507-020], [fs-4556507-021], [fs-4556507-022], [t47930901-008]<br>
Documents : [17]

### <a id="vie-l02"></a>vie-l02 (gênant)

Aucune image ni description détaillée d'une maison, d'un hameau ou d'une station de câble.

**Proposition du projet :** Maisons de plain-pied en bois, jardin, allée arborée jusqu'à la station (ce dernier trait vient d'un récit). Styles variés selon les biomes.

Sources : [t54418433-017], [fs-4556507-015], [t30580989-029]<br>
Documents : [17]

### <a id="vie-l03"></a>vie-l03 (gênant)

Dimensions des pylônes, portée entre eux, disposition des trois câbles, forme et taille des cabines.

**Proposition du projet :** Un pylône à chaque sommet d'hexagone (480 m chez l'auteur, 499 et 485 m sur le pavage du projet), haut d'une quarantaine de mètres, haubané, en carbone ; trois câbles en triangle ; cabine de 3 m sur 2 pour deux, module de 12 m pour le fret, à la taille d'un conteneur.

Sources : [t58557802-005], [sn-sol-de-l-arche-171]<br>
Documents : [17]

### <a id="vie-l04"></a>vie-l04 (gênant)

Répartition des 20 niveaux du Moyeu entre cabines, ateliers, centrales, alvéoles de l'arche de Noé et circulations.

**Proposition du projet :** Un cylindre creux continu et non des anneaux séparés (2006). Cultures contre la paroi extérieure, cabines aux niveaux extérieurs où la pesanteur est la plus forte, ateliers vers l'axe. Les cabines n'occupent qu'un millième du volume ; l'arche de Noé, « une grande partie ».

Sources : [t57003057-027], [t57003057-032], [t8834348-003]<br>
Documents : [17]

### <a id="vie-l05"></a>vie-l05 (mineur)

Eau domestique, eaux usées, déchets, santé : rien hors des récits et du principe de recyclage total.

**Proposition du projet :** Ne rien dessiner ; dire que l'eau douce est abondante (cours d'eau de 20 m³/s) et que le recyclage est intégral.

Documents : [17]

### <a id="vie-l06"></a>vie-l06 (mineur)

Rendement et puissance lumineuse des cultures de la chemise d'eau. L'auteur écrit « calcul à faire » en 2006 et ne le fait pas.

**Proposition du projet :** Le projet donne le rendement requis, 0,61 W/m² pour 50 000 habitants. C'est plausible. Pour un million d'habitants il faut 12 W/m², au-delà du gain de 8 à 10 qu'il espère : la chemise seule ne nourrirait pas l'effectif maximal.

Sources : [t9096692-008], [sp-1332-015]<br>
Documents : [17]

### <a id="vie-l07"></a>vie-l07 (mineur)

Calcul à bord : aucune puissance, aucun emplacement pour l'unité centrale électronique e-Zo, ni rien sur l'informatique au-delà de son existence.

**Proposition du projet :** La loger dans le Moyeu, sans la dessiner.

Sources : [t60093543-012], [t23108248-019]<br>
Documents : [17]

### <a id="vie-l08"></a>vie-l08 (mineur)

Lieux de départ et d'arrivée des planeurs.

**Proposition du projet :** Départ par les deux ouvertures du col ; arrivée dans la prairie du secteur 120° ouest, d'après un récit.

Sources : [t10109527-007], [t30532391-104]<br>
Documents : [17]

## Navigation, communications et vaisseaux annexes

### <a id="liaisons-l01"></a>liaisons-l01 (gênant)

Aucune image ni place de l'émetteur et des antennes de communication à bord.

**Proposition du projet :** Télescope d'émission de 2 m sur un petit socle orientable, à la pointe arrière du mât. Trop petit pour être vu de loin : repère d'interface. Place au freinage : voir [liaisons-q01].

Documents : [18]

### <a id="liaisons-l02"></a>liaisons-l02 (gênant)

Navette de service : ni cote, ni image, ni épaisseur d'eau, ni nombre d'appareils. Les récits en numérotent au moins huit.

**Proposition du projet :** Œuf de 8 m sur 4 m, coque d'eau de 0,75 m, trois bras à 120°. Une navette par ligne de câbles, soit douze.

Sources : [t30533724-002], [t30532391-035]<br>
Documents : [18]

### <a id="liaisons-l03"></a>liaisons-l03 (gênant)

Navette atmosphérique : ni cote, ni image, ni attache.

**Proposition du projet :** Engin ailé de 60 m, déduit par échelle de la navette spatiale américaine. Douze, amarrés un par tube au mât arrière, dans l'abri du cône arrière du bouclier d'eau.

Sources : [fs-671026-016], [sp-ce55404-011]<br>
Documents : [18]

### <a id="liaisons-l04"></a>liaisons-l04 (gênant)

Quais, sas et station de transit : description en quelques phrases de fiction, aucune cote, aucun plan.

**Proposition du projet :** Quai de quelques dizaines de mètres au pied de la jupe, station pivotante à deux places au bord libre, sas en œil sur chacun des douze tubes. Mention « d'après les récits ».

Sources : [t30532391-047], [t30532391-066]<br>
Documents : [18]

### <a id="liaisons-l05"></a>liaisons-l05 (gênant)

La face avant du bouclier carburant n'est montrée sur aucun plan avec ses télescopes et ses radars.

**Proposition du projet :** Douze miroirs de 1000 m sur un cercle de 2200 m de rayon, douze paraboles radar de 200 m sur un cercle de 3000 m, tous fixés à la glace et reculant avec elle.

Sources : [t17424164-026], [fs-4537064-027]<br>
Documents : [18]

### <a id="liaisons-l06"></a>liaisons-l06 (mineur)

Rien sur la façon dont télescopes et radars suivent une face avant qui recule d'environ 4260 m pendant A1.

**Proposition du projet :** Les faire descendre avec la glace.

Documents : [18]

### <a id="liaisons-l07"></a>liaisons-l07 (mineur)

Salles de pilotage : ni place exacte, ni taille, ni aspect.

**Proposition du projet :** Ne pas les dessiner ; les signaler dans le Moyeu et dans la ville.

Sources : [fs-4537064-064]<br>
Documents : [18]

### <a id="liaisons-l08"></a>liaisons-l08 (mineur)

Une intelligence de bord n'est décrite nulle part. Zo est une mémoire ; le reste se réduit au mot « informatique » et aux pilotes automatiques des récits.

**Proposition du projet :** Ne pas en inventer une. Renvoyer à la mémoire, domaine « vie ».

Sources : [t60093543-012], [t30532391-049]<br>
Documents : [18]

### <a id="liaisons-l09"></a>liaisons-l09 (mineur)

Sondes éclaireuses et satellites d'observation : aucune image.

**Proposition du projet :** Schéma hors échelle pour les sondes, à des millions de kilomètres ; satellites non dessinés.

Sources : [fs-3929258-025], [fs-4536149-015]<br>
Documents : [18]

[arrivee-q05]: questions.md#arrivee-q05
[bouclier_carburant.courbe_usure]: parametres-carburant.md#bouclier_carburant.courbe_usure
[bouclier_carburant.loi_usure]: parametres-carburant.md#bouclier_carburant.loi_usure
[bouclier_eau.masse_eau]: parametres-protection.md#bouclier_eau.masse_eau
[carburant-l02]: lacunes.md#carburant-l02
[carburant-q05]: questions.md#carburant-q05
[climat-q03]: questions.md#climat-q03
[corps.profil_fond]: parametres-geometrie.md#corps.profil_fond
[croissance.courbe_glace]: parametres-construction.md#croissance.courbe_glace
[croissance.courbe_rayon]: parametres-construction.md#croissance.courbe_rayon
[cs-108134-006]: references-astronautique.md#cs-108134-006
[cs-108134-008]: references-astronautique.md#cs-108134-008
[cs-112268-020]: references-astronautique.md#cs-112268-020
[cs-112268-047]: references-astronautique.md#cs-112268-047
[cs-112268-070]: references-astronautique.md#cs-112268-070
[cs-17994-011]: references-astronautique.md#cs-17994-011
[ecosysteme.pluie]: parametres-climat.md#ecosysteme.pluie
[ecosysteme.temperatures]: parametres-climat.md#ecosysteme.temperatures
[energie-q07]: questions.md#energie-q07
[fs-2518356-014]: references-futura-2009.md#fs-2518356-014
[fs-3178412-002]: references-futura-2010.md#fs-3178412-002
[fs-3737342-019]: references-futura-2011.md#fs-3737342-019
[fs-3927578-014]: references-futura-2012.md#fs-3927578-014
[fs-3927578-015]: references-futura-2012.md#fs-3927578-015
[fs-3929258-025]: references-futura-2012.md#fs-3929258-025
[fs-3930449-004]: references-futura-2012.md#fs-3930449-004
[fs-3934122-015]: references-futura-2012.md#fs-3934122-015
[fs-3934122-021]: references-futura-2012.md#fs-3934122-021
[fs-3934122-028]: references-futura-2012.md#fs-3934122-028
[fs-3934122-029]: references-futura-2012.md#fs-3934122-029
[fs-3934122-042]: references-futura-2012.md#fs-3934122-042
[fs-4536149-014]: references-futura-2013.md#fs-4536149-014
[fs-4536149-015]: references-futura-2013.md#fs-4536149-015
[fs-4536149-028]: references-futura-2013.md#fs-4536149-028
[fs-4537064-027]: references-futura-2013.md#fs-4537064-027
[fs-4537064-057]: references-futura-2013.md#fs-4537064-057
[fs-4537064-064]: references-futura-2013.md#fs-4537064-064
[fs-4556507-015]: references-futura-2013.md#fs-4556507-015
[fs-4556507-016]: references-futura-2013.md#fs-4556507-016
[fs-4556507-020]: references-futura-2013.md#fs-4556507-020
[fs-4556507-021]: references-futura-2013.md#fs-4556507-021
[fs-4556507-022]: references-futura-2013.md#fs-4556507-022
[fs-4595042-022]: references-futura-2013.md#fs-4595042-022
[fs-4595042-027]: references-futura-2013.md#fs-4595042-027
[fs-4595042-042]: references-futura-2013.md#fs-4595042-042
[fs-4595042-052]: references-futura-2013.md#fs-4595042-052
[fs-4595042-054]: references-futura-2013.md#fs-4595042-054
[fs-4595978-004]: references-futura-2013.md#fs-4595978-004
[fs-4598135-039]: references-futura-2013.md#fs-4598135-039
[fs-4598135-052]: references-futura-2013.md#fs-4598135-052
[fs-4598135-053]: references-futura-2013.md#fs-4598135-053
[fs-4598135-072]: references-futura-2013.md#fs-4598135-072
[fs-4598135-090]: references-futura-2013.md#fs-4598135-090
[fs-5459997-035]: references-futura-2016.md#fs-5459997-035
[fs-5744621-014]: references-futura-2016.md#fs-5744621-014
[fs-5744621-015]: references-futura-2016.md#fs-5744621-015
[fs-5744626-047]: references-futura-2016.md#fs-5744626-047
[fs-671026-001]: references-futura-2006.md#fs-671026-001
[fs-671026-013]: references-futura-2006.md#fs-671026-013
[fs-671026-016]: references-futura-2006.md#fs-671026-016
[fs-671154-001]: references-futura-2006.md#fs-671154-001
[liaisons-q01]: questions.md#liaisons-q01
[mat.masse]: parametres-propulsion.md#mat.masse
[pdf-t43183187-01-179]: references-pdf.md#pdf-t43183187-01-179
[propulsion-q12]: questions.md#propulsion-q12
[propulsion-q14]: questions.md#propulsion-q14
[sn-interieur-de-l-arche-065]: references-pages.md#sn-interieur-de-l-arche-065
[sn-sol-de-l-arche-125]: references-pages.md#sn-sol-de-l-arche-125
[sn-sol-de-l-arche-132]: references-pages.md#sn-sol-de-l-arche-132
[sn-sol-de-l-arche-133]: references-pages.md#sn-sol-de-l-arche-133
[sn-sol-de-l-arche-171]: references-pages.md#sn-sol-de-l-arche-171
[sol-q09]: questions.md#sol-q09
[source_lumineuse.duree_aube]: parametres-climat.md#source_lumineuse.duree_aube
[source_lumineuse.duree_jour_saisons]: parametres-climat.md#source_lumineuse.duree_jour_saisons
[sp-1173-027]: references-strangepaths.md#sp-1173-027
[sp-1242-017]: references-strangepaths.md#sp-1242-017
[sp-1316-047]: references-strangepaths.md#sp-1316-047
[sp-1329-005]: references-strangepaths.md#sp-1329-005
[sp-1332-015]: references-strangepaths.md#sp-1332-015
[sp-290-005]: references-strangepaths.md#sp-290-005
[sp-292-054]: references-strangepaths.md#sp-292-054
[sp-article-fr-312]: references-pages.md#sp-article-fr-312
[sp-c39120-011]: references-strangepaths.md#sp-c39120-011
[sp-ce166-003]: references-strangepaths.md#sp-ce166-003
[sp-ce166-006]: references-strangepaths.md#sp-ce166-006
[sp-ce232-006]: references-strangepaths.md#sp-ce232-006
[sp-ce55404-011]: references-strangepaths.md#sp-ce55404-011
[sp-ce56931-044]: references-strangepaths.md#sp-ce56931-044
[t10108701-001]: references-hfr-2006.md#t10108701-001
[t10109527-007]: references-hfr-2006.md#t10109527-007
[t10120651-003]: references-hfr-2006.md#t10120651-003
[t13971229-004]: references-hfr-2008.md#t13971229-004
[t14646181-009]: references-hfr-2008.md#t14646181-009
[t14646181-010]: references-hfr-2008.md#t14646181-010
[t16918106-043]: references-hfr-2008.md#t16918106-043
[t16919731-014]: references-hfr-2008.md#t16919731-014
[t16920902-026]: references-hfr-2008.md#t16920902-026
[t17421340-004]: references-hfr-2009.md#t17421340-004
[t17421340-006]: references-hfr-2009.md#t17421340-006
[t17424164-026]: references-hfr-2009.md#t17424164-026
[t17860802-027]: references-hfr-2009.md#t17860802-027
[t23108248-019]: references-hfr-2010.md#t23108248-019
[t27342949-026]: references-hfr-2011.md#t27342949-026
[t27738732-018]: references-hfr-2011.md#t27738732-018
[t30532391-035]: references-hfr-2012.md#t30532391-035
[t30532391-047]: references-hfr-2012.md#t30532391-047
[t30532391-049]: references-hfr-2012.md#t30532391-049
[t30532391-066]: references-hfr-2012.md#t30532391-066
[t30532391-104]: references-hfr-2012.md#t30532391-104
[t30533724-002]: references-hfr-2012.md#t30533724-002
[t30580989-029]: references-hfr-2012.md#t30580989-029
[t30580989-039]: references-hfr-2012.md#t30580989-039
[t30580989-086]: references-hfr-2012.md#t30580989-086
[t33497792-002]: references-hfr-2013.md#t33497792-002
[t33552735-020]: references-hfr-2013.md#t33552735-020
[t33711467-008]: references-hfr-2013.md#t33711467-008
[t33711467-015]: references-hfr-2013.md#t33711467-015
[t34629892-014]: references-hfr-2013.md#t34629892-014
[t34648951-013]: references-hfr-2013.md#t34648951-013
[t34655458-002]: references-hfr-2013.md#t34655458-002
[t42071033-029]: references-hfr-2015.md#t42071033-029
[t43299857-022]: references-hfr-2015.md#t43299857-022
[t47930901-008]: references-hfr-2016.md#t47930901-008
[t47930901-014]: references-hfr-2016.md#t47930901-014
[t47933709-019]: references-hfr-2016.md#t47933709-019
[t47933709-022]: references-hfr-2016.md#t47933709-022
[t47933709-023]: references-hfr-2016.md#t47933709-023
[t49830828-005]: references-hfr-2017.md#t49830828-005
[t49830828-006]: references-hfr-2017.md#t49830828-006
[t49830828-015]: references-hfr-2017.md#t49830828-015
[t49830828-018]: references-hfr-2017.md#t49830828-018
[t49841064-012]: references-hfr-2017.md#t49841064-012
[t53432851-054]: references-hfr-2018.md#t53432851-054
[t53525291-017]: references-hfr-2018.md#t53525291-017
[t53564327-005]: references-hfr-2018.md#t53564327-005
[t53564327-014]: references-hfr-2018.md#t53564327-014
[t54418433-017]: references-hfr-2018.md#t54418433-017
[t55774363-047]: references-hfr-2019.md#t55774363-047
[t55774363-055]: references-hfr-2019.md#t55774363-055
[t55774363-059]: references-hfr-2019.md#t55774363-059
[t55913254-007]: references-hfr-2019.md#t55913254-007
[t55913254-009]: references-hfr-2019.md#t55913254-009
[t56979229-009]: references-hfr-2019.md#t56979229-009
[t57003057-027]: references-hfr-2019.md#t57003057-027
[t57003057-029]: references-hfr-2019.md#t57003057-029
[t57003057-030]: references-hfr-2019.md#t57003057-030
[t57003057-032]: references-hfr-2019.md#t57003057-032
[t57003057-041]: references-hfr-2019.md#t57003057-041
[t58377840-002]: references-hfr-2019.md#t58377840-002
[t58487130-002]: references-hfr-2020.md#t58487130-002
[t58487733-012]: references-hfr-2020.md#t58487733-012
[t58487733-013]: references-hfr-2020.md#t58487733-013
[t58487733-049]: references-hfr-2020.md#t58487733-049
[t58487733-130]: references-hfr-2020.md#t58487733-130
[t58487733-132]: references-hfr-2020.md#t58487733-132
[t58487733-146]: references-hfr-2020.md#t58487733-146
[t58557802-005]: references-hfr-2020.md#t58557802-005
[t60081806-006]: references-hfr-2020.md#t60081806-006
[t60093543-012]: references-hfr-2020.md#t60093543-012
[t60611944-002]: references-hfr-2020.md#t60611944-002
[t63140159-004]: references-hfr-2021.md#t63140159-004
[t70023496-006]: references-hfr-2024.md#t70023496-006
[t74653641-051]: references-hfr-2026.md#t74653641-051
[t74653641-067]: references-hfr-2026.md#t74653641-067
[t74653641-109]: references-hfr-2026.md#t74653641-109
[t75582952-004]: references-hfr-2026.md#t75582952-004
[t7640805-122]: references-hfr-2006.md#t7640805-122
[t7646660-005]: references-hfr-2006.md#t7646660-005
[t7798987-029]: references-hfr-2006.md#t7798987-029
[t8818961-014]: references-hfr-2006.md#t8818961-014
[t8834348-003]: references-hfr-2006.md#t8834348-003
[t8931427-003]: references-hfr-2006.md#t8931427-003
[t8931427-004]: references-hfr-2006.md#t8931427-004
[t9096692-008]: references-hfr-2006.md#t9096692-008
[t9946941-003]: references-hfr-2006.md#t9946941-003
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
[20]: ../20-chronologie.md
