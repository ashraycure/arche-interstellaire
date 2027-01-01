# Choix de représentation du lot P2 : mât, palier, sphère des métaux

Ce que les sources ne tranchent pas, ce que le projet a pris, et pourquoi. Rien ici n'est attribué à l'auteur. Réglages : `app/contenu/representation/dessin/mat.yaml`, sauf mention. Fiche : `propulsion.md`, sections 6 et 9 à 12.

## Mât

| Sujet | Pris | Raison | Réglage | Autre possibilité |
|---|---|---|---|---|
| Raccord des tubes à la pointe (`propulsion-l04`) | les douze tubes s'amincissent sur une centaine de mètres et se touchent sur une boule de 30 m | un seul nœud retient la corolle ; boule grise à chaque pointe sur le schéma de principe de 2015 | `raccord_pointe`, `noeud_rayon` | tubes coupés droit, et une pièce conique pleine |
| Raccord au palier (`propulsion-c17`) | les tubes s'amincissent depuis le premier rang de colliers (1033 m), jusqu'à un faisceau de 13 m de diamètre | la coupe de l'auteur montre le mât pincé en pointe longue ; un cône de 100 m, proposé par la fiche, couperait les câbles en X. Pleins au bout, les tubes y portent environ 500 MPa, sous la contrainte de 600 MPa que l'auteur donne aux câbles | `pied_rayon` ; la longueur suit `mat.nombre_colliers` | cône de 100 m, et câbles en X plus ouverts |
| Rang de colliers de plus | un par pointe, à 99 m du bout, là où les tubes changent de direction | c'est là que les haubans et l'angle des tubes poussent ; il est en arrière du cône du bouclier d'eau, donc visible | – | à 200 m du bout |
| Collier du pied de la pointe | côtés taillés en coin, 2,5 m entre voisins | les tubes n'y sont qu'à deux mètres l'un de l'autre : des colliers de 35 m se perceraient | `collier_jour` | anneau d'un seul tenant |
| Forme du collier | manchon carré à angles abattus, 35 m de large, 30 m de long, épaulé | lu sur le rendu « à travers le mât » publié par l'auteur en 2008 | `collier_*` | – |
| Cerclage | six nappes de trois câbles de 0,70 m par intervalle, à tous les rangs | même rendu | `cerclage_*` | les 36 câbles du texte, qui sont un compte de calcul |
| Surface des tubes | fil enroulé en hélice croisée, un fil tous les 0,9 m | façon ordinaire de faire un tube en fibre | matière `mast`, motif `enroulement` | lisse, comme sur les rendus |
| Chapes de la pointe | une par faisceau de haubans, avec sa poulie ; aux deux pointes, puisque la corolle passe de l'une à l'autre | poulies du schéma de 2007 | `chape_longueur` | poulies doubles, amortisseur (non dessiné) |
| Teinte | gris moyen sombre `#686b71` | entre le rendu de 2008 et la maquette | `matieres/mat.yaml` | plus sombre |

## Palier

| Sujet | Pris | Raison | Réglage | Autre possibilité |
|---|---|---|---|---|
| Rôle des trois disques | celui du milieu est fixe et tient les deux fuseaux ; les deux autres tournent et l'encadrent | la poussée passe dans les deux sens, en accélération et au freinage, et les câbles de chaque disque tournant partent vers le bout opposé : ils se croisent, d'où le X | – | un disque tournant entre deux disques fixes |
| Disques | 25 m de diamètre, 5 m d'épaisseur, jour de 0,4 m, faces en calotte de même centre | rotule, lévitation ; trois disques serrés sur la coupe de l'auteur | `disque_*` | sphère pleine |
| Surface d'appui | couronne de 6,9 à 12,5 m de rayon | à 18 T elle porterait environ 44 GN avec ses quatre jeux, 33 GN avec trois ; la poussée est de 23,5 GN vers Epsilon Eridani et de 34 GN vers Proxima, où le quatrième jeu resterait donc en service | `pied_rayon` | – |
| Segments | douze par disque ; un jeu sur quatre en retrait de 0,8 m | roulement des quatre jeux, dit par l'auteur ; la pose est un choix | `disque_retrait` | tous en place |
| Câbles en X | quatre par tige et par côté, 1,3 m de diamètre, groupés par quatre au palier, séparés à la cage | médaillon de la coupe. Les quatre ensemble portent la poussée : quatre fois la section, comme pour les haubans de la corolle, ne tiendrait pas autour d'un palier de 25 m | compte : `redondance.exemplaires` ; diamètre calculé | deux par tige, plus gros |
| Bagues | tournent avec le corps, une selle par groupe de câbles | la coupe les range parmi les pièces en rotation | `bague_segments`, `selle` | – |
| Coquilles de secours, cryostat, amortisseurs, bande à barreaux | non dessinés | envisagés ou sans cote | – | la bande à barreaux, de la cage au Moyeu |

## Brides de paroi

| Sujet | Pris | Raison | Réglage | Autre possibilité |
|---|---|---|---|---|
| Inclinaison | 45° quand la place le permet ; sinon elles se redressent | avec les cotes retenues, il ne reste que 370 m de paroi libre entre le Moyeu (1500 m) et le bout du tunnel (1900 m) ; sur la coupe de 2007, le Moyeu est plus court | `bride_inclinaison`, `paroi_marge` | anneaux de la cage plus écartés, ou Moyeu plus court |
| Grosseur | 4,1 m de diamètre, racine 2,6 fois plus grosse | bois à 100 MPa, trois anneaux par côté | `bride_contrainte`, `bride_racine` | – |
| Plaque | une longue lentille par tige et par côté | coupe de l'auteur | `plaque_*` | une par anneau |
| Écorce | fibres allongées, gerçures sombres, sans relief de forme | au contact, une bride unie ne disait pas qu'elle est vivante | matière `bridle`, motif `stries` | – |
| Couleur | bois clair | l'auteur les dit végétales ; le jaune de sa coupe est un code de couleur | `matieres/mat.yaml` | jaune d'or |

## Sphère des métaux

| Sujet | Pris | Raison | Réglage | Autre possibilité |
|---|---|---|---|---|
| Aspect | blocs de 9 m en vrac autour d'un cœur, dans un filet | à 5 Mt pour 70 m de rayon, la masse volumique est de 3480 kg/m³ : ce n'est pas une boule pleine ; en micropesanteur un filet suffit | `lingot`, `filet_*` | boule lisse |
| Surface des blocs | traces de sciage fines et peu marquées | blocs débités pour être stockés | matière `metal`, motif `stries` | métal brut de fonderie |
| Ce qui la porte | un fût qui traverse la sphère et dépasse des deux côtés | la sphère va d'une pointe à l'autre : elle doit s'accrocher aux deux | `mandrin_rayon` | fût d'un seul côté |
| Nœud des haubans de proue | le fût et la boule de la pointe sont prêts à les recevoir ; les câbles sont au lot B | – | – | – |
