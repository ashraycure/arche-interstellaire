<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Carburant, fusion et bilan de masse

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/carburant.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="arche.masse_depart"></a>masse de l'arche au départ, carburant compris (`arche.masse_depart`) — au départ | ~ 400 Gt | sourcé | actuel | 2022-10 | [t67018762-026], [t56999334-012], [t56725817-004], [t49828372-010], [fs-5731383-008] | 4000000000000000,0 kg (2005-07) ; 100 Gt (2006-02) ; 62 Gt (2006-06) ; 50 Gt (2006-12) ; 46 Gt (2007-02) ; 36,4 Gt (2008-11) ; 98,6 Gt (2012-08) | [01], [10], [13], [14], [16], [20] |
| <a id="arche.masse_finale"></a>masse de l'arche à l'arrivée, carburant épuisé (masse utile) (`arche.masse_finale`) — à la fin du freinage | ~ 20 Gt | sourcé | actuel | 2025-11 | [t73867083-012], [t73105957-004], [t49828372-012], [t56725817-002] | 100 Gt (2005-11) ; 55 Gt (2006-02) ; 48 Gt (2006-02) ; 37 Gt (2006-05) ; 35 Gt (2006-06) ; 27 Gt (2006-12) ; 25 Gt (2007-02) | [01], [10], [14], [16], [20] |
| <a id="arche.masse_corps"></a>masse du corps habité (`arche.masse_corps`) | ~ 20 Gt | sourcé | actuel | 2020-05 | [sn-blog-question-denergie-057], [yt-cZlJAk8DUvQ-050], [t55774363-030], [t47933709-016], [pdf-t43183187-01-084] | 54 Gt (2006-02) | [02], [10], [19] |
| <a id="arche.masse_rapport"></a>rapport de la masse de départ à la masse finale (`arche.masse_rapport`) | ~ 20 | sourcé | actuel | 2019-06 | [t56725817-002], [pdf-t43183187-01-050] | 1,7 (2006-02) ; 1,82 (2006-06) | [08], [10], [14] |
| <a id="arche.masse_fin_a1"></a>masse de l'arche à la fin de la phase A1 (`arche.masse_fin_a1`) — fin de la phase A1 (1380 km/s) | 81,4 Gt | déduit | actuel | 2026-05 | [t74653641-039], [t56725817-004] |  | [08], [10], [14] |
| <a id="arche.masse_vol_libre"></a>masse de l'arche en vol libre (`arche.masse_vol_libre`) — phase B, moteurs éteints | 37,4 Gt | déduit | actuel | 2026-05 | [t74653641-067], [t49828372-012] | 47 Gt (2006-06) ; 27 Gt (2008-11) | [10], [14] |
| <a id="arche.masse_part_eau"></a>part d'eau dans la masse de départ (`arche.masse_part_eau`) — au départ | ~ 96 % | sourcé | actuel | 2018-02 | [t52315876-004] | 83 % (2012-08) | [10] |
| <a id="arche.masse_part_eau_corps"></a>part d'eau dans la masse du corps (`arche.masse_part_eau_corps`) | ~ 40 % | sourcé | actuel | 2019-02 | [t55774363-031], [t49841072-036], [fs-5731417-005], [pdf-t43183187-01-085] | 42 % (2009-08) | [10] |
| <a id="arche.masse_perte_siecle"></a>part de la masse du corps perdue par siècle à travers les parois, surtout de l'eau (`arche.masse_perte_siecle`) | ≈ 1 % | sourcé | actuel | 2012-06 | [t30749718-015], [t30749718-014], [t30749718-016] |  | [10] |
| <a id="arche.masse_perte_seuil"></a>part de la masse du corps perdue au-delà de laquelle la vie à bord est en danger (`arche.masse_perte_seuil`) | ≈ 10 % | sourcé | actuel | 2008-03 | [t14471860-004], [t14471860-006] |  | [10] |
| <a id="arche.masse_eau_corps"></a>masse d'eau du corps (eau « de structure ») (`arche.masse_eau_corps`) | 8,2 Gt | sourcé | actuel | 2012-08 | [t31320566-050], [fs-3790262-005], [t24368304-003] |  | [10] |
| <a id="arche.masse_eau_oceanique"></a>masse d'eau de l'océan seul (`arche.masse_eau_oceanique`) | 3,5 Gt | sourcé | actuel | 2012-08 | [t31320566-051] |  | [04], [10] |
| <a id="arche.masse_eau_lumieres"></a>masse de l'eau qui emplit la lumière centrale des torons (`arche.masse_eau_lumieres`) | 1,9 Gt | sourcé | actuel | 2012-08 | [t31320566-052] |  | [10] |
| <a id="arche.masse_eau_constitutive"></a>masse d'eau constitutive des tissus végétaux (`arche.masse_eau_constitutive`) | 2,8 Gt | sourcé | actuel | 2012-08 | [t31320566-053] |  | [10] |
| <a id="arche.masse_fibre_vegetale"></a>masse de fibre végétale (`arche.masse_fibre_vegetale`) | 6,6 Gt | déduit | actuel | 2009-08 | [fs-2502327-005] |  | [10] |
| <a id="arche.masse_parois"></a>masse des parois du corps (`arche.masse_parois`) | 11,3 Gt | sourcé | actuel | 2013-04 | [fs-4477172-036], [fs-3930449-018], [fs-3866638-011] | 18 Gt (2006-05) | [10] |
| <a id="arche.masse_ocean"></a>masse de l'océan et de ce qu'il porte (plates-formes, sols, bâti) (`arche.masse_ocean`) | ~ 8 Gt | sourcé | actuel | 2016-12 | [t47933709-017], [fs-4477172-035], [fs-3930449-017], [sn-sol-de-l-arche-006], [sp-1261-006] | 19 Gt (2006-05) | [04], [10] |
| <a id="arche.masse_sols"></a>masse des silicates des sols (`arche.masse_sols`) | 1,3 Gt | sourcé | actuel | 2011-11 | [fs-3790262-003], [fs-3364860-001] |  | [04], [10] |
| <a id="arche.masse_bati"></a>masse du bâti (plates-formes, Moyeu, poutres du mât, câblerie) (`arche.masse_bati`) | 3,1 Gt | sourcé | actuel | 2011-11 | [fs-3790262-019], [fs-2502327-011] |  | [10] |
| <a id="arche.masse_atmosphere"></a>masse de l'atmosphère (`arche.masse_atmosphere`) | ~ 0,7 Gt | sourcé | actuel | 2013-04 | [fs-4477172-034], [fs-3930449-016], [fs-3866638-009] | 600 Mt (2008-07) | [07], [10] |
| <a id="arche.masse_moyeu"></a>masse du Moyeu (`arche.masse_moyeu`) | ~ 130 Mt | sourcé | actuel | 2019-07 | [t57003057-033], [t57003057-034] | 2 Mt (2013-04) ; 100 Mt (2016-12) | [02], [10], [19] |
| <a id="arche.masse_sphere_metaux"></a>masse de la sphère des métaux (`arche.masse_sphere_metaux`) | ~ 5 Mt | sourcé | actuel | 2019-02 | [t55774363-058], [t49841072-043], [fs-5731417-017], [pdf-t43183187-01-098] |  | [10], [18] |
| <a id="arche.masse_seche_croissance"></a>matière sèche de l'arche adulte dans le modèle de croissance (`arche.masse_seche_croissance`) | ~ 8 Gt | sourcé | actuel | 2014-08 | [fs-4923218-003] |  | [10], [13] |
| <a id="bouclier_carburant.masse"></a>masse du bouclier carburant (`bouclier_carburant.masse`) — au départ | ~ 380 Gt | sourcé | actuel | 2019-02 | [t55774363-014], [t49841072-037], [t49841064-007], [fs-5731417-006], [pdf-t43183187-01-092] | 100 Gt (2005-09) ; 21 Gt (2006-06) ; 22 Gt (2006-12) ; 20 Gt (2007-02) ; 16,4 Gt (2008-06) ; 16,5 Gt (2009-10) ; 27 Gt (2011-11) ; 78,6 Gt (2012-08) | [01], [10], [19] |
| <a id="bouclier_carburant.part_eau"></a>part d'eau dans la masse du bouclier carburant (`bouclier_carburant.part_eau`) | ~ 99 % | sourcé | actuel | 2019-02 | [t55774363-042], [t49841064-008], [t49841072-038], [fs-5731417-007], [pdf-t43183187-01-093] | 79 % (2013-09) | [10] |
| <a id="bouclier_carburant.composition"></a>composition du bouclier carburant (`bouclier_carburant.composition`) | glace d'eau partiellement deutérée | sourcé | actuel | 2025-11 | [t73867083-037], [t63140159-002], [t55774363-015], [t56839105-004] | hydrures et métaux légers : LiH, bore (2005-08) ; glace d'hydrogène et de deutérium, LiH, fibre de bore (2006-02) ; hydrogène semi-lourd HD (2006-12) ; glace de deutérium, avec hélium 3 enfoui en sphères (2008-12) ; glace d'eau et bore (2012-08) ; blocs de bore, de lithium et de glace (2017-05) | [10], [20] |
| <a id="bouclier_carburant.fluide_propulsif"></a>matière éjectée par les moteurs (`bouclier_carburant.fluide_propulsif`) | eau du bouclier, ionisée par l'énergie de fusion | sourcé | actuel | 2026-05 | [t55774363-016], [fs-5731383-015], [t73867083-037], [t74653641-007] |  | [10] |
| <a id="bouclier_carburant.volume"></a>volume du bouclier carburant (`bouclier_carburant.volume`) | ~ 410 km³ | sourcé | actuel | 2019-02 | [t55774363-043], [t49841072-040], [fs-5731417-013], [pdf-t43183187-01-094] | 213 km³ (2006-12) ; 82,2 km³ (2008-06) ; 78 km³ (2013-09) ; 450 km³ (2015-05) | [10] |
| <a id="bouclier_carburant.masse_volumique"></a>masse volumique moyenne du bouclier carburant (`bouclier_carburant.masse_volumique`) | 927 kg/m³ | déduit | actuel | 2019-02 | [t55774363-014], [t55774363-043] | 100 kg/m³ (2006-06) ; 105 kg/m³ (2006-12) ; 200 kg/m³ (2008-06) | [10], [12] |
| <a id="bouclier_carburant.longueur_logee"></a>longueur de la partie logée dans le creux avant du corps (`bouclier_carburant.longueur_logee`) | ~ 3100 m | sourcé | actuel | 2019-02 | [t55774363-039], [t49841072-031], [fs-5731417-010], [pdf-t43183187-01-095] |  | [10] |
| <a id="bouclier_carburant.longueur_exterieure"></a>longueur de la partie qui dépasse en avant du corps (`bouclier_carburant.longueur_exterieure`) | ~ 5100 m | sourcé | actuel | 2019-02 | [t55774363-040], [t49841072-032], [fs-5731417-011], [pdf-t43183187-01-096] |  | [01], [10], [14] |
| <a id="bouclier_carburant.longueur"></a>longueur totale du bouclier carburant au départ (`bouclier_carburant.longueur`) | 8200 m | déduit | actuel | 2019-02 | [t55774363-039], [t55774363-040] |  | [10], [12], [20] |
| <a id="bouclier_carburant.rayon_base"></a>plus grand rayon du bouclier, au droit de la face avant du corps (`bouclier_carburant.rayon_base`) | 5000 m | déduit | actuel | 2019-02 | [t55774363-037], [t74653641-091] |  | [02], [10] |
| <a id="bouclier_carburant.rayon_avant"></a>rayon de la face avant du bouclier (`bouclier_carburant.rayon_avant`) | ~ 4000 m | sourcé | actuel | 2019-02 | [t55774363-041], [t49841072-033], [fs-5731417-016], [pdf-t43183187-01-097] |  | [02], [10], [18] |
| <a id="bouclier_carburant.rayon_petit_bout"></a>rayon du petit bout, au ras du Moyeu (`bouclier_carburant.rayon_petit_bout`) | 500 m | déduit | actuel | 2015-05 | [t42071033-057], [t42071033-075] |  | [02], [10] |
| <a id="bouclier_carburant.diametre_evidement"></a>diamètre du passage du mât à travers le bouclier (`bouclier_carburant.diametre_evidement`) | ~ 1 km | sourcé | actuel | 2013-09 | [fs-4595978-004] |  | [10] |
| <a id="bouclier_carburant.demi_angle_avant"></a>demi-angle du tronc de cône extérieur (`bouclier_carburant.demi_angle_avant`) | 11,1 ° | déduit | actuel | 2019-02 | [t55774363-040], [t55774363-041], [t55774363-044] |  | [02], [10] |
| <a id="bouclier_carburant.temperature_max"></a>température maximale de la glace carburant (`bouclier_carburant.temperature_max`) | ≤ 213 K | déduit | actuel | 2019-07 | [t56979229-008], [t42071033-015], [t31320566-037] | 14 K (2007-02) ; 20 K (2007-08) | [10], [11] |
| <a id="bouclier_carburant.part_consommee_a1"></a>part du carburant éjectée pendant la phase A1 (`bouclier_carburant.part_consommee_a1`) — phase A1 | ~ 84 % | sourcé | actuel | 2026-05 | [t74653641-039], [t74556255-017], [fs-5731383-018], [pdf-t43183187-01-127] |  | [10], [14] |
| <a id="bouclier_carburant.part_consommee_a2"></a>part du carburant éjectée pendant la phase A2 (`bouclier_carburant.part_consommee_a2`) — phase A2 | ~ 12 % | sourcé | actuel | 2026-05 | [t74653641-051], [t74556255-022], [fs-5731383-028], [pdf-t43183187-01-128] |  | [10], [14] |
| <a id="bouclier_carburant.part_consommee_a3"></a>part du carburant éjectée pendant le freinage A3 (`bouclier_carburant.part_consommee_a3`) — phase A3 | ~ 5 % | sourcé | actuel | 2026-05 | [t74653641-067], [t74556255-027], [fs-5731383-038], [pdf-t43183187-01-129] | 43 % (2008-04) | [10], [14] |
| <a id="bouclier_carburant.masse_fin_a1"></a>masse du bouclier à la fin de la phase A1 (`bouclier_carburant.masse_fin_a1`) — début de la phase A2 | 61,4 Gt | déduit | actuel | 2026-05 | [t74653641-039], [t74653641-092] |  | [10] |
| <a id="bouclier_carburant.epaisseur_a2"></a>épaisseur du disque de glace restant au début de la phase A2 (`bouclier_carburant.epaisseur_a2`) — début de la phase A2 | 840 m | déduit | actuel | 2026-05 | [t74653641-092], [t74556255-064] |  | [10], [12], [14] |
| <a id="bouclier_carburant.masse_vol_libre"></a>masse du bouclier en vol libre (`bouclier_carburant.masse_vol_libre`) — phase B, et début du freinage | 17,4 Gt | déduit | actuel | 2026-05 | [t74653641-067], [t74653641-093] |  | [10] |
| <a id="bouclier_carburant.epaisseur_vol_libre"></a>épaisseur du disque de glace restant en vol libre (`bouclier_carburant.epaisseur_vol_libre`) — phase B, et début du freinage | 240 m | déduit | actuel | 2026-05 | [t74653641-093], [t74556255-066] |  | [10], [12], [14] |
| <a id="bouclier_carburant.masse_creux"></a>masse de glace logée dans le creux avant du corps (`bouclier_carburant.masse_creux`) — au départ | 81 Gt | déduit | actuel | 2019-02 | [t55774363-039], [t55774363-043] |  | [10] |
| <a id="bouclier_carburant.ordre_consommation"></a>ordre dans lequel la glace est prélevée (`bouclier_carburant.ordre_consommation`) | la face avant recule d'abord jusqu'à 840 m du corps, le creux du corps se vide ensuite, le disque restant s'amincit enfin | extrapolé | actuel |  |  |  | [10] |
| <a id="bouclier_carburant.masse_disque_a2"></a>masse du disque de 840 m resté devant le corps quand le creux est vide (`bouclier_carburant.masse_disque_a2`) | 58,6 Gt | déduit | actuel | 2026-05 | [t74556255-064], [t74556255-065] |  |  |
| <a id="bouclier_carburant.debut_vidage_creux"></a>année où le creux du corps commence à se vider, vers Epsilon Eridani (`bouclier_carburant.debut_vidage_creux`) — voyage vers Epsilon Eridani, depuis l'allumage des moteurs | 286 an | extrapolé | actuel |  |  |  | [10] |
| <a id="bouclier_carburant.fin_vidage_creux"></a>année où le creux du corps est vide, vers Epsilon Eridani (`bouclier_carburant.fin_vidage_creux`) — voyage vers Epsilon Eridani, neuf ans après le début de A2 | 389 an | extrapolé | actuel |  |  |  | [10] |
| <a id="bouclier_carburant.proxima_debut_vidage_creux"></a>année où le creux du corps commence à se vider, vers Proxima (`bouclier_carburant.proxima_debut_vidage_creux`) — voyage vers Proxima, avec vol libre | 133 an | extrapolé | actuel |  |  |  |  |
| <a id="bouclier_carburant.loi_usure"></a>loi de calcul de la forme de la glace au fil du voyage (`bouclier_carburant.loi_usure`) | Volume devant le corps, sur une épaisseur t : Vd(t) = pi*t/3*(R² + R*r + r²) - pi/4*D²*t, avec r = R - t*(R - Rav)/5100, Volume dans le creux, sur une profondeur p : Vc(p) = pi*p/3*(R² + R*s + s²) - pi/4*D²*p, avec s = R - p*(R - Rpb)/3100, Masse volumique : rho = 380 Gt / (Vd(5100) + Vc(3100)), soit 928 kg/m³, Tant que la glace m dépasse rho*(Vd(840) + Vc(3100)) : p = 3100, et t se tire de rho*Vd(t) = m - rho*Vc(3100), Ensuite, tant que m dépasse rho*Vd(840) : t = 840, et p se tire de rho*Vc(p) = m - rho*Vd(840), Enfin : p = 0, et t se tire de rho*Vd(t) = m | extrapolé | actuel |  |  |  | [10] |
| <a id="bouclier_carburant.courbe_usure"></a>forme de la glace au fil du voyage vers Epsilon Eridani : [année, glace restante (Gt), position de la face avant (m), rayon de la face avant (m), profondeur occupée dans le creux (m), forme] (`bouclier_carburant.courbe_usure`) — vers Epsilon Eridani ; phases A1 de 0 à 380, A2 jusqu'à 670, B jusqu'à 1090, A3 jusqu'à 1720 | [0, 380, 10100, 4000, 3100, 'bloc complet'], [20, 363.2, 9740, 4070, 3100, 'bloc raccourci'], [40, 346.5, 9390, 4140, 3100, 'bloc raccourci'], [60, 329.7, 9060, 4200, 3100, 'bloc raccourci'], [80, 312.9, 8730, 4270, 3100, 'bloc raccourci'], [100, 296.2, 8420, 4330, 3100, 'bloc raccourci'], [120, 279.4, 8110, 4390, 3100, 'bloc raccourci'], [140, 262.6, 7810, 4450, 3100, 'bloc raccourci'], [160, 245.9, 7520, 4510, 3100, 'bloc raccourci'], [180, 229.1, 7240, 4560, 3100, 'bloc raccourci'], [200, 212.3, 6960, 4610, 3100, 'bloc raccourci'], [220, 195.6, 6690, 4670, 3100, 'bloc raccourci'], [240, 178.8, 6430, 4720, 3100, 'bloc raccourci'], [260, 162, 6170, 4770, 3100, 'bloc raccourci'], [280, 145.3, 5920, 4820, 3100, 'bloc raccourci'], [286, 140.2, 5840, 4840, 3100, 'bloc raccourci'], [300, 128.5, 5840, 4840, 1610, 'creux en partie vidé'], [320, 111.7, 5840, 4840, 1000, 'creux en partie vidé'], [340, 95, 5840, 4840, 600, 'creux en partie vidé'], [360, 78.2, 5840, 4840, 300, 'creux en partie vidé'], [380, 61.4, 5840, 4840, 40, 'disque'], [389, 58.6, 5840, 4840, 0, 'disque'], [400, 55.3, 5790, 4840, 0, 'disque'], [450, 43.5, 5620, 4880, 0, 'disque'], [500, 34.8, 5490, 4900, 0, 'disque'], [550, 28.2, 5400, 4920, 0, 'disque'], [600, 23.1, 5320, 4940, 0, 'disque'], [650, 18.9, 5260, 4950, 0, 'disque'], [670, 17.4, 5240, 4950, 0, 'disque'], [1090, 17.4, 5240, 4950, 0, 'disque'], [1100, 17.1, -5240, 4950, 0, 'disque'], [1200, 14.3, -5200, 4960, 0, 'disque'], [1300, 11.6, -5160, 4970, 0, 'disque'], [1400, 8.8, -5120, 4980, 0, 'disque'], [1500, 6.1, -5080, 4980, 0, 'disque'], [1600, 3.3, -5050, 4990, 0, 'disque'], [1700, 0.6, -5010, 5000, 0, 'disque'], [1720, 0, -5000, 5000, 0, 'épuisé'] | extrapolé | actuel |  |  |  | [10] |
| <a id="bouclier_carburant.proxima_courbe_usure"></a>forme de la glace au fil du voyage vers Proxima : [année, glace restante (Gt), position de la face avant (m), rayon de la face avant (m), profondeur occupée dans le creux (m), forme] (`bouclier_carburant.proxima_courbe_usure`) — vers Proxima, avec vol libre ; phases A1 de 0 à 176, A2 jusqu'à 310, B jusqu'à 646, A3 jusqu'à 937 | [0, 380, 10100, 4000, 3100, 'bloc complet'], [20, 343.8, 9340, 4150, 3100, 'bloc raccourci'], [40, 307.6, 8630, 4290, 3100, 'bloc raccourci'], [60, 271.4, 7970, 4420, 3100, 'bloc raccourci'], [80, 235.2, 7340, 4540, 3100, 'bloc raccourci'], [100, 199, 6750, 4660, 3100, 'bloc raccourci'], [120, 162.8, 6180, 4770, 3100, 'bloc raccourci'], [133, 139.3, 5840, 4840, 2630, 'creux en partie vidé'], [140, 126.6, 5840, 4840, 1520, 'creux en partie vidé'], [160, 90.4, 5840, 4840, 510, 'creux en partie vidé'], [176, 61.4, 5840, 4840, 40, 'disque'], [180, 58.7, 5840, 4840, 0, 'disque'], [200, 47.3, 5670, 4870, 0, 'disque'], [220, 38.8, 5550, 4890, 0, 'disque'], [240, 32.2, 5450, 4910, 0, 'disque'], [260, 26.9, 5380, 4930, 0, 'disque'], [280, 22.6, 5320, 4940, 0, 'disque'], [300, 19, 5270, 4950, 0, 'disque'], [310, 17.4, 5240, 4950, 0, 'disque'], [646, 17.4, 5240, 4950, 0, 'disque'], [650, 17.1, -5240, 4950, 0, 'disque'], [700, 14.1, -5200, 4960, 0, 'disque'], [750, 11.2, -5160, 4970, 0, 'disque'], [800, 8.2, -5110, 4980, 0, 'disque'], [850, 5.2, -5070, 4990, 0, 'disque'], [900, 2.2, -5030, 4990, 0, 'disque'], [937, 0, -5000, 5000, 0, 'épuisé'] | extrapolé | actuel |  |  |  | [10] |
| <a id="bouclier_carburant.position_freinage"></a>place du bouclier pendant le freinage (`bouclier_carburant.position_freinage`) — phase A3 | en poupe, à l'opposé de la corolle passée en proue | sourcé | actuel | 2026-04 | [t74556255-011], [t74653641-094], [fs-4595086-005], [fs-4477172-023] |  | [02], [10], [12], [14] |
| <a id="bouclier_carburant.reserve_eau"></a>rôle de réserve d'eau (`bouclier_carburant.reserve_eau`) | compense une perte d'eau grave, au prix d'une vitesse de pointe moindre | sourcé | actuel | 2019-06 | [t56725817-008], [t55774363-017], [t55774363-018] |  | [10], [12] |
| <a id="bouclier_carburant.structure"></a>construction du bouclier (`bouclier_carburant.structure`) | grands hexagones de glace, reliés par des câbles à la proue du mât | sourcé | envisage | 2013-09 | [fs-4595042-027], [fs-4595042-028] | pétales jointifs, mosaïque de réservoirs hexagonaux (2009-02) | [10] |
| <a id="bouclier_carburant.rapport_deuterium"></a>teneur en deutérium que la glace doit avoir (D/H) (`bouclier_carburant.rapport_deuterium`) | 2,7 % | déduit | actuel | 2026-05 | [t74653641-030], [t73867083-037], [t55774363-014] |  | [10] |
| <a id="fusion.reaction_acceleration"></a>réaction de fusion de la propulsion, à l'accélération (`fusion.reaction_acceleration`) — phases A1 et A2 | deutérium + deutérium | sourcé | actuel | 2026-05 | [t72947341-005], [t73964937-001], [t57292985-001], [t56725817-021], [t73867083-016] | mélange D, H, Li, B11 (2006-02) ; D + D avec surgénération dans l'hydrogène (2006-12) ; D + D (2007-09) ; D + He-3 (2008-12) ; p + B11 (2012-06) ; B11 et Li (6 et 7) (2017-05) | [01], [09], [10] |
| <a id="fusion.reaction_freinage"></a>réaction de fusion de la propulsion, au freinage (`fusion.reaction_freinage`) — phase A3 | proton + bore 11 | sourcé | envisage | 2026-05 | [t74653641-028], [t74653641-027], [t74653641-029] |  | [10] |
| <a id="fusion.neutrons_acceleration"></a>nombre de neutrons produits pendant l'accélération (`fusion.neutrons_acceleration`) — phases A1 et A2 | ~ 1,7e+38 | sourcé | actuel | 2026-05 | [t74653641-030] |  | [09], [10], [12] |
| <a id="fusion.masse_deuterium_acceleration"></a>masse de deutérium brûlée pendant l'accélération (`fusion.masse_deuterium_acceleration`) — phases A1 et A2 | 2,3 Gt | déduit | actuel | 2026-05 | [t74653641-030] |  | [10] |
| <a id="fusion.masse_bore_11_surgenere"></a>masse de bore 11 produite à bord pour le freinage (`fusion.masse_bore_11_surgenere`) — capture parfaite des neutrons par le bore 10 du bouclier d'eau | ~ 3,2 Gt | sourcé | envisage | 2026-05 | [t74653641-032] |  | [10] |
| <a id="fusion.masse_bore_11_freinage"></a>masse de bore 11 nécessaire au freinage (`fusion.masse_bore_11_freinage`) — phase A3 | 2,6 Gt | déduit | envisage | 2026-05 | [t74653641-034], [t31320566-025] | 23,6 Gt (2011-11) ; 16,5 Gt (2012-08) | [10] |
| <a id="fusion.debit_annonce"></a>rythme de fusion que l'arche suppose maîtrisé, selon l'auteur (`fusion.debit_annonce`) | ≥ 1 t/s | sourcé | actuel | 2025-05 | [t53443648-003], [t72894185-001], [t38976009-022] | 5,2 t/s (2008-05) ; 5 à 10 t/s (2013-03) | [10] |
| <a id="fusion.debit_deuterium"></a>débit de deutérium fusionné à 10 PW (`fusion.debit_deuterium`) — phases A1 et A2, rendement parfait | 0,11 t/s | déduit | actuel | 2026-05 | [t74653641-042], [t74653641-030] |  | [10] |
| <a id="fusion.economie_energie"></a>énergie de propulsion économisée par le jet dilué (`fusion.economie_energie`) | ~ 10 % | sourcé | actuel | 2019-06 | [t56725817-003], [t49841064-009] | 30 % (2012-08) | [08], [10], [14] |
| <a id="bouclier_carburant.masse_m1"></a>masse de M1, carburant d'accélération (`bouclier_carburant.masse_m1`) | 9,4 Gt | sourcé | ancien | 2013-04 | [fs-4477172-032], [fs-3866638-007], [fs-3930449-014] |  | [10] |
| <a id="bouclier_carburant.masse_m2"></a>masse de M2, carburant de freinage (`bouclier_carburant.masse_m2`) | 7 Gt | sourcé | ancien | 2013-04 | [fs-4477172-031], [fs-3866638-006], [fs-3338405-027] |  | [10] |
| <a id="bouclier_carburant.volume_m1"></a>volume de M1 (`bouclier_carburant.volume_m1`) | 47 km³ | sourcé | ancien | 2013-03 | [t33552392-045], [fs-3737252-058] |  | [10] |
| <a id="bouclier_carburant.volume_m2"></a>volume de M2 (`bouclier_carburant.volume_m2`) | 35 km³ | sourcé | ancien | 2013-03 | [t33552392-044], [fs-3737252-057] |  | [10] |
| <a id="bouclier_carburant.surface_m1"></a>surface du tronc de cône M1 (`bouclier_carburant.surface_m1`) | 99,2 km² | sourcé | ancien | 2008-06 | [sp-1246-013] |  |  |
| <a id="bouclier_carburant.surface_m2"></a>surface du tronc de cône M2 (`bouclier_carburant.surface_m2`) | 74,8 km² | sourcé | ancien | 2008-06 | [sp-1246-018] |  |  |
| <a id="bouclier_carburant.epaisseur_corolles"></a>épaisseur de la couche de carburant des corolles M1 et M2 (`bouclier_carburant.epaisseur_corolles`) | 472 m | sourcé | ancien | 2013-03 | [t33552392-039], [fs-3737252-052], [sp-1246-019] | 600 m (2006-06) ; 400 m (2009-02) | [10] |
| <a id="bouclier_carburant.petales"></a>nombre de pétales jointifs par corolle de carburant (`bouclier_carburant.petales`) | 12 | sourcé | ancien | 2012-08 | [sn-arche-de-gilgamesh-027], [sp-1246-006], [t14646181-016] |  | [10] |
| <a id="bouclier_carburant.spheres_helium_3"></a>nombre de sphères d'hélium 3 enfouies dans la glace (`bouclier_carburant.spheres_helium_3`) | 60 | sourcé | ancien | 2008-12 | [t16918106-016] |  |  |
| <a id="bouclier_carburant.fonte_quotidienne"></a>recul quotidien de la surface de glace pendant la propulsion (`bouclier_carburant.fonte_quotidienne`) — par jour, pendant un siècle de propulsion | 1,4 cm | sourcé | ancien | 2013-09 | [fs-4595042-032] |  |  |

[fs-2502327-005]: references-futura-2009.md#fs-2502327-005
[fs-2502327-011]: references-futura-2009.md#fs-2502327-011
[fs-3338405-027]: references-futura-2010.md#fs-3338405-027
[fs-3364860-001]: references-futura-2011.md#fs-3364860-001
[fs-3737252-052]: references-futura-2011.md#fs-3737252-052
[fs-3737252-057]: references-futura-2011.md#fs-3737252-057
[fs-3737252-058]: references-futura-2011.md#fs-3737252-058
[fs-3790262-003]: references-futura-2011.md#fs-3790262-003
[fs-3790262-005]: references-futura-2011.md#fs-3790262-005
[fs-3790262-019]: references-futura-2011.md#fs-3790262-019
[fs-3866638-006]: references-futura-2012.md#fs-3866638-006
[fs-3866638-007]: references-futura-2012.md#fs-3866638-007
[fs-3866638-009]: references-futura-2012.md#fs-3866638-009
[fs-3866638-011]: references-futura-2012.md#fs-3866638-011
[fs-3930449-014]: references-futura-2012.md#fs-3930449-014
[fs-3930449-016]: references-futura-2012.md#fs-3930449-016
[fs-3930449-017]: references-futura-2012.md#fs-3930449-017
[fs-3930449-018]: references-futura-2012.md#fs-3930449-018
[fs-4477172-023]: references-futura-2013.md#fs-4477172-023
[fs-4477172-031]: references-futura-2013.md#fs-4477172-031
[fs-4477172-032]: references-futura-2013.md#fs-4477172-032
[fs-4477172-034]: references-futura-2013.md#fs-4477172-034
[fs-4477172-035]: references-futura-2013.md#fs-4477172-035
[fs-4477172-036]: references-futura-2013.md#fs-4477172-036
[fs-4595042-027]: references-futura-2013.md#fs-4595042-027
[fs-4595042-028]: references-futura-2013.md#fs-4595042-028
[fs-4595042-032]: references-futura-2013.md#fs-4595042-032
[fs-4595086-005]: references-futura-2013.md#fs-4595086-005
[fs-4595978-004]: references-futura-2013.md#fs-4595978-004
[fs-4923218-003]: references-futura-2014.md#fs-4923218-003
[fs-5731383-008]: references-futura-2016.md#fs-5731383-008
[fs-5731383-015]: references-futura-2016.md#fs-5731383-015
[fs-5731383-018]: references-futura-2016.md#fs-5731383-018
[fs-5731383-028]: references-futura-2016.md#fs-5731383-028
[fs-5731383-038]: references-futura-2016.md#fs-5731383-038
[fs-5731417-005]: references-futura-2016.md#fs-5731417-005
[fs-5731417-006]: references-futura-2016.md#fs-5731417-006
[fs-5731417-007]: references-futura-2016.md#fs-5731417-007
[fs-5731417-010]: references-futura-2016.md#fs-5731417-010
[fs-5731417-011]: references-futura-2016.md#fs-5731417-011
[fs-5731417-013]: references-futura-2016.md#fs-5731417-013
[fs-5731417-016]: references-futura-2016.md#fs-5731417-016
[fs-5731417-017]: references-futura-2016.md#fs-5731417-017
[pdf-t43183187-01-050]: references-pdf.md#pdf-t43183187-01-050
[pdf-t43183187-01-084]: references-pdf.md#pdf-t43183187-01-084
[pdf-t43183187-01-085]: references-pdf.md#pdf-t43183187-01-085
[pdf-t43183187-01-092]: references-pdf.md#pdf-t43183187-01-092
[pdf-t43183187-01-093]: references-pdf.md#pdf-t43183187-01-093
[pdf-t43183187-01-094]: references-pdf.md#pdf-t43183187-01-094
[pdf-t43183187-01-095]: references-pdf.md#pdf-t43183187-01-095
[pdf-t43183187-01-096]: references-pdf.md#pdf-t43183187-01-096
[pdf-t43183187-01-097]: references-pdf.md#pdf-t43183187-01-097
[pdf-t43183187-01-098]: references-pdf.md#pdf-t43183187-01-098
[pdf-t43183187-01-127]: references-pdf.md#pdf-t43183187-01-127
[pdf-t43183187-01-128]: references-pdf.md#pdf-t43183187-01-128
[pdf-t43183187-01-129]: references-pdf.md#pdf-t43183187-01-129
[sn-arche-de-gilgamesh-027]: references-pages.md#sn-arche-de-gilgamesh-027
[sn-blog-question-denergie-057]: references-pages.md#sn-blog-question-denergie-057
[sn-sol-de-l-arche-006]: references-pages.md#sn-sol-de-l-arche-006
[sp-1246-006]: references-strangepaths.md#sp-1246-006
[sp-1246-013]: references-strangepaths.md#sp-1246-013
[sp-1246-018]: references-strangepaths.md#sp-1246-018
[sp-1246-019]: references-strangepaths.md#sp-1246-019
[sp-1261-006]: references-strangepaths.md#sp-1261-006
[t14471860-004]: references-hfr-2008.md#t14471860-004
[t14471860-006]: references-hfr-2008.md#t14471860-006
[t14646181-016]: references-hfr-2008.md#t14646181-016
[t16918106-016]: references-hfr-2008.md#t16918106-016
[t24368304-003]: references-hfr-2010.md#t24368304-003
[t30749718-014]: references-hfr-2012.md#t30749718-014
[t30749718-015]: references-hfr-2012.md#t30749718-015
[t30749718-016]: references-hfr-2012.md#t30749718-016
[t31320566-025]: references-hfr-2012.md#t31320566-025
[t31320566-037]: references-hfr-2012.md#t31320566-037
[t31320566-050]: references-hfr-2012.md#t31320566-050
[t31320566-051]: references-hfr-2012.md#t31320566-051
[t31320566-052]: references-hfr-2012.md#t31320566-052
[t31320566-053]: references-hfr-2012.md#t31320566-053
[t33552392-039]: references-hfr-2013.md#t33552392-039
[t33552392-044]: references-hfr-2013.md#t33552392-044
[t33552392-045]: references-hfr-2013.md#t33552392-045
[t38976009-022]: references-hfr-2014.md#t38976009-022
[t42071033-015]: references-hfr-2015.md#t42071033-015
[t42071033-057]: references-hfr-2015.md#t42071033-057
[t42071033-075]: references-hfr-2015.md#t42071033-075
[t47933709-016]: references-hfr-2016.md#t47933709-016
[t47933709-017]: references-hfr-2016.md#t47933709-017
[t49828372-010]: references-hfr-2017.md#t49828372-010
[t49828372-012]: references-hfr-2017.md#t49828372-012
[t49841064-007]: references-hfr-2017.md#t49841064-007
[t49841064-008]: references-hfr-2017.md#t49841064-008
[t49841064-009]: references-hfr-2017.md#t49841064-009
[t49841072-031]: references-hfr-2017.md#t49841072-031
[t49841072-032]: references-hfr-2017.md#t49841072-032
[t49841072-033]: references-hfr-2017.md#t49841072-033
[t49841072-036]: references-hfr-2017.md#t49841072-036
[t49841072-037]: references-hfr-2017.md#t49841072-037
[t49841072-038]: references-hfr-2017.md#t49841072-038
[t49841072-040]: references-hfr-2017.md#t49841072-040
[t49841072-043]: references-hfr-2017.md#t49841072-043
[t52315876-004]: references-hfr-2018.md#t52315876-004
[t53443648-003]: references-hfr-2018.md#t53443648-003
[t55774363-014]: references-hfr-2019.md#t55774363-014
[t55774363-015]: references-hfr-2019.md#t55774363-015
[t55774363-016]: references-hfr-2019.md#t55774363-016
[t55774363-017]: references-hfr-2019.md#t55774363-017
[t55774363-018]: references-hfr-2019.md#t55774363-018
[t55774363-030]: references-hfr-2019.md#t55774363-030
[t55774363-031]: references-hfr-2019.md#t55774363-031
[t55774363-037]: references-hfr-2019.md#t55774363-037
[t55774363-039]: references-hfr-2019.md#t55774363-039
[t55774363-040]: references-hfr-2019.md#t55774363-040
[t55774363-041]: references-hfr-2019.md#t55774363-041
[t55774363-042]: references-hfr-2019.md#t55774363-042
[t55774363-043]: references-hfr-2019.md#t55774363-043
[t55774363-044]: references-hfr-2019.md#t55774363-044
[t55774363-058]: references-hfr-2019.md#t55774363-058
[t56725817-002]: references-hfr-2019.md#t56725817-002
[t56725817-003]: references-hfr-2019.md#t56725817-003
[t56725817-004]: references-hfr-2019.md#t56725817-004
[t56725817-008]: references-hfr-2019.md#t56725817-008
[t56725817-021]: references-hfr-2019.md#t56725817-021
[t56839105-004]: references-hfr-2019.md#t56839105-004
[t56979229-008]: references-hfr-2019.md#t56979229-008
[t56999334-012]: references-hfr-2019.md#t56999334-012
[t57003057-033]: references-hfr-2019.md#t57003057-033
[t57003057-034]: references-hfr-2019.md#t57003057-034
[t57292985-001]: references-hfr-2019.md#t57292985-001
[t63140159-002]: references-hfr-2021.md#t63140159-002
[t67018762-026]: references-hfr-2022.md#t67018762-026
[t72894185-001]: references-hfr-2025.md#t72894185-001
[t72947341-005]: references-hfr-2025.md#t72947341-005
[t73105957-004]: references-hfr-2025.md#t73105957-004
[t73867083-012]: references-hfr-2025.md#t73867083-012
[t73867083-016]: references-hfr-2025.md#t73867083-016
[t73867083-037]: references-hfr-2025.md#t73867083-037
[t73964937-001]: references-hfr-2025.md#t73964937-001
[t74556255-011]: references-hfr-2026.md#t74556255-011
[t74556255-017]: references-hfr-2026.md#t74556255-017
[t74556255-022]: references-hfr-2026.md#t74556255-022
[t74556255-027]: references-hfr-2026.md#t74556255-027
[t74556255-064]: references-hfr-2026.md#t74556255-064
[t74556255-065]: references-hfr-2026.md#t74556255-065
[t74556255-066]: references-hfr-2026.md#t74556255-066
[t74653641-007]: references-hfr-2026.md#t74653641-007
[t74653641-027]: references-hfr-2026.md#t74653641-027
[t74653641-028]: references-hfr-2026.md#t74653641-028
[t74653641-029]: references-hfr-2026.md#t74653641-029
[t74653641-030]: references-hfr-2026.md#t74653641-030
[t74653641-032]: references-hfr-2026.md#t74653641-032
[t74653641-034]: references-hfr-2026.md#t74653641-034
[t74653641-039]: references-hfr-2026.md#t74653641-039
[t74653641-042]: references-hfr-2026.md#t74653641-042
[t74653641-051]: references-hfr-2026.md#t74653641-051
[t74653641-067]: references-hfr-2026.md#t74653641-067
[t74653641-091]: references-hfr-2026.md#t74653641-091
[t74653641-092]: references-hfr-2026.md#t74653641-092
[t74653641-093]: references-hfr-2026.md#t74653641-093
[t74653641-094]: references-hfr-2026.md#t74653641-094
[yt-cZlJAk8DUvQ-050]: references-pages.md#yt-cZlJAk8DUvQ-050
[01]: ../01-vue-d-ensemble.md
[02]: ../02-geometrie-et-rotation.md
[04]: ../04-sol-et-ocean.md
[07]: ../07-climat-et-vivant.md
[08]: ../08-propulsion.md
[09]: ../09-corolle-mat-et-palier.md
[10]: ../10-masses-et-carburant.md
[11]: ../11-energie-et-chaleur.md
[12]: ../12-protection-et-risques.md
[13]: ../13-construction-et-croissance.md
[14]: ../14-mission-et-trajectoire.md
[16]: ../16-arrivee.md
[18]: ../18-liaisons-et-vaisseaux-annexes.md
[19]: ../19-variantes-etudiees.md
[20]: ../20-chronologie.md
