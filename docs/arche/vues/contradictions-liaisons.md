<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->

# Contradictions — Navigation, communications et vaisseaux annexes

[Retour à la documentation](../README.md) · [Tous les domaines](contradictions.md)

Affirmations de l'auteur qui ne s'accordent pas, et ce que la documentation retient. Tiré de `docs/arche/registres/`. « Documents » : ceux qui citent l'entrée.

### <a id="liaisons-c01"></a>liaisons-c01 — Débit de la liaison laser : octets ou bits

- De l'ordre de 10 Mo/s à 1 année-lumière et 100 ko/s à 10, dans l'article de présentation — 2007-02 à 2018-06 [[sp-article-fr-374], [sp-article-fr-375], [sn-arche-interstellaire-article-426], [t53525291-069], [t53525291-070]]
- 10 Mbit/s à 1 année-lumière et 100 kbit/s à 10, dans le calcul détaillé — 2011-10 à 2018-12 [[fs-3739425-019], [fs-4097070-016], [fs-4536142-048], [t55290202-014], [t55290202-015]]

**Retenu :** 10 Mbit/s et 100 kbit/s

**Pourquoi :** Les deux textes partent des mêmes données (1 MW, 1 µm). Le calcul de lambda0, recopié par l'auteur, donne 35 Mbit/s théoriques et se vérifie au chiffre près. L'article a remplacé les bits par des octets : huit fois trop. Le calcul est aussi le texte le plus récent.

Documents : [18]

### <a id="liaisons-c03"></a>liaisons-c03 — Longueur d'onde du canal principal

- Infrarouge, 1 µm, domaine le moins brouillé par le plasma — 2007-01 à 2018-12 [[cs-38667-005], [sp-article-fr-373], [t53525291-065], [t55290202-006]]
- Plutôt l'optique : dans le vert si l'on passe par la lentille solaire ; l'arche hyper équipée à toutes les longueurs d'onde — 2012-08 [[t31375394-007], [t31375394-008], [t31375394-009]]
- 32 GHz, soit 9 mm, dans l'exemple de la lentille solaire — 2011-10 à 2020-07 [[t28163402-019], [t55290202-035], [t60280981-004]]

**Retenu (provisoire) :** 1 µm pour le laser direct ; 32 GHz reste un exemple de calcul

**Pourquoi :** Dernière valeur donnée pour l'arche elle-même. Le vert et 32 GHz vont avec la lentille solaire, que l'auteur n'a jamais dimensionnée pour l'arche.

### <a id="liaisons-c04"></a>liaisons-c04 — Puissance d'émission avec la lentille solaire

- 40 W depuis Alpha du Centaure avec une lentille, 0,1 mW avec une lentille à chaque bout — 2011-10 à 2018-12 [[t28163402-018], [t28163402-023], [t55290202-034], [t55290202-038]]
- 0,1 mW depuis Alpha du Centaure, sans mention de la seconde lentille — 2011-10 et 2013-06 [[fs-3752053-007], [fs-4536142-028]]

**Retenu :** 40 W avec une lentille, 0,1 mW pour le pont radio

**Pourquoi :** Le calcul cité (Maccone) attribue le dixième de milliwatt au pont Soleil et Alpha du Centaure ([t60280981-001], [t60280981-005]). Les messages de Futura ont abrégé. Le bilan de liaison refait par le projet est compatible avec 40 W.

Documents : [18]

### <a id="liaisons-c05"></a>liaisons-c05 — Précision de pointage du laser

- 0,02 seconde d'angle, soit 1e-7 radian — 2007-01 [[cs-38667-009]]
- De l'ordre du nanoradian — 2011-04 [[t26218254-005]]

**Retenu (provisoire) :** Le nanoradian, valeur la plus récente

**Pourquoi :** Cent fois plus sévère que la première. Le faisceau de 1 m de rayon s'ouvre de 3,2e-7 radian : pour ce faisceau, la valeur de 2007 suffirait. Le nanoradian conviendrait à un émetteur de plusieurs dizaines de mètres ou plus, dont l'auteur ne parle pas.

### <a id="liaisons-c06"></a>liaisons-c06 — Capsules d'information comparées au laser

- Une capsule de 1 g à 0,5 c doit porter 60 000 Go/g à 1 année-lumière, 600 à 10, pour égaler le laser — 2007-01 [[cs-38754-007], [cs-38754-008]]
- Les données du message (2,8e13 J et 35 bits par joule) donnent 122 000 et 1200 Go/g — 2007-01 [[cs-38754-002], [cs-38754-003], [cs-38754-006]]

**Retenu :** Sans effet : piste non reprise

**Pourquoi :** Facteur 2, comme si une seule énergie cinétique avait été comptée au lieu des deux annoncées.

### <a id="liaisons-c07"></a>liaisons-c07 — Nombre et portée des sondes éclaireuses

- 220 sondes, portée 2800 km, gain d'antenne d'environ 1e9 — 2012-02 [[fs-3931239-007], [fs-3931239-012], [fs-3931239-014]]
- Avec les données écrites (parabole de 10 m, 0,1 mm, 100 kW), le gain est de 1e11, la portée de 1500 km et il faut 790 sondes — 2012-02 [[fs-3931239-003], [fs-3931239-005], [fs-3931239-006], [fs-3931239-009]]
- Cône de surveillance établi pour un évitement en 2200 s ; la formule écrite pose racine(R / 2a sin b) au lieu de racine(2R / a sin b), ce qui divise la durée par 2 — 2012-02 [[fs-3929258-016], [fs-3929258-017], [fs-3929258-018], [fs-3929258-024]]

**Retenu (provisoire) :** « Quelques centaines » comme configuration de l'auteur ; environ 25 000 avec le design actuel

**Pourquoi :** L'auteur prévient que le chiffre est à peine indicatif ([fs-3931239-015]). Le résultat n'est pas reproductible, et l'évitement demande aujourd'hui 6 h, ce qui multiplie la surface à couvrir par cent.

Documents : [18]

### <a id="liaisons-c08"></a>liaisons-c08 — Accélération des microsondes au lancement

- De l'ordre de 100 000 g, sur moins d'un kilomètre, jusqu'à c/10 — 2013-03 [[t33767417-027], [t33767417-028], [t33767417-029]]
- Atteindre c/10 sur 1 km demande environ 5e10 g ; 100 000 g sur 1 km ne donnent que 44 km/s — 2013-03 [[t33767417-027], [t33767417-028]]

**Retenu :** Aucune valeur retenue comme paramètre

**Pourquoi :** v² / 2d. Les trois nombres sont incompatibles d'un facteur 500 000. À 100 000 g il faudrait 460 000 km.

Documents : [18]

### <a id="liaisons-c09"></a>liaisons-c09 — Taille de l'essaim et durée du trajet

- Dix arches pour 10 années-lumière, ou pour un millénaire, à une par siècle et à c/100 constant — 2025-11 et 2026-04 [[t73867083-034], [t74552079-004]]
- Le trajet type dure 1720 ans pour 10,5 années-lumière ; la même règle donne 18 arches — 2026-05 [[t74552079-003], [t74556255-007]]
- Trois arches de conserve — 2005-08 à 2008-11 [[fs-322771-007], [fs-670746-013], [t16798519-005]]

**Retenu (provisoire) :** Dix arches, valeur de l'auteur, avec la remarque

**Pourquoi :** L'auteur applique la durée réelle au freinage (630 ans, sept arches) mais une durée simplifiée à l'ensemble du trajet. Les trois arches sont un état ancien.

Documents : [18]

### <a id="liaisons-c10"></a>liaisons-c10 — Capacité d'une navette

- Six places, simple coque d'eau accrochée aux câbles — 2012-06 [[t30533724-001], [t30533724-002]]
- 25 personnes, puis moins d'une centaine — 2006-05 à 2009-10 [[fs-671026-017], [t8516125-032], [sp-1329-006]]

**Retenu :** Deux appareils différents : navette de service et navette atmosphérique

**Pourquoi :** La première circule autour de la corolle, la seconde se pose sur des planètes. L'auteur ne distingue pas les noms, mais les fonctions n'ont rien de commun.

### <a id="liaisons-c11"></a>liaisons-c11 — Trajet des navettes de service et sens du bouclier d'eau

- Depuis le quai, le bouclier surplombe les navettes à 60° vers l'avant ; la station est tout en haut — 2009-03 et 2012-06 [[t30532391-026], [t30532391-027], [t17860802-024]]
- La jupe s'évase vers l'arrière, du côté de la corolle, depuis 2019 — 2019-02 à 2026-05 [[t55774363-046], [t74653641-017]]

**Retenu (provisoire) :** Même trajet, reporté sur la jupe actuelle

**Pourquoi :** Le récit décrit le plan de son époque. Le principe est gardé : quai au pied, côté ombre, montée le long de la jupe, station au bord libre. La vue change : le bouclier ne fait plus un plafond au-dessus de la paroi, il s'écarte derrière elle.

### <a id="liaisons-c12"></a>liaisons-c12 — Nombre de navettes atmosphériques

- On peut s'en tenir à moins de 10 appareils — 2006-05 [[t8516125-034]]
- Douze, une par secteur — 2006-05 à 2009-10 [[t8516125-035], [fs-671026-016], [t17424164-020], [sp-1329-004]]

**Retenu :** Douze

**Pourquoi :** L'auteur se corrige dans la phrase suivante, et répète douze ensuite.

### <a id="liaisons-c13"></a>liaisons-c13 — Observer la cible pendant tout le trajet

- Grandes paraboles adossées au bouclier carburant, à l'avant, pour observer le but pendant tout le trajet — 2014-11 [[t40103369-004], [t40103369-006]]
- Au freinage, la glace est à la poupe et la corolle allumée à la proue — 2013-09 à 2026-05 [[t74556255-011], [t74653641-078]]

**Retenu (provisoire) :** Observatoire de proue en A1, A2 et B seulement

**Pourquoi :** Pendant les 630 dernières années, la place des télescopes est derrière et leur vue est barrée par les jets. L'auteur n'en parle pas.

Documents : [18]

[cs-38667-005]: references-astronautique.md#cs-38667-005
[cs-38667-009]: references-astronautique.md#cs-38667-009
[cs-38754-002]: references-astronautique.md#cs-38754-002
[cs-38754-003]: references-astronautique.md#cs-38754-003
[cs-38754-006]: references-astronautique.md#cs-38754-006
[cs-38754-007]: references-astronautique.md#cs-38754-007
[cs-38754-008]: references-astronautique.md#cs-38754-008
[fs-322771-007]: references-futura-2005.md#fs-322771-007
[fs-3739425-019]: references-futura-2011.md#fs-3739425-019
[fs-3752053-007]: references-futura-2011.md#fs-3752053-007
[fs-3929258-016]: references-futura-2012.md#fs-3929258-016
[fs-3929258-017]: references-futura-2012.md#fs-3929258-017
[fs-3929258-018]: references-futura-2012.md#fs-3929258-018
[fs-3929258-024]: references-futura-2012.md#fs-3929258-024
[fs-3931239-003]: references-futura-2012.md#fs-3931239-003
[fs-3931239-005]: references-futura-2012.md#fs-3931239-005
[fs-3931239-006]: references-futura-2012.md#fs-3931239-006
[fs-3931239-007]: references-futura-2012.md#fs-3931239-007
[fs-3931239-009]: references-futura-2012.md#fs-3931239-009
[fs-3931239-012]: references-futura-2012.md#fs-3931239-012
[fs-3931239-014]: references-futura-2012.md#fs-3931239-014
[fs-3931239-015]: references-futura-2012.md#fs-3931239-015
[fs-4097070-016]: references-futura-2012.md#fs-4097070-016
[fs-4536142-028]: references-futura-2013.md#fs-4536142-028
[fs-4536142-048]: references-futura-2013.md#fs-4536142-048
[fs-670746-013]: references-futura-2006.md#fs-670746-013
[fs-671026-016]: references-futura-2006.md#fs-671026-016
[fs-671026-017]: references-futura-2006.md#fs-671026-017
[sn-arche-interstellaire-article-426]: references-pages.md#sn-arche-interstellaire-article-426
[sp-1329-004]: references-strangepaths.md#sp-1329-004
[sp-1329-006]: references-strangepaths.md#sp-1329-006
[sp-article-fr-373]: references-pages.md#sp-article-fr-373
[sp-article-fr-374]: references-pages.md#sp-article-fr-374
[sp-article-fr-375]: references-pages.md#sp-article-fr-375
[t16798519-005]: references-hfr-2008.md#t16798519-005
[t17424164-020]: references-hfr-2009.md#t17424164-020
[t17860802-024]: references-hfr-2009.md#t17860802-024
[t26218254-005]: references-hfr-2011.md#t26218254-005
[t28163402-018]: references-hfr-2011.md#t28163402-018
[t28163402-019]: references-hfr-2011.md#t28163402-019
[t28163402-023]: references-hfr-2011.md#t28163402-023
[t30532391-026]: references-hfr-2012.md#t30532391-026
[t30532391-027]: references-hfr-2012.md#t30532391-027
[t30533724-001]: references-hfr-2012.md#t30533724-001
[t30533724-002]: references-hfr-2012.md#t30533724-002
[t31375394-007]: references-hfr-2012.md#t31375394-007
[t31375394-008]: references-hfr-2012.md#t31375394-008
[t31375394-009]: references-hfr-2012.md#t31375394-009
[t33767417-027]: references-hfr-2013.md#t33767417-027
[t33767417-028]: references-hfr-2013.md#t33767417-028
[t33767417-029]: references-hfr-2013.md#t33767417-029
[t40103369-004]: references-hfr-2014.md#t40103369-004
[t40103369-006]: references-hfr-2014.md#t40103369-006
[t53525291-065]: references-hfr-2018.md#t53525291-065
[t53525291-069]: references-hfr-2018.md#t53525291-069
[t53525291-070]: references-hfr-2018.md#t53525291-070
[t55290202-006]: references-hfr-2018.md#t55290202-006
[t55290202-014]: references-hfr-2018.md#t55290202-014
[t55290202-015]: references-hfr-2018.md#t55290202-015
[t55290202-034]: references-hfr-2018.md#t55290202-034
[t55290202-035]: references-hfr-2018.md#t55290202-035
[t55290202-038]: references-hfr-2018.md#t55290202-038
[t55774363-046]: references-hfr-2019.md#t55774363-046
[t60280981-001]: references-hfr-2020.md#t60280981-001
[t60280981-004]: references-hfr-2020.md#t60280981-004
[t60280981-005]: references-hfr-2020.md#t60280981-005
[t73867083-034]: references-hfr-2025.md#t73867083-034
[t74552079-003]: references-hfr-2026.md#t74552079-003
[t74552079-004]: references-hfr-2026.md#t74552079-004
[t74556255-007]: references-hfr-2026.md#t74556255-007
[t74556255-011]: references-hfr-2026.md#t74556255-011
[t74653641-017]: references-hfr-2026.md#t74653641-017
[t74653641-078]: references-hfr-2026.md#t74653641-078
[t8516125-032]: references-hfr-2006.md#t8516125-032
[t8516125-034]: references-hfr-2006.md#t8516125-034
[t8516125-035]: references-hfr-2006.md#t8516125-035
[18]: ../18-liaisons-et-vaisseaux-annexes.md
