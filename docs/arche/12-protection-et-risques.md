# 12 — Protection et risques

L'arche est protégée de trois côtés par de la matière. À l'avant, le bouclier de glace qui sert aussi de carburant encaisse les chocs. À l'arrière, un bouclier d'eau borée arrête les neutrons des moteurs. Tout autour, la paroi vivante et l'océan arrêtent le rayonnement cosmique.

Entre les étoiles, l'espace est presque parfaitement vide, et une collision est très improbable. L'auteur conçoit pourtant l'arche comme si un corps de n'importe quelle taille pouvait croiser sa route [S [fs-4537064-015]]. Des sondes et un radar guettent les obstacles ; l'arche peut les détruire ou s'écarter.

Un point faible demeure, que l'auteur reconnaît : pendant le freinage, rien ne protège plus l'avant [S [t74556255-011]].

À bord, tout système vital existe en quatre exemplaires [S [redondance.exemplaires]]. Un trou de 10 m dans la coque laisse le temps de réagir : il faudrait trois jours pour perdre 1 % de l'air [S [breche.duree_centieme]]. Et si le corps de l'arche était perdu, toute la population se réfugierait dans le Moyeu, qui peut partir seul [S [repli.lieu]].

Plusieurs calculs de l'auteur ont été refaits ici, parce qu'ils datent d'une arche plus rapide, ne tombent pas juste ou dépendent d'une hypothèse qu'il ne donne pas. Ils sont réunis [à la fin](#calculs-de-lauteur-à-relire).

## Le bouclier d'eau

### Pourquoi il en faut un

Les moteurs de l'arche fusionnent du deutérium, ce qui libère des neutrons. Ces particules sans charge traversent les champs magnétiques. Avec les rayons gamma, elles rendent les métaux radioactifs et fragilisent les structures dans la masse [S [fs-489456-039], [sn-arche-interstellaire-article-101]]. Sans précaution, elles détruiraient la structure [S [t74653641-005]].

La règle générale est de garder dehors tout ce qui relève de la haute énergie [S [t8719593-020]]. Il reste à arrêter ce que la corolle envoie vers l'arche. C'est le rôle du bouclier d'eau, placé entre les deux [S [t49830828-017]]. Il arrête les neutrons et le rayonnement gamma [S [bouclier_eau.role]]. En 2012, l'auteur prévenait que la moindre faiblesse du « bouclier thermique » pouvait être meurtrière pendant l'accélération [S [t30533724-007]]. Il visait l'ensemble des écrans contre les moteurs, dont le bouclier d'eau n'est qu'une partie [S [t30533724-008]], et des moteurs de 4 EW, quatre cents fois plus puissants que les 10 PW actuels [S [t30533724-006], [moteur.puissance]].

Le travail se fait en deux temps. La boule de neige qui entoure chaque charge de deutérium ralentit d'abord les neutrons (voir [Propulsion](08-propulsion.md)). Le bouclier capture ensuite les neutrons ralentis [S [t74653641-016]].

### Sa forme

Le bouclier d'eau est le « double cône gris » que l'on voit de part et d'autre de la corolle sur les plans [S [bouclier_eau.definition]]. Le projet donne un nom à chaque partie.

- **La jupe** part du bord arrière du corps et s'évase vers la corolle, à 60° de l'axe [S [bouclier_eau.inclinaison_jupe], [bouclier_eau.sens_jupe]]. Elle entoure la base des pétales et protège les flancs du corps. Son bord s'arrête sur la limite du cône d'ombre, à 7230 m de l'axe [D [arche.rayon_bord_jupe]]. Il dépasse nettement le corps, mais reste plus bas que le bout des pétales [S [t74653641-108]].
- **Le cône arrière** part du même bord et se resserre vers la poupe, sous les pétales [S [t74653641-109]]. Sa pente est de 30° [D [bouclier_eau.inclinaison_cone]] et son petit bout a 1000 m de rayon [D [arche.rayon_cone_arriere]]. Il protège la face arrière du corps.

![Le bouclier d'eau entre la corolle et le corps](schemas/bouclier_eau.svg)

*Schéma du projet, tracé depuis les paramètres. Moitié de coupe, au-dessus de l'axe ; l'avant est à droite. La jupe et le cône arrière, en gris, partent du même bord que les pétales. Leur épaisseur est grossie pour être visible.*

| Grandeur | Jupe | Cône arrière | Ensemble |
|---|---|---|---|
| Surface | 99 km² [D [bouclier_eau.surface_jupe]] | 152 km² [D [bouclier_eau.surface_cone]] | 251 km² [D [bouclier_eau.surface]] |
| Angle avec l'axe | 60° [S [bouclier_eau.inclinaison_jupe]] | 30° [D [bouclier_eau.inclinaison_cone]] | |
| Angle avec les pétales | 30° [D [bouclier_eau.angle_jupe_corolle]] | 60°, somme des deux pentes de 30° [D [bouclier_eau.inclinaison_cone], [t55774363-048]] | |

Les positions le long de l'axe sont dans [Géométrie et rotation](02-geometrie-et-rotation.md).

C'est un objet continu et plat, au sens où il est très mince pour sa taille [S [t58377840-005]]. Il ne tourne pas avec le corps [S [bouclier_eau.rotation]]. Il reste toujours entre la corolle et le corps : à la poupe pendant l'accélération et le vol libre, à la proue pendant le freinage [S [bouclier_eau.position_phases]]. Les haubans intérieurs de la corolle le traversent.

Jusqu'en 2015, les plans montraient aussi un disque plein contre la face arrière du corps [S [t42071033-071]]. Il n'apparaît plus nettement ensuite, et le cône suffit : une ligne droite ne peut pas aller d'un pétale à la face arrière sans le traverser. Le projet ne dessine donc pas de disque, mais la question reste posée à l'auteur [E [protection-q03]]. Le petit bout du cône, par où passe le mât, reste ouvert. Il est en arrière du bord des pétales et ne voit que le jet [E [protection-l06]].

### L'eau et le bore

L'eau s'impose par la taille de l'ouvrage. Un simple film ne suffit pas : il faut une épaisseur de noyaux légers, qui freinent les neutrons, et de noyaux absorbants [S [cs-112268-011]]. Or le bouclier ne sert que pendant les phases propulsées [S [cs-112268-026]].

L'eau est chargée de bore 10, un isotope du bore très avide de neutrons lents [S [bouclier_eau.composition]]. Une épaisseur de 50 cm à 1 m suffit, d'après l'auteur, à protéger presque totalement l'arche [S [bouclier_eau.epaisseur]]. Il s'appuie sur une solution contenant environ 4 % d'acide borique, où un neutron ralenti parcourt moins de 1 à 2 cm avant d'être capturé [S [t74653641-019], [t74653641-020]]. Rapportée à la surface, cette épaisseur représente de 0,13 à 0,25 Gt d'eau [D [bouclier_eau.masse_eau]].

**Où mettre tout ce bore ?** Chaque neutron capturé détruit un atome de bore 10, et l'auteur suppose la capture parfaite [S [t74653641-031]]. Pour toute l'accélération, il en faut 2,9 Gt [S [bouclier_eau.masse_bore_10]], soit plus de dix fois la masse de l'eau. Or, à 4 % d'acide borique, le bouclier tel que le projet le mesure n'en contiendrait que 0,0018 Gt à la fois. Il faudrait le recharger environ 1700 fois en 670 ans [D [protection-c02]]. Les borohydrures, que l'auteur cite aussi, en porteraient davantage [S [t74653641-019]]. L'auteur ne dit ni où est la réserve, ni comment l'eau est renouvelée ([question protection-q01](vues/questions.md#protection-q01)). Il espérait d'ailleurs se passer de bore 10 [S [t74653641-036], [t74653641-037]]. Son idée d'en tirer le carburant du freinage est exposée dans [Masses et carburant](10-masses-et-carburant.md).

**Que faire de la chaleur ?** Le bouclier doit aussi recueillir la chaleur restante, dont on ferait de l'électricité [S [t74653641-023], [t74653641-024]]. Chaque capture par le bore 10 libère 2,8 MeV [S [cs-112268-065]]. Si tous les neutrons de l'accélération finissaient dans le bouclier, il recevrait 3,6 PW, soit 14 MW par mètre carré : un mètre d'eau y bouillirait en moins d'une minute [D [protection-q02]]. L'auteur jugeait déjà ce refroidissement problématique en 2009 [S [sp-1301-005]]. En 2008, il espérait une eau maintenue sous son point d'ébullition par un écran, faute de quoi il faudrait la mettre sous pression [S [cs-112268-055], [cs-112268-056]].

### L'enveloppe

L'eau est tenue entre des parois solides, dont l'épaisseur dépend de l'effort à supporter et des neutrons à absorber [S [cs-112268-053], [cs-112268-054]]. Le graphite est sans doute le meilleur candidat : léger, stable, abondant [S [bouclier_eau.paroi_solide]]. L'auteur a d'abord pensé au bore 10 lui-même, puis à des matériaux où la réaction du neutron absorbe de l'énergie au lieu d'en dégager, comme l'aluminium [S [cs-112268-061], [cs-112268-067], [cs-112268-069]].

Rien n'est dit du cloisonnement, des attaches ni de la tuyauterie. Pour la représentation, le projet retient une coque lisse, gris graphite, d'un mètre d'épaisseur, portée par la câblerie de la corolle [E [protection-l01]].

En 2008, l'auteur prévoyait de reverser l'eau du bouclier dans l'océan après chaque période propulsive [S [bouclier_eau.devenir_eau]]. L'idée précède l'eau borée, et ses schémas de 2026 montrent encore le bouclier en vol libre.

## Le cône d'ombre

La corolle allumée envoie vers l'avant une chaleur énorme. Le corps et la glace doivent rester dans l'ombre, sous peine de brûler ou de s'évaporer [S [t42071033-013]]. Une droite inclinée de 11° sur l'axe limite cette ombre, et tout le vaisseau tient dessous [S [arche.angle_cone_ombre], [t42071033-078]]. Le corps, tiède, fait à son tour écran entre les moteurs et la glace, sauf au freinage [S [t14646181-003]].

En arrière de l'arche s'étend une autre zone interdite : celle du plasma éjecté par les moteurs, très agressif [S [sp-290-002]].

Le [document sur la géométrie](02-geometrie-et-rotation.md#la-ligne-qui-fixe-la-silhouette) montre comment cette ligne fixe la silhouette de l'arche.

## Le rayonnement cosmique

Entre les étoiles, des particules très rapides traversent l'espace en permanence. L'auteur y voit la seule agression notable du vide interstellaire, et rappelle que 10 m d'eau l'arrêtent [S [t17762258-002]]. C'est aussi ce que vaut l'atmosphère de la Terre. Se protéger de ce rayonnement fixe l'épaisseur minimale de l'habitacle [S [fs-705983-012]].

| Direction | Écran | Masse traversée |
|---|---|---|
| Vers le sol, à travers le cylindre | 50 m de paroi [S [paroi_perimetrique.epaisseur]] et 25 m d'océan [S [ocean.profondeur]] | 65 t/m² [D [rayonnement.ecran_radial]] |
| À travers un fond | deux épaisseurs de torons de 8 m [S [paroi_radiale.nombre_epaisseurs], [paroi_radiale.epaisseur_unitaire]] | 13 t/m² [D [rayonnement.ecran_fonds]] |
| Vers l'avant, au départ | plusieurs kilomètres de glace [S [fs-5752025-004]] | jusqu'à 7600 t/m², pour 8200 m de glace [D [bouclier_carburant.longueur], [bouclier_carburant.masse_volumique]] |
| Vers l'avant, en vol libre | environ 240 m de glace [D [bouclier_carburant.epaisseur_vol_libre]] | 220 t/m² [D [rayonnement.ecran_avant_vol_libre]] |
| Autour du Moyeu, s'il part seul | 10 m d'eau [S [chemise_eau.epaisseur]] | 10 t/m² [D [rayonnement.ecran_moyeu]] |
| Sur Terre, pour comparer | l'atmosphère | environ 10 t/m² [D [rayonnement.ecran_radial]] |

Les habitants sont donc mieux protégés que sur Terre [S [t17487022-007], [fs-3596452-004]]. La dose annuelle serait de 1 à 5 mSv, comme au niveau de la mer [S [rayonnement.dose]]. En 2022, l'auteur la voit même plus faible qu'à la surface de la Terre [S [t66225992-005]]. Ce sont des estimations : il ne publie pas de calcul. La sortie de l'héliosphère, la zone que protège le Soleil, resterait sans conséquence à bord [S [fs-3596739-004]].

**Les fonds sont le côté mince.** Ils arrêtent cinq fois moins de rayonnement que le sol : 13 t/m² contre 65, à peine plus que l'atmosphère terrestre [D [rayonnement.ecran_fonds], [rayonnement.ecran_radial]]. La glace couvre le fond avant jusqu'à la fin du vol libre, mais elle passe en poupe pour le freinage [S [bouclier_carburant.position_freinage]]. C'est un calcul du projet ; l'auteur ne chiffre pas les fonds à part [E [protection-q08]].

L'eau protège aussi bien liquide que gelée, puisque seule compte la masse des noyaux rencontrés [S [fs-5752025-005]]. Les rayons cosmiques n'entrent que d'un mètre environ dans la paroi, et les ultraviolets d'un demi-centimètre [S [t7651479-003], [t7651479-002]]. L'eau qui circule juste sous l'épiderme forme une première ligne, mince mais importante, que l'auteur compare à l'atmosphère terrestre [S [cs-40134-052], [t7651479-005]]. La paroi entière arrêterait totalement des particules de 10 à 100 GeV [S [fs-3596739-003]].

**Pas de bouclier magnétique.** L'auteur l'écarte : la masse suffit, et il préfère une protection passive, qui sert aussi à autre chose, à un dispositif qu'il faut alimenter [S [rayonnement.bouclier_magnetique], [t8525564-020], [sp-ce232-005]]. Un champ magnétique serait de toute façon peu efficace contre le rayonnement gamma, et sans effet sur les poussières, qui ne portent pas de charge [S [t8864816-013], [sp-c19690-027]].

## Le risque de choc

### Très improbable, jamais accepté

L'espace interstellaire est « réellement vide » [S [t7643043-008]]. Un caillou d'un centimètre se forme par agrégation de poussières autour d'une étoile ; on n'en attend donc guère ailleurs [S [sp-ce232-011]]. Entre deux systèmes, l'arche ne rencontrerait que de très rares poussières d'un millième de millimètre [S [t8525564-040]].

L'auteur apporte lui-même une réserve. Autour du Soleil, et sans doute autour de l'étoile visée, s'étend un immense nuage de comètes, le nuage de Oort. Sur un trajet de 10 années-lumière, l'arche en traverserait sur près de 20 % du chemin [S [fs-4537064-013]]. Il est très probable qu'elle n'y croise rien, tant ces corps sont éloignés les uns des autres [S [fs-4537064-014]].

Le risque est donc « presque anecdotique, mais intolérable » [S [fs-979292-030]]. Il n'y a qu'une arche, et on ne peut pas s'en remettre au hasard [S [sp-c223621-013]]. L'auteur invite pourtant à dédramatiser l'idée d'un choc, tout en cherchant toutes les parades [S [t8785463-001]].

Il n'a pas calculé la probabilité sur tout le voyage [E [protection-l04]]. Il donne quelques repères :

- dans le Système solaire, un corps de la taille d'une brique tous les 10 000 ans environ [S [impact.intervalle_brique]] ;
- pendant la traversée de la ceinture d'astéroïdes, moins d'une chance sur mille de heurter un corps de plus d'un centimètre [S [impact.risque_ceinture]] ;
- en vol libre, au plus 0,4 % des chocs sur les flancs, tous les autres venant de face, pour une arche à 4500 km/s [S [impact.part_flancs]] ; à 3000 km/s, la vitesse actuelle, la même règle donne 0,7 % [D [t9838477-005], [t74653641-065]]. L'arche file si vite que même un corps qui traverse sa route semble venir de l'avant.

### Pourquoi la vitesse change tout

À 3000 km/s [S [trajet.vitesse_pointe]], un gravier libère l'énergie d'une bombe [D [impact.energie_1cm]]. En revanche, il ne freine pas l'arche : l'effet mécanique est celui d'« un moustique sur le pare-brise d'un TGV » [S [fs-3927766-003]]. À une vitesse proche de celle de la lumière, les collisions deviendraient rédhibitoires [S [sp-c19690-030]].

L'auteur estime le cratère creusé dans la glace en divisant l'énergie du choc par l'énergie qui lie la matière, prise à 1 GJ par mètre cube [S [fs-3927766-005]]. Il trouve un cratère 500 fois plus profond que le projectile n'est large [S [impact.rapport_cratere]]. Il ne dit pas de quoi est fait le projectile, or le résultat en dépend. À 3000 km/s, le même calcul donne 165 fois pour un corps de la densité de l'eau [D [impact.rapport_cratere_recalcule]], et environ 330 fois pour du fer [D [protection-c03]]. Sa règle est donc un bon ordre de grandeur pour un éclat de métal, et une règle prudente pour de la glace ou de la poussière.

| Projectile | Énergie à 3000 km/s | Cratère selon l'auteur | Cratère pour un projectile de glace |
|---|---|---|---|
| 1 mm | 2,4 MJ, mille fois moins qu'à 1 cm [D [impact.energie_1cm]] | 50 cm [S [fs-3927766-007]] | 17 cm [D [impact.rapport_cratere_recalcule]] |
| 1 cm | 2,4 GJ [D [impact.energie_1cm]] | 5 m [S [fs-3927766-008]] | 1,7 m [D [impact.rapport_cratere_recalcule]] |
| 10 cm | 2,4 TJ, mille fois plus qu'à 1 cm [D [impact.energie_1cm]] | 50 m [S [fs-3927766-009]] | 17 m [D [impact.rapport_cratere_recalcule]] |
| 1 m | 2,4 PJ, environ 0,6 mégatonne de TNT [D [impact.energie_1m]] | 500 m [S [fs-3927766-010]] | 165 m [D [impact.rapport_cratere_recalcule]] |
| 10 m | 2,4 EJ, environ 560 mégatonnes de TNT [D [impact.energie_10m]] | | 1650 m [D [impact.rapport_cratere_recalcule]] |

Les énergies et la dernière colonne supposent un projectile de la densité de l'eau ; ce choix est du projet. Avec du fer, l'énergie serait huit fois plus grande et le cratère deux fois plus profond [D [protection-c03]].

La vitesse compte aussi dans le temps. Le danger d'un choc est le plus grand au milieu du trajet, quand l'arche va le plus vite [S [fs-303324-016]]. L'auteur jugeait en 2006 qu'un freinage étalé sur 10 000 unités astronomiques suffirait pour ne plus rencontrer de corps d'un mètre à pleine vitesse [S [cs-18104-008]].

### À partir de quand c'est grave

| Taille | Conséquence |
|---|---|
| Moins de 1 cm | le bouclier de glace suffit [S [sp-ce164-027]] |
| 1 cm et plus | choc « sérieux » : supportable une fois, pas trop souvent [S [impact.seuil_serieux]] |
| 1 m et plus | un seul choc peut mettre l'arche en situation critique [S [impact.seuil_tres_severe]] |
| Une dizaine de mètres | la structure éclaterait, si le bouclier de glace est aminci [S [impact.seuil_destruction]] |
| Une centaine de mètres | cas extrême imaginé par l'auteur : une immense quantité de glace volatilisée, une partie de l'enveloppe pulvérisée, évacuation immédiate [S [impact.seuil_evacuation], [t57003057-037]] |

En 2006, l'auteur jugeait qu'un corps d'un mètre percerait l'arche de part en part sans rien de fatal [S [t8525564-037]]. Il s'est montré plus sévère ensuite [D [protection-c06]]. L'effet de l'onde de choc dans l'air intérieur, qu'il voulait évaluer, ne l'a pas été [S [t8931427-004]].

### Ce que fait la glace

Le [bouclier carburant](10-masses-et-carburant.md) forme la première enveloppe [S [t8864816-004]]. Un choc y crée une onde qui pulvérise la matière dans tous les sens, et la vaporisation de la glace absorbe une part de l'énergie [S [t17527282-034], [t17527282-035]]. Un projectile friable, fait de poussières, est détruit. Un morceau de métal traverse, mais n'emporte que la largeur de sa section [S [t17527282-036], [t17527282-037]]. Le Moyeu, au cœur de l'arche derrière cette glace, est très bien abrité [S [t57003057-036]].

Cette protection s'use avec le carburant. En appliquant la règle prudente de l'auteur, on obtient le plus gros projectile arrêté près de l'axe :

| Moment | Épaisseur de glace | Projectile arrêté |
|---|---|---|
| Départ | 8200 m [D [bouclier_carburant.longueur]] | 16 m [D [impact.taille_arretee_a1]] |
| Début de A2 | 840 m [D [bouclier_carburant.epaisseur_a2]] | 1,7 m [D [impact.taille_arretee_a2]] |
| Vol libre | 240 m [D [bouclier_carburant.epaisseur_vol_libre]] | 0,5 m [D [impact.taille_arretee_b]] |
| Freinage | rien devant [S [t74556255-011]] | |

Au départ, la glace s'amincit vers le bord et devient presque nulle au ras du corps, à 5 km de l'axe. La couronne extérieure est donc la moins protégée de face [D [impact.taille_arretee_a1]].

La glace a d'autres vertus pour la sécurité. Placée à l'avant, elle reste avec l'arche même en cas d'urgence extrême pendant l'accélération [S [sp-867-028]]. C'est une réserve d'eau : après une avarie grave, elle remplacerait l'eau perdue, au prix d'une vitesse de pointe plus faible et d'un voyage plus long [S [t55774363-017], [t55774363-018]].

### Les poussières

Les micrométéorites n'inquiètent pas l'auteur. Dans le Système solaire, l'arche en recevrait environ 500 000 par jour [S [impact.micro_impacts]], pour une cinquantaine de grammes en tout [S [t13971229-011]]. Chacune frappe avec moins de 10 joules, comme une bille de peinture [S [impact.energie_micro_impact]]. Sur tout le trajet, elles ne laissent que des piqûres d'épingle [S [t7651479-006]]. L'épiderme les supporte sans peine [S [t13971229-014]]. Un impact un peu plus fort coupe quelques fibres, qui repoussent en quelques jours [S [t7651479-009]].

Les poussières sont surtout nombreuses entre les planètes, au départ, quand l'arche va encore lentement [S [cs-6682-004]]. L'arrivée est l'image inversée du départ [S [t17527282-010]].

## Voir venir

### Les sondes

Des sondes éclaireuses précèdent l'arche [S [t43293132-022]]. Elles détectent ce que le radar de proue ne voit pas, le vaporisent ou le percutent, et donnent l'alerte [S [sonde.eclaireuse_role]]. Elles doivent avoir des moteurs puissants, pour changer de trajectoire d'un coup [S [fs-4537064-025]]. Elles sont indispensables parce que, depuis la Terre, on ne peut pas repérer d'aussi petits corps au milieu du trajet [S [t7643043-021]]. Leur description est dans [Liaisons et vaisseaux annexes](18-liaisons-et-vaisseaux-annexes.md).

### Le radar de proue

L'arche porte à l'avant de très grandes paraboles radar, posées sur le bouclier de glace, en éveil permanent [S [radar.position], [fs-4537064-026]]. L'auteur parle d'abord d'une parabole de 200 m [S [radar.diametre]], puis de plusieurs, de quelques centaines de mètres [S [fs-4537064-027]]. Il ne les a jamais dessinées.

**Choix du projet.** L'application en montre 12, de 200 m, sur la face avant de la glace [E [protection-q07]]. Elles sont réparties sur un cercle de 3000 m de rayon [E [radar.rayon_cercle]] et reculent avec la glace à mesure qu'elle est consommée [E [radar.nombre_dessine]].

| Caractéristique | Valeur |
|---|---|
| Puissance émise | 1 MW [S [radar.puissance]] |
| Longueur d'onde | 1 µm, dans l'infrarouge [S [radar.longueur_onde]] |
| Portée pour une cible de 1 cm² | 3 millions de km [S [radar.portee_1cm2]] |
| Portée pour une cible de 1 m² | 30 millions de km [S [radar.portee_1m2]] |

Ces portées supposent des conditions idéales, sans atmosphère, sans sol et sans parasites, et un récepteur sensible à 10⁻¹⁵ W [S [sp-911-074], [sp-911-080]]. Le recalcul donne un peu plus de la moitié : 1,7 et 17 millions de km [D [protection-c11]].

Ce radar suffit tout juste pour les corps d'un mètre, les plus dangereux [S [sp-911-084]]. Il ne verrait à cette distance ni une bille de glace ni une boule de neige [S [t17527282-083]]. D'où les sondes, placées à quelques dizaines de millions de kilomètres en avant [S [sp-911-085]].

### Le cône de danger

Le **cône de danger** est la région à surveiller devant l'arche. Sa longueur est la distance parcourue pendant une manœuvre d'évitement [S [fs-4537064-024]]. Son ouverture dépend des vitesses : un petit corps dérive de côté à environ 20 km/s [S [cone_danger.vitesse_transverse]], pendant que l'arche avance à 3000 km/s. Le demi-angle est le rapport des deux, soit 0,38° [D [cone_danger.demi_angle]]. Plus l'arche va vite, plus le cône est long et étroit [S [fs-3929258-004]].

![Ce que l'arche voit venir, et ce qu'il lui faut voir](schemas/alerte.svg)

*Schéma du projet, tracé depuis les paramètres. L'arche est à gauche ; l'ouverture du cône est très exagérée. Les portées du radar sont celles de l'auteur, la distance de manœuvre est calculée par le projet. Les sondes se tiennent à la base du cône.*

En 2013, l'auteur lui donnait 18 millions de km [S [cone_danger.longueur]]. Avec les vitesses et la poussée actuelles, il en faut environ 67 millions, près de la moitié de la distance de la Terre au Soleil [D [cone_danger.longueur_vol_libre]].

## Détruire l'obstacle ou l'éviter

Face à un obstacle, l'arche a deux solutions : le pulvériser ou se dérouter [S [t17527282-044]].

### Le détruire

Les moyens de destruction sont des pistes, que l'auteur n'a jamais arrêtées.

**Un canon électromagnétique.** Il serait logé dans le mât, qui offre la longueur nécessaire, et lancerait de petits projectiles métalliques vers l'avant [S [canon.definition]]. Il mesurerait une dizaine de kilomètres [S [canon.longueur]]. Quelques kilomètres par seconde suffisent au projectile [S [canon.vitesse_projectile]], puisque la vitesse de l'arche fait le reste. Il s'impose contre une cible d'une dizaine de centimètres [S [sp-911-051]], et pourrait aussi lancer de petites sondes [S [canon.usage]].

**Choix du projet.** Le canon n'est sur aucun plan. L'application le montre en option, avec la mention « envisagé » [E [protection-q06]].

**Des lasers ou un canon à ions**, à la proue [S [t7643043-026], [t8525564-033]]. L'idée du canon à ions vient d'un participant, juju_35.

**Le radar lui-même.** Le principe est emprunté à la médecine, qui pulvérise ainsi des calculs rénaux avec des ultrasons. On enregistre l'écho d'une cible, puis on le renvoie à pleine puissance en le jouant à l'envers : l'énergie se concentre sur la cible [S [t8785463-015]]. Le procédé marche mieux si l'onde rencontre des obstacles. On disperserait donc, au canon, un nuage de paillettes réfléchissantes loin devant [S [sp-911-053]], ou l'on se servirait des câbles de l'arche [S [t17527282-053]]. Des salves successives détruiraient les fragments [S [sp-911-055]]. En 2006, l'auteur imaginait des récepteurs répartis sur toute la corolle [S [t8785463-013]].

### L'éviter

L'arche « n'est pas faite pour slalomer », mais elle se manœuvre [S [t17527282-054]]. On incline la corolle, on allume les moteurs, et la poussée la décale de côté sans la faire pivoter (voir [Diriger la poussée](09-corolle-mat-et-palier.md#diriger-la-poussée)). La force doit passer exactement par le centre de l'arche, faute de quoi l'effet gyroscopique serait catastrophique [S [t17527282-061]]. C'est l'une des raisons d'un palier petit et placé au centre [S [sp-911-066]].

La manœuvre a des exigences lourdes :

- orienter la corolle et atteindre la pleine puissance en quelques minutes [S [evitement.debattement_duree]] ;
- pouvoir rallumer les moteurs à tout instant pendant le vol libre, qui dure des siècles [S [fs-4537064-028]] ;
- être prêt à manœuvrer dans l'heure [S [evitement.delai_mobilisation]] ;
- garder intact, de génération en génération, le savoir-faire des motoristes [S [t17527282-059]].

Pour entretenir ces compétences, l'auteur propose un exercice par an. Il laisse la décision aux habitants [S [evitement.exercices_par_an]].

**Combien de temps ?** L'auteur a donné plusieurs durées : une heure en 2007, moins de deux heures en 2009, 4000 secondes en 2013 [S [evitement.duree]]. Elles supposaient de 8 à 10 Mt de poussée. L'arche actuelle pousse dix fois moins à la fin de l'accélération, 0,7 Mt [S [moteur.poussee_a2_fin]].

Avec sa méthode et les valeurs d'aujourd'hui, il faut environ 6 heures pour s'écarter de 8 km, le rayon de la corolle [D [evitement.duree_vol_libre]] [S [arche.rayon_hors_tout]]. Ce calcul suppose une corolle inclinée de 10°. Or le Moyeu actuel n'en laisse pas 5 au mât [D [propulsion-c12]], ce qui porterait la durée à 9 heures [D [evitement.duree_vol_libre]].

Pendant ce temps, l'arche parcourt 67 millions de km, plus du double de la portée du radar pour un corps de 1 m². Des sondes plus lointaines, ou un jet d'urgence plus dense qui pousserait plus fort, réduiraient l'écart. L'auteur n'a pas repris la question [D [protection-q05]].

## Le freinage, point faible

Au freinage, la corolle passe à l'avant et la glace à l'arrière. L'arche aborde alors le nuage de comètes de l'étoile sans rien devant elle, alors que le risque y est au moins aussi élevé qu'au départ [S [t74556255-009], [t74556255-011]]. À une année-lumière de l'arrivée, elle file encore à 1760 km/s [D [trajet.jalons]]. L'auteur y voit un problème d'architecture encore en suspens.

Le bouclier d'eau se trouve bien devant à ce moment. Mais un mètre d'eau n'arrête que des grains de quelques millimètres [D [protection-c05]].

Il propose une piste, valable si plusieurs arches voyagent ensemble. Certaines seraient abandonnées avant le freinage. Une partie de leur masse servirait à couvrir la proue des autres, derrière la corolle, d'une épaisse couche de fibres de carbone [S [t74556255-013]]. Pour une arche seule, il n'y a pas de réponse ([question protection-q04](vues/questions.md#protection-q04)). Le projet ne dessine rien à cet endroit et signale cette vulnérabilité [E [protection-q04]].

En 2012, l'auteur notait que la corolle elle-même est protégée par le plasma qu'elle projette vers l'avant [S [fs-3930704-008]].

## Une brèche dans la coque

### L'air s'échappe lentement

L'arche contient environ 600 km³ d'air [S [t17527282-087]]. Un trou, même grand, la vide donc lentement. L'auteur a fait le calcul pour un trou de 10 m de diamètre [S [breche.diametre_reference]] :

| Perte de pression | Durée |
|---|---|
| Un dix-millième | 42 minutes [S [breche.duree_seuil]] |
| Un millième | 7 heures [S [breche.duree_millieme]] |
| 1 % | 3 jours [S [breche.duree_centieme]] |
| La moitié | 205 jours [S [breche.duree_moitie]] |
| Limite d'Armstrong, 0,062 atmosphère, où l'eau du corps humain entre en ébullition | 1200 jours [S [breche.duree_armstrong]] |

La pression suit la loi P = P₀ exp(−u A t / V), où u est la vitesse du son, A la surface du trou et V le volume d'air [S [t17527282-086]]. L'auteur propose de retenir 42 minutes comme délai de réaction [S [t17527282-091]].

Pour perdre l'essentiel de l'air en un jour, il faudrait un trou de 200 m [S [breche.diametre_critique]]. C'est ce qu'il appelle un choc « vraiment sérieux » [S [t8785463-005]].

### Où se trouverait le trou

Un grand trou serait presque à coup sûr dans le fond avant, face à la route : plus de 99 % des cas [S [breche.part_paroi_proue]]. L'air fuit, mais l'océan reste en place.

La paroi étant résistante et souple, le trou n'est guère plus large que le projectile [S [t8785463-008]].

Sous l'océan, la situation est différente. L'eau jaillirait à environ 30 m/s [S [breche.vitesse_eau]], trop vite pour qu'un bouchon de glace la retienne [S [t9842698-014]]. Il faut donc un moyen mécanique [S [t9842698-015]]. La pression à contenir reste modérée, environ 4 bars [S [breche.pression_sous_ocean]]. Ce chiffre date d'un océan de 30 m [S [t9842698-008]] ; avec les 25 m actuels, c'est 3,5 bars [D [ocean.pression_fond]].

### Reboucher

- **Un petit trou se referme seul.** Le latex qui suinte des fibres colmate les brèches de petite taille [S [t32529419-006]].
- **Un grand trou dans un fond se couvre avec le voile.** Les [voiles climatiques](07-climat-et-vivant.md#3-les-voiles) sont assez solides pour retenir 1 bar [S [breche.pression_voile]]. On en amène un morceau intact sur le trou, en moins d'une demi-heure [S [breche.delai_colmatage]].
- **Des membranes d'avance.** De grandes membranes à déploiement rapide pourraient être placées à l'avance [S [t8785463-009]].
- **Sous l'océan**, l'auteur imagine des anneaux gonflables dans l'épaisseur de la paroi [S [t9842698-017]]. Pour un trou de plus de 10 m, on noierait les caissons des [plates-formes](04-sol-et-ocean.md) voisines, que le courant plaquerait sur le trou [S [t9842698-019]].

On isole ensuite les torons coupés, dont chacun ne perd que sa propre eau [S [t17527523-004]]. Une fois la fuite arrêtée, on prend le temps de les faire repousser [S [t17527523-009]].

### Pourquoi la coque ne se déchire pas

Dans une plaque de métal, une fissure se propage. Dans la paroi, les fibres sont indépendantes : un projectile ne rompt que la largeur de sa section [S [t17527282-041]]. La paroi doit céder sur place, en absorbant le plus d'énergie possible, sans transmettre la rupture [S [t17527282-038]]. Les fibres « préviennent » avant de céder, puis se régénèrent [S [sn-arche-interstellaire-article-303], [sn-arche-interstellaire-article-304]]. C'est l'une des raisons d'écarter le métal, ainsi que les parois transparentes, à la merci du moindre météorite [S [t7651479-010], [fs-303791-001]].

L'océan aide aussi : pour un projectile d'un mètre, il disperse près de dix mille fois plus d'énergie que la paroi, en admettant que le bloc vaporise l'eau sur son passage [S [t9842698-004], [t9842698-002]]. À la vitesse modeste de 10 km/s, il faudrait un bloc de 2 à 3 m pour traverser l'arche de part en part [S [impact.taille_perforante_lente]]. Un tsunami n'est pas forcément grave, puisque les plates-formes flottent [S [t8558338-010]].

## Les pannes

### Quatre exemplaires de tout

Aucune pièce ne doit, en cassant, entraîner la ruine de l'ensemble, et chacune doit pouvoir être refaite à neuf, sans limite de durée [S [t58494950-004], [t58494950-003]]. Les éléments clés, comme les paliers, les poutres et les centrales, existent en quatre exemplaires [S [redondance.roles]] :

1. un en fonctionnement ;
2. un jumeau, pour le remplacer à chaud ;
3. un démonté, en maintenance ;
4. un hors tension, prêt à prendre la relève.

De 2006 à 2008, la règle était de trois : un en service, un en doublage, un en révision [S [t8531967-010]]. Elle valait pour les brides, le palier, les éléments de poutre et les câbles [S [t8718923-007], [sp-1173-026]]. Depuis juin 2013, l'auteur demande au moins quatre exemplaires pour toutes les structures sous contrainte [S [fs-4537064-049], [fs-4537064-050]]. Il note aussi, en mars 2013, que le mât supporte la rupture brutale de trois de ses éléments [S [t33552735-019]]. Le [palier](09-corolle-mat-et-palier.md#cinq-niveaux-de-sécurité), point le plus sensible, a cinq niveaux de sécurité.

Chaque fonction essentielle doit aussi pouvoir être remplie de plusieurs façons [S [cs-47698-015]]. La conception doit supporter un temps une perte totale de compétence technique, et tolérer au mieux un effondrement de la production d'énergie [S [sp-694-016], [sp-694-017]]. C'est un argument pour les câbles, qui tiennent sans courant [S [sp-694-018]].

Ainsi entretenue, l'arche ne vieillit pas : tout peut y être régénéré, et sa durée de vie est indéfinie [S [fs-4092739-014], [t30829547-008]]. L'entretien est donc vital [S [t17386371-004]]. L'auteur en fait le premier danger : le temps, « qui érode toute chose qui ne s'entretient pas » [S [t33711572-003]].

Cet entretien repose sur des savoir-faire que l'on ne peut pas doubler : toute la chaîne des compétences est à bord, en un seul exemplaire [S [t17607784-012]]. Une population nombreuse réduit le risque d'en perdre une [S [t7764278-010]]. Les interventions courantes devraient se limiter à ouvrir et fermer des vannes, aussi simples et fiables que possible [S [t7742889-008]]. Garder le contact avec la Terre, et avec tout ce qu'elle sait, compte aussi comme un facteur de sécurité [S [fs-4097070-003]].

### Panne par panne

| Panne | Effet | Réponse |
|---|---|---|
| Rotation | impossible : le corps continue sur sa lancée [S [panne.rotation]] | aucune nécessaire |
| Énergie | nuit totale, mort de l'écosystème à très courte échéance ; les parois tiendraient un siècle ou deux [S [panne.energie]] | 12 centrales, dont 3 suffisent [S [centrale_fusion.nombre], [centrale_fusion.nombre_necessaires]] |
| Refroidissement | un degré de plus tous les 6 jours, mort de chaleur en moins de six mois [S [evacuation_chaleur.duree_echauffement], [panne.refroidissement_survie]] | voir [Énergie et chaleur](11-energie-et-chaleur.md#si-le-refroidissement-sarrête) |
| Un moteur | sans gravité : on le répare ou on le remplace [S [fs-3930704-005]] | pas de bouclier pour chaque moteur, les chocs étant trop rares [S [fs-3930704-006]] |
| Palier | la poussée doit s'interrompre, le temps de réparer [S [t8531967-014]] | relèves successives, puis arrêt des moteurs [S [t33552735-061]] |
| Gel de la paroi | mortel pour l'arche [S [t34648951-014]] | sève concentrée, qui gèle à plus basse température [S [t16920902-005], [t16931551-003]] |
| Perte d'eau grave | parois et océan entamés | réserve de glace à l'avant [S [bouclier_carburant.reserve_eau]] |

Les pertes d'eau ordinaires ne sont jamais tout à fait nulles, puisque la paroi est vivante [S [sn-trajet-de-l-arche-020]]. C'est l'une des contraintes fortes sur la durée du voyage [S [t33763388-001]].

Les circuits d'énergie doivent servir des siècles. L'auteur y évite les hautes pressions et les hautes températures, et tient les grands circuits d'eau sous pression pour des points critiques [S [t11770678-018], [t11770678-051]].

L'incendie n'est traité que dans un récit, où l'on ne dispose que de procédures approximatives [E [protection-l02]]. Les plates-formes, entourées d'eau, sont séparées par des coupe-feu naturels ; cette remarque est du projet.

## Maladies et malveillance

**Les maladies de la coque** sont, avec les épidémies, le danger le plus concret. Un ravageur unique pourrait ruiner une paroi faite d'un seul clone. On y répond par le cloisonnement, la diversité des fibres et le remplacement des torons atteints, voir [Paroi et structure](03-paroi-et-structure.md#entretenir-et-soigner-la-paroi). Des mutations sont inévitables [S [t40103934-010]]. Chaque boucle étant isolée, on peut l'incinérer et la faire repousser sans conséquence pour l'ensemble [S [t40103934-012], [t40103934-014]].

**Les épidémies humaines.** L'arche est un petit système, où toute épidémie est un danger majeur [S [t30555728-003]]. L'auteur envisage trois parades [S [epidemie.parades]] :

- surveiller en permanence les surfaces et l'air avec des capteurs d'ADN bon marché [S [t17447280-002], [t17447280-003]] ;
- soigner, en espérant une médecine capable de concevoir en quelques jours un antiviral sur mesure [S [t17447280-005]] ;
- isoler, ce qui est la base de toute lutte contre une épidémie [S [t17447280-006]].

Un virus, même répandu volontairement, ne tuerait jamais tout le monde [S [t16798519-002]]. Mais l'auteur doute que la surveillance suffise, et s'attend à une épidémie au moins, dans les débuts [S [t30555728-002], [t30555728-004]]. Voyager à plusieurs arches permettrait de déplacer des habitants pendant un confinement [S [fs-670746-014]].

**Les espèces.** Les milieux naturels et la collection conservée dans le Moyeu se servent mutuellement de sauvegarde [S [fs-5744626-031], [fs-5744626-032]]. Des micropopulations de secours y vivent dans un milieu cloisonné [S [t58497490-004]]. On ne maîtrise jamais entièrement un écosystème, où un germe peut proliférer [S [t14471860-019]]. Voir [Climat et vivant](07-climat-et-vivant.md#10-larche-de-noé).

**La malveillance.** L'arche est assez grande pour résister à l'acte d'une personne isolée [S [t32158492-005], [t32158492-006]]. Une bombe détruirait deux ou trois moteurs, couperait quelques câbles, ferait sauter un toron ou abîmerait quelques mètres carrés d'épiderme [S [t16798519-001]]. Plusieurs tonnes d'explosifs ne causeraient rien d'irrémédiable, et percer la paroi demanderait plusieurs kilotonnes [S [explosif.resistance]]. Personne n'aurait accès à tout, surtout à ce qui touche la sécurité [S [t53432851-001]]. L'auteur admet néanmoins qu'une arche sera toujours plus facile à détruire qu'une planète [S [t72960090-001]].

## Le dernier recours

### L'arche dans l'arche

Le Moyeu est le canot de sauvetage, et le seul [S [t57003057-001]]. L'auteur l'appelle « l'arche dans l'Arche » [S [t57003057-002]]. Si le corps était totalement ruiné, toute la population devrait pouvoir y prendre place [S [fs-5744626-035]]. On doit pouvoir y vivre au moins un siècle [S [repli.duree_habitable]]. Le comportement d'un vaisseau réduit au Moyeu, calculé en 2010, est dans [Variantes étudiées](19-variantes-etudiees.md#le-moyeu-seul).

Il a pour cela ce qu'il faut : les centrales et les ateliers, des réserves d'espèces, et une chemise d'eau de 10 m qui le protège du rayonnement même hors du corps [S [centrale_fusion.emplacement], [t8804759-002], [t44357407-037]] [S [t57003057-010], [chemise_eau.epaisseur]].

### Partir sans le corps

En cas d'avarie majeure :

1. tout le monde embarque dans le Moyeu [S [t57003057-039]] ;
2. on le sépare du corps, en gardant le carburant, le mât et la corolle [S [fs-4537064-061]] ;
3. le Moyeu freine avec le carburant restant [S [t57003057-040]]. Selon la phase du voyage, il peut aussi revenir vers la Terre [S [fs-4537064-060]].

Beaucoup plus léger, l'ensemble accélère beaucoup plus. L'auteur parle d'un facteur cent en 2010 [S [repli.facteur_acceleration]] et de plusieurs ordres de grandeur en 2016 [S [fs-5744626-036]]. Le voyage en est fortement raccourci [S [t44357407-036]].

Si le choc n'a fait que vaporiser de la glace, rien ne presse. On calcule ce qui reste, et l'on décide à quel moment il faudra abandonner le corps pour finir de freiner [S [t57003057-041]]. Le même repli vaut si le carburant ou la puissance manquent pour arrêter toute l'arche [S [sp-c39120-011]]. À l'inverse, une arche qui perdrait son Moyeu devrait le reconstruire [S [t8531967-006]].

### Une autre arche

Les navettes ne sont pas un moyen d'évacuation rapide : il faudrait environ un an pour vider l'arche [S [repli.evacuation_navettes]]. Avec celles des arches voisines, trois fois moins [S [fs-671026-020]]. Si plusieurs arches voyagent ensemble, une seule doit pouvoir accueillir la population des autres le temps que la situation se stabilise [S [fs-322771-008], [t73867083-031]]. Chaque navette a un petit propulseur de secours [S [t30533724-004]].

> **Dans les récits.** Un éclat de glace de 3 m, Némésis, apparaît au radar moins de six heures avant le choc, trop tard pour une manœuvre [S [t53432851-057], [t53432851-061], [t53432851-063]]. Le canon, un tube ajouré de dix kilomètres serré contre la poutre avant, tire une seule fois un cylindre de cuivre à 100 km/s [S [t53432851-040], [t53432851-072], [t53432851-083]]. La cible éclate dix minutes avant l'impact, à un million et demi de kilomètres [S [t53432851-085], [t53432851-086]]. Trois débris creusent dans la glace des cratères de quelques mètres [S [t53432851-089]]. Les habitants s'étaient abrités dans les ballasts, sous l'océan [S [t53432851-068]]. Le canon en garde une cicatrice et un nom, le « Balafré » [S [t53432851-091], [t53432851-092]]. Ailleurs, des navettes à coque d'eau s'aventurent dans la zone irradiée par la corolle [S [t17860802-038]], et une algue orange vif prospère dans les boucliers d'eau [S [sp-1299-002], [sp-1299-009]]. Ce sont des fictions, et non des plans.

## Historique

### Le bouclier d'eau

| Date | État |
|---|---|
| 2005-2006 | rien n'est prévu contre les neutrons : l'auteur cherche des réactions qui n'en produisent pas [S [fs-489456-039]] |
| 2008-04 | un cône tronqué réfléchissant, au centre de la corolle, protège le fond arrière de la lumière des moteurs [S [t14646181-006], [t14646181-007]] |
| 2008-11 | la « collerette » d'eau : un disque de 74 km² au centre et un cône à 45° ouvert **vers l'avant**, 206 km² en tout ; le cône arrière est un simple film réfléchissant [S [cs-112268-021], [cs-112268-023], [cs-112268-024]] [S [cs-112268-016]]. L'épaisseur reste à trouver [S [cs-112268-014]] |
| 2009-06 | le plasma des moteurs doit arrêter le plus gros des neutrons, le bouclier d'eau le reste [S [sp-1301-004]] ; le calcul des épaisseurs est arrêté avant d'aboutir [S [sp-1301-006]] |
| 2011 à 2015 | un disque et un rebord à 60°, toujours vers l'avant, à angle droit avec les pétales [S [t42071033-072], [t42071033-074]] |
| 2015-09 | la jupe est retournée vers la corolle, le cône arrière revient [S [fs-5731417-036]] |
| 2026-05 | eau borée, 50 cm à 1 m d'épaisseur, 2,9 Gt de bore 10 [S [bouclier_eau.epaisseur], [bouclier_eau.masse_bore_10]] |

L'auteur n'a pas commenté le retournement de la jupe, survenu entre mai et septembre 2015 [D [protection-c01]].

### La protection contre les chocs

- **2005.** Un manteau de matière cométaire enveloppe la structure et sert de réserve [S [fs-303770-007], [fs-303770-008]]. Le carburant placé devant n'a qu'un « vague rôle de protection » [S [fs-309369-003]]. En novembre, l'auteur s'aperçoit que l'arche serait nue au freinage et place du carburant des deux côtés [S [fs-418452-002], [fs-418452-003]].
- **2006.** Le bouclier avant devient une corolle de glace refermée sur l'axe [S [t8718923-001]]. L'eau protège déjà les deux côtés du Moyeu [S [t8834348-004]]. Il s'amincirait au freinage à mesure que la vitesse, donc le danger, diminue [S [t8525564-029]]. L'auteur voulait alors voir un obstacle 200 jours à l'avance [S [t8785463-025]].
- **2007.** Il récapitule ses lignes de défense : radar et manœuvre, retournement temporel, canon, sondes, glace [S [sp-ce164-017], [sp-ce164-018], [sp-ce164-027]]. La manœuvre se fait en quelques heures, ce qui ramène le préavis à 2 h [S [radar.preavis]]. Le repli dans le Moyeu est décrit : on largue la corolle arrière et l'on garde celle de l'avant, avec le Moyeu à l'abri du jet [S [sp-867-024]]. Seul, il accélérerait de plusieurs dizaines de cm/s² [S [sp-867-030]].
- **2009.** Une réserve de métaux et de minéraux protège le Moyeu vers l'avant [S [sp-1289-001], [sp-1289-002]]. L'auteur imagine qu'elle pourrait être faite de panneaux en couches [S [sp-1289-006]]. Elle était placée vers le centre de masse [S [sp-1289-003]]. La sphère des métaux en prendra la suite.
- **2011.** L'idée de creuser l'arche dans un astéroïde, l'une des premières, est abandonnée : la paroi et l'océan protègent mieux que l'atmosphère terrestre [S [fs-3596452-001]].
- **2012-2013.** Cône de surveillance, puis cône de danger [S [fs-3929258-017], [fs-4537064-024]].
- **2013.** Un bouclier en coque végétale n'est pas retenu, la glace suffisant [S [t33436839-016]].
- **Depuis 2015.** Un seul bloc de glace, tout entier à l'avant pendant l'accélération [S [t55774363-037], [t74556255-010]].

## Calculs de l'auteur à relire

| Sujet | Ce qui est écrit | Ce que donne le recalcul |
|---|---|---|
| Durée d'évitement, 2012 | 2200 s [S [fs-3929258-016]] | 4460 s : la formule divise la durée par deux [D [protection-c04]] |
| Durée d'évitement, 2013 | 4000 s [S [fs-4537064-022]] | 9700 s [D [protection-c04]] |
| Évitement avec un mât limité à 3° | environ 3 jours [S [fs-4597112-003]] | calcul non montré ; avec les données de juin 2013, le projet trouve environ 5 h [D [protection-c04]] |
| Profondeur des cratères | 500 fois la taille, à 3000 comme à 4500 km/s [S [fs-416673-012], [t17527282-016]] | dépend de la densité, que l'auteur ne donne pas : 165 et 216 fois pour de l'eau, environ 330 et 430 pour du fer [D [protection-c03]] |
| Détection de 2006 | 200 jours, soit 0,2 année-lumière [S [t8785463-027]] | 0,008 année-lumière [D [protection-c07]] |
| Portée du radar, 2009 | 3 millions de km pour 1 cm², avec un gain de 10¹⁸ [S [radar.portee_1cm2], [radar.gain]] | 1,7 million de km : sa formule donne un gain de 4 × 10¹⁷ [D [protection-c11]] |
| Neutrons reçus en 2008 | 1 GW/m² [S [cs-112268-010]] | 0,12 MW/m² pour le flux écrit [D [protection-c09]] |
| Surface de la collerette | 206 km² [S [cs-112268-024]] | 201 km² [D [protection-c08]] |

Les écarts sur les cratères et sur le mât à 3° tiennent à des données que l'auteur ne précise pas : ce ne sont pas des erreurs établies. Les autres viennent de ses propres chiffres. Aucun ne remet en cause les choix d'architecture. Celui de l'évitement compte le plus, car il fixe la distance à laquelle il faut voir venir un obstacle.

## Ce qui reste ouvert

- Où est la réserve de bore 10, et comment le bouclier d'eau est-il rechargé ? [E [protection-q01]]
- Comment ce bouclier est-il refroidi ? [E [protection-q02]]
- Reste-t-il un disque contre la face arrière du corps ? [E [protection-q03]]
- Que placer devant l'arche au freinage, si elle voyage seule ? [E [protection-q04]]
- Comment éviter un obstacle avec la poussée actuelle ? [E [protection-q05]]
- Les fonds du corps protègent-ils assez du rayonnement cosmique ? [E [protection-q08]]
- Quelle dose reçoivent les équipes qui travaillent près de la corolle ? En 2017, l'auteur y voyait « sans doute » un milieu radioactif, alors que la fusion prévue, au bore et au lithium, ne produisait presque pas de neutrons [S [t49830828-015]]. Le deutérium, retenu depuis, en produit bien davantage [S [fusion.neutrons_acceleration]]. La corolle aurait plus de trois siècles pour refroidir en vol libre, mais seulement vers Epsilon Eridani [S [t49830828-018]].

Le détail est dans les vues [questions](vues/questions.md), [contradictions](vues/contradictions.md) et [lacunes](vues/lacunes.md).

<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->

[arche.angle_cone_ombre]: vues/parametres-geometrie.md#arche.angle_cone_ombre
[arche.rayon_bord_jupe]: vues/parametres-geometrie.md#arche.rayon_bord_jupe
[arche.rayon_cone_arriere]: vues/parametres-geometrie.md#arche.rayon_cone_arriere
[arche.rayon_hors_tout]: vues/parametres-geometrie.md#arche.rayon_hors_tout
[bouclier_carburant.epaisseur_a2]: vues/parametres-carburant.md#bouclier_carburant.epaisseur_a2
[bouclier_carburant.epaisseur_vol_libre]: vues/parametres-carburant.md#bouclier_carburant.epaisseur_vol_libre
[bouclier_carburant.longueur]: vues/parametres-carburant.md#bouclier_carburant.longueur
[bouclier_carburant.masse_volumique]: vues/parametres-carburant.md#bouclier_carburant.masse_volumique
[bouclier_carburant.position_freinage]: vues/parametres-carburant.md#bouclier_carburant.position_freinage
[bouclier_carburant.reserve_eau]: vues/parametres-carburant.md#bouclier_carburant.reserve_eau
[bouclier_eau.angle_jupe_corolle]: vues/parametres-protection.md#bouclier_eau.angle_jupe_corolle
[bouclier_eau.composition]: vues/parametres-protection.md#bouclier_eau.composition
[bouclier_eau.definition]: vues/parametres-protection.md#bouclier_eau.definition
[bouclier_eau.devenir_eau]: vues/parametres-protection.md#bouclier_eau.devenir_eau
[bouclier_eau.epaisseur]: vues/parametres-protection.md#bouclier_eau.epaisseur
[bouclier_eau.inclinaison_cone]: vues/parametres-protection.md#bouclier_eau.inclinaison_cone
[bouclier_eau.inclinaison_jupe]: vues/parametres-protection.md#bouclier_eau.inclinaison_jupe
[bouclier_eau.masse_bore_10]: vues/parametres-protection.md#bouclier_eau.masse_bore_10
[bouclier_eau.masse_eau]: vues/parametres-protection.md#bouclier_eau.masse_eau
[bouclier_eau.paroi_solide]: vues/parametres-protection.md#bouclier_eau.paroi_solide
[bouclier_eau.position_phases]: vues/parametres-protection.md#bouclier_eau.position_phases
[bouclier_eau.role]: vues/parametres-protection.md#bouclier_eau.role
[bouclier_eau.rotation]: vues/parametres-protection.md#bouclier_eau.rotation
[bouclier_eau.sens_jupe]: vues/parametres-protection.md#bouclier_eau.sens_jupe
[bouclier_eau.surface]: vues/parametres-protection.md#bouclier_eau.surface
[bouclier_eau.surface_cone]: vues/parametres-protection.md#bouclier_eau.surface_cone
[bouclier_eau.surface_jupe]: vues/parametres-protection.md#bouclier_eau.surface_jupe
[breche.delai_colmatage]: vues/parametres-protection.md#breche.delai_colmatage
[breche.diametre_critique]: vues/parametres-protection.md#breche.diametre_critique
[breche.diametre_reference]: vues/parametres-protection.md#breche.diametre_reference
[breche.duree_armstrong]: vues/parametres-protection.md#breche.duree_armstrong
[breche.duree_centieme]: vues/parametres-protection.md#breche.duree_centieme
[breche.duree_millieme]: vues/parametres-protection.md#breche.duree_millieme
[breche.duree_moitie]: vues/parametres-protection.md#breche.duree_moitie
[breche.duree_seuil]: vues/parametres-protection.md#breche.duree_seuil
[breche.part_paroi_proue]: vues/parametres-protection.md#breche.part_paroi_proue
[breche.pression_sous_ocean]: vues/parametres-protection.md#breche.pression_sous_ocean
[breche.pression_voile]: vues/parametres-protection.md#breche.pression_voile
[breche.vitesse_eau]: vues/parametres-protection.md#breche.vitesse_eau
[canon.definition]: vues/parametres-protection.md#canon.definition
[canon.longueur]: vues/parametres-protection.md#canon.longueur
[canon.usage]: vues/parametres-protection.md#canon.usage
[canon.vitesse_projectile]: vues/parametres-protection.md#canon.vitesse_projectile
[centrale_fusion.emplacement]: vues/parametres-energie.md#centrale_fusion.emplacement
[centrale_fusion.nombre]: vues/parametres-energie.md#centrale_fusion.nombre
[centrale_fusion.nombre_necessaires]: vues/parametres-energie.md#centrale_fusion.nombre_necessaires
[chemise_eau.epaisseur]: vues/parametres-energie.md#chemise_eau.epaisseur
[cone_danger.demi_angle]: vues/parametres-protection.md#cone_danger.demi_angle
[cone_danger.longueur]: vues/parametres-protection.md#cone_danger.longueur
[cone_danger.longueur_vol_libre]: vues/parametres-protection.md#cone_danger.longueur_vol_libre
[cone_danger.vitesse_transverse]: vues/parametres-protection.md#cone_danger.vitesse_transverse
[cs-112268-010]: vues/references-astronautique.md#cs-112268-010
[cs-112268-011]: vues/references-astronautique.md#cs-112268-011
[cs-112268-014]: vues/references-astronautique.md#cs-112268-014
[cs-112268-016]: vues/references-astronautique.md#cs-112268-016
[cs-112268-021]: vues/references-astronautique.md#cs-112268-021
[cs-112268-023]: vues/references-astronautique.md#cs-112268-023
[cs-112268-024]: vues/references-astronautique.md#cs-112268-024
[cs-112268-026]: vues/references-astronautique.md#cs-112268-026
[cs-112268-053]: vues/references-astronautique.md#cs-112268-053
[cs-112268-054]: vues/references-astronautique.md#cs-112268-054
[cs-112268-055]: vues/references-astronautique.md#cs-112268-055
[cs-112268-056]: vues/references-astronautique.md#cs-112268-056
[cs-112268-061]: vues/references-astronautique.md#cs-112268-061
[cs-112268-065]: vues/references-astronautique.md#cs-112268-065
[cs-112268-067]: vues/references-astronautique.md#cs-112268-067
[cs-112268-069]: vues/references-astronautique.md#cs-112268-069
[cs-18104-008]: vues/references-astronautique.md#cs-18104-008
[cs-40134-052]: vues/references-astronautique.md#cs-40134-052
[cs-47698-015]: vues/references-astronautique.md#cs-47698-015
[cs-6682-004]: vues/references-astronautique.md#cs-6682-004
[epidemie.parades]: vues/parametres-protection.md#epidemie.parades
[evacuation_chaleur.duree_echauffement]: vues/parametres-energie.md#evacuation_chaleur.duree_echauffement
[evitement.debattement_duree]: vues/parametres-protection.md#evitement.debattement_duree
[evitement.delai_mobilisation]: vues/parametres-protection.md#evitement.delai_mobilisation
[evitement.duree]: vues/parametres-protection.md#evitement.duree
[evitement.duree_vol_libre]: vues/parametres-protection.md#evitement.duree_vol_libre
[evitement.exercices_par_an]: vues/parametres-protection.md#evitement.exercices_par_an
[explosif.resistance]: vues/parametres-protection.md#explosif.resistance
[fs-303324-016]: vues/references-futura-2005.md#fs-303324-016
[fs-303770-007]: vues/references-futura-2005.md#fs-303770-007
[fs-303770-008]: vues/references-futura-2005.md#fs-303770-008
[fs-303791-001]: vues/references-futura-2005.md#fs-303791-001
[fs-309369-003]: vues/references-futura-2005.md#fs-309369-003
[fs-322771-008]: vues/references-futura-2005.md#fs-322771-008
[fs-3596452-001]: vues/references-futura-2011.md#fs-3596452-001
[fs-3596452-004]: vues/references-futura-2011.md#fs-3596452-004
[fs-3596739-003]: vues/references-futura-2011.md#fs-3596739-003
[fs-3596739-004]: vues/references-futura-2011.md#fs-3596739-004
[fs-3927766-003]: vues/references-futura-2012.md#fs-3927766-003
[fs-3927766-005]: vues/references-futura-2012.md#fs-3927766-005
[fs-3927766-007]: vues/references-futura-2012.md#fs-3927766-007
[fs-3927766-008]: vues/references-futura-2012.md#fs-3927766-008
[fs-3927766-009]: vues/references-futura-2012.md#fs-3927766-009
[fs-3927766-010]: vues/references-futura-2012.md#fs-3927766-010
[fs-3929258-004]: vues/references-futura-2012.md#fs-3929258-004
[fs-3929258-016]: vues/references-futura-2012.md#fs-3929258-016
[fs-3929258-017]: vues/references-futura-2012.md#fs-3929258-017
[fs-3930704-005]: vues/references-futura-2012.md#fs-3930704-005
[fs-3930704-006]: vues/references-futura-2012.md#fs-3930704-006
[fs-3930704-008]: vues/references-futura-2012.md#fs-3930704-008
[fs-4092739-014]: vues/references-futura-2012.md#fs-4092739-014
[fs-4097070-003]: vues/references-futura-2012.md#fs-4097070-003
[fs-416673-012]: vues/references-futura-2005.md#fs-416673-012
[fs-418452-002]: vues/references-futura-2005.md#fs-418452-002
[fs-418452-003]: vues/references-futura-2005.md#fs-418452-003
[fs-4537064-013]: vues/references-futura-2013.md#fs-4537064-013
[fs-4537064-014]: vues/references-futura-2013.md#fs-4537064-014
[fs-4537064-015]: vues/references-futura-2013.md#fs-4537064-015
[fs-4537064-022]: vues/references-futura-2013.md#fs-4537064-022
[fs-4537064-024]: vues/references-futura-2013.md#fs-4537064-024
[fs-4537064-025]: vues/references-futura-2013.md#fs-4537064-025
[fs-4537064-026]: vues/references-futura-2013.md#fs-4537064-026
[fs-4537064-027]: vues/references-futura-2013.md#fs-4537064-027
[fs-4537064-028]: vues/references-futura-2013.md#fs-4537064-028
[fs-4537064-049]: vues/references-futura-2013.md#fs-4537064-049
[fs-4537064-050]: vues/references-futura-2013.md#fs-4537064-050
[fs-4537064-060]: vues/references-futura-2013.md#fs-4537064-060
[fs-4537064-061]: vues/references-futura-2013.md#fs-4537064-061
[fs-4597112-003]: vues/references-futura-2013.md#fs-4597112-003
[fs-489456-039]: vues/references-futura-2006.md#fs-489456-039
[fs-5731417-036]: vues/references-futura-2016.md#fs-5731417-036
[fs-5744626-031]: vues/references-futura-2016.md#fs-5744626-031
[fs-5744626-032]: vues/references-futura-2016.md#fs-5744626-032
[fs-5744626-035]: vues/references-futura-2016.md#fs-5744626-035
[fs-5744626-036]: vues/references-futura-2016.md#fs-5744626-036
[fs-5752025-004]: vues/references-futura-2016.md#fs-5752025-004
[fs-5752025-005]: vues/references-futura-2016.md#fs-5752025-005
[fs-670746-014]: vues/references-futura-2006.md#fs-670746-014
[fs-671026-020]: vues/references-futura-2006.md#fs-671026-020
[fs-705983-012]: vues/references-futura-2006.md#fs-705983-012
[fs-979292-030]: vues/references-futura-2007.md#fs-979292-030
[fusion.neutrons_acceleration]: vues/parametres-carburant.md#fusion.neutrons_acceleration
[impact.energie_10m]: vues/parametres-protection.md#impact.energie_10m
[impact.energie_1cm]: vues/parametres-protection.md#impact.energie_1cm
[impact.energie_1m]: vues/parametres-protection.md#impact.energie_1m
[impact.energie_micro_impact]: vues/parametres-protection.md#impact.energie_micro_impact
[impact.intervalle_brique]: vues/parametres-protection.md#impact.intervalle_brique
[impact.micro_impacts]: vues/parametres-protection.md#impact.micro_impacts
[impact.part_flancs]: vues/parametres-protection.md#impact.part_flancs
[impact.rapport_cratere]: vues/parametres-protection.md#impact.rapport_cratere
[impact.rapport_cratere_recalcule]: vues/parametres-protection.md#impact.rapport_cratere_recalcule
[impact.risque_ceinture]: vues/parametres-protection.md#impact.risque_ceinture
[impact.seuil_destruction]: vues/parametres-protection.md#impact.seuil_destruction
[impact.seuil_evacuation]: vues/parametres-protection.md#impact.seuil_evacuation
[impact.seuil_serieux]: vues/parametres-protection.md#impact.seuil_serieux
[impact.seuil_tres_severe]: vues/parametres-protection.md#impact.seuil_tres_severe
[impact.taille_arretee_a1]: vues/parametres-protection.md#impact.taille_arretee_a1
[impact.taille_arretee_a2]: vues/parametres-protection.md#impact.taille_arretee_a2
[impact.taille_arretee_b]: vues/parametres-protection.md#impact.taille_arretee_b
[impact.taille_perforante_lente]: vues/parametres-protection.md#impact.taille_perforante_lente
[moteur.poussee_a2_fin]: vues/parametres-propulsion.md#moteur.poussee_a2_fin
[moteur.puissance]: vues/parametres-propulsion.md#moteur.puissance
[ocean.pression_fond]: vues/parametres-sol.md#ocean.pression_fond
[ocean.profondeur]: vues/parametres-sol.md#ocean.profondeur
[panne.energie]: vues/parametres-protection.md#panne.energie
[panne.refroidissement_survie]: vues/parametres-protection.md#panne.refroidissement_survie
[panne.rotation]: vues/parametres-protection.md#panne.rotation
[paroi_perimetrique.epaisseur]: vues/parametres-paroi.md#paroi_perimetrique.epaisseur
[paroi_radiale.epaisseur_unitaire]: vues/parametres-paroi.md#paroi_radiale.epaisseur_unitaire
[paroi_radiale.nombre_epaisseurs]: vues/parametres-paroi.md#paroi_radiale.nombre_epaisseurs
[propulsion-c12]: vues/contradictions-propulsion.md#propulsion-c12
[protection-c01]: vues/contradictions-protection.md#protection-c01
[protection-c02]: vues/contradictions-protection.md#protection-c02
[protection-c03]: vues/contradictions-protection.md#protection-c03
[protection-c04]: vues/contradictions-protection.md#protection-c04
[protection-c05]: vues/contradictions-protection.md#protection-c05
[protection-c06]: vues/contradictions-protection.md#protection-c06
[protection-c07]: vues/contradictions-protection.md#protection-c07
[protection-c08]: vues/contradictions-protection.md#protection-c08
[protection-c09]: vues/contradictions-protection.md#protection-c09
[protection-c11]: vues/contradictions-protection.md#protection-c11
[protection-l01]: vues/lacunes.md#protection-l01
[protection-l02]: vues/lacunes.md#protection-l02
[protection-l04]: vues/lacunes.md#protection-l04
[protection-l06]: vues/lacunes.md#protection-l06
[protection-q01]: vues/questions.md#protection-q01
[protection-q02]: vues/questions.md#protection-q02
[protection-q03]: vues/questions.md#protection-q03
[protection-q04]: vues/questions.md#protection-q04
[protection-q05]: vues/questions.md#protection-q05
[protection-q06]: vues/questions.md#protection-q06
[protection-q07]: vues/questions.md#protection-q07
[protection-q08]: vues/questions.md#protection-q08
[radar.diametre]: vues/parametres-protection.md#radar.diametre
[radar.gain]: vues/parametres-protection.md#radar.gain
[radar.longueur_onde]: vues/parametres-protection.md#radar.longueur_onde
[radar.nombre_dessine]: vues/parametres-protection.md#radar.nombre_dessine
[radar.portee_1cm2]: vues/parametres-protection.md#radar.portee_1cm2
[radar.portee_1m2]: vues/parametres-protection.md#radar.portee_1m2
[radar.position]: vues/parametres-protection.md#radar.position
[radar.preavis]: vues/parametres-protection.md#radar.preavis
[radar.puissance]: vues/parametres-protection.md#radar.puissance
[radar.rayon_cercle]: vues/parametres-protection.md#radar.rayon_cercle
[rayonnement.bouclier_magnetique]: vues/parametres-protection.md#rayonnement.bouclier_magnetique
[rayonnement.dose]: vues/parametres-protection.md#rayonnement.dose
[rayonnement.ecran_avant_vol_libre]: vues/parametres-protection.md#rayonnement.ecran_avant_vol_libre
[rayonnement.ecran_fonds]: vues/parametres-protection.md#rayonnement.ecran_fonds
[rayonnement.ecran_moyeu]: vues/parametres-protection.md#rayonnement.ecran_moyeu
[rayonnement.ecran_radial]: vues/parametres-protection.md#rayonnement.ecran_radial
[redondance.exemplaires]: vues/parametres-protection.md#redondance.exemplaires
[redondance.roles]: vues/parametres-protection.md#redondance.roles
[repli.duree_habitable]: vues/parametres-protection.md#repli.duree_habitable
[repli.evacuation_navettes]: vues/parametres-protection.md#repli.evacuation_navettes
[repli.facteur_acceleration]: vues/parametres-protection.md#repli.facteur_acceleration
[repli.lieu]: vues/parametres-protection.md#repli.lieu
[sn-arche-interstellaire-article-101]: vues/references-pages.md#sn-arche-interstellaire-article-101
[sn-arche-interstellaire-article-303]: vues/references-pages.md#sn-arche-interstellaire-article-303
[sn-arche-interstellaire-article-304]: vues/references-pages.md#sn-arche-interstellaire-article-304
[sn-trajet-de-l-arche-020]: vues/references-pages.md#sn-trajet-de-l-arche-020
[sonde.eclaireuse_role]: vues/parametres-liaisons.md#sonde.eclaireuse_role
[sp-1173-026]: vues/references-strangepaths.md#sp-1173-026
[sp-1289-001]: vues/references-strangepaths.md#sp-1289-001
[sp-1289-002]: vues/references-strangepaths.md#sp-1289-002
[sp-1289-003]: vues/references-strangepaths.md#sp-1289-003
[sp-1289-006]: vues/references-strangepaths.md#sp-1289-006
[sp-1299-002]: vues/references-strangepaths.md#sp-1299-002
[sp-1299-009]: vues/references-strangepaths.md#sp-1299-009
[sp-1301-004]: vues/references-strangepaths.md#sp-1301-004
[sp-1301-005]: vues/references-strangepaths.md#sp-1301-005
[sp-1301-006]: vues/references-strangepaths.md#sp-1301-006
[sp-290-002]: vues/references-strangepaths.md#sp-290-002
[sp-694-016]: vues/references-strangepaths.md#sp-694-016
[sp-694-017]: vues/references-strangepaths.md#sp-694-017
[sp-694-018]: vues/references-strangepaths.md#sp-694-018
[sp-867-024]: vues/references-strangepaths.md#sp-867-024
[sp-867-028]: vues/references-strangepaths.md#sp-867-028
[sp-867-030]: vues/references-strangepaths.md#sp-867-030
[sp-911-051]: vues/references-strangepaths.md#sp-911-051
[sp-911-053]: vues/references-strangepaths.md#sp-911-053
[sp-911-055]: vues/references-strangepaths.md#sp-911-055
[sp-911-066]: vues/references-strangepaths.md#sp-911-066
[sp-911-074]: vues/references-strangepaths.md#sp-911-074
[sp-911-080]: vues/references-strangepaths.md#sp-911-080
[sp-911-084]: vues/references-strangepaths.md#sp-911-084
[sp-911-085]: vues/references-strangepaths.md#sp-911-085
[sp-c19690-027]: vues/references-strangepaths.md#sp-c19690-027
[sp-c19690-030]: vues/references-strangepaths.md#sp-c19690-030
[sp-c223621-013]: vues/references-strangepaths.md#sp-c223621-013
[sp-c39120-011]: vues/references-strangepaths.md#sp-c39120-011
[sp-ce164-017]: vues/references-strangepaths.md#sp-ce164-017
[sp-ce164-018]: vues/references-strangepaths.md#sp-ce164-018
[sp-ce164-027]: vues/references-strangepaths.md#sp-ce164-027
[sp-ce232-005]: vues/references-strangepaths.md#sp-ce232-005
[sp-ce232-011]: vues/references-strangepaths.md#sp-ce232-011
[t11770678-018]: vues/references-hfr-2007.md#t11770678-018
[t11770678-051]: vues/references-hfr-2007.md#t11770678-051
[t13971229-011]: vues/references-hfr-2008.md#t13971229-011
[t13971229-014]: vues/references-hfr-2008.md#t13971229-014
[t14471860-019]: vues/references-hfr-2008.md#t14471860-019
[t14646181-003]: vues/references-hfr-2008.md#t14646181-003
[t14646181-006]: vues/references-hfr-2008.md#t14646181-006
[t14646181-007]: vues/references-hfr-2008.md#t14646181-007
[t16798519-001]: vues/references-hfr-2008.md#t16798519-001
[t16798519-002]: vues/references-hfr-2008.md#t16798519-002
[t16920902-005]: vues/references-hfr-2008.md#t16920902-005
[t16931551-003]: vues/references-hfr-2008.md#t16931551-003
[t17386371-004]: vues/references-hfr-2009.md#t17386371-004
[t17447280-002]: vues/references-hfr-2009.md#t17447280-002
[t17447280-003]: vues/references-hfr-2009.md#t17447280-003
[t17447280-005]: vues/references-hfr-2009.md#t17447280-005
[t17447280-006]: vues/references-hfr-2009.md#t17447280-006
[t17487022-007]: vues/references-hfr-2009.md#t17487022-007
[t17527282-010]: vues/references-hfr-2009.md#t17527282-010
[t17527282-016]: vues/references-hfr-2009.md#t17527282-016
[t17527282-034]: vues/references-hfr-2009.md#t17527282-034
[t17527282-035]: vues/references-hfr-2009.md#t17527282-035
[t17527282-036]: vues/references-hfr-2009.md#t17527282-036
[t17527282-037]: vues/references-hfr-2009.md#t17527282-037
[t17527282-038]: vues/references-hfr-2009.md#t17527282-038
[t17527282-041]: vues/references-hfr-2009.md#t17527282-041
[t17527282-044]: vues/references-hfr-2009.md#t17527282-044
[t17527282-053]: vues/references-hfr-2009.md#t17527282-053
[t17527282-054]: vues/references-hfr-2009.md#t17527282-054
[t17527282-059]: vues/references-hfr-2009.md#t17527282-059
[t17527282-061]: vues/references-hfr-2009.md#t17527282-061
[t17527282-083]: vues/references-hfr-2009.md#t17527282-083
[t17527282-086]: vues/references-hfr-2009.md#t17527282-086
[t17527282-087]: vues/references-hfr-2009.md#t17527282-087
[t17527282-091]: vues/references-hfr-2009.md#t17527282-091
[t17527523-004]: vues/references-hfr-2009.md#t17527523-004
[t17527523-009]: vues/references-hfr-2009.md#t17527523-009
[t17607784-012]: vues/references-hfr-2009.md#t17607784-012
[t17762258-002]: vues/references-hfr-2009.md#t17762258-002
[t17860802-038]: vues/references-hfr-2009.md#t17860802-038
[t30533724-004]: vues/references-hfr-2012.md#t30533724-004
[t30533724-006]: vues/references-hfr-2012.md#t30533724-006
[t30533724-007]: vues/references-hfr-2012.md#t30533724-007
[t30533724-008]: vues/references-hfr-2012.md#t30533724-008
[t30555728-002]: vues/references-hfr-2012.md#t30555728-002
[t30555728-003]: vues/references-hfr-2012.md#t30555728-003
[t30555728-004]: vues/references-hfr-2012.md#t30555728-004
[t30829547-008]: vues/references-hfr-2012.md#t30829547-008
[t32158492-005]: vues/references-hfr-2012.md#t32158492-005
[t32158492-006]: vues/references-hfr-2012.md#t32158492-006
[t32529419-006]: vues/references-hfr-2012.md#t32529419-006
[t33436839-016]: vues/references-hfr-2013.md#t33436839-016
[t33552735-019]: vues/references-hfr-2013.md#t33552735-019
[t33552735-061]: vues/references-hfr-2013.md#t33552735-061
[t33711572-003]: vues/references-hfr-2013.md#t33711572-003
[t33763388-001]: vues/references-hfr-2013.md#t33763388-001
[t34648951-014]: vues/references-hfr-2013.md#t34648951-014
[t40103934-010]: vues/references-hfr-2014.md#t40103934-010
[t40103934-012]: vues/references-hfr-2014.md#t40103934-012
[t40103934-014]: vues/references-hfr-2014.md#t40103934-014
[t42071033-013]: vues/references-hfr-2015.md#t42071033-013
[t42071033-071]: vues/references-hfr-2015.md#t42071033-071
[t42071033-072]: vues/references-hfr-2015.md#t42071033-072
[t42071033-074]: vues/references-hfr-2015.md#t42071033-074
[t42071033-078]: vues/references-hfr-2015.md#t42071033-078
[t43293132-022]: vues/references-hfr-2015.md#t43293132-022
[t44357407-036]: vues/references-hfr-2015.md#t44357407-036
[t44357407-037]: vues/references-hfr-2015.md#t44357407-037
[t49830828-015]: vues/references-hfr-2017.md#t49830828-015
[t49830828-017]: vues/references-hfr-2017.md#t49830828-017
[t49830828-018]: vues/references-hfr-2017.md#t49830828-018
[t53432851-001]: vues/references-hfr-2018.md#t53432851-001
[t53432851-040]: vues/references-hfr-2018.md#t53432851-040
[t53432851-057]: vues/references-hfr-2018.md#t53432851-057
[t53432851-061]: vues/references-hfr-2018.md#t53432851-061
[t53432851-063]: vues/references-hfr-2018.md#t53432851-063
[t53432851-068]: vues/references-hfr-2018.md#t53432851-068
[t53432851-072]: vues/references-hfr-2018.md#t53432851-072
[t53432851-083]: vues/references-hfr-2018.md#t53432851-083
[t53432851-085]: vues/references-hfr-2018.md#t53432851-085
[t53432851-086]: vues/references-hfr-2018.md#t53432851-086
[t53432851-089]: vues/references-hfr-2018.md#t53432851-089
[t53432851-091]: vues/references-hfr-2018.md#t53432851-091
[t53432851-092]: vues/references-hfr-2018.md#t53432851-092
[t55774363-017]: vues/references-hfr-2019.md#t55774363-017
[t55774363-018]: vues/references-hfr-2019.md#t55774363-018
[t55774363-037]: vues/references-hfr-2019.md#t55774363-037
[t55774363-048]: vues/references-hfr-2019.md#t55774363-048
[t57003057-001]: vues/references-hfr-2019.md#t57003057-001
[t57003057-002]: vues/references-hfr-2019.md#t57003057-002
[t57003057-010]: vues/references-hfr-2019.md#t57003057-010
[t57003057-036]: vues/references-hfr-2019.md#t57003057-036
[t57003057-037]: vues/references-hfr-2019.md#t57003057-037
[t57003057-039]: vues/references-hfr-2019.md#t57003057-039
[t57003057-040]: vues/references-hfr-2019.md#t57003057-040
[t57003057-041]: vues/references-hfr-2019.md#t57003057-041
[t58377840-005]: vues/references-hfr-2019.md#t58377840-005
[t58494950-003]: vues/references-hfr-2020.md#t58494950-003
[t58494950-004]: vues/references-hfr-2020.md#t58494950-004
[t58497490-004]: vues/references-hfr-2020.md#t58497490-004
[t66225992-005]: vues/references-hfr-2022.md#t66225992-005
[t72960090-001]: vues/references-hfr-2025.md#t72960090-001
[t73867083-031]: vues/references-hfr-2025.md#t73867083-031
[t74556255-009]: vues/references-hfr-2026.md#t74556255-009
[t74556255-010]: vues/references-hfr-2026.md#t74556255-010
[t74556255-011]: vues/references-hfr-2026.md#t74556255-011
[t74556255-013]: vues/references-hfr-2026.md#t74556255-013
[t74653641-005]: vues/references-hfr-2026.md#t74653641-005
[t74653641-016]: vues/references-hfr-2026.md#t74653641-016
[t74653641-019]: vues/references-hfr-2026.md#t74653641-019
[t74653641-020]: vues/references-hfr-2026.md#t74653641-020
[t74653641-023]: vues/references-hfr-2026.md#t74653641-023
[t74653641-024]: vues/references-hfr-2026.md#t74653641-024
[t74653641-031]: vues/references-hfr-2026.md#t74653641-031
[t74653641-036]: vues/references-hfr-2026.md#t74653641-036
[t74653641-037]: vues/references-hfr-2026.md#t74653641-037
[t74653641-065]: vues/references-hfr-2026.md#t74653641-065
[t74653641-108]: vues/references-hfr-2026.md#t74653641-108
[t74653641-109]: vues/references-hfr-2026.md#t74653641-109
[t7643043-008]: vues/references-hfr-2006.md#t7643043-008
[t7643043-021]: vues/references-hfr-2006.md#t7643043-021
[t7643043-026]: vues/references-hfr-2006.md#t7643043-026
[t7651479-002]: vues/references-hfr-2006.md#t7651479-002
[t7651479-003]: vues/references-hfr-2006.md#t7651479-003
[t7651479-005]: vues/references-hfr-2006.md#t7651479-005
[t7651479-006]: vues/references-hfr-2006.md#t7651479-006
[t7651479-009]: vues/references-hfr-2006.md#t7651479-009
[t7651479-010]: vues/references-hfr-2006.md#t7651479-010
[t7742889-008]: vues/references-hfr-2006.md#t7742889-008
[t7764278-010]: vues/references-hfr-2006.md#t7764278-010
[t8525564-020]: vues/references-hfr-2006.md#t8525564-020
[t8525564-029]: vues/references-hfr-2006.md#t8525564-029
[t8525564-033]: vues/references-hfr-2006.md#t8525564-033
[t8525564-037]: vues/references-hfr-2006.md#t8525564-037
[t8525564-040]: vues/references-hfr-2006.md#t8525564-040
[t8531967-006]: vues/references-hfr-2006.md#t8531967-006
[t8531967-010]: vues/references-hfr-2006.md#t8531967-010
[t8531967-014]: vues/references-hfr-2006.md#t8531967-014
[t8558338-010]: vues/references-hfr-2006.md#t8558338-010
[t8718923-001]: vues/references-hfr-2006.md#t8718923-001
[t8718923-007]: vues/references-hfr-2006.md#t8718923-007
[t8719593-020]: vues/references-hfr-2006.md#t8719593-020
[t8785463-001]: vues/references-hfr-2006.md#t8785463-001
[t8785463-005]: vues/references-hfr-2006.md#t8785463-005
[t8785463-008]: vues/references-hfr-2006.md#t8785463-008
[t8785463-009]: vues/references-hfr-2006.md#t8785463-009
[t8785463-013]: vues/references-hfr-2006.md#t8785463-013
[t8785463-015]: vues/references-hfr-2006.md#t8785463-015
[t8785463-025]: vues/references-hfr-2006.md#t8785463-025
[t8785463-027]: vues/references-hfr-2006.md#t8785463-027
[t8804759-002]: vues/references-hfr-2006.md#t8804759-002
[t8834348-004]: vues/references-hfr-2006.md#t8834348-004
[t8864816-004]: vues/references-hfr-2006.md#t8864816-004
[t8864816-013]: vues/references-hfr-2006.md#t8864816-013
[t8931427-004]: vues/references-hfr-2006.md#t8931427-004
[t9838477-005]: vues/references-hfr-2006.md#t9838477-005
[t9842698-002]: vues/references-hfr-2006.md#t9842698-002
[t9842698-004]: vues/references-hfr-2006.md#t9842698-004
[t9842698-008]: vues/references-hfr-2006.md#t9842698-008
[t9842698-014]: vues/references-hfr-2006.md#t9842698-014
[t9842698-015]: vues/references-hfr-2006.md#t9842698-015
[t9842698-017]: vues/references-hfr-2006.md#t9842698-017
[t9842698-019]: vues/references-hfr-2006.md#t9842698-019
[trajet.jalons]: vues/parametres-mission.md#trajet.jalons
[trajet.vitesse_pointe]: vues/parametres-mission.md#trajet.vitesse_pointe
