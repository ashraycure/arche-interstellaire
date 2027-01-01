# Note au rédacteur : propulsion, corolle, mât, palier et haubans

Paramètres : `docs/arche/parametres/propulsion.yaml`. Registre : `docs/arche/registres/propulsion.yaml`. « Mt » : mégatonne-force, l'unité de poussée de l'auteur.

## L'essentiel

1. L'arche avance en faisant exploser des charges de fusion, une à une, dans le vide. L'auteur affirme en 2026 qu'aucun régime continu n'est concevable (t75137647-001, t75539719-003).
2. À l'accélération, la charge est une pastille de deutérium logée dans une « boule de neige ». Les neutrons chauffent la glace, qui devient plasma ; une tuyère magnétique l'éjecte (t74653641-007 à -009).
3. Puissance : 10 PW, constante, tout ou rien. Poussée : 2,4 Mt au départ, 0,4 Mt au freinage. L'accélération ne dépasse jamais 0,3 mm/s².
4. Le jet est ralenti exprès avec de l'eau : 867 km/s en A1, la vitesse même de l'arche en A2, 4800 km/s au freinage.
5. La corolle est une couronne de douze pétales plats, inclinés à 30°, de 5000 à 8000 m de rayon. Chaque pétale est un filet de câbles pavé d'hexagones moteurs.
6. La corolle ne tourne pas et ne touche pas le corps. Des haubans la relient à la pointe arrière du mât.
7. Le mât est fait de deux fuseaux de douze tubes de carbone. C'est la seule pièce comprimée de l'arche.
8. Un palier magnétique de 25 m, au centre du corps, passe la poussée du mât fixe à la cage d'écureuil tournante, puis à la paroi.
9. Pour freiner, l'arche ne se retourne pas : la corolle passe à la proue.
10. Restent ouverts : le rythme des tirs, le nombre d'alvéoles, la place du palier et le détail de la bascule.

## Plan proposé

Deux documents : « Propulsion » (A) et « Corolle, mât et transmission de la poussée » (B).

### A. Propulsion

**A1. Le principe.** Éjecter de la masse est la seule voie retenue (pdf-t43183187-01-015, t14458314-005, t41680952-001). Pourquoi pas le reste : chimie (yt-cZlJAk8DUvQ-038, fs-3042893-001, sp-1329-017), moteur ionique (sp-c38468-004), accélérateur linéaire (fs-671701-009), antimatière (sp-c273-001), laser embarqué (t41681087-001, -002), collecteur de Bussard (fs-1189127-011), warp (t14458314-006). Éjecter directement les produits de fusion vaut mieux que passer par l'électricité (fs-3042893-002, fs-4921488-003). La vitesse d'éjection résume la technique des partants (fs-705983-002, t10364937-009).

**A2. Pourquoi pulsée.** Le foyer est à un milliard de degrés (t75137647-002). À 10 PW en continu, rien n'évacue les pertes ; il faut laisser aux surfaces le temps de rayonner (t55913254-002, t42070447-027). Des détonations dans le vide sont moins exigeantes que produire de l'électricité (t75539719-004). Parenté avec Orion (fs-3027883-021, t75137647-004), mais sans bombes : fabrication horlogère invraisemblable, uranium militaire, neutrons (t55913254-010 à -012). Donc fusion inertielle par laser pulsé, en mosaïque sur des milliers d'alvéoles (t55913254-006, -013).

**A3. Un tir, pas à pas.** t63140159-001 à -005, puis t74653641-002, -003, -007 à -009, -015. Prélever la glace à l'avant, extraire le deutérium, charger un gros glaçon profilé, le convoyer à l'arrière, le mettre dans un barillet, le lancer dans le vide, tirer. Donner la physique en encadré : 18 à 20 chocs, 5 cm de libre parcours, 7 à 10 cm d'eau, eau ionisée (t74653641-011 à -014, données externes). En 2019 l'auteur comptait 5 m de glace, d'où les boules de 10 m (t56725817-012 à -018). Expliquer les deux chiffres et le calcul du rythme, 18 s entre deux tirs, avec les réserves de propulsion-c01. C'est la partie la plus automatisée de l'arche (t63140159-001).

**A4. Le jet ralenti.** Idée centrale de l'auteur, qu'il tient pour un résultat nouveau (message t73454811). Un jet rapide emporte l'énergie avec lui (t31320566-014, fs-4136719-014, t31320566-008). Optimum à jet constant : u = 1,255 v avec freinage (t31320566-017, fs-5132906-002, fs-4136719-050). Mieux : u = -v, le gaz reste sur place (t41132624-002, t41167093-001, cs-329544-003). Mais au départ il faudrait un débit infini (t56725817-001, t31324693-001, fs-5132906-005). D'où trois régimes : A1 à u constant, A2 à u = -v, A3 à u constant (t41132624-003, t49828372-005, pdf-t43183187-01-018 à -021). Au freinage, u et v vont dans le même sens et la dilution ne sert plus (t74653641-025, t41167093-002). Lois du mouvement : t41180965-001 à -003, t41160435-001 à -004. La dissociation de l'eau est de l'énergie perdue (t31320566-039, -040), mais absorbe une part des pertes (t31320566-042).

**A5. Les chiffres par phase.** Tableau à reprendre des paramètres, avec les trois formules : q = 2P/u², T = 2P/u, a = T/M.

| | A1 | A2 | A3 |
|---|---|---|---|
| P | 10 PW | 10 PW | 10 PW |
| u (km/s) | 867 | 1380 → 3000 | 4800 |
| q (t/s) | 27 | 10,5 → 2,2 | 0,9 |
| T (Mt) | 2,4 | 1,5 → 0,7 | 0,4 |
| a (km/s/an) | 1,8 → 8,9 | 5,7 | -3,5 → -6,6 |
| a (mm/s²) | 0,06 → 0,28 | 0,18 | -0,11 → -0,21 |
| v (km/s) | 0 → 1380 | 1380 → 3000 | 3000 → 0 |

Tout se recalcule, sauf la fin de A1, que le schéma donne à 2,3 (propulsion-c03). Pas de manette des gaz (t49828372-007, -008). Jeu établi pour Epsilon Eridani, inchangé en puissance pour Proxima (t56998013-017, -018, t69207882-001), où la phase B disparaît. Comparaisons : mille humanités (t75539719-005), un million de fois l'entretien de l'arche (t38976009-017, fs-1189127-004) ; la valeur par archonaute (t26919296-013, -015) date des 4 EW.

**A6. Chaleur, rayonnement, bruit.** En bref, renvoi à « énergie » et « protection ». Corolle à environ 6000 K (fs-5744621-021 à -023) ; aucune surface solide ne tient, d'où des moteurs « le moins solide possible » (sp-1240-029 à -031, cs-86831-010, cs-86865-011) ; matelas de plasma à 20 000 K rayonnant dans l'ultraviolet (t42070447-016 à -019, t14656056-004 à -021, cs-112268-030, -031) ; membranes réfléchissantes étagées (message t42070447) ; film miroir (cs-90079-009). Éclat en UV, X et gamma (t31375394-004), luminosité radio synchrotron (t31375394-002, -003, t31422179-001). Les pertes ajoutent un peu de poussée (t14656056-012).

**A7. Le point faible.** L'auteur le dit : aspect le plus problématique, « énorme point d'interrogation » (t49841064-012, t16535075-001, fs-2542856-002, sp-1242-012 à -014, sp-950-010). Exigences : simplicité, presque aucune pièce mobile, rapport poids/puissance très bas (t33711338-008, -009, fs-4537064-037, sp-950-007, -009). Bond d'un facteur un milliard sur ITER (t33711338-005) ; un à trois siècles de mise au point (fs-2501767-001, fs-1790287-003).

**A8. Conduite.** Quatre commutations dans le voyage, en principe (fs-4537064-010) ; petites corrections en vol libre (message t49830828) ; remise à pleine puissance possible à tout moment (t38654176-002, sp-ce164-021), exercice annuel (t38654176-003) ; poussée résiduelle envisagée autrefois pour garder les compétences (sp-ce228-019, -020, sp-867-011). Main-d'œuvre : t34794622-003, cs-86865-006 (230 h par moteur et par an, 2008).

### B. Corolle, mât et transmission de la poussée

**B1. Pourquoi une corolle.** De nombreux moteurs plutôt qu'un seul, une grande surface pour rayonner (t58053251-071 à -075, t42070447-024, sn-arche-interstellaire-article-192, -193). Elle ne tourne pas, sinon elle pèserait (sn-arche-de-gilgamesh-023, t14640506-004). À l'arrière et non à l'avant, pour ne pas brûler le corps (sn-arche-interstellaire-article-196, fs-309954-006). Tout en traction (sn-arche-interstellaire-article-209, -212).

**B2. Dessiner la corolle.** Douze trapèzes plats de 1790 et 3900 m sur 6000 m ; petit bord à x = -5000 m, r = 5000 m ; grand bord à x = -10 200 m, r = 8000 m. Pétales centrés à 15°, 45°, 75°… : un vide tombe en haut, en bas et sur les côtés. Deux niveaux d'hexagones, 144 par pétale (370 m), 54 moteurs dans chacun (50 m, ouverture de 30 m). Filet de câbles avec moteurs aux nœuds (t49830828-005, fs-4477172-020, fs-3930704-001 à -004). Bord dentelé par les hexagones, armature de câbles fins entre les pétales (t14640506-024, pdf-t43183187-01-063). Carbone et métaux. Traiter propulsion-c08, visible à l'œil. Perte d'un moteur sans gravité (message fs-3930704).

**B3. Aspect.** Allumée : mosaïque blanche éblouissante, seule chose qu'on voie de l'arche en vue de trois quarts arrière, « jeu vidéo des années 80 » (t16839090-005 à -008, pdf-t43183187-01-247). De loin, un astre en couronne. Éteinte : gris clair, pas de lumière. Images à regarder : `t16839090-03.jpg`, `t16839090-02.jpg` (à travers le mât), `fs-5744621-02.png`. Récits : « immense fleur de plasma constellée de puissance » (t17860802-030, t30532391-038, -031), lumière diffuse du plasma par la fenêtre (t30547516-058), missions en Corolle (t53432851-034). Jet : t56743822-001, cs-108134-006 à -009, et la zone mauve pâle de `fs-3930449-01.png`.

**B4. Le mât.** Deux fuseaux de 12,4 km bout à bout. Chacun : douze tubes de 30 m, creux, cintrés, en couronne ; axes à 58 m du centre aux bouts, 190 m au milieu. Profil proposé : r = 58 + 132 (1 - ((|x| - 6200)/6200)²). Colliers carrés traversés par des câbles qui cerclent les tubes (pdf-t43183187-01-244 à -246, sp-1173-020 à -027). Le principe à expliquer : tout en traction, sauf le mât ; on le renfle, on l'évide et on tend des câbles pour qu'il ne flambe pas (sp-690-008 à -012, sp-1173-022, -023, fs-1608811-010, -011). Calcul du flambage avec sa correction (t33552735-001 à -020, propulsion-c15). Lieu : douze galeries habitables ou circulables (fs-4536149-014, fs-4598135-055), kilomètres d'apesanteur (t33779529-003), observatoire (t27342949-029), le mât comme opposé symbolique du corps : ouvert, vide, sombre, rectiligne (t37327240-004 à -022). Récits : tubes « immenses et cintrés », sas en forme d'œil (t30532391-061 à -070).

**B5. Les haubans.** « Un monde de câbles », « comme sur un voilier » (t49830828-011, sp-690-012, -017). Douze faisceaux de la pointe du mât aux pétales, un par vide, à l'abri du plasma (sp-290-001 à -006, cs-6694-003). Attaches nombreuses, du centre au bord, sinon la corolle bascule (sp-290-005, -006, sp-692-025). Poulies, boucles fermées, cabestans, voir `sp-686-01.jpg` (sp-686-014 à -018, sp-692-030). Mise en tension d'un mois qui couine et craque (sp-690-019, -020). Haubans de proue : de la sphère des métaux au bord du bouclier (t55774363-059, t31322528-009, -012). Triplement des pièces en 2007 (sp-692-026), au moins quatre exemplaires depuis 2013 (fs-4537064-050, -051). Amortisseurs de vibrations aux attaches, entre corolle et mât et entre palier et cage (fs-3934122-002 à -008). Tensions et diamètres : paramètres `cables.…`, déduits. Les câbles électriques de 2007 (t10738455, sp-277) vont à « énergie ».

**B6. Le palier et la cage.** S'appuyer sur `fs-3934122-02.png`. De l'axe vers l'extérieur : tubes du mât (bleu nuit), palier de 25 m, deux bagues de 53 m à 50 m l'une de l'autre, câbles en X, cage de douze tiges (bleu clair), deux groupes de trois anneaux, brides jaunes jusqu'aux plaques de la paroi (fs-4595042-049 à -062, t30748051-069 à -081). Tout tourne avec le corps, sauf le mât. Chemin de la poussée : `cables.chemin_poussee`. Pourquoi un point unique et petit : pas de couple gyroscopique, peu de frottement (sp-article-fr-185 à -188, sp-692-002 à -015, fs-1445172-020 à -023). Calcul magnétique F = B²S/2µ0 (t33552735-022 à -030) et cinq niveaux de sécurité (t33552735-031 à -064). La cage est manufacturée et courte parce qu'elle flambe en L² (fs-4595042-004 à -007). Une liaison à barreaux joint le Moyeu au palier (fs-4595042-059).

**B7. Diriger.** Débattement de 10° (fs-4595042-003, sp-692-014), poussée transverse (fs-4537064-019, calculée pour 10 Mt), inclinaison de l'axe de poussée autour du centre de masse (sn-arche-interstellaire-article-262, -266, t43293132-020), modulation des pétales, déviation du flux de 5° (t8794933-003), marche en crabe (fs-670746-010). La manœuvre d'évitement est chez « protection ».

**B8. Basculer la corolle.** Voir ci-dessous.

## Animer la bascule

Sourcé : l'arche ne se retourne pas, c'est un gyroscope (t49830828-001, sn-arche-interstellaire-article-272). Les attaches passent d'une pointe de mât à l'autre et la corolle tourne vers l'avant ; en parallèle, les blocs du bouclier carburant sont tractés un par un le long du mât vers l'arrière (t49830828-006 à -013). On « vire lof pour lof ». Quelques mois, 10 000 personnes (envisagé). Sur le schéma, les deux cônes gris du bouclier d'eau suivent la corolle.

Extrapolé, à dire tel à l'écran :

1. Moteurs éteints. Les pétales passent du blanc au rouge sombre, puis au gris.
2. Les haubans d'un pétale sont détachés de la pointe arrière et repris par la pointe avant.
3. Le petit bord s'écarte à 5200 m de rayon et glisse le long du corps, de x = -5000 à x = +5000 m. Le pétale pivote en même temps autour de ce bord, de la direction 150° à 90° puis 30° (angle avec l'axe, vers la proue). À mi-course il est perpendiculaire à l'axe et son bout atteint 11 200 m de rayon : un parapluie qui se retourne.
4. Même mouvement pour les onze autres, par paires opposées, afin de garder l'équilibre.
5. Les deux cônes gris, puis les blocs de glace, changent de bout. Haubans tendus, allumage vers la cible.

Vérification : à 11 200 m, douze pétales de 3900 m laissent encore 2 km entre eux ; rien ne se touche.

## Chronologie

| Date | État | Sources |
|---|---|---|
| 2005-07 | moteur ionique unique dans l'axe ; puis batterie de réacteurs | fs-303502-001, sp-1063-004, fs-311581-001 |
| 2005-08 à 11 | disque, puis anneau moteur à 45° ; poutre haubanée ; un palier de chaque côté ; 15 000 km/s | fs-333904-018, fs-415137-013 à -034, fs-422654-019 à -037 |
| 2006-02 | premier message du fil : 350 GN, soit 36 Mt (l'auteur écrit 3,5, propulsion-c19), basculement des panneaux par les haubans | t7640805-073, -116 à -123 |
| 2006-05, 06 | douze pétales de glace creusés d'alvéoles, dix millions de réacteurs, 100 Mt ; deux corolles ; palier unique au centre | t8585114, t8494923, t8794933-004, t8814303-001 |
| 2007 | poussée de 8 Mt, chemin des forces, fusion D puis tritium dans le jet, Fusor de Bussard | sp-article-fr-060 à -085, sp-686, sp-950 |
| 2008 | une seule corolle ; 93 312 moteurs ; douze tubes de 30 m ; rendus 3D | cs-90077, t14646181-004, fs-1608811, t16839090 |
| 2011-10 | premier plan coté : 30°, 8000 m, pétales 1790/3900/6000 | fs-3737252-038 à -064 |
| 2009 à 2012 | 5,2 t/s à 0,05 c, 4 EW | fs-3866638-066 à -068 |
| 2012-08 | jet dilué à l'eau, 5648 km/s | t31320566-008 à -019 |
| 2013-09 | mât unique de 18 km, palier à la proue ; 14 Mt, 25 t/s | fs-4595978, fs-4597112, fs-4595042-017, -022 |
| 2015-05 | deux fuseaux de nouveau ; mode pulsé jugé nécessaire (option citée dès 2011, cs-243254-007) | t42071033, t42070447-026 |
| 2015-09 | 10 PW, trois régimes de jet : le jeu actuel | pdf-t43183187-01-138 à -155 |
| 2017-05 | bascule « sans rien démonter » | t49830828 |
| 2019 | pulsée en mosaïque (03), boules de neige (06) | t55913254, t56725817 |
| 2021-06 | séquence complète d'un tir | t63140159 |
| 2026 | thermalisation des neutrons, bore 11 au freinage (05) ; « pas de régime permanent » (08) ; « mode pulsé, détonations » (11) | t74653641, t75137647, t75539719 |

## À écarter

- **15 000 km/s, 8 Mt, 5,2 t/s, 4 EW, 20 ou 50 GW/m²** : arche de 2005 à 2012. La densité actuelle est de 49 MW/m².
- **Les « six jets en éventail »** des fiches d'images : ce sont les pétales (propulsion-c09). Même remarque pour les pièces « sans légende » rangées sous `mat` : troncs de cône, jupe et collerette sont le bouclier d'eau ou le carburant.
- **Haubans jaunes** du rendu de 2008 : c'est le mât (propulsion-c18).
- **Corolle « en cône qui se rétrécit vers l'arrière »** (cs-112268-086, fs-3231994-008, t24363491-017) : description du cône miroir, pas de la corolle.
- **Corolle en glace**, 600 m d'épaisseur, 14 km de rayon, 28 Gt : 2006. Les pages de 2012 du wiki recopient ce passage (sn-arche-interstellaire-article-208).
- Le débit de 1 t/s (t38976009-022) et les 30 t/s (fs-4537064-040) : ordres de grandeur de conversation.
- Modèles CBFR et QED (t8804759) : calculs d'un participant.
- Fusion en deux étages, surgénération dans le jet, chambre à striction (sp-article-fr-083 à -085, cs-42270, sn-arche-interstellaire-article-106 à -112) : 2006 à 2012. À citer en histoire.
- « Quelques mm/s² en fin de trajet » (t73105002-013) et 2 mm/s² (sp-1327-008).
- Portique supraconducteur « PSSI », fleuve de neutrons balayant l'espace : fiction (t20138594, t17860802-037).
- Schémas de principe de 2012 où la corolle est un disque trois fois plus large que le corps (fs-3927662).

## Nomenclature

- **Créer `cage_ecureuil`** : fusionner `nouveau:cage d'écureuil` et `nouveau:poutre en cage d'écureuil` ; y rattacher les anneaux d'amarrage ou porte-câbles.
- **`mat`** : garder deux parties, mât de poupe et mât de proue. « Poutre » est synonyme pour l'ensemble, mais « les poutres » désigne aussi les douze tubes : écrire « tube » pour ceux-ci.
- **`moteur`** : l'alias « capsule » est faux, les capsules sont les centrales de bord (t16918106-008 à -013). « Tore » désigne le plasma absorbant. Ajouter « alvéole » et « hexagone moteur » ; retirer « alvéoles » de `petale`.
- **`cables`** : distinguer `haubans` (corolle, bouclier), `cablerie_palier`, `brides_paroi`, câbles de cerclage du mât. Les câbles électriques vont à la centrale.
- **Créer `matelas_plasma`** (couverture, coussin, tore), tenu par « énergie », qui en a le plus de faits.
- `nouveau:metals sphere`, `Sphère des métaux`, `sphère de métaux` : un seul élément.
- `tuyere_magnetique` : retirer l'alias « turbine magnétique », qui désigne une pièce des centrales de bord (t16918106-030, -031).

## Pour les autres domaines

- **mission** : tient les accélérations par phase (`acceleration.…`, `freinage.…`). La borne de 2,3 km/s/an est fausse. Vers Proxima, l'esquisse de l'auteur n'a pas de phase B ; le projet en ajoute une (mission-q06), où la bascule prend place.
- **geometrie** : ajouter la position du palier (x = 0, provisoire). Centre de gravité calculé : +6300 m au départ, +4100 en A2, +2400 en vol libre. Le tunnel et le Moyeu de 2019 ne laissent pas au mât ses 10°.
- **protection** : les haubans intérieurs de la corolle traversent le cône arrière du bouclier d'eau. Pendant le passage, ce bouclier change de bout avec la corolle. Le flux de plasma protège la corolle au freinage (message fs-3930704).
- **carburant** : accord complet sur les masses. Les 0,52 Gt du mât citées dans carburant-l02 sont quatre fois trop fortes : 0,13 Gt.
- **energie** : 6000 K pour 10 PW sur 200 km² donne 5400 K au recalcul. Le courant de la tuyère viendrait de la chaleur du bouclier d'eau (t74653641-024).
- **vie** : 1000 personnes en trois équipes pour la propulsion (message t63140159), 10 000 pour la bascule.
- **construction** : la corolle grandit avec le corps (sp-ce13547-006, sp-867-017) ; filer des kilomètres de câble (sp-690-012).
