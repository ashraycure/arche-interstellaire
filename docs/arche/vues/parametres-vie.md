<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Population, vie à bord et systèmes internes

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/vie.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="population.effectif"></a>nombre d'habitants, valeur nominale au départ (`population.effectif`) | ≈ 50000 hab | sourcé | actuel | 2025-02 | [t72340518-018], [t60305356-004], [t57003057-026], [t53525291-032], [t43300038-001] | 1000 à 1000000 hab (2005-07) ; 10000 hab (2006-02) | [01], [17], [20] |
| <a id="population.effectif_min"></a>population minimale (`population.effectif_min`) | ≥ 10000 hab | sourcé | actuel | 2024-01 | [t70018102-002], [t60305356-005], [t43300038-004], [t9051233-003] | 1000 hab (2005-07) | [17] |
| <a id="population.effectif_min_fonctionnel"></a>population minimale compatible avec une charge fixe de 10 000 équivalents temps plein (`population.effectif_min_fonctionnel`) — charge de travail communautaire de 10 000 équivalents temps plein, vieux et enfants compris | ~ 25000 hab | sourcé | actuel | 2018-09 | [t54418433-024], [t54418433-003] |  | [17] |
| <a id="population.effectif_max"></a>population maximale (`population.effectif_max`) | ≤ 1000000 hab | sourcé | actuel | 2024-01 | [t70018102-002], [t60305356-005], [t54418433-003], [t38654176-007] | 1000000 hab (2005-07) ; 500000 hab (2012-10) ; 100000 hab (2015-09) | [17] |
| <a id="population.densite"></a>densité de population, rapportée à tout le sol (`population.densite`) | ~ 160 hab/km² | sourcé | actuel | 2020-07 | [t60305356-003], [t32166509-003], [cs-87980-005], [sp-843-023], [t8584571-010] | 1000 hab/km² (2005-07) ; 30 hab/km² (2006-02) ; 35 hab/km² (2006-08) | [17] |
| <a id="population.effectif_souche"></a>population initiale qui s'acclimate et fait souche dans l'arche en croissance (`population.effectif_souche`) — pendant la croissance de l'arche, avant le départ | ≤ 5000 hab | sourcé | actuel | 2026-09 | [t75234865-004], [t72340518-022], [t53573424-005], [t53525291-036], [fs-334323-037] |  | [17] |
| <a id="population.foyers_souche"></a>nombre de foyers du peuplement initial (`population.foyers_souche`) | ~ 2000 | sourcé | envisage | 2018-06 | [t53525291-035], [sn-arche-interstellaire-article-396], [fs-334323-036] |  | [17] |
| <a id="population.seuil_genetique"></a>effectif à partir duquel la consanguinité est évitée (`population.seuil_genetique`) | quelques centaines de personnes au départ | sourcé | actuel | 2024-01 | [t70023801-001], [t53426199-001], [t7723340-001] | plus de 1 000 personnes (2005-09) ; 500 individus (2006-02) | [17] |
| <a id="population.croissance_duree"></a>durée pour passer de 5 000 à 50 000 habitants (`population.croissance_duree`) — avant le départ, à partir du moment où l'arche est habitable | ~ 250 an | sourcé | actuel | 2025-02 | [t72340518-020] | 200 an (2016-11) | [17] |
| <a id="population.fecondite_croissance"></a>enfants par femme pour décupler la population en 250 ans (`population.fecondite_croissance`) — avant le départ | ~ 2,8 | sourcé | actuel | 2025-02 | [t72340518-021] | 2,42 (2013-06) | [17] |
| <a id="population.duree_generation"></a>durée d'une génération (`population.duree_generation`) | 27,5 an | sourcé | actuel | 2026-04 | [t74552079-009] |  | [17] |
| <a id="population.croissance_annuelle_essaim"></a>croissance annuelle pour peupler dix arches (`population.croissance_annuelle_essaim`) — une arche en devient dix en 1 660 ans | ~ 0,14 % | sourcé | actuel | 2026-04 | [t74552079-008], [t74552079-007] |  | [17] |
| <a id="population.fecondite_essaim"></a>enfants par femme pour peupler dix arches (`population.fecondite_essaim`) — une arche en devient dix en 1 660 ans | ~ 2,1 | sourcé | actuel | 2026-04 | [t74552079-010] |  | [17] |
| <a id="population.esperance_vie"></a>espérance de vie à la naissance (`population.esperance_vie`) | ~ 90 an | sourcé | actuel | 2011-06 | [t26919296-022] | 120 an (2007-06) | [17] |
| <a id="population.total_trajet"></a>nombre d'habitants successifs pendant le trajet (`population.total_trajet`) | ≈ 960000 hab | déduit | actuel | 2026-05 | [t26919296-023], [t26919296-022] | 420000 hab (2011-06) | [17] |
| <a id="population.part_actifs"></a>part des actifs, 16 à 70 ans (`population.part_actifs`) | ~ 67 % | sourcé | actuel | 2011-01 | [fs-3359098-004], [fs-3359098-005] | 50 % (2007-06) | [17] |
| <a id="population.sommeil_artificiel"></a>hibernation ou cryogénisation (`population.sommeil_artificiel`) | aucune : les habitants vivent éveillés toute leur vie | sourcé | actuel | 2018-06 | [t53443648-001], [fs-3751490-001], [t7642479-005] |  | [17] |
| <a id="population.tolerance_pesanteur"></a>écart de pesanteur toléré par l'espèce (`population.tolerance_pesanteur`) — critère de choix d'une planète | ≤ 10 % | sourcé | actuel | 2018-12 | [t55290202-040] |  |  |
| <a id="population.tolerance_oxygene"></a>écart toléré de pression partielle d'oxygène (`population.tolerance_oxygene`) — critère de choix d'une planète | ≤ 10 % | sourcé | actuel | 2018-12 | [t55290202-041] |  |  |
| <a id="population.tolerance_co2"></a>teneur maximale en gaz carbonique tolérée (`population.tolerance_co2`) — critère de choix d'une planète | ≤ 4 % | sourcé | actuel | 2018-12 | [t55290202-042] |  |  |
| <a id="population.tolerance_temperature"></a>intervalle de température toléré (`population.tolerance_temperature`) — critère de choix d'une planète, au maximum | -50 à 50 °C | sourcé | actuel | 2018-12 | [t55290202-043] |  |  |
| <a id="population.logements_nombre"></a>nombre de logements par habitant (`population.logements_nombre`) | 3 | sourcé | actuel | 2019-07 | [t57003057-028], [t47930901-012], [t47930901-013], [t47930901-014] | 2 (2009-09) | [17] |
| <a id="population.logement_ville_surface"></a>surface d'habitation par personne en ville (`population.logement_ville_surface`) | ~ 50 m² | sourcé | envisage | 2016-12 | [t47930901-010] |  | [17] |
| <a id="population.logement_ville_part"></a>part de la surface développée de la ville en habitations (`population.logement_ville_part`) | ~ 50 % | sourcé | envisage | 2016-12 | [t47930901-009] |  | [17] |
| <a id="population.logement_terrain"></a>terrain disponible par personne à la campagne, maison et terrain attenant (`population.logement_terrain`) | ≤ 440 m² | sourcé | actuel | 2013-07 | [fs-4556507-007] |  | [17] |
| <a id="population.maison_forme"></a>forme des maisons (`population.maison_forme`) | maison basse, le plus souvent de plain-pied, avec jardin, isolée ou en petits hameaux | sourcé | actuel | 2018-09 | [t54418433-017], [t47930901-014], [fs-4556507-015], [sp-c10918-011] |  | [17] |
| <a id="population.maison_materiaux"></a>matériaux des constructions (`population.maison_materiaux`) | bois, fibre de carbone, plastiques et polymères organiques | sourcé | actuel | 2013-07 | [fs-4556507-011], [t33454126-005], [t9096692-006], [sp-c10918-011] |  | [17] |
| <a id="population.lieu_rassemblement"></a>lieu où toute la population se réunit (`population.lieu_rassemblement`) | grand amphithéâtre au centre de Kaluga, profond de 20 m, où toute la population tient assise | sourcé | actuel | 2013-07 | [fs-4556507-022], [fs-4556507-023], [fs-4556507-024] |  | [05] |
| <a id="population.cabine_surface"></a>surface d'une cabine individuelle dans le Moyeu (`population.cabine_surface`) | 9 m² | sourcé | actuel | 2019-07 | [t57003057-023] |  | [17] |
| <a id="population.cabine_hauteur"></a>hauteur sous plafond d'une cabine du Moyeu (`population.cabine_hauteur`) | 3 m | sourcé | actuel | 2019-07 | [t57003057-024] |  | [17] |
| <a id="population.cabine_volume"></a>volume d'une cabine du Moyeu (`population.cabine_volume`) | 27 m³ | sourcé | actuel | 2019-07 | [t57003057-025] |  | [17] |
| <a id="population.cabines_part_moyeu"></a>part du volume du Moyeu occupée par les cabines de tous les habitants (`population.cabines_part_moyeu`) | ~ 0,1 % | sourcé | actuel | 2019-07 | [t57003057-027] |  | [17] |
| <a id="population.charge_travail"></a>travail communautaire propre à l'arche, en équivalents temps plein (`population.charge_travail`) | ≈ 15000 hab | sourcé | actuel | 2021-06 | [t63140159-018], [t63140159-017] | 10000 hab (2018-09) | [17] |
| <a id="population.compartiments"></a>grands compartiments d'activité (`population.compartiments`) | propulsion, structure en carbone, paroi végétale, industrie du Moyeu, écosystème | sourcé | actuel | 2021-06 | [t63140159-018], [t63140159-001], [t63140159-008] |  |  |
| <a id="population.compartiments_nombre"></a>nombre de compartiments d'activité (`population.compartiments_nombre`) | 5 | sourcé | actuel | 2021-06 | [t63140159-018] |  | [17] |
| <a id="population.compartiment_effectif"></a>effectif de chaque compartiment, trois équipes de 1 000 (`population.compartiment_effectif`) | ≈ 3000 hab | sourcé | actuel | 2021-06 | [t63140159-017], [t63140159-016] |  | [17] |
| <a id="population.part_travail_communautaire"></a>part du travail communautaire dans l'activité des actifs (`population.part_travail_communautaire`) | ~ 45 % | déduit | actuel | 2021-06 | [t63140159-018], [fs-3359098-004] |  | [17] |
| <a id="population.effectif_propulsion"></a>effectif affecté à la propulsion (`population.effectif_propulsion`) | ≈ 3000 hab | sourcé | actuel | 2021-06 | [t63140159-017] | 10000 hab (2008-03) ; 5000 hab (2016-01) | [08] |
| <a id="population.journee_moyeu"></a>temps de travail quotidien dans le Moyeu (`population.journee_moyeu`) | ≈ 8 h | sourcé | actuel | 2006-12 | [t10118719-005] |  | [17] |
| <a id="population.puissance_par_habitant"></a>puissance consommée par les activités humaines, par habitant (`population.puissance_par_habitant`) | ~ 10 kW | sourcé | actuel | 2011-01 | [fs-3359092-008], [t20235579-007] | 6,1 kW (2007-05) | [11], [17] |
| <a id="population.puissance_totale"></a>puissance consommée par toutes les activités humaines (`population.puissance_totale`) | ≈ 500 MW | sourcé | actuel | 2009-10 | [t20235579-008] | 300 MW (2007-05) | [11], [17] |
| <a id="alimentation.base"></a>base de l'alimentation (`alimentation.base`) | micro-algues et bactéries photosynthétiques cultivées dans la chemise d'eau du Moyeu | sourcé | actuel | 2021-06 | [t63140159-010], [t58497490-005], [t57003057-009], [t54418433-006], [fs-5749767-009] | chemise d'eau, torons et quelques hexagones mis en culture (2009-02) | [01], [17] |
| <a id="alimentation.part_base"></a>part de la ration produite dans la chemise d'eau (`alimentation.part_base`) | ≥ 90 % | sourcé | actuel | 2018-09 | [t54418433-007], [t54418433-006] |  | [17] |
| <a id="alimentation.complements"></a>compléments de la ration (`alimentation.complements`) | cueillette, chasse et pêche mesurées dans les milieux sauvages, faune des torons : poissons, crustacés, coquillages, quelques vergers et vignes | sourcé | actuel | 2021-06 | [t63140159-015], [t54418433-010], [t33454126-026], [cs-111968-032] |  | [17] |
| <a id="alimentation.regime"></a>régime alimentaire de base (`alimentation.regime`) | végétarien, par nécessité et par conviction | sourcé | actuel | 2013-03 | [t33592209-012], [t33454126-029] |  | [17] |
| <a id="alimentation.energie_journaliere"></a>énergie alimentaire quotidienne d'un adulte (`alimentation.energie_journaliere`) — par personne et par jour | ≈ 10 MJ | sourcé | actuel | 2009-10 | [sp-1327-015] |  | [17] |
| <a id="alimentation.puissance_totale"></a>puissance alimentaire de toute la population (`alimentation.puissance_totale`) | 5,8 MW | déduit | actuel | 2025-02 | [sp-1327-015], [t72340518-018] |  | [17] |
| <a id="alimentation.surface_culture"></a>surface de la chemise d'eau du Moyeu (`alimentation.surface_culture`) | 8,5 km² | déduit | actuel | 2019-07 | [t57003057-007], [t57003057-004], [t57003057-005] |  | [17] |
| <a id="alimentation.volume_culture"></a>volume d'eau de la chemise du Moyeu (`alimentation.volume_culture`) | 0,084 km³ | déduit | actuel | 2019-07 | [t57003057-008], [t57003057-007] |  |  |
| <a id="alimentation.surface_par_habitant"></a>surface de culture par habitant (`alimentation.surface_par_habitant`) | ~ 170 m² | déduit | actuel | 2019-07 | [t57003057-007], [t57003057-026] |  | [17] |
| <a id="alimentation.rendement_requis"></a>énergie alimentaire à produire par mètre carré de chemise d'eau (`alimentation.rendement_requis`) | 0,61 W/m² | déduit | actuel | 2019-07 | [t54418433-007], [sp-1327-015], [t57003057-009] |  | [17] |
| <a id="alimentation.effectif"></a>personnes occupées à produire la nourriture (`alimentation.effectif`) | ≈ 200 hab | sourcé | envisage | 2009-02 | [t17405319-005] |  | [17] |
| <a id="alimentation.gain_rendement"></a>gain de rendement visé sur la biomasse (`alimentation.gain_rendement`) | 8 à 10 | sourcé | envisage | 2009-11 | [sp-1332-015] |  | [17] |
| <a id="transports_internes.routes"></a>routes (`transports_internes.routes`) | aucune ; au sol, de simples sentiers | sourcé | actuel | 2026-11 | [t75584527-006], [t58557802-015], [t43293132-012], [fs-4556507-025], [t27342949-002] |  | [01], [17] |
| <a id="transports_internes.type"></a>mode de déplacement rapide (`transports_internes.type`) | cabines autotractées suspendues à des câbles fixes : la cabine avance, le câble ne bouge pas | sourcé | actuel | 2020-01 | [t58557802-004], [fs-4556507-026], [t27342949-003], [t43293132-011] | voies rapides dans l'inter-sol (2006-02) ; téléphérique sur la circonférence (2007-08) | [17] |
| <a id="transports_internes.hauteur_cabines"></a>hauteur des cabines au-dessus du sol (`transports_internes.hauteur_cabines`) | ~ 25 m | sourcé | actuel | 2020-01 | [t58557802-007] |  | [17] |
| <a id="transports_internes.hauteur_passerelles"></a>hauteur des passerelles pour piétons au-dessus du sol (`transports_internes.hauteur_passerelles`) | ~ 15 m | sourcé | actuel | 2020-01 | [t58557802-013] |  | [17] |
| <a id="transports_internes.passerelles_forme"></a>forme des passerelles (`transports_internes.passerelles_forme`) | tablier de planches suspendu à des câbles porteurs, garde-corps à mailles de câbles, assez large pour deux petits véhicules à moteur de front | sourcé | actuel | 2020-01 | [t58557802-011], [t58557802-012], [fs-4556507-034] |  |  |
| <a id="transports_internes.vitesse_max"></a>vitesse des cabines (`transports_internes.vitesse_max`) | ~ 100 km/h | sourcé | actuel | 2020-01 | [t58557802-009] |  | [17] |
| <a id="transports_internes.distance_max"></a>plus long déplacement utile au sol (`transports_internes.distance_max`) | ≈ 15 km | sourcé | actuel | 2020-01 | [t58557802-008] |  | [17] |
| <a id="transports_internes.duree_max"></a>durée du plus long déplacement au sol (`transports_internes.duree_max`) | 540 s | déduit | actuel | 2020-01 | [t58557802-008], [t58557802-009] |  | [17] |
| <a id="transports_internes.pesanteur_vers_est"></a>pesanteur ressentie dans une cabine lancée à pleine vitesse vers l'est, dans le sens de la rotation (`transports_internes.pesanteur_vers_est`) | 1,27 g0 | déduit | actuel | 2020-01 | [t58557802-009] |  | [17] |
| <a id="transports_internes.pesanteur_vers_ouest"></a>pesanteur ressentie dans une cabine lancée à pleine vitesse vers l'ouest, contre la rotation (`transports_internes.pesanteur_vers_ouest`) | 0,76 g0 | déduit | actuel | 2020-01 | [t58557802-009] |  | [17] |
| <a id="transports_internes.cables_par_voie"></a>nombre de câbles par voie (`transports_internes.cables_par_voie`) | 3 | sourcé | actuel | 2013-07 | [fs-4556507-027], [t27342949-004] |  | [17] |
| <a id="transports_internes.cables_materiau"></a>matériau des câbles (`transports_internes.cables_materiau`) | carbone conducteur ; les câbles alimentent les cabines en électricité | sourcé | actuel | 2013-07 | [fs-4556507-028], [t27342949-005] |  | [17] |
| <a id="transports_internes.propulsion"></a>propulsion des cabines (`transports_internes.propulsion`) | électrique | sourcé | actuel | 2020-01 | [t58557802-006], [fs-4556507-026], [t27342949-003] |  | [17] |
| <a id="transports_internes.cabines_types"></a>types de cabines (`transports_internes.cabines_types`) | cabine pour deux, cabine de passagers, porte-conteneur, fret liquide ou solide | sourcé | actuel | 2020-01 | [t58557802-005], [fs-4556507-029] |  | [17] |
| <a id="transports_internes.usage"></a>mode d'emploi (`transports_internes.usage`) | on prend une cabine au garage d'une station, on saisit la destination, le système ramène la cabine vide | sourcé | actuel | 2013-07 | [fs-4556507-031], [fs-4556507-032] |  | [17] |
| <a id="transports_internes.trace_principal"></a>tracé du circuit principal (`transports_internes.trace_principal`) | le long de l'Euphrate, sur ses deux rives | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-172], [t16547748-046], [t27342949-012] |  | [05], [17] |
| <a id="transports_internes.trace_secondaire"></a>tracé des autres voies (`transports_internes.trace_secondaire`) | une ligne est-ouest le long de chaque paroi radiale ; embranchements en arêtes de poisson vers les lieux habités | sourcé | actuel | 2011-08 | [t27342949-012], [sn-sol-de-l-arche-172] |  | [17] |
| <a id="transports_internes.supports"></a>supports des câbles (`transports_internes.supports`) | pylônes, d'un hexagone à l'autre | sourcé | actuel | 2011-09 | [sn-sol-de-l-arche-171], [t16547748-045] |  | [17] |
| <a id="transports_internes.portee_cables"></a>distance entre deux pylônes (`transports_internes.portee_cables`) | 480 m | extrapolé | actuel | 2020-01 | [sn-sol-de-l-arche-171] |  | [17] |
| <a id="transports_internes.liaison_moyeu"></a>liaison entre le sol et le Moyeu (`transports_internes.liaison_moyeu`) | téléphériques classiques arrimés aux deux parois radiales | sourcé | actuel | 2013-07 | [fs-4556507-035], [t43293132-011] | ascenseur fixé à la paroi (2006-06) ; téléphérique (2006-12) ; même système que les cabines du sol (2011-08) | [17] |
| <a id="transports_internes.elevation_moyeu"></a>dénivelé entre le sol et le Moyeu (`transports_internes.elevation_moyeu`) | ~ 5000 m | sourcé | actuel | 2009-02 | [t17421340-014] |  | [17] |
| <a id="transports_internes.longueur_moyeu"></a>longueur de câble entre le bord du sol et l'entrée du col (`transports_internes.longueur_moyeu`) | ~ 5460 m | déduit | actuel | 2019-02 | [fs-4556507-035], [t55774363-033] |  | [17] |
| <a id="transports_internes.planeur"></a>descente du Moyeu par les airs (`transports_internes.planeur`) | planeur ; en rêve d'auteur, « scoot-planeur » à pilotage automatique ou parachute | sourcé | actuel | 2013-07 | [fs-4556507-036], [fs-4536149-018], [t7643861-040], [t10109527-002], [t10120651-001] |  | [17] |
| <a id="industrie.lieu"></a>lieu de l'industrie (`industrie.lieu`) | Moyeu | sourcé | actuel | 2026-11 | [t75584527-008], [yt-fre--_orLNM-033], [t57003057-032], [t53525291-054] |  | [17] |
| <a id="industrie.ateliers"></a>ateliers nécessaires (`industrie.ateliers`) | usinage des métaux, construction mécanique, menuiserie, polymères et plasturgie, chimie, biochimie et pharmacie, verrerie et faïencerie, textile, agroalimentaire, électronique en salle blanche | sourcé | actuel | 2013-02 | [t33454126-015], [fs-3931615-018], [fs-3931615-016], [t9096692-016] |  | [17] |
| <a id="industrie.ateliers_nombre"></a>nombre d'ateliers (`industrie.ateliers_nombre`) | ≈ 10 | sourcé | actuel | 2013-02 | [t33454126-016], [t9096692-018] |  | [17] |
| <a id="industrie.exemplaires"></a>nombre d'exemplaires de chaque atelier (`industrie.exemplaires`) | 1 | sourcé | actuel | 2012-02 | [fs-3931615-014], [t17607784-010], [t17607784-011] |  | [17] |
| <a id="industrie.effectif_atelier"></a>personnes par atelier (`industrie.effectif_atelier`) | ≈ 100 hab | sourcé | actuel | 2013-02 | [t33454126-017], [t9096692-019] |  | [17] |
| <a id="industrie.effectif"></a>personnes occupées à la production d'objets (`industrie.effectif`) | ≈ 1000 hab | déduit | actuel | 2013-02 | [t33454126-016], [t33454126-017], [t9104079-001] | 2000 hab (2009-02) | [17] |
| <a id="industrie.stock_matiere"></a>stock de matière brute industrielle (`industrie.stock_matiere`) | ≈ 200000 t | sourcé | actuel | 2009-02 | [t17607784-013] |  | [17] |
| <a id="recyclage.taux"></a>part de la matière recyclée (`recyclage.taux`) | ≥ 99,99 % | sourcé | actuel | 2013-02 | [t33454126-001], [fs-3931615-003], [t9096692-002] |  | [17] |
| <a id="recyclage.procede"></a>traitement des rebuts difficiles (`recyclage.procede`) | vaporisation par un plasma puis dépôt fractionné sous vide | sourcé | actuel | 2013-02 | [t33454126-002], [fs-3931615-005], [t17607784-015] |  | [17] |
| <a id="memoire.contenu"></a>contenu de la mémoire embarquée (`memoire.contenu`) | toute la mémoire terrestre disponible sous forme numérique au départ | sourcé | actuel | 2018-06 | [t53434364-001], [t53525291-061], [fs-3740343-013], [t23108248-001] |  |  |
| <a id="memoire.quantite"></a>quantité de données embarquées, en octets (`memoire.quantite`) | ≈ 1e+21 | sourcé | actuel | 2012-07 | [fs-4097070-036], [fs-3740343-014], [t23108248-002] | 1e+20 (2005-08) | [17] |
| <a id="memoire.modes"></a>modes de stockage (`memoire.modes`) | e-Zo ou Zoé : électronique, d'accès rapide, unité centrale, b-Zo : biologique, dans l'ADN des cellules de la paroi, d'accès lent | sourcé | actuel | 2015-09 | [t43293132-024], [fs-3740343-016], [fs-3740343-017], [t23108248-004] |  | [17] |
| <a id="memoire.octets_par_cellule"></a>données stockées par cellule, en octets (`memoire.octets_par_cellule`) | ≈ 10000000 | sourcé | envisage | 2014-11 | [t40103934-004] | 1 (2010-06) ; 1000 (2012-07) | [17] |
| <a id="memoire.capacite"></a>capacité de la mémoire biologique, en octets (`memoire.capacite`) | ≈ 1e+30 | sourcé | envisage | 2014-11 | [t40103934-005] |  | [17] |
| <a id="memoire.exemplaires"></a>nombre de copies réparties dans toute la structure (`memoire.exemplaires`) | ≈ 1000 | sourcé | envisage | 2014-11 | [t40103934-006] |  | [17] |
| <a id="memoire.duree_lecture"></a>temps de lecture d'une donnée biologique (`memoire.duree_lecture`) | ≈ 1 s | sourcé | envisage | 2012-07 | [fs-4097070-061], [fs-3740343-040], [t23108248-023] |  | [17] |
| <a id="lieux_recits.hopital_largeur"></a>largeur de l'hôpital 0G, segment d'anneau autour du Moyeu (`lieux_recits.hopital_largeur`) — récit de fiction de l'auteur | 100 m | sourcé | envisage | 2012-06 | [t30547516-003], [t30547516-002], [t30547516-004] |  | [17] |
| <a id="lieux_recits.baumes"></a>secteur des Baumes (`lieux_recits.baumes`) — récit de fiction de l'auteur | très grande pièce sans plafond au château arrière du Moyeu, ateliers de soins sur trois murs, fond transparent sur la chemise d'eau, vue sur le mât et le Soleil ; au centre, le Stix | sourcé | envisage | 2018-05 | [t53432851-004], [t53432851-005], [t53432851-020], [t53432851-023], [t53432851-027] |  | [17] |
| <a id="lieux_recits.stix"></a>bassin du Stix (`lieux_recits.stix`) — récit de fiction de l'auteur | immense bassin de calcaire blanc et noir, chauffé, rempli d'un bitume végétal fluide, bordé de loges et de nacelles en cercle | sourcé | envisage | 2018-05 | [t53432851-006], [t53432851-011], [t53432851-013], [t53432851-014], [t53432851-033] |  | [17] |
| <a id="lieux_recits.station_transit"></a>station de transit vers la corolle (`lieux_recits.station_transit`) — récit de fiction de l'auteur | petite station pivotante en haut du bouclier d'eau, au quai fragile, deux navettes en entrée | sourcé | envisage | 2012-06 | [t30532391-026], [t30532391-045], [t30532391-046], [t30532391-047], [t30532391-111] |  | [17] |
| <a id="lieux_recits.hexagone_sacre"></a>Hexagone Sacré (`lieux_recits.hexagone_sacre`) — récit de fiction de l'auteur | cimetière où 225 coques de navettes enfouies affleurent par leur bord découpé | sourcé | envisage | 2012-06 | [t30532391-052], [t30532391-053], [t30532391-054], [t30532391-051], [t17056354-002] |  | [17] |

[cs-111968-032]: references-astronautique.md#cs-111968-032
[cs-87980-005]: references-astronautique.md#cs-87980-005
[fs-334323-036]: references-futura-2005.md#fs-334323-036
[fs-334323-037]: references-futura-2005.md#fs-334323-037
[fs-3359092-008]: references-futura-2011.md#fs-3359092-008
[fs-3359098-004]: references-futura-2011.md#fs-3359098-004
[fs-3359098-005]: references-futura-2011.md#fs-3359098-005
[fs-3740343-013]: references-futura-2011.md#fs-3740343-013
[fs-3740343-014]: references-futura-2011.md#fs-3740343-014
[fs-3740343-016]: references-futura-2011.md#fs-3740343-016
[fs-3740343-017]: references-futura-2011.md#fs-3740343-017
[fs-3740343-040]: references-futura-2011.md#fs-3740343-040
[fs-3751490-001]: references-futura-2011.md#fs-3751490-001
[fs-3931615-003]: references-futura-2012.md#fs-3931615-003
[fs-3931615-005]: references-futura-2012.md#fs-3931615-005
[fs-3931615-014]: references-futura-2012.md#fs-3931615-014
[fs-3931615-016]: references-futura-2012.md#fs-3931615-016
[fs-3931615-018]: references-futura-2012.md#fs-3931615-018
[fs-4097070-036]: references-futura-2012.md#fs-4097070-036
[fs-4097070-061]: references-futura-2012.md#fs-4097070-061
[fs-4536149-018]: references-futura-2013.md#fs-4536149-018
[fs-4556507-007]: references-futura-2013.md#fs-4556507-007
[fs-4556507-011]: references-futura-2013.md#fs-4556507-011
[fs-4556507-015]: references-futura-2013.md#fs-4556507-015
[fs-4556507-022]: references-futura-2013.md#fs-4556507-022
[fs-4556507-023]: references-futura-2013.md#fs-4556507-023
[fs-4556507-024]: references-futura-2013.md#fs-4556507-024
[fs-4556507-025]: references-futura-2013.md#fs-4556507-025
[fs-4556507-026]: references-futura-2013.md#fs-4556507-026
[fs-4556507-027]: references-futura-2013.md#fs-4556507-027
[fs-4556507-028]: references-futura-2013.md#fs-4556507-028
[fs-4556507-029]: references-futura-2013.md#fs-4556507-029
[fs-4556507-031]: references-futura-2013.md#fs-4556507-031
[fs-4556507-032]: references-futura-2013.md#fs-4556507-032
[fs-4556507-034]: references-futura-2013.md#fs-4556507-034
[fs-4556507-035]: references-futura-2013.md#fs-4556507-035
[fs-4556507-036]: references-futura-2013.md#fs-4556507-036
[fs-5749767-009]: references-futura-2016.md#fs-5749767-009
[sn-arche-interstellaire-article-396]: references-pages.md#sn-arche-interstellaire-article-396
[sn-sol-de-l-arche-171]: references-pages.md#sn-sol-de-l-arche-171
[sn-sol-de-l-arche-172]: references-pages.md#sn-sol-de-l-arche-172
[sp-1327-015]: references-strangepaths.md#sp-1327-015
[sp-1332-015]: references-strangepaths.md#sp-1332-015
[sp-843-023]: references-strangepaths.md#sp-843-023
[sp-c10918-011]: references-strangepaths.md#sp-c10918-011
[t10109527-002]: references-hfr-2006.md#t10109527-002
[t10118719-005]: references-hfr-2006.md#t10118719-005
[t10120651-001]: references-hfr-2006.md#t10120651-001
[t16547748-045]: references-hfr-2008.md#t16547748-045
[t16547748-046]: references-hfr-2008.md#t16547748-046
[t17056354-002]: references-hfr-2008.md#t17056354-002
[t17405319-005]: references-hfr-2009.md#t17405319-005
[t17421340-014]: references-hfr-2009.md#t17421340-014
[t17607784-010]: references-hfr-2009.md#t17607784-010
[t17607784-011]: references-hfr-2009.md#t17607784-011
[t17607784-013]: references-hfr-2009.md#t17607784-013
[t17607784-015]: references-hfr-2009.md#t17607784-015
[t20235579-007]: references-hfr-2009.md#t20235579-007
[t20235579-008]: references-hfr-2009.md#t20235579-008
[t23108248-001]: references-hfr-2010.md#t23108248-001
[t23108248-002]: references-hfr-2010.md#t23108248-002
[t23108248-004]: references-hfr-2010.md#t23108248-004
[t23108248-023]: references-hfr-2010.md#t23108248-023
[t26919296-022]: references-hfr-2011.md#t26919296-022
[t26919296-023]: references-hfr-2011.md#t26919296-023
[t27342949-002]: references-hfr-2011.md#t27342949-002
[t27342949-003]: references-hfr-2011.md#t27342949-003
[t27342949-004]: references-hfr-2011.md#t27342949-004
[t27342949-005]: references-hfr-2011.md#t27342949-005
[t27342949-012]: references-hfr-2011.md#t27342949-012
[t30532391-026]: references-hfr-2012.md#t30532391-026
[t30532391-045]: references-hfr-2012.md#t30532391-045
[t30532391-046]: references-hfr-2012.md#t30532391-046
[t30532391-047]: references-hfr-2012.md#t30532391-047
[t30532391-051]: references-hfr-2012.md#t30532391-051
[t30532391-052]: references-hfr-2012.md#t30532391-052
[t30532391-053]: references-hfr-2012.md#t30532391-053
[t30532391-054]: references-hfr-2012.md#t30532391-054
[t30532391-111]: references-hfr-2012.md#t30532391-111
[t30547516-002]: references-hfr-2012.md#t30547516-002
[t30547516-003]: references-hfr-2012.md#t30547516-003
[t30547516-004]: references-hfr-2012.md#t30547516-004
[t32166509-003]: references-hfr-2012.md#t32166509-003
[t33454126-001]: references-hfr-2013.md#t33454126-001
[t33454126-002]: references-hfr-2013.md#t33454126-002
[t33454126-005]: references-hfr-2013.md#t33454126-005
[t33454126-015]: references-hfr-2013.md#t33454126-015
[t33454126-016]: references-hfr-2013.md#t33454126-016
[t33454126-017]: references-hfr-2013.md#t33454126-017
[t33454126-026]: references-hfr-2013.md#t33454126-026
[t33454126-029]: references-hfr-2013.md#t33454126-029
[t33592209-012]: references-hfr-2013.md#t33592209-012
[t38654176-007]: references-hfr-2014.md#t38654176-007
[t40103934-004]: references-hfr-2014.md#t40103934-004
[t40103934-005]: references-hfr-2014.md#t40103934-005
[t40103934-006]: references-hfr-2014.md#t40103934-006
[t43293132-011]: references-hfr-2015.md#t43293132-011
[t43293132-012]: references-hfr-2015.md#t43293132-012
[t43293132-024]: references-hfr-2015.md#t43293132-024
[t43300038-001]: references-hfr-2015.md#t43300038-001
[t43300038-004]: references-hfr-2015.md#t43300038-004
[t47930901-009]: references-hfr-2016.md#t47930901-009
[t47930901-010]: references-hfr-2016.md#t47930901-010
[t47930901-012]: references-hfr-2016.md#t47930901-012
[t47930901-013]: references-hfr-2016.md#t47930901-013
[t47930901-014]: references-hfr-2016.md#t47930901-014
[t53426199-001]: references-hfr-2018.md#t53426199-001
[t53432851-004]: references-hfr-2018.md#t53432851-004
[t53432851-005]: references-hfr-2018.md#t53432851-005
[t53432851-006]: references-hfr-2018.md#t53432851-006
[t53432851-011]: references-hfr-2018.md#t53432851-011
[t53432851-013]: references-hfr-2018.md#t53432851-013
[t53432851-014]: references-hfr-2018.md#t53432851-014
[t53432851-020]: references-hfr-2018.md#t53432851-020
[t53432851-023]: references-hfr-2018.md#t53432851-023
[t53432851-027]: references-hfr-2018.md#t53432851-027
[t53432851-033]: references-hfr-2018.md#t53432851-033
[t53434364-001]: references-hfr-2018.md#t53434364-001
[t53443648-001]: references-hfr-2018.md#t53443648-001
[t53525291-032]: references-hfr-2018.md#t53525291-032
[t53525291-035]: references-hfr-2018.md#t53525291-035
[t53525291-036]: references-hfr-2018.md#t53525291-036
[t53525291-054]: references-hfr-2018.md#t53525291-054
[t53525291-061]: references-hfr-2018.md#t53525291-061
[t53573424-005]: references-hfr-2018.md#t53573424-005
[t54418433-003]: references-hfr-2018.md#t54418433-003
[t54418433-006]: references-hfr-2018.md#t54418433-006
[t54418433-007]: references-hfr-2018.md#t54418433-007
[t54418433-010]: references-hfr-2018.md#t54418433-010
[t54418433-017]: references-hfr-2018.md#t54418433-017
[t54418433-024]: references-hfr-2018.md#t54418433-024
[t55290202-040]: references-hfr-2018.md#t55290202-040
[t55290202-041]: references-hfr-2018.md#t55290202-041
[t55290202-042]: references-hfr-2018.md#t55290202-042
[t55290202-043]: references-hfr-2018.md#t55290202-043
[t55774363-033]: references-hfr-2019.md#t55774363-033
[t57003057-004]: references-hfr-2019.md#t57003057-004
[t57003057-005]: references-hfr-2019.md#t57003057-005
[t57003057-007]: references-hfr-2019.md#t57003057-007
[t57003057-008]: references-hfr-2019.md#t57003057-008
[t57003057-009]: references-hfr-2019.md#t57003057-009
[t57003057-023]: references-hfr-2019.md#t57003057-023
[t57003057-024]: references-hfr-2019.md#t57003057-024
[t57003057-025]: references-hfr-2019.md#t57003057-025
[t57003057-026]: references-hfr-2019.md#t57003057-026
[t57003057-027]: references-hfr-2019.md#t57003057-027
[t57003057-028]: references-hfr-2019.md#t57003057-028
[t57003057-032]: references-hfr-2019.md#t57003057-032
[t58497490-005]: references-hfr-2020.md#t58497490-005
[t58557802-004]: references-hfr-2020.md#t58557802-004
[t58557802-005]: references-hfr-2020.md#t58557802-005
[t58557802-006]: references-hfr-2020.md#t58557802-006
[t58557802-007]: references-hfr-2020.md#t58557802-007
[t58557802-008]: references-hfr-2020.md#t58557802-008
[t58557802-009]: references-hfr-2020.md#t58557802-009
[t58557802-011]: references-hfr-2020.md#t58557802-011
[t58557802-012]: references-hfr-2020.md#t58557802-012
[t58557802-013]: references-hfr-2020.md#t58557802-013
[t58557802-015]: references-hfr-2020.md#t58557802-015
[t60305356-003]: references-hfr-2020.md#t60305356-003
[t60305356-004]: references-hfr-2020.md#t60305356-004
[t60305356-005]: references-hfr-2020.md#t60305356-005
[t63140159-001]: references-hfr-2021.md#t63140159-001
[t63140159-008]: references-hfr-2021.md#t63140159-008
[t63140159-010]: references-hfr-2021.md#t63140159-010
[t63140159-015]: references-hfr-2021.md#t63140159-015
[t63140159-016]: references-hfr-2021.md#t63140159-016
[t63140159-017]: references-hfr-2021.md#t63140159-017
[t63140159-018]: references-hfr-2021.md#t63140159-018
[t70018102-002]: references-hfr-2024.md#t70018102-002
[t70023801-001]: references-hfr-2024.md#t70023801-001
[t72340518-018]: references-hfr-2025.md#t72340518-018
[t72340518-020]: references-hfr-2025.md#t72340518-020
[t72340518-021]: references-hfr-2025.md#t72340518-021
[t72340518-022]: references-hfr-2025.md#t72340518-022
[t74552079-007]: references-hfr-2026.md#t74552079-007
[t74552079-008]: references-hfr-2026.md#t74552079-008
[t74552079-009]: references-hfr-2026.md#t74552079-009
[t74552079-010]: references-hfr-2026.md#t74552079-010
[t75234865-004]: references-hfr-2026.md#t75234865-004
[t75584527-006]: references-hfr-2026.md#t75584527-006
[t75584527-008]: references-hfr-2026.md#t75584527-008
[t7642479-005]: references-hfr-2006.md#t7642479-005
[t7643861-040]: references-hfr-2006.md#t7643861-040
[t7723340-001]: references-hfr-2006.md#t7723340-001
[t8584571-010]: references-hfr-2006.md#t8584571-010
[t9051233-003]: references-hfr-2006.md#t9051233-003
[t9096692-002]: references-hfr-2006.md#t9096692-002
[t9096692-006]: references-hfr-2006.md#t9096692-006
[t9096692-016]: references-hfr-2006.md#t9096692-016
[t9096692-018]: references-hfr-2006.md#t9096692-018
[t9096692-019]: references-hfr-2006.md#t9096692-019
[t9104079-001]: references-hfr-2006.md#t9104079-001
[yt-fre--_orLNM-033]: references-pages.md#yt-fre--_orLNM-033
[01]: ../01-vue-d-ensemble.md
[05]: ../05-carte-interieure.md
[08]: ../08-propulsion.md
[11]: ../11-energie-et-chaleur.md
[17]: ../17-population-et-vie-a-bord.md
[20]: ../20-chronologie.md
