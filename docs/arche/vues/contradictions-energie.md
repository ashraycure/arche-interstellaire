<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Contradictions — Énergie de bord et évacuation de la chaleur

[Retour à la documentation](../README.md) · [Tous les domaines](contradictions.md)

Affirmations de l'auteur qui ne s'accordent pas, et ce que la documentation retient. Tiré de `docs/arche/registres/`. « Documents » : ceux qui citent l'entrée.

### <a id="energie-c01"></a>energie-c01 — Puissance de bord : 100, 125, 130 ou 200 GW

- 130 GW électriques, 350 W/m² sur 380 km² — 2006-02 et 2009-10 [[t7640805-101], [sp-1316-038]]
- 125 GW électriques ou lumineux, 400 W/m² sur 314 km² — 2007-05 à 2011-02 [[t17404457-010], [sn-anneau-solaire-004]]
- 100 GW, électriques, lumineux ou à évacuer selon les messages — 2012-06 à 2026-11 [[t75539719-001], [t53454518-004], [t42070447-005], [fs-4084655-014]]
- 200 GW de chaleur à évacuer — 2009-10 à 2019-07 [[sp-1316-072], [t31422179-002], [t56979229-005]]

**Retenu :** Électricité : 100 GW en ordre de grandeur, 125 GW dans le compte détaillé de l'éclairage. Chaleur : 200 GW.

**Pourquoi :** Ce ne sont pas les mêmes grandeurs. 125 GW de lumière, divisés par un rendement de deux tiers, demandent 190 GW de fusion, et toute l'énergie dégagée à bord finit en chaleur. L'auteur le dit en 2009. Les messages de 2015 et de 2018 qui n'évacuent que 100 GW oublient les pertes des centrales.

Documents : [11]

### <a id="energie-c02"></a>energie-c02 — 200 GW rayonnés à 15 °C : avec quelle surface ?

- Le cylindre évacue 200 GW à environ 15 °C — 2019-07 [[t56979229-005], [t56979229-006]]
- Seule la paroi périmétrique voit le ciel, soit 314 km² : à 15 °C elle ne rayonne que 122 GW, et il faudrait 52 °C pour 200 GW — 2013-03 à 2015-05 [[t42070447-008], [t33552392-005]]

**Retenu (provisoire) :** Les deux valeurs de l'auteur sont gardées, l'écart est signalé

**Pourquoi :** Le compte ne tombe juste, à 194 GW, qu'en ajoutant les deux fonds (498 km² en tout), comme le fait [corps.puissance_rayonnee] dans geometrie. Or le fond avant est rempli de glace à -60 °C et le fond arrière regarde le bouclier d'eau et la corolle. À 15 °C, le cylindre seul évacue bien 100 à 122 GW : l'auteur mêle sans doute la température d'un bilan et la puissance d'un autre.

Documents : [11]

### <a id="energie-c03"></a>energie-c03 — Part de la surface occupée par les radiateurs

- Des passerelles couvrant 10 % de la surface serviraient de radiateurs — 2013-06 [[t34648951-010], [t34652488-008]]
- À 15 °C, 10 % du cylindre rayonnent 12 GW ; il faudrait 214 °C pour 100 GW et 306 °C pour 200 GW — 2013-06, recalculé [[t34652488-008], [t56979229-005]]
- D'immenses surfaces de radiateurs à la surface du cylindre — 2018-06 [[t53453313-002], [t53453313-003]]

**Retenu (provisoire) :** Radiateurs couvrant l'essentiel du cylindre, étendue non chiffrée ; 10 % gardé comme hypothèse de 2013

**Pourquoi :** L'auteur a vu la difficulté ([t34667105-001]). Rayonner à 15 °C impose une surface proche de celle du cylindre entier, quel que soit le dispositif. Des passerelles de 4,7 m tous les 100 m n'en couvrent que 5 %.

Documents : [11]

### <a id="energie-c04"></a>energie-c04 — Vitesse, durée et débit de l'eau des parois

- Quelques mm/s, un trajet de plusieurs mois — 2007-07 [[t12062745-004], [t12062745-005]]
- 1 cm/s, un trajet de 30 km en un mois à 38 jours — 2012-06 à 2013-06 [[t30748051-032], [t34655458-001], [t34655458-003]]
- À 1 cm/s, un rang de 2220 torons débite 39 m³/s et les dix rangs 390 m³/s ; il faut 1500 m³/s pour emporter 100 GW en passant de 20 à 4 °C — 2013-06, recalculé [[t34655458-003], [t34629892-012], [t34629892-013]]

**Retenu (provisoire) :** 1 cm/s et 38 jours, dernières valeurs de l'auteur ; débit insuffisant signalé

**Pourquoi :** L'auteur conclut lui-même que 38 jours sont « un réel problème » ([t34667105-001]). L'évacuation par les seuls torons ne boucle pas, ce qui mène aux radiateurs de 2015.

Documents : [11]

### <a id="energie-c05"></a>energie-c05 — Un gramme par seconde, mais de quoi ?

- 1 g/s, soit 30 t par an, avec la réaction proton et bore 11 — 2012-06 [[t30749718-008], [t30749718-005]]
- Le bore 11 libère 7,6e13 J/kg : 1 g/s ne donne que 76 GW de chaleur, et 51 GW électriques — 2012-08 [[fs-4136719-030], [t30748051-015]]
- 2 g/s de deutérium pour 350 GW, puis 0,4 g/s pour 210 GW — 2007-05 et 2008-07 [[cs-47475-005], [fs-1798790-020]]

**Retenu :** 1 g/s en ordre de grandeur ; 2,6 g/s si l'on brûle du bore 11

**Pourquoi :** La valeur date des centrales au deutérium, dont l'énergie par kilogramme est plusieurs fois plus forte, et n'a pas été reprise en passant au bore. Les deux comptes de 2007 et 2008 supposent des énergies par kilogramme trois fois différentes. Effet nul sur le bilan de masse : quelques dizaines de kilotonnes.

### <a id="energie-c06"></a>energie-c06 — Nombre et taille des centrales

- 12 unités, une par segment, valant chacune une dizaine de centrales nucléaires — 2007-05 à 2011-10 [[sp-722-012], [fs-3737342-013], [fs-3737342-015]]
- Deux anneaux de 12 capsules à chaque extrémité, soit 48 — 2008-12 [[t16918106-008], [t16918106-009]]
- 24 réacteurs — 2009-10 [[sp-1316-037]]
- 12 centrales de 35 à 40 GW, dont 3 suffisent — 2012-06 à 2020-06 [[t30748051-005], [t30748051-008], [t60093774-002]]

**Retenu :** 12 centrales de 35 à 40 GW, dont 3 en service

**Pourquoi :** Dernier état, redit en exemple en 2020 et conforme à la règle des quatre exemplaires. Le message de 2008 peut se lire aussi comme deux anneaux en tout, un par bout, ce qui donne les 24 de 2009.

### <a id="energie-c07"></a>energie-c07 — Énergie d'entretien rapportée à celle de la propulsion

- De l'ordre de 1 % — 2006-02 à 2007-10 [[t7640805-102], [sp-747-009], [sp-c19774-022]]
- Entre 1 sur 500 000 et 1 sur 2 500 000 — 2009-01 à 2013-04 [[t17404457-014], [t30749718-010], [fs-4477172-005]]
- 1 sur 100 000 — 2016-10 à 2025-11 [[t47345234-001], [t73867083-014]]

**Retenu :** 1 sur 100 000

**Pourquoi :** 4e21 J pour mille ans contre 4e26 J. La baisse de l'énergie de propulsion, de 7e27 à 4e26 J, explique le passage d'un million à cent mille. Le 1 % initial n'a jamais été juste : 130 GW pendant 700 ans font 3e21 J.

Documents : [06], [11]

### <a id="energie-c08"></a>energie-c08 — Chaleur perdue par la propulsion

- Pertes proches de l'exawatt — 2015-05 [[t42070447-015]]
- Puissance totale de 10 PW, à évacuer à plusieurs milliers de degrés — 2019-07 [[t56979229-003], [t56979229-004]]

**Retenu :** Aucune valeur actuelle des pertes ; elles sont forcément inférieures à 10 PW

**Pourquoi :** L'exawatt va avec les 4 EW de moteurs de 2012 ([t30533724-006]). Sur 200 km², il donnait 17 000 K, d'où le rayonnement ultraviolet de 2015. Avec 10 PW, tout perdre ne donnerait que 5400 K, et en perdre un dixième 3100 K, ce qui s'accorde avec « plusieurs milliers de degrés ».

Documents : [11]

### <a id="energie-c09"></a>energie-c09 — Épaisseur du matelas de plasma

- 10 m suffisent pour réduire le flux à 6e-11 — 2008-04 [[t14646172-020], [t14646172-021]]
- Avec les mêmes données, 10 m laissent passer 9 % du flux ; il en faut 100 — 2008-04, recalculé [[t14646172-018], [t14646172-019]]

**Retenu :** Valeur de l'auteur conservée comme ancienne, sans usage

**Pourquoi :** Opacité de 2950 cm²/g et 0,8 g/m³ : l'exposant vaut 2,4 pour 10 m et 24 pour 100 m. Sans doute une conversion d'unité.

Documents : [11]

### <a id="energie-c10"></a>energie-c10 — Deux comptes de consommation

- 0,4 g/s, soit 20 t par an — 2008-07 [[fs-1798790-020]]
- 100 millions d'années à 1 g/s demandent 1 Gt — 2012-07 [[fs-4092739-018], [fs-4092739-019]]

**Retenu :** 0,4 g/s font 12,6 t par an ; 100 millions d'années à 1 g/s font 3 Gt

**Pourquoi :** Simple recalcul, sans effet sur l'arche.

### <a id="energie-c11"></a>energie-c11 — Pression dans les sinus thermohalins

- 200 bars — 2005-08 [[fs-334323-023]]
- 20 bars — 2006-02 [[t7678390-018]]
- 120 ou 110 bars, sous 60 m d'océan et 50 m de paroi — 2006-03 et 2015-05 [[t7798987-030], [t42071033-035]]
- 6 bars — 2007-01 [[cs-40134-035]]

**Retenu :** 6 bars, état ancien

**Pourquoi :** Une centaine de mètres d'eau et de bois sous 1 g pèsent environ 10 bars. Les 110 à 120 bars sont dix fois trop forts.

Documents : [11]

### <a id="energie-c12"></a>energie-c12 — Eau de la chemise : verte ou limpide

- Une eau verte emmaillote le Moyeu — 2012-06 [[t30547516-005]]
- Une eau parfaitement pure, issue de la vapeur des centrales, à travers laquelle on voit l'espace — 2012-06 et 2018-05 [[t30547516-053], [t30547516-055], [t53432851-018]]
- On y cultive l'essentiel de la nourriture, algues et bactéries — 2013-02 à 2020-01 [[t33454126-009], [t57003057-009], [t58497490-005]]

**Retenu (provisoire) :** Eau verte, chargée d'algues

**Pourquoi :** Les deux premières versions viennent du même récit. Hors récit, la chemise est toujours une culture. On ne voit pas non plus l'espace depuis le Moyeu, logé dans le col du corps, sauf à ses bouts.

Documents : [11]

### <a id="energie-c13"></a>energie-c13 — Trois centrales suffisent-elles ?

- 3 centrales de 35 à 40 GW suffisent, soit 105 à 120 GW — 2012-06 et 2020-06 [[t30748051-007], [t30748051-008], [t60093774-003]]
- 125 GW de lumière, divisés par un rendement de 99 %, et 0,5 GW pour les habitants font 127 GW : 3,2 à 3,6 centrales — 2011-02, recalculé [[sn-anneau-solaire-004], [sn-anneau-solaire-027], [t20235579-008]]

**Retenu (provisoire) :** 3 centrales en service, valeur de l'auteur

**Pourquoi :** Ce n'est pas une erreur : ses trois centrales vont avec les 100 GW qu'il emploie le plus souvent, et couvrent alors tout. L'écart vient du projet, qui retient 125 GW pour le fuseau ([energie-c01], [climat-c03]) ; il faudrait alors une quatrième centrale à charge partielle, ou des centrales de 42 GW.

Documents : [11]

[climat-c03]: contradictions-climat.md#climat-c03
[corps.puissance_rayonnee]: parametres-geometrie.md#corps.puissance_rayonnee
[cs-40134-035]: references-astronautique.md#cs-40134-035
[cs-47475-005]: references-astronautique.md#cs-47475-005
[energie-c01]: contradictions-energie.md#energie-c01
[fs-1798790-020]: references-futura-2008.md#fs-1798790-020
[fs-334323-023]: references-futura-2005.md#fs-334323-023
[fs-3737342-013]: references-futura-2011.md#fs-3737342-013
[fs-3737342-015]: references-futura-2011.md#fs-3737342-015
[fs-4084655-014]: references-futura-2012.md#fs-4084655-014
[fs-4092739-018]: references-futura-2012.md#fs-4092739-018
[fs-4092739-019]: references-futura-2012.md#fs-4092739-019
[fs-4136719-030]: references-futura-2012.md#fs-4136719-030
[fs-4477172-005]: references-futura-2013.md#fs-4477172-005
[sn-anneau-solaire-004]: references-pages.md#sn-anneau-solaire-004
[sn-anneau-solaire-027]: references-pages.md#sn-anneau-solaire-027
[sp-1316-037]: references-strangepaths.md#sp-1316-037
[sp-1316-038]: references-strangepaths.md#sp-1316-038
[sp-1316-072]: references-strangepaths.md#sp-1316-072
[sp-722-012]: references-strangepaths.md#sp-722-012
[sp-747-009]: references-strangepaths.md#sp-747-009
[sp-c19774-022]: references-strangepaths.md#sp-c19774-022
[t12062745-004]: references-hfr-2007.md#t12062745-004
[t12062745-005]: references-hfr-2007.md#t12062745-005
[t14646172-018]: references-hfr-2008.md#t14646172-018
[t14646172-019]: references-hfr-2008.md#t14646172-019
[t14646172-020]: references-hfr-2008.md#t14646172-020
[t14646172-021]: references-hfr-2008.md#t14646172-021
[t16918106-008]: references-hfr-2008.md#t16918106-008
[t16918106-009]: references-hfr-2008.md#t16918106-009
[t17404457-010]: references-hfr-2009.md#t17404457-010
[t17404457-014]: references-hfr-2009.md#t17404457-014
[t20235579-008]: references-hfr-2009.md#t20235579-008
[t30533724-006]: references-hfr-2012.md#t30533724-006
[t30547516-005]: references-hfr-2012.md#t30547516-005
[t30547516-053]: references-hfr-2012.md#t30547516-053
[t30547516-055]: references-hfr-2012.md#t30547516-055
[t30748051-005]: references-hfr-2012.md#t30748051-005
[t30748051-007]: references-hfr-2012.md#t30748051-007
[t30748051-008]: references-hfr-2012.md#t30748051-008
[t30748051-015]: references-hfr-2012.md#t30748051-015
[t30748051-032]: references-hfr-2012.md#t30748051-032
[t30749718-005]: references-hfr-2012.md#t30749718-005
[t30749718-008]: references-hfr-2012.md#t30749718-008
[t30749718-010]: references-hfr-2012.md#t30749718-010
[t31422179-002]: references-hfr-2012.md#t31422179-002
[t33454126-009]: references-hfr-2013.md#t33454126-009
[t33552392-005]: references-hfr-2013.md#t33552392-005
[t34629892-012]: references-hfr-2013.md#t34629892-012
[t34629892-013]: references-hfr-2013.md#t34629892-013
[t34648951-010]: references-hfr-2013.md#t34648951-010
[t34652488-008]: references-hfr-2013.md#t34652488-008
[t34655458-001]: references-hfr-2013.md#t34655458-001
[t34655458-003]: references-hfr-2013.md#t34655458-003
[t34667105-001]: references-hfr-2013.md#t34667105-001
[t42070447-005]: references-hfr-2015.md#t42070447-005
[t42070447-008]: references-hfr-2015.md#t42070447-008
[t42070447-015]: references-hfr-2015.md#t42070447-015
[t42071033-035]: references-hfr-2015.md#t42071033-035
[t47345234-001]: references-hfr-2016.md#t47345234-001
[t53432851-018]: references-hfr-2018.md#t53432851-018
[t53453313-002]: references-hfr-2018.md#t53453313-002
[t53453313-003]: references-hfr-2018.md#t53453313-003
[t53454518-004]: references-hfr-2018.md#t53454518-004
[t56979229-003]: references-hfr-2019.md#t56979229-003
[t56979229-004]: references-hfr-2019.md#t56979229-004
[t56979229-005]: references-hfr-2019.md#t56979229-005
[t56979229-006]: references-hfr-2019.md#t56979229-006
[t57003057-009]: references-hfr-2019.md#t57003057-009
[t58497490-005]: references-hfr-2020.md#t58497490-005
[t60093774-002]: references-hfr-2020.md#t60093774-002
[t60093774-003]: references-hfr-2020.md#t60093774-003
[t73867083-014]: references-hfr-2025.md#t73867083-014
[t75539719-001]: references-hfr-2026.md#t75539719-001
[t7640805-101]: references-hfr-2006.md#t7640805-101
[t7640805-102]: references-hfr-2006.md#t7640805-102
[t7678390-018]: references-hfr-2006.md#t7678390-018
[t7798987-030]: references-hfr-2006.md#t7798987-030
[06]: ../06-soleil-interieur.md
[11]: ../11-energie-et-chaleur.md
