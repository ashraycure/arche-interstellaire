# 05 — Carte du monde intérieur

## En bref

Le sol de l'arche se déroule en un rectangle de 31,4 km sur 10 km [S [corps.circonference], [corps.longueur]]. L'auteur l'a dessiné comme une carte, avec un nord, un sud et des longitudes [S [t58487733-092], [t33454126-079]]. Trois reliefs parallèles à l'axe le partagent en trois compartiments : chaud et humide, tempéré et froid, chaud et sec [S [compartiment_climatique.nombre], [relief.nombre]].

Un seul fleuve, l'Euphrate, les traverse. Il naît dans un grand lac au milieu de la forêt tropicale, coule vers l'est sur environ 31 km et finit dans un petit lac de la zone méditerranéenne, sans jamais rejoindre l'océan [E [reseau_fluvial.longueur]] [D [reseau_fluvial.sens]] [S [sn-sol-de-l-arche-164]]. La ville, Kaluga, occupe un hexagone flottant qui se déplace, comme vingt et un autres îlots [S [ville.nombre], [ville.nom], [plateforme.ilots_mobiles_nombre]].

La carte de référence est celle de janvier 2020 ([`t58487733-03.png`](../../sources/hfr/medias/t58487733-03.png) avec les légendes, [`t58487733-07.png`](../../sources/hfr/medias/t58487733-07.png) sans). Son dessin ne se referme pas tout à fait sur le tour du cylindre. Le projet en reprend les terres, les eaux et les milieux sur un pavage qui se referme, de 42 colonnes d'hexagones [E [plateforme.colonnes]]. Ce document donne les positions de cette carte du projet ; celles de l'auteur, quand elles diffèrent, sont rappelées dans l'[historique](#positions-mesurées-sur-la-carte-de-lauteur). Les objets eux-mêmes sont décrits dans [Sol et océan](04-sol-et-ocean.md), les milieux naturels dans [Climat et vivant](07-climat-et-vivant.md).

## Lire la carte

### Orientation

Le nord et le sud sont les deux bouts du cylindre ; l'ouest et l'est font le tour [S [fs-5744623-028]]. La carte est coupée à 60° ouest : ses bords gauche et droit se touchent en réalité [S [t53444368-038]]. L'auteur gradue les longitudes tous les 30°, mais pas la direction nord-sud. Le projet y ajoute donc une distance à l'équateur, la ligne qui coupe le cylindre en son milieu [E [sol.repere]].

L'auteur ne dit pas de quel côté du vaisseau se trouve le sud. En recoupant sa vue de trois quarts et la carte, on trouve que le sud est du côté de la corolle, à l'arrière, et le nord du côté de la proue [D [sol.orientation_nord_sud]]. L'une de ses nouvelles place de même le « sixième sud » vers la corolle [S [t30532391-053]]. Le même recoupement montre que le sol avance vers l'est, comme sur Terre [D [corps.sens_rotation]]. La rotation vers l'est se lit directement sur sa section : elle ne dépend pas du bout d'où l'on regarde. Le côté du sud, lui, suppose que l'arrière est à gauche sur sa vue de trois quarts, comme sur ses plans de profil. Si c'était faux, la carte resterait la même, mais le nord serait du côté de la corolle ([sol-q01]). En attendant, le projet place le sud côté corolle [E [sol-q08]].

![Carte du sol déroulée](schemas/carte.svg)

*Schéma du projet, tracé depuis les paramètres. Le nord est en haut ; les bords gauche et droit se touchent. Dans l'ordre des numéros : le lac émissaire ; l'Euphrate, en tirets sous les reliefs ; Kaluga, la ville ; le lac exutoire ; la tente froide, en pointillé ; les trois reliefs et leurs voiles. C'est la carte du projet, sur son pavage refermé, et non le dessin de l'auteur [E [plateforme.colonnes]].*

![Légende des couleurs de la carte](schemas/legende_biomes.svg)

*Schéma du projet, tracé depuis les paramètres. Les couleurs de la carte : milieux naturels, eaux et îlots.*

### Conversion

Un degré de longitude vaut 87,3 m [D [sol.degre_longitude]]. Dans les fichiers de données, une position est un couple : longitude en degrés, positive vers l'est ; distance à l'équateur en mètres, positive vers le nord [E [sol.repere]]. Pour une image de 31,4 km de large dont le bord gauche est à 60° ouest :

```
x = (longitude + 60) × 87,3 m     (ajouter ou retrancher 31 416 m pour rester sur l'image)
y = 5 000 m − distance à l'équateur
```

Les positions des terres, des lacs et du fleuve sont celles de la carte du projet. Elles sont donc marquées comme extrapolées, même quand l'objet est nommé et dessiné par l'auteur. Celles qui sont mesurées sur sa carte de 2020 sont marquées comme déduites ; elles valent à un degré et cinquante mètres près environ.

### Le piège des noms anglais

Les cartes publiées depuis 2015 ont des légendes en anglais. « Outlet lake » y désigne le lac émissaire, d'où sort le fleuve, et « Inlet lake » le lac exutoire, où il finit [D [sol-c13]]. « Town » est la ville, « velum » un voile, « cold tent » la tente froide et « land form » un relief [S [t58487733-086], [t58487733-080]].

## Les grands ensembles

### Tableau des repères

| Repère | Longitude | Distance à l'équateur | Source |
|---|---|---|---|
| Bouts du sol, pied des parois radiales | tout le tour | ± 5 000 m | [S [corps.longueur]] |
| Bordures nord et sud, larges de 250 m | tout le tour, sauf reliefs | de ± 4 750 à ± 5 000 m | [S [bordure.largeur]] |
| Relief et voile chaud | 0° | crête entre − 3 950 et + 3 970 m | [D [relief.longitudes], [relief.longueur_crete]] |
| Relief et voile de l'est | 120° est | idem | [D [relief.longitudes]] |
| Relief et voile de l'ouest | 120° ouest | idem | [D [relief.longitudes]] |
| Tente froide | de 157° est à 166° ouest | toute la longueur | [E [tente_froide.longitudes]] |
| Lac émissaire | de 7° à 44° est | de − 3 740 à + 3 320 m | [E [reseau_fluvial.lac_emissaire]] |
| Lacs de part et d'autre de la tente | 150° est ; 133° ouest | + 2 493 m ; − 1 246 m | [E [reseau_fluvial.lacs_traverses]] |
| Lacs de la bande méditerranéenne | 99°, 81° et 64° ouest | − 1 246 m | [E [reseau_fluvial.lacs_traverses]] |
| Lac exutoire | 47° ouest | − 1 246 m | [E [reseau_fluvial.lac_exutoire]] |
| Ville | 71° ouest | + 570 m | [D [ville.position]] |

Sur la carte de l'auteur, chaque relief est une double colonne de dents triangulaires, un flanc de chaque côté du voile [S [t58487733-079]]. Contre les parois, sa base fait 1 650 m de large [D [relief.largeur_base]]. Le projet garde ce dessin : chaque flanc occupe une colonne d'hexagones, et la crête, droite, suit leur jonction. Le pied de chaque flanc suit donc le bord des hexagones, à 873 m de la crête aux pointes et à 623 m aux creux [E [relief.largeur_pointes]]. Une pointe fait toujours face à un creux : le relief mesure 1 745 m de pointe à pointe, mais 1 496 m sur toute ligne est-ouest [E [relief.largeur_pointes], [relief.largeur_section]].

Le relief de l'est est tracé à 116° sur les cartes, et non à 120°. L'auteur tenant à la symétrie des trois parties, le projet le place à 120° ; le dessin est décalé d'environ 370 m [E [sol-c12]].

### Trois compartiments

| Compartiment | Longitudes | Ce que montre la carte |
|---|---|---|
| Chaud et humide | de 0° à 120° est [S [compartiment_climatique.chaud_humide]] | lac émissaire à l'ouest, bras d'océan bordé de mangroves au centre-est, savanes au nord-est, forêts au sud-est [S [t58487733-104], [t58487733-101]] |
| Tempéré et froid | de 120° est à 120° ouest [S [compartiment_climatique.tempere]] | forêts tempérées de part et d'autre de la tente froide, océan à mi-hauteur, chenal au sud [S [t53444368-090]] |
| Chaud et sec | de 120° ouest à 0° [S [compartiment_climatique.chaud_sec]] | prairies au nord-ouest, bande méditerranéenne est-ouest avec ses lacs, désert le long du relief de 0° ; beaucoup d'océan [S [t58487733-137], [t53444368-064]] |

La nature et la surface de chaque milieu sont dans [Climat et vivant](07-climat-et-vivant.md).

### Terres et eaux

L'auteur donne 70 % de terres et 30 % d'océan à ciel ouvert [S [sol.part_terres], [ocean.part_surface]]. Le calcul le confirme : 340 hexagones de 60 ha et deux bordures de 250 m couvrent 220 km² sur 314 [D [sn-sol-de-l-arche-005], [sn-sol-de-l-arche-008], [sn-sol-de-l-arche-015]]. L'eau douce occupe environ 3,5 % de sa carte, soit 11 km² [D [reseau_fluvial.part_surface]]. Sur celle du projet, c'est 10,6 km², ou 3,4 % [D [reseau_fluvial.part_surface]]. Sur la carte du projet, l'océan à ciel ouvert n'occupe qu'environ 26 % du sol : elle porte dix îlots de plus et des hexagones un peu plus grands [E [ocean.part_surface_representee]]. En 2023, l'auteur parle d'environ 200 km² de continents [S [t69778497-003]], sans doute un ordre de grandeur de conversation [D [sol-c03]].

Les terres forment des massifs continus au nord et au sud, séparés par des bras d'océan [S [fs-1965083-072]]. Des bandes d'eau plus minces longent aussi les bordures [S [fs-5744623-058]] ; le projet leur donne 180 m de large [E [plateforme.bande_eau]]. Voici les principales étendues d'océan libre, sur la carte du projet [E [ocean.bassins]].

- **Compartiment chaud et humide** : un bassin de 33° à 113° est, entre − 1 660 et + 830 m, fermé à l'ouest [E [ocean.bassins]].
- **Compartiment tempéré, à l'ouest de la tente** : de 127° à 156° est, entre − 3 740 et + 1 250 m [E [ocean.bassins]].
- **Sous la tente froide** : de 161° est à 170° ouest, entre − 830 et + 3 740 m, avec deux champs de glace d'un hexagone [E [ocean.bassins], [ecosysteme.biome_glace]].
- **Compartiment tempéré, à l'est de la tente** : de 164° à 127° ouest, entre − 830 et + 2 080 m [E [ocean.bassins]].
- **Chenal sud du compartiment tempéré** : de 153° est à 127° ouest, entre − 3 740 et − 2 080 m [E [ocean.bassins]].
- **Compartiment chaud et sec** : de 113° à 16° ouest, entre − 3 740 et + 3 740 m. C'est une large étendue dans la moitié est, prolongée vers l'ouest par deux chenaux de part et d'autre de la bande méditerranéenne [E [ocean.bassins]].

### Le pavage

**Ce que l'auteur dessine.** Le sol est pavé d'hexagones, terres et lacs compris [S [t53444368-025]]. Ils ont deux côtés plats, au nord et au sud, et deux sommets, à l'est et à l'ouest [D [plateforme.orientation]]. Les colonnes se suivent tous les 720 m d'ouest en est ; du nord au sud, les hexagones se touchent tous les 831 m [D [plateforme.pas_est_ouest], [plateforme.pas_nord_sud]]. Une colonne est décalée d'un demi-hexagone par rapport à sa voisine [D [plateforme.orientation]].

**Pourquoi cela ne se referme pas.** Avec ce pas, le tour ferait 43,6 colonnes, alors qu'il en faut un nombre entier, et pair à cause du décalage d'une colonne sur deux [D [plateforme.pas_est_ouest]] [E [sol-q03]]. Une carte à plat s'en accommode ; un sol qui fait le tour, non. Le dessin en porte trois traces :

- le relief de l'est est à 116° et non à 120° [D [sol-c12]] ;
- les compartiments n'ont pas le même nombre de colonnes entre leurs reliefs : 12 dans l'humide, 13 dans le tempéré, 12 dans le sec [D [plateforme.pavage_reference]] ;
- les deux moitiés du compartiment sec ne sont pas dans le même alignement : un chenal d'environ 120 m les sépare à 60° ouest, là où la carte est coupée [D [plateforme.pavage_reference]].

**Ce que le projet représente.** Un seul pavage, qui se referme [E [sol-q03]]. Son nombre de colonnes est un multiple de 6 : pair, pour que le tour se referme ; divisible par trois, pour que les trois reliefs tombent de la même façon sur les hexagones [E [plateforme.colonnes]]. Le plus proche du dessin est 42.

| Grandeur | Carte de l'auteur | Carte du projet |
|---|---|---|
| Colonnes sur le tour | 43,6 d'après le pas [D [plateforme.pas_est_ouest]] | 42 [E [plateforme.colonnes]] |
| Pas d'ouest en est | 720 m [D [plateforme.pas_est_ouest]] | 748 m [E [plateforme.pas_est_ouest_represente]] |
| Pas du nord au sud | 831 m [D [plateforme.pas_nord_sud]] | 831 m [E [plateforme.pas_nord_sud_represente]] |
| Largeur d'un hexagone, de sommet à sommet | 960 m [S [plateforme.largeur]] | 997 m [E [plateforme.largeur_representee]] |
| Surface d'un hexagone | 60 ha [S [plateforme.surface]] | 62,2 ha [E [plateforme.surface_representee]] |
| Bande d'eau le long de chaque bordure | environ 160 m [D [t58487733-070], [plateforme.pas_nord_sud]] | 180 m [E [plateforme.bande_eau]] |

Les hexagones du projet sont donc étirés de 3,9 % d'est en ouest. Leurs côtés mesurent 499 m au nord et au sud, 485 m ailleurs [E [plateforme.largeur_representee]]. Chaque compartiment a 14 colonnes : 12 de paysage, et un flanc de relief à chaque bord [E [plateforme.colonnes]]. Du nord au sud, une colonne sur deux compte 11 hexagones, l'autre 10 [E [plateforme.rangees]].

**Ce qui se perd.** Passer d'un dessin à l'autre oblige à retirer ou à recopier quelques colonnes.

- Une colonne de forêt tempérée de feuillus disparaît à l'est de la tente froide : six hexagones de terre et cinq d'océan [E [plateforme.nombre_represente]].
- Dans le compartiment sec, la moitié ouest avance d'une colonne vers l'est, pour que les lacs restent sur leur rangée [E [reseau_fluvial.lacs_traverses]]. La colonne au pied du relief est recopiée de sa voisine, et une colonne disparaît à 60° ouest : le chenal se ferme [E [sol-q03]].
- Le premier lac de la bande méditerranéenne ne touche donc plus le relief de 120° ouest [E [reseau_fluvial.lacs_traverses]].

**Retrouver une case.** Une case s'écrit `CH-03-07` : compartiment (`CH` chaud et humide, `TF` tempéré et froid, `CS` chaud et sec), colonne de 0 à 13 d'ouest en est, rangée à partir de 1 du nord au sud. Les colonnes 0 et 13 sont les flancs des reliefs. Le centre d'une case se calcule ainsi :

![Numéros des cases d'un compartiment](schemas/pavage.svg)

*Schéma du projet, tracé depuis les paramètres. À gauche, le compartiment chaud et humide, avec le numéro de colonne en haut et celui de rangée dans chaque case. À droite, les cotes de la grille du projet [E [plateforme.largeur_representee], [plateforme.pas_est_ouest_represente], [plateforme.pas_nord_sud_represente]]. Les îles du lac et les îlots mobiles ne sont pas dessinés.*

```
longitude = bord ouest du compartiment + (colonne + 1/2) × 8,571°     (bord ouest : 0° pour CH, 120° pour TF, −120° pour CS)
distance à l'équateur = (6 − rangée) × 831 m       colonnes impaires, 11 rangées
distance à l'équateur = (5,5 − rangée) × 831 m     colonnes paires, 10 rangées
```

### La carte case par case

Deux fichiers donnent chaque case, avec sa place, sa nature et son milieu. [`releve-2020.csv`](carte/releve-2020.csv) est le relevé de la carte de l'auteur. [`hexagones.csv`](carte/hexagones.csv) est la carte du projet ; chaque case y renvoie à celle du relevé dont elle tient sa nature. Leur mode d'emploi est dans [`carte/LISEZMOI.md`](carte/LISEZMOI.md), et [`carte/controle.png`](carte/controle.png) montre la carte de l'auteur au-dessus de celle du projet.

| Nature | Carte de l'auteur | Carte du projet |
|---|---|---|
| Terre, îles du lac et champs de glace compris | 245 [D [plateforme.nombre_carte]] | 239 [E [plateforme.nombre_represente]] |
| Flancs des reliefs | 63 [D [plateforme.nombre_carte]] | 63 [E [plateforme.nombre_represente]] |
| Îlots mobiles | 11 [D [plateforme.nombre_carte]] | 21 [E [plateforme.nombre_represente]] |
| Ville | 1 [D [plateforme.nombre_carte]] | 1 [E [plateforme.nombre_represente]] |
| **Hexagones émergés** | **320** [D [plateforme.nombre_carte]] | **324** [E [plateforme.nombre_represente]] |
| Cases de lac | 22 [D [plateforme.nombre_carte]] | 22 [E [plateforme.nombre_represente]] |

Avec les cases de lac, la carte de l'auteur compte 342 hexagones, tout près des 340 qu'il écrit [D [plateforme.nombre_carte]] [S [plateforme.nombre]]. Celle du projet en a 346, parce qu'elle montre les vingt et un îlots du texte ; avec les onze du dessin, elle en aurait 336 [E [plateforme.nombre_represente]].

Une lacune demeure. La carte de détail du compartiment sec montre une file de cinq lacs, et non quatre [S [t58487733-137]] : il y a là une colonne de plus que sur la carte d'ensemble, coupée à cet endroit. Le projet suit la carte d'ensemble [E [sol-l01], [sol-q09]].

## Le circuit de l'eau douce

### De la pluie au lac émissaire

La forêt tropicale humide reçoit l'essentiel des pluies. L'eau ruisselle jusqu'au lac émissaire, la plus grande étendue d'eau douce de l'arche, juste à l'est du voile chaud [S [sn-sol-de-l-arche-156], [t58487733-016]]. C'est une chaîne sinueuse, qui traverse presque toute la longueur du sol du nord au sud et entoure cinq hexagones de forêt [E [reseau_fluvial.lac_emissaire]]. Elle couvre 6,5 km² sur la carte de l'auteur [D [reseau_fluvial.part_surface]] et 6,8 sur celle du projet [E [reseau_fluvial.lac_emissaire_cases]]. Son fond est fait d'hexagones noyés dont on règle la hauteur [S [sn-sol-de-l-arche-157]].

![Le trajet de l'eau douce, de la pluie aux parois](schemas/parcours_euphrate.svg)

*Schéma du projet, tracé depuis les paramètres. Le fleuve est redressé et dessiné à l'échelle de sa longueur, sur le tracé du projet [E [reseau_fluvial.trace]]. Le lac émissaire, les reliefs et la tente ne sont pas à l'échelle. À droite, la fin du circuit, décrite [plus bas](#la-fin-du-circuit).*

Son bassin occupe seize cases, les mêmes que sur la carte de 2020. Cinq hexagones de forêt y flottent, un peu décalés par rapport à la grille. Le contour du lac est le bord extérieur de ces seize cases [E [reseau_fluvial.lac_emissaire_cases], [reseau_fluvial.lac_emissaire_iles]].

| Colonne | Cases du lac | Source |
|---|---|---|
| `CH-01` | rangées 6 et 7 | [E [reseau_fluvial.lac_emissaire_cases]] |
| `CH-02` | rangées 4 à 8 | [E [reseau_fluvial.lac_emissaire_cases]] |
| `CH-03` | rangées 4, 5, 8, 9 et 10 | [E [reseau_fluvial.lac_emissaire_cases]] |
| `CH-04` | rangées 2, 3, 4 et 9 | [E [reseau_fluvial.lac_emissaire_cases]] |

Centres des cinq îles : (14,1 ; + 40), (17 ; − 850), (23,1 ; + 1 110), (23,3 ; − 1 980), (32,5 ; + 1 520) [E [reseau_fluvial.lac_emissaire_iles]].

### L'Euphrate

Le lac alimente le cours d'eau principal, l'Euphrate [S [reseau_fluvial.nom_fleuve], [sn-sol-de-l-arche-158]]. Son débit moyen est de l'ordre de 20 m³/s [S [reseau_fluvial.debit]]. En 2007, l'auteur imaginait quatre fois plus : l'eau tirée de la vapeur des centrales aurait alimenté une ou plusieurs rivières [S [sol-c14], [t11770678-070]]. Sur les cartes, il suit en ligne brisée les bords des hexagones [S [sn-sol-de-l-arche-197], [t58487733-121]]. Il baigne tous les milieux de l'arche, dans cet ordre [S [sn-sol-de-l-arche-162], [t58487733-019], [t58487733-023]].

1. **Tropiques plus secs.** Il quitte le lac à 44° est et court au nord de l'équateur, entre + 1 246 et + 1 662 m, entre la savane inondée et la mangrove [E [reseau_fluvial.trace]].
2. **Forêt tempérée.** Il reparaît à l'est du relief de 120°, à + 2 078 m, et atteint un lac d'un hexagone à 150° est [E [reseau_fluvial.trace], [reseau_fluvial.lacs_traverses]].
3. **Zone froide.** Il descend vers le sud le long du flanc ouest de la tente froide, puis passe dessous entre − 1 246 et − 1 662 m, dans la forêt boréale, à la lisière de la toundra [E [reseau_fluvial.trace]]. Le texte dit seulement qu'il passe « à côté » [S [t58487733-021]].
4. **Milieux semi-arides.** Il traverse un lac à 133° ouest, juste avant le relief de 120° ouest, puis le chapelet de lacs de la bande méditerranéenne [E [reseau_fluvial.lacs_traverses]].
5. **Lac exutoire.** Il finit à 47° ouest [E [reseau_fluvial.lac_exutoire]].

L'Euphrate coule donc vers l'est [D [reseau_fluvial.sens]]. Deux textes de 2008 et 2011 disent « d'Est en Ouest » : la phrase s'accorde avec les cartes si elle décrit le passage des longitudes est aux longitudes ouest [D [sol-c06]].

Des cours d'eau moins importants en partent et y reviennent ; la hauteur des hexagones commande leur remplissage et leur vidange [S [sn-sol-de-l-arche-163]]. Leur tracé n'est pas connu ([sol-l06]). En changeant la façon dont les hexagones sont amarrés, on peut modifier tout le parcours [S [sn-sol-de-l-arche-037]].

Le projet suit la carte de l'auteur, côté par côté, sauf en un endroit. Sous la tente froide, l'auteur fait passer le fleuve au sud de deux hexagones de taïga, au bord même de l'océan. Or c'est la double rive, entre deux plates-formes, qui contient l'eau douce. Le projet le fait donc passer au nord de ces deux hexagones, entre deux terres [E [reseau_fluvial.trace], [sol-q10]].

Voici ce tracé, d'amont en aval. Chaque bout est un couple longitude et distance à l'équateur ; entre les deux, le lit suit les côtés des hexagones. Tous les sommets sont dans [`fleuve.csv`](carte/fleuve.csv).

| Tronçon | De | À | Source |
|---|---|---|---|
| Tropiques | (44,3 ; + 1 246) | (112,9 ; + 2 078) | [E [reseau_fluvial.trace]] |
| Voûte de 120° est | (112,9 ; + 2 078) | (130 ; + 2 078) | [E [reseau_fluvial.trace]] |
| Forêt tempérée, jusqu'au lac | (130 ; + 2 078) | (147,1 ; + 2 078) | [E [reseau_fluvial.trace]] |
| Zone froide, du lac au lac suivant | (152,9 ; + 2 078) | (− 138,6 ; − 1 246) | [E [reseau_fluvial.trace]] |
| Voûte de 120° ouest | (− 127,1 ; − 1 246) | (− 110 ; − 1 246) | [E [reseau_fluvial.trace]] |
| Bande méditerranéenne, par trois lacs | (− 110 ; − 1 246) | (− 52,9 ; − 1 246) | [E [reseau_fluvial.trace]] |

En tout, le fleuve fait 31 km : 23,6 km de lit, 4,5 km à travers cinq lacs et 3 km sous les deux reliefs [E [reseau_fluvial.longueur]].

### Le passage des reliefs

La carte interrompt le fleuve au pied des reliefs et le reprend de l'autre côté, et l'auteur n'explique pas le passage. En attendant sa réponse, le projet fait les choix suivants [E [sol-q07], [sol-q02]].

- **Le fleuve** passe sous une voûte de 60 m de large et 40 m de haut, percée en ligne droite à travers toute la base du relief, sur 1 496 m : à + 2 078 m sous la crête de 120° est, à − 1 246 m sous celle de 120° ouest. Ses deux rives et les cabines y passent aussi, et un rideau transparent y prolonge le voile [E [relief.passages_fleuve]]. L'idée vient d'un récit, où un tunnel transparent traverse la zone froide [S [t30580989-022]].
- **L'océan** communique sous les reliefs, dans l'eau laissée libre sous les plates-formes [E [sol-q02]].
- **La ville et les îlots** restent dans leur compartiment, bien que l'auteur dise la ville capable d'aller d'un bout à l'autre de l'arche [E [sol-q02]].

Sous la tente froide, le fleuve passe simplement sous le bord de la toile [E [climat-q04]].

### Le lit du fleuve

Le fleuve coule dans la rigole tendue entre les boudins de deux hexagones voisins [S [sn-sol-de-l-arche-025]]. Cette rigole sert aussi à l'apport et au drainage de l'eau sur toute la surface [S [t58510205-013]].

| Grandeur | Niveau courant | Niveau maximal | Source |
|---|---|---|---|
| Largeur de l'eau | 9,6 m | 18,3 m | [D [reseau_fluvial.largeur]] |
| Profondeur au milieu | 6,6 m | 11,4 m | [D [reseau_fluvial.profondeur]] |
| Hauteur par rapport à l'océan | − 1,3 m | + 3,5 m | [D [reseau_fluvial.niveau]] |

Ces mesures viennent de la coupe de 2020. Avec 20 m³/s, l'eau avance d'environ 0,6 m/s, l'allure d'une rivière tranquille [D [reseau_fluvial.vitesse]]. On peut descendre les cours d'eau et s'y promener [S [fs-4536149-017]].

### La fin du circuit

Aucune eau douce ne se jette dans l'océan [S [sn-sol-de-l-arche-164]]. Le lac exutoire, dans la zone méditerranéenne, rassemble tout [S [sn-sol-de-l-arche-165]]. Son niveau se règle sur un large intervalle, et c'est lui qui commande le débit du fleuve [S [sn-sol-de-l-arche-028]].

L'eau, douce et chaude, y est filtrée par 6 m de sable [S [reseau_fluvial.filtre_sable]]. Ce sable communique avec l'espace vide entre les deux parois : une partie de l'eau s'y évapore, le reste s'écoule et une pompe à haute pression le renvoie dans les fibres de la coque [S [sn-sol-de-l-arche-166], [sn-sol-de-l-arche-168], [sn-sol-de-l-arche-169]]. La suite du cycle est dans [Énergie et chaleur](11-energie-et-chaleur.md).

## La ville

L'arche n'a qu'une ville, une « cité flottante » [S [ville.nombre]]. Elle s'appelle Kaluga, comme la ville russe où enseigna Tsiolkovski, père de l'astronautique [S [ville.nom]]. C'est avant tout un centre administratif et civique [S [fs-2541886-006]].

**Où elle est.** Elle occupe un hexagone à elle seule et se déplace sur l'océan, « d'un bout à l'autre de l'arche » [S [fs-4556507-017], [fs-4556507-018]]. Toutes les cartes d'ensemble, depuis 2008, la placent vers 71° ouest, à 570 m au nord de l'équateur [D [ville.position]]. Les cartes de détail la mettent vers 40° ouest ; le projet retient la première comme mouillage habituel [E [sol-c05]].

**À quoi elle ressemble.** Presque toute la ville est sous l'eau. Dans son hexagone, le ballast d'air est remplacé par des appartements, avec de vastes baies ouvertes sur l'océan [S [t54418433-015], [fs-4556507-020], [fs-4556507-021]]. L'auteur imagine une dizaine de niveaux sur 20 m de profondeur, dont un seul étage en surface [S [ville.niveaux], [ville.profondeur]]. Un grand amphithéâtre de 20 m de profondeur en occupe le centre ; toute la population peut s'y asseoir [S [population.lieu_rassemblement]].

**Sa taille.** L'auteur écrit « environ 1 km² » en 2016, mais un hexagone en fait 0,6 [D [sol-c10]]. Les logements et la population sont dans [Population et vie à bord](17-population-et-vie-a-bord.md).

En 2013, l'auteur envisageait aussi de former Kaluga de plusieurs hexagones assemblés [S [fs-4598135-062]]. Si la population décuplait, l'arche passerait d'une ville à dix, toujours flottantes, et la campagne adopterait peu à peu la construction sous la surface [S [t54418433-021], [ville.nombre]].

## La campagne

Au plus 10 % des terres sont occupées par l'homme, maisons et terrains attenants compris [S [sol.part_anthropisee], [fs-4556507-004]]. Il n'y a au sol ni route, ni agriculture, ni industrie ; on circule sur de simples sentiers [S [sol.usages_exclus]]. L'auteur y gardait encore quelques vergers et des vignes en 2018 [S [sol-c15], [t54418433-010]]. Même les milieux naturels restent pour l'essentiel ouverts à la randonnée [S [t27432118-009]].

L'auteur veut que la vie en ville et la vie à la campagne soient toutes deux possibles [S [t47930901-002]]. Les habitations sont dispersées, en petits hameaux : des maisons basses avec jardin [S [t27342949-014], [t47930901-014], [t54418433-017]]. Elles sont construites léger, surtout en bois, en fibre de carbone et en plastiques ; a priori ni murs de pierre ou de béton, ni verre, ni acier [S [fs-4556507-010], [fs-4556507-011]]. En 2019, il parle d'une infrastructure « tout carbone », le bois restant un bon matériau [S [t58358962-003], [t58358962-004]]. La charge limitée des plates-formes exclut l'architecture verticale [S [fs-4556507-014]]. De grandes structures creuses, comme un stade enterré, sont en revanche assez faciles à faire [S [sp-c10918-010]]. L'emplacement des hameaux n'est pas donné ([sol-l09]).

Des cabines sur câbles relient ces lieux. La ligne principale suit les deux rives de l'Euphrate [S [transports_internes.trace_principal]]. Le réseau est décrit dans [Population et vie à bord](17-population-et-vie-a-bord.md).

### Un territoire plus grand que sa carte

L'auteur appelle le sol habitable le « plancher des vaches » et y voit le premier niveau de ce qu'un habitant peut parcourir [S [t53525291-023]]. S'y ajoutent les fonds marins, les ballasts, le Moyeu et l'espace [S [sp-article-fr-323]]. Il estime que ces niveaux multiplient par dix environ l'étendue accessible [S [sp-article-fr-335], [t33779529-012]]. L'ensemble est comparable à un département français de taille moyenne [S [sp-article-fr-336]].

## Les îlots mobiles

Vingt et un hexagones, en plus de la ville, sont isolés dans l'océan et se déplacent [S [plateforme.ilots_mobiles_nombre]]. La carte de 2008 les montre tous. Celle de 2020 n'en montre plus que onze ; deux hexagones pâles sous la tente froide, faciles à confondre avec eux, sont des champs de glace [D [sol-c04]].

Le projet en représente vingt et un, comme le dit le texte [E [sol-q04]]. Les couples donnent la longitude en degrés et la distance à l'équateur en mètres.

| Origine | Sur la carte du projet |
|---|---|
| Carte de 2020, onze îlots | (− 151,2 ; + 790), (− 150 ; − 2 910), (− 96,7 ; + 420), (− 81,4 ; − 2 910), (− 53,7 ; − 3 030), (− 52,9 ; + 2 360), (− 42,6 ; + 2 740), (48 ; − 210), (58,4 ; − 700), (132,9 ; + 830), (146,6 ; − 2 900) [E [plateforme.ilots_mobiles_positions_representees]] |
| Carte de 2008, deux îlots encore en eau libre en 2020 | (74,7 ; − 520), (− 139,9 ; + 370) [E [plateforme.ilots_mobiles_positions_representees]] |
| Placés par le projet, huit îlots | (137,6 ; − 1 660), (− 132,9 ; − 2 910), (− 85,9 ; + 790), (− 151,5 ; − 190), (− 21,4 ; 0), (98,6 ; − 150), (137,1 ; − 560), (91,2 ; − 990) [E [plateforme.ilots_mobiles_positions_representees]] |

Les huit derniers existaient en 2008, mais des reliefs ou des terres occupent aujourd'hui leur place ; chacun est déplacé vers l'eau libre la plus proche [E [plateforme.ilots_mobiles_positions_ajoutees]]. Dans les compartiments humide et tempéré, les îlots suivent de 2° vers l'est le recentrage de leur compartiment [E [plateforme.pavage_decalage]]. Ceux qui toucheraient alors une terre sont poussés vers l'eau libre voisine, de 410 m au plus [E [plateforme.ilots_mobiles_positions_representees]].

## Dans les récits

> Une nouvelle situe la « Grande Prairie » vers 120° ouest ; les planeurs s'y posent [S [t30532391-104], [t30532391-105]]. Une autre fait descendre l'« Eufrat » par un chapelet de lacs dans la zone tempérée humide [S [t30580989-007]]. Un « Hexagone Sacré » y sert de cimetière aux navettes et à leurs équipages [S [t30532391-052]] ; l'auteur en avait lancé l'idée en 2008, comme lieu mobile des temples et des morts [S [t17056354-001], [t17056354-002]]. Le projet ne représente pas ces lieux.

## Historique

**Octobre 2008.** Première carte. Un seul voile, à 0°, et la tente froide ; pas de relief. Les milieux secs et tempérés n'ont pas leur place actuelle, mais la ville, les deux lacs et le parcours du fleuve sont déjà là [S [t16547748-083], [t16547748-079], [t16547748-080], [t16547748-076]].

**Mars 2009.** Un schéma de principe montre le circuit de l'eau douce et, à côté, les bras d'océan avec leurs courants. Il est republié en 2020 [S [t17937843-014], [t17937843-020], [t58487733-025]].

**Septembre 2009.** L'auteur envisage un relief sous le voile chaud [S [fs-2539699-006]].

**Août 2011.** La carte prend sa forme actuelle, avec trois voiles et trois reliefs [S [t27432118-020]].

**De 2015 à 2018.** La même carte sert dans les exposés, en anglais puis en français, avec des cartes de détail par compartiment [S [pdf-t43183187-01-223], [fs-5744623-041], [t53444368-025]].

**Janvier 2020.** Publication en grand format des cartes d'ensemble et de détail, à la demande de Herbert de Vaucanson, participant du forum qui préparait des rendus en 3D [S [t58487130-001], [t58487733-070]].

**Janvier 2027, choix du projet.** La première carte du projet donnait à chaque compartiment son propre pavage, calé sur la carte de 2020. Ceux des compartiments humide et tempéré étaient décalés de 2° vers l'est, soit 175 m, pour placer le relief de l'est à 120° ; les reliefs cachaient les raccords [E [plateforme.pavage_decalage]]. Mais les trois reliefs ne tombaient pas de la même façon sur les hexagones. Un pavage unique de 42 colonnes l'a remplacée le même mois [E [sol-q03], [sol-q06], [plateforme.colonnes]]. Rien ne change dans ce que l'auteur a écrit ou dessiné.

### Positions mesurées sur la carte de l'auteur

Ces mesures sont celles de la carte de janvier 2020, avec son relief de l'est à 116° [D [sol-c12]]. Le projet les a suivies jusqu'à son pavage unique ; elles restent la description la plus fidèle du dessin. Chaque case est dans [`releve-2020.csv`](carte/releve-2020.csv), et les valeurs remplacées sont dans l'historique des [paramètres](vues/parametres.md).

**Hexagones de référence.** Toute la grille de l'auteur se déduit d'un hexagone par compartiment, centré sur l'équateur à 30 m près, et des deux pas de 720 et 831 m [D [plateforme.pavage_reference], [plateforme.pas_est_ouest], [plateforme.pas_nord_sud]]. Les identifiants sont ceux du relevé.

| Compartiment | Centre de référence | Colonnes visibles entre les reliefs |
|---|---|---|
| Chaud et humide | 12,3° est (`CH-01-06`) | 12, de 12,3° à 103,5° est [D [plateforme.pavage_reference]] |
| Tempéré et froid | 145° est (`TF-03-06`) | 13, de 128,4° est à 132,1° ouest [D [plateforme.pavage_reference]] |
| Chaud et sec, moitié ouest | 99,2° ouest (`CS-02-06`) | 6, de 107,4° à 66,0° ouest [D [plateforme.pavage_reference]] |
| Chaud et sec, moitié est | 37,1° ouest (`CS-09-06`) | 6, de 53,7° à 12,2° ouest [D [plateforme.pavage_reference]] |

**Repères.**

| Repère | Longitude | Distance à l'équateur | Source |
|---|---|---|---|
| Tente froide | de 152° est à 171° ouest | toute la longueur | [D [climat-c11]] |
| Lac émissaire | de 8° à 48° est | de − 3 760 à + 3 320 m | [D [t58487733-083], [t58487733-104]] |
| Lacs de part et d'autre de la tente | 145° est ; 140° ouest | + 2 480 m ; − 1 280 m | [D [t58487733-122]] |
| Lacs de la bande méditerranéenne | 107°, 91° et 74° ouest | − 1 280 m | [D [t58487733-137]] |
| Lac exutoire | 45° ouest | − 1 280 m | [D [t58487733-082]] |
| Onze îlots mobiles | (− 153,2 ; + 790), (− 147,5 ; − 3 010), (− 96,7 ; + 420), (− 80,6 ; − 2 860), (− 53,7 ; − 3 030), (− 52,9 ; + 2 360), (− 42,6 ; + 2 740), (46 ; − 210), (56,4 ; − 700), (127,9 ; + 550), (144,6 ; − 2 920) | avec la longitude | [D [plateforme.ilots_mobiles_positions]] |
| Deux îlots de 2008 encore en eau libre | (72,7 ; − 520), (− 141,9 ; + 370) | avec la longitude | [D [plateforme.ilots_mobiles_positions_2008]] |
| Huit îlots que le projet y avait placés | (135,6 ; − 2 030), (− 135,2 ; − 3 010), (− 85,9 ; + 790), (− 154 ; − 230), (− 20,8 ; − 10), (96,6 ; − 150), (135,1 ; − 560), (89,2 ; − 990) | avec la longitude | [E [plateforme.ilots_mobiles_positions_ajoutees]] |

**Lac émissaire.** Centres de ses seize cases, puis de ses cinq îles [D [t58487733-104], [t58487733-148]].

| Longitude | Distance à l'équateur |
|---|---|
| 12,3° est | − 30 ; − 860 m [D [t58487733-104], [t58487733-148]] |
| 20,6° est | + 1 230 ; + 390 ; − 440 ; − 1 280 ; − 2 110 m [D [t58487733-104], [t58487733-148]] |
| 28,9° est | + 1 650 ; + 810 ; − 1 700 ; − 2 530 ; − 3 370 m [D [t58487733-104], [t58487733-148]] |
| 37,2° est | + 2 900 ; + 2 060 ; + 1 230 ; − 2 950 m [D [t58487733-104], [t58487733-148]] |
| Îles | (13,5 ; + 10), (16,4 ; − 880), (22,3 ; + 1 090), (22,5 ; − 2 010), (31,4 ; + 1 510) [D [t58487733-104], [t58487733-148]] |

**Étendues d'océan.** Du sud-ouest au nord-est de chacune [D [t58487733-101], [t53444368-090], [t58487733-139]].

| Étendue | Longitudes | Distance à l'équateur |
|---|---|---|
| Chaud et humide | de 28° à 108° est | de − 1 680 à + 780 m [D [t58487733-101]] |
| Tempéré, à l'ouest de la tente | de 123° à 152° est | de − 3 800 à + 1 190 m [D [t53444368-090]] |
| Sous la tente froide | de 154° est à 173° ouest | de − 830 à + 3 750 m [D [t53444368-090]] |
| Tempéré, à l'est de la tente | de 171° à 127° ouest | de − 830 à + 2 070 m [D [t53444368-090]] |
| Chenal sud du tempéré | de 152° est à 127° ouest | de − 3 850 à − 2 150 m [D [t53444368-090]] |
| Chaud et sec, sans ses deux chenaux | de 60° à 25° ouest | de − 4 750 à + 4 750 m [D [t58487733-139]] |

**Euphrate.** Tracé simplifié, long de 29 km [D [t58487733-084]].

| Tronçon | Points |
|---|---|
| Tropiques | (43 ; + 1 200), (54 ; + 1 600), (62 ; + 1 200), (70 ; + 1 600), (78 ; + 1 200), (87 ; + 1 600), (96 ; + 1 200), (101 ; + 1 600) [D [t58487733-084]] |
| Forêt tempérée | (126 ; + 2 100), (136 ; + 1 600), (145 ; + 2 500) [D [t58487733-122]] |
| Zone froide | (150 ; + 1 900), (151 ; − 1 850), (170,5 ; − 2 100), (− 171 ; − 1 700), (− 170 ; − 1 300) [D [t58487733-121]] |
| Jusqu'au lac exutoire | (− 139 ; − 1 300), (− 107 ; − 1 300), (− 91 ; − 1 300), (− 74 ; − 1 300), (− 46 ; − 1 300) [D [t58487733-137]] |

## Ce qui reste ouvert

- L'orientation du sud et le sens de rotation ([sol-q01]).
- Le passage du fleuve, de l'océan et des îlots à travers les reliefs et les voiles ([sol-q02]).
- La colonne coupée à 60° ouest et son lac ([sol-l01], [sol-q09]), le fleuve au bord de l'océan sous la tente froide ([sol-q10]), les cours d'eau secondaires ([sol-l06]), les hameaux ([sol-l09]).

Détail : [questions](vues/questions.md) et [lacunes](vues/lacunes.md).

<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->

[bordure.largeur]: vues/parametres-sol.md#bordure.largeur
[climat-c11]: vues/contradictions-climat.md#climat-c11
[climat-q04]: vues/questions.md#climat-q04
[compartiment_climatique.chaud_humide]: vues/parametres-climat.md#compartiment_climatique.chaud_humide
[compartiment_climatique.chaud_sec]: vues/parametres-climat.md#compartiment_climatique.chaud_sec
[compartiment_climatique.nombre]: vues/parametres-climat.md#compartiment_climatique.nombre
[compartiment_climatique.tempere]: vues/parametres-climat.md#compartiment_climatique.tempere
[corps.circonference]: vues/parametres-geometrie.md#corps.circonference
[corps.longueur]: vues/parametres-geometrie.md#corps.longueur
[corps.sens_rotation]: vues/parametres-geometrie.md#corps.sens_rotation
[ecosysteme.biome_glace]: vues/parametres-climat.md#ecosysteme.biome_glace
[fs-1965083-072]: vues/references-futura-2008.md#fs-1965083-072
[fs-2539699-006]: vues/references-futura-2009.md#fs-2539699-006
[fs-2541886-006]: vues/references-futura-2009.md#fs-2541886-006
[fs-4536149-017]: vues/references-futura-2013.md#fs-4536149-017
[fs-4556507-004]: vues/references-futura-2013.md#fs-4556507-004
[fs-4556507-010]: vues/references-futura-2013.md#fs-4556507-010
[fs-4556507-011]: vues/references-futura-2013.md#fs-4556507-011
[fs-4556507-014]: vues/references-futura-2013.md#fs-4556507-014
[fs-4556507-017]: vues/references-futura-2013.md#fs-4556507-017
[fs-4556507-018]: vues/references-futura-2013.md#fs-4556507-018
[fs-4556507-020]: vues/references-futura-2013.md#fs-4556507-020
[fs-4556507-021]: vues/references-futura-2013.md#fs-4556507-021
[fs-4598135-062]: vues/references-futura-2013.md#fs-4598135-062
[fs-5744623-028]: vues/references-futura-2016.md#fs-5744623-028
[fs-5744623-041]: vues/references-futura-2016.md#fs-5744623-041
[fs-5744623-058]: vues/references-futura-2016.md#fs-5744623-058
[ocean.bassins]: vues/parametres-sol.md#ocean.bassins
[ocean.part_surface]: vues/parametres-sol.md#ocean.part_surface
[ocean.part_surface_representee]: vues/parametres-sol.md#ocean.part_surface_representee
[pdf-t43183187-01-223]: vues/references-pdf.md#pdf-t43183187-01-223
[plateforme.bande_eau]: vues/parametres-sol.md#plateforme.bande_eau
[plateforme.colonnes]: vues/parametres-sol.md#plateforme.colonnes
[plateforme.ilots_mobiles_nombre]: vues/parametres-sol.md#plateforme.ilots_mobiles_nombre
[plateforme.ilots_mobiles_positions]: vues/parametres-sol.md#plateforme.ilots_mobiles_positions
[plateforme.ilots_mobiles_positions_2008]: vues/parametres-sol.md#plateforme.ilots_mobiles_positions_2008
[plateforme.ilots_mobiles_positions_ajoutees]: vues/parametres-sol.md#plateforme.ilots_mobiles_positions_ajoutees
[plateforme.ilots_mobiles_positions_representees]: vues/parametres-sol.md#plateforme.ilots_mobiles_positions_representees
[plateforme.largeur]: vues/parametres-sol.md#plateforme.largeur
[plateforme.largeur_representee]: vues/parametres-sol.md#plateforme.largeur_representee
[plateforme.nombre]: vues/parametres-sol.md#plateforme.nombre
[plateforme.nombre_carte]: vues/parametres-sol.md#plateforme.nombre_carte
[plateforme.nombre_represente]: vues/parametres-sol.md#plateforme.nombre_represente
[plateforme.orientation]: vues/parametres-sol.md#plateforme.orientation
[plateforme.pas_est_ouest]: vues/parametres-sol.md#plateforme.pas_est_ouest
[plateforme.pas_est_ouest_represente]: vues/parametres-sol.md#plateforme.pas_est_ouest_represente
[plateforme.pas_nord_sud]: vues/parametres-sol.md#plateforme.pas_nord_sud
[plateforme.pas_nord_sud_represente]: vues/parametres-sol.md#plateforme.pas_nord_sud_represente
[plateforme.pavage_decalage]: vues/parametres-sol.md#plateforme.pavage_decalage
[plateforme.pavage_reference]: vues/parametres-sol.md#plateforme.pavage_reference
[plateforme.rangees]: vues/parametres-sol.md#plateforme.rangees
[plateforme.surface]: vues/parametres-sol.md#plateforme.surface
[plateforme.surface_representee]: vues/parametres-sol.md#plateforme.surface_representee
[population.lieu_rassemblement]: vues/parametres-vie.md#population.lieu_rassemblement
[relief.largeur_base]: vues/parametres-sol.md#relief.largeur_base
[relief.largeur_pointes]: vues/parametres-sol.md#relief.largeur_pointes
[relief.largeur_section]: vues/parametres-sol.md#relief.largeur_section
[relief.longitudes]: vues/parametres-sol.md#relief.longitudes
[relief.longueur_crete]: vues/parametres-sol.md#relief.longueur_crete
[relief.nombre]: vues/parametres-sol.md#relief.nombre
[relief.passages_fleuve]: vues/parametres-sol.md#relief.passages_fleuve
[reseau_fluvial.debit]: vues/parametres-sol.md#reseau_fluvial.debit
[reseau_fluvial.filtre_sable]: vues/parametres-sol.md#reseau_fluvial.filtre_sable
[reseau_fluvial.lac_emissaire]: vues/parametres-sol.md#reseau_fluvial.lac_emissaire
[reseau_fluvial.lac_emissaire_cases]: vues/parametres-sol.md#reseau_fluvial.lac_emissaire_cases
[reseau_fluvial.lac_emissaire_iles]: vues/parametres-sol.md#reseau_fluvial.lac_emissaire_iles
[reseau_fluvial.lac_exutoire]: vues/parametres-sol.md#reseau_fluvial.lac_exutoire
[reseau_fluvial.lacs_traverses]: vues/parametres-sol.md#reseau_fluvial.lacs_traverses
[reseau_fluvial.largeur]: vues/parametres-sol.md#reseau_fluvial.largeur
[reseau_fluvial.longueur]: vues/parametres-sol.md#reseau_fluvial.longueur
[reseau_fluvial.niveau]: vues/parametres-sol.md#reseau_fluvial.niveau
[reseau_fluvial.nom_fleuve]: vues/parametres-sol.md#reseau_fluvial.nom_fleuve
[reseau_fluvial.part_surface]: vues/parametres-sol.md#reseau_fluvial.part_surface
[reseau_fluvial.profondeur]: vues/parametres-sol.md#reseau_fluvial.profondeur
[reseau_fluvial.sens]: vues/parametres-sol.md#reseau_fluvial.sens
[reseau_fluvial.trace]: vues/parametres-sol.md#reseau_fluvial.trace
[reseau_fluvial.vitesse]: vues/parametres-sol.md#reseau_fluvial.vitesse
[sn-sol-de-l-arche-005]: vues/references-pages.md#sn-sol-de-l-arche-005
[sn-sol-de-l-arche-008]: vues/references-pages.md#sn-sol-de-l-arche-008
[sn-sol-de-l-arche-015]: vues/references-pages.md#sn-sol-de-l-arche-015
[sn-sol-de-l-arche-025]: vues/references-pages.md#sn-sol-de-l-arche-025
[sn-sol-de-l-arche-028]: vues/references-pages.md#sn-sol-de-l-arche-028
[sn-sol-de-l-arche-037]: vues/references-pages.md#sn-sol-de-l-arche-037
[sn-sol-de-l-arche-156]: vues/references-pages.md#sn-sol-de-l-arche-156
[sn-sol-de-l-arche-157]: vues/references-pages.md#sn-sol-de-l-arche-157
[sn-sol-de-l-arche-158]: vues/references-pages.md#sn-sol-de-l-arche-158
[sn-sol-de-l-arche-162]: vues/references-pages.md#sn-sol-de-l-arche-162
[sn-sol-de-l-arche-163]: vues/references-pages.md#sn-sol-de-l-arche-163
[sn-sol-de-l-arche-164]: vues/references-pages.md#sn-sol-de-l-arche-164
[sn-sol-de-l-arche-165]: vues/references-pages.md#sn-sol-de-l-arche-165
[sn-sol-de-l-arche-166]: vues/references-pages.md#sn-sol-de-l-arche-166
[sn-sol-de-l-arche-168]: vues/references-pages.md#sn-sol-de-l-arche-168
[sn-sol-de-l-arche-169]: vues/references-pages.md#sn-sol-de-l-arche-169
[sn-sol-de-l-arche-197]: vues/references-pages.md#sn-sol-de-l-arche-197
[sol-c03]: vues/contradictions-sol.md#sol-c03
[sol-c04]: vues/contradictions-sol.md#sol-c04
[sol-c05]: vues/contradictions-sol.md#sol-c05
[sol-c06]: vues/contradictions-sol.md#sol-c06
[sol-c10]: vues/contradictions-sol.md#sol-c10
[sol-c12]: vues/contradictions-sol.md#sol-c12
[sol-c13]: vues/contradictions-sol.md#sol-c13
[sol-c14]: vues/contradictions-sol.md#sol-c14
[sol-c15]: vues/contradictions-sol.md#sol-c15
[sol-l01]: vues/lacunes.md#sol-l01
[sol-l06]: vues/lacunes.md#sol-l06
[sol-l09]: vues/lacunes.md#sol-l09
[sol-q01]: vues/questions.md#sol-q01
[sol-q02]: vues/questions.md#sol-q02
[sol-q03]: vues/questions.md#sol-q03
[sol-q04]: vues/questions.md#sol-q04
[sol-q06]: vues/questions.md#sol-q06
[sol-q07]: vues/questions.md#sol-q07
[sol-q08]: vues/questions.md#sol-q08
[sol-q09]: vues/questions.md#sol-q09
[sol-q10]: vues/questions.md#sol-q10
[sol.degre_longitude]: vues/parametres-sol.md#sol.degre_longitude
[sol.orientation_nord_sud]: vues/parametres-sol.md#sol.orientation_nord_sud
[sol.part_anthropisee]: vues/parametres-sol.md#sol.part_anthropisee
[sol.part_terres]: vues/parametres-sol.md#sol.part_terres
[sol.repere]: vues/parametres-sol.md#sol.repere
[sol.usages_exclus]: vues/parametres-sol.md#sol.usages_exclus
[sp-article-fr-323]: vues/references-pages.md#sp-article-fr-323
[sp-article-fr-335]: vues/references-pages.md#sp-article-fr-335
[sp-article-fr-336]: vues/references-pages.md#sp-article-fr-336
[sp-c10918-010]: vues/references-strangepaths.md#sp-c10918-010
[t11770678-070]: vues/references-hfr-2007.md#t11770678-070
[t16547748-076]: vues/references-hfr-2008.md#t16547748-076
[t16547748-079]: vues/references-hfr-2008.md#t16547748-079
[t16547748-080]: vues/references-hfr-2008.md#t16547748-080
[t16547748-083]: vues/references-hfr-2008.md#t16547748-083
[t17056354-001]: vues/references-hfr-2008.md#t17056354-001
[t17056354-002]: vues/references-hfr-2008.md#t17056354-002
[t17937843-014]: vues/references-hfr-2009.md#t17937843-014
[t17937843-020]: vues/references-hfr-2009.md#t17937843-020
[t27342949-014]: vues/references-hfr-2011.md#t27342949-014
[t27432118-009]: vues/references-hfr-2011.md#t27432118-009
[t27432118-020]: vues/references-hfr-2011.md#t27432118-020
[t30532391-052]: vues/references-hfr-2012.md#t30532391-052
[t30532391-053]: vues/references-hfr-2012.md#t30532391-053
[t30532391-104]: vues/references-hfr-2012.md#t30532391-104
[t30532391-105]: vues/references-hfr-2012.md#t30532391-105
[t30580989-007]: vues/references-hfr-2012.md#t30580989-007
[t30580989-022]: vues/references-hfr-2012.md#t30580989-022
[t33454126-079]: vues/references-hfr-2013.md#t33454126-079
[t33779529-012]: vues/references-hfr-2013.md#t33779529-012
[t47930901-002]: vues/references-hfr-2016.md#t47930901-002
[t47930901-014]: vues/references-hfr-2016.md#t47930901-014
[t53444368-025]: vues/references-hfr-2018.md#t53444368-025
[t53444368-038]: vues/references-hfr-2018.md#t53444368-038
[t53444368-064]: vues/references-hfr-2018.md#t53444368-064
[t53444368-090]: vues/references-hfr-2018.md#t53444368-090
[t53525291-023]: vues/references-hfr-2018.md#t53525291-023
[t54418433-010]: vues/references-hfr-2018.md#t54418433-010
[t54418433-015]: vues/references-hfr-2018.md#t54418433-015
[t54418433-017]: vues/references-hfr-2018.md#t54418433-017
[t54418433-021]: vues/references-hfr-2018.md#t54418433-021
[t58358962-003]: vues/references-hfr-2019.md#t58358962-003
[t58358962-004]: vues/references-hfr-2019.md#t58358962-004
[t58487130-001]: vues/references-hfr-2020.md#t58487130-001
[t58487733-016]: vues/references-hfr-2020.md#t58487733-016
[t58487733-019]: vues/references-hfr-2020.md#t58487733-019
[t58487733-021]: vues/references-hfr-2020.md#t58487733-021
[t58487733-023]: vues/references-hfr-2020.md#t58487733-023
[t58487733-025]: vues/references-hfr-2020.md#t58487733-025
[t58487733-070]: vues/references-hfr-2020.md#t58487733-070
[t58487733-079]: vues/references-hfr-2020.md#t58487733-079
[t58487733-080]: vues/references-hfr-2020.md#t58487733-080
[t58487733-082]: vues/references-hfr-2020.md#t58487733-082
[t58487733-083]: vues/references-hfr-2020.md#t58487733-083
[t58487733-084]: vues/references-hfr-2020.md#t58487733-084
[t58487733-086]: vues/references-hfr-2020.md#t58487733-086
[t58487733-092]: vues/references-hfr-2020.md#t58487733-092
[t58487733-101]: vues/references-hfr-2020.md#t58487733-101
[t58487733-104]: vues/references-hfr-2020.md#t58487733-104
[t58487733-121]: vues/references-hfr-2020.md#t58487733-121
[t58487733-122]: vues/references-hfr-2020.md#t58487733-122
[t58487733-137]: vues/references-hfr-2020.md#t58487733-137
[t58487733-139]: vues/references-hfr-2020.md#t58487733-139
[t58487733-148]: vues/references-hfr-2020.md#t58487733-148
[t58510205-013]: vues/references-hfr-2020.md#t58510205-013
[t69778497-003]: vues/references-hfr-2023.md#t69778497-003
[tente_froide.longitudes]: vues/parametres-climat.md#tente_froide.longitudes
[transports_internes.trace_principal]: vues/parametres-vie.md#transports_internes.trace_principal
[ville.niveaux]: vues/parametres-sol.md#ville.niveaux
[ville.nom]: vues/parametres-sol.md#ville.nom
[ville.nombre]: vues/parametres-sol.md#ville.nombre
[ville.position]: vues/parametres-sol.md#ville.position
[ville.profondeur]: vues/parametres-sol.md#ville.profondeur
