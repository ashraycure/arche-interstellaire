<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Contradictions — Variantes étudiées

[Retour à la documentation](../README.md) · [Tous les domaines](contradictions.md)

Affirmations de l'auteur qui ne s'accordent pas, et ce que la documentation retient. Tiré de `docs/arche/registres/`. « Documents » : ceux qui citent l'entrée.

### <a id="variantes-c01"></a>variantes-c01 — Surface et masse de la voile de 400 km

- 500 000 km² et 0,1 Mt — 2006-02 [[fs-502603-003], [fs-502603-005], [cs-6922-003]]
- 125 000 km² et 25 000 t — 2006-02 à 2006-12 [[t7640805-067], [t7640805-068], [fs-895534-006], [fs-895534-007]]

**Retenu :** 125 000 km² et 25 000 t

**Pourquoi :** Un disque de 400 km de diamètre fait 125 700 km². La première valeur prend le diamètre pour le rayon ; elle est corrigée trois jours plus tard, sans commentaire.

### <a id="variantes-c02"></a>variantes-c02 — Puissance du laser et poussée demandée

- poussée de 350 GN pour accélérer 50 Gt à 7 mm/s² — 2006-02 et 2006-12 [[t7640805-073], [fs-895534-013]]
- laser de 1 milliard de GW, voile éclairée 10 000 fois plus que par le Soleil — 2006-02 et 2006-12 [[t7640805-078], [t7640805-080], [fs-895534-017], [fs-895534-018]]

**Retenu :** les deux nombres sont conservés, avec l'écart

**Pourquoi :** À 6,7 N/GW, taux donné dans le même message, 1 milliard de GW pousse à 6,7 GN, 52 fois moins que les 350 GN voulus ; il faudrait 52 milliards de GW. Sur 125 000 km², 1 milliard de GW fait 8 MW/m², soit 5300 fois 1500 W/m² et non 10 000. Autre écart : 350 GN font 36 Mt de poussée, et non 3,5 Mt comme écrit à côté. La conclusion de l'auteur (solution trop exigeante) s'en trouve renforcée.

Documents : [19]

### <a id="variantes-c03"></a>variantes-c03 — Éclairement de la voile photonique

- 10 000 fois la lumière du Soleil à 1 UA — 2006-12 [[t7640805-080], [fs-895534-018]]
- plus de 1000 fois, et « plusieurs milliers » dans le même texte — 2007-02 à 2012-08 [[sp-article-fr-149], [sp-article-fr-218], [fs-4109835-004], [fs-4109835-008], [sn-arche-interstellaire-article-152], [sn-arche-interstellaire-article-155]]
- 10 MW/m² — 2017-07 [[t50362930-004]]

**Retenu :** 10 MW/m², environ 7000 fois

**Pourquoi :** Dernière valeur, compatible avec « plusieurs milliers ». Elle donne 0,46 mm/s² à une arche de 20 Gt ; à 1000 fois, on n'a que 0,06 mm/s², loin d'« égaler les moteurs à fusion » comme le dit le message de 2012 : ceux-ci donnaient alors plusieurs mm/s².

Documents : [19]

### <a id="variantes-c04"></a>variantes-c04 — Table des trajets à voile sans moteur

- poussée de 6,7 N/GW, soit 9,4 µN/m² à 1 UA (voile réfléchissante) — 2006-08-02 [[t9097717-004], [t9097717-013]]
- table donnant 115 km/s et 0,38 al en 1000 ans — 2006-08-09 [[t9168161-018], [t9168161-016], [t9168161-031]]
- poussée de 4,8 µN/m² à 1 UA (voile absorbante) — 2006-08-08 [[fs-715701-003]]

**Retenu :** 115 km/s et 0,38 al, en précisant les hypothèses

**Pourquoi :** Toute la table se retrouve par v² = 2 a x0 avec 4,8 µN/m², sans l'attraction du Soleil. Une voile réfléchissante donnerait 165 km/s et 0,55 al. Avec la gravité, la première ligne (1000 m² par kg, soit 1,1 g/m² en tout) ne quitterait même pas le Soleil. L'ordre de grandeur et la conclusion tiennent. La table va par ailleurs jusqu'à 0,39 al alors que le texte dit « on ne dépasse pas 0,38 » : arrondi.

Documents : [19]

### <a id="variantes-c05"></a>variantes-c05 — Masse surfacique sous laquelle une voile s'échappe du Soleil

- 0,2 g/m², puis « 0,2 g/m » pour le rapport inverse A/m — 2009-09 [[fs-2551444-001], [fs-2551444-003]]
- équation posée par l'auteur : départ si A P / m dépasse G M / x0², avec P = 4,8 µN/m² — 2009-09 [[fs-2548216-001], [fs-2548216-003], [fs-2548216-005]]

**Retenu :** 0,81 g/m² d'après l'équation de l'auteur

**Pourquoi :** Le seuil de 0,2 g/m² est repris de la réponse d'un participant, qui avait d'abord trouvé 0,81 puis 0,6 g/m². Ne pas donner 0,2 comme un résultat de l'auteur.

Documents : [19]

### <a id="variantes-c06"></a>variantes-c06 — Rapport de masse d'un vaisseau à 0,9 c

- carburant par kg de structure sans freiner : 1e12, 360, 25 et 18 pour une éjection à 0,1, 0,5, 0,9 et 1 c ; avec freinage : 1e25, 130 320, 693 et 360 — 2011-10 [[fs-3753865-003], [fs-3753865-004], [fs-3753865-005], [fs-3753865-006]]
- pour une matière changée en lumière, rapport = exp(accélération × durée / c), soit 4,4 pour atteindre 0,9 c — 2007-01 à 2025-06 [[t10312270-008], [sn-arche-interstellaire-article-010], [t73105002-005]]

**Retenu :** les valeurs données « sans freinage » valent en réalité pour l'aller avec freinage

**Pourquoi :** La formule relativiste du rapport de masse est ((1+v/c)/(1-v/c)) puissance c/2u ; l'auteur a écrit c/u, le double. Sans freiner : 2,5 millions, 18, 4,1 et 3,4 ; en freinant : 6e12, 360, 25 et 18. La « masse terrestre » de carburant par kilogramme ([fs-3753865-008]) devient 6 milliards de tonnes : toujours impossible avec la fusion.

Documents : [19]

### <a id="variantes-c07"></a>variantes-c07 — Accélération du vaisseau à fusion lancé à c/3

- 70 g en fin de parcours — 2010-06 [[fs-3042893-018]]
- poussée de 7 Mt sur un vaisseau de 10 000 t — 2010-06 [[fs-3042893-017], [fs-3042893-008]]

**Retenu :** 700 g

**Pourquoi :** 7 Mt / 10 000 t = 700. Les autres nombres du message sont justes (148, 22 000, 220 Mt, 1e26 J, 3,5 t/s).

Documents : [19]

### <a id="variantes-c08"></a>variantes-c08 — Accélération du canot de sauvetage

- 1e-3 m/s² au début du freinage, « pas loin » de g à la fin — 2010-12 [[fs-3338405-028], [fs-3338405-032]]
- 8 Mt de poussée, 7 Gt de carburant, Moyeu de 2 Mt — 2010-12 [[fs-3338405-023], [fs-3338405-027], [fs-3338405-019]]

**Retenu :** 1,1e-2 m/s² au début ; à la fin, poussée à réduire

**Pourquoi :** 8 / 7000 = 1,1e-3 g et non m/s². À la fin, 8 Mt sur 2 Mt feraient 4 g si la poussée restait entière et si l'on ne comptait ni la corolle ni le mât.

### <a id="variantes-c09"></a>variantes-c09 — Masse du collecteur du statoréacteur

- environ 250 kt pour un film de Mylar de 1 mm — 2010-05 [[fs-2998987-010], [fs-2998987-009]]
- diamètre de 1000 km — 2010-05 [[fs-2998987-004]]

**Retenu :** environ 1 Gt

**Pourquoi :** 785 000 km² × 1 mm × 1400 kg/m³ = 1,1 Gt, soit 4400 fois plus. La conclusion (masse prohibitive, il faut un collecteur magnétique) en sort renforcée.

Documents : [19]

### <a id="variantes-c10"></a>variantes-c10 — Gain de masse d'un voyage dans le Moyeu seul

- masse utile divisée par 1000 — 2013-06 [[t34830456-031], [fs-4542364-041]]
- Moyeu 100 fois moins massif, vitesse 10 fois plus grande à énergie égale — 2018-06 [[t53443552-006], [t53443552-009]]
- Moyeu de 130 Mt — 2019-07 [[t57003057-033]]

**Retenu :** 100 à 150 fois, donc 10 à 12 fois plus vite

**Pourquoi :** 20 Gt / 130 Mt = 154. Le facteur 1000 de 2013 supposait un Moyeu bien plus léger et un équipage endormi.

### <a id="variantes-c11"></a>variantes-c11 — Jugement sur une propulsion inspirée d'Orion

- impulsion spécifique trop modeste pour les étoiles, bon pour le système solaire — 2007-01 et 2007-02 [[cs-39263-003], [sp-ce221-001]]
- « sans doute le concept le plus réaliste » pour l'arche — 2008-10 [[t16535075-003]]
- injouable sous forme de charges nucléaires : fabrication, uranium enrichi, neutrons — 2019-03 [[t55913254-010], [t55913254-011], [t55913254-012]]
- la propulsion pulsée retenue revient à une conception de type Orion — 2026-08 [[t75137647-004]]

**Retenu :** bombes écartées, principe des explosions répétées repris

**Pourquoi :** En 2007, l'auteur juge le projet historique, à bombes de fission de 10 kt (100 km/s). En 2008, il parle de charges de 10 Mt et de maturité technique, tout en disant avoir choisi plus hypothétique (fusion électrostatique). En 2019, il rejette les bombes et garde les impulsions ; en 2026, il assume la parenté.

### <a id="variantes-c12"></a>variantes-c12 — Masse de l'arche à voile laser

- avec le laser, l'arche « ne fait plus que » 70 Gt — 2006-02 et 2006-12 [[t7640805-077], [fs-895534-016]]
- l'arche, qui était à 70 Gt, doit être dans les 50 Gt — 2006-12 [[fs-895534-001]]

**Retenu :** 70 Gt, pour l'arche de 55 Gt à vide de février 2006

**Pourquoi :** 55 Gt × exp(4000/15 000) = 72 Gt : masse sèche et carburant de freinage, au lieu de 100 Gt. Le message de décembre recopie le texte de février sans le mettre à jour.

### <a id="variantes-c13"></a>variantes-c13 — Bilan de la « vache à deutérium »

- fractionner coûte plus de carburant, « bien au contraire » — 2008-02-22 [[sp-c38457-012]]
- équivalent au plan des masses, si l'on néglige la structure du convoi — 2008-02-25 [[sp-c39120-002], [sp-c39120-005]]

**Retenu :** aucune économie : à égalité au mieux

**Pourquoi :** Le premier calcul comptait deux fois la structure de l'arche (M = e^v au lieu de e^v - 1). L'auteur le corrige trois jours plus tard, après une remarque.

### <a id="variantes-c14"></a>variantes-c14 — Masse de la sonde Daedalus

- charge utile de 54 kt — 2007-02 [[sp-c288-009]]
- masse de 54 kt pour une sonde de ces dimensions — 2008-09 [[sp-ci72589-001]]

**Retenu :** 54 kt en tout

**Pourquoi :** C'est la masse totale au départ du projet de la British Interplanetary Society, carburant compris. Donnée extérieure à l'arche.

### <a id="variantes-c15"></a>variantes-c15 — Antimatière d'une fusée à 1 g vers Epsilon Eridani

- 151 kg par kilogramme de vaisseau, pour 4,92 ans à bord — 2007-10 [[sp-c19690-007], [sp-c19690-003]]
- 4,92 ans à 1 g en demandent 159 — 2007-10, recalculé [[sp-c19690-003]]

**Retenu :** 151 kg, valeur de l'auteur ; écart signalé

**Pourquoi :** Exp(g T / c) - 1, la formule qui redonne ses valeurs pour Alpha du Centaure (37 pour 36) et pour la Galaxie, donne 158 à 160 kg selon l'arrondi des constantes. Écart de 5 %, sans effet sur la conclusion ; 151 kg correspondraient à 10,1 années-lumière et non 10,4.

Documents : [19]

[cs-39263-003]: references-astronautique.md#cs-39263-003
[cs-6922-003]: references-astronautique.md#cs-6922-003
[fs-2548216-001]: references-futura-2009.md#fs-2548216-001
[fs-2548216-003]: references-futura-2009.md#fs-2548216-003
[fs-2548216-005]: references-futura-2009.md#fs-2548216-005
[fs-2551444-001]: references-futura-2009.md#fs-2551444-001
[fs-2551444-003]: references-futura-2009.md#fs-2551444-003
[fs-2998987-004]: references-futura-2010.md#fs-2998987-004
[fs-2998987-009]: references-futura-2010.md#fs-2998987-009
[fs-2998987-010]: references-futura-2010.md#fs-2998987-010
[fs-3042893-008]: references-futura-2010.md#fs-3042893-008
[fs-3042893-017]: references-futura-2010.md#fs-3042893-017
[fs-3042893-018]: references-futura-2010.md#fs-3042893-018
[fs-3338405-019]: references-futura-2010.md#fs-3338405-019
[fs-3338405-023]: references-futura-2010.md#fs-3338405-023
[fs-3338405-027]: references-futura-2010.md#fs-3338405-027
[fs-3338405-028]: references-futura-2010.md#fs-3338405-028
[fs-3338405-032]: references-futura-2010.md#fs-3338405-032
[fs-3753865-003]: references-futura-2011.md#fs-3753865-003
[fs-3753865-004]: references-futura-2011.md#fs-3753865-004
[fs-3753865-005]: references-futura-2011.md#fs-3753865-005
[fs-3753865-006]: references-futura-2011.md#fs-3753865-006
[fs-3753865-008]: references-futura-2011.md#fs-3753865-008
[fs-4109835-004]: references-futura-2012.md#fs-4109835-004
[fs-4109835-008]: references-futura-2012.md#fs-4109835-008
[fs-4542364-041]: references-futura-2013.md#fs-4542364-041
[fs-502603-003]: references-futura-2006.md#fs-502603-003
[fs-502603-005]: references-futura-2006.md#fs-502603-005
[fs-715701-003]: references-futura-2006.md#fs-715701-003
[fs-895534-001]: references-futura-2006.md#fs-895534-001
[fs-895534-006]: references-futura-2006.md#fs-895534-006
[fs-895534-007]: references-futura-2006.md#fs-895534-007
[fs-895534-013]: references-futura-2006.md#fs-895534-013
[fs-895534-016]: references-futura-2006.md#fs-895534-016
[fs-895534-017]: references-futura-2006.md#fs-895534-017
[fs-895534-018]: references-futura-2006.md#fs-895534-018
[sn-arche-interstellaire-article-010]: references-pages.md#sn-arche-interstellaire-article-010
[sn-arche-interstellaire-article-152]: references-pages.md#sn-arche-interstellaire-article-152
[sn-arche-interstellaire-article-155]: references-pages.md#sn-arche-interstellaire-article-155
[sp-article-fr-149]: references-pages.md#sp-article-fr-149
[sp-article-fr-218]: references-pages.md#sp-article-fr-218
[sp-c19690-003]: references-strangepaths.md#sp-c19690-003
[sp-c19690-007]: references-strangepaths.md#sp-c19690-007
[sp-c288-009]: references-strangepaths.md#sp-c288-009
[sp-c38457-012]: references-strangepaths.md#sp-c38457-012
[sp-c39120-002]: references-strangepaths.md#sp-c39120-002
[sp-c39120-005]: references-strangepaths.md#sp-c39120-005
[sp-ce221-001]: references-strangepaths.md#sp-ce221-001
[sp-ci72589-001]: references-strangepaths.md#sp-ci72589-001
[t10312270-008]: references-hfr-2007.md#t10312270-008
[t16535075-003]: references-hfr-2008.md#t16535075-003
[t34830456-031]: references-hfr-2013.md#t34830456-031
[t50362930-004]: references-hfr-2017.md#t50362930-004
[t53443552-006]: references-hfr-2018.md#t53443552-006
[t53443552-009]: references-hfr-2018.md#t53443552-009
[t55913254-010]: references-hfr-2019.md#t55913254-010
[t55913254-011]: references-hfr-2019.md#t55913254-011
[t55913254-012]: references-hfr-2019.md#t55913254-012
[t57003057-033]: references-hfr-2019.md#t57003057-033
[t73105002-005]: references-hfr-2025.md#t73105002-005
[t75137647-004]: references-hfr-2026.md#t75137647-004
[t7640805-067]: references-hfr-2006.md#t7640805-067
[t7640805-068]: references-hfr-2006.md#t7640805-068
[t7640805-073]: references-hfr-2006.md#t7640805-073
[t7640805-077]: references-hfr-2006.md#t7640805-077
[t7640805-078]: references-hfr-2006.md#t7640805-078
[t7640805-080]: references-hfr-2006.md#t7640805-080
[t9097717-004]: references-hfr-2006.md#t9097717-004
[t9097717-013]: references-hfr-2006.md#t9097717-013
[t9168161-016]: references-hfr-2006.md#t9168161-016
[t9168161-018]: references-hfr-2006.md#t9168161-018
[t9168161-031]: references-hfr-2006.md#t9168161-031
[19]: ../19-variantes-etudiees.md
