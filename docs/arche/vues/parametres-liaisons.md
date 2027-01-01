<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Navigation, communications et vaisseaux annexes

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/liaisons.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="communications.principe"></a>moyen de la liaison avec la Terre (`communications.principe`) | faisceau laser direct, dans l'infrarouge proche ; le Soleil servant en plus de lentille gravitationnelle est la solution d'avenir | sourcé | actuel | 2018-12 | [t55290202-001], [t55290202-002], [t53525291-064], [t67011549-001], [sp-ce163-003] | radio ; un radiotélescope suffit (2005-09) | [18] |
| <a id="communications.longueur_onde"></a>longueur d'onde du laser (`communications.longueur_onde`) | ~ 1 µm | sourcé | actuel | 2018-12 | [t55290202-006], [t53559156-001], [sn-arche-interstellaire-article-425], [cs-38667-005] |  | [18] |
| <a id="communications.puissance"></a>puissance émise par le laser (`communications.puissance`) | ≈ 1 MW | sourcé | actuel | 2018-12 | [t55290202-013], [t53525291-069], [t17607784-003], [fs-3177265-009] | 1 kW (2007-01) | [18] |
| <a id="communications.puissance_personnelle"></a>puissance qui donne à chaque archonaute un lien suivi avec la Terre (`communications.puissance_personnelle`) — à moins de 30 à 40 années-lumière | ≈ 1 GW | sourcé | envisage | 2012-07 | [fs-4097070-025], [t26218254-014], [sp-c223621-025] |  | [18] |
| <a id="communications.rayon_faisceau_emission"></a>rayon du faisceau à la sortie de l'émetteur (`communications.rayon_faisceau_emission`) | 1 m | sourcé | actuel | 2018-12 | [t55290202-007], [t53558326-006], [fs-4536142-041] |  | [18] |
| <a id="communications.divergence"></a>demi-angle de divergence du faisceau (`communications.divergence`) | 3,18e-07 rad | déduit | actuel | 2018-12 | [t55290202-005] |  | [18] |
| <a id="communications.rayon_faisceau_10al"></a>rayon du faisceau à 10 années-lumière (`communications.rayon_faisceau_10al`) | ~ 30000000 km | sourcé | actuel | 2018-06 | [t53559156-003] |  | [18] |
| <a id="communications.surface_reception"></a>surface du récepteur, côté Terre (`communications.surface_reception`) | 10000 m² | sourcé | actuel | 2018-12 | [t55290202-010], [t53558326-009], [fs-4536142-044], [t17607784-007] | radiotélescope de 100 m de diamètre (2007-01) | [18] |
| <a id="communications.eclairement_1al"></a>éclairement reçu au centre du faisceau, à 1 année-lumière (`communications.eclairement_1al`) | 7e-14 W/m² | sourcé | actuel | 2018-12 | [t55290202-011], [t53558326-010], [fs-4536142-045] |  | [18] |
| <a id="communications.photons_par_impulsion"></a>photons à recevoir pour un bit (`communications.photons_par_impulsion`) | ≈ 100 | sourcé | actuel | 2018-12 | [t55290202-004], [fs-4536142-039], [fs-4097070-006] |  | [18] |
| <a id="communications.debit_theorique_1al"></a>débit théorique à 1 année-lumière, en bits par seconde (`communications.debit_theorique_1al`) — 1 MW | ~ 35000000 | sourcé | actuel | 2018-12 | [t55290202-013], [t53558326-012], [fs-4536142-047] |  | [18] |
| <a id="communications.debit_1al"></a>débit utile à 1 année-lumière, en bits par seconde (`communications.debit_1al`) — 1 MW | ≈ 10000000 | sourcé | actuel | 2018-12 | [t55290202-014], [t53558326-013], [fs-4536142-048], [fs-4097070-016] |  | [18] |
| <a id="communications.debit_10al"></a>débit à 10 années-lumière, en bits par seconde (`communications.debit_10al`) — 1 MW | ≈ 100000 | sourcé | actuel | 2018-12 | [t55290202-015], [t53558326-014], [fs-4536142-049] |  | [18] |
| <a id="communications.debit_destination"></a>débit à la distance de la destination, en bits par seconde (`communications.debit_destination`) — 1 MW, Epsilon Eridani | ≈ 91000 | déduit | actuel | 2018-12 | [t55290202-014] |  | [18] |
| <a id="communications.debit_proxima"></a>débit à la distance de Proxima, en bits par seconde (`communications.debit_proxima`) — 1 MW, voyage vers Proxima | ≈ 550000 | déduit | actuel | 2018-12 | [t55290202-014] |  |  |
| <a id="communications.debit_100al"></a>débit à 100 années-lumière avec 1 GW, en bits par seconde (`communications.debit_100al`) — 1 GW | ≈ 1000000 | sourcé | envisage | 2011-04 | [t26218254-010], [sp-c223621-022] |  | [18] |
| <a id="communications.pointage"></a>précision de pointage demandée (`communications.pointage`) | ≈ 1e-09 rad | sourcé | actuel | 2011-04 | [t26218254-005] | 0,02 seconde d'angle, soit 1e-7 rad (2007-01) | [18] |
| <a id="communications.delai_aller"></a>temps que met un message à parvenir, à la destination (`communications.delai_aller`) | 10,5 an | déduit | actuel | 2013-06 | [fs-4536142-058], [fs-3740343-008], [t17365760-003] |  | [14], [18] |
| <a id="communications.delai_aller_proxima"></a>temps que met un message à parvenir, à Proxima (`communications.delai_aller_proxima`) — voyage vers Proxima | 4,25 an | déduit | actuel | 2013-06 | [fs-4536142-058] |  |  |
| <a id="communications.delai_reponse"></a>temps entre un message et sa réponse, à la destination (`communications.delai_reponse`) | 21 an | déduit | actuel | 2013-06 | [fs-4536142-059], [t17365760-004] |  | [18] |
| <a id="communications.distance_echange_personnel"></a>distance au-delà de laquelle un aller-retour dépasse une vie (`communications.distance_echange_personnel`) | ≤ 50 al | sourcé | actuel | 2012-07 | [fs-4097070-028], [t26218254-017], [sp-c223621-027] |  | [18] |
| <a id="communications.contenu"></a>ce que transporte la liaison (`communications.contenu`) | position de l'arche, état civil, histoire et chronique, un quotidien, photos de tous, synthèses des connaissances et actualités, dans les deux sens | sourcé | actuel | 2018-12 | [t55290202-019], [t53558326-019], [fs-4536142-054], [fs-4097070-024] |  |  |
| <a id="communications.organisation"></a>partage du débit (`communications.organisation`) | centralisé, avec une pile de priorités ; voix et image personnelles de temps à autre, texte peut-être à volonté | sourcé | envisage | 2018-12 | [t55290202-018], [t53558326-017], [fs-4536142-052] |  | [18] |
| <a id="communications.codage"></a>codage du signal (`communications.codage`) | numérique, redondant, avec codes de correction, faute de pouvoir demander une réémission | sourcé | actuel | 2018-12 | [t55290202-016], [t53558326-015], [t55290202-003] |  |  |
| <a id="communications.correspondants"></a>correspondants terrestres par archonaute (`communications.correspondants`) | ≈ 10 | sourcé | actuel | 2012-07 | [fs-3740343-010], [fs-4097070-033] |  | [18] |
| <a id="communications.emplacement_emetteur"></a>place de l'émetteur laser sur l'arche (`communications.emplacement_emetteur`) | à la pointe arrière du mât, sur l'axe, tourné vers la Terre | extrapolé | actuel | 2027-01 | [cs-108134-003], [t31375394-002] |  | [18] |
| <a id="lentille.principe"></a>antenne gravitationnelle (`lentille.principe`) | le Soleil courbe les ondes et les concentre sur la demi-droite opposée à l'arche ; il agit comme une antenne en anneau de son propre diamètre | sourcé | envisage | 2022-10 | [t67011549-001], [t60274962-001], [t55290202-022], [t30474412-001] |  | [18] |
| <a id="lentille.sens"></a>sens de la liaison avec l'arche en mouvement (`lentille.sens`) | dans les deux sens | sourcé | envisage | 2012-06 | [t30474412-003], [t30506882-002] | descendante seulement, de l'arche vers la Terre (2011-10) | [18] |
| <a id="lentille.distance_min"></a>distance minimale du relais au Soleil (`lentille.distance_min`) | ≥ 550 UA | sourcé | envisage | 2018-12 | [t55290202-023], [t53558326-025], [fs-4536142-019] |  | [18] |
| <a id="lentille.distance_relais"></a>distance du Soleil où l'auteur place l'antenne d'écoute (`lentille.distance_relais`) | ~ 700 UA | sourcé | envisage | 2013-03 | [t33767417-058], [t28163402-012], [fs-3752053-001] |  | [18] |
| <a id="lentille.precision_position"></a>précision de position du relais, sur deux axes (`lentille.precision_position`) | ≈ 10 m | sourcé | envisage | 2013-06 | [fs-4536142-023], [t28163402-013], [t30474412-002] |  | [18] |
| <a id="lentille.frequence"></a>fréquence du calcul de liaison (`lentille.frequence`) | 32 GHz | sourcé | envisage | 2020-07 | [t55290202-035], [t28163402-019], [t60280981-004] |  | [18] |
| <a id="lentille.gain"></a>gain apporté par le Soleil (`lentille.gain`) | 12400000 | déduit | envisage | 2011-10 | [t28163402-021] |  | [18] |
| <a id="lentille.antenne_diametre"></a>diamètre de l'antenne d'émission au loin (`lentille.antenne_diametre`) | 12 m | sourcé | envisage | 2018-12 | [t55290202-029], [t53558326-030], [t28163402-007] |  |  |
| <a id="lentille.antenne_epaisseur"></a>épaisseur de cette antenne, en Mylar (`lentille.antenne_epaisseur`) | 1 µm | sourcé | envisage | 2018-12 | [t55290202-031], [t28163402-009] |  | [18] |
| <a id="lentille.antenne_masse"></a>masse de cette antenne (`lentille.antenne_masse`) | ~ 150 g | sourcé | envisage | 2018-12 | [t55290202-032], [t28163402-010] |  | [18] |
| <a id="lentille.debit"></a>débit de l'exemple, en bits par seconde (`lentille.debit`) — depuis Alpha du Centaure | 32000 | sourcé | envisage | 2018-12 | [t55290202-036], [t28163402-020] |  | [18] |
| <a id="lentille.puissance"></a>puissance d'émission avec une seule lentille (`lentille.puissance`) — depuis Alpha du Centaure, 32 kbit/s, antenne de 12 m | ~ 40 W | sourcé | envisage | 2018-12 | [t55290202-034], [t53558326-034], [t28163402-018] |  | [18] |
| <a id="lentille.puissance_pont"></a>puissance d'émission avec une lentille à chaque bout, ou pont radio (`lentille.puissance_pont`) — une antenne derrière chaque étoile ; donc après l'arrivée | ~ 0,0001 W | sourcé | envisage | 2018-12 | [t55290202-038], [t53558326-038], [t28163402-023] |  | [18] |
| <a id="proue.contenu"></a>ce qui se trouve à la proue au départ (`proue.contenu`) — A1, A2 et B | face avant du bouclier carburant, télescopes et paraboles radar posés sur cette face, haubans vers la pointe du mât, sphère des métaux à la pointe | sourcé | actuel | 2019-02 | [t55774363-020], [t55774363-056], [t17424164-026], [fs-4537064-027], [t43293132-018] |  | [18] |
| <a id="proue.telescopes_nombre"></a>nombre de grands télescopes (`proue.telescopes_nombre`) | 12 | sourcé | actuel | 2009-02 | [t17424164-026], [sp-c143-002] | télescopes en orbite autour de l'arche (2005-07) ; une douzaine, au bout des pétales de la corolle avant (2007-02) | [18] |
| <a id="proue.telescopes_diametre"></a>diamètre des paraboles d'observation (`proue.telescopes_diametre`) | ≈ 1 km | sourcé | envisage | 2014-11 | [t40103369-005] | plusieurs centaines de mètres (2007-02) | [18] |
| <a id="proue.telescopes_diametre_trace"></a>diamètre à dessiner pour chaque télescope (`proue.telescopes_diametre_trace`) | 1000 m | extrapolé | actuel | 2027-01 | [t40103369-005], [t17424164-026] |  | [18] |
| <a id="proue.telescopes_rayon_cercle"></a>rayon du cercle où dessiner les télescopes (`proue.telescopes_rayon_cercle`) | 2200 m | extrapolé | actuel | 2027-01 | [t17424164-026] |  | [18] |
| <a id="proue.miroir_geant"></a>diamètre du miroir géant imaginé à la proue (`proue.miroir_geant`) | ≈ 7 km | sourcé | envisage | 2019-06 | [t56839105-010] |  | [18] |
| <a id="proue.conditions_observation"></a>qualités du lieu d'observation (`proue.conditions_observation`) | micropesanteur, vide, froid cryogénique, obscurité, appui sur une structure | sourcé | actuel | 2019-06 | [t56839105-009], [t40103369-006], [sp-c143-004] |  | [18] |
| <a id="proue.observatoire_domaine"></a>ce que voit l'observatoire (`proue.observatoire_domaine`) | tout le spectre électromagnétique ; le système de destination et les systèmes voisins, pendant tout le trajet | sourcé | actuel | 2014-11 | [t27342949-024], [t38300570-007], [t40103369-004] |  |  |
| <a id="proue.sphere_role"></a>rôle de la sphère de proue (`proue.sphere_role`) | réserve de métaux | sourcé | actuel | 2019-02 | [t43293132-018], [t55774363-056] |  | [18] |
| <a id="proue.sphere_rayon"></a>rayon de la sphère à dessiner (`proue.sphere_rayon`) | ≈ 70 m | déduit | actuel | 2019-02 | [t55774363-057], [t55774363-058] |  | [02], [18] |
| <a id="proue.freinage"></a>état de la proue pendant le freinage (`proue.freinage`) — A3 | corolle motrice à la place de la glace ; ni bouclier ni place connue pour les télescopes | sourcé | actuel | 2026-04 | [t74556255-011] |  | [18] |
| <a id="pilotage.salles_nombre"></a>nombre de salles de pilotage fixes (`pilotage.salles_nombre`) | ≥ 4 | déduit | envisage | 2013-06 | [fs-4537064-064], [fs-4537064-065], [fs-4537064-066] |  | [18] |
| <a id="pilotage.commandes"></a>commande des moteurs pendant le voyage (`pilotage.commandes`) | marche ou arrêt, quatre fois en tout : allumer et éteindre à l'accélération, puis au freinage | sourcé | envisage | 2013-06 | [fs-4537064-010], [fs-4537064-006] |  | [18] |
| <a id="pilotage.changement_cap"></a>façon de changer de direction (`pilotage.changement_cap`) | en crabe : la poussée s'incline, l'arche se décale sans tourner, son axe restant parallèle à lui-même | sourcé | actuel | 2017-05 | [t8790495-002], [fs-670746-010], [sn-arche-interstellaire-article-262], [t49830828-004] |  | [14], [18] |
| <a id="pilotage.reperes"></a>repères de navigation (`pilotage.reperes`) | étoiles proches, par leur parallaxe, effet Doppler et aberration des étoiles, fond radio cosmologique, repère absolu de vitesse | sourcé | actuel | 2012-06 | [sn-trajet-de-l-arche-075], [sn-trajet-de-l-arche-082], [sn-trajet-de-l-arche-085], [sn-trajet-de-l-arche-086], [sn-trajet-de-l-arche-087] |  |  |
| <a id="pilotage.anisotropie_cmb"></a>écart du fond radio cosmologique entre l'avant et l'arrière, à la vitesse de pointe (`pilotage.anisotropie_cmb`) | 1 % | déduit | actuel | 2012-06 | [sn-trajet-de-l-arche-089] | 1,5 % (2012-06) | [18] |
| <a id="navette.types"></a>les familles de navettes (`navette.types`) | navette de service : coque d'eau sur câbles, entre l'arrière du corps, la corolle et le Moyeu, navette atmosphérique : vaisseau de débarquement et de déplacement spatial | sourcé | actuel | 2020-06 | [t60093543-001], [t30533724-001], [t17424164-020], [sp-1329-004] |  |  |
| <a id="navette.service_places"></a>places d'une navette de service (`navette.service_places`) | 6 | sourcé | actuel | 2012-06 | [t30533724-002], [t30532391-008] |  | [18] |
| <a id="navette.service_coque"></a>nature de la navette de service (`navette.service_coque`) | coque d'eau étanche au rayonnement, avec un bras pour s'accrocher aux câbles et un petit propulseur de secours pour s'éjecter dans l'espace | sourcé | actuel | 2012-06 | [t30533724-001], [t30533724-003], [t30533724-004] |  | [18] |
| <a id="navette.service_forme"></a>forme de la navette de service (`navette.service_forme`) — récit | gros œuf oblong et massif ; une lourde porte arrière bascule et complète l'œuf | sourcé | actuel | 2012-06 | [t30532391-034], [t30532391-016], [t30532391-018], [t17860802-032] |  | [18] |
| <a id="navette.service_interieur"></a>aménagement intérieur (`navette.service_interieur`) — récit | pilote et copilote à l'avant, devant la console, banquettes basses en vis-à-vis derrière eux, ombilics d'eau reliant les scaphandres à la paroi, indicateur de remplissage d'eau, parois transparentes | sourcé | actuel | 2018-05 | [t53432851-049], [t53432851-050], [t30532391-021], [t30532391-022], [t30532391-020] |  | [18] |
| <a id="navette.service_accroche"></a>prise sur les câbles (`navette.service_accroche`) — récit | bras courts disposés en étoile, dont les poings sont des moteurs électromagnétiques qui se referment sur les câbles | sourcé | actuel | 2012-06 | [t30532391-035], [t17860802-033], [t30533724-003] |  | [18] |
| <a id="navette.service_cables"></a>nombre de câbles suivis par une navette (`navette.service_cables`) — récit | 3 | sourcé | actuel | 2012-06 | [t30532391-023], [t17860802-022] |  | [18] |
| <a id="navette.service_longueur"></a>longueur à dessiner d'une navette de service (`navette.service_longueur`) | ≈ 8 m | extrapolé | actuel | 2027-01 | [t30533724-002], [t30532391-021] |  | [18] |
| <a id="navette.trajet_bouclier"></a>longueur du trajet sur câbles, le long de la jupe du bouclier d'eau (`navette.trajet_bouclier`) | ~ 2580 m | déduit | actuel | 2019-02 | [t55774363-046], [t30532391-026] |  | [18] |
| <a id="navette.trajet_bouclier_duree"></a>durée de ce trajet (`navette.trajet_bouclier_duree`) — récit | 2 min | sourcé | actuel | 2012-06 | [t30532391-037], [t17860802-035] |  | [18] |
| <a id="navette.trajet_bouclier_vitesse"></a>vitesse moyenne sur ce trajet (`navette.trajet_bouclier_vitesse`) | 21 m/s | déduit | actuel | 2012-06 | [t30532391-037] |  | [18] |
| <a id="navette.trajet_mat"></a>trajet dans un tube du mât, du sas au Moyeu (`navette.trajet_mat`) — récit | ~ 5 km | sourcé | actuel | 2012-06 | [t30532391-070] |  | [18] |
| <a id="navette.lignes_mat"></a>lignes de câbles menant au mât (`navette.lignes_mat`) — récit | 12 | déduit | actuel | 2012-06 | [t30532391-065], [t30532391-061] |  | [18] |
| <a id="navette.espacement"></a>distance entre deux navettes sur les câbles (`navette.espacement`) — récit | 100 m | sourcé | actuel | 2012-06 | [t30532391-033], [t17860802-031] |  | [18] |
| <a id="navette.quai_depart"></a>quai des navettes de service (`navette.quai_depart`) — récit | au pied du bouclier d'eau, côté ombre, dans le vide ; la navette y attend l'arrière branché sur un sas à fenêtre | sourcé | actuel | 2012-06 | [t30532391-017], [t30532391-027], [t30532391-028], [t30532391-030], [t17860802-014] |  | [18] |
| <a id="navette.quai_haut"></a>quai du haut du bouclier (`navette.quai_haut`) — récit | petit quai d'aspect fragile au bord de la jupe, avec deux sas ; la station pivote pour lancer les navettes vers la corolle | sourcé | actuel | 2012-06 | [t30532391-111], [t30532391-044], [t30532391-046], [t30532391-047] |  | [18] |
| <a id="navette.sas_mat"></a>entrée des navettes dans un tube du mât (`navette.sas_mat`) — récit | sas rond aux bords épaissis en bourrelet fuselé, qui ressemble à un œil ; deux paupières mobiles s'ouvrent l'une après l'autre | sourcé | actuel | 2012-06 | [t30532391-066], [t30532391-067], [t30532391-069] |  | [18] |
| <a id="navette.passage_moyeu"></a>passage du mât fixe au Moyeu tournant (`navette.passage_moyeu`) — récit | hall torique ; rail circulaire, puis quatre poteaux carrés du plafond tournant saisissent la navette par les flancs et la descendent vers la périphérie | sourcé | actuel | 2012-06 | [t30532391-071], [t30532391-072], [t30532391-077], [t30532391-078], [t30532391-079] |  | [18] |
| <a id="navette.guidage"></a>conduite dans le vide (`navette.guidage`) — récit | intelligence pilote et robots de guidage, sans contrôle de l'équipage ; transpondeur et boîtes noires | sourcé | actuel | 2012-06 | [t30532391-049], [t30532391-048], [t30532391-050] |  | [18] |
| <a id="navette.debarquement_nombre"></a>nombre de navettes atmosphériques (`navette.debarquement_nombre`) | ~ 12 | sourcé | actuel | 2009-10 | [sp-1329-004], [t17424164-020], [fs-671026-016], [t8516125-035] | moins de 10 (2006-05) | [18] |
| <a id="navette.debarquement_place"></a>où sont les navettes atmosphériques (`navette.debarquement_place`) | sur le mât, à l'arrière | sourcé | actuel | 2009-02 | [fs-671026-016], [t17424164-020] |  | [18] |
| <a id="navette.debarquement_capacite"></a>passagers d'une navette atmosphérique (`navette.debarquement_capacite`) | ≤ 100 | sourcé | envisage | 2009-10 | [sp-1329-006] | 25 (2006-06) ; quelques douzaines (2008-06) | [18] |
| <a id="navette.debarquement_charge"></a>charge utile (`navette.debarquement_charge`) | ≈ 100 t | sourcé | envisage | 2008-06 | [sp-ce55404-011] |  | [18] |
| <a id="navette.debarquement_longueur"></a>longueur à dessiner d'une navette atmosphérique (`navette.debarquement_longueur`) | ≈ 60 m | extrapolé | actuel | 2027-01 | [sp-ce55404-011] |  | [18] |
| <a id="navette.debarquement_propulsion"></a>propulsion d'une navette atmosphérique (`navette.debarquement_propulsion`) | mixte, pour le vide et l'atmosphère : turboréacteur et statoréacteur à chaleur nucléaire, puis fusée à hydrogène | sourcé | envisage | 2013-07 | [fs-3011121-001], [fs-3011121-003], [sp-1329-005], [fs-4556512-001], [fs-4556512-004] | fusion (2008-06) | [18] |
| <a id="navette.debarquement_isp"></a>impulsion spécifique du moteur fusée (`navette.debarquement_isp`) | ~ 3000 s | sourcé | envisage | 2010-05 | [fs-3011121-004] |  | [18] |
| <a id="navette.debarquement_rapport_masse"></a>rapport de la masse avec carburant à la masse sèche, pour atteindre l'orbite (`navette.debarquement_rapport_masse`) — planète de masse et de rayon terrestres | ~ 1,3 | sourcé | envisage | 2010-05 | [fs-3011121-006] |  | [18] |
| <a id="navette.debarquement_vol"></a>façon de voler (`navette.debarquement_vol`) | décollage horizontal ; descente par freinage atmosphérique ; allers et retours possibles | sourcé | envisage | 2010-05 | [fs-3011121-002], [t8516125-037] |  |  |
| <a id="navette.rotations"></a>rotations par an pendant un débarquement (`navette.rotations`) | ≈ 200 | sourcé | envisage | 2006-06 | [fs-671026-018], [t8516125-031] |  | [18] |
| <a id="navette.entre_arches_duree"></a>durée maximale d'un aller-retour entre arches (`navette.entre_arches_duree`) — en essaim | ≤ 12 h | déduit | envisage | 2014-07 | [t38976009-062] |  |  |
| <a id="sonde.eclaireuse_role"></a>rôle des sondes éclaireuses (`sonde.eclaireuse_role`) | repérer au radar les corps trop petits pour le radar de proue, les vaporiser ou les percuter, alerter l'arche | sourcé | actuel | 2015-09 | [t43293132-022], [fs-4537064-025], [t17527282-085], [fs-3931239-024], [t33436839-021] |  | [12], [18] |
| <a id="sonde.eclaireuse_nombre"></a>nombre de sondes éclaireuses (`sonde.eclaireuse_nombre`) | ≈ 220 | sourcé | actuel | 2012-02 | [fs-3931239-014], [fs-3931239-018] |  | [18] |
| <a id="sonde.eclaireuse_nombre_actuel"></a>nombre de sondes qu'il faudrait avec le design actuel (`sonde.eclaireuse_nombre_actuel`) — vol libre | ≈ 25000 | déduit | actuel | 2026-05 | [fs-3929258-021], [fs-3929258-023], [fs-3931239-012] |  | [18] |
| <a id="sonde.eclaireuse_espacement"></a>écart entre deux sondes éclaireuses (`sonde.eclaireuse_espacement`) | quelques milliers de kilomètres | sourcé | actuel | 2012-02 | [fs-3931239-018] |  | [18] |
| <a id="sonde.eclaireuse_distance"></a>distance des sondes en avant de l'arche (`sonde.eclaireuse_distance`) — pleine vitesse, 4500 km/s, évitement en 2200 s | ~ 10000000 km | sourcé | actuel | 2012-02 | [fs-3929258-017] | quelques dizaines de millions de km (2009-02) | [18] |
| <a id="sonde.eclaireuse_taille"></a>taille d'une sonde éclaireuse (`sonde.eclaireuse_taille`) | ≈ 10 m | déduit | envisage | 2013-02 | [t33436839-019], [fs-3927766-012], [t17527282-021] |  | [18] |
| <a id="sonde.eclaireuse_antenne"></a>diamètre de la parabole d'une sonde éclaireuse (`sonde.eclaireuse_antenne`) | 10 m | sourcé | actuel | 2012-02 | [fs-3931239-006] |  | [18] |
| <a id="sonde.eclaireuse_radar_puissance"></a>puissance du radar d'une sonde (`sonde.eclaireuse_radar_puissance`) | 100 kW | sourcé | actuel | 2012-02 | [fs-3931239-003] |  | [18] |
| <a id="sonde.eclaireuse_radar_longueur_onde"></a>longueur d'onde du radar d'une sonde (`sonde.eclaireuse_radar_longueur_onde`) | 0,1 mm | sourcé | actuel | 2012-02 | [fs-3931239-005] |  | [18] |
| <a id="sonde.eclaireuse_portee"></a>portée de détection d'une sonde, pour un grain de 1 mm (`sonde.eclaireuse_portee`) | ~ 2800 km | sourcé | actuel | 2012-02 | [fs-3931239-012] |  | [18] |
| <a id="sonde.eclaireuse_lignes"></a>lignes de sondes (`sonde.eclaireuse_lignes`) | 2 | déduit | actuel | 2012-02 | [fs-3931239-024], [fs-3931239-025], [fs-3931239-026] |  |  |
| <a id="sonde.eclaireuse_architecture"></a>composition d'une sonde éclaireuse (`sonde.eclaireuse_architecture`) | centrale électrique à fusion, plusieurs moteurs à plasma à impulsion spécifique variable, réservoir d'hydrogène, ravitaillé auprès de l'arche, parabole radar, lasers à impulsions | sourcé | envisage | 2013-02 | [fs-3929534-006], [fs-3929534-007], [fs-3929534-008], [t33436839-021] |  | [18] |
| <a id="sonde.reconnaissance_role"></a>reconnaissance de la cible (`sonde.reconnaissance_role`) | armada de sondes automatiques envoyée avant tout départ ; aucun trajet n'est tenté sans elle | sourcé | actuel | 2024-01 | [t70023496-009], [t60280815-002], [t73105957-012], [t38300570-009] |  | [18] |
| <a id="sonde.reconnaissance_vitesse"></a>vitesse des nanosondes (`sonde.reconnaissance_vitesse`) | 0,1 c | sourcé | actuel | 2018-12 | [t55290202-027], [t38300570-010], [t53558326-028], [fs-5169701-013] |  | [18] |
| <a id="sonde.reconnaissance_nombre"></a>nombre de nanosondes (`sonde.reconnaissance_nombre`) | ≈ des milliers de milliards | sourcé | envisage | 2020-11 | [yt-fre--_orLNM-014], [t33763388-005] | des milliards (2007-07) | [18] |
| <a id="sonde.reconnaissance_taille"></a>taille d'une microsonde (`sonde.reconnaissance_taille`) | ≈ de quelques microns à une centaine de microns | sourcé | envisage | 2020-11 | [yt-fre--_orLNM-013], [t33767417-023] | sondes décamétriques avec orbiteur d'un millier de tonnes, atterrisseurs, drones et plongeurs (2005-08) | [18] |
| <a id="sonde.reconnaissance_delai"></a>attente des résultats d'une cible à 10 années-lumière (`sonde.reconnaissance_delai`) | ≈ 110 an | déduit | actuel | 2014-11 | [sp-c19690-034], [t40103369-013], [t33763388-007] |  | [16], [18] |
| <a id="sonde.reconnaissance_lancement"></a>lancement depuis l'arche, pour le voyage suivant (`sonde.reconnaissance_lancement`) | avant le freinage, par exemple par le canon électromagnétique du mât, pour profiter de la vitesse de l'arche | sourcé | envisage | 2014-05 | [t38300570-008], [t38300570-013], [t38300570-011] |  | [18] |
| <a id="sonde.reconnaissance_assemblage"></a>ce que font les microsondes (`sonde.reconnaissance_assemblage`) | se propulser par éjection de particules alpha, se rassembler en vol dans le faisceau d'un laser ultraviolet de 100 MW ou plus, s'assembler en antenne et en instruments, mesurer et transmettre par lentille gravitationnelle | sourcé | envisage | 2020-07 | [t60280815-003], [t60280815-004], [t33767417-014], [t33767417-034], [t33767417-035] |  | [18] |
| <a id="sonde.vaisseau_accompagnateur"></a>charge utile du vaisseau qui accompagne les microsondes (`sonde.vaisseau_accompagnateur`) | ≤ 1 kt | sourcé | envisage | 2013-03 | [t33767417-003], [t33767417-054] |  | [18] |
| <a id="sonde.satellites"></a>satellites d'observation autour de l'arche (`sonde.satellites`) | en orbite autour de l'arche, visités par de courts trajets spatiaux | sourcé | actuel | 2013-06 | [fs-4536149-015], [fs-4536149-026], [t7678390-016], [fs-334323-019] |  | [18] |
| <a id="flottille.ratio_alpha"></a>arches par siècle de voyage (`flottille.ratio_alpha`) | 1 | sourcé | actuel | 2026-04 | [t74552079-003], [t73867083-033] |  | [18] |
| <a id="flottille.nombre_10al"></a>nombre d'arches d'un essaim pour 10 années-lumière (`flottille.nombre_10al`) — toute la durée comptée à c/100 | 10 | sourcé | actuel | 2026-04 | [t74552079-004], [t73867083-034] | 3 (2008-11) | [18] |
| <a id="flottille.nombre_trajet_type"></a>nombre d'arches selon la même règle, pour le trajet type (`flottille.nombre_trajet_type`) — 1720 ans, arrondi au-dessus | 18 | déduit | actuel | 2026-04 | [t74552079-003], [t73867083-033] |  | [18] |
| <a id="flottille.nombre_freinage"></a>arches gardées pour le freinage (`flottille.nombre_freinage`) — 630 ans de freinage, arrondi au-dessus | 7 | sourcé | actuel | 2026-04 | [t74556255-007] |  | [18] |
| <a id="flottille.accostage"></a>passage d'une arche à l'autre (`flottille.accostage`) | par un petit sas sur le Moyeu | sourcé | actuel | 2006-06 | [fs-671108-001] |  | [18] |
| <a id="flottille.representation"></a>nombre d'arches à montrer (`flottille.representation`) | 1 | extrapolé | actuel | 2027-01 | [t74556255-007], [t74552079-004] |  |  |
| <a id="stations_services.principe"></a>petits corps lancés en avant comme réserves (`stations_services.principe`) | corps de taille kilométrique, propulsés par leurs propres centrales à fusion, croisés à intervalles réguliers | sourcé | ancien | 2005-07 | [fs-303324-004], [fs-303324-007], [fs-303324-009] |  | [18], [19] |

[cs-108134-003]: references-astronautique.md#cs-108134-003
[cs-38667-005]: references-astronautique.md#cs-38667-005
[fs-3011121-001]: references-futura-2010.md#fs-3011121-001
[fs-3011121-002]: references-futura-2010.md#fs-3011121-002
[fs-3011121-003]: references-futura-2010.md#fs-3011121-003
[fs-3011121-004]: references-futura-2010.md#fs-3011121-004
[fs-3011121-006]: references-futura-2010.md#fs-3011121-006
[fs-303324-004]: references-futura-2005.md#fs-303324-004
[fs-303324-007]: references-futura-2005.md#fs-303324-007
[fs-303324-009]: references-futura-2005.md#fs-303324-009
[fs-3177265-009]: references-futura-2010.md#fs-3177265-009
[fs-334323-019]: references-futura-2005.md#fs-334323-019
[fs-3740343-008]: references-futura-2011.md#fs-3740343-008
[fs-3740343-010]: references-futura-2011.md#fs-3740343-010
[fs-3752053-001]: references-futura-2011.md#fs-3752053-001
[fs-3927766-012]: references-futura-2012.md#fs-3927766-012
[fs-3929258-017]: references-futura-2012.md#fs-3929258-017
[fs-3929258-021]: references-futura-2012.md#fs-3929258-021
[fs-3929258-023]: references-futura-2012.md#fs-3929258-023
[fs-3929534-006]: references-futura-2012.md#fs-3929534-006
[fs-3929534-007]: references-futura-2012.md#fs-3929534-007
[fs-3929534-008]: references-futura-2012.md#fs-3929534-008
[fs-3931239-003]: references-futura-2012.md#fs-3931239-003
[fs-3931239-005]: references-futura-2012.md#fs-3931239-005
[fs-3931239-006]: references-futura-2012.md#fs-3931239-006
[fs-3931239-012]: references-futura-2012.md#fs-3931239-012
[fs-3931239-014]: references-futura-2012.md#fs-3931239-014
[fs-3931239-018]: references-futura-2012.md#fs-3931239-018
[fs-3931239-024]: references-futura-2012.md#fs-3931239-024
[fs-3931239-025]: references-futura-2012.md#fs-3931239-025
[fs-3931239-026]: references-futura-2012.md#fs-3931239-026
[fs-4097070-006]: references-futura-2012.md#fs-4097070-006
[fs-4097070-016]: references-futura-2012.md#fs-4097070-016
[fs-4097070-024]: references-futura-2012.md#fs-4097070-024
[fs-4097070-025]: references-futura-2012.md#fs-4097070-025
[fs-4097070-028]: references-futura-2012.md#fs-4097070-028
[fs-4097070-033]: references-futura-2012.md#fs-4097070-033
[fs-4536142-019]: references-futura-2013.md#fs-4536142-019
[fs-4536142-023]: references-futura-2013.md#fs-4536142-023
[fs-4536142-039]: references-futura-2013.md#fs-4536142-039
[fs-4536142-041]: references-futura-2013.md#fs-4536142-041
[fs-4536142-044]: references-futura-2013.md#fs-4536142-044
[fs-4536142-045]: references-futura-2013.md#fs-4536142-045
[fs-4536142-047]: references-futura-2013.md#fs-4536142-047
[fs-4536142-048]: references-futura-2013.md#fs-4536142-048
[fs-4536142-049]: references-futura-2013.md#fs-4536142-049
[fs-4536142-052]: references-futura-2013.md#fs-4536142-052
[fs-4536142-054]: references-futura-2013.md#fs-4536142-054
[fs-4536142-058]: references-futura-2013.md#fs-4536142-058
[fs-4536142-059]: references-futura-2013.md#fs-4536142-059
[fs-4536149-015]: references-futura-2013.md#fs-4536149-015
[fs-4536149-026]: references-futura-2013.md#fs-4536149-026
[fs-4537064-006]: references-futura-2013.md#fs-4537064-006
[fs-4537064-010]: references-futura-2013.md#fs-4537064-010
[fs-4537064-025]: references-futura-2013.md#fs-4537064-025
[fs-4537064-027]: references-futura-2013.md#fs-4537064-027
[fs-4537064-064]: references-futura-2013.md#fs-4537064-064
[fs-4537064-065]: references-futura-2013.md#fs-4537064-065
[fs-4537064-066]: references-futura-2013.md#fs-4537064-066
[fs-4556512-001]: references-futura-2013.md#fs-4556512-001
[fs-4556512-004]: references-futura-2013.md#fs-4556512-004
[fs-5169701-013]: references-futura-2015.md#fs-5169701-013
[fs-670746-010]: references-futura-2006.md#fs-670746-010
[fs-671026-016]: references-futura-2006.md#fs-671026-016
[fs-671026-018]: references-futura-2006.md#fs-671026-018
[fs-671108-001]: references-futura-2006.md#fs-671108-001
[sn-arche-interstellaire-article-262]: references-pages.md#sn-arche-interstellaire-article-262
[sn-arche-interstellaire-article-425]: references-pages.md#sn-arche-interstellaire-article-425
[sn-trajet-de-l-arche-075]: references-pages.md#sn-trajet-de-l-arche-075
[sn-trajet-de-l-arche-082]: references-pages.md#sn-trajet-de-l-arche-082
[sn-trajet-de-l-arche-085]: references-pages.md#sn-trajet-de-l-arche-085
[sn-trajet-de-l-arche-086]: references-pages.md#sn-trajet-de-l-arche-086
[sn-trajet-de-l-arche-087]: references-pages.md#sn-trajet-de-l-arche-087
[sn-trajet-de-l-arche-089]: references-pages.md#sn-trajet-de-l-arche-089
[sp-1329-004]: references-strangepaths.md#sp-1329-004
[sp-1329-005]: references-strangepaths.md#sp-1329-005
[sp-1329-006]: references-strangepaths.md#sp-1329-006
[sp-c143-002]: references-strangepaths.md#sp-c143-002
[sp-c143-004]: references-strangepaths.md#sp-c143-004
[sp-c19690-034]: references-strangepaths.md#sp-c19690-034
[sp-c223621-022]: references-strangepaths.md#sp-c223621-022
[sp-c223621-025]: references-strangepaths.md#sp-c223621-025
[sp-c223621-027]: references-strangepaths.md#sp-c223621-027
[sp-ce163-003]: references-strangepaths.md#sp-ce163-003
[sp-ce55404-011]: references-strangepaths.md#sp-ce55404-011
[t17365760-003]: references-hfr-2009.md#t17365760-003
[t17365760-004]: references-hfr-2009.md#t17365760-004
[t17424164-020]: references-hfr-2009.md#t17424164-020
[t17424164-026]: references-hfr-2009.md#t17424164-026
[t17527282-021]: references-hfr-2009.md#t17527282-021
[t17527282-085]: references-hfr-2009.md#t17527282-085
[t17607784-003]: references-hfr-2009.md#t17607784-003
[t17607784-007]: references-hfr-2009.md#t17607784-007
[t17860802-014]: references-hfr-2009.md#t17860802-014
[t17860802-022]: references-hfr-2009.md#t17860802-022
[t17860802-031]: references-hfr-2009.md#t17860802-031
[t17860802-032]: references-hfr-2009.md#t17860802-032
[t17860802-033]: references-hfr-2009.md#t17860802-033
[t17860802-035]: references-hfr-2009.md#t17860802-035
[t26218254-005]: references-hfr-2011.md#t26218254-005
[t26218254-010]: references-hfr-2011.md#t26218254-010
[t26218254-014]: references-hfr-2011.md#t26218254-014
[t26218254-017]: references-hfr-2011.md#t26218254-017
[t27342949-024]: references-hfr-2011.md#t27342949-024
[t28163402-007]: references-hfr-2011.md#t28163402-007
[t28163402-009]: references-hfr-2011.md#t28163402-009
[t28163402-010]: references-hfr-2011.md#t28163402-010
[t28163402-012]: references-hfr-2011.md#t28163402-012
[t28163402-013]: references-hfr-2011.md#t28163402-013
[t28163402-018]: references-hfr-2011.md#t28163402-018
[t28163402-019]: references-hfr-2011.md#t28163402-019
[t28163402-020]: references-hfr-2011.md#t28163402-020
[t28163402-021]: references-hfr-2011.md#t28163402-021
[t28163402-023]: references-hfr-2011.md#t28163402-023
[t30474412-001]: references-hfr-2012.md#t30474412-001
[t30474412-002]: references-hfr-2012.md#t30474412-002
[t30474412-003]: references-hfr-2012.md#t30474412-003
[t30506882-002]: references-hfr-2012.md#t30506882-002
[t30532391-008]: references-hfr-2012.md#t30532391-008
[t30532391-016]: references-hfr-2012.md#t30532391-016
[t30532391-017]: references-hfr-2012.md#t30532391-017
[t30532391-018]: references-hfr-2012.md#t30532391-018
[t30532391-020]: references-hfr-2012.md#t30532391-020
[t30532391-021]: references-hfr-2012.md#t30532391-021
[t30532391-022]: references-hfr-2012.md#t30532391-022
[t30532391-023]: references-hfr-2012.md#t30532391-023
[t30532391-026]: references-hfr-2012.md#t30532391-026
[t30532391-027]: references-hfr-2012.md#t30532391-027
[t30532391-028]: references-hfr-2012.md#t30532391-028
[t30532391-030]: references-hfr-2012.md#t30532391-030
[t30532391-033]: references-hfr-2012.md#t30532391-033
[t30532391-034]: references-hfr-2012.md#t30532391-034
[t30532391-035]: references-hfr-2012.md#t30532391-035
[t30532391-037]: references-hfr-2012.md#t30532391-037
[t30532391-044]: references-hfr-2012.md#t30532391-044
[t30532391-046]: references-hfr-2012.md#t30532391-046
[t30532391-047]: references-hfr-2012.md#t30532391-047
[t30532391-048]: references-hfr-2012.md#t30532391-048
[t30532391-049]: references-hfr-2012.md#t30532391-049
[t30532391-050]: references-hfr-2012.md#t30532391-050
[t30532391-061]: references-hfr-2012.md#t30532391-061
[t30532391-065]: references-hfr-2012.md#t30532391-065
[t30532391-066]: references-hfr-2012.md#t30532391-066
[t30532391-067]: references-hfr-2012.md#t30532391-067
[t30532391-069]: references-hfr-2012.md#t30532391-069
[t30532391-070]: references-hfr-2012.md#t30532391-070
[t30532391-071]: references-hfr-2012.md#t30532391-071
[t30532391-072]: references-hfr-2012.md#t30532391-072
[t30532391-077]: references-hfr-2012.md#t30532391-077
[t30532391-078]: references-hfr-2012.md#t30532391-078
[t30532391-079]: references-hfr-2012.md#t30532391-079
[t30532391-111]: references-hfr-2012.md#t30532391-111
[t30533724-001]: references-hfr-2012.md#t30533724-001
[t30533724-002]: references-hfr-2012.md#t30533724-002
[t30533724-003]: references-hfr-2012.md#t30533724-003
[t30533724-004]: references-hfr-2012.md#t30533724-004
[t31375394-002]: references-hfr-2012.md#t31375394-002
[t33436839-019]: references-hfr-2013.md#t33436839-019
[t33436839-021]: references-hfr-2013.md#t33436839-021
[t33763388-005]: references-hfr-2013.md#t33763388-005
[t33763388-007]: references-hfr-2013.md#t33763388-007
[t33767417-003]: references-hfr-2013.md#t33767417-003
[t33767417-014]: references-hfr-2013.md#t33767417-014
[t33767417-023]: references-hfr-2013.md#t33767417-023
[t33767417-034]: references-hfr-2013.md#t33767417-034
[t33767417-035]: references-hfr-2013.md#t33767417-035
[t33767417-054]: references-hfr-2013.md#t33767417-054
[t33767417-058]: references-hfr-2013.md#t33767417-058
[t38300570-007]: references-hfr-2014.md#t38300570-007
[t38300570-008]: references-hfr-2014.md#t38300570-008
[t38300570-009]: references-hfr-2014.md#t38300570-009
[t38300570-010]: references-hfr-2014.md#t38300570-010
[t38300570-011]: references-hfr-2014.md#t38300570-011
[t38300570-013]: references-hfr-2014.md#t38300570-013
[t38976009-062]: references-hfr-2014.md#t38976009-062
[t40103369-004]: references-hfr-2014.md#t40103369-004
[t40103369-005]: references-hfr-2014.md#t40103369-005
[t40103369-006]: references-hfr-2014.md#t40103369-006
[t40103369-013]: references-hfr-2014.md#t40103369-013
[t43293132-018]: references-hfr-2015.md#t43293132-018
[t43293132-022]: references-hfr-2015.md#t43293132-022
[t49830828-004]: references-hfr-2017.md#t49830828-004
[t53432851-049]: references-hfr-2018.md#t53432851-049
[t53432851-050]: references-hfr-2018.md#t53432851-050
[t53525291-064]: references-hfr-2018.md#t53525291-064
[t53525291-069]: references-hfr-2018.md#t53525291-069
[t53558326-006]: references-hfr-2018.md#t53558326-006
[t53558326-009]: references-hfr-2018.md#t53558326-009
[t53558326-010]: references-hfr-2018.md#t53558326-010
[t53558326-012]: references-hfr-2018.md#t53558326-012
[t53558326-013]: references-hfr-2018.md#t53558326-013
[t53558326-014]: references-hfr-2018.md#t53558326-014
[t53558326-015]: references-hfr-2018.md#t53558326-015
[t53558326-017]: references-hfr-2018.md#t53558326-017
[t53558326-019]: references-hfr-2018.md#t53558326-019
[t53558326-025]: references-hfr-2018.md#t53558326-025
[t53558326-028]: references-hfr-2018.md#t53558326-028
[t53558326-030]: references-hfr-2018.md#t53558326-030
[t53558326-034]: references-hfr-2018.md#t53558326-034
[t53558326-038]: references-hfr-2018.md#t53558326-038
[t53559156-001]: references-hfr-2018.md#t53559156-001
[t53559156-003]: references-hfr-2018.md#t53559156-003
[t55290202-001]: references-hfr-2018.md#t55290202-001
[t55290202-002]: references-hfr-2018.md#t55290202-002
[t55290202-003]: references-hfr-2018.md#t55290202-003
[t55290202-004]: references-hfr-2018.md#t55290202-004
[t55290202-005]: references-hfr-2018.md#t55290202-005
[t55290202-006]: references-hfr-2018.md#t55290202-006
[t55290202-007]: references-hfr-2018.md#t55290202-007
[t55290202-010]: references-hfr-2018.md#t55290202-010
[t55290202-011]: references-hfr-2018.md#t55290202-011
[t55290202-013]: references-hfr-2018.md#t55290202-013
[t55290202-014]: references-hfr-2018.md#t55290202-014
[t55290202-015]: references-hfr-2018.md#t55290202-015
[t55290202-016]: references-hfr-2018.md#t55290202-016
[t55290202-018]: references-hfr-2018.md#t55290202-018
[t55290202-019]: references-hfr-2018.md#t55290202-019
[t55290202-022]: references-hfr-2018.md#t55290202-022
[t55290202-023]: references-hfr-2018.md#t55290202-023
[t55290202-027]: references-hfr-2018.md#t55290202-027
[t55290202-029]: references-hfr-2018.md#t55290202-029
[t55290202-031]: references-hfr-2018.md#t55290202-031
[t55290202-032]: references-hfr-2018.md#t55290202-032
[t55290202-034]: references-hfr-2018.md#t55290202-034
[t55290202-035]: references-hfr-2018.md#t55290202-035
[t55290202-036]: references-hfr-2018.md#t55290202-036
[t55290202-038]: references-hfr-2018.md#t55290202-038
[t55774363-020]: references-hfr-2019.md#t55774363-020
[t55774363-046]: references-hfr-2019.md#t55774363-046
[t55774363-056]: references-hfr-2019.md#t55774363-056
[t55774363-057]: references-hfr-2019.md#t55774363-057
[t55774363-058]: references-hfr-2019.md#t55774363-058
[t56839105-009]: references-hfr-2019.md#t56839105-009
[t56839105-010]: references-hfr-2019.md#t56839105-010
[t60093543-001]: references-hfr-2020.md#t60093543-001
[t60274962-001]: references-hfr-2020.md#t60274962-001
[t60280815-002]: references-hfr-2020.md#t60280815-002
[t60280815-003]: references-hfr-2020.md#t60280815-003
[t60280815-004]: references-hfr-2020.md#t60280815-004
[t60280981-004]: references-hfr-2020.md#t60280981-004
[t67011549-001]: references-hfr-2022.md#t67011549-001
[t70023496-009]: references-hfr-2024.md#t70023496-009
[t73105957-012]: references-hfr-2025.md#t73105957-012
[t73867083-033]: references-hfr-2025.md#t73867083-033
[t73867083-034]: references-hfr-2025.md#t73867083-034
[t74552079-003]: references-hfr-2026.md#t74552079-003
[t74552079-004]: references-hfr-2026.md#t74552079-004
[t74556255-007]: references-hfr-2026.md#t74556255-007
[t74556255-011]: references-hfr-2026.md#t74556255-011
[t7678390-016]: references-hfr-2006.md#t7678390-016
[t8516125-031]: references-hfr-2006.md#t8516125-031
[t8516125-035]: references-hfr-2006.md#t8516125-035
[t8516125-037]: references-hfr-2006.md#t8516125-037
[t8790495-002]: references-hfr-2006.md#t8790495-002
[yt-fre--_orLNM-013]: references-pages.md#yt-fre--_orLNM-013
[yt-fre--_orLNM-014]: references-pages.md#yt-fre--_orLNM-014
[02]: ../02-geometrie-et-rotation.md
[12]: ../12-protection-et-risques.md
[14]: ../14-mission-et-trajectoire.md
[16]: ../16-arrivee.md
[18]: ../18-liaisons-et-vaisseaux-annexes.md
[19]: ../19-variantes-etudiees.md
