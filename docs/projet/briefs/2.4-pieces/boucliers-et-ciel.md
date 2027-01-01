# Fiche de détail : boucliers, proue, ciel et lumière du dehors

Marques : `[S …]` sourcé, `[D …]` déduit, `[E …]` extrapolé (choix du projet). « Calcul de la fiche » : fait ici, calcul montré, confiance `déduit`, à vérifier avant d'entrer dans les paramètres. « Physique générale » : connaissance hors sources du projet. Repère : x vers la proue, r distance à l'axe ; départ = an 0.

**Images ouvertes pour cette fiche** : exposé `t43183187-01.pdf` pages 1, 20, 24 et 28 ; `t55774363-01`, `t56998013-01`, `fs-5744621-02`, `-03`, `-04`, `-05`, `t16839090-03`, `t58703466-01` (rendu d'un participant, non retenu), `fs-3929258-01`, `fs-4477172-01`, `fs-4597112-01`, `t42071033-02`, `sp-1246-01`, `cs-112268-01`, `fs-3930449-01`. Mesures de la page 20 : rendu à 300 points par pouce, 8,56 m par pixel (corps de 10 000 m = 1168 pixels en hauteur), précision 50 m environ.

Éléments : 1 bouclier carburant · 2 haubans de proue · 3 télescopes · 4 radars · 5 sphère des métaux · 6 bouclier d'eau (cône arrière et jupe) · 7 canon · 8 cône d'ombre · 9 cône de danger et sondes.

---

## 1. Bouclier carburant (la « montagne de glace »)

### 1.1 Ce que c'est
Bloc de glace d'eau de 380 Gt, en deux troncs de cône accolés, porté par le mât et fixe (il ne tourne pas avec le corps). Matière à éjecter, réserve de deutérium, blindage et réserve d'eau. [S bouclier_carburant.masse, bouclier_carburant.fluide_propulsif, t37327240-002, cs-6669-055]

### 1.2 Cotes et paramètres

| Paramètre | Valeur | Confiance |
|---|---|---|
| `bouclier_carburant.longueur_logee` / `longueur_exterieure` / `longueur` | 3100 / 5100 / 8200 m | S / S / D |
| `bouclier_carburant.rayon_petit_bout` / `rayon_base` / `rayon_avant` | 500 / 5000 / 4000 m | D / D / S |
| `bouclier_carburant.diametre_evidement` (passage du mât) | 1 km | S (2013, plus dessiné ensuite) |
| `bouclier_carburant.demi_angle_avant` | 11,1° | D |
| `bouclier_carburant.volume` / `masse_volumique` | 410 km³ / 927 kg/m³ | S / D |
| `bouclier_carburant.epaisseur_a2` / `epaisseur_vol_libre` | 840 / 240 m | D |
| `bouclier_carburant.courbe_usure`, `proxima_courbe_usure`, `loi_usure`, `ordre_consommation` | la face avant recule, puis le creux se vide, puis le disque s'amincit | E (ordre choisi, carburant-q05) |
| `bouclier_carburant.temperature_max` | 213 K (-60 °C) | D (conversion d'une valeur sourcée) |
| `bouclier_carburant.structure` | grands hexagones, câbles vers la proue du mât | S, état « envisagé » |
| `moteur.debit_a1` | 27 t/s | S |

Cotes utiles sans paramètre :
- jeu avec le corps : 150 m (règle pour le modèle, geometrie-q07, `maquette.yaml` : `avance_glace`) [E] ;
- vide entre le flanc de la glace et le fond bombé : 900 m au plus le long de l'axe [D geometrie-c04], sans le jeu de 150 m ; environ 1050 m avec lui (calcul de la fiche) ;
- surface de la face avant au départ, passage déduit : π (4000² - 500²) = 49,5 km² (calcul de la fiche) ;
- recul de la face : 27 000 × 86 400 / 927 / 49,5×10⁶ = 5,1 cm/jour au départ, environ 4 en moyenne jusqu'à l'an 286 [D ; le document 10 donne 4].

### 1.3 Aspect selon l'auteur
- Glace d'eau « partiellement deutérée », 99 % d'eau [S bouclier_carburant.composition, part_eau] ; à cette température et dans le vide, sans doute de forme Ic [S t31322528-005].
- « J'imagine de grands hexagones de glace », reliés par des câbles à la proue du mât [S fs-4595042-027, -028 ; envisagé, 2013]. En 2017, des blocs que l'on tracte un par un [S t49830828-007, -008].
- Usure en épaisseur, symétrique, pour ne créer aucun déséquilibre [S fs-4595042-030].
- Galeries d'inspection dans la masse [S fs-4536149-028] ; mains courantes repositionnables sur « la banquise » [S fs-4595042-031].
- Prélèvement : des glaces sont prises à l'avant, on en tire le deutérium, et la charge est logée dans un gros glaçon profilé convoyé à l'arrière [S t63140159-002, -003 ; 2021]. En 2013, il envisageait de fondre la glace et d'amener l'eau [S fs-4595042-024] : la version de 2021 fait foi.
- Dans un récit : une voûte immense, éclairée seulement par « l'infime clignotement de feux de position » ; quelques étoiles dans un petit angle [S t30547516-083 à -086, fiction].

| Image | Ce qu'on y voit |
|---|---|
| Exposé, page 20 (plan actuel) | Aplat bleu clair. Deux troncs de cône à flancs droits. Traits bleus fins, parallèles à l'axe, plus serrés vers le bord. Passage du mât non dessiné : le mât se voit au travers. Face avant plane |
| `t55774363-01` | Même dessin, légende « Bouclier de glaces carburant » |
| `t56998013-01` | A1 : bloc complet, dégradé vertical du rose pâle au bleu vif. A2 : disque épais. B et A3 : lame mince. Aucune texture |
| Exposé, page 1 | Même dégradé, halo vert autour du bloc : effet graphique |
| Exposé, page 24 ; `fs-5744621-03` | Cylindre bleu dégradé, haubané vers une boule grise au bout du mât. Légende « fuel shield (water) » |
| Exposé, page 28 ; `fs-5744621-05` | Ancien modèle 3D : tronc de cône brun sombre, creux, fait de panneaux longitudinaux séparés par des joints. C'est la corolle de glace M1 d'avant 2013, pas le bloc plein actuel |
| `sp-1246-01`, `cs-112268-01` | M1 et M2 (2008) ; M1 porte un semis de points, sans légende |

- Les traits horizontaux de la page 20 existent aussi sur le corps : sans doute des hachures de cylindre, pas des couches de glace. **Ne pas en faire des strates.** Voir toutefois 2.3.
- Aucune image ne montre les hexagones, la couleur vraie ni la surface de la glace actuelle.

### 1.4 Ce que les sources ne disent pas, et propositions

| Manque | Proposition `[E]` | Appui |
|---|---|---|
| Couleur vraie | Blanc gris très légèrement bleuté sur une coupe fraîche, plus gris sur les flancs anciens. Le bleu soutenu des schémas reste un code. Pas de transparence | La glace pure n'est bleue que sur des mètres de trajet sans bulles ; fracturée ou grenue, elle diffuse et paraît blanche (physique générale). Carburant tiré d'un astéroïde glacé, donc impuretés possibles. carburant-l04 retient « teinte bleue des schémas » : garder une trace de bleu dans les joints et arêtes |
| Taille des hexagones | 370 m entre côtés : environ 420 sur la face de départ (49,5 km² / 0,119 km²) | Même module que les grands hexagones des pétales (`petale.largeur_hexagone`), seule taille d'hexagone documentée. Aucune parenté dite par l'auteur |
| Blocs manipulables | Chaque hexagone est découpé en blocs de 50 m sur 50 m d'épaisseur, de 100 000 t | Le passage libre dans le Moyeu est de 60 m (rayon intérieur 250 m moins renflement du mât 190 m) : un bloc de 370 m n'y entre pas. À 27 t/s, un bloc dure 62 min : 2165 m² × 50 × 927 / 27 000. Une couche entière dure 2,7 ans |
| Aspect de la face exploitée | Une carrière : gradins de 50 m au plus, disposés en douze secteurs semblables | Symétrie demandée [S fs-4595042-030] et `arche.symetrie` ; un seul niveau de gradin suffit au débit |
| Joints | Rainures de 2 à 5 m, avec un câble au fond, entre les grands hexagones | Il faut saisir, tenir et détacher les blocs |
| Flanc conique | Mêmes hexagones, sans gradins, plus sombres et plus lisses ; bord de la face libre légèrement irrégulier, à l'échelle du bloc | Le flanc n'est jamais exploité : surface d'origine |
| Érosion par l'avant | Pas d'aspect « fondu », pas de coulures. Grain mat, piqûres millimétriques ; rares cratères de 0,2 à 5 m aux bords nets | Voir calcul ci-dessous ; cratères de `impact.rapport_cratere` et de son recalcul |
| Cratères plus grands | Aucun par défaut | Un cratère de 50 m suppose un corps de 10 cm : très improbable. Le document 12 ne chiffre pas la probabilité (protection-l04) |
| Passage du mât | Puits cylindrique de 500 m de rayon, bord net, paroi à blocs apparents, galeries qui y débouchent, mains courantes | carburant-l03, carburant-l05 |
| Galeries | Ouvertures de 4 m, à l'échelle de personnes en scaphandre et de petit matériel, groupées autour du puits | carburant-l05. À signaler comme extrapolées |
| Lumières | Feux de position ponctuels, un par grand hexagone au bord et autour du puits ; très faibles | Récit [S t30547516-084] ; mention « d'après un récit » comme pour les quais (liaisons-q04) |
| Traction des blocs | Ne pas montrer d'engin | Aucune description |
| Retrait dans le creux | Ne rien montrer du procédé | carburant-l01 le demande |

**Érosion en vol libre** (calcul de la fiche ; milieu à 1 atome d'hydrogène par cm³, valeur usuelle hors sources) :
- flux d'énergie : ½ × 1,67×10⁻²¹ kg/m³ × (3×10⁶ m/s)³ = 0,023 W/m² ;
- sur 420 ans : 3,0×10⁸ J/m², soit au plus 11 cm de glace sublimée (2,8 MJ/kg) ;
- poussières, 1 % de la masse du gaz, à 1 GJ/m³ de cratère (règle de l'auteur) : environ 3 mm.
- Conséquence : en A1, le prélèvement (4 à 5 cm par jour) efface toute trace d'érosion. Les marques n'ont de sens que sur la face du vol libre, et elles restent fines.

**Température** (calcul de la fiche) : le seul flux du gaz entretient (0,023 / σ)^¼ = 25 K. « Quelques dizaines de kelvins » convient donc en surface de la face avant ; le cœur garde la température de fabrication pendant des millénaires.

### 1.5 À quatre distances

| Distance | À distinguer | Moyen |
|---|---|---|
| 45 km | Deux troncs de cône, face plane, sphère au bout des haubans ; masse claire contre corps noir ; l'épaisseur selon la date | Forme (existe) |
| 5 km | Pavage de grands hexagones sur face et flanc, gradins de la carrière, puits du mât, miroirs | Hexagones et joints : motif de matière (couleur et relief). Gradins au bord du front de taille et puits : formes |
| 50 m | Blocs de 50 m, rainures, câbles dans les joints, mains courantes, bouches de galeries, feux | Formes instanciées près de la caméra ; grain par la matière |
| Contact | Glace grenue et mate, fissures, bulles, piqûres ; traces de sciage parallèles sur coupe fraîche | Motif de matière seul |

### 1.6 Écart avec la maquette
- Existe : pièce `ice-shield` (`iceBlock` dans `fixed.ts`), loi d'usure exacte (`ice.ts`), passage du mât, glace en poupe au freinage, jeu de 150 m. Silhouette conforme au plan.
- Sommaire : surfaces lisses ; matière `ice` unie (#cfe2ee, rugosité 0,35, trop brillante pour une glace sciée ou piquée). Aucun hexagone, ni gradin, ni joint.
- À traiter : le motif doit rester **fixe dans la glace** pendant que la face recule, et non glisser avec elle. Coordonnées de motif à prendre sur x et r du repère fixe.
- Contrainte : la glace se reconstruit pendant la fonte ; gradins et détails doivent rester instanciés ou portés par la matière.

### 1.7 `couverture.yaml`
Rien à retirer pour cet élément : il est déjà représenté.

---

## 2. Haubans de proue

### 2.1 Ce que c'est
Câbles tendus entre la sphère des métaux et la face avant de la glace : ils retiennent la glace quand l'arche accélère. [S cables.haubans_proue]

### 2.2 Cotes et paramètres
- `cables.haubans_proue_traction` : 2,2 Mt-force [D] ; `cables.contrainte` : 600 MPa [S] ; section totale 36 m² (2,2×10⁹ × 9,81 / 600×10⁶, calcul de la fiche).
- Nombre : non donné. Maquette : 12 câbles de 1,95 m de diamètre, tous au bord.

### 2.3 Aspect selon l'auteur
- Fibre de carbone [S cables.materiau], en boucles fermées [S sp-692-030], quatre exemplaires de tout [S redondance.exemplaires].

| Image | Ce qu'on y voit |
|---|---|
| Exposé, page 20 | Six pointillés beiges par demi-coupe, de la sphère à la face avant, à **des rayons différents** : environ 4050, 3600, 3200, 2700, 2100 et 1400 m [D, mesure de la fiche]. Ils partent à la hauteur des traits horizontaux de la glace |
| `t55774363-01`, `t56998013-01` | Même éventail, dans les quatre configurations ; en A3 il est à la poupe |
| Exposé, page 28 | Ancien modèle : peu de câbles, attachés vers le milieu du rayon de la face, pas au bord |
| Exposé, page 24 | Éventail serré, sans détail |

- **Écart à signaler** : le paramètre et les documents 09 et 18 parlent du « bord » de la face avant. Le plan montre des attaches échelonnées sur toute la face. Une projection de 12 ou 24 câbles tous au bord ne donnerait pas ces rayons (24 câbles : 4000, 3860, 3460, 2830, 2000, 1040 m).

### 2.4 Manques et propositions
- Nombre et attaches `[E]` : six cercles de douze câbles, soit 72, de 0,8 m de diamètre (36 m² / 72). Appui : les six pointillés, la symétrie par douze, une charge répartie sur un bloc fragile plutôt que douze points au bord.
- Ancrage `[E]` : le câble entre dans un joint entre hexagones et traverse la glace jusqu'à une plaque d'appui à l'arrière. Une glace tirée par sa face avant se fendrait ; la coïncidence entre pointillés et traits de la page 20 va dans ce sens, sans le prouver.
- **Conflit de place** : un câble ancré à 3200 m, à l'azimut d'un radar, passe à environ 140 m au-dessus de son centre (r = 3000 m), donc dans son foyer (160 m, voir 4). Décaler les câbles de quelques degrés, ou les dédoubler autour des radars. Entre deux télescopes voisins, il ne reste que 139 m.

### 2.5 À quatre distances
45 km : éventail de fils à épaisseur minimale d'écran. 5 km : 72 fils distincts. 50 m : câble, chape d'ancrage. Contact : toron de carbone, boucle double. Câbles et chapes : formes ; tressage : matière.

### 2.6 Écart avec la maquette
Pièce `ice-stays` : 12 câbles au bord seulement. À revoir si le plan est suivi.

### 2.7 `couverture.yaml`
Rien : inclus dans `cables`.

---

## 3. Télescopes de proue

### 3.1 Ce que c'est
Douze grands miroirs adossés à la glace, tournés vers l'étoile visée et les systèmes voisins. [S proue.telescopes_nombre, proue.observatoire_domaine]

### 3.2 Cotes et paramètres
`proue.telescopes_nombre` 12 [S] · `proue.telescopes_diametre` « pourrait dépasser le km » [S, envisagé] · `proue.telescopes_diametre_trace` 1000 m [E] · `proue.telescopes_rayon_cercle` 2200 m [E] · `proue.miroir_geant` 7 km [S, envisagé, non retenu] · creux : 0,08 du diamètre (`maquette.yaml`, `miroir_creux`) [E].

### 3.3 Aspect selon l'auteur
- Micropesanteur, vide, froid, obscurité, appui sur une structure [S proue.conditions_observation].
- Miroir très mince, sans optique adaptative [S sp-c143-005, -006] ; fonctionnement ensemble, en interférométrie [S sp-c143-008].
- **Aucune image** : absents de tous les plans ouverts.

### 3.4 Manques et propositions `[E]`

| Manque | Proposition | Appui |
|---|---|---|
| Structure | Coque réfléchissante mince, en segments hexagonaux, sur un treillis de carbone | Un miroir de 1 km ne se coule pas d'une pièce ; même logique modulaire que la corolle |
| Foyer | Récepteur à 780 m du fond, tenu par des câbles ou un trépied fin | Parabole : f = D² / (16 × creux) = 1000² / (16 × 80) = 781 m |
| Appui | Trois pieds articulés sur des plaques d'ancrage ; 30 à 50 m de dégagement sous le miroir | La glace est prélevée dessous : il faut travailler et redescendre. Orientation fine vers la cible |
| Teinte | Miroir neutre (aluminium ou argent), dos noir mat | Large spectre demandé ; dos sombre contre la lumière parasite |
| Recul | En même temps que la face (liaisons-l06) | Choix arrêté |

### 3.5 À quatre distances
45 km : douze pastilles sur la face. 5 km : coupes, foyers, treillis. 50 m : joints des segments, pieds, passerelle. Contact : surface miroir, reflet du ciel. Coupe, trépied, pieds : formes. Segments : matière. Le reflet doit être celui du ciel réel, sinon le miroir paraît blanc.

### 3.6 Écart avec la maquette
Pièce `telescopes` : coupe nue, sans foyer ni pied, posée à même la glace ; matière `mirror` blanche **avec une émission propre de 0,15** : un miroir n'émet rien, à supprimer ou à dire comme artifice. Cachés dès que la glace change de bout, selon liaisons-c13.

### 3.7 `couverture.yaml`
Rien : inclus dans `proue`.

---

## 4. Radars de proue

### 4.1 Ce que c'est
Paraboles en éveil permanent, posées sur la glace, qui cherchent les corps d'un mètre sur la route. [S radar.position, fs-4537064-026]

### 4.2 Cotes et paramètres
`radar.diametre` 200 m [S] · `radar.nombre_dessine` 12 [E, décision protection-q07] · `radar.rayon_cercle` 3000 m [E] · `radar.puissance` 1 MW [S] · `radar.longueur_onde` 1 µm [S] · `radar.portee_1m2` 30 millions de km [S], 17 au recalcul [D protection-c11].

### 4.3 Aspect selon l'auteur
« De très grandes paraboles », au pluriel, sans dessin. À 1 µm, c'est de l'infrarouge proche : l'instrument ressemble à un **télescope laser**, non à une antenne grillagée.

### 4.4 Manques et propositions `[E]`
- Surface pleine et polie, légèrement dorée (l'or réfléchit très bien à 1 µm ; physique générale) : elle distingue aussi les radars des télescopes.
- Foyer à 156 m (200² / (16 × 16)), émetteur et récepteur sur un trépied ; monture à deux axes, débattement d'un degré au moins (le cône de danger a un demi-angle de 0,38° [D cone_danger.demi_angle]).
- Faisceau invisible. Ne pas dessiner de rayon en vue réaliste.

### 4.5 À quatre distances
45 km : points. 5 km : coupes dorées entre les télescopes. 50 m : monture, trépied, câbles. Contact : panneaux et joints. Mêmes partages entre forme et matière que les télescopes.

### 4.6 Écart avec la maquette
Pièce `radars` : même coupe et même matière que les télescopes, sans monture. Un demi-pas de décalage, correct.

### 4.7 `couverture.yaml`
Rien : `radar` est représenté.

---

## 5. Sphère des métaux

- **5.1** Réserve de métaux à la pointe avant du mât ; nœud des haubans. [S proue.sphere_role, t55774363-059]
- **5.2** `arche.masse_sphere_metaux` 5 Mt [S] ; `proue.sphere_rayon` 70 m [D, mesuré sur un point qui peut n'être qu'un symbole ; fer plein : 53 m] ; `arche.position_sphere_metaux` +12 500 m [D].
- **5.3** Page 20 et `t55774363-01` : point noir. Page 24 : boule grise, même boule à l'autre bout du mât. Page 28 : simple pointe. Idée de 2009 : des panneaux en couches, pour une réserve placée près du centre [S sp-1289-006]. Récits : « sphère des Oboles », où l'on expose les morts [S t53432851-035, fiction].
- **5.4** Propositions `[E]` : empilement de lingots et de plaques arrimés sur une ossature, avec des vides (5 Mt dans 70 m de rayon donnent 3480 kg/m³, soit 44 % du fer : 5×10⁹ kg / 1,437×10⁶ m³) ; teintes de métal mat variées ; collier d'ancrage de douze secteurs pour les haubans. Ne pas polir : c'est un stock, pas un ornement.
- **5.5** 45 km : point. 5 km : boule et éventail. 50 m : plaques, chapes : formes. Contact : métal brut : matière.
- **5.6** Maquette : ellipsoïde lisse, métal 0,9 ; brille trop comme une bille.
- **5.7** Rien à changer dans `couverture.yaml`.

---

## 6. Bouclier d'eau : cône arrière et jupe

### 6.1 Ce que c'est
Coque mince d'eau borée entre la corolle et le corps, contre les neutrons et les rayons gamma. Deux parties : la **jupe**, évasée à 60°, et le **cône arrière**, resserré vers la poupe (noms du projet). Fixe. [S bouclier_eau.definition, role, rotation]

### 6.2 Cotes et paramètres

| Paramètre | Valeur | Confiance |
|---|---|---|
| `bouclier_eau.epaisseur` | 0,5 à 1 m d'eau | S |
| `bouclier_eau.inclinaison_jupe` / `inclinaison_cone` | 60° / 30° | S / D |
| `arche.position_bord_jupe`, `arche.rayon_bord_jupe` | -6290 m, 7230 m | D |
| `arche.position_cone_arriere`, `arche.rayon_cone_arriere` | -12 000 m, 1000 m | D |
| `bouclier_eau.surface_jupe` / `surface_cone` / `surface` | 99 / 152 / 251 km² | D |
| `bouclier_eau.masse_eau` | 0,13 à 0,25 Gt | D |
| `bouclier_eau.paroi_solide` | graphite | S, envisagé (2008) |
| `bouclier_eau.composition` | eau au bore 10 | S |
| `bouclier_eau.position_phases` | poupe, puis proue au freinage | S |

Sans paramètre : recul de 20 m [E geometrie-l03] ; épaisseur totale d'un mètre avec l'enveloppe [E protection-l01].

### 6.3 Aspect selon l'auteur
- « Double cône gris » [S t74653641-017]. Paroi solide, graphite « sans doute le meilleur candidat » [S cs-112268-053, -070].

| Image | Ce qu'on y voit |
|---|---|
| Exposé, page 20 ; `t55774363-01` | Cône et jupe translucides, dégradé du gris au beige ; le cône porte un bord gris. Petit bout du cône **ouvert**. La jupe couvre, de profil, du bord haut jusqu'à l'axe : disque ou jupe vue de côté, on ne peut trancher (protection-q03) |
| `t56998013-01` | Présent dans les quatre configurations, y compris moteurs éteints |
| Exposé, page 28 | Ancien modèle : grand tronc de cône **clair** côté corolle, collerette **brune** ouverte vers l'avant. Sens périmé depuis 2015. Le cône clair répond au film réfléchissant de 2008 [S cs-112268-016] |
| `cs-112268-01`, `fs-4597112-01`, `t42071033-02` | « Collerette » et disque anciens, tournés vers l'avant |

- Aucune nervure, aucun joint, aucune attache sur aucune image.

### 6.4 Manques et propositions

| Manque | Proposition `[E]` | Appui |
|---|---|---|
| Cloisons | Panneaux trapézoïdaux, douze secteurs, subdivisés en caissons d'environ 100 m, joints visibles | 251 km² d'eau ne peuvent former une seule poche : une piqûre viderait tout ; sectionner permet aussi la vidange |
| Attache | Réseau de câbles tendus sur la face côté corps, repris par les haubans | protection-l01 : « tendue par les câbles de la corolle » |
| Passage des haubans | Fentes dans le cône arrière, au droit des douze vides, avec bourrelet | propulsion-l01 |
| Circuit | Collecteurs au bord commun des deux cônes et au petit bout. Diamètre non affirmé | Il faut remplir, vider et recharger en bore ; rien n'est dit (protection-q01, -q02) |
| Couleur | Graphite gris moyen, mat ; face tournée vers les moteurs un peu plus claire | Gris des schémas. Le blanc de la page 28 appartient à l'ancien film |
| Plein ou vide | Aucune différence visible : la paroi est opaque | L'animation de vidange est un choix du projet (propulsion-q11). L'idée de 2008, reverser l'eau dans l'océan, précède le bore ; les schémas de 2026 gardent le bouclier en vol libre |
| Lueur | Ne pas le faire rougeoyer, ni afficher de température | protection-q02, sans réponse. Voir toutefois la question 5 de la fin |

### 6.5 À quatre distances
45 km : silhouette des deux cônes, lame très fine sur la tranche. 5 km : douze secteurs, caissons, fentes, ombre des pétales. 50 m : bord d'un mètre, joints, câbles, interstice de 20 m avec le corps qui défile à 224 m/s. Contact : graphite mat. Secteurs et caissons : matière. Bord épais, fentes, collecteurs, câbles proches : formes.

### 6.6 Écart avec la maquette
- Pièces `rear-cone` et `skirt` : surfaces sans épaisseur, unies, sans bord, double face, gris #8d9196.
- Manquent le bord d'un mètre, les secteurs, les attaches. Les haubans traversent le cône sans fente.
- Vidange : la surface raccourcit à partir du bord du corps ; lisible, mais physiquement ce serait l'eau qui part et l'enveloppe qui se replie. À dire dans le texte.

### 6.7 `couverture.yaml`
Rien à retirer.

---

## 7. Canon électromagnétique (option « envisagé »)

- **7.1** Accélérateur logé le long du mât, côté proue, qui lance de petits projectiles métalliques. [S canon.definition]
- **7.2** `canon.longueur` 10 km [S] ; `canon.vitesse_projectile` quelques km/s [S]. Diamètre : non donné.
- **7.3** Aucun plan. Récits : tube ajouré, serré contre la poutre avant [S t53432851-040, fiction], cicatrice d'un tir, surnom « Balafré ».
- **7.4** `[E]` Tube en treillis de quelques mètres, anneaux de bobines réguliers, de x = +2400 à +12 400 m. Affichable ou non, mention « envisagé » (décision protection-q06).
- **7.5** Invisible à 45 et 5 km sans épaisseur minimale ; anneaux à 50 m ; bobines au contact. Forme instanciée.
- **7.6** Absent de la maquette.
- **7.7** Absent aussi de la liste `couverture.yaml`, qui ne traite que les éléments actuels. Montrable en option. À coordonner avec la fiche du mât.

---

## 8. Cône d'ombre

- **8.1** Volume à l'abri de la lumière et de la chaleur de la corolle. Une droite à 11° touche la corolle, la jupe, le corps et la glace. [S arche.angle_cone_ombre, t42071033-013]
- **8.2** `arche.angle_cone_ombre` 11° [S] ; `arche.rayon_hors_tout` 8000 m [S] ; `arche.position_bord_corolle` -10 200 m [D].
- **8.3** Page 20 et `t55774363-01` : tireté beige, angle écrit « 11° ».
- **8.4** Rien à inventer : c'est un calque, déjà décrit (`cone_ombre`, `calques/protection.yaml`).
- **8.5** Utile à 45 km seulement ; surface transparente ou ligne de coupe.
- **8.6 Point à vérifier** (calcul de la fiche). Les 8000 m sont pris au **milieu** du grand côté du pétale. Les coins sont à √(8000² + 1950²) = 8234 m. Une droite d'un coin au bord de la jupe descend alors de 1004 m sur 3910 m : elle touche la coque à x ≈ +2400 m et passe à r ≈ 3020 m au bout de la glace. Les coins des pétales « voient » donc les 2600 derniers mètres de coque et le flanc de la glace. C'est leur dos qui regarde de ce côté.
- **8.7** `cone_ombre` : reste non matériel ; **montrable comme calque**.

## 9. Cône de danger, sondes éclaireuses

- **9.1** Région à surveiller devant l'arche ; des sondes en gardent la base. [S fs-4537064-024, sonde.eclaireuse_role]
- **9.2** `cone_danger.demi_angle` 0,38° [D] ; `cone_danger.longueur_vol_libre` 67 millions de km [D] ; `sonde.eclaireuse_taille` une dizaine de mètres [D].
- **9.3** `fs-3929258-01` : cône dont l'arche est la pointe, disques de détection qui se chevauchent à la base, flèches rouges pour les poussières.
- **9.4** Schéma hors échelle, mention obligatoire (liaisons-l09). Une sonde de près : parabole de 10 m, propulseur à plasma, réservoir [S sonde.eclaireuse_architecture] ; agencement `[E]`.
- **9.5** Invisible aux quatre distances : la base est mille fois plus loin que toute vue de l'arche. Jamais en vue réaliste.
- **9.6** Absent de la maquette ; le calque `cone_de_danger` est défini.
- **9.7** `cone_danger` : calque. `sonde` (« plus_tard ») : reste absente de la vue réelle, montrable dans un schéma.

### Récapitulatif `couverture.yaml`

| Élément | Après P3 | Raison |
|---|---|---|
| `cone_ombre`, `cone_danger` | absents comme pièces | non matériels ; calques |
| `sonde` | absent | à des millions de km, pas « des milliers » comme l'écrit le fichier |
| `canon` | option | « envisagé », jamais dessiné |
| `communications` | absent, sauf repère | émetteur de 2 m à la pointe arrière du mât |
| `risques` | absent | sujet, pas objet |

---

## Le ciel vu de l'arche

### Ce que dit l'auteur `[S]`
- Il ne décrit pas ce ciel (mission-l04). La coque n'a pas de hublot [S t75582952-004].
- « Fort effet Doppler » et forte aberration [S fs-3927578-015] : vrai pour des instruments, pas pour l'œil (ci-dessous).
- Ses rendus : fond étoilé générique. `t16839090-03` a un ciel brun sombre, très dense, avec des aigrettes sur les étoiles vives ; `fs-5744621-04`, le même genre de fond. Aucune constellation identifiable : à ne pas copier.

### Où sont le Soleil et la cible `[D]`

| | Vers Epsilon Eridani | Vers Proxima |
|---|---|---|
| Droit devant (+x) | AD 53,2°, déc. -9,5° (Éridan) | AD 217,4°, déc. -62,7° (Centaure) |
| Droit derrière (-x), le Soleil | AD 233,2°, déc. +9,5° (Serpent) | AD 37,4°, déc. +62,7° (Cassiopée) |
| Cible par rapport au plan de la Voie lactée | latitude galactique -48° : la bande traverse le ciel de biais | latitude galactique -2° : **la bande s'étire de la proue à la poupe** |
| Cible par rapport au plan des planètes | -28° | -45° |

- Coordonnées : `ciel.etoiles` ; angles : calcul de la fiche à partir des pôles galactique et écliptique usuels. Trajet supposé rectiligne ; il l'est à mieux que 0,2° après un siècle (5,2 UA sur 2100).
- L'arche ne se retourne pas : le Soleil reste à la poupe et la cible à la proue pendant tout le voyage.
- **Roulis** autour de l'axe : indéterminé. Il faut le fixer `[E]` ; proposition : nord galactique vers le haut des vues par défaut.
- Dans le repère du corps, le ciel tourne en 2 min 22 s ; dans le repère fixe, il est immobile.

### Éclats `[D ciel.eri_eclats, ciel.proxima_eclats]`

| Moment | Soleil | Cible | Plus brillant |
|---|---|---|---|
| Epsilon Eridani, an 120 | -9,3 | 3,7 | Soleil |
| an 535 | -1,7 | 3,4 | Sirius passe devant |
| an 670 | -0,5 | 3,1 | Sirius (-1,9) |
| an 1090 | 1,5 | 1,3 | Sirius |
| an 1430 | 2,2 | -1,8 | la cible |
| an 1700 | 2,4 | -13,2 | la cible |
| Proxima, an 310 | -3,0 | 10,6 | Soleil |
| an 449 | -1,4 | 9,9 | Alpha du Centaure prend la tête |
| an 768 | 0,2 | 6,0 | Proxima devient visible |
| an 929 | 0,4 | -7,0 | Proxima dépasse Alpha |

- Déplacements d'étoiles proches : Sirius 79°, Procyon 54°, Véga 14° vers Epsilon Eridani ; Alpha du Centaure 58°, Sirius 27° vers Proxima ; Orion lointain moins d'un degré [D ciel.constellations]. Il faut donc des étoiles en **trois dimensions**, non une image fixe.

### Effet de la vitesse

| | 3000 km/s (v/c = 0,0100) | 2040 km/s (0,0068) |
|---|---|---|
| Décalage maximal, à angle droit | 0,57° [D ciel.aberration_max] | 0,39° |
| Couleur, avant et arrière | ±1,0 % [D ciel.doppler_max] | ±0,7 % |
| Une étoile de 5772 K paraît à | 5830 K devant, 5715 K derrière | 5811 K et 5733 K |
| Éclat, avant et arrière (facteur D⁴, toutes longueurs d'onde) | ±0,04 magnitude | ±0,03 |

- Deux dernières lignes : calcul de la fiche. Rien n'est visible à l'œil : **aucun effet de « vitesse lumière »**. Formule pour l'appliquer quand même : cos θ' = (cos θ + β) / (1 + β cos θ).

### Selon la phase
- A1 et A2 : le jet couvre la direction du Soleil ; A3 : celle de la cible. Atténuer les étoiles dans cette direction (mission-l04).
- Corolle allumée dans le champ : aucune étoile ne serait visible pour un œil ou un appareil réglé sur elle (bilan plus bas).
- B : le seul moment d'un beau ciel, sur 360°.

### Dessiner un vrai ciel
Vérifié en ligne pendant cette fiche, sauf mention contraire.

| Source | Contenu | Licence | Avis |
|---|---|---|---|
| Bright Star Catalogue, 5e éd. (Yale, V/50 au CDS) | 9110 objets, jusqu'à magnitude 6,5 environ | **Aucune licence explicite trouvée : à vérifier** | Juste le nombre utile ; distances souvent anciennes ou absentes : à vérifier |
| HYG 4.x (codeberg.org/astronexus/hyg) | 119 614 étoiles ; compilation d'Hipparcos, Yale et Gliese | CC BY-SA 4.0 | Distances et positions 3D incluses (de mémoire : à vérifier). Le partage à l'identique s'applique au fichier dérivé : compatibilité avec la licence du dépôt à vérifier |
| Hipparcos (ESA, I/239 au CDS) | environ 118 000 étoiles avec parallaxe (de mémoire) | à vérifier | La source première pour les distances |
| NASA « Deep Star Maps 2020 » | Carte du ciel entier, 1,7 milliard d'étoiles ; fond de Voie lactée en coordonnées célestes ou galactiques, aussi sans les étoiles brillantes | Règle générale de la NASA : pas de droit d'auteur aux États-Unis, crédit demandé. Pas de mention propre à cette carte trouvée : à vérifier (données Gaia) | Le meilleur candidat pour la Voie lactée |

- Quantité : environ 9000 étoiles à l'œil nu. La maquette en tire 5000 : le coût change peu.
- Poids (calcul de la fiche) : 9110 étoiles × 10 octets (position sur 3 × 2, magnitude absolue sur 2, couleur sur 2) = 91 ko avant compression. Un fichier texte fusionnable pèserait quelques centaines de ko.
- Voie lactée : image de basse résolution, 2048 × 1024, sans étoiles brillantes ; poids de l'ordre de quelques centaines de ko, à mesurer. Elle ne change pas pendant le voyage : 10 années-lumière sont négligeables devant des milliers.
- Ajouter à la main le Soleil, qui manque aux catalogues, et Proxima si le seuil de magnitude l'écarte.
- Calcul à chaque date : direction = position de l'étoile - position de l'arche ; magnitude = M + 5 log₁₀(d / 10 parsecs).
- Mouvement propre négligé, comme dans `ciel.constellations`.

| Partie | Confiance |
|---|---|
| Positions, distances, éclats, aberration, Doppler | `déduit` (catalogue et calcul) |
| Roulis, taille et halo des points, exposition, intensité de la Voie lactée | `extrapolé` |
| Ce qui vient de l'auteur | le trajet, les vitesses, l'absence de hublot |

---

## La lumière du dehors

### Bilan chiffré
Valeurs de référence (physique générale, hors sources) : Soleil à 1 UA 1361 W/m² et environ 128 000 lux hors atmosphère ; pleine lune 0,25 lux ; nuit sans lune sur Terre environ 10⁻³ lux, lueur de l'air comprise ; œil adapté à la nuit : seuil vers 10⁻⁶ cd/m², couleurs perdues sous 10⁻² environ.

**Étoiles et Voie lactée.** Lumière stellaire moyenne, environ cent étoiles de magnitude 10 par degré carré, soit 7×10⁻⁵ cd/m². Une face qui voit la moitié du ciel reçoit π × 7×10⁻⁵ = **2×10⁻⁴ lux**. Ordre de grandeur, constant pendant tout le voyage.

**Soleil**, 128 000 / d² (d en UA ; 1 al = 63 240 UA ; distances d'après la loi de A1, vers Epsilon Eridani) :

| Moment | Distance | Éclairement | Comme |
|---|---|---|---|
| Chantier, Départ | 5,2 UA | 4700 lux (50 W/m²) | un jour couvert |
| an 18 | 65 UA | 30 lux | une rue éclairée |
| an 60 | 730 UA | 0,24 lux | une pleine lune |
| an 120 | 3000 UA | 0,014 lux | un vingtième de pleine lune |
| an 300 | 0,37 al | 2×10⁻⁴ lux | autant que les étoiles |
| an 447 | 1 al | 3×10⁻⁵ lux | un septième des étoiles |
| an 1500 environ | 10 al | 3×10⁻⁷ lux | une étoile parmi d'autres |

- Vérification : à 1 al, 128 000 / 63 240² = 3,2×10⁻⁵ lux ; à 10 al, cent fois moins.
- Direction : le Soleil est à la poupe. Il éclaire la face arrière de la corolle et du cône ; la jupe, plus large que le corps, met celui-ci à l'ombre dès que l'axe est aligné.
- Le jour du Départ, l'alignement n'est pas acquis : la cible est à 28° (ou 45°) du plan des planètes. Sauf orbite très inclinée, le Soleil éclaire alors la coque de biais. À 28°, l'ombre de la jupe s'arrête vers x = -6290 + 2230 / tan 28° = -2100 m : les sept dixièmes avant de la coque sont au soleil. **Seul moment du voyage où un vrai soleil modèle l'arche.**

**Corolle allumée.**
- Flux : 10 PW / 204 km² = 49 MW/m² [D corolle.densite_puissance], soit 5400 K au recalcul. C'est un **maximum**, qui suppose toute la puissance perdue en chaleur.
- Luminance d'un corps noir à 5400 K : 1,4×10⁹ cd/m², celle du Soleil à peu près.
- À 45 km, puissance supposée répartie dans toutes les directions : 10¹⁶ / (4π × 45 000²) = 390 kW/m², soit 290 fois le plein soleil. Personne ne regarderait cette vue à l'œil nu.
- Cône arrière : la face des moteurs le regarde sous 60°. Facteur de forme d'un dièdre : (6000 + 8060 - 7260) / (2 × 6000) = 0,57 ; il reçoit au plus 0,57 × 10¹⁶ / 152×10⁶ = 37 MW/m². Il paraît **éblouissant**, environ un quart de la luminance des moteurs avec un graphite qui renvoie 30 %.
- Coque et glace : **rien en direct**, elles sont dans le cône d'ombre. Restent la diffusion par le jet, non chiffrable (brillance non évaluée [S cs-108134-008]), et le dos des coins de pétales (8.6).
- Ce qui manque : la part réellement rayonnée, le partage entre face et dos des pétales, la température du dos, la brillance du jet, la cadence des tirs.

**Corolle éteinte.** Sous 800 K environ, plus de lueur visible. Le refroidissement est rapide : pour 100 kg/m² de carbone (hypothèse de la fiche, aucune masse n'est donnée), 100 × 1500 / (3 × 2σ × 800³) ≈ 15 min. Même cent fois plus lourde : un jour. En vol libre, la corolle est noire à l'œil pendant toute la phase B.

**Rayonnement propre.** Coque à 288 K : 390 W/m² vers 10 µm [D evacuation_chaleur.flux_corps]. C'est de très loin le premier flux du vol libre, mais sa part visible est nulle en pratique (luminance calculée : 10⁻²³ cd/m²). Glace à 213 K au plus : 117 W/m² au plus.

**Lumières de bord.** Feux de position des récits [S t30547516-084] ; aucune autre source décrite sur la face externe. Un feu de 1 candela donne 10⁻⁴ lux à 100 m : autant que le ciel.

### Ce que verrait l'œil en vol libre, moteurs éteints

| Surface | Luminance (albédo × 7×10⁻⁵ cd/m²) | Perception |
|---|---|---|
| Ciel moyen | 7×10⁻⁵ | fond étoilé |
| Glace, albédo 0,5 (hypothèse) | 3,5×10⁻⁵ | tache gris pâle, sans couleur ni détail, après longue adaptation |
| Bouclier d'eau, 0,3 (hypothèse) | 2×10⁻⁵ | masse grise à peine plus sombre que le ciel |
| Coque, 0,04 (hypothèse) | 3×10⁻⁶ | proche du seuil : un **trou noir découpé dans les étoiles** |

**Conclusion** : on ne verrait pas l'arche, mais son contour, là où les étoiles manquent. Le rendu de l'auteur `t16839090-03` et sa phrase [S t16839090-005] disent la même chose moteurs allumés : seuls ressortent les pétales.

### Options de représentation (non tranchées)

| Option | Montre | Cache ou fausse | Dette de vérité |
|---|---|---|---|
| A. Œil nu strict | Silhouette contre les étoiles ; corolle seule quand elle marche | Toute la matière, tout le détail de P3 | Aucune |
| B. Longue pose assumée | Glace, bouclier d'eau et relief, sous la lumière diffuse du ciel réel ; Voie lactée éclatante | Pas d'ombre franche : relief doux. Coque encore sombre | Faible. Repère : glace à 6400 ISO et f/2, 12,5 × 4 / (6400 × 3,5×10⁻⁵) = 220 s ; coque, trois quarts d'heure |
| C. Lumière d'appoint (maquette) | Tout, avec des ombres lisibles | Laisse croire à un soleil proche | Forte si elle n'est pas dite. Actuellement : direction (-0,35 ; 0,45 ; 0,82), intensité 1,2, ambiante 0,35 |
| D. Lueur de la corolle seule | Contre-jour spectaculaire sur cône, intérieur de la corolle et haubans | Coque et glace noires ; rien en vol libre | Faible en A1, A2 et A3 |
| E. Soleil réel au Départ | Lumière dure, unique, juste, de l'an 0 à quelques décennies | Décroît vite ; à relayer par B ou C | Nulle |
| F. Projecteurs de bord | Détails proches, à 50 m et au contact | Objets que l'auteur ne décrit pas | À dire comme un choix |

- Les options se combinent : E au Départ, D moteurs allumés, B ou C en vol libre, A comme bascule « à l'œil nu ».
- L'écart entre corolle et coque au ciel étoilé est de l'ordre de 10¹⁴ : **aucune exposition unique ne montre les deux**. Une image où l'on voit la corolle, la coque et les étoiles est toujours une composition.
- À soumettre avec images : même vue en A, B et C, en vol libre, puis D moteurs allumés.

---

## Parcours guidé et points d'intérêt

| Titre | Ce qu'on y voit | D'où | État |
|---|---|---|---|
| La carrière de glace | Gradins, hexagones, blocs prélevés en symétrie | x 9300, r 3600, vers la face (+8570 m à cette date) | an 100 |
| Le puits du mât | Le mât qui plonge dans 8 km de glace, galeries | x 10 400, r 420, vers -x | an 0 |
| Entre la glace et le monde | La voûte du récit : vide de 1050 m environ entre la glace (x 4120) et le fond (x 3070) à ce rayon ; feux de position | x 3600, r 3500 | an 0 |
| La montagne disparue | La même vue à quatre dates | 20 km de la proue | ans 0, 200, 380, 670 |
| L'observatoire (point existant à enrichir) | Miroirs, foyers, reflet du ciel | point `telescopes` | an 0 |
| Le nœud de proue | La sphère et l'éventail des 72 câbles | point `sphere-metaux` | an 0 |
| À l'ombre de la jupe | Bord d'un mètre, coque qui défile, corolle de l'autre côté | x -5600, r 7000 | an 100, moteurs allumés |
| Ce que l'œil verrait | Bascule de l'appoint vers l'œil nu | 45 km, de profil | an 800 |
| Le Soleil devenu étoile | Regard vers la poupe, Soleil repéré | derrière la corolle éteinte | an 670 |
| La route | Regard vers la proue ; cible invisible vers Proxima | pointe avant du mât | selon voyage |
| Le cône de danger | Schéma hors échelle, mention visible | calque | vol libre |

---

## Questions

Pour le responsable du projet :
1. Quelle lumière du dehors, selon les options A à F ? Images à l'appui.
2. Haubans de proue : suivre les six rayons d'attache du plan (72 câbles proposés) ou garder douze câbles au bord ?
3. Glace : blanc gris légèrement bleuté, ou bleu franc des schémas ?
4. Feux de position sur la glace, avec la mention « d'après un récit » ?

Points de documentation à vérifier (rien n'a été corrigé) :

5. **Cône arrière.** S'il reçoit jusqu'à 37 MW/m², une paroi noire s'équilibrerait vers 4300 K en rayonnant par ses deux faces : plus que ce que supporte le graphite (sublimation vers 3900 K, physique générale). Cela s'ajoute aux 14 MW/m² de neutrons de protection-q02. La valeur est un maximum ; le problème reste à poser à l'auteur.
6. **-60 °C.** Valeur de l'auteur. Dans le vide, la glace à 213 K perdrait environ 46 m **par an** (pression de vapeur 1,1 Pa, formule de Hertz-Knudsen, calcul de la fiche). Pour perdre moins d'un mètre par siècle, il faut rester sous 160 K environ (-113 °C).
7. **Face de la glace tournée vers le corps.** Si le fond avant est tiède, il lui envoie jusqu'à 390 W/m², et la glace, bon isolant à cette échelle, se réchaufferait en surface. Un écran réfléchissant semble nécessaire ; aucune source. Température des fonds inconnue (energie-l07).
8. **Coins des pétales** : à 8234 m de l'axe, ils dépassent de 234 m le rayon hors tout et du cône d'ombre (8.6). Les 8000 m sont-ils au milieu du grand côté ou aux coins ?
9. **Blocs de glace et Moyeu** : le passage « le long du mât » n'offre que 60 m. Confirmer que les blocs passent par l'intérieur, et non autour du corps.
10. « Bord » de la face avant dans `cables.haubans_proue` et documents 09 et 18 : contredit par la page 20 (2.3).
11. Dans `couverture.yaml`, les sondes sont dites « à des milliers de kilomètres » ; la documentation dit 67 millions.
12. Questions déjà posées à l'auteur et qui pèsent sur ce groupe : protection-q01, -q02, -q03, -q04, liaisons-q02, carburant-q02.

Non vérifié :
- licences du Bright Star Catalogue, d'Hipparcos et de la carte de la NASA ;
- toutes les images d'utilité 3 antérieures à 2013 n'ont pas été rouvertes : elles montrent des configurations remplacées.
