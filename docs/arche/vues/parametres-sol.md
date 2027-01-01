<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Sol, océan, plates-formes et cours d'eau

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/sol.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="sol.repere"></a>repère des positions sur la carte déroulée (`sol.repere`) | longitude de 0 à 180° est et ouest ; distance à l'équateur médian, positive vers le nord | extrapolé | actuel | 2020-01 | [t58487733-092], [t33454126-079] |  | [05] |
| <a id="sol.orientation_nord_sud"></a>extrémité de l'arche correspondant au sud (`sol.orientation_nord_sud`) | sud du côté de la corolle (arrière), nord du côté de la proue (avant) | déduit | actuel | 2020-01 | [t30532391-053], [t58487733-092] |  | [05] |
| <a id="sol.degre_longitude"></a>longueur au sol d'un degré de longitude (`sol.degre_longitude`) | ~ 87,3 m | déduit | actuel | 2020-01 | [t58487733-068] |  | [05] |
| <a id="sol.part_terres"></a>part des terres dans la surface du sol (`sol.part_terres`) | ~ 70 % | sourcé | actuel | 2018-06 | [t53444368-024], [fs-5744623-032], [pdf-t43183187-01-222], [fs-4556507-005], [t27432118-005] | 66 % (2008-10 à 2011-09) | [05] |
| <a id="sol.part_anthropisee"></a>part maximale de surface anthropisée (`sol.part_anthropisee`) | ≤ 10 % | sourcé | actuel | 2018-09 | [t54418433-005], [fs-4556507-004], [t33454126-021], [t32166509-007], [t27342949-001] |  | [05] |
| <a id="sol.usages_exclus"></a>usages exclus du sol (`sol.usages_exclus`) | route, agriculture, industrie | sourcé | actuel | 2026-11 | [t75584527-006], [t58557802-015], [t22529210-003] |  | [05], [07] |
| <a id="ocean.profondeur"></a>profondeur de l'océan au repos (`ocean.profondeur`) | ~ 25 m | sourcé | actuel | 2020-01 | [t58510205-015], [t41618608-008], [t27738732-013], [sn-sol-de-l-arche-003], [t18855478-001] | 1000 m (2005-07) ; 100 m (2005-07 à 2006-02) ; 60 m (2006-02 à 2006-08) ; 30 m (2006-08 à 2007-08) ; 24 m (2016-11 à 2017-05) | [01], [02], [03], [04], [07], [12], [20] |
| <a id="ocean.pression_fond"></a>pression au fond de l'océan, air compris (`ocean.pression_fond`) | 3,5 bar | déduit | actuel | 2020-01 | [t58510205-015] |  | [12] |
| <a id="ocean.rayon_surface"></a>distance de l'axe à la surface de l'océan (`ocean.rayon_surface`) | ~ 4925 m | déduit | actuel | 2020-01 | [t58510205-015] |  | [04] |
| <a id="ocean.part_surface"></a>part de la surface en eau libre océanique (`ocean.part_surface`) | ~ 30 % | sourcé | actuel | 2018-06 | [t53444368-023], [fs-5744623-031], [fs-4556507-006], [t17937843-001] | 34 % (2008-10 à 2011-09) | [04], [05] |
| <a id="ocean.part_surface_representee"></a>part de la surface en eau libre océanique sur la carte du projet (`ocean.part_surface_representee`) | ~ 26 % | extrapolé | actuel | 2027-01 | [t53444368-023], [t58487733-070] |  | [04], [05] |
| <a id="ocean.bassins"></a>principales étendues d'océan libre (`ocean.bassins`) | ~ ['chaud et humide', [33, -1660], [113, 830]], ['tempéré, ouest de la tente', [127, -3740], [156, 1250]], ['sous la tente froide', [161, -830], [-170, 3740]], ['tempéré, est de la tente', [-164, -830], [-127, 2080]], ['chenal sud du compartiment tempéré', [153, -3740], [-127, -2080]], ['chaud et sec', [-113, -3740], [-16, 3740]] | extrapolé | actuel | 2027-01 | [t58487733-101], [t53444368-090], [t58487733-139] | ['chaud et humide', [28, -1680], [108, 780]], ['tempéré, ouest de la tente', [123, -3800], [152, 1190]], ['sous la tente froide', [154, -830], [-173, 3750]], ['tempéré, est de la tente', [-171, -830], [-127, 2070]], ['chenal sud du compartiment tempéré', [152, -3850], [-127, -2150]], ['chaud et sec', [-60, -4750], [-25, 4750]] (2020-01) | [05] |
| <a id="ocean.hauteur_sous_plateforme"></a>hauteur d'eau laissée sous les plates-formes (`ocean.hauteur_sous_plateforme`) | 5 m | sourcé | actuel | 2011-09 | [t27738732-015], [sn-sol-de-l-arche-122], [t17527282-033] | 10 m (2006-05 à 2007-07) | [04] |
| <a id="ocean.salinite"></a>salinité de l'océan (`ocean.salinite`) | 35 kg/m³ | sourcé | actuel | 2012-06 | [t30748051-044], [t11770783-032], [t7798987-005] |  | [04] |
| <a id="ocean.acceleration_max"></a>accélération linéaire qui découvrirait le fond de l'océan à l'avant (`ocean.acceleration_max`) | 0,0245 m/s² | déduit | ancien | 2008-01 | [sp-ci29208-007], [sp-ce216-006] |  | [04] |
| <a id="ocean.acceleration_max_recalculee"></a>accélération qui découvrirait le fond de l'océan à l'avant, à volume d'eau constant (`ocean.acceleration_max_recalculee`) | ~ 0,049 m/s² | déduit | ancien | 2027-01 | [sp-ci29208-007], [fs-671026-012] |  | [04] |
| <a id="ocean.acceleration_echouage"></a>accélération à laquelle les plates-formes de l'avant toucheraient le fond (`ocean.acceleration_echouage`) | ~ 0,0098 m/s² | déduit | actuel | 2027-01 | [t40107265-004], [t40107265-005], [t27738732-015] |  | [04] |
| <a id="ocean.denivele_max"></a>plus grand écart de niveau de l'océan entre les deux bouts de l'arche (`ocean.denivele_max`) — fin de la phase A1, 0,28 mm/s², voyage vers Epsilon Eridani | ~ 0,29 m | déduit | actuel | 2026-05 | [t74653641-039], [t74653641-049], [t40113687-014] | 7 m (2006-06) ; 9 m (2014-11) | [04] |
| <a id="ocean.denivele_max_proxima"></a>plus grand écart de niveau de l'océan entre les deux bouts, vers Proxima (`ocean.denivele_max_proxima`) — fin de la phase A1, 0,42 mm/s², voyage vers Proxima | ~ 0,42 m | déduit | actuel | 2027-01 | [t40113687-014], [t56998013-011] |  | [04] |
| <a id="plateforme.nombre"></a>nombre de plates-formes hexagonales (`plateforme.nombre`) | ~ 340 | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-005] | 314 (2008-10 à 2010-11) | [01], [04], [05], [20] |
| <a id="plateforme.nombre_carte"></a>hexagones émergés sur la carte de 2020 (`plateforme.nombre_carte`) | 320 | déduit | actuel | 2020-01 | [t58487733-070], [t58487733-140] |  | [04], [05] |
| <a id="plateforme.largeur"></a>plus grande largeur d'un hexagone, de sommet à sommet (`plateforme.largeur`) | ~ 960 m | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-007], [t25503846-004], [t18855478-005], [t16547748-006] |  | [01], [04], [05] |
| <a id="plateforme.surface"></a>surface d'un hexagone (`plateforme.surface`) | ~ 60 ha | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-008], [t16547748-007] |  | [04], [05] |
| <a id="plateforme.pas_nord_sud"></a>largeur d'un hexagone entre côtés plats, pas du pavage du nord au sud (`plateforme.pas_nord_sud`) | 831 m | déduit | actuel | 2020-01 | [t58487733-070] |  | [04], [05] |
| <a id="plateforme.pas_est_ouest"></a>pas des colonnes d'hexagones d'ouest en est (`plateforme.pas_est_ouest`) | 720 m | déduit | actuel | 2020-01 | [t58487733-070] |  | [05] |
| <a id="plateforme.colonnes"></a>colonnes d'hexagones sur le tour, dans le pavage représenté (`plateforme.colonnes`) | 42 | extrapolé | actuel | 2027-01 | [t58487733-070], [t58495015-007] |  | [04], [05], [07] |
| <a id="plateforme.rangees"></a>rangées d'hexagones du nord au sud, dans le pavage représenté (`plateforme.rangees`) | 11 | extrapolé | actuel | 2027-01 | [t58487733-070] |  | [05] |
| <a id="plateforme.bande_eau"></a>largeur de la bande d'eau entre le pavage représenté et chaque bordure (`plateforme.bande_eau`) | 179,5 m | extrapolé | actuel | 2027-01 | [fs-5744623-058], [t58487733-070] |  | [05] |
| <a id="plateforme.pas_est_ouest_represente"></a>pas des colonnes d'ouest en est, dans le pavage représenté (`plateforme.pas_est_ouest_represente`) | 748 m | extrapolé | actuel | 2027-01 |  |  | [05] |
| <a id="plateforme.pas_nord_sud_represente"></a>pas des hexagones du nord au sud, dans le pavage représenté (`plateforme.pas_nord_sud_represente`) | 831 m | extrapolé | actuel | 2027-01 |  |  | [04], [05] |
| <a id="plateforme.largeur_representee"></a>plus grande largeur d'un hexagone représenté, de sommet à sommet (`plateforme.largeur_representee`) | ~ 997 m | extrapolé | actuel | 2027-01 |  |  | [04], [05], [17] |
| <a id="plateforme.surface_representee"></a>surface d'un hexagone représenté (`plateforme.surface_representee`) | ~ 62,2 ha | extrapolé | actuel | 2027-01 |  |  | [04], [05], [07] |
| <a id="plateforme.nombre_represente"></a>hexagones émergés sur la carte du projet (`plateforme.nombre_represente`) | 324 | extrapolé | actuel | 2027-01 |  |  | [04], [05], [07] |
| <a id="plateforme.orientation"></a>orientation des hexagones (`plateforme.orientation`) | côtés plats au nord et au sud, sommets à l'est et à l'ouest, colonnes décalées d'un demi-pas | déduit | actuel | 2020-01 | [t58487733-070], [fs-5744623-055] |  | [04], [05] |
| <a id="plateforme.pavage_reference"></a>centre d'un hexagone de référence par compartiment (`plateforme.pavage_reference`) | ~ ['chaud et humide', [12.3, -30]], ['tempéré et froid', [145, -30]], ['chaud et sec, moitié ouest', [-99.2, -30]], ['chaud et sec, moitié est', [-37.1, -30]] | déduit | ancien | 2020-01 | [t58487733-070], [t58487733-140] |  | [05] |
| <a id="plateforme.pavage_decalage"></a>décalage à donner à chaque compartiment pour des reliefs espacés de 120° (`plateforme.pavage_decalage`) | ~ ['chaud et humide', 2], ['tempéré et froid', 2], ['chaud et sec', 0] ° | extrapolé | ancien |  | [t58495015-007], [t58487733-070] |  | [05] |
| <a id="plateforme.tirant_eau"></a>tirant d'eau des plates-formes (`plateforme.tirant_eau`) | ≤ 20 m | sourcé | actuel | 2013-07 | [fs-4556507-013], [sn-sol-de-l-arche-010], [t18855478-003] |  | [04] |
| <a id="plateforme.charge_max"></a>charge surfacique maximale, sol et structure compris (`plateforme.charge_max`) | ≤ 20 t/m² | sourcé | actuel | 2020-01 | [t58493760-004], [t49828372-004], [fs-4556507-012], [sn-sol-de-l-arche-123] |  | [04] |
| <a id="plateforme.altitude_sol"></a>hauteur du sol au-dessus de l'océan, au bord d'un hexagone (`plateforme.altitude_sol`) | ~ 3,2 m | déduit | actuel | 2020-01 | [t58510205-018] |  | [04] |
| <a id="plateforme.epaisseur_totale"></a>épaisseur totale d'une plate-forme, du sol au bas de la structure (`plateforme.epaisseur_totale`) | ~ 23 m | déduit | actuel | 2020-01 | [t58510205-018], [fs-4556507-013] | 100 m (2005-07) ; 10 m de sol et roches sur 50 m de ballast (2006-02 à 2006-03) | [04] |
| <a id="plateforme.epaisseur_dalle"></a>épaisseur de la dalle porteuse (`plateforme.epaisseur_dalle`) | ~ 1 m | déduit | actuel | 2020-01 | [t58510205-016] |  | [04] |
| <a id="plateforme.structure"></a>structure d'une plate-forme (`plateforme.structure`) | caisson creux ouvert vers le bas, dalle et trois poutres courbes en carbone, double boudin au pourtour | sourcé | actuel | 2020-01 | [t58510205-001], [t58510205-008], [t58510205-030], [t58510205-009] |  | [04] |
| <a id="plateforme.ilots_mobiles_nombre"></a>nombre d'îlots mobiles, hors la ville (`plateforme.ilots_mobiles_nombre`) | 21 | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-176], [sn-interieur-de-l-arche-105], [t16547748-050] |  | [04], [05] |
| <a id="plateforme.ilots_mobiles_positions"></a>positions des îlots mobiles dessinés sur la carte de 2020 (`plateforme.ilots_mobiles_positions`) | ~ [-153.2, 790], [-147.5, -3010], [-96.7, 420], [-80.6, -2860], [-53.7, -3030], [-52.9, 2360], [-42.6, 2740], [46, -210], [56.4, -700], [127.9, 550], [144.6, -2920] | déduit | actuel | 2020-01 | [t58487733-085], [t58487733-102], [t58487733-123], [t58487733-138] |  | [05] |
| <a id="plateforme.ilots_mobiles_positions_2008"></a>positions d'îlots mobiles lues sur la carte de 2008 et encore libres en 2020 (`plateforme.ilots_mobiles_positions_2008`) | ~ [72.7, -520], [-141.9, 370] | déduit | actuel | 2008-10 | [t16547748-082], [fs-1965083-095] |  | [05] |
| <a id="plateforme.ilots_mobiles_positions_ajoutees"></a>positions choisies par le projet pour les huit îlots mobiles restants (`plateforme.ilots_mobiles_positions_ajoutees`) | ~ [135.6, -2030], [-135.2, -3010], [-85.9, 790], [-154.0, -230], [-20.8, -10], [96.6, -150], [135.1, -560], [89.2, -990] | extrapolé | ancien |  | [t16547748-082], [t16547748-050] |  | [05] |
| <a id="plateforme.ilots_mobiles_positions_representees"></a>positions des vingt et un îlots mobiles sur la carte du projet (`plateforme.ilots_mobiles_positions_representees`) | ~ [-151.2, 790], [-150, -2910], [-96.7, 420], [-81.4, -2910], [-53.7, -3030], [-52.9, 2360], [-42.6, 2740], [48, -210], [58.4, -700], [132.9, 830], [146.6, -2900], [74.7, -520], [-139.9, 370], [137.6, -1660], [-132.9, -2910], [-85.9, 790], [-151.5, -190], [-21.4, 0], [98.6, -150], [137.1, -560], [91.2, -990] | extrapolé | actuel | 2027-01 | [t58487733-085], [t16547748-082], [sn-sol-de-l-arche-176] |  | [05] |
| <a id="ballast.pression"></a>pression dans les caissons, au-dessus de l'atmosphère (`ballast.pression`) | ~ 2 bar | sourcé | actuel | 2020-01 | [t58510205-003] | 2 à 3 atm (2008-10 à 2011-09) ; 2,5 bar (2013-06) | [04] |
| <a id="ballast.hauteur"></a>hauteur intérieure du caisson (`ballast.hauteur`) | ~ 16,4 m | déduit | actuel | 2020-01 | [t58510205-017] | 50 m (2006-02 à 2006-03) | [04] |
| <a id="ballast.milieu"></a>milieu souterrain des ballasts (`ballast.milieu`) | cloche renversée sur une surface d'eau libre, accessible par des sas, éclairée quand il fait nuit en surface | sourcé | actuel | 2020-01 | [t58510205-002], [sn-sol-de-l-arche-046], [sn-sol-de-l-arche-048], [sn-sol-de-l-arche-044] |  |  |
| <a id="ballast.onde_altitude"></a>amplitude de l'onde d'altitude qui imite les marées (`ballast.onde_altitude`) | ~ 2 m | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-054], [t16547748-029] |  | [04] |
| <a id="bordure_plateforme.pression"></a>pression du double boudin (`bordure_plateforme.pression`) | ~ 10 bar | sourcé | actuel | 2020-01 | [t58510205-010], [t18855478-009] |  | [04] |
| <a id="bordure_plateforme.hauteur"></a>hauteur d'un boudin de bordure (`bordure_plateforme.hauteur`) | ~ 23,8 m | déduit | actuel | 2020-01 | [t58510205-023] |  | [03], [04] |
| <a id="bordure_plateforme.largeur"></a>largeur d'un boudin de bordure (`bordure_plateforme.largeur`) | ~ 13,8 m | déduit | actuel | 2020-01 | [t58510205-023] |  | [04] |
| <a id="bordure_plateforme.crete"></a>hauteur de la digue au-dessus de l'océan (`bordure_plateforme.crete`) | ~ 5,2 m | déduit | actuel | 2020-01 | [t58510205-022], [t58510205-018] |  | [04] |
| <a id="bordure_plateforme.ecart"></a>écart minimal entre les boudins de deux hexagones voisins (`bordure_plateforme.ecart`) | ~ 3,2 m | déduit | actuel | 2020-01 | [t58510205-024], [t58510205-028] |  | [04] |
| <a id="bordure_plateforme.profil"></a>profil d'un boudin (`bordure_plateforme.profil`) | goutte triangulaire arrondie à double paroi, flanc presque vertical côté hexagone, pointe vers le chenal à mi-hauteur | déduit | actuel | 2020-01 | [t58510205-020], [t58510205-021] |  | [04] |
| <a id="sol_naturel.epaisseur"></a>épaisseur de terre (`sol_naturel.epaisseur`) | ~ 3 m | sourcé | actuel | 2020-01 | [t58510205-006], [sn-sol-de-l-arche-038], [t18855478-016] | 30 m (2005-07) ; 1 à 10 m (2005-08 à 2007-08) | [04] |
| <a id="sol_naturel.milieu_filtrant"></a>épaisseur du milieu filtrant avec la dalle porteuse (`sol_naturel.milieu_filtrant`) | ~ 2 m | sourcé | actuel | 2020-01 | [t58510205-014] |  | [04] |
| <a id="sol_naturel.densite"></a>masse volumique du sol naturel (`sol_naturel.densite`) | ~ 1500 kg/m³ | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-039] | 2500 kg/m³ (2009-06 à 2010-11) | [04] |
| <a id="sol_naturel.part_charge"></a>part du sol naturel dans la charge d'une plate-forme (`sol_naturel.part_charge`) | ~ 25 % | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-040] | 40 % (2009-06 à 2010-11) | [04] |
| <a id="sol_naturel.origine"></a>matière du sol (`sol_naturel.origine`) | régolite d'astéroïde transformé en argiles et humus | sourcé | actuel | 2020-01 | [t58510205-007], [t43293132-008], [t41631265-014], [fs-3790262-004] |  | [04] |
| <a id="bordure.nombre"></a>nombre de bordures le long des parois radiales (`bordure.nombre`) | 2 | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-014], [t16547748-009] |  | [04] |
| <a id="bordure.largeur"></a>largeur d'une bordure (`bordure.largeur`) | ~ 250 m | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-015], [t16547748-010] |  | [04], [05] |
| <a id="relief.nombre"></a>nombre de reliefs (`relief.nombre`) | 3 | sourcé | actuel | 2020-01 | [sn-sol-de-l-arche-129], [t33686209-007], [t58487733-041] |  | [04], [05] |
| <a id="relief.hauteur"></a>hauteur des crêtes (`relief.hauteur`) | ≤ 600 m | sourcé | actuel | 2020-01 | [t58493760-009], [t58487733-005], [sn-sol-de-l-arche-128] | 500 m (2013-03) | [04], [07] |
| <a id="relief.longitudes"></a>longitudes des trois crêtes (`relief.longitudes`) | 0, 120, -120 ° | déduit | actuel | 2020-01 | [t58487733-041], [t58495015-007], [pdf-t43183187-01-230] |  | [04], [05] |
| <a id="relief.largeur_base"></a>largeur d'un relief à la base (`relief.largeur_base`) | ~ 1650 m | déduit | actuel | 2020-01 | [t58487733-079], [t58487733-077] |  | [04], [05] |
| <a id="relief.pente"></a>pente moyenne des flancs (`relief.pente`) | ~ 36 ° | déduit | actuel | 2020-01 | [t58493760-009], [t58487733-079] |  | [04] |
| <a id="relief.largeur_pointes"></a>largeur d'un relief représenté, entre les pointes de ses deux versants (`relief.largeur_pointes`) | ~ 1745 m | extrapolé | actuel | 2027-01 | [t58487733-079], [t58487733-070] |  | [04], [05] |
| <a id="relief.largeur_section"></a>largeur d'un relief représenté, le long d'une ligne est-ouest (`relief.largeur_section`) | 1496 m | extrapolé | actuel | 2027-01 | [t58487733-079], [t58487733-070] |  | [04], [05] |
| <a id="relief.pente_representee"></a>pente moyenne des flancs des reliefs représentés (`relief.pente_representee`) | ~ 39 ° | extrapolé | actuel | 2027-01 |  |  | [04] |
| <a id="relief.longueur_crete"></a>longueur de la crête (`relief.longueur_crete`) | ~ 7900 m | déduit | actuel | 2020-01 | [t58487733-040], [t58487733-076] |  | [04], [05] |
| <a id="relief.passages_fleuve"></a>passages de l'Euphrate sous les reliefs (`relief.passages_fleuve`) | ['120° est', 'CH-12-03 E', 'TF-01-03 SO'], ['120° ouest', 'TF-12-07 E', 'CS-01-07 SO'] | extrapolé | actuel | 2027-01 | [t58487733-084], [t30580989-022] | [120, 1850], [-120, -1300] (2020-01) | [05] |
| <a id="relief.forme"></a>forme des reliefs (`relief.forme`) | crête de section triangulaire, parallèle à l'axe, flancs en terrasses, creuse, tirée vers le haut par le voile | sourcé | actuel | 2020-01 | [t58487733-003], [t58487733-004], [t58493760-006], [t58493760-007] |  | [04] |
| <a id="reseau_fluvial.nom_fleuve"></a>nom du cours d'eau principal (`reseau_fluvial.nom_fleuve`) | Euphrate | sourcé | actuel | 2015-09 | [pdf-t43183187-01-235], [sn-sol-de-l-arche-159], [t16550443-004] |  | [05] |
| <a id="reseau_fluvial.debit"></a>débit moyen de l'Euphrate (`reseau_fluvial.debit`) | ≈ 20 m³/s | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-161], [t16550443-007] |  | [05], [07] |
| <a id="reseau_fluvial.sens"></a>sens d'écoulement de l'Euphrate (`reseau_fluvial.sens`) | vers l'est, des longitudes est aux longitudes ouest en passant par 180° | déduit | actuel | 2020-01 | [t58487733-019], [t58487733-023], [t58487733-084] |  | [01], [05] |
| <a id="reseau_fluvial.trace"></a>tracé de l'Euphrate (`reseau_fluvial.trace`) | ~ [44.3, 1246], [50, 1246], [52.9, 1662], [58.6, 1662], [61.4, 1246], [67.1, 1246], [70, 1662], [75.7, 1662], [78.6, 1246], [84.3, 1246], [87.1, 1662], [92.9, 1662], [95.7, 1246], [101.4, 1246], [104.3, 1662], [110, 1662], [112.9, 2078], [130, 2078], [135.7, 2078], [138.6, 1662], [144.3, 1662], [147.1, 2078], [152.9, 2078], [155.7, 1662], [152.9, 1246], [155.7, 831], [152.9, 416], [155.7, 0], [152.9, -416], [155.7, -831], [152.9, -1246], [155.7, -1662], [161.4, -1662], [164.3, -1246], [170, -1246], [172.9, -1662], [178.6, -1662], [-178.6, -1246], [-172.9, -1246], [-170, -1662], [-164.3, -1662], [-161.4, -1246], [-155.7, -1246], [-152.9, -1662], [-147.1, -1662], [-144.3, -1246], [-138.6, -1246], [-127.1, -1246], [-110, -1246], [-104.3, -1246], [-92.9, -1246], [-87.1, -1246], [-75.7, -1246], [-70, -1246], [-58.6, -1246], [-52.9, -1246] | extrapolé | actuel | 2027-01 | [t58487733-084], [t58487733-121], [t58487733-122], [t58487733-137] | [43, 1200], [54, 1600], [62, 1200], [70, 1600], [78, 1200], [87, 1600], [96, 1200], [101, 1600], [126, 2100], [136, 1600], [145, 2500], [150, 1900], [151, -1850], [170.5, -2100], [-171, -1700], [-170, -1300], [-139, -1300], [-107, -1300], [-91, -1300], [-74, -1300], [-46, -1300] (2020-01) | [05] |
| <a id="reseau_fluvial.longueur"></a>longueur de l'Euphrate (`reseau_fluvial.longueur`) | ≈ 31 km | extrapolé | actuel | 2027-01 | [t58487733-084] | 29 km (2020-01) | [01], [05] |
| <a id="reseau_fluvial.part_surface"></a>part de la surface en eau douce (`reseau_fluvial.part_surface`) | ~ 3,5 % | déduit | actuel | 2020-01 | [t58487733-083], [t58487733-104] |  | [05] |
| <a id="reseau_fluvial.lac_emissaire"></a>emprise du lac émissaire (`reseau_fluvial.lac_emissaire`) | ~ [7.1, -3740], [44.3, 3320] | extrapolé | actuel | 2027-01 | [t58487733-083], [t58487733-104], [t58487733-016] | [8, -3760], [48, 3320] (2020-01) | [05] |
| <a id="reseau_fluvial.lac_emissaire_cases"></a>cases du pavage qui forment le bassin du lac émissaire (`reseau_fluvial.lac_emissaire_cases`) | CH-01-06, CH-01-07, CH-02-04, CH-02-05, CH-02-06, CH-02-07, CH-02-08, CH-03-04, CH-03-05, CH-03-08, CH-03-09, CH-03-10, CH-04-02, CH-04-03, CH-04-04, CH-04-09 | extrapolé | actuel | 2027-01 | [t58487733-104], [t58487733-148] | [12.3, -30], [12.3, -860], [20.6, 1230], [20.6, 390], [20.6, -440], [20.6, -1280], [20.6, -2110], [28.9, 1650], [28.9, 810], [28.9, -1700], [28.9, -2530], [28.9, -3370], [37.2, 2900], [37.2, 2060], [37.2, 1230], [37.2, -2950] (2020-01) | [05] |
| <a id="reseau_fluvial.lac_emissaire_iles"></a>centres des cinq hexagones de forêt entourés par le lac émissaire (`reseau_fluvial.lac_emissaire_iles`) | ~ [14.1, 40], [17, -850], [23.1, 1110], [23.3, -1980], [32.5, 1520] | extrapolé | actuel | 2027-01 | [t58487733-104], [t58487733-148] | [13.5, 10], [16.4, -880], [22.3, 1090], [22.5, -2010], [31.4, 1510] (2020-01) | [05] |
| <a id="reseau_fluvial.lac_exutoire"></a>case du lac exutoire (`reseau_fluvial.lac_exutoire`) | CS-08-07 | extrapolé | actuel | 2027-01 | [t58487733-082], [t27805536-032] | [-45.4, -1280] (2020-01) | [05] |
| <a id="reseau_fluvial.lacs_traverses"></a>cases des lacs d'un hexagone que l'Euphrate traverse (`reseau_fluvial.lacs_traverses`) | TF-03-03, TF-12-07, CS-02-07, CS-04-07, CS-06-07 | extrapolé | actuel | 2027-01 | [t58487733-122], [t58487733-137] | [145, 2480], [-140.4, -1280], [-107.4, -1280], [-90.9, -1280], [-74.3, -1280] (2020-01) | [05] |
| <a id="reseau_fluvial.filtre_sable"></a>épaisseur de sable filtrant sous le lac exutoire (`reseau_fluvial.filtre_sable`) | 6 m | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-167], [t16550443-012] |  | [05] |
| <a id="reseau_fluvial.largeur"></a>largeur du fleuve au niveau courant (`reseau_fluvial.largeur`) — entre deux hexagones accolés | ~ 9,6 à 18,3 m | déduit | actuel | 2020-01 | [t58510205-025], [t58510205-027] |  | [05] |
| <a id="reseau_fluvial.profondeur"></a>profondeur du fleuve au milieu du lit (`reseau_fluvial.profondeur`) | ~ 6,6 à 11,4 m | déduit | actuel | 2020-01 | [t58510205-026], [t58510205-027] |  | [05] |
| <a id="reseau_fluvial.vitesse"></a>vitesse moyenne du courant (`reseau_fluvial.vitesse`) — si tout le débit passe dans une seule rigole | ≈ 0,6 m/s | déduit | actuel | 2020-01 | [sn-sol-de-l-arche-161], [t58510205-025] |  | [05] |
| <a id="reseau_fluvial.niveau"></a>niveau du fleuve par rapport à l'océan (`reseau_fluvial.niveau`) | ~ -1,3 à 3,5 m | déduit | actuel | 2020-01 | [t58510205-027] |  | [04], [05] |
| <a id="ville.nombre"></a>nombre de villes (`ville.nombre`) | 1 | sourcé | actuel | 2026-11 | [t75584527-007], [fs-4556507-002], [t16800561-002] |  | [01], [05] |
| <a id="ville.nom"></a>nom de la ville (`ville.nom`) | Kaluga | sourcé | actuel | 2013-07 | [fs-4556507-001], [sn-interieur-de-l-arche-103], [t16547748-047] |  | [01], [05] |
| <a id="ville.position"></a>position de la ville (`ville.position`) | ~ [-71, 570] | déduit | actuel | 2020-01 | [t58487733-086], [t53444368-035], [t16547748-083] |  | [05] |
| <a id="ville.profondeur"></a>profondeur bâtie sous l'eau (`ville.profondeur`) | ~ 20 m | sourcé | envisage | 2016-12 | [t47930901-006], [fs-4556507-023] |  | [05] |
| <a id="ville.niveaux"></a>nombre total de niveaux de la ville (`ville.niveaux`) | ~ 10 | sourcé | envisage | 2016-12 | [t47930901-008] |  | [05] |

[fs-1965083-095]: references-futura-2008.md#fs-1965083-095
[fs-3790262-004]: references-futura-2011.md#fs-3790262-004
[fs-4556507-001]: references-futura-2013.md#fs-4556507-001
[fs-4556507-002]: references-futura-2013.md#fs-4556507-002
[fs-4556507-004]: references-futura-2013.md#fs-4556507-004
[fs-4556507-005]: references-futura-2013.md#fs-4556507-005
[fs-4556507-006]: references-futura-2013.md#fs-4556507-006
[fs-4556507-012]: references-futura-2013.md#fs-4556507-012
[fs-4556507-013]: references-futura-2013.md#fs-4556507-013
[fs-4556507-023]: references-futura-2013.md#fs-4556507-023
[fs-5744623-031]: references-futura-2016.md#fs-5744623-031
[fs-5744623-032]: references-futura-2016.md#fs-5744623-032
[fs-5744623-055]: references-futura-2016.md#fs-5744623-055
[fs-5744623-058]: references-futura-2016.md#fs-5744623-058
[fs-671026-012]: references-futura-2006.md#fs-671026-012
[pdf-t43183187-01-222]: references-pdf.md#pdf-t43183187-01-222
[pdf-t43183187-01-230]: references-pdf.md#pdf-t43183187-01-230
[pdf-t43183187-01-235]: references-pdf.md#pdf-t43183187-01-235
[sn-interieur-de-l-arche-103]: references-pages.md#sn-interieur-de-l-arche-103
[sn-interieur-de-l-arche-105]: references-pages.md#sn-interieur-de-l-arche-105
[sn-sol-de-l-arche-003]: references-pages.md#sn-sol-de-l-arche-003
[sn-sol-de-l-arche-005]: references-pages.md#sn-sol-de-l-arche-005
[sn-sol-de-l-arche-007]: references-pages.md#sn-sol-de-l-arche-007
[sn-sol-de-l-arche-008]: references-pages.md#sn-sol-de-l-arche-008
[sn-sol-de-l-arche-010]: references-pages.md#sn-sol-de-l-arche-010
[sn-sol-de-l-arche-014]: references-pages.md#sn-sol-de-l-arche-014
[sn-sol-de-l-arche-015]: references-pages.md#sn-sol-de-l-arche-015
[sn-sol-de-l-arche-038]: references-pages.md#sn-sol-de-l-arche-038
[sn-sol-de-l-arche-039]: references-pages.md#sn-sol-de-l-arche-039
[sn-sol-de-l-arche-040]: references-pages.md#sn-sol-de-l-arche-040
[sn-sol-de-l-arche-044]: references-pages.md#sn-sol-de-l-arche-044
[sn-sol-de-l-arche-046]: references-pages.md#sn-sol-de-l-arche-046
[sn-sol-de-l-arche-048]: references-pages.md#sn-sol-de-l-arche-048
[sn-sol-de-l-arche-054]: references-pages.md#sn-sol-de-l-arche-054
[sn-sol-de-l-arche-122]: references-pages.md#sn-sol-de-l-arche-122
[sn-sol-de-l-arche-123]: references-pages.md#sn-sol-de-l-arche-123
[sn-sol-de-l-arche-128]: references-pages.md#sn-sol-de-l-arche-128
[sn-sol-de-l-arche-129]: references-pages.md#sn-sol-de-l-arche-129
[sn-sol-de-l-arche-159]: references-pages.md#sn-sol-de-l-arche-159
[sn-sol-de-l-arche-161]: references-pages.md#sn-sol-de-l-arche-161
[sn-sol-de-l-arche-167]: references-pages.md#sn-sol-de-l-arche-167
[sn-sol-de-l-arche-176]: references-pages.md#sn-sol-de-l-arche-176
[sp-ce216-006]: references-strangepaths.md#sp-ce216-006
[sp-ci29208-007]: references-strangepaths.md#sp-ci29208-007
[t11770783-032]: references-hfr-2007.md#t11770783-032
[t16547748-006]: references-hfr-2008.md#t16547748-006
[t16547748-007]: references-hfr-2008.md#t16547748-007
[t16547748-009]: references-hfr-2008.md#t16547748-009
[t16547748-010]: references-hfr-2008.md#t16547748-010
[t16547748-029]: references-hfr-2008.md#t16547748-029
[t16547748-047]: references-hfr-2008.md#t16547748-047
[t16547748-050]: references-hfr-2008.md#t16547748-050
[t16547748-082]: references-hfr-2008.md#t16547748-082
[t16547748-083]: references-hfr-2008.md#t16547748-083
[t16550443-004]: references-hfr-2008.md#t16550443-004
[t16550443-007]: references-hfr-2008.md#t16550443-007
[t16550443-012]: references-hfr-2008.md#t16550443-012
[t16800561-002]: references-hfr-2008.md#t16800561-002
[t17527282-033]: references-hfr-2009.md#t17527282-033
[t17937843-001]: references-hfr-2009.md#t17937843-001
[t18855478-001]: references-hfr-2009.md#t18855478-001
[t18855478-003]: references-hfr-2009.md#t18855478-003
[t18855478-005]: references-hfr-2009.md#t18855478-005
[t18855478-009]: references-hfr-2009.md#t18855478-009
[t18855478-016]: references-hfr-2009.md#t18855478-016
[t22529210-003]: references-hfr-2010.md#t22529210-003
[t25503846-004]: references-hfr-2011.md#t25503846-004
[t27342949-001]: references-hfr-2011.md#t27342949-001
[t27432118-005]: references-hfr-2011.md#t27432118-005
[t27738732-013]: references-hfr-2011.md#t27738732-013
[t27738732-015]: references-hfr-2011.md#t27738732-015
[t27805536-032]: references-hfr-2011.md#t27805536-032
[t30532391-053]: references-hfr-2012.md#t30532391-053
[t30580989-022]: references-hfr-2012.md#t30580989-022
[t30748051-044]: references-hfr-2012.md#t30748051-044
[t32166509-007]: references-hfr-2012.md#t32166509-007
[t33454126-021]: references-hfr-2013.md#t33454126-021
[t33454126-079]: references-hfr-2013.md#t33454126-079
[t33686209-007]: references-hfr-2013.md#t33686209-007
[t40107265-004]: references-hfr-2014.md#t40107265-004
[t40107265-005]: references-hfr-2014.md#t40107265-005
[t40113687-014]: references-hfr-2014.md#t40113687-014
[t41618608-008]: references-hfr-2015.md#t41618608-008
[t41631265-014]: references-hfr-2015.md#t41631265-014
[t43293132-008]: references-hfr-2015.md#t43293132-008
[t47930901-006]: references-hfr-2016.md#t47930901-006
[t47930901-008]: references-hfr-2016.md#t47930901-008
[t49828372-004]: references-hfr-2017.md#t49828372-004
[t53444368-023]: references-hfr-2018.md#t53444368-023
[t53444368-024]: references-hfr-2018.md#t53444368-024
[t53444368-035]: references-hfr-2018.md#t53444368-035
[t53444368-090]: references-hfr-2018.md#t53444368-090
[t54418433-005]: references-hfr-2018.md#t54418433-005
[t56998013-011]: references-hfr-2019.md#t56998013-011
[t58487733-003]: references-hfr-2020.md#t58487733-003
[t58487733-004]: references-hfr-2020.md#t58487733-004
[t58487733-005]: references-hfr-2020.md#t58487733-005
[t58487733-016]: references-hfr-2020.md#t58487733-016
[t58487733-019]: references-hfr-2020.md#t58487733-019
[t58487733-023]: references-hfr-2020.md#t58487733-023
[t58487733-040]: references-hfr-2020.md#t58487733-040
[t58487733-041]: references-hfr-2020.md#t58487733-041
[t58487733-068]: references-hfr-2020.md#t58487733-068
[t58487733-070]: references-hfr-2020.md#t58487733-070
[t58487733-076]: references-hfr-2020.md#t58487733-076
[t58487733-077]: references-hfr-2020.md#t58487733-077
[t58487733-079]: references-hfr-2020.md#t58487733-079
[t58487733-082]: references-hfr-2020.md#t58487733-082
[t58487733-083]: references-hfr-2020.md#t58487733-083
[t58487733-084]: references-hfr-2020.md#t58487733-084
[t58487733-085]: references-hfr-2020.md#t58487733-085
[t58487733-086]: references-hfr-2020.md#t58487733-086
[t58487733-092]: references-hfr-2020.md#t58487733-092
[t58487733-101]: references-hfr-2020.md#t58487733-101
[t58487733-102]: references-hfr-2020.md#t58487733-102
[t58487733-104]: references-hfr-2020.md#t58487733-104
[t58487733-121]: references-hfr-2020.md#t58487733-121
[t58487733-122]: references-hfr-2020.md#t58487733-122
[t58487733-123]: references-hfr-2020.md#t58487733-123
[t58487733-137]: references-hfr-2020.md#t58487733-137
[t58487733-138]: references-hfr-2020.md#t58487733-138
[t58487733-139]: references-hfr-2020.md#t58487733-139
[t58487733-140]: references-hfr-2020.md#t58487733-140
[t58487733-148]: references-hfr-2020.md#t58487733-148
[t58493760-004]: references-hfr-2020.md#t58493760-004
[t58493760-006]: references-hfr-2020.md#t58493760-006
[t58493760-007]: references-hfr-2020.md#t58493760-007
[t58493760-009]: references-hfr-2020.md#t58493760-009
[t58495015-007]: references-hfr-2020.md#t58495015-007
[t58510205-001]: references-hfr-2020.md#t58510205-001
[t58510205-002]: references-hfr-2020.md#t58510205-002
[t58510205-003]: references-hfr-2020.md#t58510205-003
[t58510205-006]: references-hfr-2020.md#t58510205-006
[t58510205-007]: references-hfr-2020.md#t58510205-007
[t58510205-008]: references-hfr-2020.md#t58510205-008
[t58510205-009]: references-hfr-2020.md#t58510205-009
[t58510205-010]: references-hfr-2020.md#t58510205-010
[t58510205-014]: references-hfr-2020.md#t58510205-014
[t58510205-015]: references-hfr-2020.md#t58510205-015
[t58510205-016]: references-hfr-2020.md#t58510205-016
[t58510205-017]: references-hfr-2020.md#t58510205-017
[t58510205-018]: references-hfr-2020.md#t58510205-018
[t58510205-020]: references-hfr-2020.md#t58510205-020
[t58510205-021]: references-hfr-2020.md#t58510205-021
[t58510205-022]: references-hfr-2020.md#t58510205-022
[t58510205-023]: references-hfr-2020.md#t58510205-023
[t58510205-024]: references-hfr-2020.md#t58510205-024
[t58510205-025]: references-hfr-2020.md#t58510205-025
[t58510205-026]: references-hfr-2020.md#t58510205-026
[t58510205-027]: references-hfr-2020.md#t58510205-027
[t58510205-028]: references-hfr-2020.md#t58510205-028
[t58510205-030]: references-hfr-2020.md#t58510205-030
[t58557802-015]: references-hfr-2020.md#t58557802-015
[t74653641-039]: references-hfr-2026.md#t74653641-039
[t74653641-049]: references-hfr-2026.md#t74653641-049
[t75584527-006]: references-hfr-2026.md#t75584527-006
[t75584527-007]: references-hfr-2026.md#t75584527-007
[t7798987-005]: references-hfr-2006.md#t7798987-005
[01]: ../01-vue-d-ensemble.md
[02]: ../02-geometrie-et-rotation.md
[03]: ../03-paroi-et-structure.md
[04]: ../04-sol-et-ocean.md
[05]: ../05-carte-interieure.md
[07]: ../07-climat-et-vivant.md
[12]: ../12-protection-et-risques.md
[17]: ../17-population-et-vie-a-bord.md
[20]: ../20-chronologie.md
