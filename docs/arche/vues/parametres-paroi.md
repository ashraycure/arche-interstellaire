<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Paramètres — Paroi et structure

[Retour à la documentation](../README.md) · [Tous les paramètres](parametres.md)

Tiré de `docs/arche/parametres/paroi.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. « Documents » : ceux qui citent le paramètre.

| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |
|---|---|---|---|---|---|---|---|
| <a id="paroi.materiau"></a>matériau de la paroi (`paroi.materiau`) | fibres végétales vivantes et bois gorgé d'eau, sur un squelette de carbone | sourcé | actuel | 2026-11 | [t75582952-002], [t69818521-001], [t66225992-003], [t32529899-002], [t55774363-006] | deux parois végétales et, entre elles, un manteau de remblais cométaires deux fois plus épais (2005-07) | [20] |
| <a id="paroi.nombre_parois"></a>nombre de parois du corps (`paroi.nombre_parois`) | 3 | sourcé | actuel | 2013-03 | [t33552392-001], [sn-arche-de-gilgamesh-030], [fs-3737252-012] |  | [03] |
| <a id="paroi.densite"></a>masse volumique moyenne du bois de la paroi (`paroi.densite`) | 800 kg/m³ | sourcé | actuel | 2015-04 | [t41618608-009], [t8465833-016], [t7798987-026] | 1000 kg/m³ (2005-07) ; 700 kg/m³ (2006-06) | [03] |
| <a id="paroi.part_eau"></a>teneur en eau de la paroi (`paroi.part_eau`) | ~ 50 % | sourcé | actuel | 2015-09 | [t43299857-014], [fs-313833-005] |  |  |
| <a id="paroi.masse_surfacique"></a>masse de paroi par unité de surface du sol (`paroi.masse_surfacique`) | ~ 40 t/m² | déduit | actuel | 2022-06 | [t66225992-002], [t41618608-009] |  | [03] |
| <a id="paroi.nombre_cellules"></a>nombre de cellules végétales (`paroi.nombre_cellules`) | ≈ 1e+23 | sourcé | actuel | 2014-11 | [t40103934-002] | 2,4e+23 (2012-07) | [03] |
| <a id="paroi.surpression"></a>surpression d'air à contenir (`paroi.surpression`) | 1 bar | sourcé | actuel | 2009-02 | [t17527523-005], [t8516125-003] |  |  |
| <a id="paroi.hublots"></a>hublots (`paroi.hublots`) | aucun | sourcé | actuel | 2026-11 | [t75582952-004], [t33779529-001], [t27342949-025], [fs-357519-005] |  | [01], [03], [14] |
| <a id="paroi.principe_structure"></a>principe de structure (`paroi.principe_structure`) | tout travaille en tension ; la paroi ne supporte pas la compression | sourcé | actuel | 2026-11 | [t75582952-001], [t75582952-003], [t58557802-001], [t49830828-009] |  | [03] |
| <a id="paroi.tenue_sans_energie"></a>durée de tenue des parois sans apport d'énergie (`paroi.tenue_sans_energie`) | ≈ 100 à 200 an | sourcé | envisage | 2015-09 | [t43299857-010] |  |  |
| <a id="paroi_perimetrique.epaisseur"></a>épaisseur de la paroi, de l'océan au vide (`paroi_perimetrique.epaisseur`) | ~ 50 m | sourcé | actuel | 2022-06 | [t66225992-002], [fs-5752025-002], [fs-5749767-004], [t41618608-010], [t34646183-001] | 100 m (2006-02) ; 60 m (2006-05) ; 30 m (2007-01) ; 40 m (2009-10) | [01], [03], [12], [20] |
| <a id="paroi_perimetrique.rayon_interieur"></a>rayon de la face intérieure de la paroi, fond de l'océan (`paroi_perimetrique.rayon_interieur`) | 4950 m | déduit | actuel | 2022-06 | [t66225992-002], [t42071033-049] |  | [02], [03] |
| <a id="paroi_perimetrique.nombre_rangs"></a>nombre de rangs de torons périmétriques (`paroi_perimetrique.nombre_rangs`) | 10 | sourcé | actuel | 2009-10 | [sp-1316-043], [cs-111968-017], [sp-1247-009] | 6 (2006-05) ; 12 (2008-06) | [03] |
| <a id="paroi_perimetrique.epaisseur_rangs"></a>épaisseur des dix rangs périmétriques emboîtés (`paroi_perimetrique.epaisseur_rangs`) | ~ 40 m | sourcé | actuel | 2009-10 | [sp-1316-045], [cs-111968-019] |  | [03] |
| <a id="paroi_perimetrique.motif"></a>répartition des rangs autour des deux bandes de torons radiaux (`paroi_perimetrique.motif`) | 4-2-4 | sourcé | actuel | 2009-10 | [sp-1316-048], [sp-1316-047], [sp-1316-054] |  | [03] |
| <a id="paroi_perimetrique.epaisseur_bande_radiale"></a>épaisseur d'une bande de torons radiaux passant dans la paroi périmétrique (`paroi_perimetrique.epaisseur_bande_radiale`) | 8 m | sourcé | actuel | 2009-10 | [sp-1316-054], [sp-1316-052] |  | [03] |
| <a id="paroi_perimetrique.coupe_dessin"></a>coupe à dessiner, de l'espace vers l'océan : couples [couche, épaisseur en mètres] (`paroi_perimetrique.coupe_dessin`) | ['épiderme de bitume', 0.5], ['4 rangs de torons périmétriques', 16.2], ['bande de torons radiaux, suite de la paroi externe des fonds', 4.5], ['2 rangs de torons périmétriques', 8.4], ['bande de torons radiaux, suite de la paroi interne des fonds', 4.5], ['4 rangs de torons périmétriques', 16.2] | extrapolé | actuel | 2022-06 | [sp-1316-048], [sp-1316-045], [fs-3737252-099], [t66225992-002] |  | [03] |
| <a id="paroi_perimetrique.disposition"></a>disposition des torons dans la paroi périmétrique (`paroi_perimetrique.disposition`) | en travers de l'axe, le long du périmètre ; empilement hexagonal compact, rangs en quinconce | sourcé | actuel | 2017-07 | [t50363041-017], [t50363041-014], [fs-4598027-013], [t32528633-002], [sp-1316-046] |  | [03] |
| <a id="paroi_perimetrique.role"></a>ce que porte la paroi périmétrique (`paroi_perimetrique.role`) | son poids, celui de l'océan et une partie de celui des torons radiaux ; elle rayonne la chaleur du corps vers l'espace | sourcé | actuel | 2013-03 | [t33552392-003], [t33552392-004], [sn-arche-de-gilgamesh-033], [sp-1316-042] |  | [03] |
| <a id="paroi_perimetrique.contrainte"></a>contrainte de traction dans la paroi périmétrique, poids de la paroi et de l'océan (`paroi_perimetrique.contrainte`) | 64 MPa | déduit | actuel | 2015-04 | [t41618608-010], [t41618608-009], [t41618608-003] |  | [03] |
| <a id="paroi_perimetrique.contrainte_air"></a>contrainte ajoutée par la pression de l'air (`paroi_perimetrique.contrainte_air`) | 10 MPa | déduit | actuel | 2009-02 | [t17527523-005] |  | [03] |
| <a id="paroi_perimetrique.coefficient_securite"></a>coefficient de sécurité sur la résistance à la traction (`paroi_perimetrique.coefficient_securite`) | 6 | sourcé | actuel | 2006-02 | [t7768935-009], [t7768935-010] | 8 (2005-07) | [03] |
| <a id="paroi_radiale.nombre"></a>nombre de parois radiales, les fonds du corps (`paroi_radiale.nombre`) | 2 | sourcé | actuel | 2011-10 | [fs-3737252-023], [cs-113884-001] |  |  |
| <a id="paroi_radiale.nombre_epaisseurs"></a>nombre d'épaisseurs de chaque paroi radiale (`paroi_radiale.nombre_epaisseurs`) | 2 | sourcé | actuel | 2013-03 | [sp-1316-049], [t33552392-011] |  | [12] |
| <a id="paroi_radiale.nombre_rangs"></a>nombre de rangs de torons dans chacune des deux épaisseurs (`paroi_radiale.nombre_rangs`) | 2 | sourcé | actuel | 2009-10 | [sp-1316-051] | 3 (2008-06) | [03] |
| <a id="paroi_radiale.epaisseur_unitaire"></a>épaisseur de chacune des deux épaisseurs (`paroi_radiale.epaisseur_unitaire`) | 8 m | sourcé | actuel | 2009-10 | [sp-1316-052] |  | [03], [12] |
| <a id="paroi_radiale.epaisseur_totale"></a>épaisseur totale d'une paroi radiale, vide compris (`paroi_radiale.epaisseur_totale`) | ~ 45 m | sourcé | actuel | 2009-10 | [sp-1316-053] |  | [02], [03] |
| <a id="paroi_radiale.surface"></a>surface d'un fond, valeur de l'auteur (`paroi_radiale.surface`) | 92 km² | sourcé | actuel | 2019-02 | [t55774363-029], [t42071033-054], [fs-5731417-015], [t33552392-029], [fs-3737252-042] |  | [03] |
| <a id="paroi_radiale.surface_tracee"></a>surface d'un fond tel qu'il est dessiné (`paroi_radiale.surface_tracee`) | 109 km² | déduit | actuel | 2019-02 | [t55774363-027] |  | [02], [03] |
| <a id="paroi_radiale.hauteur"></a>hauteur des fonds, du col au sol (`paroi_radiale.hauteur`) | ~ 4500 m | sourcé | actuel | 2007-02 | [sp-292-062], [t10503624-053] |  | [03] |
| <a id="paroi_radiale.longueur_developpee"></a>longueur d'un toron radial du col au sol, en suivant le profil (`paroi_radiale.longueur_developpee`) | ~ 5750 m | déduit | actuel | 2019-02 | [t55774363-027] |  | [03] |
| <a id="paroi_radiale.profil"></a>loi du profil des fonds (`paroi_radiale.profil`) | courbe de la corde à sauter, un sinus de Jacobi (sn), qu'un sinus classique approche très bien | sourcé | actuel | 2019-12 | [t58376906-001], [t58376906-002], [fs-4598027-009], [t33552392-013], [t33552392-014] | chaînette de révolution (quasi-alysséide) (2007-02) | [02], [03] |
| <a id="paroi_radiale.rayon_arrondi_externe"></a>rayon de l'arrondi entre un fond et le cylindre, épaisseur externe (`paroi_radiale.rayon_arrondi_externe`) | 40 m | extrapolé | actuel | 2007-02 | [sp-article-fr-312] |  | [03] |
| <a id="paroi_radiale.rayon_arrondi_interne"></a>rayon de l'arrondi entre un fond et le cylindre, épaisseur interne (`paroi_radiale.rayon_arrondi_interne`) | 35 m | extrapolé | actuel | 2007-02 | [sp-article-fr-312] |  | [03] |
| <a id="paroi_radiale.disposition"></a>disposition des torons radiaux (`paroi_radiale.disposition`) | en soleil, du col vers le sol ; aucun toron en cercle dans les fonds | sourcé | actuel | 2013-09 | [sp-1316-080], [t10503624-072], [fs-2052272-009], [fs-4598027-008] | douze panneaux de deux couches en chevrons à 30° (2006-05) | [03] |
| <a id="paroi_radiale.role"></a>ce que portent les parois radiales (`paroi_radiale.role`) | leur seul poids ; elles reposent sur la paroi périmétrique sans la tirer vers l'axe, assurent l'étanchéité et amènent l'eau et la chaleur depuis le centre | sourcé | actuel | 2013-09 | [fs-4598027-006], [fs-4598027-007], [fs-4598027-010], [t33552392-012], [sp-1316-079] |  | [03] |
| <a id="paroi_radiale.portee_equivalente"></a>hauteur équivalente sous pesanteur terrestre (`paroi_radiale.portee_equivalente`) | 2250 m | sourcé | actuel | 2007-02 | [sp-292-063], [t10503624-054] |  |  |
| <a id="paroi_radiale.contrainte"></a>contrainte au sommet d'un toron radial pendu sous son propre poids (`paroi_radiale.contrainte`) | 19 MPa | déduit | actuel | 2007-02 | [sp-292-062], [sp-292-061] |  | [03] |
| <a id="paroi_radiale.temperature_min"></a>température minimale des parois radiales, le toit froid (`paroi_radiale.temperature_min`) | ≥ 0 °C | sourcé | actuel | 2013-02 | [t33454126-034] |  | [03] |
| <a id="paroi_axiale.definition"></a>paroi axiale (`paroi_axiale.definition`) | tunnel central de petit diamètre, double lui aussi, qui porte son poids et une partie de celui des parois radiales | sourcé | actuel | 2013-09 | [fs-4595042-042], [t33552392-009], [t33552392-010], [sn-arche-interstellaire-article-242], [sp-292-048] |  | [03] |
| <a id="paroi_axiale.epaisseur"></a>épaisseur de la paroi axiale, vide compris (`paroi_axiale.epaisseur`) | 46 m | extrapolé | actuel | 2013-09 | [fs-4595042-042] |  | [03] |
| <a id="paroi_axiale.rayon_cote_air"></a>rayon de la face de la paroi axiale tournée vers l'atmosphère (`paroi_axiale.rayon_cote_air`) | 546 m | extrapolé | actuel | 2013-09 | [fs-4595042-042], [sp-292-053] |  | [03] |
| <a id="interparoi.largeur"></a>largeur du vide entre les deux épaisseurs d'une paroi radiale (`interparoi.largeur`) | ~ 30 m | sourcé | actuel | 2012-06 | [t30748051-024], [sp-1316-050], [sp-1247-010], [sp-ce56931-030] |  | [03], [11] |
| <a id="interparoi.pression"></a>pression dans l'interparoi (`interparoi.pression`) | 0,02 bar | sourcé | actuel | 2012-06 | [t30748051-052], [sp-1247-013], [t12042255-005] |  | [03] |
| <a id="interparoi.temperature"></a>température de la vapeur dans l'interparoi (`interparoi.temperature`) | 20 °C | sourcé | actuel | 2012-06 | [t30748051-027], [sp-1247-012], [fs-1239650-016] |  | [03], [11] |
| <a id="toron.definition"></a>ce qu'est un toron (`toron.definition`) | corde creuse et vivante de fibres végétales, unité de structure de la paroi ; l'eau, les sels nutritifs et la lumière circulent dans son canal central | sourcé | actuel | 2019-02 | [t55774363-007], [t50362998-001], [t50362998-002], [t41618608-013], [fs-4598135-027] |  | [03] |
| <a id="toron.diametre"></a>diamètre d'un toron (`toron.diametre`) | 4,5 m | sourcé | actuel | 2013-09 | [fs-4598135-030], [sp-1316-044], [cs-111968-018], [t22428496-006] | 10 m (2006-05) ; 5 m (2007-02) | [01], [03], [13], [20] |
| <a id="toron.diametre_canal"></a>diamètre du canal central, ou lumière du toron (`toron.diametre_canal`) | 1,5 m | sourcé | actuel | 2013-06 | [t34629892-002], [sn-sol-de-l-arche-097], [sn-interieur-de-l-arche-059], [t11996177-003] | 2 m (2007-02) | [03] |
| <a id="toron.epaisseur_bois"></a>épaisseur de bois autour du canal central (`toron.epaisseur_bois`) | 1,5 m | sourcé | actuel | 2013-06 | [t34629892-003], [t16919731-013], [sp-ce56931-016] |  | [03] |
| <a id="toron.nombre_fibres"></a>nombre de fibres dans la section d'un toron (`toron.nombre_fibres`) | 54 | déduit | actuel | 2017-07 | [t50363041-015], [fs-4598135-070] | sept groupes de six, soit 42 (2013-09) | [03] |
| <a id="toron.nombre_petits_canaux"></a>nombre de petits canaux d'eau autour du canal central (`toron.nombre_petits_canaux`) | 12 | déduit | actuel | 2017-07 | [t50363041-016], [fs-4598135-070] |  | [03] |
| <a id="toron.diametre_fibre"></a>diamètre d'une des 54 fibres du toron (`toron.diametre_fibre`) | 0,53 m | déduit | actuel | 2017-07 | [t50363041-015], [fs-4598135-030] |  | [03] |
| <a id="toron.aspect"></a>aspect d'un toron (`toron.aspect`) | câble torsadé : lianes de bois enroulées en hélice, serrées, noyées dans un latex noir et collant | sourcé | actuel | 2013-09 | [sp-1316-021], [sp-1316-022], [sp-1247-019], [fs-4598135-027], [t32529419-003] |  | [03] |
| <a id="toron.croissance"></a>sens de croissance d'un toron (`toron.croissance`) | du canal vers l'extérieur, à l'inverse d'un arbre : l'assise vivante et photosynthétique borde le canal, le bois mort est repoussé vers le dehors | sourcé | actuel | 2017-07 | [t50362998-003], [t50362998-004], [t44688822-006], [t44688822-007], [t44688822-008] |  | [03] |
| <a id="toron.assemblage"></a>façon dont les torons se raccordent (`toron.assemblage`) | segments droits, tendus d'un peigne à l'autre ; à chaque bout, les fibres font une boucle autour d'un cavalier de carbone | sourcé | actuel | 2013-09 | [fs-4598135-024], [fs-4598135-028], [fs-4598135-029], [fs-4598135-031], [t33436839-008] | torons d'un seul tenant sur les 31 km du périmètre (2006-05) ; torons en boucles fermées de 1 km autour des cavaliers (2008-11) | [03] |
| <a id="toron.nombre_boucles"></a>nombre de torons élémentaires dans l'ensemble des parois (`toron.nombre_boucles`) | ~ 2500000 | sourcé | actuel | 2012-07 | [fs-4097070-056], [fs-3740343-035], [t23108248-018] |  | [03] |
| <a id="toron.trajet_vers_peigne"></a>distance à parcourir dans un toron pour atteindre un peigne (`toron.trajet_vers_peigne`) | ≈ 100 m | sourcé | actuel | 2012-07 | [fs-4097070-060], [fs-3740343-039], [t23108248-022] |  |  |
| <a id="toron.longueur_cumulee"></a>longueur totale des torons mis bout à bout (`toron.longueur_cumulee`) | ~ 860000 km | déduit | actuel | 2013-09 | [sp-1316-043], [sp-1316-051], [fs-4598135-030] | 280000 km (2006-05) | [03] |
| <a id="toron.torons_par_rang"></a>nombre de torons côte à côte dans un rang, d'un bout à l'autre du corps (`toron.torons_par_rang`) | ~ 2220 | déduit | actuel | 2013-09 | [fs-4598135-030] | 4500 (2006-05) | [03] |
| <a id="toron.pression_max"></a>pression maximale de l'eau dans les torons, au niveau du sol (`toron.pression_max`) | 250 bar | sourcé | actuel | 2013-06 | [t34652488-009], [t34646183-005], [fs-4536149-024], [sn-sol-de-l-arche-099] |  | [03], [11] |
| <a id="toron.vitesse_eau"></a>vitesse de l'eau dans le canal (`toron.vitesse_eau`) | ~ 0,002 m/s | sourcé | ancien | 2007-07 | [t11996177-012] |  |  |
| <a id="toron.sels_nutritifs"></a>teneur de l'eau des torons en sels nutritifs NPK (`toron.sels_nutritifs`) | ~ 2 kg/m³ | sourcé | actuel | 2012-06 | [t30748051-021], [t40316845-012] | 10 kg/m³ (2011-10) | [03], [11] |
| <a id="toron.eclairage"></a>éclairage du canal des torons (`toron.eclairage`) | un faisceau de fibres optiques à diffuseurs, tendu dans l'axe, allumé quand il fait nuit dans l'arche | sourcé | actuel | 2013-02 | [t33436839-004], [sp-1316-069], [sp-1316-036], [sn-sol-de-l-arche-101] |  | [03] |
| <a id="toron.faune"></a>vie dans le canal des torons (`toron.faune`) | plancton, vers, crustacés, mollusques et poissons | sourcé | actuel | 2013-03 | [sp-1316-064], [cs-111968-031], [t33592209-008] |  | [03] |
| <a id="toron.cloisonnement"></a>cloisonnement des torons (`toron.cloisonnement`) | chaque toron a son propre circuit d'eau ; un toron malade est vidé, brûlé dans un manchon étanche, puis ressemé | sourcé | actuel | 2016-02 | [t44691368-002], [t44691368-008], [t44691368-009], [t44691368-010], [fs-4598135-019] |  | [03] |
| <a id="toron.resistance_traction"></a>résistance à la traction exigée des torons (`toron.resistance_traction`) | ≥ 400 MPa | sourcé | actuel | 2016-02 | [t44688822-003] | 5000 MPa (2005-07) ; 500 MPa (2006-02) ; 100 MPa (2006-06) | [03] |
| <a id="toron.facteur_resistance"></a>gain de résistance à obtenir par rapport au bois (`toron.facteur_resistance`) | ≥ 4 | sourcé | actuel | 2016-11 | [fs-5733187-003], [t41618608-010] |  | [01] |
| <a id="epiderme.epaisseur"></a>épaisseur de l'épiderme (`epiderme.epaisseur`) | ~ 0,5 m | sourcé | actuel | 2013-06 | [t34629892-007], [t34648951-008], [t16931551-014] | 1 m (2005-07) ; 80 cm (2009-02) | [03] |
| <a id="epiderme.materiau"></a>matériau de l'épiderme (`epiderme.materiau`) | bitume végétal : cellules mortes dans un latex très visqueux, à très longues chaînes, qui ne s'évapore presque pas | sourcé | actuel | 2023-12 | [t69818521-002], [t55774363-009], [t50362998-006], [t49841064-003], [t34652488-005] |  | [03] |
| <a id="epiderme.couleur"></a>couleur du corps vu de l'espace (`epiderme.couleur`) | noir mat, grenu | sourcé | actuel | 2016-11 | [fs-5744621-027], [sp-867-005], [cs-113885-003], [t16839090-002] |  | [02], [03] |
| <a id="epiderme.emissivite"></a>émissivité de l'épiderme (`epiderme.emissivite`) | ~ 1 | sourcé | actuel | 2016-11 | [fs-5744621-026], [pdf-t43183187-01-170] | 0,9 (2013-03) | [03], [11] |
| <a id="epiderme.temperature"></a>température de l'épiderme (`epiderme.temperature`) | ~ 15 °C | sourcé | actuel | 2019-07 | [t56979229-006], [t53454518-007] | 13 °C (2007-01) ; 10 °C (2008-06) ; 8 °C (2013-03) ; 1 °C (2015-05) | [03], [11] |
| <a id="epiderme.relief"></a>relief de la face extérieure (`epiderme.relief`) | surface festonnée, en bourrelets parallèles de la largeur d'un toron | sourcé | actuel | 2013-09 | [fs-4598135-097], [t32528633-024], [t42071033-037] | sculptures de 10 m à flancs inclinés de 45°, comme un pneu (2005-07) | [03] |
| <a id="peigne.definition"></a>ce qu'est un peigne (`peigne.definition`) | mur creux de carbone, en travers des torons, garni de cavaliers où s'accrochent leurs fibres ; il amène l'eau et la lumière, échange la chaleur et laisse passer les techniciens | sourcé | actuel | 2013-09 | [fs-4598135-007], [fs-4598135-039], [fs-4598135-017], [fs-4598135-018], [fs-3737342-018] |  | [03] |
| <a id="peigne.espacement_perimetrique"></a>distance entre deux peignes de la paroi périmétrique (`peigne.espacement_perimetrique`) — paroi périmétrique | ~ 220 m | sourcé | actuel | 2010-05 | [t22428496-002] | 520 m (2007-02) | [03] |
| <a id="peigne.espacement_radial"></a>distance entre deux peignes des parois radiales (`peigne.espacement_radial`) — parois radiales | ~ 375 m | sourcé | actuel | 2010-05 | [t22428496-003], [t22428496-004] |  | [03] |
| <a id="peigne.nombre_perimetrique"></a>nombre de peignes sur le tour du corps (`peigne.nombre_perimetrique`) | ~ 144 | déduit | actuel | 2010-05 | [t22428496-002] | 60 (2009-10) | [03] |
| <a id="peigne.nombre_radial"></a>nombre d'étages de peignes sur une paroi radiale (`peigne.nombre_radial`) | ~ 15 | déduit | actuel | 2010-05 | [t22428496-003] | 24 (2009-10) | [03] |
| <a id="peigne.epaisseur"></a>épaisseur du mur que forme un peigne, dans le sens des torons (`peigne.epaisseur`) | 4,5 m | extrapolé | actuel | 2013-09 | [fs-4598135-039] |  | [03] |
| <a id="peigne.hauteur_perimetrique"></a>hauteur d'un peigne de la paroi périmétrique, dans l'épaisseur de la paroi (`peigne.hauteur_perimetrique`) | 50 m | extrapolé | actuel | 2013-09 | [fs-4598135-039], [t27342949-026] |  | [03] |
| <a id="peigne.hauteur_radiale"></a>hauteur d'un peigne des parois radiales, dans l'épaisseur de la paroi (`peigne.hauteur_radiale`) | 46 m | extrapolé | actuel | 2013-09 | [fs-4598135-039], [t16918106-043] |  | [03] |
| <a id="peigne.cavaliers_par_toron"></a>nombre de cavaliers au bout d'un toron (`peigne.cavaliers_par_toron`) | 27 | déduit | actuel | 2013-09 | [fs-4598135-032], [fs-4598135-076] |  | [03] |
| <a id="structure_carbone.materiau"></a>matériau de la partie non vivante (`structure_carbone.materiau`) | nappes de fibre de carbone enroulées ou superposées, tirées de méthane | sourcé | actuel | 2020-06 | [t60093543-002], [t57003057-017], [fs-5459997-023], [t41631265-018], [fs-4537064-046] |  | [03] |
| <a id="structure_carbone.doublage_torons"></a>part de la charge reprise par un câble de carbone doublant chaque toron (`structure_carbone.doublage_torons`) | 50 % | sourcé | envisage | 2015-04 | [t41618608-015], [t41618608-014], [t41618608-016] |  | [03] |
| <a id="sas.moyeu"></a>sas du col (`sas.moyeu`) | un sas de très grande dimension dans la paroi, au droit du Moyeu, pour faire entrer les plates-formes | sourcé | actuel | 2016-11 | [fs-5744626-047], [t44357407-048] |  | [03] |
| <a id="sas.toron"></a>accès d'un toron (`sas.toron`) | fenêtre ronde au contact du cavalier, précédée d'un sas ; on y entre en scaphandre | sourcé | actuel | 2009-10 | [sp-1316-066], [sp-1316-067], [sp-1316-068] |  | [03] |
| <a id="bots_arachneens.masse"></a>masse d'un robot d'inspection de l'épiderme (`bots_arachneens.masse`) | ≤ 10 kg | sourcé | envisage | 2008-03 | [t14272236-013], [t14272236-010], [t14272236-012] |  | [03], [11] |

[cs-111968-017]: references-astronautique.md#cs-111968-017
[cs-111968-018]: references-astronautique.md#cs-111968-018
[cs-111968-019]: references-astronautique.md#cs-111968-019
[cs-111968-031]: references-astronautique.md#cs-111968-031
[cs-113884-001]: references-astronautique.md#cs-113884-001
[cs-113885-003]: references-astronautique.md#cs-113885-003
[fs-1239650-016]: references-futura-2007.md#fs-1239650-016
[fs-2052272-009]: references-futura-2008.md#fs-2052272-009
[fs-313833-005]: references-futura-2005.md#fs-313833-005
[fs-357519-005]: references-futura-2005.md#fs-357519-005
[fs-3737252-012]: references-futura-2011.md#fs-3737252-012
[fs-3737252-023]: references-futura-2011.md#fs-3737252-023
[fs-3737252-042]: references-futura-2011.md#fs-3737252-042
[fs-3737252-099]: references-futura-2011.md#fs-3737252-099
[fs-3737342-018]: references-futura-2011.md#fs-3737342-018
[fs-3740343-035]: references-futura-2011.md#fs-3740343-035
[fs-3740343-039]: references-futura-2011.md#fs-3740343-039
[fs-4097070-056]: references-futura-2012.md#fs-4097070-056
[fs-4097070-060]: references-futura-2012.md#fs-4097070-060
[fs-4536149-024]: references-futura-2013.md#fs-4536149-024
[fs-4537064-046]: references-futura-2013.md#fs-4537064-046
[fs-4595042-042]: references-futura-2013.md#fs-4595042-042
[fs-4598027-006]: references-futura-2013.md#fs-4598027-006
[fs-4598027-007]: references-futura-2013.md#fs-4598027-007
[fs-4598027-008]: references-futura-2013.md#fs-4598027-008
[fs-4598027-009]: references-futura-2013.md#fs-4598027-009
[fs-4598027-010]: references-futura-2013.md#fs-4598027-010
[fs-4598027-013]: references-futura-2013.md#fs-4598027-013
[fs-4598135-007]: references-futura-2013.md#fs-4598135-007
[fs-4598135-017]: references-futura-2013.md#fs-4598135-017
[fs-4598135-018]: references-futura-2013.md#fs-4598135-018
[fs-4598135-019]: references-futura-2013.md#fs-4598135-019
[fs-4598135-024]: references-futura-2013.md#fs-4598135-024
[fs-4598135-027]: references-futura-2013.md#fs-4598135-027
[fs-4598135-028]: references-futura-2013.md#fs-4598135-028
[fs-4598135-029]: references-futura-2013.md#fs-4598135-029
[fs-4598135-030]: references-futura-2013.md#fs-4598135-030
[fs-4598135-031]: references-futura-2013.md#fs-4598135-031
[fs-4598135-032]: references-futura-2013.md#fs-4598135-032
[fs-4598135-039]: references-futura-2013.md#fs-4598135-039
[fs-4598135-070]: references-futura-2013.md#fs-4598135-070
[fs-4598135-076]: references-futura-2013.md#fs-4598135-076
[fs-4598135-097]: references-futura-2013.md#fs-4598135-097
[fs-5459997-023]: references-futura-2016.md#fs-5459997-023
[fs-5731417-015]: references-futura-2016.md#fs-5731417-015
[fs-5733187-003]: references-futura-2016.md#fs-5733187-003
[fs-5744621-026]: references-futura-2016.md#fs-5744621-026
[fs-5744621-027]: references-futura-2016.md#fs-5744621-027
[fs-5744626-047]: references-futura-2016.md#fs-5744626-047
[fs-5749767-004]: references-futura-2016.md#fs-5749767-004
[fs-5752025-002]: references-futura-2016.md#fs-5752025-002
[pdf-t43183187-01-170]: references-pdf.md#pdf-t43183187-01-170
[sn-arche-de-gilgamesh-030]: references-pages.md#sn-arche-de-gilgamesh-030
[sn-arche-de-gilgamesh-033]: references-pages.md#sn-arche-de-gilgamesh-033
[sn-arche-interstellaire-article-242]: references-pages.md#sn-arche-interstellaire-article-242
[sn-interieur-de-l-arche-059]: references-pages.md#sn-interieur-de-l-arche-059
[sn-sol-de-l-arche-097]: references-pages.md#sn-sol-de-l-arche-097
[sn-sol-de-l-arche-099]: references-pages.md#sn-sol-de-l-arche-099
[sn-sol-de-l-arche-101]: references-pages.md#sn-sol-de-l-arche-101
[sp-1247-009]: references-strangepaths.md#sp-1247-009
[sp-1247-010]: references-strangepaths.md#sp-1247-010
[sp-1247-012]: references-strangepaths.md#sp-1247-012
[sp-1247-013]: references-strangepaths.md#sp-1247-013
[sp-1247-019]: references-strangepaths.md#sp-1247-019
[sp-1316-021]: references-strangepaths.md#sp-1316-021
[sp-1316-022]: references-strangepaths.md#sp-1316-022
[sp-1316-036]: references-strangepaths.md#sp-1316-036
[sp-1316-042]: references-strangepaths.md#sp-1316-042
[sp-1316-043]: references-strangepaths.md#sp-1316-043
[sp-1316-044]: references-strangepaths.md#sp-1316-044
[sp-1316-045]: references-strangepaths.md#sp-1316-045
[sp-1316-046]: references-strangepaths.md#sp-1316-046
[sp-1316-047]: references-strangepaths.md#sp-1316-047
[sp-1316-048]: references-strangepaths.md#sp-1316-048
[sp-1316-049]: references-strangepaths.md#sp-1316-049
[sp-1316-050]: references-strangepaths.md#sp-1316-050
[sp-1316-051]: references-strangepaths.md#sp-1316-051
[sp-1316-052]: references-strangepaths.md#sp-1316-052
[sp-1316-053]: references-strangepaths.md#sp-1316-053
[sp-1316-054]: references-strangepaths.md#sp-1316-054
[sp-1316-064]: references-strangepaths.md#sp-1316-064
[sp-1316-066]: references-strangepaths.md#sp-1316-066
[sp-1316-067]: references-strangepaths.md#sp-1316-067
[sp-1316-068]: references-strangepaths.md#sp-1316-068
[sp-1316-069]: references-strangepaths.md#sp-1316-069
[sp-1316-079]: references-strangepaths.md#sp-1316-079
[sp-1316-080]: references-strangepaths.md#sp-1316-080
[sp-292-048]: references-strangepaths.md#sp-292-048
[sp-292-053]: references-strangepaths.md#sp-292-053
[sp-292-061]: references-strangepaths.md#sp-292-061
[sp-292-062]: references-strangepaths.md#sp-292-062
[sp-292-063]: references-strangepaths.md#sp-292-063
[sp-867-005]: references-strangepaths.md#sp-867-005
[sp-article-fr-312]: references-pages.md#sp-article-fr-312
[sp-ce56931-016]: references-strangepaths.md#sp-ce56931-016
[sp-ce56931-030]: references-strangepaths.md#sp-ce56931-030
[t10503624-053]: references-hfr-2007.md#t10503624-053
[t10503624-054]: references-hfr-2007.md#t10503624-054
[t10503624-072]: references-hfr-2007.md#t10503624-072
[t11996177-003]: references-hfr-2007.md#t11996177-003
[t11996177-012]: references-hfr-2007.md#t11996177-012
[t12042255-005]: references-hfr-2007.md#t12042255-005
[t14272236-010]: references-hfr-2008.md#t14272236-010
[t14272236-012]: references-hfr-2008.md#t14272236-012
[t14272236-013]: references-hfr-2008.md#t14272236-013
[t16839090-002]: references-hfr-2008.md#t16839090-002
[t16918106-043]: references-hfr-2008.md#t16918106-043
[t16919731-013]: references-hfr-2008.md#t16919731-013
[t16931551-014]: references-hfr-2008.md#t16931551-014
[t17527523-005]: references-hfr-2009.md#t17527523-005
[t22428496-002]: references-hfr-2010.md#t22428496-002
[t22428496-003]: references-hfr-2010.md#t22428496-003
[t22428496-004]: references-hfr-2010.md#t22428496-004
[t22428496-006]: references-hfr-2010.md#t22428496-006
[t23108248-018]: references-hfr-2010.md#t23108248-018
[t23108248-022]: references-hfr-2010.md#t23108248-022
[t27342949-025]: references-hfr-2011.md#t27342949-025
[t27342949-026]: references-hfr-2011.md#t27342949-026
[t30748051-021]: references-hfr-2012.md#t30748051-021
[t30748051-024]: references-hfr-2012.md#t30748051-024
[t30748051-027]: references-hfr-2012.md#t30748051-027
[t30748051-052]: references-hfr-2012.md#t30748051-052
[t32528633-002]: references-hfr-2012.md#t32528633-002
[t32528633-024]: references-hfr-2012.md#t32528633-024
[t32529419-003]: references-hfr-2012.md#t32529419-003
[t32529899-002]: references-hfr-2012.md#t32529899-002
[t33436839-004]: references-hfr-2013.md#t33436839-004
[t33436839-008]: references-hfr-2013.md#t33436839-008
[t33454126-034]: references-hfr-2013.md#t33454126-034
[t33552392-001]: references-hfr-2013.md#t33552392-001
[t33552392-003]: references-hfr-2013.md#t33552392-003
[t33552392-004]: references-hfr-2013.md#t33552392-004
[t33552392-009]: references-hfr-2013.md#t33552392-009
[t33552392-010]: references-hfr-2013.md#t33552392-010
[t33552392-011]: references-hfr-2013.md#t33552392-011
[t33552392-012]: references-hfr-2013.md#t33552392-012
[t33552392-013]: references-hfr-2013.md#t33552392-013
[t33552392-014]: references-hfr-2013.md#t33552392-014
[t33552392-029]: references-hfr-2013.md#t33552392-029
[t33592209-008]: references-hfr-2013.md#t33592209-008
[t33779529-001]: references-hfr-2013.md#t33779529-001
[t34629892-002]: references-hfr-2013.md#t34629892-002
[t34629892-003]: references-hfr-2013.md#t34629892-003
[t34629892-007]: references-hfr-2013.md#t34629892-007
[t34646183-001]: references-hfr-2013.md#t34646183-001
[t34646183-005]: references-hfr-2013.md#t34646183-005
[t34648951-008]: references-hfr-2013.md#t34648951-008
[t34652488-005]: references-hfr-2013.md#t34652488-005
[t34652488-009]: references-hfr-2013.md#t34652488-009
[t40103934-002]: references-hfr-2014.md#t40103934-002
[t40316845-012]: references-hfr-2014.md#t40316845-012
[t41618608-003]: references-hfr-2015.md#t41618608-003
[t41618608-009]: references-hfr-2015.md#t41618608-009
[t41618608-010]: references-hfr-2015.md#t41618608-010
[t41618608-013]: references-hfr-2015.md#t41618608-013
[t41618608-014]: references-hfr-2015.md#t41618608-014
[t41618608-015]: references-hfr-2015.md#t41618608-015
[t41618608-016]: references-hfr-2015.md#t41618608-016
[t41631265-018]: references-hfr-2015.md#t41631265-018
[t42071033-037]: references-hfr-2015.md#t42071033-037
[t42071033-049]: references-hfr-2015.md#t42071033-049
[t42071033-054]: references-hfr-2015.md#t42071033-054
[t43299857-010]: references-hfr-2015.md#t43299857-010
[t43299857-014]: references-hfr-2015.md#t43299857-014
[t44357407-048]: references-hfr-2015.md#t44357407-048
[t44688822-003]: references-hfr-2016.md#t44688822-003
[t44688822-006]: references-hfr-2016.md#t44688822-006
[t44688822-007]: references-hfr-2016.md#t44688822-007
[t44688822-008]: references-hfr-2016.md#t44688822-008
[t44691368-002]: references-hfr-2016.md#t44691368-002
[t44691368-008]: references-hfr-2016.md#t44691368-008
[t44691368-009]: references-hfr-2016.md#t44691368-009
[t44691368-010]: references-hfr-2016.md#t44691368-010
[t49830828-009]: references-hfr-2017.md#t49830828-009
[t49841064-003]: references-hfr-2017.md#t49841064-003
[t50362998-001]: references-hfr-2017.md#t50362998-001
[t50362998-002]: references-hfr-2017.md#t50362998-002
[t50362998-003]: references-hfr-2017.md#t50362998-003
[t50362998-004]: references-hfr-2017.md#t50362998-004
[t50362998-006]: references-hfr-2017.md#t50362998-006
[t50363041-014]: references-hfr-2017.md#t50363041-014
[t50363041-015]: references-hfr-2017.md#t50363041-015
[t50363041-016]: references-hfr-2017.md#t50363041-016
[t50363041-017]: references-hfr-2017.md#t50363041-017
[t53454518-007]: references-hfr-2018.md#t53454518-007
[t55774363-006]: references-hfr-2019.md#t55774363-006
[t55774363-007]: references-hfr-2019.md#t55774363-007
[t55774363-009]: references-hfr-2019.md#t55774363-009
[t55774363-027]: references-hfr-2019.md#t55774363-027
[t55774363-029]: references-hfr-2019.md#t55774363-029
[t56979229-006]: references-hfr-2019.md#t56979229-006
[t57003057-017]: references-hfr-2019.md#t57003057-017
[t58376906-001]: references-hfr-2019.md#t58376906-001
[t58376906-002]: references-hfr-2019.md#t58376906-002
[t58557802-001]: references-hfr-2020.md#t58557802-001
[t60093543-002]: references-hfr-2020.md#t60093543-002
[t66225992-002]: references-hfr-2022.md#t66225992-002
[t66225992-003]: references-hfr-2022.md#t66225992-003
[t69818521-001]: references-hfr-2023.md#t69818521-001
[t69818521-002]: references-hfr-2023.md#t69818521-002
[t75582952-001]: references-hfr-2026.md#t75582952-001
[t75582952-002]: references-hfr-2026.md#t75582952-002
[t75582952-003]: references-hfr-2026.md#t75582952-003
[t75582952-004]: references-hfr-2026.md#t75582952-004
[t7768935-009]: references-hfr-2006.md#t7768935-009
[t7768935-010]: references-hfr-2006.md#t7768935-010
[t7798987-026]: references-hfr-2006.md#t7798987-026
[t8465833-016]: references-hfr-2006.md#t8465833-016
[t8516125-003]: references-hfr-2006.md#t8516125-003
[01]: ../01-vue-d-ensemble.md
[02]: ../02-geometrie-et-rotation.md
[03]: ../03-paroi-et-structure.md
[11]: ../11-energie-et-chaleur.md
[12]: ../12-protection-et-risques.md
[13]: ../13-construction-et-croissance.md
[14]: ../14-mission-et-trajectoire.md
[20]: ../20-chronologie.md
