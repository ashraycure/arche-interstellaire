# 09 — Corolle, mât et palier

> Toute la partie motrice de l'arche est fixe : elle ne tourne pas avec le corps habité. Les moteurs couvrent une **corolle** de douze pétales plats, évasée vers l'arrière jusqu'à 8000 m de rayon [S [corolle.definition], [arche.rayon_hors_tout]]. Chaque pétale est un filet de câbles qui porte un moteur à chaque nœud [S [corolle.structure]]. Des haubans relient la corolle à la pointe arrière du **mât**, un faisceau de tubes de carbone qui traverse l'arche sur son axe [S [cables.haubans_corolle_nombre], [mat.forme]]. Le mât est la seule pièce comprimée ; tout le reste travaille en traction, comme le gréement d'un voilier [S [mat.travail], [cables.manoeuvre]]. Il pousse sur un **palier** magnétique de 25 m de diamètre, dessiné au centre du corps [S [palier.diametre]] [D [palier.emplacement]]. Ce palier passe la poussée à une cage qui tourne, la **cage d'écureuil**, puis à la paroi du corps [S [cables.chemin_poussee]]. Pour freiner, l'arche ne se retourne pas : la corolle passe de la poupe à la proue [S [corolle.bascule]].

Le principe des moteurs et les valeurs de poussée sont dans [Propulsion](08-propulsion.md). Les positions sont données dans le repère de [Géométrie et rotation](02-geometrie-et-rotation.md) : x se mesure le long de l'axe depuis le centre du corps, positif vers la proue ; r est la distance à l'axe.

## Pourquoi cette architecture

**Beaucoup de moteurs, une grande surface.** La première arche avait un jet unique dans l'axe. Des calculs montrèrent qu'il fallait des milliers de moteurs, et d'immenses surfaces pour évacuer la chaleur [S [t58053251-072], [t58053251-073]]. L'auteur présente le passage à une vaste surface motrice comme la première évolution majeure de l'arche [S [t58053251-071]]. Chaque moteur ne donne qu'une petite poussée [S [sn-arche-interstellaire-article-192]]. La surface nécessaire dépasse la section du corps [S [sn-arche-interstellaire-article-193]]. Cette surface commande à son tour une bonne part de la géométrie de l'arche [S [sp-694-001]]. Elle pose en échange des problèmes de rigidité et de transmission de la poussée [S [t58053251-074]], que les pièces décrites ici doivent résoudre.

**Une partie motrice immobile.** Si la corolle tournait avec le corps, la force centrifuge lui donnerait un poids énorme, et il faudrait la renforcer sans aucun bénéfice [S [t14640506-004], [sn-arche-de-gilgamesh-023]]. Elle reste donc fixe, comme le mât et le carburant [S [corolle.rotation], [mat.rotation]].

**À l'arrière.** Une corolle placée devant, qui tirerait l'arche par des câbles, soufflerait son plasma et ses rayons gamma sur le corps [S [sn-arche-interstellaire-article-196]].

**En traction.** À grande échelle, une pièce comprimée doit être bien plus lourde qu'une pièce tendue, parce qu'elle risque de plier [S [sp-article-fr-191], [cs-6669-063]]. L'auteur suit donc une règle : dès qu'il y a une force, la faire passer dans un câble. La corolle ne pousse pas le corps, elle tire sur ses haubans [S [sn-arche-interstellaire-article-209], [sn-arche-interstellaire-article-212]]. La structure demande « des kilomètres et des kilomètres de câble » [S [sp-690-012]], et la poussée passe par un cordage « qui doit beaucoup à la marine » [S [sp-690-017]].

L'auteur compte la corolle, le mât et les câbles parmi les objets de base de l'arche, chacun fait d'un motif répété autour de l'axe [S [t58377840-003], [t58377840-004], [t58377840-007]]. Le nombre de répétitions est toujours douze ou un multiple [S [arche.symetrie]].

## Le chemin de la poussée

La force produite par les moteurs traverse dix pièces avant d'atteindre le sol des habitants [S [cables.chemin_poussee]] :

1. les alvéoles des moteurs ;
2. le filet de câbles de chaque pétale ;
3. les haubans ;
4. la pointe arrière du mât ;
5. les tubes du mât, comprimés ;
6. le palier central, frontière entre ce qui est fixe et ce qui tourne ;
7. les câbles du palier, tendus en X ;
8. les anneaux de la cage d'écureuil ;
9. les brides de paroi ;
10. la paroi du corps.

![Le chemin de la poussée, des moteurs à la paroi](schemas/chemin_poussee.svg)

*Schéma du projet, tracé depuis les paramètres. Les flèches suivent la poussée. Les pastilles regroupent les dix pièces de la liste :*

1. les moteurs et le filet de câbles des pétales ;
2. les haubans ;
3. le mât, de sa pointe arrière au palier ;
4. le palier central ;
5. les câbles du palier et les anneaux de la cage d'écureuil ;
6. les brides et la paroi du corps.

L'arche est donc poussée par l'arrière mais tirée de l'intérieur : la poussée s'applique en un seul point, sur l'axe [S [sn-arche-interstellaire-article-203]]. En 2013, l'auteur résume : « propulsion avant avec moteur arrière » [S [fs-4598135-002]].

## La corolle

### Dimensions

| Grandeur | Valeur |
|---|---|
| Nombre de pétales | 12 [S [corolle.nombre_petales]] |
| Forme d'un pétale | trapèze isocèle plat, petit côté vers l'axe [S [petale.forme]] |
| Petit côté | 1790 m [S [petale.petit_cote]] |
| Grand côté | 3900 m [S [petale.grand_cote]] |
| Longueur | 6000 m [S [petale.longueur]] |
| Surface d'un pétale | 17 km² [S [petale.surface]] |
| Surface totale | 204 km² [S [corolle.surface]] |
| Inclinaison sur l'axe | 30° [S [corolle.angle_axe]] |
| Rayon au petit bord | 5000 m [D [corolle.rayon_interieur]] |
| Rayon au grand bord | 8000 m [S [arche.rayon_hors_tout]] |
| Étendue le long de l'axe | 5200 m [D [corolle.longueur_axiale]] |
| Épaisseur | 100 m [E [petale.epaisseur]] |

En configuration de départ, le petit bord des pétales se trouve à la hauteur de la face arrière du corps, à x = –5000 m. Le grand bord est à x = –10 200 m [D [arche.position_bord_corolle]]. Ces positions négligent le jeu avec le corps, qui tourne : dans le modèle, la corolle et le bouclier d'eau reculent ensemble de 20 m (voir [Géométrie et rotation](02-geometrie-et-rotation.md#tracer-larche)) [E [geometrie-l03]].

**Orientation des pétales.** Sur les vues de face et de profil, aucun pétale n'est à la verticale. Le premier est centré à 15°, le suivant à 45°, et ainsi de suite tous les 30° [D [petale.decalage_angulaire]]. Un vide tombe donc en haut, en bas, à droite et à gauche.

**Les vides entre pétales.** Ils mesurent environ 860 m au petit bord et 370 m au grand [D [petale.intervalle_interieur], [petale.intervalle_exterieur]]. Ils sont indispensables : la corolle est découpée en pétales pour que les câbles passent à l'abri du plasma [S [sp-290-003], [cs-6694-003]].

![L'arche vue de l'arrière](schemas/vue_arriere.svg)

*Schéma du projet, tracé depuis les paramètres. Les douze pétales laissent un vide en haut, en bas, à droite et à gauche. Un faisceau de haubans passe dans chaque vide. Au centre, le cône gris du bouclier d'eau, puis la jupe entre les pétales.*

### Un désaccord dans les plans

Les plans cotés, de 2011 à 2019, donnent toujours 3900 m au grand côté [S [petale.grand_cote]]. Pourtant, la vue de profil du plan de 2019 montre des pétales d'environ 2800 m au bord extérieur, et les rendus en volume montrent des vides qui s'élargissent vers l'extérieur [D [propulsion-c08]].

L'explication probable est la suivante. Les cotes du pétale conviennent à une corolle plate, perpendiculaire à l'axe, qui irait de 5000 à 11 000 m de rayon. C'est à peu près celle des rendus de 2008. Le plan de 2011 a refermé la corolle à 30° et ramené son rayon à 8000 m, sans revoir le grand côté [D [propulsion-c08]].

Le projet dessine les pétales avec la cote écrite, 3900 m [E [propulsion-q07]].

### Le pavage de moteurs

Chaque pétale est pavé d'hexagones [S [t55774363-050], [cs-86270-007]]. Il en existe deux niveaux :

- les **grands hexagones**, 144 par pétale [S [petale.nombre_hexagones]], larges d'environ 370 m [D [petale.largeur_hexagone]] ;
- les **moteurs**, 54 dans chaque grand hexagone [S [moteur.nombre_par_hexagone]], larges d'environ 50 m [D [moteur.largeur_alveole]], avec une ouverture de 30 m [S [moteur.ouverture]].

La corolle compte ainsi 1728 grands hexagones [D [corolle.nombre_hexagones]] et 93 312 moteurs [S [moteur.nombre]]. L'auteur arrondit à cent mille [S [fs-4537064-032]].

Ce décompte date de 2008, avec des moteurs continus. En 2019, pour la propulsion pulsée, l'auteur ne parle plus que de « plusieurs milliers d'alvéoles » [S [t55913254-006]], ce qui pourrait désigner les grands hexagones ([question propulsion-q02](vues/questions.md#propulsion-q02)). Sur le dessin du pétale de 2019, on compte 107 hexagones de 400 m ; c'est un motif plutôt qu'un plan [D [propulsion-c10]]. Deux de leurs côtés sont parallèles aux bases du trapèze.

![De la corolle au moteur](schemas/zoom_corolle.svg)

*Schéma du projet, tracé depuis les paramètres. La pièce en rouge vif est agrandie dans le dessin suivant. Le pavage du pétale est un motif, pas un plan. Le nombre de moteurs est celui de 2008, et l'intérieur du moteur est schématique [E [propulsion-l02]].*

### La structure

Un pétale n'est pas une plaque. C'est un filet de câbles tendus, avec un moteur arrimé à chaque nœud [S [t49830828-005], [fs-4477172-020], [fs-3930704-004]]. À part les moteurs, tout est en câbles [S [sp-694-012]]. Les matériaux sont le carbone et des métaux [S [corolle.materiau]]. L'ensemble doit travailler sous une contrainte aussi faible que possible en chaque point [S [sp-692-023]].

La corolle est faite d'éléments modulaires [S [fs-3930704-001]]. Un choc avec une poussière met au pire un moteur en panne, que l'on répare ou que l'on remplace [S [fs-3930704-005]]. Un bouclier devant chaque moteur serait inutile [S [fs-3930704-006]].

Les rendus montrent aussi une armature de câbles fins entre les pétales et autour d'eux : des polygones concentriques, reliés par des segments dirigés vers l'axe [S [t14640506-024], [pdf-t43183187-01-063]].

La corolle ne touche pas le corps [S [fs-5744621-031], [sp-686-006]]. Le bouclier d'eau s'intercale entre les deux : un cône gris sous les pétales et une jupe évasée autour de leur base [S [bouclier_eau.definition]]. Voir [Protection et risques](12-protection-et-risques.md). Aucune autre liaison que les haubans n'est dessinée [S [sn-arche-interstellaire-article-236]].

### La direction des jets

Tous les schémas montrent une éjection vers l'arrière, parallèle à l'axe [S [moteur.direction_jet]]. Les pétales étant inclinés à 30°, les moteurs doivent tirer de biais par rapport au plan qui les porte. L'auteur ne dit pas comment. S'ils tiraient perpendiculairement au pétale, la moitié de la poussée serait perdue ([question propulsion-q06](vues/questions.md#propulsion-q06)). Le projet dessine des alvéoles orientées vers l'arrière, en marches d'escalier [E [propulsion-q06]].

![Deux directions possibles pour les jets](schemas/direction_jets.svg)

*Schéma du projet, tracé depuis les paramètres. Un pétale vu par la tranche. À gauche, le choix du projet : des alvéoles en marches d'escalier [E [propulsion-q06]]. À droite, l'autre possibilité ; l'auteur n'a pas tranché.*

### La corolle allumée et éteinte

**Allumée**, la corolle est une mosaïque de cellules d'un blanc éblouissant [S [corolle.couleur_allumee]]. Vue de trois quarts arrière, c'est tout ce qu'on distingue de l'arche, car le corps se fond dans le noir [S [t16839090-005]]. L'auteur trouve à ses douze pétales découpés en hexagones l'allure d'un « jeu vidéo des années 80 » [S [t16839090-008]]. Le blanc correspond à la température que l'auteur lui donne, environ 6000 K [S [corolle.temperature]], ou aux 5400 K du recalcul [D [fs-5744621-021], [fs-5744621-022]] : comme le Soleil, à peu de chose près. De près, à travers les tubes du mât, on distingue des cellules rondes en rangs serrés [S [pdf-t43183187-01-247]].

**Éteinte**, elle est gris clair sur les rendus d'étude [S [corolle.couleur_eteinte]].

**Sur les schémas**, la corolle est rouge quand elle fonctionne et bleu foncé quand elle est éteinte. C'est un code : le rouge signifie chaud, le bleu froid [S [t14646181-019]]. Le projet montre la corolle blanche en vue réaliste, et rouge dans les vues schématiques [E [propulsion-q08]].

Les six bandes obliques des vues de profil, trois de chaque côté de l'axe, sont les pétales visibles et non des jets [D [propulsion-c09]].

> **Dans les récits.** Du haut du bouclier, la corolle apparaît comme « une immense fleur de plasma, constellée de puissance », qui remplit tout le champ de vision [S [t30532391-038], [t17860802-030]]. De l'autre côté du bouclier, tout baigne dans son « féroce éclat » [S [t30532391-031]]. Des équipes y partent en mission, avec des nanosoudeurs [S [t53432851-034], [t30547516-031]]. Un clan y travaille du premier au sixième pétale [S [t30547516-032]]. Les motoristes passent un jour en sortie pour trois jours à l'abri [S [t30547516-034], [t30547516-035]].

### Y vivre et y travailler

On circule dans la corolle en scaphandre, en apesanteur, au milieu des câbles [S [t7643861-038], [t7643861-039]]. La pesanteur y est presque nulle, de l'ordre d'un millionième de la pesanteur terrestre [S [t38355496-012]]. En marche, ce sera sans doute un milieu radioactif, à un degré difficile à prévoir [S [t49830828-015], [t49830828-016]]. L'auteur l'écrivait en 2017 pour une fusion au bore et au lithium, qui ne donne presque pas de neutrons [S [t49830828-014]]. Le deutérium, retenu depuis pour l'accélération, en produit bien davantage [S [fusion.reaction_acceleration], [fusion.neutrons_acceleration]] : le problème s'est aggravé. Les équipes qui s'en occupent sont présentées dans [Population et vie à bord](17-population-et-vie-a-bord.md).

### La construire

La corolle est une structure secondaire : on fait d'abord le corps, puis la corolle, qui grandit avec la masse à pousser [S [sp-867-017], [sp-ce13547-006]]. L'auteur y voit un effort de fabrication « assez problématique » [S [sp-950-021]]. Voir [Construction et croissance](13-construction-et-croissance.md).

## Le mât

### Forme et dimensions

Le mât suit l'axe de l'arche d'un bout à l'autre. Il est fait de deux **fuseaux** très allongés, mis bout à bout au centre du corps [S [mat.forme]]. L'un pointe vers l'arrière, c'est le mât de poupe, qui porte la corolle ; l'autre vers l'avant, c'est le mât de proue, qui porte le bouclier carburant [S [sn-arche-de-gilgamesh-013], [sn-arche-de-gilgamesh-015], [sn-arche-de-gilgamesh-016]].

Chaque fuseau est une couronne de douze tubes autour d'un espace vide, un peu comme les douves d'un tonneau très étiré. Les tubes sont serrés aux deux bouts et s'écartent au milieu [S [sp-1173-027]].

![Le mât, ses deux fuseaux et sa section](schemas/mat.svg)

*Schéma du projet, tracé depuis les paramètres. En haut, le mât à l'échelle ; au milieu, le même avec une largeur grossie, pour montrer le renflement. Le profil entre les bouts et le nombre de colliers sont des choix du projet [E [propulsion-l04], [mat.nombre_colliers]].*

| Grandeur | Valeur |
|---|---|
| Longueur d'un fuseau | 12 400 m [D [mat.longueur_fuseau]] |
| Nombre de tubes par fuseau | 12 [S [mat.nombre_poutres]] |
| Diamètre extérieur d'un tube | 30 m [S [mat.diametre_poutre]] |
| Diamètre intérieur d'un tube | 24 m [S [mat.diametre_interieur_poutre]] |
| Épaisseur de paroi | 3 m [S [mat.epaisseur_paroi_poutre]] |
| Rayon de la couronne aux bouts | 58 m, tubes jointifs [D [mat.rayon_bouts]] |
| Rayon au plus large | 190 m, à mi-longueur [D [mat.rayon_renflement]] |
| Inclinaison des tubes près des bouts | environ 2° [S [mat.angle_poutres]] |
| Matériau | carbone [S [mat.materiau]] |
| Masse des deux fuseaux | 0,13 Gt [D [mat.masse]] |

Sur les rendus, les tubes sont gris et paraissent presque parallèles [S [pdf-t43183187-01-244]].

L'auteur parle tantôt de « mât », tantôt de « poutre centrale » pour l'ensemble. « Les poutres », au pluriel, désigne les douze tubes.

**Le profil entre les bouts** n'est pas coté. Le projet emploie, pour l'axe des tubes de chaque fuseau [E [propulsion-l04]] :

```
r(x) = 58 + 132 × (1 – ((|x| – 6200) / 6200)²)      en mètres
```

**La longueur.** Le plan de 2019 et la diapositive des configurations écrivent « longueur hors tout 18 000 m », mais dessinent deux fuseaux qui font ensemble 25 000 m [S [arche.longueur_hors_tout]] [D [arche.longueur_tracee]]. Les 18 000 m datent d'un essai à mât unique en 2013. Voir [Géométrie et rotation](02-geometrie-et-rotation.md).

### Comment il résiste

Un mât comprimé ne casse pas en s'écrasant : il plie d'un coup sur le côté. C'est le **flambage**, et la force qui le provoque diminue comme le carré de la longueur [S [fs-1608811-011]]. Trois idées permettent de l'éviter sans alourdir le mât :

1. **Renfler.** Un fuseau plus large en son milieu résiste mieux [S [sp-1173-022], [fs-4595978-009]].
2. **Évider.** On ne garde que douze tubes creux, plus légers qu'une poutre pleine [S [sp-1173-002], [sp-1173-023]].
3. **Cercler.** Des câbles tendus retiennent les tubes de s'écarter. Ils sont répartis sur toute la longueur et la divisent en segments courts [S [sp-1173-024], [sp-1173-020]].

Le mât est ainsi courbé d'avance, « pré-flambé » dit l'auteur, et rempli de câbles qui convertissent la compression en traction [S [sp-690-009], [sp-690-010]]. Il doit aussi pouvoir transmettre une torsion [S [fs-416567-006]]. Il ne représente pas un millième de la masse de l'ensemble [S [fs-4598135-004]].

Chaque tube porte des colliers de section carrée, que traversent les câbles de cerclage [S [mat.colliers]]. Le projet en place onze rangs par fuseau, un par kilomètre environ, car l'auteur n'en donne pas le nombre [E [mat.nombre_colliers]].

Un premier projet prévoyait une articulation au milieu de chaque fuseau. L'auteur lui préfère le cerclage, qui supprime une pièce fragile [S [sp-1173-006], [sp-1173-021]], même si l'articulation revient encore dans un texte de 2013 [S [t33552735-006]].

**Le calcul.** L'auteur applique la formule du flambage F = π² E I / L², avec un module d'élasticité E de 2 × 10¹¹ Pa et une longueur libre L de 3125 m [S [t33552735-004], [t33552735-011]]. Il trouve qu'un tube supporte 10 GN, pour 6,5 GN à porter, si bien que trois tubes peuvent rompre sans danger [S [t33552735-015], [t33552735-018], [t33552735-019]].

Deux erreurs se sont glissées dans ce calcul. Un tube supporte en fait 4,7 GN [D [mat.resistance_poutre]], et la masse annoncée de 0,52 Gt est quatre fois trop forte [D [propulsion-c15]]. La conclusion reste bonne aujourd'hui, parce que la poussée a diminué : chaque tube ne porte plus que 1,96 GN [D [mat.poussee_par_poutre]].

### Un lieu à part

Les tubes sont creux et l'on peut y circuler, voire y habiter [S [fs-4536149-014], [fs-4598135-055]]. Ce qu'on y installerait n'a pas été étudié [S [fs-4598135-056]]. Dehors, le mât et ses câbles offrent des kilomètres de promenade en apesanteur [S [t33779529-003], [t14212311-007]] et un poste d'observation de l'espace [S [t27342949-029]].

L'auteur oppose le mât au corps de l'arche. Le corps est rond, plein, clos et lumineux ; le mât est droit, vide, ouvert et sombre. Le corps abrite la vie, le mât est le lieu du travail, « hostile et spatial » [S [t37327240-004], [t37327240-006], [t37327240-022]].

> **Dans les récits.** Les douze tubes sont « immenses et cintrés » [S [t30532391-061], [t30532391-062]]. Une ligne de câble arrive sur chacun, devant un sas rond aux bords épaissis qui fait penser à un œil [S [t30532391-065], [t30532391-066], [t30532391-067]]. Les navettes y plongent par la « pupille » [S [t30532391-069]]. Du sas jusqu'au Moyeu, il reste cinq kilomètres [S [t30532391-070]]. D'une salle du bouclier, on voit le mât s'éloigner par l'orifice ménagé pour lui [S [t30547516-056]].

## Les câbles

### Les haubans de la corolle

Un nœud, à la pointe arrière du mât, retient toute la corolle [S [fs-5744621-045]]. Douze faisceaux en partent [S [cables.haubans_corolle_nombre]], un par vide entre deux pétales [S [sp-290-001]]. À l'abri du souffle, ils gagnent la corolle comme les écoutes d'une voile.

Chaque faisceau s'attache en de nombreux points, du petit bord au grand bord [S [sp-290-005], [sn-arche-interstellaire-article-213]]. Avec une seule attache, la poussée ferait basculer la corolle autour d'elle [S [sp-290-006]]. Le projet dessine quatre attaches par faisceau, à 5000, 6000, 7000 et 8000 m de l'axe [E [cables.haubans_corolle_attaches], [propulsion-l01]]. Chaque brin reste au milieu du vide et finit en patte d'oie : deux câbles courts le relient aux bords des deux pétales voisins [E [propulsion-l01]].

![Un faisceau de haubans, de profil et de face](schemas/haubans_corolle.svg)

*Schéma du projet, tracé depuis les paramètres. Un des douze faisceaux. Le nombre d'attaches, les pattes d'oie et le passage à travers le cône sont des choix du projet [E [cables.haubans_corolle_attaches], [propulsion-l01]].*

Les efforts, calculés par le projet pour la poussée du départ, sont les suivants :

- traction totale dans les haubans : 40 GN [D [cables.haubans_corolle_tension]] ;
- section totale de câble : 66 m², sous la contrainte de 600 MPa choisie par l'auteur [D [cables.haubans_corolle_section]] [S [cables.contrainte]] ;
- soit douze faisceaux d'environ 2,6 m de diamètre [D [cables.haubans_corolle_diametre]]. Le voyage vers Proxima en demande 3,2 m [D [cables.haubans_corolle_diametre_proxima]] ; le projet dessine cette valeur pour les deux voyages [E [mission-q07]].

À l'échelle de l'arche, ces câbles sont invisibles de loin ; à l'écran, il faut leur donner une épaisseur minimale.

Un point reste à éclaircir. Le cône arrière du bouclier d'eau occupe l'espace entre la pointe du mât et le petit bord des pétales. Seuls les haubans extérieurs passent librement derrière lui. Les autres doivent le traverser, sans doute par des fentes [E [propulsion-l01]].

### Les haubans de proue

À l'autre bout, des câbles relient la pointe avant du mât, où se trouve la sphère des métaux, au bord du bouclier de glace [S [cables.haubans_proue]]. Au départ, le bouclier tire dessus avec une force de 2,2 Mt [D [cables.haubans_proue_traction]]. En 2012, avec une accélération bien plus forte, l'auteur comptait 15 Mt [S [t31322528-012]]. Ces câbles avaient été épaissis cette année-là, avec le nouveau bouclier de glace d'eau [S [t31322528-009]].

### Le cerclage du mât

En 2008, l'auteur prévoit 36 câbles, groupés par trois [S [cables.mat_nombre], [fs-1608811-025]]. Chacun mesure 70 cm de diamètre [S [cables.mat_diametre]], pour une section utile de 4 m² [S [cables.mat_section]]. Il aimerait en passer la moitié à l'intérieur du fuseau et la moitié à l'extérieur [S [fs-1608811-026], [fs-1608811-028]].

### Matériau, sécurité, manœuvre

Les câbles de poussée sont en fibre de carbone [S [cables.materiau]]. L'auteur retient une contrainte de 600 MPa, un cinquantième de la limite théorique [S [fs-1608811-017], [fs-1608811-018], [fs-1608811-019]].

**Tout est en quatre exemplaires.** Depuis 2013, l'auteur demande une redondance d'au moins quatre pour toutes les structures sous contrainte, câbles compris [S [redondance.exemplaires], [fs-4537064-050]]. En 2013, il fait travailler deux éléments ensemble, garde le troisième en secours et le quatrième en entretien [S [fs-4537064-051]] ; en 2020, un seul travaille et son jumeau peut le remplacer à chaud [S [redondance.roles]]. L'examen et l'entretien sont permanents [S [fs-4537064-049]]. En 2007 et 2008, il se contentait de tripler [S [sp-692-026], [sp-692-027], [sp-1173-026]] : les 36 câbles du mât datent de cette règle [S [cables.mat_nombre]]. Cette sécurité coûte peu, puisque les câbles sont légers [S [sp-692-028]]. Les efforts se concentrent sur les phases motrices [S [sp-692-032]].

**Des boucles qui défilent.** Les câbles forment des boucles fermées [S [sp-692-030]]. Des moteurs à crémaillère pourraient les faire défiler devant des capteurs, qui repéreraient les défauts avant la rupture [S [sp-692-031]]. Un schéma de 2007 montre les poulies : une au bord de la corolle, trois à la pointe du mât, une à chaque renflement et deux près du palier [S [cs-46026-016]].

**Comme sur un voilier.** Toutes les manœuvres consistent à attacher et détacher des filins, à les renvoyer par des poulies et à les enrouler sur des cabestans [S [t49830828-011]]. L'auteur imagine la première mise en tension : un mois au moins, où tout « devrait couiner et craquer de façon assez dantesque » [S [sp-690-019], [sp-690-020]].

**Contre les vibrations.** Des amortisseurs se placent à la base, sur l'attache des câbles, entre la corolle et le mât, puis entre le palier et la cage d'écureuil [S [fs-3934122-002], [fs-3934122-003], [fs-3934122-005]]. Des dispositifs légers suffisent [S [fs-3934122-007]].

En 2007, l'électricité de l'éclairage intérieur venait de la corolle par des câbles d'aluminium posés le long du mât [S [t10738455-002], [t10738455-003], [t10738455-006]]. Aujourd'hui, elle est produite dans le Moyeu, voir [Énergie et chaleur](11-energie-et-chaleur.md).

## Le palier central

### Son rôle

Le mât est fixe, le corps tourne. Le palier est la pièce qui laisse l'un tourner autour de l'autre tout en transmettant la poussée [S [palier.principe]]. L'auteur y voit le point le plus sensible de l'arche [S [t8531967-007]].

La poussée doit passer par **un seul point**, exactement sur l'axe [S [sn-arche-interstellaire-article-203]]. Le corps en rotation est un énorme gyroscope : poussé de travers ou à côté de son centre, il se mettrait à « danser » [S [sp-article-fr-185], [t8822751-004]]. Ce point doit en outre être petit, pour réduire les frottements qui entraîneraient peu à peu la corolle [S [sp-article-fr-188]]. Le peu d'entraînement qui reste est compensé en inclinant légèrement une partie des jets [S [t8794933-002], [t8818961-020]].

### Un palier magnétique

Deux aimants puissants se repoussent sans se toucher : il n'y a aucun frottement [S [sp-692-015]]. En 2006, l'auteur ne croyait pas la chose possible ; ses calculs de 2007 l'ont fait changer d'avis [S [t8818961-010], [sp-692-007]]. L'auteur rappelle la formule de la force entre deux surfaces, F = B² S / 2µ₀, où B est le champ magnétique et S la surface [S [t33552735-024]].

- Avec des aimants permanents, d'environ 1 tesla, la pression ne serait que de 4 bars. Il faudrait un disque de 280 m de rayon pour supporter dix mégatonnes [S [t33552735-024], [t33552735-027]].
- Avec des bobines supraconductrices de 18 teslas, il se réduit à 12 ou 13 m de rayon [S [palier.champ], [t33552735-030]]. Il faut en revanche l'alimenter en courant sans interruption [S [sp-692-016]].

C'est la seconde solution qui est retenue, avec un diamètre d'environ 25 m [S [palier.diametre]]. L'auteur a aussi parlé de 100 m, avec un champ plus faible [S [sp-692-008], [sp-692-011]] ; le petit palier est redit en 2013 et confirmé par l'échelle du schéma [D [propulsion-c14]]. Pour la poussée actuelle, 11 teslas suffiraient [D [palier.champ_necessaire]].

La forme est sphérique, comme une rotule, pour que les pièces ne se déboîtent pas [S [t33552735-063], [t33552735-064]]. C'est l'une des rares structures de l'arche en métal ou en céramique [S [fs-4537064-048]].

### Cinq niveaux de sécurité

L'auteur décrit en 2013 une défense par étages [S [palier.niveaux_securite]] :

1. **Le palier supraconducteur.** Douze segments en étoile, groupés en quatre jeux de trois [S [palier.segments], [palier.jeux]].
2. **La relève.** Un jeu travaille, un deuxième est prêt à prendre le relais aussitôt, un troisième est démonté pour entretien, un quatrième attend en réserve [S [t33552735-037], [t33552735-038], [t33552735-039]].
3. **Le palier à aimants permanents.** Bien plus vaste, il prend le relais sans énergie si le palier central est détruit ou privé de courant [S [t33552735-041], [t33552735-042]]. L'auteur l'imagine en trois coquilles semi-sphériques étagées, bombées vers le centre de l'arche, percées d'un large trou pour le mât et tenues écartées en temps normal [S [t33552735-046], [t33552735-048], [t33552735-049]]. Si le mât avance, des câbles les rapprochent [S [t33552735-052]]. Elles seraient placées au niveau des « colliers de couplage », là où s'attachent les brides [S [t33552735-050]].
4. **Le palier mécanique.** Logé dans l'épaisseur des coquilles, il sert si les aimants chauffent au point de perdre leur champ. Deux surfaces très lisses, de type Teflon, enserrent une couche de glace qui s'évapore sous le choc [S [t33552735-054], [t33552735-056], [t33552735-058]]. Un joint résistant à la pression l'entoure ; il ne travaille pas en temps normal [S [t33552735-057]].
5. **L'arrêt des moteurs.** Les niveaux précédents servent à gagner le temps nécessaire pour l'obtenir [S [t33552735-061], [t33552735-062]].

Le dispositif existe des deux côtés, poupe et proue [S [t33552735-053]]. En fonctionnement normal, les niveaux 3 et 4 ne travaillent jamais [S [t33552735-060]].

### Où est-il ?

Les plans de 2015 à 2026 croisent les deux fuseaux au centre du corps, là où les coupes antérieures légendent « palier central (centre de poussée) » [D [palier.emplacement]]. Le projet place donc le palier à cet endroit [E [propulsion-q09]].

Un doute sérieux demeure. En septembre 2013, l'auteur s'aperçoit que la poussée doit s'appliquer au centre de gravité de **toute** l'arche, et que les masses de carburant déplacent ce point vers l'avant [S [fs-4595086-001], [fs-4595086-002]]. Il place alors le palier 7300 m devant le milieu du corps [S [fs-4595086-020]], puis, le lendemain, à la proue, au bout d'un mât unique : tirée par l'avant, l'arche est toujours stable [S [fs-4595978-002], [fs-4595978-005]]. En 2015, les deux fuseaux reviennent sans explication.

Or le bouclier de glace est devenu bien plus lourd. Au départ, le centre de gravité se trouve environ 6300 m en avant du milieu du corps ; il recule à mesure que la glace s'épuise, jusqu'à 2400 m en vol libre [D [propulsion-c13]]. L'objection de 2013 vaut donc plus que jamais. L'auteur cite aussi, en 2015, un « palier porteur » et un « palier de butée » qu'il ne décrit pas [S [t43293132-019]] ([question propulsion-q04](vues/questions.md#propulsion-q04)).

![Le centre de gravité et le palier à trois moments du voyage](schemas/centre_masse.svg)

*Schéma du projet, tracé depuis les paramètres. Le centre de gravité recule vers le palier à mesure que la glace s'épuise, sans jamais le rejoindre pendant l'accélération et le vol libre. Ces positions sont calculées par le projet.*

## La cage d'écureuil et les brides

La **cage d'écureuil** entoure le mât et le palier, dans le tunnel central du corps. Elle tourne avec le corps et reçoit la poussée du palier [S [cage_ecureuil.definition]]. La meilleure image est la coupe légendée [`fs-3934122-02.png`](../../sources/futura/medias/fs-3934122-02.png).

En partant de l'axe, on rencontre :

- **le mât**, faisceau bleu nuit, pincé au palier et évasé vers les deux bouts [S [fs-4595042-045]] ;
- **le palier**, trois disques serrés au point où tout converge [S [palier.nombre_disques]] ;
- **deux bagues** de 53 m de diamètre, à 50 m l'une de l'autre, qui resserrent les câbles de part et d'autre [D [palier.diametre_bagues], [palier.ecart_bagues]] ;
- **les câbles du palier**, noirs, tendus en X vers les anneaux [S [fs-4595042-051]] ;
- **la cage**, douze tiges bleu clair parallèles à l'axe [D [cage_ecureuil.nombre_tiges]] ;
- **six anneaux**, en deux groupes de trois, près des bouts de la cage [S [cage_ecureuil.nombre_anneaux]] ;
- **les brides de paroi**, faisceaux jaunes croisés, qui vont des anneaux à de longues plaques ancrées dans la paroi du tunnel [S [cables.brides_paroi]].

![La cage d'écureuil, et le palier agrandi](schemas/cage_ecureuil.svg)

*Schéma du projet, tracé depuis les paramètres. La longueur de la cage et la place des anneaux sont des choix du projet, donnés plus bas [E [cage_ecureuil.longueur], [cage_ecureuil.position_anneaux]]. L'inclinaison des brides est approchée. La pièce qui termine le mât au palier n'est pas décrite par l'auteur.*

Le **Moyeu**, l'anneau où l'on travaille, entoure la cage entre les deux groupes d'anneaux. Une liaison étroite à barreaux va, au droit du palier, d'un côté à l'autre du Moyeu [S [fs-4595042-059]].

Les brides forment des V, trois de chaque côté, inclinés de 40 à 50° [S [t8718923-006], [cs-17994-018]]. L'auteur les dit « végétales » : elles prolongent la paroi vivante [S [sn-arche-interstellaire-article-218]].

La cage, elle, est une structure manufacturée [S [fs-4595042-005]]. Comme elle supporte toute la poussée, elle doit rester courte : plus elle s'allonge, plus il faut l'épaissir pour qu'elle ne plie pas. C'est l'une des raisons qui ont fait creuser les deux bouts du corps [S [fs-4595042-006], [fs-4595042-007]]. L'auteur a envisagé de la former de torons de bois, ou de simples câbles de carbone [S [fs-4598135-042], [fs-4598135-043]].

### Dimensions employées par le projet

Aucune cote n'est donnée, et la coupe de 2007 n'est plus compatible avec le reste. Elle dessine une cage deux fois plus longue que le Moyeu [S [fs-4595042-053]], alors que le Moyeu mesure depuis 2019 3000 m [S [moyeu.longueur]] dans un tunnel de 3800 m [S [corps.longueur_col]]. En septembre 2013, pour l'essai à un seul mât, l'auteur dit avoir vérifié que la cage est juste assez large pour laisser passer le renflement du mât [S [fs-4595978-008]]. Le projet retient [D [propulsion-c16]] :

- un rayon de 240 m, juste à l'intérieur du Moyeu [D [cage_ecureuil.rayon]] ;
- une longueur de 3700 m [E [cage_ecureuil.longueur]] ;
- des anneaux à 1600, 1700 et 1800 m du centre, de chaque côté [E [cage_ecureuil.position_anneaux]].

Une autre difficulté apparaît au palier. Douze tubes de 30 m serrés les uns contre les autres forment une couronne de 146 m de diamètre [D [mat.rayon_bouts]]. Ils ne peuvent pas se rejoindre sur un palier de 25 m : il faut des tubes amincis ou une pièce conique, que l'auteur ne décrit pas [D [propulsion-c17]].

## Diriger la poussée

L'arche se dirige en inclinant sa poussée, pas en pivotant. Le mât peut s'écarter de l'axe du corps et emmène la corolle avec lui [S [fs-3927662-001], [fs-707165-005]]. La poussée doit continuer de passer par le centre de masse. L'arche change alors de route sans que son axe de rotation bouge, et avance légèrement en crabe [S [sn-arche-interstellaire-article-262], [sn-arche-interstellaire-article-266], [fs-670746-010]]. L'effet gyroscopique ne s'y oppose pas, puisque la poussée s'applique au centre de gravité [S [fs-3927662-007]].

Le débattement est de 10° au plus [S [mat.debattement]]. Avec une poussée de dix mégatonnes, l'auteur en tirait une force latérale de 1,7 Mt [S [fs-4537064-018], [fs-4537064-019]]. Des moteurs électriques puissants doivent orienter le mât en quelques minutes, en tirant sur les câbles [S [t17527282-055], [t17527282-056]].

Ces 10° sont fragiles. Pour le mât unique de 2013, l'auteur descendait à 3° [S [fs-4597112-002]]. Dans la géométrie actuelle, le Moyeu n'en laisse pas 5, et le trou percé dans le bouclier de glace ne laisse au mât de proue qu'environ 2° au départ, compte tenu de son épaisseur [D [propulsion-c12]] ([question propulsion-q05](vues/questions.md#propulsion-q05)).

Deux autres moyens complètent l'inclinaison du mât : moduler la poussée d'un point à l'autre de la corolle [S [t8822751-001]], et dévier les jets de quelques degrés [S [t8794933-003]]. La manœuvre d'évitement est décrite dans [Protection et risques](12-protection-et-risques.md).

## Passer la corolle à la proue

### Pourquoi

Pour freiner, il faut pousser vers l'avant. Retourner l'arche serait la solution habituelle, mais un gyroscope de cette taille ne se retourne pas : il précesse, et il est habité [S [sn-arche-interstellaire-article-272], [corps.moment_inertie]]. L'auteur déplace donc la corolle [S [t49830828-001]]. Le corps continue de tourner dans le même sens et ne change pas d'orientation.

### Ce que dit l'auteur

Le passage a lieu entre l'accélération et le freinage, donc moteurs éteints. Sa date et sa durée exactes restent à préciser ([question mission-q05](vues/questions.md#mission-q05)).

- Les attaches des haubans vont de la pointe du mât de poupe à celle du mât de proue, puis la corolle tourne vers l'avant, « en une étape, sans rien démonter » [S [t49830828-006]].
- En même temps, les blocs du bouclier carburant sont tractés un par un le long du mât, vers l'arrière, et réassemblés dans leur nouvelle position [S [t49830828-007], [t49830828-008]].
- Le bouclier d'eau suit la corolle et reste entre elle et le corps [S [bouclier_eau.position_phases]].
- L'opération pourrait prendre quelques mois et mobiliser 10 000 personnes, bien préparée [S [t49830828-012], [t49830828-013]]. Vers Epsilon Eridani, la phase B laisse plus de quatre siècles pour l'organiser [S [vol_libre.duree]]. Vers Proxima, le vol libre est un choix du projet [E [mission-q06]] ; il dure 336 ans [D [proxima.duree_b]].

L'auteur emploie une image de marin : on « vire lof pour lof ».

Un schéma dit autre chose : « moteurs désassemblés et réassemblés en proue » [S [t74653641-078]]. Il date de 2015 mais a été republié tel quel en 2026, après le texte de 2017. Les deux versions s'accordent sur le résultat ; on ne sait pas laquelle l'auteur préfère [D [propulsion-c07]] ([question propulsion-q03](vues/questions.md#propulsion-q03)).

### Comment le projet l'anime

Le mouvement exact n'est décrit nulle part. Le projet retient celui d'un parapluie qui se retourne [E [propulsion-q10], [propulsion-l06]] :

1. Les moteurs s'éteignent. Les pétales passent du blanc au rouge sombre, puis au gris.
2. Les haubans d'un pétale se détachent de la pointe arrière et sont repris par la pointe avant.
3. Le petit bord du pétale s'écarte à 5200 m de l'axe et glisse le long du corps, de l'arrière vers l'avant [E [corolle.bascule_rayon_bord]]. Le pétale pivote en même temps de 120° autour de ce bord. À mi-course, il est perpendiculaire à l'axe et son extrémité atteint 11 200 m de rayon [E [corolle.bascule_rayon_max]].
4. Les autres pétales suivent, par paires opposées, pour garder l'équilibre.
5. Le bouclier d'eau, puis les blocs de glace, changent de bout. Les haubans se tendent et les moteurs s'allument vers l'étoile cible.

![Le passage de la corolle à la proue, en six images](schemas/bascule.svg)

*Schéma du projet, tracé depuis les paramètres. La proue est à droite. Le mouvement est un choix du projet [E [propulsion-q10]]. Pour la lisibilité, tous les pétales bougent ensemble, et leur demi-tour, expliqué ci-dessous, n'est pas montré.*

**Le pivot de 120° ne suffit pas** : à lui seul, il laisse la face des moteurs tournée vers l'arrière, et le pétale traverserait la jupe du bouclier d'eau. Le projet ajoute donc un demi-tour de chaque pétale sur sa longueur, quand il est presque perpendiculaire à l'axe, et vide le bouclier d'eau pendant le passage [E [propulsion-q11]]. C'est un choix de représentation du projet. En 2006, l'auteur écrivait que les panneaux de la corolle peuvent « pivoter sur leur axe radial » avant de basculer vers l'avant [S [t7640805-121], [t7640805-122]].

Pendant le freinage, la proue n'a plus de bouclier de glace. Le flux de plasma qu'elle émet vers l'avant protège un peu la corolle [S [fs-3930704-008]]. À l'arrivée, l'arche doit pouvoir vivre sans corolle [S [sp-867-033]].

## Historique

| Date | État |
|---|---|
| 2005-08 | Un disque moteur immobile, accolé au corps par un palier, éventuellement magnétique [S [fs-333904-018], [fs-333904-019]]. |
| 2005-11 | Un « anneau moteur » conique, incliné à 45° environ [S [fs-422654-030]]. Une poutre de tubes et de câbles, articulée au milieu, traverse l'arche [S [fs-415137-034], [fs-416567-005]]. Deux paliers, un à chaque bout du moyeu [S [fs-422654-019]]. Éteindre une moitié de la corolle devait alors servir à retourner le vaisseau [S [fs-416567-003]]. |
| 2006-02 | Des panneaux qui pivotent, et des haubans qu'on passe d'une poutre à l'autre pour inverser la poussée [S [t7640805-121], [t7640805-122]]. |
| 2006-05 et 06 | Douze pétales de glace combustible, creusés d'alvéoles [S [t8585114-003], [t8585114-004]], épais de 600 m au départ [S [cs-18084-004]]. Une seconde corolle, refermée à la proue, sert de bouclier puis de frein [S [fs-667296-002], [fs-667296-003]]. |
| 2006-06 | Le palier devient unique, au centre exact de l'arche [S [t8814303-001]]. |
| 2007-04 | Schéma complet des forces : corolle, haubans, poutre comprimée, palier [S [sp-686-018]]. Les moteurs ne sont plus en double : on les transfère à l'avant pendant le vol libre [S [sp-694-007], [sp-694-008]]. |
| 2008 | Une seule corolle, déplacée pour freiner [S [t14646181-004]]. Mât de douze tubes cerclés [S [fs-1608811-004], [sp-1173-020]]. Premiers rendus en volume, faits avec Schimz, un participant [S [sp-1173-027]]. |
| 2011-10 | Premier plan coté : pétales de 1790, 3900 et 6000 m [S [fs-3737252-060], [fs-3737252-061], [fs-3737252-062]], inclinés à 30° [S [fs-3737252-039]]. |
| 2013-03 | Description des niveaux de sécurité du palier [S [t33552735-033]]. |
| 2013-09 | Essai d'un mât unique de 18 km, palier à la proue [S [fs-4595978-010], [fs-4595978-005]]. En avril 2014, l'auteur tient l'arche pour « mono-mât » [S [t37815228-001]]. |
| 2015-05 | Retour à deux fuseaux sur les plans [D [propulsion-c11]]. |
| 2017-05 | Description de la bascule par les câbles [S [t49830828-006]]. |
| 2015-09 | Plan actuel, republié jusqu'en 2019 [S [t55774363-049], [t55774363-055]]. |

**La glace a quitté la corolle.** En 2006 et 2007, les pétales étaient des masses de glace combustible peu solides [S [sp-article-fr-189], [sp-692-024]]. C'est ce qui a imposé de les tenir par de nombreux haubans, solution conservée ensuite. La corolle pesait alors 28 Gt et mesurait 14 km de rayon [S [t8818961-014], [t8818961-012]]. Aujourd'hui, le carburant est dans un bouclier séparé et la masse de la corolle n'est pas connue ([lacune propulsion-l09](vues/lacunes.md#propulsion-l09)).

**Deux paliers, puis un.** Les paliers de 2005 et 2006 étaient des anneaux de plusieurs centaines de mètres, trois à l'avant et trois à l'arrière [S [fs-1445172-005], [t8531967-011], [t8531967-012]]. Ils recevaient la poussée de côté, ce que l'auteur jugeait peu satisfaisant [S [fs-1445172-006]].

## Ce qui reste ouvert

| Point | Référence |
|---|---|
| Place du palier par rapport au centre de gravité | [question propulsion-q04](vues/questions.md#propulsion-q04) |
| Débattement réel du mât | [question propulsion-q05](vues/questions.md#propulsion-q05) |
| Bascule d'un bloc ou démontage | [question propulsion-q03](vues/questions.md#propulsion-q03) |
| Retournement des moteurs et passage de la jupe pendant la bascule : choix du projet, à confirmer par l'auteur | [question propulsion-q11](vues/questions.md#propulsion-q11) |
| Tracé des haubans et passage dans le bouclier d'eau | [lacune propulsion-l01](vues/lacunes.md#propulsion-l01) |
| Raccord des tubes à la pointe et au palier | [lacune propulsion-l04](vues/lacunes.md#propulsion-l04) |
| Cotes de la cage et des brides | [lacune propulsion-l08](vues/lacunes.md#propulsion-l08) |

<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->

[arche.longueur_hors_tout]: vues/parametres-geometrie.md#arche.longueur_hors_tout
[arche.longueur_tracee]: vues/parametres-geometrie.md#arche.longueur_tracee
[arche.position_bord_corolle]: vues/parametres-geometrie.md#arche.position_bord_corolle
[arche.rayon_hors_tout]: vues/parametres-geometrie.md#arche.rayon_hors_tout
[arche.symetrie]: vues/parametres-geometrie.md#arche.symetrie
[bouclier_eau.definition]: vues/parametres-protection.md#bouclier_eau.definition
[bouclier_eau.position_phases]: vues/parametres-protection.md#bouclier_eau.position_phases
[cables.brides_paroi]: vues/parametres-propulsion.md#cables.brides_paroi
[cables.chemin_poussee]: vues/parametres-propulsion.md#cables.chemin_poussee
[cables.contrainte]: vues/parametres-propulsion.md#cables.contrainte
[cables.haubans_corolle_attaches]: vues/parametres-propulsion.md#cables.haubans_corolle_attaches
[cables.haubans_corolle_diametre]: vues/parametres-propulsion.md#cables.haubans_corolle_diametre
[cables.haubans_corolle_diametre_proxima]: vues/parametres-propulsion.md#cables.haubans_corolle_diametre_proxima
[cables.haubans_corolle_nombre]: vues/parametres-propulsion.md#cables.haubans_corolle_nombre
[cables.haubans_corolle_section]: vues/parametres-propulsion.md#cables.haubans_corolle_section
[cables.haubans_corolle_tension]: vues/parametres-propulsion.md#cables.haubans_corolle_tension
[cables.haubans_proue]: vues/parametres-propulsion.md#cables.haubans_proue
[cables.haubans_proue_traction]: vues/parametres-propulsion.md#cables.haubans_proue_traction
[cables.manoeuvre]: vues/parametres-propulsion.md#cables.manoeuvre
[cables.mat_diametre]: vues/parametres-propulsion.md#cables.mat_diametre
[cables.mat_nombre]: vues/parametres-propulsion.md#cables.mat_nombre
[cables.mat_section]: vues/parametres-propulsion.md#cables.mat_section
[cables.materiau]: vues/parametres-propulsion.md#cables.materiau
[cage_ecureuil.definition]: vues/parametres-propulsion.md#cage_ecureuil.definition
[cage_ecureuil.longueur]: vues/parametres-propulsion.md#cage_ecureuil.longueur
[cage_ecureuil.nombre_anneaux]: vues/parametres-propulsion.md#cage_ecureuil.nombre_anneaux
[cage_ecureuil.nombre_tiges]: vues/parametres-propulsion.md#cage_ecureuil.nombre_tiges
[cage_ecureuil.position_anneaux]: vues/parametres-propulsion.md#cage_ecureuil.position_anneaux
[cage_ecureuil.rayon]: vues/parametres-propulsion.md#cage_ecureuil.rayon
[corolle.angle_axe]: vues/parametres-propulsion.md#corolle.angle_axe
[corolle.bascule]: vues/parametres-propulsion.md#corolle.bascule
[corolle.bascule_rayon_bord]: vues/parametres-propulsion.md#corolle.bascule_rayon_bord
[corolle.bascule_rayon_max]: vues/parametres-propulsion.md#corolle.bascule_rayon_max
[corolle.couleur_allumee]: vues/parametres-propulsion.md#corolle.couleur_allumee
[corolle.couleur_eteinte]: vues/parametres-propulsion.md#corolle.couleur_eteinte
[corolle.definition]: vues/parametres-propulsion.md#corolle.definition
[corolle.longueur_axiale]: vues/parametres-propulsion.md#corolle.longueur_axiale
[corolle.materiau]: vues/parametres-propulsion.md#corolle.materiau
[corolle.nombre_hexagones]: vues/parametres-propulsion.md#corolle.nombre_hexagones
[corolle.nombre_petales]: vues/parametres-propulsion.md#corolle.nombre_petales
[corolle.rayon_interieur]: vues/parametres-propulsion.md#corolle.rayon_interieur
[corolle.rotation]: vues/parametres-propulsion.md#corolle.rotation
[corolle.structure]: vues/parametres-propulsion.md#corolle.structure
[corolle.surface]: vues/parametres-propulsion.md#corolle.surface
[corolle.temperature]: vues/parametres-propulsion.md#corolle.temperature
[corps.longueur_col]: vues/parametres-geometrie.md#corps.longueur_col
[corps.moment_inertie]: vues/parametres-geometrie.md#corps.moment_inertie
[cs-17994-018]: vues/references-astronautique.md#cs-17994-018
[cs-18084-004]: vues/references-astronautique.md#cs-18084-004
[cs-46026-016]: vues/references-astronautique.md#cs-46026-016
[cs-6669-063]: vues/references-astronautique.md#cs-6669-063
[cs-6694-003]: vues/references-astronautique.md#cs-6694-003
[cs-86270-007]: vues/references-astronautique.md#cs-86270-007
[fs-1445172-005]: vues/references-futura-2007.md#fs-1445172-005
[fs-1445172-006]: vues/references-futura-2007.md#fs-1445172-006
[fs-1608811-004]: vues/references-futura-2008.md#fs-1608811-004
[fs-1608811-011]: vues/references-futura-2008.md#fs-1608811-011
[fs-1608811-017]: vues/references-futura-2008.md#fs-1608811-017
[fs-1608811-018]: vues/references-futura-2008.md#fs-1608811-018
[fs-1608811-019]: vues/references-futura-2008.md#fs-1608811-019
[fs-1608811-025]: vues/references-futura-2008.md#fs-1608811-025
[fs-1608811-026]: vues/references-futura-2008.md#fs-1608811-026
[fs-1608811-028]: vues/references-futura-2008.md#fs-1608811-028
[fs-333904-018]: vues/references-futura-2005.md#fs-333904-018
[fs-333904-019]: vues/references-futura-2005.md#fs-333904-019
[fs-3737252-039]: vues/references-futura-2011.md#fs-3737252-039
[fs-3737252-060]: vues/references-futura-2011.md#fs-3737252-060
[fs-3737252-061]: vues/references-futura-2011.md#fs-3737252-061
[fs-3737252-062]: vues/references-futura-2011.md#fs-3737252-062
[fs-3927662-001]: vues/references-futura-2012.md#fs-3927662-001
[fs-3927662-007]: vues/references-futura-2012.md#fs-3927662-007
[fs-3930704-001]: vues/references-futura-2012.md#fs-3930704-001
[fs-3930704-004]: vues/references-futura-2012.md#fs-3930704-004
[fs-3930704-005]: vues/references-futura-2012.md#fs-3930704-005
[fs-3930704-006]: vues/references-futura-2012.md#fs-3930704-006
[fs-3930704-008]: vues/references-futura-2012.md#fs-3930704-008
[fs-3934122-002]: vues/references-futura-2012.md#fs-3934122-002
[fs-3934122-003]: vues/references-futura-2012.md#fs-3934122-003
[fs-3934122-005]: vues/references-futura-2012.md#fs-3934122-005
[fs-3934122-007]: vues/references-futura-2012.md#fs-3934122-007
[fs-415137-034]: vues/references-futura-2005.md#fs-415137-034
[fs-416567-003]: vues/references-futura-2005.md#fs-416567-003
[fs-416567-005]: vues/references-futura-2005.md#fs-416567-005
[fs-416567-006]: vues/references-futura-2005.md#fs-416567-006
[fs-422654-019]: vues/references-futura-2005.md#fs-422654-019
[fs-422654-030]: vues/references-futura-2005.md#fs-422654-030
[fs-4477172-020]: vues/references-futura-2013.md#fs-4477172-020
[fs-4536149-014]: vues/references-futura-2013.md#fs-4536149-014
[fs-4537064-018]: vues/references-futura-2013.md#fs-4537064-018
[fs-4537064-019]: vues/references-futura-2013.md#fs-4537064-019
[fs-4537064-032]: vues/references-futura-2013.md#fs-4537064-032
[fs-4537064-048]: vues/references-futura-2013.md#fs-4537064-048
[fs-4537064-049]: vues/references-futura-2013.md#fs-4537064-049
[fs-4537064-050]: vues/references-futura-2013.md#fs-4537064-050
[fs-4537064-051]: vues/references-futura-2013.md#fs-4537064-051
[fs-4595042-005]: vues/references-futura-2013.md#fs-4595042-005
[fs-4595042-006]: vues/references-futura-2013.md#fs-4595042-006
[fs-4595042-007]: vues/references-futura-2013.md#fs-4595042-007
[fs-4595042-045]: vues/references-futura-2013.md#fs-4595042-045
[fs-4595042-051]: vues/references-futura-2013.md#fs-4595042-051
[fs-4595042-053]: vues/references-futura-2013.md#fs-4595042-053
[fs-4595042-059]: vues/references-futura-2013.md#fs-4595042-059
[fs-4595086-001]: vues/references-futura-2013.md#fs-4595086-001
[fs-4595086-002]: vues/references-futura-2013.md#fs-4595086-002
[fs-4595086-020]: vues/references-futura-2013.md#fs-4595086-020
[fs-4595978-002]: vues/references-futura-2013.md#fs-4595978-002
[fs-4595978-005]: vues/references-futura-2013.md#fs-4595978-005
[fs-4595978-008]: vues/references-futura-2013.md#fs-4595978-008
[fs-4595978-009]: vues/references-futura-2013.md#fs-4595978-009
[fs-4595978-010]: vues/references-futura-2013.md#fs-4595978-010
[fs-4597112-002]: vues/references-futura-2013.md#fs-4597112-002
[fs-4598135-002]: vues/references-futura-2013.md#fs-4598135-002
[fs-4598135-004]: vues/references-futura-2013.md#fs-4598135-004
[fs-4598135-042]: vues/references-futura-2013.md#fs-4598135-042
[fs-4598135-043]: vues/references-futura-2013.md#fs-4598135-043
[fs-4598135-055]: vues/references-futura-2013.md#fs-4598135-055
[fs-4598135-056]: vues/references-futura-2013.md#fs-4598135-056
[fs-5744621-021]: vues/references-futura-2016.md#fs-5744621-021
[fs-5744621-022]: vues/references-futura-2016.md#fs-5744621-022
[fs-5744621-031]: vues/references-futura-2016.md#fs-5744621-031
[fs-5744621-045]: vues/references-futura-2016.md#fs-5744621-045
[fs-667296-002]: vues/references-futura-2006.md#fs-667296-002
[fs-667296-003]: vues/references-futura-2006.md#fs-667296-003
[fs-670746-010]: vues/references-futura-2006.md#fs-670746-010
[fs-707165-005]: vues/references-futura-2006.md#fs-707165-005
[fusion.neutrons_acceleration]: vues/parametres-carburant.md#fusion.neutrons_acceleration
[fusion.reaction_acceleration]: vues/parametres-carburant.md#fusion.reaction_acceleration
[geometrie-l03]: vues/lacunes.md#geometrie-l03
[mat.angle_poutres]: vues/parametres-propulsion.md#mat.angle_poutres
[mat.colliers]: vues/parametres-propulsion.md#mat.colliers
[mat.debattement]: vues/parametres-propulsion.md#mat.debattement
[mat.diametre_interieur_poutre]: vues/parametres-propulsion.md#mat.diametre_interieur_poutre
[mat.diametre_poutre]: vues/parametres-propulsion.md#mat.diametre_poutre
[mat.epaisseur_paroi_poutre]: vues/parametres-propulsion.md#mat.epaisseur_paroi_poutre
[mat.forme]: vues/parametres-propulsion.md#mat.forme
[mat.longueur_fuseau]: vues/parametres-propulsion.md#mat.longueur_fuseau
[mat.masse]: vues/parametres-propulsion.md#mat.masse
[mat.materiau]: vues/parametres-propulsion.md#mat.materiau
[mat.nombre_colliers]: vues/parametres-propulsion.md#mat.nombre_colliers
[mat.nombre_poutres]: vues/parametres-propulsion.md#mat.nombre_poutres
[mat.poussee_par_poutre]: vues/parametres-propulsion.md#mat.poussee_par_poutre
[mat.rayon_bouts]: vues/parametres-propulsion.md#mat.rayon_bouts
[mat.rayon_renflement]: vues/parametres-propulsion.md#mat.rayon_renflement
[mat.resistance_poutre]: vues/parametres-propulsion.md#mat.resistance_poutre
[mat.rotation]: vues/parametres-propulsion.md#mat.rotation
[mat.travail]: vues/parametres-propulsion.md#mat.travail
[mission-q06]: vues/questions.md#mission-q06
[mission-q07]: vues/questions.md#mission-q07
[moteur.direction_jet]: vues/parametres-propulsion.md#moteur.direction_jet
[moteur.largeur_alveole]: vues/parametres-propulsion.md#moteur.largeur_alveole
[moteur.nombre]: vues/parametres-propulsion.md#moteur.nombre
[moteur.nombre_par_hexagone]: vues/parametres-propulsion.md#moteur.nombre_par_hexagone
[moteur.ouverture]: vues/parametres-propulsion.md#moteur.ouverture
[moyeu.longueur]: vues/parametres-geometrie.md#moyeu.longueur
[palier.champ]: vues/parametres-propulsion.md#palier.champ
[palier.champ_necessaire]: vues/parametres-propulsion.md#palier.champ_necessaire
[palier.diametre]: vues/parametres-propulsion.md#palier.diametre
[palier.diametre_bagues]: vues/parametres-propulsion.md#palier.diametre_bagues
[palier.ecart_bagues]: vues/parametres-propulsion.md#palier.ecart_bagues
[palier.emplacement]: vues/parametres-propulsion.md#palier.emplacement
[palier.jeux]: vues/parametres-propulsion.md#palier.jeux
[palier.niveaux_securite]: vues/parametres-propulsion.md#palier.niveaux_securite
[palier.nombre_disques]: vues/parametres-propulsion.md#palier.nombre_disques
[palier.principe]: vues/parametres-propulsion.md#palier.principe
[palier.segments]: vues/parametres-propulsion.md#palier.segments
[pdf-t43183187-01-063]: vues/references-pdf.md#pdf-t43183187-01-063
[pdf-t43183187-01-244]: vues/references-pdf.md#pdf-t43183187-01-244
[pdf-t43183187-01-247]: vues/references-pdf.md#pdf-t43183187-01-247
[petale.decalage_angulaire]: vues/parametres-propulsion.md#petale.decalage_angulaire
[petale.epaisseur]: vues/parametres-propulsion.md#petale.epaisseur
[petale.forme]: vues/parametres-propulsion.md#petale.forme
[petale.grand_cote]: vues/parametres-propulsion.md#petale.grand_cote
[petale.intervalle_exterieur]: vues/parametres-propulsion.md#petale.intervalle_exterieur
[petale.intervalle_interieur]: vues/parametres-propulsion.md#petale.intervalle_interieur
[petale.largeur_hexagone]: vues/parametres-propulsion.md#petale.largeur_hexagone
[petale.longueur]: vues/parametres-propulsion.md#petale.longueur
[petale.nombre_hexagones]: vues/parametres-propulsion.md#petale.nombre_hexagones
[petale.petit_cote]: vues/parametres-propulsion.md#petale.petit_cote
[petale.surface]: vues/parametres-propulsion.md#petale.surface
[propulsion-c07]: vues/contradictions-propulsion.md#propulsion-c07
[propulsion-c08]: vues/contradictions-propulsion.md#propulsion-c08
[propulsion-c09]: vues/contradictions-propulsion.md#propulsion-c09
[propulsion-c10]: vues/contradictions-propulsion.md#propulsion-c10
[propulsion-c11]: vues/contradictions-propulsion.md#propulsion-c11
[propulsion-c12]: vues/contradictions-propulsion.md#propulsion-c12
[propulsion-c13]: vues/contradictions-propulsion.md#propulsion-c13
[propulsion-c14]: vues/contradictions-propulsion.md#propulsion-c14
[propulsion-c15]: vues/contradictions-propulsion.md#propulsion-c15
[propulsion-c16]: vues/contradictions-propulsion.md#propulsion-c16
[propulsion-c17]: vues/contradictions-propulsion.md#propulsion-c17
[propulsion-l01]: vues/lacunes.md#propulsion-l01
[propulsion-l02]: vues/lacunes.md#propulsion-l02
[propulsion-l04]: vues/lacunes.md#propulsion-l04
[propulsion-l06]: vues/lacunes.md#propulsion-l06
[propulsion-q06]: vues/questions.md#propulsion-q06
[propulsion-q07]: vues/questions.md#propulsion-q07
[propulsion-q08]: vues/questions.md#propulsion-q08
[propulsion-q09]: vues/questions.md#propulsion-q09
[propulsion-q10]: vues/questions.md#propulsion-q10
[propulsion-q11]: vues/questions.md#propulsion-q11
[proxima.duree_b]: vues/parametres-mission.md#proxima.duree_b
[redondance.exemplaires]: vues/parametres-protection.md#redondance.exemplaires
[redondance.roles]: vues/parametres-protection.md#redondance.roles
[sn-arche-de-gilgamesh-013]: vues/references-pages.md#sn-arche-de-gilgamesh-013
[sn-arche-de-gilgamesh-015]: vues/references-pages.md#sn-arche-de-gilgamesh-015
[sn-arche-de-gilgamesh-016]: vues/references-pages.md#sn-arche-de-gilgamesh-016
[sn-arche-de-gilgamesh-023]: vues/references-pages.md#sn-arche-de-gilgamesh-023
[sn-arche-interstellaire-article-192]: vues/references-pages.md#sn-arche-interstellaire-article-192
[sn-arche-interstellaire-article-193]: vues/references-pages.md#sn-arche-interstellaire-article-193
[sn-arche-interstellaire-article-196]: vues/references-pages.md#sn-arche-interstellaire-article-196
[sn-arche-interstellaire-article-203]: vues/references-pages.md#sn-arche-interstellaire-article-203
[sn-arche-interstellaire-article-209]: vues/references-pages.md#sn-arche-interstellaire-article-209
[sn-arche-interstellaire-article-212]: vues/references-pages.md#sn-arche-interstellaire-article-212
[sn-arche-interstellaire-article-213]: vues/references-pages.md#sn-arche-interstellaire-article-213
[sn-arche-interstellaire-article-218]: vues/references-pages.md#sn-arche-interstellaire-article-218
[sn-arche-interstellaire-article-236]: vues/references-pages.md#sn-arche-interstellaire-article-236
[sn-arche-interstellaire-article-262]: vues/references-pages.md#sn-arche-interstellaire-article-262
[sn-arche-interstellaire-article-266]: vues/references-pages.md#sn-arche-interstellaire-article-266
[sn-arche-interstellaire-article-272]: vues/references-pages.md#sn-arche-interstellaire-article-272
[sp-1173-002]: vues/references-strangepaths.md#sp-1173-002
[sp-1173-006]: vues/references-strangepaths.md#sp-1173-006
[sp-1173-020]: vues/references-strangepaths.md#sp-1173-020
[sp-1173-021]: vues/references-strangepaths.md#sp-1173-021
[sp-1173-022]: vues/references-strangepaths.md#sp-1173-022
[sp-1173-023]: vues/references-strangepaths.md#sp-1173-023
[sp-1173-024]: vues/references-strangepaths.md#sp-1173-024
[sp-1173-026]: vues/references-strangepaths.md#sp-1173-026
[sp-1173-027]: vues/references-strangepaths.md#sp-1173-027
[sp-290-001]: vues/references-strangepaths.md#sp-290-001
[sp-290-003]: vues/references-strangepaths.md#sp-290-003
[sp-290-005]: vues/references-strangepaths.md#sp-290-005
[sp-290-006]: vues/references-strangepaths.md#sp-290-006
[sp-686-006]: vues/references-strangepaths.md#sp-686-006
[sp-686-018]: vues/references-strangepaths.md#sp-686-018
[sp-690-009]: vues/references-strangepaths.md#sp-690-009
[sp-690-010]: vues/references-strangepaths.md#sp-690-010
[sp-690-012]: vues/references-strangepaths.md#sp-690-012
[sp-690-017]: vues/references-strangepaths.md#sp-690-017
[sp-690-019]: vues/references-strangepaths.md#sp-690-019
[sp-690-020]: vues/references-strangepaths.md#sp-690-020
[sp-692-007]: vues/references-strangepaths.md#sp-692-007
[sp-692-008]: vues/references-strangepaths.md#sp-692-008
[sp-692-011]: vues/references-strangepaths.md#sp-692-011
[sp-692-015]: vues/references-strangepaths.md#sp-692-015
[sp-692-016]: vues/references-strangepaths.md#sp-692-016
[sp-692-023]: vues/references-strangepaths.md#sp-692-023
[sp-692-024]: vues/references-strangepaths.md#sp-692-024
[sp-692-026]: vues/references-strangepaths.md#sp-692-026
[sp-692-027]: vues/references-strangepaths.md#sp-692-027
[sp-692-028]: vues/references-strangepaths.md#sp-692-028
[sp-692-030]: vues/references-strangepaths.md#sp-692-030
[sp-692-031]: vues/references-strangepaths.md#sp-692-031
[sp-692-032]: vues/references-strangepaths.md#sp-692-032
[sp-694-001]: vues/references-strangepaths.md#sp-694-001
[sp-694-007]: vues/references-strangepaths.md#sp-694-007
[sp-694-008]: vues/references-strangepaths.md#sp-694-008
[sp-694-012]: vues/references-strangepaths.md#sp-694-012
[sp-867-017]: vues/references-strangepaths.md#sp-867-017
[sp-867-033]: vues/references-strangepaths.md#sp-867-033
[sp-950-021]: vues/references-strangepaths.md#sp-950-021
[sp-article-fr-185]: vues/references-pages.md#sp-article-fr-185
[sp-article-fr-188]: vues/references-pages.md#sp-article-fr-188
[sp-article-fr-189]: vues/references-pages.md#sp-article-fr-189
[sp-article-fr-191]: vues/references-pages.md#sp-article-fr-191
[sp-ce13547-006]: vues/references-strangepaths.md#sp-ce13547-006
[t10738455-002]: vues/references-hfr-2007.md#t10738455-002
[t10738455-003]: vues/references-hfr-2007.md#t10738455-003
[t10738455-006]: vues/references-hfr-2007.md#t10738455-006
[t14212311-007]: vues/references-hfr-2008.md#t14212311-007
[t14640506-004]: vues/references-hfr-2008.md#t14640506-004
[t14640506-024]: vues/references-hfr-2008.md#t14640506-024
[t14646181-004]: vues/references-hfr-2008.md#t14646181-004
[t14646181-019]: vues/references-hfr-2008.md#t14646181-019
[t16839090-005]: vues/references-hfr-2008.md#t16839090-005
[t16839090-008]: vues/references-hfr-2008.md#t16839090-008
[t17527282-055]: vues/references-hfr-2009.md#t17527282-055
[t17527282-056]: vues/references-hfr-2009.md#t17527282-056
[t17860802-030]: vues/references-hfr-2009.md#t17860802-030
[t27342949-029]: vues/references-hfr-2011.md#t27342949-029
[t30532391-031]: vues/references-hfr-2012.md#t30532391-031
[t30532391-038]: vues/references-hfr-2012.md#t30532391-038
[t30532391-061]: vues/references-hfr-2012.md#t30532391-061
[t30532391-062]: vues/references-hfr-2012.md#t30532391-062
[t30532391-065]: vues/references-hfr-2012.md#t30532391-065
[t30532391-066]: vues/references-hfr-2012.md#t30532391-066
[t30532391-067]: vues/references-hfr-2012.md#t30532391-067
[t30532391-069]: vues/references-hfr-2012.md#t30532391-069
[t30532391-070]: vues/references-hfr-2012.md#t30532391-070
[t30547516-031]: vues/references-hfr-2012.md#t30547516-031
[t30547516-032]: vues/references-hfr-2012.md#t30547516-032
[t30547516-034]: vues/references-hfr-2012.md#t30547516-034
[t30547516-035]: vues/references-hfr-2012.md#t30547516-035
[t30547516-056]: vues/references-hfr-2012.md#t30547516-056
[t31322528-009]: vues/references-hfr-2012.md#t31322528-009
[t31322528-012]: vues/references-hfr-2012.md#t31322528-012
[t33552735-004]: vues/references-hfr-2013.md#t33552735-004
[t33552735-006]: vues/references-hfr-2013.md#t33552735-006
[t33552735-011]: vues/references-hfr-2013.md#t33552735-011
[t33552735-015]: vues/references-hfr-2013.md#t33552735-015
[t33552735-018]: vues/references-hfr-2013.md#t33552735-018
[t33552735-019]: vues/references-hfr-2013.md#t33552735-019
[t33552735-024]: vues/references-hfr-2013.md#t33552735-024
[t33552735-027]: vues/references-hfr-2013.md#t33552735-027
[t33552735-030]: vues/references-hfr-2013.md#t33552735-030
[t33552735-033]: vues/references-hfr-2013.md#t33552735-033
[t33552735-037]: vues/references-hfr-2013.md#t33552735-037
[t33552735-038]: vues/references-hfr-2013.md#t33552735-038
[t33552735-039]: vues/references-hfr-2013.md#t33552735-039
[t33552735-041]: vues/references-hfr-2013.md#t33552735-041
[t33552735-042]: vues/references-hfr-2013.md#t33552735-042
[t33552735-046]: vues/references-hfr-2013.md#t33552735-046
[t33552735-048]: vues/references-hfr-2013.md#t33552735-048
[t33552735-049]: vues/references-hfr-2013.md#t33552735-049
[t33552735-050]: vues/references-hfr-2013.md#t33552735-050
[t33552735-052]: vues/references-hfr-2013.md#t33552735-052
[t33552735-053]: vues/references-hfr-2013.md#t33552735-053
[t33552735-054]: vues/references-hfr-2013.md#t33552735-054
[t33552735-056]: vues/references-hfr-2013.md#t33552735-056
[t33552735-057]: vues/references-hfr-2013.md#t33552735-057
[t33552735-058]: vues/references-hfr-2013.md#t33552735-058
[t33552735-060]: vues/references-hfr-2013.md#t33552735-060
[t33552735-061]: vues/references-hfr-2013.md#t33552735-061
[t33552735-062]: vues/references-hfr-2013.md#t33552735-062
[t33552735-063]: vues/references-hfr-2013.md#t33552735-063
[t33552735-064]: vues/references-hfr-2013.md#t33552735-064
[t33779529-003]: vues/references-hfr-2013.md#t33779529-003
[t37327240-004]: vues/references-hfr-2014.md#t37327240-004
[t37327240-006]: vues/references-hfr-2014.md#t37327240-006
[t37327240-022]: vues/references-hfr-2014.md#t37327240-022
[t37815228-001]: vues/references-hfr-2014.md#t37815228-001
[t38355496-012]: vues/references-hfr-2014.md#t38355496-012
[t43293132-019]: vues/references-hfr-2015.md#t43293132-019
[t49830828-001]: vues/references-hfr-2017.md#t49830828-001
[t49830828-005]: vues/references-hfr-2017.md#t49830828-005
[t49830828-006]: vues/references-hfr-2017.md#t49830828-006
[t49830828-007]: vues/references-hfr-2017.md#t49830828-007
[t49830828-008]: vues/references-hfr-2017.md#t49830828-008
[t49830828-011]: vues/references-hfr-2017.md#t49830828-011
[t49830828-012]: vues/references-hfr-2017.md#t49830828-012
[t49830828-013]: vues/references-hfr-2017.md#t49830828-013
[t49830828-014]: vues/references-hfr-2017.md#t49830828-014
[t49830828-015]: vues/references-hfr-2017.md#t49830828-015
[t49830828-016]: vues/references-hfr-2017.md#t49830828-016
[t53432851-034]: vues/references-hfr-2018.md#t53432851-034
[t55774363-049]: vues/references-hfr-2019.md#t55774363-049
[t55774363-050]: vues/references-hfr-2019.md#t55774363-050
[t55774363-055]: vues/references-hfr-2019.md#t55774363-055
[t55913254-006]: vues/references-hfr-2019.md#t55913254-006
[t58053251-071]: vues/references-hfr-2019.md#t58053251-071
[t58053251-072]: vues/references-hfr-2019.md#t58053251-072
[t58053251-073]: vues/references-hfr-2019.md#t58053251-073
[t58053251-074]: vues/references-hfr-2019.md#t58053251-074
[t58377840-003]: vues/references-hfr-2019.md#t58377840-003
[t58377840-004]: vues/references-hfr-2019.md#t58377840-004
[t58377840-007]: vues/references-hfr-2019.md#t58377840-007
[t74653641-078]: vues/references-hfr-2026.md#t74653641-078
[t7640805-121]: vues/references-hfr-2006.md#t7640805-121
[t7640805-122]: vues/references-hfr-2006.md#t7640805-122
[t7643861-038]: vues/references-hfr-2006.md#t7643861-038
[t7643861-039]: vues/references-hfr-2006.md#t7643861-039
[t8531967-007]: vues/references-hfr-2006.md#t8531967-007
[t8531967-011]: vues/references-hfr-2006.md#t8531967-011
[t8531967-012]: vues/references-hfr-2006.md#t8531967-012
[t8585114-003]: vues/references-hfr-2006.md#t8585114-003
[t8585114-004]: vues/references-hfr-2006.md#t8585114-004
[t8718923-006]: vues/references-hfr-2006.md#t8718923-006
[t8794933-002]: vues/references-hfr-2006.md#t8794933-002
[t8794933-003]: vues/references-hfr-2006.md#t8794933-003
[t8814303-001]: vues/references-hfr-2006.md#t8814303-001
[t8818961-010]: vues/references-hfr-2006.md#t8818961-010
[t8818961-012]: vues/references-hfr-2006.md#t8818961-012
[t8818961-014]: vues/references-hfr-2006.md#t8818961-014
[t8818961-020]: vues/references-hfr-2006.md#t8818961-020
[t8822751-001]: vues/references-hfr-2006.md#t8822751-001
[t8822751-004]: vues/references-hfr-2006.md#t8822751-004
[vol_libre.duree]: vues/parametres-mission.md#vol_libre.duree
