# Choix de représentation : glace, bouclier d'eau, proue

Lot B de l'étape P3. Ce que les sources ne tranchent pas, et que le projet a choisi. Rien de ce qui suit n'est attribué à l'auteur. Réglages : `app/contenu/representation/dessin/boucliers.yaml` (D) et `matieres/boucliers.yaml` (M). Sources et calculs : `boucliers-et-ciel.md`, sections 1 à 6.

## Glace

| Sujet | Pris | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|---|
| Teinte | blanc gris à peine bleuté, joints plus bleus | de la glace sciée et grenue diffuse la lumière ; le bleu n'apparaît que sur des mètres de glace claire | M `ice.couleur`, `couleur_joint` | bleu des schémas, `#9cc4e4` |
| Grands hexagones | même largeur que ceux des pétales (370 m) | l'auteur parle de « grands hexagones » sans donner leur taille ; c'est la seule qu'il donne ailleurs | M `hexagone`, en formule | toute autre largeur |
| Blocs | un septième d'hexagone, 53 m, hauts d'autant | un hexagone entier ne passe pas dans le tunnel, large de 60 m autour du mât | M `bloc` (50 m, ramené à une part entière) | – |
| Joints | 4 m entre hexagones, 0,5 m entre blocs | il faut saisir et détacher les blocs | M `joint`, `intervalle` | – |
| Face avant | carrière : trois hauteurs de gradin, d'un bloc en tout ; un quart des hexagones à moitié entamés | l'auteur veut une usure symétrique : les secteurs se taillent à peu près pareillement | D `gradins`, `part_en_taille` | face lisse : `gradins: 1` |
| Gradins et masse | posés sur la face calculée, ils ajoutent environ 0,3 % au volume | la loi d'usure et la masse restent celles de la documentation | – | – |
| Couronne sans gradins | bord de la face, élargi quand elle recule | les gradins sont un maillage fixe, taillé au rayon de départ | – | – |
| Flanc | mêmes hexagones, plus sombres, sans gradins | il n'est jamais exploité | M `clarte_flanc` | – |
| Couture du flanc | une ligne à la longitude 0, où les hexagones sont coupés | un pavage régulier ne se referme pas autour d'un cône | – | – |
| Mains courantes | au bord des gradins entiers, 1,1 m, un poteau tous les 5 m, près de la caméra seulement | l'auteur les dit « repositionnables » ; les cotes sont d'usage | D `main_courante_*` | aucune |
| Non montrés | galeries, feux de position, câbles au fond des joints, cratères, engins | pas de cote, ou pas de description | – | – |

Ni vapeur, ni coulure, ni lueur.

## Haubans de proue

| Sujet | Pris | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|---|
| Attaches | six cercles de douze câbles, à 1 – 0,89 – 0,79 – 0,68 – 0,52 – 0,34 du rayon de la face | six pointillés par demi-coupe sur le plan de septembre 2015 | D `haubans_proue_cercles`, `haubans_proue_cercle_1` à `_6` | `haubans_proue_cercles: 1` : douze câbles au bord, comme le dit la documentation |
| Diamètre | traction du départ partagée entre les câbles, à la contrainte de l'auteur (0,8 m à six cercles, 1,95 m à un) | section totale inchangée | calculé | – |
| Longitude | entre deux télescopes ; un cercle qui passerait dans un radar ou son foyer est décalé du strict nécessaire | les câbles couperaient le faisceau | D `haubans_proue_garde` | – |
| Arrivée | sur le tour de la sphère des métaux | vers son centre, ils touchaient le bout du mât | – | – |
| Usure | le premier cercle suit le bord ; les autres gardent leur rayon | ils sont ancrés dans la glace | – | – |

## Télescopes et radars

| Sujet | Pris | Pourquoi | Réglage |
|---|---|---|---|
| Miroir | segments hexagonaux d'un quarantième du diamètre (25 m et 5 m) | un miroir d'un kilomètre ne se fait pas d'une pièce | M `telescope-mirror`, `radar-mirror` |
| Teinte des radars | dorée | l'or réfléchit bien à la longueur d'onde de 1 µm ; cela les distingue des télescopes | M `radar-mirror.couleur` |
| Foyer | récepteur à D² / (16 × creux), trois barres | géométrie d'une parabole | D `miroir_barre`, `miroir_recepteur` |
| Pieds | trois, ancrés dans la face ; 40 m libres au-dessus du plus haut gradin | la glace se prélève dessous | D `miroir_pied`, `miroir_degagement` |
| Lumière | aucune émission | un miroir n'émet rien | – |

## Bouclier d'eau

| Sujet | Pris | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|---|
| Deux faces | miroir clair vers les moteurs, graphite de l'autre côté | une face sombre ne tiendrait pas le flux des moteurs (`propulsion.md`, section 13) | M `shield-mirror`, `shield-graphite` | graphite des deux côtés : mêmes couleur, rugosité et métal |
| Épaisseur | celle de l'eau, `bouclier_eau.epaisseur`, entre les deux faces | l'enveloppe n'a pas de cote | – | – |
| Secteurs | un par faisceau de haubans de la corolle, le premier joint à la longitude 0 | symétrie de l'arche | – | – |
| Caissons | 100 m, par couronnes dont le nombre de caissons change | une piqûre ne doit pas vider tout le bouclier | M `cote`, D `couronne_caissons` | – |
| Fentes | 10 m de large, du bout libre du cône au plus lointain brin qui le croise, plus 10 m | les haubans traversent le cône ; une fente ouverte au bord se monte sans couper le câble | D `fente_largeur` | – |
| Bourrelets | 1,5 m de rayon aux bords, aux fentes, entre les secteurs | ils raidissent la feuille et cachent sa tranche | D `nervure_rayon` | – |
| Plein ou vide | même aspect | la paroi est opaque | – | – |
