<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Contradictions — Protection, risques et pannes

[Retour à la documentation](../README.md) · [Tous les domaines](contradictions.md)

Affirmations de l'auteur qui ne s'accordent pas, et ce que la documentation retient. Tiré de `docs/arche/registres/`. « Documents » : ceux qui citent l'entrée.

### <a id="protection-c01"></a>protection-c01 — Sens de la jupe du bouclier d'eau

- Évasée vers l'avant, par-dessus l'arrière du corps ; à angle droit avec les pétales — 2008-11 à 2015-05 [[cs-112268-083], [fs-3737252-077], [fs-4597112-036], [t42071033-072], [t42071033-074]]
- Évasée vers l'arrière, entre les pétales et l'espace ; un cône arrière ferme le centre — 2015-09 à 2026-05 [[fs-5731417-036], [t49841072-059], [t55774363-046], [t74653641-017], [t74653641-106]]

**Retenu :** Vers l'arrière, avec le cône arrière

**Pourquoi :** Vérifié en ouvrant les plans de 2008, 2012, 2015, 2016, 2017, 2019 et 2026. Le changement se place entre le 26 mai 2015 (t42071033-02.png) et l'exposé de septembre 2015 (page 20 de t43183187-01.pdf). L'auteur ne le commente pas. L'angle de 60° et l'appui sur le cône d'ombre de 11° sont conservés. Le cône arrière existait déjà en 2008 et 2012, comme film réfléchissant ; il manque sur les plans de 2011 à 2015.

Documents : [12], [20]

### <a id="protection-c02"></a>protection-c02 — Bore 10 à loger dans le bouclier d'eau

- 50 cm à 1 m d'eau borée à 4 % d'acide borique suffisent — 2026-05 [[t74653641-019], [t74653641-021], [t74653641-022]]
- 2,9 Gt de bore 10 sont nécessaires pour capturer les neutrons — 2026-05 [[t74653641-035]]

**Retenu (provisoire) :** Les deux valeurs, comme deux grandeurs différentes : l'épaisseur arrête les neutrons à un instant donné, les 2,9 Gt sont la consommation de toute l'accélération

**Pourquoi :** L'auteur n'écrit pas que tout ce bore est dans le bouclier : ce n'est pas une erreur, mais un point non décrit. Sur les 251 km² du bouclier (surface mesurée par le projet), 1 m d'eau pèse 0,25 Gt et ne porte à 4 % d'acide borique que 0,0018 Gt de bore, même entièrement en bore 10. Il faudrait renouveler cette charge environ 1700 fois en 670 ans. Dissoudre d'un coup les 2,9 Gt demanderait environ 400 Gt d'eau, plus que tout le bouclier carburant, et cinq fois plus si le bore n'est pas enrichi. L'auteur ne dit pas où est la réserve ni comment on recharge.

Documents : [10], [12]

### <a id="protection-c03"></a>protection-c03 — Profondeur des cratères dans le bouclier de glace

- Cratère 500 fois plus profond que le projectile, choc à 3000 km/s — 2005-11 et 2006-02 [[fs-416673-011], [fs-416673-015], [t7643043-015], [t7643043-019]]
- Même table, choc à 4500 km/s, parfois dans un message qui annonce aussi 3000 km/s — 2007-02 à 2009-02 [[t17527282-015], [t17527282-019], [sp-911-015], [sp-911-019], [sp-c281-014], [sp-c281-019]]
- Énergie de liaison de 1 eV, « soit disons 1 GJ/m³ » — 2005-11 à 2012-02 [[fs-3927766-004], [fs-3927766-005]]

**Retenu (provisoire) :** 500, ordre de grandeur de l'auteur ; 165 pour le simulateur à 3000 km/s, pour un projectile de densité 1 (choix du projet)

**Pourquoi :** L'auteur ne donne pas la densité du projectile, et le résultat en dépend. Racine cubique de (1/2 rho v² / 1 GJ/m³) : 165 à 3000 km/s et 216 à 4500 pour de l'eau, environ 330 et 430 pour du fer. Ses 500 sont donc un ordre de grandeur acceptable pour un corps dense, et un majorant pour de la glace ; ce n'est pas une erreur établie. Seul écart propre à ses textes : la même table pour deux vitesses, qui devraient différer de 1,3 fois, ce qu'un arrondi peut couvrir. Le passage de 1 eV à 1 GJ/m³ est lui aussi approché (environ 16 GJ/m³ si l'on compte 1 eV par atome de glace d'eau, hypothèse du projet). Le modèle (toute l'énergie dans un cratère cubique) reste sommaire, l'auteur le dit ([t9842698-011]).

Documents : [12]

### <a id="protection-c04"></a>protection-c04 — Durée d'une manœuvre d'évitement

- Environ 1 h, puis moins de 2 h, pour se décaler d'un diamètre — 2007-02 à 2009-02 [[sp-ce164-019], [sp-911-070], [t17527282-068]]
- 2200 s pour un rayon de 5 km — 2012-02 [[fs-3929258-010], [fs-3929258-016]]
- 4000 s pour 8 km, 100 Gt et 1,7 Mt de poussée transverse — 2013-06 [[fs-4537064-022]]
- De l'ordre de 3 jours avec un mât limité à 3° — 2013-09 [[fs-4597112-003]]

**Retenu (provisoire) :** Valeurs de l'auteur conservées ; 6 h pour le design actuel (déduit)

**Pourquoi :** Deux calculs ne tombent pas juste avec les données de l'auteur. 2012 : la formule doit être racine(2R / (a sin b)), soit 4460 s. 2013-06 : ses données donnent 9700 s. 2013-09 : le message ne montre pas son calcul ; avec les données de juin 2013, le projet trouve que passer de 10° à 3° n'allonge que de 1,8 fois, soit environ 5 h, mais l'auteur a pu partir d'autres valeurs. Surtout, les 8 à 10 Mt de poussée datent de l'arche rapide ; la poussée actuelle est de 0,4 à 2,4 Mt.

Documents : [12]

### <a id="protection-c05"></a>protection-c05 — Protection de l'avant pendant le freinage

- Carburant des deux côtés ; le bouclier s'amincit à mesure que la vitesse baisse — 2005-11 et 2006-05 [[fs-418452-003], [fs-422654-002], [t8525564-029]]
- La corolle passée devant est protégée par le plasma qu'elle émet vers l'avant, 20 GW/m² — 2012-02 [[fs-3930704-008]]
- Au freinage, l'arche ne dispose d'aucune protection ; problème d'architecture en suspens — 2026-04 [[t74556255-009], [t74556255-011]]

**Retenu :** Aucune protection de proue au freinage dans le design actuel

**Pourquoi :** Dernière déclaration, explicite. Le bouclier d'eau est bien devant à ce moment, mais son mètre d'eau n'arrête que des grains de quelques millimètres. La surcouche de carbone tirée des arches abandonnées ([t74556255-013]) reste une piste, qui suppose un essaim.

Documents : [12]

### <a id="protection-c06"></a>protection-c06 — Gravité d'un choc avec un corps d'un mètre

- Trou de part en part, sans rien de fatal ; un millionième de la propulsion détruit — 2006-05 et 2006-06 [[t8525564-035], [t8525564-037], [t8785463-002], [t8785463-003]]
- Très sévère : un seul impact peut mettre l'arche en situation critique — 2007-07 et 2009-02 [[sp-911-047], [t17527282-043]]
- Il faudrait une dizaine de mètres et un bouclier aminci pour faire exploser la structure — 2025-05 [[t72960090-004]]

**Retenu :** Critique à partir de 1 m, destruction vers 10 m

**Pourquoi :** Les deux dernières déclarations sont compatibles. Celle de 2006 suppose un trou de la taille du projectile et ne compte pas l'onde de choc : 2,4 PJ, soit 0,6 mégatonne à 3000 km/s, que l'auteur dit lui-même devoir calculer ([t8931427-004]).

Documents : [12]

### <a id="protection-c07"></a>protection-c07 — Distance de détection et temps de réaction en 2006

- 200 jours de temps de réaction, donc détection à 0,2 année-lumière — 2006-06 [[t8785463-025], [t8785463-027]]
- 2 h de préavis, 30 millions de km — 2007-07 et 2009-02 [[t17527282-069], [t17527282-070], [sp-911-071]]

**Retenu :** Préavis de quelques heures

**Pourquoi :** Remplacé par l'auteur, qui note que la brièveté de la manœuvre change tout ([t8794933-012]). En 200 jours à 4500 km/s l'arche parcourt 0,008 année-lumière, et non 0,2.

Documents : [12]

### <a id="protection-c08"></a>protection-c08 — Surface de la collerette de 2008

- 206 km² au total — 2008-11 [[cs-112268-024]]
- 127 km² de cône et 74 km² de disque, soit 201 km² — 2008-11 [[cs-112268-022], [cs-112268-023]]

**Retenu :** Sans objet aujourd'hui ; 251 km² pour le tracé actuel

**Pourquoi :** Erreur d'addition de 2,5 %, sans suite.

Documents : [12]

### <a id="protection-c09"></a>protection-c09 — Flux de neutrons vers l'arche en 2008

- 3e17 neutrons par m² et par seconde, à 2,45 MeV — 2008-11 [[cs-112268-008], [cs-112268-009]]
- 1 GW/m² de puissance neutronique — 2008-11 [[cs-112268-010]]

**Retenu :** Aucune des deux

**Pourquoi :** 3e17 neutrons de 2,45 MeV font 0,12 MW/m² ; 1 GW/m² en demande 2,5e21. Les 1,7e38 neutrons de 2026, étalés sur 670 ans et 251 km², font 3e19 par m² et par seconde s'ils sont tous arrêtés par le bouclier.

Documents : [12]

### <a id="protection-c10"></a>protection-c10 — Bouclier magnétique contre le rayonnement cosmique

- Écarté : dépense inutile, solution active, peu efficace contre le gamma — 2006-05 à 2007-02 [[t8525564-020], [t8864816-003], [t8864816-013], [sp-ce232-005]]
- Envisageable, voire souhaitable — 2007-10 [[sp-c19690-026]]

**Retenu :** Pas de bouclier magnétique

**Pourquoi :** Jamais repris ensuite ; en 2016 et 2022 la protection n'est faite que de glace, de paroi et d'eau ([fs-5749767-003], [t66225992-004]).

### <a id="protection-c11"></a>protection-c11 — Gain et portée du radar de proue

- gain d'environ 10 puissance 18 pour une parabole de 200 m à 1 µm, d'où 3 millions de km pour 1 cm² et 30 pour 1 m² — 2009-02 [[t17527282-077], [t17527282-081], [t17527282-083]]
- la formule du même message, G = 4 pi A / lambda², donne 3,9e17, d'où 1,7 million de km pour 1 cm² et 17 pour 1 m² — 2009-02, recalculé [[t17527282-075], [t17527282-076], [t17527282-073], [t17527282-079]]

**Retenu :** 3 et 30 millions de km, valeurs de l'auteur ; écart signalé

**Pourquoi :** Gain arrondi à la puissance de dix supérieure ; avec 1e18, sa formule de portée donne 2,7 millions de km, qu'il écrit 3. Le préavis pour un corps de 1 m² tombe de 2 h à 1 h à 4500 km/s, et vaut 1 h 30 à 3000 km/s. La conclusion, des sondes placées loin devant, en sort renforcée.

Documents : [12]

[cs-112268-008]: references-astronautique.md#cs-112268-008
[cs-112268-009]: references-astronautique.md#cs-112268-009
[cs-112268-010]: references-astronautique.md#cs-112268-010
[cs-112268-022]: references-astronautique.md#cs-112268-022
[cs-112268-023]: references-astronautique.md#cs-112268-023
[cs-112268-024]: references-astronautique.md#cs-112268-024
[cs-112268-083]: references-astronautique.md#cs-112268-083
[fs-3737252-077]: references-futura-2011.md#fs-3737252-077
[fs-3927766-004]: references-futura-2012.md#fs-3927766-004
[fs-3927766-005]: references-futura-2012.md#fs-3927766-005
[fs-3929258-010]: references-futura-2012.md#fs-3929258-010
[fs-3929258-016]: references-futura-2012.md#fs-3929258-016
[fs-3930704-008]: references-futura-2012.md#fs-3930704-008
[fs-416673-011]: references-futura-2005.md#fs-416673-011
[fs-416673-015]: references-futura-2005.md#fs-416673-015
[fs-418452-003]: references-futura-2005.md#fs-418452-003
[fs-422654-002]: references-futura-2005.md#fs-422654-002
[fs-4537064-022]: references-futura-2013.md#fs-4537064-022
[fs-4597112-003]: references-futura-2013.md#fs-4597112-003
[fs-4597112-036]: references-futura-2013.md#fs-4597112-036
[fs-5731417-036]: references-futura-2016.md#fs-5731417-036
[fs-5749767-003]: references-futura-2016.md#fs-5749767-003
[sp-911-015]: references-strangepaths.md#sp-911-015
[sp-911-019]: references-strangepaths.md#sp-911-019
[sp-911-047]: references-strangepaths.md#sp-911-047
[sp-911-070]: references-strangepaths.md#sp-911-070
[sp-911-071]: references-strangepaths.md#sp-911-071
[sp-c19690-026]: references-strangepaths.md#sp-c19690-026
[sp-c281-014]: references-strangepaths.md#sp-c281-014
[sp-c281-019]: references-strangepaths.md#sp-c281-019
[sp-ce164-019]: references-strangepaths.md#sp-ce164-019
[sp-ce232-005]: references-strangepaths.md#sp-ce232-005
[t17527282-015]: references-hfr-2009.md#t17527282-015
[t17527282-019]: references-hfr-2009.md#t17527282-019
[t17527282-043]: references-hfr-2009.md#t17527282-043
[t17527282-068]: references-hfr-2009.md#t17527282-068
[t17527282-069]: references-hfr-2009.md#t17527282-069
[t17527282-070]: references-hfr-2009.md#t17527282-070
[t17527282-073]: references-hfr-2009.md#t17527282-073
[t17527282-075]: references-hfr-2009.md#t17527282-075
[t17527282-076]: references-hfr-2009.md#t17527282-076
[t17527282-077]: references-hfr-2009.md#t17527282-077
[t17527282-079]: references-hfr-2009.md#t17527282-079
[t17527282-081]: references-hfr-2009.md#t17527282-081
[t17527282-083]: references-hfr-2009.md#t17527282-083
[t42071033-072]: references-hfr-2015.md#t42071033-072
[t42071033-074]: references-hfr-2015.md#t42071033-074
[t49841072-059]: references-hfr-2017.md#t49841072-059
[t55774363-046]: references-hfr-2019.md#t55774363-046
[t66225992-004]: references-hfr-2022.md#t66225992-004
[t72960090-004]: references-hfr-2025.md#t72960090-004
[t74556255-009]: references-hfr-2026.md#t74556255-009
[t74556255-011]: references-hfr-2026.md#t74556255-011
[t74556255-013]: references-hfr-2026.md#t74556255-013
[t74653641-017]: references-hfr-2026.md#t74653641-017
[t74653641-019]: references-hfr-2026.md#t74653641-019
[t74653641-021]: references-hfr-2026.md#t74653641-021
[t74653641-022]: references-hfr-2026.md#t74653641-022
[t74653641-035]: references-hfr-2026.md#t74653641-035
[t74653641-106]: references-hfr-2026.md#t74653641-106
[t7643043-015]: references-hfr-2006.md#t7643043-015
[t7643043-019]: references-hfr-2006.md#t7643043-019
[t8525564-020]: references-hfr-2006.md#t8525564-020
[t8525564-029]: references-hfr-2006.md#t8525564-029
[t8525564-035]: references-hfr-2006.md#t8525564-035
[t8525564-037]: references-hfr-2006.md#t8525564-037
[t8785463-002]: references-hfr-2006.md#t8785463-002
[t8785463-003]: references-hfr-2006.md#t8785463-003
[t8785463-025]: references-hfr-2006.md#t8785463-025
[t8785463-027]: references-hfr-2006.md#t8785463-027
[t8794933-012]: references-hfr-2006.md#t8794933-012
[t8864816-003]: references-hfr-2006.md#t8864816-003
[t8864816-013]: references-hfr-2006.md#t8864816-013
[t8931427-004]: references-hfr-2006.md#t8931427-004
[t9842698-011]: references-hfr-2006.md#t9842698-011
[10]: ../10-masses-et-carburant.md
[12]: ../12-protection-et-risques.md
[20]: ../20-chronologie.md
