<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Géométrie, dimensions, rotation et gravité

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/geometrie.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="arche.nombre_objets"></a>nombre d'objets à symétrie de révolution (`arche.nombre_objets`) | 6 | sourcé | actuel | 2019-12 | [t58377840-001], [t58377840-002], [t58377840-005] |  | [02] |
| <a id="arche.nombre_tores"></a>nombre de tores coaxiaux (`arche.nombre_tores`) | 3 | sourcé | actuel | 2019-12 | [t58377840-002] |  |  |
| <a id="arche.symetrie"></a>ordre de la symétrie de révolution (nombre d'éléments répétés, ou l'un de ses multiples) (`arche.symetrie`) | 12 | sourcé | actuel | 2013-09 | [fs-4595042-016], [fs-3737342-014], [sp-290-007], [sp-292-074] |  | [02], [09] |
| <a id="arche.ordre_axial"></a>ordre des pièces de la poupe à la proue, configuration de départ (`arche.ordre_axial`) — A1 | pointe arrière du mât, cône arrière du bouclier d'eau, corolle motrice, jupe du bouclier d'eau, corps avec son moyeu, bouclier carburant, sphère des métaux à la pointe avant du mât | sourcé | actuel | 2026-05 | [t74653641-100], [t74653641-017], [t55774363-020], [fs-5731417-027] |  | [01], [02] |
| <a id="arche.rayon_hors_tout"></a>rayon hors tout, au bout de la corolle (`arche.rayon_hors_tout`) | 8000 m | sourcé | actuel | 2026-05 | [t74653641-097], [t55774363-021], [t49841072-026], [t42071033-045], [fs-3737252-036] | 10 km (2006-06) | [01], [02], [09], [12] |
| <a id="arche.longueur_hors_tout"></a>longueur hors tout annoncée par l'auteur (`arche.longueur_hors_tout`) | 18000 m | sourcé | actuel | 2026-05 | [t74653641-098], [t55774363-022], [t49841072-027], [t42071033-046], [fs-4597112-010] | 24000 m (2011-10) | [01], [02], [09], [20] |
| <a id="arche.longueur_tracee"></a>longueur hors tout tracée, de la pointe arrière du mât à la sphère des métaux (`arche.longueur_tracee`) | ~ 25000 m | déduit | actuel | 2019-02 | [t55774363-020], [t55774363-055] |  | [01], [02], [09], [20] |
| <a id="arche.angle_cone_ombre"></a>demi-angle du cône d'ombre qui enveloppe l'arche, de la corolle au bouclier carburant (`arche.angle_cone_ombre`) | 11 ° | sourcé | actuel | 2019-02 | [t55774363-044], [t49841072-034], [fs-5731417-003] |  | [02], [12] |
| <a id="arche.surface_exterieure"></a>surface extérieure des parois du corps, cylindre et deux fonds (`arche.surface_exterieure`) | 498 km² | sourcé | actuel | 2015-05 | [t42071033-052], [fs-4597112-016], [fs-3737252-043], [t14471860-003] |  | [02] |
| <a id="arche.surface_exterieure_tracee"></a>surface extérieure des parois du corps, avec les fonds tels qu'ils sont dessinés (`arche.surface_exterieure_tracee`) | ~ 532 km² | déduit | actuel | 2019-02 | [t55774363-027], [t55774363-028] |  | [02] |
| <a id="arche.horizon_visuel"></a>distance à laquelle le regard doit porter, critère qui dimensionne l'arche (`arche.horizon_visuel`) | ≈ 10 km | sourcé | actuel | 2026-11 | [t75582952-007], [t75583650-005], [t53525291-003], [yt-cZlJAk8DUvQ-047] |  | [01], [02], [15] |
| <a id="arche.axe_ouvert"></a>l'axe de l'arche est libre de part en part (`arche.axe_ouvert`) | on voit au travers de l'arche en regardant le long de l'axe | sourcé | actuel | 2019-12 | [t58377547-001], [t58377547-002], [sn-arche-de-gilgamesh-011] |  |  |
| <a id="arche.retournement"></a>l'arche se retourne-t-elle pour freiner ? (`arche.retournement`) | non : c'est la corolle qui passe de la poupe à la proue | sourcé | actuel | 2017-05 | [t49830828-004], [t32526944-011], [t34120938-001] |  | [01], [02] |
| <a id="arche.pesanteur_propre"></a>pesanteur due à la masse de l'arche, sur la poutre et dans la corolle (`arche.pesanteur_propre`) | ≈ 1e-06 g0 | sourcé | actuel | 2018-06 | [t53525291-053], [t38355496-012], [sn-arche-interstellaire-article-412] | 3e-05 (2007-04) | [02] |
| <a id="arche.vitesse_satellisation"></a>vitesse qui suffit pour se satelliser autour de l'arche (`arche.vitesse_satellisation`) | ~ 20 km/h | sourcé | actuel | 2009-02 | [t17421340-022], [t7643861-036] |  | [02] |
| <a id="arche.position_pointe_poupe"></a>position de la pointe arrière du mât (`arche.position_pointe_poupe`) | ~ -12400 m | déduit | actuel | 2019-02 | [t55774363-055] |  | [02] |
| <a id="arche.position_cone_arriere"></a>position du petit bout du cône arrière du bouclier d'eau (`arche.position_cone_arriere`) | ~ -12000 m | déduit | actuel | 2019-02 | [t55774363-047], [t74653641-017], [t74653641-109] |  | [02] |
| <a id="arche.rayon_cone_arriere"></a>rayon du petit bout du cône arrière du bouclier d'eau (`arche.rayon_cone_arriere`) | ~ 1000 m | déduit | actuel | 2019-02 | [t55774363-047], [t74653641-017] |  | [02], [12] |
| <a id="arche.position_bord_corolle"></a>position du bord extérieur des pétales (`arche.position_bord_corolle`) — A1, A2 et B ; +10 200 en A3 | -10200 m | déduit | actuel | 2019-02 | [t55774363-048], [t55774363-053], [t42071033-063] |  | [02], [09] |
| <a id="arche.position_bord_jupe"></a>position du bord libre de la jupe du bouclier d'eau (`arche.position_bord_jupe`) — A1, A2 et B ; +6290 en A3 | -6290 m | déduit | actuel | 2019-02 | [t55774363-046], [t42071033-073] |  | [02] |
| <a id="arche.rayon_bord_jupe"></a>rayon du bord libre de la jupe du bouclier d'eau (`arche.rayon_bord_jupe`) | 7230 m | déduit | actuel | 2019-02 | [t55774363-046], [t42071033-073] |  | [02], [12], [18] |
| <a id="arche.position_fond_bouclier"></a>position du bout intérieur du bouclier carburant, dans le creux du fond avant (`arche.position_fond_bouclier`) — A1 | 1900 m | déduit | actuel | 2019-02 | [t55774363-039] |  | [02] |
| <a id="arche.position_avant_bouclier_a1"></a>position de la face avant du bouclier carburant au départ (`arche.position_avant_bouclier_a1`) — A1, début | 10100 m | déduit | actuel | 2019-02 | [t55774363-040], [t55774363-041] |  | [02], [18] |
| <a id="arche.position_avant_bouclier_a2"></a>position de la face avant du bouclier carburant en A2 (`arche.position_avant_bouclier_a2`) — A2, début | ~ 5840 m | déduit | actuel | 2026-05 | [t74653641-051], [t74556255-048] |  | [02], [18] |
| <a id="arche.position_avant_bouclier_b"></a>position de la face avant du reste de bouclier carburant en vol libre (`arche.position_avant_bouclier_b`) — B ; à x = -5240, de l'autre côté du corps, au début de A3 | ~ 5240 m | déduit | actuel | 2026-05 | [t74653641-067], [t74556255-048] |  | [02] |
| <a id="arche.position_sphere_metaux"></a>position de la sphère des métaux, à la pointe avant du mât (`arche.position_sphere_metaux`) — A1, A2 et B ; -12 500 en A3 | ~ 12500 m | déduit | actuel | 2019-02 | [t55774363-057], [t55774363-055] |  | [02], [18] |
| <a id="arche.position_palier"></a>position du palier de poussée et de la jonction des deux fuseaux du mât (`arche.position_palier`) | 0 m | déduit | actuel | 2026-05 | [t55774363-055], [t74556255-068] |  | [02] |
| <a id="arche.position_centre_masse_a1"></a>position du centre de masse au départ (`arche.position_centre_masse_a1`) — A1, début | ~ 6300 m | déduit | actuel | 2019-02 | [t55774363-030], [t55774363-039], [t55774363-040], [t55774363-041] |  | [02] |
| <a id="arche.position_centre_masse_a2"></a>position du centre de masse au début de A2 (`arche.position_centre_masse_a2`) — A2, début | ~ 4100 m | déduit | actuel | 2026-05 | [t74653641-051], [t55774363-030] |  | [02] |
| <a id="arche.position_centre_masse_b"></a>position du centre de masse en vol libre (`arche.position_centre_masse_b`) — B ; à -2400 au début de A3, puis retour vers 0 à mesure que la glace s'épuise | ~ 2400 m | déduit | actuel | 2026-05 | [t74653641-067], [t55774363-030] |  | [02] |
| <a id="corps.longueur"></a>longueur du corps (`corps.longueur`) | 10000 m | sourcé | actuel | 2025-11 | [t73867083-008], [t60305356-001], [t55774363-024], [t42071033-048], [fs-3737252-055] | 50 km (2005-07) ; 30 km (2005-07) ; 25000 m (2005-07) | [01], [02], [03], [04], [05], [20] |
| <a id="corps.rayon"></a>rayon extérieur du corps (`corps.rayon`) | 5000 m | sourcé | actuel | 2019-02 | [t55774363-023], [t42071033-049], [t49841072-028], [fs-3737252-053], [sp-article-fr-170] | diamètre 50 km (2005-07) ; 7500 m (2005-07) ; 3 km (2005-07) ; 2500 m (2005-07) | [01], [02], [03], [04], [20] |
| <a id="corps.forme"></a>forme du corps (`corps.forme`) | cylindre droit dont les deux bouts sont creusés par des fonds rentrants, bombés vers l'intérieur, qui se rejoignent en un col étroit sur l'axe | sourcé | actuel | 2019-02 | [t55774363-026], [t55774363-027], [t42071033-047], [t42071033-055], [sp-989-001] | cylindre à fonds plats (2005-07) ; cylindre à fond avant plat et cône arrière (2005-07) ; diabolo à coins arrondis et flancs presque droits (2005-11) | [02], [20] |
| <a id="corps.longueur_col"></a>longueur du col, partie droite près de l'axe entre les deux fonds (`corps.longueur_col`) | 3800 m | sourcé | actuel | 2019-02 | [t55774363-033], [t49841072-030], [fs-5731417-009], [t42071033-058], [fs-4597112-018] | 4 km (2008-07) | [02], [09] |
| <a id="corps.profondeur_fond"></a>profondeur de chaque fond rentrant (`corps.profondeur_fond`) | 3100 m | déduit | actuel | 2019-02 | [t55774363-024], [t55774363-033] |  | [02] |
| <a id="corps.rayon_col"></a>rayon du col sur l'axe (`corps.rayon_col`) | ~ 500 m | déduit | actuel | 2015-05 | [t42071033-057], [fs-3737252-047] |  | [02], [03] |
| <a id="corps.rayon_col_face_air"></a>rayon du col, face côté air (`corps.rayon_col_face_air`) | ~ 546 m | extrapolé | actuel |  |  |  | [02] |
| <a id="corps.profil_fond"></a>profil d'un fond rentrant : couples [rayon, profondeur sous la face du corps] (`corps.profil_fond`) | [5000, 0], [4900, 20], [4800, 80], [4700, 250], [4600, 500], [4500, 730], [4250, 1150], [4000, 1460], [3500, 1930], [3000, 2260], [2500, 2490], [2000, 2680], [1500, 2820], [1000, 2940], [500, 3100] m | déduit | actuel | 2019-02 | [t55774363-027], [t42071033-055] |  | [02], [03] |
| <a id="corps.hauteur_moyeu"></a>distance r du Moyeu à la paroi extérieure (`corps.hauteur_moyeu`) | 4550 m | sourcé | actuel | 2015-05 | [t42071033-050], [t33552392-041], [fs-3737252-054], [sn-arche-de-gilgamesh-084] | 3650 m (2013-09) | [02], [17] |
| <a id="corps.surface_sol"></a>surface du sol, face intérieure du cylindre (`corps.surface_sol`) | ~ 314 km² | sourcé | actuel | 2020-07 | [t60305356-002], [t55774363-028], [t42071033-053], [fs-1798428-004], [cs-87980-004], [t17402603-014] | 5000 km² (2005-07) ; 600 km² (2005-08) ; 160 km² (2006-02) | [02], [04], [16], [20] |
| <a id="corps.circonference"></a>circonférence du corps (`corps.circonference`) | 31,4 km | sourcé | actuel | 2020-01 | [t58487733-068], [t41618608-007], [cs-111969-066], [sp-1261-067] |  | [02], [04], [05], [17] |
| <a id="corps.volume"></a>volume intérieur du corps (`corps.volume`) | ~ 610 km³ | sourcé | actuel | 2019-02 | [t55774363-032], [t42071033-051], [fs-5731417-012], [t49841072-039], [fs-3737252-056] |  | [02] |
| <a id="corps.volume_trace"></a>volume intérieur du corps avec les fonds tels qu'ils sont dessinés (`corps.volume_trace`) | ~ 510 km³ | déduit | actuel | 2019-02 | [t55774363-027], [t55774363-026] |  | [02], [07] |
| <a id="corps.distance_antipode"></a>distance du sol à l'antipode, vu au-dessus de la tête (`corps.distance_antipode`) | 10 km | sourcé | actuel | 2026-11 | [t75583650-005], [sp-c8267-010] |  | [02], [07] |
| <a id="corps.pesanteur_sol"></a>pesanteur au sol, produite par la rotation (`corps.pesanteur_sol`) | 9,81 m/s² | sourcé | actuel | 2016-11 | [fs-5744626-048], [t40113687-001], [sn-arche-interstellaire-article-183], [fs-1798321-003], [t10099649-003] |  | [02] |
| <a id="corps.vitesse_angulaire"></a>vitesse angulaire du corps et du Moyeu (`corps.vitesse_angulaire`) | ~ 0,044 rad/s | sourcé | actuel | 2012-08 | [sn-arche-interstellaire-article-185], [fs-1797770-005], [t11996177-023], [t8818089-005] |  | [02] |
| <a id="corps.periode_rotation"></a>durée d'un tour (`corps.periode_rotation`) | 142 s | sourcé | actuel | 2012-08 | [sn-arche-interstellaire-article-186] | 448 s (2005-07) ; 174 s (2005-07) | [01], [02] |
| <a id="corps.frequence_rotation"></a>tours par minute (`corps.frequence_rotation`) | ~ 0,4 tr/min | sourcé | actuel | 2008-04 | [t14640506-001] |  | [02] |
| <a id="corps.vitesse_tangentielle"></a>vitesse du sol due à la rotation (`corps.vitesse_tangentielle`) | ~ 220 m/s | sourcé | actuel | 2013-03 | [t33744811-004], [t10144871-001] |  | [02], [17] |
| <a id="corps.sens_rotation"></a>sens de rotation (`corps.sens_rotation`) | antihoraire vu de la poupe, le sol avance vers l'est | déduit | actuel | 2020-01 | [t58487733-032], [fs-5744623-012], [fs-1797770-027], [fs-3737252-116] |  | [02], [05] |
| <a id="corps.moment_inertie"></a>moment d'inertie du corps (`corps.moment_inertie`) | ≈ 3,5e+20 kg·m² | sourcé | actuel | 2017-05 | [t49830828-003] | 3,9e+20 kg·m² (2006-06) ; 2,5e+20 kg·m² (2012-02) | [02], [09] |
| <a id="corps.duree_chute"></a>durée d'une chute libre, du centre jusqu'à l'ouverture du parachute à 500 m (`corps.duree_chute`) | ~ 250 s | sourcé | actuel | 2013-03 | [t33711467-008], [t10108701-001] |  | [02] |
| <a id="corps.vitesse_impact"></a>vitesse à l'impact d'une chute libre sans parachute (`corps.vitesse_impact`) | ~ 35 m/s | sourcé | actuel | 2013-03 | [t33711467-015], [t10108701-007] |  | [02] |
| <a id="corps.puissance_entretien"></a>puissance électrique continue pour l'entretien du corps, parois et écosystème (`corps.puissance_entretien`) | ≈ 100 GW | sourcé | actuel | 2026-11 | [t75539719-001] |  | [11], [18] |
| <a id="corps.temperature_rayonnement"></a>température de rayonnement du corps (`corps.temperature_rayonnement`) | ~ 288 K | déduit | actuel | 2019-07 | [t56979229-006] | 280 K (2015-09) | [11] |
| <a id="corps.puissance_rayonnee"></a>chaleur évacuée par rayonnement au niveau du corps (`corps.puissance_rayonnee`) | ~ 200 GW | sourcé | actuel | 2019-07 | [t56979229-005] | 100000000000 W (2015-09) | [01], [11] |
| <a id="moyeu.definition"></a>ce qu'est le Moyeu (`moyeu.definition`) | tube pressurisé et habité en micropesanteur, logé dans le col du corps, autour du mât et de sa cage | sourcé | actuel | 2019-07 | [t57003057-003], [t57003057-035], [fs-4595042-011], [t30748051-082], [sn-arche-de-gilgamesh-007] |  | [02] |
| <a id="moyeu.longueur"></a>longueur du Moyeu (`moyeu.longueur`) | ~ 3000 m | sourcé | actuel | 2019-07 | [t57003057-004] | 10 km (2005-07) ; 1 km (2006-05) ; 4000 m (2008-12) ; 1270 m (2009-02) ; 1700 m (2010-12) | [01], [02], [09], [13] |
| <a id="moyeu.rayon_exterieur"></a>rayon extérieur du Moyeu (`moyeu.rayon_exterieur`) | ~ 450 m | sourcé | actuel | 2019-07 | [t57003057-005], [fs-2052272-005] | diamètre 500 m (2006-05) ; diamètre extérieur 350 m (2009-02) ; diamètre 700 m (2010-12) | [01], [02], [13] |
| <a id="moyeu.jeu_col"></a>jeu entre la face extérieure du Moyeu et la paroi du col où il est logé (`moyeu.jeu_col`) | ~ 50 m | extrapolé | actuel |  |  |  |  |
| <a id="moyeu.rayon_interieur"></a>rayon intérieur du Moyeu (`moyeu.rayon_interieur`) | ~ 250 m | sourcé | actuel | 2019-07 | [t57003057-006] |  | [02] |
| <a id="moyeu.diametre_evidement"></a>cote b : diamètre de l'ouverture axiale, au bout du col et à la petite base du bouclier carburant (`moyeu.diametre_evidement`) | ~ 1000 m | sourcé | actuel | 2015-05 | [t42071033-057], [fs-3737252-047] | 1400 m (2013-09) | [02] |
| <a id="moyeu.volume_interieur"></a>volume intérieur disponible du Moyeu (`moyeu.volume_interieur`) | ~ 1,25 km³ | sourcé | actuel | 2019-07 | [t57003057-021] | 1 km³ (2005-08) | [02], [07] |
| <a id="moyeu.nombre_niveaux"></a>nombre de niveaux concentriques du Moyeu (`moyeu.nombre_niveaux`) | 20 | sourcé | actuel | 2010-12 | [fs-3338405-018], [t17424164-011] | 200 (2005-08) ; 25 (2010-10) | [02] |
| <a id="moyeu.hauteur_niveau"></a>hauteur d'un niveau du Moyeu (`moyeu.hauteur_niveau`) | 10 m | sourcé | actuel | 2010-10 | [fs-3230222-004] | 5 m (2005-08) | [02] |
| <a id="moyeu.surface_developpee"></a>surface développée des niveaux du Moyeu (`moyeu.surface_developpee`) | ≈ 100 km² | sourcé | actuel | 2010-12 | [fs-3338405-017], [t17424164-014] | 30 km² (2010-10) | [02] |
| <a id="moyeu.pesanteur_max"></a>pesanteur au niveau le plus extérieur du Moyeu (`moyeu.pesanteur_max`) | 0,09 g0 | sourcé | actuel | 2010-10 | [fs-3230222-006] | 0,045 à 0,067 g0 (2006-06) ; 0,01 g0 (2007-12) ; 0,14 g0 (2013-09) | [02] |
| <a id="moyeu.pesanteur_min"></a>pesanteur au niveau le plus intérieur du Moyeu (`moyeu.pesanteur_min`) | 0,05 g0 | déduit | actuel | 2019-07 | [t57003057-006] |  | [02] |
| <a id="moyeu.rotation"></a>rotation du Moyeu (`moyeu.rotation`) | solidaire du corps ; seuls le mât et ce qu'il porte sont fixes | sourcé | actuel | 2013-09 | [fs-4595042-048], [sn-arche-de-gilgamesh-008], [fs-1445172-001], [t8818089-004] | fixe, le corps tournant autour de lui (2006-02) | [02] |
| <a id="moyeu.separation"></a>séparation entre le Moyeu et le corps (`moyeu.separation`) | un vide | sourcé | actuel | 2016-11 | [fs-5744626-046], [t44357407-047] |  | [02] |
| <a id="moyeu.materiau"></a>matériau du Moyeu (`moyeu.materiau`) | carbone ; structure non organique, fabriquée de toutes pièces | sourcé | actuel | 2015-09 | [pdf-t43183187-01-173], [t7647180-003] |  | [02] |
| <a id="rotor_contrarotatif.nombre_masselottes"></a>nombre de masselottes du rotor contrarotatif (`rotor_contrarotatif.nombre_masselottes`) | 24 | sourcé | envisage | 2012-02 | [fs-3927736-005] |  | [02] |
| <a id="rotor_contrarotatif.masse_masselotte"></a>masse d'une masselotte (`rotor_contrarotatif.masse_masselotte`) | 1 Mt | sourcé | envisage | 2012-02 | [fs-3927736-006] |  | [02] |
| <a id="rotor_contrarotatif.rayon"></a>rayon du cercle des masselottes (`rotor_contrarotatif.rayon`) | ~ 100 km | sourcé | envisage | 2012-02 | [fs-3927736-008] |  | [02] |
| <a id="rotor_contrarotatif.tension_cable"></a>tension dans le câble d'une masselotte (`rotor_contrarotatif.tension_cable`) | 200 GN | sourcé | envisage | 2012-02 | [fs-3927736-012] |  | [02] |

[cs-111969-066]: references-astronautique.md#cs-111969-066
[cs-87980-004]: references-astronautique.md#cs-87980-004
[fs-1445172-001]: references-futura-2007.md#fs-1445172-001
[fs-1797770-005]: references-futura-2008.md#fs-1797770-005
[fs-1797770-027]: references-futura-2008.md#fs-1797770-027
[fs-1798321-003]: references-futura-2008.md#fs-1798321-003
[fs-1798428-004]: references-futura-2008.md#fs-1798428-004
[fs-2052272-005]: references-futura-2008.md#fs-2052272-005
[fs-3230222-004]: references-futura-2010.md#fs-3230222-004
[fs-3230222-006]: references-futura-2010.md#fs-3230222-006
[fs-3338405-017]: references-futura-2010.md#fs-3338405-017
[fs-3338405-018]: references-futura-2010.md#fs-3338405-018
[fs-3737252-036]: references-futura-2011.md#fs-3737252-036
[fs-3737252-043]: references-futura-2011.md#fs-3737252-043
[fs-3737252-047]: references-futura-2011.md#fs-3737252-047
[fs-3737252-053]: references-futura-2011.md#fs-3737252-053
[fs-3737252-054]: references-futura-2011.md#fs-3737252-054
[fs-3737252-055]: references-futura-2011.md#fs-3737252-055
[fs-3737252-056]: references-futura-2011.md#fs-3737252-056
[fs-3737252-116]: references-futura-2011.md#fs-3737252-116
[fs-3737342-014]: references-futura-2011.md#fs-3737342-014
[fs-3927736-005]: references-futura-2012.md#fs-3927736-005
[fs-3927736-006]: references-futura-2012.md#fs-3927736-006
[fs-3927736-008]: references-futura-2012.md#fs-3927736-008
[fs-3927736-012]: references-futura-2012.md#fs-3927736-012
[fs-4595042-011]: references-futura-2013.md#fs-4595042-011
[fs-4595042-016]: references-futura-2013.md#fs-4595042-016
[fs-4595042-048]: references-futura-2013.md#fs-4595042-048
[fs-4597112-010]: references-futura-2013.md#fs-4597112-010
[fs-4597112-016]: references-futura-2013.md#fs-4597112-016
[fs-4597112-018]: references-futura-2013.md#fs-4597112-018
[fs-5731417-003]: references-futura-2016.md#fs-5731417-003
[fs-5731417-009]: references-futura-2016.md#fs-5731417-009
[fs-5731417-012]: references-futura-2016.md#fs-5731417-012
[fs-5731417-027]: references-futura-2016.md#fs-5731417-027
[fs-5744623-012]: references-futura-2016.md#fs-5744623-012
[fs-5744626-046]: references-futura-2016.md#fs-5744626-046
[fs-5744626-048]: references-futura-2016.md#fs-5744626-048
[pdf-t43183187-01-173]: references-pdf.md#pdf-t43183187-01-173
[sn-arche-de-gilgamesh-007]: references-pages.md#sn-arche-de-gilgamesh-007
[sn-arche-de-gilgamesh-008]: references-pages.md#sn-arche-de-gilgamesh-008
[sn-arche-de-gilgamesh-011]: references-pages.md#sn-arche-de-gilgamesh-011
[sn-arche-de-gilgamesh-084]: references-pages.md#sn-arche-de-gilgamesh-084
[sn-arche-interstellaire-article-183]: references-pages.md#sn-arche-interstellaire-article-183
[sn-arche-interstellaire-article-185]: references-pages.md#sn-arche-interstellaire-article-185
[sn-arche-interstellaire-article-186]: references-pages.md#sn-arche-interstellaire-article-186
[sn-arche-interstellaire-article-412]: references-pages.md#sn-arche-interstellaire-article-412
[sp-1261-067]: references-strangepaths.md#sp-1261-067
[sp-290-007]: references-strangepaths.md#sp-290-007
[sp-292-074]: references-strangepaths.md#sp-292-074
[sp-989-001]: references-strangepaths.md#sp-989-001
[sp-article-fr-170]: references-pages.md#sp-article-fr-170
[sp-c8267-010]: references-strangepaths.md#sp-c8267-010
[t10099649-003]: references-hfr-2006.md#t10099649-003
[t10108701-001]: references-hfr-2006.md#t10108701-001
[t10108701-007]: references-hfr-2006.md#t10108701-007
[t10144871-001]: references-hfr-2006.md#t10144871-001
[t11996177-023]: references-hfr-2007.md#t11996177-023
[t14471860-003]: references-hfr-2008.md#t14471860-003
[t14640506-001]: references-hfr-2008.md#t14640506-001
[t17402603-014]: references-hfr-2009.md#t17402603-014
[t17421340-022]: references-hfr-2009.md#t17421340-022
[t17424164-011]: references-hfr-2009.md#t17424164-011
[t17424164-014]: references-hfr-2009.md#t17424164-014
[t30748051-082]: references-hfr-2012.md#t30748051-082
[t32526944-011]: references-hfr-2012.md#t32526944-011
[t33552392-041]: references-hfr-2013.md#t33552392-041
[t33711467-008]: references-hfr-2013.md#t33711467-008
[t33711467-015]: references-hfr-2013.md#t33711467-015
[t33744811-004]: references-hfr-2013.md#t33744811-004
[t34120938-001]: references-hfr-2013.md#t34120938-001
[t38355496-012]: references-hfr-2014.md#t38355496-012
[t40113687-001]: references-hfr-2014.md#t40113687-001
[t41618608-007]: references-hfr-2015.md#t41618608-007
[t42071033-045]: references-hfr-2015.md#t42071033-045
[t42071033-046]: references-hfr-2015.md#t42071033-046
[t42071033-047]: references-hfr-2015.md#t42071033-047
[t42071033-048]: references-hfr-2015.md#t42071033-048
[t42071033-049]: references-hfr-2015.md#t42071033-049
[t42071033-050]: references-hfr-2015.md#t42071033-050
[t42071033-051]: references-hfr-2015.md#t42071033-051
[t42071033-052]: references-hfr-2015.md#t42071033-052
[t42071033-053]: references-hfr-2015.md#t42071033-053
[t42071033-055]: references-hfr-2015.md#t42071033-055
[t42071033-057]: references-hfr-2015.md#t42071033-057
[t42071033-058]: references-hfr-2015.md#t42071033-058
[t42071033-063]: references-hfr-2015.md#t42071033-063
[t42071033-073]: references-hfr-2015.md#t42071033-073
[t44357407-047]: references-hfr-2015.md#t44357407-047
[t49830828-003]: references-hfr-2017.md#t49830828-003
[t49830828-004]: references-hfr-2017.md#t49830828-004
[t49841072-026]: references-hfr-2017.md#t49841072-026
[t49841072-027]: references-hfr-2017.md#t49841072-027
[t49841072-028]: references-hfr-2017.md#t49841072-028
[t49841072-030]: references-hfr-2017.md#t49841072-030
[t49841072-034]: references-hfr-2017.md#t49841072-034
[t49841072-039]: references-hfr-2017.md#t49841072-039
[t53525291-003]: references-hfr-2018.md#t53525291-003
[t53525291-053]: references-hfr-2018.md#t53525291-053
[t55774363-020]: references-hfr-2019.md#t55774363-020
[t55774363-021]: references-hfr-2019.md#t55774363-021
[t55774363-022]: references-hfr-2019.md#t55774363-022
[t55774363-023]: references-hfr-2019.md#t55774363-023
[t55774363-024]: references-hfr-2019.md#t55774363-024
[t55774363-026]: references-hfr-2019.md#t55774363-026
[t55774363-027]: references-hfr-2019.md#t55774363-027
[t55774363-028]: references-hfr-2019.md#t55774363-028
[t55774363-030]: references-hfr-2019.md#t55774363-030
[t55774363-032]: references-hfr-2019.md#t55774363-032
[t55774363-033]: references-hfr-2019.md#t55774363-033
[t55774363-039]: references-hfr-2019.md#t55774363-039
[t55774363-040]: references-hfr-2019.md#t55774363-040
[t55774363-041]: references-hfr-2019.md#t55774363-041
[t55774363-044]: references-hfr-2019.md#t55774363-044
[t55774363-046]: references-hfr-2019.md#t55774363-046
[t55774363-047]: references-hfr-2019.md#t55774363-047
[t55774363-048]: references-hfr-2019.md#t55774363-048
[t55774363-053]: references-hfr-2019.md#t55774363-053
[t55774363-055]: references-hfr-2019.md#t55774363-055
[t55774363-057]: references-hfr-2019.md#t55774363-057
[t56979229-005]: references-hfr-2019.md#t56979229-005
[t56979229-006]: references-hfr-2019.md#t56979229-006
[t57003057-003]: references-hfr-2019.md#t57003057-003
[t57003057-004]: references-hfr-2019.md#t57003057-004
[t57003057-005]: references-hfr-2019.md#t57003057-005
[t57003057-006]: references-hfr-2019.md#t57003057-006
[t57003057-021]: references-hfr-2019.md#t57003057-021
[t57003057-035]: references-hfr-2019.md#t57003057-035
[t58377547-001]: references-hfr-2019.md#t58377547-001
[t58377547-002]: references-hfr-2019.md#t58377547-002
[t58377840-001]: references-hfr-2019.md#t58377840-001
[t58377840-002]: references-hfr-2019.md#t58377840-002
[t58377840-005]: references-hfr-2019.md#t58377840-005
[t58487733-032]: references-hfr-2020.md#t58487733-032
[t58487733-068]: references-hfr-2020.md#t58487733-068
[t60305356-001]: references-hfr-2020.md#t60305356-001
[t60305356-002]: references-hfr-2020.md#t60305356-002
[t73867083-008]: references-hfr-2025.md#t73867083-008
[t74556255-048]: references-hfr-2026.md#t74556255-048
[t74556255-068]: references-hfr-2026.md#t74556255-068
[t74653641-017]: references-hfr-2026.md#t74653641-017
[t74653641-051]: references-hfr-2026.md#t74653641-051
[t74653641-067]: references-hfr-2026.md#t74653641-067
[t74653641-097]: references-hfr-2026.md#t74653641-097
[t74653641-098]: references-hfr-2026.md#t74653641-098
[t74653641-100]: references-hfr-2026.md#t74653641-100
[t74653641-109]: references-hfr-2026.md#t74653641-109
[t75539719-001]: references-hfr-2026.md#t75539719-001
[t75582952-007]: references-hfr-2026.md#t75582952-007
[t75583650-005]: references-hfr-2026.md#t75583650-005
[t7643861-036]: references-hfr-2006.md#t7643861-036
[t7647180-003]: references-hfr-2006.md#t7647180-003
[t8818089-004]: references-hfr-2006.md#t8818089-004
[t8818089-005]: references-hfr-2006.md#t8818089-005
[yt-cZlJAk8DUvQ-047]: references-pages.md#yt-cZlJAk8DUvQ-047
[01]: ../01-vue-d-ensemble.md
[02]: ../02-geometrie-et-rotation.md
[03]: ../03-paroi-et-structure.md
[04]: ../04-sol-et-ocean.md
[05]: ../05-carte-interieure.md
[07]: ../07-climat-et-vivant.md
[09]: ../09-corolle-mat-et-palier.md
[11]: ../11-energie-et-chaleur.md
[12]: ../12-protection-et-risques.md
[13]: ../13-construction-et-croissance.md
[15]: ../15-principes-de-conception.md
[16]: ../16-arrivee.md
[17]: ../17-population-et-vie-a-bord.md
[18]: ../18-liaisons-et-vaisseaux-annexes.md
[20]: ../20-chronologie.md
