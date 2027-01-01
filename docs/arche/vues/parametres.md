<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Tableau des paramètres

Tiré de `docs/arche/parametres/`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum.

## Géométrie, dimensions, rotation et gravité

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| nombre d'objets à symétrie de révolution (`arche.nombre_objets`) | 6 | sourcé | actuel | 2019-12 | t58377840-001, t58377840-002, t58377840-005 |  |
| nombre de tores coaxiaux (`arche.nombre_tores`) | 3 | sourcé | actuel | 2019-12 | t58377840-002 |  |
| ordre de la symétrie de révolution (nombre d'éléments répétés, ou l'un de ses multiples) (`arche.symetrie`) | 12 | sourcé | actuel | 2013-09 | fs-4595042-016, fs-3737342-014, sp-290-007, sp-292-074 |  |
| ordre des pièces de la poupe à la proue, configuration de départ (`arche.ordre_axial`) — A1 | pointe arrière du mât, cône arrière du bouclier d'eau, corolle motrice, jupe du bouclier d'eau, corps avec son moyeu, bouclier carburant, sphère des métaux à la pointe avant du mât | sourcé | actuel | 2026-05 | t74653641-100, t74653641-017, t55774363-020, fs-5731417-027 |  |
| rayon hors tout, au bout de la corolle (`arche.rayon_hors_tout`) | 8000 m | sourcé | actuel | 2026-05 | t74653641-097, t55774363-021, t49841072-026, t42071033-045, fs-3737252-036 | 10 km (2006-06) |
| longueur hors tout annoncée par l'auteur (`arche.longueur_hors_tout`) | 18000 m | sourcé | actuel | 2026-05 | t74653641-098, t55774363-022, t49841072-027, t42071033-046, fs-4597112-010 | 24000 m (2011-10) |
| longueur hors tout tracée, de la pointe arrière du mât à la sphère des métaux (`arche.longueur_tracee`) | ~ 25000 m | déduit | actuel | 2019-02 | t55774363-020, t55774363-055 |  |
| demi-angle du cône d'ombre qui enveloppe l'arche, de la corolle au bouclier carburant (`arche.angle_cone_ombre`) | 11 ° | sourcé | actuel | 2019-02 | t55774363-044, t49841072-034, fs-5731417-003 |  |
| surface extérieure des parois du corps, cylindre et deux fonds (`arche.surface_exterieure`) | 498 km² | sourcé | actuel | 2015-05 | t42071033-052, fs-4597112-016, fs-3737252-043, t14471860-003 |  |
| surface extérieure des parois du corps, avec les fonds tels qu'ils sont dessinés (`arche.surface_exterieure_tracee`) | ~ 532 km² | déduit | actuel | 2019-02 | t55774363-027, t55774363-028 |  |
| distance à laquelle le regard doit porter, critère qui dimensionne l'arche (`arche.horizon_visuel`) | ≈ 10 km | sourcé | actuel | 2026-11 | t75582952-007, t75583650-005, t53525291-003, yt-cZlJAk8DUvQ-047 |  |
| l'axe de l'arche est libre de part en part (`arche.axe_ouvert`) | on voit au travers de l'arche en regardant le long de l'axe | sourcé | actuel | 2019-12 | t58377547-001, t58377547-002, sn-arche-de-gilgamesh-011 |  |
| l'arche se retourne-t-elle pour freiner ? (`arche.retournement`) | non : c'est la corolle qui passe de la poupe à la proue | sourcé | actuel | 2017-05 | t49830828-004, t32526944-011, t34120938-001 |  |
| pesanteur due à la masse de l'arche, sur la poutre et dans la corolle (`arche.pesanteur_propre`) | ≈ 1e-06 g0 | sourcé | actuel | 2018-06 | t53525291-053, t38355496-012, sn-arche-interstellaire-article-412 | 3e-05 (2007-04) |
| vitesse qui suffit pour se satelliser autour de l'arche (`arche.vitesse_satellisation`) | ~ 20 km/h | sourcé | actuel | 2009-02 | t17421340-022, t7643861-036 |  |
| position de la pointe arrière du mât (`arche.position_pointe_poupe`) | ~ -12400 m | déduit | actuel | 2019-02 | t55774363-055 |  |
| position du petit bout du cône arrière du bouclier d'eau (`arche.position_cone_arriere`) | ~ -12000 m | déduit | actuel | 2019-02 | t55774363-047, t74653641-017, t74653641-109 |  |
| rayon du petit bout du cône arrière du bouclier d'eau (`arche.rayon_cone_arriere`) | ~ 1000 m | déduit | actuel | 2019-02 | t55774363-047, t74653641-017 |  |
| position du bord extérieur des pétales (`arche.position_bord_corolle`) — A1, A2 et B ; +10 200 en A3 | -10200 m | déduit | actuel | 2019-02 | t55774363-048, t55774363-053, t42071033-063 |  |
| position du bord libre de la jupe du bouclier d'eau (`arche.position_bord_jupe`) — A1, A2 et B ; +6290 en A3 | -6290 m | déduit | actuel | 2019-02 | t55774363-046, t42071033-073 |  |
| rayon du bord libre de la jupe du bouclier d'eau (`arche.rayon_bord_jupe`) | 7230 m | déduit | actuel | 2019-02 | t55774363-046, t42071033-073 |  |
| position du bout intérieur du bouclier carburant, dans le creux du fond avant (`arche.position_fond_bouclier`) — A1 | 1900 m | déduit | actuel | 2019-02 | t55774363-039 |  |
| position de la face avant du bouclier carburant au départ (`arche.position_avant_bouclier_a1`) — A1, début | 10100 m | déduit | actuel | 2019-02 | t55774363-040, t55774363-041 |  |
| position de la face avant du bouclier carburant en A2 (`arche.position_avant_bouclier_a2`) — A2, début | ~ 5840 m | déduit | actuel | 2026-05 | t74653641-051, t74556255-048 |  |
| position de la face avant du reste de bouclier carburant en vol libre (`arche.position_avant_bouclier_b`) — B ; à x = -5240, de l'autre côté du corps, au début de A3 | ~ 5240 m | déduit | actuel | 2026-05 | t74653641-067, t74556255-048 |  |
| position de la sphère des métaux, à la pointe avant du mât (`arche.position_sphere_metaux`) — A1, A2 et B ; -12 500 en A3 | ~ 12500 m | déduit | actuel | 2019-02 | t55774363-057, t55774363-055 |  |
| position du palier de poussée et de la jonction des deux fuseaux du mât (`arche.position_palier`) | 0 m | déduit | actuel | 2026-05 | t55774363-055, t74556255-068 |  |
| position du centre de masse au départ (`arche.position_centre_masse_a1`) — A1, début | ~ 6300 m | déduit | actuel | 2019-02 | t55774363-030, t55774363-039, t55774363-040, t55774363-041 |  |
| position du centre de masse au début de A2 (`arche.position_centre_masse_a2`) — A2, début | ~ 4100 m | déduit | actuel | 2026-05 | t74653641-051, t55774363-030 |  |
| position du centre de masse en vol libre (`arche.position_centre_masse_b`) — B ; à -2400 au début de A3, puis retour vers 0 à mesure que la glace s'épuise | ~ 2400 m | déduit | actuel | 2026-05 | t74653641-067, t55774363-030 |  |
| longueur du corps (`corps.longueur`) | 10000 m | sourcé | actuel | 2025-11 | t73867083-008, t60305356-001, t55774363-024, t42071033-048, fs-3737252-055 | 50 km (2005-07) ; 30 km (2005-07) ; 25000 m (2005-07) |
| rayon extérieur du corps (`corps.rayon`) | 5000 m | sourcé | actuel | 2019-02 | t55774363-023, t42071033-049, t49841072-028, fs-3737252-053, sp-article-fr-170 | diamètre 50 km (2005-07) ; 7500 m (2005-07) ; 3 km (2005-07) ; 2500 m (2005-07) |
| forme du corps (`corps.forme`) | cylindre droit dont les deux bouts sont creusés par des fonds rentrants, bombés vers l'intérieur, qui se rejoignent en un col étroit sur l'axe | sourcé | actuel | 2019-02 | t55774363-026, t55774363-027, t42071033-047, t42071033-055, sp-989-001 | cylindre à fonds plats (2005-07) ; cylindre à fond avant plat et cône arrière (2005-07) ; diabolo à coins arrondis et flancs presque droits (2005-11) |
| longueur du col, partie droite près de l'axe entre les deux fonds (`corps.longueur_col`) | 3800 m | sourcé | actuel | 2019-02 | t55774363-033, t49841072-030, fs-5731417-009, t42071033-058, fs-4597112-018 | 4 km (2008-07) |
| profondeur de chaque fond rentrant (`corps.profondeur_fond`) | 3100 m | déduit | actuel | 2019-02 | t55774363-024, t55774363-033 |  |
| rayon du col sur l'axe (`corps.rayon_col`) | ~ 500 m | déduit | actuel | 2015-05 | t42071033-057, fs-3737252-047 |  |
| rayon du col, face côté air (`corps.rayon_col_face_air`) | ~ 546 m | extrapolé | actuel |  |  |  |
| profil d'un fond rentrant : couples [rayon, profondeur sous la face du corps] (`corps.profil_fond`) | [5000, 0], [4900, 20], [4800, 80], [4700, 250], [4600, 500], [4500, 730], [4250, 1150], [4000, 1460], [3500, 1930], [3000, 2260], [2500, 2490], [2000, 2680], [1500, 2820], [1000, 2940], [500, 3100] m | déduit | actuel | 2019-02 | t55774363-027, t42071033-055 |  |
| distance r du Moyeu à la paroi extérieure (`corps.hauteur_moyeu`) | 4550 m | sourcé | actuel | 2015-05 | t42071033-050, t33552392-041, fs-3737252-054, sn-arche-de-gilgamesh-084 | 3650 m (2013-09) |
| surface du sol, face intérieure du cylindre (`corps.surface_sol`) | ~ 314 km² | sourcé | actuel | 2020-07 | t60305356-002, t55774363-028, t42071033-053, fs-1798428-004, cs-87980-004, t17402603-014 | 5000 km² (2005-07) ; 600 km² (2005-08) ; 160 km² (2006-02) |
| circonférence du corps (`corps.circonference`) | 31,4 km | sourcé | actuel | 2020-01 | t58487733-068, t41618608-007, cs-111969-066, sp-1261-067 |  |
| volume intérieur du corps (`corps.volume`) | ~ 610 km³ | sourcé | actuel | 2019-02 | t55774363-032, t42071033-051, fs-5731417-012, t49841072-039, fs-3737252-056 |  |
| volume intérieur du corps avec les fonds tels qu'ils sont dessinés (`corps.volume_trace`) | ~ 510 km³ | déduit | actuel | 2019-02 | t55774363-027, t55774363-026 |  |
| distance du sol à l'antipode, vu au-dessus de la tête (`corps.distance_antipode`) | 10 km | sourcé | actuel | 2026-11 | t75583650-005, sp-c8267-010 |  |
| pesanteur au sol, produite par la rotation (`corps.pesanteur_sol`) | 9,81 m/s² | sourcé | actuel | 2016-11 | fs-5744626-048, t40113687-001, sn-arche-interstellaire-article-183, fs-1798321-003, t10099649-003 |  |
| vitesse angulaire du corps et du Moyeu (`corps.vitesse_angulaire`) | ~ 0,044 rad/s | sourcé | actuel | 2012-08 | sn-arche-interstellaire-article-185, fs-1797770-005, t11996177-023, t8818089-005 |  |
| durée d'un tour (`corps.periode_rotation`) | 142 s | sourcé | actuel | 2012-08 | sn-arche-interstellaire-article-186 | 448 s (2005-07) ; 174 s (2005-07) |
| tours par minute (`corps.frequence_rotation`) | ~ 0,4 tr/min | sourcé | actuel | 2008-04 | t14640506-001 |  |
| vitesse du sol due à la rotation (`corps.vitesse_tangentielle`) | ~ 220 m/s | sourcé | actuel | 2013-03 | t33744811-004, t10144871-001 |  |
| sens de rotation (`corps.sens_rotation`) | antihoraire vu de la poupe, le sol avance vers l'est | déduit | actuel | 2020-01 | t58487733-032, fs-5744623-012, fs-1797770-027, fs-3737252-116 |  |
| moment d'inertie du corps (`corps.moment_inertie`) | ≈ 3,5e+20 kg·m² | sourcé | actuel | 2017-05 | t49830828-003 | 3,9e+20 kg·m² (2006-06) ; 2,5e+20 kg·m² (2012-02) |
| durée d'une chute libre, du centre jusqu'à l'ouverture du parachute à 500 m (`corps.duree_chute`) | ~ 250 s | sourcé | actuel | 2013-03 | t33711467-008, t10108701-001 |  |
| vitesse à l'impact d'une chute libre sans parachute (`corps.vitesse_impact`) | ~ 35 m/s | sourcé | actuel | 2013-03 | t33711467-015, t10108701-007 |  |
| puissance électrique continue pour l'entretien du corps, parois et écosystème (`corps.puissance_entretien`) | ≈ 100 GW | sourcé | actuel | 2026-11 | t75539719-001 |  |
| température de rayonnement du corps (`corps.temperature_rayonnement`) | ~ 288 K | déduit | actuel | 2019-07 | t56979229-006 | 280 K (2015-09) |
| chaleur évacuée par rayonnement au niveau du corps (`corps.puissance_rayonnee`) | ~ 200 GW | sourcé | actuel | 2019-07 | t56979229-005 | 100000000000 W (2015-09) |
| ce qu'est le Moyeu (`moyeu.definition`) | tube pressurisé et habité en micropesanteur, logé dans le col du corps, autour du mât et de sa cage | sourcé | actuel | 2019-07 | t57003057-003, t57003057-035, fs-4595042-011, t30748051-082, sn-arche-de-gilgamesh-007 |  |
| longueur du Moyeu (`moyeu.longueur`) | ~ 3000 m | sourcé | actuel | 2019-07 | t57003057-004 | 10 km (2005-07) ; 1 km (2006-05) ; 4000 m (2008-12) ; 1270 m (2009-02) ; 1700 m (2010-12) |
| rayon extérieur du Moyeu (`moyeu.rayon_exterieur`) | ~ 450 m | sourcé | actuel | 2019-07 | t57003057-005, fs-2052272-005 | diamètre 500 m (2006-05) ; diamètre extérieur 350 m (2009-02) ; diamètre 700 m (2010-12) |
| rayon intérieur du Moyeu (`moyeu.rayon_interieur`) | ~ 250 m | sourcé | actuel | 2019-07 | t57003057-006 |  |
| cote b : diamètre de l'ouverture axiale, au bout du col et à la petite base du bouclier carburant (`moyeu.diametre_evidement`) | ~ 1000 m | sourcé | actuel | 2015-05 | t42071033-057, fs-3737252-047 | 1400 m (2013-09) |
| volume intérieur disponible du Moyeu (`moyeu.volume_interieur`) | ~ 1,25 km³ | sourcé | actuel | 2019-07 | t57003057-021 | 1 km³ (2005-08) |
| nombre de niveaux concentriques du Moyeu (`moyeu.nombre_niveaux`) | 20 | sourcé | actuel | 2010-12 | fs-3338405-018, t17424164-011 | 200 (2005-08) ; 25 (2010-10) |
| hauteur d'un niveau du Moyeu (`moyeu.hauteur_niveau`) | 10 m | sourcé | actuel | 2010-10 | fs-3230222-004 | 5 m (2005-08) |
| surface développée des niveaux du Moyeu (`moyeu.surface_developpee`) | ≈ 100 km² | sourcé | actuel | 2010-12 | fs-3338405-017, t17424164-014 | 30 km² (2010-10) |
| pesanteur au niveau le plus extérieur du Moyeu (`moyeu.pesanteur_max`) | 0,09 g0 | sourcé | actuel | 2010-10 | fs-3230222-006 | 0,045 à 0,067 g0 (2006-06) ; 0,01 g0 (2007-12) ; 0,14 g0 (2013-09) |
| pesanteur au niveau le plus intérieur du Moyeu (`moyeu.pesanteur_min`) | 0,05 g0 | déduit | actuel | 2019-07 | t57003057-006 |  |
| rotation du Moyeu (`moyeu.rotation`) | solidaire du corps ; seuls le mât et ce qu'il porte sont fixes | sourcé | actuel | 2013-09 | fs-4595042-048, sn-arche-de-gilgamesh-008, fs-1445172-001, t8818089-004 | fixe, le corps tournant autour de lui (2006-02) |
| séparation entre le Moyeu et le corps (`moyeu.separation`) | un vide | sourcé | actuel | 2016-11 | fs-5744626-046, t44357407-047 |  |
| matériau du Moyeu (`moyeu.materiau`) | carbone ; structure non organique, fabriquée de toutes pièces | sourcé | actuel | 2015-09 | pdf-t43183187-01-173, t7647180-003 |  |
| nombre de masselottes du rotor contrarotatif (`rotor_contrarotatif.nombre_masselottes`) | 24 | sourcé | envisage | 2012-02 | fs-3927736-005 |  |
| masse d'une masselotte (`rotor_contrarotatif.masse_masselotte`) | 1 Mt | sourcé | envisage | 2012-02 | fs-3927736-006 |  |
| rayon du cercle des masselottes (`rotor_contrarotatif.rayon`) | ~ 100 km | sourcé | envisage | 2012-02 | fs-3927736-008 |  |
| tension dans le câble d'une masselotte (`rotor_contrarotatif.tension_cable`) | 200 GN | sourcé | envisage | 2012-02 | fs-3927736-012 |  |

## Paroi et structure

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| matériau de la paroi (`paroi.materiau`) | fibres végétales vivantes et bois gorgé d'eau, sur un squelette de carbone | sourcé | actuel | 2026-11 | t75582952-002, t69818521-001, t66225992-003, t32529899-002, t55774363-006 | deux parois végétales et, entre elles, un manteau de remblais cométaires deux fois plus épais (2005-07) |
| nombre de parois du corps (`paroi.nombre_parois`) | 3 | sourcé | actuel | 2013-03 | t33552392-001, sn-arche-de-gilgamesh-030, fs-3737252-012 |  |
| masse volumique moyenne du bois de la paroi (`paroi.densite`) | 800 kg/m³ | sourcé | actuel | 2015-04 | t41618608-009, t8465833-016, t7798987-026 | 1000 kg/m³ (2005-07) ; 700 kg/m³ (2006-06) |
| teneur en eau de la paroi (`paroi.part_eau`) | ~ 50 % | sourcé | actuel | 2015-09 | t43299857-014, fs-313833-005 |  |
| masse de paroi par unité de surface du sol (`paroi.masse_surfacique`) | ~ 40 t/m² | déduit | actuel | 2022-06 | t66225992-002, t41618608-009 |  |
| nombre de cellules végétales (`paroi.nombre_cellules`) | ≈ 1e+23 | sourcé | actuel | 2014-11 | t40103934-002 | 2,4e+23 (2012-07) |
| surpression d'air à contenir (`paroi.surpression`) | 1 bar | sourcé | actuel | 2009-02 | t17527523-005, t8516125-003 |  |
| hublots (`paroi.hublots`) | aucun | sourcé | actuel | 2026-11 | t75582952-004, t33779529-001, t27342949-025, fs-357519-005 |  |
| principe de structure (`paroi.principe_structure`) | tout travaille en tension ; la paroi ne supporte pas la compression | sourcé | actuel | 2026-11 | t75582952-001, t75582952-003, t58557802-001, t49830828-009 |  |
| durée de tenue des parois sans apport d'énergie (`paroi.tenue_sans_energie`) | ≈ 100 à 200 an | sourcé | envisage | 2015-09 | t43299857-010 |  |
| épaisseur de la paroi, de l'océan au vide (`paroi_perimetrique.epaisseur`) | ~ 50 m | sourcé | actuel | 2022-06 | t66225992-002, fs-5752025-002, fs-5749767-004, t41618608-010, t34646183-001 | 100 m (2006-02) ; 60 m (2006-05) ; 30 m (2007-01) ; 40 m (2009-10) |
| rayon de la face intérieure de la paroi, fond de l'océan (`paroi_perimetrique.rayon_interieur`) | 4950 m | déduit | actuel | 2022-06 | t66225992-002, t42071033-049 |  |
| nombre de rangs de torons périmétriques (`paroi_perimetrique.nombre_rangs`) | 10 | sourcé | actuel | 2009-10 | sp-1316-043, cs-111968-017, sp-1247-009 | 6 (2006-05) ; 12 (2008-06) |
| épaisseur des dix rangs périmétriques emboîtés (`paroi_perimetrique.epaisseur_rangs`) | ~ 40 m | sourcé | actuel | 2009-10 | sp-1316-045, cs-111968-019 |  |
| répartition des rangs autour des deux bandes de torons radiaux (`paroi_perimetrique.motif`) | 4-2-4 | sourcé | actuel | 2009-10 | sp-1316-048, sp-1316-047, sp-1316-054 |  |
| épaisseur d'une bande de torons radiaux passant dans la paroi périmétrique (`paroi_perimetrique.epaisseur_bande_radiale`) | 8 m | sourcé | actuel | 2009-10 | sp-1316-054, sp-1316-052 |  |
| coupe à dessiner, de l'espace vers l'océan : couples [couche, épaisseur en mètres] (`paroi_perimetrique.coupe_dessin`) | ['épiderme de bitume', 0.5], ['4 rangs de torons périmétriques', 16.2], ['bande de torons radiaux, suite de la paroi externe des fonds', 4.5], ['2 rangs de torons périmétriques', 8.4], ['bande de torons radiaux, suite de la paroi interne des fonds', 4.5], ['4 rangs de torons périmétriques', 16.2] | extrapolé | actuel | 2022-06 | sp-1316-048, sp-1316-045, fs-3737252-099, t66225992-002 |  |
| disposition des torons dans la paroi périmétrique (`paroi_perimetrique.disposition`) | en travers de l'axe, le long du périmètre ; empilement hexagonal compact, rangs en quinconce | sourcé | actuel | 2017-07 | t50363041-017, t50363041-014, fs-4598027-013, t32528633-002, sp-1316-046 |  |
| ce que porte la paroi périmétrique (`paroi_perimetrique.role`) | son poids, celui de l'océan et une partie de celui des torons radiaux ; elle rayonne la chaleur du corps vers l'espace | sourcé | actuel | 2013-03 | t33552392-003, t33552392-004, sn-arche-de-gilgamesh-033, sp-1316-042 |  |
| contrainte de traction dans la paroi périmétrique, poids de la paroi et de l'océan (`paroi_perimetrique.contrainte`) | 64 MPa | déduit | actuel | 2015-04 | t41618608-010, t41618608-009, t41618608-003 |  |
| contrainte ajoutée par la pression de l'air (`paroi_perimetrique.contrainte_air`) | 10 MPa | déduit | actuel | 2009-02 | t17527523-005 |  |
| coefficient de sécurité sur la résistance à la traction (`paroi_perimetrique.coefficient_securite`) | 6 | sourcé | actuel | 2006-02 | t7768935-009, t7768935-010 | 8 (2005-07) |
| nombre de parois radiales, les fonds du corps (`paroi_radiale.nombre`) | 2 | sourcé | actuel | 2011-10 | fs-3737252-023, cs-113884-001 |  |
| nombre d'épaisseurs de chaque paroi radiale (`paroi_radiale.nombre_epaisseurs`) | 2 | sourcé | actuel | 2013-03 | sp-1316-049, t33552392-011 |  |
| nombre de rangs de torons dans chacune des deux épaisseurs (`paroi_radiale.nombre_rangs`) | 2 | sourcé | actuel | 2009-10 | sp-1316-051 | 3 (2008-06) |
| épaisseur de chacune des deux épaisseurs (`paroi_radiale.epaisseur_unitaire`) | 8 m | sourcé | actuel | 2009-10 | sp-1316-052 |  |
| épaisseur totale d'une paroi radiale, vide compris (`paroi_radiale.epaisseur_totale`) | ~ 45 m | sourcé | actuel | 2009-10 | sp-1316-053 |  |
| surface d'un fond, valeur de l'auteur (`paroi_radiale.surface`) | 92 km² | sourcé | actuel | 2019-02 | t55774363-029, t42071033-054, fs-5731417-015, t33552392-029, fs-3737252-042 |  |
| surface d'un fond tel qu'il est dessiné (`paroi_radiale.surface_tracee`) | 109 km² | déduit | actuel | 2019-02 | t55774363-027 |  |
| hauteur des fonds, du col au sol (`paroi_radiale.hauteur`) | ~ 4500 m | sourcé | actuel | 2007-02 | sp-292-062, t10503624-053 |  |
| longueur d'un toron radial du col au sol, en suivant le profil (`paroi_radiale.longueur_developpee`) | ~ 5750 m | déduit | actuel | 2019-02 | t55774363-027 |  |
| loi du profil des fonds (`paroi_radiale.profil`) | courbe de la corde à sauter, un sinus de Jacobi (sn), qu'un sinus classique approche très bien | sourcé | actuel | 2019-12 | t58376906-001, t58376906-002, fs-4598027-009, t33552392-013, t33552392-014 | chaînette de révolution (quasi-alysséide) (2007-02) |
| rayon de l'arrondi entre un fond et le cylindre, épaisseur externe (`paroi_radiale.rayon_arrondi_externe`) | 40 m | extrapolé | actuel | 2007-02 | sp-article-fr-312 |  |
| rayon de l'arrondi entre un fond et le cylindre, épaisseur interne (`paroi_radiale.rayon_arrondi_interne`) | 35 m | extrapolé | actuel | 2007-02 | sp-article-fr-312 |  |
| disposition des torons radiaux (`paroi_radiale.disposition`) | en soleil, du col vers le sol ; aucun toron en cercle dans les fonds | sourcé | actuel | 2013-09 | sp-1316-080, t10503624-072, fs-2052272-009, fs-4598027-008 | douze panneaux de deux couches en chevrons à 30° (2006-05) |
| ce que portent les parois radiales (`paroi_radiale.role`) | leur seul poids ; elles reposent sur la paroi périmétrique sans la tirer vers l'axe, assurent l'étanchéité et amènent l'eau et la chaleur depuis le centre | sourcé | actuel | 2013-09 | fs-4598027-006, fs-4598027-007, fs-4598027-010, t33552392-012, sp-1316-079 |  |
| hauteur équivalente sous pesanteur terrestre (`paroi_radiale.portee_equivalente`) | 2250 m | sourcé | actuel | 2007-02 | sp-292-063, t10503624-054 |  |
| contrainte au sommet d'un toron radial pendu sous son propre poids (`paroi_radiale.contrainte`) | 19 MPa | déduit | actuel | 2007-02 | sp-292-062, sp-292-061 |  |
| température minimale des parois radiales, le toit froid (`paroi_radiale.temperature_min`) | ≥ 0 °C | sourcé | actuel | 2013-02 | t33454126-034 |  |
| paroi axiale (`paroi_axiale.definition`) | tunnel central de petit diamètre, double lui aussi, qui porte son poids et une partie de celui des parois radiales | sourcé | actuel | 2013-09 | fs-4595042-042, t33552392-009, t33552392-010, sn-arche-interstellaire-article-242, sp-292-048 |  |
| épaisseur de la paroi axiale, vide compris (`paroi_axiale.epaisseur`) | 46 m | extrapolé | actuel | 2013-09 | fs-4595042-042 |  |
| rayon de la face de la paroi axiale tournée vers l'atmosphère (`paroi_axiale.rayon_cote_air`) | 546 m | extrapolé | actuel | 2013-09 | fs-4595042-042, sp-292-053 |  |
| largeur du vide entre les deux épaisseurs d'une paroi radiale (`interparoi.largeur`) | ~ 30 m | sourcé | actuel | 2012-06 | t30748051-024, sp-1316-050, sp-1247-010, sp-ce56931-030 |  |
| pression dans l'interparoi (`interparoi.pression`) | 0,02 bar | sourcé | actuel | 2012-06 | t30748051-052, sp-1247-013, t12042255-005 |  |
| température de la vapeur dans l'interparoi (`interparoi.temperature`) | 20 °C | sourcé | actuel | 2012-06 | t30748051-027, sp-1247-012, fs-1239650-016 |  |
| ce qu'est un toron (`toron.definition`) | corde creuse et vivante de fibres végétales, unité de structure de la paroi ; l'eau, les sels nutritifs et la lumière circulent dans son canal central | sourcé | actuel | 2019-02 | t55774363-007, t50362998-001, t50362998-002, t41618608-013, fs-4598135-027 |  |
| diamètre d'un toron (`toron.diametre`) | 4,5 m | sourcé | actuel | 2013-09 | fs-4598135-030, sp-1316-044, cs-111968-018, t22428496-006 | 10 m (2006-05) ; 5 m (2007-02) |
| diamètre du canal central, ou lumière du toron (`toron.diametre_canal`) | 1,5 m | sourcé | actuel | 2013-06 | t34629892-002, sn-sol-de-l-arche-097, sn-interieur-de-l-arche-059, t11996177-003 | 2 m (2007-02) |
| épaisseur de bois autour du canal central (`toron.epaisseur_bois`) | 1,5 m | sourcé | actuel | 2013-06 | t34629892-003, t16919731-013, sp-ce56931-016 |  |
| nombre de fibres dans la section d'un toron (`toron.nombre_fibres`) | 54 | déduit | actuel | 2017-07 | t50363041-015, fs-4598135-070 | sept groupes de six, soit 42 (2013-09) |
| nombre de petits canaux d'eau autour du canal central (`toron.nombre_petits_canaux`) | 12 | déduit | actuel | 2017-07 | t50363041-016, fs-4598135-070 |  |
| diamètre d'une des 54 fibres du toron (`toron.diametre_fibre`) | 0,53 m | déduit | actuel | 2017-07 | t50363041-015, fs-4598135-030 |  |
| aspect d'un toron (`toron.aspect`) | câble torsadé : lianes de bois enroulées en hélice, serrées, noyées dans un latex noir et collant | sourcé | actuel | 2013-09 | sp-1316-021, sp-1316-022, sp-1247-019, fs-4598135-027, t32529419-003 |  |
| sens de croissance d'un toron (`toron.croissance`) | du canal vers l'extérieur, à l'inverse d'un arbre : l'assise vivante et photosynthétique borde le canal, le bois mort est repoussé vers le dehors | sourcé | actuel | 2017-07 | t50362998-003, t50362998-004, t44688822-006, t44688822-007, t44688822-008 |  |
| façon dont les torons se raccordent (`toron.assemblage`) | segments droits, tendus d'un peigne à l'autre ; à chaque bout, les fibres font une boucle autour d'un cavalier de carbone | sourcé | actuel | 2013-09 | fs-4598135-024, fs-4598135-028, fs-4598135-029, fs-4598135-031, t33436839-008 | torons d'un seul tenant sur les 31 km du périmètre (2006-05) ; torons en boucles fermées de 1 km autour des cavaliers (2008-11) |
| nombre de torons élémentaires dans l'ensemble des parois (`toron.nombre_boucles`) | ~ 2500000 | sourcé | actuel | 2012-07 | fs-4097070-056, fs-3740343-035, t23108248-018 |  |
| distance à parcourir dans un toron pour atteindre un peigne (`toron.trajet_vers_peigne`) | ≈ 100 m | sourcé | actuel | 2012-07 | fs-4097070-060, fs-3740343-039, t23108248-022 |  |
| longueur totale des torons mis bout à bout (`toron.longueur_cumulee`) | ~ 860000 km | déduit | actuel | 2013-09 | sp-1316-043, sp-1316-051, fs-4598135-030 | 280000 km (2006-05) |
| nombre de torons côte à côte dans un rang, d'un bout à l'autre du corps (`toron.torons_par_rang`) | ~ 2220 | déduit | actuel | 2013-09 | fs-4598135-030 | 4500 (2006-05) |
| pression maximale de l'eau dans les torons, au niveau du sol (`toron.pression_max`) | 250 bar | sourcé | actuel | 2013-06 | t34652488-009, t34646183-005, fs-4536149-024, sn-sol-de-l-arche-099 |  |
| vitesse de l'eau dans le canal (`toron.vitesse_eau`) | ~ 0,002 m/s | sourcé | ancien | 2007-07 | t11996177-012 |  |
| teneur de l'eau des torons en sels nutritifs NPK (`toron.sels_nutritifs`) | ~ 2 kg/m³ | sourcé | actuel | 2012-06 | t30748051-021, t40316845-012 | 10 kg/m³ (2011-10) |
| éclairage du canal des torons (`toron.eclairage`) | un faisceau de fibres optiques à diffuseurs, tendu dans l'axe, allumé quand il fait nuit dans l'arche | sourcé | actuel | 2013-02 | t33436839-004, sp-1316-069, sp-1316-036, sn-sol-de-l-arche-101 |  |
| vie dans le canal des torons (`toron.faune`) | plancton, vers, crustacés, mollusques et poissons | sourcé | actuel | 2013-03 | sp-1316-064, cs-111968-031, t33592209-008 |  |
| cloisonnement des torons (`toron.cloisonnement`) | chaque toron a son propre circuit d'eau ; un toron malade est vidé, brûlé dans un manchon étanche, puis ressemé | sourcé | actuel | 2016-02 | t44691368-002, t44691368-008, t44691368-009, t44691368-010, fs-4598135-019 |  |
| résistance à la traction exigée des torons (`toron.resistance_traction`) | ≥ 400 MPa | sourcé | actuel | 2016-02 | t44688822-003 | 5000 MPa (2005-07) ; 500 MPa (2006-02) ; 100 MPa (2006-06) |
| gain de résistance à obtenir par rapport au bois (`toron.facteur_resistance`) | ≥ 4 | sourcé | actuel | 2016-11 | fs-5733187-003, t41618608-010 |  |
| épaisseur de l'épiderme (`epiderme.epaisseur`) | ~ 0,5 m | sourcé | actuel | 2013-06 | t34629892-007, t34648951-008, t16931551-014 | 1 m (2005-07) ; 80 cm (2009-02) |
| matériau de l'épiderme (`epiderme.materiau`) | bitume végétal : cellules mortes dans un latex très visqueux, à très longues chaînes, qui ne s'évapore presque pas | sourcé | actuel | 2023-12 | t69818521-002, t55774363-009, t50362998-006, t49841064-003, t34652488-005 |  |
| couleur du corps vu de l'espace (`epiderme.couleur`) | noir mat, grenu | sourcé | actuel | 2016-11 | fs-5744621-027, sp-867-005, cs-113885-003, t16839090-002 |  |
| émissivité de l'épiderme (`epiderme.emissivite`) | ~ 1 | sourcé | actuel | 2016-11 | fs-5744621-026, pdf-t43183187-01-170 | 0,9 (2013-03) |
| température de l'épiderme (`epiderme.temperature`) | ~ 15 °C | sourcé | actuel | 2019-07 | t56979229-006, t53454518-007 | 13 °C (2007-01) ; 10 °C (2008-06) ; 8 °C (2013-03) ; 1 °C (2015-05) |
| relief de la face extérieure (`epiderme.relief`) | surface festonnée, en bourrelets parallèles de la largeur d'un toron | sourcé | actuel | 2013-09 | fs-4598135-097, t32528633-024, t42071033-037 | sculptures de 10 m à flancs inclinés de 45°, comme un pneu (2005-07) |
| ce qu'est un peigne (`peigne.definition`) | mur creux de carbone, en travers des torons, garni de cavaliers où s'accrochent leurs fibres ; il amène l'eau et la lumière, échange la chaleur et laisse passer les techniciens | sourcé | actuel | 2013-09 | fs-4598135-007, fs-4598135-039, fs-4598135-017, fs-4598135-018, fs-3737342-018 |  |
| distance entre deux peignes de la paroi périmétrique (`peigne.espacement_perimetrique`) — paroi périmétrique | ~ 220 m | sourcé | actuel | 2010-05 | t22428496-002 | 520 m (2007-02) |
| distance entre deux peignes des parois radiales (`peigne.espacement_radial`) — parois radiales | ~ 375 m | sourcé | actuel | 2010-05 | t22428496-003, t22428496-004 |  |
| nombre de peignes sur le tour du corps (`peigne.nombre_perimetrique`) | ~ 144 | déduit | actuel | 2010-05 | t22428496-002 | 60 (2009-10) |
| nombre d'étages de peignes sur une paroi radiale (`peigne.nombre_radial`) | ~ 15 | déduit | actuel | 2010-05 | t22428496-003 | 24 (2009-10) |
| épaisseur du mur que forme un peigne, dans le sens des torons (`peigne.epaisseur`) | 4,5 m | extrapolé | actuel | 2013-09 | fs-4598135-039 |  |
| hauteur d'un peigne de la paroi périmétrique, dans l'épaisseur de la paroi (`peigne.hauteur_perimetrique`) | 50 m | extrapolé | actuel | 2013-09 | fs-4598135-039, t27342949-026 |  |
| hauteur d'un peigne des parois radiales, dans l'épaisseur de la paroi (`peigne.hauteur_radiale`) | 46 m | extrapolé | actuel | 2013-09 | fs-4598135-039, t16918106-043 |  |
| nombre de cavaliers au bout d'un toron (`peigne.cavaliers_par_toron`) | 27 | déduit | actuel | 2013-09 | fs-4598135-032, fs-4598135-076 |  |
| matériau de la partie non vivante (`structure_carbone.materiau`) | nappes de fibre de carbone enroulées ou superposées, tirées de méthane | sourcé | actuel | 2020-06 | t60093543-002, t57003057-017, fs-5459997-023, t41631265-018, fs-4537064-046 |  |
| part de la charge reprise par un câble de carbone doublant chaque toron (`structure_carbone.doublage_torons`) | 50 % | sourcé | envisage | 2015-04 | t41618608-015, t41618608-014, t41618608-016 |  |
| sas du col (`sas.moyeu`) | un sas de très grande dimension dans la paroi, au droit du Moyeu, pour faire entrer les plates-formes | sourcé | actuel | 2016-11 | fs-5744626-047, t44357407-048 |  |
| accès d'un toron (`sas.toron`) | fenêtre ronde au contact du cavalier, précédée d'un sas ; on y entre en scaphandre | sourcé | actuel | 2009-10 | sp-1316-066, sp-1316-067, sp-1316-068 |  |
| masse d'un robot d'inspection de l'épiderme (`bots_arachneens.masse`) | ≤ 10 kg | sourcé | envisage | 2008-03 | t14272236-013, t14272236-010, t14272236-012 |  |

## Sol, océan, plates-formes et cours d'eau

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| repère des positions sur la carte déroulée (`sol.repere`) | longitude de 0 à 180° est et ouest ; distance à l'équateur médian, positive vers le nord | extrapolé | actuel | 2020-01 | t58487733-092, t33454126-079 |  |
| extrémité de l'arche correspondant au sud (`sol.orientation_nord_sud`) | sud du côté de la corolle (arrière), nord du côté de la proue (avant) | déduit | actuel | 2020-01 | t30532391-053, t58487733-092 |  |
| longueur au sol d'un degré de longitude (`sol.degre_longitude`) | ~ 87,3 m | déduit | actuel | 2020-01 | t58487733-068 |  |
| part des terres dans la surface du sol (`sol.part_terres`) | ~ 70 % | sourcé | actuel | 2018-06 | t53444368-024, fs-5744623-032, pdf-t43183187-01-222, fs-4556507-005, t27432118-005 | 66 % (2008-10 à 2011-09) |
| part maximale de surface anthropisée (`sol.part_anthropisee`) | ≤ 10 % | sourcé | actuel | 2018-09 | t54418433-005, fs-4556507-004, t33454126-021, t32166509-007, t27342949-001 |  |
| usages exclus du sol (`sol.usages_exclus`) | route, agriculture, industrie | sourcé | actuel | 2026-11 | t75584527-006, t58557802-015, t22529210-003 |  |
| profondeur de l'océan au repos (`ocean.profondeur`) | ~ 25 m | sourcé | actuel | 2020-01 | t58510205-015, t41618608-008, t27738732-013, sn-sol-de-l-arche-003, t18855478-001 | 1000 m (2005-07) ; 100 m (2005-07 à 2006-02) ; 60 m (2006-02 à 2006-08) ; 30 m (2006-08 à 2007-08) ; 24 m (2016-11 à 2017-05) |
| pression au fond de l'océan, air compris (`ocean.pression_fond`) | 3,5 bar | déduit | actuel | 2020-01 | t58510205-015 |  |
| distance de l'axe à la surface de l'océan (`ocean.rayon_surface`) | ~ 4925 m | déduit | actuel | 2020-01 | t58510205-015 |  |
| part de la surface en eau libre océanique (`ocean.part_surface`) | ~ 30 % | sourcé | actuel | 2018-06 | t53444368-023, fs-5744623-031, fs-4556507-006, t17937843-001 | 34 % (2008-10 à 2011-09) |
| part de la surface en eau libre océanique sur la carte du projet (`ocean.part_surface_representee`) | ~ 26 % | extrapolé | actuel | 2027-01 | t53444368-023, t58487733-070 |  |
| principales étendues d'océan libre (`ocean.bassins`) | ~ ['chaud et humide', [33, -1660], [113, 830]], ['tempéré, ouest de la tente', [127, -3740], [156, 1250]], ['sous la tente froide', [161, -830], [-170, 3740]], ['tempéré, est de la tente', [-164, -830], [-127, 2080]], ['chenal sud du compartiment tempéré', [153, -3740], [-127, -2080]], ['chaud et sec', [-113, -3740], [-16, 3740]] | extrapolé | actuel | 2027-01 | t58487733-101, t53444368-090, t58487733-139 | ['chaud et humide', [28, -1680], [108, 780]], ['tempéré, ouest de la tente', [123, -3800], [152, 1190]], ['sous la tente froide', [154, -830], [-173, 3750]], ['tempéré, est de la tente', [-171, -830], [-127, 2070]], ['chenal sud du compartiment tempéré', [152, -3850], [-127, -2150]], ['chaud et sec', [-60, -4750], [-25, 4750]] (2020-01) |
| hauteur d'eau laissée sous les plates-formes (`ocean.hauteur_sous_plateforme`) | 5 m | sourcé | actuel | 2011-09 | t27738732-015, sn-sol-de-l-arche-122, t17527282-033 | 10 m (2006-05 à 2007-07) |
| salinité de l'océan (`ocean.salinite`) | 35 kg/m³ | sourcé | actuel | 2012-06 | t30748051-044, t11770783-032, t7798987-005 |  |
| accélération linéaire qui découvrirait le fond de l'océan à l'avant (`ocean.acceleration_max`) | 0,0245 m/s² | déduit | ancien | 2008-01 | sp-ci29208-007, sp-ce216-006 |  |
| accélération qui découvrirait le fond de l'océan à l'avant, à volume d'eau constant (`ocean.acceleration_max_recalculee`) | ~ 0,049 m/s² | déduit | ancien | 2027-01 | sp-ci29208-007, fs-671026-012 |  |
| accélération à laquelle les plates-formes de l'avant toucheraient le fond (`ocean.acceleration_echouage`) | ~ 0,0098 m/s² | déduit | actuel | 2027-01 | t40107265-004, t40107265-005, t27738732-015 |  |
| plus grand écart de niveau de l'océan entre les deux bouts de l'arche (`ocean.denivele_max`) — fin de la phase A1, 0,28 mm/s², voyage vers Epsilon Eridani | ~ 0,29 m | déduit | actuel | 2026-05 | t74653641-039, t74653641-049, t40113687-014 | 7 m (2006-06) ; 9 m (2014-11) |
| plus grand écart de niveau de l'océan entre les deux bouts, vers Proxima (`ocean.denivele_max_proxima`) — fin de la phase A1, 0,42 mm/s², voyage vers Proxima | ~ 0,42 m | déduit | actuel | 2027-01 | t40113687-014, t56998013-011 |  |
| nombre de plates-formes hexagonales (`plateforme.nombre`) | ~ 340 | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-005 | 314 (2008-10 à 2010-11) |
| hexagones émergés sur la carte de 2020 (`plateforme.nombre_carte`) | 320 | déduit | actuel | 2020-01 | t58487733-070, t58487733-140 |  |
| plus grande largeur d'un hexagone, de sommet à sommet (`plateforme.largeur`) | ~ 960 m | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-007, t25503846-004, t18855478-005, t16547748-006 |  |
| surface d'un hexagone (`plateforme.surface`) | ~ 60 ha | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-008, t16547748-007 |  |
| largeur d'un hexagone entre côtés plats, pas du pavage du nord au sud (`plateforme.pas_nord_sud`) | 831 m | déduit | actuel | 2020-01 | t58487733-070 |  |
| pas des colonnes d'hexagones d'ouest en est (`plateforme.pas_est_ouest`) | 720 m | déduit | actuel | 2020-01 | t58487733-070 |  |
| colonnes d'hexagones sur le tour, dans le pavage représenté (`plateforme.colonnes`) | 42 | extrapolé | actuel | 2027-01 | t58487733-070, t58495015-007 |  |
| rangées d'hexagones du nord au sud, dans le pavage représenté (`plateforme.rangees`) | 11 | extrapolé | actuel | 2027-01 | t58487733-070 |  |
| largeur de la bande d'eau entre le pavage représenté et chaque bordure (`plateforme.bande_eau`) | 179,5 m | extrapolé | actuel | 2027-01 | fs-5744623-058, t58487733-070 |  |
| pas des colonnes d'ouest en est, dans le pavage représenté (`plateforme.pas_est_ouest_represente`) | 748 m | extrapolé | actuel | 2027-01 |  |  |
| pas des hexagones du nord au sud, dans le pavage représenté (`plateforme.pas_nord_sud_represente`) | 831 m | extrapolé | actuel | 2027-01 |  |  |
| plus grande largeur d'un hexagone représenté, de sommet à sommet (`plateforme.largeur_representee`) | ~ 997 m | extrapolé | actuel | 2027-01 |  |  |
| surface d'un hexagone représenté (`plateforme.surface_representee`) | ~ 62,2 ha | extrapolé | actuel | 2027-01 |  |  |
| hexagones émergés sur la carte du projet (`plateforme.nombre_represente`) | 324 | extrapolé | actuel | 2027-01 |  |  |
| orientation des hexagones (`plateforme.orientation`) | côtés plats au nord et au sud, sommets à l'est et à l'ouest, colonnes décalées d'un demi-pas | déduit | actuel | 2020-01 | t58487733-070, fs-5744623-055 |  |
| centre d'un hexagone de référence par compartiment (`plateforme.pavage_reference`) | ~ ['chaud et humide', [12.3, -30]], ['tempéré et froid', [145, -30]], ['chaud et sec, moitié ouest', [-99.2, -30]], ['chaud et sec, moitié est', [-37.1, -30]] | déduit | ancien | 2020-01 | t58487733-070, t58487733-140 |  |
| décalage à donner à chaque compartiment pour des reliefs espacés de 120° (`plateforme.pavage_decalage`) | ~ ['chaud et humide', 2], ['tempéré et froid', 2], ['chaud et sec', 0] ° | extrapolé | ancien |  | t58495015-007, t58487733-070 |  |
| tirant d'eau des plates-formes (`plateforme.tirant_eau`) | ≤ 20 m | sourcé | actuel | 2013-07 | fs-4556507-013, sn-sol-de-l-arche-010, t18855478-003 |  |
| charge surfacique maximale, sol et structure compris (`plateforme.charge_max`) | ≤ 20 t/m² | sourcé | actuel | 2020-01 | t58493760-004, t49828372-004, fs-4556507-012, sn-sol-de-l-arche-123 |  |
| hauteur du sol au-dessus de l'océan, au bord d'un hexagone (`plateforme.altitude_sol`) | ~ 3,2 m | déduit | actuel | 2020-01 | t58510205-018 |  |
| épaisseur totale d'une plate-forme, du sol au bas de la structure (`plateforme.epaisseur_totale`) | ~ 23 m | déduit | actuel | 2020-01 | t58510205-018, fs-4556507-013 | 100 m (2005-07) ; 10 m de sol et roches sur 50 m de ballast (2006-02 à 2006-03) |
| épaisseur de la dalle porteuse (`plateforme.epaisseur_dalle`) | ~ 1 m | déduit | actuel | 2020-01 | t58510205-016 |  |
| structure d'une plate-forme (`plateforme.structure`) | caisson creux ouvert vers le bas, dalle et trois poutres courbes en carbone, double boudin au pourtour | sourcé | actuel | 2020-01 | t58510205-001, t58510205-008, t58510205-030, t58510205-009 |  |
| nombre d'îlots mobiles, hors la ville (`plateforme.ilots_mobiles_nombre`) | 21 | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-176, sn-interieur-de-l-arche-105, t16547748-050 |  |
| positions des îlots mobiles dessinés sur la carte de 2020 (`plateforme.ilots_mobiles_positions`) | ~ [-153.2, 790], [-147.5, -3010], [-96.7, 420], [-80.6, -2860], [-53.7, -3030], [-52.9, 2360], [-42.6, 2740], [46, -210], [56.4, -700], [127.9, 550], [144.6, -2920] | déduit | actuel | 2020-01 | t58487733-085, t58487733-102, t58487733-123, t58487733-138 |  |
| positions d'îlots mobiles lues sur la carte de 2008 et encore libres en 2020 (`plateforme.ilots_mobiles_positions_2008`) | ~ [72.7, -520], [-141.9, 370] | déduit | actuel | 2008-10 | t16547748-082, fs-1965083-095 |  |
| positions choisies par le projet pour les huit îlots mobiles restants (`plateforme.ilots_mobiles_positions_ajoutees`) | ~ [135.6, -2030], [-135.2, -3010], [-85.9, 790], [-154.0, -230], [-20.8, -10], [96.6, -150], [135.1, -560], [89.2, -990] | extrapolé | ancien |  | t16547748-082, t16547748-050 |  |
| positions des vingt et un îlots mobiles sur la carte du projet (`plateforme.ilots_mobiles_positions_representees`) | ~ [-151.2, 790], [-150, -2910], [-96.7, 420], [-81.4, -2910], [-53.7, -3030], [-52.9, 2360], [-42.6, 2740], [48, -210], [58.4, -700], [132.9, 830], [146.6, -2900], [74.7, -520], [-139.9, 370], [137.6, -1660], [-132.9, -2910], [-85.9, 790], [-151.5, -190], [-21.4, 0], [98.6, -150], [137.1, -560], [91.2, -990] | extrapolé | actuel | 2027-01 | t58487733-085, t16547748-082, sn-sol-de-l-arche-176 |  |
| pression dans les caissons, au-dessus de l'atmosphère (`ballast.pression`) | ~ 2 bar | sourcé | actuel | 2020-01 | t58510205-003 | 2 à 3 atm (2008-10 à 2011-09) ; 2,5 bar (2013-06) |
| hauteur intérieure du caisson (`ballast.hauteur`) | ~ 16,4 m | déduit | actuel | 2020-01 | t58510205-017 | 50 m (2006-02 à 2006-03) |
| milieu souterrain des ballasts (`ballast.milieu`) | cloche renversée sur une surface d'eau libre, accessible par des sas, éclairée quand il fait nuit en surface | sourcé | actuel | 2020-01 | t58510205-002, sn-sol-de-l-arche-046, sn-sol-de-l-arche-048, sn-sol-de-l-arche-044 |  |
| amplitude de l'onde d'altitude qui imite les marées (`ballast.onde_altitude`) | ~ 2 m | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-054, t16547748-029 |  |
| pression du double boudin (`bordure_plateforme.pression`) | ~ 10 bar | sourcé | actuel | 2020-01 | t58510205-010, t18855478-009 |  |
| hauteur d'un boudin de bordure (`bordure_plateforme.hauteur`) | ~ 23,8 m | déduit | actuel | 2020-01 | t58510205-023 |  |
| largeur d'un boudin de bordure (`bordure_plateforme.largeur`) | ~ 13,8 m | déduit | actuel | 2020-01 | t58510205-023 |  |
| hauteur de la digue au-dessus de l'océan (`bordure_plateforme.crete`) | ~ 5,2 m | déduit | actuel | 2020-01 | t58510205-022, t58510205-018 |  |
| écart minimal entre les boudins de deux hexagones voisins (`bordure_plateforme.ecart`) | ~ 3,2 m | déduit | actuel | 2020-01 | t58510205-024, t58510205-028 |  |
| profil d'un boudin (`bordure_plateforme.profil`) | goutte triangulaire arrondie à double paroi, flanc presque vertical côté hexagone, pointe vers le chenal à mi-hauteur | déduit | actuel | 2020-01 | t58510205-020, t58510205-021 |  |
| épaisseur de terre (`sol_naturel.epaisseur`) | ~ 3 m | sourcé | actuel | 2020-01 | t58510205-006, sn-sol-de-l-arche-038, t18855478-016 | 30 m (2005-07) ; 1 à 10 m (2005-08 à 2007-08) |
| épaisseur du milieu filtrant avec la dalle porteuse (`sol_naturel.milieu_filtrant`) | ~ 2 m | sourcé | actuel | 2020-01 | t58510205-014 |  |
| masse volumique du sol naturel (`sol_naturel.densite`) | ~ 1500 kg/m³ | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-039 | 2500 kg/m³ (2009-06 à 2010-11) |
| part du sol naturel dans la charge d'une plate-forme (`sol_naturel.part_charge`) | ~ 25 % | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-040 | 40 % (2009-06 à 2010-11) |
| matière du sol (`sol_naturel.origine`) | régolite d'astéroïde transformé en argiles et humus | sourcé | actuel | 2020-01 | t58510205-007, t43293132-008, t41631265-014, fs-3790262-004 |  |
| nombre de bordures le long des parois radiales (`bordure.nombre`) | 2 | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-014, t16547748-009 |  |
| largeur d'une bordure (`bordure.largeur`) | ~ 250 m | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-015, t16547748-010 |  |
| nombre de reliefs (`relief.nombre`) | 3 | sourcé | actuel | 2020-01 | sn-sol-de-l-arche-129, t33686209-007, t58487733-041 |  |
| hauteur des crêtes (`relief.hauteur`) | ≤ 600 m | sourcé | actuel | 2020-01 | t58493760-009, t58487733-005, sn-sol-de-l-arche-128 | 500 m (2013-03) |
| longitudes des trois crêtes (`relief.longitudes`) | 0, 120, -120 ° | déduit | actuel | 2020-01 | t58487733-041, t58495015-007, pdf-t43183187-01-230 |  |
| largeur d'un relief à la base (`relief.largeur_base`) | ~ 1650 m | déduit | actuel | 2020-01 | t58487733-079, t58487733-077 |  |
| pente moyenne des flancs (`relief.pente`) | ~ 36 ° | déduit | actuel | 2020-01 | t58493760-009, t58487733-079 |  |
| largeur d'un relief représenté, entre les pointes de ses deux versants (`relief.largeur_pointes`) | ~ 1745 m | extrapolé | actuel | 2027-01 | t58487733-079, t58487733-070 |  |
| largeur d'un relief représenté, le long d'une ligne est-ouest (`relief.largeur_section`) | 1496 m | extrapolé | actuel | 2027-01 | t58487733-079, t58487733-070 |  |
| pente moyenne des flancs des reliefs représentés (`relief.pente_representee`) | ~ 39 ° | extrapolé | actuel | 2027-01 |  |  |
| longueur de la crête (`relief.longueur_crete`) | ~ 7900 m | déduit | actuel | 2020-01 | t58487733-040, t58487733-076 |  |
| passages de l'Euphrate sous les reliefs (`relief.passages_fleuve`) | ['120° est', 'CH-12-03 E', 'TF-01-03 SO'], ['120° ouest', 'TF-12-07 E', 'CS-01-07 SO'] | extrapolé | actuel | 2027-01 | t58487733-084, t30580989-022 | [120, 1850], [-120, -1300] (2020-01) |
| forme des reliefs (`relief.forme`) | crête de section triangulaire, parallèle à l'axe, flancs en terrasses, creuse, tirée vers le haut par le voile | sourcé | actuel | 2020-01 | t58487733-003, t58487733-004, t58493760-006, t58493760-007 |  |
| nom du cours d'eau principal (`reseau_fluvial.nom_fleuve`) | Euphrate | sourcé | actuel | 2015-09 | pdf-t43183187-01-235, sn-sol-de-l-arche-159, t16550443-004 |  |
| débit moyen de l'Euphrate (`reseau_fluvial.debit`) | ≈ 20 m³/s | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-161, t16550443-007 |  |
| sens d'écoulement de l'Euphrate (`reseau_fluvial.sens`) | vers l'est, des longitudes est aux longitudes ouest en passant par 180° | déduit | actuel | 2020-01 | t58487733-019, t58487733-023, t58487733-084 |  |
| tracé de l'Euphrate (`reseau_fluvial.trace`) | ~ [44.3, 1246], [50, 1246], [52.9, 1662], [58.6, 1662], [61.4, 1246], [67.1, 1246], [70, 1662], [75.7, 1662], [78.6, 1246], [84.3, 1246], [87.1, 1662], [92.9, 1662], [95.7, 1246], [101.4, 1246], [104.3, 1662], [110, 1662], [112.9, 2078], [130, 2078], [135.7, 2078], [138.6, 1662], [144.3, 1662], [147.1, 2078], [152.9, 2078], [155.7, 1662], [152.9, 1246], [155.7, 831], [152.9, 416], [155.7, 0], [152.9, -416], [155.7, -831], [152.9, -1246], [155.7, -1662], [161.4, -1662], [164.3, -1246], [170, -1246], [172.9, -1662], [178.6, -1662], [-178.6, -1246], [-172.9, -1246], [-170, -1662], [-164.3, -1662], [-161.4, -1246], [-155.7, -1246], [-152.9, -1662], [-147.1, -1662], [-144.3, -1246], [-138.6, -1246], [-127.1, -1246], [-110, -1246], [-104.3, -1246], [-92.9, -1246], [-87.1, -1246], [-75.7, -1246], [-70, -1246], [-58.6, -1246], [-52.9, -1246] | extrapolé | actuel | 2027-01 | t58487733-084, t58487733-121, t58487733-122, t58487733-137 | [43, 1200], [54, 1600], [62, 1200], [70, 1600], [78, 1200], [87, 1600], [96, 1200], [101, 1600], [126, 2100], [136, 1600], [145, 2500], [150, 1900], [151, -1850], [170.5, -2100], [-171, -1700], [-170, -1300], [-139, -1300], [-107, -1300], [-91, -1300], [-74, -1300], [-46, -1300] (2020-01) |
| longueur de l'Euphrate (`reseau_fluvial.longueur`) | ≈ 31 km | extrapolé | actuel | 2027-01 | t58487733-084 | 29 km (2020-01) |
| part de la surface en eau douce (`reseau_fluvial.part_surface`) | ~ 3,5 % | déduit | actuel | 2020-01 | t58487733-083, t58487733-104 |  |
| emprise du lac émissaire (`reseau_fluvial.lac_emissaire`) | ~ [7.1, -3740], [44.3, 3320] | extrapolé | actuel | 2027-01 | t58487733-083, t58487733-104, t58487733-016 | [8, -3760], [48, 3320] (2020-01) |
| cases du pavage qui forment le bassin du lac émissaire (`reseau_fluvial.lac_emissaire_cases`) | CH-01-06, CH-01-07, CH-02-04, CH-02-05, CH-02-06, CH-02-07, CH-02-08, CH-03-04, CH-03-05, CH-03-08, CH-03-09, CH-03-10, CH-04-02, CH-04-03, CH-04-04, CH-04-09 | extrapolé | actuel | 2027-01 | t58487733-104, t58487733-148 | [12.3, -30], [12.3, -860], [20.6, 1230], [20.6, 390], [20.6, -440], [20.6, -1280], [20.6, -2110], [28.9, 1650], [28.9, 810], [28.9, -1700], [28.9, -2530], [28.9, -3370], [37.2, 2900], [37.2, 2060], [37.2, 1230], [37.2, -2950] (2020-01) |
| centres des cinq hexagones de forêt entourés par le lac émissaire (`reseau_fluvial.lac_emissaire_iles`) | ~ [14.1, 40], [17, -850], [23.1, 1110], [23.3, -1980], [32.5, 1520] | extrapolé | actuel | 2027-01 | t58487733-104, t58487733-148 | [13.5, 10], [16.4, -880], [22.3, 1090], [22.5, -2010], [31.4, 1510] (2020-01) |
| case du lac exutoire (`reseau_fluvial.lac_exutoire`) | CS-08-07 | extrapolé | actuel | 2027-01 | t58487733-082, t27805536-032 | [-45.4, -1280] (2020-01) |
| cases des lacs d'un hexagone que l'Euphrate traverse (`reseau_fluvial.lacs_traverses`) | TF-03-03, TF-12-07, CS-02-07, CS-04-07, CS-06-07 | extrapolé | actuel | 2027-01 | t58487733-122, t58487733-137 | [145, 2480], [-140.4, -1280], [-107.4, -1280], [-90.9, -1280], [-74.3, -1280] (2020-01) |
| épaisseur de sable filtrant sous le lac exutoire (`reseau_fluvial.filtre_sable`) | 6 m | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-167, t16550443-012 |  |
| largeur du fleuve au niveau courant (`reseau_fluvial.largeur`) — entre deux hexagones accolés | ~ 9,6 à 18,3 m | déduit | actuel | 2020-01 | t58510205-025, t58510205-027 |  |
| profondeur du fleuve au milieu du lit (`reseau_fluvial.profondeur`) | ~ 6,6 à 11,4 m | déduit | actuel | 2020-01 | t58510205-026, t58510205-027 |  |
| vitesse moyenne du courant (`reseau_fluvial.vitesse`) — si tout le débit passe dans une seule rigole | ≈ 0,6 m/s | déduit | actuel | 2020-01 | sn-sol-de-l-arche-161, t58510205-025 |  |
| niveau du fleuve par rapport à l'océan (`reseau_fluvial.niveau`) | ~ -1,3 à 3,5 m | déduit | actuel | 2020-01 | t58510205-027 |  |
| nombre de villes (`ville.nombre`) | 1 | sourcé | actuel | 2026-11 | t75584527-007, fs-4556507-002, t16800561-002 |  |
| nom de la ville (`ville.nom`) | Kaluga | sourcé | actuel | 2013-07 | fs-4556507-001, sn-interieur-de-l-arche-103, t16547748-047 |  |
| position de la ville (`ville.position`) | ~ [-71, 570] | déduit | actuel | 2020-01 | t58487733-086, t53444368-035, t16547748-083 |  |
| profondeur bâtie sous l'eau (`ville.profondeur`) | ~ 20 m | sourcé | envisage | 2016-12 | t47930901-006, fs-4556507-023 |  |
| nombre total de niveaux de la ville (`ville.niveaux`) | ~ 10 | sourcé | envisage | 2016-12 | t47930901-008 |  |

## Climat, écosystème et éclairage

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| nature de la source de lumière (`source_lumineuse.definition`) | cylindre lumineux fixe, à peine renflé, qui entoure le col au milieu du corps ; mosaïque d'éléments hexagonaux de type LED | sourcé | actuel | 2026-11 | t75583650-001, t58487733-008, t60093543-011, sn-anneau-solaire-001 | Râ, plasma en bout de cylindre (2005-07) ; 60 à 120 petits soleils sur les corolles, lumière amenée par fibres optiques (2006-06) ; anneau solaire à diodes autour du moyeu (2006-11 à 2012-12) |
| longueur du fuseau solaire (`source_lumineuse.longueur`) | ~ 2800 m | déduit | actuel | 2019-02 | t55774363-035, pdf-t43183187-01-091 | 1200 m (2006-11 à 2011-02) |
| rayon du fuseau solaire à ses extrémités (`source_lumineuse.rayon`) | ~ 500 m | déduit | actuel | 2019-02 | t55774363-035, sp-1248-035, t9944471-001 | 450 m (2008-06 à 2011-02) |
| hauteur du renflement au milieu du fuseau (`source_lumineuse.renflement`) | ~ 120 m | sourcé | actuel | 2011-02 | sn-anneau-solaire-016, sp-1248-012, t58487733-007 |  |
| rayon du fuseau solaire au milieu (`source_lumineuse.rayon_max`) | ~ 620 m | déduit | actuel | 2019-02 | sn-anneau-solaire-016, t55774363-035 |  |
| rayon à dessiner aux extrémités du fuseau (`source_lumineuse.rayon_dessin`) | ~ 550 m | extrapolé | actuel | 2027-01 | t9944471-001, t55774363-035 |  |
| rayon à dessiner au milieu du fuseau (`source_lumineuse.rayon_max_dessin`) | ~ 670 m | extrapolé | actuel | 2027-01 | sn-anneau-solaire-016, t55774363-035 |  |
| surface lumineuse (`source_lumineuse.surface`) | ≈ 10 km² | déduit | actuel | 2019-02 | t55774363-035, fs-4597112-007 | 3,4 km² (2008-10) ; 3,8 km² (2008-06 à 2011-02) |
| diamètre d'un élément lumineux (`source_lumineuse.element_diametre`) | 1,2 m | sourcé | actuel | 2011-02 | sn-anneau-solaire-031, sp-1248-026, sp-1248-060 | 10 cm (2008-10) |
| nombre d'éléments lumineux (`source_lumineuse.element_nombre`) | ≈ 11000000 | déduit | actuel | 2019-02 | sp-1248-060, t55774363-035 |  |
| longueur d'un tube télescopique sorti (`source_lumineuse.tube_longueur`) | ~ 6 m | déduit | actuel | 2020-01 | sp-1248-061, t58487733-009 |  |
| largeur minimale de la tache lumineuse d'un élément au sol (`source_lumineuse.tache_min`) | ≤ 960 m | sourcé | actuel | 2011-02 | sp-1248-029, sn-anneau-solaire-034, t58487733-010 |  |
| rendement de conversion de l'électricité en lumière (`source_lumineuse.rendement`) | ≥ 99 % | sourcé | actuel | 2011-02 | sn-anneau-solaire-027, sp-1248-018, cs-109766-013 | 95 % (2007-05 à 2007-06) ; 90 % (2008-07 à 2008-12) |
| refroidissement du fuseau (`source_lumineuse.refroidissement`) | eau venue des parois, sur des radiateurs à ailettes au dos de chaque élément ; elle s'évapore vers l'atmosphère | sourcé | actuel | 2011-02 | sn-anneau-solaire-029, sp-1248-063, sp-1248-065 |  |
| puissance lumineuse (`source_lumineuse.puissance`) — le jour sur le sol ; la nuit, dans les torons des parois | ~ 125 GW | sourcé | actuel | 2011-02 | sn-anneau-solaire-004, sp-1248-003, sp-ce56931-039, t53454518-002 | 2000 GW (2005-07) ; 130 GW (2006-02) ; 250 GW (2007-02) |
| éclairement du sol pendant le jour, moyenne de l'arche (`source_lumineuse.eclairement_jour`) | ~ 400 W/m² | sourcé | actuel | 2011-02 | sn-anneau-solaire-004, sn-anneau-solaire-003, t16919731-003, t9946866-003 | 350 W/m² (2005-07 à 2007-02) ; 235 W/m² (2005-07) ; 370 W/m² (2008-07) |
| éclairement du sol en moyenne sur vingt-quatre heures (`source_lumineuse.eclairement_moyen`) | ~ 200 W/m² | sourcé | actuel | 2025-11 | t73867083-009, t9946866-028 | 120 W/m² (2016-10) |
| pleine insolation (`source_lumineuse.eclairement_max`) | ~ 1 kW/m² | sourcé | actuel | 2011-02 | sn-anneau-solaire-037, sp-1248-033, cs-109766-026 |  |
| éclairement de jour au pied du voile de 0° (`source_lumineuse.eclairement_velum_chaud`) — si le schéma climatique se lit en valeurs | ≈ 920 W/m² | déduit | actuel | 2020-01 | t58487733-055, sn-anneau-solaire-004 |  |
| éclairement relatif selon la longitude (`source_lumineuse.profil_eclairement`) | ~ [-62, 0.58], [0, 1], [157.2, 0], [194.2, 0], [298, 0.58], [360, 1] | extrapolé | actuel | 2027-01 | t58487733-055, t58487733-053, fs-2542856-011 | [-62, 0.58], [0, 1], [149, 0], [186, 0], [298, 0.58], [360, 1] (2020-01) |
| puissance lumineuse émise par unité de surface (`source_lumineuse.puissance_surfacique`) | ≈ 12,5 kW/m² | déduit | actuel | 2019-02 | sp-1248-036, t55774363-035 | 33 kW/m² (2006-11 à 2008-06) |
| largeur apparente du fuseau vu du sol (`source_lumineuse.largeur_apparente`) — depuis le sol | ~ 11 ° | sourcé | actuel | 2026-11 | sn-anneau-solaire-021, sp-1248-024, t75583650-003 |  |
| longueur apparente du fuseau vu du sol (`source_lumineuse.longueur_apparente`) — depuis l'équateur du sol | ~ 35 ° | déduit | actuel | 2019-02 | t55774363-035, t75583650-001 | 15 ° (2008-06 à 2011-02) |
| nombre de fois où le fuseau est plus étendu, donc moins brillant, que le Soleil (`source_lumineuse.rapport_luminance_soleil`) | ≈ 1800 | déduit | actuel | 2019-02 | sn-anneau-solaire-023, t55774363-035 | 180 (2008-10) ; 740 (2008-06 à 2011-02) |
| direction de la lumière (`source_lumineuse.direction_lumiere`) | toujours depuis l'axe, au zénith de chaque point de l'équateur ; ombres courtes, floues, immobiles ; ni soleil rasant ni coucher | déduit | actuel | 2026-11 | t75583650-001, sn-anneau-solaire-019, t58053251-066 |  |
| distance à l'équateur où les fonds commencent à masquer le fuseau, puis le cachent (`source_lumineuse.bande_penombre`) | ~ 3850 à 4950 m | déduit | actuel | 2019-02 | sn-anneau-solaire-012, sp-1248-008 |  |
| spectre de la lumière (`source_lumineuse.spectre`) | solaire, amputé d'une partie des infrarouges ; le sol d'en face les réémet | sourcé | actuel | 2011-08 | t27342949-015, t27342949-016, sn-anneau-solaire-025, sn-anneau-solaire-026 |  |
| température de couleur (`source_lumineuse.temperature_couleur`) | ~ 6000 K | sourcé | actuel | 2011-10 | sp-1332-019, sp-1332-018, fs-3755976-005 | 5800 K (2006-06 à 2007-02) |
| matière fusionnée pour l'éclairage (`source_lumineuse.consommation_fusion`) | ~ 30 t/an | sourcé | actuel | 2016-10 | t47342615-012, t33711338-004 |  |
| durée du cycle du jour et de la nuit (`source_lumineuse.duree_cycle`) | 24 h | sourcé | actuel | 2011-10 | fs-3739425-005, t9950631-001 |  |
| durée moyenne du jour (`source_lumineuse.duree_jour`) | ~ 12 h | déduit | actuel | 2025-11 | t9942429-012, t73867083-009 |  |
| durée du jour en été et en hiver (`source_lumineuse.duree_jour_saisons`) | ~ 15, 9 h | extrapolé | actuel | 2027-01 | t9946941-006, fs-3739425-006 |  |
| simultanéité du jour et de la nuit (`source_lumineuse.simultaneite`) | nuit en même temps dans toute l'arche, fuseau éteint | sourcé | actuel | 2008-06 | sp-ce56931-043, sp-277-046, t9946941-007, t9942429-011 | cycle décalé par quart d'arche (avant 2006-11) |
| emploi de la puissance lumineuse la nuit (`source_lumineuse.usage_nuit`) | envoyée dans les torons des parois, dont elle nourrit les fibres chlorophylliennes | sourcé | actuel | 2015-09 | t43299857-007, fs-3739425-007, sp-ce56931-044, sp-1316-012 |  |
| réglage des saisons (`source_lumineuse.saisons`) | par la durée du jour, amplifiée par une insolation plus ou moins forte selon la zone | sourcé | actuel | 2011-10 | fs-3739425-006, t9946941-006, t16547748-036 |  |
| part de lumière que le rendu garde partout, quelle que soit la longitude (`source_lumineuse.rendu_plancher`) | 0,3 | extrapolé | actuel | 2027-01 | t58487733-055 |  |
| éclairement affiché de jour au pied du voile de 0° (`source_lumineuse.rendu_velum_chaud`) | ~ 660 W/m² | extrapolé | actuel | 2027-01 | sn-anneau-solaire-004 |  |
| éclairement affiché de jour à la longitude de la tente froide (`source_lumineuse.rendu_tente_froide`) | ~ 200 W/m² | extrapolé | actuel | 2027-01 | sn-anneau-solaire-004 |  |
| variation de l'intensité au cours du jour (`source_lumineuse.rendu_loi_jour`) | sin(pi t / T), t compté depuis l'aube, T durée du jour ; nul la nuit | extrapolé | actuel | 2027-01 | sp-1248-034, sn-anneau-solaire-038 |  |
| éclairement affiché à midi au pied du voile de 0° (`source_lumineuse.rendu_midi`) | ~ 1,04 kW/m² | extrapolé | actuel | 2027-01 | sn-anneau-solaire-037 |  |
| durée de l'aube, et du soir (`source_lumineuse.duree_aube`) | ~ 1 h | extrapolé | actuel | 2027-01 | fs-357519-003 |  |
| température de couleur à l'allumage et à l'extinction (`source_lumineuse.temperature_couleur_basse`) | ~ 2500 K | extrapolé | actuel | 2027-01 | sp-280-001 |  |
| nombre de compartiments climatiques (`compartiment_climatique.nombre`) | 3 | sourcé | actuel | 2020-01 | t58487733-029, t33686209-013, fs-5744623-001 | deux pôles et une zone tempérée, le long de l'axe (2005-07) ; 12 (2006-05 à 2008-03) ; quatre bandes, par quart de tour (2008-07) ; un voile chaud et une tente froide (2008-10 à 2011-08) |
| étendue d'un compartiment en longitude (`compartiment_climatique.etendue`) | 120 ° | sourcé | actuel | 2020-01 | fs-5744623-097, t58487733-029 |  |
| longitudes du compartiment chaud et humide (`compartiment_climatique.chaud_humide`) | 0, 120 ° | sourcé | actuel | 2020-01 | t58487733-091, t58487733-073, pdf-t43183187-01-236 |  |
| longitudes du compartiment tempéré et froid (`compartiment_climatique.tempere`) | 120, 240 ° | sourcé | actuel | 2020-01 | t58487733-108, t58487733-074, pdf-t43183187-01-242 |  |
| longitudes du compartiment chaud et sec (`compartiment_climatique.chaud_sec`) | -120, 0 ° | sourcé | actuel | 2020-01 | t58487733-125, t58487733-075, pdf-t43183187-01-239 |  |
| écart de température entre le milieu équatorial et le milieu polaire (`compartiment_climatique.ecart_temperature`) | ~ 40 K | sourcé | actuel | 2013-02 | t33454126-035 |  |
| température de la bande chaude (`compartiment_climatique.temperature_chaud`) | ~ 30 °C | sourcé | envisage | 2008-07 | fs-1797770-009, sp-1253-004 |  |
| température de la bande tempérée (`compartiment_climatique.temperature_tempere`) | ~ 10 °C | sourcé | envisage | 2008-07 | fs-1797770-010, sp-1253-005 |  |
| température ambiante sous la tente froide (`compartiment_climatique.temperature_froid`) | ≤ -10 °C | sourcé | envisage | 2018-06 | t53454518-014, fs-1797770-008 |  |
| précipitations relatives selon la longitude (`compartiment_climatique.profil_precipitations`) | ~ [-62, 0], [-0.1, 0], [0, 1], [298, 0] | déduit | actuel | 2020-01 | t58487733-056, t58487733-052 |  |
| circulation de l'air (`compartiment_climatique.circulation`) | une boucle fermée par compartiment, dans le plan de la section, dans le sens horaire vu de l'arrière | sourcé | actuel | 2020-01 | t58487733-044, t53444368-013, fs-3737252-121 |  |
| diamètre d'une boucle de circulation d'air (`compartiment_climatique.diametre_cellule`) | ≈ 3500 m | déduit | actuel | 2020-01 | t58487733-044, fs-3737252-121 |  |
| nombre de voiles (`voile_climatique.nombre`) | 3 | sourcé | actuel | 2020-01 | t58488065-001, fs-3737252-030, sn-sol-de-l-arche-113 |  |
| longitudes des pieds des voiles (`voile_climatique.longitudes`) | 0, 120, -120 ° | sourcé | actuel | 2020-01 | t58487733-072, fs-5744623-034, pdf-t43183187-01-226 |  |
| forme des voiles (`voile_climatique.forme`) | surface souple tendue de la crête d'un relief au fuseau, en longue courbe qui arrive tangente au fuseau ; les trois font un tourniquet ; bords latéraux concaves, appliqués aux fonds | sourcé | actuel | 2020-01 | t58487733-036, t58487733-038, t58487733-002, sn-sol-de-l-arche-132 |  |
| décalage du sommet d'un voile vers l'ouest par rapport à son pied (`voile_climatique.decalage_sommet`) | ~ 84 ° | déduit | actuel | 2020-01 | t58487733-036, t58487733-078 |  |
| hauteur d'un voile, de la crête du relief au col (`voile_climatique.hauteur`) | ~ 3900 m | déduit | actuel | 2020-01 | t58487733-036, t27738732-022 |  |
| longueur du pied d'un voile, dans le sens de l'axe (`voile_climatique.largeur_pied`) | ~ 7900 m | déduit | actuel | 2020-01 | t58487733-039, t58487733-142 |  |
| longueur du haut d'un voile, dans le sens de l'axe (`voile_climatique.largeur_sommet`) | ~ 3800 m | déduit | actuel | 2020-01 | t58487733-143, t58487733-039 |  |
| surface d'un voile (`voile_climatique.surface`) | ~ 25 km² | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-131, t27738732-023 |  |
| épaisseur d'un voile (`voile_climatique.epaisseur`) | ≥ 1 mm | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-139, t27738732-033 |  |
| masse volumique d'un voile (`voile_climatique.masse_volumique`) | ~ 800 kg/m³ | sourcé | envisage | 2011-09 | sn-sol-de-l-arche-136, t27738732-030 |  |
| masse d'un voile (`voile_climatique.masse`) | ≈ 20 kt | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-140, t27738732-035 |  |
| matière des voiles (`voile_climatique.materiau`) | plastique de densité moyenne armé de nombreuses fibres pendant en corde à sauter, que l'on tend et détend à loisir | sourcé | envisage | 2011-09 | sn-sol-de-l-arche-137, sn-sol-de-l-arche-133, sn-sol-de-l-arche-135 |  |
| aspect des voiles (`voile_climatique.transparence`) | transparents dans le visible, plus ou moins réfléchissants dans l'infrarouge | sourcé | actuel | 2020-01 | t58488065-002, t58487733-002 |  |
| comportement des voiles face aux infrarouges (`voile_climatique.infrarouge`) | les réfléchissent du côté chaud, les absorbent du côté froid | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-152, t27738732-045, t27738732-046 |  |
| passage de l'eau à travers les voiles (`voile_climatique.passage_eau`) | réfrigérés : la vapeur s'y condense, passe de la face sèche à la face humide et ruisselle | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-143, sn-sol-de-l-arche-144, sn-sol-de-l-arche-148 |  |
| revêtement des fonds, « voile du ciel » (`voile_ciel.aspect`) | voile opaque qui couvre les parois radiales et rediffuse le bleu, pour l'aspect d'un ciel terrestre | sourcé | actuel | 2020-01 | t58487733-012, t58487733-013, t33454126-043, fs-3737252-032 | forêt la tête en bas sur les flancs (2006-02) |
| pression que supporte le voile du ciel (`voile_ciel.pression`) | 1 bar | sourcé | actuel | 2013-02 | t33454126-048, fs-3737252-035 |  |
| délai de repositionnement du voile du ciel sur une brèche (`voile_ciel.delai`) | ≤ 0,5 h | sourcé | actuel | 2013-02 | t33454126-050 |  |
| longitudes des bords de la tente froide (`tente_froide.longitudes`) | ~ 157.2, 194.2 ° | extrapolé | actuel | 2027-01 | t58487733-087, t58487733-112, fs-5744623-039 | 152, 189 ° (2020-01) |
| largeur de la tente froide d'ouest en est (`tente_froide.largeur`) | ~ 3200 m | déduit | actuel | 2020-01 | t58487733-089, t58487733-087 |  |
| longueur de la tente froide, du nord au sud (`tente_froide.longueur`) | 10 km | sourcé | actuel | 2020-01 | fs-5744623-040, t58487733-087 |  |
| longueur du faîtage de la tente froide (`tente_froide.faitage`) | ~ 7100 m | déduit | actuel | 2020-01 | t58487733-113, t58487733-114 |  |
| hauteur du faîtage de la tente froide (`tente_froide.hauteur`) | ≈ 650 m | déduit | actuel | 2020-01 | t58487733-046, t58487733-047 |  |
| aspect de la tente froide (`tente_froide.aspect`) | toit à deux pans ; dehors, semi-réfléchissant ; dedans, bleu comme le voile du ciel | sourcé | envisage | 2020-01 | t58488065-004, t58488065-005, t58487733-046 |  |
| enveloppe de la tente froide (`tente_froide.film`) | film fin qui la ferme entièrement et réfléchit tous les infrarouges venus des parois et du sol | sourcé | actuel | 2009-09 | fs-2539699-009, fs-2539699-010 |  |
| nombre d'espèces embarquées (`ecosysteme.nombre_especes`) | ≈ 1000000 | sourcé | actuel | 2018-06 | t53446244-005, t44357407-003, fs-5744626-003 |  |
| nombre de biomes (`ecosysteme.nombre_biomes`) | ~ 15 | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-087, t16547748-033 |  |
| nombre d'écorégions (`ecosysteme.nombre_ecoregions`) | ≈ 100 | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-088, t16547748-034 |  |
| surface des milieux naturels (`ecosysteme.surface_naturelle`) | ~ 200 km² | sourcé | actuel | 2011-08 | t27432118-006 |  |
| conditions faites aux grands animaux (`ecosysteme.grands_animaux`) | territoire cloisonné par hexagones, un immense semi-zoo ; nourriture complétée | sourcé | actuel | 2023-12 | t58495015-009, t69778497-007, t69778497-005, t27432118-012 |  |
| vie des oiseaux (`ecosysteme.oiseaux`) | libres dans tout le volume d'air, sans volière ; mangeoires le long des parois | sourcé | actuel | 2013-03 | t33711338-032, t17452161-002 |  |
| surface des forêts tropicales humides de feuillus (`ecosysteme.biome_foret_tropicale_humide`) — de 7 à 70° est, sur toute la longueur | ~ 23,6 km² | extrapolé | actuel | 2027-01 | t58487733-093, t58487733-094 | 21 km² (2020-01) |
| surface de la mangrove (`ecosysteme.biome_mangrove`) — de 24 à 113° est, de -2 500 à +1 650 m | ~ 12,4 km² | extrapolé | actuel | 2027-01 | t58487733-097, t58487733-098 | 11 km² (2020-01) |
| surface des prairies et savanes tropicales (`ecosysteme.biome_savane_tropicale`) — de 50 à 113° est, de +1 650 à +4 550 m | ~ 11,2 km² | extrapolé | actuel | 2027-01 | t58487733-095, t58487733-096 | 10 km² (2020-01) |
| surface des prairies et savanes inondées (`ecosysteme.biome_savane_inondee`) — de 59 à 113° est, de +1 250 à +2 500 m | ~ 3,7 km² | extrapolé | actuel | 2027-01 | t27805536-029, t33454126-098 | 3 km² (2020-01) |
| surface des forêts tropicales de conifères (`ecosysteme.biome_coniferes_tropicaux`) — de 67 à 96° est, de -4 550 à -2 100 m | ~ 4,4 km² | extrapolé | actuel | 2027-01 | t58487733-099, t58487733-100 | 4 km² (2020-01) |
| surface des forêts tropicales sèches (`ecosysteme.biome_foret_tropicale_seche`) — de 93 à 113° est, de -4 550 à -2 100 m | ~ 3,1 km² | extrapolé | actuel | 2027-01 | t27805536-020 | 2,8 km² (2020-01) |
| surface des forêts tempérées de feuillus et mixtes (`ecosysteme.biome_foret_temperee_feuillue`) — de 127 à 147° est, puis de 156 à 127° ouest | ~ 18,6 km² | extrapolé | actuel | 2027-01 | t58487733-109, t58487733-110 | 19 km² (2020-01) |
| surface des forêts tempérées de conifères (`ecosysteme.biome_foret_temperee_coniferes`) — de 144 à 156° est, puis de 164 à 153° ouest | ~ 8,7 km² | extrapolé | actuel | 2027-01 | sn-interieur-de-l-arche-126, t16547748-067 | 8 km² (2020-01) |
| surface de la toundra (`ecosysteme.biome_toundra`) — sous la tente froide, de -1 250 à +4 550 m | ~ 10,6 km² | extrapolé | actuel | 2027-01 | t58487733-115, t58487733-116 | 9,4 km² (2020-01) |
| surface des champs de glace (`ecosysteme.biome_glace`) — sous la tente froide | ~ 1,2 km² | extrapolé | actuel | 2027-01 | t58487733-117, t58487733-118 | 1,1 km² (2020-01) |
| surface de la forêt boréale (`ecosysteme.biome_taiga`) — sous la tente froide, de -2 500 à -850 m et de -4 550 à -3 300 m | ~ 8,1 km² | extrapolé | actuel | 2027-01 | t58487733-119, t58487733-120 | 7 km² (2020-01) |
| surface des prairies et savanes tempérées (`ecosysteme.biome_prairie_temperee`) — de 113 à 59° ouest, de +1 250 à +4 550 m | ~ 13,1 km² | extrapolé | actuel | 2027-01 | t58487733-128, t58487733-129 | 12 km² (2020-01) |
| surface des forêts et broussailles méditerranéennes (`ecosysteme.biome_mediterraneen`) — de 113 à 33° ouest, de -2 500 à 0 m | ~ 11,2 km² | extrapolé | actuel | 2027-01 | t58487733-130, t58487733-131 | 10 km² (2020-01) |
| surface des déserts et broussailles arides (`ecosysteme.biome_desert`) — de 27 à 7° ouest sur presque toute la longueur, et en chapelet le long des bords nord et sud | ~ 18,6 km² | extrapolé | actuel | 2027-01 | t58487733-132, t58487733-133 | 16 km² (2020-01) |
| surface des prairies et broussailles de montagne (`ecosysteme.biome_prairie_montagne`) — de 130 à 120° ouest, flanc ouest du relief | ~ 6,8 km² | extrapolé | actuel | 2027-01 | t58487733-126, t58487733-127 | 5 km² (2020-01) |
| milieux portés par les flancs des trois reliefs (`ecosysteme.flancs_reliefs`) | 0° ouest : désert, 0° est : forêt tropicale humide, 120° est, flanc ouest : forêt tropicale, 120° est, flanc est : forêt tempérée de feuillus, 120° ouest, flanc ouest : prairies de montagne, 120° ouest, flanc est : méditerranéen | déduit | actuel | 2020-01 | t58487733-127, t58487733-144, fs-4536149-021 |  |
| température de l'air au sol, par milieu (`ecosysteme.temperatures`) | ~ ['foret_tropicale_humide', 30, 25, 28, 23], ['mangrove', 29, 25, 27, 23], ['savane_tropicale', 32, 24, 28, 20], ['savane_inondee', 31, 25, 27, 21], ['coniferes_tropicaux', 27, 19, 23, 15], ['foret_tropicale_seche', 32, 24, 28, 20], ['foret_temperee_feuillue', 23, 16, 7, 0], ['foret_temperee_coniferes', 18, 12, 4, -2], ['prairie_montagne', 18, 11, 4, -3], ['toundra', 5, -1, -23, -29], ['glace', 1, -3, -25, -29], ['taiga', 13, 6, -21, -28], ['prairie_temperee', 27, 18, 9, 0], ['mediterraneen', 27, 20, 15, 8], ['desert', 38, 26, 28, 16] °C | extrapolé | actuel | 2027-01 | fs-1797770-009, fs-1797770-010, t53454518-014, t33454126-035 |  |
| humidité relative de l'air au sol, par milieu (`ecosysteme.humidite`) | ~ ['foret_tropicale_humide', 80, 95], ['mangrove', 75, 90], ['savane_tropicale', 50, 75], ['savane_inondee', 65, 90], ['coniferes_tropicaux', 60, 85], ['foret_tropicale_seche', 55, 80], ['foret_temperee_feuillue', 65, 85], ['foret_temperee_coniferes', 75, 90], ['prairie_montagne', 65, 85], ['toundra', 75, 85], ['glace', 80, 85], ['taiga', 65, 80], ['prairie_temperee', 45, 70], ['mediterraneen', 50, 75], ['desert', 15, 35] % | extrapolé | actuel | 2027-01 | t58487733-099, t58487733-115, t58487733-132 |  |
| hauteur de pluie par an, par milieu (`ecosysteme.pluie`) | ≈ ['foret_tropicale_humide', 4000, "toute l'année"], ['mangrove', 3000, "toute l'année"], ['savane_tropicale', 900, 'été'], ['savane_inondee', 1200, 'été'], ['coniferes_tropicaux', 1300, 'été'], ['foret_tropicale_seche', 1100, 'été'], ['foret_temperee_feuillue', 900, "toute l'année"], ['foret_temperee_coniferes', 1200, "surtout l'hiver"], ['prairie_montagne', 1000, "toute l'année, neige l'hiver"], ['toundra', 250, "surtout l'été, neige le reste du temps"], ['glace', 200, 'neige'], ['taiga', 450, "surtout l'été, neige le reste du temps"], ['prairie_temperee', 400, 'printemps et été'], ['mediterraneen', 600, 'hiver'], ['desert', 120, 'rares averses'] mm | extrapolé | actuel | 2027-01 | t58487733-056, t58487733-130, t58487733-132 |  |
| vitesse du vent au sol, par milieu (`ecosysteme.vent`) | ≈ ['foret_tropicale_humide', 1, 0.5], ['mangrove', 3, 1.5], ['savane_tropicale', 4, 2], ['savane_inondee', 4, 2], ['coniferes_tropicaux', 2, 1], ['foret_tropicale_seche', 2, 1], ['foret_temperee_feuillue', 2, 1], ['foret_temperee_coniferes', 2, 1], ['prairie_montagne', 6, 3], ['toundra', 2, 1], ['glace', 3, 1.5], ['taiga', 1, 0.5], ['prairie_temperee', 5, 2.5], ['mediterraneen', 3, 1.5], ['desert', 5, 2.5] m/s | extrapolé | actuel | 2027-01 | t58487733-044, t58493698-002, t33454126-030 |  |
| pression de l'air au sol (`atmosphere.pression_sol`) | 1013 hPa | sourcé | actuel | 2013-04 | sn-atmosphere-de-l-arche-003, t30748051-049, fs-313959-009 |  |
| température moyenne de l'air (`atmosphere.temperature_reference`) | ~ 15 °C | sourcé | actuel | 2018-06 | sn-atmosphere-de-l-arche-006, t53454518-007 | 20 °C (2007-05 à 2012-06) |
| pression selon l'altitude (`atmosphere.loi_pression`) | P(z) = P0 exp(-(M g0 / R T) z (1 - z / 2 Ra)), Ra rayon du corps | sourcé | actuel | 2013-04 | sn-atmosphere-de-l-arche-001, t10099649-006, fs-1798321-007 |  |
| pression de l'air au ras du col (`atmosphere.pression_moyeu`) | 755 hPa | déduit | actuel | 2013-04 | sn-atmosphere-de-l-arche-001 |  |
| baisse de pression du sol au col (`atmosphere.baisse_pression`) | ~ 25 % | sourcé | actuel | 2008-07 | t10099649-001, fs-1798321-002 | 1 % (2005-07) |
| altitude terrestre de même pression que le haut de l'arche (`atmosphere.altitude_equivalente`) | ≤ 2500 m | sourcé | actuel | 2013-03 | t10099649-008, fs-1798321-009, t33711467-007 |  |
| masse volumique de l'air au sol (`atmosphere.masse_volumique_sol`) | 1,225 kg/m³ | déduit | actuel | 2013-04 | sn-atmosphere-de-l-arche-003, sn-atmosphere-de-l-arche-005, sn-atmosphere-de-l-arche-006 |  |
| composition de l'air (`atmosphere.composition`) | air terrestre : azote, 21 % d'oxygène, vapeur d'eau, gaz carbonique et méthane | extrapolé | actuel | 2013-04 | sn-atmosphere-de-l-arche-005, fs-3755976-002, fs-1798415-004 |  |
| température minimale en altitude (`atmosphere.temperature_altitude`) | ≥ 0 °C | sourcé | envisage | 2006-12 | t10099649-010, t10099649-009 |  |
| vents (`atmosphere.vent`) | présents, portés par les écarts de température ; assez violents d'un compartiment à l'autre | sourcé | envisage | 2020-01 | t58493698-002, t33454126-030, t33454126-046 |  |
| vitesse moyenne de l'air qui emporterait toute la chaleur du sol (`atmosphere.vitesse_colonne`) | ≈ 0,02 m/s | sourcé | ancien | 2008-07 | fs-1797770-016, sp-1253-021 |  |
| hauteur de pluie par an, moyenne de l'arche (`atmosphere.precipitations_moyennes`) — si toute la pluie rejoignait l'Euphrate | ≈ 2 m | déduit | actuel | 2011-09 | sn-sol-de-l-arche-161 | 8,5 m (2007-05 à 2007-06) |
| hauteur de pluie par an juste à l'est du voile de 0° (`atmosphere.precipitations_max`) — si le schéma climatique se lit en valeurs | ≈ 4,8 m | déduit | actuel | 2020-01 | t58487733-056, sn-sol-de-l-arche-161 |  |
| altitude des nuages dessinés (`atmosphere.nuages_altitude`) | ≈ 1300 à 3500 m | déduit | actuel | 2020-01 | t58487733-049, t53444368-018 |  |
| orages (`atmosphere.orages`) | pas de grand orage ; éclairs et tonnerre douteux | sourcé | actuel | 2006-07 | t9043500-001, t9043500-004, t9043500-003 |  |
| vue depuis le sol (`atmosphere.vue`) | au zénith, le fuseau ; autour, l'antipode à 10 km, bleui, comme vu d'un avion de ligne ; à l'est et à l'ouest, le sol qui s'élève ; au nord et au sud, le voile bleu des fonds | sourcé | actuel | 2026-11 | t75583650-001, t17421340-004, sp-ce225-001, t58487733-013 |  |
| nombre d'alvéoles de l'arche de Noé (`arche_de_noe.nombre_alveoles`) | ≈ 1000000 | sourcé | actuel | 2019-07 | t57003057-030, fs-5744626-021 |  |
| emplacement de l'arche de Noé (`arche_de_noe.emplacement`) | dans le Moyeu, dont elle occupe une grande partie | sourcé | actuel | 2020-01 | t57003057-029, t58497490-001 |  |
| une alvéole (`arche_de_noe.alveole`) | cage hermétique et isolée ; lumière, température, humidité, gaz, eau, sel et nourriture réglés un par un | sourcé | actuel | 2016-11 | fs-5744626-022, fs-5744626-025, fs-5744626-020 |  |
| rôle de l'arche de Noé (`arche_de_noe.role`) | secours mutuel : elle réensemence le milieu naturel, qui repeuple les cages | sourcé | actuel | 2021-06 | t63140159-014, t44357407-030, t44357407-031 |  |

## Propulsion, corolle, mât, palier et haubans

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| principe de la propulsion (`moteur.principe`) | fusion thermonucléaire pulsée : des charges explosent une à une dans le vide, au foyer d'un champ magnétique, et le plasma est éjecté vers l'arrière | sourcé | actuel | 2026-11 | t75539719-003, t75137647-001, t75137647-004, t55913254-001, t42070447-026 | moteur ionique unique dans l'axe (2005-07) ; fusion thermonucléoélectrique continue, tuyère magnétique (2006-02) ; fusion par confinement électrostatique continu (type WB6 de Bussard), plasma rayonnant autour du foyer (2008-03) |
| déroulement d'un tir, phases A1 et A2 (`moteur.sequence_tir`) — A1 et A2 | prélever la glace à la proue, en extraire le deutérium, loger la charge de deutérium au cœur d'un gros glaçon profilé, convoyer le glaçon jusqu'à la poupe, le charger dans un barillet, le propulser dans le vide, déclencher un tir (laser, faisceau d'électrons ou autre), les neutrons chauffent la glace, qui devient plasma, la tuyère magnétique éjecte le plasma | sourcé | actuel | 2026-05 | t63140159-002, t63140159-003, t63140159-004, t74653641-007, t74653641-009 |  |
| charge employée au freinage (`moteur.charge_freinage`) — A3 | proton et bore 11, sans boule de neige ni dilution du jet | sourcé | envisage | 2026-05 | t74653641-025, t74653641-027, t74653641-026 |  |
| rôle du champ magnétique (`moteur.champ_magnetique`) | un champ intense à la corolle contient l'explosion et dirige le plasma ; il est produit avec la chaleur résiduelle récupérée | sourcé | actuel | 2026-05 | t74653641-009, t74653641-024, t55913254-009, sn-arche-interstellaire-article-066 |  |
| diamètre d'une boule de neige propulsive (`moteur.boule_diametre`) — A1 et A2 | 10 m | sourcé | envisage | 2019-06 | t56725817-018, t56725817-016 |  |
| masse d'une boule de neige de 10 m (`moteur.boule_masse`) — A1 et A2 | 480 t | déduit | envisage | 2019-06 | t56725817-018 |  |
| temps entre deux tirs, pour toute la corolle, avec des boules de 10 m (`moteur.intervalle_tirs_a1`) — A1 | 18 s | déduit | envisage | 2019-06 | t56725817-018, t74653641-044 |  |
| temps entre deux tirs, pour toute la corolle, avec des boules de 10 m (`moteur.intervalle_tirs_a2`) — A2, du début à la fin | 46 à 216 s | déduit | envisage | 2019-06 | t56725817-018, t74653641-056, t74653641-057 |  |
| énergie cinétique du jet produite par un tir, boules de 10 m (`moteur.energie_tir_a1`) — A1 | 180 PJ | déduit | envisage | 2019-06 | t56725817-018, t74653641-043 |  |
| réglage de la puissance (`moteur.regulation`) | tout ou rien : arrêt ou pleine puissance ; la poussée ne varie que par le débit et la vitesse d'éjection | sourcé | actuel | 2017-05 | t49828372-007, t49828372-008, fs-5731383-016, pdf-t43183187-01-046 |  |
| état des moteurs selon la phase (`moteur.etat_par_phase`) | A1 : allumés, en poupe, A2 : allumés, en poupe, B : éteints, en poupe, A3 : allumés, en proue | sourcé | actuel | 2026-05 | t74653641-079, t74556255-059, t74556255-060 |  |
| puissance motrice (`moteur.puissance`) — A1, A2 et A3 | ~ 10 PW | sourcé | actuel | 2026-11 | t75539719-002, t74653641-042, t73105002-012, t56998013-018, pdf-t43183187-01-138 | 4 EW (2009-05) |
| vitesse d'éjection u, phase A1 (`moteur.vitesse_ejection_a1`) — A1 | 867 km/s | sourcé | actuel | 2026-05 | t74653641-043, t74556255-030, t56998013-024, fs-5731383-022, pdf-t43183187-01-139 | 10000 km/s (2005-07) ; 15000 km/s (2005-11) ; 11750 km/s (2011-11) ; 5648 km/s (2012-08) |
| vitesse d'éjection u au début de A2, égale à la vitesse de l'arche (`moteur.vitesse_ejection_a2_debut`) — A2, début | 1380 km/s | sourcé | actuel | 2026-05 | t74653641-061, t74653641-055, t74556255-035 |  |
| vitesse d'éjection u à la fin de A2, égale à la vitesse de l'arche (`moteur.vitesse_ejection_a2_fin`) — A2, fin | 3000 km/s | sourcé | actuel | 2026-05 | t74653641-062, t74653641-055, t74556255-035 |  |
| vitesse d'éjection u, phase A3 (`moteur.vitesse_ejection_a3`) — A3 | 4800 km/s | sourcé | actuel | 2026-05 | t74653641-071, t74556255-043, t56998013-047, fs-5731383-041, pdf-t43183187-01-141 |  |
| rapport optimal de la vitesse d'éjection à la vitesse atteinte, phase A1 (`moteur.rapport_ejection_a1`) — A1 | 0,6275 | sourcé | actuel | 2015-09 | pdf-t43183187-01-027, pdf-t43183187-01-018, fs-4136719-019 | 1,255 (2012-08) |
| rapport de la vitesse d'éjection à la vitesse de croisière, phase A3 (`moteur.rapport_ejection_a3`) — A3 | ~ 1,6 | sourcé | actuel | 2015-09 | pdf-t43183187-01-049, pdf-t43183187-01-021, pdf-t43183187-01-028 |  |
| débit de masse éjectée q, phase A1 (`moteur.debit_a1`) — A1 | ~ 27 t/s | sourcé | actuel | 2026-05 | t74653641-044, t74556255-031, t56998013-025, fs-5731383-023, pdf-t43183187-01-142 | 5,2 t/s (2008-05) ; 25 t/s (2013-09) |
| poussée T, phase A1 (`moteur.poussee_a1`) — A1 | ~ 2,4 Mtf | sourcé | actuel | 2026-05 | t74653641-045, t74556255-032, t56998013-026, fs-5731383-024, pdf-t43183187-01-145 | 350 GN (2006-02) ; 100 Mtf (2006-06) ; 8 Mtf (2007-02) ; 14 Mtf (2013-09) |
| débit de masse éjectée q, phase A2, début (`moteur.debit_a2_debut`) — A2, début | ~ 10,5 t/s | sourcé | actuel | 2026-05 | t74653641-056, t74556255-036, fs-5731383-031, pdf-t43183187-01-143 |  |
| poussée T, phase A2, début (`moteur.poussee_a2_debut`) — A2, début | ~ 1,5 Mtf | sourcé | actuel | 2026-05 | t74653641-058, t74556255-037, fs-5731383-032, pdf-t43183187-01-146 |  |
| débit de masse éjectée q, phase A2, fin (`moteur.debit_a2_fin`) — A2, fin | ~ 2,2 t/s | sourcé | actuel | 2026-05 | t74653641-057, t74556255-036, fs-5731383-031, pdf-t43183187-01-143 |  |
| poussée T, phase A2, fin (`moteur.poussee_a2_fin`) — A2, fin | ~ 0,7 Mtf | sourcé | actuel | 2026-05 | t74653641-059, t74556255-037, fs-5731383-032, pdf-t43183187-01-146 |  |
| débit de masse éjectée q, phase A3 (`moteur.debit_a3`) — A3 | ~ 0,9 t/s | sourcé | actuel | 2026-05 | t74653641-072, t74556255-044, fs-5731383-042, pdf-t43183187-01-144 |  |
| poussée T, phase A3 (`moteur.poussee_a3`) — A3 | ~ 0,4 Mtf | sourcé | actuel | 2026-05 | t74653641-073, t74556255-045, fs-5731383-043, pdf-t43183187-01-147 |  |
| nombre de moteurs (alvéoles) sur la corolle (`moteur.nombre`) | ≈ 93312 | sourcé | actuel | 2013-06 | cs-90077-005, fs-4537064-032, t33711338-006, fs-3930704-003, cs-86270-010 | 1 (2005-07) ; 10000000 (2006-01) |
| nombre de moteurs par grand hexagone (`moteur.nombre_par_hexagone`) | 54 | sourcé | actuel | 2008-04 | cs-90077-002 | 60 (2008-03) |
| disposition des moteurs (`moteur.pavage`) | alvéoles hexagonales jointives, qui pavent chaque pétale | sourcé | actuel | 2019-02 | t55774363-050, t14656056-020, cs-86270-007, t55913254-006 |  |
| largeur d'une alvéole, entre deux côtés opposés (`moteur.largeur_alveole`) | 50 m | déduit | actuel | 2013-06 | cs-90077-005, t55774363-054 |  |
| diamètre d'ouverture d'un moteur (`moteur.ouverture`) | 30 m | sourcé | actuel | 2008-03 | cs-86270-021 | 5 m (2006-01) |
| puissance moyenne par moteur (`moteur.puissance_unitaire`) | 107 GW | déduit | actuel | 2026-11 | t75539719-002, cs-90077-005 | 25000 GW (2008-03) ; 50000 GW (2008-04) ; 5200 GW (2008-05) |
| température au centre de la réaction (`moteur.temperature_foyer`) | ≈ 1000000000 K | sourcé | actuel | 2026-08 | t75137647-002, fs-4537064-039, cs-90077-007 |  |
| température du plasma qui entoure le foyer et arrête rayons X, gamma et neutrons (`moteur.plasma_absorbant`) | ≈ 20000 K | sourcé | envisage | 2015-05 | t42070447-017, t42070447-018, t14656056-014, cs-112268-031 |  |
| rayonnements émis en phase motrice (`moteur.rayonnement_jet`) | lumière visible éblouissante, ultraviolet, rayons X et gamma, ondes radio synchrotron, neutrons, sauf au freinage | sourcé | actuel | 2026-05 | t31375394-004, t31375394-003, cs-90077-008, t16839090-005, t74653641-003 |  |
| ce que laisse la propulsion derrière l'arche (`moteur.jet_trace`) | une traînée de plasma en expansion | sourcé | actuel | 2019-06 | t56743822-001 |  |
| couleur du jet à l'écran (`moteur.couleur_jet`) | blanc bleuté très lumineux à la sortie des alvéoles, qui pâlit vers un mauve clair diffus | extrapolé | actuel | 2012-02 | fs-3930449-004, t16839090-005, t42070447-019 |  |
| direction du jet (`moteur.direction_jet`) | parallèle à l'axe : vers l'arrière en A1 et A2, vers la cible en A3 | sourcé | actuel | 2015-02 | fs-4477172-065, sp-article-fr-199, sp-686-022, cs-46026-020, t41167093-006 |  |
| ce qu'est la corolle (`corolle.definition`) | surface motrice en couronne de douze pétales plats, immobile, haubanée à la pointe du mât | sourcé | actuel | 2019-12 | t58377840-004, t49830828-005, fs-4477172-020, sn-arche-interstellaire-article-213 | anneau moteur conique, à 45° (2005-11) ; deux corolles de panneaux de glace, une en poupe, une en proue (2006-06) ; une seule corolle, déplacée pour le freinage (2008-04) |
| nombre de corolles motrices (`corolle.nombre`) | 1 | sourcé | actuel | 2013-04 | fs-4477172-018, t14646181-004 | 2 (2006-06) |
| nombre de pétales (`corolle.nombre_petales`) | 12 | sourcé | actuel | 2019-02 | t55774363-049, t49841072-044, pdf-t43183187-01-101, cs-113885-006, sp-290-009 |  |
| angle entre les pétales et l'axe (`corolle.angle_axe`) | 30 ° | sourcé | actuel | 2019-02 | t42071033-063, fs-4597112-012, fs-3737252-039, t55774363-048 | 45 ° (2005-11) |
| rayon au petit bord des pétales (`corolle.rayon_interieur`) | 5000 m | déduit | actuel | 2019-02 | t55774363-048, fs-4597112-034 |  |
| longueur de la corolle le long de l'axe (`corolle.longueur_axiale`) | 5200 m | déduit | actuel | 2019-02 | t42071033-062, t42071033-063 |  |
| surface motrice totale (`corolle.surface`) | 204 km² | sourcé | actuel | 2015-05 | t42071033-067, fs-4597112-028, fs-3737252-064, t42070447-025 | 155 km² (2008-09) |
| nombre de grands hexagones sur toute la corolle (`corolle.nombre_hexagones`) | 1728 | déduit | actuel | 2008-04 | cs-90077-003, cs-90077-005 |  |
| puissance motrice par unité de surface (`corolle.densite_puissance`) | 49 MW/m² | déduit | actuel | 2026-11 | t75539719-002, t42071033-067 | 50000 MW/m² (2008-04) ; 20000 MW/m² (2011-07) |
| température de rayonnement de la corolle (`corolle.temperature`) | ~ 6000 K | sourcé | actuel | 2016-11 | fs-5744621-023, pdf-t43183187-01-167, fs-5744621-021, fs-5744621-022 |  |
| structure porteuse (`corolle.structure`) | filet de câbles tendus dont chaque nœud porte un moteur ; tout travaille en traction, presque rien n'est rigide | sourcé | actuel | 2017-05 | t49830828-005, fs-4477172-020, fs-3930704-004, sp-694-012, sn-arche-interstellaire-article-212 | épais panneaux de glace carburant creusés d'alvéoles (2006-06) |
| matériaux (`corolle.materiau`) | carbone et métaux | sourcé | actuel | 2016-11 | fs-5744621-039, pdf-t43183187-01-177 |  |
| rotation (`corolle.rotation`) | aucune : la corolle est fixe, comme le mât | sourcé | actuel | 2012-08 | sn-arche-de-gilgamesh-023, t14640506-004, t8585114-002, cs-46026-003 |  |
| inclinaison possible de la corolle avec le mât (`corolle.orientation_max`) | ≤ 10 ° | sourcé | actuel | 2007-04 | sp-692-014, sp-ce164-020 |  |
| aspect allumé (`corolle.couleur_allumee`) — A1, A2, A3 | blanc éblouissant, mosaïque serrée de cellules hexagonales lumineuses | sourcé | actuel | 2015-09 | pdf-t43183187-01-247, pdf-t43183187-01-060, t16839090-005, t16839090-007 |  |
| aspect éteint (`corolle.couleur_eteinte`) — B | gris clair | sourcé | actuel | 2012-03 | fs-3934122-021, t14640506-021, sn-arche-interstellaire-article-228 |  |
| personnes mobilisées pour passer la corolle en proue (`corolle.effectif_bascule`) — entre l'accélération et le freinage | ≈ 10000 hab | sourcé | envisage | 2017-05 | t49830828-013 |  |
| durée du passage de la corolle et du bouclier (`corolle.duree_bascule`) — entre l'accélération et le freinage | quelques mois | sourcé | envisage | 2017-05 | t49830828-012 |  |
| passage de la corolle de la poupe à la proue (`corolle.bascule`) — entre l'accélération et le freinage | les attaches des haubans passent de la pointe du mât de poupe à celle du mât de proue et la corolle se retourne vers l'avant ; les moteurs sont désassemblés puis réassemblés en proue | sourcé | actuel | 2026-05 | t74653641-078, t49830828-006, t49830828-001, t49830828-011, fs-4477172-021 | retournement de la corolle de proue, déjà en place, en tirant sur les câbles (2006-06) ; moteurs retirés câble par câble et reposés sur le mât avant, sans perte de motricité (2013-04) |
| rayon du petit bord des pétales pendant le passage (`corolle.bascule_rayon_bord`) — bascule | 5200 m | extrapolé | actuel | 2017-05 | t49830828-006 |  |
| rayon hors tout au milieu du passage, pétales à plat (`corolle.bascule_rayon_max`) — bascule | 11200 m | extrapolé | actuel | 2017-05 | t49830828-006 |  |
| forme d'un pétale (`petale.forme`) | trapèze isocèle plat, petit côté vers l'axe, pavé d'hexagones | sourcé | actuel | 2019-02 | t55774363-050, t42071033-065, t49841072-065, fs-5744621-030 |  |
| petit côté, du côté du corps (`petale.petit_cote`) | 1790 m | sourcé | actuel | 2019-02 | t55774363-051, t49841072-045, pdf-t43183187-01-102, fs-4597112-024, fs-3737252-060 |  |
| grand côté, au bord extérieur (`petale.grand_cote`) | 3900 m | sourcé | actuel | 2019-02 | t55774363-052, t49841072-046, pdf-t43183187-01-103, fs-4597112-025, fs-3737252-061 |  |
| longueur (`petale.longueur`) | 6000 m | sourcé | actuel | 2019-02 | t55774363-053, t49841072-047, t42071033-062, fs-4597112-026, fs-3737252-062 |  |
| surface d'un pétale (`petale.surface`) | 17 km² | sourcé | actuel | 2019-02 | t55774363-054, t42071033-066, fs-4597112-027, fs-3737252-063 |  |
| nombre de grands hexagones par pétale (`petale.nombre_hexagones`) | 144 | sourcé | actuel | 2008-04 | cs-90077-003, cs-86270-009 |  |
| largeur d'un grand hexagone, entre deux côtés opposés (`petale.largeur_hexagone`) | 370 m | déduit | actuel | 2008-04 | cs-90077-003, t55774363-054 |  |
| angle entre la verticale du plan et le milieu du premier pétale (`petale.decalage_angulaire`) | 15 ° | déduit | actuel | 2019-02 | t55774363-048, t8574490-004 |  |
| vide entre deux pétales voisins, au petit bord (`petale.intervalle_interieur`) | 860 m | déduit | actuel | 2019-02 | t55774363-051, t55774363-049 |  |
| vide entre deux pétales voisins, au grand bord (`petale.intervalle_exterieur`) | 370 m | déduit | actuel | 2019-02 | t55774363-052, t55774363-049 |  |
| épaisseur d'un pétale (`petale.epaisseur`) | 100 m | extrapolé | actuel | 2012-03 | fs-3934122-021, fs-5744621-033 | 600 m (2006-06) |
| forme du mât (`mat.forme`) | deux fuseaux très allongés, mis bout à bout au centre du corps, chacun fait de douze tubes en couronne autour d'un axe vide, écartés au milieu et serrés aux bouts | sourcé | actuel | 2026-05 | t55774363-055, t74653641-101, sp-1173-027, fs-5731417-038, sn-arche-de-gilgamesh-012 | un seul fuseau de 18 km, palier à la proue (2013-09) |
| nombre de fuseaux (mât de poupe, mât de proue) (`mat.nombre_fuseaux`) | 2 | déduit | actuel | 2019-02 | t55774363-055, fs-4595086-011 | 1 (2013-09) |
| longueur d'un fuseau (`mat.longueur_fuseau`) | 12400 m | déduit | actuel | 2019-02 | t55774363-055 | 12,5 km (2008-03) ; 12 km (2013-06) ; 18 km (2013-09) |
| nombre de tubes par fuseau (`mat.nombre_poutres`) | 12 | sourcé | actuel | 2013-03 | t33552735-017, fs-1608811-004, t17424164-017, sp-1173-016 |  |
| diamètre extérieur d'un tube (`mat.diametre_poutre`) | 30 m | sourcé | actuel | 2013-09 | fs-4595042-023, t33552735-012, fs-1608811-005, t17424164-018 |  |
| diamètre intérieur d'un tube (`mat.diametre_interieur_poutre`) | 24 m | sourcé | actuel | 2013-03 | t33552735-013, sp-1173-012 |  |
| épaisseur de paroi d'un tube (`mat.epaisseur_paroi_poutre`) | 3 m | sourcé | actuel | 2013-03 | t33552735-014, fs-1608811-006, sp-1173-013 |  |
| rayon du fuseau à son plus large (`mat.rayon_renflement`) | 190 m | déduit | actuel | 2019-02 | t55774363-055 |  |
| rayon du cercle des axes des douze tubes, là où ils se touchent (`mat.rayon_bouts`) | 58 m | déduit | actuel | 2008-03 | sp-1173-027, fs-1608811-005 |  |
| inclinaison des tubes sur l'axe, près des bouts (`mat.angle_poutres`) | ~ 2 ° | sourcé | actuel | 2008-03 | fs-1608811-012 |  |
| matériau du mât (`mat.materiau`) | carbone | sourcé | actuel | 2016-11 | fs-5744621-038, pdf-t43183187-01-176, fs-4537064-045, t33552735-003 |  |
| rotation du mât (`mat.rotation`) | aucune : fixe, il traverse le corps tournant | sourcé | actuel | 2013-09 | fs-4595042-047, fs-675343-002, t8818089-006 |  |
| façon de travailler (`mat.travail`) | seul élément de l'arche en compression | sourcé | actuel | 2013-06 | fs-4537064-052, sn-arche-interstellaire-article-216, sp-690-008 |  |
| angle dont le mât peut s'écarter de l'axe (`mat.debattement`) | ≤ 10 ° | sourcé | actuel | 2013-09 | fs-4595042-003, fs-3927662-002, fs-4537064-017, t14640506-010 | 5 ° (2006-07) ; 3 ° (2013-09) |
| masse des deux fuseaux (`mat.masse`) | 0,13 Gt | déduit | actuel | 2013-03 | t33552735-005, t33552735-013 | 0,52 Gt (2013-03) |
| poussée qu'un tube supporte avant de flamber (`mat.resistance_poutre`) | 4,7 GN | déduit | actuel | 2013-03 | t33552735-011, t33552735-015 | 10 GN (2013-03) |
| poussée portée par chaque tube aujourd'hui, au plus fort (`mat.poussee_par_poutre`) — A1 | 1,96 GN | déduit | actuel | 2026-05 | t74653641-045, t33552735-017 | 6,5 GN (2013-03) |
| poussée portée par chaque tube dans le voyage vers Proxima, au plus fort (`mat.poussee_par_poutre_proxima`) — A1, voyage vers Proxima | 2,83 GN | déduit | actuel | 2026-05 | t74653641-045, t33552735-017 |  |
| diamètre de chaque faisceau de haubans de la corolle pour le voyage vers Proxima (`cables.haubans_corolle_diametre_proxima`) — voyage vers Proxima | 3,2 m | déduit | actuel | 2026-05 | t74653641-045 |  |
| maintien des douze tubes (`mat.colliers`) | colliers de section carrée sur chaque tube, traversés par un faisceau de câbles qui les relie entre eux, répétés sur toute la longueur | sourcé | actuel | 2015-09 | pdf-t43183187-01-245, pdf-t43183187-01-246, sp-1173-024, sp-1173-020, t16839090-001 | rotule au milieu de chaque fuseau (2005-11) |
| nombre de cerclages de câbles par fuseau (`mat.nombre_colliers`) | 11 | extrapolé | actuel | 2008-03 | sp-1173-024 |  |
| rôle et type du palier central (`palier.principe`) | palier magnétique supraconducteur, à géométrie sphérique (rotule), qui passe la poussée du mât fixe au corps tournant sans frottement | sourcé | actuel | 2013-06 | fs-4537064-048, t33552735-022, t33552735-063, sp-692-013, t33552735-021 | un palier de chaque côté, au bout du moyeu (2005-11) ; 3 x 2 paliers annulaires de plusieurs centaines de mètres, au niveau des brides (2006-05) ; un point de poussée unique au barycentre (2006-06) |
| nombre de paliers de poussée en service (`palier.nombre`) | 1 | sourcé | actuel | 2012-08 | sn-arche-interstellaire-article-203, fs-4595042-049, sn-arche-de-gilgamesh-018 | 6 (2006-05) |
| diamètre du palier central (`palier.diametre`) | ~ 25 m | sourcé | actuel | 2013-03 | sp-article-fr-187, sn-arche-interstellaire-article-204, t33552735-030 | 100 m (2007-04) |
| champ magnétique du palier (`palier.champ`) | 18 T | sourcé | actuel | 2013-03 | t33552735-029, sp-1093-009, fs-979292-009 | 5 T (2007-04) |
| poussée prise pour dimensionner le palier (`palier.charge_dimensionnement`) | ≈ 100 GN | sourcé | actuel | 2013-03 | t33552735-025, sp-1093-005, fs-979292-005 |  |
| champ suffisant pour la poussée actuelle sur un palier de 25 m (`palier.champ_necessaire`) — A1 | 11 T | déduit | actuel | 2026-05 | t74653641-045, t33552735-030 |  |
| emplacement du palier central (`palier.emplacement`) | sur l'axe, au centre du corps, là où les deux fuseaux du mât se rejoignent | déduit | actuel | 2026-05 | t55774363-055, fs-4595042-050, sn-arche-interstellaire-article-246, sp-article-fr-303 | 7300 m en avant du milieu du corps (2013-09) ; à la proue, au bout du mât unique (2013-09) |
| disques serrés au cœur du palier (`palier.nombre_disques`) | 3 | sourcé | actuel | 2012-08 | sn-arche-interstellaire-article-257 |  |
| diamètre des deux bagues qui resserrent les câbles de part et d'autre du palier (`palier.diametre_bagues`) | 53 m | déduit | actuel | 2013-09 | fs-4595042-062, fs-3934122-045 |  |
| distance entre les deux bagues (`palier.ecart_bagues`) | 50 m | déduit | actuel | 2013-09 | fs-4595042-062, fs-3934122-045 |  |
| nombre de segments supraconducteurs, en étoile (`palier.segments`) | 12 | sourcé | actuel | 2013-03 | t33552735-033, sp-1093-012, t33552735-034 |  |
| nombre de jeux complets (`palier.jeux`) | 4 | sourcé | actuel | 2013-03 | t33552735-036, sp-1093-014 |  |
| niveaux de sécurité, du premier au dernier recours (`palier.niveaux_securite`) | palier supraconducteur, relais entre les quatre jeux, palier à aimants permanents, au repos, palier mécanique téflon, glace, téflon, arrêt des moteurs | sourcé | actuel | 2013-03 | t33552735-033, t33552735-041, t33552735-054, t33552735-061, t33552735-060 |  |
| coquilles semi-sphériques étagées du palier de secours, de chaque côté (`palier.coquilles_secours`) | 3 | sourcé | envisage | 2013-03 | t33552735-046, t33552735-047, t33552735-048, t33552735-053 |  |
| rayon d'un palier à aimants permanents pour la poussée actuelle (`palier.rayon_secours`) | 137 m | déduit | envisage | 2026-05 | t33552735-023, t33552735-027, t74653641-045 | 280 m (2013-03) |
| ce qu'est la cage d'écureuil (`cage_ecureuil.definition`) | cage de tiges parallèles à l'axe, qui entoure le mât et le palier dans le tunnel, tourne avec le corps et lui passe la poussée | sourcé | actuel | 2013-09 | fs-4595042-004, fs-4595042-005, fs-4595042-052, t8814303-005, fs-4598135-047 |  |
| nombre de tiges (`cage_ecureuil.nombre_tiges`) | 12 | déduit | actuel | 2013-09 | fs-4595042-052, fs-3934122-037 |  |
| rayon de la cage (`cage_ecureuil.rayon`) | 240 m | déduit | actuel | 2019-07 | fs-3934122-037, t57003057-006 |  |
| longueur de la cage (`cage_ecureuil.longueur`) | 3700 m | extrapolé | actuel | 2013-09 | fs-4595042-053, fs-4595042-007 |  |
| nombre d'anneaux porte-câbles (`cage_ecureuil.nombre_anneaux`) | 6 | sourcé | actuel | 2013-09 | fs-4595042-054, fs-3934122-039, t33552392-079 |  |
| positions des anneaux le long de l'axe (`cage_ecureuil.position_anneaux`) | -1800, -1700, -1600, 1600, 1700, 1800 m | extrapolé | actuel | 2013-09 | fs-4595042-054 |  |
| matériau de la cage (`cage_ecureuil.materiau`) | structure manufacturée, non organique ; carbone | extrapolé | actuel | 2021-06 | fs-4595042-005, t63140159-002 |  |
| chemin de la poussée (`cables.chemin_poussee`) | alvéoles, filet de câbles du pétale, haubans, pointe arrière du mât, tubes du mât, palier central, câbles du palier, en X, anneaux de la cage d'écureuil, brides de paroi, paroi du corps | sourcé | actuel | 2013-09 | fs-4595042-051, fs-4595042-056, sn-arche-interstellaire-article-217, cs-46026-017, fs-4598135-047 |  |
| matériau des câbles de poussée (`cables.materiau`) | fibre de carbone | sourcé | actuel | 2013-06 | fs-4537064-044, fs-1608811-014 |  |
| contrainte admise dans les câbles (`cables.contrainte`) | 600 MPa | sourcé | actuel | 2008-03 | fs-1608811-019 |  |
| nombre de faisceaux de haubans entre la pointe du mât et la corolle (`cables.haubans_corolle_nombre`) | 12 | sourcé | actuel | 2015-09 | pdf-t43183187-01-179, fs-5744621-045 |  |
| points d'attache par faisceau, du petit au grand bord (`cables.haubans_corolle_attaches`) | 4 | extrapolé | actuel | 2007-02 | sp-290-005, sn-arche-interstellaire-article-213, sp-692-025 |  |
| tension totale dans les haubans de la corolle (`cables.haubans_corolle_tension`) — A1 | 40 GN | déduit | actuel | 2026-05 | t74653641-045, t55774363-055 |  |
| section totale des haubans de la corolle (`cables.haubans_corolle_section`) | 66 m² | déduit | actuel | 2026-05 | fs-1608811-019, t74653641-045 |  |
| diamètre équivalent d'un faisceau de haubans (`cables.haubans_corolle_diametre`) | 2,6 m | déduit | actuel | 2026-05 | fs-1608811-019, pdf-t43183187-01-179 |  |
| haubans du bouclier carburant (`cables.haubans_proue`) | faisceau de câbles tendus de la sphère des métaux, à la pointe avant du mât, au bord de la face avant du bouclier | sourcé | actuel | 2019-02 | t55774363-059, t49841072-056, fs-5731417-040, pdf-t43183187-01-185 |  |
| traction du bouclier carburant sur ses câbles (`cables.haubans_proue_traction`) — A1, début | 2,2 Mtf | déduit | actuel | 2026-05 | t31322528-012, t74653641-046 | 15 Mtf (2012-08) |
| nombre de câbles qui cerclent le mât (`cables.mat_nombre`) | 36 | sourcé | actuel | 2008-03 | fs-1608811-024, fs-1608811-025 |  |
| diamètre d'un câble du mât (`cables.mat_diametre`) | 70 cm | sourcé | actuel | 2008-03 | fs-1608811-022 |  |
| section de câble au travail autour du mât (`cables.mat_section`) | ~ 4 m² | sourcé | actuel | 2008-03 | fs-1608811-020 |  |
| brides de paroi (`cables.brides_paroi`) | faisceaux obliques croisés, des anneaux de la cage jusqu'à des plaques en lentille ancrées sur la paroi du tunnel | sourcé | actuel | 2013-09 | fs-4595042-056, t30748051-081, sn-arche-interstellaire-article-218 |  |
| façon de manœuvrer (`cables.manoeuvre`) | comme sur un voilier : on attache et détache des filins, on les renvoie par des poulies, on les enroule sur des cabestans | sourcé | actuel | 2017-05 | t49830828-011, sp-686-017, sp-692-030 |  |

## Carburant, fusion et bilan de masse

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| masse de l'arche au départ, carburant compris (`arche.masse_depart`) — au départ | ~ 400 Gt | sourcé | actuel | 2022-10 | t67018762-026, t56999334-012, t56725817-004, t49828372-010, fs-5731383-008 | 4000000000000000,0 kg (2005-07) ; 100 Gt (2006-02) ; 62 Gt (2006-06) ; 50 Gt (2006-12) ; 46 Gt (2007-02) ; 36,4 Gt (2008-11) ; 98,6 Gt (2012-08) |
| masse de l'arche à l'arrivée, carburant épuisé (masse utile) (`arche.masse_finale`) — à la fin du freinage | ~ 20 Gt | sourcé | actuel | 2025-11 | t73867083-012, t73105957-004, t49828372-012, t56725817-002 | 100 Gt (2005-11) ; 55 Gt (2006-02) ; 48 Gt (2006-02) ; 37 Gt (2006-05) ; 35 Gt (2006-06) ; 27 Gt (2006-12) ; 25 Gt (2007-02) |
| masse du corps habité (`arche.masse_corps`) | ~ 20 Gt | sourcé | actuel | 2020-05 | sn-blog-question-denergie-057, yt-cZlJAk8DUvQ-050, t55774363-030, t47933709-016, pdf-t43183187-01-084 | 54 Gt (2006-02) |
| rapport de la masse de départ à la masse finale (`arche.masse_rapport`) | ~ 20 | sourcé | actuel | 2019-06 | t56725817-002, pdf-t43183187-01-050 | 1,7 (2006-02) ; 1,82 (2006-06) |
| masse de l'arche à la fin de la phase A1 (`arche.masse_fin_a1`) — fin de la phase A1 (1380 km/s) | 81,4 Gt | déduit | actuel | 2026-05 | t74653641-039, t56725817-004 |  |
| masse de l'arche en vol libre (`arche.masse_vol_libre`) — phase B, moteurs éteints | 37,4 Gt | déduit | actuel | 2026-05 | t74653641-067, t49828372-012 | 47 Gt (2006-06) ; 27 Gt (2008-11) |
| part d'eau dans la masse de départ (`arche.masse_part_eau`) — au départ | ~ 96 % | sourcé | actuel | 2018-02 | t52315876-004 | 83 % (2012-08) |
| part d'eau dans la masse du corps (`arche.masse_part_eau_corps`) | ~ 40 % | sourcé | actuel | 2019-02 | t55774363-031, t49841072-036, fs-5731417-005, pdf-t43183187-01-085 | 42 % (2009-08) |
| part de la masse du corps perdue par siècle à travers les parois, surtout de l'eau (`arche.masse_perte_siecle`) | ≈ 1 % | sourcé | actuel | 2012-06 | t30749718-015, t30749718-014, t30749718-016 |  |
| part de la masse du corps perdue au-delà de laquelle la vie à bord est en danger (`arche.masse_perte_seuil`) | ≈ 10 % | sourcé | actuel | 2008-03 | t14471860-004, t14471860-006 |  |
| masse d'eau du corps (eau « de structure ») (`arche.masse_eau_corps`) | 8,2 Gt | sourcé | actuel | 2012-08 | t31320566-050, fs-3790262-005, t24368304-003 |  |
| masse d'eau de l'océan seul (`arche.masse_eau_oceanique`) | 3,5 Gt | sourcé | actuel | 2012-08 | t31320566-051 |  |
| masse de l'eau qui emplit la lumière centrale des torons (`arche.masse_eau_lumieres`) | 1,9 Gt | sourcé | actuel | 2012-08 | t31320566-052 |  |
| masse d'eau constitutive des tissus végétaux (`arche.masse_eau_constitutive`) | 2,8 Gt | sourcé | actuel | 2012-08 | t31320566-053 |  |
| masse de fibre végétale (`arche.masse_fibre_vegetale`) | 6,6 Gt | déduit | actuel | 2009-08 | fs-2502327-005 |  |
| masse des parois du corps (`arche.masse_parois`) | 11,3 Gt | sourcé | actuel | 2013-04 | fs-4477172-036, fs-3930449-018, fs-3866638-011 | 18 Gt (2006-05) |
| masse de l'océan et de ce qu'il porte (plates-formes, sols, bâti) (`arche.masse_ocean`) | ~ 8 Gt | sourcé | actuel | 2016-12 | t47933709-017, fs-4477172-035, fs-3930449-017, sn-sol-de-l-arche-006, sp-1261-006 | 19 Gt (2006-05) |
| masse des silicates des sols (`arche.masse_sols`) | 1,3 Gt | sourcé | actuel | 2011-11 | fs-3790262-003, fs-3364860-001 |  |
| masse du bâti (plates-formes, Moyeu, poutres du mât, câblerie) (`arche.masse_bati`) | 3,1 Gt | sourcé | actuel | 2011-11 | fs-3790262-019, fs-2502327-011 |  |
| masse de l'atmosphère (`arche.masse_atmosphere`) | ~ 0,7 Gt | sourcé | actuel | 2013-04 | fs-4477172-034, fs-3930449-016, fs-3866638-009 | 600 Mt (2008-07) |
| masse du Moyeu (`arche.masse_moyeu`) | ~ 130 Mt | sourcé | actuel | 2019-07 | t57003057-033, t57003057-034 | 2 Mt (2013-04) ; 100 Mt (2016-12) |
| masse de la sphère des métaux (`arche.masse_sphere_metaux`) | ~ 5 Mt | sourcé | actuel | 2019-02 | t55774363-058, t49841072-043, fs-5731417-017, pdf-t43183187-01-098 |  |
| matière sèche de l'arche adulte dans le modèle de croissance (`arche.masse_seche_croissance`) | ~ 8 Gt | sourcé | actuel | 2014-08 | fs-4923218-003 |  |
| masse du bouclier carburant (`bouclier_carburant.masse`) — au départ | ~ 380 Gt | sourcé | actuel | 2019-02 | t55774363-014, t49841072-037, t49841064-007, fs-5731417-006, pdf-t43183187-01-092 | 100 Gt (2005-09) ; 21 Gt (2006-06) ; 22 Gt (2006-12) ; 20 Gt (2007-02) ; 16,4 Gt (2008-06) ; 16,5 Gt (2009-10) ; 27 Gt (2011-11) ; 78,6 Gt (2012-08) |
| part d'eau dans la masse du bouclier carburant (`bouclier_carburant.part_eau`) | ~ 99 % | sourcé | actuel | 2019-02 | t55774363-042, t49841064-008, t49841072-038, fs-5731417-007, pdf-t43183187-01-093 | 79 % (2013-09) |
| composition du bouclier carburant (`bouclier_carburant.composition`) | glace d'eau partiellement deutérée | sourcé | actuel | 2025-11 | t73867083-037, t63140159-002, t55774363-015, t56839105-004 | hydrures et métaux légers : LiH, bore (2005-08) ; glace d'hydrogène et de deutérium, LiH, fibre de bore (2006-02) ; hydrogène semi-lourd HD (2006-12) ; glace de deutérium, avec hélium 3 enfoui en sphères (2008-12) ; glace d'eau et bore (2012-08) ; blocs de bore, de lithium et de glace (2017-05) |
| matière éjectée par les moteurs (`bouclier_carburant.fluide_propulsif`) | eau du bouclier, ionisée par l'énergie de fusion | sourcé | actuel | 2026-05 | t55774363-016, fs-5731383-015, t73867083-037, t74653641-007 |  |
| volume du bouclier carburant (`bouclier_carburant.volume`) | ~ 410 km³ | sourcé | actuel | 2019-02 | t55774363-043, t49841072-040, fs-5731417-013, pdf-t43183187-01-094 | 213 km³ (2006-12) ; 82,2 km³ (2008-06) ; 78 km³ (2013-09) ; 450 km³ (2015-05) |
| masse volumique moyenne du bouclier carburant (`bouclier_carburant.masse_volumique`) | 927 kg/m³ | déduit | actuel | 2019-02 | t55774363-014, t55774363-043 | 100 kg/m³ (2006-06) ; 105 kg/m³ (2006-12) ; 200 kg/m³ (2008-06) |
| longueur de la partie logée dans le creux avant du corps (`bouclier_carburant.longueur_logee`) | ~ 3100 m | sourcé | actuel | 2019-02 | t55774363-039, t49841072-031, fs-5731417-010, pdf-t43183187-01-095 |  |
| longueur de la partie qui dépasse en avant du corps (`bouclier_carburant.longueur_exterieure`) | ~ 5100 m | sourcé | actuel | 2019-02 | t55774363-040, t49841072-032, fs-5731417-011, pdf-t43183187-01-096 |  |
| longueur totale du bouclier carburant au départ (`bouclier_carburant.longueur`) | 8200 m | déduit | actuel | 2019-02 | t55774363-039, t55774363-040 |  |
| plus grand rayon du bouclier, au droit de la face avant du corps (`bouclier_carburant.rayon_base`) | 5000 m | déduit | actuel | 2019-02 | t55774363-037, t74653641-091 |  |
| rayon de la face avant du bouclier (`bouclier_carburant.rayon_avant`) | ~ 4000 m | sourcé | actuel | 2019-02 | t55774363-041, t49841072-033, fs-5731417-016, pdf-t43183187-01-097 |  |
| rayon du petit bout, au ras du Moyeu (`bouclier_carburant.rayon_petit_bout`) | 500 m | déduit | actuel | 2015-05 | t42071033-057, t42071033-075 |  |
| diamètre du passage du mât à travers le bouclier (`bouclier_carburant.diametre_evidement`) | ~ 1 km | sourcé | actuel | 2013-09 | fs-4595978-004 |  |
| demi-angle du tronc de cône extérieur (`bouclier_carburant.demi_angle_avant`) | 11,1 ° | déduit | actuel | 2019-02 | t55774363-040, t55774363-041, t55774363-044 |  |
| température maximale de la glace carburant (`bouclier_carburant.temperature_max`) | ≤ 213 K | déduit | actuel | 2019-07 | t56979229-008, t42071033-015, t31320566-037 | 14 K (2007-02) ; 20 K (2007-08) |
| part du carburant éjectée pendant la phase A1 (`bouclier_carburant.part_consommee_a1`) — phase A1 | ~ 84 % | sourcé | actuel | 2026-05 | t74653641-039, t74556255-017, fs-5731383-018, pdf-t43183187-01-127 |  |
| part du carburant éjectée pendant la phase A2 (`bouclier_carburant.part_consommee_a2`) — phase A2 | ~ 12 % | sourcé | actuel | 2026-05 | t74653641-051, t74556255-022, fs-5731383-028, pdf-t43183187-01-128 |  |
| part du carburant éjectée pendant le freinage A3 (`bouclier_carburant.part_consommee_a3`) — phase A3 | ~ 5 % | sourcé | actuel | 2026-05 | t74653641-067, t74556255-027, fs-5731383-038, pdf-t43183187-01-129 | 43 % (2008-04) |
| masse du bouclier à la fin de la phase A1 (`bouclier_carburant.masse_fin_a1`) — début de la phase A2 | 61,4 Gt | déduit | actuel | 2026-05 | t74653641-039, t74653641-092 |  |
| épaisseur du disque de glace restant au début de la phase A2 (`bouclier_carburant.epaisseur_a2`) — début de la phase A2 | 840 m | déduit | actuel | 2026-05 | t74653641-092, t74556255-064 |  |
| masse du bouclier en vol libre (`bouclier_carburant.masse_vol_libre`) — phase B, et début du freinage | 17,4 Gt | déduit | actuel | 2026-05 | t74653641-067, t74653641-093 |  |
| épaisseur du disque de glace restant en vol libre (`bouclier_carburant.epaisseur_vol_libre`) — phase B, et début du freinage | 240 m | déduit | actuel | 2026-05 | t74653641-093, t74556255-066 |  |
| masse de glace logée dans le creux avant du corps (`bouclier_carburant.masse_creux`) — au départ | 81 Gt | déduit | actuel | 2019-02 | t55774363-039, t55774363-043 |  |
| ordre dans lequel la glace est prélevée (`bouclier_carburant.ordre_consommation`) | la face avant recule d'abord jusqu'à 840 m du corps, le creux du corps se vide ensuite, le disque restant s'amincit enfin | extrapolé | actuel |  |  |  |
| masse du disque de 840 m resté devant le corps quand le creux est vide (`bouclier_carburant.masse_disque_a2`) | 58,6 Gt | déduit | actuel | 2026-05 | t74556255-064, t74556255-065 |  |
| année où le creux du corps commence à se vider, vers Epsilon Eridani (`bouclier_carburant.debut_vidage_creux`) — voyage vers Epsilon Eridani, depuis l'allumage des moteurs | 286 an | extrapolé | actuel |  |  |  |
| année où le creux du corps est vide, vers Epsilon Eridani (`bouclier_carburant.fin_vidage_creux`) — voyage vers Epsilon Eridani, neuf ans après le début de A2 | 389 an | extrapolé | actuel |  |  |  |
| année où le creux du corps commence à se vider, vers Proxima (`bouclier_carburant.proxima_debut_vidage_creux`) — voyage vers Proxima, avec vol libre | 133 an | extrapolé | actuel |  |  |  |
| loi de calcul de la forme de la glace au fil du voyage (`bouclier_carburant.loi_usure`) | Volume devant le corps, sur une épaisseur t : Vd(t) = pi*t/3*(R² + R*r + r²) - pi/4*D²*t, avec r = R - t*(R - Rav)/5100, Volume dans le creux, sur une profondeur p : Vc(p) = pi*p/3*(R² + R*s + s²) - pi/4*D²*p, avec s = R - p*(R - Rpb)/3100, Masse volumique : rho = 380 Gt / (Vd(5100) + Vc(3100)), soit 928 kg/m³, Tant que la glace m dépasse rho*(Vd(840) + Vc(3100)) : p = 3100, et t se tire de rho*Vd(t) = m - rho*Vc(3100), Ensuite, tant que m dépasse rho*Vd(840) : t = 840, et p se tire de rho*Vc(p) = m - rho*Vd(840), Enfin : p = 0, et t se tire de rho*Vd(t) = m | extrapolé | actuel |  |  |  |
| forme de la glace au fil du voyage vers Epsilon Eridani : [année, glace restante (Gt), position de la face avant (m), rayon de la face avant (m), profondeur occupée dans le creux (m), forme] (`bouclier_carburant.courbe_usure`) — vers Epsilon Eridani ; phases A1 de 0 à 380, A2 jusqu'à 670, B jusqu'à 1090, A3 jusqu'à 1720 | [0, 380, 10100, 4000, 3100, 'bloc complet'], [20, 363.2, 9740, 4070, 3100, 'bloc raccourci'], [40, 346.5, 9390, 4140, 3100, 'bloc raccourci'], [60, 329.7, 9060, 4200, 3100, 'bloc raccourci'], [80, 312.9, 8730, 4270, 3100, 'bloc raccourci'], [100, 296.2, 8420, 4330, 3100, 'bloc raccourci'], [120, 279.4, 8110, 4390, 3100, 'bloc raccourci'], [140, 262.6, 7810, 4450, 3100, 'bloc raccourci'], [160, 245.9, 7520, 4510, 3100, 'bloc raccourci'], [180, 229.1, 7240, 4560, 3100, 'bloc raccourci'], [200, 212.3, 6960, 4610, 3100, 'bloc raccourci'], [220, 195.6, 6690, 4670, 3100, 'bloc raccourci'], [240, 178.8, 6430, 4720, 3100, 'bloc raccourci'], [260, 162, 6170, 4770, 3100, 'bloc raccourci'], [280, 145.3, 5920, 4820, 3100, 'bloc raccourci'], [286, 140.2, 5840, 4840, 3100, 'bloc raccourci'], [300, 128.5, 5840, 4840, 1610, 'creux en partie vidé'], [320, 111.7, 5840, 4840, 1000, 'creux en partie vidé'], [340, 95, 5840, 4840, 600, 'creux en partie vidé'], [360, 78.2, 5840, 4840, 300, 'creux en partie vidé'], [380, 61.4, 5840, 4840, 40, 'disque'], [389, 58.6, 5840, 4840, 0, 'disque'], [400, 55.3, 5790, 4840, 0, 'disque'], [450, 43.5, 5620, 4880, 0, 'disque'], [500, 34.8, 5490, 4900, 0, 'disque'], [550, 28.2, 5400, 4920, 0, 'disque'], [600, 23.1, 5320, 4940, 0, 'disque'], [650, 18.9, 5260, 4950, 0, 'disque'], [670, 17.4, 5240, 4950, 0, 'disque'], [1090, 17.4, 5240, 4950, 0, 'disque'], [1100, 17.1, -5240, 4950, 0, 'disque'], [1200, 14.3, -5200, 4960, 0, 'disque'], [1300, 11.6, -5160, 4970, 0, 'disque'], [1400, 8.8, -5120, 4980, 0, 'disque'], [1500, 6.1, -5080, 4980, 0, 'disque'], [1600, 3.3, -5050, 4990, 0, 'disque'], [1700, 0.6, -5010, 5000, 0, 'disque'], [1720, 0, -5000, 5000, 0, 'épuisé'] | extrapolé | actuel |  |  |  |
| forme de la glace au fil du voyage vers Proxima : [année, glace restante (Gt), position de la face avant (m), rayon de la face avant (m), profondeur occupée dans le creux (m), forme] (`bouclier_carburant.proxima_courbe_usure`) — vers Proxima, avec vol libre ; phases A1 de 0 à 176, A2 jusqu'à 310, B jusqu'à 646, A3 jusqu'à 937 | [0, 380, 10100, 4000, 3100, 'bloc complet'], [20, 343.8, 9340, 4150, 3100, 'bloc raccourci'], [40, 307.6, 8630, 4290, 3100, 'bloc raccourci'], [60, 271.4, 7970, 4420, 3100, 'bloc raccourci'], [80, 235.2, 7340, 4540, 3100, 'bloc raccourci'], [100, 199, 6750, 4660, 3100, 'bloc raccourci'], [120, 162.8, 6180, 4770, 3100, 'bloc raccourci'], [133, 139.3, 5840, 4840, 2630, 'creux en partie vidé'], [140, 126.6, 5840, 4840, 1520, 'creux en partie vidé'], [160, 90.4, 5840, 4840, 510, 'creux en partie vidé'], [176, 61.4, 5840, 4840, 40, 'disque'], [180, 58.7, 5840, 4840, 0, 'disque'], [200, 47.3, 5670, 4870, 0, 'disque'], [220, 38.8, 5550, 4890, 0, 'disque'], [240, 32.2, 5450, 4910, 0, 'disque'], [260, 26.9, 5380, 4930, 0, 'disque'], [280, 22.6, 5320, 4940, 0, 'disque'], [300, 19, 5270, 4950, 0, 'disque'], [310, 17.4, 5240, 4950, 0, 'disque'], [646, 17.4, 5240, 4950, 0, 'disque'], [650, 17.1, -5240, 4950, 0, 'disque'], [700, 14.1, -5200, 4960, 0, 'disque'], [750, 11.2, -5160, 4970, 0, 'disque'], [800, 8.2, -5110, 4980, 0, 'disque'], [850, 5.2, -5070, 4990, 0, 'disque'], [900, 2.2, -5030, 4990, 0, 'disque'], [937, 0, -5000, 5000, 0, 'épuisé'] | extrapolé | actuel |  |  |  |
| place du bouclier pendant le freinage (`bouclier_carburant.position_freinage`) — phase A3 | en poupe, à l'opposé de la corolle passée en proue | sourcé | actuel | 2026-04 | t74556255-011, t74653641-094, fs-4595086-005, fs-4477172-023 |  |
| rôle de réserve d'eau (`bouclier_carburant.reserve_eau`) | compense une perte d'eau grave, au prix d'une vitesse de pointe moindre | sourcé | actuel | 2019-06 | t56725817-008, t55774363-017, t55774363-018 |  |
| construction du bouclier (`bouclier_carburant.structure`) | grands hexagones de glace, reliés par des câbles à la proue du mât | sourcé | envisage | 2013-09 | fs-4595042-027, fs-4595042-028 | pétales jointifs, mosaïque de réservoirs hexagonaux (2009-02) |
| teneur en deutérium que la glace doit avoir (D/H) (`bouclier_carburant.rapport_deuterium`) | 2,7 % | déduit | actuel | 2026-05 | t74653641-030, t73867083-037, t55774363-014 |  |
| réaction de fusion de la propulsion, à l'accélération (`fusion.reaction_acceleration`) — phases A1 et A2 | deutérium + deutérium | sourcé | actuel | 2026-05 | t72947341-005, t73964937-001, t57292985-001, t56725817-021, t73867083-016 | mélange D, H, Li, B11 (2006-02) ; D + D avec surgénération dans l'hydrogène (2006-12) ; D + D (2007-09) ; D + He-3 (2008-12) ; p + B11 (2012-06) ; B11 et Li (6 et 7) (2017-05) |
| réaction de fusion de la propulsion, au freinage (`fusion.reaction_freinage`) — phase A3 | proton + bore 11 | sourcé | envisage | 2026-05 | t74653641-028, t74653641-027, t74653641-029 |  |
| nombre de neutrons produits pendant l'accélération (`fusion.neutrons_acceleration`) — phases A1 et A2 | ~ 1,7e+38 | sourcé | actuel | 2026-05 | t74653641-030 |  |
| masse de deutérium brûlée pendant l'accélération (`fusion.masse_deuterium_acceleration`) — phases A1 et A2 | 2,3 Gt | déduit | actuel | 2026-05 | t74653641-030 |  |
| masse de bore 11 produite à bord pour le freinage (`fusion.masse_bore_11_surgenere`) — capture parfaite des neutrons par le bore 10 du bouclier d'eau | ~ 3,2 Gt | sourcé | envisage | 2026-05 | t74653641-032 |  |
| masse de bore 11 nécessaire au freinage (`fusion.masse_bore_11_freinage`) — phase A3 | 2,6 Gt | déduit | envisage | 2026-05 | t74653641-034, t31320566-025 | 23,6 Gt (2011-11) ; 16,5 Gt (2012-08) |
| rythme de fusion que l'arche suppose maîtrisé, selon l'auteur (`fusion.debit_annonce`) | ≥ 1 t/s | sourcé | actuel | 2025-05 | t53443648-003, t72894185-001, t38976009-022 | 5,2 t/s (2008-05) ; 5 à 10 t/s (2013-03) |
| débit de deutérium fusionné à 10 PW (`fusion.debit_deuterium`) — phases A1 et A2, rendement parfait | 0,11 t/s | déduit | actuel | 2026-05 | t74653641-042, t74653641-030 |  |
| énergie de propulsion économisée par le jet dilué (`fusion.economie_energie`) | ~ 10 % | sourcé | actuel | 2019-06 | t56725817-003, t49841064-009 | 30 % (2012-08) |
| masse de M1, carburant d'accélération (`bouclier_carburant.masse_m1`) | 9,4 Gt | sourcé | ancien | 2013-04 | fs-4477172-032, fs-3866638-007, fs-3930449-014 |  |
| masse de M2, carburant de freinage (`bouclier_carburant.masse_m2`) | 7 Gt | sourcé | ancien | 2013-04 | fs-4477172-031, fs-3866638-006, fs-3338405-027 |  |
| volume de M1 (`bouclier_carburant.volume_m1`) | 47 km³ | sourcé | ancien | 2013-03 | t33552392-045, fs-3737252-058 |  |
| volume de M2 (`bouclier_carburant.volume_m2`) | 35 km³ | sourcé | ancien | 2013-03 | t33552392-044, fs-3737252-057 |  |
| surface du tronc de cône M1 (`bouclier_carburant.surface_m1`) | 99,2 km² | sourcé | ancien | 2008-06 | sp-1246-013 |  |
| surface du tronc de cône M2 (`bouclier_carburant.surface_m2`) | 74,8 km² | sourcé | ancien | 2008-06 | sp-1246-018 |  |
| épaisseur de la couche de carburant des corolles M1 et M2 (`bouclier_carburant.epaisseur_corolles`) | 472 m | sourcé | ancien | 2013-03 | t33552392-039, fs-3737252-052, sp-1246-019 | 600 m (2006-06) ; 400 m (2009-02) |
| nombre de pétales jointifs par corolle de carburant (`bouclier_carburant.petales`) | 12 | sourcé | ancien | 2012-08 | sn-arche-de-gilgamesh-027, sp-1246-006, t14646181-016 |  |
| nombre de sphères d'hélium 3 enfouies dans la glace (`bouclier_carburant.spheres_helium_3`) | 60 | sourcé | ancien | 2008-12 | t16918106-016 |  |
| recul quotidien de la surface de glace pendant la propulsion (`bouclier_carburant.fonte_quotidienne`) — par jour, pendant un siècle de propulsion | 1,4 cm | sourcé | ancien | 2013-09 | fs-4595042-032 |  |

## Énergie de bord et évacuation de la chaleur

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| principe de production de l'électricité (`centrale_fusion.principe`) | fusion ; le plasma tourne dans un tore et des bobines extérieures recueillent le courant par induction (conversion MHD), sans turbine ni pièce mobile | sourcé | actuel | 2015-09 | t43299857-005, t30748051-012, t30748051-013, fs-3737342-002, fs-3737342-003 | réacteur, générateur de vapeur, turbine et alternateur (2007-05) |
| réaction de fusion des centrales (`centrale_fusion.reaction`) | a priori la même que la propulsion : proton et bore 11, lithium ; le deutérium peut aussi brûler | sourcé | actuel | 2018-06 | t53558015-002, t53558015-004, t30748051-009, fs-3737342-001 | deutérium (2007-05) ; deutérium et hélium 3 (2008-12) ; proton et bore 11, éventuellement hélium 3 seul (2012-06) |
| emplacement des centrales (`centrale_fusion.emplacement`) | dans le Moyeu, à l'intérieur de l'anneau habité, accolées à la cage d'écureuil qui entoure le palier | sourcé | actuel | 2019-07 | t57003057-014, fs-4595042-014, t30748051-036, fs-4598135-046 | dans la corolle (avant 2007-05) ; sur le périmètre intérieur du cylindre du Moyeu, à chaque extrémité (2008-12) |
| nombre de centrales (`centrale_fusion.nombre`) | 12 | sourcé | actuel | 2020-06 | t60093774-002, fs-4595042-015, t30748051-005 | une par segment, soit 12 (2007-05 à 2011-10) ; 24 (2009-10) |
| nombre de centrales suffisant à pleine puissance (`centrale_fusion.nombre_necessaires`) | 3 | sourcé | actuel | 2020-06 | t60093774-003, t30748051-007 |  |
| exemplaires installés pour un en service (`centrale_fusion.redondance`) | 4 | sourcé | actuel | 2020-06 | t60093774-004, t58494950-006 |  |
| puissance électrique d'une centrale (`centrale_fusion.puissance_unitaire`) | ~ 35 à 40 GW | sourcé | actuel | 2012-06 | t30748051-008 | une dizaine de centrales nucléaires de l'époque (2007-05 à 2011-10) |
| puissance électrique installée, secours compris (`centrale_fusion.puissance_installee`) | 450 GW | déduit | actuel | 2012-06 | t30748051-005, t30748051-008 |  |
| rendement de conversion retenu, de la fusion à l'électricité (`centrale_fusion.rendement`) | ~ 0,67 | sourcé | actuel | 2012-06 | t30748051-015 | 0,36 (2007-05) ; 0,63 (2007-05) ; 0,6 (2008-07) ; 0,7 (2008-12) ; 0,6 (2011-10) |
| puissance dégagée par la fusion, entièrement changée en chaleur à évacuer (`centrale_fusion.puissance_primaire`) | ~ 200 GW | sourcé | actuel | 2019-07 | t56979229-005, sp-1316-072, t31422179-002 | 350 GW (2007-05) ; 210 GW (2008-07) |
| chaleur perdue à la conversion, avant tout usage (`centrale_fusion.puissance_residuelle`) | ≈ 66 GW | déduit | actuel | 2012-06 | t30748051-015, t30748051-017 |  |
| température de stérilisation de l'eau revenue des parois (`centrale_fusion.temperature_sterilisation`) — sous pression | ~ 400 °C | sourcé | actuel | 2012-06 | t30748051-018 | 300 °C (2008-12) |
| trajet de la chaleur depuis le réacteur (`centrale_fusion.circuit`) | plasma, échangeur hélium-hélium, qui réchauffe le plasma frais, échangeur hélium-eau, où l'eau revenue des parois est stérilisée, échangeur eau-eau, eau des parois, qui redescend par les flancs | sourcé | actuel | 2012-06 | t30748051-016, t30748051-017, t30748051-019, t30748051-063, t16918106-032 |  |
| carburant de fusion brûlé pour l'électricité de bord (`centrale_fusion.debit_carburant`) | ≈ 1 g/s | sourcé | actuel | 2018-09 | t54554314-014, t47380055-015, t38976009-018, t30749718-008 | 2 g/s (2007-05) ; 1,3 g/s (2007-05) ; 0,4 g/s (2008-07) |
| carburant de fusion brûlé par an pour l'électricité de bord (`centrale_fusion.consommation_annuelle`) | ~ 30 t/an | sourcé | actuel | 2016-10 | t47342615-012, t30749718-008, fs-3338405-011, sp-c8267-011 | 10,7 t/an (2008-12) |
| carburant de fusion brûlé en mille ans (`centrale_fusion.consommation_millenaire`) | ~ 30 kt | sourcé | actuel | 2012-06 | t30749718-009, sp-843-037 | 22 kt (2006-11) ; 8,4 kt (2009-01) |
| bore 11 qu'il faudrait brûler pour fournir la puissance primaire (`centrale_fusion.debit_bore_11`) | 2,6 g/s | déduit | actuel | 2018-06 | t53558015-002, fs-4136719-030 |  |
| énergie d'entretien de la vie et des parois pendant mille ans (`centrale_fusion.energie_millenaire`) | ≈ 4 ZJ | sourcé | actuel | 2025-11 | t73867083-011 | 2 ZJ (2006-11) ; 1 ZJ (2016-10) |
| énergie de propulsion rapportée à l'énergie d'entretien (`centrale_fusion.rapport_propulsion`) | ≈ 100000 | sourcé | actuel | 2025-11 | t73867083-014, t47345234-001 | 100, l'entretien valant 1 % de la propulsion (2006-02 à 2007-05) ; 2500000 (2009-01) ; 500000 (2012-06) ; 1000000 (2013-04) |
| durée de vie de l'arche, moteurs éteints, sur 1 % du carburant de fusion de la propulsion (`centrale_fusion.autonomie_marge`) | ≈ 5000000 an | sourcé | envisage | 2012-06 | t30749718-013 |  |
| à quoi sert l'électricité (`centrale_fusion.usage`) | presque tout pour la lumière : fuseau solaire le jour, fibres des torons la nuit ; ce relais donne une puissance constante | sourcé | actuel | 2015-09 | t43299857-006, t43299857-007, t27342949-021, sp-1316-039 |  |
| part de l'électricité prise par les activités humaines (`centrale_fusion.part_habitants`) | ~ 0,5 % | sourcé | actuel | 2012-06 | t30748051-002, t27342949-020 | 0,25 % (2007-05) |
| forme d'une centrale (`centrale_fusion.forme`) | cylindre oblong aux bouts arrondis | sourcé | actuel | 2013-09 | fs-4595042-014, t16918106-010 |  |
| longueur d'une centrale (`centrale_fusion.longueur`) | 100 m | sourcé | actuel | 2008-12 | t16918106-011 |  |
| diamètre d'une centrale (`centrale_fusion.diametre`) | 25 m | sourcé | actuel | 2008-12 | t16918106-012 |  |
| disposition des centrales (`centrale_fusion.disposition`) | un anneau de 12 cylindres parallèles à l'axe, un tous les 30°, au contact de la cage d'écureuil | extrapolé | actuel | 2013-09 | fs-4595042-014, fs-4595042-015, t30748051-036 |  |
| mode d'évacuation de la chaleur du corps (`evacuation_chaleur.principe`) | rayonnement vers l'espace ; de l'eau pompée porte la chaleur de l'intérieur jusqu'à des radiateurs métalliques posés à la surface du cylindre, les passerelles radiantes | sourcé | actuel | 2019-12 | t58358962-006, t53454518-011, t53453313-002, t42071033-009, t42071033-010 | circulation thermohaline naturelle : l'eau chaude et salée plonge jusqu'aux sinus, sous l'épiderme (2005-07 à 2007-02) ; eau de refroidissement des centrales, poussée sans pièce mobile dans les torons, qui rayonnent à travers l'épiderme (2007-05 à 2012-06) |
| fluide qui porte la chaleur (`evacuation_chaleur.caloporteur`) | eau ; eau glycolée ou ammoniac pour la tente froide | sourcé | actuel | 2018-06 | t53454518-011, t53454518-015, t42070447-012 |  |
| réglage de la température intérieure (`evacuation_chaleur.reglage`) | couper les robinets du circuit des radiateurs suffit à isoler l'intérieur | sourcé | actuel | 2018-06 | t53453313-005, t53449545-001 |  |
| surface du corps qui voit le ciel (`evacuation_chaleur.surface_ciel`) | ~ 314 km² | sourcé | actuel | 2015-05 | t42070447-008, t33552392-005 | 380 km² (2006-02) |
| température du cylindre pour rayonner la seule puissance d'entretien (`evacuation_chaleur.temperature_100_gw`) — 100 GW, cylindre seul, émissivité 1 | ~ 1 °C | sourcé | actuel | 2015-05 | t42070447-010 | 6 °C (2006-02) ; 10 °C (2008-07) ; 8 °C (2012-06) |
| température du cylindre pour rayonner toute la chaleur sans l'aide des fonds (`evacuation_chaleur.temperature_200_gw`) — 200 GW, cylindre seul, émissivité 1 | 52 °C | déduit | actuel | 2019-07 | t56979229-005, t42070447-008 |  |
| température du corps montrée par la vue infrarouge et le simulateur (`evacuation_chaleur.temperature_affichee`) | 15 °C | extrapolé | actuel |  |  |  |
| chaleur rayonnée par le cylindre seul à 15 °C (`evacuation_chaleur.puissance_cylindre_15`) | 122 GW | déduit | actuel | 2019-07 | t56979229-006, t42070447-008 |  |
| longueur d'onde où l'arche rayonne le plus, moteurs éteints (`evacuation_chaleur.longueur_onde`) | ~ 10 µm | sourcé | actuel | 2012-08 | t31422179-003 |  |
| température de l'eau à l'entrée du circuit (`evacuation_chaleur.temperature_entree`) | ~ 20 °C | sourcé | actuel | 2013-06 | t34629892-012, t16931551-008 | 45 °C (2005-07) |
| température visée en fin de circuit (`evacuation_chaleur.temperature_sortie`) | ~ 4 °C | sourcé | actuel | 2013-06 | t34629892-013 |  |
| débit d'eau nécessaire pour emporter toute la chaleur (`evacuation_chaleur.debit_eau`) | ≈ 3000 m³/s | déduit | actuel | 2019-07 | t56979229-005, t34629892-012, t34629892-013 |  |
| longueur du trajet de l'eau dans les parois (`evacuation_chaleur.longueur_circuit`) | ~ 30 km | sourcé | actuel | 2013-06 | t34655458-002, t34629892-014 | 34 km (2007-07) |
| durée du trajet de l'eau, le temps de se refroidir (`evacuation_chaleur.duree_circuit`) | ~ 38 j | sourcé | actuel | 2013-06 | t34655458-001, t34667105-001 | plusieurs mois (2007-07) ; environ un mois (2012-06) |
| vitesse de l'eau dans le circuit (`evacuation_chaleur.vitesse_eau`) | ≈ 0,01 m/s | sourcé | actuel | 2013-06 | t34655458-003, t30748051-032 | quelques mm/s (2007-07) |
| mise en mouvement de l'eau des parois (`evacuation_chaleur.pompage`) | pompes électromagnétiques sans pièce mobile : une force de Laplace pousse l'eau, rendue conductrice par ses sels nutritifs | sourcé | actuel | 2012-06 | t30748051-022, fs-3737342-023, t16918106-034 | gravité seule, l'eau salée étant plus dense (2005-07 à 2007-02) |
| capacité calorifique de l'arche : énergie qui l'échauffe d'un kelvin (`evacuation_chaleur.capacite_calorifique`) | ≈ 5e+16 J | sourcé | actuel | 2015-09 | t43299857-013 |  |
| temps pour gagner un kelvin si le refroidissement s'arrête (`evacuation_chaleur.duree_echauffement`) | ~ 6 j | sourcé | actuel | 2015-09 | t43299857-016 |  |
| eau évaporée dans l'interparoi puis condensée en pluie (`evacuation_chaleur.eau_condensee`) | ~ 42 m³/s | sourcé | ancien | 2007-07 | t11996177-002 | 85 m³/s (2007-05) |
| trois zones de température à séparer (`evacuation_chaleur.compartiments`) | ['corolle et moteurs', 'plusieurs milliers de degrés'], ['corps', 'environ 15 °C'], ['glace du bouclier carburant', '-60 °C au plus'] | sourcé | actuel | 2019-07 | t56979229-009, t56979229-004, t56979229-006, t56979229-008 |  |
| chaleur rayonnée par mètre carré de coque (`evacuation_chaleur.flux_corps`) | 390 W/m² | déduit | actuel | 2019-07 | t56979229-006 | 350 W/m² (2008-04) |
| chaleur rayonnée par mètre carré de bouclier carburant, au plus (`evacuation_chaleur.flux_glace`) | ≤ 117 W/m² | déduit | actuel | 2019-07 | t56979229-008 |  |
| longueur d'onde où le bouclier carburant rayonne le plus (`evacuation_chaleur.longueur_onde_glace`) | ≥ 13,6 µm | déduit | actuel | 2019-07 | t56979229-008 |  |
| longueur d'onde où la corolle allumée rayonne le plus (`evacuation_chaleur.longueur_onde_corolle`) — moteurs allumés | 0,48 µm | déduit | actuel | 2016-11 | fs-5744621-023 |  |
| pertes thermiques de la propulsion à évacuer (`evacuation_chaleur.pertes_propulsion`) | ≈ 1 EW | sourcé | ancien | 2015-05 | t42070447-015 |  |
| comment la corolle se refroidit (`evacuation_chaleur.regime_propulsion`) | tirs pulsés, avec un temps mort où les surfaces rayonnent vers l'arrière ; ce rayonnement pousse aussi un peu | sourcé | actuel | 2019-03 | t55913254-004, t55913254-005, t42070447-027 |  |
| ce qu'est la couverture, le matelas ou le coussin de plasma (`matelas_plasma.definition`) | couche d'hydrogène ionisé tenue par un champ magnétique entre les moteurs et l'arche ; elle arrête rayons X, gamma et neutrons et les rend en ultraviolet | sourcé | envisage | 2015-05 | t42070447-017, t42070447-019, t14646171-010, t14646172-002 |  |
| épaisseur du matelas de plasma (`matelas_plasma.epaisseur`) | 10 m | sourcé | ancien | 2008-04 | t14646172-020, fs-1638800-018 |  |
| masse volumique du matelas de plasma (`matelas_plasma.masse_volumique`) | 0,0008 kg/m³ | sourcé | ancien | 2008-04 | t14646172-019, fs-1638800-017 |  |
| champ magnétique qui tient le matelas de plasma (`matelas_plasma.champ`) | 0,8 T | sourcé | ancien | 2008-04 | t14646172-027, fs-1638800-025 |  |
| puissance rayonnée par mètre carré de plasma à 20 000 K (`matelas_plasma.flux_rayonne`) | 9100 MW/m² | sourcé | ancien | 2008-04 | cs-90077-022, t14656056-015 |  |
| ce qu'est le miroir placé devant l'arche (`miroir.definition`) | film mince entre le matelas de plasma et l'arche ; face arrière noire qui rayonne la chaleur absorbée ; film défilant, sans cesse régénéré | sourcé | ancien | 2008-04 | t14646172-030, t14646172-042, t14646172-043, fs-1645774-001, t14646172-045 |  |
| part du rayonnement que le miroir peut laisser passer (`miroir.part_transmise`) | 4e-08 | sourcé | ancien | 2008-04 | t14646172-033, fs-1638800-028 |  |
| défense étagée de membranes réfléchissantes (`miroir.membranes`) | ultraviolet, visible, infrarouge | sourcé | envisage | 2015-05 | t42070447-023, t42070447-020, t42070447-022 |  |
| ce qu'étaient les sinus thermohalins (`sinus_thermohalin.definition`) | nappe d'eau chaude et salée, mince, entre la dernière couche de torons et l'épiderme, où l'eau cédait sa chaleur à l'espace | sourcé | ancien | 2015-05 | t42071033-003, t42071033-034, sp-ce228-029, t7798987-032 |  |
| épaisseur d'eau des sinus (`sinus_thermohalin.epaisseur`) | 2 à 5 m | sourcé | ancien | 2007-07 | sp-911-036, sp-ce228-046 | 3 m (2006-02) ; 4 m (2006-05) ; 5 m (2006-07) |
| température de l'eau des sinus (`sinus_thermohalin.temperature`) | 40 °C | sourcé | ancien | 2015-05 | t42071033-036, t7798987-031 | 55 °C (2005-07) |
| pression dans les sinus (`sinus_thermohalin.pression`) | 6 bar | sourcé | ancien | 2007-01 | cs-40134-035 | 200 bar (2005-08) ; 20 bar (2006-02) ; 120 bar (2006-03) |
| sel dans l'eau chaude qui plonge vers les sinus (`sinus_thermohalin.salinite`) | 55 kg/m³ | sourcé | ancien | 2015-05 | t42071033-043, t7798987-008 | 50 kg/m³ (2005-07) |
| différence de pression qui faisait circuler l'eau (`sinus_thermohalin.pression_motrice`) | ~ 1 bar | sourcé | ancien | 2007-02 | sp-ce228-011, cs-40134-013 | 2,4 bar (2006-03) |
| eau douce sous l'océan, dans le circuit des centrales (`sinus_thermohalin.nappe_eau_douce`) | couche en U sous le bac de l'océan et de part et d'autre, 40 m d'eau, 4 bars et 15 °C au fond, avec échangeurs et pompe sans pièce mobile | sourcé | ancien | 2012-06 | t30748051-045, t30748051-046, t11770678-044, t30748051-059, t30748051-060 |  |
| ce que sont les passerelles extérieures (`passerelle.definition`) | passerelles accrochées sous la face externe de la paroi, côté espace ; elles servent à inspecter l'épiderme et, l'eau circulant dans leur plancher, à rayonner la chaleur | sourcé | actuel | 2019-12 | t58358962-006, t42071033-010, sp-1247-023, fs-4536149-006 |  |
| matériau des passerelles (`passerelle.materiau`) | aluminium | sourcé | actuel | 2019-12 | t58358962-005, t42071033-011, t7643861-034, t8864816-008 | aluminium et carbone, par exemple (2008-03) |
| disposition sur le corps (`passerelle.disposition`) | anneaux qui font le tour du cylindre, perpendiculaires à l'axe, chacun sous un toron | sourcé | actuel | 2011-08 | t27342949-028, t14272236-017, sp-1247-023 |  |
| distance entre deux passerelles (`passerelle.espacement`) | ~ 100 m | sourcé | actuel | 2008-06 | sp-1247-015 | 166 m (2008-03) |
| nombre de passerelles autour du cylindre (`passerelle.nombre`) | ≈ 100 | déduit | actuel | 2008-06 | sp-1247-015 |  |
| largeur d'une passerelle (`passerelle.largeur`) | ~ 4,7 m | déduit | actuel | 2008-06 | sp-1247-023 |  |
| distance entre l'épiderme et le plancher de la passerelle (`passerelle.hauteur`) | ~ 3,5 m | déduit | actuel | 2008-06 | sp-1247-023 |  |
| sens de la pesanteur sur les passerelles (`passerelle.pesanteur`) | tête vers l'axe, épiderme au-dessus, plancher vers l'espace ; qui lâche prise tombe dans le vide | sourcé | actuel | 2013-06 | fs-4536149-006, cs-40134-044, t33779529-006 |  |
| part de la surface couverte par les radiateurs (`passerelle.part_surface`) | ~ 10 % | sourcé | envisage | 2013-06 | t34652488-008, t34648951-010, t34667105-002 |  |
| épaisseur de l'aluminium des radiateurs (`passerelle.epaisseur_tole`) | 1 mm | sourcé | envisage | 2013-06 | t34652488-006 |  |
| chaleur rayonnée par des radiateurs couvrant 10 % du cylindre, à 15 °C (`passerelle.puissance_10_pour_cent`) | 12 GW | déduit | envisage | 2013-06 | t34652488-008, t56979229-006 |  |
| inspection entre les passerelles (`passerelle.nacelles`) | mâts dressés sur les passerelles et paires de câbles tendues de l'une à l'autre, le long de l'axe ; une nacelle y glisse, et la paire se déplace autour du cylindre | sourcé | envisage | 2008-03 | t14272236-005, sp-1153-006, sp-1153-019, t14272236-021 |  |
| ce qu'est la chemise d'eau (`chemise_eau.definition`) | double paroi remplie d'eau qui forme toute la surface extérieure du Moyeu | sourcé | actuel | 2020-01 | t58497490-005, t57003057-007, t54418433-009, fs-5749767-007 |  |
| épaisseur d'eau de la chemise (`chemise_eau.epaisseur`) | 10 m | sourcé | actuel | 2019-07 | t57003057-008, t54418433-008, fs-5749767-007, t33454126-008 |  |
| masse d'eau de la chemise (`chemise_eau.masse`) | 84 Mt | déduit | actuel | 2019-07 | t57003057-008, t57003057-005, t57003057-004 |  |
| rôles de la chemise d'eau (`chemise_eau.role`) | produire l'essentiel de la nourriture, par des algues et des bactéries photosynthétiques, protéger le Moyeu du rayonnement cosmique, même séparé du corps | sourcé | actuel | 2020-01 | t58497490-005, t57003057-009, t57003057-010, t54418433-006 |  |
| éclairage de la chemise d'eau (`chemise_eau.eclairage`) | flashs intenses, dans une eau enrichie en gaz carbonique | sourcé | actuel | 2013-02 | t33454126-010, sp-1332-013 |  |
| aspect de la chemise d'eau (`chemise_eau.aspect`) | eau verte et lumineuse derrière des parois épaisses et transparentes | extrapolé | actuel | 2018-05 | t30547516-005, t53432851-017 |  |

## Protection, risques et pannes

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| ce qu'est le bouclier d'eau (`bouclier_eau.definition`) | double cône gris placé de part et d'autre de la corolle, derrière le corps : un cône arrière sous les pétales, une jupe évasée autour de leur attache | sourcé | actuel | 2026-05 | t74653641-017, t55774363-045, t55774363-046, t58377840-005 | « collerette » : disque droit au centre et cône tronqué à 45° ouvert vers l'avant ; le cône arrière est alors un film réfléchissant (2008-11) ; disque plan contre la face arrière et rebord incliné vers l'avant, sans cône arrière (2011-10 à 2015-05) |
| ce que le bouclier d'eau arrête (`bouclier_eau.role`) — A1 et A2 pour les neutrons ; au freinage, la fusion proton-bore 11 n'en produirait pas | les neutrons thermalisés venant de la corolle, et le rayonnement gamma | sourcé | actuel | 2026-05 | t74653641-016, t49830828-017, fs-3930704-007, sp-1299-001 |  |
| liquide du bouclier d'eau (`bouclier_eau.composition`) | eau borée, au bore 10 | sourcé | actuel | 2026-05 | t74653641-017, t74653641-016, t74653641-036 | eau, avec bore 10 dissous en option (2008-11) |
| épaisseur d'eau borée (`bouclier_eau.epaisseur`) | 0,5 à 1 m | sourcé | actuel | 2026-05 | t74653641-021, t74653641-022 |  |
| angle de la jupe avec l'axe (`bouclier_eau.inclinaison_jupe`) | 60 ° | sourcé | actuel | 2019-02 | t42071033-073, fs-4597112-014, t33552392-028, fs-3737252-041, t55774363-046 | 45 ° (2008-11) |
| côté vers lequel la jupe s'évase (`bouclier_eau.sens_jupe`) | vers la corolle, donc vers l'arrière au départ | sourcé | actuel | 2026-05 | t55774363-046, t74653641-106, fs-5731417-036, t49841072-059 | vers l'avant, par-dessus le quart arrière du corps (2008-11 à 2015-05) |
| angle entre la jupe et les pétales (`bouclier_eau.angle_jupe_corolle`) | 30 ° | déduit | actuel | 2019-02 | t55774363-046, t55774363-048 | 90 ° (2011-10 à 2015-05) |
| angle du cône arrière avec l'axe (`bouclier_eau.inclinaison_cone`) | ~ 30 ° | déduit | actuel | 2019-02 | t55774363-047, t74653641-109 |  |
| surface de la jupe (`bouclier_eau.surface_jupe`) | 99 km² | déduit | actuel | 2019-02 | t55774363-046 | 127 km² (2008-11) |
| surface du cône arrière (`bouclier_eau.surface_cone`) | 152 km² | déduit | actuel | 2019-02 | t55774363-047, t74653641-109 | 74 km² (2008-11) |
| surface totale du bouclier d'eau (`bouclier_eau.surface`) | 251 km² | déduit | actuel | 2019-02 | t55774363-046, t55774363-047 | 206 km² (2008-11) |
| masse d'eau borée à l'épaisseur annoncée (`bouclier_eau.masse_eau`) | ≈ 0,13 à 0,25 Gt | déduit | actuel | 2026-05 | t74653641-021, t74653641-022 |  |
| masse de bore 10 à charger au départ pour capturer les neutrons (`bouclier_eau.masse_bore_10`) — au départ | ~ 2,9 Gt | sourcé | actuel | 2026-05 | t74653641-035 |  |
| matériau de la paroi qui contient l'eau (`bouclier_eau.paroi_solide`) | graphite | sourcé | envisage | 2008-11 | cs-112268-070, cs-112268-053 | bore 10 (2008-11) |
| rotation du bouclier d'eau (`bouclier_eau.rotation`) | fixe : il ne tourne pas avec le corps | sourcé | actuel | 2008-11 | cs-112268-018, cs-112268-020 |  |
| place du bouclier d'eau selon la phase (`bouclier_eau.position_phases`) | toujours entre la corolle et le corps : à la poupe pendant l'accélération et le vol libre, à la proue pendant le freinage | sourcé | actuel | 2013-04 | fs-4477172-058, pdf-t43183187-01-110, fs-5731417-035 |  |
| ce que devient l'eau du bouclier après une phase propulsive (`bouclier_eau.devenir_eau`) | réintégrée dans les océans de l'arche | sourcé | actuel | 2008-11 | cs-112268-028, cs-112268-026 |  |
| taille à partir de laquelle un choc est « sérieux » (`impact.seuil_serieux`) | ≥ 1 cm | sourcé | actuel | 2012-02 | fs-3927766-001, t17527282-042, sp-911-046, sp-ce232-010 |  |
| taille à partir de laquelle un seul choc peut mettre l'arche en situation critique (`impact.seuil_tres_severe`) | ≥ 1 m | sourcé | actuel | 2009-02 | t17527282-043, sp-911-047 |  |
| taille du corps capable de détruire la structure (`impact.seuil_destruction`) — à pleine vitesse, au freinage, bouclier carburant aminci | ≈ 10 m | sourcé | actuel | 2025-05 | t72960090-004 |  |
| taille du corps dans le scénario d'évacuation immédiate (`impact.seuil_evacuation`) — choc transverse à vitesse maximale | ≈ 100 m | sourcé | envisage | 2019-07 | t57003057-038, t57003057-037 |  |
| profondeur du cratère dans la glace, rapportée à la taille du projectile, selon l'auteur (`impact.rapport_cratere`) | ≈ 500 | sourcé | actuel | 2012-02 | fs-3927766-006, fs-3927766-007, fs-3927766-008, fs-3927766-009, fs-3927766-010 |  |
| même rapport, recalculé à la vitesse de croisière actuelle (`impact.rapport_cratere_recalcule`) | ≈ 165 | déduit | actuel | 2026-05 | fs-3927766-004, fs-3927766-005, t74653641-065 |  |
| énergie d'un choc avec une bille de 1 cm (`impact.energie_1cm`) — vol libre, 3000 km/s, densité 1 | 2,4 GJ | déduit | actuel | 2026-05 | t74653641-065, fs-3927766-001 |  |
| énergie d'un choc avec un corps de 1 m (`impact.energie_1m`) — vol libre, 3000 km/s, densité 1 | 2,4 PJ | déduit | actuel | 2026-05 | t74653641-065, t17527282-043 |  |
| énergie d'un choc avec un corps de 10 m (`impact.energie_10m`) — début du freinage, 3000 km/s, densité 1 | 2,4 EJ | déduit | actuel | 2026-05 | t74653641-065, t72960090-004 |  |
| plus gros projectile arrêté par le bouclier carburant au départ (`impact.taille_arretee_a1`) — A1, début ; choc de face, près de l'axe | ≈ 16 m | déduit | actuel | 2019-02 | fs-3927766-010, t55774363-039, t55774363-040 |  |
| plus gros projectile arrêté par le bouclier carburant en début de A2 (`impact.taille_arretee_a2`) — A2, début | ≈ 1,7 m | déduit | actuel | 2026-05 | fs-3927766-010, t74653641-092 |  |
| plus gros projectile arrêté par le bouclier carburant en vol libre (`impact.taille_arretee_b`) — B | ≈ 0,5 m | déduit | actuel | 2026-05 | fs-3927766-010, t74653641-093 |  |
| part des chocs qui touchent les flancs plutôt que le bouclier (`impact.part_flancs`) — vol libre à 4500 km/s, projectile à 20 km/s tout à fait transverse | ≤ 0,4 % | sourcé | actuel | 2006-10 | t9838477-003, t9838477-005 |  |
| taille du projectile cohérent qui percerait l'arche de part en part à 10 km/s (`impact.taille_perforante_lente`) — densité 2, arche à vitesse interplanétaire, deux parois de 50 m et deux océans de 30 m | ~ 2 à 3 m | sourcé | actuel | 2006-11 | t9842698-006, t9842698-009, t9842698-010 |  |
| micrométéorites reçues par jour (`impact.micro_impacts`) — dans le Système solaire | ≈ 500000 | sourcé | actuel | 2008-02 | t13971229-010, t13971229-006, t13971229-009 |  |
| énergie d'un micro-impact (`impact.energie_micro_impact`) — dans le Système solaire, avant l'accélération | ≤ 10 J | sourcé | actuel | 2008-02 | t13971229-013 |  |
| temps moyen entre deux rencontres avec un corps de la taille d'une brique (`impact.intervalle_brique`) — dans le Système solaire ; au moins 100 fois plus rare entre les étoiles (t13971229-005) | ≈ 10000 an | sourcé | actuel | 2008-02 | t13971229-004 |  |
| probabilité de heurter un corps de plus de 1 cm en traversant la ceinture d'astéroïdes (`impact.risque_ceinture`) | ≤ 0,001 | sourcé | actuel | 2009-08 | fs-2518356-014 |  |
| place des antennes radar (`radar.position`) | très grandes paraboles apposées sur le bouclier carburant, à la proue | sourcé | actuel | 2013-06 | fs-4537064-027, sp-ce164-017, fs-671701-002 |  |
| diamètre d'une parabole radar (`radar.diametre`) | ~ 200 m | sourcé | actuel | 2009-02 | t17527282-076, sp-911-078 |  |
| nombre de paraboles radar dessinées (`radar.nombre_dessine`) | 12 | extrapolé | envisage |  |  |  |
| rayon du cercle sur lequel les paraboles sont posées, face avant du bouclier carburant (`radar.rayon_cercle`) | 3000 m | extrapolé | envisage |  |  |  |
| puissance émise par le radar de proue (`radar.puissance`) | 1 MW | sourcé | actuel | 2009-02 | t17527282-073, sp-911-076 |  |
| longueur d'onde du radar (`radar.longueur_onde`) | 1 µm | sourcé | actuel | 2009-02 | t17527282-075, sp-911-077 |  |
| gain de l'antenne (`radar.gain`) | ≈ 1e+18 | sourcé | actuel | 2009-02 | t17527282-077 |  |
| portée du radar pour une cible de 1 cm² (`radar.portee_1cm2`) | ~ 3000000 km | sourcé | actuel | 2009-02 | t17527282-081, sp-911-082 |  |
| portée du radar pour une cible de 1 m² (`radar.portee_1m2`) | ~ 30000000 km | sourcé | actuel | 2009-02 | t17527282-083, sp-911-083 |  |
| préavis de détection nécessaire (`radar.preavis`) | ≥ 2 h | sourcé | actuel | 2009-02 | t17527282-069, sp-911-071 | 200 j (2006-06) |
| temps pour écarter l'arche de son rayon hors tout, selon l'auteur (`evitement.duree`) — arche de 100 Gt, 10 Mt de poussée, corolle orientée de 10° | ~ 4000 s | sourcé | actuel | 2013-06 | fs-4537064-022 | 1 h (2007-02) ; 2 h (2009-02) ; 2200 s (2012-02) |
| temps pour écarter l'arche de son rayon hors tout, avec les masses et la poussée actuelles (`evitement.duree_vol_libre`) — vol libre, poussée de fin de A2 (0,7 Mt), corolle orientée de 10° | ≈ 6,2 h | déduit | actuel | 2026-05 | fs-4537064-022, t74653641-059, fs-4595042-003 |  |
| temps pour orienter la corolle et remettre les moteurs à pleine puissance (`evitement.debattement_duree`) | quelques minutes | sourcé | actuel | 2009-02 | t17527282-055, t17527282-058, fs-4537064-028, fs-5456756-006 |  |
| délai dans lequel l'arche doit pouvoir manœuvrer (`evitement.delai_mobilisation`) | ≤ 1 h | sourcé | actuel | 2013-06 | fs-4537064-030 |  |
| exercices d'évitement par an (`evitement.exercices_par_an`) | 1 | sourcé | envisage | 2016-01 | t17527282-060, sp-911-063, fs-5456756-007, t38654176-003 |  |
| vitesse transverse des poussières et petits corps (`cone_danger.vitesse_transverse`) | ≈ 20 km/s | sourcé | actuel | 2012-02 | fs-3929258-011, t9838477-001 |  |
| demi-angle du cône à surveiller devant l'arche (`cone_danger.demi_angle`) — vol libre | 0,38 ° | déduit | actuel | 2026-05 | fs-3929258-004, fs-3929258-011, t74653641-065 |  |
| longueur du cône de danger, selon l'auteur (`cone_danger.longueur`) — 4500 km/s | ~ 18000000 km | sourcé | actuel | 2013-06 | fs-4537064-023, fs-4537064-024 | 30000000 km (2009-02) ; 10000000 km (2012-02) |
| longueur du cône de danger avec les valeurs actuelles (`cone_danger.longueur_vol_libre`) — vol libre | ≈ 67000000 km | déduit | actuel | 2026-05 | fs-4537064-024, t74653641-065 |  |
| ce qu'est le canon (`canon.definition`) | accélérateur électromagnétique logé le long du mât, côté proue, qui lance de petits projectiles métalliques | sourcé | envisage | 2014-05 | t38300570-012, t33436839-023, t17527282-045, t17527282-046, sp-ce164-024 |  |
| longueur du canon (`canon.longueur`) | ~ 10 km | sourcé | envisage | 2013-02 | t33436839-024 |  |
| vitesse des projectiles du canon (`canon.vitesse_projectile`) | ≈ plusieurs kilomètres par seconde | sourcé | envisage | 2009-02 | t17527282-046, sp-911-050 |  |
| emplois du canon (`canon.usage`) | pulvériser une cible décimétrique ou plus, disperser un nuage de paillettes réfléchissantes pour le tir radar à retournement temporel, lancer les nanosondes | sourcé | envisage | 2014-05 | t38300570-011, t17527282-047, t17527282-049, sp-911-051 |  |
| diamètre du trou dans les calculs de fuite (`breche.diametre_reference`) | 10 m | sourcé | actuel | 2013-04 | sn-atmosphere-de-l-arche-014, t33454126-053, t17527282-089 |  |
| temps pour perdre un dix-millième de la pression, seuil de réaction (`breche.duree_seuil`) — trou de 10 m | 42 min | sourcé | actuel | 2013-04 | sn-atmosphere-de-l-arche-015, sn-atmosphere-de-l-arche-016, t17527282-090, t33454126-051 |  |
| temps pour perdre un millième de la pression (`breche.duree_millieme`) — trou de 10 m | 7 h | sourcé | actuel | 2013-04 | sn-atmosphere-de-l-arche-017, t17527282-092 |  |
| temps pour perdre 1 % de la pression (`breche.duree_centieme`) — trou de 10 m | 3 j | sourcé | actuel | 2013-04 | sn-atmosphere-de-l-arche-018, t17527282-093 |  |
| temps pour perdre la moitié de la pression (`breche.duree_moitie`) — trou de 10 m | 205 j | sourcé | actuel | 2013-04 | sn-atmosphere-de-l-arche-019, t17527282-094 |  |
| temps pour atteindre la limite d'Armstrong (0,062 atm) (`breche.duree_armstrong`) — trou de 10 m, u = 200 m/s | ~ 1200 j | sourcé | actuel | 2013-04 | sn-atmosphere-de-l-arche-020, t17527282-095 |  |
| diamètre du trou qui viderait l'arche de son air en un jour (`breche.diametre_critique`) | ≥ 200 m | sourcé | actuel | 2006-06 | t8785463-006, fs-671701-001 |  |
| délai pour amener un morceau intact du voile sur la brèche (`breche.delai_colmatage`) — parois radiales | ≤ 0,5 h | sourcé | actuel | 2013-02 | t33454126-050, fs-3737252-034, t17527523-008 |  |
| pression que le voile doit retenir sur une brèche (`breche.pression_voile`) — parois radiales | ≤ 1 bar | sourcé | actuel | 2013-02 | t33454126-048, fs-3737252-035, t17527523-007 |  |
| pression à contenir au droit d'une brèche sous l'océan (`breche.pression_sous_ocean`) | ~ 4 bar | sourcé | actuel | 2006-11 | t9842698-016 |  |
| vitesse de l'eau de l'océan à la sortie d'une brèche (`breche.vitesse_eau`) | ≈ 30 m/s | sourcé | actuel | 2006-11 | t9842698-013 |  |
| part des grands trous qui se trouveraient sur la paroi radiale de proue (`breche.part_paroi_proue`) — accélération et vol libre | ≥ 99 % | sourcé | actuel | 2009-02 | t17527523-001 |  |
| comment une grande brèche se répare (`breche.reparation_torons`) | voile plaqué sur le trou, circuits d'eau des torons sectionnés isolés, puis repousse des torons | sourcé | actuel | 2011-10 | fs-3737252-034, t17527523-004, t17527523-008, t17527523-009 |  |
| débit de dose dans l'arche (`rayonnement.dose`) | ≈ de 1 à 5 mSv par an, comme à la surface de la mer | sourcé | actuel | 2016-11 | fs-5749859-002, t66225992-005 |  |
| masse de matière entre l'espace et le sol, paroi et océan (`rayonnement.ecran_radial`) | 65 t/m² | déduit | actuel | 2022-06 | fs-5749767-006, fs-5752025-003, fs-1010703-023 |  |
| masse de matière entre l'espace et l'air, à travers un fond du corps (`rayonnement.ecran_fonds`) | 13 t/m² | déduit | actuel | 2015-04 | sp-1316-049, sp-1316-052, t41618608-009 |  |
| masse de matière autour du Moyeu une fois séparé du corps (`rayonnement.ecran_moyeu`) | 10 t/m² | déduit | actuel | 2019-07 | t57003057-008, t57003057-010, fs-5749767-008 |  |
| masse de glace devant l'arche en vol libre (`rayonnement.ecran_avant_vol_libre`) — B ; plusieurs kilomètres de glace au départ, rien à l'avant au freinage | ≈ 220 t/m² | déduit | actuel | 2026-05 | t74653641-093, fs-5752025-004 |  |
| bouclier magnétique (`rayonnement.bouclier_magnetique`) | aucun : protection passive par la glace, la paroi et l'eau | sourcé | actuel | 2007-10 | t8864816-003, t8525564-020, sp-ce232-005, sp-c19690-025 |  |
| exemplaires de chaque système vital (`redondance.exemplaires`) | 4 | sourcé | actuel | 2025-05 | t72960090-002, t58494950-006, fs-4537064-050 | 3 (2006-02) |
| rôle des quatre exemplaires (`redondance.roles`) | en fonctionnement, jumeau pour le remplacement à chaud, démonté pour maintenance, hors tension, prêt à prendre la relève | sourcé | actuel | 2020-01 | t58494950-005, fs-4537064-051 |  |
| panne de la rotation (`panne.rotation`) | impossible : le corps continue indéfiniment sur sa lancée | sourcé | actuel | 2006-02 | t7647180-023, t7647180-024 |  |
| temps avant la mort de chaleur sans refroidissement (`panne.refroidissement_survie`) — 100 GW continuent d'entrer | ≤ moins de 6 mois | sourcé | actuel | 2015-09 | t43299857-017 |  |
| effet d'une perte totale d'énergie (`panne.energie`) | arche dans le noir, arrêt de la photosynthèse, mort de l'écosystème à très courte échéance ; les parois tiendraient un siècle ou deux | sourcé | actuel | 2015-09 | t43299857-009, t43299857-010, t43299857-011 |  |
| part de la propulsion détruite par un choc métrique (`panne.moteur_choc_metrique`) | ≈ 1e-06 | sourcé | actuel | 2006-06 | t8785463-003, cs-18384-006 |  |
| tenue de l'arche à une bombe (`explosif.resistance`) | plusieurs tonnes d'explosifs ne causent pas de dégât irrémédiable ; plusieurs kilotonnes seraient nécessaires pour percer la paroi | sourcé | actuel | 2025-05 | t72960090-003, sp-c26703-024, t53432851-002, t16798519-001 |  |
| parades contre une épidémie à bord (`epidemie.parades`) | surveillance automatique des germes, sur les surfaces et dans l'air, antiviral conçu en quelques jours, isolement | sourcé | envisage | 2009-02 | t17447280-006, t17447280-002, t17447280-003, t17447280-005 |  |
| refuge en cas de ruine du corps (`repli.lieu`) | le Moyeu, seul canot de sauvetage ; toute la population y embarque, on le désaccouple du corps en gardant mât, corolle et carburant | sourcé | actuel | 2019-07 | t57003057-001, t57003057-039, t57003057-040, fs-4537064-061, fs-5744626-035 |  |
| durée pendant laquelle on doit pouvoir vivre dans le Moyeu (`repli.duree_habitable`) | ≥ 100 an | sourcé | actuel | 2007-06 | sp-867-021 |  |
| gain d'accélération avec le Moyeu seul (`repli.facteur_acceleration`) | ≈ 100 | sourcé | envisage | 2010-10 | fs-3230222-009 | 50 (2006-02) |
| durée d'une évacuation par les navettes (`repli.evacuation_navettes`) | ~ 1 an | sourcé | actuel | 2006-06 | fs-671026-019 |  |

## Construction, croissance et précurseurs

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| lieu de la construction (`chantier.lieu`) | orbite stationnaire autour d'un astéroïde troyen glacé, à la distance de Jupiter | sourcé | actuel | 2025-02 | t72340518-013, t67018762-018, t63147938-005, t55773735-005, t40316845-005 | points de Lagrange L4 ou L5 du système Terre-Soleil (2005-08) ; orbite à 1 UA du Soleil, glaces désorbitées depuis Jupiter (2009-02 à 2012-08) |
| distance du chantier au Soleil (`chantier.distance_soleil`) | ~ 5,2 UA | sourcé | actuel | 2015-04 | t41631265-007 | 1 UA (2009-02 à 2012-08) |
| durée du trajet entre la Terre et le chantier (`chantier.duree_trajet_terre`) | ≈ 1 an | sourcé | actuel | 2021-06 | t63147938-006 | 6 mois (2009-02 à 2012-08) |
| astéroïde pris en exemple (`chantier.asteroide_exemple`) | 911 Agamemnon | sourcé | actuel | 2019-07 | t56999334-002, t56999334-006, t56999334-007 | Cruithne (2005-08 à 2006-10) ; Patroclus et Menoetius, système double (2009-02 à 2012-08) |
| aspect de l'astéroïde (`chantier.asteroide_forme`) | corps irrégulier et renflé, en forme de patate, tournant sur lui-même | sourcé | actuel | 2022-10 | t67018762-009, t67018762-010, t47926169-022 |  |
| rayon de l'astéroïde (`chantier.asteroide_rayon`) | ~ 65 km | sourcé | actuel | 2022-10 | t67018762-007, t56999334-006 | 60 km (2009-02 à 2012-08) ; 15 km (2015-09 à 2016-12) ; 50 km (2016-01) |
| masse de l'astéroïde (`chantier.asteroide_masse`) | ≈ 1e+18 kg | sourcé | actuel | 2022-10 | t67018762-008, t56999334-007 | 1e+16 kg (2015-09 à 2016-12) |
| masse volumique de l'astéroïde (`chantier.asteroide_densite`) | 870 kg/m³ | déduit | actuel |  |  |  |
| pesanteur à la surface de l'astéroïde (`chantier.asteroide_pesanteur`) | 0,0158 m/s² | déduit | actuel |  |  |  |
| vitesse de libération de l'astéroïde (`chantier.asteroide_vitesse_liberation`) | 45 m/s | déduit | actuel |  |  |  |
| part de l'astéroïde que l'arche et son carburant représentent (`chantier.part_asteroide_prelevee`) | 0,04 % | déduit | actuel |  |  |  |
| évacuation de la chaleur du chantier (`chantier.surface_rayonnante`) | surface rayonnante étendue sur l'astéroïde, émettant dans l'infrarouge | sourcé | actuel | 2019-07 | t56999334-015 |  |
| rayon de l'orbite stationnaire de l'arche, depuis le centre de l'astéroïde (`chantier.orbite_demi_grand_axe`) | ~ 100 km | sourcé | actuel | 2022-10 | t67018762-020, fs-5744621-005, t47926169-017 | 50 km (2019-07) |
| période de l'orbite stationnaire, égale au jour de l'astéroïde (`chantier.orbite_periode`) | ~ 6,6 h | sourcé | actuel | 2019-07 | t56999334-009 | 10 j (2015-09 à 2022-10) |
| hauteur de l'arche au-dessus de l'astéroïde (`chantier.orbite_altitude`) | 35 km | déduit | actuel |  |  |  |
| orientation de l'arche en croissance (`chantier.orientation_arche`) | axe de l'arche parallèle à l'axe de rotation de l'astéroïde, perpendiculaire au plan de l'orbite ; bouclier de glace en haut | déduit | actuel | 2022-10 | t67018762-024, t67018762-025, t47926169-025 |  |
| longueur de la conduite spatiale, selon l'auteur (`chantier.conduite_longueur`) | ≈ 100 km | sourcé | actuel | 2016-12 | t47926169-008, t41146710-007 | quelques dizaines de km (2014-12) |
| débit de la conduite spatiale (`chantier.conduite_debit`) | ~ 40 t/s | sourcé | actuel | 2022-10 | t67018762-017, t56999334-010, t47926169-019, fs-5744621-011 | 100 t/s (2015-09 à 2016-01) |
| pression à la base de la conduite spatiale (`chantier.conduite_pression`) | ~ 10 bar | sourcé | actuel | 2022-10 | t67018762-016, t47926169-009, fs-5459997-014, t41146710-008 |  |
| pression due au poids de l'eau dans la conduite (`chantier.conduite_pression_poids`) | 1,7 bar | déduit | actuel |  |  |  |
| nombre de tubes de la conduite spatiale (`chantier.conduite_nombre_tubes`) | ≈ 12 | sourcé | envisage | 2014-12 | t40316845-010 |  |
| fluides montés à l'arche (`chantier.conduite_contenu`) | eau très pure pour le bouclier carburant, eau de composition océanique, liquide nutritif des parois, méthane pour les nappes de carbone, boues de régolite pour les sols, gaz de l'atmosphère | sourcé | actuel | 2016-01 | fs-5459997-019, fs-5459997-020, fs-5459997-021, fs-5459997-023, t40316845-011 |  |
| point d'arrivée de la conduite sur l'arche (`chantier.conduite_arrivee`) | pointe du mât, au-dessus du bouclier de glace | sourcé | actuel | 2022-10 | t67018762-015, t56999334-016, t47926169-025, fs-5459997-043 |  |
| ordre de construction (`chantier.ordre_construction`) | Moyeu, corps végétal, océan, plates-formes et écosystèmes au fur et à mesure, bouclier carburant, mât, corolle et moteurs | déduit | actuel | 2024-01 | t70023496-002, t47342615-003, t47342615-006, cs-111968-044, t7645098-017 |  |
| méthode d'extraction (`chantier.methode_extraction`) | de la vapeur est injectée dans des puits forés ; le manteau fondu ou vaporisé remonte vers une tour de distillation en surface | sourcé | actuel | 2022-10 | t67018762-012, t67018762-013, t56999334-014, t41631265-009 | mineuses, engins à vis qui avancent dans la glace (2005-08 à 2014-12) |
| profondeur des puits (`chantier.profondeur_puits`) | quelques km | sourcé | actuel | 2016-01 | fs-5459997-016 |  |
| conduites de vapeur mobiles à la surface de l'astéroïde (`chantier.conduites_surface`) | quelques dizaines de km, jusqu'au point de forage | sourcé | envisage | 2014-12 | t40316845-008 |  |
| installations à la surface de l'astéroïde (`chantier.installations_surface`) | puits, centrale à fusion produisant vapeur et électricité, tour de distillation, station de pompage au pied de la conduite, surface rayonnante | sourcé | actuel | 2022-10 | t67018762-012, t41631265-005, t41631265-008, t56999334-015, t47926169-009 |  |
| produits de la distillation (`chantier.produits_extraits`) | eau, dioxyde de carbone, méthane, ammoniac, boues de silicates, métaux et sels | sourcé | actuel | 2022-10 | t67018762-014, t56999334-013, fs-5459997-018 |  |
| énergie de sublimation des glaces du corps (`chantier.energie_extraction`) | ~ 6e+19 J | sourcé | actuel | 2014-08 | fs-4923218-013, t17654046-005 |  |
| énergie de sublimation des glaces du corps et du bouclier (`chantier.energie_extraction_totale`) | 1,1e+21 J | déduit | actuel |  |  |  |
| puissance de vaporisation au débit de la conduite (`chantier.puissance_extraction`) | 110 GW | déduit | actuel |  |  |  |
| temps qu'il faut à la conduite pour amener toute la masse de l'arche (`chantier.duree_remplissage`) | 317 an | déduit | actuel |  |  |  |
| temps qu'il faut à la conduite pour amener la matière du corps seul (`chantier.duree_matiere_corps`) | 16 an | déduit | actuel |  |  |  |
| temps qu'il faut à la conduite pour amener l'océan et les plates-formes (`chantier.duree_matiere_ocean`) | 6,3 an | déduit | actuel |  |  |  |
| nombre d'arches chargées que contient la masse de l'astéroïde (`chantier.nombre_arches_asteroide`) | 2500 | déduit | actuel |  |  |  |
| part d'azote dans l'arche rapportée à celle des glaces planétaires (`chantier.rapport_azote`) | 9,5 | sourcé | actuel | 2012-08 | sn-arche-de-gilgamesh-171, t17486483-017 |  |
| part de carbone dans l'arche rapportée à celle des glaces planétaires (`chantier.rapport_carbone`) | 2,5 | sourcé | actuel | 2012-08 | sn-arche-de-gilgamesh-162, t17486483-008 |  |
| part d'hydrogène dans l'arche rapportée à celle des glaces planétaires (`chantier.rapport_hydrogene`) | 0,9 | sourcé | actuel | 2012-08 | sn-arche-de-gilgamesh-165, t17486483-011 |  |
| part d'oxygène dans l'arche rapportée à celle des glaces planétaires (`chantier.rapport_oxygene`) | 0,7 | sourcé | actuel | 2012-08 | sn-arche-de-gilgamesh-168, t17486483-014 |  |
| part utile de la matière brute traitée (`chantier.taux_extraction`) | ~ 10 % | sourcé | actuel | 2012-08 | sn-arche-de-gilgamesh-173, fs-2502336-048 |  |
| usine de nappes de fibre de carbone (`chantier.usine_carbone`) | accolée à l'arche au niveau du Moyeu ; tire les nappes du méthane de l'astéroïde | sourcé | actuel | 2019-07 | t57003057-017, t41631265-017, t41631265-018 |  |
| capacité de production de carbone pour le bâti (`chantier.production_carbone`) | ≈ 1 t/s | sourcé | envisage | 2011-11 | fs-3790262-017 |  |
| nombre de plates-formes des aires d'assemblage (`chantier.aires_assemblage_nombre`) | 12 | sourcé | actuel | 2016-11 | fs-5744626-039, t44357407-039 |  |
| aires d'assemblage (`chantier.aires_assemblage`) | plates-formes triangulaires à la périphérie du Moyeu, sol de quelques mètres d'épaisseur, où l'on compose et ensemence chaque hexagone avant de le descendre dans le corps | sourcé | actuel | 2016-11 | fs-5744626-038, fs-5744626-040, fs-5744626-041, fs-5744626-042, t44357407-038 |  |
| avenir du chantier (`chantier.perpetuel`) | perpétuel : il passe d'un corps glacé à l'autre et peut se dupliquer | sourcé | actuel | 2022-10 | t67018762-002, t67018762-003, t63147938-007 |  |
| principe de la croissance (`croissance.principe`) | des fibres végétales vivantes, nourries d'eau, de dioxyde de carbone et de sels, éclairées de l'intérieur, fabriquent les parois | sourcé | actuel | 2026-11 | t75541520-005, t73867083-003, t41631265-012, fs-5459997-021, t50362826-001 |  |
| durée de la croissance jusqu'à la taille adulte (`croissance.duree`) | ≈ 500 an | sourcé | actuel | 2026-11 | t75583650-007, t73867083-005, t72340518-014 | 1 siècle (2005-08 à 2009-02) ; 2 à 3 siècles (2006-02 à 2012-08) ; 150 an (2014-08) ; 1 siècle (2015-09) ; 250 an (2016-01) ; 300 an (2016-02 à 2022-10) ; 350 an (2021-06) |
| durée minimale de la croissance, sous éclairement constant (`croissance.duree_min`) | ≥ 350 an | sourcé | actuel | 2025-11 | t73867083-004, t63147938-001 |  |
| durée de croissance inscrite sur les schémas du chantier (`croissance.duree_schemas`) | ~ 300 an | sourcé | actuel | 2022-10 | t67018762-005, t47926169-013 |  |
| marge ajoutée à la croissance biologique (`croissance.marge`) | 150 an | déduit | actuel |  |  |  |
| point de départ de la croissance (`croissance.depart`) | un cocon embryonnaire de fibres, fabriqué et assemblé à partir du Moyeu, qui grandit autour de lui | sourcé | actuel | 2024-01 | t70023496-002, t57003057-016, t57003057-013 | double anneau qui extrude le cylindre d'un bout à l'autre, à son diamètre final (2005-08) ; embryon élevé dans l'eau jusqu'à quelques mètres, puis sorti dans le vide (2006-01 à 2006-02) |
| temps avant que l'arche soit habitable hors du Moyeu (`croissance.delai_habitable`) — compté depuis le premier départ vers le Troyen | ≈ 250 an | sourcé | actuel | 2025-02 | t72340518-015, t72340518-020 | quelques décennies (2006-02) |
| rayon à partir duquel l'arche devient habitable (`croissance.rayon_habitable`) | ~ 1 km | sourcé | actuel | 2016-01 | fs-5459997-029 | quelques dizaines de mètres (2006-01 à 2011-01) ; quelques centaines de mètres (2007-09 à 2014-08) |
| aspect de l'arche en croissance (`croissance.apparence`) | petit cylindre à peu près aussi haut que large, en rotation, coiffé d'un disque de glace de même diamètre et moins haut, séparé par un petit intervalle, le tout traversé par un long fuseau | sourcé | actuel | 2022-10 | t67018762-022, t67018762-024, t67018762-025, t47926169-027, t47926169-028 |  |
| source de l'énergie de croissance (`croissance.source_energie`) | centrales à fusion du Moyeu, qui éclairent l'intérieur de l'arche et celui des fibres ; pas la lumière du Soleil | sourcé | actuel | 2024-01 | t70023496-003, t47342615-010, t47342615-011, t47933709-001 | lumière du Soleil, captée par miroirs et fibres optiques (2005-08 à 2012-08) |
| éclairement à l'intérieur des fibres (`croissance.eclairement`) | 300 W/m² | sourcé | actuel | 2016-12 | t47933709-002, fs-5459997-003 |  |
| longueur d'onde de la lumière de croissance (`croissance.longueur_onde`) | 640 nm | sourcé | actuel | 2016-12 | t47933709-003, fs-5459997-002 |  |
| part de la lumière absorbée par le photosystème (`croissance.absorption`) | 70 % | sourcé | actuel | 2016-12 | t47933709-004, fs-5459997-004 |  |
| dioxyde de carbone fixé par photon absorbé (`croissance.rendement_quantique`) | 0,1 | sourcé | actuel | 2016-12 | t47933709-006, fs-5459997-001 |  |
| part de la lumière convertie en matière dans la simulation de 2016 (`croissance.rendement_simulation`) | 17 % | déduit | actuel |  |  |  |
| rendement énergétique de la photosynthèse (`croissance.rendement_biomasse`) | 4 % | sourcé | actuel | 2014-08 | fs-4923218-008 |  |
| énergie lumineuse nécessaire à la croissance (`croissance.energie_lumineuse`) | ~ 2e+21 J | sourcé | actuel | 2014-08 | fs-4923218-009 | 1,8e+22 J (2007-01) |
| puissance lumineuse moyenne pendant la croissance (`croissance.puissance_lumineuse`) | 180 GW | déduit | actuel |  |  |  |
| liquide nutritif des parois (`croissance.liquide_nutritif`) | solution de Knop, eau chargée de sels d'azote, de phosphore et de potassium | sourcé | actuel | 2016-01 | fs-5459997-021, t41631265-010, t40316845-012 |  |
| teneur du liquide nutritif en dioxyde de carbone (`croissance.part_co2`) | 4 % | sourcé | actuel | 2016-01 | fs-5459997-022 |  |
| étapes de la croissance d'une fibre (`croissance.etapes_fibre`) | le canal s'élargit, la paroi du tube s'épaissit, le tube s'allonge, arrêt | sourcé | actuel | 2016-12 | t47933709-013 |  |
| diamètre d'une fibre au départ de la simulation (`croissance.fibre_diametre_initial`) | 2 cm | sourcé | actuel | 2016-12 | t47933709-008 |  |
| longueur d'une fibre au départ de la simulation (`croissance.fibre_longueur_initiale`) | 1 cm | sourcé | actuel | 2016-12 | t47933709-009 |  |
| diamètre intérieur maximal d'une fibre dans la simulation (`croissance.fibre_canal_max`) | 80 cm | sourcé | actuel | 2016-12 | t47933709-010 |  |
| diamètre extérieur maximal d'une fibre dans la simulation (`croissance.fibre_diametre_max`) | 2,4 m | sourcé | actuel | 2016-12 | t47933709-011 |  |
| longueur maximale d'une fibre dans la simulation (`croissance.fibre_longueur_max`) | 100 m | sourcé | actuel | 2016-12 | t47933709-012 |  |
| ce qui arrête la croissance (`croissance.arret`) | la tension : passé un seuil, elle comprime les radicelles et coupe le flux nutritif, qui ne sert plus qu'à l'entretien | sourcé | actuel | 2017-07 | t50363106-005, sp-1316-026, sp-1316-028 |  |
| façon dont le corps s'agrandit (`croissance.agrandissement`) | les 60 peignes sont d'abord serrés les uns contre les autres ; ils s'écartent à mesure que les torons s'allongent, et le diamètre augmente | sourcé | actuel | 2008-11 | cs-111968-038, cs-111968-039 |  |
| vitesse moyenne à laquelle le rayon augmente (`croissance.vitesse_radiale`) | 13 m/an | déduit | actuel |  |  |  |
| masse initiale du modèle logistique de 2014 (`croissance.logistique_masse_initiale`) | 1 Mt | sourcé | ancien | 2014-08 | fs-4923218-004 |  |
| taux de croissance annuel initial du modèle logistique de 2014 (`croissance.logistique_taux`) — par an | 10 % | sourcé | ancien | 2014-08 | fs-4923218-005 |  |
| durée pour atteindre la masse adulte, modèle logistique de 2014 (`croissance.logistique_duree`) | 150 an | sourcé | ancien | 2014-08 | fs-4923218-006 |  |
| taux de croissance annuel de la courbe de l'application (`croissance.courbe_taux`) — par an | 3,8 % | extrapolé | actuel |  |  |  |
| temps de doublement de la masse au début de la courbe (`croissance.temps_doublement`) | 18 an | déduit | actuel |  |  |  |
| rayon du corps au cours du temps : couples [année, rayon en mètres] (`croissance.courbe_rayon`) | [150, 500], [200, 535], [225, 730], [250, 1000], [275, 1360], [300, 1850], [325, 2460], [350, 3190], [375, 3890], [400, 4430], [425, 4750], [450, 4890], [500, 5000] | extrapolé | actuel |  |  |  |
| masse du corps au cours du temps : couples [année, masse en Gt] (`croissance.courbe_masse`) | [200, 0.02], [250, 0.16], [275, 0.41], [300, 1.0], [325, 2.4], [350, 5.2], [375, 9.4], [400, 13.9], [425, 17.1], [450, 18.8], [500, 20] | extrapolé | actuel |  |  |  |
| masse du bouclier de glace au cours du temps : couples [année, masse en Gt] (`croissance.courbe_glace`) | [200, 0.45], [250, 2.9], [300, 18.0], [325, 44.0], [350, 94.0], [375, 170.0], [400, 250.0], [425, 310.0], [450, 340.0], [500, 380] | extrapolé | actuel |  |  |  |
| durée d'un tour du corps au cours du temps : couples [année, secondes] (`croissance.courbe_rotation`) | [150, 45], [200, 46], [250, 63], [300, 86], [350, 113], [400, 134], [450, 140], [500, 142] | extrapolé | actuel |  |  |  |
| tailles de l'arche en croissance tous les cinquante ans : [année, rayon en m, longueur en m, masse du corps en Gt, masse de glace en Gt, durée d'un tour en s] (`croissance.reperes_taille`) | [150, 500, 3800, 0, 0, 45], [200, 535, 3850, 0.02, 0.45, 46], [250, 1000, 4490, 0.16, 2.9, 63], [300, 1850, 5660, 1.0, 18, 86], [350, 3190, 7510, 5.2, 94, 113], [400, 4430, 9210, 13.9, 250, 134], [450, 4890, 9850, 18.8, 340, 140], [500, 5000, 10000, 20, 380, 142] | extrapolé | actuel |  |  |  |
| longueur du corps au début de la croissance (`croissance.longueur_embryon`) | 3800 m | extrapolé | actuel |  |  |  |
| anneau de croissance de la première version (`anneau_croissance.forme`) | deux bassins transparents concentriques, en forme de C, tournés vers le Soleil, où la paroi pousse par la tranche | sourcé | ancien | 2005-08 | fs-322282-011, fs-322282-012, fs-322590-001 |  |
| épaisseur de l'anneau de croissance intérieur (`anneau_croissance.epaisseur_interieur`) | 60 m | sourcé | ancien | 2005-08 | fs-322282-016 |  |
| épaisseur de l'anneau de croissance extérieur (`anneau_croissance.epaisseur_exterieur`) | 20 m | sourcé | ancien | 2005-08 | fs-322282-017 |  |
| avancée de la paroi dans l'anneau de croissance (`anneau_croissance.vitesse`) | 68 cm/j | déduit | ancien | 2005-08 | fs-322771-002 |  |
| diamètre d'une mineuse (`chantier.mineuse_diametre`) | 10 m | sourcé | ancien | 2012-08 | sn-arche-de-gilgamesh-115, t17457282-011, cs-122543-093 |  |
| longueur du tube d'une mineuse (`chantier.mineuse_longueur`) | 35 m | déduit | ancien | 2012-08 | sn-arche-de-gilgamesh-186 |  |
| nombre de mineuses en service (`chantier.mineuse_nombre`) | ≈ 100 | sourcé | ancien | 2012-08 | sn-arche-de-gilgamesh-197, t9817991-014 |  |
| vitesse d'avance d'une mineuse (`chantier.mineuse_vitesse`) | 0,01 m/s | sourcé | ancien | 2012-08 | sn-arche-de-gilgamesh-196, t17640767-062 |  |
| durée d'extraction de la matière du corps par les mineuses (`chantier.mineuse_duree`) | ≈ 100 an | sourcé | ancien | 2012-08 | sn-arche-de-gilgamesh-198, fs-2502336-060 |  |
| énergie pour amener la matière du corps de Jupiter à l'orbite terrestre (`chantier.energie_desorbitation`) | 1,5e+20 J | sourcé | ancien | 2012-08 | sn-arche-de-gilgamesh-105, t17640767-012 |  |
| variation de vitesse pour ramener la glace à l'orbite terrestre (`chantier.dv_desorbitation`) | 3,9 km/s | sourcé | ancien | 2012-08 | sn-arche-de-gilgamesh-053, t17640767-009 |  |
| Alambic, distillerie solaire de deutérium (`chantier.alambic`) | long tunnel de polymère gonflé, une face transparente et l'autre aluminée en miroir, tube de carbone au foyer, immenses réservoirs à l'ombre et à angle droit ; à un point de Lagrange Terre-Lune | sourcé | ancien | 2012-08 | sn-arche-de-gilgamesh-123, sn-arche-de-gilgamesh-124, sn-arche-de-gilgamesh-125, sn-arche-de-gilgamesh-129, sn-arche-de-gilgamesh-130 |  |
| surface des miroirs de craquage de l'eau (`chantier.miroirs_surface`) | 12500 km² | sourcé | ancien | 2007-01 | t10281023-049 |  |
| volume d'eau de mer à filtrer pour en tirer bore et lithium (`chantier.eau_mer_volume`) — si le carburant est le bore ou le lithium | ≈ 1500000 km³ | sourcé | envisage | 2016-12 | t47933709-027 |  |
| débit d'eau de mer à filtrer pendant 300 ans (`chantier.eau_mer_debit`) | ~ 150000 m³/s | sourcé | envisage | 2016-12 | t47933709-029 |  |
| population souche, qui bâtit l'arche (`acclimatation.population_initiale`) | ≤ 5000 hab | sourcé | actuel | 2026-09 | t75234865-004, t72340518-022, t53573424-005, fs-4536142-013 | 1000 hab (2007-02 à 2007-06) |
| début de la vie dans l'arche en croissance (`acclimatation.debut`) | dès le premier siècle de croissance, dès que le cylindre peut être mis en rotation | sourcé | envisage | 2026-09 | t75234865-002, t75234865-001 |  |
| durée de vie à bord avant le Départ (`acclimatation.duree`) | 250 an | déduit | actuel | 2025-02 | t72340518-015, t72340518-020 | 1 siècle (2005-08 à 2018-06) |
| croissance annuelle de la population avant le Départ (`acclimatation.taux_croissance`) — par an | 0,92 % | déduit | actuel |  |  |  |
| période d'essai en autonomie avant le Départ (`acclimatation.periode_probatoire`) | ≈ 100 an | sourcé | envisage | 2011-01 | fs-3359098-001, fs-3359092-010 |  |
| habitat intermédiaire entre la station spatiale et l'arche (`precurseurs.habitat_intermediaire`) | autonome plusieurs années, eau et air entièrement recyclés, nourriture produite par photosynthèse ; sert aux trajets jusqu'à Jupiter | sourcé | actuel | 2025-02 | t72340518-001, t72340518-003 | « biosphère III » de quelques centaines de m², en pesanteur artificielle, près de la Station spatiale (2006-02 à 2020-11) |
| pesanteur dans l'habitat intermédiaire (`precurseurs.pesanteur`) | 1 g0 | sourcé | actuel | 2025-02 | t72340518-002 |  |
| forme de l'habitat intermédiaire (`precurseurs.forme`) | segment du Moyeu : cylindre de quelques dizaines de mètres de large et de quelques centaines de mètres de diamètre ; les segments s'arriment bout à bout pour former le Moyeu | sourcé | envisage | 2025-02 | t72340518-005, t72340518-006, t72340518-007, t72340518-008 |  |
| vitesse de rotation d'un segment du Moyeu à 1 g (`precurseurs.frequence_rotation`) | 1,4 tr/min | déduit | envisage |  |  |  |
| segment atelier en orbite terrestre basse (`precurseurs.atelier`) | tisse des km² de fibre de carbone pour former de nouvelles coques, avec du carbone, du plastique et des métaux envoyés de la Terre par cargos inhabités | sourcé | envisage | 2025-02 | t72340518-010, t72340518-011, t72340518-012 |  |
| baisse du coût d'accès à l'orbite nécessaire au projet (`precurseurs.baisse_cout_acces`) | ≥ 1000 | sourcé | actuel | 2020-11 | fs-4922408-002, yt-fre--_orLNM-018 |  |
| forme du Camp de base (`camp_de_base.forme`) | deux modules demi-cylindriques opposés, plancher plat vers l'extérieur et voûte vers le centre, reliés par deux câbles parallèles tangents à un moyeu central en forme de disque | sourcé | actuel | 2020-08 | t60608327-084, t60608327-086, t60608327-089, t60608327-014, t60608327-017 | un seul module tournant autour d'un contrepoids (avant 2007-02) |
| nombre de modules habités (`camp_de_base.nombre_modules`) | 2 | sourcé | actuel | 2020-08 | t60608327-080, t60608327-084, t10655937-085 |  |
| diamètre d'un module, largeur de son plancher (`camp_de_base.module_diametre`) | ~ 8 m | sourcé | actuel | 2020-08 | t60608327-012, fs-995624-011 |  |
| longueur d'un module (`camp_de_base.module_longueur`) | 32 m | sourcé | actuel | 2020-08 | t60608327-015, fs-995624-014 |  |
| hauteur sous la voûte (`camp_de_base.module_hauteur`) | 4 m | sourcé | actuel | 2020-08 | t60608327-071 |  |
| surface au sol d'un module (`camp_de_base.module_surface`) | 256 m² | sourcé | actuel | 2020-08 | t60608327-016, fs-995624-015 |  |
| volume d'un module, selon l'auteur (`camp_de_base.module_volume`) | 400 m³ | sourcé | actuel | 2020-08 | t60608327-076, fs-995624-066 |  |
| volume du demi-cylindre décrit (`camp_de_base.module_volume_recalcule`) | 800 m³ | déduit | actuel |  |  |  |
| rayon de rotation du Camp de base, de l'axe au plancher (`camp_de_base.rayon`) | 250 m | sourcé | actuel | 2020-08 | t60608327-048, t10655937-051, fs-996947-004 | 50 m (2007-02) ; 500 m (2007-02) |
| distance entre les planchers des deux modules (`camp_de_base.distance_modules`) | 500 m | déduit | actuel |  |  |  |
| pesanteur au plancher du Camp de base (`camp_de_base.pesanteur`) | 0,5 g0 | sourcé | actuel | 2020-08 | t60608327-046, t10655937-049 |  |
| vitesse angulaire du Camp de base (`camp_de_base.vitesse_angulaire`) | 0,14 rad/s | sourcé | actuel | 2020-08 | t60608327-049 |  |
| fréquence de rotation du Camp de base (`camp_de_base.frequence_rotation`) | 1,33 tr/min | sourcé | actuel | 2020-08 | t60608327-050, cs-42682-006 |  |
| durée d'un tour du Camp de base (`camp_de_base.periode_rotation`) | 45 s | déduit | actuel |  |  |  |
| vitesse des modules (`camp_de_base.vitesse_tangentielle`) | 35 m/s | sourcé | actuel | 2020-08 | t60608327-052, fs-996947-008 |  |
| diamètre du moyeu central (`camp_de_base.moyeu_diametre`) | 8 m | déduit | actuel | 2020-08 | t60608327-087 |  |
| accès et circulation (`camp_de_base.acces`) | accostage au sas central du moyeu ; deux sas donnent sur les câbles, le long desquels on descend en tyrolienne, en pesanteur croissante, jusqu'au sas de chaque module | sourcé | actuel | 2020-08 | t60608327-020, t60608327-025, t60608327-026, t60608327-027, t60608327-092 |  |
| panneaux du Camp de base (`camp_de_base.panneaux`) | deux panneaux de part et d'autre de chaque module, une face miroir et une face photovoltaïque | sourcé | actuel | 2020-08 | t60608327-054, t60608327-056 |  |
| angle des panneaux (`camp_de_base.panneaux_angle`) | 45 ° | sourcé | envisage | 2020-08 | t60608327-062 |  |
| altitude du Camp de base (`camp_de_base.altitude`) | ≈ 500 km | sourcé | actuel | 2020-08 | t60608327-063, fs-995624-052 |  |
| durée d'un séjour (`camp_de_base.duree_sejour`) | ≈ 1 an | sourcé | actuel | 2020-08 | t60608327-005, t60608327-006, fs-4923218-018, fs-3362473-019 |  |
| épaisseur moyenne du sol cultivé (`camp_de_base.sol_epaisseur`) | 50 cm | sourcé | actuel | 2020-08 | t60608327-070, t10655937-074 |  |
| masse de sol d'un module (`camp_de_base.sol_masse`) | 13 t | sourcé | actuel | 2020-08 | t60608327-073 |  |
| biomasse d'un module à la mise en service (`camp_de_base.biomasse`) | 400 kg | sourcé | actuel | 2020-08 | t60608327-074 |  |
| masse d'air d'un module (`camp_de_base.air_masse`) | 500 kg | sourcé | actuel | 2020-08 | t60608327-078 |  |
| masse de structure par unité de surface (`camp_de_base.masse_surfacique`) | ≈ 20 kg/m² | sourcé | actuel | 2020-08 | t60608327-064 |  |
| masse d'un module (`camp_de_base.module_masse`) | 35 t | sourcé | actuel | 2020-08 | t60608327-079 |  |
| masse du moyeu central (`camp_de_base.moyeu_masse`) | ≈ 40 t | sourcé | actuel | 2020-08 | t60608327-081 |  |
| masse totale du Camp de base (`camp_de_base.masse`) | 110 t | sourcé | actuel | 2020-08 | t60608327-082 |  |
| température à bord du Camp de base (`camp_de_base.temperature`) | 20 °C | sourcé | actuel | 2007-03 | fs-998945-003 |  |
| pression à bord du Camp de base (`camp_de_base.pression`) | 1 atm | sourcé | actuel | 2007-03 | fs-998945-004 |  |

## Mission, trajectoire et phases du voyage

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| stratégie de voyage (`trajet.strategie`) | stratégie longue (S II) : lente, multigénérationnelle, sans retour | sourcé | actuel | 2025-06 | t73105002-001, fs-4542364-012, sn-arche-interstellaire-article-049, t8565524-005 |  |
| système de destination du profil de vol (`trajet.destination`) | Epsilon Eridani | sourcé | actuel | 2019-07 | t56998013-001, t49830828-019, fs-5166290-003, sn-trajet-de-l-arche-001 |  |
| distance à parcourir (`trajet.distance`) — vers Epsilon Eridani | ~ 10,5 al | sourcé | actuel | 2019-07 | t56998013-001, fs-4477172-042, sn-trajet-de-l-arche-039, t16747939-006 | 100 al (2005-07) ; 10 à 100 al (2005-11) ; 10 al (2006-02) ; 10,3 al (2010-09) |
| portée maximale d'un trajet (`trajet.distance_max`) | ≈ 10 al | sourcé | actuel | 2019-02 | t55774363-013, t37816159-005, t27802089-003 | 50 al (2006-02) ; 20 al (2006-05) ; 25 al (2011-10) ; 10 à 15 al (2012-06) |
| durée totale du voyage (`trajet.duree`) | 1720 an | déduit | actuel | 2026-05 | t74653641-040, t74653641-052, t74653641-063, t74653641-068, t56998013-013 | 2000 an (2005-07) ; 2000 à 3000 an (2005-11) ; 1000 an (2006-02) ; 740 an (2007-01) ; 752 an (2008-11) ; 600 an (2011-11) |
| durée qu'un trajet ne devrait pas dépasser (`trajet.duree_max`) | ≈ 1000 à 2000 an | sourcé | actuel | 2019-02 | t55774363-012, sn-blog-question-denergie-026, yt-cZlJAk8DUvQ-015 |  |
| nombre de générations du voyage (`trajet.generations`) | 63 | déduit | actuel | 2026-05 | t74552079-009, t74653641-068 | 25 (2013-04) |
| nombre de phases du voyage (`trajet.nombre_phases`) | 4 | sourcé | actuel | 2017-05 | pdf-t43183187-01-123, t49828372-016, t56998013-016 | 2 demi-trajets symétriques, accélération puis freinage (2005-07) ; 3 (2006-02) |
| vitesse de pointe (`trajet.vitesse_pointe`) | ~ 3000 km/s | sourcé | actuel | 2026-05 | t74653641-065, t74556255-042, t74556255-002, t73867083-013, t56995817-001 | 0,1 c (2005-07) ; 3000 km/s (2005-09) ; 4300 km/s (2005-09) ; 4000 km/s (2006-02) ; 4500 km/s (2006-02) |
| vitesse moyenne du voyage (`trajet.vitesse_moyenne`) | 1830 km/s | déduit | actuel | 2026-05 | t56998013-001, t74653641-068 | 4187 km/s (2008-11) |
| durée totale de fonctionnement des moteurs (`trajet.duree_propulsee`) | 1300 an | déduit | actuel | 2026-05 | t74653641-040, t74653641-052, t74653641-068 | 600 an (2005-09) ; 670 an (2006-02) ; 67 an (2007-02) ; 100 an (2008-11) |
| énergie fournie par les moteurs pour le voyage (`trajet.energie`) | ~ 4e+26 J | sourcé | actuel | 2025-11 | t73867083-014, t56810649-001 | 7,2e+27 J (2011-06) ; 1e+26 J (2016-10) |
| énergie cinétique à fournir puis à reprendre, par kilogramme de masse utile (`trajet.energie_utile_par_kg`) — par kilogramme de masse utile | ~ 10000000000000 J | sourcé | actuel | 2020-05 | sn-blog-question-denergie-030, yt-cZlJAk8DUvQ-020 | 20000000000000 J (2012-07) |
| rendement propulsif global (`trajet.rendement_propulsif`) | ~ 0,44 | sourcé | actuel | 2015-09 | pdf-t43183187-01-051 |  |
| part de la vitesse de pointe atteinte à la fin de A1 (r) (`trajet.rapport_vitesse_a1`) | 0,46 | déduit | actuel | 2026-05 | t74653641-049, t74653641-062, pdf-t43183187-01-047 |  |
| facteur de Lorentz à la vitesse de pointe (`trajet.facteur_lorentz`) | 1,00005 | déduit | actuel | 2021-06 | t63208488-001, t63208488-002 | 1,00011 (2012-07) |
| possibilité de demi-tour (`trajet.demi_tour`) | seulement pendant l'accélération ; ensuite le voyage est sans retour | sourcé | actuel | 2016-02 | t44710151-005, t17394546-001, fs-3338405-006 |  |
| courbe du voyage : année, vitesse (km/s), distance au Soleil (al), masse (Gt) (`trajet.courbe`) — vers Epsilon Eridani | [0, 0, 0, 400], [100, 204, 0.03, 316], [200, 471, 0.14, 232], [300, 859, 0.36, 149], [380, 1380, 0.65, 81], [400, 1492, 0.75, 75], [500, 2050, 1.34, 55], [600, 2609, 2.12, 43], [670, 3000, 2.77, 37], [800, 3000, 4.07, 37], [900, 3000, 5.07, 37], [1000, 3000, 6.07, 37], [1090, 3000, 6.97, 37], [1200, 2594, 8.0, 34], [1300, 2192, 8.8, 32], [1400, 1754, 9.46, 29], [1500, 1271, 9.97, 26], [1600, 735, 10.3, 23], [1700, 131, 10.45, 21], [1720, 0, 10.45, 20] | déduit | actuel | 2026-05 | t74653641-040, t74653641-049, t74653641-062, t74653641-076 |  |
| jalons du voyage (`trajet.jalons`) — vers Epsilon Eridani | an 18 : 65 UA, ceinture de Kuiper, 34 km/s, an 24 : 115 UA, limite de l'héliosphère, 45 km/s, an 120 : 3000 UA, bord intérieur du nuage de Oort, 250 km/s, an 156 : un mois-lumière, 340 km/s, an 447 : une année-lumière, 1750 km/s, an 915 : mi-parcours, 3000 km/s, an 1399 : reste une année-lumière, 1760 km/s, an 1653 : reste 3000 UA, 420 km/s | déduit | actuel | 2026-05 | t74653641-040, t74653641-049, t74653641-062, t74653641-076 |  |
| ce qu'est le Départ (`depart.definition`) | allumage des moteurs à pleine puissance | sourcé | actuel | 2024-01 | t70023496-008, fs-4537698-002, t34794622-002 |  |
| temps à attendre avant qu'une arche puisse partir (`depart.delai`) — à partir de l'époque de l'auteur | ≈ 500 à 1000 an | sourcé | actuel | 2013-03 | t33497792-002, fs-3934122-015, fs-4094395-001, sp-c194368-007, fs-1790287-014 |  |
| génération qui prend le départ (`depart.generations`) | ≈ 10 | sourcé | actuel | 2021-06 | t63147938-004 |  |
| lieu du Départ (`depart.lieu`) | au-dessus de l'astéroïde troyen qui a servi de chantier, à la distance de Jupiter | sourcé | actuel | 2025-02 | t72340518-013, t72340518-014, t63147938-004, t63147938-005 | 1 UA (2009-02) |
| vitesse de libération du Système solaire (`depart.vitesse_liberation`) — depuis la distance de Jupiter à l'aphélie, 5,46 UA | ~ 18 km/s | sourcé | actuel | 2015-03 | fs-5166290-007 |  |
| durée totale de l'accélération (`acceleration.duree`) — phases A1 et A2 | 670 an | déduit | actuel | 2026-05 | t74653641-040, t74653641-052 | 950 an (2005-07) ; 20 à 30 an (2006-06) ; 30 à 40 an (2007-01) ; 57 an (2008-03) |
| distance parcourue pendant l'accélération (`acceleration.distance`) — phases A1 et A2 | 2,75 al | déduit | actuel | 2026-05 | t74653641-041, t74653641-053 | 0,5 al (2007-01) ; 0,55 al (2008-03) ; 0,41 al (2008-11) |
| durée de la phase A1 (`acceleration.duree_a1`) — phase A1 | ~ 380 an | sourcé | actuel | 2026-05 | t74653641-040, t74556255-018, t56998013-021, t49828372-019, pdf-t43183187-01-130 |  |
| distance parcourue pendant la phase A1 (`acceleration.distance_a1`) — phase A1 | ~ 0,65 al | sourcé | actuel | 2026-05 | t74653641-041, t74556255-019, t56998013-022, t49828372-020, pdf-t43183187-01-134 |  |
| vitesse à la fin de la phase A1 (`acceleration.vitesse_fin_a1`) — fin de la phase A1 | ~ 1380 km/s | sourcé | actuel | 2026-05 | t74653641-049, t74556255-034, t56998013-028, fs-5731383-026, pdf-t43183187-01-151 |  |
| loi du mouvement pendant A1 (et A3) (`acceleration.loi_a1`) — vitesse d'éjection u et débit q constants, m masse au début de la phase | a = u q / (m - q t) ; v = u ln(m / (m - q t)) ; x = u t [1 + ln(m/(m - q t))] - (u m / q) ln(m/(m - q t)) | sourcé | actuel | 2012-06 | sn-trajet-de-l-arche-093, sn-trajet-de-l-arche-094, sn-trajet-de-l-arche-095, fs-1587618-001, t14290966-004 |  |
| accélération au départ (`acceleration.acceleration_depart`) — début de la phase A1, 400 Gt | ~ 1,8 km/s/an | sourcé | actuel | 2026-05 | t74653641-046, t74556255-033, t49828372-011, pdf-t43183187-01-148 | 0,0001 g0 (2005-07) ; 7 mm/s² (2006-06) ; 0,5 mm/s² (2008-01) ; 1,59 mm/s² (2008-03) ; 2,15 mm/s² (2008-11) ; 1,8 mm/s² (2012-08) |
| accélération à la fin de A1, inscrite sur le schéma (`acceleration.acceleration_fin_a1`) — fin de la phase A1 | ~ 2,3 km/s/an | sourcé | actuel | 2026-05 | t74653641-047, t74556255-033, t49828372-024, pdf-t43183187-01-148 |  |
| accélération à la fin de A1, recalculée (`acceleration.acceleration_fin_a1_recalculee`) — fin de la phase A1, 81 Gt | 8,9 km/s/an | déduit | actuel | 2026-05 | t74653641-039, t74653641-049 | 2,91 mm/s² (2008-11) ; 4 mm/s² (2013-09) |
| durée de la phase A2 (`acceleration.duree_a2`) — phase A2 | ~ 290 an | sourcé | actuel | 2026-05 | t74653641-052, t74556255-023, t56998013-031, t49828372-028, pdf-t43183187-01-131 |  |
| distance parcourue pendant la phase A2 (`acceleration.distance_a2`) — phase A2 | ~ 2,1 al | sourcé | actuel | 2026-05 | t74653641-053, t74556255-024, t56998013-032, t49828372-029, pdf-t43183187-01-135 |  |
| accélération pendant la phase A2 (`acceleration.acceleration_a2`) — phase A2, constante | ~ 5,7 km/s/an | sourcé | actuel | 2026-05 | t74653641-060, t74556255-038, t56998013-037, pdf-t43183187-01-149 |  |
| part de l'énergie dépensée en A1 (`acceleration.part_energie_a1`) — phase A1 | ~ 29 % | sourcé | actuel | 2026-05 | t74653641-038, t74556255-016, pdf-t43183187-01-124 |  |
| part de l'énergie dépensée en A2 (`acceleration.part_energie_a2`) — phase A2 | ~ 22 % | sourcé | actuel | 2026-05 | t74653641-050, t74556255-021, pdf-t43183187-01-125 |  |
| vitesse de l'arche à 3000 UA du Soleil (`acceleration.passage_3000_ua`) | 250 km/s | déduit | actuel | 2026-05 | t74653641-046, t17527282-003 | 10 à 15 km/s (2005-11) ; 210 km/s (2006-02) ; 420 km/s (2007-02) |
| durée du vol libre (`vol_libre.duree`) — phase B | ~ 420 an | sourcé | actuel | 2026-05 | t74653641-063, t74556255-040, t56998013-039, t49828372-035, pdf-t43183187-01-132 | 330 an (2006-02) ; 667 an (2007-02) ; 653 an (2008-11) |
| distance parcourue en vol libre, inscrite sur le schéma (`vol_libre.distance`) — phase B | ~ 4 al | sourcé | actuel | 2026-05 | t74653641-064, t74556255-041, t56998013-040, t49828372-036, pdf-t43183187-01-136 | 5 al (2006-02) ; 9,8 al (2008-11) |
| distance parcourue en vol libre, recalculée (`vol_libre.distance_recalculee`) — phase B | 4,2 al | déduit | actuel | 2026-05 | t74653641-063, t74653641-065 |  |
| part du vol libre dans la durée du voyage (`vol_libre.part_du_trajet`) | 24 % | déduit | actuel | 2026-05 | t74653641-063, t41167732-001 | 90 % (2007-04) |
| usage des moteurs en vol libre (`vol_libre.corrections`) — phase B | éteints, avec de petites poussées de correction de trajectoire | sourcé | actuel | 2017-05 | t49830828-020, fs-5731383-012 |  |
| année où commence le freinage (`freinage.debut`) — comptée depuis l'allumage des moteurs | 1090 an | déduit | actuel | 2026-05 | t74653641-040, t74653641-052, t74653641-063, pdf-t43183187-01-055 |  |
| distance au Soleil au début du freinage (`freinage.distance_debut`) | 6,95 al | déduit | actuel | 2026-05 | t74653641-041, t74653641-053, t74653641-063 | 10,2 al (2012-01) |
| durée du freinage (`freinage.duree`) — phase A3 | ~ 630 an | sourcé | actuel | 2026-11 | t75519231-004, t74653641-068, t74556255-006, t49828372-040, pdf-t43183187-01-133 | 20 à 30 an (2006-06) ; 34 an (2007-02) ; 42 an (2008-11) |
| distance parcourue pendant le freinage (`freinage.distance`) — phase A3 | ~ 3,5 al | sourcé | actuel | 2026-05 | t74653641-069, t74556255-028, t56998013-045, t49828372-041, pdf-t43183187-01-137 | 10000 UA (2006-06) ; 0,3 al (2008-11) |
| accélération au début du freinage (`freinage.acceleration_debut`) — début de la phase A3 | ~ -3,5 km/s/an | sourcé | actuel | 2026-05 | t74653641-074, t74556255-046, t49828372-045, pdf-t43183187-01-150 | 2,9 mm/s² (2012-01) |
| accélération à la fin du freinage (`freinage.acceleration_fin`) — dernier instant de la phase A3, 20 Gt | ~ -6,6 km/s/an | sourcé | actuel | 2026-05 | t74653641-075, t74556255-046, fs-5731383-009, t49828372-013, pdf-t43183187-01-150 | 4,47 mm/s² (2008-11) ; 3,9 mm/s² (2012-01) ; 9 mm/s² (2014-11) |
| part de l'énergie dépensée au freinage (`freinage.part_energie`) — phase A3 | ~ 49 % | sourcé | actuel | 2026-05 | t74653641-066, t74556255-026, pdf-t43183187-01-126 |  |
| énergie nécessaire au freinage (`freinage.energie`) — phase A3 | ~ 2e+26 J | sourcé | actuel | 2026-05 | t74653641-034 |  |
| moyen de freiner (`freinage.moyen`) — phase A3 | les moteurs seuls, corolle passée de la poupe à la proue ; l'arche ne se retourne pas | sourcé | actuel | 2026-05 | t74653641-078, t49830828-004, fs-4477172-066, t17418530-004 | retournement du vaisseau entier (2005-11) ; sans retournement (2006-02) |
| distance à parcourir vers Proxima (`proxima.distance`) — voyage vers Proxima | 4,25 al | sourcé | actuel | 2019-07 | t56998013-011 |  |
| choix d'une phase moteurs éteints vers Proxima (`proxima.choix_vol_libre`) — voyage vers Proxima | quatre phases, comme vers Epsilon Eridani ; la durée du vol libre est celle qui rend le voyage le plus court | extrapolé | actuel | 2027-01 | t56998013-014, pdf-t43183187-01-022 |  |
| rapport des vitesses entre le voyage vers Proxima et le profil de référence (k) (`proxima.echelle`) — voyage vers Proxima | 0,68 | déduit | actuel | 2027-01 | t56998013-011, t74653641-041, t74653641-053, t74653641-069 |  |
| durée totale du voyage vers Proxima (`proxima.duree`) — voyage vers Proxima | 937 an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| nombre de générations du voyage vers Proxima (`proxima.generations`) — voyage vers Proxima | 34 | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| vitesse de pointe vers Proxima (`proxima.vitesse_pointe`) — voyage vers Proxima | 2040 km/s | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| vitesse moyenne vers Proxima (`proxima.vitesse_moyenne`) — voyage vers Proxima | 1360 km/s | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| puissance des moteurs vers Proxima (`proxima.puissance`) — voyage vers Proxima, phases A1, A2 et A3 | 10 PW | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| durée de fonctionnement des moteurs vers Proxima (`proxima.duree_propulsee`) — voyage vers Proxima | 601 an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| énergie fournie par les moteurs vers Proxima (`proxima.energie`) — voyage vers Proxima | 1,9e+26 J | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| masse au départ vers Proxima (`proxima.masse_depart`) — voyage vers Proxima, au départ | 400 Gt | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| masse de glace au départ vers Proxima (`proxima.masse_glace_depart`) — voyage vers Proxima, au départ | 380 Gt | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| durée de la phase A1 vers Proxima (`proxima.duree_a1`) — voyage vers Proxima, phase A1 | 176 an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| distance parcourue en A1 vers Proxima (`proxima.distance_a1`) — voyage vers Proxima, phase A1 | 0,204 al | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| vitesse à la fin de A1 vers Proxima (`proxima.vitesse_fin_a1`) — voyage vers Proxima, fin de la phase A1 | 938 km/s | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| masse à la fin de A1 vers Proxima (`proxima.masse_fin_a1`) — voyage vers Proxima, fin de la phase A1 | 81,4 Gt | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| vitesse d'éjection en A1 vers Proxima (`proxima.ejection_a1`) — voyage vers Proxima, phase A1 | 590 km/s | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| débit éjecté en A1 vers Proxima (`proxima.debit_a1`) — voyage vers Proxima, phase A1 | 57,5 t/s | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| poussée en A1 vers Proxima (`proxima.poussee_a1`) — voyage vers Proxima, phase A1, constante | 3,46 Mtf | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| accélération au départ vers Proxima (`proxima.acceleration_depart`) — voyage vers Proxima, début de la phase A1 | 2,68 km/s/an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| accélération à la fin de A1 vers Proxima (`proxima.acceleration_fin_a1`) — voyage vers Proxima, fin de la phase A1 | 13,1 km/s/an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| durée de la phase A2 vers Proxima (`proxima.duree_a2`) — voyage vers Proxima, phase A2 | 134 an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| distance parcourue en A2 vers Proxima (`proxima.distance_a2`) — voyage vers Proxima, phase A2 | 0,66 al | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| accélération en A2 vers Proxima (`proxima.acceleration_a2`) — voyage vers Proxima, phase A2, constante | 8,3 km/s/an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| durée totale de l'accélération vers Proxima (`proxima.duree_acceleration`) — voyage vers Proxima, phases A1 et A2 | 310 an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| durée du vol libre vers Proxima (`proxima.duree_b`) — voyage vers Proxima, phase B | 336 an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| distance parcourue en vol libre vers Proxima (`proxima.distance_b`) — voyage vers Proxima, phase B | 2,285 al | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| masse en vol libre et au début du freinage vers Proxima (`proxima.masse_freinage`) — voyage vers Proxima, phase B et début de A3 | 37,4 Gt | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| année où commence le freinage vers Proxima (`proxima.debut_freinage`) — voyage vers Proxima, comptée depuis l'allumage des moteurs | 646 an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| durée du freinage vers Proxima (`proxima.duree_a3`) — voyage vers Proxima, phase A3 | 291 an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| distance parcourue pendant le freinage vers Proxima (`proxima.distance_a3`) — voyage vers Proxima, phase A3 | 1,1 al | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| vitesse d'éjection au freinage vers Proxima (`proxima.ejection_a3`) — voyage vers Proxima, phase A3 | 3264 km/s | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| débit éjecté au freinage vers Proxima (`proxima.debit_a3`) — voyage vers Proxima, phase A3 | 1,88 t/s | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| poussée au freinage vers Proxima (`proxima.poussee_a3`) — voyage vers Proxima, phase A3, constante | 0,625 Mtf | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| accélération au début du freinage vers Proxima (`proxima.acceleration_debut_a3`) — voyage vers Proxima, début de la phase A3 | -5,2 km/s/an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| accélération à la fin du freinage vers Proxima (`proxima.acceleration_fin_a3`) — voyage vers Proxima, fin de la phase A3 | -9,7 km/s/an | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| masse à l'arrivée vers Proxima (`proxima.masse_finale`) — voyage vers Proxima, fin de la phase A3 | 20 Gt | déduit | actuel | 2027-01 | t56998013-011, t74653641-041 |  |
| courbe du voyage vers Proxima : année, vitesse (km/s), distance au Soleil (al), masse (Gt) (`proxima.courbe`) — voyage vers Proxima | [0, 0, 0, 400], [100, 358, 0.05, 218], [176, 938, 0.2, 81], [200, 1144, 0.29, 67], [300, 1972, 0.81, 39], [310, 2040, 0.88, 37], [400, 2040, 1.49, 37], [500, 2040, 2.17, 37], [600, 2040, 2.85, 37], [646, 2040, 3.16, 37], [700, 1734, 3.5, 34], [800, 1110, 3.98, 28], [900, 338, 4.23, 22], [937, 0, 4.25, 20] | déduit | actuel | 2027-01 | t56998013-011, t74653641-040, t74653641-049 |  |
| jalons du voyage vers Proxima (`proxima.jalons`) — voyage vers Proxima | an 15 : 65 UA, ceinture de Kuiper, 42 km/s, an 20 : 115 UA, limite de l'héliosphère, 56 km/s, an 95 : 3000 UA, bord intérieur du nuage de Oort, 330 km/s, an 122 : un mois-lumière, 475 km/s, an 328 : une année-lumière, 2040 km/s, an 493 : mi-parcours, moteurs éteints, 2040 km/s, an 659 : reste une année-lumière, 1960 km/s, an 881 : reste 3000 UA, 500 km/s | déduit | actuel | 2027-01 | t56998013-011, t74653641-040, t56840491-001 |  |
| rapport des vitesses au profil de référence, sans vol libre (`proxima_continu.echelle`) — voyage vers Proxima, variante sans vol libre | 0,879 | déduit | envisage | 2027-01 | t56998013-011, t74653641-041 |  |
| durée du voyage vers Proxima, moteurs toujours allumés (`proxima_continu.duree`) — voyage vers Proxima, variante sans vol libre | 1005 an | déduit | envisage | 2027-01 | t56998013-011, t74653641-041 |  |
| vitesse de pointe vers Proxima, moteurs toujours allumés (`proxima_continu.vitesse_pointe`) — voyage vers Proxima, variante sans vol libre | 2640 km/s | déduit | envisage | 2027-01 | t56998013-011, t74653641-041 |  |
| énergie vers Proxima, moteurs toujours allumés (`proxima_continu.energie`) — voyage vers Proxima, variante sans vol libre | 3,2e+26 J | déduit | envisage | 2027-01 | t56998013-011, t74653641-041 |  |
| d'où l'application montre le ciel (`ciel.point_de_vue`) — les deux voyages | du dehors : caméra libre autour de l'arche, navette ou télescopes de la proue ; jamais depuis le sol | extrapolé | actuel | 2027-01 | t75582952-004, t17424164-026 |  |
| étoiles du calcul : nom, ascension droite (°), déclinaison (°), distance au Soleil (al), magnitude visuelle absolue (`ciel.etoiles`) — coordonnées équatoriales J2000 | ['Soleil', 0, 0, 0, 4.83], ['Epsilon Eridani', 53.23, -9.46, 10.5, 6.19], ['Proxima du Centaure', 217.43, -62.68, 4.25, 15.56], ['Alpha du Centaure A et B', 219.9, -60.83, 4.34, 4.11], ['Sirius', 101.29, -16.72, 8.6, 1.43], ['Canopus', 95.99, -52.7, 310, -5.63] | déduit | actuel | 2027-01 |  |  |
| déplacement apparent maximal des étoiles, dû à la vitesse (`ciel.aberration_max`) — à 3000 km/s | 0,57 ° | déduit | actuel | 2027-01 |  |  |
| décalage relatif maximal des couleurs, dû à la vitesse (`ciel.doppler_max`) — à 3000 km/s | 1 % | déduit | actuel | 2027-01 |  |  |
| éclat apparent en route : année, distance au Soleil (al), magnitude du Soleil, d'Epsilon Eridani, de Sirius (`ciel.eri_eclats`) — vers Epsilon Eridani | [120, 0.05, -9.3, 3.7, -1.5], [380, 0.65, -3.7, 3.6, -1.6], [447, 1.0, -2.7, 3.5, -1.6], [535, 1.6, -1.7, 3.4, -1.7], [670, 2.8, -0.5, 3.1, -1.9], [915, 5.25, 0.9, 2.2, -2.1], [1090, 7.0, 1.5, 1.3, -2.1], [1200, 8.0, 1.8, 0.6, -2.0], [1300, 8.8, 2.0, -0.3, -1.9], [1430, 9.7, 2.2, -1.8, -1.8], [1500, 10.0, 2.3, -2.9, -1.7], [1600, 10.35, 2.3, -5.5, -1.7], [1700, 10.5, 2.4, -13.2, -1.7] | déduit | actuel | 2027-01 |  |  |
| année où le Soleil cesse d'être l'étoile la plus brillante (`ciel.eri_soleil_depasse`) — vers Epsilon Eridani | ~ 535 an | déduit | actuel | 2027-01 |  |  |
| année où Epsilon Eridani devient l'étoile la plus brillante (`ciel.eri_dominante`) — vers Epsilon Eridani | ~ 1430 an | déduit | actuel | 2027-01 |  |  |
| magnitude du Soleil vu d'Epsilon Eridani (`ciel.eri_soleil_arrivee`) — vers Epsilon Eridani | 2,4 | déduit | actuel | 2027-01 |  |  |
| diamètre apparent d'Epsilon Eridani, à 1 UA (`ciel.eri_diametre`) — vers Epsilon Eridani, à 1 UA de l'étoile | 0,39 ° | déduit | actuel | 2027-01 | sn-trajet-de-l-arche-066 |  |
| éclat apparent en route : année, distance au Soleil (al), magnitude du Soleil, de Proxima, d'Alpha du Centaure (A et B ensemble), de Sirius (`ciel.proxima_eclats`) — voyage vers Proxima | [95, 0.05, -9.3, 11.1, -0.3, -1.5], [176, 0.2, -6.2, 11.0, -0.4, -1.5], [310, 0.9, -3.0, 10.6, -0.8, -1.5], [449, 1.8, -1.4, 9.9, -1.4, -1.4], [493, 2.1, -1.1, 9.6, -1.7, -1.4], [600, 2.85, -0.5, 8.7, -2.6, -1.4], [646, 3.15, -0.2, 8.2, -3.1, -1.4], [700, 3.5, 0.0, 7.4, -3.8, -1.3], [768, 3.85, 0.2, 6.0, -4.9, -1.3], [800, 4.0, 0.3, 5.1, -5.5, -1.3], [893, 4.2, 0.4, 0.4, -6.9, -1.3], [929, 4.245, 0.4, -7.0, -7.1, -1.3] | déduit | actuel | 2027-01 |  |  |
| année où le Soleil cesse d'être l'étoile la plus brillante (`ciel.proxima_soleil_depasse`) — voyage vers Proxima | ~ 449 an | déduit | actuel | 2027-01 |  |  |
| année où Proxima devient visible à l'œil nu (`ciel.proxima_oeil_nu`) — voyage vers Proxima | ~ 768 an | déduit | actuel | 2027-01 |  |  |
| année où Proxima devient l'étoile la plus brillante (`ciel.proxima_dominante`) — voyage vers Proxima | ~ 929 an | déduit | actuel | 2027-01 |  |  |
| magnitude du Soleil vu de Proxima (`ciel.proxima_soleil_arrivee`) — voyage vers Proxima | 0,4 | déduit | actuel | 2027-01 |  |  |
| diamètre apparent de Proxima, à la distance de sa planète b (`ciel.proxima_diametre`) — voyage vers Proxima, à 0,0485 UA de l'étoile | 1,7 ° | déduit | actuel | 2027-01 |  |  |
| déplacement apparent des étoiles entre le départ et l'arrivée (`ciel.constellations`) — les deux voyages | vers Epsilon Eridani : Sirius 79°, Procyon 54°, Alpha du Centaure 52°, Altaïr 24°, Véga 14°, Capella 14°, Arcturus 5°, étoiles de la Grande Ourse 4 à 7°, Bételgeuse 0,7°, Rigel 0,3°, vers Proxima : Alpha du Centaure 58°, Sirius 27°, Procyon 19°, Altaïr 14°, Véga 8°, Arcturus 7°, étoiles de la Grande Ourse 2°, Bételgeuse 0,4°, Rigel 0,3° | déduit | actuel | 2027-01 |  |  |
| durée totale vers Proxima, selon l'auteur (`proxima_auteur.duree`) — voyage vers Proxima, règle de trois de l'auteur | ~ 980 an | sourcé | envisage | 2019-07 | t56998013-012 |  |
| vitesse de pointe vers Proxima, selon l'auteur (`proxima_auteur.vitesse_pointe`) — voyage vers Proxima, règle de trois de l'auteur | ~ 2200 km/s | sourcé | envisage | 2019-07 | t56998013-015 |  |
| durée de A1 vers Proxima, selon l'auteur (`proxima_auteur.duree_a1`) — voyage vers Proxima, règle de trois de l'auteur, phase A1 | ~ 380 an | sourcé | envisage | 2019-07 | t56998013-006 |  |
| distance de A1 vers Proxima, selon l'auteur (`proxima_auteur.distance_a1`) — voyage vers Proxima, règle de trois de l'auteur, phase A1 | ~ 0,65 al | sourcé | envisage | 2019-07 | t56998013-005 |  |
| durée de A2 vers Proxima, selon l'auteur (`proxima_auteur.duree_a2`) — voyage vers Proxima, règle de trois de l'auteur, phase A2 | ~ 150 an | sourcé | envisage | 2019-07 | t56998013-008 |  |
| distance de A2 vers Proxima, selon l'auteur (`proxima_auteur.distance_a2`) — voyage vers Proxima, règle de trois de l'auteur, phase A2 | ~ 1,1 al | sourcé | envisage | 2019-07 | t56998013-007 |  |
| durée du freinage vers Proxima, selon l'auteur (`proxima_auteur.duree_a3`) — voyage vers Proxima, règle de trois de l'auteur, phase A3 | ~ 450 an | sourcé | envisage | 2019-07 | t56998013-010 |  |
| distance du freinage vers Proxima, selon l'auteur (`proxima_auteur.distance_a3`) — voyage vers Proxima, règle de trois de l'auteur, phase A3 | ~ 2,5 al | sourcé | envisage | 2019-07 | t56998013-009 |  |

## Arrivée et installation

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| système visé par le premier voyage réel, selon l'auteur (`arrivee.premiere_cible`) | Proxima du Centaure | sourcé | envisage | 2024-01 | t70023496-010, t67018762-001, t67018762-004, t67014991-002, sn-blog-question-denergie-003 | Epsilon Eridani (2007-01) ; aucune planète-cible (2014-04) |
| étoiles proposées au choix en 2006, avec type et distance (`arrivee.cibles_citees`) | Epsilon Eridani, K2, 10,5 al, Alpha du Centaure A et B, G2 et K0, 4,39 al, Tau Ceti, G8, 11,9 al, Procyon A et B, F5 et naine blanche, 11,41 al | sourcé | ancien | 2006-07 | t8866344-002, t8866344-005, t8866344-007, t8866344-009 |  |
| ce que le système visé doit offrir à coup sûr (`arrivee.exigence_absolue`) | petits corps glacés riches en éléments volatils (H2O, CO, CO2, CH4, NH3), en faible pesanteur, avec du deutérium à extraire | sourcé | actuel | 2023-12 | t69809124-003, t56839105-004, t44368404-006, yt-H_biYLdBk20-090, sn-trajet-de-l-arche-017 | lumière et eau (2005-09) ; deutérium ou autre carburant de fusion, en plus de la proximité (2008-05) ; petits corps glacés pour l'entretien, plus du bore pour propulser les arches nouvelles (2012-06) |
| critères de choix de la cible, du plus fort au plus faible (`arrivee.ordre_criteres`) | distance, glaces et carburant de fusion, planète terraformable | sourcé | actuel | 2016-10 | t47347602-002, t47347602-004, t47347602-007, t60793835-007, t67014991-002 | proximité, type spectral sans éruptions, système planétaire praticable (2007-07) ; petits corps glacés, trajet d'un millénaire au plus, spectre proche du Soleil, planète terraformable (2012-06) |
| planète habitable tête nue à l'arrivée (`arrivee.planete_habitable`) | aucune, par hypothèse : l'arche n'en a pas besoin | sourcé | actuel | 2025-11 | t73867083-024, t70641876-001, t55767204-001, t17022773-002, fs-1188608-001 |  |
| distance en deçà de laquelle une planète habitable tête nue est jugée peu probable (`arrivee.distance_planete_habitable`) | ≈ 100 à 1000 al | sourcé | envisage | 2018-06 | t53443552-001, t34830456-010 | 100 al (2005-09) ; 20 al (2007-02) ; 1000 al (2013-06) |
| classement des planètes par l'auteur, selon ce qu'exige une vie en surface (`arrivee.classes_planetes`) | P0 : standards terrestres, air respirable, P1 : assistance respiratoire et scaphandre non étanche, P2a : scaphandre pressurisé, marche possible, type Mars ou Lune, P2b : scaphandre motorisé, type Vénus ou Titan, P3 : pesanteur non supportable, P3+ : planètes joviennes | sourcé | actuel | 2009-09 | t19927177-002, t19927177-003, t19927177-005, t19927177-006, t19927177-007 |  |
| pesanteur admise pour une vie en surface (`arrivee.critere_pesanteur`) | ~ 0,3 à 1,3 g0 | sourcé | actuel | 2020-05 | yt-H_biYLdBk20-060, yt-H_biYLdBk20-011, fs-5169701-023 | 0,5 à 2 g0 (2006-05) ; 0,5 à 1,3 g0 (2015-03) |
| dose annuelle admise en surface, en millisieverts (`arrivee.critere_dose`) | ≤ 100 | sourcé | actuel | 2015-03 | fs-5169701-024, sp-c50668-002, sp-c163974-006, t8866177-003 |  |
| pression atmosphérique admise en surface (`arrivee.critere_pression`) — 0,3 atm en oxygène pur ; 65 atm avec un mélange « extrêmement improbable » | 0,3 à 65 atm | sourcé | actuel | 2020-05 | yt-H_biYLdBk20-063, yt-H_biYLdBk20-064, fs-5169701-025 | 0,5 à 5 atm (2006-05) |
| pression partielle d'oxygène admise en surface (`arrivee.critere_oxygene`) | 0,17 à 0,5 bar | sourcé | actuel | 2023-12 | t69795671-001, t69795241-003, yt-H_biYLdBk20-065 | 0,1 à 0,5 atm (2006-05) ; 0,15 à 0,23 (2020-05) |
| température admise en surface (`arrivee.critere_temperature`) | -50 à 50 °C | sourcé | actuel | 2020-05 | yt-H_biYLdBk20-067, fs-5169701-027, t17404457-023, t8451138-011 |  |
| étendue d'un seul tenant où ces conditions doivent être réunies (`arrivee.critere_surface`) | au moins quelques centaines de km² | sourcé | actuel | 2020-05 | yt-H_biYLdBk20-059, fs-5169701-022, t17404457-018, t8866177-001 |  |
| conduite envers une planète qui porte déjà la vie (`arrivee.planete_vivante`) | pas de colonisation ; seules des missions scientifiques débarquent, avec protection planétaire | sourcé | actuel | 2026-11 | t75519231-001, t72948161-001, t69801797-005, t69540632-014, t69795241-001 | vivre au sein d'un écosystème double, indigène et terrestre (2005-08) ; cohabiter le mieux possible, en prenant son temps (2018-11) |
| ce que l'on sait de la cible avant de partir (`arrivee.reconnaissance`) | système déjà exploré par des sondes ; image nette de toutes ses planètes ; présence ou absence de vie connue | sourcé | actuel | 2024-01 | t70023496-011, t60280815-001, fs-5169701-001, t27277641-001, fs-358806-002 |  |
| rayon où les planètes d'intérêt seront recensées au premier départ (`arrivee.rayon_recensement`) | ≈ 5000 al | sourcé | envisage | 2025-11 | t73867083-025 | 50 al (2011-07) |
| pesanteur de surface de Proxima b, estimée par l'auteur (`arrivee.proxima_b_pesanteur`) — si la planète est rocheuse | 0,95 à 1,4 g0 | sourcé | envisage | 2020-05 | yt-H_biYLdBk20-010, yt-H_biYLdBk20-017 |  |
| durée du jour solaire sur Proxima b en résonance 3:2, recalculée (`arrivee.proxima_b_jour`) — en résonance 3:2 ; en résonance 1:1, une face reste toujours éclairée | 22,4 j | déduit | envisage | 2020-05 | yt-H_biYLdBk20-037, yt-H_biYLdBk20-038 |  |
| vitesse de l'arche à l'arrivée dans le système (`arrivee.vitesse`) — par rapport à l'étoile, avant la mise en orbite | 0 km/s | sourcé | actuel | 2014-05 | t38300570-015, t74653641-077 |  |
| aspect de l'arche au moment de l'arrivée (`arrivee.configuration`) | corolle et bouclier d'eau à la proue, du côté de l'étoile ; moteurs éteints ; poupe nue, bouclier de glace épuisé | déduit | actuel | 2026-05 | t74653641-078, t56998013-052 |  |
| vitesse de libération à 1 UA d'Epsilon Eridani (`arrivee.vitesse_liberation`) — Epsilon Eridani, 0,82 masse solaire | ~ 38 km/s | sourcé | actuel | 2007-02 | sp-ce166-003 |  |
| vitesse gardée pour l'orbite autour de l'étoile, à 1 UA (`arrivee.vitesse_orbite`) — Epsilon Eridani, orbite circulaire à 1 UA | ~ 30 km/s | sourcé | actuel | 2007-02 | sp-ce166-006 |  |
| freinage restant pour passer d'une chute libre à l'orbite, à 1 UA (`arrivee.mise_en_orbite`) — Epsilon Eridani | 11 km/s | déduit | actuel | 2007-02 | sp-ce166-003, sp-ce166-006 |  |
| durée de cette dernière manœuvre (`arrivee.mise_en_orbite_duree`) — moteurs à 10 PW, arche de 20 Gt | ≈ 1,7 an | déduit | actuel | 2026-05 | sp-ce166-006, t74653641-075 |  |
| freinage restant pour passer d'une chute libre à l'orbite, à la distance de Proxima b (`arrivee.proxima_mise_en_orbite`) — Proxima, orbite circulaire à 0,0485 UA | ≈ 20 km/s | déduit | envisage | 2027-01 | yt-H_biYLdBk20-028, sp-ce166-006 |  |
| durée de cette dernière manœuvre à Proxima (`arrivee.proxima_mise_en_orbite_duree`) — moteurs à 10 PW, arche de 20 Gt | ≈ 2,1 an | déduit | envisage | 2027-01 | yt-H_biYLdBk20-028 |  |
| où l'arche s'arrête (`arrivee.orbite`) | en chute libre, satellisée autour de l'étoile ou d'un corps du système : elle devient un nouveau petit corps | sourcé | actuel | 2026-11 | t75542539-010, sp-1329-016, t8864816-015, sp-ce166-006, t7642916-003 |  |
| l'arche peut-elle se poser sur une planète ? (`arrivee.pose_au_sol`) | non : elle ne garde sa forme qu'en chute libre dans le vide, et ne pourrait pas redécoller | sourcé | actuel | 2016-01 | t44369227-001, t44369227-002, sp-1329-002 |  |
| ce que devient l'arche à l'arrivée (`arrivee.role`) | habitat de référence et camp de base, habité en permanence ; ni abandonnée ni démontée | sourcé | actuel | 2016-10 | t47355576-004, t44369363-001, t37816159-018, t37816159-013, sp-ce55404-004 |  |
| source d'énergie de l'arche une fois arrivée (`arrivee.energie_sur_place`) | fusion, avec les noyaux tirés des petits corps, lumière de l'étoile, en complément ou à la place | sourcé | envisage | 2023-12 | t69809124-003, fs-4084655-015, fs-1189127-013, t7642916-003 |  |
| l'arche doit-elle garder sa corolle ? (`arrivee.sans_corolle`) | elle doit pouvoir fonctionner sans | sourcé | actuel | 2007-06 | sp-867-033 |  |
| ce que l'arche reprend sur place (`arrivee.ravitaillement`) | eau, carburant, toute autre matière première | sourcé | envisage | 2023-11 | t69540632-012, t37824752-006, t8531718-004 |  |
| devenir de l'arche mère (`arrivee.reste_ou_repart`) | elle reste au port et continue de produire des arches ; elle repart si le système est sans avenir | sourcé | actuel | 2014-05 | t38300570-025, t38300570-026, t38300570-027, t37824752-008 |  |
| qui débarque (`arrivee.debarquement_part`) — si le système a une planète praticable | une fraction des habitants ; la plupart remontent à bord après avoir posé le pied | sourcé | envisage | 2009-10 | sp-1329-008, sp-1329-010, sp-1329-012 | tout le monde, soit 50 000 personnes (2006-05) |
| temps pour que tous aient posé le pied sur la planète (`arrivee.debarquement_duree`) | ≈ 3 à 5 an | sourcé | envisage | 2009-10 | sp-1329-009 | 10 an (2006-05) |
| personnes débarquées par an, plan de 2006 (`arrivee.debarquement_rythme`) | ~ 5000 | sourcé | ancien | 2006-05 | t8516125-030 |  |
| part d'habitants prêts à quitter l'arche, à chaque génération (`arrivee.part_pionniers`) | ≈ 1 % | sourcé | actuel | 2006-05 | t8495099-002, t8495099-003 |  |
| façon de vivre entre l'arche et la planète (`arrivee.vie_au_sol`) | allers-retours orbitaux entre l'arche et une surface où l'on vit en milieu protégé | sourcé | envisage | 2018-06 | t53525291-074, sn-arche-interstellaire-article-432, sp-article-fr-379, t8516125-038 | vie définitive au sol, sans bulles de verre (2006-02) |
| première installation au sol (`arrivee.premiere_base`) | petites stations scientifiques, sur le modèle de l'Antarctique | sourcé | envisage | 2018-11 | t54885512-005, t47347045-002 |  |
| bâtiments des colons au début (`arrivee.ville_debut`) | préfabriqués, avec ateliers, machines-outils, bloc chirurgical et unité d'eau potable venus de l'arche | sourcé | envisage | 2006-05 | t8534926-011, t8534926-004, t8534926-006, t8534926-007 |  |
| membranes de l'installation sous abri (`arrivee.membrane_nombre`) — planète de type Mars ou Lune (P2a), ou P1 | au sol : transparente, solide, retient l'air, dans l'espace : réfléchissante, très légère, dévie la lumière | sourcé | envisage | 2009-04 | sp-c166566-009, sp-c166566-010, sp-c166566-008 | biosphère sous une très grande cloche, en 500 ans (2005-07) |
| surface de chaque membrane (`arrivee.membrane_surface`) | ≈ 1000 km² | sourcé | envisage | 2009-04 | sp-c166566-011 |  |
| temps pour établir l'installation sous membranes (`arrivee.membrane_duree`) — quelques dizaines de milliers de personnes | ≈ 100 an | sourcé | envisage | 2009-04 | sp-c166566-012, sp-c166566-013 |  |
| surface habitable installée au sol (`arrivee.installation_surface`) | quelques centaines de km² | sourcé | envisage | 2009-06 | sp-c194368-010, sp-c194368-009, sp-c166566-007 |  |
| place de la terraformation (`arrivee.terraformation_statut`) | programme optionnel, au-delà du millénaire | sourcé | envisage | 2026-11 | t75542539-008, t44368404-010, t37824752-014, t53443552-003 |  |
| délai avant les premières planètes terraformées, compté depuis le début de l'essaimage (`arrivee.terraformation_duree`) — toutes premières planètes habitables autrement qu'en scaphandre | ≈ 30000 an | sourcé | envisage | 2023-12 | t69809124-017, t69809124-009 | 500 an (2005-07) ; 100 à 10000 an (2014-04) |
| temps pour terraformer tout ce qui peut l'être dans la bulle (`arrivee.terraformation_totale`) | ≈ 1000000 an | sourcé | envisage | 2023-12 | t69809124-018 |  |
| planètes ainsi gagnées (`arrivee.terraformation_planetes`) | ≈ 1000 | sourcé | envisage | 2023-12 | t69809124-019 |  |
| temps pour produire l'oxygène d'une planète par photosynthèse, calcul de 2007 (`arrivee.terraformation_oxygene`) — 100 hPa d'oxygène, 1 % de la planète cultivé, hors expansion des écosystèmes | ~ 50 an | sourcé | ancien | 2007-12 | sp-c26703-013, sp-c26703-012, sp-c26703-003 |  |
| programme impératif à l'arrivée (`arrivee.programme`) | produire des arches en série à partir des petits corps glacés | sourcé | actuel | 2025-11 | t73867083-002, t44368404-007, t44368404-002, yt-H_biYLdBk20-091, t47347835-007 |  |
| temps pour qu'une arche en produise une autre, sur place (`arrivee.temps_generation`) | ≈ 500 an | sourcé | actuel | 2026-04 | t74552079-005, t73867083-005, t73867083-004 | 300 an (2014-07) ; 1500 an (2018-01) ; 2000 an (2021-08) ; 1000 an (2023-12) |
| délai entre l'arrivée et le départ d'une nouvelle arche, calendrier de 2014 (`arrivee.depart_fille`) | 300 an | sourcé | ancien | 2014-05 | t38300570-024, t38300570-021, t38300570-019 |  |
| nombre d'arches dans un système après une durée t (`arrivee.loi_effectif`) | N(t) = 2^(t/τ), τ étant le temps de génération | sourcé | actuel | 2025-11 | t73867083-006 |  |
| temps pour qu'une arche en donne dix (`arrivee.essaim_production`) | ~ 1660 an | sourcé | actuel | 2026-04 | t74552079-006 |  |
| petit corps pris en exemple pour construire des arches (`arrivee.corps_glace_diametre`) | ~ 100 km | sourcé | actuel | 2020-05 | yt-H_biYLdBk20-093 |  |
| nombre d'arches que ce petit corps permet de construire (`arrivee.arches_par_corps`) | ≈ 1000 | sourcé | actuel | 2020-05 | yt-H_biYLdBk20-094, yt-H_biYLdBk20-092 |  |
| glace disponible par arche dans cet exemple (`arrivee.glace_par_arche`) | 524 Gt | déduit | actuel | 2020-05 | yt-H_biYLdBk20-093, yt-H_biYLdBk20-094 |  |
| part des arches filles qui restent sur place (`arrivee.part_sedentaire`) | la majorité ; leur moteur dépend du carburant trouvé | sourcé | envisage | 2023-12 | t69809124-005, t47347835-010, t47347835-009, t53563456-009 |  |
| nombre d'arches qu'un système peut abriter (`arrivee.arches_par_systeme`) | plusieurs millions, selon les petits corps | sourcé | envisage | 2020-09 | t60627644-005 | 100 à 1000000 (2014-07) |
| vitesse d'avance du front de colonisation (`arrivee.vitesse_front`) | ≈ 0,01 c | sourcé | envisage | 2023-12 | t69809124-011, t38976009-010 | 0,005 c (2018-06) |
| étendue d'une nation d'arches (`arrivee.bulle_diametre`) | ≤ 100 al | sourcé | envisage | 2023-12 | t69809124-013, t63895904-007 | rayon de 100 al (2018-06) |
| nombre d'étoiles dans cette bulle (`arrivee.bulle_etoiles`) | ≈ 2000 | sourcé | envisage | 2023-12 | t69809124-014 |  |
| nombre d'arches d'une nation au stade ultime (`arrivee.arches_par_nation`) | ≈ 1000000 | sourcé | envisage | 2023-12 | t69809124-021, t52104851-007, t53563456-013 | 100 (2013-06) ; 10000 (2013-06) ; 130000 (2021-08) |
| temps de cet essaimage (`arrivee.duree_essaimage`) | ≈ 30000 an | sourcé | envisage | 2023-12 | t69809124-009, t52104851-005 | 6000 an (2014-07) ; 20000 an (2018-06) |
| distance entre deux arches d'un « filament » (`arrivee.filament_espacement`) | 1 UA | sourcé | envisage | 2024-01 | t70018261-002 |  |
| arches nécessaires par année-lumière de filament (`arrivee.filament_densite`) | ~ 60000 | sourcé | envisage | 2024-01 | t70018261-004 |  |
| arches nécessaires pour traverser la Galaxie (`arrivee.filament_galaxie`) | ~ 6000000000 | sourcé | envisage | 2024-01 | t70018261-005 |  |

## Variantes étudiées

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| principe de la version à voile (`voile_solaire.principe`) | une grande voile aluminisée, centrée sur l'axe de l'arche, reçoit la poussée de la lumière ; l'arche n'emporte que le carburant du freinage | sourcé | ancien | 2025-06 | t73105957-001, fs-895534-003, t7640805-063, t7640805-064, sp-ce224-001 |  |
| diamètre de la voile dessinée (`voile_solaire.diametre`) | 400 km | sourcé | ancien | 2012-08 | cs-6922-002, fs-502603-002, t7640805-066, fs-895534-005 |  |
| surface de la voile dessinée (`voile_solaire.surface`) | ~ 125000 km² | sourcé | ancien | 2006-12 | t7640805-067, fs-895534-006 | 500000 km² (2006-02) |
| masse surfacique de la voile dessinée (`voile_solaire.masse_surfacique`) | ≤ 0,0002 kg/m² | sourcé | ancien | 2006-12 | t7640805-065, fs-895534-004, fs-502603-004 |  |
| masse de la voile dessinée (`voile_solaire.masse`) | ~ 25000 t | sourcé | ancien | 2006-12 | t7640805-068, fs-895534-007 | 0,1 Mt (2006-02) |
| poussée de la voile éclairée par le Soleil, au niveau de l'orbite terrestre (`voile_solaire.poussee`) | ~ 1,3 MN | sourcé | ancien | 2006-12 | t7640805-070, fs-895534-010, fs-505778-001 |  |
| forme de la voile dessinée (`voile_solaire.forme`) | objet de révolution sur l'axe de l'arche, en cône ou coupelle à gradins fait d'anneaux concentriques ; trou central ; jours en croissant entre les anneaux intérieurs, de plus en plus minces vers l'extérieur, où les anneaux sont jointifs ; l'arche est devant le trou central, corps vers la voile, corolle à l'opposé | sourcé | ancien | 2012-08 | sn-arche-interstellaire-article-160, sn-arche-interstellaire-article-162, fs-895534-019, t7640805-149, t7640805-153 |  |
| nombre d'anneaux de la voile dessinée (`voile_solaire.nombre_anneaux`) | ~ 19 | déduit | ancien | 2012-08 | t7640805-149, t7640805-151 |  |
| profondeur de la voile dessinée, du trou central au bord (`voile_solaire.profondeur`) | ≈ 160 km | déduit | ancien | 2012-08 | t7640805-149, fs-502603-008 |  |
| diamètre de voile qui donnerait 1 mm/s² à l'arche actuelle au niveau de l'orbite terrestre (`voile_solaire.diametre_1_mm_s2`) | ~ 52000 km | déduit | ancien | 2025-06 | t73105957-006, t73105957-005, t73105957-003 |  |
| surface de voile tendue entre les pétales de la corolle et sur le disque central (`voile_corolle.surface`) | ~ 500 km² | sourcé | ancien | 2006-02 | cs-6844-002, cs-6694-004 |  |
| poussée de la voile tendue sur la corolle (`voile_corolle.poussee`) | ≈ 5000 N | sourcé | ancien | 2006-02 | cs-6844-005 |  |
| vaisseau à voile sans moteur : surface de voile optimale pour 1 kg de charge utile (`voilier_solaire.surface_par_kg`) — simulation d'août 2006, voile de 0,1 g/m², départ à 1 UA | 300000 m² | sourcé | ancien | 2007-02 | t9168161-029, sp-ce232-016 |  |
| vaisseau à voile sans moteur : vitesse finale (`voilier_solaire.vitesse`) | 115 km/s | sourcé | ancien | 2007-02 | t9168161-018, sp-ce232-018 | 2000 km/s (2006-08) |
| vaisseau à voile sans moteur : distance parcourue en 1000 ans (`voilier_solaire.distance_1000_ans`) | ≤ 0,38 al | sourcé | ancien | 2007-02 | sp-ce232-017, t9168161-031 | 4 al (2006-08) |
| vaisseau à voile sans moteur : accélération maximale, au départ (`voilier_solaire.acceleration_max`) | 0,0044 g0 | sourcé | ancien | 2006-08 | t9168161-035 |  |
| vaisseau à voile sans moteur : durée du freinage près de l'étoile (`voilier_solaire.duree_freinage`) — de 50 à 0,97 UA d'une étoile comme le Soleil | 780 j | sourcé | ancien | 2006-08 | t9168161-032, t9168161-033, t9168161-034 |  |
| principe de la voile photonique (`voile_laser.principe`) | un laser posté dans le Système solaire éclaire la voile pendant l'accélération ; l'arche n'emporte que le carburant du freinage | sourcé | ancien | 2025-06 | t73105957-008, fs-4109835-001, fs-4109835-009, fs-895534-014, fs-895534-015 |  |
| emplacement du laser (`voile_laser.emplacement`) | un corps moyen du Système solaire, par exemple la Lune ; à un pôle, ou trois sources réparties sur la circonférence de l'astre | sourcé | ancien | 2012-08 | sn-arche-interstellaire-article-154, fs-947008-004, sp-article-fr-148, t7640805-075 |  |
| puissance du laser (`voile_laser.puissance`) | ≈ 1 EW | sourcé | ancien | 2006-12 | t7640805-078, fs-895534-017 |  |
| poussée que devait fournir la voile (`voile_laser.poussee_necessaire`) | 350 GN | sourcé | ancien | 2006-12 | t7640805-073, fs-895534-013 |  |
| poussée donnée par le laser annoncé (`voile_laser.poussee_obtenue`) | 6,7 GN | déduit | ancien | 2006-12 | fs-895534-017, fs-895534-008 |  |
| masse de l'arche au départ, sans le carburant d'accélération (`voile_laser.masse_arche`) | 70 Gt | sourcé | ancien | 2006-12 | t7640805-077, fs-895534-016 | 20 Gt (2012-07) |
| surface de voile à éclairer (`voile_laser.surface`) | ≈ 138000 km² | déduit | ancien | 2017-07 | t50362930-003, fs-4109835-005 |  |
| éclairement de la voile (`voile_laser.eclairement`) | ≈ 10 MW/m² | sourcé | ancien | 2017-07 | t50362930-004 | 10000 (2006-12) ; 1000 (2007-02 à 2012-08) |
| accélération de l'arche actuelle avec la voile de 2017 (`voile_laser.acceleration`) | ≈ 0,00046 m/s² | déduit | ancien | 2017-07 | t50362930-003, t50362930-004 |  |
| durée de la phase éclairée (`voile_laser.duree_acceleration`) | ≈ 10 an | sourcé | ancien | 2007-01 | t10323103-014 |  |
| recul de la Lune si elle portait le laser (`voile_laser.recul_lune`) | 0,0015 m/s | sourcé | ancien | 2007-01 | fs-947008-003 |  |
| rayon de la boucle supraconductrice (`miroir_magnetique.rayon`) | 20 km | sourcé | ancien | 2006-02 | cs-6844-011, cs-6844-007 |  |
| poussée du miroir magnétique (`miroir_magnetique.poussee`) | 5 à 6 N | sourcé | ancien | 2006-02 | cs-6844-012 |  |
| fusée de glace (« ice rocket » de Jonathan Vos Post) (`fusee_glace.principe`) | l'hydrogène et le deutérium congelés servent à la fois de réacteur, de tuyère, de combustible et d'écran ; moteur qui se consume lui-même | sourcé | envisage | 2012-08 | sn-arche-interstellaire-article-119, sn-arche-interstellaire-article-118, cs-18104-013, t7640805-046, fs-667789-014 |  |
| charge des explosions d'une propulsion inspirée d'Orion (`orion.charge`) | 10 Mt de TNT | sourcé | ancien | 2008-10 | t16535075-005, t16535075-003, t16535075-004 |  |
| diamètre du collecteur du statoréacteur de Bussard pris en exemple (`statoreacteur.diametre_collecteur`) — vaisseau d'exemple de 1 kt, pas l'arche | ≈ 1000 km | sourcé | ancien | 2010-05 | fs-2998987-004 |  |
| masse du vaisseau à statoréacteur pris en exemple (`statoreacteur.masse_vaisseau`) | ≈ 1 kt | sourcé | ancien | 2010-05 | fs-2998987-003 |  |
| accélération du vaisseau à statoréacteur pris en exemple (`statoreacteur.acceleration`) — à 0,02 c, dans un milieu de 100 000 protons par m³ | ≈ 0,05 m/s² | sourcé | ancien | 2010-05 | fs-2998987-006 |  |
| masse d'antimatière et de propulsif par kilogramme de structure, pour un vaisseau à c/10 (`antimatiere.carburant_par_kg`) — départ et arrivée à vitesse nulle, éjection à c/2 | ≈ 0,5 kg | sourcé | ancien | 2009-08 | fs-2517703-007 |  |
| rendement de production d'antimatière à partir duquel elle deviendrait intéressante (`antimatiere.rendement_requis`) | ≥ 10 % | sourcé | ancien | 2007-10 | sp-c19774-007 |  |
| moteur ionique (`moteur_ionique.verdict`) | écarté : il faut d'abord convertir l'énergie en électricité, et le jet est trop lent pour un trajet interstellaire | sourcé | ancien | 2025-05 | t72947341-006, sp-ce232-002 |  |
| fusion hélium 3 - hélium 3 en remplacement du bore (`helium3.verdict`) | impasse technique : ressource trop diluée, stockage trop difficile | sourcé | ancien | 2025-05 | t72947341-002, t72947341-003, t40962686-008 |  |
| masse de carburant avec du proton-bore 11 pur, sans eau (`pb11_pur.masse_carburant`) | 25,7 Gt | sourcé | ancien | 2012-08 | t31320566-022 |  |
| propulsion par rails magnétiques (`rails_magnetiques.principe`) | des propulseurs montés sur des rails parallèles à l'axe, autour du vaisseau et indépendants de lui, transmettent la poussée par magnétisme | sourcé | envisage | 2007-04 | sp-697-001, sp-697-003 |  |
| stratégie zéro (S0) : durée du trajet (`strategie_zero.duree`) | ≤ 1 an | sourcé | ancien | 2012-08 | sn-arche-interstellaire-article-001, sp-article-fr-002, t8565524-003 |  |
| stratégie courte (S I) : durée du trajet en temps propre (`strategie_courte.duree`) | 1 à 100 an | sourcé | ancien | 2015-03 | sn-arche-interstellaire-article-007, t10312270-006, sp-article-fr-010 |  |
| stratégie courte : effectif minimal (`strategie_courte.effectif_min`) | ≥ 1000 hab | sourcé | ancien | 2020-05 | yt-H_biYLdBk20-057, fs-5169701-019, sp-article-fr-023 |  |
| stratégie courte : attente du retour des sondes pour une cible à 500 al (`strategie_courte.attente_sondes`) | ≥ 1000 an | sourcé | ancien | 2020-05 | yt-H_biYLdBk20-083, fs-5169701-034, t10312270-017 |  |
| fusée relativiste : accélération constante (`fusee_1g.acceleration`) | 1 g0 | sourcé | ancien | 2012-08 | sn-arche-interstellaire-article-004, sp-article-fr-005 |  |
| fusée relativiste : durée à bord jusqu'à Alpha du Centaure (`fusee_1g.duree_alpha_centauri`) — 4,2 al, retournement à mi-trajet, arrivée à vitesse nulle | 3,52 an | sourcé | ancien | 2007-10 | sp-c19690-002 |  |
| fusée relativiste : durée à bord jusqu'à Epsilon Eridani (`fusee_1g.duree_epsilon_eridani`) — 10,4 al, arrivée à vitesse nulle | 4,92 an | sourcé | ancien | 2007-10 | sp-c19690-003 |  |
| fusée relativiste : durée à bord pour 100 000 al (`fusee_1g.duree_galaxie`) — arrivée à vitesse nulle ; 12 ans sans s'arrêter | 22,4 an | sourcé | ancien | 2025-06 | t73105002-004, sn-arche-interstellaire-article-006, sp-article-fr-009 |  |
| fusée relativiste : carburant par kilogramme de structure, pour 100 000 al (`fusee_1g.carburant_galaxie`) — matière et antimatière changées en lumière, rendement parfait | ≥ 10000000 t | sourcé | ancien | 2025-06 | t73105002-005, sn-arche-interstellaire-article-010, sp-article-fr-013 |  |
| fusée relativiste : antimatière par kilogramme utile jusqu'à Alpha du Centaure (`fusee_1g.antimatiere_alpha_centauri`) | ~ 36 kg | sourcé | ancien | 2007-10 | sp-c19690-006 |  |
| fusée relativiste : antimatière par kilogramme utile jusqu'à Epsilon Eridani (`fusee_1g.antimatiere_epsilon_eridani`) | ~ 151 kg | sourcé | ancien | 2007-10 | sp-c19690-007 |  |
| vaisseau relativiste de 2008 : masse (`vaisseau_antimatiere.masse`) — 1000 personnes, 100 t par personne, vers Epsilon Eridani en 4,93 ans | 100 kt | sourcé | ancien | 2008-02 | sp-c38631-010 |  |
| vaisseau relativiste de 2008 : masse de carburant (`vaisseau_antimatiere.carburant`) — éjection à 0,8 c | 58 Mt | sourcé | ancien | 2008-02 | sp-c38631-011, sp-c38631-007 |  |
| vaisseau à fusion de 2010 : vitesse (`vaisseau_fusion_c3.vitesse`) | ~ 100000 km/s | sourcé | ancien | 2010-06 | fs-3042893-004 |  |
| vaisseau à fusion de 2010 : masse à l'arrivée (`vaisseau_fusion_c3.masse`) | 10000 t | sourcé | ancien | 2010-06 | fs-3042893-008 |  |
| vaisseau à fusion de 2010 : masse au départ (`vaisseau_fusion_c3.masse_depart`) | 220 Mt | sourcé | ancien | 2010-06 | fs-3042893-007 |  |
| vaisseau à fusion de 2010 : accélération en fin de parcours (`vaisseau_fusion_c3.acceleration_fin`) — flux constant pendant 2 ans | ~ 70 g0 | sourcé | ancien | 2010-06 | fs-3042893-018 |  |
| petit vaisseau de 2006 : charge utile (`petit_vaisseau.masse_utile`) | 1 Mt | sourcé | ancien | 2006-02 | t7646884-008 |  |
| petit vaisseau de 2006 : carburant (`petit_vaisseau.carburant`) | 100 Mt | sourcé | ancien | 2006-02 | t7646884-009 |  |
| petit vaisseau de 2006 : durée du trajet (`petit_vaisseau.duree`) — éjection à 20 000 km/s ; distance non écrite | ~ 77 an | sourcé | ancien | 2006-02 | t7646884-012 |  |
| petit vaisseau de 2006 : vitesse de croisière (`petit_vaisseau.vitesse`) | 46000 km/s | déduit | ancien | 2006-02 | t7646884-008, t7646884-009, t7646884-011 |  |
| vaisseau « plus conventionnel » de 2016 : masse (`vaisseau_dixieme_c.masse`) | 0,1 Gt | sourcé | envisage | 2016-10 | t47260346-005 |  |
| vaisseau « plus conventionnel » de 2016 : vitesse (`vaisseau_dixieme_c.vitesse`) | 0,1 c | sourcé | envisage | 2016-10 | t47260346-004 |  |
| trajet court de 2020 : durée jusqu'à Proxima (`trajet_court.duree`) — à 0,1 c | ≈ 50 an | sourcé | envisage | 2020-03 | yt-cZlJAk8DUvQ-068 |  |
| trajet court de 2020 : rapport de la masse utile de l'arche à celle du vaisseau rapide (`trajet_court.facteur_masse`) | ≈ 100 | déduit | envisage | 2020-03 | yt-cZlJAk8DUvQ-067, yt-cZlJAk8DUvQ-071 |  |
| habitacle immergé : accélération supportée (`habitacle_immerge.acceleration`) | 10 g0 | sourcé | ancien | 2016-11 | fs-5731383-002 |  |
| habitacle immergé : hauteur de liquide admissible (`habitacle_immerge.hauteur`) — 100 bars, poumons remplis d'un liquide oxygéné | ~ 100 m | sourcé | ancien | 2016-11 | fs-5731383-004 |  |
| arche allégée : masse (`arche_1_gt.masse`) | ≈ 1 Gt | sourcé | envisage | 2009-10 | sp-1316-002 |  |
| voyager dans le Moyeu seul : rapport de la masse du corps à celle du Moyeu (`moyeu_seul.facteur_masse`) | ≈ 100 | sourcé | envisage | 2018-06 | t53443552-006 | 1000 (2013-06) |
| voyager dans le Moyeu seul : gain de vitesse à énergie égale (`moyeu_seul.facteur_vitesse`) | ≈ 10 | sourcé | envisage | 2018-06 | t53443552-009 |  |
| canot de sauvetage : accélération au début du freinage (`canot_sauvetage.acceleration_debut`) | 0,011 m/s² | déduit | ancien | 2010-12 | fs-3338405-023, fs-3338405-027, fs-3338405-028 |  |
| canot de sauvetage : rotation des planchers pendant le freinage (`canot_sauvetage.rotation_planchers`) | 90 ° | sourcé | ancien | 2010-12 | fs-3338405-033, fs-3338405-031, fs-3338405-032 |  |
| hibernation fractionnée : durée de chaque sommeil (`hibernation.cycle_sommeil`) — s'il était possible de décupler la vie humaine | 10 an | sourcé | ancien | 2005-08 | fs-335023-003 |  |
| équipage endormi : tour de garde (`hibernation.duree_garde`) | 1 an | sourcé | ancien | 2010-12 | fs-3338415-008, t9108650-006 |  |
| équipage endormi : nombre de veilleurs (`hibernation.nombre_veilleurs`) | 100 hab | sourcé | ancien | 2006-10 | t9706608-004 |  |
| embryons congelés : adultes à emmener malgré tout (`embryons_congeles.adultes`) | ≈ 1000 à 10000 hab | sourcé | ancien | 2011-10 | fs-3754566-002 |  |
| vaisseau à robots conscients : vitesse de pointe (`vaisseau_robots.vitesse`) | ≈ 0,1 c | sourcé | envisage | 2011-10 | fs-3755252-005 |  |
| vaisseau à robots conscients : nombre de sauts avant une planète d'accueil (`vaisseau_robots.sauts`) | ≈ 10 à 100 | sourcé | envisage | 2011-10 | fs-3755252-006, fs-3755252-007 |  |
| comète habitée : rayon de l'exemple (`comete.rayon`) | 50 km | sourcé | ancien | 2007-02 | sp-ce183-002 |  |
| comète habitée : masse de l'exemple (`comete.masse`) | ~ 1e+18 kg | sourcé | ancien | 2007-02 | sp-ce183-006 |  |
| astéroïde creusé et motorisé (`asteroide.verdict`) | première idée de l'auteur, abandonnée : la masse à accélérer croît comme le cube du rayon, la surface utile comme le carré, et l'astre éclaterait en tournant | sourcé | ancien | 2011-06 | t19171357-002, t19171357-003, t19339020-001, t7730257-001, t7730257-003 |  |
| « vache à deutérium » (`vache_deuterium.principe`) | un convoi parti à part porte le carburant du freinage et rejoint l'arche en vol libre, à vitesse relative nulle | sourcé | ancien | 2008-02 | sp-c38457-002, sp-c38457-005, sp-c39120-004 |  |
| « vache à deutérium » : économie de carburant (`vache_deuterium.economie`) | ≤ 0 % | sourcé | ancien | 2008-02 | sp-c39120-002, sp-c39120-005 |  |
| « mulet » de secours (`mulet.principe`) | un vaisseau surmotorisé, capable de freiner, rejoint une arche à court de carburant : il la ramène si elle accélère encore, il la freine à destination si elle est en vol libre | sourcé | envisage | 2008-02 | sp-c39120-007, sp-c39120-008, sp-c39120-009, sp-c39120-006 |  |
| « saute-mouton » (`saute_mouton.principe`) | l'arche ne s'arrête pas ; de petits vaisseaux freinent vers le système croisé, y fondent une colonie et renvoient du ravitaillement | sourcé | envisage | 2023-11 | t69544138-002, t69544138-004, t69544138-005 |  |
| voyage vers une autre galaxie : nombre d'arches par vague, au départ (`sortie_galaxie.arches_depart`) | ≈ 1000000 | sourcé | envisage | 2023-12 | t69809124-022, t53563456-015, t53563456-024 |  |
| voyage vers une autre galaxie : nombre d'arches à l'arrivée (`sortie_galaxie.arches_arrivee`) | ≈ 1000 | sourcé | envisage | 2023-12 | t69809124-026, t53563456-024 |  |
| voyage vers une autre galaxie : durée du trajet (`sortie_galaxie.duree`) | ≈ des dizaines de millions d'années | sourcé | envisage | 2023-12 | t69809124-023, t53563456-004 |  |
| arche consacrée à une vie extraterrestre (`arche_exobiologique.principe`) | une arche complète, peut-être plus petite, voyage à côté de l'arche terrestre ; enveloppe, corolle, poutre, moyeu et bouclier sont les mêmes, l'océan et les plates-formes sont faits pour la vie découverte | sourcé | envisage | 2025-05 | t72970802-004, t72970802-005, t72970802-006, t72970802-007, t72970802-008 |  |

## Population, vie à bord et systèmes internes

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| nombre d'habitants, valeur nominale au départ (`population.effectif`) | ≈ 50000 hab | sourcé | actuel | 2025-02 | t72340518-018, t60305356-004, t57003057-026, t53525291-032, t43300038-001 | 1000 à 1000000 hab (2005-07) ; 10000 hab (2006-02) |
| population minimale (`population.effectif_min`) | ≥ 10000 hab | sourcé | actuel | 2024-01 | t70018102-002, t60305356-005, t43300038-004, t9051233-003 | 1000 hab (2005-07) |
| population minimale compatible avec une charge fixe de 10 000 équivalents temps plein (`population.effectif_min_fonctionnel`) — charge de travail communautaire de 10 000 équivalents temps plein, vieux et enfants compris | ~ 25000 hab | sourcé | actuel | 2018-09 | t54418433-024, t54418433-003 |  |
| population maximale (`population.effectif_max`) | ≤ 1000000 hab | sourcé | actuel | 2024-01 | t70018102-002, t60305356-005, t54418433-003, t38654176-007 | 1000000 hab (2005-07) ; 500000 hab (2012-10) ; 100000 hab (2015-09) |
| densité de population, rapportée à tout le sol (`population.densite`) | ~ 160 hab/km² | sourcé | actuel | 2020-07 | t60305356-003, t32166509-003, cs-87980-005, sp-843-023, t8584571-010 | 1000 hab/km² (2005-07) ; 30 hab/km² (2006-02) ; 35 hab/km² (2006-08) |
| population initiale qui s'acclimate et fait souche dans l'arche en croissance (`population.effectif_souche`) — pendant la croissance de l'arche, avant le départ | ≤ 5000 hab | sourcé | actuel | 2026-09 | t75234865-004, t72340518-022, t53573424-005, t53525291-036, fs-334323-037 |  |
| nombre de foyers du peuplement initial (`population.foyers_souche`) | ~ 2000 | sourcé | envisage | 2018-06 | t53525291-035, sn-arche-interstellaire-article-396, fs-334323-036 |  |
| effectif à partir duquel la consanguinité est évitée (`population.seuil_genetique`) | quelques centaines de personnes au départ | sourcé | actuel | 2024-01 | t70023801-001, t53426199-001, t7723340-001 | plus de 1 000 personnes (2005-09) ; 500 individus (2006-02) |
| durée pour passer de 5 000 à 50 000 habitants (`population.croissance_duree`) — avant le départ, à partir du moment où l'arche est habitable | ~ 250 an | sourcé | actuel | 2025-02 | t72340518-020 | 200 an (2016-11) |
| enfants par femme pour décupler la population en 250 ans (`population.fecondite_croissance`) — avant le départ | ~ 2,8 | sourcé | actuel | 2025-02 | t72340518-021 | 2,42 (2013-06) |
| durée d'une génération (`population.duree_generation`) | 27,5 an | sourcé | actuel | 2026-04 | t74552079-009 |  |
| croissance annuelle pour peupler dix arches (`population.croissance_annuelle_essaim`) — une arche en devient dix en 1 660 ans | ~ 0,14 % | sourcé | actuel | 2026-04 | t74552079-008, t74552079-007 |  |
| enfants par femme pour peupler dix arches (`population.fecondite_essaim`) — une arche en devient dix en 1 660 ans | ~ 2,1 | sourcé | actuel | 2026-04 | t74552079-010 |  |
| espérance de vie à la naissance (`population.esperance_vie`) | ~ 90 an | sourcé | actuel | 2011-06 | t26919296-022 | 120 an (2007-06) |
| nombre d'habitants successifs pendant le trajet (`population.total_trajet`) | ≈ 960000 hab | déduit | actuel | 2026-05 | t26919296-023, t26919296-022 | 420000 hab (2011-06) |
| part des actifs, 16 à 70 ans (`population.part_actifs`) | ~ 67 % | sourcé | actuel | 2011-01 | fs-3359098-004, fs-3359098-005 | 50 % (2007-06) |
| hibernation ou cryogénisation (`population.sommeil_artificiel`) | aucune : les habitants vivent éveillés toute leur vie | sourcé | actuel | 2018-06 | t53443648-001, fs-3751490-001, t7642479-005 |  |
| écart de pesanteur toléré par l'espèce (`population.tolerance_pesanteur`) — critère de choix d'une planète | ≤ 10 % | sourcé | actuel | 2018-12 | t55290202-040 |  |
| écart toléré de pression partielle d'oxygène (`population.tolerance_oxygene`) — critère de choix d'une planète | ≤ 10 % | sourcé | actuel | 2018-12 | t55290202-041 |  |
| teneur maximale en gaz carbonique tolérée (`population.tolerance_co2`) — critère de choix d'une planète | ≤ 4 % | sourcé | actuel | 2018-12 | t55290202-042 |  |
| intervalle de température toléré (`population.tolerance_temperature`) — critère de choix d'une planète, au maximum | -50 à 50 °C | sourcé | actuel | 2018-12 | t55290202-043 |  |
| nombre de logements par habitant (`population.logements_nombre`) | 3 | sourcé | actuel | 2019-07 | t57003057-028, t47930901-012, t47930901-013, t47930901-014 | 2 (2009-09) |
| surface d'habitation par personne en ville (`population.logement_ville_surface`) | ~ 50 m² | sourcé | envisage | 2016-12 | t47930901-010 |  |
| part de la surface développée de la ville en habitations (`population.logement_ville_part`) | ~ 50 % | sourcé | envisage | 2016-12 | t47930901-009 |  |
| terrain disponible par personne à la campagne, maison et terrain attenant (`population.logement_terrain`) | ≤ 440 m² | sourcé | actuel | 2013-07 | fs-4556507-007 |  |
| forme des maisons (`population.maison_forme`) | maison basse, le plus souvent de plain-pied, avec jardin, isolée ou en petits hameaux | sourcé | actuel | 2018-09 | t54418433-017, t47930901-014, fs-4556507-015, sp-c10918-011 |  |
| matériaux des constructions (`population.maison_materiaux`) | bois, fibre de carbone, plastiques et polymères organiques | sourcé | actuel | 2013-07 | fs-4556507-011, t33454126-005, t9096692-006, sp-c10918-011 |  |
| lieu où toute la population se réunit (`population.lieu_rassemblement`) | grand amphithéâtre au centre de Kaluga, profond de 20 m, où toute la population tient assise | sourcé | actuel | 2013-07 | fs-4556507-022, fs-4556507-023, fs-4556507-024 |  |
| surface d'une cabine individuelle dans le Moyeu (`population.cabine_surface`) | 9 m² | sourcé | actuel | 2019-07 | t57003057-023 |  |
| hauteur sous plafond d'une cabine du Moyeu (`population.cabine_hauteur`) | 3 m | sourcé | actuel | 2019-07 | t57003057-024 |  |
| volume d'une cabine du Moyeu (`population.cabine_volume`) | 27 m³ | sourcé | actuel | 2019-07 | t57003057-025 |  |
| part du volume du Moyeu occupée par les cabines de tous les habitants (`population.cabines_part_moyeu`) | ~ 0,1 % | sourcé | actuel | 2019-07 | t57003057-027 |  |
| travail communautaire propre à l'arche, en équivalents temps plein (`population.charge_travail`) | ≈ 15000 hab | sourcé | actuel | 2021-06 | t63140159-018, t63140159-017 | 10000 hab (2018-09) |
| grands compartiments d'activité (`population.compartiments`) | propulsion, structure en carbone, paroi végétale, industrie du Moyeu, écosystème | sourcé | actuel | 2021-06 | t63140159-018, t63140159-001, t63140159-008 |  |
| nombre de compartiments d'activité (`population.compartiments_nombre`) | 5 | sourcé | actuel | 2021-06 | t63140159-018 |  |
| effectif de chaque compartiment, trois équipes de 1 000 (`population.compartiment_effectif`) | ≈ 3000 hab | sourcé | actuel | 2021-06 | t63140159-017, t63140159-016 |  |
| part du travail communautaire dans l'activité des actifs (`population.part_travail_communautaire`) | ~ 45 % | déduit | actuel | 2021-06 | t63140159-018, fs-3359098-004 |  |
| effectif affecté à la propulsion (`population.effectif_propulsion`) | ≈ 3000 hab | sourcé | actuel | 2021-06 | t63140159-017 | 10000 hab (2008-03) ; 5000 hab (2016-01) |
| temps de travail quotidien dans le Moyeu (`population.journee_moyeu`) | ≈ 8 h | sourcé | actuel | 2006-12 | t10118719-005 |  |
| puissance consommée par les activités humaines, par habitant (`population.puissance_par_habitant`) | ~ 10 kW | sourcé | actuel | 2011-01 | fs-3359092-008, t20235579-007 | 6,1 kW (2007-05) |
| puissance consommée par toutes les activités humaines (`population.puissance_totale`) | ≈ 500 MW | sourcé | actuel | 2009-10 | t20235579-008 | 300 MW (2007-05) |
| base de l'alimentation (`alimentation.base`) | micro-algues et bactéries photosynthétiques cultivées dans la chemise d'eau du Moyeu | sourcé | actuel | 2021-06 | t63140159-010, t58497490-005, t57003057-009, t54418433-006, fs-5749767-009 | chemise d'eau, torons et quelques hexagones mis en culture (2009-02) |
| part de la ration produite dans la chemise d'eau (`alimentation.part_base`) | ≥ 90 % | sourcé | actuel | 2018-09 | t54418433-007, t54418433-006 |  |
| compléments de la ration (`alimentation.complements`) | cueillette, chasse et pêche mesurées dans les milieux sauvages, faune des torons : poissons, crustacés, coquillages, quelques vergers et vignes | sourcé | actuel | 2021-06 | t63140159-015, t54418433-010, t33454126-026, cs-111968-032 |  |
| régime alimentaire de base (`alimentation.regime`) | végétarien, par nécessité et par conviction | sourcé | actuel | 2013-03 | t33592209-012, t33454126-029 |  |
| énergie alimentaire quotidienne d'un adulte (`alimentation.energie_journaliere`) — par personne et par jour | ≈ 10 MJ | sourcé | actuel | 2009-10 | sp-1327-015 |  |
| puissance alimentaire de toute la population (`alimentation.puissance_totale`) | 5,8 MW | déduit | actuel | 2025-02 | sp-1327-015, t72340518-018 |  |
| surface de la chemise d'eau du Moyeu (`alimentation.surface_culture`) | 8,5 km² | déduit | actuel | 2019-07 | t57003057-007, t57003057-004, t57003057-005 |  |
| volume d'eau de la chemise du Moyeu (`alimentation.volume_culture`) | 0,084 km³ | déduit | actuel | 2019-07 | t57003057-008, t57003057-007 |  |
| surface de culture par habitant (`alimentation.surface_par_habitant`) | ~ 170 m² | déduit | actuel | 2019-07 | t57003057-007, t57003057-026 |  |
| énergie alimentaire à produire par mètre carré de chemise d'eau (`alimentation.rendement_requis`) | 0,61 W/m² | déduit | actuel | 2019-07 | t54418433-007, sp-1327-015, t57003057-009 |  |
| personnes occupées à produire la nourriture (`alimentation.effectif`) | ≈ 200 hab | sourcé | envisage | 2009-02 | t17405319-005 |  |
| gain de rendement visé sur la biomasse (`alimentation.gain_rendement`) | 8 à 10 | sourcé | envisage | 2009-11 | sp-1332-015 |  |
| routes (`transports_internes.routes`) | aucune ; au sol, de simples sentiers | sourcé | actuel | 2026-11 | t75584527-006, t58557802-015, t43293132-012, fs-4556507-025, t27342949-002 |  |
| mode de déplacement rapide (`transports_internes.type`) | cabines autotractées suspendues à des câbles fixes : la cabine avance, le câble ne bouge pas | sourcé | actuel | 2020-01 | t58557802-004, fs-4556507-026, t27342949-003, t43293132-011 | voies rapides dans l'inter-sol (2006-02) ; téléphérique sur la circonférence (2007-08) |
| hauteur des cabines au-dessus du sol (`transports_internes.hauteur_cabines`) | ~ 25 m | sourcé | actuel | 2020-01 | t58557802-007 |  |
| hauteur des passerelles pour piétons au-dessus du sol (`transports_internes.hauteur_passerelles`) | ~ 15 m | sourcé | actuel | 2020-01 | t58557802-013 |  |
| forme des passerelles (`transports_internes.passerelles_forme`) | tablier de planches suspendu à des câbles porteurs, garde-corps à mailles de câbles, assez large pour deux petits véhicules à moteur de front | sourcé | actuel | 2020-01 | t58557802-011, t58557802-012, fs-4556507-034 |  |
| vitesse des cabines (`transports_internes.vitesse_max`) | ~ 100 km/h | sourcé | actuel | 2020-01 | t58557802-009 |  |
| plus long déplacement utile au sol (`transports_internes.distance_max`) | ≈ 15 km | sourcé | actuel | 2020-01 | t58557802-008 |  |
| durée du plus long déplacement au sol (`transports_internes.duree_max`) | 540 s | déduit | actuel | 2020-01 | t58557802-008, t58557802-009 |  |
| pesanteur ressentie dans une cabine lancée à pleine vitesse vers l'est, dans le sens de la rotation (`transports_internes.pesanteur_vers_est`) | 1,27 g0 | déduit | actuel | 2020-01 | t58557802-009 |  |
| pesanteur ressentie dans une cabine lancée à pleine vitesse vers l'ouest, contre la rotation (`transports_internes.pesanteur_vers_ouest`) | 0,76 g0 | déduit | actuel | 2020-01 | t58557802-009 |  |
| nombre de câbles par voie (`transports_internes.cables_par_voie`) | 3 | sourcé | actuel | 2013-07 | fs-4556507-027, t27342949-004 |  |
| matériau des câbles (`transports_internes.cables_materiau`) | carbone conducteur ; les câbles alimentent les cabines en électricité | sourcé | actuel | 2013-07 | fs-4556507-028, t27342949-005 |  |
| propulsion des cabines (`transports_internes.propulsion`) | électrique | sourcé | actuel | 2020-01 | t58557802-006, fs-4556507-026, t27342949-003 |  |
| types de cabines (`transports_internes.cabines_types`) | cabine pour deux, cabine de passagers, porte-conteneur, fret liquide ou solide | sourcé | actuel | 2020-01 | t58557802-005, fs-4556507-029 |  |
| mode d'emploi (`transports_internes.usage`) | on prend une cabine au garage d'une station, on saisit la destination, le système ramène la cabine vide | sourcé | actuel | 2013-07 | fs-4556507-031, fs-4556507-032 |  |
| tracé du circuit principal (`transports_internes.trace_principal`) | le long de l'Euphrate, sur ses deux rives | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-172, t16547748-046, t27342949-012 |  |
| tracé des autres voies (`transports_internes.trace_secondaire`) | une ligne est-ouest le long de chaque paroi radiale ; embranchements en arêtes de poisson vers les lieux habités | sourcé | actuel | 2011-08 | t27342949-012, sn-sol-de-l-arche-172 |  |
| supports des câbles (`transports_internes.supports`) | pylônes, d'un hexagone à l'autre | sourcé | actuel | 2011-09 | sn-sol-de-l-arche-171, t16547748-045 |  |
| distance entre deux pylônes (`transports_internes.portee_cables`) | 480 m | extrapolé | actuel | 2020-01 | sn-sol-de-l-arche-171 |  |
| liaison entre le sol et le Moyeu (`transports_internes.liaison_moyeu`) | téléphériques classiques arrimés aux deux parois radiales | sourcé | actuel | 2013-07 | fs-4556507-035, t43293132-011 | ascenseur fixé à la paroi (2006-06) ; téléphérique (2006-12) ; même système que les cabines du sol (2011-08) |
| dénivelé entre le sol et le Moyeu (`transports_internes.elevation_moyeu`) | ~ 5000 m | sourcé | actuel | 2009-02 | t17421340-014 |  |
| longueur de câble entre le bord du sol et l'entrée du col (`transports_internes.longueur_moyeu`) | ~ 5460 m | déduit | actuel | 2019-02 | fs-4556507-035, t55774363-033 |  |
| descente du Moyeu par les airs (`transports_internes.planeur`) | planeur ; en rêve d'auteur, « scoot-planeur » à pilotage automatique ou parachute | sourcé | actuel | 2013-07 | fs-4556507-036, fs-4536149-018, t7643861-040, t10109527-002, t10120651-001 |  |
| lieu de l'industrie (`industrie.lieu`) | Moyeu | sourcé | actuel | 2026-11 | t75584527-008, yt-fre--_orLNM-033, t57003057-032, t53525291-054 |  |
| ateliers nécessaires (`industrie.ateliers`) | usinage des métaux, construction mécanique, menuiserie, polymères et plasturgie, chimie, biochimie et pharmacie, verrerie et faïencerie, textile, agroalimentaire, électronique en salle blanche | sourcé | actuel | 2013-02 | t33454126-015, fs-3931615-018, fs-3931615-016, t9096692-016 |  |
| nombre d'ateliers (`industrie.ateliers_nombre`) | ≈ 10 | sourcé | actuel | 2013-02 | t33454126-016, t9096692-018 |  |
| nombre d'exemplaires de chaque atelier (`industrie.exemplaires`) | 1 | sourcé | actuel | 2012-02 | fs-3931615-014, t17607784-010, t17607784-011 |  |
| personnes par atelier (`industrie.effectif_atelier`) | ≈ 100 hab | sourcé | actuel | 2013-02 | t33454126-017, t9096692-019 |  |
| personnes occupées à la production d'objets (`industrie.effectif`) | ≈ 1000 hab | déduit | actuel | 2013-02 | t33454126-016, t33454126-017, t9104079-001 | 2000 hab (2009-02) |
| stock de matière brute industrielle (`industrie.stock_matiere`) | ≈ 200000 t | sourcé | actuel | 2009-02 | t17607784-013 |  |
| part de la matière recyclée (`recyclage.taux`) | ≥ 99,99 % | sourcé | actuel | 2013-02 | t33454126-001, fs-3931615-003, t9096692-002 |  |
| traitement des rebuts difficiles (`recyclage.procede`) | vaporisation par un plasma puis dépôt fractionné sous vide | sourcé | actuel | 2013-02 | t33454126-002, fs-3931615-005, t17607784-015 |  |
| contenu de la mémoire embarquée (`memoire.contenu`) | toute la mémoire terrestre disponible sous forme numérique au départ | sourcé | actuel | 2018-06 | t53434364-001, t53525291-061, fs-3740343-013, t23108248-001 |  |
| quantité de données embarquées, en octets (`memoire.quantite`) | ≈ 1e+21 | sourcé | actuel | 2012-07 | fs-4097070-036, fs-3740343-014, t23108248-002 | 1e+20 (2005-08) |
| modes de stockage (`memoire.modes`) | e-Zo ou Zoé : électronique, d'accès rapide, unité centrale, b-Zo : biologique, dans l'ADN des cellules de la paroi, d'accès lent | sourcé | actuel | 2015-09 | t43293132-024, fs-3740343-016, fs-3740343-017, t23108248-004 |  |
| données stockées par cellule, en octets (`memoire.octets_par_cellule`) | ≈ 10000000 | sourcé | envisage | 2014-11 | t40103934-004 | 1 (2010-06) ; 1000 (2012-07) |
| capacité de la mémoire biologique, en octets (`memoire.capacite`) | ≈ 1e+30 | sourcé | envisage | 2014-11 | t40103934-005 |  |
| nombre de copies réparties dans toute la structure (`memoire.exemplaires`) | ≈ 1000 | sourcé | envisage | 2014-11 | t40103934-006 |  |
| temps de lecture d'une donnée biologique (`memoire.duree_lecture`) | ≈ 1 s | sourcé | envisage | 2012-07 | fs-4097070-061, fs-3740343-040, t23108248-023 |  |
| largeur de l'hôpital 0G, segment d'anneau autour du Moyeu (`lieux_recits.hopital_largeur`) — récit de fiction de l'auteur | 100 m | sourcé | envisage | 2012-06 | t30547516-003, t30547516-002, t30547516-004 |  |
| secteur des Baumes (`lieux_recits.baumes`) — récit de fiction de l'auteur | très grande pièce sans plafond au château arrière du Moyeu, ateliers de soins sur trois murs, fond transparent sur la chemise d'eau, vue sur le mât et le Soleil ; au centre, le Stix | sourcé | envisage | 2018-05 | t53432851-004, t53432851-005, t53432851-020, t53432851-023, t53432851-027 |  |
| bassin du Stix (`lieux_recits.stix`) — récit de fiction de l'auteur | immense bassin de calcaire blanc et noir, chauffé, rempli d'un bitume végétal fluide, bordé de loges et de nacelles en cercle | sourcé | envisage | 2018-05 | t53432851-006, t53432851-011, t53432851-013, t53432851-014, t53432851-033 |  |
| station de transit vers la corolle (`lieux_recits.station_transit`) — récit de fiction de l'auteur | petite station pivotante en haut du bouclier d'eau, au quai fragile, deux navettes en entrée | sourcé | envisage | 2012-06 | t30532391-026, t30532391-045, t30532391-046, t30532391-047, t30532391-111 |  |
| Hexagone Sacré (`lieux_recits.hexagone_sacre`) — récit de fiction de l'auteur | cimetière où 225 coques de navettes enfouies affleurent par leur bord découpé | sourcé | envisage | 2012-06 | t30532391-052, t30532391-053, t30532391-054, t30532391-051, t17056354-002 |  |

## Navigation, communications et vaisseaux annexes

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |
|---|---|---|---|---|---|---|
| moyen de la liaison avec la Terre (`communications.principe`) | faisceau laser direct, dans l'infrarouge proche ; le Soleil servant en plus de lentille gravitationnelle est la solution d'avenir | sourcé | actuel | 2018-12 | t55290202-001, t55290202-002, t53525291-064, t67011549-001, sp-ce163-003 | radio ; un radiotélescope suffit (2005-09) |
| longueur d'onde du laser (`communications.longueur_onde`) | ~ 1 µm | sourcé | actuel | 2018-12 | t55290202-006, t53559156-001, sn-arche-interstellaire-article-425, cs-38667-005 |  |
| puissance émise par le laser (`communications.puissance`) | ≈ 1 MW | sourcé | actuel | 2018-12 | t55290202-013, t53525291-069, t17607784-003, fs-3177265-009 | 1 kW (2007-01) |
| puissance qui donne à chaque archonaute un lien suivi avec la Terre (`communications.puissance_personnelle`) — à moins de 30 à 40 années-lumière | ≈ 1 GW | sourcé | envisage | 2012-07 | fs-4097070-025, t26218254-014, sp-c223621-025 |  |
| rayon du faisceau à la sortie de l'émetteur (`communications.rayon_faisceau_emission`) | 1 m | sourcé | actuel | 2018-12 | t55290202-007, t53558326-006, fs-4536142-041 |  |
| demi-angle de divergence du faisceau (`communications.divergence`) | 3,18e-07 rad | déduit | actuel | 2018-12 | t55290202-005 |  |
| rayon du faisceau à 10 années-lumière (`communications.rayon_faisceau_10al`) | ~ 30000000 km | sourcé | actuel | 2018-06 | t53559156-003 |  |
| surface du récepteur, côté Terre (`communications.surface_reception`) | 10000 m² | sourcé | actuel | 2018-12 | t55290202-010, t53558326-009, fs-4536142-044, t17607784-007 | radiotélescope de 100 m de diamètre (2007-01) |
| éclairement reçu au centre du faisceau, à 1 année-lumière (`communications.eclairement_1al`) | 7e-14 W/m² | sourcé | actuel | 2018-12 | t55290202-011, t53558326-010, fs-4536142-045 |  |
| photons à recevoir pour un bit (`communications.photons_par_impulsion`) | ≈ 100 | sourcé | actuel | 2018-12 | t55290202-004, fs-4536142-039, fs-4097070-006 |  |
| débit théorique à 1 année-lumière, en bits par seconde (`communications.debit_theorique_1al`) — 1 MW | ~ 35000000 | sourcé | actuel | 2018-12 | t55290202-013, t53558326-012, fs-4536142-047 |  |
| débit utile à 1 année-lumière, en bits par seconde (`communications.debit_1al`) — 1 MW | ≈ 10000000 | sourcé | actuel | 2018-12 | t55290202-014, t53558326-013, fs-4536142-048, fs-4097070-016 |  |
| débit à 10 années-lumière, en bits par seconde (`communications.debit_10al`) — 1 MW | ≈ 100000 | sourcé | actuel | 2018-12 | t55290202-015, t53558326-014, fs-4536142-049 |  |
| débit à la distance de la destination, en bits par seconde (`communications.debit_destination`) — 1 MW, Epsilon Eridani | ≈ 91000 | déduit | actuel | 2018-12 | t55290202-014 |  |
| débit à la distance de Proxima, en bits par seconde (`communications.debit_proxima`) — 1 MW, voyage vers Proxima | ≈ 550000 | déduit | actuel | 2018-12 | t55290202-014 |  |
| débit à 100 années-lumière avec 1 GW, en bits par seconde (`communications.debit_100al`) — 1 GW | ≈ 1000000 | sourcé | envisage | 2011-04 | t26218254-010, sp-c223621-022 |  |
| précision de pointage demandée (`communications.pointage`) | ≈ 1e-09 rad | sourcé | actuel | 2011-04 | t26218254-005 | 0,02 seconde d'angle, soit 1e-7 rad (2007-01) |
| temps que met un message à parvenir, à la destination (`communications.delai_aller`) | 10,5 an | déduit | actuel | 2013-06 | fs-4536142-058, fs-3740343-008, t17365760-003 |  |
| temps que met un message à parvenir, à Proxima (`communications.delai_aller_proxima`) — voyage vers Proxima | 4,25 an | déduit | actuel | 2013-06 | fs-4536142-058 |  |
| temps entre un message et sa réponse, à la destination (`communications.delai_reponse`) | 21 an | déduit | actuel | 2013-06 | fs-4536142-059, t17365760-004 |  |
| distance au-delà de laquelle un aller-retour dépasse une vie (`communications.distance_echange_personnel`) | ≤ 50 al | sourcé | actuel | 2012-07 | fs-4097070-028, t26218254-017, sp-c223621-027 |  |
| ce que transporte la liaison (`communications.contenu`) | position de l'arche, état civil, histoire et chronique, un quotidien, photos de tous, synthèses des connaissances et actualités, dans les deux sens | sourcé | actuel | 2018-12 | t55290202-019, t53558326-019, fs-4536142-054, fs-4097070-024 |  |
| partage du débit (`communications.organisation`) | centralisé, avec une pile de priorités ; voix et image personnelles de temps à autre, texte peut-être à volonté | sourcé | envisage | 2018-12 | t55290202-018, t53558326-017, fs-4536142-052 |  |
| codage du signal (`communications.codage`) | numérique, redondant, avec codes de correction, faute de pouvoir demander une réémission | sourcé | actuel | 2018-12 | t55290202-016, t53558326-015, t55290202-003 |  |
| correspondants terrestres par archonaute (`communications.correspondants`) | ≈ 10 | sourcé | actuel | 2012-07 | fs-3740343-010, fs-4097070-033 |  |
| place de l'émetteur laser sur l'arche (`communications.emplacement_emetteur`) | à la pointe arrière du mât, sur l'axe, tourné vers la Terre | extrapolé | actuel | 2027-01 | cs-108134-003, t31375394-002 |  |
| antenne gravitationnelle (`lentille.principe`) | le Soleil courbe les ondes et les concentre sur la demi-droite opposée à l'arche ; il agit comme une antenne en anneau de son propre diamètre | sourcé | envisage | 2022-10 | t67011549-001, t60274962-001, t55290202-022, t30474412-001 |  |
| sens de la liaison avec l'arche en mouvement (`lentille.sens`) | dans les deux sens | sourcé | envisage | 2012-06 | t30474412-003, t30506882-002 | descendante seulement, de l'arche vers la Terre (2011-10) |
| distance minimale du relais au Soleil (`lentille.distance_min`) | ≥ 550 UA | sourcé | envisage | 2018-12 | t55290202-023, t53558326-025, fs-4536142-019 |  |
| distance du Soleil où l'auteur place l'antenne d'écoute (`lentille.distance_relais`) | ~ 700 UA | sourcé | envisage | 2013-03 | t33767417-058, t28163402-012, fs-3752053-001 |  |
| précision de position du relais, sur deux axes (`lentille.precision_position`) | ≈ 10 m | sourcé | envisage | 2013-06 | fs-4536142-023, t28163402-013, t30474412-002 |  |
| fréquence du calcul de liaison (`lentille.frequence`) | 32 GHz | sourcé | envisage | 2020-07 | t55290202-035, t28163402-019, t60280981-004 |  |
| gain apporté par le Soleil (`lentille.gain`) | 12400000 | déduit | envisage | 2011-10 | t28163402-021 |  |
| diamètre de l'antenne d'émission au loin (`lentille.antenne_diametre`) | 12 m | sourcé | envisage | 2018-12 | t55290202-029, t53558326-030, t28163402-007 |  |
| épaisseur de cette antenne, en Mylar (`lentille.antenne_epaisseur`) | 1 µm | sourcé | envisage | 2018-12 | t55290202-031, t28163402-009 |  |
| masse de cette antenne (`lentille.antenne_masse`) | ~ 150 g | sourcé | envisage | 2018-12 | t55290202-032, t28163402-010 |  |
| débit de l'exemple, en bits par seconde (`lentille.debit`) — depuis Alpha du Centaure | 32000 | sourcé | envisage | 2018-12 | t55290202-036, t28163402-020 |  |
| puissance d'émission avec une seule lentille (`lentille.puissance`) — depuis Alpha du Centaure, 32 kbit/s, antenne de 12 m | ~ 40 W | sourcé | envisage | 2018-12 | t55290202-034, t53558326-034, t28163402-018 |  |
| puissance d'émission avec une lentille à chaque bout, ou pont radio (`lentille.puissance_pont`) — une antenne derrière chaque étoile ; donc après l'arrivée | ~ 0,0001 W | sourcé | envisage | 2018-12 | t55290202-038, t53558326-038, t28163402-023 |  |
| ce qui se trouve à la proue au départ (`proue.contenu`) — A1, A2 et B | face avant du bouclier carburant, télescopes et paraboles radar posés sur cette face, haubans vers la pointe du mât, sphère des métaux à la pointe | sourcé | actuel | 2019-02 | t55774363-020, t55774363-056, t17424164-026, fs-4537064-027, t43293132-018 |  |
| nombre de grands télescopes (`proue.telescopes_nombre`) | 12 | sourcé | actuel | 2009-02 | t17424164-026, sp-c143-002 | télescopes en orbite autour de l'arche (2005-07) ; une douzaine, au bout des pétales de la corolle avant (2007-02) |
| diamètre des paraboles d'observation (`proue.telescopes_diametre`) | ≈ 1 km | sourcé | envisage | 2014-11 | t40103369-005 | plusieurs centaines de mètres (2007-02) |
| diamètre à dessiner pour chaque télescope (`proue.telescopes_diametre_trace`) | 1000 m | extrapolé | actuel | 2027-01 | t40103369-005, t17424164-026 |  |
| rayon du cercle où dessiner les télescopes (`proue.telescopes_rayon_cercle`) | 2200 m | extrapolé | actuel | 2027-01 | t17424164-026 |  |
| diamètre du miroir géant imaginé à la proue (`proue.miroir_geant`) | ≈ 7 km | sourcé | envisage | 2019-06 | t56839105-010 |  |
| qualités du lieu d'observation (`proue.conditions_observation`) | micropesanteur, vide, froid cryogénique, obscurité, appui sur une structure | sourcé | actuel | 2019-06 | t56839105-009, t40103369-006, sp-c143-004 |  |
| ce que voit l'observatoire (`proue.observatoire_domaine`) | tout le spectre électromagnétique ; le système de destination et les systèmes voisins, pendant tout le trajet | sourcé | actuel | 2014-11 | t27342949-024, t38300570-007, t40103369-004 |  |
| rôle de la sphère de proue (`proue.sphere_role`) | réserve de métaux | sourcé | actuel | 2019-02 | t43293132-018, t55774363-056 |  |
| rayon de la sphère à dessiner (`proue.sphere_rayon`) | ≈ 70 m | déduit | actuel | 2019-02 | t55774363-057, t55774363-058 |  |
| état de la proue pendant le freinage (`proue.freinage`) — A3 | corolle motrice à la place de la glace ; ni bouclier ni place connue pour les télescopes | sourcé | actuel | 2026-04 | t74556255-011 |  |
| nombre de salles de pilotage fixes (`pilotage.salles_nombre`) | ≥ 4 | déduit | envisage | 2013-06 | fs-4537064-064, fs-4537064-065, fs-4537064-066 |  |
| commande des moteurs pendant le voyage (`pilotage.commandes`) | marche ou arrêt, quatre fois en tout : allumer et éteindre à l'accélération, puis au freinage | sourcé | envisage | 2013-06 | fs-4537064-010, fs-4537064-006 |  |
| façon de changer de direction (`pilotage.changement_cap`) | en crabe : la poussée s'incline, l'arche se décale sans tourner, son axe restant parallèle à lui-même | sourcé | actuel | 2017-05 | t8790495-002, fs-670746-010, sn-arche-interstellaire-article-262, t49830828-004 |  |
| repères de navigation (`pilotage.reperes`) | étoiles proches, par leur parallaxe, effet Doppler et aberration des étoiles, fond radio cosmologique, repère absolu de vitesse | sourcé | actuel | 2012-06 | sn-trajet-de-l-arche-075, sn-trajet-de-l-arche-082, sn-trajet-de-l-arche-085, sn-trajet-de-l-arche-086, sn-trajet-de-l-arche-087 |  |
| écart du fond radio cosmologique entre l'avant et l'arrière, à la vitesse de pointe (`pilotage.anisotropie_cmb`) | 1 % | déduit | actuel | 2012-06 | sn-trajet-de-l-arche-089 | 1,5 % (2012-06) |
| les familles de navettes (`navette.types`) | navette de service : coque d'eau sur câbles, entre l'arrière du corps, la corolle et le Moyeu, navette atmosphérique : vaisseau de débarquement et de déplacement spatial | sourcé | actuel | 2020-06 | t60093543-001, t30533724-001, t17424164-020, sp-1329-004 |  |
| places d'une navette de service (`navette.service_places`) | 6 | sourcé | actuel | 2012-06 | t30533724-002, t30532391-008 |  |
| nature de la navette de service (`navette.service_coque`) | coque d'eau étanche au rayonnement, avec un bras pour s'accrocher aux câbles et un petit propulseur de secours pour s'éjecter dans l'espace | sourcé | actuel | 2012-06 | t30533724-001, t30533724-003, t30533724-004 |  |
| forme de la navette de service (`navette.service_forme`) — récit | gros œuf oblong et massif ; une lourde porte arrière bascule et complète l'œuf | sourcé | actuel | 2012-06 | t30532391-034, t30532391-016, t30532391-018, t17860802-032 |  |
| aménagement intérieur (`navette.service_interieur`) — récit | pilote et copilote à l'avant, devant la console, banquettes basses en vis-à-vis derrière eux, ombilics d'eau reliant les scaphandres à la paroi, indicateur de remplissage d'eau, parois transparentes | sourcé | actuel | 2018-05 | t53432851-049, t53432851-050, t30532391-021, t30532391-022, t30532391-020 |  |
| prise sur les câbles (`navette.service_accroche`) — récit | bras courts disposés en étoile, dont les poings sont des moteurs électromagnétiques qui se referment sur les câbles | sourcé | actuel | 2012-06 | t30532391-035, t17860802-033, t30533724-003 |  |
| nombre de câbles suivis par une navette (`navette.service_cables`) — récit | 3 | sourcé | actuel | 2012-06 | t30532391-023, t17860802-022 |  |
| longueur à dessiner d'une navette de service (`navette.service_longueur`) | ≈ 8 m | extrapolé | actuel | 2027-01 | t30533724-002, t30532391-021 |  |
| longueur du trajet sur câbles, le long de la jupe du bouclier d'eau (`navette.trajet_bouclier`) | ~ 2580 m | déduit | actuel | 2019-02 | t55774363-046, t30532391-026 |  |
| durée de ce trajet (`navette.trajet_bouclier_duree`) — récit | 2 min | sourcé | actuel | 2012-06 | t30532391-037, t17860802-035 |  |
| vitesse moyenne sur ce trajet (`navette.trajet_bouclier_vitesse`) | 21 m/s | déduit | actuel | 2012-06 | t30532391-037 |  |
| trajet dans un tube du mât, du sas au Moyeu (`navette.trajet_mat`) — récit | ~ 5 km | sourcé | actuel | 2012-06 | t30532391-070 |  |
| lignes de câbles menant au mât (`navette.lignes_mat`) — récit | 12 | déduit | actuel | 2012-06 | t30532391-065, t30532391-061 |  |
| distance entre deux navettes sur les câbles (`navette.espacement`) — récit | 100 m | sourcé | actuel | 2012-06 | t30532391-033, t17860802-031 |  |
| quai des navettes de service (`navette.quai_depart`) — récit | au pied du bouclier d'eau, côté ombre, dans le vide ; la navette y attend l'arrière branché sur un sas à fenêtre | sourcé | actuel | 2012-06 | t30532391-017, t30532391-027, t30532391-028, t30532391-030, t17860802-014 |  |
| quai du haut du bouclier (`navette.quai_haut`) — récit | petit quai d'aspect fragile au bord de la jupe, avec deux sas ; la station pivote pour lancer les navettes vers la corolle | sourcé | actuel | 2012-06 | t30532391-111, t30532391-044, t30532391-046, t30532391-047 |  |
| entrée des navettes dans un tube du mât (`navette.sas_mat`) — récit | sas rond aux bords épaissis en bourrelet fuselé, qui ressemble à un œil ; deux paupières mobiles s'ouvrent l'une après l'autre | sourcé | actuel | 2012-06 | t30532391-066, t30532391-067, t30532391-069 |  |
| passage du mât fixe au Moyeu tournant (`navette.passage_moyeu`) — récit | hall torique ; rail circulaire, puis quatre poteaux carrés du plafond tournant saisissent la navette par les flancs et la descendent vers la périphérie | sourcé | actuel | 2012-06 | t30532391-071, t30532391-072, t30532391-077, t30532391-078, t30532391-079 |  |
| conduite dans le vide (`navette.guidage`) — récit | intelligence pilote et robots de guidage, sans contrôle de l'équipage ; transpondeur et boîtes noires | sourcé | actuel | 2012-06 | t30532391-049, t30532391-048, t30532391-050 |  |
| nombre de navettes atmosphériques (`navette.debarquement_nombre`) | ~ 12 | sourcé | actuel | 2009-10 | sp-1329-004, t17424164-020, fs-671026-016, t8516125-035 | moins de 10 (2006-05) |
| où sont les navettes atmosphériques (`navette.debarquement_place`) | sur le mât, à l'arrière | sourcé | actuel | 2009-02 | fs-671026-016, t17424164-020 |  |
| passagers d'une navette atmosphérique (`navette.debarquement_capacite`) | ≤ 100 | sourcé | envisage | 2009-10 | sp-1329-006 | 25 (2006-06) ; quelques douzaines (2008-06) |
| charge utile (`navette.debarquement_charge`) | ≈ 100 t | sourcé | envisage | 2008-06 | sp-ce55404-011 |  |
| longueur à dessiner d'une navette atmosphérique (`navette.debarquement_longueur`) | ≈ 60 m | extrapolé | actuel | 2027-01 | sp-ce55404-011 |  |
| propulsion d'une navette atmosphérique (`navette.debarquement_propulsion`) | mixte, pour le vide et l'atmosphère : turboréacteur et statoréacteur à chaleur nucléaire, puis fusée à hydrogène | sourcé | envisage | 2013-07 | fs-3011121-001, fs-3011121-003, sp-1329-005, fs-4556512-001, fs-4556512-004 | fusion (2008-06) |
| impulsion spécifique du moteur fusée (`navette.debarquement_isp`) | ~ 3000 s | sourcé | envisage | 2010-05 | fs-3011121-004 |  |
| rapport de la masse avec carburant à la masse sèche, pour atteindre l'orbite (`navette.debarquement_rapport_masse`) — planète de masse et de rayon terrestres | ~ 1,3 | sourcé | envisage | 2010-05 | fs-3011121-006 |  |
| façon de voler (`navette.debarquement_vol`) | décollage horizontal ; descente par freinage atmosphérique ; allers et retours possibles | sourcé | envisage | 2010-05 | fs-3011121-002, t8516125-037 |  |
| rotations par an pendant un débarquement (`navette.rotations`) | ≈ 200 | sourcé | envisage | 2006-06 | fs-671026-018, t8516125-031 |  |
| durée maximale d'un aller-retour entre arches (`navette.entre_arches_duree`) — en essaim | ≤ 12 h | déduit | envisage | 2014-07 | t38976009-062 |  |
| rôle des sondes éclaireuses (`sonde.eclaireuse_role`) | repérer au radar les corps trop petits pour le radar de proue, les vaporiser ou les percuter, alerter l'arche | sourcé | actuel | 2015-09 | t43293132-022, fs-4537064-025, t17527282-085, fs-3931239-024, t33436839-021 |  |
| nombre de sondes éclaireuses (`sonde.eclaireuse_nombre`) | ≈ 220 | sourcé | actuel | 2012-02 | fs-3931239-014, fs-3931239-018 |  |
| nombre de sondes qu'il faudrait avec le design actuel (`sonde.eclaireuse_nombre_actuel`) — vol libre | ≈ 25000 | déduit | actuel | 2026-05 | fs-3929258-021, fs-3929258-023, fs-3931239-012 |  |
| écart entre deux sondes éclaireuses (`sonde.eclaireuse_espacement`) | quelques milliers de kilomètres | sourcé | actuel | 2012-02 | fs-3931239-018 |  |
| distance des sondes en avant de l'arche (`sonde.eclaireuse_distance`) — pleine vitesse, 4500 km/s, évitement en 2200 s | ~ 10000000 km | sourcé | actuel | 2012-02 | fs-3929258-017 | quelques dizaines de millions de km (2009-02) |
| taille d'une sonde éclaireuse (`sonde.eclaireuse_taille`) | ≈ 10 m | déduit | envisage | 2013-02 | t33436839-019, fs-3927766-012, t17527282-021 |  |
| diamètre de la parabole d'une sonde éclaireuse (`sonde.eclaireuse_antenne`) | 10 m | sourcé | actuel | 2012-02 | fs-3931239-006 |  |
| puissance du radar d'une sonde (`sonde.eclaireuse_radar_puissance`) | 100 kW | sourcé | actuel | 2012-02 | fs-3931239-003 |  |
| longueur d'onde du radar d'une sonde (`sonde.eclaireuse_radar_longueur_onde`) | 0,1 mm | sourcé | actuel | 2012-02 | fs-3931239-005 |  |
| portée de détection d'une sonde, pour un grain de 1 mm (`sonde.eclaireuse_portee`) | ~ 2800 km | sourcé | actuel | 2012-02 | fs-3931239-012 |  |
| lignes de sondes (`sonde.eclaireuse_lignes`) | 2 | déduit | actuel | 2012-02 | fs-3931239-024, fs-3931239-025, fs-3931239-026 |  |
| composition d'une sonde éclaireuse (`sonde.eclaireuse_architecture`) | centrale électrique à fusion, plusieurs moteurs à plasma à impulsion spécifique variable, réservoir d'hydrogène, ravitaillé auprès de l'arche, parabole radar, lasers à impulsions | sourcé | envisage | 2013-02 | fs-3929534-006, fs-3929534-007, fs-3929534-008, t33436839-021 |  |
| reconnaissance de la cible (`sonde.reconnaissance_role`) | armada de sondes automatiques envoyée avant tout départ ; aucun trajet n'est tenté sans elle | sourcé | actuel | 2024-01 | t70023496-009, t60280815-002, t73105957-012, t38300570-009 |  |
| vitesse des nanosondes (`sonde.reconnaissance_vitesse`) | 0,1 c | sourcé | actuel | 2018-12 | t55290202-027, t38300570-010, t53558326-028, fs-5169701-013 |  |
| nombre de nanosondes (`sonde.reconnaissance_nombre`) | ≈ des milliers de milliards | sourcé | envisage | 2020-11 | yt-fre--_orLNM-014, t33763388-005 | des milliards (2007-07) |
| taille d'une microsonde (`sonde.reconnaissance_taille`) | ≈ de quelques microns à une centaine de microns | sourcé | envisage | 2020-11 | yt-fre--_orLNM-013, t33767417-023 | sondes décamétriques avec orbiteur d'un millier de tonnes, atterrisseurs, drones et plongeurs (2005-08) |
| attente des résultats d'une cible à 10 années-lumière (`sonde.reconnaissance_delai`) | ≈ 110 an | déduit | actuel | 2014-11 | sp-c19690-034, t40103369-013, t33763388-007 |  |
| lancement depuis l'arche, pour le voyage suivant (`sonde.reconnaissance_lancement`) | avant le freinage, par exemple par le canon électromagnétique du mât, pour profiter de la vitesse de l'arche | sourcé | envisage | 2014-05 | t38300570-008, t38300570-013, t38300570-011 |  |
| ce que font les microsondes (`sonde.reconnaissance_assemblage`) | se propulser par éjection de particules alpha, se rassembler en vol dans le faisceau d'un laser ultraviolet de 100 MW ou plus, s'assembler en antenne et en instruments, mesurer et transmettre par lentille gravitationnelle | sourcé | envisage | 2020-07 | t60280815-003, t60280815-004, t33767417-014, t33767417-034, t33767417-035 |  |
| charge utile du vaisseau qui accompagne les microsondes (`sonde.vaisseau_accompagnateur`) | ≤ 1 kt | sourcé | envisage | 2013-03 | t33767417-003, t33767417-054 |  |
| satellites d'observation autour de l'arche (`sonde.satellites`) | en orbite autour de l'arche, visités par de courts trajets spatiaux | sourcé | actuel | 2013-06 | fs-4536149-015, fs-4536149-026, t7678390-016, fs-334323-019 |  |
| arches par siècle de voyage (`flottille.ratio_alpha`) | 1 | sourcé | actuel | 2026-04 | t74552079-003, t73867083-033 |  |
| nombre d'arches d'un essaim pour 10 années-lumière (`flottille.nombre_10al`) — toute la durée comptée à c/100 | 10 | sourcé | actuel | 2026-04 | t74552079-004, t73867083-034 | 3 (2008-11) |
| nombre d'arches selon la même règle, pour le trajet type (`flottille.nombre_trajet_type`) — 1720 ans, arrondi au-dessus | 18 | déduit | actuel | 2026-04 | t74552079-003, t73867083-033 |  |
| arches gardées pour le freinage (`flottille.nombre_freinage`) — 630 ans de freinage, arrondi au-dessus | 7 | sourcé | actuel | 2026-04 | t74556255-007 |  |
| passage d'une arche à l'autre (`flottille.accostage`) | par un petit sas sur le Moyeu | sourcé | actuel | 2006-06 | fs-671108-001 |  |
| nombre d'arches à montrer (`flottille.representation`) | 1 | extrapolé | actuel | 2027-01 | t74556255-007, t74552079-004 |  |
| petits corps lancés en avant comme réserves (`stations_services.principe`) | corps de taille kilométrique, propulsés par leurs propres centrales à fusion, croisés à intervalles réguliers | sourcé | ancien | 2005-07 | fs-303324-004, fs-303324-007, fs-303324-009 |  |
