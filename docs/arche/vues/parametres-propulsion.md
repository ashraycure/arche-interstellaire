<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Propulsion, corolle, mât, palier et haubans

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/propulsion.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="moteur.principe"></a>principe de la propulsion (`moteur.principe`) | fusion thermonucléaire pulsée : des charges explosent une à une dans le vide, au foyer d'un champ magnétique, et le plasma est éjecté vers l'arrière | sourcé | actuel | 2026-11 | [t75539719-003], [t75137647-001], [t75137647-004], [t55913254-001], [t42070447-026] | moteur ionique unique dans l'axe (2005-07) ; fusion thermonucléoélectrique continue, tuyère magnétique (2006-02) ; fusion par confinement électrostatique continu (type WB6 de Bussard), plasma rayonnant autour du foyer (2008-03) | [01], [08], [20] |
| <a id="moteur.sequence_tir"></a>déroulement d'un tir, phases A1 et A2 (`moteur.sequence_tir`) — A1 et A2 | prélever la glace à la proue, en extraire le deutérium, loger la charge de deutérium au cœur d'un gros glaçon profilé, convoyer le glaçon jusqu'à la poupe, le charger dans un barillet, le propulser dans le vide, déclencher un tir (laser, faisceau d'électrons ou autre), les neutrons chauffent la glace, qui devient plasma, la tuyère magnétique éjecte le plasma | sourcé | actuel | 2026-05 | [t63140159-002], [t63140159-003], [t63140159-004], [t74653641-007], [t74653641-009] |  | [08] |
| <a id="moteur.charge_freinage"></a>charge employée au freinage (`moteur.charge_freinage`) — A3 | proton et bore 11, sans boule de neige ni dilution du jet | sourcé | envisage | 2026-05 | [t74653641-025], [t74653641-027], [t74653641-026] |  | [08] |
| <a id="moteur.champ_magnetique"></a>rôle du champ magnétique (`moteur.champ_magnetique`) | un champ intense à la corolle contient l'explosion et dirige le plasma ; il est produit avec la chaleur résiduelle récupérée | sourcé | actuel | 2026-05 | [t74653641-009], [t74653641-024], [t55913254-009], [sn-arche-interstellaire-article-066] |  | [08] |
| <a id="moteur.boule_diametre"></a>diamètre d'une boule de neige propulsive (`moteur.boule_diametre`) — A1 et A2 | 10 m | sourcé | envisage | 2019-06 | [t56725817-018], [t56725817-016] |  | [08] |
| <a id="moteur.boule_masse"></a>masse d'une boule de neige de 10 m (`moteur.boule_masse`) — A1 et A2 | 480 t | déduit | envisage | 2019-06 | [t56725817-018] |  | [08] |
| <a id="moteur.intervalle_tirs_a1"></a>temps entre deux tirs, pour toute la corolle, avec des boules de 10 m (`moteur.intervalle_tirs_a1`) — A1 | 18 s | déduit | envisage | 2019-06 | [t56725817-018], [t74653641-044] |  | [08] |
| <a id="moteur.intervalle_tirs_a2"></a>temps entre deux tirs, pour toute la corolle, avec des boules de 10 m (`moteur.intervalle_tirs_a2`) — A2, du début à la fin | 46 à 216 s | déduit | envisage | 2019-06 | [t56725817-018], [t74653641-056], [t74653641-057] |  | [08] |
| <a id="moteur.energie_tir_a1"></a>énergie cinétique du jet produite par un tir, boules de 10 m (`moteur.energie_tir_a1`) — A1 | 180 PJ | déduit | envisage | 2019-06 | [t56725817-018], [t74653641-043] |  | [08] |
| <a id="moteur.regulation"></a>réglage de la puissance (`moteur.regulation`) | tout ou rien : arrêt ou pleine puissance ; la poussée ne varie que par le débit et la vitesse d'éjection | sourcé | actuel | 2017-05 | [t49828372-007], [t49828372-008], [fs-5731383-016], [pdf-t43183187-01-046] |  | [08], [14] |
| <a id="moteur.etat_par_phase"></a>état des moteurs selon la phase (`moteur.etat_par_phase`) | A1 : allumés, en poupe, A2 : allumés, en poupe, B : éteints, en poupe, A3 : allumés, en proue | sourcé | actuel | 2026-05 | [t74653641-079], [t74556255-059], [t74556255-060] |  | [08] |
| <a id="moteur.puissance"></a>puissance motrice (`moteur.puissance`) — A1, A2 et A3 | ~ 10 PW | sourcé | actuel | 2026-11 | [t75539719-002], [t74653641-042], [t73105002-012], [t56998013-018], [pdf-t43183187-01-138] | 4 EW (2009-05) | [08], [11], [12], [19] |
| <a id="moteur.vitesse_ejection_a1"></a>vitesse d'éjection u, phase A1 (`moteur.vitesse_ejection_a1`) — A1 | 867 km/s | sourcé | actuel | 2026-05 | [t74653641-043], [t74556255-030], [t56998013-024], [fs-5731383-022], [pdf-t43183187-01-139] | 10000 km/s (2005-07) ; 15000 km/s (2005-11) ; 11750 km/s (2011-11) ; 5648 km/s (2012-08) | [08], [20] |
| <a id="moteur.vitesse_ejection_a2_debut"></a>vitesse d'éjection u au début de A2, égale à la vitesse de l'arche (`moteur.vitesse_ejection_a2_debut`) — A2, début | 1380 km/s | sourcé | actuel | 2026-05 | [t74653641-061], [t74653641-055], [t74556255-035] |  | [08] |
| <a id="moteur.vitesse_ejection_a2_fin"></a>vitesse d'éjection u à la fin de A2, égale à la vitesse de l'arche (`moteur.vitesse_ejection_a2_fin`) — A2, fin | 3000 km/s | sourcé | actuel | 2026-05 | [t74653641-062], [t74653641-055], [t74556255-035] |  | [08] |
| <a id="moteur.vitesse_ejection_a3"></a>vitesse d'éjection u, phase A3 (`moteur.vitesse_ejection_a3`) — A3 | 4800 km/s | sourcé | actuel | 2026-05 | [t74653641-071], [t74556255-043], [t56998013-047], [fs-5731383-041], [pdf-t43183187-01-141] |  | [08], [20] |
| <a id="moteur.rapport_ejection_a1"></a>rapport optimal de la vitesse d'éjection à la vitesse atteinte, phase A1 (`moteur.rapport_ejection_a1`) — A1 | 0,6275 | sourcé | actuel | 2015-09 | [pdf-t43183187-01-027], [pdf-t43183187-01-018], [fs-4136719-019] | 1,255 (2012-08) | [08] |
| <a id="moteur.rapport_ejection_a3"></a>rapport de la vitesse d'éjection à la vitesse de croisière, phase A3 (`moteur.rapport_ejection_a3`) — A3 | ~ 1,6 | sourcé | actuel | 2015-09 | [pdf-t43183187-01-049], [pdf-t43183187-01-021], [pdf-t43183187-01-028] |  | [08] |
| <a id="moteur.debit_a1"></a>débit de masse éjectée q, phase A1 (`moteur.debit_a1`) — A1 | ~ 27 t/s | sourcé | actuel | 2026-05 | [t74653641-044], [t74556255-031], [t56998013-025], [fs-5731383-023], [pdf-t43183187-01-142] | 5,2 t/s (2008-05) ; 25 t/s (2013-09) | [08], [10], [14] |
| <a id="moteur.poussee_a1"></a>poussée T, phase A1 (`moteur.poussee_a1`) — A1 | ~ 2,4 Mtf | sourcé | actuel | 2026-05 | [t74653641-045], [t74556255-032], [t56998013-026], [fs-5731383-024], [pdf-t43183187-01-145] | 350 GN (2006-02) ; 100 Mtf (2006-06) ; 8 Mtf (2007-02) ; 14 Mtf (2013-09) | [08], [20] |
| <a id="moteur.debit_a2_debut"></a>débit de masse éjectée q, phase A2, début (`moteur.debit_a2_debut`) — A2, début | ~ 10,5 t/s | sourcé | actuel | 2026-05 | [t74653641-056], [t74556255-036], [fs-5731383-031], [pdf-t43183187-01-143] |  | [08] |
| <a id="moteur.poussee_a2_debut"></a>poussée T, phase A2, début (`moteur.poussee_a2_debut`) — A2, début | ~ 1,5 Mtf | sourcé | actuel | 2026-05 | [t74653641-058], [t74556255-037], [fs-5731383-032], [pdf-t43183187-01-146] |  | [08] |
| <a id="moteur.debit_a2_fin"></a>débit de masse éjectée q, phase A2, fin (`moteur.debit_a2_fin`) — A2, fin | ~ 2,2 t/s | sourcé | actuel | 2026-05 | [t74653641-057], [t74556255-036], [fs-5731383-031], [pdf-t43183187-01-143] |  | [08] |
| <a id="moteur.poussee_a2_fin"></a>poussée T, phase A2, fin (`moteur.poussee_a2_fin`) — A2, fin | ~ 0,7 Mtf | sourcé | actuel | 2026-05 | [t74653641-059], [t74556255-037], [fs-5731383-032], [pdf-t43183187-01-146] |  | [08], [12] |
| <a id="moteur.debit_a3"></a>débit de masse éjectée q, phase A3 (`moteur.debit_a3`) — A3 | ~ 0,9 t/s | sourcé | actuel | 2026-05 | [t74653641-072], [t74556255-044], [fs-5731383-042], [pdf-t43183187-01-144] |  | [08] |
| <a id="moteur.poussee_a3"></a>poussée T, phase A3 (`moteur.poussee_a3`) — A3 | ~ 0,4 Mtf | sourcé | actuel | 2026-05 | [t74653641-073], [t74556255-045], [fs-5731383-043], [pdf-t43183187-01-147] |  | [08] |
| <a id="moteur.nombre"></a>nombre de moteurs (alvéoles) sur la corolle (`moteur.nombre`) | ≈ 93312 | sourcé | actuel | 2013-06 | [cs-90077-005], [fs-4537064-032], [t33711338-006], [fs-3930704-003], [cs-86270-010] | 1 (2005-07) ; 10000000 (2006-01) | [09] |
| <a id="moteur.nombre_par_hexagone"></a>nombre de moteurs par grand hexagone (`moteur.nombre_par_hexagone`) | 54 | sourcé | actuel | 2008-04 | [cs-90077-002] | 60 (2008-03) | [09] |
| <a id="moteur.pavage"></a>disposition des moteurs (`moteur.pavage`) | alvéoles hexagonales jointives, qui pavent chaque pétale | sourcé | actuel | 2019-02 | [t55774363-050], [t14656056-020], [cs-86270-007], [t55913254-006] |  |  |
| <a id="moteur.largeur_alveole"></a>largeur d'une alvéole, entre deux côtés opposés (`moteur.largeur_alveole`) | 50 m | déduit | actuel | 2013-06 | [cs-90077-005], [t55774363-054] |  | [09] |
| <a id="moteur.ouverture"></a>diamètre d'ouverture d'un moteur (`moteur.ouverture`) | 30 m | sourcé | actuel | 2008-03 | [cs-86270-021] | 5 m (2006-01) | [09] |
| <a id="moteur.puissance_unitaire"></a>puissance moyenne par moteur (`moteur.puissance_unitaire`) | 107 GW | déduit | actuel | 2026-11 | [t75539719-002], [cs-90077-005] | 25000 GW (2008-03) ; 50000 GW (2008-04) ; 5200 GW (2008-05) | [08] |
| <a id="moteur.temperature_foyer"></a>température au centre de la réaction (`moteur.temperature_foyer`) | ≈ 1000000000 K | sourcé | actuel | 2026-08 | [t75137647-002], [fs-4537064-039], [cs-90077-007] |  | [08] |
| <a id="moteur.plasma_absorbant"></a>température du plasma qui entoure le foyer et arrête rayons X, gamma et neutrons (`moteur.plasma_absorbant`) | ≈ 20000 K | sourcé | envisage | 2015-05 | [t42070447-017], [t42070447-018], [t14656056-014], [cs-112268-031] |  | [08], [11] |
| <a id="moteur.rayonnement_jet"></a>rayonnements émis en phase motrice (`moteur.rayonnement_jet`) | lumière visible éblouissante, ultraviolet, rayons X et gamma, ondes radio synchrotron, neutrons, sauf au freinage | sourcé | actuel | 2026-05 | [t31375394-004], [t31375394-003], [cs-90077-008], [t16839090-005], [t74653641-003] |  |  |
| <a id="moteur.jet_trace"></a>ce que laisse la propulsion derrière l'arche (`moteur.jet_trace`) | une traînée de plasma en expansion | sourcé | actuel | 2019-06 | [t56743822-001] |  | [08] |
| <a id="moteur.couleur_jet"></a>couleur du jet à l'écran (`moteur.couleur_jet`) | blanc bleuté très lumineux à la sortie des alvéoles, qui pâlit vers un mauve clair diffus | extrapolé | actuel | 2012-02 | [fs-3930449-004], [t16839090-005], [t42070447-019] |  | [08] |
| <a id="moteur.direction_jet"></a>direction du jet (`moteur.direction_jet`) | parallèle à l'axe : vers l'arrière en A1 et A2, vers la cible en A3 | sourcé | actuel | 2015-02 | [fs-4477172-065], [sp-article-fr-199], [sp-686-022], [cs-46026-020], [t41167093-006] |  | [08], [09], [14] |
| <a id="corolle.definition"></a>ce qu'est la corolle (`corolle.definition`) | surface motrice en couronne de douze pétales plats, immobile, haubanée à la pointe du mât | sourcé | actuel | 2019-12 | [t58377840-004], [t49830828-005], [fs-4477172-020], [sn-arche-interstellaire-article-213] | anneau moteur conique, à 45° (2005-11) ; deux corolles de panneaux de glace, une en poupe, une en proue (2006-06) ; une seule corolle, déplacée pour le freinage (2008-04) | [09] |
| <a id="corolle.nombre"></a>nombre de corolles motrices (`corolle.nombre`) | 1 | sourcé | actuel | 2013-04 | [fs-4477172-018], [t14646181-004] | 2 (2006-06) |  |
| <a id="corolle.nombre_petales"></a>nombre de pétales (`corolle.nombre_petales`) | 12 | sourcé | actuel | 2019-02 | [t55774363-049], [t49841072-044], [pdf-t43183187-01-101], [cs-113885-006], [sp-290-009] |  | [02], [09] |
| <a id="corolle.angle_axe"></a>angle entre les pétales et l'axe (`corolle.angle_axe`) | 30 ° | sourcé | actuel | 2019-02 | [t42071033-063], [fs-4597112-012], [fs-3737252-039], [t55774363-048] | 45 ° (2005-11) | [02], [09] |
| <a id="corolle.rayon_interieur"></a>rayon au petit bord des pétales (`corolle.rayon_interieur`) | 5000 m | déduit | actuel | 2019-02 | [t55774363-048], [fs-4597112-034] |  | [02], [09] |
| <a id="corolle.longueur_axiale"></a>longueur de la corolle le long de l'axe (`corolle.longueur_axiale`) | 5200 m | déduit | actuel | 2019-02 | [t42071033-062], [t42071033-063] |  | [09] |
| <a id="corolle.surface"></a>surface motrice totale (`corolle.surface`) | 204 km² | sourcé | actuel | 2015-05 | [t42071033-067], [fs-4597112-028], [fs-3737252-064], [t42070447-025] | 155 km² (2008-09) | [09] |
| <a id="corolle.nombre_hexagones"></a>nombre de grands hexagones sur toute la corolle (`corolle.nombre_hexagones`) | 1728 | déduit | actuel | 2008-04 | [cs-90077-003], [cs-90077-005] |  | [09] |
| <a id="corolle.densite_puissance"></a>puissance motrice par unité de surface (`corolle.densite_puissance`) | 49 MW/m² | déduit | actuel | 2026-11 | [t75539719-002], [t42071033-067] | 50000 MW/m² (2008-04) ; 20000 MW/m² (2011-07) | [08] |
| <a id="corolle.temperature"></a>température de rayonnement de la corolle (`corolle.temperature`) | ~ 6000 K | sourcé | actuel | 2016-11 | [fs-5744621-023], [pdf-t43183187-01-167], [fs-5744621-021], [fs-5744621-022] |  | [08], [09], [11] |
| <a id="corolle.structure"></a>structure porteuse (`corolle.structure`) | filet de câbles tendus dont chaque nœud porte un moteur ; tout travaille en traction, presque rien n'est rigide | sourcé | actuel | 2017-05 | [t49830828-005], [fs-4477172-020], [fs-3930704-004], [sp-694-012], [sn-arche-interstellaire-article-212] | épais panneaux de glace carburant creusés d'alvéoles (2006-06) | [09] |
| <a id="corolle.materiau"></a>matériaux (`corolle.materiau`) | carbone et métaux | sourcé | actuel | 2016-11 | [fs-5744621-039], [pdf-t43183187-01-177] |  | [09] |
| <a id="corolle.rotation"></a>rotation (`corolle.rotation`) | aucune : la corolle est fixe, comme le mât | sourcé | actuel | 2012-08 | [sn-arche-de-gilgamesh-023], [t14640506-004], [t8585114-002], [cs-46026-003] |  | [09] |
| <a id="corolle.orientation_max"></a>inclinaison possible de la corolle avec le mât (`corolle.orientation_max`) | ≤ 10 ° | sourcé | actuel | 2007-04 | [sp-692-014], [sp-ce164-020] |  |  |
| <a id="corolle.couleur_allumee"></a>aspect allumé (`corolle.couleur_allumee`) — A1, A2, A3 | blanc éblouissant, mosaïque serrée de cellules hexagonales lumineuses | sourcé | actuel | 2015-09 | [pdf-t43183187-01-247], [pdf-t43183187-01-060], [t16839090-005], [t16839090-007] |  | [09] |
| <a id="corolle.couleur_eteinte"></a>aspect éteint (`corolle.couleur_eteinte`) — B | gris clair | sourcé | actuel | 2012-03 | [fs-3934122-021], [t14640506-021], [sn-arche-interstellaire-article-228] |  | [09], [16] |
| <a id="corolle.effectif_bascule"></a>personnes mobilisées pour passer la corolle en proue (`corolle.effectif_bascule`) — entre l'accélération et le freinage | ≈ 10000 hab | sourcé | envisage | 2017-05 | [t49830828-013] |  |  |
| <a id="corolle.duree_bascule"></a>durée du passage de la corolle et du bouclier (`corolle.duree_bascule`) — entre l'accélération et le freinage | quelques mois | sourcé | envisage | 2017-05 | [t49830828-012] |  |  |
| <a id="corolle.bascule"></a>passage de la corolle de la poupe à la proue (`corolle.bascule`) — entre l'accélération et le freinage | les attaches des haubans passent de la pointe du mât de poupe à celle du mât de proue et la corolle se retourne vers l'avant ; les moteurs sont désassemblés puis réassemblés en proue | sourcé | actuel | 2026-05 | [t74653641-078], [t49830828-006], [t49830828-001], [t49830828-011], [fs-4477172-021] | retournement de la corolle de proue, déjà en place, en tirant sur les câbles (2006-06) ; moteurs retirés câble par câble et reposés sur le mât avant, sans perte de motricité (2013-04) | [09] |
| <a id="corolle.bascule_rayon_bord"></a>rayon du petit bord des pétales pendant le passage (`corolle.bascule_rayon_bord`) — bascule | 5200 m | extrapolé | actuel | 2017-05 | [t49830828-006] |  | [09] |
| <a id="corolle.bascule_rayon_max"></a>rayon hors tout au milieu du passage, pétales à plat (`corolle.bascule_rayon_max`) — bascule | 11200 m | extrapolé | actuel | 2017-05 | [t49830828-006] |  | [09] |
| <a id="petale.forme"></a>forme d'un pétale (`petale.forme`) | trapèze isocèle plat, petit côté vers l'axe, pavé d'hexagones | sourcé | actuel | 2019-02 | [t55774363-050], [t42071033-065], [t49841072-065], [fs-5744621-030] |  | [09] |
| <a id="petale.petit_cote"></a>petit côté, du côté du corps (`petale.petit_cote`) | 1790 m | sourcé | actuel | 2019-02 | [t55774363-051], [t49841072-045], [pdf-t43183187-01-102], [fs-4597112-024], [fs-3737252-060] |  | [09] |
| <a id="petale.grand_cote"></a>grand côté, au bord extérieur (`petale.grand_cote`) | 3900 m | sourcé | actuel | 2019-02 | [t55774363-052], [t49841072-046], [pdf-t43183187-01-103], [fs-4597112-025], [fs-3737252-061] |  | [09] |
| <a id="petale.longueur"></a>longueur (`petale.longueur`) | 6000 m | sourcé | actuel | 2019-02 | [t55774363-053], [t49841072-047], [t42071033-062], [fs-4597112-026], [fs-3737252-062] |  | [09] |
| <a id="petale.surface"></a>surface d'un pétale (`petale.surface`) | 17 km² | sourcé | actuel | 2019-02 | [t55774363-054], [t42071033-066], [fs-4597112-027], [fs-3737252-063] |  | [09] |
| <a id="petale.nombre_hexagones"></a>nombre de grands hexagones par pétale (`petale.nombre_hexagones`) | 144 | sourcé | actuel | 2008-04 | [cs-90077-003], [cs-86270-009] |  | [09] |
| <a id="petale.largeur_hexagone"></a>largeur d'un grand hexagone, entre deux côtés opposés (`petale.largeur_hexagone`) | 370 m | déduit | actuel | 2008-04 | [cs-90077-003], [t55774363-054] |  | [09] |
| <a id="petale.decalage_angulaire"></a>angle entre la verticale du plan et le milieu du premier pétale (`petale.decalage_angulaire`) | 15 ° | déduit | actuel | 2019-02 | [t55774363-048], [t8574490-004] |  | [09] |
| <a id="petale.intervalle_interieur"></a>vide entre deux pétales voisins, au petit bord (`petale.intervalle_interieur`) | 860 m | déduit | actuel | 2019-02 | [t55774363-051], [t55774363-049] |  | [09] |
| <a id="petale.intervalle_exterieur"></a>vide entre deux pétales voisins, au grand bord (`petale.intervalle_exterieur`) | 370 m | déduit | actuel | 2019-02 | [t55774363-052], [t55774363-049] |  | [09] |
| <a id="petale.epaisseur"></a>épaisseur d'un pétale (`petale.epaisseur`) | 100 m | extrapolé | actuel | 2012-03 | [fs-3934122-021], [fs-5744621-033] | 600 m (2006-06) | [09] |
| <a id="mat.forme"></a>forme du mât (`mat.forme`) | deux fuseaux très allongés, mis bout à bout au centre du corps, chacun fait de douze tubes en couronne autour d'un axe vide, écartés au milieu et serrés aux bouts | sourcé | actuel | 2026-05 | [t55774363-055], [t74653641-101], [sp-1173-027], [fs-5731417-038], [sn-arche-de-gilgamesh-012] | un seul fuseau de 18 km, palier à la proue (2013-09) | [09] |
| <a id="mat.nombre_fuseaux"></a>nombre de fuseaux (mât de poupe, mât de proue) (`mat.nombre_fuseaux`) | 2 | déduit | actuel | 2019-02 | [t55774363-055], [fs-4595086-011] | 1 (2013-09) | [20] |
| <a id="mat.longueur_fuseau"></a>longueur d'un fuseau (`mat.longueur_fuseau`) | 12400 m | déduit | actuel | 2019-02 | [t55774363-055] | 12,5 km (2008-03) ; 12 km (2013-06) ; 18 km (2013-09) | [02], [09] |
| <a id="mat.nombre_poutres"></a>nombre de tubes par fuseau (`mat.nombre_poutres`) | 12 | sourcé | actuel | 2013-03 | [t33552735-017], [fs-1608811-004], [t17424164-017], [sp-1173-016] |  | [09] |
| <a id="mat.diametre_poutre"></a>diamètre extérieur d'un tube (`mat.diametre_poutre`) | 30 m | sourcé | actuel | 2013-09 | [fs-4595042-023], [t33552735-012], [fs-1608811-005], [t17424164-018] |  | [09] |
| <a id="mat.diametre_interieur_poutre"></a>diamètre intérieur d'un tube (`mat.diametre_interieur_poutre`) | 24 m | sourcé | actuel | 2013-03 | [t33552735-013], [sp-1173-012] |  | [09], [18] |
| <a id="mat.epaisseur_paroi_poutre"></a>épaisseur de paroi d'un tube (`mat.epaisseur_paroi_poutre`) | 3 m | sourcé | actuel | 2013-03 | [t33552735-014], [fs-1608811-006], [sp-1173-013] |  | [09] |
| <a id="mat.rayon_renflement"></a>rayon du fuseau à son plus large (`mat.rayon_renflement`) | 190 m | déduit | actuel | 2019-02 | [t55774363-055] |  | [02], [09] |
| <a id="mat.rayon_bouts"></a>rayon du cercle des axes des douze tubes, là où ils se touchent (`mat.rayon_bouts`) | 58 m | déduit | actuel | 2008-03 | [sp-1173-027], [fs-1608811-005] |  | [09] |
| <a id="mat.angle_poutres"></a>inclinaison des tubes sur l'axe, près des bouts (`mat.angle_poutres`) | ~ 2 ° | sourcé | actuel | 2008-03 | [fs-1608811-012] |  | [09] |
| <a id="mat.materiau"></a>matériau du mât (`mat.materiau`) | carbone | sourcé | actuel | 2016-11 | [fs-5744621-038], [pdf-t43183187-01-176], [fs-4537064-045], [t33552735-003] |  | [09] |
| <a id="mat.rotation"></a>rotation du mât (`mat.rotation`) | aucune : fixe, il traverse le corps tournant | sourcé | actuel | 2013-09 | [fs-4595042-047], [fs-675343-002], [t8818089-006] |  | [09] |
| <a id="mat.travail"></a>façon de travailler (`mat.travail`) | seul élément de l'arche en compression | sourcé | actuel | 2013-06 | [fs-4537064-052], [sn-arche-interstellaire-article-216], [sp-690-008] |  | [09] |
| <a id="mat.debattement"></a>angle dont le mât peut s'écarter de l'axe (`mat.debattement`) | ≤ 10 ° | sourcé | actuel | 2013-09 | [fs-4595042-003], [fs-3927662-002], [fs-4537064-017], [t14640506-010] | 5 ° (2006-07) ; 3 ° (2013-09) | [09] |
| <a id="mat.masse"></a>masse des deux fuseaux (`mat.masse`) | 0,13 Gt | déduit | actuel | 2013-03 | [t33552735-005], [t33552735-013] | 0,52 Gt (2013-03) | [09], [10] |
| <a id="mat.resistance_poutre"></a>poussée qu'un tube supporte avant de flamber (`mat.resistance_poutre`) | 4,7 GN | déduit | actuel | 2013-03 | [t33552735-011], [t33552735-015] | 10 GN (2013-03) | [09], [14] |
| <a id="mat.poussee_par_poutre"></a>poussée portée par chaque tube aujourd'hui, au plus fort (`mat.poussee_par_poutre`) — A1 | 1,96 GN | déduit | actuel | 2026-05 | [t74653641-045], [t33552735-017] | 6,5 GN (2013-03) | [09] |
| <a id="mat.poussee_par_poutre_proxima"></a>poussée portée par chaque tube dans le voyage vers Proxima, au plus fort (`mat.poussee_par_poutre_proxima`) — A1, voyage vers Proxima | 2,83 GN | déduit | actuel | 2026-05 | [t74653641-045], [t33552735-017] |  | [14] |
| <a id="cables.haubans_corolle_diametre_proxima"></a>diamètre de chaque faisceau de haubans de la corolle pour le voyage vers Proxima (`cables.haubans_corolle_diametre_proxima`) — voyage vers Proxima | 3,2 m | déduit | actuel | 2026-05 | [t74653641-045] |  | [09], [14] |
| <a id="mat.colliers"></a>maintien des douze tubes (`mat.colliers`) | colliers de section carrée sur chaque tube, traversés par un faisceau de câbles qui les relie entre eux, répétés sur toute la longueur | sourcé | actuel | 2015-09 | [pdf-t43183187-01-245], [pdf-t43183187-01-246], [sp-1173-024], [sp-1173-020], [t16839090-001] | rotule au milieu de chaque fuseau (2005-11) | [09] |
| <a id="mat.nombre_colliers"></a>nombre de cerclages de câbles par fuseau (`mat.nombre_colliers`) | 11 | extrapolé | actuel | 2008-03 | [sp-1173-024] |  | [09] |
| <a id="palier.principe"></a>rôle et type du palier central (`palier.principe`) | palier magnétique supraconducteur, à géométrie sphérique (rotule), qui passe la poussée du mât fixe au corps tournant sans frottement | sourcé | actuel | 2013-06 | [fs-4537064-048], [t33552735-022], [t33552735-063], [sp-692-013], [t33552735-021] | un palier de chaque côté, au bout du moyeu (2005-11) ; 3 x 2 paliers annulaires de plusieurs centaines de mètres, au niveau des brides (2006-05) ; un point de poussée unique au barycentre (2006-06) | [09] |
| <a id="palier.nombre"></a>nombre de paliers de poussée en service (`palier.nombre`) | 1 | sourcé | actuel | 2012-08 | [sn-arche-interstellaire-article-203], [fs-4595042-049], [sn-arche-de-gilgamesh-018] | 6 (2006-05) |  |
| <a id="palier.diametre"></a>diamètre du palier central (`palier.diametre`) | ~ 25 m | sourcé | actuel | 2013-03 | [sp-article-fr-187], [sn-arche-interstellaire-article-204], [t33552735-030] | 100 m (2007-04) | [09] |
| <a id="palier.champ"></a>champ magnétique du palier (`palier.champ`) | 18 T | sourcé | actuel | 2013-03 | [t33552735-029], [sp-1093-009], [fs-979292-009] | 5 T (2007-04) | [09] |
| <a id="palier.charge_dimensionnement"></a>poussée prise pour dimensionner le palier (`palier.charge_dimensionnement`) | ≈ 100 GN | sourcé | actuel | 2013-03 | [t33552735-025], [sp-1093-005], [fs-979292-005] |  |  |
| <a id="palier.champ_necessaire"></a>champ suffisant pour la poussée actuelle sur un palier de 25 m (`palier.champ_necessaire`) — A1 | 11 T | déduit | actuel | 2026-05 | [t74653641-045], [t33552735-030] |  | [09] |
| <a id="palier.emplacement"></a>emplacement du palier central (`palier.emplacement`) | sur l'axe, au centre du corps, là où les deux fuseaux du mât se rejoignent | déduit | actuel | 2026-05 | [t55774363-055], [fs-4595042-050], [sn-arche-interstellaire-article-246], [sp-article-fr-303] | 7300 m en avant du milieu du corps (2013-09) ; à la proue, au bout du mât unique (2013-09) | [09] |
| <a id="palier.nombre_disques"></a>disques serrés au cœur du palier (`palier.nombre_disques`) | 3 | sourcé | actuel | 2012-08 | [sn-arche-interstellaire-article-257] |  | [09] |
| <a id="palier.diametre_bagues"></a>diamètre des deux bagues qui resserrent les câbles de part et d'autre du palier (`palier.diametre_bagues`) | 53 m | déduit | actuel | 2013-09 | [fs-4595042-062], [fs-3934122-045] |  | [09] |
| <a id="palier.ecart_bagues"></a>distance entre les deux bagues (`palier.ecart_bagues`) | 50 m | déduit | actuel | 2013-09 | [fs-4595042-062], [fs-3934122-045] |  | [09] |
| <a id="palier.segments"></a>nombre de segments supraconducteurs, en étoile (`palier.segments`) | 12 | sourcé | actuel | 2013-03 | [t33552735-033], [sp-1093-012], [t33552735-034] |  | [09] |
| <a id="palier.jeux"></a>nombre de jeux complets (`palier.jeux`) | 4 | sourcé | actuel | 2013-03 | [t33552735-036], [sp-1093-014] |  | [09] |
| <a id="palier.niveaux_securite"></a>niveaux de sécurité, du premier au dernier recours (`palier.niveaux_securite`) | palier supraconducteur, relais entre les quatre jeux, palier à aimants permanents, au repos, palier mécanique téflon, glace, téflon, arrêt des moteurs | sourcé | actuel | 2013-03 | [t33552735-033], [t33552735-041], [t33552735-054], [t33552735-061], [t33552735-060] |  | [09] |
| <a id="palier.coquilles_secours"></a>coquilles semi-sphériques étagées du palier de secours, de chaque côté (`palier.coquilles_secours`) | 3 | sourcé | envisage | 2013-03 | [t33552735-046], [t33552735-047], [t33552735-048], [t33552735-053] |  |  |
| <a id="palier.rayon_secours"></a>rayon d'un palier à aimants permanents pour la poussée actuelle (`palier.rayon_secours`) | 137 m | déduit | envisage | 2026-05 | [t33552735-023], [t33552735-027], [t74653641-045] | 280 m (2013-03) |  |
| <a id="cage_ecureuil.definition"></a>ce qu'est la cage d'écureuil (`cage_ecureuil.definition`) | cage de tiges parallèles à l'axe, qui entoure le mât et le palier dans le tunnel, tourne avec le corps et lui passe la poussée | sourcé | actuel | 2013-09 | [fs-4595042-004], [fs-4595042-005], [fs-4595042-052], [t8814303-005], [fs-4598135-047] |  | [02], [09] |
| <a id="cage_ecureuil.nombre_tiges"></a>nombre de tiges (`cage_ecureuil.nombre_tiges`) | 12 | déduit | actuel | 2013-09 | [fs-4595042-052], [fs-3934122-037] |  | [09] |
| <a id="cage_ecureuil.rayon"></a>rayon de la cage (`cage_ecureuil.rayon`) | 240 m | déduit | actuel | 2019-07 | [fs-3934122-037], [t57003057-006] |  | [09] |
| <a id="cage_ecureuil.longueur"></a>longueur de la cage (`cage_ecureuil.longueur`) | 3700 m | extrapolé | actuel | 2013-09 | [fs-4595042-053], [fs-4595042-007] |  | [09] |
| <a id="cage_ecureuil.nombre_anneaux"></a>nombre d'anneaux porte-câbles (`cage_ecureuil.nombre_anneaux`) | 6 | sourcé | actuel | 2013-09 | [fs-4595042-054], [fs-3934122-039], [t33552392-079] |  | [09] |
| <a id="cage_ecureuil.position_anneaux"></a>positions des anneaux le long de l'axe (`cage_ecureuil.position_anneaux`) | -1800, -1700, -1600, 1600, 1700, 1800 m | extrapolé | actuel | 2013-09 | [fs-4595042-054] |  | [09] |
| <a id="cage_ecureuil.materiau"></a>matériau de la cage (`cage_ecureuil.materiau`) | structure manufacturée, non organique ; carbone | extrapolé | actuel | 2021-06 | [fs-4595042-005], [t63140159-002] |  |  |
| <a id="cables.chemin_poussee"></a>chemin de la poussée (`cables.chemin_poussee`) | alvéoles, filet de câbles du pétale, haubans, pointe arrière du mât, tubes du mât, palier central, câbles du palier, en X, anneaux de la cage d'écureuil, brides de paroi, paroi du corps | sourcé | actuel | 2013-09 | [fs-4595042-051], [fs-4595042-056], [sn-arche-interstellaire-article-217], [cs-46026-017], [fs-4598135-047] |  | [09] |
| <a id="cables.materiau"></a>matériau des câbles de poussée (`cables.materiau`) | fibre de carbone | sourcé | actuel | 2013-06 | [fs-4537064-044], [fs-1608811-014] |  | [09] |
| <a id="cables.contrainte"></a>contrainte admise dans les câbles (`cables.contrainte`) | 600 MPa | sourcé | actuel | 2008-03 | [fs-1608811-019] |  | [09] |
| <a id="cables.haubans_corolle_nombre"></a>nombre de faisceaux de haubans entre la pointe du mât et la corolle (`cables.haubans_corolle_nombre`) | 12 | sourcé | actuel | 2015-09 | [pdf-t43183187-01-179], [fs-5744621-045] |  | [09] |
| <a id="cables.haubans_corolle_attaches"></a>points d'attache par faisceau, du petit au grand bord (`cables.haubans_corolle_attaches`) | 4 | extrapolé | actuel | 2007-02 | [sp-290-005], [sn-arche-interstellaire-article-213], [sp-692-025] |  | [09] |
| <a id="cables.haubans_corolle_tension"></a>tension totale dans les haubans de la corolle (`cables.haubans_corolle_tension`) — A1 | 40 GN | déduit | actuel | 2026-05 | [t74653641-045], [t55774363-055] |  | [09] |
| <a id="cables.haubans_corolle_section"></a>section totale des haubans de la corolle (`cables.haubans_corolle_section`) | 66 m² | déduit | actuel | 2026-05 | [fs-1608811-019], [t74653641-045] |  | [09] |
| <a id="cables.haubans_corolle_diametre"></a>diamètre équivalent d'un faisceau de haubans (`cables.haubans_corolle_diametre`) | 2,6 m | déduit | actuel | 2026-05 | [fs-1608811-019], [pdf-t43183187-01-179] |  | [09] |
| <a id="cables.haubans_proue"></a>haubans du bouclier carburant (`cables.haubans_proue`) | faisceau de câbles tendus de la sphère des métaux, à la pointe avant du mât, au bord de la face avant du bouclier | sourcé | actuel | 2019-02 | [t55774363-059], [t49841072-056], [fs-5731417-040], [pdf-t43183187-01-185] |  | [09] |
| <a id="cables.haubans_proue_traction"></a>traction du bouclier carburant sur ses câbles (`cables.haubans_proue_traction`) — A1, début | 2,2 Mtf | déduit | actuel | 2026-05 | [t31322528-012], [t74653641-046] | 15 Mtf (2012-08) | [09] |
| <a id="cables.mat_nombre"></a>nombre de câbles qui cerclent le mât (`cables.mat_nombre`) | 36 | sourcé | actuel | 2008-03 | [fs-1608811-024], [fs-1608811-025] |  | [09] |
| <a id="cables.mat_diametre"></a>diamètre d'un câble du mât (`cables.mat_diametre`) | 70 cm | sourcé | actuel | 2008-03 | [fs-1608811-022] |  | [09] |
| <a id="cables.mat_section"></a>section de câble au travail autour du mât (`cables.mat_section`) | ~ 4 m² | sourcé | actuel | 2008-03 | [fs-1608811-020] |  | [09] |
| <a id="cables.brides_paroi"></a>brides de paroi (`cables.brides_paroi`) | faisceaux obliques croisés, des anneaux de la cage jusqu'à des plaques en lentille ancrées sur la paroi du tunnel | sourcé | actuel | 2013-09 | [fs-4595042-056], [t30748051-081], [sn-arche-interstellaire-article-218] |  | [09] |
| <a id="cables.manoeuvre"></a>façon de manœuvrer (`cables.manoeuvre`) | comme sur un voilier : on attache et détache des filins, on les renvoie par des poulies, on les enroule sur des cabestans | sourcé | actuel | 2017-05 | [t49830828-011], [sp-686-017], [sp-692-030] |  | [09] |

[cs-112268-031]: references-astronautique.md#cs-112268-031
[cs-113885-006]: references-astronautique.md#cs-113885-006
[cs-46026-003]: references-astronautique.md#cs-46026-003
[cs-46026-017]: references-astronautique.md#cs-46026-017
[cs-46026-020]: references-astronautique.md#cs-46026-020
[cs-86270-007]: references-astronautique.md#cs-86270-007
[cs-86270-009]: references-astronautique.md#cs-86270-009
[cs-86270-010]: references-astronautique.md#cs-86270-010
[cs-86270-021]: references-astronautique.md#cs-86270-021
[cs-90077-002]: references-astronautique.md#cs-90077-002
[cs-90077-003]: references-astronautique.md#cs-90077-003
[cs-90077-005]: references-astronautique.md#cs-90077-005
[cs-90077-007]: references-astronautique.md#cs-90077-007
[cs-90077-008]: references-astronautique.md#cs-90077-008
[fs-1608811-004]: references-futura-2008.md#fs-1608811-004
[fs-1608811-005]: references-futura-2008.md#fs-1608811-005
[fs-1608811-006]: references-futura-2008.md#fs-1608811-006
[fs-1608811-012]: references-futura-2008.md#fs-1608811-012
[fs-1608811-014]: references-futura-2008.md#fs-1608811-014
[fs-1608811-019]: references-futura-2008.md#fs-1608811-019
[fs-1608811-020]: references-futura-2008.md#fs-1608811-020
[fs-1608811-022]: references-futura-2008.md#fs-1608811-022
[fs-1608811-024]: references-futura-2008.md#fs-1608811-024
[fs-1608811-025]: references-futura-2008.md#fs-1608811-025
[fs-3737252-039]: references-futura-2011.md#fs-3737252-039
[fs-3737252-060]: references-futura-2011.md#fs-3737252-060
[fs-3737252-061]: references-futura-2011.md#fs-3737252-061
[fs-3737252-062]: references-futura-2011.md#fs-3737252-062
[fs-3737252-063]: references-futura-2011.md#fs-3737252-063
[fs-3737252-064]: references-futura-2011.md#fs-3737252-064
[fs-3927662-002]: references-futura-2012.md#fs-3927662-002
[fs-3930449-004]: references-futura-2012.md#fs-3930449-004
[fs-3930704-003]: references-futura-2012.md#fs-3930704-003
[fs-3930704-004]: references-futura-2012.md#fs-3930704-004
[fs-3934122-021]: references-futura-2012.md#fs-3934122-021
[fs-3934122-037]: references-futura-2012.md#fs-3934122-037
[fs-3934122-039]: references-futura-2012.md#fs-3934122-039
[fs-3934122-045]: references-futura-2012.md#fs-3934122-045
[fs-4136719-019]: references-futura-2012.md#fs-4136719-019
[fs-4477172-018]: references-futura-2013.md#fs-4477172-018
[fs-4477172-020]: references-futura-2013.md#fs-4477172-020
[fs-4477172-021]: references-futura-2013.md#fs-4477172-021
[fs-4477172-065]: references-futura-2013.md#fs-4477172-065
[fs-4537064-017]: references-futura-2013.md#fs-4537064-017
[fs-4537064-032]: references-futura-2013.md#fs-4537064-032
[fs-4537064-039]: references-futura-2013.md#fs-4537064-039
[fs-4537064-044]: references-futura-2013.md#fs-4537064-044
[fs-4537064-045]: references-futura-2013.md#fs-4537064-045
[fs-4537064-048]: references-futura-2013.md#fs-4537064-048
[fs-4537064-052]: references-futura-2013.md#fs-4537064-052
[fs-4595042-003]: references-futura-2013.md#fs-4595042-003
[fs-4595042-004]: references-futura-2013.md#fs-4595042-004
[fs-4595042-005]: references-futura-2013.md#fs-4595042-005
[fs-4595042-007]: references-futura-2013.md#fs-4595042-007
[fs-4595042-023]: references-futura-2013.md#fs-4595042-023
[fs-4595042-047]: references-futura-2013.md#fs-4595042-047
[fs-4595042-049]: references-futura-2013.md#fs-4595042-049
[fs-4595042-050]: references-futura-2013.md#fs-4595042-050
[fs-4595042-051]: references-futura-2013.md#fs-4595042-051
[fs-4595042-052]: references-futura-2013.md#fs-4595042-052
[fs-4595042-053]: references-futura-2013.md#fs-4595042-053
[fs-4595042-054]: references-futura-2013.md#fs-4595042-054
[fs-4595042-056]: references-futura-2013.md#fs-4595042-056
[fs-4595042-062]: references-futura-2013.md#fs-4595042-062
[fs-4595086-011]: references-futura-2013.md#fs-4595086-011
[fs-4597112-012]: references-futura-2013.md#fs-4597112-012
[fs-4597112-024]: references-futura-2013.md#fs-4597112-024
[fs-4597112-025]: references-futura-2013.md#fs-4597112-025
[fs-4597112-026]: references-futura-2013.md#fs-4597112-026
[fs-4597112-027]: references-futura-2013.md#fs-4597112-027
[fs-4597112-028]: references-futura-2013.md#fs-4597112-028
[fs-4597112-034]: references-futura-2013.md#fs-4597112-034
[fs-4598135-047]: references-futura-2013.md#fs-4598135-047
[fs-5731383-016]: references-futura-2016.md#fs-5731383-016
[fs-5731383-022]: references-futura-2016.md#fs-5731383-022
[fs-5731383-023]: references-futura-2016.md#fs-5731383-023
[fs-5731383-024]: references-futura-2016.md#fs-5731383-024
[fs-5731383-031]: references-futura-2016.md#fs-5731383-031
[fs-5731383-032]: references-futura-2016.md#fs-5731383-032
[fs-5731383-041]: references-futura-2016.md#fs-5731383-041
[fs-5731383-042]: references-futura-2016.md#fs-5731383-042
[fs-5731383-043]: references-futura-2016.md#fs-5731383-043
[fs-5731417-038]: references-futura-2016.md#fs-5731417-038
[fs-5731417-040]: references-futura-2016.md#fs-5731417-040
[fs-5744621-021]: references-futura-2016.md#fs-5744621-021
[fs-5744621-022]: references-futura-2016.md#fs-5744621-022
[fs-5744621-023]: references-futura-2016.md#fs-5744621-023
[fs-5744621-030]: references-futura-2016.md#fs-5744621-030
[fs-5744621-033]: references-futura-2016.md#fs-5744621-033
[fs-5744621-038]: references-futura-2016.md#fs-5744621-038
[fs-5744621-039]: references-futura-2016.md#fs-5744621-039
[fs-5744621-045]: references-futura-2016.md#fs-5744621-045
[fs-675343-002]: references-futura-2006.md#fs-675343-002
[fs-979292-005]: references-futura-2007.md#fs-979292-005
[fs-979292-009]: references-futura-2007.md#fs-979292-009
[pdf-t43183187-01-018]: references-pdf.md#pdf-t43183187-01-018
[pdf-t43183187-01-021]: references-pdf.md#pdf-t43183187-01-021
[pdf-t43183187-01-027]: references-pdf.md#pdf-t43183187-01-027
[pdf-t43183187-01-028]: references-pdf.md#pdf-t43183187-01-028
[pdf-t43183187-01-046]: references-pdf.md#pdf-t43183187-01-046
[pdf-t43183187-01-049]: references-pdf.md#pdf-t43183187-01-049
[pdf-t43183187-01-060]: references-pdf.md#pdf-t43183187-01-060
[pdf-t43183187-01-101]: references-pdf.md#pdf-t43183187-01-101
[pdf-t43183187-01-102]: references-pdf.md#pdf-t43183187-01-102
[pdf-t43183187-01-103]: references-pdf.md#pdf-t43183187-01-103
[pdf-t43183187-01-138]: references-pdf.md#pdf-t43183187-01-138
[pdf-t43183187-01-139]: references-pdf.md#pdf-t43183187-01-139
[pdf-t43183187-01-141]: references-pdf.md#pdf-t43183187-01-141
[pdf-t43183187-01-142]: references-pdf.md#pdf-t43183187-01-142
[pdf-t43183187-01-143]: references-pdf.md#pdf-t43183187-01-143
[pdf-t43183187-01-144]: references-pdf.md#pdf-t43183187-01-144
[pdf-t43183187-01-145]: references-pdf.md#pdf-t43183187-01-145
[pdf-t43183187-01-146]: references-pdf.md#pdf-t43183187-01-146
[pdf-t43183187-01-147]: references-pdf.md#pdf-t43183187-01-147
[pdf-t43183187-01-167]: references-pdf.md#pdf-t43183187-01-167
[pdf-t43183187-01-176]: references-pdf.md#pdf-t43183187-01-176
[pdf-t43183187-01-177]: references-pdf.md#pdf-t43183187-01-177
[pdf-t43183187-01-179]: references-pdf.md#pdf-t43183187-01-179
[pdf-t43183187-01-185]: references-pdf.md#pdf-t43183187-01-185
[pdf-t43183187-01-245]: references-pdf.md#pdf-t43183187-01-245
[pdf-t43183187-01-246]: references-pdf.md#pdf-t43183187-01-246
[pdf-t43183187-01-247]: references-pdf.md#pdf-t43183187-01-247
[sn-arche-de-gilgamesh-012]: references-pages.md#sn-arche-de-gilgamesh-012
[sn-arche-de-gilgamesh-018]: references-pages.md#sn-arche-de-gilgamesh-018
[sn-arche-de-gilgamesh-023]: references-pages.md#sn-arche-de-gilgamesh-023
[sn-arche-interstellaire-article-066]: references-pages.md#sn-arche-interstellaire-article-066
[sn-arche-interstellaire-article-203]: references-pages.md#sn-arche-interstellaire-article-203
[sn-arche-interstellaire-article-204]: references-pages.md#sn-arche-interstellaire-article-204
[sn-arche-interstellaire-article-212]: references-pages.md#sn-arche-interstellaire-article-212
[sn-arche-interstellaire-article-213]: references-pages.md#sn-arche-interstellaire-article-213
[sn-arche-interstellaire-article-216]: references-pages.md#sn-arche-interstellaire-article-216
[sn-arche-interstellaire-article-217]: references-pages.md#sn-arche-interstellaire-article-217
[sn-arche-interstellaire-article-218]: references-pages.md#sn-arche-interstellaire-article-218
[sn-arche-interstellaire-article-228]: references-pages.md#sn-arche-interstellaire-article-228
[sn-arche-interstellaire-article-246]: references-pages.md#sn-arche-interstellaire-article-246
[sn-arche-interstellaire-article-257]: references-pages.md#sn-arche-interstellaire-article-257
[sp-1093-005]: references-strangepaths.md#sp-1093-005
[sp-1093-009]: references-strangepaths.md#sp-1093-009
[sp-1093-012]: references-strangepaths.md#sp-1093-012
[sp-1093-014]: references-strangepaths.md#sp-1093-014
[sp-1173-012]: references-strangepaths.md#sp-1173-012
[sp-1173-013]: references-strangepaths.md#sp-1173-013
[sp-1173-016]: references-strangepaths.md#sp-1173-016
[sp-1173-020]: references-strangepaths.md#sp-1173-020
[sp-1173-024]: references-strangepaths.md#sp-1173-024
[sp-1173-027]: references-strangepaths.md#sp-1173-027
[sp-290-005]: references-strangepaths.md#sp-290-005
[sp-290-009]: references-strangepaths.md#sp-290-009
[sp-686-017]: references-strangepaths.md#sp-686-017
[sp-686-022]: references-strangepaths.md#sp-686-022
[sp-690-008]: references-strangepaths.md#sp-690-008
[sp-692-013]: references-strangepaths.md#sp-692-013
[sp-692-014]: references-strangepaths.md#sp-692-014
[sp-692-025]: references-strangepaths.md#sp-692-025
[sp-692-030]: references-strangepaths.md#sp-692-030
[sp-694-012]: references-strangepaths.md#sp-694-012
[sp-article-fr-187]: references-pages.md#sp-article-fr-187
[sp-article-fr-199]: references-pages.md#sp-article-fr-199
[sp-article-fr-303]: references-pages.md#sp-article-fr-303
[sp-ce164-020]: references-strangepaths.md#sp-ce164-020
[t14640506-004]: references-hfr-2008.md#t14640506-004
[t14640506-010]: references-hfr-2008.md#t14640506-010
[t14640506-021]: references-hfr-2008.md#t14640506-021
[t14646181-004]: references-hfr-2008.md#t14646181-004
[t14656056-014]: references-hfr-2008.md#t14656056-014
[t14656056-020]: references-hfr-2008.md#t14656056-020
[t16839090-001]: references-hfr-2008.md#t16839090-001
[t16839090-005]: references-hfr-2008.md#t16839090-005
[t16839090-007]: references-hfr-2008.md#t16839090-007
[t17424164-017]: references-hfr-2009.md#t17424164-017
[t17424164-018]: references-hfr-2009.md#t17424164-018
[t30748051-081]: references-hfr-2012.md#t30748051-081
[t31322528-012]: references-hfr-2012.md#t31322528-012
[t31375394-003]: references-hfr-2012.md#t31375394-003
[t31375394-004]: references-hfr-2012.md#t31375394-004
[t33552392-079]: references-hfr-2013.md#t33552392-079
[t33552735-003]: references-hfr-2013.md#t33552735-003
[t33552735-005]: references-hfr-2013.md#t33552735-005
[t33552735-011]: references-hfr-2013.md#t33552735-011
[t33552735-012]: references-hfr-2013.md#t33552735-012
[t33552735-013]: references-hfr-2013.md#t33552735-013
[t33552735-014]: references-hfr-2013.md#t33552735-014
[t33552735-015]: references-hfr-2013.md#t33552735-015
[t33552735-017]: references-hfr-2013.md#t33552735-017
[t33552735-021]: references-hfr-2013.md#t33552735-021
[t33552735-022]: references-hfr-2013.md#t33552735-022
[t33552735-023]: references-hfr-2013.md#t33552735-023
[t33552735-025]: references-hfr-2013.md#t33552735-025
[t33552735-027]: references-hfr-2013.md#t33552735-027
[t33552735-029]: references-hfr-2013.md#t33552735-029
[t33552735-030]: references-hfr-2013.md#t33552735-030
[t33552735-033]: references-hfr-2013.md#t33552735-033
[t33552735-034]: references-hfr-2013.md#t33552735-034
[t33552735-036]: references-hfr-2013.md#t33552735-036
[t33552735-041]: references-hfr-2013.md#t33552735-041
[t33552735-046]: references-hfr-2013.md#t33552735-046
[t33552735-047]: references-hfr-2013.md#t33552735-047
[t33552735-048]: references-hfr-2013.md#t33552735-048
[t33552735-053]: references-hfr-2013.md#t33552735-053
[t33552735-054]: references-hfr-2013.md#t33552735-054
[t33552735-060]: references-hfr-2013.md#t33552735-060
[t33552735-061]: references-hfr-2013.md#t33552735-061
[t33552735-063]: references-hfr-2013.md#t33552735-063
[t33711338-006]: references-hfr-2013.md#t33711338-006
[t41167093-006]: references-hfr-2015.md#t41167093-006
[t42070447-017]: references-hfr-2015.md#t42070447-017
[t42070447-018]: references-hfr-2015.md#t42070447-018
[t42070447-019]: references-hfr-2015.md#t42070447-019
[t42070447-025]: references-hfr-2015.md#t42070447-025
[t42070447-026]: references-hfr-2015.md#t42070447-026
[t42071033-062]: references-hfr-2015.md#t42071033-062
[t42071033-063]: references-hfr-2015.md#t42071033-063
[t42071033-065]: references-hfr-2015.md#t42071033-065
[t42071033-066]: references-hfr-2015.md#t42071033-066
[t42071033-067]: references-hfr-2015.md#t42071033-067
[t49828372-007]: references-hfr-2017.md#t49828372-007
[t49828372-008]: references-hfr-2017.md#t49828372-008
[t49830828-001]: references-hfr-2017.md#t49830828-001
[t49830828-005]: references-hfr-2017.md#t49830828-005
[t49830828-006]: references-hfr-2017.md#t49830828-006
[t49830828-011]: references-hfr-2017.md#t49830828-011
[t49830828-012]: references-hfr-2017.md#t49830828-012
[t49830828-013]: references-hfr-2017.md#t49830828-013
[t49841072-044]: references-hfr-2017.md#t49841072-044
[t49841072-045]: references-hfr-2017.md#t49841072-045
[t49841072-046]: references-hfr-2017.md#t49841072-046
[t49841072-047]: references-hfr-2017.md#t49841072-047
[t49841072-056]: references-hfr-2017.md#t49841072-056
[t49841072-065]: references-hfr-2017.md#t49841072-065
[t55774363-048]: references-hfr-2019.md#t55774363-048
[t55774363-049]: references-hfr-2019.md#t55774363-049
[t55774363-050]: references-hfr-2019.md#t55774363-050
[t55774363-051]: references-hfr-2019.md#t55774363-051
[t55774363-052]: references-hfr-2019.md#t55774363-052
[t55774363-053]: references-hfr-2019.md#t55774363-053
[t55774363-054]: references-hfr-2019.md#t55774363-054
[t55774363-055]: references-hfr-2019.md#t55774363-055
[t55774363-059]: references-hfr-2019.md#t55774363-059
[t55913254-001]: references-hfr-2019.md#t55913254-001
[t55913254-006]: references-hfr-2019.md#t55913254-006
[t55913254-009]: references-hfr-2019.md#t55913254-009
[t56725817-016]: references-hfr-2019.md#t56725817-016
[t56725817-018]: references-hfr-2019.md#t56725817-018
[t56743822-001]: references-hfr-2019.md#t56743822-001
[t56998013-018]: references-hfr-2019.md#t56998013-018
[t56998013-024]: references-hfr-2019.md#t56998013-024
[t56998013-025]: references-hfr-2019.md#t56998013-025
[t56998013-026]: references-hfr-2019.md#t56998013-026
[t56998013-047]: references-hfr-2019.md#t56998013-047
[t57003057-006]: references-hfr-2019.md#t57003057-006
[t58377840-004]: references-hfr-2019.md#t58377840-004
[t63140159-002]: references-hfr-2021.md#t63140159-002
[t63140159-003]: references-hfr-2021.md#t63140159-003
[t63140159-004]: references-hfr-2021.md#t63140159-004
[t73105002-012]: references-hfr-2025.md#t73105002-012
[t74556255-030]: references-hfr-2026.md#t74556255-030
[t74556255-031]: references-hfr-2026.md#t74556255-031
[t74556255-032]: references-hfr-2026.md#t74556255-032
[t74556255-035]: references-hfr-2026.md#t74556255-035
[t74556255-036]: references-hfr-2026.md#t74556255-036
[t74556255-037]: references-hfr-2026.md#t74556255-037
[t74556255-043]: references-hfr-2026.md#t74556255-043
[t74556255-044]: references-hfr-2026.md#t74556255-044
[t74556255-045]: references-hfr-2026.md#t74556255-045
[t74556255-059]: references-hfr-2026.md#t74556255-059
[t74556255-060]: references-hfr-2026.md#t74556255-060
[t74653641-003]: references-hfr-2026.md#t74653641-003
[t74653641-007]: references-hfr-2026.md#t74653641-007
[t74653641-009]: references-hfr-2026.md#t74653641-009
[t74653641-024]: references-hfr-2026.md#t74653641-024
[t74653641-025]: references-hfr-2026.md#t74653641-025
[t74653641-026]: references-hfr-2026.md#t74653641-026
[t74653641-027]: references-hfr-2026.md#t74653641-027
[t74653641-042]: references-hfr-2026.md#t74653641-042
[t74653641-043]: references-hfr-2026.md#t74653641-043
[t74653641-044]: references-hfr-2026.md#t74653641-044
[t74653641-045]: references-hfr-2026.md#t74653641-045
[t74653641-046]: references-hfr-2026.md#t74653641-046
[t74653641-055]: references-hfr-2026.md#t74653641-055
[t74653641-056]: references-hfr-2026.md#t74653641-056
[t74653641-057]: references-hfr-2026.md#t74653641-057
[t74653641-058]: references-hfr-2026.md#t74653641-058
[t74653641-059]: references-hfr-2026.md#t74653641-059
[t74653641-061]: references-hfr-2026.md#t74653641-061
[t74653641-062]: references-hfr-2026.md#t74653641-062
[t74653641-071]: references-hfr-2026.md#t74653641-071
[t74653641-072]: references-hfr-2026.md#t74653641-072
[t74653641-073]: references-hfr-2026.md#t74653641-073
[t74653641-078]: references-hfr-2026.md#t74653641-078
[t74653641-079]: references-hfr-2026.md#t74653641-079
[t74653641-101]: references-hfr-2026.md#t74653641-101
[t75137647-001]: references-hfr-2026.md#t75137647-001
[t75137647-002]: references-hfr-2026.md#t75137647-002
[t75137647-004]: references-hfr-2026.md#t75137647-004
[t75539719-002]: references-hfr-2026.md#t75539719-002
[t75539719-003]: references-hfr-2026.md#t75539719-003
[t8574490-004]: references-hfr-2006.md#t8574490-004
[t8585114-002]: references-hfr-2006.md#t8585114-002
[t8814303-005]: references-hfr-2006.md#t8814303-005
[t8818089-006]: references-hfr-2006.md#t8818089-006
[01]: ../01-vue-d-ensemble.md
[02]: ../02-geometrie-et-rotation.md
[08]: ../08-propulsion.md
[09]: ../09-corolle-mat-et-palier.md
[10]: ../10-masses-et-carburant.md
[11]: ../11-energie-et-chaleur.md
[12]: ../12-protection-et-risques.md
[14]: ../14-mission-et-trajectoire.md
[16]: ../16-arrivee.md
[18]: ../18-liaisons-et-vaisseaux-annexes.md
[19]: ../19-variantes-etudiees.md
[20]: ../20-chronologie.md
