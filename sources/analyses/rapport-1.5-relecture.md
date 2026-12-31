# Rapport 1.5 — Comparaison des deux descriptions

Produit par `outils/analyse/comparer_fiches_images.py`, ne pas modifier à la main.

Fiche A : première série (`images.jsonl`). Fiche B : seconde série (`images-relecture/images.jsonl`). L'avis est celui de l'agent comparateur ; il ne tranche pas.

## Couverture

- Images décrites deux fois : 65
- Images comparées : 65, dans 11 lot(s) sur 11
- Images sans désaccord : 5
- Images avec au moins un désaccord majeur : 30
- Désaccords : 141
- Images présentes dans une seule série : 0

## Par nature et gravité

| Nature | Majeur | Mineur | Total |
|---|---:|---:|---:|
| forme | 10 | 23 | 33 |
| disposition | 4 | 10 | 14 |
| proportion | 2 | 23 | 25 |
| cote | 1 | 6 | 7 |
| texte | 0 | 2 | 2 |
| interpretation | 19 | 29 | 48 |
| classement | 0 | 12 | 12 |
| Total | 36 | 105 | 141 |

## Désaccords majeurs (36)

### `sources/futura/medias/fs-422654-01.png` (`t7640805`)

- **sens de courbure des fonds rentrants** (forme)
  - fiche A : courbes bombées vers l'extérieur du vaisseau près du bord, côté creux vers l'atmosphère, puis quasi rectilignes
  - fiche B : courbes légèrement convexes vers l'intérieur de l'atmosphère
  - constat : Chaque flanc passe sous la corde qui joint le bord à l'extrémité du tube, du côté extérieur à l'atmosphère : le creux regarde l'atmosphère. Raide près du bord, presque droit ensuite.
  - avis : `a`
- **longueurs des poutres avant et arrière** (proportion)
  - fiche A : poutres symétriques
  - fiche B : chaque poutre dépasse du corps ; l'arrière est la plus longue
  - constat : Les deux pointes (arrière et avant) sont à la même distance du centre du moyeu, à quelques pixels près : les poutres sont symétriques.
  - avis : `a`

### `sources/hfr/medias/t7640805-02.png` (`t7640805`)

- **surface de la voile (plane ou en relief)** (forme)
  - fiche A : disque bombé ou conique, anneaux à des profondeurs différentes (surface non plane)
  - fiche B : voile plane ou faiblement courbe (incertitudes : plane, conique ou parabolique)
  - constat : Les centres des cercles glissent fortement vers la droite quand le rayon augmente (trou central bien à gauche du centre du contour extérieur) : un disque plan vu de biais ne donnerait pas ce décalage. La surface est très probablement en relief, sans que le profil exact soit lisible.
  - avis : `a`

### `sources/hfr/medias/t8718923-01.gif` (`t8718923`)

- **nombre de panneaux visibles de la corolle arrière** (disposition)
  - fiche A : six panneaux visibles, trois au-dessus et trois au-dessous de l'axe
  - fiche B : huit bandes visibles dans la coupe
  - constat : Six panneaux pleins séparés, trois de chaque côté de l'axe ; entre eux, seulement le treillis.
  - avis : `a`
- **ce qui est le moyeu** (interpretation)
  - fiche A : tube central nommé moyeu ; les deux rectangles bleu vif sont un bloc autour de la poutre, de nature non dite
  - fiche B : les deux rectangles bleu clair au-dessus et au-dessous de la poutre sont le moyeu
  - constat : Deux rectangles bleu clair encadrent le milieu de la poutre à l'intérieur du tube doré, disposés comme les deux rectangles légendés « moyeu » sur la planche fs-422654-01.
  - avis : `b`

### `sources/hfr/medias/t9944471-01.png` (`t9944471`)

- **ce qui est le moyeu** (interpretation)
  - fiche A : moyeu = cylindre étroit entre les deux fonds ; les deux bandes bleu pâle de l'agrandissement sont non identifiées
  - fiche B : les deux barres à bouts arrondis sous le surlignage sont le moyeu ; le cylindre est le tube central
  - constat : Dans l'agrandissement, deux barres bleu pâle allongées encadrent l'axe à l'intérieur du tube, sous le surlignage, comme le moyeu légendé sur la planche fs-422654-01.
  - avis : `b`

### `sources/strangepaths/medias/sp-article-fr-18.jpg` (`sp-article-fr`)

- **profil des fonds rentrants** (forme)
  - fiche A : courbe faiblement inclinée puis presque radiale près de l'axe, bombée vers l'intérieur
  - fiche B : courbes en S, presque tangentes à l'extrémité puis plongeant vers l'axe, bombées vers le centre
  - constat : À l'agrandissement, une seule courbure du coin jusqu'au tube, sans inflexion : faible pente au départ, presque perpendiculaire à l'axe à l'arrivée. Pas de forme en S.
  - avis : `a`

### `sources/strangepaths/medias/sp-article-fr-19.jpg` (`sp-article-fr`)

- **nombre de panneaux de la corolle arrière ouverte** (disposition)
  - fiche A : six grands panneaux visibles
  - fiche B : huit bandes trapézoïdales visibles
  - constat : Sur l'image agrandie, je compte six panneaux bleus distincts à gauche : trois au-dessus de l'axe et trois au-dessous.
  - avis : `a`
- **les deux groupes de trois petites barres verticales sur le moyeu** (interpretation)
  - fiche A : brides d'attache reliées par des câbles en croisillons
  - fiche B : paliers : trois anneaux de chaque côté du moyeu
  - constat : Deux groupes de trois petites barres claires, traversées par le faisceau axial, de part et d'autre du centre ; aucune légende. Ce sont des pièces en anneau à l'échelle du dessin ; rien ne montre qu'il s'agisse de brides ni de paliers.
  - avis : `aucune_des_deux`

### `sources/strangepaths/medias/sp-article-fr-20.jpg` (`sp-article-fr`)

- **liaison verticale entre le moyeu et le palier central** (forme)
  - fiche A : palier central relié au moyeu par une courte tige verticale
  - fiche B : non mentionné
  - constat : Une tige verticale pâle relie les barres du moyeu au cadre du palier central, au-dessus et au-dessous de l'axe.
  - avis : `a`
- **longueur de la barre d'échelle de l'encart** (cote)
  - fiche A : 150 m est la longueur de la barre ; 50 m une graduation
  - fiche B : 50 m et 150 m sont des graduations ; la longueur de chaque segment est ambiguë
  - constat : La barre a quatre segments égaux ; « 50 m » est placé à la fin du premier et « 150 m » près de la fin du troisième, avec encore un segment après. La barre entière ne vaut donc pas 150 m (environ 200 m).
  - avis : `b`

### `sources/strangepaths/medias/sp-article-fr-21.jpg` (`sp-article-fr`)

- **trajet des parois externe et interne après le coin** (disposition)
  - fiche A : les deux traits descendent à gauche, s'arrondissent dans l'angle et filent à l'horizontale en bas, formant aussi la paroi périphérique
  - fiche B : le trait brun et le trait olive tournent au coin puis remontent vers le haut à droite ; paroi périphérique décrite sans les deux parois
  - constat : Le trait brun et le trait olive descendent à gauche, tournent dans l'angle et continuent à l'horizontale en bas, entre les couches de torons. Le bord du voile du flanc, lui, remonte vers le haut à droite.
  - avis : `a`

### `sources/hfr/medias/t11770678-01.png` (`t11770678`)

- **plan de coupe et sens des côtés obliques du trapèze** (interpretation)
  - fiche A : coupe transversale, moyeu en haut
  - fiche B : demi-coupe longitudinale, axe supposé horizontal
  - constat : Aucune légende n'indique le plan de coupe. Le trapèze large en périphérie et étroit au moyeu peut évoquer une demi-coupe entre deux fonds rentrants comme un secteur transversal ; le dessin seul ne tranche pas.
  - avis : `indecidable`

### `sources/hfr/medias/t11770783-02.png` (`t11770783`)

- **plan de coupe et sens des côtés obliques du trapèze** (interpretation)
  - fiche A : coupe transversale, moyeu en haut
  - fiche B : demi-coupe longitudinale, axe supposé horizontal
  - constat : Aucune légende n'indique le plan de coupe. Même trapèze que sur le schéma à vapeur ; le dessin seul ne tranche pas entre demi-coupe longitudinale et secteur transversal.
  - avis : `indecidable`
- **les sept rectangles à la surface de l'océan** (interpretation)
  - fiche A : compartiments flottants non identifiés
  - fiche B : caissons flottants couverts de sol
  - constat : Sept rectangles bleu clair à coins bas arrondis, coiffés d'une bande brune, posés à la surface de l'océan, sans légende. Leur forme évoque des flotteurs portant un sol, mais l'image ne le dit pas.
  - avis : `b`

### `sources/hfr/medias/t14272236-01.png` (`t14272236`)

- **anneaux autour du cylindre (passerelles et câbles annulaires)** (forme)
  - fiche A : Deux jeux distincts : quatre passerelles en pointillé sur la surface, et quatre câbles annulaires en trait plein, concentriques, un peu à l'extérieur, qui portent les câbles longitudinaux.
  - fiche B : Un seul jeu : quatre passerelles annulaires, chacune dessinée par deux ellipses voisines en pointillé, légèrement au-dessus de la surface ; pas de câble annulaire.
  - constat : À chacune des quatre stations, l'agrandissement montre une ellipse extérieure continue, un peu plus grande, et une ellipse intérieure d'aspect discontinu posée sur le contour du cylindre : deux tracés de nature différente, et non un anneau dessiné en double pointillé.
  - avis : `a`

### `sources/strangepaths/medias/sp-1246-01.png` (`sp-1246`)

- **les deux droites en pointillé fin qui rejoignent un point de l'axe à droite** (interpretation)
  - fiche A : Prolongement conique de M1 et M2 : lignes de construction (rôle cote) menant à l'apex.
  - fiche B : Haubans (pièce) allant des bords externes des grandes bases à la pointe avant du mât.
  - constat : Les deux droites partent des coins supérieurs des grandes bases de M1 et M2 et aboutissent à la pointe droite du fuseau bleu. Aucune n'est dans l'alignement d'un flanc dessiné : le bord supérieur de M1 descend bien moins vite et celui de M2 monte vers la droite. Ce ne sont donc pas les prolongements des cônes ; aucune étiquette ne les nomme.
  - avis : `b`
- **le long fuseau bleu sur l'axe** (interpretation)
  - fiche A : Non identifié, probablement faisceaux ou axe optique (rôle faisceau).
  - fiche B : Mât (rôle axe).
  - constat : Deux traits bleus très légèrement bombés, sur l'axe, de l'intérieur du conduit jusqu'à la pointe où convergent les pointillés, sans légende. Le tracé évoque un mât haubané, mais l'image seule ne le nomme pas.
  - avis : `b`

### `sources/strangepaths/medias/sp-1248-01.png` (`sp-1248`)

- **forme en tronc de cône à droite du corps dans le plan en médaillon** (interpretation)
  - fiche A : Corolle : pétales en troncs de cône à gauche et à droite du corps.
  - fiche B : Boucliers de carburant (à droite), distincts des moteurs en corolle (à gauche).
  - constat : Un tronc de cône à facettes bleues, grande base vers le corps, avec des lignes convergeant vers un point à droite, sans étiquette sur la planche. Il a l'aspect de la corolle de proue repliée d'autres plans ; rien ici ne dit qu'il s'agit de boucliers de carburant.
  - avis : `indecidable`

### `sources/hfr/medias/t16547748-01.png` (`t16547748`)

- **tracé intérieur de la tente froide** (forme)
  - fiche A : rectangle avec deux paires d'obliques en V se rejoignant à une ligne verticale médiane (faîtage)
  - fiche B : panneau contenant deux longs triangles opposés formant un X
  - constat : Un V part des coins nord, un V inversé des coins sud ; leurs pointes, vers le premier et le dernier tiers, sont reliées par un trait vertical médian. Les lignes ne se croisent pas : ce n'est pas un X.
  - avis : `a`

### `sources/astronautique/medias/cs-112268-01.png` (`cs-112268`)

- **tronc de cône gris derrière le corps** (interpretation)
  - fiche A : corolle des moteurs ; les trapèzes rouges sont ses jets
  - fiche B : prolongement au centre de la corolle : premier film réfléchissant ; les moteurs ne sont pas dessinés comme pièces
  - constat : Tronc de cône gris rétréci vers l'arrière, grande base égale au diamètre du corps, sans étiquette, recouvert par les bandes rouges. L'image seule ne dit pas s'il s'agit des moteurs ou d'un film.
  - avis : `indecidable`

### `sources/hfr/medias/t58487733-02.png` (`t17937843`)

- **direction horizontale du plan (axe ou circonférence)** (interpretation)
  - fiche A : horizontale présumée être l'axe de l'arche, verticale la circonférence ; avant, arrière et axe non indiqués
  - fiche B : sol déroulé, circonférence à l'horizontale
  - constat : Le fleuve sort par la flèche au bord droit et reparaît au bord gauche (lac déversoire), les bras d'océan se prolongent d'un bord à l'autre : la direction horizontale se referme sur elle-même, donc c'est le tour du cylindre et non l'axe.
  - avis : `b`

### `sources/astronautique/medias/cs-219908-01.gif` (`fs-3231994`)

- **tronc de cône gris derrière le corps** (interpretation)
  - fiche A : moteurs à fusion en corolle (flower-shaped fusion engines), distincts des jets
  - fiche B : tronc de cône central non identifié ; la corolle est l'éjection en six bandes rouges
  - constat : L'étiquette « flower-shaped fusion engines » chevauche à la fois le tronc de cône gris et les bandes rouges, sans trait de rappel : elle ne désigne sûrement ni l'un ni l'autre.
  - avis : `indecidable`

### `sources/hfr/medias/t27432118-01.png` (`t27432118`)

- **biome des hexagones entre 120°E et 150°E** (interpretation)
  - fiche A : forêts conifériennes froides de 120°E à 150°E
  - fiche B : forêts tempérées entre 120°E et 150°E, puis forêts conifériennes
  - constat : Les massifs de cette zone sont en vert clair, la même couleur que les forêts caducifoliées et mixtes de 150°W ; seule la colonne vert franc vers 150°E porte la couleur des conifères froids.
  - avis : `b`

### `sources/futura/medias/fs-3930449-01.png` (`fs-3866638`)

- **tunnel axial du corps** (forme)
  - fiche A : absent des formes : les fonds vont du bord au moyeu, petit rectangle
  - fiche B : deux droites horizontales entre les pieds des courbes, environ 0,4 fois la longueur du corps
  - constat : Les courbes des fonds s'arrêtent sur deux droites horizontales nettement plus longues que le petit rectangle turquoise : le tunnel axial est tracé.
  - avis : `b`

### `sources/futura/medias/fs-4595086-01.png` (`fs-4595086`)

- **parois du passage axial et origine de la cote 2 300 m** (interpretation)
  - fiche A : paroi du Moyeu ; cote de l'extrémité avant du Moyeu au centre de poussée
  - fiche B : tube central ; cote de l'extrémité avant du tube central au centre de poussée
  - constat : Les deux droites courtes joignent les deux fonds et occupent environ 0,39 de la longueur du corps : ce sont les parois du passage axial. Aucun Moyeu distinct n'est dessiné ni nommé ; sur les autres schémas du lot le Moyeu est une pièce bien plus courte.
  - avis : `b`

### `sources/futura/medias/fs-4597112-01.png` (`fs-4597112`)

- **lignes grises pointillées obliques le long de l'axe** (forme)
  - fiche A : Un « mât incliné » (pièce), deux droites grises fines de la longueur du mât, de l'arrière vers la pointe avant.
  - fiche B : Des haubans : droites en pointillé près de l'axe à l'arrière, et entre le coin avant et la pointe avant du mât.
  - constat : Deux pointillés gris très fins et presque parallèles partent au-dessus de la pointe arrière et descendent légèrement vers l'avant le long du mât ; un autre joint le coin avant supérieur à la pointe avant. Rien ne les légende : mât, haubans ou reste d'un ancien tracé.
  - avis : `indecidable`

### `sources/futura/medias/fs-4598135-01.png` (`fs-4598135`)

- **figure des 27 capsules (rangée du haut à droite et figure numérotée)** (interpretation)
  - fiche A : « Même toron en volumes » : le même assemblage que la figure aux fibres, rendu en capsules.
  - fiche B : Autre regroupement : les fibres réunies deux à deux, 27 paires.
  - constat : La troisième figure montre 42 disques jaunes en sept couronnes ; les 27 capsules, chacune faite de deux disques joints, en valent 54 et sont disposées autrement (trois capsules en Y au centre). Ce n'est pas la troisième figure redessinée en volumes.
  - avis : `b`

### `sources/hfr/medias/t42071033-02.png` (`t42071033`)

- **identification du moyeu (cotes b= 1000 m et 3800 m)** (interpretation)
  - fiche A : Le moyeu est la partie bornée par les deux droites (diamètre 1000 m, longueur 3800 m) ; le rectangle turquoise est un volume non identifié.
  - fiche B : Les deux droites sont un tube central ; le moyeu est le rectangle turquoise.
  - constat : La flèche b et la flèche 3800 m portent sur les deux droites qui relient les fonds. Le rectangle turquoise, plus court et plus mince, n'a ni légende ni cote.
  - avis : `indecidable`

### `sources/futura/medias/fs-5744621-03.png` (`fs-5744621`)

- **attaches des câbles partant du nœud arrière du mât** (disposition)
  - fiche A : Vers les sommets de la corolle et vers l'extrémité gauche du corps.
  - fiche B : Vers les sommets de la corolle seulement.
  - constat : Sur l'agrandissement, les traits partant du nœud aboutissent aux douze sommets du polygone extérieur ; les deux qui arrivent près du corps s'arrêtent sur les deux sommets droits de la corolle, qui se superposent à la face gauche du corps.
  - avis : `b`

### `sources/futura/medias/fs-5744623-01.png` (`fs-5744623`)

- **sens du resserrement des extrémités du volume (bords concaves des voiles, vue de trois quarts)** (interpretation)
  - fiche A : chaque voile est étroite au moyeu et s'évase vers la paroi ; on ne sait pas si ses bords concaves suivent les fonds rentrants
  - fiche B : les bords concaves correspondent à des extrémités du volume qui se resserrent vers la coque
  - constat : Chaque voile est courte côté moyeu (longueur du moyeu) et longue côté paroi : les bords latéraux se rapprochent l'un de l'autre en allant vers l'axe, pas vers la coque. La formule de la fiche B ferait inverser la courbure des fonds.
  - avis : `a`

### `sources/futura/medias/fs-5744623-03.png` (`fs-5744623`)

- **rivière (River), distincte du lac de sortie** (forme)
  - fiche A : rivière : ligne claire suivant les bords d'hexagones, dans la partie est, entre la savane et la mangrove
  - fiche B : une seule forme « lac de sortie et cours d'eau » : chaîne d'hexagones à l'ouest, vers 30°E ; aucune rivière à l'est dans les formes ni la description
  - constat : L'étiquette « River » est dans la moitié est, sous la savane, où un trait bleu clair suit les bords d'hexagones, à part de la chaîne lavande de l'ouest.
  - avis : `a`

### `sources/futura/medias/fs-5744623-05.png` (`fs-5744623`)

- **limites en longitude de la tente froide** (proportion)
  - fiche A : de 150°E à environ 165°W, un peu moins d'un tiers de la largeur du compartiment
  - fiche B : entre 150°E et 150°W, environ un tiers de la largeur
  - constat : La bande de la tente s'arrête bien avant le repère 150°W : elle va d'un peu après 150°E à environ 170°W, soit près d'un tiers des 120°. Les bornes de B donneraient la moitié.
  - avis : `a`

### `sources/hfr/medias/t53444368-01.jpg` (`t53444368`)

- **reliefs au pied des vélums (section radiale)** (forme)
  - fiche A : encoches en V rentrant vers l'intérieur, hachurées
  - fiche B : dépressions en V : deux pans inclinés encadrant un coin hachuré
  - constat : À 12 h, 8 h et 4 h, les deux pans partent de la paroi et se rejoignent en pointe vers le centre du cercle, là où aboutit le vélum. Le sol monte donc vers l'axe : pour un habitant c'est une surélévation (légende « reliefs »), pas un creux.
  - avis : `a`

### `sources/hfr/medias/t53444368-04.jpg` (`t53444368`)

- **identification du lac d'entrée (« Inlet lake »)** (interpretation)
  - fiche A : chaîne horizontale d'hexagones bleu clair, d'un hexagone de large, au milieu de la bande méditerranéenne
  - fiche B : fond d'hexagones bleu sombre au centre ; la file bleu clair est une rivière (cours d'eau) ; lecture dite incertaine
  - constat : L'étiquette « Inlet lake » est posée sur le bleu sombre, juste au-dessus de la bande mauve, sans flèche. La file d'hexagones bleu clair au milieu de cette bande a la même teinte que le lac de sortie des autres planches, alors que le bleu sombre est le fond commun à toute la carte (océan compris) : la file claire est très probablement le lac d'entrée.
  - avis : `a`

### `sources/hfr/medias/t56998013-01.png` (`t56998013`)

- **identité de la corolle et de la plaque beige à l'extrémité motrice** (interpretation)
  - fiche A : la « corolle » est la plaque mince bombée beige-gris ; les trapèzes sont des « moteurs ou jets »
  - fiche B : les trapèzes sont la « corolle de moteurs, jets » ; la plaque est une « collerette portant les moteurs (non identifiée) »
  - constat : Une plaque translucide beige débordant le corps se tient entre lui et six trapèzes en éventail, sans légende. Par comparaison avec le plan coté t55774363-01 (même lot), la plaque correspond au « Bouclier d'eau » et les trapèzes à la « Corolle motrice ».
  - avis : `aucune_des_deux`

## Images présentes dans une seule série (0)

Aucune.
