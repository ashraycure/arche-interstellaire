# Fiche de détail : le corps vu du dehors

Conventions : confiance notée `S` sourcé, `D` déduit, `E` extrapolé (choix du projet, jamais attribué à Gilgamesh d'Uruk). « Image vue » = ouverte pour cette fiche. Renvois « 03 », « 11 », « 18 » = documents de `docs/arche/`. Repère : x le long de l'axe, positif vers la proue ; r distance à l'axe. « Mesure » = pixels relevés sur un dessin, donc `D`.

Taille à l'écran (champ de 45°, image de 1080 lignes, calcul) : à 45 km, 1 pixel = 35 m ; à 5 km, 1 pixel = 3,8 m ; à 50 m, 1 m = 26 pixels. Un bourrelet de 4,5 m fait donc 0,13 pixel, 1,2 pixel, 117 pixels.

## 0. À savoir avant de dessiner

| Point | Conséquence | Appui |
|---|---|---|
| Sur le cylindre, la pesanteur tire vers l'espace | tout pend sous la coque, rien n'est posé dessus | S `passerelle.pesanteur` |
| Sur les fonds, c'est l'inverse : vus de l'espace, ce sont des cuvettes. La pesanteur (vers les r croissants) plaque contre la paroi | on se tient **debout sur** la face extérieure d'un fond, sur une pente ; une passerelle suspendue y est impossible | D, d'après `corps.profil_fond` : en un point du creux, le vide est du côté des r plus petits. Contredit 03, « Les fonds », ligne 0 du tableau (question Q1) |
| Le fond arrière est enfermé : cône arrière de 5000 à 1000 m de rayon, à 20 m de la face du corps | on ne le voit que depuis la cavité sombre entre cône et corps, jamais de loin | D, 02 « Repères » et règle des 20 m |
| Le fond avant est masqué par la glace pendant A1 | visible du dehors seulement quand la glace du creux est consommée | D, 02 « Quatre configurations » |
| Le cylindre est de révolution : stries et passerelles ne font pas voir la rotation | seules les pièces réparties sur le tour la montrent : peignes, montants, trappes | D |
| Le corps est dans l'ombre de la corolle | aucune lumière de la corolle sur la coque ; l'éclairage est un choix à part | S 02 « La ligne qui fixe la silhouette » |
| Vu d'un point fixe, la coque file à 221 m/s à la hauteur des planchers ; un montant tous les 3,7 m avance d'un pas entier par image à 60 images/s | effet stroboscopique : les montants paraîtront immobiles. Fondre les montants en bande de teinte moyenne en repère fixe | D : 2π × 5003,5 / 142 / 60 = 3,69 m |

## 1. Coque (`paroi_perimetrique`)

**1. Ce que c'est.** La paroi cylindrique du corps, sous l'océan : une masse de cordes de bois jointives qui font le tour, en tension, et portent l'océan.

**2. Cotes.**

| Paramètre ou cote | Valeur | Conf. |
|---|---|---|
| `corps.longueur`, `corps.rayon` (face extérieure, geometrie-q03) | 10 000 m, 5000 m | S |
| `paroi_perimetrique.epaisseur` | 50 m | S |
| `paroi_perimetrique.rayon_interieur` | 4950 m | D |
| `paroi_perimetrique.nombre_rangs`, `.motif` | 10, 4-2-4 | S |
| `paroi_perimetrique.coupe_dessin` | six couches, 50,3 m | E |
| `toron.torons_par_rang` | 2220 | D |
| Arrêt des quatre rangs extérieurs avant la face du corps | 40 m | E paroi-l02 |
| Marche au bord, sans paramètre : 0,5 + 16,2 | 16,7 m | D de `coupe_dessin` et paroi-l02 |

**3. Aspect selon l'auteur.**
- Noir mat, grenu, sans hublot : S `epiderme.couleur`, `paroi.hublots`. « On ne voit presque rien » d'elle, le corps se fond dans le ciel : S t16839090-004.
- `sp-989-01.jpg` (2007, image vue) : cylindre gris-noir, texture en **petites écailles irrégulières**, comme un cuir ou une écorce craquelée, et non en stries ; reflet large et doux ; bord arrondi clair. L'échelle du grain n'est pas réaliste (plusieurs dizaines de mètres au moins, mesure grossière).
- `fs-5744621-02.png` (2016, image vue) : **même rendu que 2007**, recadré, avec « epiderm, emissivity close to 1 (black body) ».
- `t14640506-01.jpg` (2008, image vue) et PDF `t43183187-01`, page 28 (2015, image vue) : cylindre lisse vert olive très sombre ; en 2015, arêtes nettement arrondies.
- PDF, page 27 (image vue) : treillis brun en deux directions, tour et rayons ; image de structure, pas d'aspect.
- `fs-3737252-02.png` (image vue) : une trentaine de cerceaux orange doubles, longerons bleus parallèles à l'axe. Schéma de direction, les torons sont jointifs : S fs-3737252-013.
- `sp-article-fr-21.jpg` (2007, image vue, agrandie) : au bord, les rangs extérieurs s'arrêtent net et laissent une **marche** ; la bande brune s'arrondit derrière eux et monte vers le fond.

**4. Ce qui manque, et proposition.**

| Manque | Proposition `E` | Appui |
|---|---|---|
| Variation d'aspect à l'échelle du kilomètre | marqueterie très discrète (écart de teinte de quelques %), par modules de 220 m le long du tour et de quelques torons de large | les segments sont remplacés un par un (S t63140159-007) : leur épiderme n'a pas le même âge ; rejoint le grain des rendus de 2007 |
| Trace des peignes au dehors | bande de 4,5 m de large, parallèle à l'axe, tous les 220 m, où les bourrelets s'interrompent ; l'épiderme la recouvre | un toron s'arrête au peigne (S `toron.assemblage`), l'épiderme couvre tout |
| Forme du bord | marche de 16,7 m adoucie par l'épiderme, puis arrondi de 40 m ; 12 à 24 mailles dans l'arrondi | paroi-l02, `paroi_radiale.rayon_arrondi_externe` |

**5. À quatre distances.**

| Distance | À distinguer | Moyen |
|---|---|---|
| 45 km | silhouette noire, bord adouci, aucune strie | teinte, rugosité ; marqueterie à peine lisible |
| 5 km | satiné orienté dans le sens du tour, lignes de peignes, anneaux des passerelles, marche du bord (4 pixels) | motif de matière, sauf la marche : vraie forme |
| 50 m | bourrelets ronds de 4,5 m, sillons, passerelle, trappes | **vraie forme** sous 150 à 300 m environ |
| contact | grain du bitume, craquelures, coulures | matière (relief fin) |

**6. Écart avec la maquette.** `hull` : cylindre lisse à r = 5000, matière `hull`, bourrelets simulés par la normale (hauteur 0,9 m, estompés de 150 à 1200 m). Manquent : vraies formes de près, peignes, marche et arrondi du bord (arête vive aujourd'hui), grain. Le relief simulé ne change pas le contour sur l'horizon.

**7. Couverture.** Déjà montrée.

## 2. Fonds (`paroi_radiale`)

**1. Ce que c'est.** Les deux bouts du corps, creusés en entonnoir bombé jusqu'au col : deux épaisseurs de torons en rayons, séparées par 30 m de vide partiel.

**2. Cotes.** `corps.profil_fond` (15 points, D) ; `corps.profondeur_fond` 3100 m (D) ; `paroi_radiale.nombre_epaisseurs` 2, `.nombre_rangs` 2, `.epaisseur_unitaire` 8 m, `.epaisseur_totale` 45 m (S ; 46 m dessinés) ; `.longueur_developpee` 5750 m (D) ; `.rayon_arrondi_externe` 40 m et `.rayon_arrondi_interne` 35 m (E) ; `.disposition` en soleil, aucun toron en cercle (S).

Étages de peignes, calculés sur le profil (D), et nombre de torons jointifs de 4,5 m qu'il faudrait :

| Étage | r (m) | Profondeur (m) | Torons sur le tour |
|---|---|---|---|
| col | 500 | 3100 | 698 |
| 1 | 865 | 2983 | 1208 |
| 2 | 1235 | 2884 | 1725 |
| 3 | 1607 | 2790 | 2244 |
| 5 | 2335 | 2553 | 3261 |
| 7 | 3034 | 2238 | 4236 |
| 9 | 3652 | 1787 | 5099 |
| 11 | 4181 | 1235 | 5838 |
| 13 | 4567 | 575 | 6377 |
| bord (15) | 5000 | 0 | 6981 |

Pente de la face extérieure par rapport à l'horizontale locale (D, même profil) : 79° à la lèvre, 22 à 31° entre r = 4800 et 4250, 47° vers 3750, 65 à 77° sous 3000. Pesanteur : 0,95 g à 0,15 g.

**3. Aspect selon l'auteur.**
- Bourrelets en rayons : S sp-1316-080, D 03 « Son aspect ».
- `sp-1247-01.png` (image vue) : torons bruns en quinconce cernés de noir, canal bleu pâle à liseré vert ; en long, bois ocre à veines brunes en S. Trois rangs par épaisseur, remplacés par deux en 2009 (paroi-c15).
- `sp-article-fr-21.jpg` (image vue) : épaisseur externe brune, interne vert olive, courbes en éventail qui se resserrent vers le bord.
- `sp-989-01.jpg`, `sp-article-fr-19.jpg` (images vues) : fond de poupe presque noir, lisse ; en coupe, fines lignes rayonnantes.
- `t55774363-01.png` (2019, image vue) : un seul trait ocre ; lèvre presque droite, puis coude.
- `t8557756-02.jpg` (2006, image vue, vignette) : chevrons en étoile à 12 ou 24 pointes. **Ancien**, ne pas reprendre.

**4. Ce qui manque.**

| Manque | Proposition `E` | Appui |
|---|---|---|
| Répartition des torons du col au bord | à chaque étage de peignes, nouveau compte de torons (tableau, arrondi à un multiple de 12), largeur visible proche de 4,5 m au milieu de l'étage | paroi-q05 : « torons ajoutés à chaque étage » |
| Joint entre étages | anneau de 4,5 m de large au droit du peigne, couvert d'épiderme | `peigne.epaisseur` (E) |
| Accès à la face extérieure | sentier en corniche à plancher horizontal local, **posé** sur la pente, au droit des étages de peignes | pesanteur (section 0) ; on traverse la paroi par les peignes (S t27342949-026) |

**5. À quatre distances.** 45 km : creux noir, ou rien (glace, cône). 5 km : éventail de stries et 14 anneaux d'étages (motif). 50 m : bourrelets qui convergent, anneaux, sentier (vraies formes). Contact : même matière que la coque.

**6. Écart avec la maquette.** `caps-outer`, matière `hull-cap`. **Faux** : le motif suit l'angle avec un compte constant (6981 sur le tour) ; les bourrelets passent de 4,5 m au bord à 0,45 m au col. Manquent : étages, arrondi du bord. `sky-veil` couvre la face intérieure : correct, l'aspect du bois derrière reste une proposition (paroi-l06).

**7. Couverture.** Déjà montrés.

## 3. Col et paroi axiale (`col`, `paroi_axiale`)

**1. Ce que c'est.** Le tunnel de 3800 m qui traverse le corps, au vide, et sa paroi, qui prolonge les deux épaisseurs des fonds.

**2. Cotes.** `corps.longueur_col` 3800 m (S) ; `corps.rayon_col` 500 m (D, tracé à 364 m sur les plans, geometrie-c03) ; `corps.rayon_col_face_air` 546 m (E) ; `paroi_axiale.epaisseur` 46 m (E, paroi-l05). Vide autour du Moyeu : 50 m (D).

**3. Aspect selon l'auteur.**
- `fs-3934122-02.png` (2012, image vue, agrandie) et `sp-article-fr-20.jpg` (2007, image vue) : de l'axe vers l'air, **bande brune** (externe) continue, **rang de torons vus en bout**, **trait olive** (interne) continu, puis **torons vus en bout**. Le vide blanc visible entre les deux épaisseurs des fonds **disparaît le long du col**.
- Plaques de bride : lentilles allongées, torons en bout bordés d'un jonc ocre, d'où partent des brides obliques croisées ; « brides végétales » dans la légende de 2007. Détail dans la fiche du mât et du palier.
- Une dizaine d'anneaux bout à bout sur `fs-3737252-02.png` (image vue) : S pdf-t43183187-01-196.

**4. Ce qui manque.** Aspect de la face tournée vers l'axe : épiderme noir à bourrelets **autour** de l'axe (torons axiaux en cercle, S t10503624-070), `E`, parce que cette face est au vide (S fs-4595042-010) et que l'épiderme se forme au contact du vide. Anneaux : joints de peignes, tous les 380 m environ (3800 / 10), `E`. Raccord avec les fonds : angle arrondi, petit rayon (lu sur l'image de 2012, non coté).

**5. À quatre distances.** 45 km : point noir ou caché. 5 km : bouche ronde de 1000 m, mât au centre. 50 m : bourrelets en cercle, attaches des brides (vraies formes). Contact : épiderme.

**6. Écart avec la maquette.** `neck` lisse, sans motif ; `column-air` lisse. Manquent bourrelets, arrondi d'entrée, brides.

**7. Couverture.** Déjà montrés.

## 4. Torons (`toron`)

**1. Ce que c'est.** La corde creuse de bois vivant, unité de toute la paroi.

**2. Cotes.** `toron.diametre` 4,5 m, `.diametre_canal` 1,5 m, `.epaisseur_bois` 1,5 m (S) ; `.nombre_fibres` 54, `.nombre_petits_canaux` 12, `.diametre_fibre` 0,53 m (D) ; pas entre rangs 3,9 m (D) ; `.torons_par_rang` 2220 (D). Longueur d'un segment : 220 m ou 375 m, d'un peigne à l'autre (S).

**3. Aspect selon l'auteur.**
- `toron.aspect` (S) : câble torsadé, lianes en hélice, latex noir. Couleurs de dessin : bois `#CC6600` et `#D08B00`, veines `#993300`, fibres `#FFCC00`, eau `#BBE0E3`, liseré `#99CC00`.
- `fs-3737252-03.png` (2011) et `t50363041-01.png` (2017), images vues : amas de petits ronds jaunes cernés de noir, étoile d'eau bleu pâle au centre, **bord inférieur festonné à l'échelle des fibres** (petits lobes), pas seulement à celle du toron.
- `fs-4598135-01.png` (2013, image vue) : sections hexagonales ; 27 capsules numérotées ; barres noires de raccord. Document de travail (S fs-4598135-036).
- `fs-5744621-03.png` (2016, image vue) : torons bruns ronds cernés de noir, anneau vert, cœur bleu. Lecture la plus simple, bonne pour la vue moyenne.
- `t10015432-01.png` (2006, image vue) : trois torons serrant une passerelle de visite. **Ancien**.

**4. Ce qui manque.** Pas de l'hélice : 15 à 20 m par tour, `E`, ordre courant d'un câble (3 à 5 diamètres) ; sens de torsion inversé d'un rang à l'autre pour annuler le couple, `E`. Coupe fraîche : bois ocre mat, latex brillant aux joints, eau transparente à canal sombre, `E`.

**5. À quatre distances.** 45 et 5 km : rien. 50 m : au dehors, seulement le bourrelet couvert d'épiderme ; en coupe, rond, étoile d'eau, liseré vert. Contact (coupe) : 54 fibres, 12 petits canaux, racines vertes, faisceau optique.
- Au loin dans la coupe : motif de matière (ronds). Sous 60 m : section texturée exacte. Vraie forme : seulement quelques torons tronqués à des longueurs différentes au premier plan.

**6. Écart avec la maquette.** Aucune pièce ; tranche `hull-cut` d'un brun uni.

**7. Couverture.** `toron` (« trop_petit ») **devient montrable** : bourrelets de près et paroi en coupe.

## 5. Épiderme (`epiderme`)

**1. Ce que c'est.** La peau de bitume végétal qui étanche la coque au contact du vide.

**2. Cotes.** `epiderme.epaisseur` 0,5 m (S, provisoire, paroi-c06) ; `.couleur` noir mat grenu, `#1C1C1E` sur le rendu (S) ; `.emissivite` 1 ; `.temperature` 15 °C (S) ; `.relief` festonné (S). Profondeur des sillons, sans paramètre : **1,2 m** si l'épaisseur est constante (D : R = 2,25 + 0,5 ; R − √(R² − 2,25²) = 1,17 m).

**3. Aspect selon l'auteur.** Latex très visqueux, croûte durcie en surface par les protons, fluide dessous, qui coule dans les fissures (S sp-1316-006, -007, -032, -034). Relié à la paroi par des piliers « tendineux » (S cs-40134-049). `t34629468-01.png` (2013, image vue) : gaine vert-noir couvrant la demi-circonférence exposée d'un toron. `t7798987-01.jpg` (2006, image vue) : festons à l'échelle du toron. Relief en pneu, aiguilles de métal, villosités : pistes de 2005 à 2007, **non retenues**.

**4. Ce qui manque.**

| Manque | Proposition `E` | Appui |
|---|---|---|
| Grain | rugosité de 1 à 10 cm, rugosité optique ≥ 0,9 | « grenu » (S), corps noir |
| Craquelures | réseau fin à bords ressoudés, plaques de 0,5 à 2 m | croûte dure sur latex fluide, auto-colmatage (S) |
| Sillons plus lisses et un peu plus brillants | latex frais accumulé au creux | il coule entre les torons (S sp-1316-034) |
| Coulures vers l'espace | gouttes figées de quelques cm, rares, **pendantes** | pesanteur vers le dehors (S) ; sur les fonds, coulures vers le bord |

**5. À quatre distances.** 45 et 5 km : couleur et rugosité seules. 50 m : bourrelets en vraie forme. Contact : grain et craquelures en matière.

**6. Écart avec la maquette.** Confondu avec `hull` ; gris relevé `#32343a` pour la lisibilité (choix assumé dans `matieres.yaml`). Profondeur simulée de 0,9 m : proche des 1,2 m calculés.

**7. Couverture.** `epiderme` (« confondu ») **devient montrable** comme couche de la coupe ; au dehors, il reste la surface de la coque : à rattacher à la pièce des bourrelets.

## 6. Peignes et cavaliers (`peigne`, `cavalier`)

**1. Ce que c'est.** Des murs creux de carbone en travers des torons, qui leur amènent eau et lumière et où circulent les techniciens ; les cavaliers sont les dents où s'accrochent les fibres.

**2. Cotes.** `peigne.espacement_perimetrique` 220 m, `.espacement_radial` 375 m (S) ; `.nombre_perimetrique` 144, `.nombre_radial` 15 (D) ; `.epaisseur` 4,5 m, `.hauteur_perimetrique` 50 m, `.hauteur_radiale` 46 m (E) ; `.cavaliers_par_toron` 27 (D) ; galerie de 2 m, plancher tous les 3,9 m (E paroi-l04).

**3. Aspect selon l'auteur.** Carbone, creux, « contourné » (S fs-4598135-039) ; radiateurs d'aluminium solidaires (S fs-3737342-020) ; fenêtre ronde vers le canal du toron, après un sas (S `sas.toron`). `fs-4598135-01.png` (image vue) : cavaliers = barres noires courtes à cheval sur deux fibres voisines. L'accrochage n'est pas résolu, l'auteur le dit (S fs-4598135-033).

**4. Ce qui manque.** Forme du cavalier : selle arrondie de 0,53 m de large, en relief de 0,5 m, `E`, parce qu'une fibre en tension ne supporte pas une arête vive. Intérieur : parois noires satinées, caillebotis, conduites d'eau et gaines optiques en nappe, fenêtres rondes de 1,5 m (diamètre du canal), `E`. Éclairage de service : faible, `E`. Position angulaire : à (k + ½) × 2,5°, `E`, pour que les bords du secteur ouvert par défaut (30° et 90°) ne tombent pas dans un peigne.

**5. À quatre distances.** 45 km : rien. 5 km : lignes longitudinales fines (motif), les seules à montrer la rotation. 50 m : bande interrompant les bourrelets, trappe. Contact : rien de plus au dehors ; en coupe, galerie, selles et boucles de fibres (vraies formes, une seule travée).

**6. Écart avec la maquette.** Absents.

**7. Couverture.** `peigne` (« cache ») **devient montrable** : trace au dehors et face transversale de la coupe. `cavalier` (« trop_petit ») : montrable seulement dans la coupe rapprochée, marqué extrapolé.

## 7. Structure de carbone (`structure_carbone`)

- **Ce que c'est** : tout ce qui n'est pas vivant dans la paroi (peignes, tubes, cavaliers). S t32529899-002 à -005, `structure_carbone.materiau`.
- **Cotes** : aucune propre. **Aspect** : nappes de fibre enroulées ou superposées (S) ; pas d'image.
- **Proposition `E`** : noir profond satiné, trame tissée visible au contact seulement ; le distinguer de l'épiderme (mat, grenu) par le reflet, pas par la teinte.
- **Distances** : visible au contact et en coupe seulement, par les peignes.
- **Maquette** : absent. **Couverture** : reste absent comme pièce propre ; le dire « représenté par ses parties » (peigne, cavalier) si la règle de compilation l'admet. Le doublage des torons par un câble est une piste non retenue.

## 8. Interparoi (`interparoi`)

- **Ce que c'est** : le vide partiel de 30 m entre les deux épaisseurs d'un fond.
- **Cotes** : `interparoi.largeur` 30 m, `.pression` 0,02 bar, `.temperature` 20 °C (S).
- **Aspect selon l'auteur** : vapeur, condensation et ruissellement sur la paroi interne (S t16918106-042, t30748051-026). `t11770783-02.png` (2007, image vue) : condensation en tirets le long des parois du côté où descend la vapeur. `sp-1247-01.png` (image vue) : vide blanc, « pas à l'échelle ».
- **Manques, propositions `E`** : peignes en entretoises, tous les 375 m (paroi-l03) ; eau ruisselant sur la face **basse**, celle de l'épaisseur interne, vers le bord (pesanteur, pente de la section 2) ; pas de brouillard dense : à 0,02 bar, la vapeur est transparente, une buée près des parois suffit ; obscurité, sauf lampes de service.
- **Distances** : invisible du dehors ; en coupe, bande noire de 30 m lisible à 5 km (8 pixels).
- **Maquette** : tranche du fond pleine, sans vide : **faux**. **Couverture** : `interparoi` (« cache ») **devient montrable** dans la tranche.

## 9. Passerelles (`passerelle`)

**1. Ce que c'est.** Des anneaux d'aluminium suspendus sous la coque : chemin de ronde et radiateurs, l'eau circulant dans leur plancher.

**2. Cotes.**

| Paramètre | Valeur | Conf. |
|---|---|---|
| `passerelle.espacement`, `.nombre` | 100 m, 100 | S, D |
| `passerelle.largeur` | 4,7 m (un toron) | D |
| `passerelle.hauteur` | 3,5 m sous l'écorce | D |
| Montants, sans paramètre propre | tous les 3,7 m | D, note de `passerelle.hauteur` |
| `passerelle.epaisseur_tole` | 1 mm | S, envisagé |
| `passerelle.part_surface` | 10 %, hypothèse de 2013 | S, envisagé |
| Part réelle avec ces cotes | 4,7 % du cylindre, 14,8 km² | D |

**3. Aspect selon l'auteur.**
- `sp-1247-01.png` (image vue, agrandie) : deux montants gris fins, **sans garde-corps ni paroi pleine**, encadrant exactement un toron, qui montent **dans les sillons** de part et d'autre ; plancher en pointillé (claire-voie) ; un homme debout, un bâton à la main. L'homme mesure 38 pixels, soit 2,5 m à l'échelle des torons : la passerelle n'est pas à l'échelle exacte (D).
- Au creux des sillons, plancher vers le « Grand Dehors » (S sp-ce228-039) ; attaches à travers l'épiderme (S sp-ce228-040).
- « Brillantes » en 2007 (S sp-290-019), traitées pour l'émissivité en 2013 (S t34648951-013), « passerelles radiantes » en 2019 (S t58358962-006).
- Éclat filant par endroits, d'après les récits (fiction, t17860802-027, t30532391-029).
- `t14272236-01.png` (2008, image vue) : quatre anneaux doublés d'un câble, paires de câbles parallèles à l'axe, nacelles bleues avec flèches de déplacement. Envisagé, jamais repris.

**4. Ce qui manque.**

| Manque | Proposition `E` | Appui |
|---|---|---|
| Teinte | aluminium mat gris foncé (energie-l03), chants usés plus clairs | émissivité, et éclat des récits |
| Plancher à la fois radiateur et à claire-voie | lattes creuses parallèles à la marche, conduites d'eau, jours de 2 cm | eau dans le plancher (S t42071033-010) et pointillé du dessin |
| Sécurité | main courante et câble d'assurage à 1,1 m, des deux côtés | qui lâche tombe dans le vide (S) |
| Pas des montants | 8496 sur le tour, 59 par travée de peigne, soit 3,70 m | divise 144 ; valeur mesurée 3,7 m |
| Calage | axe d'un anneau sous la **crête** la plus proche de chaque multiple de 100 m, montants dans les deux sillons | dessin de 2008 |
| Accès | une trappe et une échelle à chaque croisement avec un peigne | S t27342949-026 |
| Raccord d'eau | deux conduites qui sortent du peigne à chaque croisement | energie-l02 |
| Reflets | vus d'un point fixe, un croisement de peigne passe toutes les 0,99 s (142 / 144) : l'éclat vient d'une pièce répétée, pas de l'anneau | D ; l'anneau seul, de révolution, ne clignoterait pas |

**5. À quatre distances.** 45 km : invisibles (0,13 pixel) ; ne pas les forcer, sinon 100 traits fictifs. 5 km : traits fins réguliers tous les 26 pixels, filtrés. 50 m : plancher, montants, main courante, trappe (vraies formes, par exemplaires, sur la portion proche). Contact : lattes, boulons, conduites ; silhouette en scaphandre (on y va en scaphandre, S fs-4536149-025).

**6. Écart avec la maquette.** `walkways` : plancher plein et **deux flancs pleins** : un caisson fermé, **faux** ; il faut des montants espacés. Anneaux à −4950 + 100 k, non calés sur les crêtes. Gris clair `#8a8f96`, plus clair que la proposition energie-l03. Personne dessus.

**7. Couverture.** Déjà montrées.

## 10. Robots arachnéens et nacelles (`bots_arachneens`)

- **Ce que c'est** : petits robots d'inspection agrippés sous l'écorce. Nom proposé par Schimz, participant.
- **Cotes** : `bots_arachneens.masse` 10 kg (S, envisagé). Taille absente.
- **Selon l'auteur** : tenue purement mécanique ; mini-mât photovoltaïque éclairé par les lasers des mâts de passerelles (S t14272236-012, -015, -016). Aucune image.
- **Propositions `E`** : corps de 30 cm, huit pattes, envergure 0,8 à 1 m (densité d'un petit robot de 10 kg ; trois pattes accrochées à tout instant) ; crampons ; mât de 0,5 m **pendant vers l'espace** ; panneau de 0,1 m² ; capteurs tournés vers l'écorce ; marche lente, quelques cm/s, le long des sillons. Nombre : 2 ou 3 près de la caméra, jamais un semis.
- **Nacelles et mâts de 2008** : ne pas les dessiner (60 éléments à 166 m, incompatibles avec 100 passerelles à 100 m) ; en parler dans la fiche.
- **Distances** : contact seulement ; à 50 m, 25 pixels.
- **Maquette** : absents. **Couverture** : **montrables** au contact, avec la mention « envisagé, forme proposée par le projet ».

## 11. Sas (`sas`)

| Sas | Selon l'auteur | Manque et proposition `E` | Montrable |
|---|---|---|---|
| Des peignes vers les passerelles | on traverse par les peignes (S t27342949-026) | trappe de 1,2 m sur 2 m au plafond de la passerelle, cadre de carbone, échelle | oui, de près |
| Du toron | fenêtre ronde après un sas, en scaphandre (S `sas.toron`) | hublot de 1,5 m dans la galerie | oui, en coupe |
| Grand sas du Moyeu | « très grande dimension », pour les plates-formes (S `sas.moyeu`) | 960 m (paroi-l07) ; mécanisme inconnu | non : ni place ni forme |
| Du mât, en « œil » | récits (S `navette.sas_mat`) | bourrelet fuselé, deux paupières, 10 m ; un par tube | oui, avec mention du récit |
| Petit sas entre arches | S `flottille.accostage` | sans objet, une seule arche (liaisons-q05) | non |

- **Distances** : 50 m et contact ; vraies formes.
- **Maquette** : absents. **Couverture** : `sas` (« sans_cote ») montrable pour les trappes ; les autres restent hors modèle.

## 12. Évacuation de la chaleur (`evacuation_chaleur`)

- **Ce que c'est** : l'eau pompée porte la chaleur aux passerelles et à l'écorce, qui rayonnent en infrarouge. Rien n'est visible à l'œil (11, « Ce que l'application montre »).
- **Cotes** : `evacuation_chaleur.temperature_affichee` 15 °C (E, energie-q07) ; `.surface_ciel` 314 km² (S) ; `.longueur_onde` 10 µm (S) ; `.puissance_cylindre_15` 122 GW sur 200 (D).
- **Arrêté** : radiateurs supplémentaires non dessinés, écart signalé (11) ; vue infrarouge en calque (energie-q06).
- **À ne pas faire** : lueur rouge, vapeur, ailettes. Un radiateur écarté recevrait la chaleur de la corolle (S t42071033-016).
- **Dans la vue infrarouge** (calque) : paroi « chaude » côté poupe, « froide » côté proue, d'après 2008 (S t16920902-033), à ne colorer que si le calque le prévoit.
- **Maquette et couverture** : reste absent comme pièce (« non_materiel »), correct.

## 13. Quais, lignes et station des navettes de service

**1. Ce que c'est.** Le quai au pied de la jupe, les câbles jaunes qui montent au bord libre, la station pivotante, et les lignes vers les tubes du mât. **D'après les récits** (fiction) : mention visible obligatoire (liaisons-q04, réponse du 2027-01-01).

**2. Cotes.** `navette.trajet_bouclier` 2580 m (D), `.service_cables` 3 (S), `.lignes_mat` 12 (D), `.espacement` 100 m (S) ; `arche.position_bord_jupe` −6290 m, `arche.rayon_bord_jupe` 7230 m (D), à reculer de 20 m.

**3. Aspect (récits).** Quai dans le vide, sas à fenêtre, coque en contrebas « comme un fleuve calme et noir » roulant « sur dix kilomètres de largeur » (t30532391-028) ; tout est noir de ce côté, tout est baigné de lumière de l'autre, à dix mètres (t30532391-030 à -032). Câbles carbone et aluminium, jaune vif. Station « petite », quai « fragile », deux sas. **Aucune image.**

**4. Ce qui manque.**

| Manque | Proposition `E` | Appui |
|---|---|---|
| Place du quai | sur la face avant de la jupe (côté ombre), au pied, r de 5010 à 5040, x de −5030 à −5060 ; **fixe**, comme la jupe | liaisons-l04 ; doit dépasser les planchers de passerelles (r = 5003,5) et rester derrière x = −5020 |
| Taille | plateforme de 40 m sur 12 m, deux postes, sas de 4 m | navette de 8 × 4 m |
| Pesanteur | aucune (pièce fixe) : rampes et poignées, pas de sol ordinaire | D, 02 « Ce qui tourne » |
| Câbles | diamètre 10 cm, à 120° sur un cercle de 3 m ; pylône tous les 200 m environ | trois bras en étoile |
| Lignes vers le mât | 12 lignes presque radiales devant le cône, vers x ≈ −5100 | entre le corps et le bouclier (liaisons-l04) |
| Station | tourelle de 25 m au bord libre, deux postes, pivot dans le plan qui contient l'axe | « pivote pour les lancer » |

**5. À quatre distances.** 45 km : rien. 5 km : câbles jaunes à peine (traits minimaux), station : 6 pixels. 50 m : tout, en vraies formes. Contact : poignées, joints de sas, numéro de quai.
- **Gêne de mise en scène** : à l'ombre, sans lumière décrite. `E` : feux de quai faibles, balises sur les câbles, lueur au bord de la jupe.

**6. Écart avec la maquette.** Rien.

**7. Couverture.** Rattachés à `navette` : **montrables** avec mention.

## 14. Navette de service (`navette`)

- **Ce que c'est** : coque d'eau de six places, sur câbles, avec bras et petit propulseur de secours (S `navette.service_coque`, `.service_places`, hors récit).
- **Cotes** : `.service_longueur` 8 m, largeur 4 m (E) ; eau 0,75 m, trois bras à 120° (E liaisons-l02).
- **Aspect (récits)** : gros œuf oblong ; porte arrière basculante à huit fermetures ; bras courts en étoile, « poings » électromagnétiques ; parois transparentes ; banquettes basses face à face ; ombilics d'eau. Aucune image.
- **Propositions `E`** : double coque transparente, eau légèrement bleutée, armature de carbone en méridiens ; jauge de remplissage ; quatre petites tuyères à l'arrière ; feu de position. Six occupants visibles par transparence, en scaphandre.
- **Distances** : 50 m (210 pixels) et contact ; vraie forme, intérieur au contact seulement.
- **Nombre** : 12 (liaisons-l02) ; en service, une à deux par ligne, 100 m d'écart.
- **Maquette** : absente. **Couverture** : « sans_cote » **à lever** : cotes et places proposées dans les registres.

## 15. Navettes atmosphériques (`navette`)

- **Ce que c'est** : douze vaisseaux de débarquement amarrés au mât arrière (S `navette.debarquement_nombre`, `.debarquement_place`).
- **Cotes** : 60 m (E), 100 t de charge (S, envisagé), une par tube (E liaisons-l03).
- **Selon l'auteur** : décollage horizontal, freinage atmosphérique, réacteurs à chaleur nucléaire et fusée à hydrogène (S). Aucune forme, aucune image.
- **Propositions `E`** : aile delta épaisse, ventre à bouclier thermique sombre, dos clair, gros réservoir (l'hydrogène est peu dense), deux entrées d'air, tuyère unique ; envergure 40 m. Amarrage au renflement du mât (x ≈ −6200, r ≈ 190), nez vers la proue, par trois bras et un tunnel d'accès au tube (les tubes sont circulables, S fs-4536149-014). Anneau de douze : 98 m d'un centre à l'autre sur un cercle de 190 m, 109 m à r = 210 m (calcul) : l'envergure de 40 m passe.
- **Distances** : 45 km : cachées par le cône. 5 km, dans la cavité : 16 pixels. 50 m et contact : vraie forme, sans décor inventé.
- **Maquette** : absentes. **Couverture** : **montrables** ; mention « forme proposée par le projet ».

## 16. Sondes et satellites (`sonde`)

- **Cotes** : `sonde.eclaireuse_taille` 10 m (D), `.eclaireuse_antenne` 10 m (S), distance 10 millions de km (S), 67 avec le design actuel (D, 18).
- **Arrêté** : schéma hors échelle ; satellites non dessinés (liaisons-l09).
- **Si un schéma est fait, `E`** : parabole de 10 m, réservoir, tuyères à plasma orientables, lasers ; ordre de `sonde.eclaireuse_architecture`. Microsonde en T `||-o` (S t33767417-005) : texte ou schéma à part.
- **Maquette et couverture** : restent absentes du modèle (« plus_tard »), raison valable : à l'échelle, rien à voir.

## 17. Communications (`communications`)

- **Cotes** : faisceau de 1 m de rayon, donc optique de 2 m (S `communications.rayon_faisceau_emission`) ; 1 µm, **invisible** (S) ; place : pointe arrière du mât (E `communications.emplacement_emetteur`). Il y a donc une taille : la raison « taille non donnée » de `couverture.yaml` est inexacte.
- **Aspect** : rien chez l'auteur. **Propositions `E`** : télescope de 2 m sur monture à deux axes, tube sombre, miroir protégé par un volet, sur un socle de carbone au-delà du nœud des haubans.
- **À ne pas faire** : rayon lumineux visible. Un trait n'est permis que dans un calque.
- **Distances** : contact et 50 m (52 pixels) ; repère d'interface de loin.
- **Maquette** : absent. **Couverture** : **montrable** au contact.

## 18. Pilotage (`pilotage`)

Reste absent : ni place ni aspect (liaisons-l07). Rien à dessiner au dehors.

## 19. Bilan de `couverture.yaml`

| Élément | Aujourd'hui | Proposition |
|---|---|---|
| `toron` | trop_petit | montré : bourrelets de près, coupe |
| `epiderme` | confondu | montré : couche de la coupe, peau des bourrelets |
| `interparoi` | cache | montré : tranche des fonds |
| `peigne` | cache | montré : trace au dehors, face transversale de la coupe |
| `cavalier` | trop_petit | montré dans la coupe rapprochée, extrapolé |
| `bots_arachneens` | trop_petit | montré au contact, envisagé |
| `sas` | sans_cote | montré pour les trappes des passerelles |
| `navette` | sans_cote | montré : œuf, quai et station (mention du récit), navettes du mât |
| `communications` | sans_cote | montré au contact |
| `structure_carbone` | sans_cote | absent, représenté par les peignes |
| `evacuation_chaleur`, `pilotage` | non_materiel | inchangé |
| `sonde` | plus_tard | inchangé |

## 20. La paroi en coupe

### Ce qui est arrêté, et par quoi

| Point | État | Registre ou paramètre |
|---|---|---|
| 50 m en tout | tranché, auteur | paroi-c01 |
| Torons de 4,5 m de **diamètre** | tranché, auteur | paroi-c04 |
| Dix rangs, motif 4-2-4 | chiffres de l'auteur (2009), retenu **provisoire** | paroi-c03 |
| Deux bandes radiales ramenées à **un** toron | **choix du projet**, provisoire ; l'auteur écrit 8 m chacune | paroi-c02 |
| 4-2-4 avec deux bandes, 50 m, dans la vue éclatée | **réponse du responsable du projet**, 2027-01-01 | paroi-q09 |
| Lecture « 4, bande, 2, bande, 4 » | du projet, pas de l'auteur | note de `paroi_perimetrique.motif` |
| Ordre réel et nombre des rangs | **ouvert**, question à l'auteur | paroi-q01 |
| Bandes sous tout l'océan, ou près des fonds | **ouvert** ; partout à défaut | paroi-q02 |
| Épiderme 0,5 m | provisoire | paroi-c06, paroi-q06 |
| Pellicule de latex au fond de l'océan | proposition du projet | paroi-l01 |

Les trois dessins de l'auteur, rouverts, diffèrent : du vide vers l'océan, **2007** (`sp-article-fr-21.jpg`) : rangs minces, bande brune, rangs minces, bande olive, rangs épais ; **2011** (`fs-3737252-03.png`) : cinq rangs, bande, un rang, bande, un rang ; **2017** (`t50363041-01.png`) : neuf rangs, aucune bande. La partie la plus épaisse est donc côté océan en 2007, côté vide en 2011. Le 4-2-4 est symétrique et ne reproduit aucun des trois.

### Couches, du vide au sol

| N° | Couche | Épaisseur | r (m) | Matière | Paramètre | Conf. |
|---|---|---|---|---|---|---|
| 0 | Passerelle | 3,5 m sous l'écorce | 5003,5 | aluminium gris foncé | `passerelle.*` | D |
| 1 | Épiderme | 0,5 m | 5000 à 4999,5 | noir mat, festonné | `epiderme.*` | S, provisoire |
| 2 | 4 rangs autour du corps | 16,2 m | à 4983,3 | ronds en quinconce | `coupe_dessin` | E |
| 3 | Bande venue de l'épaisseur externe des fonds | 4,5 m | à 4978,8 | bois en long, veiné | `coupe_dessin` | E |
| 4 | 2 rangs autour du corps | 8,4 m | à 4970,4 | ronds | `coupe_dessin` | E |
| 5 | Bande venue de l'épaisseur interne | 4,5 m | à 4965,9 | bois en long | `coupe_dessin` | E |
| 6 | 4 rangs autour du corps | 16,2 m | à 4949,7 | ronds | `coupe_dessin` | E |
| 7 | Pellicule de latex | sans épaisseur | 4950 | trait noir | paroi-l01 | E |
| 8 | Océan, avec les plates-formes flottantes | 25 m | 4950 à 4925 | eau sombre | `ocean.profondeur` | S |
| 9 | Plate-forme, terre, végétation, habitant | voir 04 | au-dessus | à prendre dans la fiche du sol | document 04 | — |

La somme des couches 1 à 6 fait 50,3 m : rattraper les 0,3 m côté océan (r = 4950 imposé), sans le dire au visiteur.

### Comment la montrer

- **Bloc à trois faces**, pas une simple tranche : face 1, plan contenant l'axe (ronds, bandes en long) ; face 2, plan perpendiculaire (l'inverse : rangs en long, bandes en ronds), qui coupe **un peigne** avec galerie et cavaliers ; face 3, la coque, avec bourrelets et passerelle. Taille : 45 m le long de l'axe, 30 m le long du tour.
- Premier plan en retrait par couches (chaque couche 3 m plus courte que la précédente), pour lire la direction des cordes.
- Silhouette humaine de 1,75 m sur la passerelle, une autre au sol ; plongeur dans un canal (S `toron.diametre_canal`, un plongeur s'y retourne).
- Canaux éclairés de l'intérieur si l'heure est la nuit (S `toron.eclairage`) : faible lueur, points espacés.
- Mention au visiteur, courte, dans le détail et non dans le titre : « L'ordre des couches est une proposition : les dessins de l'auteur varient. »
- Coupe des **fonds**, en second plan : épiderme 0,5, bois 8, vide 30, bois 8, voile bleu (03, « Les couches »). Ordre **sourcé** (paroi-c15, 2009), contrairement à la coque.

## 21. Parcours guidé et points d'intérêt

Vues en `polaire [x, r, longitude]`, référentiel `corps` sauf mention ; à régler à l'écran.

| Genre | Titre | Ce qu'on voit | D'où |
|---|---|---|---|
| Parcours | La paroi en coupe | les couches, du vide au sol, avec l'homme pour l'échelle | tranche ouest du secteur ouvert (30°) : position [1200, 4976, 30.9], cible [1200, 4974, 30], haut intérieur ; environ 78 m de recul |
| Parcours | La tête en bas | passerelle, coque au plafond, vide dessous, trappe, robot | sur le plancher : [x d'un anneau, 5001.8, 60], regard le long du tour |
| Parcours | Le quai des navettes (d'après un récit) | œuf, câbles jaunes, coque qui défile | fixe, [−5060, 5045, 75] vers [−5010, 5000, 74] |
| Point | Une corde de bois | un toron tronqué : fibres, canal, lumière | bloc de coupe, à 8 m |
| Point | Dans un peigne | galerie, fenêtres rondes, boucles de fibres (extrapolé) | face transversale du bloc |
| Point | L'entre-deux des fonds | vide de 30 m, ruissellement | tranche d'un fond, r ≈ 3000 |
| Point | Les vaisseaux du mât | douze navettes atmosphériques | fixe, dans la cavité, [−6600, 700, 75] vers [−6200, 190, 75] |
| Point | La station du haut (d'après un récit) | station au bord de la jupe, corolle derrière | fixe, [−6150, 7330, 75] |
| Point | Parler à la Terre | télescope laser de 2 m, faisceau invisible | fixe, près de [−12430, 15, 75] |
| À revoir | `bord-du-corps` (existant) | la marche et l'arrondi du bord, une fois faits | inchangé |
| À revoir | `passerelles` (existant) | regard du dehors, sous la passerelle | inchangé, après correction du caisson |

L'étape `coque` existante reste bonne ; la paroi en coupe la suit directement.

## 22. Questions et signalements

**Documentation à corriger ou à trancher (rien n'a été modifié)**
- **Q1.** 03, « Les fonds », couche 0 : passerelle « suspendue » à 3,5 m sous l'épiderme. Impossible sur un fond, où l'on est plaqué contre la paroi. Le dessin de 2008 titré « flancs » porte pourtant cette passerelle : simplification de l'auteur, ou dessin valable pour le seul cylindre ? Proposition : sentier posé, ou aucune passerelle sur les fonds.
- **Q2.** Paroi axiale : paroi-l05 lui donne « 8 + 30 + 8 » d'après `fs-3934122-02.png`, mais l'image montre, le long du col, des torons en bout **entre** les deux épaisseurs et côté air, sans vide. La composition ressemble à celle de la coque, pas à celle des fonds.
- **Q3.** paroi-c10 retient le noir au titre du « dernier rendu, 2016 ». Ce rendu est celui de septembre 2007 (`sp-989-01.jpg`), réemployé. Le dernier rendu propre est l'olive de 2015. Le noir reste juste par les textes et par le réemploi de 2016 ; la raison est à reformuler.
- **Q4.** Bord du corps : `corps.profil_fond` part de r = 5000 à profondeur 0 ; paroi-l02 arrête les rangs extérieurs à 40 m de la face et fait partir l'arrondi de r ≈ 4983. Les deux tracés ne se rejoignent pas. Lequel l'emporte à moins de 100 m du bord ?
- **Q5.** `couverture.yaml` : « taille non donnée » pour l'émetteur est inexact (2 m de diamètre d'optique).

**À trancher par le projet**
- **Q6.** Noir réel (invisible) ou gris relevé de la maquette ? Dépend du choix de lumière du dehors.
- **Q7.** Mention du récit : sur chaque pièce (fiche), ou aussi à l'écran pendant l'étape du parcours ?
- **Q8.** Montrer les robots, seulement « envisagés » en 2008 ?
- **Q9.** Éclairer les quais et la cavité arrière, que les récits disent noirs ?

**Pour l'auteur, déjà au registre** : ordre des couches (paroi-q01), étendue des bandes (paroi-q02), torons du col au bord (paroi-q05), radiateurs (energie-q01), place des quais (liaisons-q03), émetteur (liaisons-q01).

**Droits et noms.** `sp-article-fr-19.jpg` porte un nom civil dans sa mention de droits : ne pas reproduire cette image ni en recopier la mention.
