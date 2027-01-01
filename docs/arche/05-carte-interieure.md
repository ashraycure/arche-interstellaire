# 05 — Carte du monde intérieur

## En bref

Le sol de l'arche se déroule en un rectangle de 31,4 km sur 10 km [S corps.circonference, corps.longueur]. L'auteur l'a dessiné comme une carte, avec un nord, un sud et des longitudes [S t58487733-092, t33454126-079]. Trois reliefs parallèles à l'axe le partagent en trois compartiments : chaud et humide, tempéré et froid, chaud et sec [S compartiment_climatique.nombre, relief.nombre].

Un seul fleuve, l'Euphrate, les traverse. Il naît dans un grand lac au milieu de la forêt tropicale, coule vers l'est sur environ 29 km et finit dans un petit lac de la zone méditerranéenne, sans jamais rejoindre l'océan [D reseau_fluvial.longueur, reseau_fluvial.sens] [S sn-sol-de-l-arche-164]. La ville, Kaluga, occupe un hexagone flottant qui se déplace, comme vingt et un autres îlots [S ville.nombre, ville.nom, plateforme.ilots_mobiles_nombre].

La carte de référence est celle de janvier 2020 (`t58487733-03.png` avec les légendes, `t58487733-07.png` sans). Les objets eux-mêmes sont décrits dans [Sol et océan](04-sol-et-ocean.md), les milieux naturels dans [Climat et vivant](07-climat-et-vivant.md).

## Lire la carte

### Orientation

Le nord et le sud sont les deux bouts du cylindre ; l'ouest et l'est font le tour [S fs-5744623-028]. La carte est coupée à 60° ouest : ses bords gauche et droit se touchent en réalité [S t53444368-038]. L'auteur gradue les longitudes tous les 30°, mais pas la direction nord-sud. Le projet y ajoute donc une distance à l'équateur, la ligne qui coupe le cylindre en son milieu [E sol.repere].

L'auteur ne dit pas de quel côté du vaisseau se trouve le sud. En recoupant sa vue de trois quarts et la carte, on trouve que le sud est du côté de la corolle, à l'arrière, et le nord du côté de la proue [D sol.orientation_nord_sud]. L'une de ses nouvelles place de même le « sixième sud » vers la corolle [S t30532391-053]. Le même recoupement montre que le sol avance vers l'est, comme sur Terre [D corps.sens_rotation]. La rotation vers l'est se lit directement sur sa section : elle ne dépend pas du bout d'où l'on regarde. Le côté du sud, lui, suppose que l'arrière est à gauche sur sa vue de trois quarts, comme sur ses plans de profil. Si c'était faux, la carte resterait la même, mais le nord serait du côté de la corolle (sol-q01). En attendant, le projet place le sud côté corolle [E sol-q08].

### Conversion

Un degré de longitude vaut 87,3 m [D sol.degre_longitude]. Dans les fichiers de données, une position est un couple : longitude en degrés, positive vers l'est ; distance à l'équateur en mètres, positive vers le nord [E sol.repere]. Pour une image de 31,4 km de large dont le bord gauche est à 60° ouest :

```
x = (longitude + 60) × 87,3 m     (ajouter ou retrancher 31 416 m pour rester sur l'image)
y = 5 000 m − distance à l'équateur
```

Les positions données plus bas sont mesurées sur la carte de 2020, à un degré et cinquante mètres près environ. Elles sont donc marquées comme déduites, même quand l'objet est nommé par l'auteur.

### Le piège des noms anglais

Les cartes publiées depuis 2015 ont des légendes en anglais. « Outlet lake » y désigne le lac émissaire, d'où sort le fleuve, et « Inlet lake » le lac exutoire, où il finit [D sol-c13]. « Town » est la ville, « velum » un voile, « cold tent » la tente froide et « land form » un relief [S t58487733-086, t58487733-080].

## Les grands ensembles

### Tableau des repères

| Repère | Longitude | Distance à l'équateur | Source |
|---|---|---|---|
| Bouts du sol, pied des parois radiales | tout le tour | ± 5 000 m | [S corps.longueur] |
| Bordures nord et sud, larges de 250 m | tout le tour, sauf reliefs | de ± 4 750 à ± 5 000 m | [S bordure.largeur] |
| Relief et voile chaud | 0° | crête entre − 3 950 et + 3 970 m | [D relief.longitudes, relief.longueur_crete] |
| Relief et voile de l'est | 120° est | idem | [D relief.longitudes] |
| Relief et voile de l'ouest | 120° ouest | idem | [D relief.longitudes] |
| Tente froide | de 152° est à 171° ouest | toute la longueur | [D tente_froide.longitudes] |
| Lac émissaire | de 8° à 48° est | de − 3 760 à + 3 320 m | [D reseau_fluvial.lac_emissaire] |
| Lacs de part et d'autre de la tente | 145° est ; 140° ouest | + 2 480 m ; − 1 280 m | [D reseau_fluvial.lacs_traverses] |
| Lacs de la bande méditerranéenne | 107°, 91° et 74° ouest | − 1 280 m | [D reseau_fluvial.lacs_traverses] |
| Lac exutoire | 45° ouest | − 1 280 m | [D reseau_fluvial.lac_exutoire] |
| Ville | 71° ouest | + 570 m | [D ville.position] |

La base de chaque relief fait 1 650 m de large, soit un peu plus de 9° de part et d'autre de la crête [D relief.largeur_base]. Le relief de l'est est tracé à 116° sur les cartes, et non à 120°. L'auteur tenant à la symétrie des trois parties, le projet le place à 120° ; le dessin est décalé d'environ 370 m [E sol-c12].

### Trois compartiments

| Compartiment | Longitudes | Ce que montre la carte |
|---|---|---|
| Chaud et humide | de 0° à 120° est [S compartiment_climatique.chaud_humide] | lac émissaire à l'ouest, bras d'océan bordé de mangroves au centre-est, savanes au nord-est, forêts au sud-est [S t58487733-104, t58487733-101] |
| Tempéré et froid | de 120° est à 120° ouest [S compartiment_climatique.tempere] | forêts tempérées de part et d'autre de la tente froide, océan à mi-hauteur, chenal au sud [S t53444368-090] |
| Chaud et sec | de 120° ouest à 0° [S compartiment_climatique.chaud_sec] | prairies au nord-ouest, bande méditerranéenne est-ouest avec ses lacs, désert le long du relief de 0° ; beaucoup d'océan [S t58487733-137, t53444368-064] |

La nature et la surface de chaque milieu sont dans [Climat et vivant](07-climat-et-vivant.md).

### Terres et eaux

L'auteur donne 70 % de terres et 30 % d'océan à ciel ouvert [S sol.part_terres, ocean.part_surface]. Le calcul le confirme : 340 hexagones de 60 ha et deux bordures de 250 m couvrent 220 km² sur 314 [D sn-sol-de-l-arche-005, sn-sol-de-l-arche-008, sn-sol-de-l-arche-015]. L'eau douce occupe environ 3,5 % de la carte, soit 11 km² [D reseau_fluvial.part_surface]. En 2023, l'auteur parle d'environ 200 km² de continents [S t69778497-003], sans doute un ordre de grandeur de conversation [D sol-c03].

Les terres forment des massifs continus au nord et au sud, séparés par des bras d'océan [S fs-1965083-072]. Des bandes d'eau plus minces longent aussi les bordures [S fs-5744623-058]. Voici les principales étendues d'océan libre, mesurées sur la carte de 2020 [D ocean.bassins].

- **Compartiment chaud et humide** : un bassin de 28° à 108° est, entre − 1 680 et + 780 m, fermé à l'ouest [D ocean.bassins].
- **Compartiment tempéré, à l'ouest de la tente** : de 123° à 152° est, entre − 3 800 et + 1 190 m [D ocean.bassins].
- **Sous la tente froide** : de 154° est à 173° ouest, entre − 830 et + 3 750 m, avec deux champs de glace d'un hexagone [D ocean.bassins, ecosysteme.biome_glace].
- **Compartiment tempéré, à l'est de la tente** : jusqu'à 127° ouest, entre − 830 et + 2 070 m [D ocean.bassins].
- **Chenal sud du compartiment tempéré** : de 152° est à 127° ouest, entre − 3 850 et − 2 150 m [D ocean.bassins].
- **Compartiment chaud et sec** : une large étendue entre 60° et 25° ouest, prolongée vers l'ouest par deux chenaux de part et d'autre de la bande méditerranéenne [D ocean.bassins].

### Le pavage

Le sol est pavé d'hexagones, terres et lacs compris [S t53444368-025]. Les colonnes se suivent tous les 720 m d'ouest en est ; du nord au sud, les hexagones se touchent tous les 831 m [D plateforme.pas_est_ouest, plateforme.pas_nord_sud]. Une colonne est décalée d'un demi-hexagone par rapport à sa voisine [D plateforme.orientation].

Ce pavage ne se referme pas : le tour ferait 43,6 colonnes, alors qu'il en faut un nombre entier et pair. Le projet donne à chaque compartiment son propre pavage, calé sur la carte de 2020 ; les raccords sont cachés par les reliefs [E sol-q03].

Pour caler ce pavage, voici un hexagone de référence par compartiment, centré sur l'équateur à 30 m près. Toute la grille s'en déduit avec les deux pas ci-dessus. La colonne de référence compte 11 hexagones, les colonnes voisines 10 [D plateforme.pavage_reference].

| Compartiment | Centre de référence | Colonnes visibles entre les reliefs |
|---|---|---|
| Chaud et humide | 12,3° est (`CH-01-06`) | 12, de 12,3° à 103,5° est [D plateforme.pavage_reference] |
| Tempéré et froid | 145° est (`TF-03-06`) | 13, de 128,4° est à 132,1° ouest [D plateforme.pavage_reference] |
| Chaud et sec, moitié ouest | 99,2° ouest (`CS-02-06`) | 6, de 107,4° à 66,0° ouest [D plateforme.pavage_reference] |
| Chaud et sec, moitié est | 37,1° ouest (`CS-09-06`) | 6, de 53,7° à 12,2° ouest [D plateforme.pavage_reference] |

Les deux moitiés du compartiment sec ne sont pas dans le même alignement. Un chenal d'environ 120 m les sépare à 60° ouest, là où la carte est coupée [D plateforme.pavage_reference].

Ces centres sont ceux du dessin, où le relief de l'est est à 116°. Pour le placer à 120°, le projet décale de 2° vers l'est, soit 175 m, le pavage des compartiments humide et tempéré, avec les lacs, le fleuve et les îlots qu'il porte [E sol-q06, plateforme.pavage_decalage]. Toutes les autres positions de ce document sont données sans ce décalage.

### Le relevé case par case

Le fichier [`hexagones.csv`](carte/hexagones.csv) donne chaque case de la carte de 2020 : sa place, sa nature et son milieu. Son mode d'emploi est dans [`carte/LISEZMOI.md`](carte/LISEZMOI.md), et [`carte/controle.png`](carte/controle.png) montre la carte redessinée à partir du fichier, sous l'original. Les identifiants entre parenthèses ci-dessus sont les siens.

| Nature | Nombre |
|---|---|
| Terre, îles du lac et champs de glace compris | 245 [D plateforme.nombre_carte] |
| Flancs des reliefs | 63 [D plateforme.nombre_carte] |
| Îlots mobiles de 2020, et la ville | 11 et 1 [D plateforme.nombre_carte] |
| **Hexagones émergés** | **320** [D plateforme.nombre_carte] |
| Cases de lac | 22 [D plateforme.nombre_carte] |

Avec les cases de lac, on trouve 342 hexagones, tout près des 340 écrits par l'auteur [D plateforme.nombre_carte, plateforme.pavage_reference]. Une lacune demeure : la colonne que le bord de la carte coupe à 60° ouest [E sol-l01].

## Le circuit de l'eau douce

### De la pluie au lac émissaire

La forêt tropicale humide reçoit l'essentiel des pluies. L'eau ruisselle jusqu'au lac émissaire, la plus grande étendue d'eau douce de l'arche, juste à l'est du voile chaud [S sn-sol-de-l-arche-156, t58487733-016]. C'est une chaîne sinueuse de 6,5 km², qui traverse presque toute la longueur du sol du nord au sud et entoure cinq hexagones de forêt [D reseau_fluvial.lac_emissaire]. Son fond est fait d'hexagones noyés dont on règle la hauteur [S sn-sol-de-l-arche-157].

Sur le pavage de 2020, son bassin occupe seize cases ; cinq hexagones de forêt y flottent, un peu décalés par rapport à la grille. Le contour du lac est le bord extérieur de ces seize cases [D reseau_fluvial.lac_emissaire_cases, reseau_fluvial.lac_emissaire_iles].

| Longitude de la colonne | Cases du lac : distance de leur centre à l'équateur |
|---|---|
| 12,3° est | − 30 ; − 860 m [D reseau_fluvial.lac_emissaire_cases] |
| 20,6° est | + 1 230 ; + 390 ; − 440 ; − 1 280 ; − 2 110 m [D reseau_fluvial.lac_emissaire_cases] |
| 28,9° est | + 1 650 ; + 810 ; − 1 700 ; − 2 530 ; − 3 370 m [D reseau_fluvial.lac_emissaire_cases] |
| 37,2° est | + 2 900 ; + 2 060 ; + 1 230 ; − 2 950 m [D reseau_fluvial.lac_emissaire_cases] |

Centres des cinq îles : (13,5 ; + 10), (16,4 ; − 880), (22,3 ; + 1 090), (22,5 ; − 2 010), (31,4 ; + 1 510) [D reseau_fluvial.lac_emissaire_iles].

### L'Euphrate

Le lac alimente le cours d'eau principal, l'Euphrate [S reseau_fluvial.nom_fleuve, sn-sol-de-l-arche-158]. Son débit moyen est de l'ordre de 20 m³/s [S reseau_fluvial.debit]. En 2007, l'auteur imaginait quatre fois plus : l'eau tirée de la vapeur des centrales aurait alimenté une ou plusieurs rivières [S sol-c14, t11770678-070]. Sur les cartes, il suit en ligne brisée les bords des hexagones [S sn-sol-de-l-arche-197, t58487733-121]. Il baigne tous les milieux de l'arche, dans cet ordre [S sn-sol-de-l-arche-162, t58487733-019, t58487733-023].

1. **Tropiques plus secs.** Il quitte le lac vers 43° est et court au nord de l'équateur, entre + 1 200 et + 1 600 m, entre la savane inondée et la mangrove [D reseau_fluvial.trace].
2. **Forêt tempérée.** Il reparaît à l'est du relief de 120°, vers + 2 100 m, et atteint un lac d'un hexagone à 145° est [D reseau_fluvial.trace, reseau_fluvial.lacs_traverses].
3. **Zone froide.** Il descend vers le sud le long du flanc ouest de la tente froide, puis passe dessous vers − 2 000 m, dans la forêt boréale [D reseau_fluvial.trace]. Le texte dit seulement qu'il passe « à côté » [S t58487733-021].
4. **Milieux semi-arides.** Il traverse un lac à 140° ouest, puis, après le relief de 120° ouest, le chapelet de lacs de la bande méditerranéenne [D reseau_fluvial.lacs_traverses].
5. **Lac exutoire.** Il finit à 45° ouest [D reseau_fluvial.lac_exutoire].

L'Euphrate coule donc vers l'est [D reseau_fluvial.sens]. Deux textes de 2008 et 2011 disent « d'Est en Ouest » : la phrase s'accorde avec les cartes si elle décrit le passage des longitudes est aux longitudes ouest [D sol-c06].

Des cours d'eau moins importants en partent et y reviennent ; la hauteur des hexagones commande leur remplissage et leur vidange [S sn-sol-de-l-arche-163]. Leur tracé n'est pas connu (sol-l06). En changeant la façon dont les hexagones sont amarrés, on peut modifier tout le parcours [S sn-sol-de-l-arche-037].

Voici les points relevés sur la carte, d'amont en aval, en couples longitude et distance à l'équateur. Entre deux points, le lit suit en réalité les bords des hexagones [D reseau_fluvial.trace].

| Tronçon | Points |
|---|---|
| Tropiques | (43 ; + 1 200), (54 ; + 1 600), (62 ; + 1 200), (70 ; + 1 600), (78 ; + 1 200), (87 ; + 1 600), (96 ; + 1 200), (101 ; + 1 600) [D reseau_fluvial.trace] |
| Forêt tempérée | (126 ; + 2 100), (136 ; + 1 600), (145 ; + 2 500) [D reseau_fluvial.trace] |
| Zone froide | (150 ; + 1 900), (151 ; − 1 850), (170,5 ; − 2 100), (− 171 ; − 1 700), (− 170 ; − 1 300) [D reseau_fluvial.trace] |
| Jusqu'au lac exutoire | (− 139 ; − 1 300), (− 107 ; − 1 300), (− 91 ; − 1 300), (− 74 ; − 1 300), (− 46 ; − 1 300) [D reseau_fluvial.trace] |

### Le passage des reliefs

La carte interrompt le fleuve au pied des reliefs et le reprend de l'autre côté, et l'auteur n'explique pas le passage. En attendant sa réponse, le projet fait les choix suivants [E sol-q07, sol-q02].

- **Le fleuve** passe sous une voûte de 60 m de large et 40 m de haut, percée à travers toute la base du relief : à + 1 850 m sous la crête de 120° est, à − 1 300 m sous celle de 120° ouest. Ses deux rives et les cabines y passent aussi, et un rideau transparent y prolonge le voile [E relief.passages_fleuve]. L'idée vient d'un récit, où un tunnel transparent traverse la zone froide [S t30580989-022].
- **L'océan** communique sous les reliefs, dans l'eau laissée libre sous les plates-formes [E sol-q02].
- **La ville et les îlots** restent dans leur compartiment, bien que l'auteur dise la ville capable d'aller d'un bout à l'autre de l'arche [E sol-q02].

Sous la tente froide, le fleuve passe simplement sous le bord de la toile [E climat-q04].

### Le lit du fleuve

Le fleuve coule dans la rigole tendue entre les boudins de deux hexagones voisins [S sn-sol-de-l-arche-025]. Cette rigole sert aussi à l'apport et au drainage de l'eau sur toute la surface [S t58510205-013].

| Grandeur | Niveau courant | Niveau maximal | Source |
|---|---|---|---|
| Largeur de l'eau | 9,6 m | 18,3 m | [D reseau_fluvial.largeur] |
| Profondeur au milieu | 6,6 m | 11,4 m | [D reseau_fluvial.profondeur] |
| Hauteur par rapport à l'océan | − 1,3 m | + 3,5 m | [D reseau_fluvial.niveau] |

Ces mesures viennent de la coupe de 2020. Avec 20 m³/s, l'eau avance d'environ 0,6 m/s, l'allure d'une rivière tranquille [D reseau_fluvial.vitesse]. On peut descendre les cours d'eau et s'y promener [S fs-4536149-017].

### La fin du circuit

Aucune eau douce ne se jette dans l'océan [S sn-sol-de-l-arche-164]. Le lac exutoire, dans la zone méditerranéenne, rassemble tout [S sn-sol-de-l-arche-165]. Son niveau se règle sur un large intervalle, et c'est lui qui commande le débit du fleuve [S sn-sol-de-l-arche-028].

L'eau, douce et chaude, y est filtrée par 6 m de sable [S reseau_fluvial.filtre_sable]. Ce sable communique avec l'espace vide entre les deux parois : une partie de l'eau s'y évapore, le reste s'écoule et une pompe à haute pression le renvoie dans les fibres de la coque [S sn-sol-de-l-arche-166, sn-sol-de-l-arche-168, sn-sol-de-l-arche-169]. La suite du cycle est dans [Énergie et chaleur](11-energie-et-chaleur.md).

## La ville

L'arche n'a qu'une ville, une « cité flottante » [S ville.nombre]. Elle s'appelle Kaluga, comme la ville russe où enseigna Tsiolkovski, père de l'astronautique [S ville.nom]. C'est avant tout un centre administratif et civique [S fs-2541886-006].

**Où elle est.** Elle occupe un hexagone à elle seule et se déplace sur l'océan, « d'un bout à l'autre de l'arche » [S fs-4556507-017, fs-4556507-018]. Toutes les cartes d'ensemble, depuis 2008, la placent vers 71° ouest, à 570 m au nord de l'équateur [D ville.position]. Les cartes de détail la mettent vers 40° ouest ; le projet retient la première comme mouillage habituel [E sol-c05].

**À quoi elle ressemble.** Presque toute la ville est sous l'eau. Dans son hexagone, le ballast d'air est remplacé par des appartements, avec de vastes baies ouvertes sur l'océan [S t54418433-015, fs-4556507-020, fs-4556507-021]. L'auteur imagine une dizaine de niveaux sur 20 m de profondeur, dont un seul étage en surface [S ville.niveaux, ville.profondeur]. Un grand amphithéâtre de 20 m de profondeur en occupe le centre ; toute la population peut s'y asseoir [S population.lieu_rassemblement].

**Sa taille.** L'auteur écrit « environ 1 km² » en 2016, mais un hexagone en fait 0,6 [D sol-c10]. Les logements et la population sont dans [Population et vie à bord](17-population-et-vie-a-bord.md).

En 2013, l'auteur envisageait aussi de former Kaluga de plusieurs hexagones assemblés [S fs-4598135-062]. Si la population décuplait, l'arche passerait d'une ville à dix, toujours flottantes, et la campagne adopterait peu à peu la construction sous la surface [S t54418433-021, ville.nombre].

## La campagne

Au plus 10 % des terres sont occupées par l'homme, maisons et terrains attenants compris [S sol.part_anthropisee, fs-4556507-004]. Il n'y a au sol ni route, ni agriculture, ni industrie ; on circule sur de simples sentiers [S sol.usages_exclus]. L'auteur y gardait encore quelques vergers et des vignes en 2018 [S sol-c15, t54418433-010]. Même les milieux naturels restent pour l'essentiel ouverts à la randonnée [S t27432118-009].

L'auteur veut que la vie en ville et la vie à la campagne soient toutes deux possibles [S t47930901-002]. Les habitations sont dispersées, en petits hameaux : des maisons basses avec jardin [S t27342949-014, t47930901-014, t54418433-017]. Elles sont construites léger, surtout en bois, en fibre de carbone et en plastiques ; a priori ni murs de pierre ou de béton, ni verre, ni acier [S fs-4556507-010, fs-4556507-011]. En 2019, il parle d'une infrastructure « tout carbone », le bois restant un bon matériau [S t58358962-003, t58358962-004]. La charge limitée des plates-formes exclut l'architecture verticale [S fs-4556507-014]. De grandes structures creuses, comme un stade enterré, sont en revanche assez faciles à faire [S sp-c10918-010]. L'emplacement des hameaux n'est pas donné (sol-l09).

Des cabines sur câbles relient ces lieux. La ligne principale suit les deux rives de l'Euphrate [S transports_internes.trace_principal]. Le réseau est décrit dans [Population et vie à bord](17-population-et-vie-a-bord.md).

### Un territoire plus grand que sa carte

L'auteur appelle le sol habitable le « plancher des vaches » et y voit le premier niveau de ce qu'un habitant peut parcourir [S t53525291-023]. S'y ajoutent les fonds marins, les ballasts, le Moyeu et l'espace [S sp-article-fr-323]. Il estime que ces niveaux multiplient par dix environ l'étendue accessible [S sp-article-fr-335, t33779529-012]. L'ensemble est comparable à un département français de taille moyenne [S sp-article-fr-336].

## Les îlots mobiles

Vingt et un hexagones, en plus de la ville, sont isolés dans l'océan et se déplacent [S plateforme.ilots_mobiles_nombre]. La carte de 2008 les montre tous. Celle de 2020 n'en montre plus que onze ; deux hexagones pâles sous la tente froide, faciles à confondre avec eux, sont des champs de glace [D sol-c04].

Le projet en représente vingt et un, comme le dit le texte [E sol-q04]. Les couples donnent la longitude en degrés et la distance à l'équateur en mètres.

| Origine | Positions |
|---|---|
| Carte de 2020, onze îlots | (− 153,2 ; + 790), (− 147,5 ; − 3 010), (− 96,7 ; + 420), (− 80,6 ; − 2 860), (− 53,7 ; − 3 030), (− 52,9 ; + 2 360), (− 42,6 ; + 2 740), (46 ; − 210), (56,4 ; − 700), (127,9 ; + 550), (144,6 ; − 2 920) [D plateforme.ilots_mobiles_positions] |
| Carte de 2008, deux îlots encore en eau libre | (72,7 ; − 520), (− 141,9 ; + 370) [D plateforme.ilots_mobiles_positions_2008] |
| Placés par le projet, huit îlots | (135,6 ; − 2 030), (− 135,2 ; − 3 010), (− 85,9 ; + 790), (− 154 ; − 230), (− 20,8 ; − 10), (96,6 ; − 150), (135,1 ; − 560), (89,2 ; − 990) [E plateforme.ilots_mobiles_positions_ajoutees] |

Les huit derniers existaient en 2008, mais des reliefs ou des terres occupent aujourd'hui leur place. Chacun est déplacé vers l'eau libre la plus proche [E plateforme.ilots_mobiles_positions_ajoutees].

## Dans les récits

> Une nouvelle situe la « Grande Prairie » vers 120° ouest ; les planeurs s'y posent [S t30532391-104, t30532391-105]. Une autre fait descendre l'« Eufrat » par un chapelet de lacs dans la zone tempérée humide [S t30580989-007]. Un « Hexagone Sacré » y sert de cimetière aux navettes et à leurs équipages [S t30532391-052] ; l'auteur en avait lancé l'idée en 2008, comme lieu mobile des temples et des morts [S t17056354-001, t17056354-002]. Le projet ne représente pas ces lieux.

## Historique

**Octobre 2008.** Première carte. Un seul voile, à 0°, et la tente froide ; pas de relief. Les milieux secs et tempérés n'ont pas leur place actuelle, mais la ville, les deux lacs et le parcours du fleuve sont déjà là [S t16547748-083, t16547748-079, t16547748-080, t16547748-076].

**Mars 2009.** Un schéma de principe montre le circuit de l'eau douce et, à côté, les bras d'océan avec leurs courants. Il est republié en 2020 [S t17937843-014, t17937843-020, t58487733-025].

**Septembre 2009.** L'auteur envisage un relief sous le voile chaud [S fs-2539699-006].

**Août 2011.** La carte prend sa forme actuelle, avec trois voiles et trois reliefs [S t27432118-020].

**De 2015 à 2018.** La même carte sert dans les exposés, en anglais puis en français, avec des cartes de détail par compartiment [S pdf-t43183187-01-223, fs-5744623-041, t53444368-025].

**Janvier 2020.** Publication en grand format des cartes d'ensemble et de détail, à la demande de Herbert de Vaucanson, participant du forum qui préparait des rendus en 3D [S t58487130-001, t58487733-070].

## Ce qui reste ouvert

- L'orientation du sud et le sens de rotation (sol-q01).
- Le passage du fleuve, de l'océan et des îlots à travers les reliefs et les voiles (sol-q02).
- La colonne coupée à 60° ouest (sol-l01), les cours d'eau secondaires (sol-l06), les hameaux (sol-l09).

Détail : [questions](vues/questions.md) et [lacunes](vues/lacunes.md).
