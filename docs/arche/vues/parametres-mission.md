<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Mission, trajectoire et phases du voyage

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/mission.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="trajet.strategie"></a>stratégie de voyage (`trajet.strategie`) | stratégie longue (S II) : lente, multigénérationnelle, sans retour | sourcé | actuel | 2025-06 | [t73105002-001], [fs-4542364-012], [sn-arche-interstellaire-article-049], [t8565524-005] |  |  |
| <a id="trajet.destination"></a>système de destination du profil de vol (`trajet.destination`) | Epsilon Eridani | sourcé | actuel | 2019-07 | [t56998013-001], [t49830828-019], [fs-5166290-003], [sn-trajet-de-l-arche-001] |  | [14], [16] |
| <a id="trajet.distance"></a>distance à parcourir (`trajet.distance`) — vers Epsilon Eridani | ~ 10,5 al | sourcé | actuel | 2019-07 | [t56998013-001], [fs-4477172-042], [sn-trajet-de-l-arche-039], [t16747939-006] | 100 al (2005-07) ; 10 à 100 al (2005-11) ; 10 al (2006-02) ; 10,3 al (2010-09) | [01], [14], [16] |
| <a id="trajet.distance_max"></a>portée maximale d'un trajet (`trajet.distance_max`) | ≈ 10 al | sourcé | actuel | 2019-02 | [t55774363-013], [t37816159-005], [t27802089-003] | 50 al (2006-02) ; 20 al (2006-05) ; 25 al (2011-10) ; 10 à 15 al (2012-06) | [14] |
| <a id="trajet.duree"></a>durée totale du voyage (`trajet.duree`) | 1720 an | déduit | actuel | 2026-05 | [t74653641-040], [t74653641-052], [t74653641-063], [t74653641-068], [t56998013-013] | 2000 an (2005-07) ; 2000 à 3000 an (2005-11) ; 1000 an (2006-02) ; 740 an (2007-01) ; 752 an (2008-11) ; 600 an (2011-11) | [01], [14], [16], [20] |
| <a id="trajet.duree_max"></a>durée qu'un trajet ne devrait pas dépasser (`trajet.duree_max`) | ≈ 1000 à 2000 an | sourcé | actuel | 2019-02 | [t55774363-012], [sn-blog-question-denergie-026], [yt-cZlJAk8DUvQ-015] |  | [14] |
| <a id="trajet.generations"></a>nombre de générations du voyage (`trajet.generations`) | 63 | déduit | actuel | 2026-05 | [t74552079-009], [t74653641-068] | 25 (2013-04) | [14], [17] |
| <a id="trajet.nombre_phases"></a>nombre de phases du voyage (`trajet.nombre_phases`) | 4 | sourcé | actuel | 2017-05 | [pdf-t43183187-01-123], [t49828372-016], [t56998013-016] | 2 demi-trajets symétriques, accélération puis freinage (2005-07) ; 3 (2006-02) |  |
| <a id="trajet.vitesse_pointe"></a>vitesse de pointe (`trajet.vitesse_pointe`) | ~ 3000 km/s | sourcé | actuel | 2026-05 | [t74653641-065], [t74556255-042], [t74556255-002], [t73867083-013], [t56995817-001] | 0,1 c (2005-07) ; 3000 km/s (2005-09) ; 4300 km/s (2005-09) ; 4000 km/s (2006-02) ; 4500 km/s (2006-02) | [01], [12], [14], [16], [20] |
| <a id="trajet.vitesse_moyenne"></a>vitesse moyenne du voyage (`trajet.vitesse_moyenne`) | 1830 km/s | déduit | actuel | 2026-05 | [t56998013-001], [t74653641-068] | 4187 km/s (2008-11) |  |
| <a id="trajet.duree_propulsee"></a>durée totale de fonctionnement des moteurs (`trajet.duree_propulsee`) | 1300 an | déduit | actuel | 2026-05 | [t74653641-040], [t74653641-052], [t74653641-068] | 600 an (2005-09) ; 670 an (2006-02) ; 67 an (2007-02) ; 100 an (2008-11) | [06], [20] |
| <a id="trajet.energie"></a>énergie fournie par les moteurs pour le voyage (`trajet.energie`) | ~ 4e+26 J | sourcé | actuel | 2025-11 | [t73867083-014], [t56810649-001] | 7,2e+27 J (2011-06) ; 1e+26 J (2016-10) | [14] |
| <a id="trajet.energie_utile_par_kg"></a>énergie cinétique à fournir puis à reprendre, par kilogramme de masse utile (`trajet.energie_utile_par_kg`) — par kilogramme de masse utile | ~ 10000000000000 J | sourcé | actuel | 2020-05 | [sn-blog-question-denergie-030], [yt-cZlJAk8DUvQ-020] | 20000000000000 J (2012-07) |  |
| <a id="trajet.rendement_propulsif"></a>rendement propulsif global (`trajet.rendement_propulsif`) | ~ 0,44 | sourcé | actuel | 2015-09 | [pdf-t43183187-01-051] |  | [14] |
| <a id="trajet.rapport_vitesse_a1"></a>part de la vitesse de pointe atteinte à la fin de A1 (r) (`trajet.rapport_vitesse_a1`) | 0,46 | déduit | actuel | 2026-05 | [t74653641-049], [t74653641-062], [pdf-t43183187-01-047] |  | [14] |
| <a id="trajet.facteur_lorentz"></a>facteur de Lorentz à la vitesse de pointe (`trajet.facteur_lorentz`) | 1,00005 | déduit | actuel | 2021-06 | [t63208488-001], [t63208488-002] | 1,00011 (2012-07) | [14] |
| <a id="trajet.demi_tour"></a>possibilité de demi-tour (`trajet.demi_tour`) | seulement pendant l'accélération ; ensuite le voyage est sans retour | sourcé | actuel | 2016-02 | [t44710151-005], [t17394546-001], [fs-3338405-006] |  | [14] |
| <a id="trajet.courbe"></a>courbe du voyage : année, vitesse (km/s), distance au Soleil (al), masse (Gt) (`trajet.courbe`) — vers Epsilon Eridani | [0, 0, 0, 400], [100, 204, 0.03, 316], [200, 471, 0.14, 232], [300, 859, 0.36, 149], [380, 1380, 0.65, 81], [400, 1492, 0.75, 75], [500, 2050, 1.34, 55], [600, 2609, 2.12, 43], [670, 3000, 2.77, 37], [800, 3000, 4.07, 37], [900, 3000, 5.07, 37], [1000, 3000, 6.07, 37], [1090, 3000, 6.97, 37], [1200, 2594, 8.0, 34], [1300, 2192, 8.8, 32], [1400, 1754, 9.46, 29], [1500, 1271, 9.97, 26], [1600, 735, 10.3, 23], [1700, 131, 10.45, 21], [1720, 0, 10.45, 20] | déduit | actuel | 2026-05 | [t74653641-040], [t74653641-049], [t74653641-062], [t74653641-076] |  | [14] |
| <a id="trajet.jalons"></a>jalons du voyage (`trajet.jalons`) — vers Epsilon Eridani | an 18 : 65 UA, ceinture de Kuiper, 34 km/s, an 24 : 115 UA, limite de l'héliosphère, 45 km/s, an 120 : 3000 UA, bord intérieur du nuage de Oort, 250 km/s, an 156 : un mois-lumière, 340 km/s, an 447 : une année-lumière, 1750 km/s, an 915 : mi-parcours, 3000 km/s, an 1399 : reste une année-lumière, 1760 km/s, an 1653 : reste 3000 UA, 420 km/s | déduit | actuel | 2026-05 | [t74653641-040], [t74653641-049], [t74653641-062], [t74653641-076] |  | [12], [14] |
| <a id="depart.definition"></a>ce qu'est le Départ (`depart.definition`) | allumage des moteurs à pleine puissance | sourcé | actuel | 2024-01 | [t70023496-008], [fs-4537698-002], [t34794622-002] |  | [14] |
| <a id="depart.delai"></a>temps à attendre avant qu'une arche puisse partir (`depart.delai`) — à partir de l'époque de l'auteur | ≈ 500 à 1000 an | sourcé | actuel | 2013-03 | [t33497792-002], [fs-3934122-015], [fs-4094395-001], [sp-c194368-007], [fs-1790287-014] |  | [14] |
| <a id="depart.generations"></a>génération qui prend le départ (`depart.generations`) | ≈ 10 | sourcé | actuel | 2021-06 | [t63147938-004] |  | [14] |
| <a id="depart.lieu"></a>lieu du Départ (`depart.lieu`) | au-dessus de l'astéroïde troyen qui a servi de chantier, à la distance de Jupiter | sourcé | actuel | 2025-02 | [t72340518-013], [t72340518-014], [t63147938-004], [t63147938-005] | 1 UA (2009-02) | [14] |
| <a id="depart.vitesse_liberation"></a>vitesse de libération du Système solaire (`depart.vitesse_liberation`) — depuis la distance de Jupiter à l'aphélie, 5,46 UA | ~ 18 km/s | sourcé | actuel | 2015-03 | [fs-5166290-007] |  | [14] |
| <a id="acceleration.duree"></a>durée totale de l'accélération (`acceleration.duree`) — phases A1 et A2 | 670 an | déduit | actuel | 2026-05 | [t74653641-040], [t74653641-052] | 950 an (2005-07) ; 20 à 30 an (2006-06) ; 30 à 40 an (2007-01) ; 57 an (2008-03) | [14] |
| <a id="acceleration.distance"></a>distance parcourue pendant l'accélération (`acceleration.distance`) — phases A1 et A2 | 2,75 al | déduit | actuel | 2026-05 | [t74653641-041], [t74653641-053] | 0,5 al (2007-01) ; 0,55 al (2008-03) ; 0,41 al (2008-11) |  |
| <a id="acceleration.duree_a1"></a>durée de la phase A1 (`acceleration.duree_a1`) — phase A1 | ~ 380 an | sourcé | actuel | 2026-05 | [t74653641-040], [t74556255-018], [t56998013-021], [t49828372-019], [pdf-t43183187-01-130] |  | [01], [14] |
| <a id="acceleration.distance_a1"></a>distance parcourue pendant la phase A1 (`acceleration.distance_a1`) — phase A1 | ~ 0,65 al | sourcé | actuel | 2026-05 | [t74653641-041], [t74556255-019], [t56998013-022], [t49828372-020], [pdf-t43183187-01-134] |  | [14] |
| <a id="acceleration.vitesse_fin_a1"></a>vitesse à la fin de la phase A1 (`acceleration.vitesse_fin_a1`) — fin de la phase A1 | ~ 1380 km/s | sourcé | actuel | 2026-05 | [t74653641-049], [t74556255-034], [t56998013-028], [fs-5731383-026], [pdf-t43183187-01-151] |  | [08], [14] |
| <a id="acceleration.loi_a1"></a>loi du mouvement pendant A1 (et A3) (`acceleration.loi_a1`) — vitesse d'éjection u et débit q constants, m masse au début de la phase | a = u q / (m - q t) ; v = u ln(m / (m - q t)) ; x = u t [1 + ln(m/(m - q t))] - (u m / q) ln(m/(m - q t)) | sourcé | actuel | 2012-06 | [sn-trajet-de-l-arche-093], [sn-trajet-de-l-arche-094], [sn-trajet-de-l-arche-095], [fs-1587618-001], [t14290966-004] |  | [14] |
| <a id="acceleration.acceleration_depart"></a>accélération au départ (`acceleration.acceleration_depart`) — début de la phase A1, 400 Gt | ~ 1,8 km/s/an | sourcé | actuel | 2026-05 | [t74653641-046], [t74556255-033], [t49828372-011], [pdf-t43183187-01-148] | 0,0001 g0 (2005-07) ; 7 mm/s² (2006-06) ; 0,5 mm/s² (2008-01) ; 1,59 mm/s² (2008-03) ; 2,15 mm/s² (2008-11) ; 1,8 mm/s² (2012-08) | [08], [14] |
| <a id="acceleration.acceleration_fin_a1"></a>accélération à la fin de A1, inscrite sur le schéma (`acceleration.acceleration_fin_a1`) — fin de la phase A1 | ~ 2,3 km/s/an | sourcé | actuel | 2026-05 | [t74653641-047], [t74556255-033], [t49828372-024], [pdf-t43183187-01-148] |  | [08], [14] |
| <a id="acceleration.acceleration_fin_a1_recalculee"></a>accélération à la fin de A1, recalculée (`acceleration.acceleration_fin_a1_recalculee`) — fin de la phase A1, 81 Gt | 8,9 km/s/an | déduit | actuel | 2026-05 | [t74653641-039], [t74653641-049] | 2,91 mm/s² (2008-11) ; 4 mm/s² (2013-09) | [03], [08], [14] |
| <a id="acceleration.duree_a2"></a>durée de la phase A2 (`acceleration.duree_a2`) — phase A2 | ~ 290 an | sourcé | actuel | 2026-05 | [t74653641-052], [t74556255-023], [t56998013-031], [t49828372-028], [pdf-t43183187-01-131] |  | [01], [14] |
| <a id="acceleration.distance_a2"></a>distance parcourue pendant la phase A2 (`acceleration.distance_a2`) — phase A2 | ~ 2,1 al | sourcé | actuel | 2026-05 | [t74653641-053], [t74556255-024], [t56998013-032], [t49828372-029], [pdf-t43183187-01-135] |  | [14] |
| <a id="acceleration.acceleration_a2"></a>accélération pendant la phase A2 (`acceleration.acceleration_a2`) — phase A2, constante | ~ 5,7 km/s/an | sourcé | actuel | 2026-05 | [t74653641-060], [t74556255-038], [t56998013-037], [pdf-t43183187-01-149] |  | [08], [14] |
| <a id="acceleration.part_energie_a1"></a>part de l'énergie dépensée en A1 (`acceleration.part_energie_a1`) — phase A1 | ~ 29 % | sourcé | actuel | 2026-05 | [t74653641-038], [t74556255-016], [pdf-t43183187-01-124] |  | [14] |
| <a id="acceleration.part_energie_a2"></a>part de l'énergie dépensée en A2 (`acceleration.part_energie_a2`) — phase A2 | ~ 22 % | sourcé | actuel | 2026-05 | [t74653641-050], [t74556255-021], [pdf-t43183187-01-125] |  | [14] |
| <a id="acceleration.passage_3000_ua"></a>vitesse de l'arche à 3000 UA du Soleil (`acceleration.passage_3000_ua`) | 250 km/s | déduit | actuel | 2026-05 | [t74653641-046], [t17527282-003] | 10 à 15 km/s (2005-11) ; 210 km/s (2006-02) ; 420 km/s (2007-02) |  |
| <a id="vol_libre.duree"></a>durée du vol libre (`vol_libre.duree`) — phase B | ~ 420 an | sourcé | actuel | 2026-05 | [t74653641-063], [t74556255-040], [t56998013-039], [t49828372-035], [pdf-t43183187-01-132] | 330 an (2006-02) ; 667 an (2007-02) ; 653 an (2008-11) | [01], [09], [14] |
| <a id="vol_libre.distance"></a>distance parcourue en vol libre, inscrite sur le schéma (`vol_libre.distance`) — phase B | ~ 4 al | sourcé | actuel | 2026-05 | [t74653641-064], [t74556255-041], [t56998013-040], [t49828372-036], [pdf-t43183187-01-136] | 5 al (2006-02) ; 9,8 al (2008-11) | [14] |
| <a id="vol_libre.distance_recalculee"></a>distance parcourue en vol libre, recalculée (`vol_libre.distance_recalculee`) — phase B | 4,2 al | déduit | actuel | 2026-05 | [t74653641-063], [t74653641-065] |  | [14] |
| <a id="vol_libre.part_du_trajet"></a>part du vol libre dans la durée du voyage (`vol_libre.part_du_trajet`) | 24 % | déduit | actuel | 2026-05 | [t74653641-063], [t41167732-001] | 90 % (2007-04) | [14] |
| <a id="vol_libre.corrections"></a>usage des moteurs en vol libre (`vol_libre.corrections`) — phase B | éteints, avec de petites poussées de correction de trajectoire | sourcé | actuel | 2017-05 | [t49830828-020], [fs-5731383-012] |  | [08], [14] |
| <a id="freinage.debut"></a>année où commence le freinage (`freinage.debut`) — comptée depuis l'allumage des moteurs | 1090 an | déduit | actuel | 2026-05 | [t74653641-040], [t74653641-052], [t74653641-063], [pdf-t43183187-01-055] |  | [14], [16] |
| <a id="freinage.distance_debut"></a>distance au Soleil au début du freinage (`freinage.distance_debut`) | 6,95 al | déduit | actuel | 2026-05 | [t74653641-041], [t74653641-053], [t74653641-063] | 10,2 al (2012-01) |  |
| <a id="freinage.duree"></a>durée du freinage (`freinage.duree`) — phase A3 | ~ 630 an | sourcé | actuel | 2026-11 | [t75519231-004], [t74653641-068], [t74556255-006], [t49828372-040], [pdf-t43183187-01-133] | 20 à 30 an (2006-06) ; 34 an (2007-02) ; 42 an (2008-11) | [01], [14], [16], [18] |
| <a id="freinage.distance"></a>distance parcourue pendant le freinage (`freinage.distance`) — phase A3 | ~ 3,5 al | sourcé | actuel | 2026-05 | [t74653641-069], [t74556255-028], [t56998013-045], [t49828372-041], [pdf-t43183187-01-137] | 10000 UA (2006-06) ; 0,3 al (2008-11) | [14] |
| <a id="freinage.acceleration_debut"></a>accélération au début du freinage (`freinage.acceleration_debut`) — début de la phase A3 | ~ -3,5 km/s/an | sourcé | actuel | 2026-05 | [t74653641-074], [t74556255-046], [t49828372-045], [pdf-t43183187-01-150] | 2,9 mm/s² (2012-01) | [08], [14] |
| <a id="freinage.acceleration_fin"></a>accélération à la fin du freinage (`freinage.acceleration_fin`) — dernier instant de la phase A3, 20 Gt | ~ -6,6 km/s/an | sourcé | actuel | 2026-05 | [t74653641-075], [t74556255-046], [fs-5731383-009], [t49828372-013], [pdf-t43183187-01-150] | 4,47 mm/s² (2008-11) ; 3,9 mm/s² (2012-01) ; 9 mm/s² (2014-11) | [08], [14], [16] |
| <a id="freinage.part_energie"></a>part de l'énergie dépensée au freinage (`freinage.part_energie`) — phase A3 | ~ 49 % | sourcé | actuel | 2026-05 | [t74653641-066], [t74556255-026], [pdf-t43183187-01-126] |  | [14] |
| <a id="freinage.energie"></a>énergie nécessaire au freinage (`freinage.energie`) — phase A3 | ~ 2e+26 J | sourcé | actuel | 2026-05 | [t74653641-034] |  |  |
| <a id="freinage.moyen"></a>moyen de freiner (`freinage.moyen`) — phase A3 | les moteurs seuls, corolle passée de la poupe à la proue ; l'arche ne se retourne pas | sourcé | actuel | 2026-05 | [t74653641-078], [t49830828-004], [fs-4477172-066], [t17418530-004] | retournement du vaisseau entier (2005-11) ; sans retournement (2006-02) |  |
| <a id="proxima.distance"></a>distance à parcourir vers Proxima (`proxima.distance`) — voyage vers Proxima | 4,25 al | sourcé | actuel | 2019-07 | [t56998013-011] |  | [14], [16], [18] |
| <a id="proxima.choix_vol_libre"></a>choix d'une phase moteurs éteints vers Proxima (`proxima.choix_vol_libre`) — voyage vers Proxima | quatre phases, comme vers Epsilon Eridani ; la durée du vol libre est celle qui rend le voyage le plus court | extrapolé | actuel | 2027-01 | [t56998013-014], [pdf-t43183187-01-022] |  | [14], [16] |
| <a id="proxima.echelle"></a>rapport des vitesses entre le voyage vers Proxima et le profil de référence (k) (`proxima.echelle`) — voyage vers Proxima | 0,68 | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041], [t74653641-053], [t74653641-069] |  | [14] |
| <a id="proxima.duree"></a>durée totale du voyage vers Proxima (`proxima.duree`) — voyage vers Proxima | 937 an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [01], [14], [16] |
| <a id="proxima.generations"></a>nombre de générations du voyage vers Proxima (`proxima.generations`) — voyage vers Proxima | 34 | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.vitesse_pointe"></a>vitesse de pointe vers Proxima (`proxima.vitesse_pointe`) — voyage vers Proxima | 2040 km/s | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [08], [14], [16] |
| <a id="proxima.vitesse_moyenne"></a>vitesse moyenne vers Proxima (`proxima.vitesse_moyenne`) — voyage vers Proxima | 1360 km/s | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  |  |
| <a id="proxima.puissance"></a>puissance des moteurs vers Proxima (`proxima.puissance`) — voyage vers Proxima, phases A1, A2 et A3 | 10 PW | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  |  |
| <a id="proxima.duree_propulsee"></a>durée de fonctionnement des moteurs vers Proxima (`proxima.duree_propulsee`) — voyage vers Proxima | 601 an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.energie"></a>énergie fournie par les moteurs vers Proxima (`proxima.energie`) — voyage vers Proxima | 1,9e+26 J | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.masse_depart"></a>masse au départ vers Proxima (`proxima.masse_depart`) — voyage vers Proxima, au départ | 400 Gt | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.masse_glace_depart"></a>masse de glace au départ vers Proxima (`proxima.masse_glace_depart`) — voyage vers Proxima, au départ | 380 Gt | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [10], [14] |
| <a id="proxima.duree_a1"></a>durée de la phase A1 vers Proxima (`proxima.duree_a1`) — voyage vers Proxima, phase A1 | 176 an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.distance_a1"></a>distance parcourue en A1 vers Proxima (`proxima.distance_a1`) — voyage vers Proxima, phase A1 | 0,204 al | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.vitesse_fin_a1"></a>vitesse à la fin de A1 vers Proxima (`proxima.vitesse_fin_a1`) — voyage vers Proxima, fin de la phase A1 | 938 km/s | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.masse_fin_a1"></a>masse à la fin de A1 vers Proxima (`proxima.masse_fin_a1`) — voyage vers Proxima, fin de la phase A1 | 81,4 Gt | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.ejection_a1"></a>vitesse d'éjection en A1 vers Proxima (`proxima.ejection_a1`) — voyage vers Proxima, phase A1 | 590 km/s | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [08], [14] |
| <a id="proxima.debit_a1"></a>débit éjecté en A1 vers Proxima (`proxima.debit_a1`) — voyage vers Proxima, phase A1 | 57,5 t/s | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.poussee_a1"></a>poussée en A1 vers Proxima (`proxima.poussee_a1`) — voyage vers Proxima, phase A1, constante | 3,46 Mtf | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [08], [14] |
| <a id="proxima.acceleration_depart"></a>accélération au départ vers Proxima (`proxima.acceleration_depart`) — voyage vers Proxima, début de la phase A1 | 2,68 km/s/an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.acceleration_fin_a1"></a>accélération à la fin de A1 vers Proxima (`proxima.acceleration_fin_a1`) — voyage vers Proxima, fin de la phase A1 | 13,1 km/s/an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.duree_a2"></a>durée de la phase A2 vers Proxima (`proxima.duree_a2`) — voyage vers Proxima, phase A2 | 134 an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.distance_a2"></a>distance parcourue en A2 vers Proxima (`proxima.distance_a2`) — voyage vers Proxima, phase A2 | 0,66 al | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.acceleration_a2"></a>accélération en A2 vers Proxima (`proxima.acceleration_a2`) — voyage vers Proxima, phase A2, constante | 8,3 km/s/an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.duree_acceleration"></a>durée totale de l'accélération vers Proxima (`proxima.duree_acceleration`) — voyage vers Proxima, phases A1 et A2 | 310 an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.duree_b"></a>durée du vol libre vers Proxima (`proxima.duree_b`) — voyage vers Proxima, phase B | 336 an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [09], [14] |
| <a id="proxima.distance_b"></a>distance parcourue en vol libre vers Proxima (`proxima.distance_b`) — voyage vers Proxima, phase B | 2,285 al | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.masse_freinage"></a>masse en vol libre et au début du freinage vers Proxima (`proxima.masse_freinage`) — voyage vers Proxima, phase B et début de A3 | 37,4 Gt | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.debut_freinage"></a>année où commence le freinage vers Proxima (`proxima.debut_freinage`) — voyage vers Proxima, comptée depuis l'allumage des moteurs | 646 an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.duree_a3"></a>durée du freinage vers Proxima (`proxima.duree_a3`) — voyage vers Proxima, phase A3 | 291 an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14], [16] |
| <a id="proxima.distance_a3"></a>distance parcourue pendant le freinage vers Proxima (`proxima.distance_a3`) — voyage vers Proxima, phase A3 | 1,1 al | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.ejection_a3"></a>vitesse d'éjection au freinage vers Proxima (`proxima.ejection_a3`) — voyage vers Proxima, phase A3 | 3264 km/s | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [08], [14] |
| <a id="proxima.debit_a3"></a>débit éjecté au freinage vers Proxima (`proxima.debit_a3`) — voyage vers Proxima, phase A3 | 1,88 t/s | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.poussee_a3"></a>poussée au freinage vers Proxima (`proxima.poussee_a3`) — voyage vers Proxima, phase A3, constante | 0,625 Mtf | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.acceleration_debut_a3"></a>accélération au début du freinage vers Proxima (`proxima.acceleration_debut_a3`) — voyage vers Proxima, début de la phase A3 | -5,2 km/s/an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima.acceleration_fin_a3"></a>accélération à la fin du freinage vers Proxima (`proxima.acceleration_fin_a3`) — voyage vers Proxima, fin de la phase A3 | -9,7 km/s/an | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14], [16] |
| <a id="proxima.masse_finale"></a>masse à l'arrivée vers Proxima (`proxima.masse_finale`) — voyage vers Proxima, fin de la phase A3 | 20 Gt | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-041] |  | [14], [16] |
| <a id="proxima.courbe"></a>courbe du voyage vers Proxima : année, vitesse (km/s), distance au Soleil (al), masse (Gt) (`proxima.courbe`) — voyage vers Proxima | [0, 0, 0, 400], [100, 358, 0.05, 218], [176, 938, 0.2, 81], [200, 1144, 0.29, 67], [300, 1972, 0.81, 39], [310, 2040, 0.88, 37], [400, 2040, 1.49, 37], [500, 2040, 2.17, 37], [600, 2040, 2.85, 37], [646, 2040, 3.16, 37], [700, 1734, 3.5, 34], [800, 1110, 3.98, 28], [900, 338, 4.23, 22], [937, 0, 4.25, 20] | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-040], [t74653641-049] |  | [14] |
| <a id="proxima.jalons"></a>jalons du voyage vers Proxima (`proxima.jalons`) — voyage vers Proxima | an 15 : 65 UA, ceinture de Kuiper, 42 km/s, an 20 : 115 UA, limite de l'héliosphère, 56 km/s, an 95 : 3000 UA, bord intérieur du nuage de Oort, 330 km/s, an 122 : un mois-lumière, 475 km/s, an 328 : une année-lumière, 2040 km/s, an 493 : mi-parcours, moteurs éteints, 2040 km/s, an 659 : reste une année-lumière, 1960 km/s, an 881 : reste 3000 UA, 500 km/s | déduit | actuel | 2027-01 | [t56998013-011], [t74653641-040], [t56840491-001] |  | [14] |
| <a id="proxima_continu.echelle"></a>rapport des vitesses au profil de référence, sans vol libre (`proxima_continu.echelle`) — voyage vers Proxima, variante sans vol libre | 0,879 | déduit | envisage | 2027-01 | [t56998013-011], [t74653641-041] |  |  |
| <a id="proxima_continu.duree"></a>durée du voyage vers Proxima, moteurs toujours allumés (`proxima_continu.duree`) — voyage vers Proxima, variante sans vol libre | 1005 an | déduit | envisage | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima_continu.vitesse_pointe"></a>vitesse de pointe vers Proxima, moteurs toujours allumés (`proxima_continu.vitesse_pointe`) — voyage vers Proxima, variante sans vol libre | 2640 km/s | déduit | envisage | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="proxima_continu.energie"></a>énergie vers Proxima, moteurs toujours allumés (`proxima_continu.energie`) — voyage vers Proxima, variante sans vol libre | 3,2e+26 J | déduit | envisage | 2027-01 | [t56998013-011], [t74653641-041] |  | [14] |
| <a id="ciel.point_de_vue"></a>d'où l'application montre le ciel (`ciel.point_de_vue`) — les deux voyages | du dehors : caméra libre autour de l'arche, navette ou télescopes de la proue ; jamais depuis le sol | extrapolé | actuel | 2027-01 | [t75582952-004], [t17424164-026] |  | [14] |
| <a id="ciel.etoiles"></a>étoiles du calcul : nom, ascension droite (°), déclinaison (°), distance au Soleil (al), magnitude visuelle absolue (`ciel.etoiles`) — coordonnées équatoriales J2000 | ['Soleil', 0, 0, 0, 4.83], ['Epsilon Eridani', 53.23, -9.46, 10.5, 6.19], ['Proxima du Centaure', 217.43, -62.68, 4.25, 15.56], ['Alpha du Centaure A et B', 219.9, -60.83, 4.34, 4.11], ['Sirius', 101.29, -16.72, 8.6, 1.43], ['Canopus', 95.99, -52.7, 310, -5.63] | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.aberration_max"></a>déplacement apparent maximal des étoiles, dû à la vitesse (`ciel.aberration_max`) — à 3000 km/s | 0,57 ° | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.doppler_max"></a>décalage relatif maximal des couleurs, dû à la vitesse (`ciel.doppler_max`) — à 3000 km/s | 1 % | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.eri_eclats"></a>éclat apparent en route : année, distance au Soleil (al), magnitude du Soleil, d'Epsilon Eridani, de Sirius (`ciel.eri_eclats`) — vers Epsilon Eridani | [120, 0.05, -9.3, 3.7, -1.5], [380, 0.65, -3.7, 3.6, -1.6], [447, 1.0, -2.7, 3.5, -1.6], [535, 1.6, -1.7, 3.4, -1.7], [670, 2.8, -0.5, 3.1, -1.9], [915, 5.25, 0.9, 2.2, -2.1], [1090, 7.0, 1.5, 1.3, -2.1], [1200, 8.0, 1.8, 0.6, -2.0], [1300, 8.8, 2.0, -0.3, -1.9], [1430, 9.7, 2.2, -1.8, -1.8], [1500, 10.0, 2.3, -2.9, -1.7], [1600, 10.35, 2.3, -5.5, -1.7], [1700, 10.5, 2.4, -13.2, -1.7] | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.eri_soleil_depasse"></a>année où le Soleil cesse d'être l'étoile la plus brillante (`ciel.eri_soleil_depasse`) — vers Epsilon Eridani | ~ 535 an | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.eri_dominante"></a>année où Epsilon Eridani devient l'étoile la plus brillante (`ciel.eri_dominante`) — vers Epsilon Eridani | ~ 1430 an | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.eri_soleil_arrivee"></a>magnitude du Soleil vu d'Epsilon Eridani (`ciel.eri_soleil_arrivee`) — vers Epsilon Eridani | 2,4 | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.eri_diametre"></a>diamètre apparent d'Epsilon Eridani, à 1 UA (`ciel.eri_diametre`) — vers Epsilon Eridani, à 1 UA de l'étoile | 0,39 ° | déduit | actuel | 2027-01 | [sn-trajet-de-l-arche-066] |  | [14] |
| <a id="ciel.proxima_eclats"></a>éclat apparent en route : année, distance au Soleil (al), magnitude du Soleil, de Proxima, d'Alpha du Centaure (A et B ensemble), de Sirius (`ciel.proxima_eclats`) — voyage vers Proxima | [95, 0.05, -9.3, 11.1, -0.3, -1.5], [176, 0.2, -6.2, 11.0, -0.4, -1.5], [310, 0.9, -3.0, 10.6, -0.8, -1.5], [449, 1.8, -1.4, 9.9, -1.4, -1.4], [493, 2.1, -1.1, 9.6, -1.7, -1.4], [600, 2.85, -0.5, 8.7, -2.6, -1.4], [646, 3.15, -0.2, 8.2, -3.1, -1.4], [700, 3.5, 0.0, 7.4, -3.8, -1.3], [768, 3.85, 0.2, 6.0, -4.9, -1.3], [800, 4.0, 0.3, 5.1, -5.5, -1.3], [893, 4.2, 0.4, 0.4, -6.9, -1.3], [929, 4.245, 0.4, -7.0, -7.1, -1.3] | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.proxima_soleil_depasse"></a>année où le Soleil cesse d'être l'étoile la plus brillante (`ciel.proxima_soleil_depasse`) — voyage vers Proxima | ~ 449 an | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.proxima_oeil_nu"></a>année où Proxima devient visible à l'œil nu (`ciel.proxima_oeil_nu`) — voyage vers Proxima | ~ 768 an | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.proxima_dominante"></a>année où Proxima devient l'étoile la plus brillante (`ciel.proxima_dominante`) — voyage vers Proxima | ~ 929 an | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.proxima_soleil_arrivee"></a>magnitude du Soleil vu de Proxima (`ciel.proxima_soleil_arrivee`) — voyage vers Proxima | 0,4 | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.proxima_diametre"></a>diamètre apparent de Proxima, à la distance de sa planète b (`ciel.proxima_diametre`) — voyage vers Proxima, à 0,0485 UA de l'étoile | 1,7 ° | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="ciel.constellations"></a>déplacement apparent des étoiles entre le départ et l'arrivée (`ciel.constellations`) — les deux voyages | vers Epsilon Eridani : Sirius 79°, Procyon 54°, Alpha du Centaure 52°, Altaïr 24°, Véga 14°, Capella 14°, Arcturus 5°, étoiles de la Grande Ourse 4 à 7°, Bételgeuse 0,7°, Rigel 0,3°, vers Proxima : Alpha du Centaure 58°, Sirius 27°, Procyon 19°, Altaïr 14°, Véga 8°, Arcturus 7°, étoiles de la Grande Ourse 2°, Bételgeuse 0,4°, Rigel 0,3° | déduit | actuel | 2027-01 |  |  | [14] |
| <a id="proxima_auteur.duree"></a>durée totale vers Proxima, selon l'auteur (`proxima_auteur.duree`) — voyage vers Proxima, règle de trois de l'auteur | ~ 980 an | sourcé | envisage | 2019-07 | [t56998013-012] |  | [14], [16] |
| <a id="proxima_auteur.vitesse_pointe"></a>vitesse de pointe vers Proxima, selon l'auteur (`proxima_auteur.vitesse_pointe`) — voyage vers Proxima, règle de trois de l'auteur | ~ 2200 km/s | sourcé | envisage | 2019-07 | [t56998013-015] |  | [08], [14] |
| <a id="proxima_auteur.duree_a1"></a>durée de A1 vers Proxima, selon l'auteur (`proxima_auteur.duree_a1`) — voyage vers Proxima, règle de trois de l'auteur, phase A1 | ~ 380 an | sourcé | envisage | 2019-07 | [t56998013-006] |  | [14] |
| <a id="proxima_auteur.distance_a1"></a>distance de A1 vers Proxima, selon l'auteur (`proxima_auteur.distance_a1`) — voyage vers Proxima, règle de trois de l'auteur, phase A1 | ~ 0,65 al | sourcé | envisage | 2019-07 | [t56998013-005] |  | [14] |
| <a id="proxima_auteur.duree_a2"></a>durée de A2 vers Proxima, selon l'auteur (`proxima_auteur.duree_a2`) — voyage vers Proxima, règle de trois de l'auteur, phase A2 | ~ 150 an | sourcé | envisage | 2019-07 | [t56998013-008] |  | [14] |
| <a id="proxima_auteur.distance_a2"></a>distance de A2 vers Proxima, selon l'auteur (`proxima_auteur.distance_a2`) — voyage vers Proxima, règle de trois de l'auteur, phase A2 | ~ 1,1 al | sourcé | envisage | 2019-07 | [t56998013-007] |  | [14] |
| <a id="proxima_auteur.duree_a3"></a>durée du freinage vers Proxima, selon l'auteur (`proxima_auteur.duree_a3`) — voyage vers Proxima, règle de trois de l'auteur, phase A3 | ~ 450 an | sourcé | envisage | 2019-07 | [t56998013-010] |  | [14] |
| <a id="proxima_auteur.distance_a3"></a>distance du freinage vers Proxima, selon l'auteur (`proxima_auteur.distance_a3`) — voyage vers Proxima, règle de trois de l'auteur, phase A3 | ~ 2,5 al | sourcé | envisage | 2019-07 | [t56998013-009] |  | [14] |

[fs-1587618-001]: references-futura-2008.md#fs-1587618-001
[fs-1790287-014]: references-futura-2008.md#fs-1790287-014
[fs-3338405-006]: references-futura-2010.md#fs-3338405-006
[fs-3934122-015]: references-futura-2012.md#fs-3934122-015
[fs-4094395-001]: references-futura-2012.md#fs-4094395-001
[fs-4477172-042]: references-futura-2013.md#fs-4477172-042
[fs-4477172-066]: references-futura-2013.md#fs-4477172-066
[fs-4537698-002]: references-futura-2013.md#fs-4537698-002
[fs-4542364-012]: references-futura-2013.md#fs-4542364-012
[fs-5166290-003]: references-futura-2015.md#fs-5166290-003
[fs-5166290-007]: references-futura-2015.md#fs-5166290-007
[fs-5731383-009]: references-futura-2016.md#fs-5731383-009
[fs-5731383-012]: references-futura-2016.md#fs-5731383-012
[fs-5731383-026]: references-futura-2016.md#fs-5731383-026
[pdf-t43183187-01-022]: references-pdf.md#pdf-t43183187-01-022
[pdf-t43183187-01-047]: references-pdf.md#pdf-t43183187-01-047
[pdf-t43183187-01-051]: references-pdf.md#pdf-t43183187-01-051
[pdf-t43183187-01-055]: references-pdf.md#pdf-t43183187-01-055
[pdf-t43183187-01-123]: references-pdf.md#pdf-t43183187-01-123
[pdf-t43183187-01-124]: references-pdf.md#pdf-t43183187-01-124
[pdf-t43183187-01-125]: references-pdf.md#pdf-t43183187-01-125
[pdf-t43183187-01-126]: references-pdf.md#pdf-t43183187-01-126
[pdf-t43183187-01-130]: references-pdf.md#pdf-t43183187-01-130
[pdf-t43183187-01-131]: references-pdf.md#pdf-t43183187-01-131
[pdf-t43183187-01-132]: references-pdf.md#pdf-t43183187-01-132
[pdf-t43183187-01-133]: references-pdf.md#pdf-t43183187-01-133
[pdf-t43183187-01-134]: references-pdf.md#pdf-t43183187-01-134
[pdf-t43183187-01-135]: references-pdf.md#pdf-t43183187-01-135
[pdf-t43183187-01-136]: references-pdf.md#pdf-t43183187-01-136
[pdf-t43183187-01-137]: references-pdf.md#pdf-t43183187-01-137
[pdf-t43183187-01-148]: references-pdf.md#pdf-t43183187-01-148
[pdf-t43183187-01-149]: references-pdf.md#pdf-t43183187-01-149
[pdf-t43183187-01-150]: references-pdf.md#pdf-t43183187-01-150
[pdf-t43183187-01-151]: references-pdf.md#pdf-t43183187-01-151
[sn-arche-interstellaire-article-049]: references-pages.md#sn-arche-interstellaire-article-049
[sn-blog-question-denergie-026]: references-pages.md#sn-blog-question-denergie-026
[sn-blog-question-denergie-030]: references-pages.md#sn-blog-question-denergie-030
[sn-trajet-de-l-arche-001]: references-pages.md#sn-trajet-de-l-arche-001
[sn-trajet-de-l-arche-039]: references-pages.md#sn-trajet-de-l-arche-039
[sn-trajet-de-l-arche-066]: references-pages.md#sn-trajet-de-l-arche-066
[sn-trajet-de-l-arche-093]: references-pages.md#sn-trajet-de-l-arche-093
[sn-trajet-de-l-arche-094]: references-pages.md#sn-trajet-de-l-arche-094
[sn-trajet-de-l-arche-095]: references-pages.md#sn-trajet-de-l-arche-095
[sp-c194368-007]: references-strangepaths.md#sp-c194368-007
[t14290966-004]: references-hfr-2008.md#t14290966-004
[t16747939-006]: references-hfr-2008.md#t16747939-006
[t17394546-001]: references-hfr-2009.md#t17394546-001
[t17418530-004]: references-hfr-2009.md#t17418530-004
[t17424164-026]: references-hfr-2009.md#t17424164-026
[t17527282-003]: references-hfr-2009.md#t17527282-003
[t27802089-003]: references-hfr-2011.md#t27802089-003
[t33497792-002]: references-hfr-2013.md#t33497792-002
[t34794622-002]: references-hfr-2013.md#t34794622-002
[t37816159-005]: references-hfr-2014.md#t37816159-005
[t41167732-001]: references-hfr-2015.md#t41167732-001
[t44710151-005]: references-hfr-2016.md#t44710151-005
[t49828372-011]: references-hfr-2017.md#t49828372-011
[t49828372-013]: references-hfr-2017.md#t49828372-013
[t49828372-016]: references-hfr-2017.md#t49828372-016
[t49828372-019]: references-hfr-2017.md#t49828372-019
[t49828372-020]: references-hfr-2017.md#t49828372-020
[t49828372-024]: references-hfr-2017.md#t49828372-024
[t49828372-028]: references-hfr-2017.md#t49828372-028
[t49828372-029]: references-hfr-2017.md#t49828372-029
[t49828372-035]: references-hfr-2017.md#t49828372-035
[t49828372-036]: references-hfr-2017.md#t49828372-036
[t49828372-040]: references-hfr-2017.md#t49828372-040
[t49828372-041]: references-hfr-2017.md#t49828372-041
[t49828372-045]: references-hfr-2017.md#t49828372-045
[t49830828-004]: references-hfr-2017.md#t49830828-004
[t49830828-019]: references-hfr-2017.md#t49830828-019
[t49830828-020]: references-hfr-2017.md#t49830828-020
[t55774363-012]: references-hfr-2019.md#t55774363-012
[t55774363-013]: references-hfr-2019.md#t55774363-013
[t56810649-001]: references-hfr-2019.md#t56810649-001
[t56840491-001]: references-hfr-2019.md#t56840491-001
[t56995817-001]: references-hfr-2019.md#t56995817-001
[t56998013-001]: references-hfr-2019.md#t56998013-001
[t56998013-005]: references-hfr-2019.md#t56998013-005
[t56998013-006]: references-hfr-2019.md#t56998013-006
[t56998013-007]: references-hfr-2019.md#t56998013-007
[t56998013-008]: references-hfr-2019.md#t56998013-008
[t56998013-009]: references-hfr-2019.md#t56998013-009
[t56998013-010]: references-hfr-2019.md#t56998013-010
[t56998013-011]: references-hfr-2019.md#t56998013-011
[t56998013-012]: references-hfr-2019.md#t56998013-012
[t56998013-013]: references-hfr-2019.md#t56998013-013
[t56998013-014]: references-hfr-2019.md#t56998013-014
[t56998013-015]: references-hfr-2019.md#t56998013-015
[t56998013-016]: references-hfr-2019.md#t56998013-016
[t56998013-021]: references-hfr-2019.md#t56998013-021
[t56998013-022]: references-hfr-2019.md#t56998013-022
[t56998013-028]: references-hfr-2019.md#t56998013-028
[t56998013-031]: references-hfr-2019.md#t56998013-031
[t56998013-032]: references-hfr-2019.md#t56998013-032
[t56998013-037]: references-hfr-2019.md#t56998013-037
[t56998013-039]: references-hfr-2019.md#t56998013-039
[t56998013-040]: references-hfr-2019.md#t56998013-040
[t56998013-045]: references-hfr-2019.md#t56998013-045
[t63147938-004]: references-hfr-2021.md#t63147938-004
[t63147938-005]: references-hfr-2021.md#t63147938-005
[t63208488-001]: references-hfr-2021.md#t63208488-001
[t63208488-002]: references-hfr-2021.md#t63208488-002
[t70023496-008]: references-hfr-2024.md#t70023496-008
[t72340518-013]: references-hfr-2025.md#t72340518-013
[t72340518-014]: references-hfr-2025.md#t72340518-014
[t73105002-001]: references-hfr-2025.md#t73105002-001
[t73867083-013]: references-hfr-2025.md#t73867083-013
[t73867083-014]: references-hfr-2025.md#t73867083-014
[t74552079-009]: references-hfr-2026.md#t74552079-009
[t74556255-002]: references-hfr-2026.md#t74556255-002
[t74556255-006]: references-hfr-2026.md#t74556255-006
[t74556255-016]: references-hfr-2026.md#t74556255-016
[t74556255-018]: references-hfr-2026.md#t74556255-018
[t74556255-019]: references-hfr-2026.md#t74556255-019
[t74556255-021]: references-hfr-2026.md#t74556255-021
[t74556255-023]: references-hfr-2026.md#t74556255-023
[t74556255-024]: references-hfr-2026.md#t74556255-024
[t74556255-026]: references-hfr-2026.md#t74556255-026
[t74556255-028]: references-hfr-2026.md#t74556255-028
[t74556255-033]: references-hfr-2026.md#t74556255-033
[t74556255-034]: references-hfr-2026.md#t74556255-034
[t74556255-038]: references-hfr-2026.md#t74556255-038
[t74556255-040]: references-hfr-2026.md#t74556255-040
[t74556255-041]: references-hfr-2026.md#t74556255-041
[t74556255-042]: references-hfr-2026.md#t74556255-042
[t74556255-046]: references-hfr-2026.md#t74556255-046
[t74653641-034]: references-hfr-2026.md#t74653641-034
[t74653641-038]: references-hfr-2026.md#t74653641-038
[t74653641-039]: references-hfr-2026.md#t74653641-039
[t74653641-040]: references-hfr-2026.md#t74653641-040
[t74653641-041]: references-hfr-2026.md#t74653641-041
[t74653641-046]: references-hfr-2026.md#t74653641-046
[t74653641-047]: references-hfr-2026.md#t74653641-047
[t74653641-049]: references-hfr-2026.md#t74653641-049
[t74653641-050]: references-hfr-2026.md#t74653641-050
[t74653641-052]: references-hfr-2026.md#t74653641-052
[t74653641-053]: references-hfr-2026.md#t74653641-053
[t74653641-060]: references-hfr-2026.md#t74653641-060
[t74653641-062]: references-hfr-2026.md#t74653641-062
[t74653641-063]: references-hfr-2026.md#t74653641-063
[t74653641-064]: references-hfr-2026.md#t74653641-064
[t74653641-065]: references-hfr-2026.md#t74653641-065
[t74653641-066]: references-hfr-2026.md#t74653641-066
[t74653641-068]: references-hfr-2026.md#t74653641-068
[t74653641-069]: references-hfr-2026.md#t74653641-069
[t74653641-074]: references-hfr-2026.md#t74653641-074
[t74653641-075]: references-hfr-2026.md#t74653641-075
[t74653641-076]: references-hfr-2026.md#t74653641-076
[t74653641-078]: references-hfr-2026.md#t74653641-078
[t75519231-004]: references-hfr-2026.md#t75519231-004
[t75582952-004]: references-hfr-2026.md#t75582952-004
[t8565524-005]: references-hfr-2006.md#t8565524-005
[yt-cZlJAk8DUvQ-015]: references-pages.md#yt-cZlJAk8DUvQ-015
[yt-cZlJAk8DUvQ-020]: references-pages.md#yt-cZlJAk8DUvQ-020
[01]: ../01-vue-d-ensemble.md
[03]: ../03-paroi-et-structure.md
[06]: ../06-soleil-interieur.md
[08]: ../08-propulsion.md
[09]: ../09-corolle-mat-et-palier.md
[10]: ../10-masses-et-carburant.md
[12]: ../12-protection-et-risques.md
[14]: ../14-mission-et-trajectoire.md
[16]: ../16-arrivee.md
[17]: ../17-population-et-vie-a-bord.md
[18]: ../18-liaisons-et-vaisseaux-annexes.md
[20]: ../20-chronologie.md
