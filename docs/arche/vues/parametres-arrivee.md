<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Arrivée et installation

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/arrivee.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="arrivee.premiere_cible"></a>système visé par le premier voyage réel, selon l'auteur (`arrivee.premiere_cible`) | Proxima du Centaure | sourcé | envisage | 2024-01 | [t70023496-010], [t67018762-001], [t67018762-004], [t67014991-002], [sn-blog-question-denergie-003] | Epsilon Eridani (2007-01) ; aucune planète-cible (2014-04) | [14], [16] |
| <a id="arrivee.cibles_citees"></a>étoiles proposées au choix en 2006, avec type et distance (`arrivee.cibles_citees`) | Epsilon Eridani, K2, 10,5 al, Alpha du Centaure A et B, G2 et K0, 4,39 al, Tau Ceti, G8, 11,9 al, Procyon A et B, F5 et naine blanche, 11,41 al | sourcé | ancien | 2006-07 | [t8866344-002], [t8866344-005], [t8866344-007], [t8866344-009] |  | [16] |
| <a id="arrivee.exigence_absolue"></a>ce que le système visé doit offrir à coup sûr (`arrivee.exigence_absolue`) | petits corps glacés riches en éléments volatils (H2O, CO, CO2, CH4, NH3), en faible pesanteur, avec du deutérium à extraire | sourcé | actuel | 2023-12 | [t69809124-003], [t56839105-004], [t44368404-006], [yt-H_biYLdBk20-090], [sn-trajet-de-l-arche-017] | lumière et eau (2005-09) ; deutérium ou autre carburant de fusion, en plus de la proximité (2008-05) ; petits corps glacés pour l'entretien, plus du bore pour propulser les arches nouvelles (2012-06) | [16] |
| <a id="arrivee.ordre_criteres"></a>critères de choix de la cible, du plus fort au plus faible (`arrivee.ordre_criteres`) | distance, glaces et carburant de fusion, planète terraformable | sourcé | actuel | 2016-10 | [t47347602-002], [t47347602-004], [t47347602-007], [t60793835-007], [t67014991-002] | proximité, type spectral sans éruptions, système planétaire praticable (2007-07) ; petits corps glacés, trajet d'un millénaire au plus, spectre proche du Soleil, planète terraformable (2012-06) | [16] |
| <a id="arrivee.planete_habitable"></a>planète habitable tête nue à l'arrivée (`arrivee.planete_habitable`) | aucune, par hypothèse : l'arche n'en a pas besoin | sourcé | actuel | 2025-11 | [t73867083-024], [t70641876-001], [t55767204-001], [t17022773-002], [fs-1188608-001] |  | [16] |
| <a id="arrivee.distance_planete_habitable"></a>distance en deçà de laquelle une planète habitable tête nue est jugée peu probable (`arrivee.distance_planete_habitable`) | ≈ 100 à 1000 al | sourcé | envisage | 2018-06 | [t53443552-001], [t34830456-010] | 100 al (2005-09) ; 20 al (2007-02) ; 1000 al (2013-06) | [16] |
| <a id="arrivee.classes_planetes"></a>classement des planètes par l'auteur, selon ce qu'exige une vie en surface (`arrivee.classes_planetes`) | P0 : standards terrestres, air respirable, P1 : assistance respiratoire et scaphandre non étanche, P2a : scaphandre pressurisé, marche possible, type Mars ou Lune, P2b : scaphandre motorisé, type Vénus ou Titan, P3 : pesanteur non supportable, P3+ : planètes joviennes | sourcé | actuel | 2009-09 | [t19927177-002], [t19927177-003], [t19927177-005], [t19927177-006], [t19927177-007] |  |  |
| <a id="arrivee.critere_pesanteur"></a>pesanteur admise pour une vie en surface (`arrivee.critere_pesanteur`) | ~ 0,3 à 1,3 g0 | sourcé | actuel | 2020-05 | [yt-H_biYLdBk20-060], [yt-H_biYLdBk20-011], [fs-5169701-023] | 0,5 à 2 g0 (2006-05) ; 0,5 à 1,3 g0 (2015-03) | [16] |
| <a id="arrivee.critere_dose"></a>dose annuelle admise en surface, en millisieverts (`arrivee.critere_dose`) | ≤ 100 | sourcé | actuel | 2015-03 | [fs-5169701-024], [sp-c50668-002], [sp-c163974-006], [t8866177-003] |  | [16] |
| <a id="arrivee.critere_pression"></a>pression atmosphérique admise en surface (`arrivee.critere_pression`) — 0,3 atm en oxygène pur ; 65 atm avec un mélange « extrêmement improbable » | 0,3 à 65 atm | sourcé | actuel | 2020-05 | [yt-H_biYLdBk20-063], [yt-H_biYLdBk20-064], [fs-5169701-025] | 0,5 à 5 atm (2006-05) | [16] |
| <a id="arrivee.critere_oxygene"></a>pression partielle d'oxygène admise en surface (`arrivee.critere_oxygene`) | 0,17 à 0,5 bar | sourcé | actuel | 2023-12 | [t69795671-001], [t69795241-003], [yt-H_biYLdBk20-065] | 0,1 à 0,5 atm (2006-05) ; 0,15 à 0,23 (2020-05) | [16] |
| <a id="arrivee.critere_temperature"></a>température admise en surface (`arrivee.critere_temperature`) | -50 à 50 °C | sourcé | actuel | 2020-05 | [yt-H_biYLdBk20-067], [fs-5169701-027], [t17404457-023], [t8451138-011] |  | [16] |
| <a id="arrivee.critere_surface"></a>étendue d'un seul tenant où ces conditions doivent être réunies (`arrivee.critere_surface`) | au moins quelques centaines de km² | sourcé | actuel | 2020-05 | [yt-H_biYLdBk20-059], [fs-5169701-022], [t17404457-018], [t8866177-001] |  | [16] |
| <a id="arrivee.planete_vivante"></a>conduite envers une planète qui porte déjà la vie (`arrivee.planete_vivante`) | pas de colonisation ; seules des missions scientifiques débarquent, avec protection planétaire | sourcé | actuel | 2026-11 | [t75519231-001], [t72948161-001], [t69801797-005], [t69540632-014], [t69795241-001] | vivre au sein d'un écosystème double, indigène et terrestre (2005-08) ; cohabiter le mieux possible, en prenant son temps (2018-11) | [16] |
| <a id="arrivee.reconnaissance"></a>ce que l'on sait de la cible avant de partir (`arrivee.reconnaissance`) | système déjà exploré par des sondes ; image nette de toutes ses planètes ; présence ou absence de vie connue | sourcé | actuel | 2024-01 | [t70023496-011], [t60280815-001], [fs-5169701-001], [t27277641-001], [fs-358806-002] |  | [16] |
| <a id="arrivee.rayon_recensement"></a>rayon où les planètes d'intérêt seront recensées au premier départ (`arrivee.rayon_recensement`) | ≈ 5000 al | sourcé | envisage | 2025-11 | [t73867083-025] | 50 al (2011-07) | [16] |
| <a id="arrivee.proxima_b_pesanteur"></a>pesanteur de surface de Proxima b, estimée par l'auteur (`arrivee.proxima_b_pesanteur`) — si la planète est rocheuse | 0,95 à 1,4 g0 | sourcé | envisage | 2020-05 | [yt-H_biYLdBk20-010], [yt-H_biYLdBk20-017] |  | [16] |
| <a id="arrivee.proxima_b_jour"></a>durée du jour solaire sur Proxima b en résonance 3:2, recalculée (`arrivee.proxima_b_jour`) — en résonance 3:2 ; en résonance 1:1, une face reste toujours éclairée | 22,4 j | déduit | envisage | 2020-05 | [yt-H_biYLdBk20-037], [yt-H_biYLdBk20-038] |  | [16] |
| <a id="arrivee.vitesse"></a>vitesse de l'arche à l'arrivée dans le système (`arrivee.vitesse`) — par rapport à l'étoile, avant la mise en orbite | 0 km/s | sourcé | actuel | 2014-05 | [t38300570-015], [t74653641-077] |  | [16] |
| <a id="arrivee.configuration"></a>aspect de l'arche au moment de l'arrivée (`arrivee.configuration`) | corolle et bouclier d'eau à la proue, du côté de l'étoile ; moteurs éteints ; poupe nue, bouclier de glace épuisé | déduit | actuel | 2026-05 | [t74653641-078], [t56998013-052] |  | [16] |
| <a id="arrivee.vitesse_liberation"></a>vitesse de libération à 1 UA d'Epsilon Eridani (`arrivee.vitesse_liberation`) — Epsilon Eridani, 0,82 masse solaire | ~ 38 km/s | sourcé | actuel | 2007-02 | [sp-ce166-003] |  | [16] |
| <a id="arrivee.vitesse_orbite"></a>vitesse gardée pour l'orbite autour de l'étoile, à 1 UA (`arrivee.vitesse_orbite`) — Epsilon Eridani, orbite circulaire à 1 UA | ~ 30 km/s | sourcé | actuel | 2007-02 | [sp-ce166-006] |  | [16] |
| <a id="arrivee.mise_en_orbite"></a>freinage restant pour passer d'une chute libre à l'orbite, à 1 UA (`arrivee.mise_en_orbite`) — Epsilon Eridani | 11 km/s | déduit | actuel | 2007-02 | [sp-ce166-003], [sp-ce166-006] |  | [16] |
| <a id="arrivee.mise_en_orbite_duree"></a>durée de cette dernière manœuvre (`arrivee.mise_en_orbite_duree`) — moteurs à 10 PW, arche de 20 Gt | ≈ 1,7 an | déduit | actuel | 2026-05 | [sp-ce166-006], [t74653641-075] |  | [16] |
| <a id="arrivee.proxima_mise_en_orbite"></a>freinage restant pour passer d'une chute libre à l'orbite, à la distance de Proxima b (`arrivee.proxima_mise_en_orbite`) — Proxima, orbite circulaire à 0,0485 UA | ≈ 20 km/s | déduit | envisage | 2027-01 | [yt-H_biYLdBk20-028], [sp-ce166-006] |  | [16] |
| <a id="arrivee.proxima_mise_en_orbite_duree"></a>durée de cette dernière manœuvre à Proxima (`arrivee.proxima_mise_en_orbite_duree`) — moteurs à 10 PW, arche de 20 Gt | ≈ 2,1 an | déduit | envisage | 2027-01 | [yt-H_biYLdBk20-028] |  | [16] |
| <a id="arrivee.orbite"></a>où l'arche s'arrête (`arrivee.orbite`) | en chute libre, satellisée autour de l'étoile ou d'un corps du système : elle devient un nouveau petit corps | sourcé | actuel | 2026-11 | [t75542539-010], [sp-1329-016], [t8864816-015], [sp-ce166-006], [t7642916-003] |  | [16] |
| <a id="arrivee.pose_au_sol"></a>l'arche peut-elle se poser sur une planète ? (`arrivee.pose_au_sol`) | non : elle ne garde sa forme qu'en chute libre dans le vide, et ne pourrait pas redécoller | sourcé | actuel | 2016-01 | [t44369227-001], [t44369227-002], [sp-1329-002] |  | [01], [16] |
| <a id="arrivee.role"></a>ce que devient l'arche à l'arrivée (`arrivee.role`) | habitat de référence et camp de base, habité en permanence ; ni abandonnée ni démontée | sourcé | actuel | 2016-10 | [t47355576-004], [t44369363-001], [t37816159-018], [t37816159-013], [sp-ce55404-004] |  | [01], [16] |
| <a id="arrivee.energie_sur_place"></a>source d'énergie de l'arche une fois arrivée (`arrivee.energie_sur_place`) | fusion, avec les noyaux tirés des petits corps, lumière de l'étoile, en complément ou à la place | sourcé | envisage | 2023-12 | [t69809124-003], [fs-4084655-015], [fs-1189127-013], [t7642916-003] |  | [16] |
| <a id="arrivee.sans_corolle"></a>l'arche doit-elle garder sa corolle ? (`arrivee.sans_corolle`) | elle doit pouvoir fonctionner sans | sourcé | actuel | 2007-06 | [sp-867-033] |  |  |
| <a id="arrivee.ravitaillement"></a>ce que l'arche reprend sur place (`arrivee.ravitaillement`) | eau, carburant, toute autre matière première | sourcé | envisage | 2023-11 | [t69540632-012], [t37824752-006], [t8531718-004] |  |  |
| <a id="arrivee.reste_ou_repart"></a>devenir de l'arche mère (`arrivee.reste_ou_repart`) | elle reste au port et continue de produire des arches ; elle repart si le système est sans avenir | sourcé | actuel | 2014-05 | [t38300570-025], [t38300570-026], [t38300570-027], [t37824752-008] |  | [16] |
| <a id="arrivee.debarquement_part"></a>qui débarque (`arrivee.debarquement_part`) — si le système a une planète praticable | une fraction des habitants ; la plupart remontent à bord après avoir posé le pied | sourcé | envisage | 2009-10 | [sp-1329-008], [sp-1329-010], [sp-1329-012] | tout le monde, soit 50 000 personnes (2006-05) | [16] |
| <a id="arrivee.debarquement_duree"></a>temps pour que tous aient posé le pied sur la planète (`arrivee.debarquement_duree`) | ≈ 3 à 5 an | sourcé | envisage | 2009-10 | [sp-1329-009] | 10 an (2006-05) | [16] |
| <a id="arrivee.debarquement_rythme"></a>personnes débarquées par an, plan de 2006 (`arrivee.debarquement_rythme`) | ~ 5000 | sourcé | ancien | 2006-05 | [t8516125-030] |  | [16] |
| <a id="arrivee.part_pionniers"></a>part d'habitants prêts à quitter l'arche, à chaque génération (`arrivee.part_pionniers`) | ≈ 1 % | sourcé | actuel | 2006-05 | [t8495099-002], [t8495099-003] |  | [16] |
| <a id="arrivee.vie_au_sol"></a>façon de vivre entre l'arche et la planète (`arrivee.vie_au_sol`) | allers-retours orbitaux entre l'arche et une surface où l'on vit en milieu protégé | sourcé | envisage | 2018-06 | [t53525291-074], [sn-arche-interstellaire-article-432], [sp-article-fr-379], [t8516125-038] | vie définitive au sol, sans bulles de verre (2006-02) | [16] |
| <a id="arrivee.premiere_base"></a>première installation au sol (`arrivee.premiere_base`) | petites stations scientifiques, sur le modèle de l'Antarctique | sourcé | envisage | 2018-11 | [t54885512-005], [t47347045-002] |  | [16] |
| <a id="arrivee.ville_debut"></a>bâtiments des colons au début (`arrivee.ville_debut`) | préfabriqués, avec ateliers, machines-outils, bloc chirurgical et unité d'eau potable venus de l'arche | sourcé | envisage | 2006-05 | [t8534926-011], [t8534926-004], [t8534926-006], [t8534926-007] |  |  |
| <a id="arrivee.membrane_nombre"></a>membranes de l'installation sous abri (`arrivee.membrane_nombre`) — planète de type Mars ou Lune (P2a), ou P1 | au sol : transparente, solide, retient l'air, dans l'espace : réfléchissante, très légère, dévie la lumière | sourcé | envisage | 2009-04 | [sp-c166566-009], [sp-c166566-010], [sp-c166566-008] | biosphère sous une très grande cloche, en 500 ans (2005-07) | [16] |
| <a id="arrivee.membrane_surface"></a>surface de chaque membrane (`arrivee.membrane_surface`) | ≈ 1000 km² | sourcé | envisage | 2009-04 | [sp-c166566-011] |  | [16] |
| <a id="arrivee.membrane_duree"></a>temps pour établir l'installation sous membranes (`arrivee.membrane_duree`) — quelques dizaines de milliers de personnes | ≈ 100 an | sourcé | envisage | 2009-04 | [sp-c166566-012], [sp-c166566-013] |  | [16] |
| <a id="arrivee.installation_surface"></a>surface habitable installée au sol (`arrivee.installation_surface`) | quelques centaines de km² | sourcé | envisage | 2009-06 | [sp-c194368-010], [sp-c194368-009], [sp-c166566-007] |  | [16] |
| <a id="arrivee.terraformation_statut"></a>place de la terraformation (`arrivee.terraformation_statut`) | programme optionnel, au-delà du millénaire | sourcé | envisage | 2026-11 | [t75542539-008], [t44368404-010], [t37824752-014], [t53443552-003] |  | [16] |
| <a id="arrivee.terraformation_duree"></a>délai avant les premières planètes terraformées, compté depuis le début de l'essaimage (`arrivee.terraformation_duree`) — toutes premières planètes habitables autrement qu'en scaphandre | ≈ 30000 an | sourcé | envisage | 2023-12 | [t69809124-017], [t69809124-009] | 500 an (2005-07) ; 100 à 10000 an (2014-04) | [16] |
| <a id="arrivee.terraformation_totale"></a>temps pour terraformer tout ce qui peut l'être dans la bulle (`arrivee.terraformation_totale`) | ≈ 1000000 an | sourcé | envisage | 2023-12 | [t69809124-018] |  | [16] |
| <a id="arrivee.terraformation_planetes"></a>planètes ainsi gagnées (`arrivee.terraformation_planetes`) | ≈ 1000 | sourcé | envisage | 2023-12 | [t69809124-019] |  | [16] |
| <a id="arrivee.terraformation_oxygene"></a>temps pour produire l'oxygène d'une planète par photosynthèse, calcul de 2007 (`arrivee.terraformation_oxygene`) — 100 hPa d'oxygène, 1 % de la planète cultivé, hors expansion des écosystèmes | ~ 50 an | sourcé | ancien | 2007-12 | [sp-c26703-013], [sp-c26703-012], [sp-c26703-003] |  | [16] |
| <a id="arrivee.programme"></a>programme impératif à l'arrivée (`arrivee.programme`) | produire des arches en série à partir des petits corps glacés | sourcé | actuel | 2025-11 | [t73867083-002], [t44368404-007], [t44368404-002], [yt-H_biYLdBk20-091], [t47347835-007] |  | [01], [16] |
| <a id="arrivee.temps_generation"></a>temps pour qu'une arche en produise une autre, sur place (`arrivee.temps_generation`) | ≈ 500 an | sourcé | actuel | 2026-04 | [t74552079-005], [t73867083-005], [t73867083-004] | 300 an (2014-07) ; 1500 an (2018-01) ; 2000 an (2021-08) ; 1000 an (2023-12) | [16] |
| <a id="arrivee.depart_fille"></a>délai entre l'arrivée et le départ d'une nouvelle arche, calendrier de 2014 (`arrivee.depart_fille`) | 300 an | sourcé | ancien | 2014-05 | [t38300570-024], [t38300570-021], [t38300570-019] |  | [16] |
| <a id="arrivee.loi_effectif"></a>nombre d'arches dans un système après une durée t (`arrivee.loi_effectif`) | N(t) = 2^(t/τ), τ étant le temps de génération | sourcé | actuel | 2025-11 | [t73867083-006] |  | [16] |
| <a id="arrivee.essaim_production"></a>temps pour qu'une arche en donne dix (`arrivee.essaim_production`) | ~ 1660 an | sourcé | actuel | 2026-04 | [t74552079-006] |  | [16] |
| <a id="arrivee.corps_glace_diametre"></a>petit corps pris en exemple pour construire des arches (`arrivee.corps_glace_diametre`) | ~ 100 km | sourcé | actuel | 2020-05 | [yt-H_biYLdBk20-093] |  | [16] |
| <a id="arrivee.arches_par_corps"></a>nombre d'arches que ce petit corps permet de construire (`arrivee.arches_par_corps`) | ≈ 1000 | sourcé | actuel | 2020-05 | [yt-H_biYLdBk20-094], [yt-H_biYLdBk20-092] |  | [16] |
| <a id="arrivee.glace_par_arche"></a>glace disponible par arche dans cet exemple (`arrivee.glace_par_arche`) | 524 Gt | déduit | actuel | 2020-05 | [yt-H_biYLdBk20-093], [yt-H_biYLdBk20-094] |  | [16] |
| <a id="arrivee.part_sedentaire"></a>part des arches filles qui restent sur place (`arrivee.part_sedentaire`) | la majorité ; leur moteur dépend du carburant trouvé | sourcé | envisage | 2023-12 | [t69809124-005], [t47347835-010], [t47347835-009], [t53563456-009] |  | [16] |
| <a id="arrivee.arches_par_systeme"></a>nombre d'arches qu'un système peut abriter (`arrivee.arches_par_systeme`) | plusieurs millions, selon les petits corps | sourcé | envisage | 2020-09 | [t60627644-005] | 100 à 1000000 (2014-07) | [16] |
| <a id="arrivee.vitesse_front"></a>vitesse d'avance du front de colonisation (`arrivee.vitesse_front`) | ≈ 0,01 c | sourcé | envisage | 2023-12 | [t69809124-011], [t38976009-010] | 0,005 c (2018-06) | [16] |
| <a id="arrivee.bulle_diametre"></a>étendue d'une nation d'arches (`arrivee.bulle_diametre`) | ≤ 100 al | sourcé | envisage | 2023-12 | [t69809124-013], [t63895904-007] | rayon de 100 al (2018-06) | [16] |
| <a id="arrivee.bulle_etoiles"></a>nombre d'étoiles dans cette bulle (`arrivee.bulle_etoiles`) | ≈ 2000 | sourcé | envisage | 2023-12 | [t69809124-014] |  | [16] |
| <a id="arrivee.arches_par_nation"></a>nombre d'arches d'une nation au stade ultime (`arrivee.arches_par_nation`) | ≈ 1000000 | sourcé | envisage | 2023-12 | [t69809124-021], [t52104851-007], [t53563456-013] | 100 (2013-06) ; 10000 (2013-06) ; 130000 (2021-08) | [16] |
| <a id="arrivee.duree_essaimage"></a>temps de cet essaimage (`arrivee.duree_essaimage`) | ≈ 30000 an | sourcé | envisage | 2023-12 | [t69809124-009], [t52104851-005] | 6000 an (2014-07) ; 20000 an (2018-06) |  |
| <a id="arrivee.filament_espacement"></a>distance entre deux arches d'un « filament » (`arrivee.filament_espacement`) | 1 UA | sourcé | envisage | 2024-01 | [t70018261-002] |  |  |
| <a id="arrivee.filament_densite"></a>arches nécessaires par année-lumière de filament (`arrivee.filament_densite`) | ~ 60000 | sourcé | envisage | 2024-01 | [t70018261-004] |  | [16] |
| <a id="arrivee.filament_galaxie"></a>arches nécessaires pour traverser la Galaxie (`arrivee.filament_galaxie`) | ~ 6000000000 | sourcé | envisage | 2024-01 | [t70018261-005] |  | [16] |

[fs-1188608-001]: references-futura-2007.md#fs-1188608-001
[fs-1189127-013]: references-futura-2007.md#fs-1189127-013
[fs-358806-002]: references-futura-2005.md#fs-358806-002
[fs-4084655-015]: references-futura-2012.md#fs-4084655-015
[fs-5169701-001]: references-futura-2015.md#fs-5169701-001
[fs-5169701-022]: references-futura-2015.md#fs-5169701-022
[fs-5169701-023]: references-futura-2015.md#fs-5169701-023
[fs-5169701-024]: references-futura-2015.md#fs-5169701-024
[fs-5169701-025]: references-futura-2015.md#fs-5169701-025
[fs-5169701-027]: references-futura-2015.md#fs-5169701-027
[sn-arche-interstellaire-article-432]: references-pages.md#sn-arche-interstellaire-article-432
[sn-blog-question-denergie-003]: references-pages.md#sn-blog-question-denergie-003
[sn-trajet-de-l-arche-017]: references-pages.md#sn-trajet-de-l-arche-017
[sp-1329-002]: references-strangepaths.md#sp-1329-002
[sp-1329-008]: references-strangepaths.md#sp-1329-008
[sp-1329-009]: references-strangepaths.md#sp-1329-009
[sp-1329-010]: references-strangepaths.md#sp-1329-010
[sp-1329-012]: references-strangepaths.md#sp-1329-012
[sp-1329-016]: references-strangepaths.md#sp-1329-016
[sp-867-033]: references-strangepaths.md#sp-867-033
[sp-article-fr-379]: references-pages.md#sp-article-fr-379
[sp-c163974-006]: references-strangepaths.md#sp-c163974-006
[sp-c166566-007]: references-strangepaths.md#sp-c166566-007
[sp-c166566-008]: references-strangepaths.md#sp-c166566-008
[sp-c166566-009]: references-strangepaths.md#sp-c166566-009
[sp-c166566-010]: references-strangepaths.md#sp-c166566-010
[sp-c166566-011]: references-strangepaths.md#sp-c166566-011
[sp-c166566-012]: references-strangepaths.md#sp-c166566-012
[sp-c166566-013]: references-strangepaths.md#sp-c166566-013
[sp-c194368-009]: references-strangepaths.md#sp-c194368-009
[sp-c194368-010]: references-strangepaths.md#sp-c194368-010
[sp-c26703-003]: references-strangepaths.md#sp-c26703-003
[sp-c26703-012]: references-strangepaths.md#sp-c26703-012
[sp-c26703-013]: references-strangepaths.md#sp-c26703-013
[sp-c50668-002]: references-strangepaths.md#sp-c50668-002
[sp-ce166-003]: references-strangepaths.md#sp-ce166-003
[sp-ce166-006]: references-strangepaths.md#sp-ce166-006
[sp-ce55404-004]: references-strangepaths.md#sp-ce55404-004
[t17022773-002]: references-hfr-2008.md#t17022773-002
[t17404457-018]: references-hfr-2009.md#t17404457-018
[t17404457-023]: references-hfr-2009.md#t17404457-023
[t19927177-002]: references-hfr-2009.md#t19927177-002
[t19927177-003]: references-hfr-2009.md#t19927177-003
[t19927177-005]: references-hfr-2009.md#t19927177-005
[t19927177-006]: references-hfr-2009.md#t19927177-006
[t19927177-007]: references-hfr-2009.md#t19927177-007
[t27277641-001]: references-hfr-2011.md#t27277641-001
[t34830456-010]: references-hfr-2013.md#t34830456-010
[t37816159-013]: references-hfr-2014.md#t37816159-013
[t37816159-018]: references-hfr-2014.md#t37816159-018
[t37824752-006]: references-hfr-2014.md#t37824752-006
[t37824752-008]: references-hfr-2014.md#t37824752-008
[t37824752-014]: references-hfr-2014.md#t37824752-014
[t38300570-015]: references-hfr-2014.md#t38300570-015
[t38300570-019]: references-hfr-2014.md#t38300570-019
[t38300570-021]: references-hfr-2014.md#t38300570-021
[t38300570-024]: references-hfr-2014.md#t38300570-024
[t38300570-025]: references-hfr-2014.md#t38300570-025
[t38300570-026]: references-hfr-2014.md#t38300570-026
[t38300570-027]: references-hfr-2014.md#t38300570-027
[t38976009-010]: references-hfr-2014.md#t38976009-010
[t44368404-002]: references-hfr-2016.md#t44368404-002
[t44368404-006]: references-hfr-2016.md#t44368404-006
[t44368404-007]: references-hfr-2016.md#t44368404-007
[t44368404-010]: references-hfr-2016.md#t44368404-010
[t44369227-001]: references-hfr-2016.md#t44369227-001
[t44369227-002]: references-hfr-2016.md#t44369227-002
[t44369363-001]: references-hfr-2016.md#t44369363-001
[t47347045-002]: references-hfr-2016.md#t47347045-002
[t47347602-002]: references-hfr-2016.md#t47347602-002
[t47347602-004]: references-hfr-2016.md#t47347602-004
[t47347602-007]: references-hfr-2016.md#t47347602-007
[t47347835-007]: references-hfr-2016.md#t47347835-007
[t47347835-009]: references-hfr-2016.md#t47347835-009
[t47347835-010]: references-hfr-2016.md#t47347835-010
[t47355576-004]: references-hfr-2016.md#t47355576-004
[t52104851-005]: references-hfr-2018.md#t52104851-005
[t52104851-007]: references-hfr-2018.md#t52104851-007
[t53443552-001]: references-hfr-2018.md#t53443552-001
[t53443552-003]: references-hfr-2018.md#t53443552-003
[t53525291-074]: references-hfr-2018.md#t53525291-074
[t53563456-009]: references-hfr-2018.md#t53563456-009
[t53563456-013]: references-hfr-2018.md#t53563456-013
[t54885512-005]: references-hfr-2018.md#t54885512-005
[t55767204-001]: references-hfr-2019.md#t55767204-001
[t56839105-004]: references-hfr-2019.md#t56839105-004
[t56998013-052]: references-hfr-2019.md#t56998013-052
[t60280815-001]: references-hfr-2020.md#t60280815-001
[t60627644-005]: references-hfr-2020.md#t60627644-005
[t60793835-007]: references-hfr-2020.md#t60793835-007
[t63895904-007]: references-hfr-2021.md#t63895904-007
[t67014991-002]: references-hfr-2022.md#t67014991-002
[t67018762-001]: references-hfr-2022.md#t67018762-001
[t67018762-004]: references-hfr-2022.md#t67018762-004
[t69540632-012]: references-hfr-2023.md#t69540632-012
[t69540632-014]: references-hfr-2023.md#t69540632-014
[t69795241-001]: references-hfr-2023.md#t69795241-001
[t69795241-003]: references-hfr-2023.md#t69795241-003
[t69795671-001]: references-hfr-2023.md#t69795671-001
[t69801797-005]: references-hfr-2023.md#t69801797-005
[t69809124-003]: references-hfr-2023.md#t69809124-003
[t69809124-005]: references-hfr-2023.md#t69809124-005
[t69809124-009]: references-hfr-2023.md#t69809124-009
[t69809124-011]: references-hfr-2023.md#t69809124-011
[t69809124-013]: references-hfr-2023.md#t69809124-013
[t69809124-014]: references-hfr-2023.md#t69809124-014
[t69809124-017]: references-hfr-2023.md#t69809124-017
[t69809124-018]: references-hfr-2023.md#t69809124-018
[t69809124-019]: references-hfr-2023.md#t69809124-019
[t69809124-021]: references-hfr-2023.md#t69809124-021
[t70018261-002]: references-hfr-2024.md#t70018261-002
[t70018261-004]: references-hfr-2024.md#t70018261-004
[t70018261-005]: references-hfr-2024.md#t70018261-005
[t70023496-010]: references-hfr-2024.md#t70023496-010
[t70023496-011]: references-hfr-2024.md#t70023496-011
[t70641876-001]: references-hfr-2024.md#t70641876-001
[t72948161-001]: references-hfr-2025.md#t72948161-001
[t73867083-002]: references-hfr-2025.md#t73867083-002
[t73867083-004]: references-hfr-2025.md#t73867083-004
[t73867083-005]: references-hfr-2025.md#t73867083-005
[t73867083-006]: references-hfr-2025.md#t73867083-006
[t73867083-024]: references-hfr-2025.md#t73867083-024
[t73867083-025]: references-hfr-2025.md#t73867083-025
[t74552079-005]: references-hfr-2026.md#t74552079-005
[t74552079-006]: references-hfr-2026.md#t74552079-006
[t74653641-075]: references-hfr-2026.md#t74653641-075
[t74653641-077]: references-hfr-2026.md#t74653641-077
[t74653641-078]: references-hfr-2026.md#t74653641-078
[t75519231-001]: references-hfr-2026.md#t75519231-001
[t75542539-008]: references-hfr-2026.md#t75542539-008
[t75542539-010]: references-hfr-2026.md#t75542539-010
[t7642916-003]: references-hfr-2006.md#t7642916-003
[t8451138-011]: references-hfr-2006.md#t8451138-011
[t8495099-002]: references-hfr-2006.md#t8495099-002
[t8495099-003]: references-hfr-2006.md#t8495099-003
[t8516125-030]: references-hfr-2006.md#t8516125-030
[t8516125-038]: references-hfr-2006.md#t8516125-038
[t8531718-004]: references-hfr-2006.md#t8531718-004
[t8534926-004]: references-hfr-2006.md#t8534926-004
[t8534926-006]: references-hfr-2006.md#t8534926-006
[t8534926-007]: references-hfr-2006.md#t8534926-007
[t8534926-011]: references-hfr-2006.md#t8534926-011
[t8864816-015]: references-hfr-2006.md#t8864816-015
[t8866177-001]: references-hfr-2006.md#t8866177-001
[t8866177-003]: references-hfr-2006.md#t8866177-003
[t8866344-002]: references-hfr-2006.md#t8866344-002
[t8866344-005]: references-hfr-2006.md#t8866344-005
[t8866344-007]: references-hfr-2006.md#t8866344-007
[t8866344-009]: references-hfr-2006.md#t8866344-009
[yt-H_biYLdBk20-010]: references-pages.md#yt-H_biYLdBk20-010
[yt-H_biYLdBk20-011]: references-pages.md#yt-H_biYLdBk20-011
[yt-H_biYLdBk20-017]: references-pages.md#yt-H_biYLdBk20-017
[yt-H_biYLdBk20-028]: references-pages.md#yt-H_biYLdBk20-028
[yt-H_biYLdBk20-037]: references-pages.md#yt-H_biYLdBk20-037
[yt-H_biYLdBk20-038]: references-pages.md#yt-H_biYLdBk20-038
[yt-H_biYLdBk20-059]: references-pages.md#yt-H_biYLdBk20-059
[yt-H_biYLdBk20-060]: references-pages.md#yt-H_biYLdBk20-060
[yt-H_biYLdBk20-063]: references-pages.md#yt-H_biYLdBk20-063
[yt-H_biYLdBk20-064]: references-pages.md#yt-H_biYLdBk20-064
[yt-H_biYLdBk20-065]: references-pages.md#yt-H_biYLdBk20-065
[yt-H_biYLdBk20-067]: references-pages.md#yt-H_biYLdBk20-067
[yt-H_biYLdBk20-090]: references-pages.md#yt-H_biYLdBk20-090
[yt-H_biYLdBk20-091]: references-pages.md#yt-H_biYLdBk20-091
[yt-H_biYLdBk20-092]: references-pages.md#yt-H_biYLdBk20-092
[yt-H_biYLdBk20-093]: references-pages.md#yt-H_biYLdBk20-093
[yt-H_biYLdBk20-094]: references-pages.md#yt-H_biYLdBk20-094
[01]: ../01-vue-d-ensemble.md
[14]: ../14-mission-et-trajectoire.md
[16]: ../16-arrivee.md
