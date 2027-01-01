<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Contradictions — Propulsion, corolle, mât, palier et haubans

[Retour à la documentation](../README.md) · [Tous les domaines](contradictions.md)

Affirmations de l'auteur qui ne s'accordent pas, et ce que la documentation retient. Tiré de `docs/arche/registres/`. « Documents » : ceux qui citent l'entrée.

### <a id="propulsion-c01"></a>propulsion-c01 — Rythme des détonations et taille des boules de neige

- boules de glace de 10 m de diamètre, soit 480 t chacune (envisagé) — 2019-06 [[t56725817-018]]
- 27 t/s éjectées en A1, puis 10,5 à 2,2 t/s en A2 — 2015-09 à 2026-05 [[t74653641-044], [t74653641-056], [t74653641-057]]
- détonations à un rythme élevé — 2026-11 [[t75539719-003]]

**Retenu (provisoire) :** Le principe pulsé, le débit et la puissance ; la taille de 10 m reste une piste.

**Pourquoi :** Recalcul : avec des boules de 480 t, toute la corolle ne tire qu'une fois toutes les 18 s en A1, et une fois toutes les 46 à 216 s en A2. Répartis sur 1728 hexagones, cela fait un tir par hexagone toutes les 8 à 9 h. Un rythme élevé suppose des boules plus petites, ce que permettent les 7 à 10 cm d'eau que l'auteur juge suffisants en 2026 pour ralentir les neutrons ([t74653641-013]), au lieu de 5 m en 2019 ([t56725817-015]).

Documents : [08]

### <a id="propulsion-c02"></a>propulsion-c02 — Vitesse d'éjection, 15 000 km/s du premier message contre le jeu de 2015-2026

- 15 000 km/s (0,05 c), 4500 km/s de croisière, 1 à 2 siècles — 2005-11 à 2012-08 [[t7640805-050], [fs-415137-025], [sp-article-fr-108], [sn-arche-interstellaire-article-138]]
- 5648 km/s, jet dilué avec de l'eau — 2012-08 [[t31320566-019]]
- 867 km/s, puis 1380 à 3000, puis 4800 km/s — 2015-09 à 2026-05 [[t74653641-043], [t74653641-055], [t74653641-071], [fs-5731383-022]]

**Retenu :** 867 km/s en A1, u = -v de 1380 à 3000 km/s en A2, 4800 km/s en A3

**Pourquoi :** Le premier message du fil porte une date d'édition de 2018, mais son texte est celui de février 2006 ([carburant-c01]). L'auteur explique le passage : un jet lent coûte plus de masse mais moins d'énergie, et l'énergie est la ressource rare ([t49261325-001], [t49841064-006]). Les valeurs de 2015 se recalculent toutes.

Documents : [08]

### <a id="propulsion-c03"></a>propulsion-c03 — Accélération à la fin de la phase A1

- accélération de 1,8 à 2,3 km/s/an pendant A1 — 2015-09 à 2026-05 [[t74653641-046], [t74653641-047]]
- poussée constante de 2,4 Mt, masse de 400 à 81 Gt, 1380 km/s gagnés en 380 ans — 2015-09 à 2026-05 [[t74653641-045], [t74653641-049], [t74653641-040]]

**Retenu :** 8,9 km/s/an à la fin de A1

**Pourquoi :** À poussée constante, l'accélération croît comme la masse décroît : 1,82 × 400 / 81,4 = 8,9. La moyenne sur la phase, 1380 / 380 = 3,6 km/s/an, dépasse déjà la borne de 2,3. Les huit autres accélérations, poussées et débits du schéma sont justes : c'est une case fausse, recopiée depuis 2015.

Documents : [08]

### <a id="propulsion-c04"></a>propulsion-c04 — Vitesse d'éjection au freinage

- 4500 km/s, dans le texte — 2026-05 [[t74653641-026]]
- 4800 km/s, sur le schéma du même message — 2015-09 à 2026-05 [[t74653641-071], [t74556255-043], [fs-5731383-041]]

**Retenu :** 4800 km/s

**Pourquoi :** Seule valeur qui redonne le débit (0,87 t/s), la poussée (0,42 Mt), les accélérations et le rapport de 1,6 entre u et la vitesse de croisière. 4500 km/s est de mémoire ; c'était la vitesse de croisière de l'arche jusqu'en 2012.

Documents : [08]

### <a id="propulsion-c05"></a>propulsion-c05 — Accélération en fin de trajet

- péniblement quelques mm/s² en fin de trajet, à 10 PW — 2025-06 [[t73105002-013]]
- 6,6 km/s par an à la fin du freinage, soit 0,21 mm/s² — 2026-05 [[t74653641-075]]

**Retenu :** 0,21 mm/s² à la fin du freinage, 0,28 au plus à la fin de A1

**Pourquoi :** Ordre de grandeur de conversation. Les 2 à 3 mm/s² sont ceux de l'arche de 2007 à 2012 (4500 km/s en 57 ans, fs-3930449-01.png).

Documents : [08]

### <a id="propulsion-c06"></a>propulsion-c06 — Puissance motrice de 4 exawatts (2009 à 2012)

- 4 EW — 2009-05 à 2012-07 [[sp-ce187285-008], [sn-trajet-de-l-arche-108], [cs-243254-003]]
- 5,2 t/s à 15 000 km/s, soit 0,59 EW — 2008-05 à 2012-06 [[sn-trajet-de-l-arche-107], [sn-trajet-de-l-arche-105]]

**Retenu :** Sans effet aujourd'hui ; 4 EW cité comme valeur de l'époque, avec l'écart

**Pourquoi :** ½ q u² = 0,5 × 5200 × (1,5e7)² = 5,9e17 W. Le facteur 7 n'est pas expliqué. En 2008 l'auteur signalait déjà un facteur 2 inexpliqué ([sp-1242-009]). La poussée (78,5 GN) est juste.

Documents : [08]

### <a id="propulsion-c07"></a>propulsion-c07 — Passage de la corolle en proue, avec ou sans démontage

- moteurs retirés câble par câble et reposés sur le mât avant — 2013-04 [[fs-4477172-021], [fs-4477172-022]]
- toute la corolle tourne vers l'avant en une étape, sans rien démonter ; seules les attaches changent de mât — 2017-05 [[t49830828-006], [t49830828-001]]
- moteurs désassemblés et réassemblés en proue — 2015-09 à 2026-05 [[t74653641-078], [t74556255-048], [t56998013-052], [fs-5731383-045], [pdf-t43183187-01-155]]

**Retenu (provisoire) :** La corolle passe de la pointe du mât de poupe à celle du mât de proue. Moteurs démontés et remontés, d'après le schéma redonné en dernier ; manœuvre par câbles, d'après le texte de 2017.

**Pourquoi :** La mention du schéma date de 2015 et a été republiée sans réserve en 2019 et deux fois en 2026. Le message de 2017, plus précis, la contredit sur le démontage. Les deux s'accordent sur l'essentiel : la corolle se déplace et l'arche ne se retourne pas.

Documents : [09]

### <a id="propulsion-c08"></a>propulsion-c08 — Géométrie de la corolle, cotes, dessin de profil et rendus

- pétale de 1790 m, 3900 m et 6000 m, cône à 30°, 8000 m de rayon — 2011-10 à 2019-02 [[t55774363-051], [t55774363-052], [t55774363-053], [t42071033-063], [t55774363-021]]
- vue de profil du même plan : pétales de 20° d'ouverture, soit environ 1750 m au petit bord et 2800 m au grand — 2019-02 [[t55774363-048], [t74653641-105]]
- rendus : couronne plate ou presque, diamètre double de celui du corps ou davantage, larges vides jusqu'au bord — 2008-04 à 2016-11 [[t14640506-025], [fs-5744621-032], [pdf-t43183187-01-178]]

**Retenu (provisoire) :** Les cotes : 1790, 3900, 6000 m, à 30°, 8000 m de rayon

**Pourquoi :** Les trois cotes du pétale sont celles d'une corolle plate : de 5000 à 11 000 m de rayon, un secteur de 20° passe bien de 1790 à 3900 m. En 2011, le plan coté replie la corolle à 30° et ramène son rayon à 8000 m sans revoir le grand côté. Les pétales cotés tiennent encore, mais les vides se resserrent de 860 à 370 m au lieu de s'élargir. La surface de 204 km² dépend du grand côté de 3900 m.

Documents : [09]

### <a id="propulsion-c09"></a>propulsion-c09 — Bandes rouges ou bleues des schémas : corolle ou jets

- six trapèzes en éventail, « moteurs ou jets », au-delà d'une corolle en plaque bombée — 2008-11 à 2026-05 [[t74653641-085], [t74653641-087], [cs-112268-088], [t34120822-010]]
- bandes rouges légendées « corolle motrice », « corolle moteur », « flower-shaped fusion engines » — 2010-10 à 2026-05 [[t74653641-105], [t55774363-048], [fs-4477172-052]]

**Retenu :** Les bandes sont les pétales de la corolle ; aucun jet n'est dessiné. La plaque mince et le cône gris sont le bouclier d'eau.

**Pourquoi :** Vérifié sur cinq images légendées (t55774363-01.png, t74653641-01.png, cs-219908-01.gif, fs-3930449-01.png, t56998013-01.png). Six pétales sur douze sont visibles de profil. Rouge : allumés ; bleu foncé : éteints. L'éjection de plasma est la zone mauve pâle située plus en arrière sur les schémas de 2010 à 2012.

Documents : [09]

### <a id="propulsion-c10"></a>propulsion-c10 — Nombre de moteurs et d'hexagones

- 54 moteurs × 144 hexagones × 12 pétales = 93 312 — 2008-04 [[cs-90077-002], [cs-90077-003], [cs-90077-005]]
- cent mille moteurs — 2008-03 à 2013-06 [[fs-4537064-032], [t33711338-006], [cs-86270-010]]
- plusieurs milliers d'alvéoles moteurs (envisagé) — 2019-03 [[t55913254-006]]
- pétale dessiné avec 107 hexagones de 400 m — 2019-02 [[t55774363-050]]

**Retenu (provisoire) :** 144 grands hexagones par pétale, 54 moteurs chacun

**Pourquoi :** Seul décompte complet. Les 1728 hexagones sont peut-être les « milliers d'alvéoles » de 2019, chacune tirant ses charges : le mode pulsé rend les 93 312 petits moteurs douteux. Le dessin du pétale est un motif, compté par le projet sur l'image.

Documents : [09]

### <a id="propulsion-c11"></a>propulsion-c11 — Un ou deux mâts

- deux mâts de 12 km, en poupe et en proue — 2006-06 à 2013-06 [[fs-4536149-013], [sn-arche-de-gilgamesh-012], [t17424164-019]]
- un mât unique de 18 km, « mono mât maintenant » — 2013-09 à 2014-04 [[fs-4595978-010], [fs-4598135-054], [t37815228-001]]
- deux fuseaux bout à bout sur les plans ; attaches déplacées « de la pointe du mât de poupe à celle du mât de proue » — 2015-05 à 2026-05 [[t55774363-055], [fs-5731417-038], [t49830828-006]]

**Retenu :** Deux fuseaux de 12,4 km

**Pourquoi :** Le retour n'est pas expliqué, mais tous les dessins depuis 2015 montrent deux fuseaux et le texte de mai 2017 parle de deux mâts. La cote de 18 000 m est un reste du mât unique ([geometrie-c01]).

Documents : [09], [20]

### <a id="propulsion-c12"></a>propulsion-c12 — Débattement du mât

- environ 10° — 2006-06 à 2013-09 [[fs-4595042-003], [fs-4537064-017], [t14640506-010], [t8790495-003]]
- 5° — 2006-07 [[fs-707165-004]]
- 3°, évidement agrandi à 1400 m — 2013-09 [[fs-4597112-002]]

**Retenu (provisoire) :** 10° au plus

**Pourquoi :** Les 3° appartiennent au mât unique, abandonné : un mât qui traverse toute l'arche bute plus tôt. Avec deux fuseaux articulés au palier, le tunnel de 1000 m sur 3800 laisserait environ 11°. Recalcul du projet : le Moyeu de 2019 (250 m de rayon intérieur sur 3000 m) n'en laisse pas 5, et la cage d'écureuil 3 ou 4. Au départ, le trou de 500 m de rayon, qui s'étend jusqu'à 10 100 m du centre, limite le fuseau avant à environ 2° avec le profil du projet (153 m de rayon hors tout à cette distance), 2,8° pour un mât sans épaisseur.

Documents : [09], [12]

### <a id="propulsion-c13"></a>propulsion-c13 — Emplacement du palier et centre de gravité

- au centre exact du corps — 2006-06 à 2013-03 [[t33552392-072], [sn-arche-interstellaire-article-203], [sp-article-fr-303]]
- au centre de gravité de l'ensemble, 7300 m en avant du milieu du corps — 2013-09 [[fs-4595086-001], [fs-4595086-002], [fs-4595086-020]]
- à la proue, devant le centre de masse, ce qui supprime tout problème de stabilité — 2013-09 [[fs-4595978-002], [fs-4595978-005], [fs-4598135-048]]
- deux fuseaux croisés au centre du corps, palier non légendé — 2015-05 à 2026-05 [[t55774363-055], [pdf-t43183187-01-106]]

**Retenu (provisoire) :** Au centre du corps, comme sur les plans depuis 2015

**Pourquoi :** L'objection de 2013 reste entière et s'est aggravée : avec 380 Gt à l'avant, le centre de gravité est à 6300 m en avant du milieu du corps au départ, 4100 m au début de A2, 2400 m en vol libre (calcul du projet). L'auteur n'a pas dit pourquoi il est revenu au centre. Le schéma d'essai du mât unique plaçait le centre de gravité à 3000 m.

Documents : [02], [09], [20]

### <a id="propulsion-c14"></a>propulsion-c14 — Diamètre du palier central

- environ 25 m — 2007-02 à 2012-08 [[sp-article-fr-187], [sn-arche-interstellaire-article-204]]
- environ 100 m, avec 5 teslas — 2007-04 à 2007-12 [[sp-692-008], [sp-692-011], [fs-1445172-021]]
- 12 à 13 m « de surface » avec 18 teslas, pour 1e11 N — 2007-02 à 2013-03 [[t33552735-030], [sp-1093-010], [fs-979292-010]]

**Retenu :** 25 m de diamètre

**Pourquoi :** Les 12 à 13 m sont un rayon : le calcul voisin donne « un disque de 280 m de rayon ». Ils rejoignent les 25 m, que confirme l'échelle du schéma agrandi (27 m). Le recalcul donne 16 m de rayon pour 1e11 N, 14 m pour 8 Mt et 7,5 m pour les 2,4 Mt actuels : 25 m de diamètre suffisent aujourd'hui, avec 11 teslas.

Documents : [09]

### <a id="propulsion-c15"></a>propulsion-c15 — Calculs du mât (masse, flambage, report de force)

- masse des deux demi-mâts : 0,52 Gt — 2008-03 à 2013-03 [[t33552735-020], [sp-1173-019]]
- un tube résiste à 1e10 N, avec I = pi(D⁴ - d⁴)/32 — 2008-03 à 2013-03 [[t33552735-015], [sp-1173-014]]
- report de force de 0,28 Mt, « arrondi à 0,3 GN » — 2008-03 [[fs-1608811-013]]

**Retenu :** 0,13 Gt, 4,7 GN par tube, 2,7 GN de report

**Pourquoi :** Masse : pi(D² - d²) au lieu de pi/4 (D² - d²), quatre fois trop. Flambage : le moment d'inertie de flexion d'un tube se divise par 64 ; 32 est celui de torsion. Avec 4,7 GN, les douze tubes ne portaient pas les 6,5 GN chacun de 2013 ; ils portent sans peine les 2 GN d'aujourd'hui. Report : erreur d'unité, la section de câble de 4 m² est calculée avec la bonne valeur.

Documents : [09]

### <a id="propulsion-c16"></a>propulsion-c16 — Cage d'écureuil et Moyeu, longueurs incompatibles

- cage environ deux fois plus longue que le Moyeu, anneaux au-delà de ses bouts — 2007-02 à 2013-09 [[fs-4595042-053], [fs-3934122-038], [fs-4595042-054]]
- Moyeu de 3000 m de long dans un tunnel de 3800 m — 2019-07 [[t57003057-004], [t55774363-033]]

**Retenu (provisoire) :** Cage de 3700 m, anneaux entre 1600 et 1800 m du centre

**Pourquoi :** Une cage de 6000 m sortirait du corps. Le schéma n'a pas été refait depuis l'allongement du Moyeu. Il n'est pas non plus à l'échelle : la barre du détail agrandi donne au tunnel dessiné 6000 m de long et 1200 m de diamètre.

Documents : [09]

### <a id="propulsion-c17"></a>propulsion-c17 — Douze tubes de 30 m et palier de 25 m

- douze tubes de 30 m de diamètre — 2008-03 à 2013-09 [[fs-4595042-023], [t33552735-012]]
- faisceau d'une dizaine de mètres au droit d'un palier de 25 m — 2007-02 à 2013-09 [[fs-4595042-062], [sp-article-fr-187]]

**Retenu :** Les deux cotes, avec une pièce de raccord à inventer

**Pourquoi :** Serrés l'un contre l'autre, douze tubes de 30 m forment une couronne de 146 m de diamètre, ce que montre le rendu du mât de 2008 (sp-1173-02.jpg). Les tubes ne peuvent donc pas se rejoindre au palier : il faut une pièce conique ou des tubes amincis.

Documents : [09]

### <a id="propulsion-c18"></a>propulsion-c18 — Lignes jaunes du rendu de 2008

- haubans convergents partant des pétales vers un petit anneau de poussée dans le moyeu — 2012-08 et 2013-03 [[sn-arche-interstellaire-article-232], [sn-arche-interstellaire-article-234], [t33552392-091]]
- mât figuré en jaune, câbles en gris — 2008-04 et 2012-03 [[t14640506-010], [fs-3934122-004]]

**Retenu :** Les lignes jaunes sont les douze tubes du mât : un fuseau qui se referme en pointe à chaque bout, avec un anneau de maintien à son renflement. Les haubans de la corolle sont les traits gris.

**Pourquoi :** Vérifié en agrandissant l'image ; conforme à la légende de l'auteur. Les descriptions en « haubans jaunes » sont des lectures de fiche, pas des dires de l'auteur.

### <a id="propulsion-c19"></a>propulsion-c19 — Poussée de l'arche en 2006

- 350 GN, « 3,5 Mt », pour 50 Gt accélérées à 7 mm/s² — 2006-02 à 2006-12 [[t7640805-073], [fs-895534-013]]
- 10 GN, « 1 mégatonne » — 2006-02 [[cs-6669-065]]
- 100 Mt — 2006-06 à 2006-08 [[t8794933-004], [t9097717-006]]

**Retenu :** Sans effet aujourd'hui ; 350 GN, soit 36 Mt, pour l'état de 2006

**Pourquoi :** 50 Gt × 7 mm/s² = 350 GN, donc 36 Mt et non 3,5 : une erreur de facteur dix dans la conversion. Les 100 Mt de juin 2006 ne sont pas justifiées par un calcul.

Documents : [08], [20]

[carburant-c01]: contradictions-carburant.md#carburant-c01
[cs-112268-088]: references-astronautique.md#cs-112268-088
[cs-243254-003]: references-astronautique.md#cs-243254-003
[cs-6669-065]: references-astronautique.md#cs-6669-065
[cs-86270-010]: references-astronautique.md#cs-86270-010
[cs-90077-002]: references-astronautique.md#cs-90077-002
[cs-90077-003]: references-astronautique.md#cs-90077-003
[cs-90077-005]: references-astronautique.md#cs-90077-005
[fs-1445172-021]: references-futura-2007.md#fs-1445172-021
[fs-1608811-013]: references-futura-2008.md#fs-1608811-013
[fs-3934122-004]: references-futura-2012.md#fs-3934122-004
[fs-3934122-038]: references-futura-2012.md#fs-3934122-038
[fs-415137-025]: references-futura-2005.md#fs-415137-025
[fs-4477172-021]: references-futura-2013.md#fs-4477172-021
[fs-4477172-022]: references-futura-2013.md#fs-4477172-022
[fs-4477172-052]: references-futura-2013.md#fs-4477172-052
[fs-4536149-013]: references-futura-2013.md#fs-4536149-013
[fs-4537064-017]: references-futura-2013.md#fs-4537064-017
[fs-4537064-032]: references-futura-2013.md#fs-4537064-032
[fs-4595042-003]: references-futura-2013.md#fs-4595042-003
[fs-4595042-023]: references-futura-2013.md#fs-4595042-023
[fs-4595042-053]: references-futura-2013.md#fs-4595042-053
[fs-4595042-054]: references-futura-2013.md#fs-4595042-054
[fs-4595042-062]: references-futura-2013.md#fs-4595042-062
[fs-4595086-001]: references-futura-2013.md#fs-4595086-001
[fs-4595086-002]: references-futura-2013.md#fs-4595086-002
[fs-4595086-020]: references-futura-2013.md#fs-4595086-020
[fs-4595978-002]: references-futura-2013.md#fs-4595978-002
[fs-4595978-005]: references-futura-2013.md#fs-4595978-005
[fs-4595978-010]: references-futura-2013.md#fs-4595978-010
[fs-4597112-002]: references-futura-2013.md#fs-4597112-002
[fs-4598135-048]: references-futura-2013.md#fs-4598135-048
[fs-4598135-054]: references-futura-2013.md#fs-4598135-054
[fs-5731383-022]: references-futura-2016.md#fs-5731383-022
[fs-5731383-041]: references-futura-2016.md#fs-5731383-041
[fs-5731383-045]: references-futura-2016.md#fs-5731383-045
[fs-5731417-038]: references-futura-2016.md#fs-5731417-038
[fs-5744621-032]: references-futura-2016.md#fs-5744621-032
[fs-707165-004]: references-futura-2006.md#fs-707165-004
[fs-895534-013]: references-futura-2006.md#fs-895534-013
[fs-979292-010]: references-futura-2007.md#fs-979292-010
[geometrie-c01]: contradictions-geometrie.md#geometrie-c01
[pdf-t43183187-01-106]: references-pdf.md#pdf-t43183187-01-106
[pdf-t43183187-01-155]: references-pdf.md#pdf-t43183187-01-155
[pdf-t43183187-01-178]: references-pdf.md#pdf-t43183187-01-178
[sn-arche-de-gilgamesh-012]: references-pages.md#sn-arche-de-gilgamesh-012
[sn-arche-interstellaire-article-138]: references-pages.md#sn-arche-interstellaire-article-138
[sn-arche-interstellaire-article-203]: references-pages.md#sn-arche-interstellaire-article-203
[sn-arche-interstellaire-article-204]: references-pages.md#sn-arche-interstellaire-article-204
[sn-arche-interstellaire-article-232]: references-pages.md#sn-arche-interstellaire-article-232
[sn-arche-interstellaire-article-234]: references-pages.md#sn-arche-interstellaire-article-234
[sn-trajet-de-l-arche-105]: references-pages.md#sn-trajet-de-l-arche-105
[sn-trajet-de-l-arche-107]: references-pages.md#sn-trajet-de-l-arche-107
[sn-trajet-de-l-arche-108]: references-pages.md#sn-trajet-de-l-arche-108
[sp-1093-010]: references-strangepaths.md#sp-1093-010
[sp-1173-014]: references-strangepaths.md#sp-1173-014
[sp-1173-019]: references-strangepaths.md#sp-1173-019
[sp-1242-009]: references-strangepaths.md#sp-1242-009
[sp-692-008]: references-strangepaths.md#sp-692-008
[sp-692-011]: references-strangepaths.md#sp-692-011
[sp-article-fr-108]: references-pages.md#sp-article-fr-108
[sp-article-fr-187]: references-pages.md#sp-article-fr-187
[sp-article-fr-303]: references-pages.md#sp-article-fr-303
[sp-ce187285-008]: references-strangepaths.md#sp-ce187285-008
[t14640506-010]: references-hfr-2008.md#t14640506-010
[t14640506-025]: references-hfr-2008.md#t14640506-025
[t17424164-019]: references-hfr-2009.md#t17424164-019
[t31320566-019]: references-hfr-2012.md#t31320566-019
[t33552392-072]: references-hfr-2013.md#t33552392-072
[t33552392-091]: references-hfr-2013.md#t33552392-091
[t33552735-012]: references-hfr-2013.md#t33552735-012
[t33552735-015]: references-hfr-2013.md#t33552735-015
[t33552735-020]: references-hfr-2013.md#t33552735-020
[t33552735-030]: references-hfr-2013.md#t33552735-030
[t33711338-006]: references-hfr-2013.md#t33711338-006
[t34120822-010]: references-hfr-2013.md#t34120822-010
[t37815228-001]: references-hfr-2014.md#t37815228-001
[t42071033-063]: references-hfr-2015.md#t42071033-063
[t49261325-001]: references-hfr-2017.md#t49261325-001
[t49830828-001]: references-hfr-2017.md#t49830828-001
[t49830828-006]: references-hfr-2017.md#t49830828-006
[t49841064-006]: references-hfr-2017.md#t49841064-006
[t55774363-021]: references-hfr-2019.md#t55774363-021
[t55774363-033]: references-hfr-2019.md#t55774363-033
[t55774363-048]: references-hfr-2019.md#t55774363-048
[t55774363-050]: references-hfr-2019.md#t55774363-050
[t55774363-051]: references-hfr-2019.md#t55774363-051
[t55774363-052]: references-hfr-2019.md#t55774363-052
[t55774363-053]: references-hfr-2019.md#t55774363-053
[t55774363-055]: references-hfr-2019.md#t55774363-055
[t55913254-006]: references-hfr-2019.md#t55913254-006
[t56725817-015]: references-hfr-2019.md#t56725817-015
[t56725817-018]: references-hfr-2019.md#t56725817-018
[t56998013-052]: references-hfr-2019.md#t56998013-052
[t57003057-004]: references-hfr-2019.md#t57003057-004
[t73105002-013]: references-hfr-2025.md#t73105002-013
[t74556255-043]: references-hfr-2026.md#t74556255-043
[t74556255-048]: references-hfr-2026.md#t74556255-048
[t74653641-013]: references-hfr-2026.md#t74653641-013
[t74653641-026]: references-hfr-2026.md#t74653641-026
[t74653641-040]: references-hfr-2026.md#t74653641-040
[t74653641-043]: references-hfr-2026.md#t74653641-043
[t74653641-044]: references-hfr-2026.md#t74653641-044
[t74653641-045]: references-hfr-2026.md#t74653641-045
[t74653641-046]: references-hfr-2026.md#t74653641-046
[t74653641-047]: references-hfr-2026.md#t74653641-047
[t74653641-049]: references-hfr-2026.md#t74653641-049
[t74653641-055]: references-hfr-2026.md#t74653641-055
[t74653641-056]: references-hfr-2026.md#t74653641-056
[t74653641-057]: references-hfr-2026.md#t74653641-057
[t74653641-071]: references-hfr-2026.md#t74653641-071
[t74653641-075]: references-hfr-2026.md#t74653641-075
[t74653641-078]: references-hfr-2026.md#t74653641-078
[t74653641-085]: references-hfr-2026.md#t74653641-085
[t74653641-087]: references-hfr-2026.md#t74653641-087
[t74653641-105]: references-hfr-2026.md#t74653641-105
[t75539719-003]: references-hfr-2026.md#t75539719-003
[t7640805-050]: references-hfr-2006.md#t7640805-050
[t7640805-073]: references-hfr-2006.md#t7640805-073
[t8790495-003]: references-hfr-2006.md#t8790495-003
[t8794933-004]: references-hfr-2006.md#t8794933-004
[t9097717-006]: references-hfr-2006.md#t9097717-006
[02]: ../02-geometrie-et-rotation.md
[08]: ../08-propulsion.md
[09]: ../09-corolle-mat-et-palier.md
[12]: ../12-protection-et-risques.md
[20]: ../20-chronologie.md
