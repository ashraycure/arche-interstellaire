# 08 — Propulsion

> L'arche avance par fusion nucléaire, en éjectant du plasma derrière elle. L'auteur juge depuis 2026 qu'aucun moteur continu n'est concevable à cette échelle : la propulsion est **pulsée**, une suite de détonations dans le vide [S [moteur.principe]]. À l'accélération, chaque charge est une pastille de deutérium enfermée dans une « boule de neige » ; la glace arrête les neutrons, devient plasma, et une tuyère magnétique l'éjecte [S [t74653641-007], [t74653641-009]]. La puissance est de 10 PW, soit dix millions de milliards de watts, environ mille fois celle de l'humanité [S [moteur.puissance], [t75539719-005]]. La poussée va de 2,4 mégatonnes au départ à 0,4 au freinage [S [moteur.poussee_a1], [moteur.poussee_a3]]. Pour une masse de plusieurs centaines de milliards de tonnes, c'est peu : l'arche ne gagne que quelques kilomètres par seconde chaque année. Le jet est volontairement ralenti avec de l'eau, ce qui coûte de la masse mais économise de l'énergie [S [t49841064-006], [t73454811-001]]. Le détail du moteur reste, de l'aveu de l'auteur, « un énorme point d'interrogation » [S [t49841064-012]].

Ce document décrit le principe, les régimes et les chiffres. Les pièces qui portent les moteurs et transmettent la poussée sont dans [Corolle, mât et palier](09-corolle-mat-et-palier.md), la glace et les réactions de fusion dans [Masses et carburant](10-masses-et-carburant.md), les phases du voyage dans [Mission et trajectoire](14-mission-et-trajectoire.md).

## Vocabulaire et notations

Les moteurs fonctionnent pendant trois phases, que l'auteur nomme A1, A2 et A3. A1 et A2 forment l'accélération, A3 est le freinage. Entre les deux s'intercale la phase B, moteurs éteints [S [moteur.etat_par_phase]].

| Lettre | Grandeur | Unité employée |
|---|---|---|
| P | puissance des moteurs | PW (pétawatt, un million de milliards de watts) |
| u | vitesse d'éjection : vitesse du jet vue de l'arche | km/s |
| q | débit : masse éjectée par seconde | t/s |
| T | poussée | Mt |
| a | accélération donnée à l'arche | km/s par an |
| v | vitesse de l'arche | km/s |

L'auteur donne la poussée en **mégatonnes** (Mt). Il s'agit d'une force, le poids d'un million de tonnes sur Terre, et non d'une masse ni d'une énergie.

## Pourquoi éjecter de la matière

L'auteur pose que l'éjection de masse est la seule voie pour un grand vaisseau habité [S [pdf-t43183187-01-015], [t14458314-005], [sn-arche-interstellaire-article-166]]. Il ne veut compter sur aucune percée de la physique, ni moteur à distorsion, ni autre moyen exotique [S [t7640805-010], [t14458314-006]]. Il n'y a pas de poussée sans matière ou rayonnement jeté en sens inverse [S [t41680952-001]], et la gravité ne se fabrique pas [S [pdf-t43183187-01-013]].

Le même vaisseau pourrait emporter plusieurs sortes de moteurs. L'auteur les écarte une à une :

- **Le moteur chimique.** Son jet ne dépassera guère 10 km/s [S [fs-490779-007]] ; celui du kérosène brûlé dans l'oxygène atteint 3 km/s [S [sn-blog-question-denergie-046]]. Avec ce dernier, pour aller à 3000 km/s puis freiner, le rapport entre la masse de départ et la masse d'arrivée serait l'exponentielle de 2000 : la masse de l'univers n'y suffirait pas [S [sn-blog-question-denergie-045], [sn-blog-question-denergie-047]]. L'énergie disponible est de toute façon hors de proportion avec le besoin [S [sp-1329-017]].
- **Le moteur ionique.** Sa vitesse d'éjection, quelques centaines de km/s au plus, est trop faible [S [sp-c38468-004]]. Cet argument date de 2008, quand le jet devait dépasser 10 000 km/s.
- **L'accélérateur linéaire.** Il réclamerait une puissance électrique démesurée [S [fs-671701-009]].
- **L'antimatière.** Elle ne fait que stocker de l'énergie, avec un rendement de production de 50 % au mieux et bien moindre en pratique [S [sp-c273-001], [sp-c273-002]].
- **Le laser embarqué.** Un faisceau de lumière bien dirigé serait l'idéal en théorie, mais la conversion d'énergie en laser est trop mauvaise [S [t41681087-001], [t41681087-002]].
- **La collecte de matière en route.** L'espace proche est trop vide et le principe trop spéculatif [S [fs-1189127-011]].

Les moteurs à très forte vitesse d'éjection ont un défaut : ils poussent trop faiblement pour décoller d'une planète [S [fs-491225-001]]. L'arche n'a pas ce problème, puisqu'elle est construite dans l'espace. Pour la même raison, elle ne peut pas profiter d'un coup d'accélérateur au passage près d'un astre [S [sp-1327-007]].

L'auteur préfère éjecter directement les produits de la fusion plutôt que de fabriquer de l'électricité pour accélérer un faisceau, ce qui ferait perdre beaucoup de rendement [S [fs-3042893-002], [fs-4921488-003]]. La vitesse d'éjection résume à ses yeux tout le savoir technique des partants : elle seule relie la vitesse de croisière voulue à la quantité de carburant à emporter [S [fs-705983-002], [t9051233-022], [t10364937-009]].

## Le moteur pulsé

### Pourquoi par à-coups

Deux raisons conduisent l'auteur à renoncer au régime continu.

- **La température.** Le centre de la réaction approche le milliard de degrés [S [moteur.temperature_foyer]]. L'auteur ne voit pas comment y entretenir un régime permanent [S [t75137647-001], [t75137647-003]].
- **La chaleur perdue.** En 2015, quand il comptait encore en exawatts, l'auteur juge « illusoire » de travailler en continu [S [t42070447-027]]. En 2019, il le redit pour les 10 PW actuels [S [t55913254-003]]. Entre deux explosions, les surfaces ont le temps de rayonner les pertes, qui participent d'ailleurs à la poussée [S [t55913254-002]].

Il ajoute que des détonations dans le vide sont moins difficiles à obtenir que la production d'électricité par fusion [S [t75539719-004]].

L'idée a mûri lentement. En 2010, l'auteur cite les impulsions d'Orion comme le seul procédé à la portée de la technique actuelle [S [fs-3027883-021]]. En 2011, il y voit une option pour l'arche, « peut-être la plus réaliste », à côté du moteur continu [S [cs-243254-007]]. En mai 2015, il la juge nécessaire [S [t42070447-026]]. Elle « semble s'imposer » en mars 2019 [S [t55913254-001]], puis devient une certitude en 2026 [S [t75137647-001], [t75539719-003]].

### Pas des bombes

L'auteur reconnaît que ce moteur ramène au projet Orion des années 1950, qui proposait de pousser un vaisseau avec des bombes nucléaires [S [t75137647-004], [fs-3027883-021]]. Il écarte pourtant les bombes : il en faudrait une quantité invraisemblable, d'une précision d'horlogerie, avec beaucoup de matériaux coûteux et d'énormes masses d'uranium enrichi à 90 % ; elles produiraient de surcroît des neutrons [S [t55913254-010], [t55913254-011], [t55913254-012]].

Il imagine donc une **fusion inertielle** : une petite charge de matière fusible, comprimée et chauffée d'un coup par des lasers pulsés [S [t55913254-013]]. À la différence d'Orion, les explosions n'ont pas lieu en un seul point. Elles se répartissent en mosaïque sur plusieurs milliers d'alvéoles, chacune tirant devant un bouclier de glace, au sein d'un fort champ magnétique [S [t55913254-006], [t55913254-007], [t55913254-009]].

### Un tir, pas à pas

L'auteur décrit ainsi la vie d'une charge pendant l'accélération [S [moteur.sequence_tir]] :

1. On prélève de la glace à l'avant de l'arche, dans le bouclier carburant.
2. On en extrait le deutérium, la forme lourde de l'hydrogène.
3. On loge la charge de deutérium au cœur d'un gros glaçon profilé.
4. On convoie le glaçon jusqu'à l'arrière.
5. On le charge dans un barillet, comme une cartouche.
6. On le propulse dans le vide.
7. On déclenche le tir, au laser, au faisceau d'électrons ou autrement [S [t63140159-005]].
8. Les neutrons de la réaction chauffent la glace, qui devient plasma.
9. La tuyère magnétique éjecte ce plasma vers l'arrière.

![Un tir de moteur en cinq temps](schemas/tir.svg)

*Schéma du projet, tracé depuis les paramètres. Les cinq temps reprennent la liste à partir du chargement. L'arrière est à gauche. Le moteur est dessiné de façon schématique : l'intérieur d'une alvéole n'est pas connu [E [propulsion-l02]].*

C'est sans doute la partie la plus automatisée de l'arche ; les humains la supervisent [S [t63140159-001]]. Le chemin suivi par les glaçons entre l'avant et l'arrière n'est pas décrit. Le projet les fait passer dans les tubes creux du mât [E [propulsion-l07]].

### Le rôle de la boule de neige

La fusion de deux noyaux de deutérium produit des neutrons. Livrés à eux-mêmes, ils détruiraient la structure [S [t74653641-005]]. L'eau qui entoure la charge a donc deux fonctions : ralentir ces neutrons, et fournir la masse qui sera éjectée [S [t74653641-002], [t74653641-003]].

Les chiffres que l'auteur cite en 2026 sont des données générales de physique. Un neutron rapide parcourt environ 5 cm dans l'eau entre deux chocs. Il lui faut 18 à 20 chocs pour perdre l'essentiel de son énergie, soit 7 à 10 cm d'eau en tout [S [t74653641-011], [t74653641-012], [t74653641-013]]. L'énergie reçue dépasse de très loin ce qu'il faut pour ioniser l'eau : la glace devient instantanément un plasma [S [t74653641-014], [t74653641-015]]. Les neutrons ralentis finissent dans le bouclier d'eau, décrit dans [Protection et risques](12-protection-et-risques.md).

En 2019, avec d'autres hypothèses, l'auteur comptait 5 m de glace, et imaginait en conséquence des boules de **10 m** de diamètre [S [t56725817-015], [moteur.boule_diametre]]. Il n'a pas redonné de taille depuis.

### À quel rythme ?

En novembre 2026, l'auteur parle de détonations « à un rythme élevé » [S [t75539719-003]]. Ce rythme n'est pas chiffré, et il s'accorde mal avec les boules de 10 m. Une telle boule pèse environ 480 t [D [moteur.boule_masse]]. Au débit de la phase A1, la corolle entière n'en consommerait qu'une toutes les 18 s [D [moteur.intervalle_tirs_a1]], et une toutes les 46 à 216 s pendant A2 [D [moteur.intervalle_tirs_a2]]. Chaque tir libérerait dans le jet 180 PJ, l'équivalent de 43 mégatonnes de TNT [D [moteur.energie_tir_a1]].

Un rythme élevé suppose donc des boules beaucoup plus petites, ce que permettent les quelques centimètres d'eau de 2026. La question reste ouverte ([question propulsion-q01](vues/questions.md#propulsion-q01)) [D [propulsion-c01]]. Elle change ce qu'on verrait de l'arche : des éclairs isolés, ou un scintillement continu.

### Au freinage

Au freinage, le jet n'est plus dilué avec de l'eau, pour une raison expliquée plus bas. Il n'y a donc plus rien pour arrêter les neutrons. L'auteur propose de changer de réaction et de brûler des protons et du bore 11, qui n'en produisent pas [S [moteur.charge_freinage]]. C'est une idée de mai 2026, exposée dans [Masses et carburant](10-masses-et-carburant.md).

### La tuyère magnétique

Aucune paroi ne peut contenir un plasma d'un milliard de degrés. Un champ magnétique s'en charge : il contient l'explosion et oriente le jet [S [moteur.champ_magnetique]]. La tuyère magnétique est l'élément le plus constant de la propulsion, cité depuis 2006 [S [cs-33576-002], [t7640805-035], [sp-ce187285-004]]. En 2026, l'auteur envisage de l'alimenter avec la chaleur récupérée dans le bouclier d'eau [S [t74653641-024]].

Le rendement dépend de la façon dont le champ resserre le jet. L'auteur n'a pas su évaluer cet angle d'ouverture ni la part de poussée qu'on peut espérer [S [cs-108134-006], [cs-108134-007], [cs-108134-009]].

En 2008, l'auteur envisageait de produire ce champ avec des tubes creux où circulerait un plasma parcouru par un fort courant [S [sp-1242-018]].

## Un jet ralenti exprès

### L'idée

C'est l'apport que l'auteur tient pour nouveau : ralentir le jet avec un gaz inerte, l'eau, pour mieux employer l'énergie [S [t73454811-001]].

Un jet très rapide consomme peu de matière, mais il emporte avec lui presque toute l'énergie dépensée [S [t31320566-014], [fs-4136719-014]]. Or la matière fusible est rare, alors que la glace abonde. Il vaut donc mieux économiser l'énergie que la masse [S [t31320566-008], [t31320566-030]]. On mélange un peu de matière fusible à beaucoup d'eau, qui est chauffée et éjectée avec elle [S [t31320566-009], [t56725817-010]].

L'eau n'est pas le fluide idéal, car la décomposer consomme de l'énergie qui ne se récupère pas [S [t31320566-039], [t31320566-040]]. Mais elle se stocke sans peine, et sa dissociation pourrait absorber une partie de la chaleur des moteurs [S [t31320566-042]].

### Le jet immobile

Le cas parfait est celui où le jet part vers l'arrière exactement à la vitesse de l'arche. Vu du point de départ, le gaz éjecté est alors immobile : il n'emporte aucune énergie de mouvement, et tout va au vaisseau [S [t41132624-002], [t41167093-001], [cs-329544-003]]. L'auteur écrit cette règle u = –v.

Elle ne peut pas s'appliquer dès le départ. Quand l'arche est à l'arrêt, le jet devrait l'être aussi, et le débit serait infini [S [t56725817-001], [t31324693-001], [fs-5132906-005]]. Il faut donc un compromis, trouvé en 2015 : commencer à vitesse d'éjection constante, puis suivre la vitesse de l'arche [S [t41132624-003], [t49828372-005]].

### Trois régimes

- **A1, vitesse d'éjection constante.** L'arche part de l'arrêt. Le jet reste à 867 km/s [S [moteur.vitesse_ejection_a1]]. Ce choix vient d'un optimum : pour une accélération simple, la meilleure vitesse d'éjection vaut 0,6275 fois la vitesse à atteindre [S [moteur.rapport_ejection_a1]], ici 1380 km/s [S [acceleration.vitesse_fin_a1]].
- **A2, vitesse d'éjection variable.** Le jet suit la vitesse de l'arche, de 1380 à 3000 km/s [S [moteur.vitesse_ejection_a2_debut], [moteur.vitesse_ejection_a2_fin]]. Il passe donc d'un coup de 867 à 1380 km/s au début de cette phase.
- **A3, vitesse d'éjection constante.** Au freinage, le jet part vers l'avant, dans le sens de la marche. Sa vitesse s'ajoute à celle de l'arche et rien ne peut plus l'immobiliser [S [t41167093-002], [t74653641-025]]. L'optimum est alors un jet constant, environ 1,6 fois plus rapide que l'arche en croisière [S [moteur.rapport_ejection_a3]], soit 4800 km/s [S [moteur.vitesse_ejection_a3]].

![Vitesse du jet et vitesse de l'arche, phase par phase](schemas/regimes_jet.svg)

*Schéma du projet, tracé depuis les paramètres. Voyage vers Epsilon Eridani. Pendant A2, les deux courbes se confondent : le jet part vers l'arrière à la vitesse de l'arche, et reste immobile vu du point de départ.*

Pour le freinage, le texte de mai 2026 dit 4500 km/s et le schéma joint 4800 [D [propulsion-c04]]. La seconde valeur est retenue, parce qu'elle seule redonne le débit et la poussée du même schéma.

L'ensemble économise environ 10 % d'énergie par rapport à un jet constant, au prix d'un départ à vingt fois la masse d'arrivée [S [fusion.economie_energie], [arche.masse_rapport]].

## Les chiffres par phase

Trois formules relient toutes les valeurs :

- débit : q = 2P / u²
- poussée : T = q u = 2P / u
- accélération : a = T / M, où M est la masse de l'arche à cet instant

| Grandeur | A1 | A2 | A3 |
|---|---|---|---|
| Puissance P [S [moteur.puissance]] | 10 PW | 10 PW | 10 PW |
| Vitesse d'éjection u [S [moteur.vitesse_ejection_a1], [moteur.vitesse_ejection_a2_debut], [moteur.vitesse_ejection_a2_fin], [moteur.vitesse_ejection_a3]] | 867 km/s | 1380 → 3000 km/s | 4800 km/s |
| Débit q [S [moteur.debit_a1], [moteur.debit_a2_debut], [moteur.debit_a2_fin], [moteur.debit_a3]] | 27 t/s | 10,5 → 2,2 t/s | 0,9 t/s |
| Poussée T [S [moteur.poussee_a1], [moteur.poussee_a2_debut], [moteur.poussee_a2_fin], [moteur.poussee_a3]] | 2,4 Mt | 1,5 → 0,7 Mt | 0,4 Mt |
| Accélération au début [S [acceleration.acceleration_depart], [acceleration.acceleration_a2], [freinage.acceleration_debut]] | 1,8 km/s par an | 5,7 km/s par an | –3,5 km/s par an |
| Accélération à la fin [D [acceleration.acceleration_fin_a1_recalculee]] [S [acceleration.acceleration_a2], [freinage.acceleration_fin]] | 8,9 km/s par an | 5,7 km/s par an | –6,6 km/s par an |

Ces valeurs viennent d'un schéma de 2015, que l'auteur a republié sans changement jusqu'en mai 2026. Le projet les a recalculées : toutes concordent, sauf une. Le schéma donne 2,3 km/s par an à la fin de A1 [S [acceleration.acceleration_fin_a1]]. À poussée constante, une arche passée de 400 à 81 Gt accélère cinq fois plus qu'au départ, soit 8,9 km/s par an [D [acceleration.acceleration_fin_a1_recalculee], [arche.masse_fin_a1]]. Le détail est dans le registre [D [propulsion-c03]].

Quelques remarques aident à lire ce tableau.

- **L'accélération est imperceptible.** Le maximum, à la fin de A1, vaut 0,28 mm/s² vers Epsilon Eridani [D [acceleration.acceleration_fin_a1_recalculee]], environ un trente-cinq millième de la pesanteur terrestre. En 2025, l'auteur parle de « quelques mm/s² » en fin de trajet [S [t73105002-013]] : c'est l'ordre de grandeur des versions d'avant 2012, dix fois trop pour les chiffres actuels [D [propulsion-c05]].
- **L'accélération est constante pendant A2.** La poussée et la masse y diminuent dans la même proportion [S [acceleration.acceleration_a2]].
- **Le débit s'effondre.** Les moteurs éjectent au départ trente fois plus de matière par seconde qu'au freinage [D [t74653641-044], [t74653641-072]]. Presque tout est de l'eau [S [fs-5731383-015]].

### Tout ou rien

L'arche n'a pas de manette des gaz. Les moteurs sont arrêtés ou à pleine puissance ; la poussée ne varie que par le jeu du débit et de la vitesse d'éjection [S [moteur.regulation]]. En principe, il suffit de quatre commandes pour tout le voyage : allumage et arrêt à l'accélération, allumage et arrêt au freinage [S [fs-4537064-010]]. S'y ajoutent de petites corrections en vol libre [S [vol_libre.corrections]].

Même en vol libre, il faut pouvoir remettre les moteurs à pleine puissance pour éviter un obstacle [S [t38654176-002], [fs-4537064-028]]. L'auteur propose un exercice annuel, qui entretiendrait aussi les compétences [S [t38654176-003]]. La manœuvre d'évitement est décrite dans [Protection et risques](12-protection-et-risques.md).

### Vers Proxima

Ces chiffres ont été établis pour un voyage vers Epsilon Eridani. Pour Proxima, plus proche, l'auteur garde la même puissance : l'augmenter ne lui paraît pas raisonnable [S [t56998013-017], [t56998013-018]]. L'arche n'a alors pas le temps d'atteindre 3000 km/s. Dans l'esquisse de l'auteur, elle plafonne à 2200 km/s et passe directement de l'accélération au freinage [S [proxima_auteur.vitesse_pointe]]. Le projet a recalculé ce trajet à puissance égale, en y ajoutant par choix un vol libre [E [mission-q06]] : la pointe est alors de 2040 km/s [D [proxima.vitesse_pointe]]. Les jets y sont plus lents, 590 km/s en A1 et 3264 km/s en A3 [D [proxima.ejection_a1], [proxima.ejection_a3]]. La poussée du départ, 2P / u, passe de 2,35 à 3,46 Mt, soit 47 % de plus [D [proxima.poussee_a1], [t74653641-042], [t74653641-043]]. Le détail est dans [Mission et trajectoire](14-mission-et-trajectoire.md). L'application montre les deux voyages, au choix du visiteur [E [mission-q01]].

### Ordres de grandeur

- La propulsion demande un million de fois la puissance d'entretien de l'arche [S [t38976009-017], [fs-1189127-004]]. Ce rapport date de versions plus puissantes ; il est de cent mille aujourd'hui [S [centrale_fusion.rapport_propulsion]].
- Répartie sur la corolle, la puissance motrice fait 49 MW par mètre carré [D [corolle.densite_puissance]].
- Répartie sur 93 312 moteurs, elle fait 107 GW pour chacun, la production d'une centaine de réacteurs nucléaires [D [moteur.puissance_unitaire]].
- En novembre 2026, l'auteur situe l'arche au niveau d'une civilisation de type I sur l'échelle de Kardashev, soit 10¹⁶ W, qui est aussi la puissance de ses moteurs [S [t75519231-002], [moteur.puissance]].

### Les lois du mouvement

L'auteur a écrit les équations de la partie à jet constant. Avec m la masse au début de la phase, q le débit et M = m / (m – q t), il obtient [S [t41180965-001], [t41180965-002], [t41180965-003]] :

- accélération : a(t) = u M q / m
- vitesse : v(t) = u ln(M) + vitesse initiale
- distance : x(t) = u t (1 + (1 – m / (q t)) ln(M)) + distance initiale
- temps pour atteindre v₁ : t₁ = (m / q) (1 – exp(–v₁ / u))

Pour la partie à jet variable, il travaille à puissance constante, donc avec un débit qui varie comme l'inverse du carré de la vitesse [S [t41160435-002], [t41160435-003]]. Il donne pour le gain de vitesse des deux phases Δv = v₀ (ln(m₀/m₁) + m₁/m₂ – 1), en précisant que ce calcul restait à vérifier [S [t41160435-001], [t41160435-004]]. Le simulateur peut s'en passer : en A2, l'accélération est constante.

## La chaleur et le rayonnement

Le sujet est traité dans [Énergie et chaleur](11-energie-et-chaleur.md). Voici ce qu'il faut savoir du côté des moteurs.

**La température de la corolle.** Pour évacuer 10 PW sur 200 km², l'auteur donne à la corolle une température d'environ 6000 K, proche de celle de la surface du Soleil [S [corolle.temperature]]. Le recalcul donne plutôt 5400 K, soit (P / (S σ)) à la puissance un quart, avec σ la constante de Stefan-Boltzmann [D [fs-5744621-021], [fs-5744621-022]]. C'est de toute façon un maximum : on suppose que toute la puissance se perd en chaleur. Cette contrainte renforce l'intérêt d'une très grande surface [S [t42070447-024]].

**Des moteurs presque sans matière.** Aucune surface solide n'encaisse le rayonnement d'un moteur, avec ses rayons X, ses rayons gamma et ses neutrons [S [sp-1240-028], [sp-1240-029]]. L'auteur veut donc des moteurs « le moins solide possible », où des champs et des plasmas remplacent les pièces [S [sp-1240-030], [cs-86865-011], [cs-86831-010]]. Les pièces d'usure, comme les pompes ou les réservoirs sous pression, sont exclues [S [cs-86865-009], [cs-86865-010]].

**Un matelas de plasma.** Entre 2008 et 2015, l'auteur imagine d'entourer chaque foyer d'un anneau de plasma d'hydrogène porté à environ 20 000 K [S [moteur.plasma_absorbant]]. Ce matelas absorberait les rayons X et gamma, puis rayonnerait surtout en ultraviolet vers l'espace [S [t42070447-016], [t42070447-017], [t42070447-019]]. Vers l'arche, une surface réfléchissante lui renverrait sa lumière [S [t14656056-008], [t14656056-009], [cs-90079-009]]. Le diamètre de l'anneau servirait de réglage [S [t14656056-016], [t14656056-021]]. L'auteur n'en parle plus depuis qu'il a choisi le mode pulsé ; savoir s'il le conserve est une question ouverte ([question energie-q04](vues/questions.md#energie-q04)).

**Dos à l'espace.** Les moteurs rayonnent librement par leur face arrière, tournée vers le vide [S [fs-415137-026]].

**Un peu de poussée gratuite.** La lumière que la corolle envoie vers l'arrière la pousse légèrement [S [t14656056-012]].

**Ce que l'arche émet.** En marche, elle brille en lumière visible, en ultraviolet, en rayons X et gamma [S [t31375394-004], [sp-article-fr-181]]. Ses particules chargées en font aussi une puissante source radio, dont l'intensité reste à calculer [S [t31375394-002], [t31375394-003], [t31422179-001]].

## Ce que l'on voit

Les sources décrivent peu le jet lui-même.

- La propulsion laisse une piste de plasma en expansion [S [moteur.jet_trace]]. L'auteur se demande si une autre arche pourrait la suivre longtemps après, à la trace de ses isotopes [S [t56743822-002]].
- Le plasma se recombine en s'éloignant et en refroidissant [S [t31320566-040]]. La brillance de cette traînée n'a pas été évaluée [S [cs-108134-008]].
- Sur les schémas de 2010 à 2012, une zone mauve pâle, légendée « éjection plasma », s'étend derrière la corolle, vers l'arrière de l'arche [S [fs-3231994-004], [fs-3866638-014]].
- Le jet part vers l'arrière à l'accélération, vers l'étoile cible au freinage [S [moteur.direction_jet]].
- Ce jet est presque un vide. L'auteur lui trouvait en 2008 une densité de 2,2 × 10⁻¹² kg/m³, pour 5,2 t/s à 15 000 km/s sur 155 km² [S [cs-108193-005]]. La même formule, débit divisé par la vitesse et par la surface, donne environ 1,5 × 10⁻¹⁰ kg/m³ au départ et 9 × 10⁻¹³ au freinage avec les valeurs actuelles [D [cs-108193-005]].

Le projet dessine un voile blanc bleuté à la sortie des alvéoles, qui pâlit vers le mauve et s'efface en une à deux longueurs de corps [E [moteur.couleur_jet], [propulsion-l05]]. L'aspect de la corolle allumée est décrit dans [le document suivant](09-corolle-mat-et-palier.md#la-corolle-allumée-et-éteinte).

> **Dans les récits.** La fenêtre par laquelle on regarde le Soleil s'éloigner est baignée par la lumière diffuse du plasma [S [t30547516-058]]. Un moteur y consiste en un foyer de deutérium tenu par un champ électrostatique, qu'un plasma à 20 000 K sépare du monde [S [t20138594-004], [t20138594-005], [t20138594-006]]. Un « portique supraconducteur », à la fois solide et liquide, maintient ce plasma [S [t20138594-007], [t20138594-010]]. Ces détails correspondent au moteur continu de 2009.

## Le point faible de la conception

L'auteur ne cache pas que la propulsion est la partie la moins avancée de l'arche. Il l'appelle « le point le plus problématique » [S [t16535075-001]], un problème que personne ne sait résoudre [S [fs-2542856-002]], l'aspect « le plus dantesque » et « en l'état irréaliste » [S [sp-1242-012]]. La maîtrise de la fusion à grande échelle est son seul pari technologique [S [t53443648-002]].

L'écart avec l'existant est immense : en 2013, l'auteur l'évalue à un facteur d'un milliard par rapport au successeur attendu du réacteur expérimental ITER [S [t33711338-005]]. L'arche était alors annoncée à 4 EW, 400 fois plus que les 10 PW d'aujourd'hui [S [sn-trajet-de-l-arche-108], [moteur.puissance]]. À proportion, l'écart serait maintenant de deux à trois millions [D [t33711338-005], [sn-trajet-de-l-arche-108]]. Il estime le temps de mise au point à un siècle, ou trois [S [fs-2501767-001], [fs-1790287-003]].

Il en tire des exigences pour le moteur :

- une conception simple, reproductible en milliers d'exemplaires, car même simples ces moteurs « ne se fabriquent pas tout seuls » [S [fs-4477172-007], [sp-950-009], [sp-950-019]] ;
- presque aucune pièce mobile, l'efficacité venant de la géométrie [S [fs-4537064-037], [sp-950-007]] ;
- très peu de matière pour une très grande puissance [S [t33711338-008], [t33711338-009]].

Restent sans réponse la limite de puissance qu'une surface peut supporter, la part de la puissance perdue en chaleur et la façon d'arrêter les neutrons dans le plasma [S [sp-1242-013], [sp-1242-014], [t14667948-002]].

La propulsion demandera du monde. L'auteur la voit « gourmande en main-d'œuvre » [S [t34794622-003]]. Un calcul de 2008 comptait 10 000 personnes et 230 heures d'entretien par moteur et par an [S [cs-86865-006]]. En 2021, il prévoit 3000 personnes, en trois équipes qui se relaient [S [population.effectif_propulsion]] ; voir [Population et vie à bord](17-population-et-vie-a-bord.md).

## Historique

### Les étapes

| Date | Principe et chiffres |
|---|---|
| 2005-07 | Un moteur ionique unique dans l'axe [S [fs-303502-001], [sp-1063-004]], puis une batterie de réacteurs [S [fs-311581-001]]. |
| 2006 | Fusion « thermonucléoélectrique » continue : elle produit le plasma et, par des turbines, l'électricité qui l'accélère [S [fs-490779-009], [fs-490779-011], [t7640805-034]]. Jet à 15 000 km/s [S [t7640805-050]]. Une dizaine de millions de petites tuyères [S [fs-489456-006], [t8494923-001]]. |
| 2007 | Fusion en deux étages : le tritium produit au premier brûle dans le jet [S [sp-article-fr-085], [t10281023-008]]. L'auteur abandonne le mot « électrique », trompeur, sur la remarque d'un participant [S [cs-42192-001]]. Poussée de 8 Mt [S [sp-article-fr-285]]. |
| 2008 | Moteurs par confinement électrostatique, inspirés du prototype WB6 de Robert Bussard [S [cs-86270-011]]. 93 312 moteurs [S [cs-90077-005]]. Étude du rayonnement des pertes. |
| 2009 à 2012 | Débit de 5,2 t/s à 15 000 km/s, puissance annoncée de 4 EW [S [sn-trajet-de-l-arche-107], [sn-trajet-de-l-arche-105], [sn-trajet-de-l-arche-108]]. |
| 2011-11 | Essai de calcul avec du bore pur : 11 750 km/s [S [fs-3795715-002]]. |
| 2012-08 | Première dilution du jet avec de l'eau : 5648 km/s, soit 1,255 fois la vitesse de croisière [S [t31320566-017], [t31320566-019]]. |
| 2013-09 | Conséquence tirée : 14 Mt et 25 t/s [S [fs-4595042-017], [fs-4595042-022]]. |
| 2015-02 à 09 | Recherche du jet variable [S [t41132624-001], [fs-5132906-003]], le mode pulsé jugé nécessaire [S [t42070447-026]], puis les trois régimes et les 10 PW actuels [S [pdf-t43183187-01-138], [pdf-t43183187-01-139]]. |
| 2019 | Mode pulsé en mosaïque [S [t55913254-006]] et boules de neige [S [t56725817-016]]. |
| 2021-06 | Description complète d'un tir [S [t63140159-004]]. |
| 2026 | Rôle précis des neutrons et changement de réaction au freinage [S [t74653641-008], [t74653641-027]] ; mode pulsé affirmé [S [t75539719-003]]. |

### Les valeurs abandonnées

**15 000 km/s.** Le premier message du fil, qui reste le texte le plus lu, annonce un jet à 15 000 km/s, soit 5 % de la vitesse de la lumière [S [t7640805-050]]. Il porte une date de modification de 2018, mais son texte est de 2006. Cette valeur a tenu jusqu'à l'été 2012 [S [sn-arche-interstellaire-article-138]]. C'était l'hypothèse basse des études publiées, qui allaient au-delà de 20 000 km/s [S [fs-671701-007], [fs-671701-008]]. L'auteur l'exprimait aussi en « impulsion spécifique », de l'ordre du million de secondes, comme le projet Daedalus [S [t33048787-003], [sp-c288-013]]. Elle a disparu avec l'idée du jet ralenti [D [propulsion-c02]].

**La poussée.** En 2006, l'auteur écrit 350 GN et traduit par 3,5 Mt [S [t7640805-073]] ; ce sont en réalité 36 Mt [D [propulsion-c19]]. Quelques mois plus tard il parle de 100 Mt [S [t8794933-004]]. La valeur de 8 Mt s'installe ensuite de 2007 à 2013 [S [sp-905-010], [t33552392-064]].

**Les 4 exawatts.** Cette puissance, répétée de 2009 à 2012, ne correspond pas aux autres chiffres du même schéma : 5,2 t/s à 15 000 km/s ne demandent que 0,59 EW [D [propulsion-c06]]. Les comparaisons de l'époque en découlent : 67 TW par habitant [S [t26919296-013]], 20 GW par mètre carré de corolle [S [cs-243254-005]].

**La fusion en deux étages.** Dans les textes de 2007, repris sur le wiki en 2012, une première réaction entre noyaux de deutérium donne du tritium, qui brûle ensuite dans le jet ; les neutrons reconstituent du deutérium dans une enveloppe d'hydrogène [S [sp-article-fr-083], [sn-arche-interstellaire-article-107], [sn-arche-interstellaire-article-108]]. Chaque transfert risquait de gaspiller de l'impulsion [S [sn-arche-interstellaire-article-109]]. L'auteur doutait qu'une telle fusion soit possible dans un plasma lancé à 20 000 km/s [S [cs-42270-004]].

**Le moteur continu de Bussard.** L'auteur a surnommé cette approche « maxi plasma » [S [sp-1242-015]]. Un nuage d'électrons, piégé par des aimants, attire les noyaux vers son centre jusqu'à la fusion. L'auteur aimait ce principe, qui ne confie les champs énormes à aucune pièce matérielle [S [sp-950-005], [sp-950-006]]. Il la jugeait pourtant nettement hypothétique [S [t16535075-006]]. En 2013 il hésitait encore : avance ou impasse [S [t33711338-011]]. En 2011, il voyait déjà dans le mode par impulsions l'option peut-être la plus réaliste [S [cs-243254-007]].

**Les pertes de 2008.** Pour dimensionner le refroidissement, l'auteur supposait alors que toute la puissance se perdait en chaleur, soit 20 à 50 GW par mètre carré [S [fs-1638800-012], [t14646172-014]]. À titre de comparaison, un plasma à 20 000 K n'en rayonne que 9,1 [S [t14656056-015]]. Garder une surface solide sous 1000 K aurait demandé de ne perdre qu'un cent-millième de la puissance, ce qu'il jugeait irréaliste [S [sp-1240-014], [sp-1240-017]]. La densité de puissance actuelle est mille fois plus faible [D [corolle.densite_puissance]].

**Une poussée résiduelle en vol libre.** De 2006 à 2007, les moteurs devaient rester chauds pendant la croisière, pour garder le savoir-faire et faire « respirer » une double paroi [S [t8794933-013], [sp-ce228-019], [sp-ce228-020]]. Aujourd'hui ils sont éteints [S [moteur.etat_par_phase]].

### Un calcul venu d'un lecteur

Un participant de Futura-Sciences a dimensionné deux moteurs possibles pour l'arche tubulaire de 2005 ; l'auteur a republié ces calculs en juin 2006. Le premier moteur, à confinement magnétique, demandait 58,9 millions d'exemplaires sur une surface de 43,3 km de diamètre [S [t8804759-015], [t8804759-019]]. Le second, à confinement inertiel, en demandait 12,1 millions sur 19,6 km [S [t8804759-043], [t8804759-047]]. Ces calculs ont convaincu l'auteur qu'il fallait une multitude de moteurs et une immense surface, et non un jet unique [S [t58053251-072], [t58053251-073]]. La corolle en est issue.

## Ce qui reste ouvert

| Question | Référence |
|---|---|
| Taille des boules de neige et rythme des tirs | [question propulsion-q01](vues/questions.md#propulsion-q01) |
| Nombre d'alvéoles en mode pulsé | [question propulsion-q02](vues/questions.md#propulsion-q02) |
| Direction exacte des jets par rapport aux pétales | [question propulsion-q06](vues/questions.md#propulsion-q06) |
| Intérieur d'une alvéole : barillet, lasers, bobines, écran | [lacune propulsion-l02](vues/lacunes.md#propulsion-l02) |
| Aspect du jet | [lacune propulsion-l05](vues/lacunes.md#propulsion-l05) |
| Chemin des glaçons vers l'arrière | [lacune propulsion-l07](vues/lacunes.md#propulsion-l07) |

<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->

[acceleration.acceleration_a2]: vues/parametres-mission.md#acceleration.acceleration_a2
[acceleration.acceleration_depart]: vues/parametres-mission.md#acceleration.acceleration_depart
[acceleration.acceleration_fin_a1]: vues/parametres-mission.md#acceleration.acceleration_fin_a1
[acceleration.acceleration_fin_a1_recalculee]: vues/parametres-mission.md#acceleration.acceleration_fin_a1_recalculee
[acceleration.vitesse_fin_a1]: vues/parametres-mission.md#acceleration.vitesse_fin_a1
[arche.masse_fin_a1]: vues/parametres-carburant.md#arche.masse_fin_a1
[arche.masse_rapport]: vues/parametres-carburant.md#arche.masse_rapport
[centrale_fusion.rapport_propulsion]: vues/parametres-energie.md#centrale_fusion.rapport_propulsion
[corolle.densite_puissance]: vues/parametres-propulsion.md#corolle.densite_puissance
[corolle.temperature]: vues/parametres-propulsion.md#corolle.temperature
[cs-108134-006]: vues/references-astronautique.md#cs-108134-006
[cs-108134-007]: vues/references-astronautique.md#cs-108134-007
[cs-108134-008]: vues/references-astronautique.md#cs-108134-008
[cs-108134-009]: vues/references-astronautique.md#cs-108134-009
[cs-108193-005]: vues/references-astronautique.md#cs-108193-005
[cs-243254-005]: vues/references-astronautique.md#cs-243254-005
[cs-243254-007]: vues/references-astronautique.md#cs-243254-007
[cs-329544-003]: vues/references-astronautique.md#cs-329544-003
[cs-33576-002]: vues/references-astronautique.md#cs-33576-002
[cs-42192-001]: vues/references-astronautique.md#cs-42192-001
[cs-42270-004]: vues/references-astronautique.md#cs-42270-004
[cs-86270-011]: vues/references-astronautique.md#cs-86270-011
[cs-86831-010]: vues/references-astronautique.md#cs-86831-010
[cs-86865-006]: vues/references-astronautique.md#cs-86865-006
[cs-86865-009]: vues/references-astronautique.md#cs-86865-009
[cs-86865-010]: vues/references-astronautique.md#cs-86865-010
[cs-86865-011]: vues/references-astronautique.md#cs-86865-011
[cs-90077-005]: vues/references-astronautique.md#cs-90077-005
[cs-90079-009]: vues/references-astronautique.md#cs-90079-009
[freinage.acceleration_debut]: vues/parametres-mission.md#freinage.acceleration_debut
[freinage.acceleration_fin]: vues/parametres-mission.md#freinage.acceleration_fin
[fs-1189127-004]: vues/references-futura-2007.md#fs-1189127-004
[fs-1189127-011]: vues/references-futura-2007.md#fs-1189127-011
[fs-1638800-012]: vues/references-futura-2008.md#fs-1638800-012
[fs-1790287-003]: vues/references-futura-2008.md#fs-1790287-003
[fs-2501767-001]: vues/references-futura-2009.md#fs-2501767-001
[fs-2542856-002]: vues/references-futura-2009.md#fs-2542856-002
[fs-3027883-021]: vues/references-futura-2010.md#fs-3027883-021
[fs-303502-001]: vues/references-futura-2005.md#fs-303502-001
[fs-3042893-002]: vues/references-futura-2010.md#fs-3042893-002
[fs-311581-001]: vues/references-futura-2005.md#fs-311581-001
[fs-3231994-004]: vues/references-futura-2010.md#fs-3231994-004
[fs-3795715-002]: vues/references-futura-2011.md#fs-3795715-002
[fs-3866638-014]: vues/references-futura-2012.md#fs-3866638-014
[fs-4136719-014]: vues/references-futura-2012.md#fs-4136719-014
[fs-415137-026]: vues/references-futura-2005.md#fs-415137-026
[fs-4477172-007]: vues/references-futura-2013.md#fs-4477172-007
[fs-4537064-010]: vues/references-futura-2013.md#fs-4537064-010
[fs-4537064-028]: vues/references-futura-2013.md#fs-4537064-028
[fs-4537064-037]: vues/references-futura-2013.md#fs-4537064-037
[fs-4595042-017]: vues/references-futura-2013.md#fs-4595042-017
[fs-4595042-022]: vues/references-futura-2013.md#fs-4595042-022
[fs-489456-006]: vues/references-futura-2006.md#fs-489456-006
[fs-490779-007]: vues/references-futura-2006.md#fs-490779-007
[fs-490779-009]: vues/references-futura-2006.md#fs-490779-009
[fs-490779-011]: vues/references-futura-2006.md#fs-490779-011
[fs-491225-001]: vues/references-futura-2006.md#fs-491225-001
[fs-4921488-003]: vues/references-futura-2014.md#fs-4921488-003
[fs-5132906-003]: vues/references-futura-2015.md#fs-5132906-003
[fs-5132906-005]: vues/references-futura-2015.md#fs-5132906-005
[fs-5731383-015]: vues/references-futura-2016.md#fs-5731383-015
[fs-5744621-021]: vues/references-futura-2016.md#fs-5744621-021
[fs-5744621-022]: vues/references-futura-2016.md#fs-5744621-022
[fs-671701-007]: vues/references-futura-2006.md#fs-671701-007
[fs-671701-008]: vues/references-futura-2006.md#fs-671701-008
[fs-671701-009]: vues/references-futura-2006.md#fs-671701-009
[fs-705983-002]: vues/references-futura-2006.md#fs-705983-002
[fusion.economie_energie]: vues/parametres-carburant.md#fusion.economie_energie
[mission-q01]: vues/questions.md#mission-q01
[mission-q06]: vues/questions.md#mission-q06
[moteur.boule_diametre]: vues/parametres-propulsion.md#moteur.boule_diametre
[moteur.boule_masse]: vues/parametres-propulsion.md#moteur.boule_masse
[moteur.champ_magnetique]: vues/parametres-propulsion.md#moteur.champ_magnetique
[moteur.charge_freinage]: vues/parametres-propulsion.md#moteur.charge_freinage
[moteur.couleur_jet]: vues/parametres-propulsion.md#moteur.couleur_jet
[moteur.debit_a1]: vues/parametres-propulsion.md#moteur.debit_a1
[moteur.debit_a2_debut]: vues/parametres-propulsion.md#moteur.debit_a2_debut
[moteur.debit_a2_fin]: vues/parametres-propulsion.md#moteur.debit_a2_fin
[moteur.debit_a3]: vues/parametres-propulsion.md#moteur.debit_a3
[moteur.direction_jet]: vues/parametres-propulsion.md#moteur.direction_jet
[moteur.energie_tir_a1]: vues/parametres-propulsion.md#moteur.energie_tir_a1
[moteur.etat_par_phase]: vues/parametres-propulsion.md#moteur.etat_par_phase
[moteur.intervalle_tirs_a1]: vues/parametres-propulsion.md#moteur.intervalle_tirs_a1
[moteur.intervalle_tirs_a2]: vues/parametres-propulsion.md#moteur.intervalle_tirs_a2
[moteur.jet_trace]: vues/parametres-propulsion.md#moteur.jet_trace
[moteur.plasma_absorbant]: vues/parametres-propulsion.md#moteur.plasma_absorbant
[moteur.poussee_a1]: vues/parametres-propulsion.md#moteur.poussee_a1
[moteur.poussee_a2_debut]: vues/parametres-propulsion.md#moteur.poussee_a2_debut
[moteur.poussee_a2_fin]: vues/parametres-propulsion.md#moteur.poussee_a2_fin
[moteur.poussee_a3]: vues/parametres-propulsion.md#moteur.poussee_a3
[moteur.principe]: vues/parametres-propulsion.md#moteur.principe
[moteur.puissance]: vues/parametres-propulsion.md#moteur.puissance
[moteur.puissance_unitaire]: vues/parametres-propulsion.md#moteur.puissance_unitaire
[moteur.rapport_ejection_a1]: vues/parametres-propulsion.md#moteur.rapport_ejection_a1
[moteur.rapport_ejection_a3]: vues/parametres-propulsion.md#moteur.rapport_ejection_a3
[moteur.regulation]: vues/parametres-propulsion.md#moteur.regulation
[moteur.sequence_tir]: vues/parametres-propulsion.md#moteur.sequence_tir
[moteur.temperature_foyer]: vues/parametres-propulsion.md#moteur.temperature_foyer
[moteur.vitesse_ejection_a1]: vues/parametres-propulsion.md#moteur.vitesse_ejection_a1
[moteur.vitesse_ejection_a2_debut]: vues/parametres-propulsion.md#moteur.vitesse_ejection_a2_debut
[moteur.vitesse_ejection_a2_fin]: vues/parametres-propulsion.md#moteur.vitesse_ejection_a2_fin
[moteur.vitesse_ejection_a3]: vues/parametres-propulsion.md#moteur.vitesse_ejection_a3
[pdf-t43183187-01-013]: vues/references-pdf.md#pdf-t43183187-01-013
[pdf-t43183187-01-015]: vues/references-pdf.md#pdf-t43183187-01-015
[pdf-t43183187-01-138]: vues/references-pdf.md#pdf-t43183187-01-138
[pdf-t43183187-01-139]: vues/references-pdf.md#pdf-t43183187-01-139
[population.effectif_propulsion]: vues/parametres-vie.md#population.effectif_propulsion
[propulsion-c01]: vues/contradictions-propulsion.md#propulsion-c01
[propulsion-c02]: vues/contradictions-propulsion.md#propulsion-c02
[propulsion-c03]: vues/contradictions-propulsion.md#propulsion-c03
[propulsion-c04]: vues/contradictions-propulsion.md#propulsion-c04
[propulsion-c05]: vues/contradictions-propulsion.md#propulsion-c05
[propulsion-c06]: vues/contradictions-propulsion.md#propulsion-c06
[propulsion-c19]: vues/contradictions-propulsion.md#propulsion-c19
[propulsion-l02]: vues/lacunes.md#propulsion-l02
[propulsion-l05]: vues/lacunes.md#propulsion-l05
[propulsion-l07]: vues/lacunes.md#propulsion-l07
[proxima.ejection_a1]: vues/parametres-mission.md#proxima.ejection_a1
[proxima.ejection_a3]: vues/parametres-mission.md#proxima.ejection_a3
[proxima.poussee_a1]: vues/parametres-mission.md#proxima.poussee_a1
[proxima.vitesse_pointe]: vues/parametres-mission.md#proxima.vitesse_pointe
[proxima_auteur.vitesse_pointe]: vues/parametres-mission.md#proxima_auteur.vitesse_pointe
[sn-arche-interstellaire-article-107]: vues/references-pages.md#sn-arche-interstellaire-article-107
[sn-arche-interstellaire-article-108]: vues/references-pages.md#sn-arche-interstellaire-article-108
[sn-arche-interstellaire-article-109]: vues/references-pages.md#sn-arche-interstellaire-article-109
[sn-arche-interstellaire-article-138]: vues/references-pages.md#sn-arche-interstellaire-article-138
[sn-arche-interstellaire-article-166]: vues/references-pages.md#sn-arche-interstellaire-article-166
[sn-blog-question-denergie-045]: vues/references-pages.md#sn-blog-question-denergie-045
[sn-blog-question-denergie-046]: vues/references-pages.md#sn-blog-question-denergie-046
[sn-blog-question-denergie-047]: vues/references-pages.md#sn-blog-question-denergie-047
[sn-trajet-de-l-arche-105]: vues/references-pages.md#sn-trajet-de-l-arche-105
[sn-trajet-de-l-arche-107]: vues/references-pages.md#sn-trajet-de-l-arche-107
[sn-trajet-de-l-arche-108]: vues/references-pages.md#sn-trajet-de-l-arche-108
[sp-1063-004]: vues/references-strangepaths.md#sp-1063-004
[sp-1240-014]: vues/references-strangepaths.md#sp-1240-014
[sp-1240-017]: vues/references-strangepaths.md#sp-1240-017
[sp-1240-028]: vues/references-strangepaths.md#sp-1240-028
[sp-1240-029]: vues/references-strangepaths.md#sp-1240-029
[sp-1240-030]: vues/references-strangepaths.md#sp-1240-030
[sp-1242-012]: vues/references-strangepaths.md#sp-1242-012
[sp-1242-013]: vues/references-strangepaths.md#sp-1242-013
[sp-1242-014]: vues/references-strangepaths.md#sp-1242-014
[sp-1242-015]: vues/references-strangepaths.md#sp-1242-015
[sp-1242-018]: vues/references-strangepaths.md#sp-1242-018
[sp-1327-007]: vues/references-strangepaths.md#sp-1327-007
[sp-1329-017]: vues/references-strangepaths.md#sp-1329-017
[sp-905-010]: vues/references-strangepaths.md#sp-905-010
[sp-950-005]: vues/references-strangepaths.md#sp-950-005
[sp-950-006]: vues/references-strangepaths.md#sp-950-006
[sp-950-007]: vues/references-strangepaths.md#sp-950-007
[sp-950-009]: vues/references-strangepaths.md#sp-950-009
[sp-950-019]: vues/references-strangepaths.md#sp-950-019
[sp-article-fr-083]: vues/references-pages.md#sp-article-fr-083
[sp-article-fr-085]: vues/references-pages.md#sp-article-fr-085
[sp-article-fr-181]: vues/references-pages.md#sp-article-fr-181
[sp-article-fr-285]: vues/references-pages.md#sp-article-fr-285
[sp-c273-001]: vues/references-strangepaths.md#sp-c273-001
[sp-c273-002]: vues/references-strangepaths.md#sp-c273-002
[sp-c288-013]: vues/references-strangepaths.md#sp-c288-013
[sp-c38468-004]: vues/references-strangepaths.md#sp-c38468-004
[sp-ce187285-004]: vues/references-strangepaths.md#sp-ce187285-004
[sp-ce228-019]: vues/references-strangepaths.md#sp-ce228-019
[sp-ce228-020]: vues/references-strangepaths.md#sp-ce228-020
[t10281023-008]: vues/references-hfr-2007.md#t10281023-008
[t10364937-009]: vues/references-hfr-2007.md#t10364937-009
[t14458314-005]: vues/references-hfr-2008.md#t14458314-005
[t14458314-006]: vues/references-hfr-2008.md#t14458314-006
[t14646172-014]: vues/references-hfr-2008.md#t14646172-014
[t14656056-008]: vues/references-hfr-2008.md#t14656056-008
[t14656056-009]: vues/references-hfr-2008.md#t14656056-009
[t14656056-012]: vues/references-hfr-2008.md#t14656056-012
[t14656056-015]: vues/references-hfr-2008.md#t14656056-015
[t14656056-016]: vues/references-hfr-2008.md#t14656056-016
[t14656056-021]: vues/references-hfr-2008.md#t14656056-021
[t14667948-002]: vues/references-hfr-2008.md#t14667948-002
[t16535075-001]: vues/references-hfr-2008.md#t16535075-001
[t16535075-006]: vues/references-hfr-2008.md#t16535075-006
[t20138594-004]: vues/references-hfr-2009.md#t20138594-004
[t20138594-005]: vues/references-hfr-2009.md#t20138594-005
[t20138594-006]: vues/references-hfr-2009.md#t20138594-006
[t20138594-007]: vues/references-hfr-2009.md#t20138594-007
[t20138594-010]: vues/references-hfr-2009.md#t20138594-010
[t26919296-013]: vues/references-hfr-2011.md#t26919296-013
[t30547516-058]: vues/references-hfr-2012.md#t30547516-058
[t31320566-008]: vues/references-hfr-2012.md#t31320566-008
[t31320566-009]: vues/references-hfr-2012.md#t31320566-009
[t31320566-014]: vues/references-hfr-2012.md#t31320566-014
[t31320566-017]: vues/references-hfr-2012.md#t31320566-017
[t31320566-019]: vues/references-hfr-2012.md#t31320566-019
[t31320566-030]: vues/references-hfr-2012.md#t31320566-030
[t31320566-039]: vues/references-hfr-2012.md#t31320566-039
[t31320566-040]: vues/references-hfr-2012.md#t31320566-040
[t31320566-042]: vues/references-hfr-2012.md#t31320566-042
[t31324693-001]: vues/references-hfr-2012.md#t31324693-001
[t31375394-002]: vues/references-hfr-2012.md#t31375394-002
[t31375394-003]: vues/references-hfr-2012.md#t31375394-003
[t31375394-004]: vues/references-hfr-2012.md#t31375394-004
[t31422179-001]: vues/references-hfr-2012.md#t31422179-001
[t33048787-003]: vues/references-hfr-2013.md#t33048787-003
[t33552392-064]: vues/references-hfr-2013.md#t33552392-064
[t33711338-005]: vues/references-hfr-2013.md#t33711338-005
[t33711338-008]: vues/references-hfr-2013.md#t33711338-008
[t33711338-009]: vues/references-hfr-2013.md#t33711338-009
[t33711338-011]: vues/references-hfr-2013.md#t33711338-011
[t34794622-003]: vues/references-hfr-2013.md#t34794622-003
[t38654176-002]: vues/references-hfr-2014.md#t38654176-002
[t38654176-003]: vues/references-hfr-2014.md#t38654176-003
[t38976009-017]: vues/references-hfr-2014.md#t38976009-017
[t41132624-001]: vues/references-hfr-2015.md#t41132624-001
[t41132624-002]: vues/references-hfr-2015.md#t41132624-002
[t41132624-003]: vues/references-hfr-2015.md#t41132624-003
[t41160435-001]: vues/references-hfr-2015.md#t41160435-001
[t41160435-002]: vues/references-hfr-2015.md#t41160435-002
[t41160435-003]: vues/references-hfr-2015.md#t41160435-003
[t41160435-004]: vues/references-hfr-2015.md#t41160435-004
[t41167093-001]: vues/references-hfr-2015.md#t41167093-001
[t41167093-002]: vues/references-hfr-2015.md#t41167093-002
[t41180965-001]: vues/references-hfr-2015.md#t41180965-001
[t41180965-002]: vues/references-hfr-2015.md#t41180965-002
[t41180965-003]: vues/references-hfr-2015.md#t41180965-003
[t41680952-001]: vues/references-hfr-2015.md#t41680952-001
[t41681087-001]: vues/references-hfr-2015.md#t41681087-001
[t41681087-002]: vues/references-hfr-2015.md#t41681087-002
[t42070447-016]: vues/references-hfr-2015.md#t42070447-016
[t42070447-017]: vues/references-hfr-2015.md#t42070447-017
[t42070447-019]: vues/references-hfr-2015.md#t42070447-019
[t42070447-024]: vues/references-hfr-2015.md#t42070447-024
[t42070447-026]: vues/references-hfr-2015.md#t42070447-026
[t42070447-027]: vues/references-hfr-2015.md#t42070447-027
[t49828372-005]: vues/references-hfr-2017.md#t49828372-005
[t49841064-006]: vues/references-hfr-2017.md#t49841064-006
[t49841064-012]: vues/references-hfr-2017.md#t49841064-012
[t53443648-002]: vues/references-hfr-2018.md#t53443648-002
[t55913254-001]: vues/references-hfr-2019.md#t55913254-001
[t55913254-002]: vues/references-hfr-2019.md#t55913254-002
[t55913254-003]: vues/references-hfr-2019.md#t55913254-003
[t55913254-006]: vues/references-hfr-2019.md#t55913254-006
[t55913254-007]: vues/references-hfr-2019.md#t55913254-007
[t55913254-009]: vues/references-hfr-2019.md#t55913254-009
[t55913254-010]: vues/references-hfr-2019.md#t55913254-010
[t55913254-011]: vues/references-hfr-2019.md#t55913254-011
[t55913254-012]: vues/references-hfr-2019.md#t55913254-012
[t55913254-013]: vues/references-hfr-2019.md#t55913254-013
[t56725817-001]: vues/references-hfr-2019.md#t56725817-001
[t56725817-010]: vues/references-hfr-2019.md#t56725817-010
[t56725817-015]: vues/references-hfr-2019.md#t56725817-015
[t56725817-016]: vues/references-hfr-2019.md#t56725817-016
[t56743822-002]: vues/references-hfr-2019.md#t56743822-002
[t56998013-017]: vues/references-hfr-2019.md#t56998013-017
[t56998013-018]: vues/references-hfr-2019.md#t56998013-018
[t58053251-072]: vues/references-hfr-2019.md#t58053251-072
[t58053251-073]: vues/references-hfr-2019.md#t58053251-073
[t63140159-001]: vues/references-hfr-2021.md#t63140159-001
[t63140159-004]: vues/references-hfr-2021.md#t63140159-004
[t63140159-005]: vues/references-hfr-2021.md#t63140159-005
[t73105002-013]: vues/references-hfr-2025.md#t73105002-013
[t73454811-001]: vues/references-hfr-2025.md#t73454811-001
[t74653641-002]: vues/references-hfr-2026.md#t74653641-002
[t74653641-003]: vues/references-hfr-2026.md#t74653641-003
[t74653641-005]: vues/references-hfr-2026.md#t74653641-005
[t74653641-007]: vues/references-hfr-2026.md#t74653641-007
[t74653641-008]: vues/references-hfr-2026.md#t74653641-008
[t74653641-009]: vues/references-hfr-2026.md#t74653641-009
[t74653641-011]: vues/references-hfr-2026.md#t74653641-011
[t74653641-012]: vues/references-hfr-2026.md#t74653641-012
[t74653641-013]: vues/references-hfr-2026.md#t74653641-013
[t74653641-014]: vues/references-hfr-2026.md#t74653641-014
[t74653641-015]: vues/references-hfr-2026.md#t74653641-015
[t74653641-024]: vues/references-hfr-2026.md#t74653641-024
[t74653641-025]: vues/references-hfr-2026.md#t74653641-025
[t74653641-027]: vues/references-hfr-2026.md#t74653641-027
[t74653641-042]: vues/references-hfr-2026.md#t74653641-042
[t74653641-043]: vues/references-hfr-2026.md#t74653641-043
[t74653641-044]: vues/references-hfr-2026.md#t74653641-044
[t74653641-072]: vues/references-hfr-2026.md#t74653641-072
[t75137647-001]: vues/references-hfr-2026.md#t75137647-001
[t75137647-003]: vues/references-hfr-2026.md#t75137647-003
[t75137647-004]: vues/references-hfr-2026.md#t75137647-004
[t75519231-002]: vues/references-hfr-2026.md#t75519231-002
[t75539719-003]: vues/references-hfr-2026.md#t75539719-003
[t75539719-004]: vues/references-hfr-2026.md#t75539719-004
[t75539719-005]: vues/references-hfr-2026.md#t75539719-005
[t7640805-010]: vues/references-hfr-2006.md#t7640805-010
[t7640805-034]: vues/references-hfr-2006.md#t7640805-034
[t7640805-035]: vues/references-hfr-2006.md#t7640805-035
[t7640805-050]: vues/references-hfr-2006.md#t7640805-050
[t7640805-073]: vues/references-hfr-2006.md#t7640805-073
[t8494923-001]: vues/references-hfr-2006.md#t8494923-001
[t8794933-004]: vues/references-hfr-2006.md#t8794933-004
[t8794933-013]: vues/references-hfr-2006.md#t8794933-013
[t8804759-015]: vues/references-hfr-2006.md#t8804759-015
[t8804759-019]: vues/references-hfr-2006.md#t8804759-019
[t8804759-043]: vues/references-hfr-2006.md#t8804759-043
[t8804759-047]: vues/references-hfr-2006.md#t8804759-047
[t9051233-022]: vues/references-hfr-2006.md#t9051233-022
[vol_libre.corrections]: vues/parametres-mission.md#vol_libre.corrections
