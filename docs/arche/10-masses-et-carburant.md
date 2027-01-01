# 10 — Masses et carburant

## En bref

L'arche pèse 400 Gt au départ et 20 Gt à l'arrivée [S [arche.masse_depart], [arche.masse_finale]]. Une gigatonne (Gt) est un milliard de tonnes. Le corps habité représente 20 Gt [S [arche.masse_corps]]. Les 380 Gt restantes forment le **bouclier carburant**, un bloc de glace d'eau placé à l'avant [S [bouclier_carburant.masse]].

L'eau de ce bloc n'est pas un combustible. C'est la matière que les moteurs rejettent vers l'arrière pour pousser l'arche. L'énergie vient de la fusion d'une petite quantité de noyaux légers : du deutérium pendant l'accélération [S [fusion.reaction_acceleration]], et peut-être du bore 11 pendant le freinage, idée de mai 2026 [S [fusion.reaction_freinage]]. Emporter une montagne de glace permet de consommer moins de ces noyaux, qui sont la ressource rare.

Le même bloc sert de blindage contre les chocs, d'écran au rayonnement et de réserve d'eau. Il s'use vite : 84 % partent pendant la première phase d'accélération [S [bouclier_carburant.part_consommee_a1]]. En vol libre, il n'en reste qu'une dalle d'environ 240 m [D [bouclier_carburant.epaisseur_vol_libre]].

Ce bilan date de septembre 2015. L'auteur l'a redonné plusieurs fois depuis, sans le recalculer lorsqu'il est revenu du bore au deutérium en 2019. Il vaut pour le voyage de référence, vers Epsilon Eridani.

Les phases du voyage portent ici les noms du schéma de l'auteur : A1 et A2 pour l'accélération, B pour le vol libre, A3 pour le freinage. Elles sont décrites dans [Mission et trajectoire](14-mission-et-trajectoire.md).

## Le bilan de masse

### Quel mot pour quelle masse

L'auteur emploie plusieurs mots pour les mêmes 20 Gt : masse utile, masse sèche, masse de structure ou masse finale. Dans tous les cas, il s'agit de l'arche **sans son carburant** [S [fs-308612-002], [fs-1587641-001]]. « Sèche » ne veut donc pas dire « sans eau » : l'eau fait 40 % du corps [S [arche.masse_part_eau_corps]].

Une seule fois, en 2014, il parle de « matière sèche » au sens propre, sans l'eau, et compte alors 8 Gt [S [arche.masse_seche_croissance]]. C'est à peu près la somme de la fibre végétale et des sols ; ce rapprochement est du projet [D [arche.masse_fibre_vegetale]] [S [arche.masse_sols]].

### Départ, vol, arrivée

| Moment | Arche entière | dont glace |
|---|---|---|
| Départ | 400 Gt [S [arche.masse_depart]] | 380 Gt [S [bouclier_carburant.masse]] |
| Fin de la phase A1 | 81,4 Gt [D [arche.masse_fin_a1]] | 61,4 Gt [D [bouclier_carburant.masse_fin_a1]] |
| Vol libre (phase B) | 37,4 Gt [D [arche.masse_vol_libre]] | 17,4 Gt [D [bouclier_carburant.masse_vol_libre]] |
| Arrivée | 20 Gt [S [arche.masse_finale]] | rien [S [t40113687-009]] |

Les deux lignes du milieu sont calculées par le projet avec les vitesses du schéma de l'auteur. Elles redonnent les parts de carburant qu'il indique : 84 % en A1, 12 % en A2, 5 % en A3 [S [bouclier_carburant.part_consommee_a1], [bouclier_carburant.part_consommee_a2], [bouclier_carburant.part_consommee_a3]]. Leur somme fait 101 % à cause des arrondis.

![Masse de l'arche au fil du voyage](schemas/masses.svg)

*Schéma du projet, tracé depuis les paramètres. En brun, l'arche sans son carburant, qui ne change pas ; en bleu, la glace qui reste.*

Cet allègement est la première cause de la variation d'accélération au cours du voyage [S [t49828372-009]].

L'eau fait 96 % de la masse au départ [S [arche.masse_part_eau]]. L'auteur donne aussi 99 %, mais pour le seul bouclier [S [bouclier_carburant.part_eau]]. Les deux chiffres s'accordent : 99 % de 380 Gt et 40 % de 20 Gt font bien 96 % de 400 Gt [D [carburant-c06]].

Quelques comparaisons de l'auteur situent ces nombres :

- 20 Gt, c'est une sphère d'eau de 3,4 km de diamètre [S [sp-1327-001]] ;
- c'est environ mille fois plus que les plus grandes réalisations humaines [S [t41631265-002]] ;
- rapportée aux habitants, la masse utile fait environ 200 000 t par personne, plus de trois paquebots géants [S [sn-blog-question-denergie-067]] ;
- l'arche reste pourtant plus de dix ordres de grandeur sous une sphère de Dyson, cette coque imaginaire qui entourerait une étoile [S [t52315876-005]].

### Pourquoi emporter vingt fois sa masse

Une fusée avance en rejetant de la matière. La formule de Tsiolkovski relie la masse de départ M₀, la masse finale M, la vitesse à atteindre v et la vitesse du jet u. Pour accélérer puis s'arrêter, elle s'écrit M₀/M = exp(2v/u) [S [t74556255-003]]. Le facteur 2 vient du freinage : il faut d'abord accélérer le carburant qui servira à freiner [S [sp-1130-002], [sn-arche-interstellaire-article-140]]. L'auteur résume : « Freiner, c'est vraiment hors de prix ».

L'idée naturelle est d'emporter le moins de carburant possible, donc de rejeter la matière le plus vite possible. C'est ce que l'auteur a fait jusqu'en 2012. Il a ensuite changé d'objectif : ce qu'il faut économiser n'est pas la masse, c'est l'énergie, parce que l'énergie vient de noyaux rares [S [fs-4136719-016], [t41146710-001]]. Un jet trop rapide emporte avec lui une grande part de l'énergie dépensée.

Le mieux est un jet aussi rapide que l'arche elle-même, en sens inverse. La matière rejetée reste alors immobile dans l'espace, et toute l'énergie va au vaisseau [S [pdf-t43183187-01-016]]. Ce n'est pas possible au départ : à vitesse nulle, il faudrait rejeter une masse infinie [S [pdf-t43183187-01-017]]. L'auteur retient un compromis en trois phases, avec un rapport de 20 entre la masse de départ et la masse finale [S [arche.masse_rapport]]. L'économie d'énergie est d'environ 10 % [S [fusion.economie_energie]].

Son exposé de 2015 montre ce que coûte chaque compromis. Le paramètre r est la vitesse atteinte à la fin de A1, rapportée à la vitesse maximale.

| r | Rapport de masse |
|---|---|
| 0,1 | 95,4 [S [pdf-t43183187-01-029]] |
| 0,25 | 37,5 [S [pdf-t43183187-01-031]] |
| 0,5 | 18,3 [S [pdf-t43183187-01-033]] |
| 0,75 | 11,9 [S [pdf-t43183187-01-035]] |
| 1 | 8,9 [S [pdf-t43183187-01-037]] |

L'arche correspond à r proche de 0,5 [S [pdf-t43183187-01-050]]. La masse supplémentaire est de l'eau, que l'auteur juge « à pas cher » puisque l'arche est construite à partir d'un astéroïde glacé [S [t56725817-006]]. Le détail des vitesses de jet est dans [Propulsion](08-propulsion.md).

La relativité ne change rien à ce calcul : l'écart sur le rapport de masse n'est que de quelques cent-millièmes pour une vitesse de 4500 km/s [S [t10322165-004]]. L'arche va moins vite encore.

La quantité de carburant dépend de la vitesse maximale, et non de la distance [S [t73867083-038]]. Elle varie à peu près comme le carré de cette vitesse [S [t53563456-017]].

## De quoi sont faites les 20 Gt du corps

L'auteur a donné deux découpages, à quelques années d'écart : l'un par pièce, l'autre par matière.

| Par pièce | Masse |
|---|---|
| Parois | 11,3 Gt [S [arche.masse_parois]] |
| Océan et tout ce qu'il porte | 8 Gt [S [arche.masse_ocean]] |
| Atmosphère | 0,7 Gt [S [arche.masse_atmosphere]] |
| Moyeu | 0,13 Gt, soit 130 Mt [S [arche.masse_moyeu]] |

| Par matière | Masse |
|---|---|
| Eau | 8,2 Gt [S [arche.masse_eau_corps]] |
| Fibre végétale | 6,6 Gt [D [arche.masse_fibre_vegetale]] |
| Bâti : plates-formes, Moyeu, mât et câbles, surtout en carbone | 3,1 Gt [S [arche.masse_bati]] |
| Silicates des sols | 1,3 Gt [S [arche.masse_sols]] |
| Sels dissous, surtout du sel de cuisine | environ 1 % du total [S [fs-2502327-008]] |

L'eau se partage elle-même en trois : 3,5 Gt dans l'océan, 2,8 Gt dans les tissus végétaux et 1,9 Gt que l'auteur appelle « eau lumineuse » [S [arche.masse_eau_oceanique], [arche.masse_eau_constitutive], [arche.masse_eau_lumieres]].

Ces deux découpages se recoupent, ce que l'auteur ne dit pas mais que le projet a vérifié :

- **Parois** : 6,6 Gt de fibre, 2,8 Gt d'eau des tissus et 1,9 Gt d'eau « lumineuse » font 11,3 Gt [D [arche.masse_fibre_vegetale]] [S [arche.masse_parois], [arche.masse_eau_constitutive], [arche.masse_eau_lumieres]]. L'« eau lumineuse » est donc, selon toute vraisemblance, celle qui remplit la *lumière* des torons, c'est-à-dire leur canal central. Les [torons](03-paroi-et-structure.md) sont les gros cordages végétaux qui forment la paroi. Avec leurs cotes, le projet trouve 1,5 Gt pour les seuls canaux centraux ; les petits canaux, non mesurés, peuvent faire la différence [E [carburant-q07]]. L'eau compterait alors pour 42 % de la paroi ; les 50 % que l'auteur prend dans un calcul de 2015 sont un chiffre rond [D [paroi-c20]].
- **Océan et ce qu'il porte** : 3,5 Gt d'eau, 1,3 Gt de sols et 3,1 Gt de bâti font 7,9 Gt [D [t31320566-051], [fs-3790262-003], [fs-3790262-019]], pour 8 annoncées [S [arche.masse_ocean]]. On retrouve le même total par la poussée d'Archimède, puisqu'un corps flottant pèse autant que l'eau qu'il déplace.

![Les deux découpages de la masse du corps](schemas/masses_corps.svg)

*Schéma du projet, tracé depuis les paramètres. En haut, le découpage par pièce ; en dessous, la matière de chaque pièce. L'« eau des canaux » est l'« eau lumineuse » de l'auteur, telle que le projet la comprend. Le Moyeu est compté ici dans le bâti.*

Deux réserves. Le bâti comprend le mât et les câbles, qui sont hors du corps. Et le Moyeu est passé de 2 Mt en 2013 à 130 Mt en 2019 sans que les autres masses soient reprises ; la somme reste malgré tout voisine de 20 Gt [E [carburant-l06]].

Rapportée aux éléments chimiques, et sans compter la silice, l'arche contient 54 % d'oxygène, 34 % de carbone, 7 % d'hydrogène et 4 % d'azote [S [t17486483-012], [t17486483-006], [t17486483-009], [t17486483-015]]. Le silicium représente 3 % de la masse [S [sn-arche-de-gilgamesh-157]]. Les conséquences pour l'approvisionnement, en azote surtout, sont dans [Construction et croissance](13-construction-et-croissance.md).

L'auteur y voit un avantage. L'eau est un matériau brut, la fibre pousse à partir de matières à peine purifiées, et les sols se forment à bord. Seul le bâti est à fabriquer [S [fs-2502327-004], [fs-2502327-006], [fs-2502327-009]].

### Ce qui n'est pas compté

L'auteur ne donne aucune masse pour la corolle et ses moteurs dans l'état actuel. Il ne dit pas non plus si les 20 Gt les comprennent ; la question lui est posée [E [carburant-q04]]. Pour les autres pièces extérieures :

- le mât pèserait 0,13 Gt d'après ses dimensions [D [mat.masse]] ;
- l'eau du bouclier d'eau, entre 0,13 et 0,25 Gt [D [bouclier_eau.masse_eau]] ;
- la sphère des métaux, à la pointe du mât, environ 5 Mt [S [arche.masse_sphere_metaux]] ;
- s'y ajouteraient 2,9 Gt de bore 10, si l'idée de mai 2026 est retenue [S [bouclier_eau.masse_bore_10]].

## Pourquoi pas une arche plus légère

L'arche représente « par définition » la masse minimale qui abrite une colonie viable sur plus d'une génération [S [t69544138-003]]. La masse est, dit l'auteur, le facteur critique du projet, puisqu'il faut tout propulser [S [fs-4086965-004]].

- **L'horizon commande.** Le gigantisme vient de la seule question de la distance où porte le regard [S [yt-cZlJAk8DUvQ-051]]. La population peut varier de dix mille à un million de personnes sans changer la masse [S [yt-cZlJAk8DUvQ-060]].
- **L'océan pèse.** C'est sa principale contrainte, d'autant qu'il porte les terres [S [fs-1015133-010]].
- **La tension des parois** dimensionne tout le reste, charge utile et carburant [S [t57292985-002]].
- **La construction en tension**, faite de câbles et de surfaces, est beaucoup plus légère qu'une construction en murs et en piliers [S [t58557802-002], [fs-415137-035]]. Creuser un astéroïde a été écarté pour cette raison : sa masse croît comme le cube du rayon, celle d'une surface tendue comme son carré [S [fs-3590159-004]].
- **Une seule grande arche** pèse moins que plusieurs petites de même surface totale [S [fs-1015133-004]].

Tout kilogramme gagné sur la structure en économise aussi sur le carburant [S [t7764496-006]]. Au-delà d'une durée proche d'une vie humaine, allonger le voyage n'alourdit plus le vaisseau : il faut de toute façon un monde complet [S [t58179243-003]].

La masse critique, celle qui permet de refermer les cycles naturels comme sur Terre, reste inconnue. L'auteur n'en a qu'une estimation grossière et y voit un programme de recherche entier [S [t47367513-001], [t47367513-005]]. Il demande donc de ne pas « fétichiser » les 10 km et les 20 Gt, qui sont un cas d'école [S [yt-cZlJAk8DUvQ-056]].

## Les pertes en route

L'arche perd un peu de matière, surtout de l'eau, à travers ses parois vivantes [S [t30749718-014], [t30749718-016]]. L'auteur pense pouvoir limiter cette perte à environ 1 % par siècle [S [arche.masse_perte_siecle]]. En 2023, il écrit que l'arche ne peut pas se déshydrater au-delà de quelques pour cent [S [t69540632-009]].

Un calcul de 2008 fixe le seuil dangereux à un dixième de la masse perdue [S [arche.masse_perte_seuil]]. Pour tenir mille ans, la fuite ne doit pas dépasser 4 kg par mètre carré et par an [S [t14471860-004], [t14471860-006]].

Ces chiffres ne vont plus ensemble. Un pour cent par siècle, c'est justement 4 kg par mètre carré et par an : assez bas pour un millénaire, mais pas pour le voyage actuel. En 1720 ans, l'arche perdrait 16 % de sa masse, et le seuil serait franchi vers l'an 1050 [D [carburant-c15]]. En 2019, l'auteur admet pourtant des trajets d'un à deux millénaires, sans redonner de taux [S [t55774363-012]]. La question est à lui poser [E [carburant-q06]].

C'est pourquoi l'auteur écrit que l'arche manquera d'eau avant de manquer d'énergie [S [t30749718-018]]. La glace du bouclier donne une marge : elle compenserait des pertes accidentelles pendant l'accélération, au prix d'une vitesse moindre et d'un trajet plus long [S [bouclier_carburant.reserve_eau]]. À terme, l'arche s'assèche, et il lui faut refaire le plein dans un système stellaire [S [t33767488-004]].

## Le bouclier carburant

### Ses rôles

1. **Matière à éjecter** : son eau devient le jet des moteurs [S [bouclier_carburant.fluide_propulsif]].
2. **Réserve de combustible** : le deutérium est dans la glace [S [bouclier_carburant.composition]].
3. **Blindage** : à l'avant, il encaisse les chocs et arrête le rayonnement pendant l'accélération [S [t74556255-010], [fs-5749767-003]]. Il abrite le Moyeu, au cœur de l'arche [S [t57003057-036]].
4. **Réserve d'eau** en cas d'accident [S [bouclier_carburant.reserve_eau]].

La protection elle-même est traitée dans [Protection et risques](12-protection-et-risques.md).

### Forme et dimensions

Le bouclier est un solide de révolution fait de deux troncs de cône accolés par leur grande base [S [t55774363-037]]. Le premier s'enfonce de 3100 m dans le creux avant du corps, petit bout tourné vers le Moyeu [S [t55774363-039]]. Son flanc est droit alors que le fond du corps est bombé : un vide, visible sur le plan, les sépare [D [geometrie-c04]]. Le second dépasse devant le corps et se resserre jusqu'à une face avant plane [S [pdf-t43183187-01-117], [pdf-t43183187-01-118]].

![Coupe du bouclier carburant au départ](schemas/bouclier_cote.svg)

*Schéma du projet, tracé depuis les paramètres. Moitié de coupe, au-dessus de l'axe ; l'avant est à droite. Le passage du mât n'est donné qu'une fois par l'auteur, et le projet le conserve.*

| Cote au départ | Valeur |
|---|---|
| Partie logée dans le creux du corps | 3100 m [S [bouclier_carburant.longueur_logee]] |
| Partie qui dépasse à l'avant | 5100 m [S [bouclier_carburant.longueur_exterieure]] |
| Longueur totale | 8200 m [D [bouclier_carburant.longueur]] |
| Rayon au petit bout, près du Moyeu | 500 m [D [bouclier_carburant.rayon_petit_bout]] |
| Plus grand rayon, au bord du corps | 5000 m [D [bouclier_carburant.rayon_base]] |
| Rayon de la face avant | 4000 m [S [bouclier_carburant.rayon_avant]] |
| Passage du mât, dans l'axe | 1 km de diamètre [S [bouclier_carburant.diametre_evidement]] |
| Volume | 410 km³ [S [bouclier_carburant.volume]] |

Le volume se vérifie avec ces cotes : environ 90 km³ dans le creux, 326 km³ devant, moins 6,4 km³ pour le passage du mât, soit 409 km³ [D [t55774363-039], [t55774363-040], [t55774363-041]]. Divisée par ce volume, la masse donne 927 kg/m³ [D [bouclier_carburant.masse_volumique]]. C'est la densité de la glace d'eau : le bloc est plein.

Le flanc extérieur est incliné de 11,1° sur l'axe [D [bouclier_carburant.demi_angle_avant]]. C'est l'angle que l'auteur trace entre le bord de la corolle et le bouclier [S [t55774363-044]]. La glace reste ainsi juste à l'intérieur du cône d'ombre qui la protège de la chaleur des moteurs [S [t42071033-013]].

Le passage du mât n'est donné qu'en 2013 et n'apparaît plus sur les schémas suivants. Le projet le conserve, parce que l'auteur range le bouclier parmi les objets en forme de tore en 2019 [E [carburant-l03]] [S [t58377840-002]].

### Ce que l'on voit

Sur les schémas, le bouclier est un volume bleu clair. Il s'engage dans le creux du corps et le prolonge vers l'avant, d'abord avec le même diamètre [S [t55774363-038], [t49828372-063]]. La partie visible a environ la moitié de la longueur du corps [S [t74653641-091]]. Un faisceau de câbles part de sa face avant et converge vers la sphère des métaux, à la pointe du mât [S [t55774363-059]].

L'auteur imagine de grands hexagones de glace, reliés par des câbles à la proue du mât [S [bouclier_carburant.structure]]. En 2017, il parle de blocs que l'on peut détacher et tracter un par un [S [t49830828-007], [t49830828-008]]. Le bouclier est attaché au mât et non au corps [S [t37327240-002]]. Il ne tourne pas avec le corps, ce qui allège la structure [S [cs-6669-055], [cs-6669-057]]. L'auteur envisage seulement une très légère rotation, pour le stabiliser [S [fs-4595042-029]]. Un schéma de 2015 donne au bouclier un dégradé de bleu et un halo vert ; une vue ombrée de la même date le montre brun [S [pdf-t43183187-01-010], [pdf-t43183187-01-208]]. Faute de description plus précise, le projet retient un pavage de grands hexagones et la teinte bleue des schémas [E [carburant-l04]].

On doit pouvoir y circuler. Des galeries d'inspection parcourent la glace [S [fs-4536149-028]]. À l'extérieur, de simples mains courantes déplaçables, posées sur la « banquise », suffiraient [S [fs-4595042-031]]. Le tracé des galeries n'est pas connu [E [carburant-l05]].

La face avant porte aussi les paraboles du radar de proue [S [radar.position]], que le projet dessine au nombre de 12 [E [protection-q07]].

> **Dans les récits.** Vu d'une navette qui s'engage dessous, le bouclier est une voûte immense qui s'étend au-dessus de la tête. Seul le faible clignotement de feux de position en dessine le contour, et quelques étoiles se voient au loin, dans un angle étroit [S [t30547516-083], [t30547516-084], [t30547516-086]].

### Rester froid

La glace doit rester à −60 °C au plus, soit 213 K, sinon elle s'évapore dans le vide [D [bouclier_carburant.temperature_max]]. Loin du Soleil, cela ne demande rien de particulier [S [t31320566-037]]. Le danger vient des moteurs. Le bouclier est donc à l'autre bout de l'arche, derrière le corps qui le masque [S [sp-1246-004], [sp-867-027]].

Le froid tient lieu de réservoir : la glace se conserve seule, sans enveloppe ni pression [S [sp-694-013], [sp-ce257-007]]. C'est l'une des raisons du choix de l'eau, « une commodité sans pareil à stocker » [S [t31320566-041]]. Elle n'est ni toxique, ni cryogénique [S [t31320566-036]]. Son défaut est connu de l'auteur : la casser en hydrogène et oxygène consomme de l'énergie perdue pour la poussée [S [fs-4136719-042]].

À cette température et dans le vide, l'auteur suppose que la glace serait de forme Ic, un arrangement cubique des molécules différent de celui de la glace ordinaire [S [t31322528-005]].

### Pendant la construction

Sur les schémas de croissance, le bouclier est un disque épais, posé sur l'axe à un bout du corps et séparé de lui par un petit intervalle. Il a le même diamètre que le corps et il est moins haut que lui [S [t47926169-028], [t47926169-029]]. Il s'épaissit pendant que l'arche est déjà habitée [S [fs-1789182-014]]. La suite est dans [Construction et croissance](13-construction-et-croissance.md).

### Comment la glace s'use

En A1, les moteurs rejettent 27 t par seconde [S [moteur.debit_a1]]. L'auteur ne dessine que le début et la fin de cette phase.

| Moment | Ce que montre le schéma | Épaisseur devant le corps |
|---|---|---|
| Départ | bloc complet, engagé jusqu'au fond du creux [S [t74653641-090]] | 5100 m [S [bouclier_carburant.longueur_exterieure]] |
| Début de A2 | disque épais, du diamètre du corps [S [t74653641-092]] | environ 840 m [D [bouclier_carburant.epaisseur_a2]] |
| Phase B | disque très mince [S [t74653641-093]] | environ 240 m [D [bouclier_carburant.epaisseur_vol_libre]] |
| Fin de A3 | non dessinée | rien [S [t40113687-009]] |

Les épaisseurs en A2 et en phase B sont calculées à partir de la masse restante. Le disque du schéma en A2 paraît un peu plus épais ; le projet suit la masse.

Entre les deux dessins de A1, le projet a dû choisir un ordre [E [carburant-q05]]. La glace s'use en trois temps.

1. **La face avant recule**, de 5100 m jusqu'à 840 m du corps [E [bouclier_carburant.ordre_consommation]]. Vers Epsilon Eridani, cela prend 286 ans [E [bouclier_carburant.debut_vidage_creux]], soit environ 4 cm par jour. Le flanc garde sa pente, donc la face avant s'élargit à mesure qu'elle recule.
2. **Le creux du corps se vide**, en partant du côté du Moyeu. Il contient 81 Gt [D [bouclier_carburant.masse_creux]]. Il est vide en l'an 389, au tout début de A2 [E [bouclier_carburant.fin_vidage_creux]].
3. **Le disque restant s'amincit**, en A2 puis au freinage.

![Le bouclier de glace à cinq moments du voyage](schemas/usure_glace.svg)

*Schéma du projet, tracé depuis les paramètres. Coupe de l'avant de l'arche, pour le voyage vers Epsilon Eridani. L'ordre dans lequel la glace part est un choix du projet, pas une donnée de l'auteur [E [bouclier_carburant.ordre_consommation]].*

| Moment | Epsilon Eridani | Proxima | Glace | Épaisseur devant le corps | Rayon de la face libre | Profondeur occupée dans le creux | Source |
|---|---|---|---|---|---|---|---|
| Départ | an 0 | an 0 | 380 Gt | 5100 m | 4000 m | 3100 m | [E [bouclier_carburant.courbe_usure]] |
| Pendant A1 | an 100 | an 46 | 296 Gt | 3420 m | 4330 m | 3100 m | [E [bouclier_carburant.courbe_usure]] |
| Pendant A1 | an 200 | an 93 | 212 Gt | 1960 m | 4610 m | 3100 m | [E [bouclier_carburant.courbe_usure]] |
| Le creux commence à se vider | an 286 | an 133 | 140 Gt | 840 m | 4840 m | 3100 m | [E [bouclier_carburant.courbe_usure]] |
| Pendant A1 | an 340 | an 157 | 95 Gt | 840 m | 4840 m | 600 m | [E [bouclier_carburant.courbe_usure]] |
| Fin de A1 | an 380 | an 176 | 61 Gt | 840 m | 4840 m | 40 m | [E [bouclier_carburant.courbe_usure]] |
| Le creux est vide | an 389 | an 180 | 59 Gt | 840 m | 4840 m | 0 | [E [bouclier_carburant.courbe_usure]] |
| Pendant A2 | an 500 | an 231 | 35 Gt | 490 m | 4900 m | 0 | [E [bouclier_carburant.courbe_usure]] |
| Vol libre | ans 670 à 1090 | ans 310 à 646 | 17,4 Gt | 240 m | 4950 m | 0 | [E [bouclier_carburant.courbe_usure]] |
| Pendant A3, en poupe | an 1400 | an 789 | 8,8 Gt | 120 m | 4980 m | 0 | [E [bouclier_carburant.courbe_usure]] |
| Arrivée | an 1720 | an 937 | 0 | 0 | — | 0 | [E [bouclier_carburant.courbe_usure]] |

Ce tableau est calculé par le projet. Les années vers Proxima sont celles où la masse de glace est la même [E [bouclier_carburant.proxima_courbe_usure]]. Les masses découlent des débits de chaque phase ; seul l'ordre est un choix. Vers Proxima, dans la version avec vol libre, l'arche part avec la même glace [D [proxima.masse_glace_depart]]. Elle passe par les mêmes formes, environ deux fois plus vite. Les tables complètes, tous les vingt ans pendant A1, sont dans les paramètres, avec la [loi de calcul](vues/parametres.md) destinée au simulateur [E [bouclier_carburant.loi_usure]].

L'usure reste symétrique autour de l'axe, comme le souhaite l'auteur, qui veut éviter tout déséquilibre [S [fs-4595042-030]]. Il ne dit pas comment on prélèverait la glace engagée dans le creux [E [carburant-l01]].

Le circuit décrit en 2021 est le suivant. On prélève des glaces à l'avant et on en extrait le deutérium. On en fait une charge, logée au cœur d'un gros glaçon profilé, que l'on convoie jusqu'à l'arrière [S [t63140159-002], [t63140159-003]]. La suite est dans [Propulsion](08-propulsion.md).

### Pendant le freinage

Pour freiner, la corolle passe à l'avant. La glace restante doit alors passer à l'arrière [S [bouclier_carburant.position_freinage]]. En 2013, la raison donnée est de la garder au froid, loin des moteurs [S [fs-4477172-025]]. L'arche entre donc dans le système d'arrivée sans blindage devant elle, ce que l'auteur juge en 2026 « pas très cohérent » [S [t74556255-011]]. Un bouclier aminci la rend aussi plus vulnérable [S [t72960090-005]].

Le déplacement se ferait bloc par bloc, le long du mât [S [t49830828-008]]. Rien n'est dit, pour l'état actuel, du refroidissement de la glace une fois à l'arrière [E [carburant-l07]]. En 2008, pour le carburant de freinage d'alors, M2, l'auteur jugeait qu'il fallait la refroidir plus activement pendant cette phase. Il proposait d'employer le mât de poupe, devenu libre, comme radiateur vers l'espace [S [t14646181-009], [t14646181-010]].

À la fin du freinage, tout est consommé [S [t40113687-009]]. L'arche a du carburant pour un seul voyage, avec une petite réserve pour manœuvrer [S [sp-914-004]].

## La fusion

### Le pari du projet

La fusion consiste à réunir des noyaux légers en noyaux plus lourds, ce qui libère beaucoup d'énergie. L'auteur ne voit pas d'autre source d'énergie à la mesure du voyage dans l'horizon de la physique connue [S [fs-3867051-001], [fs-3867051-002]]. Son jet serait environ 10 000 fois plus rapide que celui d'un carburant chimique [S [fs-4921857-002]].

Il en fait la condition de tout le reste : sans « fusion en masse », pas de voyage [S [t75539719-006], [t72894185-001]]. C'est à ses yeux le seul pari technologique de l'arche [S [t53443648-002]]. En attendant la réponse, il raisonne comme si elle était acquise [S [t72894185-002]].

### Neutrons ou rareté : le dilemme

Toutes les réactions ne conviennent pas. L'auteur demande qu'elles libèrent de l'énergie, qu'elles emploient des noyaux portant peu de protons, deux au plus à la fois, et qu'elles donnent au moins deux produits [S [sn-arche-interstellaire-article-068]]. Il reste deux familles.

- **Noyaux abondants, neutrons gênants.** Le deutérium, un hydrogène lourd, se trouve dans l'eau. Mais la moitié de ses fusions émettent un neutron [S [t10217496-011]]. Les neutrons n'ont pas de charge électrique : aucun champ magnétique ne les dirige, ils ne poussent pas l'arche et ils abîment les structures [S [sn-arche-interstellaire-article-100], [sp-article-fr-075]].
- **Noyaux propres, mais rares.** Le bore 11 et le lithium ne donnent que des particules chargées, idéales pour la poussée. Ils n'existent qu'à l'état de traces, quelques millionièmes, dans les petits corps glacés [S [t7640805-044], [fs-489456-013]].

Tous les produits finissent en hélium, un gaz inerte : l'arche ne laisse pratiquement pas de déchets [S [t30749718-007]].

Quatre autres possibilités sont écartées :

- **l'hélium 3**, trop rare sur la Lune, qui en contiendrait cent mille fois moins que le besoin, et trop difficile à stocker puisqu'il ne gèle pas [S [t56809309-003], [t72947341-002], [t72947341-003]] ;
- **le tritium**, radioactif et absent de la nature [S [sn-arche-interstellaire-article-103]] ;
- **l'hydrogène ordinaire**, qui alimente le Soleil : la réaction est infiniment trop lente et une grande part de son impulsion part en neutrinos, que rien ne dirige [S [t7640805-040], [sp-article-fr-068]] ;
- **l'uranium** et les autres matières fissiles, qui n'existent qu'à l'état de traces dans les petits corps [S [t10337565-004]].

La fusion du bore 11 est par ailleurs la plus difficile à allumer : 2,7 milliards de degrés, selon une donnée que l'auteur reprend [S [t30749718-004]].

### À l'accélération : le deutérium

La réaction retenue est la fusion de deux noyaux de deutérium [S [fusion.reaction_acceleration]]. En mai 2025, l'auteur la dit « seule solution technique viable », même si elle émet des neutrons [S [t72947341-005]]. Le deutérium est l'isotope fusible le plus accessible et le plus facile à fusionner [S [t56725817-021]]. Il se stocke sous forme de glace [S [sp-950-017]].

L'eau rend ce choix possible, et c'est l'idée de 2019 : chaque charge est enfermée dans une « boule de neige » dont l'eau absorbe les neutrons [S [t74653641-007]]. Sans cela, ils détruiraient la structure [S [t74653641-005]]. Leur énergie, un tiers de celle de la réaction, n'est plus perdue : elle chauffe l'eau qui sera rejetée [S [t74653641-004]].

Sur toute l'accélération, l'auteur compte 1,7×10³⁸ neutrons [S [fusion.neutrons_acceleration]]. Le projet en tire la masse de deutérium brûlée, environ 2,3 Gt [D [fusion.masse_deuterium_acceleration]], soit 0,11 t par seconde à la puissance de 10 PW [D [fusion.debit_deuterium]]. Le reste du jet est de l'eau.

Ce débit ne s'accorde pas avec ce qu'écrit l'auteur, pour qui il faut savoir fusionner « des tonnes de deutérium par seconde » [S [fusion.debit_annonce]]. Cet ordre de grandeur date des années où tout le carburant était fusible. Le projet retient celui qui va avec la puissance [D [carburant-c04]].

### La teneur en deutérium de la glace

L'auteur parle de glace d'eau « partiellement deutérée » [S [t73867083-037]], sans donner de proportion. Dans la nature, un atome d'hydrogène sur dix mille est du deutérium [S [t73867083-017]]. À ce compte, les 380 Gt n'en contiendraient que quelques millions de tonnes. Pour y loger les 2,3 Gt nécessaires, il en faut 2,7 % [D [bouclier_carburant.rapport_deuterium], [fusion.masse_deuterium_acceleration]], environ 270 fois plus.

L'auteur voit la difficulté. Il envisage de chercher un petit corps naturellement riche en deutérium [S [t73867083-020]] et se demande s'il faudra enrichir la glace, ce qui prendrait du temps [S [t70023496-007]]. La teneur visée reste une question ouverte [E [carburant-q02]].

### Au freinage : le bore 11

Au freinage, l'arche doit rejeter sa matière à pleine vitesse. Il n'y a plus d'eau dans le jet pour arrêter les neutrons [S [t74653641-026]]. L'auteur juge alors la solution au deutérium « pas viable » en l'état : il faut une réaction qui n'en produise pas [S [t74653641-027]].

En mai 2026, l'auteur propose la fusion d'un proton et d'un noyau de bore 11 [S [fusion.reaction_freinage]]. Le bore 11 serait fabriqué à bord. Pendant l'accélération, les neutrons ralentis par l'eau seraient capturés par du bore 10 dissous dans le bouclier d'eau, derrière le corps. Avec une capture parfaite, on obtiendrait 3,2 Gt de bore 11 [S [fusion.masse_bore_11_surgenere]]. Le freinage en demande environ 2,6 Gt [D [fusion.masse_bore_11_freinage]]. L'auteur appelle cela la « surgénération du carburant de freinage » [S [t74653641-001]].

![Du deutérium de l'accélération au bore du freinage](schemas/surgeneration.svg)

*Schéma du projet, tracé depuis les paramètres. L'enchaînement est celui que propose l'auteur. Le point d'interrogation marque l'étape à laquelle le projet fait une objection, expliquée ci-dessous [E [carburant-q01]].*

C'est une idée récente, pas encore éprouvée, et trois points restent en suspens :

- **La réaction elle-même.** Le projet relève une objection qui ne vient pas des sources : un noyau de bore 10 qui capture un neutron lent donne presque toujours du lithium 7 et de l'hélium, et non du bore 11. La question est posée à l'auteur [E [carburant-q01]].
- **La réserve de bore 10.** Il en faudrait 2,9 Gt au départ [S [bouclier_eau.masse_bore_10]], bien plus que ce que l'eau du bouclier peut dissoudre [D [protection-c02]].
- **Le bilan d'ensemble.** Les masses ont été calculées pour du bore. L'auteur n'a pas refait le compte [E [carburant-q03]].

L'auteur en conclut que l'arche sera « forcément multi-carburant » [S [t74653641-037]]. Il l'écrivait déjà en 2007 et en 2019 : vu l'énergie nécessaire, tous les noyaux fusibles que l'on pourra récolter seront bons à prendre [S [t56725817-019], [sp-c288-012]].

### Pour l'éclairage et la vie à bord

La propulsion consomme bien plus que la vie quotidienne : environ 500 000 fois plus, selon un calcul de 2012 [S [t30749718-010]]. Les centrales de bord brûlent quelque trente tonnes de combustible par an [S [t47342615-012]]. Une marge de 1 % sur le carburant de cette époque aurait suffi, moteurs éteints, pour cinq millions d'années [S [t30749718-013]]. Voir [Énergie et chaleur](11-energie-et-chaleur.md).

### Réunir le carburant

C'est, pour l'auteur, le point le plus difficile de l'arche sur le plan matériel [S [sn-arche-interstellaire-article-148], [t53563456-022]]. L'accumulation dure des siècles et se termine avant le départ [S [t70023496-006], [t73867083-037]]. Voyager en essaim et réduire le nombre d'arches avant l'arrivée diminuerait la masse à emporter [S [t74556255-008]] ; voir [Variantes étudiées](19-variantes-etudiees.md). Les moyens d'extraction sont décrits dans [Construction et croissance](13-construction-et-croissance.md).

## Historique

### Les masses

| Époque | Départ | Sans carburant | Carburant |
|---|---|---|---|
| Juillet 2005 | 4000 Gt [S [fs-305899-005]] | — | — |
| Fin 2005 | — | 100 Gt [S [fs-417094-014]] | autant : lithium, hydrogène [S [fs-417094-016], [fs-415137-018]] |
| Février 2006 | près de 100 Gt [S [t7640805-053]] | 55 Gt, puis 48 [S [t7640805-033], [t7764496-005]] | glaces d'hydrogène, lithium, bore [S [t7640805-114]] |
| Juin 2006 | 62 Gt [S [fs-671269-002]] | 34 à 35 Gt [S [cs-18388-001], [fs-667789-020]] | 21 Gt [S [fs-667789-021]] |
| Décembre 2006 | 50 Gt [S [t10217496-005]] | 27 Gt [S [t10217496-001]] | 22 Gt d'hydrogène semi-lourd [S [t10217496-006]] |
| Février 2007 | 46 Gt [S [sp-article-fr-155]] | 25 Gt [S [sp-article-fr-202]] | 21 Gt [S [sp-article-fr-156]] |
| Fin 2007 à mi-2012 | 36,4 Gt [S [t16747939-007]] | 20 Gt [S [sp-c19905-004]] | 16 Gt de deutérium [S [sp-1329-020]] |
| Août 2012 | 98,6 Gt [S [t31320566-047]] | 20 Gt [S [t31320566-021]] | 78,6 Gt : 16,5 de bore 11, 62,1 d'eau [S [fs-4595042-018], [fs-4595042-019], [fs-4595042-020]] |
| Depuis septembre 2015 | 400 Gt [S [fs-5731383-008]] | 20 Gt [S [pdf-t43183187-01-084]] | 380 Gt [S [pdf-t43183187-01-092]] |

Le corps s'est allégé de 2005 à 2007, surtout parce que l'océan a perdu de la profondeur. Passer à 30 m d'eau a fait gagner 18 Gt, dont 8 de carburant [S [t9096253-004], [t9096253-006]]. Le carburant a fait le chemin inverse à partir de 2012 ; en 2014 déjà, l'auteur écrivait que le bouclier pouvait « décupler de masse sans problème » [S [t38976009-046]]. Dans la version de 36,4 Gt, il restait 27 Gt en vol libre [S [t16747939-007], [t16747939-015]].

Un premier partage par pièce date de juillet 2005, pour une arche longue de 100 Gt : océan 41 %, anneau abyssal 20 %, remblai 20 %, parois 19 %, atmosphère 1 % [S [fs-313833-013], [fs-313833-014], [fs-313833-015], [fs-313833-016], [fs-313833-012]].

Le premier message du fil affiche encore 55 et 100 Gt. Sa dernière édition date de 2018, mais son texte est celui de février 2006 : ses chiffres ne décrivent pas l'arche actuelle [S [t7640805-033], [t7640805-053], [carburant-c01]]. En 2017, l'auteur précise que l'arche a été entièrement redessinée, « de 54 à 20 Gt » [S [t49841064-002]].

Quelques calculs de l'auteur ne tombent pas juste. Ils sont conservés tels quels dans le [tableau des contradictions](vues/contradictions.md) :

- les 100 Gt de 2006 comparées à une sphère de 1,8 km de rayon, qui en ferait 2,9 [D [carburant-c09]] ;
- les 83 % d'eau annoncés en 2012, que ses propres masses ramènent à 71 % [D [carburant-c05]] ;
- les 56 Gt de juin 2006, qu'il a corrigées en 62 Gt trois jours plus tard [S [fs-667789-025], [fs-671269-002]] ;
- les 21 et 16 Gt de carburant qui voisinent dans l'article du wiki, l'une des deux n'ayant pas été mise à jour [D [carburant-c03]].

### La forme du bouclier

- **2005.** Le carburant est d'abord placé à l'avant, du côté froid [S [fs-309369-002], [fs-309369-004]].
- **Fin 2005 à 2008.** Deux anneaux plats suspendus par des haubans, un à chaque bout du corps, percés d'un trou large de 0,4 fois leur diamètre [S [fs-422654-025], [fs-422654-026], [fs-422654-027]]. Le moteur brûle l'anneau de son côté ; au retournement, l'autre passe de l'avant à l'arrière, manœuvre « lourde et acrobatique » mais unique [S [fs-418452-007], [fs-418452-008]]. Un rendu de 2008 les montre en bleu [S [cs-86270-002]].
- **2007 et 2008.** Tout le carburant revient à l'avant, à l'abri du rayonnement [S [sp-867-026], [cs-86270-003]].
- **2008 à 2013.** Deux « corolles » de glace en troncs de cône, M1 et M2, décrites ci-dessous [S [sp-1246-005]].
- **Septembre 2013.** Avec le passage à un seul mât, un cône plein, Mc, logé dans le creux avant : 78 km³ [S [fs-4595978-003], [fs-4597112-022]]. L'étiquette VM2 de ce schéma est une erreur que l'auteur corrige : lire VMc, le volume des masses carburant [S [fs-4597112-008]].
- **Mai 2015.** Le double tronc de cône actuel, d'abord annoncé à 450 km³ [S [t42071033-077]], puis à 410 [D [carburant-c13]].

**M1 et M2.** M1 est le carburant de l'accélération, M2 celui du freinage [S [t14646181-011], [t14646181-013]]. M1 pèse 9,4 Gt [S [bouclier_carburant.masse_m1]] et occupe 47 km³ [S [bouclier_carburant.volume_m1]] devant le corps ; M2 pèse 7 Gt [S [bouclier_carburant.masse_m2]] et occupe 35 km³ [S [bouclier_carburant.volume_m2]] dans le creux avant.

- M1 a une grande base de 10 000 m, une petite de 7200 m et une hauteur de 3400 m [S [fs-3737252-044], [fs-3737252-046], [fs-3737252-048]].
- M2 a une grande base de 9000 m, une petite de 1000 m et une hauteur de 2600 m [S [fs-3737252-045], [fs-3737252-047], [fs-3737252-049]].
- La glace de deutérium y forme une couche de 472 m [S [bouclier_carburant.epaisseur_corolles]].
- Chaque corolle compte 12 pétales jointifs, faits d'une mosaïque de réservoirs hexagonaux [S [bouclier_carburant.petales], [sn-arche-de-gilgamesh-028]]. Les pétales de M1 et M2 étaient décalés pour que les jointures ne se superposent pas [S [cs-90079-017]]. L'auteur envisageait des panneaux en borohydrure de lithium, fusible lui aussi [S [sp-1250-001]].
- M1 consommé, il ne restait en vol libre qu'un bouclier hors du corps, contre la face avant ; au freinage, il passait contre la face arrière, pointe vers l'arrière [S [fs-4477172-062], [fs-4477172-063]].

En août 2012, le passage à l'eau et au bore triple la masse sans presque changer la forme : la glace d'eau est bien plus dense que celle de deutérium [S [t31322580-003], [t31322528-001]]. Le bore ajoutait une couche de 15 à 20 m [S [t31322528-008]]. En 2013, il devait former un fond d'acide borique solide sous les hexagones de glace [S [fs-4595042-027]] ; le dissoudre dans l'eau, autre idée du même message, était impossible à cette échelle [D [carburant-c10]].

### Le choix du combustible

- **2005 et 2006.** Tout ce qui peut fusionner : lithium, bore, hydrogène, hélium 3 [S [fs-358425-004]]. Lithium et bore seraient réservés au freinage [S [fs-667789-016]].
- **Fin 2006.** Le deutérium, seul noyau trouvable en quantité [S [t10217496-008]]. L'auteur espère en régénérer autant qu'il en brûle, en capturant les neutrons dans de l'hydrogène ordinaire [S [t10217496-012]]. Emporter de l'eau lui paraît alors « une hérésie », à cause du poids de l'oxygène [S [cs-33761-004]].
- **Février 2007.** Cette surgénération est mise en doute : le bilan est au mieux de un pour un, sans aucune marge pour les pertes [S [cs-42192-003]]. Le tritium serait consommé avant de servir [S [cs-42270-006]].
- **Décembre 2008.** Deutérium et hélium 3, réaction sans neutrons [S [t16918106-005], [t16918106-006]]. L'hélium 3 serait enfoui dans la glace, dans 60 sphères de 18 m remplies d'aérogel, de quoi tenir mille ans [S [t16918106-016], [t16918106-017], [t16918106-029]].
- **Juin 2012.** Proton et bore 11, sans neutrons lui non plus [S [t30749718-001], [t30749718-003]].
- **Août 2012.** L'eau entre dans le bouclier comme matière inerte à éjecter ; le besoin de bore 11 baisse de 30 % [S [t31320566-027]]. Il en faut encore 16,5 Gt, soit 21 Gt de bore naturel [S [t31320566-028]], et 1,5 Gt d'hydrogène tiré de l'eau [S [t31320566-038]].
- **Mai 2017.** Bore 11 et lithium seulement ; le deutérium est abandonné « pour l'instant » [S [t49841064-010]]. Il faudrait des milliards de tonnes de bore et de lithium, à tirer des océans terrestres [S [t55773735-009]].
- **Juin 2019.** Retour au deutérium, grâce aux boules de neige [S [t56721084-001]]. « Une idée qui change tout », écrit l'auteur en août [S [t57292985-001]].
- **Mai 2026.** Deutérium à l'accélération, bore 11 au freinage [S [t74653641-028], [carburant-c02]].

Les textes que l'auteur a republiés plus tard gardent parfois leurs mots d'origine. En 2018 encore, un message reprend la promenade « dans les volumes percés de galeries des glaces d'hydrogène » ; la phrase vient de l'article de 2007 [D [carburant-c14]]. Il faut y lire aujourd'hui de la glace d'eau.

## Annexe : les réactions de fusion

Ce tableau vient de l'article de l'auteur, dans sa version de 2012. Il reprend des données de physique générale. L'énergie est donnée par réaction, en millions d'électronvolts (MeV) ; « n » désigne un neutron, « p » un proton.

| Réaction | Produits | Énergie |
|---|---|---|
| deutérium + deutérium, une fois sur deux | tritium + p | 4,03 MeV [S [sn-arche-interstellaire-article-075]] |
| deutérium + deutérium, une fois sur deux | hélium 3 + n | 3,27 MeV [S [sn-arche-interstellaire-article-077]] |
| deutérium + tritium | hélium 4 + n | 17,6 MeV [S [sn-arche-interstellaire-article-081]] |
| deutérium + hélium 3 | hélium 4 + p | 18,3 MeV [S [sn-arche-interstellaire-article-082]] |
| tritium + tritium | hélium 4 + 2 n | 11,3 MeV [S [sn-arche-interstellaire-article-083]] |
| p + lithium 6 | hélium 4 + hélium 3 | 4,0 MeV [S [sn-arche-interstellaire-article-090]] |
| p + lithium 7, une fois sur cinq | 2 hélium 4 | 17,4 MeV [S [sn-arche-interstellaire-article-091]] |
| **p + bore 11** | 3 hélium 4 | 8,7 MeV [S [sn-arche-interstellaire-article-095]] |
| n + lithium 6 | hélium 4 + tritium | 4,8 MeV [S [sn-arche-interstellaire-article-096]] |

Pour le bore 11, l'auteur compte 7,6×10¹³ joules par kilogramme [S [t31320566-025]]. Les noyaux d'hélium produits sortent à environ 10 000 km/s [S [fs-5157427-002]].

<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->

[arche.masse_atmosphere]: vues/parametres-carburant.md#arche.masse_atmosphere
[arche.masse_bati]: vues/parametres-carburant.md#arche.masse_bati
[arche.masse_corps]: vues/parametres-carburant.md#arche.masse_corps
[arche.masse_depart]: vues/parametres-carburant.md#arche.masse_depart
[arche.masse_eau_constitutive]: vues/parametres-carburant.md#arche.masse_eau_constitutive
[arche.masse_eau_corps]: vues/parametres-carburant.md#arche.masse_eau_corps
[arche.masse_eau_lumieres]: vues/parametres-carburant.md#arche.masse_eau_lumieres
[arche.masse_eau_oceanique]: vues/parametres-carburant.md#arche.masse_eau_oceanique
[arche.masse_fibre_vegetale]: vues/parametres-carburant.md#arche.masse_fibre_vegetale
[arche.masse_fin_a1]: vues/parametres-carburant.md#arche.masse_fin_a1
[arche.masse_finale]: vues/parametres-carburant.md#arche.masse_finale
[arche.masse_moyeu]: vues/parametres-carburant.md#arche.masse_moyeu
[arche.masse_ocean]: vues/parametres-carburant.md#arche.masse_ocean
[arche.masse_parois]: vues/parametres-carburant.md#arche.masse_parois
[arche.masse_part_eau]: vues/parametres-carburant.md#arche.masse_part_eau
[arche.masse_part_eau_corps]: vues/parametres-carburant.md#arche.masse_part_eau_corps
[arche.masse_perte_seuil]: vues/parametres-carburant.md#arche.masse_perte_seuil
[arche.masse_perte_siecle]: vues/parametres-carburant.md#arche.masse_perte_siecle
[arche.masse_rapport]: vues/parametres-carburant.md#arche.masse_rapport
[arche.masse_seche_croissance]: vues/parametres-carburant.md#arche.masse_seche_croissance
[arche.masse_sols]: vues/parametres-carburant.md#arche.masse_sols
[arche.masse_sphere_metaux]: vues/parametres-carburant.md#arche.masse_sphere_metaux
[arche.masse_vol_libre]: vues/parametres-carburant.md#arche.masse_vol_libre
[bouclier_carburant.composition]: vues/parametres-carburant.md#bouclier_carburant.composition
[bouclier_carburant.courbe_usure]: vues/parametres-carburant.md#bouclier_carburant.courbe_usure
[bouclier_carburant.debut_vidage_creux]: vues/parametres-carburant.md#bouclier_carburant.debut_vidage_creux
[bouclier_carburant.demi_angle_avant]: vues/parametres-carburant.md#bouclier_carburant.demi_angle_avant
[bouclier_carburant.diametre_evidement]: vues/parametres-carburant.md#bouclier_carburant.diametre_evidement
[bouclier_carburant.epaisseur_a2]: vues/parametres-carburant.md#bouclier_carburant.epaisseur_a2
[bouclier_carburant.epaisseur_corolles]: vues/parametres-carburant.md#bouclier_carburant.epaisseur_corolles
[bouclier_carburant.epaisseur_vol_libre]: vues/parametres-carburant.md#bouclier_carburant.epaisseur_vol_libre
[bouclier_carburant.fin_vidage_creux]: vues/parametres-carburant.md#bouclier_carburant.fin_vidage_creux
[bouclier_carburant.fluide_propulsif]: vues/parametres-carburant.md#bouclier_carburant.fluide_propulsif
[bouclier_carburant.loi_usure]: vues/parametres-carburant.md#bouclier_carburant.loi_usure
[bouclier_carburant.longueur]: vues/parametres-carburant.md#bouclier_carburant.longueur
[bouclier_carburant.longueur_exterieure]: vues/parametres-carburant.md#bouclier_carburant.longueur_exterieure
[bouclier_carburant.longueur_logee]: vues/parametres-carburant.md#bouclier_carburant.longueur_logee
[bouclier_carburant.masse]: vues/parametres-carburant.md#bouclier_carburant.masse
[bouclier_carburant.masse_creux]: vues/parametres-carburant.md#bouclier_carburant.masse_creux
[bouclier_carburant.masse_fin_a1]: vues/parametres-carburant.md#bouclier_carburant.masse_fin_a1
[bouclier_carburant.masse_m1]: vues/parametres-carburant.md#bouclier_carburant.masse_m1
[bouclier_carburant.masse_m2]: vues/parametres-carburant.md#bouclier_carburant.masse_m2
[bouclier_carburant.masse_vol_libre]: vues/parametres-carburant.md#bouclier_carburant.masse_vol_libre
[bouclier_carburant.masse_volumique]: vues/parametres-carburant.md#bouclier_carburant.masse_volumique
[bouclier_carburant.ordre_consommation]: vues/parametres-carburant.md#bouclier_carburant.ordre_consommation
[bouclier_carburant.part_consommee_a1]: vues/parametres-carburant.md#bouclier_carburant.part_consommee_a1
[bouclier_carburant.part_consommee_a2]: vues/parametres-carburant.md#bouclier_carburant.part_consommee_a2
[bouclier_carburant.part_consommee_a3]: vues/parametres-carburant.md#bouclier_carburant.part_consommee_a3
[bouclier_carburant.part_eau]: vues/parametres-carburant.md#bouclier_carburant.part_eau
[bouclier_carburant.petales]: vues/parametres-carburant.md#bouclier_carburant.petales
[bouclier_carburant.position_freinage]: vues/parametres-carburant.md#bouclier_carburant.position_freinage
[bouclier_carburant.proxima_courbe_usure]: vues/parametres-carburant.md#bouclier_carburant.proxima_courbe_usure
[bouclier_carburant.rapport_deuterium]: vues/parametres-carburant.md#bouclier_carburant.rapport_deuterium
[bouclier_carburant.rayon_avant]: vues/parametres-carburant.md#bouclier_carburant.rayon_avant
[bouclier_carburant.rayon_base]: vues/parametres-carburant.md#bouclier_carburant.rayon_base
[bouclier_carburant.rayon_petit_bout]: vues/parametres-carburant.md#bouclier_carburant.rayon_petit_bout
[bouclier_carburant.reserve_eau]: vues/parametres-carburant.md#bouclier_carburant.reserve_eau
[bouclier_carburant.structure]: vues/parametres-carburant.md#bouclier_carburant.structure
[bouclier_carburant.temperature_max]: vues/parametres-carburant.md#bouclier_carburant.temperature_max
[bouclier_carburant.volume]: vues/parametres-carburant.md#bouclier_carburant.volume
[bouclier_carburant.volume_m1]: vues/parametres-carburant.md#bouclier_carburant.volume_m1
[bouclier_carburant.volume_m2]: vues/parametres-carburant.md#bouclier_carburant.volume_m2
[bouclier_eau.masse_bore_10]: vues/parametres-protection.md#bouclier_eau.masse_bore_10
[bouclier_eau.masse_eau]: vues/parametres-protection.md#bouclier_eau.masse_eau
[carburant-c01]: vues/contradictions-carburant.md#carburant-c01
[carburant-c02]: vues/contradictions-carburant.md#carburant-c02
[carburant-c03]: vues/contradictions-carburant.md#carburant-c03
[carburant-c04]: vues/contradictions-carburant.md#carburant-c04
[carburant-c05]: vues/contradictions-carburant.md#carburant-c05
[carburant-c06]: vues/contradictions-carburant.md#carburant-c06
[carburant-c09]: vues/contradictions-carburant.md#carburant-c09
[carburant-c10]: vues/contradictions-carburant.md#carburant-c10
[carburant-c13]: vues/contradictions-carburant.md#carburant-c13
[carburant-c14]: vues/contradictions-carburant.md#carburant-c14
[carburant-c15]: vues/contradictions-carburant.md#carburant-c15
[carburant-l01]: vues/lacunes.md#carburant-l01
[carburant-l03]: vues/lacunes.md#carburant-l03
[carburant-l04]: vues/lacunes.md#carburant-l04
[carburant-l05]: vues/lacunes.md#carburant-l05
[carburant-l06]: vues/lacunes.md#carburant-l06
[carburant-l07]: vues/lacunes.md#carburant-l07
[carburant-q01]: vues/questions.md#carburant-q01
[carburant-q02]: vues/questions.md#carburant-q02
[carburant-q03]: vues/questions.md#carburant-q03
[carburant-q04]: vues/questions.md#carburant-q04
[carburant-q05]: vues/questions.md#carburant-q05
[carburant-q06]: vues/questions.md#carburant-q06
[carburant-q07]: vues/questions.md#carburant-q07
[cs-18388-001]: vues/references-astronautique.md#cs-18388-001
[cs-33761-004]: vues/references-astronautique.md#cs-33761-004
[cs-42192-003]: vues/references-astronautique.md#cs-42192-003
[cs-42270-006]: vues/references-astronautique.md#cs-42270-006
[cs-6669-055]: vues/references-astronautique.md#cs-6669-055
[cs-6669-057]: vues/references-astronautique.md#cs-6669-057
[cs-86270-002]: vues/references-astronautique.md#cs-86270-002
[cs-86270-003]: vues/references-astronautique.md#cs-86270-003
[cs-90079-017]: vues/references-astronautique.md#cs-90079-017
[fs-1015133-004]: vues/references-futura-2007.md#fs-1015133-004
[fs-1015133-010]: vues/references-futura-2007.md#fs-1015133-010
[fs-1587641-001]: vues/references-futura-2008.md#fs-1587641-001
[fs-1789182-014]: vues/references-futura-2008.md#fs-1789182-014
[fs-2502327-004]: vues/references-futura-2009.md#fs-2502327-004
[fs-2502327-006]: vues/references-futura-2009.md#fs-2502327-006
[fs-2502327-008]: vues/references-futura-2009.md#fs-2502327-008
[fs-2502327-009]: vues/references-futura-2009.md#fs-2502327-009
[fs-305899-005]: vues/references-futura-2005.md#fs-305899-005
[fs-308612-002]: vues/references-futura-2005.md#fs-308612-002
[fs-309369-002]: vues/references-futura-2005.md#fs-309369-002
[fs-309369-004]: vues/references-futura-2005.md#fs-309369-004
[fs-313833-012]: vues/references-futura-2005.md#fs-313833-012
[fs-313833-013]: vues/references-futura-2005.md#fs-313833-013
[fs-313833-014]: vues/references-futura-2005.md#fs-313833-014
[fs-313833-015]: vues/references-futura-2005.md#fs-313833-015
[fs-313833-016]: vues/references-futura-2005.md#fs-313833-016
[fs-358425-004]: vues/references-futura-2005.md#fs-358425-004
[fs-3590159-004]: vues/references-futura-2011.md#fs-3590159-004
[fs-3737252-044]: vues/references-futura-2011.md#fs-3737252-044
[fs-3737252-045]: vues/references-futura-2011.md#fs-3737252-045
[fs-3737252-046]: vues/references-futura-2011.md#fs-3737252-046
[fs-3737252-047]: vues/references-futura-2011.md#fs-3737252-047
[fs-3737252-048]: vues/references-futura-2011.md#fs-3737252-048
[fs-3737252-049]: vues/references-futura-2011.md#fs-3737252-049
[fs-3790262-003]: vues/references-futura-2011.md#fs-3790262-003
[fs-3790262-019]: vues/references-futura-2011.md#fs-3790262-019
[fs-3867051-001]: vues/references-futura-2012.md#fs-3867051-001
[fs-3867051-002]: vues/references-futura-2012.md#fs-3867051-002
[fs-4086965-004]: vues/references-futura-2012.md#fs-4086965-004
[fs-4136719-016]: vues/references-futura-2012.md#fs-4136719-016
[fs-4136719-042]: vues/references-futura-2012.md#fs-4136719-042
[fs-415137-018]: vues/references-futura-2005.md#fs-415137-018
[fs-415137-035]: vues/references-futura-2005.md#fs-415137-035
[fs-417094-014]: vues/references-futura-2005.md#fs-417094-014
[fs-417094-016]: vues/references-futura-2005.md#fs-417094-016
[fs-418452-007]: vues/references-futura-2005.md#fs-418452-007
[fs-418452-008]: vues/references-futura-2005.md#fs-418452-008
[fs-422654-025]: vues/references-futura-2005.md#fs-422654-025
[fs-422654-026]: vues/references-futura-2005.md#fs-422654-026
[fs-422654-027]: vues/references-futura-2005.md#fs-422654-027
[fs-4477172-025]: vues/references-futura-2013.md#fs-4477172-025
[fs-4477172-062]: vues/references-futura-2013.md#fs-4477172-062
[fs-4477172-063]: vues/references-futura-2013.md#fs-4477172-063
[fs-4536149-028]: vues/references-futura-2013.md#fs-4536149-028
[fs-4595042-018]: vues/references-futura-2013.md#fs-4595042-018
[fs-4595042-019]: vues/references-futura-2013.md#fs-4595042-019
[fs-4595042-020]: vues/references-futura-2013.md#fs-4595042-020
[fs-4595042-027]: vues/references-futura-2013.md#fs-4595042-027
[fs-4595042-029]: vues/references-futura-2013.md#fs-4595042-029
[fs-4595042-030]: vues/references-futura-2013.md#fs-4595042-030
[fs-4595042-031]: vues/references-futura-2013.md#fs-4595042-031
[fs-4595978-003]: vues/references-futura-2013.md#fs-4595978-003
[fs-4597112-008]: vues/references-futura-2013.md#fs-4597112-008
[fs-4597112-022]: vues/references-futura-2013.md#fs-4597112-022
[fs-489456-013]: vues/references-futura-2006.md#fs-489456-013
[fs-4921857-002]: vues/references-futura-2014.md#fs-4921857-002
[fs-5157427-002]: vues/references-futura-2015.md#fs-5157427-002
[fs-5731383-008]: vues/references-futura-2016.md#fs-5731383-008
[fs-5749767-003]: vues/references-futura-2016.md#fs-5749767-003
[fs-667789-016]: vues/references-futura-2006.md#fs-667789-016
[fs-667789-020]: vues/references-futura-2006.md#fs-667789-020
[fs-667789-021]: vues/references-futura-2006.md#fs-667789-021
[fs-667789-025]: vues/references-futura-2006.md#fs-667789-025
[fs-671269-002]: vues/references-futura-2006.md#fs-671269-002
[fusion.debit_annonce]: vues/parametres-carburant.md#fusion.debit_annonce
[fusion.debit_deuterium]: vues/parametres-carburant.md#fusion.debit_deuterium
[fusion.economie_energie]: vues/parametres-carburant.md#fusion.economie_energie
[fusion.masse_bore_11_freinage]: vues/parametres-carburant.md#fusion.masse_bore_11_freinage
[fusion.masse_bore_11_surgenere]: vues/parametres-carburant.md#fusion.masse_bore_11_surgenere
[fusion.masse_deuterium_acceleration]: vues/parametres-carburant.md#fusion.masse_deuterium_acceleration
[fusion.neutrons_acceleration]: vues/parametres-carburant.md#fusion.neutrons_acceleration
[fusion.reaction_acceleration]: vues/parametres-carburant.md#fusion.reaction_acceleration
[fusion.reaction_freinage]: vues/parametres-carburant.md#fusion.reaction_freinage
[geometrie-c04]: vues/contradictions-geometrie.md#geometrie-c04
[mat.masse]: vues/parametres-propulsion.md#mat.masse
[moteur.debit_a1]: vues/parametres-propulsion.md#moteur.debit_a1
[paroi-c20]: vues/contradictions-paroi.md#paroi-c20
[pdf-t43183187-01-010]: vues/references-pdf.md#pdf-t43183187-01-010
[pdf-t43183187-01-016]: vues/references-pdf.md#pdf-t43183187-01-016
[pdf-t43183187-01-017]: vues/references-pdf.md#pdf-t43183187-01-017
[pdf-t43183187-01-029]: vues/references-pdf.md#pdf-t43183187-01-029
[pdf-t43183187-01-031]: vues/references-pdf.md#pdf-t43183187-01-031
[pdf-t43183187-01-033]: vues/references-pdf.md#pdf-t43183187-01-033
[pdf-t43183187-01-035]: vues/references-pdf.md#pdf-t43183187-01-035
[pdf-t43183187-01-037]: vues/references-pdf.md#pdf-t43183187-01-037
[pdf-t43183187-01-050]: vues/references-pdf.md#pdf-t43183187-01-050
[pdf-t43183187-01-084]: vues/references-pdf.md#pdf-t43183187-01-084
[pdf-t43183187-01-092]: vues/references-pdf.md#pdf-t43183187-01-092
[pdf-t43183187-01-117]: vues/references-pdf.md#pdf-t43183187-01-117
[pdf-t43183187-01-118]: vues/references-pdf.md#pdf-t43183187-01-118
[pdf-t43183187-01-208]: vues/references-pdf.md#pdf-t43183187-01-208
[protection-c02]: vues/contradictions-protection.md#protection-c02
[protection-q07]: vues/questions.md#protection-q07
[proxima.masse_glace_depart]: vues/parametres-mission.md#proxima.masse_glace_depart
[radar.position]: vues/parametres-protection.md#radar.position
[sn-arche-de-gilgamesh-028]: vues/references-pages.md#sn-arche-de-gilgamesh-028
[sn-arche-de-gilgamesh-157]: vues/references-pages.md#sn-arche-de-gilgamesh-157
[sn-arche-interstellaire-article-068]: vues/references-pages.md#sn-arche-interstellaire-article-068
[sn-arche-interstellaire-article-075]: vues/references-pages.md#sn-arche-interstellaire-article-075
[sn-arche-interstellaire-article-077]: vues/references-pages.md#sn-arche-interstellaire-article-077
[sn-arche-interstellaire-article-081]: vues/references-pages.md#sn-arche-interstellaire-article-081
[sn-arche-interstellaire-article-082]: vues/references-pages.md#sn-arche-interstellaire-article-082
[sn-arche-interstellaire-article-083]: vues/references-pages.md#sn-arche-interstellaire-article-083
[sn-arche-interstellaire-article-090]: vues/references-pages.md#sn-arche-interstellaire-article-090
[sn-arche-interstellaire-article-091]: vues/references-pages.md#sn-arche-interstellaire-article-091
[sn-arche-interstellaire-article-095]: vues/references-pages.md#sn-arche-interstellaire-article-095
[sn-arche-interstellaire-article-096]: vues/references-pages.md#sn-arche-interstellaire-article-096
[sn-arche-interstellaire-article-100]: vues/references-pages.md#sn-arche-interstellaire-article-100
[sn-arche-interstellaire-article-103]: vues/references-pages.md#sn-arche-interstellaire-article-103
[sn-arche-interstellaire-article-140]: vues/references-pages.md#sn-arche-interstellaire-article-140
[sn-arche-interstellaire-article-148]: vues/references-pages.md#sn-arche-interstellaire-article-148
[sn-blog-question-denergie-067]: vues/references-pages.md#sn-blog-question-denergie-067
[sp-1130-002]: vues/references-strangepaths.md#sp-1130-002
[sp-1246-004]: vues/references-strangepaths.md#sp-1246-004
[sp-1246-005]: vues/references-strangepaths.md#sp-1246-005
[sp-1250-001]: vues/references-strangepaths.md#sp-1250-001
[sp-1327-001]: vues/references-strangepaths.md#sp-1327-001
[sp-1329-020]: vues/references-strangepaths.md#sp-1329-020
[sp-694-013]: vues/references-strangepaths.md#sp-694-013
[sp-867-026]: vues/references-strangepaths.md#sp-867-026
[sp-867-027]: vues/references-strangepaths.md#sp-867-027
[sp-914-004]: vues/references-strangepaths.md#sp-914-004
[sp-950-017]: vues/references-strangepaths.md#sp-950-017
[sp-article-fr-068]: vues/references-pages.md#sp-article-fr-068
[sp-article-fr-075]: vues/references-pages.md#sp-article-fr-075
[sp-article-fr-155]: vues/references-pages.md#sp-article-fr-155
[sp-article-fr-156]: vues/references-pages.md#sp-article-fr-156
[sp-article-fr-202]: vues/references-pages.md#sp-article-fr-202
[sp-c19905-004]: vues/references-strangepaths.md#sp-c19905-004
[sp-c288-012]: vues/references-strangepaths.md#sp-c288-012
[sp-ce257-007]: vues/references-strangepaths.md#sp-ce257-007
[t10217496-001]: vues/references-hfr-2006.md#t10217496-001
[t10217496-005]: vues/references-hfr-2006.md#t10217496-005
[t10217496-006]: vues/references-hfr-2006.md#t10217496-006
[t10217496-008]: vues/references-hfr-2006.md#t10217496-008
[t10217496-011]: vues/references-hfr-2006.md#t10217496-011
[t10217496-012]: vues/references-hfr-2006.md#t10217496-012
[t10322165-004]: vues/references-hfr-2007.md#t10322165-004
[t10337565-004]: vues/references-hfr-2007.md#t10337565-004
[t14471860-004]: vues/references-hfr-2008.md#t14471860-004
[t14471860-006]: vues/references-hfr-2008.md#t14471860-006
[t14646181-009]: vues/references-hfr-2008.md#t14646181-009
[t14646181-010]: vues/references-hfr-2008.md#t14646181-010
[t14646181-011]: vues/references-hfr-2008.md#t14646181-011
[t14646181-013]: vues/references-hfr-2008.md#t14646181-013
[t16747939-007]: vues/references-hfr-2008.md#t16747939-007
[t16747939-015]: vues/references-hfr-2008.md#t16747939-015
[t16918106-005]: vues/references-hfr-2008.md#t16918106-005
[t16918106-006]: vues/references-hfr-2008.md#t16918106-006
[t16918106-016]: vues/references-hfr-2008.md#t16918106-016
[t16918106-017]: vues/references-hfr-2008.md#t16918106-017
[t16918106-029]: vues/references-hfr-2008.md#t16918106-029
[t17486483-006]: vues/references-hfr-2009.md#t17486483-006
[t17486483-009]: vues/references-hfr-2009.md#t17486483-009
[t17486483-012]: vues/references-hfr-2009.md#t17486483-012
[t17486483-015]: vues/references-hfr-2009.md#t17486483-015
[t30547516-083]: vues/references-hfr-2012.md#t30547516-083
[t30547516-084]: vues/references-hfr-2012.md#t30547516-084
[t30547516-086]: vues/references-hfr-2012.md#t30547516-086
[t30749718-001]: vues/references-hfr-2012.md#t30749718-001
[t30749718-003]: vues/references-hfr-2012.md#t30749718-003
[t30749718-004]: vues/references-hfr-2012.md#t30749718-004
[t30749718-007]: vues/references-hfr-2012.md#t30749718-007
[t30749718-010]: vues/references-hfr-2012.md#t30749718-010
[t30749718-013]: vues/references-hfr-2012.md#t30749718-013
[t30749718-014]: vues/references-hfr-2012.md#t30749718-014
[t30749718-016]: vues/references-hfr-2012.md#t30749718-016
[t30749718-018]: vues/references-hfr-2012.md#t30749718-018
[t31320566-021]: vues/references-hfr-2012.md#t31320566-021
[t31320566-025]: vues/references-hfr-2012.md#t31320566-025
[t31320566-027]: vues/references-hfr-2012.md#t31320566-027
[t31320566-028]: vues/references-hfr-2012.md#t31320566-028
[t31320566-036]: vues/references-hfr-2012.md#t31320566-036
[t31320566-037]: vues/references-hfr-2012.md#t31320566-037
[t31320566-038]: vues/references-hfr-2012.md#t31320566-038
[t31320566-041]: vues/references-hfr-2012.md#t31320566-041
[t31320566-047]: vues/references-hfr-2012.md#t31320566-047
[t31320566-051]: vues/references-hfr-2012.md#t31320566-051
[t31322528-001]: vues/references-hfr-2012.md#t31322528-001
[t31322528-005]: vues/references-hfr-2012.md#t31322528-005
[t31322528-008]: vues/references-hfr-2012.md#t31322528-008
[t31322580-003]: vues/references-hfr-2012.md#t31322580-003
[t33767488-004]: vues/references-hfr-2013.md#t33767488-004
[t37327240-002]: vues/references-hfr-2014.md#t37327240-002
[t38976009-046]: vues/references-hfr-2014.md#t38976009-046
[t40113687-009]: vues/references-hfr-2014.md#t40113687-009
[t41146710-001]: vues/references-hfr-2015.md#t41146710-001
[t41631265-002]: vues/references-hfr-2015.md#t41631265-002
[t42071033-013]: vues/references-hfr-2015.md#t42071033-013
[t42071033-077]: vues/references-hfr-2015.md#t42071033-077
[t47342615-012]: vues/references-hfr-2016.md#t47342615-012
[t47367513-001]: vues/references-hfr-2016.md#t47367513-001
[t47367513-005]: vues/references-hfr-2016.md#t47367513-005
[t47926169-028]: vues/references-hfr-2016.md#t47926169-028
[t47926169-029]: vues/references-hfr-2016.md#t47926169-029
[t49828372-009]: vues/references-hfr-2017.md#t49828372-009
[t49828372-063]: vues/references-hfr-2017.md#t49828372-063
[t49830828-007]: vues/references-hfr-2017.md#t49830828-007
[t49830828-008]: vues/references-hfr-2017.md#t49830828-008
[t49841064-002]: vues/references-hfr-2017.md#t49841064-002
[t49841064-010]: vues/references-hfr-2017.md#t49841064-010
[t52315876-005]: vues/references-hfr-2018.md#t52315876-005
[t53443648-002]: vues/references-hfr-2018.md#t53443648-002
[t53563456-017]: vues/references-hfr-2018.md#t53563456-017
[t53563456-022]: vues/references-hfr-2018.md#t53563456-022
[t55773735-009]: vues/references-hfr-2019.md#t55773735-009
[t55774363-012]: vues/references-hfr-2019.md#t55774363-012
[t55774363-037]: vues/references-hfr-2019.md#t55774363-037
[t55774363-038]: vues/references-hfr-2019.md#t55774363-038
[t55774363-039]: vues/references-hfr-2019.md#t55774363-039
[t55774363-040]: vues/references-hfr-2019.md#t55774363-040
[t55774363-041]: vues/references-hfr-2019.md#t55774363-041
[t55774363-044]: vues/references-hfr-2019.md#t55774363-044
[t55774363-059]: vues/references-hfr-2019.md#t55774363-059
[t56721084-001]: vues/references-hfr-2019.md#t56721084-001
[t56725817-006]: vues/references-hfr-2019.md#t56725817-006
[t56725817-019]: vues/references-hfr-2019.md#t56725817-019
[t56725817-021]: vues/references-hfr-2019.md#t56725817-021
[t56809309-003]: vues/references-hfr-2019.md#t56809309-003
[t57003057-036]: vues/references-hfr-2019.md#t57003057-036
[t57292985-001]: vues/references-hfr-2019.md#t57292985-001
[t57292985-002]: vues/references-hfr-2019.md#t57292985-002
[t58179243-003]: vues/references-hfr-2019.md#t58179243-003
[t58377840-002]: vues/references-hfr-2019.md#t58377840-002
[t58557802-002]: vues/references-hfr-2020.md#t58557802-002
[t63140159-002]: vues/references-hfr-2021.md#t63140159-002
[t63140159-003]: vues/references-hfr-2021.md#t63140159-003
[t69540632-009]: vues/references-hfr-2023.md#t69540632-009
[t69544138-003]: vues/references-hfr-2023.md#t69544138-003
[t70023496-006]: vues/references-hfr-2024.md#t70023496-006
[t70023496-007]: vues/references-hfr-2024.md#t70023496-007
[t72894185-001]: vues/references-hfr-2025.md#t72894185-001
[t72894185-002]: vues/references-hfr-2025.md#t72894185-002
[t72947341-002]: vues/references-hfr-2025.md#t72947341-002
[t72947341-003]: vues/references-hfr-2025.md#t72947341-003
[t72947341-005]: vues/references-hfr-2025.md#t72947341-005
[t72960090-005]: vues/references-hfr-2025.md#t72960090-005
[t73867083-017]: vues/references-hfr-2025.md#t73867083-017
[t73867083-020]: vues/references-hfr-2025.md#t73867083-020
[t73867083-037]: vues/references-hfr-2025.md#t73867083-037
[t73867083-038]: vues/references-hfr-2025.md#t73867083-038
[t74556255-003]: vues/references-hfr-2026.md#t74556255-003
[t74556255-008]: vues/references-hfr-2026.md#t74556255-008
[t74556255-010]: vues/references-hfr-2026.md#t74556255-010
[t74556255-011]: vues/references-hfr-2026.md#t74556255-011
[t74653641-001]: vues/references-hfr-2026.md#t74653641-001
[t74653641-004]: vues/references-hfr-2026.md#t74653641-004
[t74653641-005]: vues/references-hfr-2026.md#t74653641-005
[t74653641-007]: vues/references-hfr-2026.md#t74653641-007
[t74653641-026]: vues/references-hfr-2026.md#t74653641-026
[t74653641-027]: vues/references-hfr-2026.md#t74653641-027
[t74653641-028]: vues/references-hfr-2026.md#t74653641-028
[t74653641-037]: vues/references-hfr-2026.md#t74653641-037
[t74653641-090]: vues/references-hfr-2026.md#t74653641-090
[t74653641-091]: vues/references-hfr-2026.md#t74653641-091
[t74653641-092]: vues/references-hfr-2026.md#t74653641-092
[t74653641-093]: vues/references-hfr-2026.md#t74653641-093
[t75539719-006]: vues/references-hfr-2026.md#t75539719-006
[t7640805-033]: vues/references-hfr-2006.md#t7640805-033
[t7640805-040]: vues/references-hfr-2006.md#t7640805-040
[t7640805-044]: vues/references-hfr-2006.md#t7640805-044
[t7640805-053]: vues/references-hfr-2006.md#t7640805-053
[t7640805-114]: vues/references-hfr-2006.md#t7640805-114
[t7764496-005]: vues/references-hfr-2006.md#t7764496-005
[t7764496-006]: vues/references-hfr-2006.md#t7764496-006
[t9096253-004]: vues/references-hfr-2006.md#t9096253-004
[t9096253-006]: vues/references-hfr-2006.md#t9096253-006
[yt-cZlJAk8DUvQ-051]: vues/references-pages.md#yt-cZlJAk8DUvQ-051
[yt-cZlJAk8DUvQ-056]: vues/references-pages.md#yt-cZlJAk8DUvQ-056
[yt-cZlJAk8DUvQ-060]: vues/references-pages.md#yt-cZlJAk8DUvQ-060
