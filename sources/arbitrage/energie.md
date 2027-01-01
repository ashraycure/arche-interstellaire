# Note au rédacteur : énergie de bord et évacuation de la chaleur

## L'essentiel

1. L'arche vit de la fusion. Ses centrales sont dans le Moyeu et fournissent environ 100 GW électriques en continu, autant qu'un grand pays (2026-11).
2. Il y a douze centrales de 35 à 40 GW. Trois suffisent, les autres sont en secours.
3. Pas de turbine : le plasma tourne dans un tore, des bobines recueillent le courant par induction, avec un rendement des deux tiers.
4. Presque tout devient de la lumière, au sol le jour et dans les parois la nuit. Les habitants n'en prennent que 0,5 %.
5. La consommation est de l'ordre d'un gramme de noyaux par seconde, 30 tonnes par an : cent mille fois moins d'énergie que le voyage.
6. Tout ce qui est produit finit en chaleur, soit 200 GW avec les pertes. Dans le vide, le problème est de refroidir, jamais de chauffer.
7. **A cours aujourd'hui** : de l'eau pompée porte la chaleur jusqu'à des radiateurs d'aluminium posés à la surface du cylindre, les « passerelles radiantes », qui rayonnent vers 15 °C.
8. **N'a plus cours** : les sinus thermohalins (2005 à 2007, déclarés insuffisants en 2015), la machine à vapeur (2007), le refroidissement par le seul épiderme (2007 à 2013), le miroir et les cotes du matelas de plasma (2008).
9. Le bilan n'est pas bouclé : à 15 °C, le cylindre seul évacue 122 GW, et des radiateurs sur un dixième de sa surface, 12 GW.
10. Les pertes de la propulsion partent de la corolle, à plusieurs milliers de degrés ; le corps et la glace restent dans son ombre.

## Ce qu'on voit de l'extérieur

| Dispositif | Visible ? | À dessiner |
|---|---|---|
| Rayonnement du corps | Non : infrarouge, 10 µm (t31422179-003) | Rien à l'œil nu ; vue infrarouge décidée le 2027-01-01 (energie-q06), avec les températures de `corolle.temperature`, `corps.temperature_rayonnement` et `bouclier_carburant.temperature_max` |
| Épiderme | Oui, noir et festonné | Voir le domaine paroi |
| Passerelles | Oui, de près ; un éclat filant au loin dans les récits (t30532391-029, t17860802-027) | Anneaux d'aluminium tous les 100 m, 4,7 m de large, 3,5 m sous l'écorce |
| Radiateurs hors passerelles | Inconnu | Rien, écart signalé (energie-q01) |
| Mâts, câbles et nacelles d'inspection | Envisagés en 2008 | Facultatif |
| Centrales, chemise d'eau, circuits | Non, tout est dans le Moyeu et les parois | Vues intérieures et coupes |
| Sinus thermohalins | Non, sous l'épiderme, et abandonnés | Schéma historique seulement |
| Matelas de plasma, miroirs, membranes | Jamais confirmés pour l'arche actuelle | Rien |
| Corolle et plasma des moteurs | Oui, c'est la seule chaleur visible | Voir le domaine propulsion |

La passerelle de `sp-1247-01.png` est suspendue sous le dernier rang de torons : un plancher à claire-voie, deux montants par section, un montant tous les 3,7 m en longueur. On y marche la tête vers l'axe, l'espace sous les pieds. Les cotes sont mesurées sur l'image, en prenant 4,5 m par toron ; rien ne garantit que l'auteur ait dessiné la passerelle à l'échelle.

## Plan proposé

Un document, « Énergie et chaleur », en huit sections.

**1. Une machine thermique.** L'arche reçoit sa chaleur du dedans et n'a qu'une source froide, l'espace : cs-40134-001, sp-ce228-002, fs-304066-004, fs-1015133-008, t17762258-001. Elle se renouvelle en consommant de l'énergie : fs-4092739-013, t41910627-002, t44357407-017, fs-303770-005, t20235579-006. Au départ, l'auteur espérait qu'il suffirait d'injecter la lumière pour que tout marche seul, avec le minimum de pompes et de vannes : t43299857-001, sp-ce228-027. Elle est viable tant qu'elle reçoit de l'énergie et évacue sa chaleur : t43299857-008. Elle doit vivre sur ses réserves loin du Soleil, presque sans photovoltaïque : sp-c19774-014, fs-3364860-006, t27342949-007. Dépendance mutuelle de l'arche et de ses habitants : sn-arche-interstellaire-article-417.

**2. Combien d'énergie.** Les 100 GW électriques comparés à la France : t75539719-001. Le compte détaillé : 125 GW de lumière, 200 GW de fusion et donc de chaleur (sp-1316-072, t31422179-002, t56979229-005) ; expliquer d'emblée que 100 et 200 GW ne désignent pas la même chose (energie-c01). Usages humains, 500 MW, que l'on peut doubler ou tripler sans peine : t20235579-007 à -010, t17404457-011, t27342949-020, fs-3359092-007, sp-article-fr-358, t53525291-050. Carburant : fs-3362473-014, t54554314-014, t38976009-018, t47342615-012 ; puissance « très souple à utiliser » : fs-3362473-015, t47380055-016. Face au voyage, cent mille fois moins : t47345234-001, t47345234-005, t73867083-011, t73867083-014, t69540632-005, t53563456-018 (un millionième pour un trajet de sortie de la Galaxie). On pourrait vivre presque sans limite dans l'espace, l'eau manquant avant l'énergie : t30749718-008 à -018, fs-3338405-012, t33767488-003.

**3. Les centrales.** Principe : t30748051-011 à -016, fs-3737342-002 à -004, t16918106-030, -031, t11773770-001, -002. Pourquoi convertir directement des particules chargées : t11770783-001, t16918106-001 à -004 (idée d'un participant, Lambda0, adoptée par l'auteur : le dire). Avec des neutrons, il faut un fluide à 1800 K et le rendement tombe à 50 ou 60 % : fs-1798790-012, -013, t16918106-045 à -047. Réaction : t53558015-002, -004, t30749718-001 à -007, avec la question energie-q02. Pourquoi dans le Moyeu et non dans la corolle : transporter le combustible plutôt que le courant (t11770678-004, -006), valoriser l'eau de refroidissement (t11770678-007), un lieu sûr et accessible (sp-867-032, fs-3737342-012, fs-1445172-018, -019), une arche-ville motorisable après coup (cs-111968-043). Place et forme : t30748051-036, fs-4595042-013 à -015, fs-4598135-046, t16918106-007 à -013. Secours : t30748051-007, t60093774-002 à -004, t58494950-005, -006. Relais du jour et de la nuit, qui évite les à-coups : sp-1316-039, t43299857-007. Le plasma sert aussi à vaporiser les déchets à recycler : t33454126-003, fs-3931615-005, t8873492-004. Les centrales fonctionnent dès la croissance de l'arche : t47342615-011, sp-867-018, t70023496-003, sauf si l'on se sert du Soleil (contradiction à laisser au domaine construction).

**4. Le trajet de la chaleur.** Du réacteur à l'eau : t30748051-016 à -022, t30748051-063, t16918106-032, -038 à -041. L'eau tombe du Moyeu par un flanc, parcourt le sol et remonte par l'autre flanc : t16919731-014, t34648951-001, fs-1240428-007. Charge équivalente à la moitié du rayon, 2500 m, donc 250 bars en bas : t11770678-047 à -049. Elle circule surtout dans le canal des torons, à 1 cm/s : t30748051-030 à -032. Pompes sans pièce mobile : t30748051-022, fs-3737342-023, t16918106-034 ; un liquide plus concentré conduit mieux et gèle moins vite : t16920902-001 à -007. L'eau est stérilisée à chaque passage, chaque toron ayant son circuit : t30748051-017, -018, t44691368-003, -004. L'eau comme caloporteur, et pourquoi : t12002778-003, t16919731-010 ; glycol ou ammoniac pour le froid : t53454518-015. Une part s'évapore dans l'interparoi et retombe en pluie : t30748051-026 à -029, t11770678-010, fs-1798790-004. Les parois servent aussi de réservoir de chaleur, avec beaucoup d'inertie (message t53468077, idée d'y ajouter des matériaux comme les zéolithes, pas retenue).

**5. Rayonner.** Deux leviers seulement, la surface et la température : t56979229-001, -002, avec la loi de Stefan et le calcul en trois lignes. Pourquoi ni conduction, ni convection, ni perte de matière : t53454518-005 à -010, t53453632-002 (sans circulation, l'intérieur dépasserait la température de combustion du bois). Le tableau ci-dessous vaut mieux qu'un long texte. Pourquoi un corps sombre : t16839090-003, sp-290-016. Pourquoi des radiateurs et non l'épiderme : t42071033-007 à -011, t53453313-001 à -005, t58358962-005, -006. Pourquoi ils ne peuvent pas s'étendre loin du corps : t42071033-016 (ils sortiraient de l'ombre), t42071337-003 (deux surfaces chaudes face à face ne servent à rien). Isoler l'arche obligerait à éteindre la lumière : fs-304066-005, message t16919731. Les fonds rentrants augmentent la surface d'échange : fs-4595042-008. L'étude de 2013, à raconter en un paragraphe : un tube de bois de 1,5 m de canal et 1,5 m de paroi, à moitié face au vide, `t34629468-01.png` (t34629468-001 à -008, t34629892-001 à -015, t34633866-001 à -005, t34652488-002 à -012), 38 jours pour refroidir l'eau (t34655458-001), « un réel problème » (t34667105-001 à -003). Panne : 1 K tous les six jours, plus de vie en moins de six mois (t43299857-012 à -017).

| Chaleur | Surface | Température nécessaire |
|---|---|---|
| 100 GW | cylindre, 314 km² | 1 °C |
| 200 GW | cylindre, 314 km² | 52 °C |
| 200 GW | cylindre et fonds, 498 km² | 17 °C |
| 100 GW | un dixième du cylindre | 214 °C |
| 200 GW | un dixième du cylindre | 306 °C |

Tous ces chiffres sont déduits, pour un corps noir. Seul le premier est aussi donné par l'auteur (t42070447-010).

**6. Les passerelles.** Leur double rôle, promenade d'inspection et radiateur : sp-1153-001 à -008, t14272236-001 à -009, fs-309411-007 à -011, t8864816-008, sp-ce228-038 à -040 (elles traversent la peau et forment un pont thermique). Au creux des sillons, plancher vers le « Grand Dehors » : cs-40134-043, -044. Anneaux, câbles et nacelles : t14272236-017 à -022. Accès par les peignes : t27342949-026, -028. Robots d'inspection d'une dizaine de kilos au plus, accrochés au plafond, éclairés par des lasers : sp-1153-015, t14272236-015, -016. Aujourd'hui « passerelles radiantes » : t58358962-005, -006 ; surfaces radiatives à entretenir : t63140159-006.

**7. La chaleur des moteurs.** Trois zones à séparer, ultra-chaude, tiède et froide : t56979229-004 à -009. L'arche reçoit de l'arrière un flux énorme, d'où le cône d'ombre : t42071033-012, -013. Tirs pulsés pour laisser aux surfaces le temps de rayonner, ce qui pousse un peu : t55913254-004, -005, t42070447-026, -027. Le bouclier d'eau borée recueille une partie de la chaleur, qui pourrait devenir du courant : t74653641-023. Accélérer lentement réduit aussi les pertes : t41167732-002. Renvoyer au domaine propulsion pour les températures de la corolle.

**8. La chemise d'eau.** Dix mètres d'eau autour du Moyeu, pour nourrir et pour protéger : t57003057-007 à -010, t54418433-006 à -011, fs-5749767-007 à -009, t33454126-007 à -010, sp-1316-086, -087, sp-1332-012, -013, t58497490-005. Le niveau extérieur « noyé » de 2010 est la même idée : fs-3230222-005. Hors des récits, elle ne participe pas au refroidissement. Récits : t30547516-005, -051 à -055, t53432851-016 à -022.

**Encadré historique : ce qui a été abandonné.** Les sinus thermohalins avec `t7798987-01.jpg` : l'eau chaude à 55 g/l plonge entre les ballasts, cède sa chaleur sous l'épiderme, remonte dessalée (fs-303691-017 à -032, t7798987-001 à -047, sp-ce228-009 à -014, cs-40134-010 à -015). Le dessalement n'a jamais eu de solution : lagunes, micro-organismes, gel (t42071033-004, -005, t43299857-003). L'abandon, par l'auteur : t42071033-002 à -009, t43299857-004, t58053251-061 à -064. Le circuit à vapeur de `t11770678-01.png` : 100 bars, 530 °C, deux détentes, rendement 0,36, 85 tonnes de vapeur par seconde (t11770678-019 à -069) ; l'auteur le donne pour un exercice de départ (cs-47698-001). Le matelas de plasma et le miroir : définitions, ordres de grandeur, et l'erreur d'épaisseur (t14646172-001 à -045, fs-1640304-002 à -007, fs-1645774-001 à -006).

## Chronologie

- **2005-07** : évacuer la chaleur est « un problème crucial » (fs-303691-001). Grand cylindre de 50 km, 1 TW à rayonner, 26 °C, jugé trop chaud (fs-303691-009 à -013). Idée de la circulation thermohaline ; passerelles servant de ponts thermiques (fs-309411-010).
- **2006-02 et 2006-03** : 130 GW, 6 °C (t7640805-101 à -105) ; schéma des sinus, `t7798987-01.jpg`.
- **2007-01 et 2007-02** : l'évaporation est écartée, il faudrait « un gril géant » (sp-ce228-014).
- **2007-05** : l'électricité quitte la corolle pour le Moyeu ; circuit à vapeur, puis conversion MHD quelques jours plus tard (cs-47475-003, sp-765-001). L'eau de refroidissement remplace les sinus, dont le nom reste pour l'eau douce sous l'océan.
- **2008-03 et 2008-04** : chaleur des moteurs, matelas de plasma à 20 000 K et miroir (cs-86270-020, t14646172-005 à -045), pour 1e19 W, mille fois la puissance actuelle.
- **2008-12** : deutérium et hélium 3, deux anneaux de 12 capsules par extrémité (t16918106-007 à -027).
- **2009-10** : 24 réacteurs, 130 GW électriques, 200 GW de chaleur (sp-1316-037, -038, -072).
- **2011-10** : proton et bore 11 ; radiateurs d'aluminium sur les peignes (fs-3737342-001, -019).
- **2012-06** : état le plus complet des centrales, 12 dont 3 en service (t30748051-001 à -036).
- **2013-06** : étude du refroidissement par les torons, 38 jours ; radiateurs sur 10 % de la surface.
- **2015-05** : abandon déclaré de la circulation naturelle ; l'eau passera dans le plancher des passerelles. Pistes pour les moteurs : matelas de plasma, membranes étagées, tirs pulsés.
- **2018-06** : « d'immenses surfaces de radiateurs », à regret (t53453313-002).
- **2019-07 et 2019-12** : 200 GW à 15 °C ; « passerelles radiantes ».
- **2026-05** : le bouclier d'eau borée recueille la chaleur des neutrons. **2026-11** : 100 GW électriques redits.

## À écarter

- **« 30 km² »** de surface rayonnante (t42070447-009) : faute de frappe pour 314 km².
- **1 TW, 26 °C et 13 °C** (2005) : arche de 50 km de long.
- **1 EW de pertes** (t42070447-015) : moteurs d'avant septembre 2015.
- **1500 K, 10 000 K, 50 GW/m², 200 km² de pertes totales** (cs-86270, cs-90362, sp-1240) : raisonnements généraux ou moteurs de 2008.
- **« L'arche rayonne 350 W/m² à 280 K »** : valeur de calcul de 2008, remplacée par 15 °C, soit 390 W/m².
- **Tableau d'états de la vapeur** (faits « tiers » de 2007) : propriétés de l'eau, pas des cotes.
- **Réacteur à cœur gazeux et billes de deutérium** (sp-819, cs-49623, t11773770) : étude de principe de juin 2007, sans suite pour les centrales. La fusion par billes a été reprise pour les moteurs.
- **Le réacteur « au-dessus du moyeu »** des schémas `t11770678-01.png` et `t11770783-02.png` : ce sont des schémas de circuits. La coupe contient l'axe, moyeu en haut et sol en bas ; machines et échangeurs y sont posés en marge, sans échelle. Ni leur place ni leur forme ne sont à dessiner. Le second schéma montre un réacteur droit alors que le texte de 2012 qui l'accompagne parle d'un tore : le texte prime.
- **Lagunes, écluse d'eau de mer, lacs de saumure** : liés aux sinus.
- **Les 200 GW comme consommation électrique** : c'est de la chaleur.

## Nomenclature

- **`sinus_thermohalin`** : passer le statut à « abandonné ». Retirer les alias « eau des parois » et « circulation d'eau sous l'épiderme ». Les faits de 2012 rangés là (t30748051-019 à -032) décrivent l'eau des torons : les rattacher à `evacuation_chaleur` ou à `toron`.
- **`passerelle`** : garder l'alias « passerelle radiante ». Les alias « radiateur périmétrique » et « surface radiative » ne sont sûrs que depuis 2015. Les passerelles pour piétons de l'intérieur (t58557802-010 à -014) sont un homonyme du domaine vie.
- **Fusionner** `nouveau:couverture plasma`, `nouveau:couverture de plasma`, `nouveau:matelas de plasma` et `nouveau:matelas radiateur plasma` en `matelas_plasma` ; alias « coussin de plasma ». Statut : piste.
- **Fusionner** `nouveau:miroir` et `nouveau:surface miroir UV` en `miroir` ; les membranes étagées de 2015 en sont la suite. Statut : ancien. Ce miroir protège l'arche des moteurs ; ne pas le confondre avec les miroirs solaires du chantier.
- **`nouveau:lagune`** : nom historique, lié aux sinus.
- **`nouveau:portique supraconducteur`**, **`nouveau:calotte occultatrice`** : récit et version de 2005.

## Pour les autres domaines

- **geometrie** : `corps.puissance_rayonnee` n'est retrouvée qu'en comptant les fonds, alors que l'auteur dit que seul le cylindre voit le ciel (energie-c02). Sa note devrait renvoyer à cette contradiction.
- **paroi** : `toron.vitesse_eau`, 2 mm/s, est l'état de 2007 ; l'auteur dit 1 cm/s en 2012 et en 2013. Une vitesse cinq fois plus forte sort de l'écoulement laminaire. Les 2 g/l de sels de 2012 (t30748051-021) sont postérieurs aux 10 g/l de 2011. Radiateurs solidaires des peignes (fs-3737342-017 à -020).
- **climat** : le compte 125 GW au sol le jour et dans les parois la nuit donne bien les 4e21 J de 2025.
- **propulsion** : 10 PW sur 200 km² donnent 5400 K si tout est perdu, 3100 K pour un dixième. Les neutrons emportent un tiers de l'énergie du deutérium (t11773770-006).
- **carburant** : 1 g/s de bore 11 ne couvre pas les besoins de bord (energie-c05). L'effet sur la masse est nul.
- **mission** : énergie par kilogramme selon la vitesse (sn-blog-question-denergie-006 à -017, t59566708-005 à -017), « une seconde de Soleil » (t61932983-001, t56810649-001), un million de fois la dépense d'un millénaire sur place (t75541520-006), énergie qui ne dépend pas de la distance (t47347602-009). Sortir du Système solaire est négligeable ; les 9 MJ/kg de fs-4093847-004 sont faux d'un facteur cent (890).
- **construction** : énergie d'extraction et de transport, 2,1e20 J, « une décennie » de production de bord selon l'auteur (t17654046-003 à -008) ; à 125 GW, cela en fait cinq. Énergie de croissance, 2e21 J (fs-4923218-009) contre 1,8e22 J en 2007 (cs-40138-008) ; chaleur de la croissance évacuée par l'ombilic, piste (t47933709-019 à -023).
- **liaisons** : puissances d'émission de 1 kW, 1 MW et 1 GW, et 40 W ou 0,1 mW par lentille gravitationnelle (t55290202-009 à -038) ; radar de 1 MW.
- **arrivee** : près de l'étoile, lumière directe, photovoltaïque ou centrales, au choix (fs-4085470-006, sn-trajet-de-l-arche-007).
- **protection** : les pannes d'énergie et de refroidissement sont déjà dans `panne.*`. Une perte d'opacité du matelas de plasma serait « assez catastrophique » (cs-90077-026).
- **vie** : `alimentation.volume_culture` et `chemise_eau.masse` viennent du même calcul.
