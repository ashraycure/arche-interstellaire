# Comparaison de deux extractions

Produit par `outils/analyse/comparer_faits.py`, ne pas modifier à la main.

Lots comparés : lot-001, lot-002, lot-073, lot-127. Fichiers lus sans contrôle de conformité (`--sans-controle`).

- **Accord** : part des faits, des deux côtés réunis, appariés à un fait de l'autre côté.
- **Contenu** : fait sans pendant, mais dont la citation est contenue dans celle d'un fait de l'autre côté, ou la contient. En général un découpage différent du même passage, pas un oubli.
- **Accord large** : les faits contenus comptent comme retrouvés.

## Par lot

| Lot | Série | Faits A | Faits B | Appariés | A contenus | B contenus | A seuls | B seuls | Accord | Accord large |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| lot-001 | hfr | 23 | 15 | 12 | 6 | 0 | 5 | 3 | 63 % | 79 % |
| lot-002 | hfr | 194 | 138 | 137 | 16 | 0 | 41 | 1 | 83 % | 87 % |
| lot-073 | hfr | 107 | 81 | 78 | 7 | 0 | 22 | 3 | 83 % | 87 % |
| lot-127 | futura | 132 | 116 | 111 | 11 | 0 | 10 | 5 | 90 % | 94 % |
| Total |  | 456 | 350 | 338 | 40 | 0 | 78 | 12 | 84 % | 89 % |

## Texte et images

D'après l'endroit de la citation : l'origine `texte_et_image` compte dans le texte. « n / m » : faits appariés de A et de B, quand une paire réunit deux endroits.

| Lot | Endroit | Faits A | Faits B | Appariés | A contenus | B contenus | A seuls | B seuls | Accord | Accord large |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| lot-001 | Texte | 23 | 15 | 12 | 6 | 0 | 5 | 3 | 63 % | 79 % |
| lot-002 | Texte | 124 | 108 | 107 | 11 | 0 | 6 | 1 | 92 % | 97 % |
| lot-002 | Images | 70 | 30 | 30 | 5 | 0 | 35 | 0 | 60 % | 65 % |
| lot-073 | Texte | 22 | 19 | 19 | 2 | 0 | 1 | 0 | 93 % | 98 % |
| lot-073 | Images | 85 | 62 | 59 | 5 | 0 | 21 | 3 | 80 % | 84 % |
| lot-127 | Texte | 132 | 116 | 111 | 11 | 0 | 10 | 5 | 90 % | 94 % |
| Total | Texte | 301 | 258 | 249 | 30 | 0 | 22 | 9 | 89 % | 94 % |
| Total | Images | 155 | 92 | 89 | 10 | 0 | 56 | 3 | 72 % | 76 % |

## Paires par passe

| Passe | Paires |
|---|---:|
| 1. Citations qui se recouvrent | 322 |
| 2. Même type et même valeur | 15 |
| 3. Même endroit, énoncés ressemblants, même élément ou même valeur | 1 |

## Écarts entre faits appariés

| Champ | Paires en écart | Part |
|---|---:|---:|
| `type` | 62 | 18 % |
| `element` | 94 | 28 % |
| `theme` | 77 | 23 % |
| `valeur` | 15 | 4 % |
| `unite` | 22 | 7 % |
| `precision` | 34 | 10 % |
| `statut` | 50 | 15 % |
| `variante` | 10 | 3 % |
| `origine` | 6 | 2 % |
| `visuel` | 25 | 7 % |

Paires sans aucun écart : 111 sur 338.

### Détail

Les paires des passes 2 et 3 sont toutes listées, même sans écart : ce sont les moins sûres.

- lot-001, `t7640805` — precision : A `arrondie`, B `ordre_de_grandeur` ; statut : A `envisage`, B `affirme`
  - A : La mission vise à atteindre une planète située entre 10 et 50 années-lumière.
  - B : La planète à atteindre est située dans une coquille faisant 10 à 50 années-lumière.
- lot-001, `t7640805` — theme : A `vie_a_bord`, B `mission_trajectoire`
  - A : L'Arche désigne l'artefact humain qui abriterait une humanité vivant dans l'espace.
  - B : L'Arche est l'artefact humain qui abriterait une humanité vivant dans l'espace en autonomie par rapport à la Terre.
- lot-001, `t7640805` — type : A `description`, B `exigence` ; theme : A `habitat_interieur`, B `mission_trajectoire` ; visuel : A `true`, B `false`
  - A : Principe directeur de la conception : vivre dans l'Arche doit être comme si l'on n'avait pas quitté la Terre.
  - B : Principe directeur : vivre dans l'espace doit être comme si on n'avait pas quitté la Terre, même si on ne peut pas la reproduire totalement.
- lot-001, `t7640805` — type : A `fonction`, B `exigence` ; theme : A `vie_a_bord`, B `mission_trajectoire`
  - A : Tout ce qui permet d'accomplir une vie humaine doit être réalisable dans l'Arche, qui est à elle seule le référentiel.
  - B : L'Arche doit être à elle seule le référentiel, et tout ce qui permet d'accomplir une vie humaine doit y être réalisable.
- lot-001, `t7640805` — type : A `description`, B `exigence` ; element : A `arche`, B `population` ; theme : A `ecosysteme_climat`, B `vie_a_bord` ; visuel : A `true`, B `false`
  - A : L'Arche doit offrir à ses habitants un milieu naturel, nécessaire à la vie humaine.
  - B : Pour vivre et pouvoir réellement quitter la Terre vers les étoiles, l'homme a besoin d'un milieu naturel et d'une communauté humaine.
- lot-001, `t7640805` — type : A `description`, B `exigence` ; element : A `trajet`, B `moteur` ; theme : A `mission_trajectoire`, B `propulsion`
  - A : La conception technique respecte la limite de la vitesse de la lumière pour le trajet.
  - B : Le trajet est envisagé en prenant au sérieux la limite imposée par la vitesse de la lumière et en repoussant tout moyen exotique (warp drive ou autre).
- lot-001, `t7640805` — type : A `description`, B `exigence` ; theme : A `construction_croissance`, B `mission_trajectoire`
  - A : L'Arche n'emploie que des technologies éprouvées ou en passe de l'être.
  - B : Le trajet est envisagé uniquement avec des technologies éprouvées ou en passe de l'être, comme la fusion thermonucléaire civile.
- lot-001, `t7640805` — element : A `trajet`, B `variantes_propulsion` ; theme : A `arrivee_colonisation`, B `variantes` ; statut : A `affirme`, B `envisage` ; variante : A `(vide)`, B `petit vaisseau`
  - A : La mission comprend un voyage suivi de l'installation d'une lignée humaine sur une planète extrasolaire.
  - B : Si le voyage et l'installation d'une lignée humaine sur une planète extrasolaire pouvaient être menés dans la fraction d'une vie d'homme, on pourrait envisager un « petit » vaisseau.
- lot-001, `t7640805` — theme : A `geometrie_dimensions`, B `mission_trajectoire` ; visuel : A `true`, B `false`
  - A : Une entreprise étalée sur plusieurs générations nécessite un gros vaisseau, l'Arche.
  - B : Si l'ensemble de l'entreprise nécessite plusieurs générations, comme l'auteur le suppose, on passe à une stratégie longue nécessitant un gros vaisseau, une Arche.
- lot-001, `t7640805` — type : A `justification`, B `exigence` ; element : A `arche`, B `ecosysteme` ; visuel : A `true`, B `false`
  - A : Comme plusieurs générations doivent se succéder à bord, l'environnement de l'Arche ne peut pas être strictement artificiel.
  - B : Plusieurs générations devant se succéder à bord, leur environnement ne peut plus être strictement artificiel.
- lot-001, `t7640805` — element : A `arche`, B `population`
  - A : La conception de l'Arche doit lever la réticence à passer toute une vie, avec sa descendance, dans un milieu clos.
  - B : La réticence à passer, avec sa descendance, une vie entière dans un milieu clos doit être levée.
- lot-002, `t7640805` — type : A `nom`, B `description` ; origine : A `texte_et_image`, B `texte`
  - A : La structure habitable de l'arche est appelée le diabolo central.
  - B : La structure habitable de l'arche est le diabolo central.
- lot-002, `t7640805` — origine : A `texte_et_image`, B `texte`
  - A : La section transversale du diabolo central est « carrée ».
  - B : La section transversale du diabolo central est « carrée ».
- lot-002, `t7640805` — theme : A `geometrie_dimensions`, B `paroi_structure` ; visuel : A `false`, B `true`
  - A : La surface de paroi à synthétiser est de 3,8e8 m² (380 km²).
  - B : La surface de paroi à synthétiser est de 3,8e8 m² (380 km²).
- lot-002, `t7640805` — visuel : A `false`, B `true`
  - A : La paroi représente 38 km³ de matériaux de densité 1.
  - B : La paroi représente 38 km3 de matériaux de densité 1.
- lot-002, `t7640805` — theme : A `geometrie_dimensions`, B `habitat_interieur`
  - A : La surface habitable de l'arche est de 160 km².
  - B : La surface habitable est de 160 km².
- lot-002, `t7640805` — element : A `sol_naturel`, B `plateforme`
  - A : Les plaques continentales portent une dizaine de mètres de sol et de roches.
  - B : Les plaques continentales sont formées d'une dizaine de mètres de sol et de roches.
- lot-002, `t7640805` — type : A `relation`, B `description`
  - A : Les plaques continentales reposent sur un ballast d'air.
  - B : Des « plaques continentales », faites de sol et de roches reposant sur un ballast d'air, flottent sur l'eau océanique.
- lot-002, `t7640805` — precision : A `arrondie`, B `ordre_de_grandeur`
  - A : Le ballast d'air sous les plaques continentales a une hauteur d'une cinquantaine de mètres.
  - B : Le ballast d'air sous les plaques continentales est d'une cinquantaine de mètres.
- lot-002, `t7640805` — visuel : A `false`, B `true`
  - A : La surface habitable équivaut en masse à 16 km³ de matériaux de densité 1.
  - B : La surface habitable représente l'équivalent de 16 km3 de matériaux de densité 1.
- lot-002, `t7640805` — element : A `arche`, B `corps`
  - A : La structure de l'arche a une masse de 54 Gt.
  - B : La structure (paroi et surface habitable) a une masse de 54 Gt.
- lot-002, `t7640805` — element : A `moteur`, B `fusion`
  - A : Les réactions de fusion envisagées produisant des neutrons et du rayonnement gamma sont essentiellement p+D et D+D.
  - B : Un premier type de réactions envisageables produit des neutrons et du rayonnement gamma : p+D et D+D essentiellement.
- lot-002, `t7640805` — element : A `moteur`, B `fusion`
  - A : Les réactions de fusion envisagées ne produisant que des protons ou des noyaux d'hélium sont essentiellement p+Li (6 ou 7), D+Li7 et p+B11.
  - B : Un second type de réactions envisageables ne produit que des protons ou des noyaux d'He : p+Li (6 ou 7), D+Li7 et p+B11 essentiellement.
- lot-002, `t7640805` — element : A `moteur`, B `fusion` ; statut : A `abandonne`, B `affirme`
  - A : Les réactions utilisant le tritium sont écartées parce que ce noyau est radioactif.
  - B : Les réactions utilisant le tritium sont écartées parce que ce noyau est radioactif.
- lot-002, `t7640805` — element : A `moteur`, B `fusion` ; statut : A `abandonne`, B `affirme`
  - A : Les réactions utilisant l'hélium 3 sont écartées parce que ce noyau est rarissime.
  - B : Les réactions utilisant l'He3 sont écartées parce que ce noyau est rarissime.
- lot-002, `t7640805` — element : A `moteur`, B `fusion` ; statut : A `abandonne`, B `affirme`
  - A : La réaction p+p est inutilisable pour la propulsion, car infiniment trop lente et productrice de neutrinos qui emportent une grande partie de l'impulsion.
  - B : La réaction p+p est inutilisable parce qu'elle est infiniment trop lente et produit des neutrinos qui emportent une grande partie de l'impulsion.
- lot-002, `t7640805` — element : A `moteur`, B `fusion` ; theme : A `propulsion`, B `carburant`
  - A : Les réactions produisant neutrons et gamma posent problème, car ces particules, insensibles aux champs électromagnétiques, ne peuvent pas être éjectées par une tuyère.
  - B : Les réactions produisant neutrons et gamma sont gênantes parce que ces particules sont insensibles aux champs électromagnétiques et ne peuvent pas être éjectées par une tuyère.
- lot-002, `t7640805` — element : A `moteur`, B `fusion` ; theme : A `protection`, B `risques_pannes`
  - A : Les neutrons et gamma de fusion sont très agressifs et « activent » les structures métalliques.
  - B : Les neutrons et le rayonnement gamma sont très agressifs et « activent » les structures métalliques.
- lot-002, `t7640805` — element : A `moteur`, B `fusion`
  - A : Les noyaux des réactions produisant neutrons et gamma (p+D, D+D) ont pour avantage d'être abondants.
  - B : Les noyaux des réactions produisant neutrons et gamma ont pour avantage d'être abondants.
- lot-002, `t7640805` — element : A `moteur`, B `fusion` ; statut : A `envisage`, B `affirme`
  - A : Les réactions ne produisant que des protons ou des noyaux d'hélium sont idéales, mais le lithium et le bore 11 qu'elles demandent sont peu abondants.
  - B : Les réactions ne produisant que protons ou He sont idéales, mais le lithium et le bore 11 sont peu abondants alors que les besoins sont énormes.
- lot-002, `t7640805` — type : A `grandeur`, B `hypothese_calcul` ; element : A `bouclier_carburant`, B `fusion` ; statut : A `affirme`, B `tiers`
  - A : Le lithium et le bore 11 ne représentent guère plus de 6 ppm dans les petits corps du système solaire, alors que les besoins sont énormes.
  - B : Le lithium et le bore 11 ne représentent guère plus de 6 ppm dans les petits corps du système solaire.
- lot-002, `t7640805` — type : A `description`, B `nom` ; visuel : A `true`, B `false`
  - A : Dans le concept « ice rocket », l'hydrogène et le deutérium congelés servent à la fois de réacteur, de tuyère, de combustible et d'écran contre les produits de réaction.
  - B : Le concept d'« ice rocket » est celui où l'hydrogène et le deutérium congelés servent à la fois de réacteur, de tuyère de combustible et d'écran contre les produits de réaction.
- lot-002, `t7640805` — theme : A `propulsion`, B `variantes`
  - A : Le système « ice rocket » pourrait être utilisé dans la première phase du vol.
  - B : On peut imaginer utiliser l'« ice rocket » dans la première phase du vol, puis le lithium et le bore dans la phase décélératrice.
- lot-002, `t7640805` — type : A `justification`, B `fonctionnement` ; element : A `trajet`, B `bouclier_carburant`
  - A : La décélération impose un surcroît de carburant : le ratio de masse devient exp(2.v/ve).
  - B : La nécessité de décélérer implique un surcroît de carburant.
- lot-002, `t7640805` — precision : A `arrondie`, B `exacte`
  - A : La vitesse d'éjection moyenne efficace retenue pour le calcul est de 15 000 km/s.
  - B : La vitesse d'éjection moyenne efficace retenue est de 15 000 km/s.
- lot-002, `t7640805` — precision : A `arrondie`, B `exacte`
  - A : La vitesse de pointe retenue pour le calcul de la masse de carburant est de 4000 km/s.
  - B : La vitesse de pointe retenue est de 4000 km/s.
- lot-002, `t7640805` — type : A `justification`, B `exigence`
  - A : Atteindre les étoiles exige d'accéder à l'âge industriel et minier des petits corps, astéroïdes et comètes.
  - B : Atteindre les étoiles nécessite d'accéder à l'âge industriel et minier des « petits corps », les astéroïdes et les comètes.
- lot-002, `t7640805` — element : A `trajet`, B `arche` ; theme : A `carburant`, B `bilan_masse`
  - A : Le ratio masse de carburant sur masse totale (k) est pris égal à 0,45.
  - B : Le rapport k de la masse de carburant à la masse totale est pris égal à 0,45.
- lot-002, `t7640805` — type : A `fonction`, B `justification`
  - A : Une voile solaire peut être envisagée pour emprunter la poussée radiative du Soleil et réduire la masse à emporter ou la durée du trajet.
  - B : Pour réduire la masse à emporter ou la durée du trajet, on peut envisager d'emprunter la poussée radiative du Soleil avec une voile solaire.
- lot-002, `t7640805` — visuel : A `true`, B `false`
  - A : La voile solaire serait faite de structures aluminisées dont la masse surfacique ne dépasse pas 0,2 g/m².
  - B : La masse surfacique des structures aluminisées de la voile solaire ne dépasserait pas 0,2 g/m².
- lot-002, `t7640805` — theme : A `bilan_masse`, B `variantes`
  - A : La voile solaire étudiée a une masse de 25 000 t, soit 3 tours Eiffel et demie, ce que l'auteur juge raisonnable.
  - B : La voile solaire étudiée a une masse de 25 000 t.
- lot-002, `t7640805` — precision : A `arrondie`, B `exacte` ; statut : A `envisage`, B `tiers`
  - A : L'éclairement solaire au niveau de l'orbite terrestre est pris à 1500 W/m² pour le calcul de la voile.
  - B : L'éclairement au niveau de l'orbite terrestre est pris égal à 1500 W/m².
- lot-002, `t7640805` — element : A `variantes_propulsion`, B `acceleration` ; precision : A `arrondie`, B `exacte` ; statut : A `envisage`, B `affirme` ; variante : A `voile solaire`, B `(vide)`
  - A : Avec la voile, l'auteur table sur une accélération de 7 mm/s², soit +210 km/s par an.
  - B : L'accélération retenue est de 7 mm/s² (+210 km/s par an).
- lot-002, `t7640805` — element : A `variantes_propulsion`, B `moteur` ; theme : A `variantes`, B `propulsion` ; statut : A `envisage`, B `affirme` ; variante : A `voile solaire`, B `(vide)`
  - A : La poussée à transmettre par la voile à l'arche est de 350 GN (3,5 Mt selon l'auteur).
  - B : La poussée transmise est de 350 GN (3,5 Mt).
- lot-002, `t7640805` — statut : A `envisage`, B `affirme` ; variante : A `voile solaire`, B `(vide)`
  - A : Le calcul de la poussée par voile solaire porte sur une arche de 50 Gt.
  - B : La poussée est calculée pour une arche de 50 Gt.
- lot-002, `t7640805` — variante : A `poussée laser`, B `source laser`
  - A : Une variante installe une source laser très puissante sur un corps moyen du système solaire et focalise son rayon sur la voile de l'arche.
  - B : Une solution séduisante serait d'installer une source laser très puissante sur un corps moyen du système solaire et de focaliser le rayon sur la voile.
- lot-002, `t7640805` — element : A `variantes_propulsion`, B `bouclier_carburant` ; theme : A `carburant`, B `variantes` ; variante : A `poussée laser`, B `source laser`
  - A : Avec la poussée laser, le carburant embarqué ne sert plus qu'à la décélération.
  - B : Avec la source laser, le carburant embarqué ne servirait plus qu'à la décélération.
- lot-002, `t7640805` — theme : A `bilan_masse`, B `variantes` ; variante : A `poussée laser`, B `source laser`
  - A : Avec la poussée laser, l'arche ne pèse plus que 70 Gt.
  - B : Avec la source laser, l'arche ne ferait plus que 70 Gt.
- lot-002, `t7640805` — precision : A `ordre_de_grandeur`, B `arrondie` ; variante : A `poussée laser`, B `source laser`
  - A : La puissance laser nécessaire pour pousser l'arche est de 1 milliard de GW.
  - B : La puissance laser nécessaire serait de 1 milliard de GW.
- lot-002, `t7640805` — theme : A `carburant`, B `variantes` ; unite : A `t/s`, B `t par seconde` ; precision : A `ordre_de_grandeur`, B `arrondie` ; variante : A `poussée laser`, B `source laser`
  - A : La puissance laser nécessaire équivaut à la fusion de 10 t de deutérium par seconde.
  - B : La puissance laser nécessaire correspond à la fusion de 10 t de deutérium par seconde.
- lot-002, `t7640805` — unite : A `fois`, B `(vide)` ; precision : A `ordre_de_grandeur`, B `arrondie` ; variante : A `poussée laser`, B `source laser`
  - A : La voile poussée par laser reçoit l'équivalent de 10 000 fois la puissance solaire au niveau de l'orbite terrestre.
  - B : Avec la source laser, la voile recevrait l'équivalent de 10 000 fois la puissance solaire au niveau de l'orbite terrestre.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; theme : A `construction_croissance`, B `paroi_structure` ; statut : A `abandonne`, B `affirme`
  - A : Une structure métallique est écartée parce que la faible concentration de métaux dans les petits corps obligerait à en consommer des centaines.
  - B : Une structure entièrement faite de métaux est écartée parce que la concentration de métaux dans les petits corps obligerait à en consommer des centaines.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; statut : A `abandonne`, B `affirme`
  - A : Les métaux sont écartés de la structure parce qu'ils sont denses alors qu'on cherche une structure légère à accélérer.
  - B : Une structure entièrement métallique est écartée parce que les métaux sont denses, alors qu'on cherche une structure légère à accélérer.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; statut : A `abandonne`, B `affirme`
  - A : Les métaux sont écartés de la structure parce que leur ratio résistance en tension sur masse est assez modeste.
  - B : Une structure entièrement métallique est écartée parce que les métaux offrent un rapport résistance en tension/masse assez modeste.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; theme : A `paroi_structure`, B `risques_pannes` ; statut : A `abandonne`, B `affirme`
  - A : Les métaux sont écartés de la structure parce qu'ils sont soumis à la fatigue, qui les rigidifie et provoque des fissures.
  - B : Une structure entièrement métallique est écartée parce que les métaux sont soumis à la fatigue, qui aboutit à la formation de fissures.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; theme : A `paroi_structure`, B `risques_pannes` ; statut : A `abandonne`, B `affirme`
  - A : Les métaux sont écartés de la structure parce qu'ils sont oxydables de diverses manières dans un intérieur érosif.
  - B : Une structure entièrement métallique est écartée parce que les métaux sont oxydables et que l'intérieur de l'arche est érosif.
- lot-002, `t7640805` — theme : A `ecosysteme_climat`, B `risques_pannes` ; visuel : A `true`, B `false`
  - A : L'intérieur de l'arche est érosif : cycle atmosphérique saisonnier, air humide, couche océanique.
  - B : L'intérieur de l'arche est érosif : cycle atmosphérique saisonnier, air humide, couche océanique.
- lot-002, `t7640805` — type : A `justification`, B `exigence` ; theme : A `paroi_structure`, B `risques_pannes`
  - A : L'intégrité de la paroi sur de très longues durées (plusieurs siècles) est un paramètre clé du succès de l'entreprise.
  - B : L'intégrité de la paroi sur de très longues durées (plusieurs siècles) est un paramètre clé du succès de l'entreprise.
- lot-002, `t7640805` — type : A `fonctionnement`, B `justification` ; theme : A `paroi_structure`, B `risques_pannes`
  - A : Les fibres végétales de la paroi se régénèrent.
  - B : Les fibres végétales de la paroi se régénèrent.
- lot-002, `t7640805` — type : A `fonction`, B `exigence`
  - A : La structure doit être isolée du vide spatial, ce que le fonctionnement biologique de la paroi peut assurer par un épiderme.
  - B : La structure doit être isolée du vide spatial.
- lot-002, `t7640805` — precision : A `exacte`, B `arrondie`
  - A : L'épiderme a une épaisseur calculée de 80 cm.
  - B : L'épaisseur calculée de l'épiderme est de 80 cm.
- lot-002, `t7640805` — type : A `fonctionnement`, B `justification`
  - A : Construire la structure revient à nourrir une structure vivante avec des éléments simples prélevés sur les petits corps : H2O, CO2, azote, phosphore.
  - B : La construction de la structure se résume à nourrir une structure vivante en éléments simples prélevés sur les petits corps : H2O, CO2, azote, phosphore.
- lot-002, `t7640805` — type : A `description`, B `fonctionnement` ; theme : A `vie_a_bord`, B `construction_croissance`
  - A : Pendant sa croissance, l'arche est habitable par ses hôtes bâtisseurs.
  - B : Durant sa croissance, la structure est habitable par ses hôtes bâtisseurs.
- lot-002, `t7640805` — element : A `arche`, B `source_lumineuse` ; theme : A `energie_thermique`, B `eclairage` ; precision : A `arrondie`, B `exacte`
  - A : L'énergie d'entretien pendant le trajet est prise égale à un éclairement terrestre moyen de 350 W/m² sur toute la surface, besoins de l'écosystème et des hommes compris.
  - B : Le besoin énergétique d'entretien est pris égal à la fourniture d'un éclairement terrestre moyen de 350 W/m² sur l'ensemble de la surface, besoins de l'écosystème et des hommes inclus.
- lot-002, `t7640805` — element : A `arche`, B `centrale_fusion`
  - A : Le besoin énergétique d'entretien de l'arche pendant le trajet est de 130 GW.
  - B : La puissance d'entretien à fournir sur le trajet est de 130 GW.
- lot-002, `t7640805` — element : A `arche`, B `centrale_fusion`
  - A : L'énergie d'entretien est de l'ordre de 1 % de l'énergie consacrée à la propulsion.
  - B : L'énergie d'entretien est de l'ordre de 1 % de l'énergie consacrée à la propulsion.
- lot-002, `t7640805` — visuel : A `false`, B `true`
  - A : L'énergie d'entretien est évacuée dans l'espace par une circulation d'eau sous l'épiderme.
  - B : L'évacuation de l'énergie dans l'espace est assurée par une circulation d'eau sous l'épiderme.
- lot-002, `t7640805` — element : A `paroi`, B `evacuation_chaleur` ; visuel : A `false`, B `true`
  - A : L'aire rayonnante de l'arche est de 3,8e8 m².
  - B : L'aire rayonnante est de 3,8e8 m².
- lot-002, `t7640805` — element : A `epiderme`, B `evacuation_chaleur`
  - A : La température externe de rayonnement de l'arche est de 279 K (6 °C).
  - B : La température externe de rayonnement est de 279 K (6 °C).
- lot-002, `t7640805` — element : A `compartiment_climatique`, B `ecosysteme` ; visuel : A `true`, B `false`
  - A : L'écosystème de l'arche reproduit, avec quelques simplifications, un gradient ombrothermique calqué sur celui de la Terre.
  - B : L'écosystème reproduit un gradient ombrothermique calqué, avec quelques simplifications, sur celui de la Terre.
- lot-002, `t7640805` — type : A `justification`, B `nom` ; element : A `compartiment_climatique`, B `arche`
  - A : Le gradient ombrothermique vise à reproduire la plus grande diversité d'écosystèmes.
  - B : La reproduction de la plus grande diversité d'écosystèmes justifie l'appellation d'Arche.
- lot-002, `t7640805` — element : A `arche`, B `population`
  - A : La population estimée de l'arche est de 50 000 personnes.
  - B : La population estimée est de 50 000 personnes.
- lot-002, `t7640805` — element : A `arche`, B `population`
  - A : La densité de population de l'arche est de 30 personnes par km², ce qui est faible.
  - B : La densité de population est de 30 personnes/km².
- lot-002, `t7640805` — theme : A `propulsion`, B `rotation_gravite` ; origine : A `texte_et_image`, B `texte`
  - A : Le système propulsif et le carburant ne tournent pas avec le diabolo.
  - B : Le système propulsif et le carburant ne tournent pas avec le diabolo.
- lot-002, `t7640805` — type : A `relation`, B `description` ; origine : A `texte_et_image`, B `texte`
  - A : La jonction entre le diabolo tournant et l'ensemble fixe se fait par un palier qui transmet la poussée.
  - B : La jonction entre le diabolo et le système propulsif se fait par un palier transmettant la poussée.
- lot-002, `t7640805` — element : A `palier`, B `corolle` ; theme : A `propulsion`, B `rotation_gravite`
  - A : Ne pas faire tourner la propulsion ni le carburant permet de minimiser les contraintes de structure, donc le poids.
  - B : L'absence de rotation du système propulsif et du carburant permet de minimiser les contraintes de structures, donc le poids.
- lot-002, `t7640805` — element : A `mat`, B `corolle` ; visuel : A `false`, B `true`
  - A : La structure du système propulsif n'a pas à être en métal : des fibres de verre ou de carbone peuvent en former l'essentiel.
  - B : Les fibres de verre ou de carbone peuvent très bien former l'essentiel des structures non tournantes, sans être contraint d'user de métaux.
- lot-002, `t7640805` — origine : A `texte_et_image`, B `texte`
  - A : Le carburant est disposé en anneaux (glace d'hydrogène et de deutérium, lithium hydrogéné LiH, fibre de bore).
  - B : Les anneaux de carburant sont faits de glace d'hydrogène et de deutérium, d'hydrure de lithium (LiH) et de fibre de bore.
- lot-002, `t7640805` — type : A `relation`, B `description` ; origine : A `texte_et_image`, B `texte`
  - A : La corolle propulsive est haubanée à une poutre centrale à la façon d'une voile arrière.
  - B : La corolle propulsive est haubanée à une poutre centrale à la façon d'une voile arrière.
- lot-002, `t7640805` — element : A `cables`, B `arche` ; theme : A `paroi_structure`, B `risques_pannes` ; valeur : A `3`, B `null` ; precision : A `exacte`, B `(vide)`
  - A : Tout élément en charge (tube, câble) est triplé.
  - B : Tout élément en charge (tube, câble) est triplé.
- lot-002, `t7640805` — type : A `fonction`, B `justification` ; element : A `cables`, B `arche`
  - A : Le triplement des éléments en charge permet d'en retirer un pour examen ou remplacement en laissant la charge à une paire.
  - B : Le triplement des éléments en charge permet d'en retirer un pour examen ou remplacement en laissant une paire en charge, la rupture imprévue de l'un étant compensée par l'autre.
- lot-002, `t7640805` — element : A `paroi`, B `paroi_perimetrique` ; theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : En coupe, la paroi du corps a un grand côté rectiligne parallèle à l'axe au plus loin de celui-ci, des coins arrondis, puis des flancs courbes puis presque droits qui convergent vers le moyeu.
  - B : Sur le schéma, le grand côté de la paroi, le plus éloigné de l'axe, est rectiligne et parallèle à l'axe, avec des coins arrondis.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; element : A `paroi`, B `paroi_perimetrique` ; valeur : A `0.75`, B `null` ; unite : A `de la longueur`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Les côtés plats du corps occupent environ les trois quarts de sa longueur.
  - B : Sur le schéma, les côtés plats occupent environ les trois quarts de la longueur du diabolo.
- lot-002, `t7640805` — theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : Les fonds du corps sont bombés vers l'extérieur près du bord puis quasi rectilignes en biais jusqu'au moyeu, leur côté creux tourné vers l'atmosphère.
  - B : Sur le schéma, à chaque bout du diabolo, les flancs rentrants courbes puis presque droits partent du bord extérieur et convergent jusqu'aux extrémités du moyeu.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `0.33`, B `null` ; unite : A `de la longueur`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Chaque fond rentre presque jusqu'au tiers de la longueur du corps, laissant le moyeu au milieu.
  - B : Sur le schéma, chaque fond rentre presque jusqu'à un tiers de la longueur du diabolo, laissant le moyeu au milieu.
- lot-002, `t7640805` — element : A `corps`, B `atmosphere`
  - A : L'atmosphère occupe deux volumes en entonnoir à l'intérieur des deux lobes du corps.
  - B : Sur le schéma, l'atmosphère occupe l'intérieur des deux lobes, en forme d'entonnoirs.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `0.2`, B `null` ; unite : A `de la longueur du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La longueur du moyeu est d'environ un cinquième de celle du diabolo.
  - B : Sur le schéma, la longueur du moyeu est d'environ un cinquième de celle du diabolo et son diamètre d'environ un dixième.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; theme : A `geometrie_dimensions`, B `propulsion` ; valeur : A `0.67`, B `null` ; unite : A `de la longueur du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Chaque poutre, avant et arrière, mesure environ les deux tiers à trois quarts de la longueur du diabolo, les deux poutres étant symétriques.
  - B : Sur le schéma, chaque poutre fait environ les deux tiers à trois quarts de la longueur du diabolo.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; theme : A `geometrie_dimensions`, B `carburant` ; valeur : A `1`, B `null` ; unite : A `rayon du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Le rayon extérieur des anneaux de carburant est à peu près égal à celui du diabolo.
  - B : Sur le schéma, le rayon extérieur des anneaux de carburant est à peu près égal à celui du diabolo et leur rayon intérieur vaut environ 0,4 fois le rayon extérieur.
- lot-002, `t7640805` — valeur : A `45`, B `null` ; unite : A `°`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La corolle propulsive (anneau moteur) est un cône tronqué à environ 45°, évasé vers l'arrière, son petit bord tourné vers le diabolo.
  - B : Sur le schéma, l'anneau moteur, en arrière du diabolo, est un cône tronqué évasé vers l'arrière, aux parois inclinées à environ 45°.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; theme : A `geometrie_dimensions`, B `propulsion` ; valeur : A `1.2`, B `null` ; unite : A `fois le rayon du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Le rayon du petit bord de l'anneau moteur est d'environ 1,2 fois celui du diabolo.
  - B : Sur le schéma, le rayon du petit bord de l'anneau moteur est environ 1,2 fois celui du diabolo et le grand bord environ deux fois plus grand que le petit.
- lot-002, `t7640805` — type : A `description`, B `fonctionnement` ; element : A `corolle`, B `moteur`
  - A : Sur le schéma, le jet de plasma est figuré par des nappes violet très pâle derrière l'anneau moteur.
  - B : Sur le schéma, le plasma est éjecté vers l'arrière, en arrière de l'anneau moteur.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `12`, B `null` ; unite : A `secteurs`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La corolle compte environ 12 secteurs sur un tour complet, dont 10 panneaux tramés visibles sur le dessin.
  - B : Sur le schéma, la corolle compte environ douze secteurs sur un tour complet.
- lot-002, `t7640805` — theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : Le fond arrière du diabolo est une cuvette circulaire.
  - B : Sur la vue cavalière, le fond arrière du diabolo est une cuvette circulaire.
- lot-002, `t7640805` — valeur : A `4`, B `null` ; unite : A `tiges`, B `(vide)` ; precision : A `exacte`, B `(vide)`
  - A : Sur la vue cavalière, chaque poutre est faite de quatre tiges grises formant un fuseau qui se referme en pointe.
  - B : Sur la vue cavalière, quatre tiges forment de chaque côté du moyeu un fuseau qui se referme en pointe.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `20`, B `null` ; unite : A `fois la corolle`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La hauteur de la voile est d'environ vingt fois celle de la corolle.
  - B : Sur le schéma, la hauteur de la voile solaire vaut environ vingt fois celle de la corolle.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `0.5`, B `null` ; unite : A `du diamètre de la voile`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La partie ajourée de la voile a un diamètre d'environ la moitié de celui de la voile.
  - B : Sur le schéma, la partie ajourée au centre de la voile a un diamètre d'environ la moitié de celui de la voile.
- lot-073, `t42071033` — element : A `passerelle`, B `evacuation_chaleur`
  - A : L'évacuation de la chaleur de l'arche passe par des radiateurs.
  - B : L'évacuation de la chaleur de l'arche passe par des radiateurs.
- lot-073, `t42071033` — visuel : A `false`, B `true`
  - A : Dans l'idée de circulation thermohaline, l'augmentation de densité de l'eau salée faisait couler l'eau chaude vers l'épiderme.
  - B : Au départ, l'évacuation de chaleur devait se faire de manière totalement naturelle par une circulation thermohaline : l'augmentation de densité de l'eau salée faisait couler l'eau chaude vers l'épiderme.
- lot-073, `t42071033` — theme : A `systemes_internes`, B `energie_thermique`
  - A : La circulation thermohaline envisagée au départ obligeait à désaliniser l'eau après l'échange de chaleur.
  - B : Dans la première idée de refroidissement, l'eau devait ensuite être désalinisée.
- lot-073, `t42071033` — theme : A `systemes_internes`, B `energie_thermique`
  - A : L'auteur a essayé de désaliniser en faisant congeler l'eau des parois de sorte que la glace remonte naturellement.
  - B : Pour désaliniser, l'auteur a essayé d'imaginer des moyens de faire congeler l'eau pour que la glace remonte naturellement, avec un pompage mécanique ou naturel des saumures.
- lot-073, `t42071033` — statut : A `abandonne`, B `ancien`
  - A : La première idée des plates-formes océaniques leur donnait la forme de cloches molles.
  - B : La première idée des plates-formes océaniques était des sortes de cloches molles.
- lot-073, `t42071033` — element : A `sinus_thermohalin`, B `evacuation_chaleur`
  - A : Le refroidissement par circulation thermohaline ne peut pas assurer un flux de chaleur suffisant à travers les matériaux isolants de l'épiderme.
  - B : La circulation thermohaline ne permet pas d'assurer un flux de chaleur suffisant à travers les matériaux isolants de l'épiderme.
- lot-073, `t42071033` — element : A `passerelle`, B `evacuation_chaleur` ; visuel : A `true`, B `false`
  - A : L'évacuation de chaleur par circulation thermohaline à travers l'épiderme est remplacée par des échangeurs plus classiques.
  - B : L'évacuation de chaleur par circulation thermohaline naturelle est remplacée par des échangeurs plus classiques.
- lot-073, `t42071033` — type : A `fonction`, B `fonctionnement`
  - A : Les passerelles de circulation servent d'échangeurs thermiques : l'eau circule dans leur plancher.
  - B : L'idée est d'utiliser les passerelles de circulation pour faire circuler l'eau dans leur plancher.
- lot-073, `t42071033` — theme : A `paroi_structure`, B `energie_thermique`
  - A : Le plancher des passerelles de circulation est en aluminium.
  - B : Le plancher dans lequel circule l'eau de refroidissement, au niveau des passerelles de circulation, est en aluminium.
- lot-073, `t42071033` — element : A `corolle`, B `evacuation_chaleur`
  - A : L'arche reçoit un flux thermique énorme venant de l'arrière.
  - B : L'arche reçoit un flux thermique énorme venant de l'arrière.
- lot-073, `t42071033` — type : A `fonction`, B `exigence`
  - A : Le cône d'ombre évite aussi que le flux thermique de l'arrière n'évapore la masse carburant.
  - B : Un cône d'ombre doit être aménagé vers l'avant pour ne pas brûler le corps de l'arche ni évaporer la masse de carburant.
- lot-073, `t42071033` — element : A `passerelle`, B `evacuation_chaleur` ; visuel : A `true`, B `false`
  - A : Un radiateur s'étendant loin radialement de l'arche se retrouverait sous le flux thermique de l'arrière, ce qui l'exclut.
  - B : Un radiateur qui s'étendrait loin radialement de l'arche se retrouverait sous le flux thermique intense venant de l'arrière.
- lot-073, `t42071033` (passe 2) — aucun écart
  - A : Sur le schéma ancien, l'eau chaude et dense qui plonge a une concentration en NaCl de 55 g/l.
  - B : Sur le schéma ancien, l'eau chaude et dense contient 55 g/l de NaCl.
- lot-073, `t42071033` — type : A `description`, B `nom` ; statut : A `envisage`, B `ancien`
  - A : Le schéma ancien montre une écluse d'eau de mer en surface.
  - B : Le schéma ancien montre en surface une « écluse d'eau de mer ».
- lot-073, `t42071033` (passe 2) — statut : A `envisage`, B `ancien`
  - A : Sur le schéma ancien, le continent a une épaisseur de 10 m.
  - B : Sur le schéma ancien, le continent a une épaisseur de 10 m.
- lot-073, `t42071033` (passe 2) — statut : A `envisage`, B `ancien`
  - A : Sur le schéma ancien, le continent a une densité de 3.
  - B : Sur le schéma ancien, le continent a une densité de 3.
- lot-073, `t42071033` — statut : A `envisage`, B `ancien`
  - A : Les continents portent des reliefs peu élevés en forme de dômes aplatis, verts, larges d'environ une à deux cellules de ballast.
  - B : Sur le schéma ancien, les continents portent des reliefs en dômes aplatis, peu élevés.
- lot-073, `t42071033` — statut : A `envisage`, B `ancien`
  - A : Les parois des ballasts d'air sont organiques, de type épiderme.
  - B : Sur le schéma ancien, les parois des ballasts d'air sont organiques, de type épiderme.
- lot-073, `t42071033` (passe 2) — statut : A `envisage`, B `ancien`
  - A : Sur le schéma ancien, les ballasts d'air ont une épaisseur de 50 m.
  - B : Sur le schéma ancien, les ballasts d'air ont une épaisseur de 50 m.
- lot-073, `t42071033` — statut : A `abandonne`, B `ancien`
  - A : Les ballasts d'air sont des cellules en cloches juxtaposées sous le sol, à sommet arrondi, côtés quasi verticaux et base polygonale aplatie.
  - B : Sur le schéma ancien, les ballasts d'air sont des cellules en cloches à sommet arrondi et côtés quasi verticaux, placées côte à côte sous le sol.
- lot-073, `t42071033` (passe 2) — statut : A `envisage`, B `ancien`
  - A : Sur le schéma ancien, l'océan a une épaisseur de 60 m.
  - B : Sur le schéma ancien, l'océan a une épaisseur de 60 m.
- lot-073, `t42071033` (passe 2) — statut : A `envisage`, B `ancien`
  - A : Sur le schéma ancien, l'eau de l'océan a une densité de 1.
  - B : Sur le schéma ancien, l'océan a une densité de 1.
- lot-073, `t42071033` (passe 2) — theme : A `ecosysteme_climat`, B `habitat_interieur` ; statut : A `envisage`, B `ancien`
  - A : Sur le schéma ancien, l'océan a une concentration en NaCl de 35 g/l.
  - B : Sur le schéma ancien, l'eau de l'océan contient 35 g/l de NaCl.
- lot-073, `t42071033` — statut : A `envisage`, B `ancien`
  - A : L'océan s'étend sous les ballasts et remonte à côté d'eux jusqu'au niveau du sol des continents, avec une surface plane horizontale.
  - B : Sur le schéma ancien, l'océan s'étend sous les ballasts d'air et remonte à côté d'eux jusqu'au niveau du sol.
- lot-073, `t42071033` — statut : A `envisage`, B `ancien`
  - A : Sous l'océan, une couche grise mince à bord supérieur ondulé, non légendée, précède la paroi en torons.
  - B : Sur le schéma ancien, une fine couche grise sépare l'océan de la paroi en torons.
- lot-073, `t42071033` (passe 2) — element : A `paroi_perimetrique`, B `paroi` ; statut : A `envisage`, B `ancien`
  - A : Sur le schéma ancien, la paroi en torons organiques a une épaisseur de 50 m.
  - B : Sur le schéma ancien, la paroi a une épaisseur de 50 m.
- lot-073, `t42071033` — type : A `grandeur`, B `description` ; element : A `paroi_perimetrique`, B `paroi` ; theme : A `bilan_masse`, B `paroi_structure` ; valeur : A `0.8`, B `null` ; precision : A `exacte`, B `(vide)` ; statut : A `envisage`, B `ancien` ; visuel : A `false`, B `true`
  - A : Sur le schéma ancien, la paroi en torons organiques a une densité de 0,8.
  - B : Sur le schéma ancien, la paroi est faite de torons organiques.
- lot-073, `t42071033` — statut : A `envisage`, B `ancien`
  - A : Les torons de la paroi sont empilés de façon compacte en environ cinq rangées en quinconce.
  - B : Sur le schéma ancien, les torons de la paroi forment un empilement compact en rangées en quinconce, environ cinq.
- lot-073, `t42071033` (passe 2) — aucun écart
  - A : Sur le schéma ancien, la pression dans les sinus thermohalins est de 110 bars.
  - B : Sur le schéma ancien, la pression dans les sinus thermohalins est de 110 bars.
- lot-073, `t42071033` (passe 2) — aucun écart
  - A : Sur le schéma ancien, la température dans les sinus thermohalins est de 40 °C.
  - B : Sur le schéma ancien, la température des sinus thermohalins est de 40 °C.
- lot-073, `t42071033` (passe 2) — statut : A `envisage`, B `ancien`
  - A : Sur le schéma ancien, l'épiderme a une épaisseur de 80 cm.
  - B : Sur le schéma ancien, l'épiderme a une épaisseur de 80 cm.
- lot-073, `t42071033` (passe 2) — statut : A `abandonne`, B `ancien`
  - A : Sur le schéma ancien, l'épiderme est à une température de 10 °C.
  - B : Sur le schéma ancien, l'épiderme est à une température de 10 °C.
- lot-073, `t42071033` — statut : A `envisage`, B `ancien`
  - A : L'épiderme, limite extérieure de la coque, est festonné : une suite de bourrelets bombés vers l'espace.
  - B : Sur le schéma ancien, l'épiderme forme la limite extérieure, en une ligne festonnée de bourrelets bombés vers l'espace.
- lot-073, `t42071033` (passe 2) — aucun écart
  - A : La longueur d'onde du rayonnement infrarouge émis par l'épiderme est de 10 µm.
  - B : Sur le schéma ancien, l'épiderme rayonne dans l'infrarouge à une longueur d'onde de 10 µm.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : La corolle moteur a une longueur c de 6000 m.
  - B : La corolle moteur a une longueur c de 6000 m.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : La surface totale des parois du corps, Sp + 2 Sr, est de 498 km².
  - B : La surface totale des parois, Sp + 2 Sr, est de 498 km2.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : La paroi cylindrique du corps a une surface Sp de 314 km².
  - B : La paroi cylindrique a une surface Sp de 314 km2.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : Chaque fond rentrant du corps a une surface Sr de 92 km².
  - B : Chaque fond rentrant a une surface Sr de 92 km2.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : Chaque pétale moteur a une surface Sm de 17 km².
  - B : Un pétale moteur a une surface Sm de 17 km2.
- lot-073, `t42071033` — element : A `corolle`, B `petale` ; theme : A `geometrie_dimensions`, B `propulsion`
  - A : Les douze pétales moteurs ont une surface totale de 204 km².
  - B : Les douze pétales ont ensemble une surface de 204 km2.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : La petite base d'un pétale moteur mesure 1790 m.
  - B : La petite base d'un pétale mesure 1790 m.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : Un pétale moteur a une hauteur de 6000 m.
  - B : Un pétale a une hauteur de 6000 m.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : La grande base d'un pétale moteur mesure 3900 m.
  - B : La grande base d'un pétale mesure 3900 m.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : Chaque fond rentrant part de la lèvre extérieure presque à l'horizontale, en petite lèvre évasée, puis devient de plus en plus raide jusqu'au moyeu.
  - B : Sur le schéma, les fonds rentrants partent de la lèvre extérieure presque à l'horizontale, avec une petite lèvre évasée, puis deviennent de plus en plus raides jusqu'au moyeu, bombés vers l'intérieur du corps.
- lot-073, `t42071033` — element : A `mat`, B `arche`
  - A : Un tracé axial bleu en deux fuseaux très plats mis bout à bout dépasse nettement le corps de l'arche aux deux bouts.
  - B : Sur le schéma, un tracé en deux fuseaux très plats suit l'axe et dépasse nettement le corps aux deux bouts.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `carburant`
  - A : Le bouclier carburant s'évase en cône depuis le bout avant du moyeu jusqu'au bord avant du corps, puis se resserre légèrement en tronc de cône jusqu'à une face avant plate.
  - B : Sur le schéma, le bouclier carburant s'évase en cône depuis le bout avant du moyeu jusqu'au bord avant du corps, avec un diamètre voisin de celui du corps, puis se resserre légèrement en tronc de cône jusqu'à une face avant plate.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `carburant`
  - A : Le bouclier carburant dépasse le bord avant du corps d'environ six dixièmes de la longueur du corps.
  - B : Sur le schéma, le bouclier carburant remplit le creux du fond avant et dépasse le bord avant du corps d'environ six dixièmes de la longueur L.
- lot-073, `t42071033` (passe 3) — aucun écart
  - A : La limite du cône d'ombre va de l'extrémité de la corolle à la face avant du bouclier carburant et contient tout le vaisseau.
  - B : Sur le schéma, la limite du cône d'ombre va de l'extrémité de la corolle à la face avant du bouclier carburant, et tout le vaisseau est à l'intérieur.
- lot-073, `t42071337` — type : A `description`, B `hypothese_calcul` ; element : A `arche`, B `evacuation_chaleur`
  - A : Pour le bilan thermique de l'arche, on fait abstraction du rayonnement solaire.
  - B : Le bilan thermique de l'arche fait abstraction du rayonnement solaire.
- lot-073, `t42071337` — type : A `description`, B `hypothese_calcul`
  - A : Par hypothèse, l'arche part d'assez loin du Soleil pour s'affranchir du rayonnement solaire.
  - B : Par hypothèse, l'arche part assez loin pour s'extraire du rayonnement solaire.
- lot-073, `t42071337` — element : A `passerelle`, B `evacuation_chaleur` ; visuel : A `true`, B `false`
  - A : Sur l'arche, toute surface de radiateur placée en regard d'une surface chaude serait de la masse perdue pour rien.
  - B : Toute surface de radiateur placée en regard d'une surface chaude est de la masse perdue pour rien.
- lot-127, `fs-1798321` — element : A `corps`, B `atmosphere` ; statut : A `affirme`, B `envisage`
  - A : La différence de pression atmosphérique entre le sol et la haute altitude de l'Arche est de l'ordre de 25 %.
  - B : On peut s'attendre dans l'arche à un différentiel de pression entre le sol et la haute altitude de l'ordre de 25 %.
- lot-127, `fs-1798321` — type : A `description`, B `hypothese_calcul` ; element : A `corps`, B `atmosphere` ; statut : A `envisage`, B `affirme`
  - A : Pour le calcul de la pression, tout l'intérieur de l'Arche est considéré à l'équilibre thermique, à température constante sur toute la section.
  - B : Pour le calcul de la pression, la température est considérée pour l'instant comme constante dans tout l'intérieur de l'arche, supposé à l'équilibre thermique.
- lot-127, `fs-1798321` — theme : A `ecosysteme_climat`, B `energie_thermique` ; statut : A `envisage`, B `affirme`
  - A : Plus on extrait de chaleur par le toit froid de l'Arche, plus le contraste thermique intérieur est marqué.
  - B : Plus on pompe de calories sur le toit froid de l'arche, meilleur sera le contraste.
- lot-127, `fs-1798321` — element : A `corps`, B `atmosphere` ; statut : A `affirme`, B `envisage`
  - A : La pression de l'air dans l'Arche décroît avec l'altitude selon P(z) = P0 exp(−(M g0/RT) z (1 − z/2R)).
  - B : La pression dans l'arche varie avec l'altitude z selon P(z) = P0 exp(−(M g0 / RT) z (1 − z/2R)).
- lot-127, `fs-1798321` — element : A `moyeu`, B `atmosphere` ; precision : A `exacte`, B `arrondie` ; statut : A `affirme`, B `envisage`
  - A : La pression au moyeu de l'Arche équivaut à celle qui règne sur Terre à 2500 m d'altitude.
  - B : Au moyeu de l'arche règne une pression équivalente à celle de l'altitude 2500 m sur Terre.
- lot-127, `fs-1798374` — element : A `corps`, B `atmosphere`
  - A : La pression de l'air dans l'Arche varie avec l'altitude.
  - B : Dans l'arche, la pression de l'air varie avec l'altitude.
- lot-127, `fs-1798374` — element : A `sol`, B `corps`
  - A : La longueur intérieure de l'Arche au niveau du sol est de 10 km.
  - B : La longueur de l'arche au niveau du sol est de 10 km.
- lot-127, `fs-1798374` — element : A `moyeu`, B `corps`
  - A : La longueur intérieure de l'Arche au niveau du moyeu est de 4 km.
  - B : La longueur de l'arche au niveau du moyeu est de 4 km.
- lot-127, `fs-1798374` — element : A `corps`, B `atmosphere`
  - A : Dans l'Arche, l'air qui monte s'écoule dans un convergent, la section diminuant vers le moyeu.
  - B : Du fait du rétrécissement de la section, l'air qui monte dans l'arche se trouve dans un convergent.
- lot-127, `fs-1798374` — element : A `sol`, B `atmosphere`
  - A : Le chauffage du sol de l'Arche provoque des déplacements d'air.
  - B : Le chauffage du sol initie des déplacements d'air dans l'arche.
- lot-127, `fs-1798374` — element : A `corps`, B `atmosphere`
  - A : La circulation de l'air dans l'Arche reste à évaluer au moins qualitativement, faute de moyen de simulation.
  - B : Reste à trouver un raisonnement qualitativement pertinent sur les mouvements de l'air dans l'arche, par exemple par un calcul « perturbatif ».
- lot-127, `fs-1798415` — type : A `relation`, B `description`
  - A : L'anneau solaire forme un manchon intérieur autour du moyeu.
  - B : Un anneau solaire forme un manchon intérieur autour du moyeu.
- lot-127, `fs-1798415` — element : A `corps`, B `atmosphere`
  - A : L'atmosphère de l'Arche contient de la vapeur d'eau, du CO2 et du méthane qui absorbent une fraction du rayonnement.
  - B : L'atmosphère de l'arche contient de la vapeur d'eau, du CO2 et du méthane, qui absorbent une fraction du rayonnement.
- lot-127, `fs-1798415` — element : A `sol`, B `atmosphere`
  - A : En première approximation, seul le sol de l'Arche est chauffé par la lumière, et l'air ne l'est ensuite que par contact avec le sol.
  - B : En première approximation, l'air de l'arche est transparent : seul le sol est chauffé par la source lumineuse, puis l'air par contact avec le sol.
- lot-127, `fs-1798415` — visuel : A `true`, B `false`
  - A : La lumière des LED de l'Arche peut avoir un spectre « froid », non thermique, uniquement optique.
  - B : On peut concevoir que les diodes émettent un spectre « froid » (non thermique), uniquement optique, limitant l'émission infrarouge dans la fenêtre d'absorption des gaz à effet de serre.
- lot-127, `fs-1798415` — statut : A `affirme`, B `envisage`
  - A : Le flux infrarouge de chaque zone de l'Arche est fourni exclusivement par la surface de l'arche située en vis-à-vis.
  - B : Le flux infrarouge sera fourni exclusivement par la surface de l'arche située en vis-à-vis de chaque zone.
- lot-127, `fs-1798415` — element : A `corps`, B `atmosphere` ; statut : A `envisage`, B `affirme`
  - A : Le transport de la chaleur dans l'air de l'Arche est envisagé comme un transport par diffusion.
  - B : La chaleur dans l'air de l'arche est transportée par diffusion.
- lot-127, `fs-1798428` — type : A `fonctionnement`, B `description`
  - A : L'Arche quitte la Terre et le système solaire définitivement.
  - B : L'arche quitte définitivement la Terre et le système solaire.
- lot-127, `fs-1798428` — type : A `justification`, B `exigence` ; element : A `compartiment_climatique`, B `ecosysteme`
  - A : L'Arche a plusieurs zones climatiques parce qu'on veut emmener la diversité écosystémique la plus complète possible.
  - B : On veut emmener à bord de l'arche la diversité écosystémique la plus complète possible.
- lot-127, `fs-1798428` — element : A `sol`, B `corps`
  - A : La surface intérieure de l'Arche est de 314 km².
  - B : La surface intérieure de l'arche est de 314 km².
- lot-127, `fs-1798428` — type : A `description`, B `exigence`
  - A : L'intérieur de l'Arche doit comporter à la fois une forêt équatoriale.
  - B : L'arche doit réunir à la fois une forêt équatoriale et une banquise, ce qui est un sacré défi.
- lot-127, `fs-1798428` — type : A `description`, B `exigence` ; visuel : A `true`, B `false`
  - A : Le climat de l'Arche doit être stabilisé naturellement, sans appareil frigorifique, pompe ni ventilateur.
  - B : Le climat de l'arche doit être stabilisé naturellement, sans appareil frigorifique, ni pompe, ni ventilateur, vu les dimensions de l'arche.
- lot-127, `fs-1798428` — type : A `fonctionnement`, B `exigence` ; element : A `source_lumineuse`, B `compartiment_climatique`
  - A : Le climat de l'Arche doit être stabilisé passivement, avec pour seul levier l'éclairement central, outre un éventuel cloisonnement.
  - B : Le climat de l'arche doit être stabilisé passivement, avec l'éclairement central pour seul levier.
- lot-127, `fs-1798428` — type : A `description`, B `exigence` ; element : A `voile_climatique`, B `compartiment_climatique`
  - A : Le cloisonnement de l'océan et de l'atmosphère doit être le plus discret possible.
  - B : La stabilisation du climat pourrait aussi recourir à un cloisonnement de l'océan et de l'atmosphère, le plus discret possible.
- lot-127, `fs-1798790` — type : A `justification`, B `exigence` ; element : A `centrale_fusion`, B `fusion` ; theme : A `energie_thermique`, B `carburant`
  - A : L'Arche, comme tout trajet interstellaire, nécessite la maîtrise de la fusion thermonucléaire.
  - B : L'arche, comme tout concept de trajet interstellaire, nécessite la maîtrise de la fusion thermonucléaire.
- lot-127, `fs-1798790` — type : A `justification`, B `exigence` ; element : A `paroi`, B `evacuation_chaleur`
  - A : Dans l'Arche, la chaleur de cogénération ne sert pas au chauffage, car on cherche au contraire à refroidir la structure.
  - B : Le chauffage n'est pas recherché : on cherche au contraire à refroidir la structure de l'arche.
- lot-127, `fs-1798790` — visuel : A `false`, B `true`
  - A : La vapeur produite en masse par le circuit d'énergie, en se condensant, sert à faire pleuvoir dans l'Arche.
  - B : La vapeur cogénérée, en se condensant en masse, sert à faire pleuvoir dans l'arche.
- lot-127, `fs-1798790` — element : A `paroi`, B `evacuation_chaleur` ; visuel : A `true`, B `false`
  - A : L'eau de refroidissement des centrales passe par le refroidissement de la structure, ce qui évite de construire des radiateurs supplémentaires dans le vide.
  - B : La vapeur est valorisée dans le processus de refroidissement de la structure déjà en place, au lieu de construire des radiateurs supplémentaires dans le vide.
- lot-127, `fs-1798790` — theme : A `systemes_internes`, B `energie_thermique`
  - A : On prévoit une unité de production d'énergie par segment de l'Arche.
  - B : On prévoit une unité de production électrique par segment de l'arche.
- lot-127, `fs-1798790` — unite : A `centrales nucléaires`, B `centrale nucléaire`
  - A : Chaque unité de production d'énergie de l'Arche représente la production d'une dizaine de centrales nucléaires.
  - B : Chaque unité de production électrique représente la production d'une dizaine de centrales nucléaires.
- lot-127, `fs-1798790` — theme : A `systemes_internes`, B `energie_thermique`
  - A : La production d'énergie est une grosse activité dont il vaut mieux faciliter l'accès, en la plaçant au moyeu.
  - B : La production d'électricité est une grosse activité dont il vaut mieux faciliter l'accès.
- lot-127, `fs-1798790` — statut : A `envisage`, B `affirme`
  - A : Les neutrons de fusion sont thermalisés et leur énergie est transférée à un caloporteur.
  - B : Avec la réaction D-D, les neutrons sont thermalisés, leur énergie est transférée à un caloporteur à haute température qui est ionisé et injecté dans la tuyère MHD, en cycle fermé.
- lot-127, `fs-1798790` — statut : A `envisage`, B `affirme`
  - A : Le caloporteur qui reçoit l'énergie des neutrons est à une température d'environ 1800 K.
  - B : Le caloporteur est porté à une température d'environ 1800 K.
- lot-127, `fs-1798790` — unite : A `rendement`, B `(vide)` ; statut : A `envisage`, B `affirme`
  - A : Le rendement de la filière à neutrons et caloporteur est de l'ordre de 0,5 à 0,6.
  - B : Avec la réaction D-D, le rendement de la filière à neutrons et caloporteur est de l'ordre de 0,5 à 0,6.
- lot-127, `fs-1798790` — statut : A `envisage`, B `affirme`
  - A : Pour les particules chargées (alpha), aucun échangeur thermique ni étage d'ionisation n'est nécessaire : le flux passe directement par la conversion MHD.
  - B : Pour des particules chargées (alpha), le flux de particules passe directement par la conversion MHD, sans échangeur thermique ni étage d'ionisation.
- lot-127, `fs-1798790` — unite : A `rendement`, B `(vide)` ; statut : A `envisage`, B `affirme`
  - A : Le rendement théorique de la conversion MHD des particules chargées est supérieur à 0,7.
  - B : Le rendement théorique de la conversion MHD directe des particules chargées est supérieur à 0,7.
- lot-127, `fs-1798790` — unite : A `rendement`, B `(vide)` ; precision : A `arrondie`, B `ordre_de_grandeur`
  - A : Le rendement global retenu par prudence, conversion électricité-lumière par les diodes comprise, est de 0,6.
  - B : Pour être conservatif, le rendement global, conversion électricité-lumière par les diodes comprise, est pris égal à 0,6.
- lot-127, `fs-1798790` — theme : A `eclairage`, B `energie_thermique`
  - A : L'éclairage de l'intérieur de l'Arche demande environ 125 GW lumineux.
  - B : L'éclairage de l'intérieur de l'arche demande environ 125 GW lumineux.
- lot-127, `fs-1798790` — theme : A `carburant`, B `energie_thermique` ; unite : A `g/s`, B `g par seconde`
  - A : L'éclairage de l'Arche consomme environ 0,4 g de deutérium par seconde.
  - B : L'éclairage consomme environ 0,4 g de deutérium par seconde, soit 20 t par an.
- lot-127, `fs-1798790` — element : A `interparoi`, B `evacuation_chaleur`
  - A : L'eau de condensation est mise en ébullition à 20 °C.
  - B : L'eau de condensation est portée à ébullition à 20 °C.
- lot-127, `fs-1798790` — element : A `interparoi`, B `evacuation_chaleur`
  - A : L'ébullition de l'eau de condensation a lieu sous un vide partiel de 0,02 bar.
  - B : L'ébullition de l'eau de condensation se fait sous un vide partiel de 0,02 bar.
- lot-127, `fs-1798790` — type : A `relation`, B `fonctionnement` ; element : A `toron`, B `interparoi`
  - A : L'espace interparois est refroidi par conduction-convection au contact des torons.
  - B : L'espace interparois est refroidi par conduction-convection au contact des torons.
- lot-127, `fs-1798790` — theme : A `systemes_internes`, B `energie_thermique`
  - A : La charge ionique de l'eau des torons permet un pompage MHD par induction à travers les parois.
  - B : La charge légère de l'eau des torons permet son pompage MHD par induction à travers les parois.
- lot-127, `fs-1798790` — type : A `fonctionnement`, B `fonction` ; theme : A `systemes_internes`, B `energie_thermique`
  - A : Le pompage MHD dans la partie haute compense seulement les pertes de charge.
  - B : Le pompage MHD dans la partie haute compense simplement les pertes de charge.
- lot-127, `fs-1798790` — element : A `interparoi`, B `atmosphere`
  - A : L'eau perdue par ébullition retombe en précipitations dans l'Arche, complétant le système climatique.
  - B : L'eau perdue par ébullition retombe en précipitations dans l'arche, complétant le système climatique.
- lot-127, `fs-1798790` — element : A `ocean`, B `evacuation_chaleur` ; theme : A `ecosysteme_climat`, B `energie_thermique`
  - A : L'eau des précipitations issues du circuit d'énergie ne se mélange pas avec l'eau océanique.
  - B : L'eau des précipitations issue du circuit de refroidissement ne se mélange pas avec l'eau océanique.
- lot-127, `fs-1798790` — element : A `centrale_fusion`, B `evacuation_chaleur` ; theme : A `ecosysteme_climat`, B `energie_thermique`
  - A : La séparation entre l'eau du cycle de refroidissement et l'eau océanique est la partie du cycle qui n'est pas encore au point.
  - B : La séparation entre l'eau des précipitations et l'eau océanique est la partie pas très au point du cycle.
- lot-127, `fs-1798790` — type : A `fonctionnement`, B `grandeur` ; element : A `centrale_fusion`, B `evacuation_chaleur` ; theme : A `systemes_internes`, B `energie_thermique` ; valeur : A `null`, B `250` ; unite : A `(vide)`, B `bars` ; precision : A `(vide)`, B `exacte`
  - A : L'eau est réinjectée à haute pression en bas du cycle pour fermer le cycle de la matière.
  - B : L'eau est réinjectée à une pression de 250 bars en bas du cycle pour fermer le cycle de la matière.
- lot-127, `fs-1798790` — type : A `justification`, B `exigence` ; theme : A `geometrie_dimensions`, B `mission_trajectoire`
  - A : Le dimensionnement de l'Arche n'est pas arbitraire : il est contraint par la recherche d'un minimum énergétique au sens large.
  - B : Le dimensionnement de l'arche n'est pas arbitraire : il est contraint par la recherche d'un minimum énergétique, au sens large.
- lot-127, `fs-1798790` — type : A `justification`, B `exigence` ; theme : A `geometrie_dimensions`, B `mission_trajectoire`
  - A : Le concept d'Arche doit être cohérent, ses différentes parties devant être à l'échelle.
  - B : Le concept d'Arche doit être cohérent : il ne peut être rond et carré à la fois, et ses différentes parties doivent être à l'échelle.
- lot-127, `fs-1798790` — type : A `justification`, B `exigence` ; element : A `corolle`, B `moteur`
  - A : L'Arche doit utiliser une propulsion par éjection de matière, une propulsion warp drive n'étant pas réaliste.
  - B : L'arche doit être propulsée par éjection de matière.
- lot-127, `fs-1802216` — type : A `justification`, B `exigence`
  - A : La surface de l'Arche doit recevoir ce qu'il faut pour la photosynthèse tout en étant chauffée le moins possible.
  - B : On veut que la surface reçoive tout ce qu'il faut pour la photosynthèse en chauffant le moins possible.
- lot-127, `fs-1802216` — type : A `relation`, B `fonctionnement`
  - A : Toute la chaleur injectée dans l'Arche doit finalement être évacuée dans l'espace par l'épiderme.
  - B : Toute calorie injectée dans l'arche doit à la fin être évacuée dans l'espace par l'épiderme.
- lot-127, `fs-1802216` — theme : A `energie_thermique`, B `eclairage`
  - A : Déverser l'énergie lumineuse dans le seul spectre visible suffit largement à chauffer l'intérieur de l'Arche.
  - B : La seule énergie lumineuse déversée dans le spectre visible suffit largement à chauffer l'intérieur de l'arche.
- lot-127, `fs-1802216` — theme : A `energie_thermique`, B `paroi_structure`
  - A : L'intérieur de l'Arche est un cocon séparé de l'espace par une muraille de bois.
  - B : L'intérieur de l'arche est un cocon séparé de l'espace par une muraille de bois.
- lot-127, `fs-1802216` — type : A `justification`, B `fonctionnement` ; element : A `paroi`, B `evacuation_chaleur`
  - A : La difficulté thermique de l'Arche n'est pas de la chauffer mais de la refroidir.
  - B : La difficulté thermique de l'arche est de refroidir, et non de chauffer.
- lot-127, `fs-1802216` — statut : A `envisage`, B `affirme`
  - A : L'intérêt des diodes est que leur émission n'est pas thermique, ce qui permettrait peut-être d'être spectralement sélectif à l'émission.
  - B : L'intérêt des diodes est que leur émission n'est pas thermique, de sorte qu'il y a peut-être moyen d'être spectralement sélectif à l'émission.
- lot-127, `fs-1802216` — type : A `description`, B `fonctionnement`
  - A : La surface d'émission du manchon solaire peut rester froide.
  - B : La surface d'émission du manchon solaire peut rester froide et ne demander qu'un circuit de refroidissement modeste.
- lot-127, `fs-1802216` — unite : A `rendement`, B `(vide)`
  - A : Le rendement de la conversion électricité-lumière du manchon solaire est supérieur à 0,90.
  - B : La conversion électricité-lumière du manchon solaire a un rendement supérieur à 0,90.
- lot-127, `fs-1802234` — precision : A `arrondie`, B `exacte`
  - A : La masse d'eau et d'air que l'Arche doit emporter est de 20 Gt.
  - B : L'air et l'eau que l'arche emporte représentent 20 Gt.
- lot-127, `fs-1802234` — type : A `description`, B `grandeur` ; valeur : A `null`, B `0.5` ; precision : A `(vide)`, B `arrondie`
  - A : Sur les 20 Gt d'eau et d'air de l'Arche, la moitié est de l'eau.
  - B : L'eau représente la moitié des 20 Gt d'air et d'eau de l'arche.
- lot-127, `fs-1802234` — element : A `corps`, B `atmosphere`
  - A : L'atmosphère de l'Arche représente à peu près 600 Mt.
  - B : L'atmosphère de l'arche représente à peu près 600 Mt.
- lot-127, `fs-1802234` — theme : A `construction_croissance`, B `energie_thermique`
  - A : La production du diazote à partir de l'ammoniac demande une énergie de 92,2 kJ/mole.
  - B : La production du diazote à partir de l'ammoniac demande une énergie de 92,2 kJ par mole.
- lot-127, `fs-1802234` — element : A `corps`, B `ecosysteme`
  - A : L'oxygène de l'atmosphère de l'Arche sera produit par photosynthèse, c'est-à-dire par photolyse de l'eau.
  - B : L'oxygène de l'arche sera produit par photosynthèse, c'est-à-dire par photolyse de l'eau.
- lot-127, `fs-1802574` — element : A `ocean`, B `evacuation_chaleur`
  - A : De la chaleur est pompée dans l'océan par des échangeurs et communiquée au liquide qui circule dans les torons.
  - B : De la chaleur est pompée dans l'océan à l'aide d'échangeurs pour être communiquée au liquide qui circule dans les torons de l'arche.
- lot-127, `fs-1802574` — element : A `sol`, B `evacuation_chaleur`
  - A : La chaleur est apportée au niveau du sol de l'Arche et retirée à ce même niveau.
  - B : La chaleur serait communiquée au niveau du sol et retirée également à ce niveau.
- lot-127, `fs-1802574` — element : A `corps`, B `atmosphere` ; statut : A `envisage`, B `affirme`
  - A : Les échanges d'air et de chaleur entre basse et haute altitude dans l'Arche peuvent en principe être fortement limités.
  - B : On peut en principe fortement limiter les échanges entre basse et haute altitude dans l'arche.
- lot-127, `fs-1802574` — element : A `paroi_radiale`, B `atmosphere` ; theme : A `ecosysteme_climat`, B `energie_thermique`
  - A : En haute altitude, l'atmosphère de l'Arche est refroidie lentement au contact des parois latérales.
  - B : À haute altitude, l'atmosphère serait refroidie lentement par le contact avec les parois latérales.
- lot-127, `fs-1802574` — theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : Les parois latérales de l'Arche ne forment pas des murs droits : elles retombent comme un « drap mouillé » depuis le moyeu vers le sol.
  - B : Les parois latérales ne forment pas des murs droits mais retombent comme un « drap mouillé » depuis le moyeu vers le sol.
- lot-127, `fs-1802574` — theme : A `geometrie_dimensions`, B `paroi_structure`
  - A : Les parois latérales de l'Arche forment un toit au-dessus d'une partie du sol.
  - B : Les parois latérales forment un toit au-dessus d'une partie du sol.
- lot-127, `fs-1802574` — type : A `fonctionnement`, B `description` ; element : A `paroi_radiale`, B `atmosphere`
  - A : Des nuages pourraient se former près des parois latérales en haute altitude.
  - B : Des nuages pourraient peut-être se former en haute altitude, près des parois latérales.
- lot-127, `fs-1802574` — element : A `corps`, B `atmosphere` ; statut : A `envisage`, B `affirme`
  - A : Aux échanges avec les parois près, le profil de température de l'air de l'Arche suit une transformation adiabatique, comme sur Terre.
  - B : Aux échanges avec les parois près, le profil de température de l'atmosphère de l'arche suit une transformation adiabatique (ou pseudo-adiabatique en tenant compte de l'humidité).
- lot-127, `fs-1802586` — type : A `description`, B `fonctionnement`
  - A : La surface d'émission du manchon solaire ne nécessite qu'un refroidissement modeste.
  - B : La surface d'émission du manchon solaire peut rester froide et ne nécessiter qu'un refroidissement modeste.
- lot-127, `fs-1802586` — unite : A `rendement`, B `(vide)`
  - A : Le rendement de la conversion électricité-lumière du manchon solaire est supérieur à 0,90.
  - B : La conversion électricité-lumière du manchon solaire a un rendement supérieur à 0,90.
- lot-127, `fs-1944944` — element : A `source_lumineuse`, B `centrale_fusion` ; theme : A `eclairage`, B `energie_thermique` ; visuel : A `true`, B `false`
  - A : La puissance produite au moyeu est transmise à un anneau solaire intérieur.
  - B : La puissance produite au moyeu est transmise à l'anneau solaire intérieur.
- lot-127, `fs-1944944` (passe 2) — theme : A `geometrie_dimensions`, B `eclairage`
  - A : L'anneau solaire intérieur mesure 1200 m de long.
  - B : L'anneau solaire intérieur a une longueur de 1200 m.
- lot-127, `fs-1944944` — theme : A `geometrie_dimensions`, B `eclairage`
  - A : L'anneau solaire intérieur a un diamètre de 900 m.
  - B : L'anneau solaire intérieur a un diamètre de 900 m.
- lot-127, `fs-1944944` (passe 2) — precision : A `arrondie`, B `exacte`
  - A : Vu du sol, le rectangle du soleil de l'Arche a une longueur angulaire de 14°.
  - B : Vu du sol, le rectangle lumineux mesure 14° de long.
- lot-127, `fs-1944944` — precision : A `arrondie`, B `exacte`
  - A : Vu du sol, le rectangle du soleil de l'Arche a une largeur angulaire de 11°.
  - B : Vu du sol, le rectangle lumineux mesure 11° de large.
- lot-127, `fs-1944944` — unite : A `fois`, B `(vide)` ; precision : A `arrondie`, B `exacte`
  - A : Le soleil de l'Arche occupe dans le champ du regard une étendue 180 fois plus grande que celle du Soleil.
  - B : Le rectangle lumineux est 180 fois plus étendu que le Soleil dans le champ du regard.
- lot-127, `fs-1944944` — type : A `description`, B `fonctionnement` ; theme : A `eclairage`, B `energie_thermique`
  - A : Le soleil de l'Arche transmet la même puissance lumineuse que le Soleil, répartie sur une étendue 180 fois plus grande.
  - B : Le rectangle lumineux transmet la même puissance lumineuse que le Soleil, sur une étendue apparente plus grande.
- lot-127, `fs-1944944` — visuel : A `true`, B `false`
  - A : On peut regarder de face le soleil de l'Arche sans que ce soit blessant pour les yeux.
  - B : On peut regarder la source lumineuse de face sans que ce soit blessant pour les yeux.
- lot-127, `fs-1944944` — precision : A `arrondie`, B `exacte`
  - A : La source lumineuse de l'Arche occupe 165 degrés carrés dans le ciel.
  - B : La source lumineuse couvre 165 degrés carrés dans le ciel.
- lot-127, `fs-1945126` — element : A `source_lumineuse`, B `centrale_fusion` ; theme : A `carburant`, B `energie_thermique` ; precision : A `arrondie`, B `exacte`
  - A : L'éclairage intérieur de l'Arche demande 30 t par an.
  - B : L'éclairage intérieur de l'arche n'exige pas des quantités faramineuses : 30 t par an.

## Faits présents d'un seul côté (90)

Oublis possibles d'un côté, ou fait cité ailleurs que son pendant.

### lot-001, `t7640805`

- **A seul** (fonction, `arche`, texte) : Des arches sont destinées à se propager dans la Galaxie et à y répandre la vie et l'humanité.
  - citation : « Propager des arches dans la Galaxie, c'est faire de la Vie, et de l'humanité en son sein, une phénomène cosmique »
- **A seul** (fonctionnement, `arche`, texte) : L'essaimage des arches repose sur la réplication : une structure capable d'en produire une seconde lance un processus qui ne s'éteint plus de lui-même.
  - citation : « Une fois qu'une structure réussit à faire 1 = 1+1 le phénomène réplicatif est lancé »
- **A seul** (description, `arche`, texte) : L'Arche est comparée à la première cellule vivante dans l'océan archéen, point de départ d'une propagation.
  - citation : « L'Arche serait comme la première cellule vivante dans l'océan archéen... »
- **A seul** (justification, `arche`, texte) : La longévité limitée de l'être humain impose un point de basculement entre deux stratégies de vaisseau, selon la durée de l'entreprise.
  - citation : « On se retrouve devant un point de basculement a cause évidemment de la longévité limitée de l'être humain. »
- **A seul** (description, `nouveau:petit vaisseau`, texte) : Si le voyage et l'installation sur une planète extrasolaire tenaient dans une fraction de vie humaine, un « petit » vaisseau, gros par rapport aux engins actuels, serait envisageable.
  - citation : « on pourrait envisager un "petit" vaisseau (gros par rapport à ce qu'on sait faire actuellement »
- **B seul** (description, `sonde`, texte) : Des sondes de quelques microns, actionnées par des nanomachines et fabriquées à moindre coût en grandes séries, pourraient être envoyées par milliards vers les cibles d'intérêt.
  - citation : « Des sondes de quelques microns, actionnées par des nanomachines, pouvant être fabriquée à moindre coût en grandes séries par le même type de technologie dont on se sert pour graver des microprocesseurs, pourraient être envoyées par milliards vers les cibles d’intérêt. »
- **B seul** (fonctionnement, `sonde`, texte) : Pour propulser les nanosondes à des vitesses relativistes, on pourrait s'inspirer du mécanisme d'accélération des rayons cosmiques dans l'enveloppe des supernovae (mécanisme de Fermi).
  - citation : « Pour les propulser ces sondes à des vitesses relativistes on pourrait par exemple s'inspirer du mécanisme d'accélération des rayons cosmiques dans l'enveloppe des supernovae (mécanisme de Fermi). »
- **B seul** (justification, `sonde`, texte) : À moyens égaux, la curiosité scientifique serait mieux satisfaite par une armada de sondes que par une unique mission habitée.
  - citation : « A moyens égaux, la curiosité scientifique sera mieux satisfaite par une armada de sondes que par une unique mission habitée. »

### lot-002, `t7640805`

- **A seul** (justification, `trajet`, texte) : La masse de carburant de l'arche est calculée avec l'équation de Tsiolkovski, M0 = M.exp(v/ve).
  - citation : « On se base sur l'équation fondamentale de Tsiolkovski »
- **A seul** (nom, `arche`, texte) : La masse « sèche » de l'arche désigne la masse sans carburant : structure et moteurs.
  - citation : « M : masse "sèche" (sans carburant : structure et moteurs) »
- **A seul** (grandeur, `arche`, texte) : La masse de départ de 100 Gt équivaut, selon l'auteur, à une sphère de densité 1 de 1,8 km de rayon.
  - citation : « 100 Gt c'est l'équivalent de la masse d'un sphère de densité unité de 1,8 km de rayon »
- **A seul** (hypothese_calcul, `variantes\_propulsion`, texte) : La poussée radiative sur la voile est prise à 6,7 N par GW.
  - citation : « La poussée radiative est de 6,7N/GW »
- **A seul** (justification, `arche`, texte) : Une structure de l'arche entièrement faite de métaux (Fe, Al, Mg...), hors carburant, est jugée inenvisageable.
  - citation : « concevoir une telle structure entièrement faite de métaux (Fe, Al, Mg...) est inenvisageable »
- **A seul** (hypothese_calcul, `sinus\_thermohalin`, texte) : La puissance à dissiper par rayonnement est de 130 GW.
  - citation : « avec P puissance dissipée 130 GW »
- **A seul** (nom, `arche`, image) : La planche de l'auteur désigne le vaisseau sous le nom d'« Arche interstellaire ».
  - citation : « Planche légendée « Arche interstellaire » en deux panneaux »
- **A seul** (description, `arche`, image) : L'arche est un ensemble de révolution autour d'un axe.
  - citation : « Ensemble de révolution autour d'un axe horizontal. »
- **A seul** (grandeur, `arche`, image) : La barre d'échelle de la vue en coupe de l'arche représente 1 km.
  - citation : « barre d'échelle de la vue en coupe : 1 km »
- **A seul** (grandeur, `arche`, image) : La barre d'échelle de la vue cavalière de l'arche représente 1 km.
  - citation : « barre d'échelle de la vue cavalière : 1 km »
- **A seul** (description, `corps`, image) : De profil, le corps habitable en diabolo tient dans un cylindre aussi long que large.
  - citation : « de profil il tient dans un cylindre aussi long que large »
- **A seul** (description, `corps`, image) : La section du corps habitable forme deux lobes reliés seulement par le moyeu.
  - citation : « la section forme deux lobes (haut et bas) reliés seulement par le moyeu »
- **A seul** (description, `paroi`, image) : Sur le schéma, la paroi tournante est figurée en orange.
  - citation : « trait orange épais (partie en rotation) »
- **A seul** (description, `paroi\_radiale`, image) : Les deux bouts du corps sont des fonds en entonnoir qui rentrent jusqu'au moyeu central.
  - citation : « ses deux bouts sont des fonds en entonnoir qui rentrent jusqu'au moyeu central »
- **A seul** (description, `ocean`, image) : Sur le schéma, l'océan est figuré par un trait turquoise.
  - citation : « trait turquoise fin »
- **A seul** (description, `corps`, image) : Sur le schéma, l'atmosphère est bleu clair et se dégrade vers le blanc en allant vers l'axe.
  - citation : « bleu clair dégradé vers le blanc en allant vers l'axe »
- **A seul** (description, `moyeu`, image) : Sur la vue en coupe, le moyeu est dessiné en filaire gris.
  - citation : « diamètre environ un dixième ; aspect : filaire gris »
- **A seul** (description, `palier`, image) : Sur le schéma, les paliers sont de petits blocs gris foncé.
  - citation : « contour : petits blocs sombres »
- **A seul** (description, `bouclier\_carburant`, image) : Sur le schéma, les anneaux de carburant sont pleins, en violet pâle.
  - citation : « aspect : violet pâle, plein »
- **A seul** (description, `cables`, image) : Sur le schéma, les haubans des anneaux de carburant sont des traits gris fins en pointillés.
  - citation : « traits pointillés obliques »
- **A seul** (fonctionnement, `corolle`, image) : La corolle éjecte le plasma vers l'arrière, autour d'un centre vide.
  - citation : « éjecte le plasma vers l'arrière, autour de rien au centre »
- **A seul** (grandeur, `corolle`, image) : La corolle fait environ deux fois le diamètre du diabolo.
  - citation : « environ deux fois le diamètre du diabolo »
- **A seul** (description, `petale`, image) : Sur la vue cavalière, les panneaux de la corolle sont violets, tramés, translucides, à contours gris.
  - citation : « panneaux violets tramés, translucides ; contours gris »
- **A seul** (description, `bouclier\_carburant`, image) : L'anneau de carburant arrière, entre la corolle et la face arrière du diabolo, est un anneau plat découpé, avec un bord intérieur en arc et des arêtes brisées.
  - citation : « anneau plat découpé, avec bord intérieur en arc et arêtes brisées »
- **A seul** (description, `bouclier\_carburant`, image) : Sur la vue cavalière, l'anneau de carburant arrière est violet translucide.
  - citation : « aspect : violet translucide »
- **A seul** (description, `bouclier\_carburant`, image) : Le diamètre de l'anneau de carburant arrière est proche de celui du diabolo.
  - citation : « diamètre proche de celui du diabolo »
- **A seul** (description, `paroi\_radiale`, image) : Sur la vue cavalière, le fond arrière du diabolo est plein, en dégradé d'orange à brun.
  - citation : « orange à brun, dégradé, plein »
- **A seul** (description, `bouclier\_carburant`, image) : L'anneau de carburant avant est un anneau mince violet situé à l'extrémité avant.
  - citation : « anneau carburant avant ; contour : anneau mince »
- **A seul** (description, `moyeu`, image) : Sur la vue cavalière, le moyeu est un petit cylindre gris sur l'axe.
  - citation : « petit cylindre gris sur l'axe »
- **A seul** (description, `corps`, image) : Une flèche courbe rouge au-dessus du corps indique son sens de rotation.
  - citation : « sens de rotation ; contour : flèche courbe »
- **A seul** (description, `variantes\_propulsion`, image) : La voile solaire est un immense objet de révolution centré sur l'axe de l'arche.
  - citation : « la voile est un immense objet de révolution centré sur l'axe de l'arche »
- **A seul** (grandeur, `variantes\_propulsion`, image) : La barre d'échelle du schéma de l'arche à voile représente 20 km.
  - citation : « barre d'échelle : 20 km »
- **A seul** (description, `variantes\_propulsion`, image) : La voile solaire est blanche et pleine, en dégradé gris, avec des joints fins gris.
  - citation : « blanche, pleine, dégradé gris ; joints fins gris »
- **A seul** (description, `variantes\_propulsion`, image) : Le centre de la voile présente un trou central puis sept fentes emboîtées à travers lesquelles on voit le ciel.
  - citation : « trou central elliptique puis sept croissants noirs emboîtés (le ciel vu à travers) »
- **A seul** (description, `variantes\_propulsion`, image) : Les fentes entre anneaux de la voile sont de plus en plus minces vers l'extérieur.
  - citation : « de plus en plus minces vers l'extérieur ; les anneaux extérieurs sont jointifs »
- **A seul** (description, `variantes\_propulsion`, image) : Les anneaux de la voile sont à des profondeurs différentes : sa surface n'est pas plane.
  - citation : « indique des anneaux à des profondeurs différentes (surface non plane) vus obliquement »
- **A seul** (description, `corolle`, image) : Sur le schéma de la voile, la corolle vue de face est un disque à environ douze secteurs avec un centre orange.
  - citation : « petit disque à rayons (environ douze secteurs) avec un centre orange »
- **A seul** (description, `corolle`, image) : Sur le schéma de la voile, la corolle est violet pâle et gris, à centre orange.
  - citation : « violet pâle et gris, centre orange »
- **A seul** (description, `corps`, image) : Sur le schéma de la voile, le corps de l'arche est un court cylindre dépassant de la corolle vers la voile, fermé par un liseré clair.
  - citation : « court cylindre dépassant de la corolle vers la voile, fermé par un liseré clair »
- **A seul** (description, `corps`, image) : Sur le schéma de la voile, le diamètre du corps est un peu plus petit que celui de la corolle.
  - citation : « diamètre un peu plus petit que celui de la corolle »
- **A seul** (description, `corps`, image) : Sur le schéma de la voile, le corps de l'arche est brun doré.
  - citation : « aspect : brun doré »
- **B seul** (description, `variantes\_propulsion`, texte) : La voile solaire pourrait être faite de structures aluminisées.
  - citation : « On peut imaginer des structures aluminisées »

### lot-073, `t42071033`

- **A seul** (fonctionnement, `sinus\_thermohalin`, texte) : Dans l'idée de départ, la chaleur de l'arche devait être évacuée de manière totalement naturelle par une circulation thermohaline.
  - citation : « Au départ l'idée était d'organiser l'évacuation de chaleur de manière totalement naturelle par une circulation thermohaline »
- **A seul** (description, `plateforme`, image) : Le sol du continent est une bande mince, jaune, au dessus presque horizontal et au dessous épousant le haut des ballasts.
  - citation : « bande irrégulière à bord supérieur presque horizontal et bord inférieur épousant le haut des ballasts »
- **A seul** (relation, `plateforme`, image) : Le sol du continent repose sur les ballasts d'air.
  - citation : « position : en haut, sur les ballasts d'air »
- **A seul** (description, `ballast`, image) : Les ballasts d'air sont dessinés en blanc très pâle avec un fin contour noir.
  - citation : « aspect : blanc très pâle, contour noir fin »
- **A seul** (relation, `ballast`, image) : La partie basse des ballasts d'air baigne dans l'eau de l'océan.
  - citation : « partie basse baignée par le bleu de l'eau »
- **A seul** (description, `ocean`, image) : L'océan est dessiné avec un fond ondulé et un dégradé allant du bleu clair en haut au bleu foncé en bas.
  - citation : « nappe d'eau à surface plane horizontale et fond ondulé »
- **A seul** (description, `toron`, image) : En section, les torons apparaissent comme des disques à cercles concentriques dorés et turquoise sur fond blanc.
  - citation : « aspect : cercles dorés et turquoise sur fond blanc »
- **A seul** (fonctionnement, `epiderme`, image) : L'épiderme évacue la chaleur vers l'espace par rayonnement infrarouge.
  - citation : « RAYONNEMENT IR λ=10 µm »
- **A seul** (fonctionnement, `sinus\_thermohalin`, image) : Après avoir cédé sa chaleur, l'eau remonte désalinisée des sinus thermohalins vers l'océan.
  - citation : « retour de l'eau après désalinisation »
- **A seul** (description, `paroi`, image) : Le motif de la coque (ballasts, torons, festons de l'épiderme) est périodique.
  - citation : « Le motif (ballasts, torons, festons) est périodique. »
- **A seul** (description, `arche`, image) : L'arche est un vaisseau de révolution autour de son axe.
  - citation : « Profil en coupe d'un vaisseau de révolution autour d'un axe horizontal. »
- **A seul** (description, `corps`, image) : En coupe, chaque moitié du corps de l'arche a une forme de diabolo couché.
  - citation : « en coupe, chaque moitié (haut et bas) a une forme de diabolo couché »
- **A seul** (description, `corps`, image) : Le corps de l'arche est symétrique par rapport à son axe et entre l'avant et l'arrière.
  - citation : « Corps symétrique haut/bas et avant/arrière. »
- **A seul** (description, `paroi\_perimetrique`, image) : La paroi extérieure du corps est droite, à distance constante R de l'axe sur la longueur L.
  - citation : « deux droites horizontales de longueur L, en haut et en bas »
- **A seul** (description, `corps`, image) : Le corps de l'arche est à peu près aussi long que large.
  - citation : « longueur L à peu près égale au diamètre 2R (corps aussi long que large) »
- **A seul** (relation, `paroi\_radiale`, image) : Les fonds rentrants rejoignent les extrémités du moyeu.
  - citation : « ils rejoignent les extrémités du moyeu »
- **A seul** (description, `paroi\_radiale`, image) : Chaque fond rentrant s'enfonce d'environ trois dixièmes de la longueur du corps.
  - citation : « chaque fond rentre d'environ trois dixièmes de la longueur L »
- **A seul** (description, `bouclier\_eau`, image) : Le bouclier d'eau s'étend de près de l'axe jusqu'au bord du corps, sur une hauteur égale au rayon du corps.
  - citation : « hauteur égale au rayon du corps »
- **A seul** (description, `bouclier\_eau`, image) : Le rebord du bouclier d'eau mesure environ un tiers de la longueur de la corolle.
  - citation : « proportion : environ un tiers de la longueur de la corolle »
- **A seul** (description, `bouclier\_carburant`, image) : Le bouclier carburant, à l'avant, occupe la cavité du fond avant puis se prolonge loin devant le corps.
  - citation : « le bouclier carburant occupe la cavité du fond avant puis se prolonge loin en avant »
- **A seul** (description, `bouclier\_carburant`, image) : Le bouclier carburant est représenté en bleu-vert pâle translucide.
  - citation : « aplat bleu-vert pâle translucide, sans contour »
- **A seul** (description, `petale`, image) : Le pétale moteur est représenté en rose pâle avec des hexagones gris.
  - citation : « aspect : rose pâle à hexagones gris »
- **B seul** (description, `paroi`, image) : Sur le schéma ancien, les couches se succèdent de l'intérieur vers l'espace : sol des continents, ballasts d'air, océan, fine couche, paroi en torons, sinus thermohalins et épiderme.
  - citation : « reliefs verts et sol jaune des continents, posés sur une rangée de cellules creuses remplies d'air (ballasts) dont la base trempe dans l'océan »
- **B seul** (grandeur, `paroi`, image) : Sur le schéma ancien, la paroi a une densité de 0,8.
  - citation : « densité de la paroi : 0,8 »
- **B seul** (description, `arche`, image) : Sur le schéma, on trouve le long de l'axe, de l'arrière vers l'avant, la corolle moteur, le bouclier d'eau, le corps avec son moyeu et le bouclier carburant.
  - citation : « À l'arrière (gauche), la corolle de 12 pétales trapézoïdaux s'ouvre à 30° depuis le bord du corps »

### lot-127, `fs-1798321`

- **A seul** (fonctionnement, `corps`, texte) : La gravité en un point de l'Arche est le produit du carré de la vitesse angulaire par la distance à l'axe, soit g(z) = ω²(R−z) à l'altitude z au-dessus du plancher.
  - citation : « s'exprime comme le produit du carré de la vitesse angulaire par le rayon. Comme z part du plancher, on a : »
- **B seul** (question_ouverte, `atmosphere`, texte) : Le calcul de la variation de la pression atmosphérique avec l'altitude dans l'arche reste à valider.
  - citation : « c'est également un calcul que j'aimerais valider »

### lot-127, `fs-1798374`

- **A seul** (fonctionnement, `corps`, texte) : Les mouvements de l'air dans l'Arche subissent l'accélération de Coriolis et la force centrifuge.
  - citation : « Il manque bien sûr la force centrifuge. »

### lot-127, `fs-1798415`

- **A seul** (fonction, `source\_lumineuse`, texte) : Un spectre uniquement optique limiterait l'émission infrarouge dans la fenêtre d'absorption des gaz à effet de serre de l'atmosphère de l'Arche.
  - citation : « limiter l'émission IR situé dans la fenêtre d'absorption des GES atmosphériques. »

### lot-127, `fs-1798428`

- **B seul** (exigence, `compartiment\_climatique`, texte) : La présence de plusieurs zones climatiques est un aspect assez fondamental du projet d'arche.
  - citation : « C'est un aspect assez fondamental du projet de mon point de vue. »

### lot-127, `fs-1798790`

- **A seul** (fonctionnement, `centrale\_fusion`, texte) : Le circuit de production d'énergie de l'Arche utilise l'eau de condensation pour alimenter un système de précipitation.
  - citation : « avec utilisation de l'eau de condensation pour alimenter un système de précipitation. »
- **A seul** (fonctionnement, `centrale\_fusion`, texte) : Dans la conversion MHD, le flux de particules ou de caloporteur ionisé traverse un champ magnétique perpendiculaire, les électrodes étant perpendiculaires au flux et au champ.
  - citation : « on fait passer le flux (particules/caloporteur ionisé) dans un champ magnétique perpendiculaire, les électrodes étant disposées perpendiculaires à la fois au flux et au champ magnétique. »
- **A seul** (fonctionnement, `centrale\_fusion`, texte) : Le courant électrique de la conversion MHD est récupéré directement aux bobines.
  - citation : « On récupère le courant électrique directement aux bobines. »
- **A seul** (fonctionnement, `centrale\_fusion`, texte) : Avec la réaction D-D, l'énergie de fusion est emportée par des neutrons.
  - citation : « des neutrons (si on se base sur la réaction D-D). »
- **A seul** (grandeur, `centrale\_fusion`, texte) : La consommation de deutérium pour l'éclairage de l'Arche est de 20 t par an.
  - citation : « 0,4 g de Deutérium par seconde (20 t par an). »
- **A seul** (fonctionnement, `interparoi`, texte) : Dans l'Arche, l'eau de condensation suit un circuit complexe.
  - citation : « Eau de condensation suit un circuit complexe. »
- **B seul** (exigence, `arche`, texte) : Les conditions définissant l'arche doivent être réalistes, c'est-à-dire appuyées sur le réel, à commencer par les lois de la physique, et non sur l'imaginaire.
  - citation : « Ca veut dire : appuyé sur le Réel et non sur l'imaginaire. Le réel ce sont les lois de la Physique pour commencer. »
- **B seul** (justification, `variantes\_propulsion`, texte) : La propulsion warp drive est écartée parce qu'il n'est pas réaliste de se baser sur elle.
  - citation : « je pense qu'il n'est pas réaliste de se baser sur une propulsion warp drive »
- **B seul** (grandeur, `variantes\_propulsion`, texte) : Le warp drive nécessiterait, d'après un calcul théorique, une énergie d'une masse solaire d'énergie positive et une autre d'énergie négative.
  - citation : « l'énergie nécessaire a été calculée théoriquement et aboutie à une masse solaire d'énergie positive et une autre d'énergie négative »

### lot-127, `fs-1802216`

- **A seul** (description, `source\_lumineuse`, texte) : Le manchon solaire n'a besoin que d'un circuit de refroidissement modeste.
  - citation : « il n'y a besoin que d'un circuit de refroidissement modeste »

## Faits contenus dans un fait de l'autre côté (40)

Le fait voisin est le plus ressemblant de ceux dont la citation contient celle-ci ou, à défaut, y est contenue. Une citation plus large que celle du voisin peut porter une information que l'autre côté n'a pas : à regarder.

### lot-001, `t7640805`

- **A contenu** (fonction, `arche`, texte) : L'Arche doit permettre à une humanité de vivre dans l'espace en autonomie par rapport à la Terre.
  - citation : « faire vivre une humanité dans l'espace, en autonomie par rapport à la Terre »
  - citation contenue dans celle du fait voisin de B : L'Arche est l'artefact humain qui abriterait une humanité vivant dans l'espace en autonomie par rapport à la Terre.
  - citation du voisin : « faire vivre une humanité dans l'espace, en autonomie par rapport à la Terre et l'artefact humain qui abriterait cette humanité, l'Arche »
- **A contenu** (description, `arche`, texte) : La reproduction de la Terre dans l'Arche reste un principe directeur, car la Terre ne peut pas être totalement reproduite.
  - citation : « il s'agit d'un principe directeur, car on ne peut totalement reproduire la Terre »
  - citation contenue dans celle du fait voisin de B : Principe directeur : vivre dans l'espace doit être comme si on n'avait pas quitté la Terre, même si on ne peut pas la reproduire totalement.
  - citation du voisin : « il faut que vivre dans l'espace soit comme rien. Comme si on n'avait pas quitté la Terre. Bien entendu, il s'agit d'un principe directeur, car on ne peut totalement reproduire la Terre. »
- **A contenu** (description, `arche`, texte) : L'Arche doit abriter une communauté humaine, nécessaire à la vie de ses habitants.
  - citation : « l'homme a besoin d'un milieu naturel et d'une communauté humaine »
  - citation contenue dans celle du fait voisin de B : Pour vivre et pouvoir réellement quitter la Terre vers les étoiles, l'homme a besoin d'un milieu naturel et d'une communauté humaine.
  - citation du voisin : « Pour vivre, l'homme a besoin d'un milieu naturel et d'une communauté humaine. »
- **A contenu** (description, `arche`, texte) : Tout moyen de voyage exotique, comme la distorsion spatiale (warp drive), est écarté de la conception de l'Arche.
  - citation : « en repoussant tout moyen exotique (warp drive ou autre pour ceux qui connaissent) »
  - citation contenue dans celle du fait voisin de B : Le trajet est envisagé en prenant au sérieux la limite imposée par la vitesse de la lumière et en repoussant tout moyen exotique (warp drive ou autre).
  - citation du voisin : « prendre au sérieux la limitation imposée par c, la constante d'espace-temps, aka vitesse de la lumière, et d'envisager le trajet en repoussant tout moyen exotique (warp drive ou autre pour ceux qui connaissent) »
- **A contenu** (description, `nouveau:fusion thermonucléaire`, texte) : La fusion thermonucléaire civile fait partie des technologies sur lesquelles repose le trajet de l'Arche.
  - citation : « comme la fusion thermonucléaire civile »
  - citation contenue dans celle du fait voisin de B : Le trajet est envisagé uniquement avec des technologies éprouvées ou en passe de l'être, comme la fusion thermonucléaire civile.
  - citation du voisin : « uniquement avec des technologie éprouvées ou en passe de l'être, comme la fusion thermonucléaire civile »
- **A contenu** (description, `trajet`, texte) : L'auteur suppose que l'ensemble de l'entreprise, voyage et installation, nécessite plusieurs générations.
  - citation : « Si l'ensemble de l'entreprise nécessite plusieurs générations, comme je le suppose »
  - citation contenue dans celle du fait voisin de B : Si l'ensemble de l'entreprise nécessite plusieurs générations, comme l'auteur le suppose, on passe à une stratégie longue nécessitant un gros vaisseau, une Arche.
  - citation du voisin : « Si l'ensemble de l'entreprise nécessite plusieurs générations, comme je le suppose, on passe à une stratégie longue nécessitant un gros vaisseau, une Arche. »

### lot-002, `t7640805`

- **A contenu** (description, `sol`, texte) : La surface habitable est formée d'une couche d'eau océanique sur laquelle flottent des « plaques continentales ».
  - citation : « est formé d'une épaisseur d'eau océanique de 100 m de profondeur sur laquelle flottent des "plaques continentales" »
  - citation plus large que celle du fait voisin de B : L'océan de la surface habitable a une profondeur de 100 m.
  - citation du voisin : « une épaisseur d'eau océanique de 100 m de profondeur »
- **A contenu** (nom, `plateforme`, texte) : Les unités flottantes portant le sol sont appelées « plaques continentales ».
  - citation : « sur laquelle flottent des "plaques continentales" »
  - citation contenue dans celle du fait voisin de B : Des « plaques continentales », faites de sol et de roches reposant sur un ballast d'air, flottent sur l'eau océanique.
  - citation du voisin : « sur laquelle flottent des "plaques continentales" formées d'une 10aine de m de sol et de roches reposant sur un ballast d'air »
- **A contenu** (description, `sol\_naturel`, texte) : Le dessus des plaques continentales est formé de sol et de roches.
  - citation : « formées d'une 10aine de m de sol et de roches »
  - citation contenue dans celle du fait voisin de B : Les plaques continentales sont formées d'une dizaine de mètres de sol et de roches.
  - citation du voisin : « formées d'une 10aine de m de sol et de roches »
- **A contenu** (description, `corolle`, texte) : La propulsion de l'arche est thermo-nucléoélectrique.
  - citation : « La propulsion est thermo-nucléoélectrique »
  - citation contenue dans celle du fait voisin de B : La propulsion est thermo-nucléoélectrique : on confine des noyaux légers à très haute température et densité pour les faire fusionner et produire un plasma très chaud et de l'énergie électrique.
  - citation du voisin : « La propulsion est thermo-nucléoélectrique : on confine des noyau léger à très haute température et densité pour les faire fusionner et produire un plasma très chaud et de l'énergie électrique »
- **A contenu** (fonctionnement, `moteur`, texte) : La fusion des noyaux légers dans la propulsion produit un plasma très chaud et de l'énergie électrique.
  - citation : « pour les faire fusionner et produire un plasma très chaud et de l'énergie électrique »
  - citation contenue dans celle du fait voisin de B : La propulsion est thermo-nucléoélectrique : on confine des noyaux légers à très haute température et densité pour les faire fusionner et produire un plasma très chaud et de l'énergie électrique.
  - citation du voisin : « La propulsion est thermo-nucléoélectrique : on confine des noyau léger à très haute température et densité pour les faire fusionner et produire un plasma très chaud et de l'énergie électrique »
- **A contenu** (fonctionnement, `moteur`, texte) : Le lithium et le bore pourraient être utilisés comme carburant pendant la phase de décélération.
  - citation : « puis d'utiliser Li et B dans la phase décélératrice »
  - citation contenue dans celle du fait voisin de B : On peut imaginer utiliser l'« ice rocket » dans la première phase du vol, puis le lithium et le bore dans la phase décélératrice.
  - citation du voisin : « On peut imaginer utiliser ce systeme dans la première phase du vol puis d'utiliser Li et B dans la phase décélératrice »
- **A contenu** (hypothese_calcul, `paroi`, texte) : Le besoin énergétique de l'arche est calculé sur une surface de 3,8e8 m².
  - citation : « 350W/m² x 3,8e8 m² = 130 GW »
  - citation contenue dans celle du fait voisin de B : La puissance d'entretien à fournir sur le trajet est de 130 GW.
  - citation du voisin : « 350W/m² x 3,8e8 m² = 130 GW »
- **A contenu** (nom, `arche`, texte) : Le nom d'« Arche » est justifié par la volonté de reproduire la plus grande diversité d'écosystèmes.
  - citation : « (justifiant l’appellation d'Arche) »
  - citation contenue dans celle du fait voisin de B : La reproduction de la plus grande diversité d'écosystèmes justifie l'appellation d'Arche.
  - citation du voisin : « de manière à reproduire la plus grande diversité d'écosystème (justifiant l’appellation d'Arche) »
- **A contenu** (grandeur, `vol\_libre`, texte) : La vitesse de l'arche en vol libre est de 4000 km/s.
  - citation : « dévastateurs à 4000 km/s (en vol libre) »
  - citation contenue dans celle du fait voisin de B : Les anneaux de carburant protègent la structure contre des chocs improbables mais dévastateurs à 4000 km/s.
  - citation du voisin : « jouent un rôle protecteur de la structure contre des chocs improbables mais dévastateurs à 4000 km/s (en vol libre) »
- **A contenu** (justification, `cables`, texte) : Dans un élément triplé, la rupture imprévue d'un élément de la paire en charge est compensée par la présence de l'autre.
  - citation : « la rupture imprevue de l'un étant compensée par la présence de l'autre »
  - citation contenue dans celle du fait voisin de B : Le triplement des éléments en charge permet d'en retirer un pour examen ou remplacement en laissant une paire en charge, la rupture imprévue de l'un étant compensée par l'autre.
  - citation du voisin : « de manière à pouvoir retirer un élément pour examen ou remplacement en en laissant en charge une paire, la rupture imprevue de l'un étant compensée par la présence de l'autre »
- **A contenu** (description, `mat`, texte) : L'arche a une poutre de poupe et une poutre de proue, auxquelles les haubans de la corolle peuvent être attachés.
  - citation : « Le passage des haubans de la poutre de poupe à celle de proue »
  - citation contenue dans celle du fait voisin de B : Le passage des haubans de la poutre de poupe à celle de proue permet de basculer les panneaux de la corolle en position symétrique vers l'avant.
  - citation du voisin : « Le passage des haubans de la poutre de poupe à celle de proue permet ensuite de les basculer en position symétrique vers l'avant »
- **A contenu** (description, `ocean`, image) : L'océan est un peu plus court que le côté plat du corps.
  - citation : « un peu plus court que le côté plat »
  - citation contenue dans celle du fait voisin de B : Sur le schéma, l'océan longe la face intérieure des côtés plats, au plus loin de l'axe, et il est un peu plus court qu'eux.
  - citation du voisin : « contre la face intérieure des côtés plats, au plus loin de l'axe ; proportion : un peu plus court que le côté plat »
- **A contenu** (grandeur, `moyeu`, image) : Le diamètre du moyeu est d'environ un dixième de la dimension du diabolo.
  - citation : « diamètre environ un dixième »
  - citation contenue dans celle du fait voisin de B : Sur le schéma, la longueur du moyeu est d'environ un cinquième de celle du diabolo et son diamètre d'environ un dixième.
  - citation du voisin : « longueur environ un cinquième de celle du diabolo ; diamètre environ un dixième »
- **A contenu** (grandeur, `bouclier\_carburant`, image) : Le rayon intérieur des anneaux de carburant est d'environ 0,4 fois leur rayon extérieur.
  - citation : « rayon intérieur environ 0,4 fois le rayon extérieur »
  - citation contenue dans celle du fait voisin de B : Sur le schéma, le rayon extérieur des anneaux de carburant est à peu près égal à celui du diabolo et leur rayon intérieur vaut environ 0,4 fois le rayon extérieur.
  - citation du voisin : « rayon extérieur à peu près égal à celui du diabolo ; rayon intérieur environ 0,4 fois le rayon extérieur »
- **A contenu** (description, `cables`, image) : Les haubans de l'anneau de carburant avant convergent à la pointe de la poutre avant.
  - citation : « ceux de l'anneau avant convergent à la pointe de la poutre avant »
  - citation contenue dans celle du fait voisin de B : Sur le schéma, les haubans de l'anneau de carburant avant convergent à la pointe de la poutre avant, ceux de l'anneau arrière au raccord de la poutre arrière avec l'axe, près du palier arrière.
  - citation du voisin : « ceux de l'anneau avant convergent à la pointe de la poutre avant, ceux de l'anneau arrière au raccord de la poutre arrière avec l'axe, près du palier arrière »
- **A contenu** (grandeur, `corolle`, image) : Le grand bord de l'anneau moteur est environ deux fois plus grand que le petit.
  - citation : « grand bord environ deux fois plus grand que le petit »
  - citation contenue dans celle du fait voisin de B : Sur le schéma, le rayon du petit bord de l'anneau moteur est environ 1,2 fois celui du diabolo et le grand bord environ deux fois plus grand que le petit.
  - citation du voisin : « rayon du petit bord un peu plus grand (environ 1,2 fois) que celui du diabolo ; grand bord environ deux fois plus grand que le petit »

### lot-073, `t42071033`

- **A contenu** (fonctionnement, `sinus\_thermohalin`, texte) : La désalinisation par congélation envisagée s'accompagnait d'un pompage mécanique ou naturel des saumures.
  - citation : « (avec pompage mécanique ou naturel des saumures) »
  - citation contenue dans celle du fait voisin de B : Pour désaliniser, l'auteur a essayé d'imaginer des moyens de faire congeler l'eau pour que la glace remonte naturellement, avec un pompage mécanique ou naturel des saumures.
  - citation du voisin : « J'ai essayé d'imaginer toute sorte de truc pour que l'eau congèle, et que la glace remonte naturellement (avec pompage mécanique ou naturel des saumures) »
- **A contenu** (fonction, `nouveau:cône d'ombre`, texte) : Un cône d'ombre est aménagé vers l'avant pour éviter que le flux thermique de l'arrière ne surchauffe le corps de l'arche.
  - citation : « il faut donc aménager un cône d'ombre vers l'avant pour ne pas cramer le corps de l'arche »
  - citation contenue dans celle du fait voisin de B : Un cône d'ombre doit être aménagé vers l'avant pour ne pas brûler le corps de l'arche ni évaporer la masse de carburant.
  - citation du voisin : « il faut donc aménager un cône d'ombre vers l'avant pour ne pas cramer le corps de l'arche et évaporer l'énorme masse carburant »
- **A contenu** (description, `nouveau:écluse d'eau de mer`, image) : L'écluse d'eau de mer est dessinée comme une petite vanne grise en parallélogramme, au bout du plan d'eau central, entre le relief sombre et l'océan.
  - citation : « écluse d'eau de mer ; contour : petite vanne en parallélogramme entre deux traits verticaux »
  - citation plus large que celle du fait voisin de B : Le schéma ancien montre en surface une « écluse d'eau de mer ».
  - citation du voisin : « écluse d'eau de mer »
- **A contenu** (description, `toron`, image) : La paroi sous l'océan est faite de torons organiques.
  - citation : « paroi (torons organiques) e = 50 m d = 0,8 »
  - citation plus large que celle du fait voisin de B : Sur le schéma ancien, la paroi est faite de torons organiques.
  - citation du voisin : « paroi (torons organiques) »
- **A contenu** (description, `paroi\_radiale`, image) : Les fonds rentrants sont bombés vers l'intérieur du corps et creux vers l'extérieur.
  - citation : « bombés vers l'intérieur du corps et creux vers l'extérieur »
  - citation contenue dans celle du fait voisin de B : Sur le schéma, les fonds rentrants partent de la lèvre extérieure presque à l'horizontale, avec une petite lèvre évasée, puis deviennent de plus en plus raides jusqu'au moyeu, bombés vers l'intérieur du corps.
  - citation du voisin : « de la lèvre extérieure au bord du moyeu, presque horizontaux au départ (petite lèvre évasée) puis de plus en plus raides, bombés vers l'intérieur du corps et creux vers l'extérieur »
- **A contenu** (description, `bouclier\_carburant`, image) : Le bouclier carburant a un diamètre égal ou très voisin de celui du corps.
  - citation : « diamètre égal ou très voisin de celui du corps »
  - citation contenue dans celle du fait voisin de B : Sur le schéma, le bouclier carburant s'évase en cône depuis le bout avant du moyeu jusqu'au bord avant du corps, avec un diamètre voisin de celui du corps, puis se resserre légèrement en tronc de cône jusqu'à une face avant plate.
  - citation du voisin : « évasé en cône depuis le bout avant du moyeu jusqu'à l'aplomb du bord avant du corps (diamètre égal ou très voisin de celui du corps), puis en tronc de cône qui se resserre légèrement jusqu'à une face avant plate »
- **A contenu** (description, `petale`, image) : Les pétales moteurs sont pavés d'hexagones.
  - citation : « pavé d'hexagones »
  - citation contenue dans celle du fait voisin de B : Sur le schéma, un pétale moteur est un trapèze isocèle pavé d'hexagones.
  - citation du voisin : « contour : trapèze isocèle, petit côté en haut, pavé d'hexagones »

### lot-127, `fs-1798415`

- **A contenu** (nom, `source\_lumineuse`, texte) : La source de lumière intérieure de l'Arche est appelée « anneau solaire ».
  - citation : « On a un anneau solaire »
  - citation contenue dans celle du fait voisin de B : Un anneau solaire forme un manchon intérieur autour du moyeu.
  - citation du voisin : « On a un anneau solaire qui forme un manchon intérieur autour du moyeu »
- **A contenu** (description, `compartiment\_climatique`, texte) : L'Arche est divisée en quartiers climatiques.
  - citation : « pour chaque quartier climatique de l'Arche. »
  - citation contenue dans celle du fait voisin de B : L'anneau solaire permet de moduler assez finement le flux zénithal pour chaque quartier climatique de l'arche.
  - citation du voisin : « On peut ainsi moduler assez finement le flux zenithal pour chaque quartier climatique de l'Arche. »

### lot-127, `fs-1798428`

- **A contenu** (description, `compartiment\_climatique`, texte) : L'intérieur de l'Arche doit comporter une banquise en même temps qu'une forêt équatoriale.
  - citation : « à la fois une forêt équatoriale et une banquise »
  - citation contenue dans celle du fait voisin de B : L'arche doit réunir à la fois une forêt équatoriale et une banquise, ce qui est un sacré défi.
  - citation du voisin : « c'est un sacré défis d'avoir à la fois une forêt équatoriale et une banquise »
- **A contenu** (description, `voile\_climatique`, texte) : Un cloisonnement de l'océan et de l'atmosphère est éventuellement prévu pour stabiliser le climat.
  - citation : « éventuellement un cloisonnement de l'océan et de l'atmosphère »
  - citation contenue dans celle du fait voisin de B : La stabilisation du climat pourrait aussi recourir à un cloisonnement de l'océan et de l'atmosphère, le plus discret possible.
  - citation du voisin : « éventuellement un cloisonnement de l'océan et de l'atmosphère, le plus discret possible »

### lot-127, `fs-1798790`

- **A contenu** (fonctionnement, `centrale\_fusion`, texte) : Le caloporteur ionisé est injecté dans la tuyère MHD, puis le cycle est fermé.
  - citation : « qui est ionisé, et injecté dans la tuyère MHD, et on ferme le cycle. »
  - citation contenue dans celle du fait voisin de B : Avec la réaction D-D, les neutrons sont thermalisés, leur énergie est transférée à un caloporteur à haute température qui est ionisé et injecté dans la tuyère MHD, en cycle fermé.
  - citation du voisin : « Ces neutrons doivent être thermalisés. Leur énergie est transférée à un caloporteur, à haute température (~1800K), qui est ionisé, et injecté dans la tuyère MHD, et on ferme le cycle. »
- **A contenu** (relation, `interparoi`, texte) : La vapeur issue de l'ébullition remplit l'espace interparois.
  - citation : « elle remplie l'espace interparois »
  - citation contenue dans celle du fait voisin de B : Après ébullition, l'eau de condensation remplit l'espace interparois, maintenu au point de rosée.
  - citation du voisin : « elle remplie l'espace interparois qui est maintenu au point de rosée »
- **A contenu** (fonctionnement, `toron`, texte) : De l'eau circule dans les torons en circuit hydraulique fermé.
  - citation : « les torons dans lequel circule de l'eau (légèrement ionique et nutritive) en circuit hydraulique fermé. »
  - citation plus large que celle du fait voisin de B : Dans les torons circule, en circuit hydraulique fermé, de l'eau légèrement ionique et nutritive.
  - citation du voisin : « les torons dans lequel circule de l'eau (légèrement ionique et nutritive) en circuit hydraulique fermé »
- **A contenu** (grandeur, `centrale\_fusion`, texte) : La pression de réinjection de l'eau en bas du cycle est de 250 bars.
  - citation : « On la réinjecte à haute pression (250 bars) »
  - citation contenue dans celle du fait voisin de B : L'eau est réinjectée à une pression de 250 bars en bas du cycle pour fermer le cycle de la matière.
  - citation du voisin : « On la réinjecte à haute pression (250 bars) en bas du cycle pour fermer le cycle de la matière. »

### lot-127, `fs-1802216`

- **A contenu** (description, `paroi`, texte) : La paroi de l'Arche est vivante.
  - citation : « la nutrition de cette paroi vivante »
  - citation contenue dans celle du fait voisin de B : La circulation d'eau dans les torons est de toute façon nécessaire à la nutrition de la paroi vivante.
  - citation du voisin : « circulation de toute façon rendue nécessaire par la nutrition de cette paroi vivante »

### lot-127, `fs-1802234`

- **A contenu** (description, `chantier`, texte) : Les glaces planétaires exploitées pour l'Arche comprennent l'eau, le CO2, le CH4 et le NH3.
  - citation : « des glaces planétaires : eau (effectivement très abondante), CO2, CH4, NH3. »
  - citation contenue dans celle du fait voisin de B : L'eau et l'air de l'arche seront tirés d'un petit corps du système solaire, ou d'une sélection de plusieurs, contenant des glaces planétaires : eau, CO2, CH4, NH3.
  - citation du voisin : « On va plutôt utiliser un petit corps du système solaire (ou une sélection de plusieurs) contenant des glaces planétaires : eau (effectivement très abondante), CO2, CH4, NH3. »

### lot-127, `fs-1802586`

- **A contenu** (description, `source\_lumineuse`, texte) : La surface d'émission du manchon solaire peut rester froide.
  - citation : « La surface d'émission du manchon solaire peut rester froide »
  - citation contenue dans celle du fait voisin de B : La surface d'émission du manchon solaire peut rester froide et ne nécessiter qu'un refroidissement modeste.
  - citation du voisin : « La surface d'émission du manchon solaire peut rester froide et ne nécessiter qu'un refroidissement modeste »
