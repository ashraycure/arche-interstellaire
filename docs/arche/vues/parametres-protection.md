<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Protection, risques et pannes

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/protection.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="bouclier_eau.definition"></a>ce qu'est le bouclier d'eau (`bouclier_eau.definition`) | double cône gris placé de part et d'autre de la corolle, derrière le corps : un cône arrière sous les pétales, une jupe évasée autour de leur attache | sourcé | actuel | 2026-05 | [t74653641-017], [t55774363-045], [t55774363-046], [t58377840-005] | « collerette » : disque droit au centre et cône tronqué à 45° ouvert vers l'avant ; le cône arrière est alors un film réfléchissant (2008-11) ; disque plan contre la face arrière et rebord incliné vers l'avant, sans cône arrière (2011-10 à 2015-05) | [09], [12] |
| <a id="bouclier_eau.role"></a>ce que le bouclier d'eau arrête (`bouclier_eau.role`) — A1 et A2 pour les neutrons ; au freinage, la fusion proton-bore 11 n'en produirait pas | les neutrons thermalisés venant de la corolle, et le rayonnement gamma | sourcé | actuel | 2026-05 | [t74653641-016], [t49830828-017], [fs-3930704-007], [sp-1299-001] |  | [12] |
| <a id="bouclier_eau.composition"></a>liquide du bouclier d'eau (`bouclier_eau.composition`) | eau borée, au bore 10 | sourcé | actuel | 2026-05 | [t74653641-017], [t74653641-016], [t74653641-036] | eau, avec bore 10 dissous en option (2008-11) | [12] |
| <a id="bouclier_eau.epaisseur"></a>épaisseur d'eau borée (`bouclier_eau.epaisseur`) | 0,5 à 1 m | sourcé | actuel | 2026-05 | [t74653641-021], [t74653641-022] |  | [01], [02], [12] |
| <a id="bouclier_eau.inclinaison_jupe"></a>angle de la jupe avec l'axe (`bouclier_eau.inclinaison_jupe`) | 60 ° | sourcé | actuel | 2019-02 | [t42071033-073], [fs-4597112-014], [t33552392-028], [fs-3737252-041], [t55774363-046] | 45 ° (2008-11) | [02], [12], [20] |
| <a id="bouclier_eau.sens_jupe"></a>côté vers lequel la jupe s'évase (`bouclier_eau.sens_jupe`) | vers la corolle, donc vers l'arrière au départ | sourcé | actuel | 2026-05 | [t55774363-046], [t74653641-106], [fs-5731417-036], [t49841072-059] | vers l'avant, par-dessus le quart arrière du corps (2008-11 à 2015-05) | [02], [12], [18], [20] |
| <a id="bouclier_eau.angle_jupe_corolle"></a>angle entre la jupe et les pétales (`bouclier_eau.angle_jupe_corolle`) | 30 ° | déduit | actuel | 2019-02 | [t55774363-046], [t55774363-048] | 90 ° (2011-10 à 2015-05) | [12] |
| <a id="bouclier_eau.inclinaison_cone"></a>angle du cône arrière avec l'axe (`bouclier_eau.inclinaison_cone`) | ~ 30 ° | déduit | actuel | 2019-02 | [t55774363-047], [t74653641-109] |  | [12] |
| <a id="bouclier_eau.surface_jupe"></a>surface de la jupe (`bouclier_eau.surface_jupe`) | 99 km² | déduit | actuel | 2019-02 | [t55774363-046] | 127 km² (2008-11) | [12] |
| <a id="bouclier_eau.surface_cone"></a>surface du cône arrière (`bouclier_eau.surface_cone`) | 152 km² | déduit | actuel | 2019-02 | [t55774363-047], [t74653641-109] | 74 km² (2008-11) | [12] |
| <a id="bouclier_eau.surface"></a>surface totale du bouclier d'eau (`bouclier_eau.surface`) | 251 km² | déduit | actuel | 2019-02 | [t55774363-046], [t55774363-047] | 206 km² (2008-11) | [12] |
| <a id="bouclier_eau.masse_eau"></a>masse d'eau borée à l'épaisseur annoncée (`bouclier_eau.masse_eau`) | ≈ 0,13 à 0,25 Gt | déduit | actuel | 2026-05 | [t74653641-021], [t74653641-022] |  | [10], [12] |
| <a id="bouclier_eau.masse_bore_10"></a>masse de bore 10 à charger au départ pour capturer les neutrons (`bouclier_eau.masse_bore_10`) — au départ | ~ 2,9 Gt | sourcé | actuel | 2026-05 | [t74653641-035] |  | [10], [12] |
| <a id="bouclier_eau.paroi_solide"></a>matériau de la paroi qui contient l'eau (`bouclier_eau.paroi_solide`) | graphite | sourcé | envisage | 2008-11 | [cs-112268-070], [cs-112268-053] | bore 10 (2008-11) | [12] |
| <a id="bouclier_eau.rotation"></a>rotation du bouclier d'eau (`bouclier_eau.rotation`) | fixe : il ne tourne pas avec le corps | sourcé | actuel | 2008-11 | [cs-112268-018], [cs-112268-020] |  | [12] |
| <a id="bouclier_eau.position_phases"></a>place du bouclier d'eau selon la phase (`bouclier_eau.position_phases`) | toujours entre la corolle et le corps : à la poupe pendant l'accélération et le vol libre, à la proue pendant le freinage | sourcé | actuel | 2013-04 | [fs-4477172-058], [pdf-t43183187-01-110], [fs-5731417-035] |  | [02], [09], [12] |
| <a id="bouclier_eau.devenir_eau"></a>ce que devient l'eau du bouclier après une phase propulsive (`bouclier_eau.devenir_eau`) | réintégrée dans les océans de l'arche | sourcé | actuel | 2008-11 | [cs-112268-028], [cs-112268-026] |  | [12] |
| <a id="impact.seuil_serieux"></a>taille à partir de laquelle un choc est « sérieux » (`impact.seuil_serieux`) | ≥ 1 cm | sourcé | actuel | 2012-02 | [fs-3927766-001], [t17527282-042], [sp-911-046], [sp-ce232-010] |  | [12] |
| <a id="impact.seuil_tres_severe"></a>taille à partir de laquelle un seul choc peut mettre l'arche en situation critique (`impact.seuil_tres_severe`) | ≥ 1 m | sourcé | actuel | 2009-02 | [t17527282-043], [sp-911-047] |  | [12] |
| <a id="impact.seuil_destruction"></a>taille du corps capable de détruire la structure (`impact.seuil_destruction`) — à pleine vitesse, au freinage, bouclier carburant aminci | ≈ 10 m | sourcé | actuel | 2025-05 | [t72960090-004] |  | [12] |
| <a id="impact.seuil_evacuation"></a>taille du corps dans le scénario d'évacuation immédiate (`impact.seuil_evacuation`) — choc transverse à vitesse maximale | ≈ 100 m | sourcé | envisage | 2019-07 | [t57003057-038], [t57003057-037] |  | [12] |
| <a id="impact.rapport_cratere"></a>profondeur du cratère dans la glace, rapportée à la taille du projectile, selon l'auteur (`impact.rapport_cratere`) | ≈ 500 | sourcé | actuel | 2012-02 | [fs-3927766-006], [fs-3927766-007], [fs-3927766-008], [fs-3927766-009], [fs-3927766-010] |  | [12] |
| <a id="impact.rapport_cratere_recalcule"></a>même rapport, recalculé à la vitesse de croisière actuelle (`impact.rapport_cratere_recalcule`) | ≈ 165 | déduit | actuel | 2026-05 | [fs-3927766-004], [fs-3927766-005], [t74653641-065] |  | [12] |
| <a id="impact.energie_1cm"></a>énergie d'un choc avec une bille de 1 cm (`impact.energie_1cm`) — vol libre, 3000 km/s, densité 1 | 2,4 GJ | déduit | actuel | 2026-05 | [t74653641-065], [fs-3927766-001] |  | [12] |
| <a id="impact.energie_1m"></a>énergie d'un choc avec un corps de 1 m (`impact.energie_1m`) — vol libre, 3000 km/s, densité 1 | 2,4 PJ | déduit | actuel | 2026-05 | [t74653641-065], [t17527282-043] |  | [12] |
| <a id="impact.energie_10m"></a>énergie d'un choc avec un corps de 10 m (`impact.energie_10m`) — début du freinage, 3000 km/s, densité 1 | 2,4 EJ | déduit | actuel | 2026-05 | [t74653641-065], [t72960090-004] |  | [12] |
| <a id="impact.taille_arretee_a1"></a>plus gros projectile arrêté par le bouclier carburant au départ (`impact.taille_arretee_a1`) — A1, début ; choc de face, près de l'axe | ≈ 16 m | déduit | actuel | 2019-02 | [fs-3927766-010], [t55774363-039], [t55774363-040] |  | [12] |
| <a id="impact.taille_arretee_a2"></a>plus gros projectile arrêté par le bouclier carburant en début de A2 (`impact.taille_arretee_a2`) — A2, début | ≈ 1,7 m | déduit | actuel | 2026-05 | [fs-3927766-010], [t74653641-092] |  | [12] |
| <a id="impact.taille_arretee_b"></a>plus gros projectile arrêté par le bouclier carburant en vol libre (`impact.taille_arretee_b`) — B | ≈ 0,5 m | déduit | actuel | 2026-05 | [fs-3927766-010], [t74653641-093] |  | [12] |
| <a id="impact.part_flancs"></a>part des chocs qui touchent les flancs plutôt que le bouclier (`impact.part_flancs`) — vol libre à 4500 km/s, projectile à 20 km/s tout à fait transverse | ≤ 0,4 % | sourcé | actuel | 2006-10 | [t9838477-003], [t9838477-005] |  | [12] |
| <a id="impact.taille_perforante_lente"></a>taille du projectile cohérent qui percerait l'arche de part en part à 10 km/s (`impact.taille_perforante_lente`) — densité 2, arche à vitesse interplanétaire, deux parois de 50 m et deux océans de 30 m | ~ 2 à 3 m | sourcé | actuel | 2006-11 | [t9842698-006], [t9842698-009], [t9842698-010] |  | [12] |
| <a id="impact.micro_impacts"></a>micrométéorites reçues par jour (`impact.micro_impacts`) — dans le Système solaire | ≈ 500000 | sourcé | actuel | 2008-02 | [t13971229-010], [t13971229-006], [t13971229-009] |  | [12] |
| <a id="impact.energie_micro_impact"></a>énergie d'un micro-impact (`impact.energie_micro_impact`) — dans le Système solaire, avant l'accélération | ≤ 10 J | sourcé | actuel | 2008-02 | [t13971229-013] |  | [12] |
| <a id="impact.intervalle_brique"></a>temps moyen entre deux rencontres avec un corps de la taille d'une brique (`impact.intervalle_brique`) — dans le Système solaire ; au moins 100 fois plus rare entre les étoiles (t13971229-005) | ≈ 10000 an | sourcé | actuel | 2008-02 | [t13971229-004] |  | [12] |
| <a id="impact.risque_ceinture"></a>probabilité de heurter un corps de plus de 1 cm en traversant la ceinture d'astéroïdes (`impact.risque_ceinture`) | ≤ 0,001 | sourcé | actuel | 2009-08 | [fs-2518356-014] |  | [12] |
| <a id="radar.position"></a>place des antennes radar (`radar.position`) | très grandes paraboles apposées sur le bouclier carburant, à la proue | sourcé | actuel | 2013-06 | [fs-4537064-027], [sp-ce164-017], [fs-671701-002] |  | [10], [12] |
| <a id="radar.diametre"></a>diamètre d'une parabole radar (`radar.diametre`) | ~ 200 m | sourcé | actuel | 2009-02 | [t17527282-076], [sp-911-078] |  | [02], [12], [18] |
| <a id="radar.nombre_dessine"></a>nombre de paraboles radar dessinées (`radar.nombre_dessine`) | 12 | extrapolé | envisage |  |  |  | [02], [12], [18] |
| <a id="radar.rayon_cercle"></a>rayon du cercle sur lequel les paraboles sont posées, face avant du bouclier carburant (`radar.rayon_cercle`) | 3000 m | extrapolé | envisage |  |  |  | [02], [12], [18] |
| <a id="radar.puissance"></a>puissance émise par le radar de proue (`radar.puissance`) | 1 MW | sourcé | actuel | 2009-02 | [t17527282-073], [sp-911-076] |  | [12] |
| <a id="radar.longueur_onde"></a>longueur d'onde du radar (`radar.longueur_onde`) | 1 µm | sourcé | actuel | 2009-02 | [t17527282-075], [sp-911-077] |  | [12] |
| <a id="radar.gain"></a>gain de l'antenne (`radar.gain`) | ≈ 1e+18 | sourcé | actuel | 2009-02 | [t17527282-077] |  | [12] |
| <a id="radar.portee_1cm2"></a>portée du radar pour une cible de 1 cm² (`radar.portee_1cm2`) | ~ 3000000 km | sourcé | actuel | 2009-02 | [t17527282-081], [sp-911-082] |  | [12] |
| <a id="radar.portee_1m2"></a>portée du radar pour une cible de 1 m² (`radar.portee_1m2`) | ~ 30000000 km | sourcé | actuel | 2009-02 | [t17527282-083], [sp-911-083] |  | [12] |
| <a id="radar.preavis"></a>préavis de détection nécessaire (`radar.preavis`) | ≥ 2 h | sourcé | actuel | 2009-02 | [t17527282-069], [sp-911-071] | 200 j (2006-06) | [12] |
| <a id="evitement.duree"></a>temps pour écarter l'arche de son rayon hors tout, selon l'auteur (`evitement.duree`) — arche de 100 Gt, 10 Mt de poussée, corolle orientée de 10° | ~ 4000 s | sourcé | actuel | 2013-06 | [fs-4537064-022] | 1 h (2007-02) ; 2 h (2009-02) ; 2200 s (2012-02) | [12] |
| <a id="evitement.duree_vol_libre"></a>temps pour écarter l'arche de son rayon hors tout, avec les masses et la poussée actuelles (`evitement.duree_vol_libre`) — vol libre, poussée de fin de A2 (0,7 Mt), corolle orientée de 10° | ≈ 6,2 h | déduit | actuel | 2026-05 | [fs-4537064-022], [t74653641-059], [fs-4595042-003] |  | [12], [18] |
| <a id="evitement.debattement_duree"></a>temps pour orienter la corolle et remettre les moteurs à pleine puissance (`evitement.debattement_duree`) | quelques minutes | sourcé | actuel | 2009-02 | [t17527282-055], [t17527282-058], [fs-4537064-028], [fs-5456756-006] |  | [12] |
| <a id="evitement.delai_mobilisation"></a>délai dans lequel l'arche doit pouvoir manœuvrer (`evitement.delai_mobilisation`) | ≤ 1 h | sourcé | actuel | 2013-06 | [fs-4537064-030] |  | [12] |
| <a id="evitement.exercices_par_an"></a>exercices d'évitement par an (`evitement.exercices_par_an`) | 1 | sourcé | envisage | 2016-01 | [t17527282-060], [sp-911-063], [fs-5456756-007], [t38654176-003] |  | [12] |
| <a id="cone_danger.vitesse_transverse"></a>vitesse transverse des poussières et petits corps (`cone_danger.vitesse_transverse`) | ≈ 20 km/s | sourcé | actuel | 2012-02 | [fs-3929258-011], [t9838477-001] |  | [12] |
| <a id="cone_danger.demi_angle"></a>demi-angle du cône à surveiller devant l'arche (`cone_danger.demi_angle`) — vol libre | 0,38 ° | déduit | actuel | 2026-05 | [fs-3929258-004], [fs-3929258-011], [t74653641-065] |  | [12] |
| <a id="cone_danger.longueur"></a>longueur du cône de danger, selon l'auteur (`cone_danger.longueur`) — 4500 km/s | ~ 18000000 km | sourcé | actuel | 2013-06 | [fs-4537064-023], [fs-4537064-024] | 30000000 km (2009-02) ; 10000000 km (2012-02) | [12] |
| <a id="cone_danger.longueur_vol_libre"></a>longueur du cône de danger avec les valeurs actuelles (`cone_danger.longueur_vol_libre`) — vol libre | ≈ 67000000 km | déduit | actuel | 2026-05 | [fs-4537064-024], [t74653641-065] |  | [12], [18] |
| <a id="canon.definition"></a>ce qu'est le canon (`canon.definition`) | accélérateur électromagnétique logé le long du mât, côté proue, qui lance de petits projectiles métalliques | sourcé | envisage | 2014-05 | [t38300570-012], [t33436839-023], [t17527282-045], [t17527282-046], [sp-ce164-024] |  | [12] |
| <a id="canon.longueur"></a>longueur du canon (`canon.longueur`) | ~ 10 km | sourcé | envisage | 2013-02 | [t33436839-024] |  | [12] |
| <a id="canon.vitesse_projectile"></a>vitesse des projectiles du canon (`canon.vitesse_projectile`) | ≈ plusieurs kilomètres par seconde | sourcé | envisage | 2009-02 | [t17527282-046], [sp-911-050] |  | [12] |
| <a id="canon.usage"></a>emplois du canon (`canon.usage`) | pulvériser une cible décimétrique ou plus, disperser un nuage de paillettes réfléchissantes pour le tir radar à retournement temporel, lancer les nanosondes | sourcé | envisage | 2014-05 | [t38300570-011], [t17527282-047], [t17527282-049], [sp-911-051] |  | [12] |
| <a id="breche.diametre_reference"></a>diamètre du trou dans les calculs de fuite (`breche.diametre_reference`) | 10 m | sourcé | actuel | 2013-04 | [sn-atmosphere-de-l-arche-014], [t33454126-053], [t17527282-089] |  | [12] |
| <a id="breche.duree_seuil"></a>temps pour perdre un dix-millième de la pression, seuil de réaction (`breche.duree_seuil`) — trou de 10 m | 42 min | sourcé | actuel | 2013-04 | [sn-atmosphere-de-l-arche-015], [sn-atmosphere-de-l-arche-016], [t17527282-090], [t33454126-051] |  | [12] |
| <a id="breche.duree_millieme"></a>temps pour perdre un millième de la pression (`breche.duree_millieme`) — trou de 10 m | 7 h | sourcé | actuel | 2013-04 | [sn-atmosphere-de-l-arche-017], [t17527282-092] |  | [12] |
| <a id="breche.duree_centieme"></a>temps pour perdre 1 % de la pression (`breche.duree_centieme`) — trou de 10 m | 3 j | sourcé | actuel | 2013-04 | [sn-atmosphere-de-l-arche-018], [t17527282-093] |  | [12] |
| <a id="breche.duree_moitie"></a>temps pour perdre la moitié de la pression (`breche.duree_moitie`) — trou de 10 m | 205 j | sourcé | actuel | 2013-04 | [sn-atmosphere-de-l-arche-019], [t17527282-094] |  | [12] |
| <a id="breche.duree_armstrong"></a>temps pour atteindre la limite d'Armstrong (0,062 atm) (`breche.duree_armstrong`) — trou de 10 m, u = 200 m/s | ~ 1200 j | sourcé | actuel | 2013-04 | [sn-atmosphere-de-l-arche-020], [t17527282-095] |  | [12] |
| <a id="breche.diametre_critique"></a>diamètre du trou qui viderait l'arche de son air en un jour (`breche.diametre_critique`) | ≥ 200 m | sourcé | actuel | 2006-06 | [t8785463-006], [fs-671701-001] |  | [12] |
| <a id="breche.delai_colmatage"></a>délai pour amener un morceau intact du voile sur la brèche (`breche.delai_colmatage`) — parois radiales | ≤ 0,5 h | sourcé | actuel | 2013-02 | [t33454126-050], [fs-3737252-034], [t17527523-008] |  | [12] |
| <a id="breche.pression_voile"></a>pression que le voile doit retenir sur une brèche (`breche.pression_voile`) — parois radiales | ≤ 1 bar | sourcé | actuel | 2013-02 | [t33454126-048], [fs-3737252-035], [t17527523-007] |  | [12] |
| <a id="breche.pression_sous_ocean"></a>pression à contenir au droit d'une brèche sous l'océan (`breche.pression_sous_ocean`) | ~ 4 bar | sourcé | actuel | 2006-11 | [t9842698-016] |  | [12] |
| <a id="breche.vitesse_eau"></a>vitesse de l'eau de l'océan à la sortie d'une brèche (`breche.vitesse_eau`) | ≈ 30 m/s | sourcé | actuel | 2006-11 | [t9842698-013] |  | [12] |
| <a id="breche.part_paroi_proue"></a>part des grands trous qui se trouveraient sur la paroi radiale de proue (`breche.part_paroi_proue`) — accélération et vol libre | ≥ 99 % | sourcé | actuel | 2009-02 | [t17527523-001] |  | [12] |
| <a id="breche.reparation_torons"></a>comment une grande brèche se répare (`breche.reparation_torons`) | voile plaqué sur le trou, circuits d'eau des torons sectionnés isolés, puis repousse des torons | sourcé | actuel | 2011-10 | [fs-3737252-034], [t17527523-004], [t17527523-008], [t17527523-009] |  |  |
| <a id="rayonnement.dose"></a>débit de dose dans l'arche (`rayonnement.dose`) | ≈ de 1 à 5 mSv par an, comme à la surface de la mer | sourcé | actuel | 2016-11 | [fs-5749859-002], [t66225992-005] |  | [12] |
| <a id="rayonnement.ecran_radial"></a>masse de matière entre l'espace et le sol, paroi et océan (`rayonnement.ecran_radial`) | 65 t/m² | déduit | actuel | 2022-06 | [fs-5749767-006], [fs-5752025-003], [fs-1010703-023] |  | [12] |
| <a id="rayonnement.ecran_fonds"></a>masse de matière entre l'espace et l'air, à travers un fond du corps (`rayonnement.ecran_fonds`) | 13 t/m² | déduit | actuel | 2015-04 | [sp-1316-049], [sp-1316-052], [t41618608-009] |  | [12] |
| <a id="rayonnement.ecran_moyeu"></a>masse de matière autour du Moyeu une fois séparé du corps (`rayonnement.ecran_moyeu`) | 10 t/m² | déduit | actuel | 2019-07 | [t57003057-008], [t57003057-010], [fs-5749767-008] |  | [12] |
| <a id="rayonnement.ecran_avant_vol_libre"></a>masse de glace devant l'arche en vol libre (`rayonnement.ecran_avant_vol_libre`) — B ; plusieurs kilomètres de glace au départ, rien à l'avant au freinage | ≈ 220 t/m² | déduit | actuel | 2026-05 | [t74653641-093], [fs-5752025-004] |  | [12] |
| <a id="rayonnement.bouclier_magnetique"></a>bouclier magnétique (`rayonnement.bouclier_magnetique`) | aucun : protection passive par la glace, la paroi et l'eau | sourcé | actuel | 2007-10 | [t8864816-003], [t8525564-020], [sp-ce232-005], [sp-c19690-025] |  | [12] |
| <a id="redondance.exemplaires"></a>exemplaires de chaque système vital (`redondance.exemplaires`) | 4 | sourcé | actuel | 2025-05 | [t72960090-002], [t58494950-006], [fs-4537064-050] | 3 (2006-02) | [09], [12] |
| <a id="redondance.roles"></a>rôle des quatre exemplaires (`redondance.roles`) | en fonctionnement, jumeau pour le remplacement à chaud, démonté pour maintenance, hors tension, prêt à prendre la relève | sourcé | actuel | 2020-01 | [t58494950-005], [fs-4537064-051] |  | [09], [12] |
| <a id="panne.rotation"></a>panne de la rotation (`panne.rotation`) | impossible : le corps continue indéfiniment sur sa lancée | sourcé | actuel | 2006-02 | [t7647180-023], [t7647180-024] |  | [12] |
| <a id="panne.refroidissement_survie"></a>temps avant la mort de chaleur sans refroidissement (`panne.refroidissement_survie`) — 100 GW continuent d'entrer | ≤ moins de 6 mois | sourcé | actuel | 2015-09 | [t43299857-017] |  | [11], [12] |
| <a id="panne.energie"></a>effet d'une perte totale d'énergie (`panne.energie`) | arche dans le noir, arrêt de la photosynthèse, mort de l'écosystème à très courte échéance ; les parois tiendraient un siècle ou deux | sourcé | actuel | 2015-09 | [t43299857-009], [t43299857-010], [t43299857-011] |  | [12] |
| <a id="panne.moteur_choc_metrique"></a>part de la propulsion détruite par un choc métrique (`panne.moteur_choc_metrique`) | ≈ 1e-06 | sourcé | actuel | 2006-06 | [t8785463-003], [cs-18384-006] |  |  |
| <a id="explosif.resistance"></a>tenue de l'arche à une bombe (`explosif.resistance`) | plusieurs tonnes d'explosifs ne causent pas de dégât irrémédiable ; plusieurs kilotonnes seraient nécessaires pour percer la paroi | sourcé | actuel | 2025-05 | [t72960090-003], [sp-c26703-024], [t53432851-002], [t16798519-001] |  | [12] |
| <a id="epidemie.parades"></a>parades contre une épidémie à bord (`epidemie.parades`) | surveillance automatique des germes, sur les surfaces et dans l'air, antiviral conçu en quelques jours, isolement | sourcé | envisage | 2009-02 | [t17447280-006], [t17447280-002], [t17447280-003], [t17447280-005] |  | [12] |
| <a id="repli.lieu"></a>refuge en cas de ruine du corps (`repli.lieu`) | le Moyeu, seul canot de sauvetage ; toute la population y embarque, on le désaccouple du corps en gardant mât, corolle et carburant | sourcé | actuel | 2019-07 | [t57003057-001], [t57003057-039], [t57003057-040], [fs-4537064-061], [fs-5744626-035] |  | [12] |
| <a id="repli.duree_habitable"></a>durée pendant laquelle on doit pouvoir vivre dans le Moyeu (`repli.duree_habitable`) | ≥ 100 an | sourcé | actuel | 2007-06 | [sp-867-021] |  | [12] |
| <a id="repli.facteur_acceleration"></a>gain d'accélération avec le Moyeu seul (`repli.facteur_acceleration`) | ≈ 100 | sourcé | envisage | 2010-10 | [fs-3230222-009] | 50 (2006-02) | [12] |
| <a id="repli.evacuation_navettes"></a>durée d'une évacuation par les navettes (`repli.evacuation_navettes`) | ~ 1 an | sourcé | actuel | 2006-06 | [fs-671026-019] |  | [12] |

[cs-112268-018]: references-astronautique.md#cs-112268-018
[cs-112268-020]: references-astronautique.md#cs-112268-020
[cs-112268-026]: references-astronautique.md#cs-112268-026
[cs-112268-028]: references-astronautique.md#cs-112268-028
[cs-112268-053]: references-astronautique.md#cs-112268-053
[cs-112268-070]: references-astronautique.md#cs-112268-070
[cs-18384-006]: references-astronautique.md#cs-18384-006
[fs-1010703-023]: references-futura-2007.md#fs-1010703-023
[fs-2518356-014]: references-futura-2009.md#fs-2518356-014
[fs-3230222-009]: references-futura-2010.md#fs-3230222-009
[fs-3737252-034]: references-futura-2011.md#fs-3737252-034
[fs-3737252-035]: references-futura-2011.md#fs-3737252-035
[fs-3737252-041]: references-futura-2011.md#fs-3737252-041
[fs-3927766-001]: references-futura-2012.md#fs-3927766-001
[fs-3927766-004]: references-futura-2012.md#fs-3927766-004
[fs-3927766-005]: references-futura-2012.md#fs-3927766-005
[fs-3927766-006]: references-futura-2012.md#fs-3927766-006
[fs-3927766-007]: references-futura-2012.md#fs-3927766-007
[fs-3927766-008]: references-futura-2012.md#fs-3927766-008
[fs-3927766-009]: references-futura-2012.md#fs-3927766-009
[fs-3927766-010]: references-futura-2012.md#fs-3927766-010
[fs-3929258-004]: references-futura-2012.md#fs-3929258-004
[fs-3929258-011]: references-futura-2012.md#fs-3929258-011
[fs-3930704-007]: references-futura-2012.md#fs-3930704-007
[fs-4477172-058]: references-futura-2013.md#fs-4477172-058
[fs-4537064-022]: references-futura-2013.md#fs-4537064-022
[fs-4537064-023]: references-futura-2013.md#fs-4537064-023
[fs-4537064-024]: references-futura-2013.md#fs-4537064-024
[fs-4537064-027]: references-futura-2013.md#fs-4537064-027
[fs-4537064-028]: references-futura-2013.md#fs-4537064-028
[fs-4537064-030]: references-futura-2013.md#fs-4537064-030
[fs-4537064-050]: references-futura-2013.md#fs-4537064-050
[fs-4537064-051]: references-futura-2013.md#fs-4537064-051
[fs-4537064-061]: references-futura-2013.md#fs-4537064-061
[fs-4595042-003]: references-futura-2013.md#fs-4595042-003
[fs-4597112-014]: references-futura-2013.md#fs-4597112-014
[fs-5456756-006]: references-futura-2016.md#fs-5456756-006
[fs-5456756-007]: references-futura-2016.md#fs-5456756-007
[fs-5731417-035]: references-futura-2016.md#fs-5731417-035
[fs-5731417-036]: references-futura-2016.md#fs-5731417-036
[fs-5744626-035]: references-futura-2016.md#fs-5744626-035
[fs-5749767-006]: references-futura-2016.md#fs-5749767-006
[fs-5749767-008]: references-futura-2016.md#fs-5749767-008
[fs-5749859-002]: references-futura-2016.md#fs-5749859-002
[fs-5752025-003]: references-futura-2016.md#fs-5752025-003
[fs-5752025-004]: references-futura-2016.md#fs-5752025-004
[fs-671026-019]: references-futura-2006.md#fs-671026-019
[fs-671701-001]: references-futura-2006.md#fs-671701-001
[fs-671701-002]: references-futura-2006.md#fs-671701-002
[pdf-t43183187-01-110]: references-pdf.md#pdf-t43183187-01-110
[sn-atmosphere-de-l-arche-014]: references-pages.md#sn-atmosphere-de-l-arche-014
[sn-atmosphere-de-l-arche-015]: references-pages.md#sn-atmosphere-de-l-arche-015
[sn-atmosphere-de-l-arche-016]: references-pages.md#sn-atmosphere-de-l-arche-016
[sn-atmosphere-de-l-arche-017]: references-pages.md#sn-atmosphere-de-l-arche-017
[sn-atmosphere-de-l-arche-018]: references-pages.md#sn-atmosphere-de-l-arche-018
[sn-atmosphere-de-l-arche-019]: references-pages.md#sn-atmosphere-de-l-arche-019
[sn-atmosphere-de-l-arche-020]: references-pages.md#sn-atmosphere-de-l-arche-020
[sp-1299-001]: references-strangepaths.md#sp-1299-001
[sp-1316-049]: references-strangepaths.md#sp-1316-049
[sp-1316-052]: references-strangepaths.md#sp-1316-052
[sp-867-021]: references-strangepaths.md#sp-867-021
[sp-911-046]: references-strangepaths.md#sp-911-046
[sp-911-047]: references-strangepaths.md#sp-911-047
[sp-911-050]: references-strangepaths.md#sp-911-050
[sp-911-051]: references-strangepaths.md#sp-911-051
[sp-911-063]: references-strangepaths.md#sp-911-063
[sp-911-071]: references-strangepaths.md#sp-911-071
[sp-911-076]: references-strangepaths.md#sp-911-076
[sp-911-077]: references-strangepaths.md#sp-911-077
[sp-911-078]: references-strangepaths.md#sp-911-078
[sp-911-082]: references-strangepaths.md#sp-911-082
[sp-911-083]: references-strangepaths.md#sp-911-083
[sp-c19690-025]: references-strangepaths.md#sp-c19690-025
[sp-c26703-024]: references-strangepaths.md#sp-c26703-024
[sp-ce164-017]: references-strangepaths.md#sp-ce164-017
[sp-ce164-024]: references-strangepaths.md#sp-ce164-024
[sp-ce232-005]: references-strangepaths.md#sp-ce232-005
[sp-ce232-010]: references-strangepaths.md#sp-ce232-010
[t13971229-004]: references-hfr-2008.md#t13971229-004
[t13971229-006]: references-hfr-2008.md#t13971229-006
[t13971229-009]: references-hfr-2008.md#t13971229-009
[t13971229-010]: references-hfr-2008.md#t13971229-010
[t13971229-013]: references-hfr-2008.md#t13971229-013
[t16798519-001]: references-hfr-2008.md#t16798519-001
[t17447280-002]: references-hfr-2009.md#t17447280-002
[t17447280-003]: references-hfr-2009.md#t17447280-003
[t17447280-005]: references-hfr-2009.md#t17447280-005
[t17447280-006]: references-hfr-2009.md#t17447280-006
[t17527282-042]: references-hfr-2009.md#t17527282-042
[t17527282-043]: references-hfr-2009.md#t17527282-043
[t17527282-045]: references-hfr-2009.md#t17527282-045
[t17527282-046]: references-hfr-2009.md#t17527282-046
[t17527282-047]: references-hfr-2009.md#t17527282-047
[t17527282-049]: references-hfr-2009.md#t17527282-049
[t17527282-055]: references-hfr-2009.md#t17527282-055
[t17527282-058]: references-hfr-2009.md#t17527282-058
[t17527282-060]: references-hfr-2009.md#t17527282-060
[t17527282-069]: references-hfr-2009.md#t17527282-069
[t17527282-073]: references-hfr-2009.md#t17527282-073
[t17527282-075]: references-hfr-2009.md#t17527282-075
[t17527282-076]: references-hfr-2009.md#t17527282-076
[t17527282-077]: references-hfr-2009.md#t17527282-077
[t17527282-081]: references-hfr-2009.md#t17527282-081
[t17527282-083]: references-hfr-2009.md#t17527282-083
[t17527282-089]: references-hfr-2009.md#t17527282-089
[t17527282-090]: references-hfr-2009.md#t17527282-090
[t17527282-092]: references-hfr-2009.md#t17527282-092
[t17527282-093]: references-hfr-2009.md#t17527282-093
[t17527282-094]: references-hfr-2009.md#t17527282-094
[t17527282-095]: references-hfr-2009.md#t17527282-095
[t17527523-001]: references-hfr-2009.md#t17527523-001
[t17527523-004]: references-hfr-2009.md#t17527523-004
[t17527523-007]: references-hfr-2009.md#t17527523-007
[t17527523-008]: references-hfr-2009.md#t17527523-008
[t17527523-009]: references-hfr-2009.md#t17527523-009
[t33436839-023]: references-hfr-2013.md#t33436839-023
[t33436839-024]: references-hfr-2013.md#t33436839-024
[t33454126-048]: references-hfr-2013.md#t33454126-048
[t33454126-050]: references-hfr-2013.md#t33454126-050
[t33454126-051]: references-hfr-2013.md#t33454126-051
[t33454126-053]: references-hfr-2013.md#t33454126-053
[t33552392-028]: references-hfr-2013.md#t33552392-028
[t38300570-011]: references-hfr-2014.md#t38300570-011
[t38300570-012]: references-hfr-2014.md#t38300570-012
[t38654176-003]: references-hfr-2014.md#t38654176-003
[t41618608-009]: references-hfr-2015.md#t41618608-009
[t42071033-073]: references-hfr-2015.md#t42071033-073
[t43299857-009]: references-hfr-2015.md#t43299857-009
[t43299857-010]: references-hfr-2015.md#t43299857-010
[t43299857-011]: references-hfr-2015.md#t43299857-011
[t43299857-017]: references-hfr-2015.md#t43299857-017
[t49830828-017]: references-hfr-2017.md#t49830828-017
[t49841072-059]: references-hfr-2017.md#t49841072-059
[t53432851-002]: references-hfr-2018.md#t53432851-002
[t55774363-039]: references-hfr-2019.md#t55774363-039
[t55774363-040]: references-hfr-2019.md#t55774363-040
[t55774363-045]: references-hfr-2019.md#t55774363-045
[t55774363-046]: references-hfr-2019.md#t55774363-046
[t55774363-047]: references-hfr-2019.md#t55774363-047
[t55774363-048]: references-hfr-2019.md#t55774363-048
[t57003057-001]: references-hfr-2019.md#t57003057-001
[t57003057-008]: references-hfr-2019.md#t57003057-008
[t57003057-010]: references-hfr-2019.md#t57003057-010
[t57003057-037]: references-hfr-2019.md#t57003057-037
[t57003057-038]: references-hfr-2019.md#t57003057-038
[t57003057-039]: references-hfr-2019.md#t57003057-039
[t57003057-040]: references-hfr-2019.md#t57003057-040
[t58377840-005]: references-hfr-2019.md#t58377840-005
[t58494950-005]: references-hfr-2020.md#t58494950-005
[t58494950-006]: references-hfr-2020.md#t58494950-006
[t66225992-005]: references-hfr-2022.md#t66225992-005
[t72960090-002]: references-hfr-2025.md#t72960090-002
[t72960090-003]: references-hfr-2025.md#t72960090-003
[t72960090-004]: references-hfr-2025.md#t72960090-004
[t74653641-016]: references-hfr-2026.md#t74653641-016
[t74653641-017]: references-hfr-2026.md#t74653641-017
[t74653641-021]: references-hfr-2026.md#t74653641-021
[t74653641-022]: references-hfr-2026.md#t74653641-022
[t74653641-035]: references-hfr-2026.md#t74653641-035
[t74653641-036]: references-hfr-2026.md#t74653641-036
[t74653641-059]: references-hfr-2026.md#t74653641-059
[t74653641-065]: references-hfr-2026.md#t74653641-065
[t74653641-092]: references-hfr-2026.md#t74653641-092
[t74653641-093]: references-hfr-2026.md#t74653641-093
[t74653641-106]: references-hfr-2026.md#t74653641-106
[t74653641-109]: references-hfr-2026.md#t74653641-109
[t7647180-023]: references-hfr-2006.md#t7647180-023
[t7647180-024]: references-hfr-2006.md#t7647180-024
[t8525564-020]: references-hfr-2006.md#t8525564-020
[t8785463-003]: references-hfr-2006.md#t8785463-003
[t8785463-006]: references-hfr-2006.md#t8785463-006
[t8864816-003]: references-hfr-2006.md#t8864816-003
[t9838477-001]: references-hfr-2006.md#t9838477-001
[t9838477-003]: references-hfr-2006.md#t9838477-003
[t9838477-005]: references-hfr-2006.md#t9838477-005
[t9842698-006]: references-hfr-2006.md#t9842698-006
[t9842698-009]: references-hfr-2006.md#t9842698-009
[t9842698-010]: references-hfr-2006.md#t9842698-010
[t9842698-013]: references-hfr-2006.md#t9842698-013
[t9842698-016]: references-hfr-2006.md#t9842698-016
[01]: ../01-vue-d-ensemble.md
[02]: ../02-geometrie-et-rotation.md
[09]: ../09-corolle-mat-et-palier.md
[10]: ../10-masses-et-carburant.md
[11]: ../11-energie-et-chaleur.md
[12]: ../12-protection-et-risques.md
[18]: ../18-liaisons-et-vaisseaux-annexes.md
[20]: ../20-chronologie.md
