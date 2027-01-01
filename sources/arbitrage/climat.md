# Note au rédacteur : climat, écosystème et éclairage

## L'essentiel

1. Le soleil de l'arche est un grand cylindre lumineux, le fuseau solaire, posé autour du col sur l'axe du corps. Il est fait de diodes. Vu du sol, il est au zénith et ne bouge jamais.
2. Il a 1000 m de diamètre, un peu plus au milieu. Sa longueur est de 2800 m sur les plans de 2015 et 2019, contre 1200 m dans le dernier texte (2011).
3. Il donne 125 GW, soit 400 W/m² au sol, le jour. La nuit tombe partout en même temps et la même puissance nourrit les fibres des parois. Cycle de 24 h, saisons par la durée du jour.
4. Trois voiles transparents, à 0°, 120° est et 120° ouest, montent des crêtes de 600 m jusqu'au fuseau. Ils ferment trois compartiments de 120° : chaud et humide, tempéré, chaud et sec.
5. Au milieu du tempéré, une tente froide de 3,2 km sur 10 abrite toundra, glace et taïga, sous -10 °C.
6. La lumière est maximale au voile de 0° et presque nulle à la tente. La pluie est maximale juste à l'est de ce voile et diminue vers l'est jusqu'à 60° ouest.
7. L'air est celui de la Terre : 1013 hPa au sol, 755 hPa au ras du col. On respire partout.
8. Les fonds nord et sud portent un voile opaque qui rediffuse le bleu : c'est le ciel. Au zénith, autour du fuseau, on voit l'autre côté de l'arche à 10 km.
9. Le climat « reste à fixer par un calcul » (t34462191-004). L'auteur ne sait pas s'il peut pleuvoir naturellement.
10. Douze à quinze biomes sur le sol ; un million d'espèces, doublées dans le Moyeu par les alvéoles de l'arche de Noé.

## Réglages pour la scène

| Objet | Réglage | Confiance |
|---|---|---|
| Fuseau | cylindre r = 550 m aux bouts, 670 m au milieu (500 et 620 m chez l'auteur, climat-c17), x de -1400 à +1400 m | extrapolé pour les rayons, déduit pour la longueur |
| Aspect du fuseau au zénith | 11 à 14° de large sur 35° de long, axe nord-sud ; luminance vers 1e6 cd/m² | déduit |
| Lumière de jour | 400 W/m² en moyenne (vers 80 000 lux), 920 au voile de 0° | sourcé ; déduit |
| Ombres | verticales à l'équateur, inclinées jusqu'à 45° vers les bords ; immobiles ; pénombre de 0,2 m par mètre de hauteur d'est en ouest, 0,6 m du nord au sud | déduit |
| Bords nord et sud | fuseau entier visible jusqu'à 3850 m de l'équateur, plus rien après 4950 m | déduit |
| Teinte | 6000 K, infrarouges coupés | sourcé |
| Nuit | fuseau éteint, noir complet, partout à la fois | sourcé |
| Air | 1,225 kg/m³ au sol, 25 % de moins au col | déduit |
| Nuages | de 1300 à 3500 m, surtout de 0 à 60° est | déduit d'un schéma |
| Voiles | transparents ; ruissellement sur la face humide | sourcé |

Valeur de l'éclairement et de la pluie selon la longitude, 1 au maximum :

| Longitude | 0° | 30° est | 60° est | 90° est | 120° est | 149 à 186° | 150° ouest | 120° ouest | 90° ouest | 60° ouest | 30° ouest |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Lumière | 1 | 0,80 | 0,60 | 0,40 | 0,19 | 0 | 0,12 | 0,28 | 0,44 | 0,59 | 0,80 |
| Pluie | 1 (côté est) | 0,90 | 0,80 | 0,70 | 0,60 | 0,50 à 0,38 | 0,30 | 0,19 | 0,09 | 0 | 0 |

Ce sont les droites du schéma climatique, mesurées. Le profil est un « gradient » de principe. Choix du projet (climat-q05) : exact dans le calque de données, adouci à l'écran par `source_lumineuse.rendu_plancher`. Aube et soir rougis pendant une heure (climat-q06).

Biomes de la carte de 2020, d'ouest en est. Distances à l'équateur en kilomètres, nord positif. Couleur : celle de la carte.

| Biome | Longitudes | Nord-sud | km² | Climat écrit | Couleur |
|---|---|---|---|---|---|
| Prairies et broussailles de montagne | flanc ouest du relief de 120° ouest | -4 à +4 | 5 | alpin | vert pâle |
| Prairies et savanes tempérées | 112 à 61° ouest | +1,2 à +4,5 | 12 | tempéré semi-aride | jaune |
| Méditerranéen | 112 à 32° ouest | -2,5 à 0 | 10 | tempéré chaud, pluies d'hiver | mauve |
| Déserts et broussailles arides | bords nord et sud ; 27 à 9° ouest | -4,6 à +4,5 | 16 | tempéré à tropical, aride | brun |
| Forêt tropicale humide | 10 à 66° est | -4,6 à +4,5 | 21 | humide | vert très sombre |
| Mangrove | 24 à 107° est | -2,5 à +1,6 | 11 | inondé d'eau salée | vert moyen |
| Savane tropicale | 48 à 107° est | +1,7 à +4,6 | 10 | semi-aride | ocre olive |
| Savane inondée | 57 à 107° est | +1,2 à +2,5 | 3 | inondé | gris-vert |
| Conifères tropicaux | 66 à 91° est | -4,6 à -2,1 | 4 | semi-humide | olive clair |
| Forêt tropicale sèche | 90 à 107° est | -4,6 à -2,1 | 3 | non écrit en 2020 | olive sombre |
| Feuillus tempérés | 124 à 141° est ; 159 à 128° ouest | -4,6 à +4,5 | 19 | humide | vert clair |
| Conifères tempérés | 139 à 151° est ; 170 à 159° ouest | -4,6 à +4,5 | 8 | froid, humide | vert franc |
| Toundra | sous la tente | -1,2 à +4,6 | 9 | sec | turquoise pâle |
| Champs de glace | sous la tente, deux hexagones | +2,6 et +0,3 | 1 | non écrit | bleu très pâle |
| Taïga | sous la tente | -2,6 à -0,8 ; -4,6 à -3,3 | 7 | subarctique humide | bleu-vert sombre |

Temps qu'il fait, plantes et animaux, milieu par milieu : tables du projet dans `ecosysteme.temperatures`, `.humidite`, `.pluie`, `.vent` et dans `docs/arche/milieux/milieux.yaml` (climat-l01, -l03, -l05 et -l08 comblées).

## Plan proposé

Deux documents : « Lumière, ciel et climat » (sections 1 à 6) et « Écosystème et arche de Noé » (sections 7 à 9).

**1. Le fuseau solaire.** Définition et noms : t75583650-001, t58487733-007 à -010, sn-anneau-solaire-001, -013 à -015, t30748051-003, -004. Cotes : sn-anneau-solaire-009 à -018, sp-1248-006 à -014, t55774363-035, climat-c01 et c02. Pourquoi renflé : sp-1248-009. Éléments : sp-1248-015 à -032, sp-1248-057 à -066 et l'image `sp-1248-01.png`, à redessiner (plaque de diodes vers le sol, radiateurs sous une lame d'eau, tube étanche, moteurs linéaires, tube télescopique réfléchissant sur ses deux faces). Refroidissement : sn-anneau-solaire-028, -029, fs-1802216-009, -010. Alimentation électrique depuis le Moyeu : sp-1248-005, fs-1445172-014, t27342949-021, -022, t47342615-005, -011 à -013. Matrice assemblée à partir du Moyeu : t57003057-018. Surface doublée en 2013 : fs-4597112-007.

**2. Quelle lumière.** Exigence, tout du Soleil : fs-303770-001, sn-anneau-solaire-011, t12001727-001, t58053251-066 (pas d'éclairage rasant). Puissance : sn-anneau-solaire-003 à -007, t53454518-001, -002, t42070447-002 à -004, sp-843-034, cs-6669-046, sn-arche-interstellaire-article-441 (1 % du carburant), avec climat-c03 et le recalcul des 4e21 J. Spectre : sp-1248-016, -017, t27342949-015, -016, sp-1332-018 à -024, fs-1798415-006, sp-280-001, fs-1802216-001, -003. Pleine insolation : sp-1248-033. Aspect : sp-1248-022 à -025, cs-109766-001, -002, -017, -018, t75583650-002, -003. Pénombre : sn-anneau-solaire-012, t9096253-027. Pilotage fin : sp-1248-028 à -034, fs-1798415-003, t58487733-010, -011. Pourquoi des diodes : t9942429-001 à -006, sp-277-002, -040, -041, sp-280-002, sp-275-005 à -009. Pourquoi pas la lumière des moteurs : sp-867-009 à -016.

**3. Jours, nuits, saisons.** t9946941-001 à -009, t9950631-001 à -003, sp-277-046 à -049, fs-3739425-005 à -008, sp-ce56931-042 à -044, sp-1316-012, t43299857-006, -007, t9942429-011 à -013. Conséquence de l'arrêt : t43299857 (noir, mort de l'écosystème). Coucher de soleil, resté sans solution : fs-357519-003. Extinction partielle au-dessus des sorties de bureau, envisagée : t10124290-007. Ronde de l'océan et éclairement : t9946941-011.

**4. Trois compartiments et une tente.** But, des extrêmes plutôt que des voisins : t27738732-001 à -008, sn-sol-de-l-arche-109 à -115, fs-333904-004 à -008, t9995611-003 à -008, t9946866-005 à -020, t33454126-035 à -041. Longitudes : t58487733-029, -072 à -075, -091, -108, -125. Reliefs, à renvoyer au document du sol : t58487733-003 à -005, sn-sol-de-l-arche-116 à -130 ; noms « Atlas » et végétation étagée, sp-1332-002 à -011, fs-4536149-020, -021. Voiles : t58487733-002, -036 à -039, t58488065-001 à -003, t27738732-022 à -047, sn-sol-de-l-arche-130 à -154. Dire que chaque voile s'incline vers l'ouest en montant, et que les couleurs des schémas sont des repères. Eau et infrarouges, avec les flèches de `t58487733-01.png` : l'eau va du sec vers l'humide au voile de 0°, du tempéré vers l'humide à 120° est, du sec vers le tempéré à 120° ouest, et sort de la tente ; les infrarouges sont renvoyés vers le côté chaud. Pistes : porosité à l'effet Peltier (fs-2539699-003 à -005), vapeur traversant sans se condenser (sn-sol-de-l-arche-145), photovoltaïque infrarouge (t27738732-040, -041). Tente : t58487733-046, -047, -087 à -089, -111 à -114, t58488065-004, -005, fs-2539699-009, -010, t53454518-014, t53444368-016.

**5. Le ciel.** Voile du ciel : t58487733-012, -013, t33454126-042 à -051, fs-3737252-031 à -035, t17421340-005, -006, t17527523-006, t43299857-020, -021, sp-ce225-001. Vue du sol : t75583650, message entier ; t17421340-004, t7643861-009, sp-c8267-009. Toit froid : ce que c'est et pourquoi l'arche n'en a pas naturellement, cs-40270-004 à -006, t33454126-032, fs-313959-004 à -006, t9096253-029, t10099649-005, t9946866-002, sp-article-fr-224, fs-4595042-009.

**6. L'air, le vent, la pluie.** Pression : sn-atmosphere-de-l-arche-001 à -012, t10099649-001 à -009, t33711467-003 à -007, fs-1798374-001 à -006. Volume : fs-4536149-003. Fuite par une brèche, à renvoyer à la protection. Circulation : t58487733-044, -045, t27738732-062, -065, fs-3737252-121, -122, t24368304-001, t58493698-001 à -003. Vent : t33454126-030, -046 ; dire que l'air au sol va vers l'ouest sur le schéma. Le calcul de 2008, en encadré daté : fs-1797770-006 à -030, sp-1253-015 à -032, fs-1802574-003 à -008. Pluie voulue, exigences : t58053251-080, cs-40270-002, -003, fs-313959-011, t8538514-013. Question ouverte : t58053251-081, t33454126-047, fs-2541886-001. Solutions successives : aspiration de vapeur par la double paroi (cs-40134-018 à -027, sp-ce228-017 à -025), vapeur des turbines (sp-722-008, -069, t11770678-072 à -074, fs-3737342-011), eau relâchée par les parois hexagone par hexagone (fs-2541886-002 à -005, t16918106-044), évaporation dans l'interparoi (t30748051-026 à -028), système de précipitation (t60093543-011). Où il pleut : t58487733-017, -049, -052, -056, sn-sol-de-l-arche-155. Orages : t9043500-001 à -008.

**7. Les milieux.** Principe : fs-3739425-001 à -004, t53525291-013, -014, fs-303813-001 à -004, sn-sol-de-l-arche-086 à -095, t53446244-005 à -010, t75584527-001 à -010. Table des biomes ci-dessus, avec t58487733-018 à -023, -093 à -100, -109 à -120, -126 à -133 et sn-interieur-de-l-arche-065 à -082. Comment on règle un milieu : t16547748-036, fs-2542856-001, t33436839-026, t14471860-010 à -020. Océan peu profond, donc peu d'espèces de pleine mer et de fond : sn-sol-de-l-arche-095, t9096253-018 à -022, t17421340-012 ; faune des fibres, envisagée : sn-sol-de-l-arche-096 à -100. Sol planté d'arbres et de buissons : t58510205-019, t50363041-002. Ambiance recherchée : t37812523-006, t7647755-003 à -007.

**8. Les animaux et la conduite du vivant.** Citées par l'auteur : t60081806-006, t7641741-011, t8516125-023, t53449361-004, -005. Grands animaux : t27432118-001 à -014, t47930901-018 à -023, t58495015-009, t69778497-001 à -010, fs-4556507-033, t58557802-014. Oiseaux : t17452161-002, t33711338-030 à -032. Grand écosystème plus facile à tenir qu'un petit : t54554314-001 à -012, sp-847-001 à -012 ; attention, l'auteur écrit une fois l'inverse dans la même phrase. Ni pompe ni filtre : t54554314-004, à opposer aux interventions quotidiennes de t47367513-007 à -009, t63121464-001, -002, t63140159-011 à -013, t72960090-006, -007. Rotation des espèces : sn-sol-de-l-arche-092, -093, t7722429-004. Mise en place : t17452161-003 à -014, t47342615-008, -009, t59544181-001 à -006. Énergie de la photosynthèse : fs-308420-008, sp-1332-014 à -017. Mort et recyclage : t17628811-001. Pas de volcan : fs-4095612-002.

**9. L'arche de Noé.** t44357407-001 à -031, t44367027-001, -002, fs-5744626-003 à -026, fs-5745436-001 à -005, t57003057-029 à -031, t58497490-001 à -003, t63140159-014, t73341136-004, -005 (rotation par couches, pour que les espèces ne vivent pas en apesanteur : t73341136, 2025, envisagé). Banque cryogénique : sn-sol-de-l-arche-091 ; numérique : t53446244-004. Passage par les aires d'assemblage : voir construction.

**Récits**, à citer comme tels : pluie sur commande par une rampe de gicleurs, une heure pour s'installer (t30580989-061 à -067), voile arctique argenté (t30580989-020), tunnel transparent sous la tente (t30580989-022 à -024), rizières et buffles (t30580989-050 à -057), planeurs autour du fuseau (t30532391-095, -097).

## Chronologie

- **2005-07** : Râ, plasma à 6000 K en bout de cylindre, calotte mobile pour les saisons ; pôle chaud à l'arrière, froid à l'avant (fs-303813-008 à -029, fs-304115-004 à -040, fs-304163-009 à -012).
- **2006-02 à 2006-06** : lumière prise aux corolles, 60 puis 120 petits soleils, fibres optiques (t8538514-019, -020, t8719593-015 à -025, fs-670715-001 à -013, fs-671148-001 à -006). « Piano climatique » de douze secteurs autour du tour (t8501972-001 à -014).
- **2006-11** : anneau de diodes sur le moyeu, jour synchrone (t9942429, t9944471, t9946941).
- **2008-06** : description complète de l'anneau, forme de fuseau (sp-1248).
- **2008-07** : calcul des quatre bandes, à 30, 10, -10 et 10 °C (fs-1797770).
- **2008-10** : première carte des biomes ; un voile chaud, une tente froide (t16547748).
- **2009-03** : schéma climatique (t17937843) ; expliqué sur Futura en septembre (fs-2539699).
- **2011-08 et 2011-09** : trois voiles à 120°, trois reliefs, carte refaite (t27432118, t27738732, t27805536-001).
- **2013-02** : voile du ciel sur les fonds et ses trois fonctions (t33454126-042 à -045). Annoncé en 2009 (t17421340-005).
- **2015-12** : arche de Noé dans le Moyeu (t44357407) ; un million d'alvéoles en 2019.
- **2015-09** : fuseau long sur l'exposé (t43183187-01.pdf, page 20), repris sur le plan de 2019 (t55774363-01.png).
- **2020-01** : état actuel, texte et sept images (t58487733) ; voiles transparents (t58488065).
- **2025-11 et 2026-11** : 200 W/m² au sol ; « grand cylindre lumineux qui barre le ciel » ; ni route ni culture au sol.

## À écarter

- **Râ, canon solaire, barillet, bouclier hémisphérique, talus, soleils des corolles** : 2005 et 2006. L'auteur les republie en 2019 comme abandonnés (t58053251-012 à -101).
- **Douze zones** et quatre bandes sans cloison. **Tropopause et stratosphère** des premiers schémas.
- **Forêt la tête en bas** sur les flancs (t7643861-011 à -013) : remplacée par le voile du ciel.
- **350, 235, 370 W/m² et 250 GW.** Dans les bilans d'énergie de 2016, 120 W/m² est un ordre de grandeur.
- **Rapport 180** pour l'étendue du fuseau, et « on peut le regarder en face ».
- **Descente deux fois plus longue** que la montée : lecture fautive de l'image.
- **8500 mm de pluie** : eau disponible, non pluie prévue.
- **2 cm/s** : ce n'est pas le vent.
- **400 km³ d'atmosphère** (t17452161-001) : même mois, 600 km³ ailleurs.
- **« Diamètre de la moitié du rayon »** pour les boucles d'air (t27738732-062) : c'est leur rayon ; mesuré, 0,7 fois le rayon du corps de diamètre.
- **1 % d'écart de pression** (fs-315059-004) : calcul faux de 2005.
- La liste des écorégions par biome (sn-interieur-de-l-arche-049 à -081) décrit la Terre.

## Nomenclature

- **`tente_froide` et `voile_ciel`** sont désormais des éléments distincts de `voile_climatique` ; leurs paramètres s'appellent `tente_froide.…` et `voile_ciel.…`. « Toit froid » est une fonction, pas un objet.
- **« voile », « vélum », « velum »** : un seul objet. « Vélum chaud », « velum des pluies » : celui de 0°.
- **`source_lumineuse`** : ajouter « manchon solaire », « anneau central », « canon solaire » (2005). Anneau et fuseau sont le même objet.
- **`nouveau:relief artificiel`, `nouveau:relief`, `nouveau:Atlas`, `nouveau:land form`, `nouveau:chaines`** : fusionner avec `nouveau:reliefs`, tenu par le domaine sol.
- **`nouveau:bouclier semi-réflechissant…`, `nouveau:calotte occultatrice`, `nouveau:miroir secondaire`, `nouveau:chaîne montagneuse annulaire`, `nouveau:talut`** : historiques.
- **`nouveau:rampe de gicleurs`, `nouveau:tunnel transparent`** : récits, à ranger sous `lieux_recits`.
- `compartiment_climatique` : retirer l'alias « biome », qui va à `ecosysteme`.

## Pour les autres domaines

- **sol** : deux des treize « îlots mobiles » (169°, +2640 m et 173°, +340 m) sont les champs de glace. Leur teinte, corrigée de la tente, est un bleu très pâle et non le gris des îlots ; la légende de t58487733-05.png y pointe. Il reste onze îlots dessinés ; le projet en montre 21 (sol-q04). La tente et le fleuve : climat-q04.
- **geometrie** : longueur du fuseau, 2800 m plutôt que 2860. Les voiles ferment toute la section entre les fonds, ce qui recoupe leurs 25 km².
- **carburant** : masse de l'air recalculée avec la loi de pression : 0,56 Gt pour les 510 km³ tracés, 0,66 Gt pour 610. Les 0,6 et 0,7 Gt de l'auteur sont donc cohérents.
- **energie** : 125 GW constants, jour au sol et nuit dans les parois ; rendement des diodes de 0,9 à 0,99 selon les bilans ; froid de la tente par eau glycolée ou ammoniac (t53454518-015) ; arche sans refroidissement, 1 K tous les six jours (message t43299857).
- **protection** : le voile du ciel sert de rustine, 1 bar, moins d'une demi-heure (t33454126-048 à -051).
- **paroi** : le voile du ciel couvre les parois radiales ; la nuit, 125 GW entrent dans les torons.
- **vie** : alvéoles, chemise d'eau et industrie se partagent les 1,25 km³ du Moyeu, sans répartition chiffrée.
- **fiches d'images à corriger** : `t58487733-02.png` et ses reprises, pente de l'éclairement ; `fs-3737252-04.png`, taille des boucles d'air.
