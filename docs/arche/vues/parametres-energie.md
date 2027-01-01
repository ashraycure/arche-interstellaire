<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Énergie de bord et évacuation de la chaleur

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/energie.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="centrale_fusion.principe"></a>principe de production de l'électricité (`centrale_fusion.principe`) | fusion ; le plasma tourne dans un tore et des bobines extérieures recueillent le courant par induction (conversion MHD), sans turbine ni pièce mobile | sourcé | actuel | 2015-09 | [t43299857-005], [t30748051-012], [t30748051-013], [fs-3737342-002], [fs-3737342-003] | réacteur, générateur de vapeur, turbine et alternateur (2007-05) | [11] |
| <a id="centrale_fusion.reaction"></a>réaction de fusion des centrales (`centrale_fusion.reaction`) | a priori la même que la propulsion : proton et bore 11, lithium ; le deutérium peut aussi brûler | sourcé | actuel | 2018-06 | [t53558015-002], [t53558015-004], [t30748051-009], [fs-3737342-001] | deutérium (2007-05) ; deutérium et hélium 3 (2008-12) ; proton et bore 11, éventuellement hélium 3 seul (2012-06) | [11] |
| <a id="centrale_fusion.emplacement"></a>emplacement des centrales (`centrale_fusion.emplacement`) | dans le Moyeu, à l'intérieur de l'anneau habité, accolées à la cage d'écureuil qui entoure le palier | sourcé | actuel | 2019-07 | [t57003057-014], [fs-4595042-014], [t30748051-036], [fs-4598135-046] | dans la corolle (avant 2007-05) ; sur le périmètre intérieur du cylindre du Moyeu, à chaque extrémité (2008-12) | [11], [12] |
| <a id="centrale_fusion.nombre"></a>nombre de centrales (`centrale_fusion.nombre`) | 12 | sourcé | actuel | 2020-06 | [t60093774-002], [fs-4595042-015], [t30748051-005] | une par segment, soit 12 (2007-05 à 2011-10) ; 24 (2009-10) | [11], [12] |
| <a id="centrale_fusion.nombre_necessaires"></a>nombre de centrales suffisant à pleine puissance (`centrale_fusion.nombre_necessaires`) | 3 | sourcé | actuel | 2020-06 | [t60093774-003], [t30748051-007] |  | [11], [12] |
| <a id="centrale_fusion.redondance"></a>exemplaires installés pour un en service (`centrale_fusion.redondance`) | 4 | sourcé | actuel | 2020-06 | [t60093774-004], [t58494950-006] |  | [11] |
| <a id="centrale_fusion.puissance_unitaire"></a>puissance électrique d'une centrale (`centrale_fusion.puissance_unitaire`) | ~ 35 à 40 GW | sourcé | actuel | 2012-06 | [t30748051-008] | une dizaine de centrales nucléaires de l'époque (2007-05 à 2011-10) | [11] |
| <a id="centrale_fusion.puissance_installee"></a>puissance électrique installée, secours compris (`centrale_fusion.puissance_installee`) | 450 GW | déduit | actuel | 2012-06 | [t30748051-005], [t30748051-008] |  | [11] |
| <a id="centrale_fusion.rendement"></a>rendement de conversion retenu, de la fusion à l'électricité (`centrale_fusion.rendement`) | ~ 0,67 | sourcé | actuel | 2012-06 | [t30748051-015] | 0,36 (2007-05) ; 0,63 (2007-05) ; 0,6 (2008-07) ; 0,7 (2008-12) ; 0,6 (2011-10) | [11] |
| <a id="centrale_fusion.puissance_primaire"></a>puissance dégagée par la fusion, entièrement changée en chaleur à évacuer (`centrale_fusion.puissance_primaire`) | ~ 200 GW | sourcé | actuel | 2019-07 | [t56979229-005], [sp-1316-072], [t31422179-002] | 350 GW (2007-05) ; 210 GW (2008-07) | [11] |
| <a id="centrale_fusion.puissance_residuelle"></a>chaleur perdue à la conversion, avant tout usage (`centrale_fusion.puissance_residuelle`) | ≈ 66 GW | déduit | actuel | 2012-06 | [t30748051-015], [t30748051-017] |  | [11] |
| <a id="centrale_fusion.temperature_sterilisation"></a>température de stérilisation de l'eau revenue des parois (`centrale_fusion.temperature_sterilisation`) — sous pression | ~ 400 °C | sourcé | actuel | 2012-06 | [t30748051-018] | 300 °C (2008-12) | [11] |
| <a id="centrale_fusion.circuit"></a>trajet de la chaleur depuis le réacteur (`centrale_fusion.circuit`) | plasma, échangeur hélium-hélium, qui réchauffe le plasma frais, échangeur hélium-eau, où l'eau revenue des parois est stérilisée, échangeur eau-eau, eau des parois, qui redescend par les flancs | sourcé | actuel | 2012-06 | [t30748051-016], [t30748051-017], [t30748051-019], [t30748051-063], [t16918106-032] |  | [11] |
| <a id="centrale_fusion.debit_carburant"></a>carburant de fusion brûlé pour l'électricité de bord (`centrale_fusion.debit_carburant`) | ≈ 1 g/s | sourcé | actuel | 2018-09 | [t54554314-014], [t47380055-015], [t38976009-018], [t30749718-008] | 2 g/s (2007-05) ; 1,3 g/s (2007-05) ; 0,4 g/s (2008-07) | [11] |
| <a id="centrale_fusion.consommation_annuelle"></a>carburant de fusion brûlé par an pour l'électricité de bord (`centrale_fusion.consommation_annuelle`) | ~ 30 t/an | sourcé | actuel | 2016-10 | [t47342615-012], [t30749718-008], [fs-3338405-011], [sp-c8267-011] | 10,7 t/an (2008-12) | [11] |
| <a id="centrale_fusion.consommation_millenaire"></a>carburant de fusion brûlé en mille ans (`centrale_fusion.consommation_millenaire`) | ~ 30 kt | sourcé | actuel | 2012-06 | [t30749718-009], [sp-843-037] | 22 kt (2006-11) ; 8,4 kt (2009-01) | [11] |
| <a id="centrale_fusion.debit_bore_11"></a>bore 11 qu'il faudrait brûler pour fournir la puissance primaire (`centrale_fusion.debit_bore_11`) | 2,6 g/s | déduit | actuel | 2018-06 | [t53558015-002], [fs-4136719-030] |  | [11] |
| <a id="centrale_fusion.energie_millenaire"></a>énergie d'entretien de la vie et des parois pendant mille ans (`centrale_fusion.energie_millenaire`) | ≈ 4 ZJ | sourcé | actuel | 2025-11 | [t73867083-011] | 2 ZJ (2006-11) ; 1 ZJ (2016-10) | [11] |
| <a id="centrale_fusion.rapport_propulsion"></a>énergie de propulsion rapportée à l'énergie d'entretien (`centrale_fusion.rapport_propulsion`) | ≈ 100000 | sourcé | actuel | 2025-11 | [t73867083-014], [t47345234-001] | 100, l'entretien valant 1 % de la propulsion (2006-02 à 2007-05) ; 2500000 (2009-01) ; 500000 (2012-06) ; 1000000 (2013-04) | [06], [08], [11] |
| <a id="centrale_fusion.autonomie_marge"></a>durée de vie de l'arche, moteurs éteints, sur 1 % du carburant de fusion de la propulsion (`centrale_fusion.autonomie_marge`) | ≈ 5000000 an | sourcé | envisage | 2012-06 | [t30749718-013] |  | [11] |
| <a id="centrale_fusion.usage"></a>à quoi sert l'électricité (`centrale_fusion.usage`) | presque tout pour la lumière : fuseau solaire le jour, fibres des torons la nuit ; ce relais donne une puissance constante | sourcé | actuel | 2015-09 | [t43299857-006], [t43299857-007], [t27342949-021], [sp-1316-039] |  | [11] |
| <a id="centrale_fusion.part_habitants"></a>part de l'électricité prise par les activités humaines (`centrale_fusion.part_habitants`) | ~ 0,5 % | sourcé | actuel | 2012-06 | [t30748051-002], [t27342949-020] | 0,25 % (2007-05) | [11] |
| <a id="centrale_fusion.forme"></a>forme d'une centrale (`centrale_fusion.forme`) | cylindre oblong aux bouts arrondis | sourcé | actuel | 2013-09 | [fs-4595042-014], [t16918106-010] |  | [11] |
| <a id="centrale_fusion.longueur"></a>longueur d'une centrale (`centrale_fusion.longueur`) | 100 m | sourcé | actuel | 2008-12 | [t16918106-011] |  | [11] |
| <a id="centrale_fusion.diametre"></a>diamètre d'une centrale (`centrale_fusion.diametre`) | 25 m | sourcé | actuel | 2008-12 | [t16918106-012] |  | [11] |
| <a id="centrale_fusion.disposition"></a>disposition des centrales (`centrale_fusion.disposition`) | un anneau de 12 cylindres parallèles à l'axe, un tous les 30°, au contact de la cage d'écureuil | extrapolé | actuel | 2013-09 | [fs-4595042-014], [fs-4595042-015], [t30748051-036] |  | [11] |
| <a id="evacuation_chaleur.principe"></a>mode d'évacuation de la chaleur du corps (`evacuation_chaleur.principe`) | rayonnement vers l'espace ; de l'eau pompée porte la chaleur de l'intérieur jusqu'à des radiateurs métalliques posés à la surface du cylindre, les passerelles radiantes | sourcé | actuel | 2019-12 | [t58358962-006], [t53454518-011], [t53453313-002], [t42071033-009], [t42071033-010] | circulation thermohaline naturelle : l'eau chaude et salée plonge jusqu'aux sinus, sous l'épiderme (2005-07 à 2007-02) ; eau de refroidissement des centrales, poussée sans pièce mobile dans les torons, qui rayonnent à travers l'épiderme (2007-05 à 2012-06) | [20] |
| <a id="evacuation_chaleur.caloporteur"></a>fluide qui porte la chaleur (`evacuation_chaleur.caloporteur`) | eau ; eau glycolée ou ammoniac pour la tente froide | sourcé | actuel | 2018-06 | [t53454518-011], [t53454518-015], [t42070447-012] |  | [11] |
| <a id="evacuation_chaleur.reglage"></a>réglage de la température intérieure (`evacuation_chaleur.reglage`) | couper les robinets du circuit des radiateurs suffit à isoler l'intérieur | sourcé | actuel | 2018-06 | [t53453313-005], [t53449545-001] |  | [11] |
| <a id="evacuation_chaleur.surface_ciel"></a>surface du corps qui voit le ciel (`evacuation_chaleur.surface_ciel`) | ~ 314 km² | sourcé | actuel | 2015-05 | [t42070447-008], [t33552392-005] | 380 km² (2006-02) | [11] |
| <a id="evacuation_chaleur.temperature_100_gw"></a>température du cylindre pour rayonner la seule puissance d'entretien (`evacuation_chaleur.temperature_100_gw`) — 100 GW, cylindre seul, émissivité 1 | ~ 1 °C | sourcé | actuel | 2015-05 | [t42070447-010] | 6 °C (2006-02) ; 10 °C (2008-07) ; 8 °C (2012-06) | [11] |
| <a id="evacuation_chaleur.temperature_200_gw"></a>température du cylindre pour rayonner toute la chaleur sans l'aide des fonds (`evacuation_chaleur.temperature_200_gw`) — 200 GW, cylindre seul, émissivité 1 | 52 °C | déduit | actuel | 2019-07 | [t56979229-005], [t42070447-008] |  | [11] |
| <a id="evacuation_chaleur.temperature_affichee"></a>température du corps montrée par la vue infrarouge et le simulateur (`evacuation_chaleur.temperature_affichee`) | 15 °C | extrapolé | actuel |  |  |  | [11] |
| <a id="evacuation_chaleur.puissance_cylindre_15"></a>chaleur rayonnée par le cylindre seul à 15 °C (`evacuation_chaleur.puissance_cylindre_15`) | 122 GW | déduit | actuel | 2019-07 | [t56979229-006], [t42070447-008] |  | [01], [11] |
| <a id="evacuation_chaleur.longueur_onde"></a>longueur d'onde où l'arche rayonne le plus, moteurs éteints (`evacuation_chaleur.longueur_onde`) | ~ 10 µm | sourcé | actuel | 2012-08 | [t31422179-003] |  | [11] |
| <a id="evacuation_chaleur.temperature_entree"></a>température de l'eau à l'entrée du circuit (`evacuation_chaleur.temperature_entree`) | ~ 20 °C | sourcé | actuel | 2013-06 | [t34629892-012], [t16931551-008] | 45 °C (2005-07) | [11] |
| <a id="evacuation_chaleur.temperature_sortie"></a>température visée en fin de circuit (`evacuation_chaleur.temperature_sortie`) | ~ 4 °C | sourcé | actuel | 2013-06 | [t34629892-013] |  | [11] |
| <a id="evacuation_chaleur.debit_eau"></a>débit d'eau nécessaire pour emporter toute la chaleur (`evacuation_chaleur.debit_eau`) | ≈ 3000 m³/s | déduit | actuel | 2019-07 | [t56979229-005], [t34629892-012], [t34629892-013] |  | [11] |
| <a id="evacuation_chaleur.longueur_circuit"></a>longueur du trajet de l'eau dans les parois (`evacuation_chaleur.longueur_circuit`) | ~ 30 km | sourcé | actuel | 2013-06 | [t34655458-002], [t34629892-014] | 34 km (2007-07) | [11] |
| <a id="evacuation_chaleur.duree_circuit"></a>durée du trajet de l'eau, le temps de se refroidir (`evacuation_chaleur.duree_circuit`) | ~ 38 j | sourcé | actuel | 2013-06 | [t34655458-001], [t34667105-001] | plusieurs mois (2007-07) ; environ un mois (2012-06) | [11] |
| <a id="evacuation_chaleur.vitesse_eau"></a>vitesse de l'eau dans le circuit (`evacuation_chaleur.vitesse_eau`) | ≈ 0,01 m/s | sourcé | actuel | 2013-06 | [t34655458-003], [t30748051-032] | quelques mm/s (2007-07) | [03], [11] |
| <a id="evacuation_chaleur.pompage"></a>mise en mouvement de l'eau des parois (`evacuation_chaleur.pompage`) | pompes électromagnétiques sans pièce mobile : une force de Laplace pousse l'eau, rendue conductrice par ses sels nutritifs | sourcé | actuel | 2012-06 | [t30748051-022], [fs-3737342-023], [t16918106-034] | gravité seule, l'eau salée étant plus dense (2005-07 à 2007-02) | [11] |
| <a id="evacuation_chaleur.capacite_calorifique"></a>capacité calorifique de l'arche : énergie qui l'échauffe d'un kelvin (`evacuation_chaleur.capacite_calorifique`) | ≈ 5e+16 J | sourcé | actuel | 2015-09 | [t43299857-013] |  | [11] |
| <a id="evacuation_chaleur.duree_echauffement"></a>temps pour gagner un kelvin si le refroidissement s'arrête (`evacuation_chaleur.duree_echauffement`) | ~ 6 j | sourcé | actuel | 2015-09 | [t43299857-016] |  | [11], [12] |
| <a id="evacuation_chaleur.eau_condensee"></a>eau évaporée dans l'interparoi puis condensée en pluie (`evacuation_chaleur.eau_condensee`) | ~ 42 m³/s | sourcé | ancien | 2007-07 | [t11996177-002] | 85 m³/s (2007-05) | [11] |
| <a id="evacuation_chaleur.compartiments"></a>trois zones de température à séparer (`evacuation_chaleur.compartiments`) | ['corolle et moteurs', 'plusieurs milliers de degrés'], ['corps', 'environ 15 °C'], ['glace du bouclier carburant', '-60 °C au plus'] | sourcé | actuel | 2019-07 | [t56979229-009], [t56979229-004], [t56979229-006], [t56979229-008] |  |  |
| <a id="evacuation_chaleur.flux_corps"></a>chaleur rayonnée par mètre carré de coque (`evacuation_chaleur.flux_corps`) | 390 W/m² | déduit | actuel | 2019-07 | [t56979229-006] | 350 W/m² (2008-04) | [11] |
| <a id="evacuation_chaleur.flux_glace"></a>chaleur rayonnée par mètre carré de bouclier carburant, au plus (`evacuation_chaleur.flux_glace`) | ≤ 117 W/m² | déduit | actuel | 2019-07 | [t56979229-008] |  | [11] |
| <a id="evacuation_chaleur.longueur_onde_glace"></a>longueur d'onde où le bouclier carburant rayonne le plus (`evacuation_chaleur.longueur_onde_glace`) | ≥ 13,6 µm | déduit | actuel | 2019-07 | [t56979229-008] |  | [11] |
| <a id="evacuation_chaleur.longueur_onde_corolle"></a>longueur d'onde où la corolle allumée rayonne le plus (`evacuation_chaleur.longueur_onde_corolle`) — moteurs allumés | 0,48 µm | déduit | actuel | 2016-11 | [fs-5744621-023] |  | [11] |
| <a id="evacuation_chaleur.pertes_propulsion"></a>pertes thermiques de la propulsion à évacuer (`evacuation_chaleur.pertes_propulsion`) | ≈ 1 EW | sourcé | ancien | 2015-05 | [t42070447-015] |  | [11] |
| <a id="evacuation_chaleur.regime_propulsion"></a>comment la corolle se refroidit (`evacuation_chaleur.regime_propulsion`) | tirs pulsés, avec un temps mort où les surfaces rayonnent vers l'arrière ; ce rayonnement pousse aussi un peu | sourcé | actuel | 2019-03 | [t55913254-004], [t55913254-005], [t42070447-027] |  |  |
| <a id="matelas_plasma.definition"></a>ce qu'est la couverture, le matelas ou le coussin de plasma (`matelas_plasma.definition`) | couche d'hydrogène ionisé tenue par un champ magnétique entre les moteurs et l'arche ; elle arrête rayons X, gamma et neutrons et les rend en ultraviolet | sourcé | envisage | 2015-05 | [t42070447-017], [t42070447-019], [t14646171-010], [t14646172-002] |  | [11] |
| <a id="matelas_plasma.epaisseur"></a>épaisseur du matelas de plasma (`matelas_plasma.epaisseur`) | 10 m | sourcé | ancien | 2008-04 | [t14646172-020], [fs-1638800-018] |  | [11] |
| <a id="matelas_plasma.masse_volumique"></a>masse volumique du matelas de plasma (`matelas_plasma.masse_volumique`) | 0,0008 kg/m³ | sourcé | ancien | 2008-04 | [t14646172-019], [fs-1638800-017] |  |  |
| <a id="matelas_plasma.champ"></a>champ magnétique qui tient le matelas de plasma (`matelas_plasma.champ`) | 0,8 T | sourcé | ancien | 2008-04 | [t14646172-027], [fs-1638800-025] |  | [11] |
| <a id="matelas_plasma.flux_rayonne"></a>puissance rayonnée par mètre carré de plasma à 20 000 K (`matelas_plasma.flux_rayonne`) | 9100 MW/m² | sourcé | ancien | 2008-04 | [cs-90077-022], [t14656056-015] |  |  |
| <a id="miroir.definition"></a>ce qu'est le miroir placé devant l'arche (`miroir.definition`) | film mince entre le matelas de plasma et l'arche ; face arrière noire qui rayonne la chaleur absorbée ; film défilant, sans cesse régénéré | sourcé | ancien | 2008-04 | [t14646172-030], [t14646172-042], [t14646172-043], [fs-1645774-001], [t14646172-045] |  | [11] |
| <a id="miroir.part_transmise"></a>part du rayonnement que le miroir peut laisser passer (`miroir.part_transmise`) | 4e-08 | sourcé | ancien | 2008-04 | [t14646172-033], [fs-1638800-028] |  | [11] |
| <a id="miroir.membranes"></a>défense étagée de membranes réfléchissantes (`miroir.membranes`) | ultraviolet, visible, infrarouge | sourcé | envisage | 2015-05 | [t42070447-023], [t42070447-020], [t42070447-022] |  | [11] |
| <a id="sinus_thermohalin.definition"></a>ce qu'étaient les sinus thermohalins (`sinus_thermohalin.definition`) | nappe d'eau chaude et salée, mince, entre la dernière couche de torons et l'épiderme, où l'eau cédait sa chaleur à l'espace | sourcé | ancien | 2015-05 | [t42071033-003], [t42071033-034], [sp-ce228-029], [t7798987-032] |  | [11] |
| <a id="sinus_thermohalin.epaisseur"></a>épaisseur d'eau des sinus (`sinus_thermohalin.epaisseur`) | 2 à 5 m | sourcé | ancien | 2007-07 | [sp-911-036], [sp-ce228-046] | 3 m (2006-02) ; 4 m (2006-05) ; 5 m (2006-07) | [11] |
| <a id="sinus_thermohalin.temperature"></a>température de l'eau des sinus (`sinus_thermohalin.temperature`) | 40 °C | sourcé | ancien | 2015-05 | [t42071033-036], [t7798987-031] | 55 °C (2005-07) | [11] |
| <a id="sinus_thermohalin.pression"></a>pression dans les sinus (`sinus_thermohalin.pression`) | 6 bar | sourcé | ancien | 2007-01 | [cs-40134-035] | 200 bar (2005-08) ; 20 bar (2006-02) ; 120 bar (2006-03) | [11] |
| <a id="sinus_thermohalin.salinite"></a>sel dans l'eau chaude qui plonge vers les sinus (`sinus_thermohalin.salinite`) | 55 kg/m³ | sourcé | ancien | 2015-05 | [t42071033-043], [t7798987-008] | 50 kg/m³ (2005-07) | [11] |
| <a id="sinus_thermohalin.pression_motrice"></a>différence de pression qui faisait circuler l'eau (`sinus_thermohalin.pression_motrice`) | ~ 1 bar | sourcé | ancien | 2007-02 | [sp-ce228-011], [cs-40134-013] | 2,4 bar (2006-03) | [11] |
| <a id="sinus_thermohalin.nappe_eau_douce"></a>eau douce sous l'océan, dans le circuit des centrales (`sinus_thermohalin.nappe_eau_douce`) | couche en U sous le bac de l'océan et de part et d'autre, 40 m d'eau, 4 bars et 15 °C au fond, avec échangeurs et pompe sans pièce mobile | sourcé | ancien | 2012-06 | [t30748051-045], [t30748051-046], [t11770678-044], [t30748051-059], [t30748051-060] |  | [11] |
| <a id="passerelle.definition"></a>ce que sont les passerelles extérieures (`passerelle.definition`) | passerelles accrochées sous la face externe de la paroi, côté espace ; elles servent à inspecter l'épiderme et, l'eau circulant dans leur plancher, à rayonner la chaleur | sourcé | actuel | 2019-12 | [t58358962-006], [t42071033-010], [sp-1247-023], [fs-4536149-006] |  | [11] |
| <a id="passerelle.materiau"></a>matériau des passerelles (`passerelle.materiau`) | aluminium | sourcé | actuel | 2019-12 | [t58358962-005], [t42071033-011], [t7643861-034], [t8864816-008] | aluminium et carbone, par exemple (2008-03) | [03], [11] |
| <a id="passerelle.disposition"></a>disposition sur le corps (`passerelle.disposition`) | anneaux qui font le tour du cylindre, perpendiculaires à l'axe, chacun sous un toron | sourcé | actuel | 2011-08 | [t27342949-028], [t14272236-017], [sp-1247-023] |  | [03], [11] |
| <a id="passerelle.espacement"></a>distance entre deux passerelles (`passerelle.espacement`) | ~ 100 m | sourcé | actuel | 2008-06 | [sp-1247-015] | 166 m (2008-03) | [03], [11] |
| <a id="passerelle.nombre"></a>nombre de passerelles autour du cylindre (`passerelle.nombre`) | ≈ 100 | déduit | actuel | 2008-06 | [sp-1247-015] |  | [11] |
| <a id="passerelle.largeur"></a>largeur d'une passerelle (`passerelle.largeur`) | ~ 4,7 m | déduit | actuel | 2008-06 | [sp-1247-023] |  | [11] |
| <a id="passerelle.hauteur"></a>distance entre l'épiderme et le plancher de la passerelle (`passerelle.hauteur`) | ~ 3,5 m | déduit | actuel | 2008-06 | [sp-1247-023] |  | [03], [11] |
| <a id="passerelle.pesanteur"></a>sens de la pesanteur sur les passerelles (`passerelle.pesanteur`) | tête vers l'axe, épiderme au-dessus, plancher vers l'espace ; qui lâche prise tombe dans le vide | sourcé | actuel | 2013-06 | [fs-4536149-006], [cs-40134-044], [t33779529-006] |  | [03], [11] |
| <a id="passerelle.part_surface"></a>part de la surface couverte par les radiateurs (`passerelle.part_surface`) | ~ 10 % | sourcé | envisage | 2013-06 | [t34652488-008], [t34648951-010], [t34667105-002] |  | [11] |
| <a id="passerelle.epaisseur_tole"></a>épaisseur de l'aluminium des radiateurs (`passerelle.epaisseur_tole`) | 1 mm | sourcé | envisage | 2013-06 | [t34652488-006] |  |  |
| <a id="passerelle.puissance_10_pour_cent"></a>chaleur rayonnée par des radiateurs couvrant 10 % du cylindre, à 15 °C (`passerelle.puissance_10_pour_cent`) | 12 GW | déduit | envisage | 2013-06 | [t34652488-008], [t56979229-006] |  | [11] |
| <a id="passerelle.nacelles"></a>inspection entre les passerelles (`passerelle.nacelles`) | mâts dressés sur les passerelles et paires de câbles tendues de l'une à l'autre, le long de l'axe ; une nacelle y glisse, et la paire se déplace autour du cylindre | sourcé | envisage | 2008-03 | [t14272236-005], [sp-1153-006], [sp-1153-019], [t14272236-021] |  | [11] |
| <a id="chemise_eau.definition"></a>ce qu'est la chemise d'eau (`chemise_eau.definition`) | double paroi remplie d'eau qui forme toute la surface extérieure du Moyeu | sourcé | actuel | 2020-01 | [t58497490-005], [t57003057-007], [t54418433-009], [fs-5749767-007] |  | [11] |
| <a id="chemise_eau.epaisseur"></a>épaisseur d'eau de la chemise (`chemise_eau.epaisseur`) | 10 m | sourcé | actuel | 2019-07 | [t57003057-008], [t54418433-008], [fs-5749767-007], [t33454126-008] |  | [11], [12], [17] |
| <a id="chemise_eau.masse"></a>masse d'eau de la chemise (`chemise_eau.masse`) | 84 Mt | déduit | actuel | 2019-07 | [t57003057-008], [t57003057-005], [t57003057-004] |  | [11] |
| <a id="chemise_eau.role"></a>rôles de la chemise d'eau (`chemise_eau.role`) | produire l'essentiel de la nourriture, par des algues et des bactéries photosynthétiques, protéger le Moyeu du rayonnement cosmique, même séparé du corps | sourcé | actuel | 2020-01 | [t58497490-005], [t57003057-009], [t57003057-010], [t54418433-006] |  | [11] |
| <a id="chemise_eau.eclairage"></a>éclairage de la chemise d'eau (`chemise_eau.eclairage`) | flashs intenses, dans une eau enrichie en gaz carbonique | sourcé | actuel | 2013-02 | [t33454126-010], [sp-1332-013] |  | [11] |
| <a id="chemise_eau.aspect"></a>aspect de la chemise d'eau (`chemise_eau.aspect`) | eau verte et lumineuse derrière des parois épaisses et transparentes | extrapolé | actuel | 2018-05 | [t30547516-005], [t53432851-017] |  | [11] |

[cs-40134-013]: references-astronautique.md#cs-40134-013
[cs-40134-035]: references-astronautique.md#cs-40134-035
[cs-40134-044]: references-astronautique.md#cs-40134-044
[cs-90077-022]: references-astronautique.md#cs-90077-022
[fs-1638800-017]: references-futura-2008.md#fs-1638800-017
[fs-1638800-018]: references-futura-2008.md#fs-1638800-018
[fs-1638800-025]: references-futura-2008.md#fs-1638800-025
[fs-1638800-028]: references-futura-2008.md#fs-1638800-028
[fs-1645774-001]: references-futura-2008.md#fs-1645774-001
[fs-3338405-011]: references-futura-2010.md#fs-3338405-011
[fs-3737342-001]: references-futura-2011.md#fs-3737342-001
[fs-3737342-002]: references-futura-2011.md#fs-3737342-002
[fs-3737342-003]: references-futura-2011.md#fs-3737342-003
[fs-3737342-023]: references-futura-2011.md#fs-3737342-023
[fs-4136719-030]: references-futura-2012.md#fs-4136719-030
[fs-4536149-006]: references-futura-2013.md#fs-4536149-006
[fs-4595042-014]: references-futura-2013.md#fs-4595042-014
[fs-4595042-015]: references-futura-2013.md#fs-4595042-015
[fs-4598135-046]: references-futura-2013.md#fs-4598135-046
[fs-5744621-023]: references-futura-2016.md#fs-5744621-023
[fs-5749767-007]: references-futura-2016.md#fs-5749767-007
[sp-1153-006]: references-strangepaths.md#sp-1153-006
[sp-1153-019]: references-strangepaths.md#sp-1153-019
[sp-1247-015]: references-strangepaths.md#sp-1247-015
[sp-1247-023]: references-strangepaths.md#sp-1247-023
[sp-1316-039]: references-strangepaths.md#sp-1316-039
[sp-1316-072]: references-strangepaths.md#sp-1316-072
[sp-1332-013]: references-strangepaths.md#sp-1332-013
[sp-843-037]: references-strangepaths.md#sp-843-037
[sp-911-036]: references-strangepaths.md#sp-911-036
[sp-c8267-011]: references-strangepaths.md#sp-c8267-011
[sp-ce228-011]: references-strangepaths.md#sp-ce228-011
[sp-ce228-029]: references-strangepaths.md#sp-ce228-029
[sp-ce228-046]: references-strangepaths.md#sp-ce228-046
[t11770678-044]: references-hfr-2007.md#t11770678-044
[t11996177-002]: references-hfr-2007.md#t11996177-002
[t14272236-005]: references-hfr-2008.md#t14272236-005
[t14272236-017]: references-hfr-2008.md#t14272236-017
[t14272236-021]: references-hfr-2008.md#t14272236-021
[t14646171-010]: references-hfr-2008.md#t14646171-010
[t14646172-002]: references-hfr-2008.md#t14646172-002
[t14646172-019]: references-hfr-2008.md#t14646172-019
[t14646172-020]: references-hfr-2008.md#t14646172-020
[t14646172-027]: references-hfr-2008.md#t14646172-027
[t14646172-030]: references-hfr-2008.md#t14646172-030
[t14646172-033]: references-hfr-2008.md#t14646172-033
[t14646172-042]: references-hfr-2008.md#t14646172-042
[t14646172-043]: references-hfr-2008.md#t14646172-043
[t14646172-045]: references-hfr-2008.md#t14646172-045
[t14656056-015]: references-hfr-2008.md#t14656056-015
[t16918106-010]: references-hfr-2008.md#t16918106-010
[t16918106-011]: references-hfr-2008.md#t16918106-011
[t16918106-012]: references-hfr-2008.md#t16918106-012
[t16918106-032]: references-hfr-2008.md#t16918106-032
[t16918106-034]: references-hfr-2008.md#t16918106-034
[t16931551-008]: references-hfr-2008.md#t16931551-008
[t27342949-020]: references-hfr-2011.md#t27342949-020
[t27342949-021]: references-hfr-2011.md#t27342949-021
[t27342949-028]: references-hfr-2011.md#t27342949-028
[t30547516-005]: references-hfr-2012.md#t30547516-005
[t30748051-002]: references-hfr-2012.md#t30748051-002
[t30748051-005]: references-hfr-2012.md#t30748051-005
[t30748051-007]: references-hfr-2012.md#t30748051-007
[t30748051-008]: references-hfr-2012.md#t30748051-008
[t30748051-009]: references-hfr-2012.md#t30748051-009
[t30748051-012]: references-hfr-2012.md#t30748051-012
[t30748051-013]: references-hfr-2012.md#t30748051-013
[t30748051-015]: references-hfr-2012.md#t30748051-015
[t30748051-016]: references-hfr-2012.md#t30748051-016
[t30748051-017]: references-hfr-2012.md#t30748051-017
[t30748051-018]: references-hfr-2012.md#t30748051-018
[t30748051-019]: references-hfr-2012.md#t30748051-019
[t30748051-022]: references-hfr-2012.md#t30748051-022
[t30748051-032]: references-hfr-2012.md#t30748051-032
[t30748051-036]: references-hfr-2012.md#t30748051-036
[t30748051-045]: references-hfr-2012.md#t30748051-045
[t30748051-046]: references-hfr-2012.md#t30748051-046
[t30748051-059]: references-hfr-2012.md#t30748051-059
[t30748051-060]: references-hfr-2012.md#t30748051-060
[t30748051-063]: references-hfr-2012.md#t30748051-063
[t30749718-008]: references-hfr-2012.md#t30749718-008
[t30749718-009]: references-hfr-2012.md#t30749718-009
[t30749718-013]: references-hfr-2012.md#t30749718-013
[t31422179-002]: references-hfr-2012.md#t31422179-002
[t31422179-003]: references-hfr-2012.md#t31422179-003
[t33454126-008]: references-hfr-2013.md#t33454126-008
[t33454126-010]: references-hfr-2013.md#t33454126-010
[t33552392-005]: references-hfr-2013.md#t33552392-005
[t33779529-006]: references-hfr-2013.md#t33779529-006
[t34629892-012]: references-hfr-2013.md#t34629892-012
[t34629892-013]: references-hfr-2013.md#t34629892-013
[t34629892-014]: references-hfr-2013.md#t34629892-014
[t34648951-010]: references-hfr-2013.md#t34648951-010
[t34652488-006]: references-hfr-2013.md#t34652488-006
[t34652488-008]: references-hfr-2013.md#t34652488-008
[t34655458-001]: references-hfr-2013.md#t34655458-001
[t34655458-002]: references-hfr-2013.md#t34655458-002
[t34655458-003]: references-hfr-2013.md#t34655458-003
[t34667105-001]: references-hfr-2013.md#t34667105-001
[t34667105-002]: references-hfr-2013.md#t34667105-002
[t38976009-018]: references-hfr-2014.md#t38976009-018
[t42070447-008]: references-hfr-2015.md#t42070447-008
[t42070447-010]: references-hfr-2015.md#t42070447-010
[t42070447-012]: references-hfr-2015.md#t42070447-012
[t42070447-015]: references-hfr-2015.md#t42070447-015
[t42070447-017]: references-hfr-2015.md#t42070447-017
[t42070447-019]: references-hfr-2015.md#t42070447-019
[t42070447-020]: references-hfr-2015.md#t42070447-020
[t42070447-022]: references-hfr-2015.md#t42070447-022
[t42070447-023]: references-hfr-2015.md#t42070447-023
[t42070447-027]: references-hfr-2015.md#t42070447-027
[t42071033-003]: references-hfr-2015.md#t42071033-003
[t42071033-009]: references-hfr-2015.md#t42071033-009
[t42071033-010]: references-hfr-2015.md#t42071033-010
[t42071033-011]: references-hfr-2015.md#t42071033-011
[t42071033-034]: references-hfr-2015.md#t42071033-034
[t42071033-036]: references-hfr-2015.md#t42071033-036
[t42071033-043]: references-hfr-2015.md#t42071033-043
[t43299857-005]: references-hfr-2015.md#t43299857-005
[t43299857-006]: references-hfr-2015.md#t43299857-006
[t43299857-007]: references-hfr-2015.md#t43299857-007
[t43299857-013]: references-hfr-2015.md#t43299857-013
[t43299857-016]: references-hfr-2015.md#t43299857-016
[t47342615-012]: references-hfr-2016.md#t47342615-012
[t47345234-001]: references-hfr-2016.md#t47345234-001
[t47380055-015]: references-hfr-2016.md#t47380055-015
[t53432851-017]: references-hfr-2018.md#t53432851-017
[t53449545-001]: references-hfr-2018.md#t53449545-001
[t53453313-002]: references-hfr-2018.md#t53453313-002
[t53453313-005]: references-hfr-2018.md#t53453313-005
[t53454518-011]: references-hfr-2018.md#t53454518-011
[t53454518-015]: references-hfr-2018.md#t53454518-015
[t53558015-002]: references-hfr-2018.md#t53558015-002
[t53558015-004]: references-hfr-2018.md#t53558015-004
[t54418433-006]: references-hfr-2018.md#t54418433-006
[t54418433-008]: references-hfr-2018.md#t54418433-008
[t54418433-009]: references-hfr-2018.md#t54418433-009
[t54554314-014]: references-hfr-2018.md#t54554314-014
[t55913254-004]: references-hfr-2019.md#t55913254-004
[t55913254-005]: references-hfr-2019.md#t55913254-005
[t56979229-004]: references-hfr-2019.md#t56979229-004
[t56979229-005]: references-hfr-2019.md#t56979229-005
[t56979229-006]: references-hfr-2019.md#t56979229-006
[t56979229-008]: references-hfr-2019.md#t56979229-008
[t56979229-009]: references-hfr-2019.md#t56979229-009
[t57003057-004]: references-hfr-2019.md#t57003057-004
[t57003057-005]: references-hfr-2019.md#t57003057-005
[t57003057-007]: references-hfr-2019.md#t57003057-007
[t57003057-008]: references-hfr-2019.md#t57003057-008
[t57003057-009]: references-hfr-2019.md#t57003057-009
[t57003057-010]: references-hfr-2019.md#t57003057-010
[t57003057-014]: references-hfr-2019.md#t57003057-014
[t58358962-005]: references-hfr-2019.md#t58358962-005
[t58358962-006]: references-hfr-2019.md#t58358962-006
[t58494950-006]: references-hfr-2020.md#t58494950-006
[t58497490-005]: references-hfr-2020.md#t58497490-005
[t60093774-002]: references-hfr-2020.md#t60093774-002
[t60093774-003]: references-hfr-2020.md#t60093774-003
[t60093774-004]: references-hfr-2020.md#t60093774-004
[t73867083-011]: references-hfr-2025.md#t73867083-011
[t73867083-014]: references-hfr-2025.md#t73867083-014
[t7643861-034]: references-hfr-2006.md#t7643861-034
[t7798987-008]: references-hfr-2006.md#t7798987-008
[t7798987-031]: references-hfr-2006.md#t7798987-031
[t7798987-032]: references-hfr-2006.md#t7798987-032
[t8864816-008]: references-hfr-2006.md#t8864816-008
[01]: ../01-vue-d-ensemble.md
[03]: ../03-paroi-et-structure.md
[06]: ../06-soleil-interieur.md
[08]: ../08-propulsion.md
[11]: ../11-energie-et-chaleur.md
[12]: ../12-protection-et-risques.md
[17]: ../17-population-et-vie-a-bord.md
[20]: ../20-chronologie.md
