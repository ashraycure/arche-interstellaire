# 03 — Paroi et structure

La coque de l'arche est une plante. Elle est faite de cordes de bois vivant, les **torons**, larges de 4,5 m, creuses, parcourues par de l'eau et éclairées de l'intérieur. Un squelette de carbone les tient et les alimente [S [toron.definition], [toron.diametre], [t32529899-002]].

Sous l'océan, la paroi est pleine et fait 50 m d'épaisseur : c'est elle qui porte presque tout [S [paroi_perimetrique.epaisseur], [paroi_perimetrique.role]]. Aux deux bouts du corps, elle devient une double paroi : deux épaisseurs de 8 m, séparées par 30 m de vide partiel, qui ne portent que leur propre poids [S [paroi_radiale.epaisseur_unitaire], [interparoi.largeur]]. Dehors, un bitume végétal noir, épais d'une cinquantaine de centimètres, retient l'eau et l'air. Il n'y a aucun hublot [S [epiderme.materiau], [epiderme.epaisseur], [paroi.hublots]].

Tout travaille en tension, comme des câbles. L'auteur demande des fibres quatre fois plus résistantes que le bois, issues d'une plante qui reste à créer.

L'épaisseur de la paroi, la double paroi des fonds et le diamètre des torons sont établis. L'ordre exact des couches et l'épaisseur de l'épiderme restent provisoires. Les tableaux qui suivent suffisent pour dessiner une vue éclatée ; ils distinguent ce que l'auteur a donné de ce que le projet a dû compléter.

## Trois parois

Le corps est formé de trois ensembles de torons serrés les uns contre les autres [S [paroi.nombre_parois]].

| Paroi | Où | Direction des torons | Ce qu'elle porte |
|---|---|---|---|
| Périmétrique, ou « semelle » | le grand cylindre, sous l'océan | ils font le tour du corps [S [paroi_perimetrique.disposition]] | son poids, celui de l'océan, une partie de celui des torons radiaux [S [paroi_perimetrique.role]] |
| Radiales, ou « flancs » (deux) | les deux fonds creusés du corps | en soleil, du centre vers le sol [S [paroi_radiale.disposition]] | leur seul poids [S [paroi_radiale.role]] |
| Axiale | le tunnel du centre, appelé col | autour de l'axe, comme les périmétriques [S [t10503624-070]] | son poids et l'autre partie de celui des parois radiales [S [paroi_axiale.definition]] |

![Direction des torons dans les trois parois](schemas/trois_parois.svg)

*Schéma du projet, tracé depuis les paramètres. En coupe, les torons des cerceaux et des anneaux sont vus en bout. Le dessin n'en montre que quelques-uns : en réalité, ils se touchent.*

L'auteur dit aussi « paroi rayonnante » pour la paroi radiale : le mot décrit des torons disposés en rayons, et non une surface qui rayonnerait plus qu'une autre. Il emploie enfin « la Paroi », avec une majuscule, pour l'ensemble de la structure, Moyeu inclus [S [t17090031-001]].

Les dimensions générales, 10 km de long et 5 km de rayon, sont décrites dans [Géométrie et rotation](02-geometrie-et-rotation.md) [S [corps.longueur], [corps.rayon]]. Le rayon de 5000 m se mesure à la face extérieure de la paroi [E [geometrie-q03]]. À l'échelle d'une arche d'un mètre de diamètre, la paroi ferait un demi-centimètre [S [fs-4537064-054]].

Le rendu [`fs-3737252-02.png`](../../sources/futura/medias/fs-3737252-02.png), que l'auteur a republié en 2013 pour aider à une modélisation, figure la paroi périmétrique par des cerceaux orange espacés et les fonds par un fin maillage rayonnant [S [fs-3737252-079], [fs-3737252-082], [t33552392-001]]. C'est une façon de montrer la direction des torons : en réalité, ils sont jointifs [S [fs-3737252-013]].

## La paroi sous l'océan

### Les couches, de l'espace vers l'intérieur

| N° | Couche | Épaisseur (m) | Rayon, de… à… (m) | Ce qu'on voit sur une coupe contenant l'axe | Origine |
|---|---|---|---|---|---|
| 0 | Passerelles d'aluminium, accrochées sous la coque tous les 100 m | plancher à 3,5 m de l'épiderme | au-delà de 5000 | montants et plancher en métal | [S [passerelle.espacement], [passerelle.materiau]] [D [passerelle.hauteur]] |
| 1 | Épiderme de bitume, qui suit les bourrelets des torons | 0,5 | 5000 à 4999,5 | ligne noire festonnée | [S [epiderme.epaisseur]] [E [paroi_perimetrique.coupe_dessin]] |
| 2 | 4 rangs de torons périmétriques | 16,2 | 4999,5 à 4983,3 | sections rondes, en quinconce | [S [paroi_perimetrique.motif]] [E [paroi_perimetrique.coupe_dessin]] |
| 3 | Bande de torons radiaux, suite de l'épaisseur externe des fonds | 4,5 | 4983,3 à 4978,8 | bois vu en long, veiné | [S [sp-1316-047]] [E [paroi_perimetrique.coupe_dessin]] |
| 4 | 2 rangs de torons périmétriques | 8,4 | 4978,8 à 4970,4 | sections rondes, en quinconce | [S [paroi_perimetrique.motif]] [E [paroi_perimetrique.coupe_dessin]] |
| 5 | Bande de torons radiaux, suite de l'épaisseur interne des fonds | 4,5 | 4970,4 à 4965,9 | bois vu en long, veiné | [S [sp-1316-047]] [E [paroi_perimetrique.coupe_dessin]] |
| 6 | 4 rangs de torons périmétriques | 16,2 | 4965,9 à 4949,7 | sections rondes, en quinconce | [S [paroi_perimetrique.motif]] [E [paroi_perimetrique.coupe_dessin]] |
| 7 | Pellicule de latex noir au contact de l'eau salée | négligée | 4950 | ligne noire | [E [paroi-l01]] |
| 8 | Océan | 25 | 4950 à 4925 | eau, puis plates-formes | [S [ocean.profondeur]] [D [paroi_perimetrique.rayon_interieur]] |

![Coupe de la paroi sous l'océan, et section d'un toron](schemas/paroi.svg)

*Schéma du projet, tracé depuis les paramètres. À gauche, une coupe contenant l'axe ; les « torons des fonds » sont les bandes de torons radiaux, vues en long. L'ordre des couches est une lecture du projet [E [paroi-c03]]. À droite, un toron vu en bout, décrit plus bas.*

Les couches 1 à 6 font ensemble 50,3 m [E [paroi_perimetrique.coupe_dessin]], pour une épaisseur donnée par l'auteur de 50 m, de l'océan au vide [S [paroi_perimetrique.epaisseur]]. Aucun vide n'est ménagé dans cette paroi [S [sp-ce56931-029]].

Sur une coupe contenant l'axe de l'arche, les torons périmétriques sont vus en bout et les radiaux en long. Sur une coupe perpendiculaire à l'axe, c'est l'inverse. Dans un rang, les torons se touchent : leurs centres sont à 4,5 m les uns des autres [S [toron.diametre]]. Le rang suivant s'emboîte dans les creux, décalé d'un demi-toron ; il n'ajoute que 3,9 m, soit 4,5 × 0,866 [D [sp-1316-045], [fs-4598135-030]]. D'un bout à l'autre du corps, un rang compte environ 2220 torons [D [toron.torons_par_rang]].

### Ce qui est de l'auteur dans ce tableau

L'auteur a donné les éléments de cet empilement en plusieurs fois, et ils ne s'ajustent pas exactement.

- **Dix rangs périmétriques**, qui font 40 m [S [paroi_perimetrique.nombre_rangs], [paroi_perimetrique.epaisseur_rangs]].
- **Un motif « 4-2-4 »** [S [paroi_perimetrique.motif]]. Le projet y lit la répartition des dix rangs de part et d'autre des deux bandes de torons radiaux.
- **Deux bandes de torons radiaux**, de 8 m chacune, qui portent le total à « plus de 50 m » [S [paroi_perimetrique.epaisseur_bande_radiale], [sp-1316-054]].
- **Une épaisseur de 50 m**, répétée de 2013 à 2022 sans parler de ces bandes [S [t34646183-001], [t41618608-010], [t66225992-002]].

Avec deux bandes de 8 m, l'empilement réel ferait 58 m. Pour tenir dans 50 m, le projet donne à chaque bande l'épaisseur d'un seul toron, comme l'auteur la dessine sur sa coupe de 2011 [E [paroi-q09], [paroi-c02]].

Les dessins ne tranchent pas l'ordre des couches [E [paroi-c03]]. Tous ne montrent pas la même chose :

- [`sp-article-fr-21.jpg`](../../sources/strangepaths/medias/sp-article-fr-21.jpg) (2007) montre l'angle entre un fond et le cylindre : les deux épaisseurs du fond se prolongent sous l'océan en deux bandes, entre des couches de torons périmétriques [S [sp-article-fr-312], [sp-article-fr-313]].
- [`fs-3737252-03.png`](../../sources/futura/medias/fs-3737252-03.png) (2011, republiée jusqu'en 2013) montre, de l'océan vers le vide, une couche de torons vus en bout, une bande en long, une couche en bout, la plus mince, une seconde bande, puis une large couche extérieure au bord festonné [S [fs-3737252-099], [fs-3737252-103], [t32528633-024]].
- [`t50363041-01.png`](../../sources/hfr/medias/t50363041-01.png) (2017) montre neuf rangs, et aucune bande en travers [S [t50363041-014], [t50363041-017]].

Ces deux dernières coupes ne sont pas cotées. Le projet les a mises à l'échelle grâce au boudin qui borde les plates-formes, haut de 23,8 m : elles ne représentent alors que 34 m de paroi, et doivent être lues comme des schémas abrégés [D [paroi-c03], [bordure_plateforme.hauteur]].

On ne sait pas non plus si les torons radiaux courent sous tout l'océan ou s'arrêtent près des fonds. Le projet les fait courir partout, comme le suggère le dessin de 2007 [E [paroi-q02]].

### Pourquoi les torons font le tour

Les torons périmétriques sont parallèles à l'effort. La rotation les tend comme les cerceaux d'un tonneau, et ils portent seuls, sans être retenus par les fonds [S [t32528633-002], [sp-292-067]]. L'auteur dit que cette paroi pourrait n'être reliée au Moyeu que « par un fil de pêche » [S [fs-4598027-004]].

C'est une condition de stabilité. Si les fonds tiraient le cylindre vers l'axe, le sol se creuserait en selle ; l'océan s'accumulerait dans le creux, qui se creuserait davantage [S [fs-4598027-012]]. Avec des fonds qui ne portent rien, le sol reste parfaitement plat d'un bout à l'autre [S [t32528633-004]].

La paroi périmétrique est aussi la seule à voir largement le ciel [S [t42070447-008]]. C'est donc surtout par elle que la chaleur du corps part vers l'espace, comme l'explique [Énergie et chaleur](11-energie-et-chaleur.md) [S [t33552392-004]].

## Les fonds du corps

### Les couches, de l'espace vers l'intérieur

| N° | Couche | Épaisseur (m) | Aspect | Origine |
|---|---|---|---|---|
| 0 | Passerelle d'inspection, décrite dans [Énergie et chaleur](11-energie-et-chaleur.md) | plancher à 3,5 m de l'épiderme | montants et plancher suspendus | [S [sp-1247-023]] [D [passerelle.hauteur]] |
| 1 | Épiderme de bitume | 0,5 | noir mat | [S [epiderme.epaisseur], [epiderme.couleur]] |
| 2 | Épaisseur externe : 2 rangs de torons radiaux emboîtés | 8 | bois sombre, bourrelets en rayons | [S [paroi_radiale.nombre_rangs], [paroi_radiale.epaisseur_unitaire]] |
| 3 | Interparoi : vapeur d'eau à basse pression, traversée par les peignes | 30 | vide, buée, eau qui ruisselle sur la face interne | [S [interparoi.largeur], [t16918106-042]] [E [paroi-l03]] |
| 4 | Épaisseur interne : 2 rangs de torons radiaux emboîtés | 8 | identique à la couche 2 | [S [paroi_radiale.epaisseur_unitaire], [sp-1247-017]] |
| 5 | Voile opaque qui renvoie le bleu | négligée | couleur de ciel | [S [t58487733-012], [t58487733-013]] |

![La double paroi d'un fond, et un toron tendu entre deux peignes](schemas/fonds.svg)

*Schéma du projet, tracé depuis les paramètres. À gauche, l'épaisseur d'un fond, de l'espace vers l'intérieur. À droite, un groupe de torons entre deux peignes, décrits plus bas ; les flèches montrent l'eau, qui circule en sens inverse dans deux torons voisins.*

L'auteur compte 45 m au total, vide compris ; la somme 8 + 30 + 8 en donne 46 [S [paroi_radiale.epaisseur_totale]]. Son dessin de 2008, [`sp-1247-01.png`](../../sources/strangepaths/medias/sp-1247-01.png), montre trois rangs par épaisseur au lieu de deux : il précède le compte de 2009, qui fait foi [S [sp-1247-016], [sp-1316-051]]. Le même dessin réduit le vide et le signale : « pas à l'échelle ».

### La forme : un drap mouillé

Les fonds rentrent dans le corps, bombés vers l'intérieur. Ils tombent du centre et reposent sur la paroi périmétrique, comme un drap mouillé suspendu par le haut et dont le bas traînerait au sol [S [fs-4598027-007], [fs-4598027-008], [sp-292-059]].

Leur profil est celui d'un fil pesant dans une pesanteur qui grandit du centre vers le sol. L'auteur l'appelle « courbe de la corde à sauter » : un sinus de Jacobi, qu'un sinus ordinaire approche très bien [S [paroi_radiale.profil]]. Il n'en a jamais donné les paramètres. Pour dessiner, il faut donc prendre le profil relevé sur son plan de 2019, donné point par point dans [Géométrie et rotation](02-geometrie-et-rotation.md) [D [corps.profil_fond]]. Le responsable du projet a retenu ces fonds bombés, et non les cônes droits qui correspondent aux surfaces et aux volumes écrits [E [geometrie-q04]].

| Grandeur | Valeur | Origine |
|---|---|---|
| Hauteur, du col au sol | 4500 m | [S [paroi_radiale.hauteur]] |
| Longueur d'un toron en suivant la courbe | 5750 m | [D [paroi_radiale.longueur_developpee]] |
| Surface d'un fond, écrite par l'auteur | 92 km² | [S [paroi_radiale.surface]] |
| Surface d'un fond tel qu'il est dessiné | 109 km² | [D [paroi_radiale.surface_tracee]] |

Il n'y a que des torons en rayons dans les fonds, aucun en cercle [S [t10503624-072]]. Cela laisse une question ouverte. Le tour du corps est dix fois plus long au sol qu'au col : des torons de même diamètre ne peuvent couvrir les deux avec le même nombre de rangs. En 2008, l'auteur imagine plus de couches près du centre et moins près du sol, les peignes marquant le passage d'une couche à la suivante [S [cs-113926-002], [cs-113926-004]]. Le projet dessine deux rangs partout et ajoute des torons à chaque étage de peignes [E [paroi-q05]].

### Ce que font les fonds

En première approche, ils n'assurent que l'étanchéité [S [fs-4598027-006]]. Ils ont pourtant d'autres fonctions :

- ils amènent l'eau, et avec elle la chaleur, du centre jusqu'au sol [S [sp-1316-079], [t34648951-001]] ;
- ils forment un « toit froid » au-dessus d'une partie du sol, utile à la condensation et donc à la pluie [S [t33454126-033], [fs-1802574-006]] ; ce toit ne peut guère descendre sous 0 °C, puisque de l'eau y circule [S [paroi_radiale.temperature_min]] ;
- avec la paroi axiale, ils transmettent au cylindre la faible accélération du voyage [S [fs-4598135-049], [fs-4598135-050]] ;
- ils empêchent les deux bouts du corps de tourner l'un par rapport à l'autre, donc le cylindre de se tordre, écrivait l'auteur en 2006 [S [t8538514-029]].

### L'espace entre les deux épaisseurs

L'interparoi est un vide partiel, rempli de vapeur d'eau à saturation : 0,02 bar, à 20 °C [S [interparoi.pression], [interparoi.temperature]]. Sa largeur est à peu près la même du haut en bas [S [t30748051-041]]. De l'eau douce s'y évapore, puis se condense et ruisselle sur la paroi interne ; elle donne une pluie sans sel [S [t30748051-026], [t30748051-028]]. Ce cycle est décrit dans [Climat et vivant](07-climat-et-vivant.md).

La rotation y dévie la vapeur montante, d'environ un centième de la pesanteur, dans un plan parallèle à la paroi [S [t11996177-025], [t11996177-026]]. L'auteur y voit un moyen possible de créer les turbulences utiles aux échanges de chaleur, ce qui reste à vérifier [S [t12062745-013], [t12062745-014]].

Rien ne dit ce qui tient les deux épaisseurs à distance. Le projet fait jouer ce rôle aux peignes, qui cloisonnent déjà la paroi [E [paroi-l03]].

### Le raccord avec le cylindre

Le seul dessin de l'angle date de 2007 et n'est pas coté. Les deux épaisseurs du fond descendent, s'arrondissent dans l'angle avec un petit rayon, puis filent sous l'océan [S [sp-article-fr-312]]. Les torons périmétriques remplissent le coin et remontent un peu entre elles. Vu de dehors, le bord du corps a un petit rebord arrondi [S [cs-17994-011], [fs-4595086-008]].

Le projet suit ce dessin et lui donne des cotes, d'après ses proportions [E [paroi-l02]] :

- l'épaisseur externe du fond rejoint le dessous de l'océan par un arrondi de 40 m de rayon [E [paroi_radiale.rayon_arrondi_externe]] ;
- l'épaisseur interne, par un arrondi de 35 m [E [paroi_radiale.rayon_arrondi_interne]] ;
- les quatre rangs périmétriques extérieurs s'arrêtent là où commence l'arrondi, à 40 m de la face du corps, et l'épiderme recouvre le tout [E [paroi-l02]].

![L'angle entre un fond et la paroi sous l'océan](schemas/raccord_fond.svg)

*Schéma du projet, tracé depuis les paramètres. Coupe contenant l'axe. L'auteur n'a donné aucune cote de cet angle : les arrondis et la façon dont les couches s'y rejoignent sont des choix du projet [E [paroi-l02]].*

## Le tunnel du centre

La paroi axiale borde le col, le tunnel qui traverse le corps de part en part. Elle est double, comme les fonds qu'elle prolonge : une paroi externe du côté de l'axe, une paroi interne du côté de l'air [S [fs-4595042-042], [fs-4595042-043]]. Ses torons, dits centraux, se trouvent à environ 500 m de l'axe [S [sp-292-053]], où la pesanteur ne vaut qu'un dixième de celle du sol [S [sp-292-054]]. Leur nombre de rangs n'est pas connu ; le projet reprend la composition des fonds [E [paroi-l05]].

| Repère | Rayon | Origine |
|---|---|---|
| Face tournée vers l'axe, qui borde le col | 500 m | [D [corps.rayon_col]] |
| Paroi axiale : 8 m de torons, 30 m de vide, 8 m de torons | 46 m d'épaisseur | [E [paroi_axiale.epaisseur]] |
| Face tournée vers l'air | 546 m | [E [paroi_axiale.rayon_cote_air]] |
| Début du fuseau solaire | 550 m | [E [paroi_axiale.rayon_cote_air]] |

Le [soleil intérieur](06-soleil-interieur.md) entoure donc cette paroi à 4 m de distance. Il s'appuie sur elle par les peignes, prolongés jusqu'à lui [E [paroi_axiale.rayon_cote_air]].

Quatre plaques allongées, en forme de lentille et de texture tressée, sont posées sur cette paroi du côté de l'air. Des brides s'y ancrent et la relient à la cage d'écureuil, la cage de tiges qui entoure le palier central [S [fs-3934122-041], [fs-4595042-057], [fs-4598135-041]]. Cette cage est décrite dans [Corolle, mât et palier](09-corolle-mat-et-palier.md) ; il ne faut pas la confondre avec la paroi périmétrique, que l'auteur appelle parfois « la cage extérieure » [S [fs-3737252-014]].

La paroi comporte à cet endroit un sas de très grande dimension, assez large pour faire entrer les plates-formes du sol [S [sas.moyeu]]. Ses cotes et son mécanisme ne sont pas donnés [E [paroi-l07]].

## Le toron

### Une corde creuse et vivante

Le toron est l'unité de construction de toute la paroi [S [toron.definition]]. Vu de côté, c'est un câble torsadé : des lianes de bois enroulées en hélice et serrées les unes contre les autres [S [toron.aspect]]. Vu en bout, il n'a rien d'un tronc d'arbre percé : c'est un faisceau de sous-unités, assemblées selon un motif régulier autour d'un canal [S [fs-4598135-026], [fs-4598135-027]].

Trois mots évitent les confusions, car l'auteur dit parfois « fibre » pour les trois : le **toron** entier, les grosses **fibres** qui le composent, et les **fibrilles** de quelques millimètres dont chacune est faite [S [sp-ce56931-014]].

| Du centre vers l'extérieur | Dimension | Aspect | Origine |
|---|---|---|---|
| Faisceau de fibres optiques, tendu dans l'axe, avec des diffuseurs réguliers | non donnée | points lumineux espacés | [S [toron.eclairage]] |
| Canal central, rempli d'eau | 1,5 m de diamètre | eau claire, `#BBE0E3` | [S [toron.diametre_canal]] |
| Assise de cellules vivantes et vertes, d'où pend un chevelu de racines | mince | liseré `#99CC00`, filaments | [S [t50362998-004], [t50362998-005]] |
| Couronne de bois : 54 fibres et 12 petits canaux d'eau | 1,5 m d'épaisseur | bois, de `#FFCC00` à `#CC6600` | [S [toron.epaisseur_bois]] [D [toron.nombre_fibres], [toron.nombre_petits_canaux]] |
| Latex noir, entre les fibres et autour du toron | un film | noir, collant | [S [sp-1316-022], [t32529419-003]] |
| **Toron entier** | **4,5 m de diamètre** | câble brun `#D08B00`, veiné de `#993300` | [S [toron.diametre]] |

Les codes de couleur sont ceux des schémas de l'auteur, relevés par le projet ; ce sont des couleurs de dessin, pas une description de matière.

L'auteur écrit trois fois que 4,5 m est un rayon. C'est un lapsus : dix rangs emboîtés ne font 40 m que si 4,5 m est le diamètre, et il le dit ainsi en 2013 [S [paroi-c04], [fs-4598135-030]]. Une simulation de croissance de 2016 emploie des torons plus petits, de 2,4 m, avec un canal de 80 cm. Le projet n'y voit que des réglages de programme et garde 4,5 m, à titre provisoire [S [t47933709-010], [t47933709-011]] [E [paroi-c05]].

### Dessiner la section

Le motif des schémas de 2011 et de 2017 se construit ainsi. Le nombre des pièces et leur place ont été comptés par le projet sur ces images.

1. Tracer un réseau de triangles équilatéraux dont le pas est le diamètre d'une fibre, 0,53 m [D [toron.diametre_fibre]].
2. Laisser vides la place centrale et ses six voisines : ces 7 places forment le canal central, en étoile à six pointes arrondies [D [toron.nombre_petits_canaux]].
3. Placer 12 petits canaux : six à 3 pas du centre, dans les directions du réseau, et six à 3,46 pas, dans les directions intermédiaires [D [toron.nombre_petits_canaux]].
4. Mettre une fibre à chacune des 54 places restantes de la maille, qui en compte 73 [D [toron.nombre_fibres], [toron.nombre_petits_canaux]]. Chaque petit canal est alors bordé de six fibres.
5. Répéter la maille tous les 4,5 m, en quinconce, le réseau étant tourné de 5,8° par rapport à l'alignement des torons [D [toron.nombre_petits_canaux]]. Les torons voisins s'engrènent sans vide.

![La maille d'un toron, et l'emboîtement des torons voisins](schemas/toron_maille.svg)

*Schéma du projet, tracé depuis les paramètres. À gauche, les places de la maille et les deux distances des petits canaux. À droite, un toron et ses voisins : le trait noir joint deux centres, le trait rouge suit le réseau des fibres.*

Le nombre de fibres est pair, comme l'auteur le demande : à chaque bout du toron, une fibre tourne autour d'une pièce de carbone et revient former une autre fibre [S [fs-4598135-032]].

### Un arbre à l'envers

Dans un tronc, le bois se forme vers l'intérieur. Dans un toron, c'est l'inverse : l'assise vivante borde le canal et produit le bois vers l'extérieur. Chaque couche nouvelle repousse les précédentes, qui s'aplatissent en s'élargissant [S [toron.croissance], [t44688822-008]]. Les parties externes sont mortes et n'ont pas besoin d'eau [S [t44688822-012]]. Elles ne coûtent donc presque pas d'énergie à entretenir [S [fs-318433-013]].

Le toron se renouvelle ensuite de l'intérieur. Les cellules vivantes, la partie verte, digèrent peu à peu les cellules mortes, la partie brune ; un nouveau faisceau de fibres mûrit autour d'elles, et le cycle reprend à partir d'un germe [S [pdf-t43183187-01-190], [pdf-t43183187-01-193]].

Contrairement aux plantes de la Terre, l'arche n'a pas de feuillage dehors, où il n'y a que le vide. Toute la photosynthèse se fait à l'intérieur des torons, sur les racines vertes qui flottent dans l'eau éclairée [S [sp-1316-019], [sp-1316-020], [sp-1316-024]]. Le végétal se multiplie par simple croissance, sans fleur ni graine [S [t75542539-004]].

Quelques réflexes simples, repris des plantes existantes, suffisent à construire la structure [S [sp-292-013], [t50363106-002]] :

- la fibre pousse par ses deux bouts, vers la lumière et dans le sens où on la tire [S [sp-292-015], [sp-292-016], [sp-292-037]] ;
- au contact d'une autre, elle s'enroule sur elle en hélice, comme un liseron sur son tuteur [S [sp-292-018]] ;
- elle cesse de s'allonger au-delà d'une certaine tension, bien avant la rupture, puis elle s'épaissit [S [sp-292-020], [sp-ce56931-019]] ;
- elle cesse de s'épaissir contre sa voisine, assez tard pour que le contact soit étanche, assez tôt pour que les deux glissent encore l'une sur l'autre [S [sp-292-021], [sp-292-022]].

La cellule est végétale et allongée dans le sens de l'effort [S [sp-292-036]]. Les fibres jouent les unes contre les autres comme les brins d'un câble noyé dans une résine souple, plus tenace qu'un câble pris dans une résine rigide [S [t32529885-001]]. Les torons humides en compteraient 2,4 × 10²³, de 200 µm de long sur 20 µm de large [S [fs-4097070-047], [fs-4097070-044], [fs-4097070-045]] ; en 2014, l'auteur parle de 10²³ pour toute l'arche [S [paroi.nombre_cellules]]. La croissance de la coque entière est l'objet de [Construction et croissance](13-construction-et-croissance.md).

### L'eau, la lumière et les bêtes

L'eau descend du Moyeu par les parois radiales. La pesanteur étant nulle au centre et entière au sol, la colonne de 5000 m pèse comme 2500 m d'eau sur Terre : la pression va de zéro en haut à 250 bars en bas [S [toron.pression_max], [t34648951-002], [fs-4536149-024]]. Cette pression rend le toron plus rigide [S [t8558338-005]].

L'eau contient environ 2 grammes de sels nutritifs par litre, du même type que ceux des cultures sans terre [S [toron.sels_nutritifs]]. Ces sels la rendent un peu conductrice. On peut donc la pousser par une force électromagnétique, à travers la paroi, sans pièce mobile [S [fs-1798790-026], [fs-3737342-023]]. Dans deux torons voisins, elle circule en sens inverse [S [t12062745-011]]. L'eau avance d'environ 1 cm/s [S [evacuation_chaleur.vitesse_eau]]. Son rôle dans le refroidissement est traité dans [Énergie et chaleur](11-energie-et-chaleur.md). Elle ne doit jamais geler : si l'eau gèle dans les parois, « l'Arche meurt » [S [t34648951-014]].

Les torons s'éclairent quand il fait nuit dans l'arche, et s'éteignent le jour [S [toron.eclairage], [sp-1316-036]]. La production d'électricité reste ainsi constante [S [sp-1316-039]].

Le canal est assez large pour qu'un plongeur y circule et s'y retourne [S [t11996177-004], [t14212064-005]]. On y entre par une fenêtre ronde, au contact du cavalier de carbone, après un sas [S [sas.toron]]. Il est habité : plancton, vers, crustacés, mollusques et poissons y vivent, et nourrissent en partie l'équipage [S [toron.faune], [sp-1316-065]].

## Peignes, cavaliers et squelette de carbone

### Des segments tendus entre des peignes

Un toron ne court pas sur les 31 km du périmètre : une fibre vivante aussi chargée ne peut guère s'étendre autant [S [cs-111968-023], [cs-111968-029]]. Il est tendu entre deux **peignes**, des murs creux de carbone disposés en travers des torons. À chaque bout, ses fibres font une boucle autour d'un **cavalier**, une dent du peigne [S [toron.assemblage], [peigne.definition], [fs-4598135-032]]. Comme un câble de téléphérique, un toron garde le même diamètre d'un bout à l'autre, puisque la tension y est partout la même [S [fs-4598027-011]].

La règle est celle d'un cristal : un même module, répété à l'identique, que l'on peut remplacer pièce par pièce. Des tensions et des pressions aussi fortes, sur une surface aussi vaste, imposent selon l'auteur une géométrie simple [S [fs-4598135-020], [fs-4598135-023]].

| | Paroi périmétrique | Parois radiales |
|---|---|---|
| Distance entre deux peignes | 220 m le long du tour [S [peigne.espacement_perimetrique]] | 375 m le long du profil [S [peigne.espacement_radial]] |
| Nombre | 144 sur le tour [D [peigne.nombre_perimetrique]] | 15 étages sur chaque fond [D [peigne.nombre_radial]] |
| Direction | parallèles à l'axe [S [sp-1316-058]] | en anneaux autour de l'axe [S [t16920902-029]] |

![La place des peignes sur le cylindre et sur un fond](schemas/peignes.svg)

*Schéma du projet, tracé depuis les paramètres. Chaque trait sombre est un peigne. Sur le cylindre, ils paraissent se resserrer vers le haut et le bas parce que la surface est courbe ; leur écart est partout le même. Les traits autour du fond sont les peignes du cylindre, vus en bout.*

Les peignes sont plus espacés sur les fonds, qui sont moins chargés [S [t22428496-004]]. Le calcul donne 143 peignes sur le tour ; le projet dessine 144, multiple de douze, l'ordre de symétrie de l'arche [D [peigne.nombre_perimetrique]]. L'auteur imagine soit des peignes aussi longs que l'arche, soit des peignes plus courts, disposés en étages [S [t16920902-028], [t16920902-030]].

L'intérieur du peigne est creux. Il remplit plusieurs fonctions :

- il distribue à chaque toron son eau et sa lumière [S [fs-4598135-016], [fs-4598135-017]] ;
- il échange de la chaleur, avec des radiateurs d'aluminium [S [t16920902-027], [fs-3737342-020]] ;
- il laisse circuler les techniciens, car chaque fibre doit rester accessible [S [fs-4598135-018], [fs-4598135-040]]. L'auteur parle de centaines de kilomètres de galeries [S [t17421340-013]].

C'est aussi par les peignes que l'on traverse la paroi pour rejoindre les passerelles extérieures et voir l'espace [S [t27342949-026]].

L'accrochage des fibres sur les cavaliers n'est pas résolu : l'auteur le dit, et son schéma de 2013, [`fs-4598135-01.png`](../../sources/futura/medias/fs-4598135-01.png), est un document de travail [S [fs-4598135-033], [fs-4598135-036]]. Les capsules jaunes y représentent des paires de fibres reliées par le bout, et les barres noires des essais de raccord entre deux fibres distantes d'un diamètre [S [fs-4598135-037], [fs-4598135-038]].

L'auteur ne donne aucune cote de peigne : il parle d'un mur creux et contourné, où l'on circule [S [fs-4598135-039]]. Pour le dessiner, le projet propose les dimensions suivantes [E [paroi-l04]].

| Peigne | Paroi périmétrique | Parois radiales |
|---|---|---|
| Épaisseur du mur, dans le sens des torons | 4,5 m [E [peigne.epaisseur]] | 4,5 m [E [peigne.epaisseur]] |
| Hauteur, dans l'épaisseur de la paroi | 50 m [E [peigne.hauteur_perimetrique]] | 46 m, vide compris [E [peigne.hauteur_radiale]] |
| Longueur | 10 km, tout le corps [S [t16920902-028], [corps.longueur]] | un tour complet autour de l'axe [S [t16920902-029]] |
| Galerie | 2 m de large, un niveau tous les 3,9 m [E [peigne.epaisseur], [peigne.hauteur_perimetrique]] | identique |
| Cavaliers au bout de chaque toron | 27 [D [peigne.cavaliers_par_toron]] | 27 [D [peigne.cavaliers_par_toron]] |

### Combien de torons

L'auteur compte environ 2,5 millions de torons élémentaires dans les parois [S [toron.nombre_boucles]]. Avec ses propres cotes, le projet en trouve 3,6 millions, du même ordre [D [paroi-c08]]. Mis bout à bout, ils mesureraient 860 000 km, soit plus de vingt tours de la Terre [D [toron.longueur_cumulee]].

### Tout ce qui n'est pas vivant est en carbone

La paroi est « chimérique » : des fibres végétales sur un squelette de carbone [S [t32529899-002]]. Ce squelette guide la croissance et conduit l'eau et la lumière [S [t32529899-003], [t32529899-004], [t32529899-005]].

Toute structure solide non végétale est en carbone, sauf le palier de poussée [S [fs-4537064-046]]. Le matériau est toujours le même : des nappes de fibre de carbone, enroulées ou superposées, tirées de méthane et produites au Moyeu [S [structure_carbone.materiau]]. Elles servent au Moyeu, aux poutres, aux câbles et aux plates-formes [S [t63140159-006], [t41631265-019]]. Elles peuvent être recyclées et améliorées sans fin [S [fs-4092739-012]]. L'aluminium est réservé aux surfaces qui doivent bien conduire la chaleur [S [t58358962-005]].

## L'épiderme

### Un bitume végétal

Au contact du vide, les cellules extérieures meurent. Avant de mourir, elles produisent un latex très visqueux, à très longues molécules, qui ne s'évapore presque pas [S [epiderme.materiau], [sp-1316-006]]. Cette croûte colmate et étanche toute la coque. L'auteur résume : l'arche est tout en bois, calfatée de bitume [S [t69818521-001], [t69818521-002]]. Le tissu vivant placé dessous le renouvelle à mesure qu'il s'use [S [t8538514-036]].

Les protons de l'espace la durcissent en surface [S [sp-1316-032]]. Dans les couches plus profondes, le latex reste fluide et coule lentement entre les torons [S [sp-1316-034]]. Il ferme de lui-même les petites fissures et permet aux fibres de glisser sans s'user [S [sp-1316-007], [t32529419-006], [t32529419-007]]. L'auteur aimerait le rendre hostile aux microbes : salé, acide, presque sans eau disponible [S [t23849272-012]].

### Son épaisseur

L'épiderme doit être épais pour être sûr, et mince pour laisser passer la chaleur [S [t34648951-007], [fs-303691-035]]. La dernière valeur chiffrée est de 50 cm, et l'auteur se demande si ce n'est pas trop [S [epiderme.epaisseur], [t34648951-009]]. De 2005 à 2009, il donnait 80 cm. Le choix de 50 cm reste provisoire, car cette valeur vient d'un calcul thermique [E [paroi-c06]].

L'épiderme n'est pas une peau libre : il est relié au reste de la paroi par des piliers « tendineux » [S [cs-40134-049]].

Le bois est un bon isolant, et c'est une difficulté. Une arche éclairée et bien isolée deviendrait un four [S [t16919731-001]]. La chaleur ne peut donc pas traverser la paroi par simple conduction : l'eau doit l'emporter et la déposer au plus près de l'épiderme, en circulant dans les torons et à travers le bois poreux [S [t53454518-011], [t34629892-005], [t34629892-004]]. L'auteur imagine aussi des parois capables d'amortir d'elles-mêmes les écarts de température, sans préciser comment [S [t53468077-005]]. La suite est dans [Énergie et chaleur](11-energie-et-chaleur.md).

### Son aspect

Vu de l'espace, le corps est **noir mat et grenu** [S [epiderme.couleur]]. Ce noir est voulu : l'arche doit rayonner le mieux possible, et son émissivité est proche de 1, celle d'un corps noir [S [epiderme.emissivite]]. De loin, on n'en voit presque rien : elle se fond dans le noir du ciel [S [t16839090-004]]. Les rendus de 2008 et de 2015 tirent sur le vert olive très sombre [S [t14640506-013], [pdf-t43183187-01-207]]. Le projet retient le noir du dernier rendu, celui de 2016 [E [paroi-c10]].

La surface n'est pas lisse. L'épiderme suit la rangée de torons qu'il recouvre et forme des bourrelets bombés vers l'espace [S [epiderme.relief]]. Sur le cylindre, ces bourrelets font le tour du corps, au pas de 4,5 m ; sur les fonds, ils partent en rayons [D [fs-4598135-097], [sp-1316-080]]. Il y en a environ 2220 sur la longueur du corps [D [toron.torons_par_rang]]. L'application montrera une matière striée de loin et de vrais bourrelets de près [E [paroi-q07]].

L'épiderme est à environ 15 °C, presque la température intérieure [S [epiderme.temperature]].

Dehors, des passerelles d'aluminium font le tour du cylindre [S [passerelle.disposition]]. La pesanteur y est renversée : on marche la tête vers la coque, au-dessus du vide [S [passerelle.pesanteur]]. Elles sont décrites dans [Énergie et chaleur](11-energie-et-chaleur.md). L'auteur envisage aussi de petits robots d'inspection, les « bots arachnéens », nom proposé par un participant, Schimz. Ils pèseraient 10 kg au plus et s'agripperaient sous la coque comme à un plafond [S [bots_arachneens.masse], [sp-1153-014]].

> **Dans les récits.** Vu depuis un quai, l'épiderme défile en contrebas comme un grand fleuve d'eau calme et noire, et une passerelle y jette de temps à autre un éclat [S [t17860802-026], [t17860802-027]].

### Vu de l'intérieur

Les habitants ne voient pas la paroi sous l'océan. Les fonds, eux, montent jusqu'au centre et forment un toit au-dessus d'une partie du sol. Un voile opaque les couvre et renvoie la part bleue de la lumière, pour ressembler au ciel terrestre [S [t58487733-012], [t58487733-013], [fs-1802574-006]]. L'auteur imagine un habitant escaladant à mains nues des kilomètres de paroi jusqu'au Moyeu, le long des voiles climatiques [S [t43299857-022]]. L'aspect du bois derrière le voile n'est pas décrit ; le projet le montre brun, humide, noirci de latex [E [paroi-l06]].

## La résistance

### Tout en tension

L'idée directrice de toute l'arche est de construire en tension [S [paroi.principe_structure], [t58557802-001]]. À grande échelle, une colonne plie sous sa charge bien avant de s'écraser, alors qu'un câble ne risque rien de tel ; à portée et masse égales, il est plus léger qu'un mur [S [sp-690-006]]. La contrepartie est que l'arche ne pourra jamais se poser : même sur la Lune, elle s'aplatirait « comme un ballon crevé » [S [t75582952-001]].

La charge principale est le poids créé par la rotation. L'accélération du voyage est négligeable à côté [S [t41618608-003]].

### Les chiffres

| Grandeur | Valeur | Origine |
|---|---|---|
| Masse volumique du bois | 800 kg/m³ | [S [paroi.densite]] |
| Résistance exigée des torons | au moins 400 MPa | [S [toron.resistance_traction]] |
| Résistance d'un bois moyen, donnée extérieure reprise par l'auteur | environ 100 MPa | [S [t44688822-004]] |
| Contrainte due au poids de la paroi et de l'océan | 64 MPa | [D [paroi_perimetrique.contrainte]] |
| Contrainte ajoutée par l'air intérieur | 10 MPa | [D [paroi_perimetrique.contrainte_air]] |
| Coefficient de sécurité demandé en 2006 | 6 | [S [paroi_perimetrique.coefficient_securite]] |
| Contrainte en haut d'un toron radial | 19 MPa | [D [paroi_radiale.contrainte]] |
| Masse de paroi par mètre carré de sol | 40 t | [D [paroi.masse_surfacique]] |

Un mégapascal (MPa) vaut dix bars, soit une force d'environ dix kilos sur chaque centimètre carré.

En 2015, l'auteur explique comment il arrive à 50 m : le périmètre, 25 m d'eau à porter, une densité de 0,8 et un bois quatre fois plus résistant que l'ordinaire [S [t41618608-010]]. Il ne donne pas la contrainte. Le projet l'a calculée :

contrainte = g × (masse de paroi + masse d'océan, par m²) × rayon ÷ épaisseur
= 9,81 × (800 × 50 + 25 000) × 5000 ÷ 50 = 64 MPa [D [paroi_perimetrique.contrainte]].

Les 400 MPa exigés sont 6,3 fois plus élevés : on retrouve le coefficient de sécurité de 2006 [D [paroi_perimetrique.contrainte], [t44688822-003], [t7768935-009]].

La marge réelle est sans doute plus faible. Les torons sont creux : dix rangs ne représentent que 31 m de bois plein, où la contrainte monte à 84 MPa. En ajoutant la pression de l'air, que les calculs publiés de l'auteur ne comptent pas, le coefficient descend vers 4 [D [paroi-c12]].

En août 2019, l'auteur écrit être « enfin parvenu à calculer proprement la tension des parois », qui commande selon lui toute la masse de l'arche. Il n'a pas publié le résultat [S [t57292985-002]]. La question lui est destinée [E [paroi-q04]].

### Une structure souple

La coque est élastique. Elle doit se comporter « comme un caoutchouc sous tension » qui se déforme à la poussée [S [fs-4537064-055]]. En juin 2013, l'auteur prévoit des déformations de plusieurs dizaines de mètres dans le profil du cylindre [S [fs-4537064-057]]. En septembre, il parle de quelques mètres à l'attache du Moyeu, sans l'avoir calculé [S [fs-4598135-052], [fs-4598135-053]]. Il comptait alors sur une accélération de 4 mm/s² au plus [S [fs-4598135-051]]. Elle ne dépasse plus 0,28 mm/s² aujourd'hui, soit quatorze fois moins : les déformations devraient être plus faibles d'autant [D [acceleration.acceleration_fin_a1_recalculee]]. L'auteur s'attend à des craquements et à des grincements quand les moteurs s'allument [S [fs-1010703-007]]. C'est l'une des raisons pour lesquelles le sol habité flotte sur un océan : rien de rigide ne le relie à la paroi [S [t32530252-001], [t32530252-002]]. Voir [Sol et océan](04-sol-et-ocean.md).

Il faut aussi compter avec le fluage, l'allongement très lent d'une matière tendue pendant des siècles [S [t44688822-001]]. Et comme l'arche est tendue et très légère pour sa taille, ses vibrations doivent être maîtrisées [S [fs-3934122-001]].

Un cylindre mince que l'on pousse par un bout peut aussi flamber, comme une canette que l'on écrase. Deux calculs de l'auteur, en 2005 et en 2007, concluent à une très large marge ; leurs détails ne se laissent pas refaire, mais la conclusion n'est pas en cause [S [fs-309954-004], [fs-309954-016], [geometrie-c11]].

## Entretenir et soigner la paroi

La paroi se renouvelle sans cesse, comme tout tissu vivant [S [sp-ce55404-006]]. L'entretien consiste à surveiller son état, puis à détruire et faire repousser les segments défectueux [S [t63140159-007]].

En 2010, l'auteur imagine des cellules dotées de mémoire et de communication, qui surveilleraient leur propre développement : une nécrose ou une prolifération donnerait l'alerte très tôt [S [t23849272-014], [t23849272-015]].

**Une rupture qui prévient.** Dans une corde, les brins les plus faibles cèdent les premiers, avec un bruit que l'on entend ; une fissure s'arrête à la surface de la fibre voisine [S [sp-1316-003], [sp-1316-004]]. Les fibres sont solidaires, « mais pas trop » : lors d'un choc, l'énergie de la rupture ne se propage pas [S [t17527282-038], [t17527282-039]]. Les brèches et leur réparation sont traitées dans [Protection et risques](12-protection-et-risques.md).

**La maladie est le vrai danger.** Virus, bactéries, champignons ou petits animaux peuvent s'attaquer à des tissus qui représentent une énorme réserve de nourriture [S [t23849272-006], [t23853044-001]]. Deux précautions s'imposent :

- **cloisonner** : chaque toron a son propre circuit d'eau, et l'eau ne passe jamais d'un toron à l'autre, écrit l'auteur en 2016 [S [toron.cloisonnement], [t44691368-008]] ; après usage, elle est filtrée, stérilisée à chaud, refroidie, puis rechargée en sels et en gaz carbonique [S [t44691368-003], [t44691368-004], [t44691368-007]] ;
- **varier** : en 2007, l'auteur écarte l'idée d'une coque issue d'un clone unique, qu'un seul ravageur détruirait, et mêle des populations de fibres différentes dans chaque toron [S [t10503624-023], [t10503624-024]]. En 2014, il écrit pourtant que l'arche est « un clone végétatif » [S [t40103934-011]]. Le projet comprend qu'il parle alors de l'absence de fleurs et de graines, et garde plusieurs souches, à titre provisoire [E [paroi-c19]].

Un toron malade est vidé, enfermé dans un manchon étanche et brûlé, et ses gaz sont récupérés. On remplit ensuite le manchon d'eau nutritive et l'on y sème un nouveau toron, remis sous tension peu à peu [S [fs-4598135-019], [t33436839-009], [t33436839-010]]. La même méthode permet de remplacer progressivement toute la coque par une souche améliorée [S [fs-4092739-011]].

Les parois végétales perdent un peu d'eau : « la part des anges » [S [t69540632-008]]. Les pertes devraient être très faibles une fois l'épiderme formé, mais pas nulles [S [t55774363-010]]. L'étanchéité est, pour l'auteur, un gros enjeu [S [t55774363-003]].

Enfin, cette masse protège du rayonnement cosmique : l'exposition dans l'arche devrait être plus faible qu'à la surface de la Terre [S [t66225992-005]].

## Pourquoi une coque vivante

L'auteur écarte le métal pour cinq raisons :

- il est rare dans les petits corps du système solaire, où abondent carbone, hydrogène, oxygène et azote [S [fs-318433-002], [t7640805-089]] ;
- il est lourd pour sa résistance [S [sn-arche-interstellaire-article-292]] ;
- il se fatigue et se fissure [S [sn-arche-interstellaire-article-293]] ;
- il s'oxyde [S [sn-arche-interstellaire-article-294]] ;
- l'extraire, le former et l'assembler coûtent beaucoup d'énergie et de soin [S [sn-arche-interstellaire-article-290], [sn-arche-interstellaire-article-291]].

La fibre végétale est légère et résistante, prévient avant de céder et se répare seule [S [sn-arche-interstellaire-article-302], [sn-arche-interstellaire-article-303], [sn-arche-interstellaire-article-304]]. Elle pousse à partir de matière brute et de lumière, ce qui demande bien moins d'usines que des centaines de kilomètres carrés d'acier [S [t7764496-009]]. Un seul génome mis au point en laboratoire peut donner une enveloppe de plusieurs kilomètres [S [t33436839-031]].

Cette plante n'existe pas [S [t50363106-001]]. L'auteur la nomme lui-même le seul « fantasme » du projet, avec la taille [S [t7642479-029]]. Il faut lui donner une résistance très supérieure à celle des végétaux actuels, un canal intérieur vert, et supprimer ses fleurs [S [t75542539-002], [t75542539-003], [t75542539-004]]. L'auteur reconnaît que la biologie capable de la concevoir est encore loin de l'âge adulte [S [t70023496-014]]. Des essais pourraient commencer sur Terre, sur des végétaux modifiés cultivés sous très faible pression [S [fs-318604-002]].

## Pistes envisagées

Aucune de ces idées n'est retenue dans la description qui précède.

- **Doubler chaque toron d'un câble de carbone**, qui prendrait la moitié de la charge et pourrait en supporter le double [S [structure_carbone.doublage_torons], [t41618608-016]].
- **Un muscle dans le végétal** : une fibre qui se contracterait très lentement, sur commande hormonale, pour compenser l'allongement [S [t44688822-016], [t44688822-017]].
- **De la soie animale**, d'araignée par exemple, produite dans le bois ; l'auteur la juge difficile à obtenir [S [cs-40031-034], [cs-40031-036], [t8719593-011]].
- **Des nanotubes de carbone** dans la fraction de carbone, pour détecter et combler les fissures ; l'idée répond à celle d'un participant [S [t32529899-006]].
- **Des zéolithes dans les parois**, minéraux poreux qui fixent certaines molécules, idée évoquée en 2018 et non développée [S [t53468077-003]].
- **Des métaux légers dans l'épiderme**, pour mieux conduire la chaleur [S [cs-40134-046]].
- **Des rainures sur les fonds**, parallèles au périmètre, pour rayonner davantage [S [sp-290-017], [sp-290-018]].
- **Des fonds moins resserrés.** Leur forme vient d'abord du désir de faire pleuvoir dans l'arche ; en 2019, l'auteur dit qu'elle disparaîtra peut-être [S [t58053251-079], [t58053251-078]].

## Ce qu'on ne sait pas

- L'ordre exact des couches sous l'océan [E [paroi-q01]], et l'étendue des torons radiaux [E [paroi-q02]].
- La taille actuelle des torons, si la simulation de 2016 annonçait un changement [E [paroi-q03]].
- La manière dont les torons radiaux couvrent un tour dix fois plus grand au sol qu'au col [E [paroi-q05]].
- L'épaisseur de l'épiderme, 50 ou 80 cm [E [paroi-q06]].
- Ce qui sépare l'eau salée du premier rang de torons [E [paroi-l01]].

## Historique

| Période | État de la paroi |
|---|---|
| 2005 | Deux parois végétales enserrent un manteau de remblais de comètes, deux fois plus épais que chacune [S [sp-1063-101], [sp-1063-102], [sp-1063-103]]. L'épiderme est sculpté comme un pneu [S [fs-309411-002]]. Un talus planté, à l'arrière, nourrit l'ensemble [S [fs-304115-020]]. |
| 2006, février | Paroi de 100 m [S [t7640805-022]]. Résistance visée de 500 MPa, avec un coefficient de 6 [S [t7768935-010]]. Une forêt « tête en bas » couvre l'intérieur des fonds [S [t7645098-009]]. |
| 2006, mars à mai | Première coupe cotée : paroi de 50 m, épiderme de 80 cm, circulation d'eau salée chaude sous l'épiderme [S [t7798987-025], [t7798987-033]]. Torons de 10 m sur six rangs ; fonds en douze panneaux de chevrons [S [t8465833-002], [t8465833-004], [t8465833-009]]. Les fonds prennent la forme d'une chaînette [S [t8412622-001]]. |
| 2006, novembre | Les torons sont nourris et éclairés par leur canal : la forêt des fonds n'est plus nécessaire [S [t9995611-001], [t9995611-002]]. |
| 2007 | Anatomie du toron : 5 m de diamètre, canal de 2 m [S [sp-292-032], [sp-292-033]]. Premiers peignes, tous les 520 m [S [sp-292-075]]. Le canal est ramené à 1,5 m [S [t11996177-003]]. L'épaisseur varie de 20 à 60 m selon les messages [S [paroi-c01]]. |
| 2008 et 2009 | Torons de 4,5 m en boucles fermées de 1 km, autour des cavaliers [S [cs-111968-026], [cs-111968-028]]. Dix rangs, motif 4-2-4 ; fonds de deux fois deux rangs ; 60 peignes sur le tour et 24 étages sur les fonds [S [sp-1316-043], [sp-1316-051], [sp-1316-057], [sp-1316-082]]. Des vannes, dans les peignes, peuvent laisser passer l'eau d'un faisceau de torons à l'autre [S [t16918106-037]] ; en 2016, l'auteur exclut tout passage [S [paroi-c18]]. |
| 2010 | Peignes tous les 220 et 375 m [S [t22428496-002], [t22428496-003]]. |
| 2011 et 2012 | Coupe à deux bandes radiales [S [fs-3737252-099]]. Paroi « chimérique », de bois et de carbone [S [t32529899-002]]. |
| 2013 | Les boucles laissaient un vide en leur milieu et des points de pression : elles sont abandonnées pour des segments droits [S [fs-4598135-021], [fs-4598135-022], [fs-4598135-024]]. Épiderme de 50 cm [S [t34629892-007]]. |
| 2015 | Calcul des 50 m [S [t41618608-010]]. L'eau salée sous l'épiderme est abandonnée au profit de radiateurs [S [t42071033-009]]. |
| 2016 et 2017 | Résistance d'au moins 400 MPa, croissance « à l'envers » [S [t44688822-003], [t44688822-006]]. Dernière coupe des torons [S [t50363041-015]]. |
| 2019 à 2026 | Tension des parois recalculée, sans publication [S [t57292985-002]]. Les 50 m, les fibres végétales et l'absence de hublot sont redits [S [t66225992-002], [t75582952-002], [t75582952-004]]. |

Le schéma en coupe de 2006, avec ses sinus d'eau salée et ses ballasts en forme de cloche, a été republié en 2015 comme un document « un peu préhistorique » [S [t42071033-017]]. Il ne décrit pas l'arche actuelle.

<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->

[acceleration.acceleration_fin_a1_recalculee]: vues/parametres-mission.md#acceleration.acceleration_fin_a1_recalculee
[bordure_plateforme.hauteur]: vues/parametres-sol.md#bordure_plateforme.hauteur
[bots_arachneens.masse]: vues/parametres-paroi.md#bots_arachneens.masse
[corps.longueur]: vues/parametres-geometrie.md#corps.longueur
[corps.profil_fond]: vues/parametres-geometrie.md#corps.profil_fond
[corps.rayon]: vues/parametres-geometrie.md#corps.rayon
[corps.rayon_col]: vues/parametres-geometrie.md#corps.rayon_col
[cs-111968-023]: vues/references-astronautique.md#cs-111968-023
[cs-111968-026]: vues/references-astronautique.md#cs-111968-026
[cs-111968-028]: vues/references-astronautique.md#cs-111968-028
[cs-111968-029]: vues/references-astronautique.md#cs-111968-029
[cs-113926-002]: vues/references-astronautique.md#cs-113926-002
[cs-113926-004]: vues/references-astronautique.md#cs-113926-004
[cs-17994-011]: vues/references-astronautique.md#cs-17994-011
[cs-40031-034]: vues/references-astronautique.md#cs-40031-034
[cs-40031-036]: vues/references-astronautique.md#cs-40031-036
[cs-40134-046]: vues/references-astronautique.md#cs-40134-046
[cs-40134-049]: vues/references-astronautique.md#cs-40134-049
[epiderme.couleur]: vues/parametres-paroi.md#epiderme.couleur
[epiderme.emissivite]: vues/parametres-paroi.md#epiderme.emissivite
[epiderme.epaisseur]: vues/parametres-paroi.md#epiderme.epaisseur
[epiderme.materiau]: vues/parametres-paroi.md#epiderme.materiau
[epiderme.relief]: vues/parametres-paroi.md#epiderme.relief
[epiderme.temperature]: vues/parametres-paroi.md#epiderme.temperature
[evacuation_chaleur.vitesse_eau]: vues/parametres-energie.md#evacuation_chaleur.vitesse_eau
[fs-1010703-007]: vues/references-futura-2007.md#fs-1010703-007
[fs-1798790-026]: vues/references-futura-2008.md#fs-1798790-026
[fs-1802574-006]: vues/references-futura-2008.md#fs-1802574-006
[fs-303691-035]: vues/references-futura-2005.md#fs-303691-035
[fs-304115-020]: vues/references-futura-2005.md#fs-304115-020
[fs-309411-002]: vues/references-futura-2005.md#fs-309411-002
[fs-309954-004]: vues/references-futura-2005.md#fs-309954-004
[fs-309954-016]: vues/references-futura-2005.md#fs-309954-016
[fs-318433-002]: vues/references-futura-2005.md#fs-318433-002
[fs-318433-013]: vues/references-futura-2005.md#fs-318433-013
[fs-318604-002]: vues/references-futura-2005.md#fs-318604-002
[fs-3737252-013]: vues/references-futura-2011.md#fs-3737252-013
[fs-3737252-014]: vues/references-futura-2011.md#fs-3737252-014
[fs-3737252-079]: vues/references-futura-2011.md#fs-3737252-079
[fs-3737252-082]: vues/references-futura-2011.md#fs-3737252-082
[fs-3737252-099]: vues/references-futura-2011.md#fs-3737252-099
[fs-3737252-103]: vues/references-futura-2011.md#fs-3737252-103
[fs-3737342-020]: vues/references-futura-2011.md#fs-3737342-020
[fs-3737342-023]: vues/references-futura-2011.md#fs-3737342-023
[fs-3934122-001]: vues/references-futura-2012.md#fs-3934122-001
[fs-3934122-041]: vues/references-futura-2012.md#fs-3934122-041
[fs-4092739-011]: vues/references-futura-2012.md#fs-4092739-011
[fs-4092739-012]: vues/references-futura-2012.md#fs-4092739-012
[fs-4097070-044]: vues/references-futura-2012.md#fs-4097070-044
[fs-4097070-045]: vues/references-futura-2012.md#fs-4097070-045
[fs-4097070-047]: vues/references-futura-2012.md#fs-4097070-047
[fs-4536149-024]: vues/references-futura-2013.md#fs-4536149-024
[fs-4537064-046]: vues/references-futura-2013.md#fs-4537064-046
[fs-4537064-054]: vues/references-futura-2013.md#fs-4537064-054
[fs-4537064-055]: vues/references-futura-2013.md#fs-4537064-055
[fs-4537064-057]: vues/references-futura-2013.md#fs-4537064-057
[fs-4595042-042]: vues/references-futura-2013.md#fs-4595042-042
[fs-4595042-043]: vues/references-futura-2013.md#fs-4595042-043
[fs-4595042-057]: vues/references-futura-2013.md#fs-4595042-057
[fs-4595086-008]: vues/references-futura-2013.md#fs-4595086-008
[fs-4598027-004]: vues/references-futura-2013.md#fs-4598027-004
[fs-4598027-006]: vues/references-futura-2013.md#fs-4598027-006
[fs-4598027-007]: vues/references-futura-2013.md#fs-4598027-007
[fs-4598027-008]: vues/references-futura-2013.md#fs-4598027-008
[fs-4598027-011]: vues/references-futura-2013.md#fs-4598027-011
[fs-4598027-012]: vues/references-futura-2013.md#fs-4598027-012
[fs-4598135-016]: vues/references-futura-2013.md#fs-4598135-016
[fs-4598135-017]: vues/references-futura-2013.md#fs-4598135-017
[fs-4598135-018]: vues/references-futura-2013.md#fs-4598135-018
[fs-4598135-019]: vues/references-futura-2013.md#fs-4598135-019
[fs-4598135-020]: vues/references-futura-2013.md#fs-4598135-020
[fs-4598135-021]: vues/references-futura-2013.md#fs-4598135-021
[fs-4598135-022]: vues/references-futura-2013.md#fs-4598135-022
[fs-4598135-023]: vues/references-futura-2013.md#fs-4598135-023
[fs-4598135-024]: vues/references-futura-2013.md#fs-4598135-024
[fs-4598135-026]: vues/references-futura-2013.md#fs-4598135-026
[fs-4598135-027]: vues/references-futura-2013.md#fs-4598135-027
[fs-4598135-030]: vues/references-futura-2013.md#fs-4598135-030
[fs-4598135-032]: vues/references-futura-2013.md#fs-4598135-032
[fs-4598135-033]: vues/references-futura-2013.md#fs-4598135-033
[fs-4598135-036]: vues/references-futura-2013.md#fs-4598135-036
[fs-4598135-037]: vues/references-futura-2013.md#fs-4598135-037
[fs-4598135-038]: vues/references-futura-2013.md#fs-4598135-038
[fs-4598135-039]: vues/references-futura-2013.md#fs-4598135-039
[fs-4598135-040]: vues/references-futura-2013.md#fs-4598135-040
[fs-4598135-041]: vues/references-futura-2013.md#fs-4598135-041
[fs-4598135-049]: vues/references-futura-2013.md#fs-4598135-049
[fs-4598135-050]: vues/references-futura-2013.md#fs-4598135-050
[fs-4598135-051]: vues/references-futura-2013.md#fs-4598135-051
[fs-4598135-052]: vues/references-futura-2013.md#fs-4598135-052
[fs-4598135-053]: vues/references-futura-2013.md#fs-4598135-053
[fs-4598135-097]: vues/references-futura-2013.md#fs-4598135-097
[geometrie-c11]: vues/contradictions-geometrie.md#geometrie-c11
[geometrie-q03]: vues/questions.md#geometrie-q03
[geometrie-q04]: vues/questions.md#geometrie-q04
[interparoi.largeur]: vues/parametres-paroi.md#interparoi.largeur
[interparoi.pression]: vues/parametres-paroi.md#interparoi.pression
[interparoi.temperature]: vues/parametres-paroi.md#interparoi.temperature
[ocean.profondeur]: vues/parametres-sol.md#ocean.profondeur
[paroi-c01]: vues/contradictions-paroi.md#paroi-c01
[paroi-c02]: vues/contradictions-paroi.md#paroi-c02
[paroi-c03]: vues/contradictions-paroi.md#paroi-c03
[paroi-c04]: vues/contradictions-paroi.md#paroi-c04
[paroi-c05]: vues/contradictions-paroi.md#paroi-c05
[paroi-c06]: vues/contradictions-paroi.md#paroi-c06
[paroi-c08]: vues/contradictions-paroi.md#paroi-c08
[paroi-c10]: vues/contradictions-paroi.md#paroi-c10
[paroi-c12]: vues/contradictions-paroi.md#paroi-c12
[paroi-c18]: vues/contradictions-paroi.md#paroi-c18
[paroi-c19]: vues/contradictions-paroi.md#paroi-c19
[paroi-l01]: vues/lacunes.md#paroi-l01
[paroi-l02]: vues/lacunes.md#paroi-l02
[paroi-l03]: vues/lacunes.md#paroi-l03
[paroi-l04]: vues/lacunes.md#paroi-l04
[paroi-l05]: vues/lacunes.md#paroi-l05
[paroi-l06]: vues/lacunes.md#paroi-l06
[paroi-l07]: vues/lacunes.md#paroi-l07
[paroi-q01]: vues/questions.md#paroi-q01
[paroi-q02]: vues/questions.md#paroi-q02
[paroi-q03]: vues/questions.md#paroi-q03
[paroi-q04]: vues/questions.md#paroi-q04
[paroi-q05]: vues/questions.md#paroi-q05
[paroi-q06]: vues/questions.md#paroi-q06
[paroi-q07]: vues/questions.md#paroi-q07
[paroi-q09]: vues/questions.md#paroi-q09
[paroi.densite]: vues/parametres-paroi.md#paroi.densite
[paroi.hublots]: vues/parametres-paroi.md#paroi.hublots
[paroi.masse_surfacique]: vues/parametres-paroi.md#paroi.masse_surfacique
[paroi.nombre_cellules]: vues/parametres-paroi.md#paroi.nombre_cellules
[paroi.nombre_parois]: vues/parametres-paroi.md#paroi.nombre_parois
[paroi.principe_structure]: vues/parametres-paroi.md#paroi.principe_structure
[paroi_axiale.definition]: vues/parametres-paroi.md#paroi_axiale.definition
[paroi_axiale.epaisseur]: vues/parametres-paroi.md#paroi_axiale.epaisseur
[paroi_axiale.rayon_cote_air]: vues/parametres-paroi.md#paroi_axiale.rayon_cote_air
[paroi_perimetrique.coefficient_securite]: vues/parametres-paroi.md#paroi_perimetrique.coefficient_securite
[paroi_perimetrique.contrainte]: vues/parametres-paroi.md#paroi_perimetrique.contrainte
[paroi_perimetrique.contrainte_air]: vues/parametres-paroi.md#paroi_perimetrique.contrainte_air
[paroi_perimetrique.coupe_dessin]: vues/parametres-paroi.md#paroi_perimetrique.coupe_dessin
[paroi_perimetrique.disposition]: vues/parametres-paroi.md#paroi_perimetrique.disposition
[paroi_perimetrique.epaisseur]: vues/parametres-paroi.md#paroi_perimetrique.epaisseur
[paroi_perimetrique.epaisseur_bande_radiale]: vues/parametres-paroi.md#paroi_perimetrique.epaisseur_bande_radiale
[paroi_perimetrique.epaisseur_rangs]: vues/parametres-paroi.md#paroi_perimetrique.epaisseur_rangs
[paroi_perimetrique.motif]: vues/parametres-paroi.md#paroi_perimetrique.motif
[paroi_perimetrique.nombre_rangs]: vues/parametres-paroi.md#paroi_perimetrique.nombre_rangs
[paroi_perimetrique.rayon_interieur]: vues/parametres-paroi.md#paroi_perimetrique.rayon_interieur
[paroi_perimetrique.role]: vues/parametres-paroi.md#paroi_perimetrique.role
[paroi_radiale.contrainte]: vues/parametres-paroi.md#paroi_radiale.contrainte
[paroi_radiale.disposition]: vues/parametres-paroi.md#paroi_radiale.disposition
[paroi_radiale.epaisseur_totale]: vues/parametres-paroi.md#paroi_radiale.epaisseur_totale
[paroi_radiale.epaisseur_unitaire]: vues/parametres-paroi.md#paroi_radiale.epaisseur_unitaire
[paroi_radiale.hauteur]: vues/parametres-paroi.md#paroi_radiale.hauteur
[paroi_radiale.longueur_developpee]: vues/parametres-paroi.md#paroi_radiale.longueur_developpee
[paroi_radiale.nombre_rangs]: vues/parametres-paroi.md#paroi_radiale.nombre_rangs
[paroi_radiale.profil]: vues/parametres-paroi.md#paroi_radiale.profil
[paroi_radiale.rayon_arrondi_externe]: vues/parametres-paroi.md#paroi_radiale.rayon_arrondi_externe
[paroi_radiale.rayon_arrondi_interne]: vues/parametres-paroi.md#paroi_radiale.rayon_arrondi_interne
[paroi_radiale.role]: vues/parametres-paroi.md#paroi_radiale.role
[paroi_radiale.surface]: vues/parametres-paroi.md#paroi_radiale.surface
[paroi_radiale.surface_tracee]: vues/parametres-paroi.md#paroi_radiale.surface_tracee
[paroi_radiale.temperature_min]: vues/parametres-paroi.md#paroi_radiale.temperature_min
[passerelle.disposition]: vues/parametres-energie.md#passerelle.disposition
[passerelle.espacement]: vues/parametres-energie.md#passerelle.espacement
[passerelle.hauteur]: vues/parametres-energie.md#passerelle.hauteur
[passerelle.materiau]: vues/parametres-energie.md#passerelle.materiau
[passerelle.pesanteur]: vues/parametres-energie.md#passerelle.pesanteur
[pdf-t43183187-01-190]: vues/references-pdf.md#pdf-t43183187-01-190
[pdf-t43183187-01-193]: vues/references-pdf.md#pdf-t43183187-01-193
[pdf-t43183187-01-207]: vues/references-pdf.md#pdf-t43183187-01-207
[peigne.cavaliers_par_toron]: vues/parametres-paroi.md#peigne.cavaliers_par_toron
[peigne.definition]: vues/parametres-paroi.md#peigne.definition
[peigne.epaisseur]: vues/parametres-paroi.md#peigne.epaisseur
[peigne.espacement_perimetrique]: vues/parametres-paroi.md#peigne.espacement_perimetrique
[peigne.espacement_radial]: vues/parametres-paroi.md#peigne.espacement_radial
[peigne.hauteur_perimetrique]: vues/parametres-paroi.md#peigne.hauteur_perimetrique
[peigne.hauteur_radiale]: vues/parametres-paroi.md#peigne.hauteur_radiale
[peigne.nombre_perimetrique]: vues/parametres-paroi.md#peigne.nombre_perimetrique
[peigne.nombre_radial]: vues/parametres-paroi.md#peigne.nombre_radial
[sas.moyeu]: vues/parametres-paroi.md#sas.moyeu
[sas.toron]: vues/parametres-paroi.md#sas.toron
[sn-arche-interstellaire-article-290]: vues/references-pages.md#sn-arche-interstellaire-article-290
[sn-arche-interstellaire-article-291]: vues/references-pages.md#sn-arche-interstellaire-article-291
[sn-arche-interstellaire-article-292]: vues/references-pages.md#sn-arche-interstellaire-article-292
[sn-arche-interstellaire-article-293]: vues/references-pages.md#sn-arche-interstellaire-article-293
[sn-arche-interstellaire-article-294]: vues/references-pages.md#sn-arche-interstellaire-article-294
[sn-arche-interstellaire-article-302]: vues/references-pages.md#sn-arche-interstellaire-article-302
[sn-arche-interstellaire-article-303]: vues/references-pages.md#sn-arche-interstellaire-article-303
[sn-arche-interstellaire-article-304]: vues/references-pages.md#sn-arche-interstellaire-article-304
[sp-1063-101]: vues/references-strangepaths.md#sp-1063-101
[sp-1063-102]: vues/references-strangepaths.md#sp-1063-102
[sp-1063-103]: vues/references-strangepaths.md#sp-1063-103
[sp-1153-014]: vues/references-strangepaths.md#sp-1153-014
[sp-1247-016]: vues/references-strangepaths.md#sp-1247-016
[sp-1247-017]: vues/references-strangepaths.md#sp-1247-017
[sp-1247-023]: vues/references-strangepaths.md#sp-1247-023
[sp-1316-003]: vues/references-strangepaths.md#sp-1316-003
[sp-1316-004]: vues/references-strangepaths.md#sp-1316-004
[sp-1316-006]: vues/references-strangepaths.md#sp-1316-006
[sp-1316-007]: vues/references-strangepaths.md#sp-1316-007
[sp-1316-019]: vues/references-strangepaths.md#sp-1316-019
[sp-1316-020]: vues/references-strangepaths.md#sp-1316-020
[sp-1316-022]: vues/references-strangepaths.md#sp-1316-022
[sp-1316-024]: vues/references-strangepaths.md#sp-1316-024
[sp-1316-032]: vues/references-strangepaths.md#sp-1316-032
[sp-1316-034]: vues/references-strangepaths.md#sp-1316-034
[sp-1316-036]: vues/references-strangepaths.md#sp-1316-036
[sp-1316-039]: vues/references-strangepaths.md#sp-1316-039
[sp-1316-043]: vues/references-strangepaths.md#sp-1316-043
[sp-1316-045]: vues/references-strangepaths.md#sp-1316-045
[sp-1316-047]: vues/references-strangepaths.md#sp-1316-047
[sp-1316-051]: vues/references-strangepaths.md#sp-1316-051
[sp-1316-054]: vues/references-strangepaths.md#sp-1316-054
[sp-1316-057]: vues/references-strangepaths.md#sp-1316-057
[sp-1316-058]: vues/references-strangepaths.md#sp-1316-058
[sp-1316-065]: vues/references-strangepaths.md#sp-1316-065
[sp-1316-079]: vues/references-strangepaths.md#sp-1316-079
[sp-1316-080]: vues/references-strangepaths.md#sp-1316-080
[sp-1316-082]: vues/references-strangepaths.md#sp-1316-082
[sp-290-017]: vues/references-strangepaths.md#sp-290-017
[sp-290-018]: vues/references-strangepaths.md#sp-290-018
[sp-292-013]: vues/references-strangepaths.md#sp-292-013
[sp-292-015]: vues/references-strangepaths.md#sp-292-015
[sp-292-016]: vues/references-strangepaths.md#sp-292-016
[sp-292-018]: vues/references-strangepaths.md#sp-292-018
[sp-292-020]: vues/references-strangepaths.md#sp-292-020
[sp-292-021]: vues/references-strangepaths.md#sp-292-021
[sp-292-022]: vues/references-strangepaths.md#sp-292-022
[sp-292-032]: vues/references-strangepaths.md#sp-292-032
[sp-292-033]: vues/references-strangepaths.md#sp-292-033
[sp-292-036]: vues/references-strangepaths.md#sp-292-036
[sp-292-037]: vues/references-strangepaths.md#sp-292-037
[sp-292-053]: vues/references-strangepaths.md#sp-292-053
[sp-292-054]: vues/references-strangepaths.md#sp-292-054
[sp-292-059]: vues/references-strangepaths.md#sp-292-059
[sp-292-067]: vues/references-strangepaths.md#sp-292-067
[sp-292-075]: vues/references-strangepaths.md#sp-292-075
[sp-690-006]: vues/references-strangepaths.md#sp-690-006
[sp-article-fr-312]: vues/references-pages.md#sp-article-fr-312
[sp-article-fr-313]: vues/references-pages.md#sp-article-fr-313
[sp-ce55404-006]: vues/references-strangepaths.md#sp-ce55404-006
[sp-ce56931-014]: vues/references-strangepaths.md#sp-ce56931-014
[sp-ce56931-019]: vues/references-strangepaths.md#sp-ce56931-019
[sp-ce56931-029]: vues/references-strangepaths.md#sp-ce56931-029
[structure_carbone.doublage_torons]: vues/parametres-paroi.md#structure_carbone.doublage_torons
[structure_carbone.materiau]: vues/parametres-paroi.md#structure_carbone.materiau
[t10503624-023]: vues/references-hfr-2007.md#t10503624-023
[t10503624-024]: vues/references-hfr-2007.md#t10503624-024
[t10503624-070]: vues/references-hfr-2007.md#t10503624-070
[t10503624-072]: vues/references-hfr-2007.md#t10503624-072
[t11996177-003]: vues/references-hfr-2007.md#t11996177-003
[t11996177-004]: vues/references-hfr-2007.md#t11996177-004
[t11996177-025]: vues/references-hfr-2007.md#t11996177-025
[t11996177-026]: vues/references-hfr-2007.md#t11996177-026
[t12062745-011]: vues/references-hfr-2007.md#t12062745-011
[t12062745-013]: vues/references-hfr-2007.md#t12062745-013
[t12062745-014]: vues/references-hfr-2007.md#t12062745-014
[t14212064-005]: vues/references-hfr-2008.md#t14212064-005
[t14640506-013]: vues/references-hfr-2008.md#t14640506-013
[t16839090-004]: vues/references-hfr-2008.md#t16839090-004
[t16918106-037]: vues/references-hfr-2008.md#t16918106-037
[t16918106-042]: vues/references-hfr-2008.md#t16918106-042
[t16919731-001]: vues/references-hfr-2008.md#t16919731-001
[t16920902-027]: vues/references-hfr-2008.md#t16920902-027
[t16920902-028]: vues/references-hfr-2008.md#t16920902-028
[t16920902-029]: vues/references-hfr-2008.md#t16920902-029
[t16920902-030]: vues/references-hfr-2008.md#t16920902-030
[t17090031-001]: vues/references-hfr-2008.md#t17090031-001
[t17421340-013]: vues/references-hfr-2009.md#t17421340-013
[t17527282-038]: vues/references-hfr-2009.md#t17527282-038
[t17527282-039]: vues/references-hfr-2009.md#t17527282-039
[t17860802-026]: vues/references-hfr-2009.md#t17860802-026
[t17860802-027]: vues/references-hfr-2009.md#t17860802-027
[t22428496-002]: vues/references-hfr-2010.md#t22428496-002
[t22428496-003]: vues/references-hfr-2010.md#t22428496-003
[t22428496-004]: vues/references-hfr-2010.md#t22428496-004
[t23849272-006]: vues/references-hfr-2010.md#t23849272-006
[t23849272-012]: vues/references-hfr-2010.md#t23849272-012
[t23849272-014]: vues/references-hfr-2010.md#t23849272-014
[t23849272-015]: vues/references-hfr-2010.md#t23849272-015
[t23853044-001]: vues/references-hfr-2010.md#t23853044-001
[t27342949-026]: vues/references-hfr-2011.md#t27342949-026
[t30748051-026]: vues/references-hfr-2012.md#t30748051-026
[t30748051-028]: vues/references-hfr-2012.md#t30748051-028
[t30748051-041]: vues/references-hfr-2012.md#t30748051-041
[t32528633-002]: vues/references-hfr-2012.md#t32528633-002
[t32528633-004]: vues/references-hfr-2012.md#t32528633-004
[t32528633-024]: vues/references-hfr-2012.md#t32528633-024
[t32529419-003]: vues/references-hfr-2012.md#t32529419-003
[t32529419-006]: vues/references-hfr-2012.md#t32529419-006
[t32529419-007]: vues/references-hfr-2012.md#t32529419-007
[t32529885-001]: vues/references-hfr-2012.md#t32529885-001
[t32529899-002]: vues/references-hfr-2012.md#t32529899-002
[t32529899-003]: vues/references-hfr-2012.md#t32529899-003
[t32529899-004]: vues/references-hfr-2012.md#t32529899-004
[t32529899-005]: vues/references-hfr-2012.md#t32529899-005
[t32529899-006]: vues/references-hfr-2012.md#t32529899-006
[t32530252-001]: vues/references-hfr-2012.md#t32530252-001
[t32530252-002]: vues/references-hfr-2012.md#t32530252-002
[t33436839-009]: vues/references-hfr-2013.md#t33436839-009
[t33436839-010]: vues/references-hfr-2013.md#t33436839-010
[t33436839-031]: vues/references-hfr-2013.md#t33436839-031
[t33454126-033]: vues/references-hfr-2013.md#t33454126-033
[t33552392-001]: vues/references-hfr-2013.md#t33552392-001
[t33552392-004]: vues/references-hfr-2013.md#t33552392-004
[t34629892-004]: vues/references-hfr-2013.md#t34629892-004
[t34629892-005]: vues/references-hfr-2013.md#t34629892-005
[t34629892-007]: vues/references-hfr-2013.md#t34629892-007
[t34646183-001]: vues/references-hfr-2013.md#t34646183-001
[t34648951-001]: vues/references-hfr-2013.md#t34648951-001
[t34648951-002]: vues/references-hfr-2013.md#t34648951-002
[t34648951-007]: vues/references-hfr-2013.md#t34648951-007
[t34648951-009]: vues/references-hfr-2013.md#t34648951-009
[t34648951-014]: vues/references-hfr-2013.md#t34648951-014
[t40103934-011]: vues/references-hfr-2014.md#t40103934-011
[t41618608-003]: vues/references-hfr-2015.md#t41618608-003
[t41618608-010]: vues/references-hfr-2015.md#t41618608-010
[t41618608-016]: vues/references-hfr-2015.md#t41618608-016
[t41631265-019]: vues/references-hfr-2015.md#t41631265-019
[t42070447-008]: vues/references-hfr-2015.md#t42070447-008
[t42071033-009]: vues/references-hfr-2015.md#t42071033-009
[t42071033-017]: vues/references-hfr-2015.md#t42071033-017
[t43299857-022]: vues/references-hfr-2015.md#t43299857-022
[t44688822-001]: vues/references-hfr-2016.md#t44688822-001
[t44688822-003]: vues/references-hfr-2016.md#t44688822-003
[t44688822-004]: vues/references-hfr-2016.md#t44688822-004
[t44688822-006]: vues/references-hfr-2016.md#t44688822-006
[t44688822-008]: vues/references-hfr-2016.md#t44688822-008
[t44688822-012]: vues/references-hfr-2016.md#t44688822-012
[t44688822-016]: vues/references-hfr-2016.md#t44688822-016
[t44688822-017]: vues/references-hfr-2016.md#t44688822-017
[t44691368-003]: vues/references-hfr-2016.md#t44691368-003
[t44691368-004]: vues/references-hfr-2016.md#t44691368-004
[t44691368-007]: vues/references-hfr-2016.md#t44691368-007
[t44691368-008]: vues/references-hfr-2016.md#t44691368-008
[t47933709-010]: vues/references-hfr-2016.md#t47933709-010
[t47933709-011]: vues/references-hfr-2016.md#t47933709-011
[t50362998-004]: vues/references-hfr-2017.md#t50362998-004
[t50362998-005]: vues/references-hfr-2017.md#t50362998-005
[t50363041-014]: vues/references-hfr-2017.md#t50363041-014
[t50363041-015]: vues/references-hfr-2017.md#t50363041-015
[t50363041-017]: vues/references-hfr-2017.md#t50363041-017
[t50363106-001]: vues/references-hfr-2017.md#t50363106-001
[t50363106-002]: vues/references-hfr-2017.md#t50363106-002
[t53454518-011]: vues/references-hfr-2018.md#t53454518-011
[t53468077-003]: vues/references-hfr-2018.md#t53468077-003
[t53468077-005]: vues/references-hfr-2018.md#t53468077-005
[t55774363-003]: vues/references-hfr-2019.md#t55774363-003
[t55774363-010]: vues/references-hfr-2019.md#t55774363-010
[t57292985-002]: vues/references-hfr-2019.md#t57292985-002
[t58053251-078]: vues/references-hfr-2019.md#t58053251-078
[t58053251-079]: vues/references-hfr-2019.md#t58053251-079
[t58358962-005]: vues/references-hfr-2019.md#t58358962-005
[t58487733-012]: vues/references-hfr-2020.md#t58487733-012
[t58487733-013]: vues/references-hfr-2020.md#t58487733-013
[t58557802-001]: vues/references-hfr-2020.md#t58557802-001
[t63140159-006]: vues/references-hfr-2021.md#t63140159-006
[t63140159-007]: vues/references-hfr-2021.md#t63140159-007
[t66225992-002]: vues/references-hfr-2022.md#t66225992-002
[t66225992-005]: vues/references-hfr-2022.md#t66225992-005
[t69540632-008]: vues/references-hfr-2023.md#t69540632-008
[t69818521-001]: vues/references-hfr-2023.md#t69818521-001
[t69818521-002]: vues/references-hfr-2023.md#t69818521-002
[t70023496-014]: vues/references-hfr-2024.md#t70023496-014
[t75542539-002]: vues/references-hfr-2026.md#t75542539-002
[t75542539-003]: vues/references-hfr-2026.md#t75542539-003
[t75542539-004]: vues/references-hfr-2026.md#t75542539-004
[t75582952-001]: vues/references-hfr-2026.md#t75582952-001
[t75582952-002]: vues/references-hfr-2026.md#t75582952-002
[t75582952-004]: vues/references-hfr-2026.md#t75582952-004
[t7640805-022]: vues/references-hfr-2006.md#t7640805-022
[t7640805-089]: vues/references-hfr-2006.md#t7640805-089
[t7642479-029]: vues/references-hfr-2006.md#t7642479-029
[t7645098-009]: vues/references-hfr-2006.md#t7645098-009
[t7764496-009]: vues/references-hfr-2006.md#t7764496-009
[t7768935-009]: vues/references-hfr-2006.md#t7768935-009
[t7768935-010]: vues/references-hfr-2006.md#t7768935-010
[t7798987-025]: vues/references-hfr-2006.md#t7798987-025
[t7798987-033]: vues/references-hfr-2006.md#t7798987-033
[t8412622-001]: vues/references-hfr-2006.md#t8412622-001
[t8465833-002]: vues/references-hfr-2006.md#t8465833-002
[t8465833-004]: vues/references-hfr-2006.md#t8465833-004
[t8465833-009]: vues/references-hfr-2006.md#t8465833-009
[t8538514-029]: vues/references-hfr-2006.md#t8538514-029
[t8538514-036]: vues/references-hfr-2006.md#t8538514-036
[t8558338-005]: vues/references-hfr-2006.md#t8558338-005
[t8719593-011]: vues/references-hfr-2006.md#t8719593-011
[t9995611-001]: vues/references-hfr-2006.md#t9995611-001
[t9995611-002]: vues/references-hfr-2006.md#t9995611-002
[toron.aspect]: vues/parametres-paroi.md#toron.aspect
[toron.assemblage]: vues/parametres-paroi.md#toron.assemblage
[toron.cloisonnement]: vues/parametres-paroi.md#toron.cloisonnement
[toron.croissance]: vues/parametres-paroi.md#toron.croissance
[toron.definition]: vues/parametres-paroi.md#toron.definition
[toron.diametre]: vues/parametres-paroi.md#toron.diametre
[toron.diametre_canal]: vues/parametres-paroi.md#toron.diametre_canal
[toron.diametre_fibre]: vues/parametres-paroi.md#toron.diametre_fibre
[toron.eclairage]: vues/parametres-paroi.md#toron.eclairage
[toron.epaisseur_bois]: vues/parametres-paroi.md#toron.epaisseur_bois
[toron.faune]: vues/parametres-paroi.md#toron.faune
[toron.longueur_cumulee]: vues/parametres-paroi.md#toron.longueur_cumulee
[toron.nombre_boucles]: vues/parametres-paroi.md#toron.nombre_boucles
[toron.nombre_fibres]: vues/parametres-paroi.md#toron.nombre_fibres
[toron.nombre_petits_canaux]: vues/parametres-paroi.md#toron.nombre_petits_canaux
[toron.pression_max]: vues/parametres-paroi.md#toron.pression_max
[toron.resistance_traction]: vues/parametres-paroi.md#toron.resistance_traction
[toron.sels_nutritifs]: vues/parametres-paroi.md#toron.sels_nutritifs
[toron.torons_par_rang]: vues/parametres-paroi.md#toron.torons_par_rang
