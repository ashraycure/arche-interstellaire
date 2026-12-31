# Comparaison de deux extractions

Produit par `outils/analyse/comparer_faits.py`, ne pas modifier à la main.

Lots comparés : lot-001, lot-002, lot-073, lot-127. Fichiers lus sans contrôle de conformité (`--sans-controle`).

- **Accord** : part des faits, des deux côtés réunis, appariés à un fait de l'autre côté.
- **Contenu** : fait sans pendant, mais dont la citation est contenue dans celle d'un fait de l'autre côté, ou la contient. En général un découpage différent du même passage, pas un oubli.
- **Accord large** : les faits contenus comptent comme retrouvés.

## Par lot

| Lot | Série | Faits A | Faits B | Appariés | A contenus | B contenus | A seuls | B seuls | Accord | Accord large |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| lot-001 | hfr | 23 | 21 | 20 | 1 | 0 | 2 | 1 | 91 % | 93 % |
| lot-002 | hfr | 194 | 236 | 187 | 6 | 11 | 1 | 38 | 87 % | 91 % |
| lot-073 | hfr | 107 | 142 | 104 | 0 | 8 | 3 | 30 | 84 % | 87 % |
| lot-127 | futura | 132 | 139 | 127 | 2 | 4 | 3 | 8 | 94 % | 96 % |
| Total |  | 456 | 538 | 438 | 9 | 23 | 9 | 77 | 88 % | 91 % |

## Texte et images

D'après l'endroit de la citation : l'origine `texte_et_image` compte dans le texte. « n / m » : faits appariés de A et de B, quand une paire réunit deux endroits.

| Lot | Endroit | Faits A | Faits B | Appariés | A contenus | B contenus | A seuls | B seuls | Accord | Accord large |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| lot-001 | Texte | 23 | 21 | 20 | 1 | 0 | 2 | 1 | 91 % | 93 % |
| lot-002 | Texte | 124 | 125 | 117 | 6 | 5 | 1 | 3 | 94 % | 98 % |
| lot-002 | Images | 70 | 111 | 70 | 0 | 6 | 0 | 35 | 77 % | 81 % |
| lot-073 | Texte | 22 | 26 | 22 | 0 | 4 | 0 | 0 | 92 % | 100 % |
| lot-073 | Images | 85 | 116 | 82 | 0 | 4 | 3 | 30 | 82 % | 84 % |
| lot-127 | Texte | 132 | 139 | 127 | 2 | 4 | 3 | 8 | 94 % | 96 % |
| Total | Texte | 301 | 311 | 286 | 9 | 13 | 6 | 12 | 93 % | 97 % |
| Total | Images | 155 | 227 | 152 | 0 | 10 | 3 | 65 | 80 % | 82 % |

## Paires par passe

| Passe | Paires |
|---|---:|
| 1. Citations qui se recouvrent | 430 |
| 2. Même type et même valeur | 1 |
| 3. Même endroit, énoncés ressemblants, même élément ou même valeur | 7 |

## Écarts entre faits appariés

| Champ | Paires en écart | Part |
|---|---:|---:|
| `type` | 61 | 14 % |
| `element` | 60 | 14 % |
| `theme` | 68 | 16 % |
| `valeur` | 16 | 4 % |
| `unite` | 26 | 6 % |
| `precision` | 22 | 5 % |
| `statut` | 18 | 4 % |
| `variante` | 3 | 1 % |
| `origine` | 8 | 2 % |
| `visuel` | 27 | 6 % |

Paires sans aucun écart : 235 sur 438.

### Détail

Les paires des passes 2 et 3 sont toutes listées, même sans écart : ce sont les moins sûres.

- lot-001, `t7640805` — precision : A `arrondie`, B `ordre_de_grandeur`
  - A : La mission vise à atteindre une planète située entre 10 et 50 années-lumière.
  - B : La destination envisagée pour le voyage interstellaire est une planète située à une distance de 10 à 50 années-lumière.
- lot-001, `t7640805` — theme : A `vie_a_bord`, B `mission_trajectoire`
  - A : L'Arche désigne l'artefact humain qui abriterait une humanité vivant dans l'espace.
  - B : L'Arche désigne l'artefact humain qui abriterait une humanité vivant dans l'espace en autonomie par rapport à la Terre.
- lot-001, `t7640805` — type : A `description`, B `justification` ; theme : A `habitat_interieur`, B `vie_a_bord` ; visuel : A `true`, B `false`
  - A : Principe directeur de la conception : vivre dans l'Arche doit être comme si l'on n'avait pas quitté la Terre.
  - B : Le principe directeur de la conception de l'Arche est que vivre dans l'espace soit comme rien, comme si l'on n'avait pas quitté la Terre.
- lot-001, `t7640805` — theme : A `habitat_interieur`, B `vie_a_bord`
  - A : La reproduction de la Terre dans l'Arche reste un principe directeur, car la Terre ne peut pas être totalement reproduite.
  - B : La ressemblance de l'Arche avec la Terre est un principe directeur, car la Terre ne peut pas être totalement reproduite.
- lot-001, `t7640805` — type : A `description`, B `fonction`
  - A : L'Arche doit offrir à ses habitants un milieu naturel, nécessaire à la vie humaine.
  - B : L'Arche doit offrir à ses habitants un milieu naturel.
- lot-001, `t7640805` — type : A `description`, B `fonction`
  - A : L'Arche doit abriter une communauté humaine, nécessaire à la vie de ses habitants.
  - B : L'Arche doit offrir à ses habitants une communauté humaine.
- lot-001, `t7640805` — type : A `fonctionnement`, B `fonction`
  - A : L'essaimage des arches repose sur la réplication : une structure capable d'en produire une seconde lance un processus qui ne s'éteint plus de lui-même.
  - B : L'Arche est conçue comme une structure capable de se répliquer (« 1 = 1+1 »), lançant un phénomène qui ne peut plus s'éteindre de lui-même.
- lot-001, `t7640805` — type : A `description`, B `justification`
  - A : La conception technique respecte la limite de la vitesse de la lumière pour le trajet.
  - B : La conception du trajet de l'Arche respecte la limite de la vitesse de la lumière et écarte tout moyen exotique tel que le warp drive.
- lot-001, `t7640805` — theme : A `construction_croissance`, B `propulsion`
  - A : L'Arche n'emploie que des technologies éprouvées ou en passe de l'être.
  - B : L'Arche n'emploie que des technologies éprouvées ou en passe de l'être.
- lot-001, `t7640805` — element : A `nouveau:fusion thermonucléaire`, B `arche`
  - A : La fusion thermonucléaire civile fait partie des technologies sur lesquelles repose le trajet de l'Arche.
  - B : La fusion thermonucléaire civile fait partie des technologies en passe d'être éprouvées sur lesquelles repose l'Arche.
- lot-001, `t7640805` — element : A `arche`, B `trajet`
  - A : La longévité limitée de l'être humain impose un point de basculement entre deux stratégies de vaisseau, selon la durée de l'entreprise.
  - B : La longévité limitée de l'être humain crée un point de basculement entre les stratégies possibles pour le voyage interstellaire.
- lot-001, `t7640805` — type : A `description`, B `fonction` ; element : A `trajet`, B `arche`
  - A : La mission comprend un voyage suivi de l'installation d'une lignée humaine sur une planète extrasolaire.
  - B : La mission comprend le voyage puis l'installation d'une lignée humaine sur une planète extrasolaire.
- lot-001, `t7640805` — type : A `description`, B `justification` ; element : A `nouveau:petit vaisseau`, B `arche` ; variante : A `petit vaisseau`, B `(vide)`
  - A : Si le voyage et l'installation sur une planète extrasolaire tenaient dans une fraction de vie humaine, un « petit » vaisseau, gros par rapport aux engins actuels, serait envisageable.
  - B : Si le voyage et l'installation tenaient dans une fraction de vie humaine, un « petit » vaisseau, gros comparé aux réalisations actuelles mais petit comparé à l'Arche, serait envisageable.
- lot-001, `t7640805` — type : A `justification`, B `description`
  - A : Comme plusieurs générations doivent se succéder à bord, l'environnement de l'Arche ne peut pas être strictement artificiel.
  - B : Dans l'Arche, où plusieurs générations se succèdent, l'environnement ne peut plus être strictement artificiel.
- lot-002, `t7640805` — origine : A `texte_et_image`, B `texte`
  - A : La structure habitable de l'arche est appelée le diabolo central.
  - B : La structure habitable de l'arche est appelée le diabolo central.
- lot-002, `t7640805` — origine : A `texte_et_image`, B `texte`
  - A : La section transversale du diabolo central est « carrée ».
  - B : La section transversale du diabolo est « carrée » : sa longueur égale son diamètre.
- lot-002, `t7640805` — theme : A `paroi_structure`, B `geometrie_dimensions`
  - A : La paroi de l'arche a une épaisseur d'environ 100 m.
  - B : La paroi a une épaisseur d'environ 100 m.
- lot-002, `t7640805` — type : A `relation`, B `description`
  - A : Les plaques continentales reposent sur un ballast d'air.
  - B : Les plaques continentales reposent sur un ballast d'air.
- lot-002, `t7640805` — element : A `arche`, B `corps`
  - A : La structure de l'arche a une masse de 54 Gt.
  - B : La structure de l'arche a une masse de 54 Gt.
- lot-002, `t7640805` — element : A `corolle`, B `moteur`
  - A : La propulsion de l'arche est thermo-nucléoélectrique.
  - B : La propulsion de l'arche est thermo-nucléoélectrique.
- lot-002, `t7640805` — element : A `moteur`, B `tuyere_magnetique`
  - A : Les réactions produisant neutrons et gamma posent problème, car ces particules, insensibles aux champs électromagnétiques, ne peuvent pas être éjectées par une tuyère.
  - B : Les neutrons et rayons gamma des réactions du premier genre, insensibles aux champs électromagnétiques, ne peuvent pas être éjectés par la tuyère.
- lot-002, `t7640805` — theme : A `protection`, B `carburant`
  - A : Les neutrons et gamma de fusion sont très agressifs et « activent » les structures métalliques.
  - B : Les neutrons et gamma des réactions du premier genre sont très agressifs et activent les structures métalliques.
- lot-002, `t7640805` — type : A `grandeur`, B `justification` ; element : A `bouclier_carburant`, B `moteur` ; valeur : A `6`, B `null` ; unite : A `ppm`, B `(vide)` ; precision : A `borne_max`, B `(vide)`
  - A : Le lithium et le bore 11 ne représentent guère plus de 6 ppm dans les petits corps du système solaire, alors que les besoins sont énormes.
  - B : Les réactions sans neutrons sont idéales, mais le lithium et le bore 11 ne représentent guère plus de 6 ppm des petits corps du système solaire, pour des besoins énormes.
- lot-002, `t7640805` — type : A `description`, B `fonctionnement` ; element : A `variantes_propulsion`, B `bouclier_carburant` ; theme : A `variantes`, B `carburant` ; variante : A `ice rocket`, B `(vide)` ; visuel : A `true`, B `false`
  - A : Dans le concept « ice rocket », l'hydrogène et le deutérium congelés servent à la fois de réacteur, de tuyère, de combustible et d'écran contre les produits de réaction.
  - B : Dans le concept d'ice rocket, l'hydrogène et le deutérium congelés servent à la fois de réacteur, de tuyère, de combustible et d'écran contre les produits de réaction.
- lot-002, `t7640805` — element : A `variantes_propulsion`, B `moteur` ; theme : A `propulsion`, B `carburant` ; variante : A `ice rocket`, B `(vide)`
  - A : Le système « ice rocket » pourrait être utilisé dans la première phase du vol.
  - B : Le système d'ice rocket pourrait être utilisé dans la première phase du vol.
- lot-002, `t7640805` — type : A `justification`, B `fonctionnement`
  - A : La masse de carburant de l'arche est calculée avec l'équation de Tsiolkovski, M0 = M.exp(v/ve).
  - B : La masse de carburant de l'arche est calculée avec l'équation de Tsiolkovski, M0 = M.exp(v/ve).
- lot-002, `t7640805` — element : A `vol_libre`, B `trajet`
  - A : La distance de vol libre (Dl) est prise égale à 5 années-lumière.
  - B : Pour le calcul de durée, la distance de vol libre est prise égale à 5 al.
- lot-002, `t7640805` — element : A `trajet`, B `arche`
  - A : Le ratio masse de carburant sur masse totale (k) est pris égal à 0,45.
  - B : Pour le calcul de durée, le rapport masse de carburant sur masse totale est pris égal à 0,45.
- lot-002, `t7640805` — type : A `fonction`, B `fonctionnement`
  - A : Une voile solaire peut être envisagée pour emprunter la poussée radiative du Soleil et réduire la masse à emporter ou la durée du trajet.
  - B : Une voile solaire empruntant la poussée radiative du Soleil pourrait réduire la masse à emporter ou la durée du trajet.
- lot-002, `t7640805` — type : A `grandeur`, B `hypothese_calcul` ; visuel : A `true`, B `false`
  - A : La voile solaire serait faite de structures aluminisées dont la masse surfacique ne dépasse pas 0,2 g/m².
  - B : La voile solaire serait une structure aluminisée dont la masse surfacique ne dépasse pas 0,2 g/m².
- lot-002, `t7640805` — precision : A `exacte`, B `arrondie`
  - A : La voile solaire étudiée fait 200 km de rayon.
  - B : La voile solaire étudiée a un rayon de 200 km.
- lot-002, `t7640805` — visuel : A `true`, B `false`
  - A : La voile solaire étudiée a une surface de 125 000 km².
  - B : La voile solaire étudiée a une surface de 125 000 km².
- lot-002, `t7640805` — theme : A `bilan_masse`, B `variantes`
  - A : La voile solaire étudiée a une masse de 25 000 t, soit 3 tours Eiffel et demie, ce que l'auteur juge raisonnable.
  - B : La voile solaire étudiée a une masse de 25 000 t.
- lot-002, `t7640805` — theme : A `mission_trajectoire`, B `variantes`
  - A : Avec la voile, l'auteur table sur une accélération de 7 mm/s², soit +210 km/s par an.
  - B : L'accélération visée avec la voile est de 7 mm/s² (+210 km/s par an).
- lot-002, `t7640805` — type : A `description`, B `fonctionnement` ; visuel : A `true`, B `false`
  - A : Une variante installe une source laser très puissante sur un corps moyen du système solaire et focalise son rayon sur la voile de l'arche.
  - B : Une source laser très puissante installée sur un corps moyen du système solaire focaliserait son rayon sur la voile de l'arche.
- lot-002, `t7640805` — theme : A `carburant`, B `variantes`
  - A : Avec la poussée laser, le carburant embarqué ne sert plus qu'à la décélération.
  - B : Avec la poussée laser, le carburant embarqué ne sert plus qu'à la décélération.
- lot-002, `t7640805` — theme : A `carburant`, B `variantes` ; unite : A `t/s`, B `t par seconde` ; precision : A `ordre_de_grandeur`, B `arrondie`
  - A : La puissance laser nécessaire équivaut à la fusion de 10 t de deutérium par seconde.
  - B : La source laser consommerait 10 t de deutérium par seconde en fusion.
- lot-002, `t7640805` — unite : A `fois`, B `fois la puissance solaire`
  - A : La voile poussée par laser reçoit l'équivalent de 10 000 fois la puissance solaire au niveau de l'orbite terrestre.
  - B : Avec le laser, la voile recevrait l'équivalent de 10 000 fois la puissance solaire au niveau de l'orbite terrestre.
- lot-002, `t7640805` — element : A `arche`, B `paroi`
  - A : Une structure de l'arche entièrement faite de métaux (Fe, Al, Mg...), hors carburant, est jugée inenvisageable.
  - B : Une structure d'arche entièrement faite de métaux (Fe, Al, Mg…) est inenvisageable.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; theme : A `construction_croissance`, B `paroi_structure` ; statut : A `abandonne`, B `affirme`
  - A : Une structure métallique est écartée parce que la faible concentration de métaux dans les petits corps obligerait à en consommer des centaines.
  - B : Les métaux sont écartés car leur faible concentration dans les petits corps obligerait à en consommer des centaines.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; statut : A `abandonne`, B `affirme`
  - A : Les métaux sont écartés de la structure parce qu'ils sont denses alors qu'on cherche une structure légère à accélérer.
  - B : Les métaux sont écartés car denses, alors que la structure à accélérer doit être légère.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; statut : A `abandonne`, B `affirme`
  - A : Les métaux sont écartés de la structure parce que leur ratio résistance en tension sur masse est assez modeste.
  - B : Les métaux sont écartés car leur rapport résistance en tension sur masse est assez modeste.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; statut : A `abandonne`, B `affirme`
  - A : Les métaux sont écartés de la structure parce qu'ils sont soumis à la fatigue, qui les rigidifie et provoque des fissures.
  - B : Les métaux sont écartés car soumis à la fatigue, qui aboutit à des fissures.
- lot-002, `t7640805` — element : A `arche`, B `paroi` ; statut : A `abandonne`, B `affirme`
  - A : Les métaux sont écartés de la structure parce qu'ils sont oxydables de diverses manières dans un intérieur érosif.
  - B : Les métaux sont écartés car oxydables, alors que l'intérieur de l'arche est érosif.
- lot-002, `t7640805` — visuel : A `true`, B `false`
  - A : L'intérieur de l'arche est érosif : cycle atmosphérique saisonnier, air humide, couche océanique.
  - B : L'intérieur de l'arche est érosif : cycle atmosphérique saisonnier, air humide, couche océanique.
- lot-002, `t7640805` — theme : A `risques_pannes`, B `paroi_structure`
  - A : Les fibres végétales sont de conception très sécurisante : elles « préviennent » avant de céder.
  - B : La paroi en fibres végétales est très sécurisante, car les fibres « préviennent » avant de céder.
- lot-002, `t7640805` — precision : A `exacte`, B `arrondie`
  - A : L'épiderme a une épaisseur calculée de 80 cm.
  - B : L'épiderme de l'arche a une épaisseur calculée de 80 cm.
- lot-002, `t7640805` — precision : A `arrondie`, B `ordre_de_grandeur`
  - A : La structure passe du stade embryonnaire à sa taille adulte kilométrique en 2 ou 3 siècles.
  - B : L'arche passe du stade embryonnaire à sa dimension adulte kilométrique en 2 ou 3 siècles.
- lot-002, `t7640805` — type : A `description`, B `fonctionnement` ; theme : A `vie_a_bord`, B `construction_croissance`
  - A : Pendant sa croissance, l'arche est habitable par ses hôtes bâtisseurs.
  - B : Pendant sa croissance, l'arche est habitable par ses bâtisseurs.
- lot-002, `t7640805` — element : A `arche`, B `corps`
  - A : L'énergie d'entretien pendant le trajet est prise égale à un éclairement terrestre moyen de 350 W/m² sur toute la surface, besoins de l'écosystème et des hommes compris.
  - B : Le besoin énergétique d'entretien sur le trajet est pris égal à un éclairement terrestre moyen de 350 W/m² sur toute la surface, écosystème et humains compris.
- lot-002, `t7640805` — element : A `arche`, B `centrale_fusion`
  - A : Le besoin énergétique d'entretien de l'arche pendant le trajet est de 130 GW.
  - B : La puissance d'entretien à fournir sur le trajet est de 130 GW.
- lot-002, `t7640805` — element : A `arche`, B `centrale_fusion`
  - A : L'énergie d'entretien est de l'ordre de 1 % de l'énergie consacrée à la propulsion.
  - B : L'énergie d'entretien est de l'ordre de 1 % de l'énergie consacrée à la propulsion.
- lot-002, `t7640805` — type : A `hypothese_calcul`, B `grandeur` ; element : A `paroi`, B `epiderme`
  - A : L'aire rayonnante de l'arche est de 3,8e8 m².
  - B : L'aire rayonnante de l'arche est de 3,8e8 m².
- lot-002, `t7640805` — element : A `compartiment_climatique`, B `corps`
  - A : L'écosystème de l'arche reproduit, avec quelques simplifications, un gradient ombrothermique calqué sur celui de la Terre.
  - B : L'écosystème de l'arche reproduit, avec quelques simplifications, un gradient ombrothermique calqué sur celui de la Terre.
- lot-002, `t7640805` — element : A `compartiment_climatique`, B `corps`
  - A : Le gradient ombrothermique vise à reproduire la plus grande diversité d'écosystèmes.
  - B : Le gradient ombrothermique sert à reproduire la plus grande diversité d'écosystèmes, ce qui justifie le nom d'Arche.
- lot-002, `t7640805` — element : A `arche`, B `sol`
  - A : La densité de population de l'arche est de 30 personnes par km², ce qui est faible.
  - B : La densité de population est de 30 personnes par km², ce qui est faible.
- lot-002, `t7640805` — type : A `relation`, B `fonctionnement` ; element : A `corolle`, B `corps` ; theme : A `propulsion`, B `rotation_gravite` ; origine : A `texte_et_image`, B `texte`
  - A : Le système propulsif et le carburant ne tournent pas avec le diabolo.
  - B : Le système propulsif et le carburant ne tournent pas avec le diabolo.
- lot-002, `t7640805` — origine : A `texte_et_image`, B `texte`
  - A : La jonction entre le diabolo tournant et l'ensemble fixe se fait par un palier qui transmet la poussée.
  - B : La jonction entre le diabolo tournant et l'ensemble non tournant se fait par un palier qui transmet la poussée.
- lot-002, `t7640805` — theme : A `propulsion`, B `paroi_structure`
  - A : Ne pas faire tourner la propulsion ni le carburant permet de minimiser les contraintes de structure, donc le poids.
  - B : Ne pas faire tourner la propulsion et le carburant minimise les contraintes de structure, donc le poids.
- lot-002, `t7640805` — element : A `mat`, B `corolle` ; theme : A `propulsion`, B `paroi_structure`
  - A : La structure du système propulsif n'a pas à être en métal : des fibres de verre ou de carbone peuvent en former l'essentiel.
  - B : Le système propulsif et le carburant peuvent être faits en grande partie de fibres de verre ou de carbone plutôt que de métaux.
- lot-002, `t7640805` — origine : A `texte_et_image`, B `texte`
  - A : Le carburant est disposé en anneaux (glace d'hydrogène et de deutérium, lithium hydrogéné LiH, fibre de bore).
  - B : Les anneaux de carburant sont composés de glace d'hydrogène et de deutérium, d'hydrure de lithium (LiH) et de fibre de bore.
- lot-002, `t7640805` — element : A `vol_libre`, B `trajet`
  - A : La vitesse de l'arche en vol libre est de 4000 km/s.
  - B : La vitesse de l'arche en vol libre est de 4000 km/s.
- lot-002, `t7640805` — origine : A `texte_et_image`, B `texte`
  - A : La corolle propulsive est haubanée à une poutre centrale à la façon d'une voile arrière.
  - B : La corolle propulsive est haubanée à une poutre centrale à la façon d'une voile arrière.
- lot-002, `t7640805` — theme : A `propulsion`, B `paroi_structure`
  - A : Dans la poutre haubanée tout travaille en tension, ce qui permet de réaliser une structure légère.
  - B : Tout travaille en tension dans la poutre haubanée, ce qui permet une structure légère.
- lot-002, `t7640805` — valeur : A `3`, B `null` ; precision : A `exacte`, B `(vide)`
  - A : Tout élément en charge (tube, câble) est triplé.
  - B : Tout élément en charge (tube, câble) est triplé.
- lot-002, `t7640805` — type : A `fonction`, B `fonctionnement`
  - A : Le triplement des éléments en charge permet d'en retirer un pour examen ou remplacement en laissant la charge à une paire.
  - B : Le triplement permet de retirer un élément pour examen ou remplacement en laissant en charge les deux autres.
- lot-002, `t7640805` — type : A `description`, B `fonctionnement`
  - A : Les panneaux de la corolle peuvent pivoter sur leur axe radial.
  - B : Les panneaux de la corolle peuvent pivoter sur leur axe radial.
- lot-002, `t7640805` — type : A `description`, B `nom` ; origine : A `texte_et_image`, B `texte` ; visuel : A `true`, B `false`
  - A : L'arche a une poutre de poupe et une poutre de proue, auxquelles les haubans de la corolle peuvent être attachés.
  - B : La poutre comprend une « poutre de poupe » et une « poutre de proue ».
- lot-002, `t7640805` — type : A `justification`, B `fonctionnement` ; visuel : A `false`, B `true`
  - A : Si au moins une partie de l'accélération utilise le carburant embarqué, l'inversion de poussée peut se faire sans retourner la structure de l'arche.
  - B : Si une partie au moins de l'accélération est assurée par le carburant embarqué, l'inversion de poussée pour la décélération se fait sans retourner la structure de l'arche.
- lot-002, `t7640805` (passe 3) — aucun écart
  - A : La planche de l'auteur désigne le vaisseau sous le nom d'« Arche interstellaire ».
  - B : Le schéma de l'auteur désigne le vaisseau sous le titre « Arche interstellaire ».
- lot-002, `t7640805` — type : A `grandeur`, B `description`
  - A : La barre d'échelle de la vue en coupe de l'arche représente 1 km.
  - B : Le schéma comporte une barre d'échelle de 1 km pour la vue en coupe de l'arche.
- lot-002, `t7640805` — type : A `grandeur`, B `description`
  - A : La barre d'échelle de la vue cavalière de l'arche représente 1 km.
  - B : Le schéma comporte une barre d'échelle de 1 km pour la vue cavalière de l'arche.
- lot-002, `t7640805` — element : A `paroi`, B `paroi_radiale`
  - A : En coupe, la paroi du corps a un grand côté rectiligne parallèle à l'axe au plus loin de celui-ci, des coins arrondis, puis des flancs courbes puis presque droits qui convergent vers le moyeu.
  - B : Les flancs de la paroi sont courbes puis presque droits et convergent vers le moyeu.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; element : A `paroi`, B `paroi_perimetrique` ; valeur : A `0.75`, B `null` ; unite : A `de la longueur`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Les côtés plats du corps occupent environ les trois quarts de sa longueur.
  - B : Les côtés plats du diabolo occupent environ les trois quarts de sa longueur.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `0.33`, B `null` ; unite : A `de la longueur`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Chaque fond rentre presque jusqu'au tiers de la longueur du corps, laissant le moyeu au milieu.
  - B : Chaque fond rentre presque jusqu'au tiers de la longueur du diabolo, laissant le moyeu au milieu.
- lot-002, `t7640805` — theme : A `ecosysteme_climat`, B `habitat_interieur`
  - A : L'atmosphère occupe deux volumes en entonnoir à l'intérieur des deux lobes du corps.
  - B : L'atmosphère occupe l'intérieur des deux lobes, en deux surfaces en entonnoir.
- lot-002, `t7640805` — theme : A `ecosysteme_climat`, B `habitat_interieur`
  - A : Sur le schéma, l'atmosphère est bleu clair et se dégrade vers le blanc en allant vers l'axe.
  - B : L'atmosphère est dessinée en bleu clair, dégradé vers le blanc en allant vers l'axe.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `0.2`, B `null` ; unite : A `de la longueur du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La longueur du moyeu est d'environ un cinquième de celle du diabolo.
  - B : La longueur du moyeu est d'environ un cinquième de celle du diabolo.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `0.1`, B `null` ; unite : A `du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Le diamètre du moyeu est d'environ un dixième de la dimension du diabolo.
  - B : Le diamètre du moyeu est d'environ un dixième de la longueur du diabolo.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; theme : A `geometrie_dimensions`, B `propulsion` ; valeur : A `0.67`, B `null` ; unite : A `de la longueur du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Chaque poutre, avant et arrière, mesure environ les deux tiers à trois quarts de la longueur du diabolo, les deux poutres étant symétriques.
  - B : Chaque poutre fait environ les deux tiers à trois quarts de la longueur du diabolo.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; theme : A `geometrie_dimensions`, B `carburant` ; valeur : A `1`, B `null` ; unite : A `rayon du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Le rayon extérieur des anneaux de carburant est à peu près égal à celui du diabolo.
  - B : Le rayon extérieur des anneaux de carburant est à peu près égal à celui du diabolo.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; theme : A `geometrie_dimensions`, B `carburant` ; valeur : A `0.4`, B `null` ; unite : A `fois le rayon extérieur`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Le rayon intérieur des anneaux de carburant est d'environ 0,4 fois leur rayon extérieur.
  - B : Le rayon intérieur des anneaux de carburant vaut environ 0,4 fois leur rayon extérieur.
- lot-002, `t7640805` — type : A `description`, B `relation`
  - A : Les haubans de l'anneau de carburant avant convergent à la pointe de la poutre avant.
  - B : Les haubans de l'anneau de carburant avant convergent à la pointe de la poutre avant.
- lot-002, `t7640805` — type : A `description`, B `relation`
  - A : Les haubans de l'anneau de carburant arrière convergent au raccord de la poutre arrière avec l'axe, près du palier arrière.
  - B : Les haubans de l'anneau de carburant arrière convergent au raccord de la poutre arrière avec l'axe, près du palier arrière.
- lot-002, `t7640805` — element : A `corolle`, B `moteur`
  - A : La corolle propulsive (anneau moteur) est un cône tronqué à environ 45°, évasé vers l'arrière, son petit bord tourné vers le diabolo.
  - B : L'anneau moteur est un cône tronqué à parois inclinées d'environ 45°, évasé vers l'arrière.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; element : A `corolle`, B `moteur` ; theme : A `geometrie_dimensions`, B `propulsion` ; valeur : A `1.2`, B `null` ; unite : A `fois le rayon du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Le rayon du petit bord de l'anneau moteur est d'environ 1,2 fois celui du diabolo.
  - B : Le rayon du petit bord de l'anneau moteur est environ 1,2 fois celui du diabolo.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; element : A `corolle`, B `moteur` ; theme : A `geometrie_dimensions`, B `propulsion` ; valeur : A `2`, B `null` ; unite : A `fois`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : Le grand bord de l'anneau moteur est environ deux fois plus grand que le petit.
  - B : Le grand bord de l'anneau moteur est environ deux fois plus grand que le petit.
- lot-002, `t7640805` — type : A `description`, B `relation`
  - A : Les haubans de l'anneau moteur partent de la pointe de la poutre arrière vers plusieurs points de l'anneau.
  - B : Des haubans partent de la pointe de la poutre arrière vers plusieurs points de l'anneau moteur.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; theme : A `geometrie_dimensions`, B `propulsion` ; valeur : A `2`, B `null` ; unite : A `fois le diamètre du diabolo`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La corolle fait environ deux fois le diamètre du diabolo.
  - B : La corolle a environ deux fois le diamètre du diabolo.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; unite : A `secteurs`, B `(vide)`
  - A : La corolle compte environ 12 secteurs sur un tour complet, dont 10 panneaux tramés visibles sur le dessin.
  - B : La corolle compte environ 12 secteurs sur un tour complet, dont 10 panneaux tramés visibles.
- lot-002, `t7640805` — theme : A `geometrie_dimensions`, B `carburant`
  - A : Le diamètre de l'anneau de carburant arrière est proche de celui du diabolo.
  - B : L'anneau de carburant arrière a un diamètre proche de celui du diabolo.
- lot-002, `t7640805` (passe 3) — aucun écart
  - A : L'anneau de carburant avant est un anneau mince violet situé à l'extrémité avant.
  - B : L'anneau de carburant avant est un anneau mince à l'extrémité avant.
- lot-002, `t7640805` — valeur : A `4`, B `null` ; unite : A `tiges`, B `(vide)` ; precision : A `exacte`, B `(vide)`
  - A : Sur la vue cavalière, chaque poutre est faite de quatre tiges grises formant un fuseau qui se referme en pointe.
  - B : En vue cavalière, chaque poutre est faite de quatre tiges formant un fuseau qui se referme en pointe.
- lot-002, `t7640805` (passe 3) — aucun écart
  - A : Une flèche courbe rouge au-dessus du corps indique son sens de rotation.
  - B : Le schéma indique le sens de rotation du corps par une flèche courbe rouge placée au-dessus, vers l'avant.
- lot-002, `t7640805` — type : A `description`, B `relation`
  - A : En vol à voile, l'arche est placée devant le centre de la voile, le corps tourné vers la voile et la corolle à l'opposé.
  - B : L'arche est placée devant le centre de la voile, le corps tourné vers la voile et la corolle à l'opposé.
- lot-002, `t7640805` — type : A `grandeur`, B `description`
  - A : La barre d'échelle du schéma de l'arche à voile représente 20 km.
  - B : Le schéma de la voile comporte une barre d'échelle de 20 km.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `20`, B `null` ; unite : A `fois la corolle`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La hauteur de la voile est d'environ vingt fois celle de la corolle.
  - B : La hauteur de la voile est d'environ vingt fois celle de la corolle.
- lot-002, `t7640805` — unite : A `fentes`, B `(vide)`
  - A : Le centre de la voile présente un trou central puis sept fentes emboîtées à travers lesquelles on voit le ciel.
  - B : La partie centrale de la voile présente un trou central puis sept fentes en croissant emboîtées à travers lesquelles on voit le ciel.
- lot-002, `t7640805` — type : A `grandeur`, B `description` ; valeur : A `0.5`, B `null` ; unite : A `du diamètre de la voile`, B `(vide)` ; precision : A `arrondie`, B `(vide)`
  - A : La partie ajourée de la voile a un diamètre d'environ la moitié de celui de la voile.
  - B : La zone ajourée de la voile a un diamètre d'environ la moitié de celui de la voile.
- lot-002, `t7640805` — theme : A `propulsion`, B `variantes` ; unite : A `secteurs`, B `(vide)`
  - A : Sur le schéma de la voile, la corolle vue de face est un disque à environ douze secteurs avec un centre orange.
  - B : Vue de face, la corolle est un petit disque à rayons d'environ douze secteurs.
- lot-002, `t7640805` — theme : A `propulsion`, B `variantes`
  - A : Sur le schéma de la voile, la corolle est violet pâle et gris, à centre orange.
  - B : La corolle est violet pâle et gris, avec un centre orange.
- lot-002, `t7640805` — theme : A `geometrie_dimensions`, B `variantes`
  - A : Sur le schéma de la voile, le corps de l'arche est un court cylindre dépassant de la corolle vers la voile, fermé par un liseré clair.
  - B : Le corps de l'arche est un court cylindre dépassant de la corolle vers la voile, fermé par un liseré clair.
- lot-002, `t7640805` — theme : A `geometrie_dimensions`, B `variantes`
  - A : Sur le schéma de la voile, le diamètre du corps est un peu plus petit que celui de la corolle.
  - B : Le diamètre du corps est un peu plus petit que celui de la corolle.
- lot-002, `t7640805` — theme : A `geometrie_dimensions`, B `variantes`
  - A : Sur le schéma de la voile, le corps de l'arche est brun doré.
  - B : Sur le schéma de la voile, le corps de l'arche est brun doré.
- lot-073, `t42071033` — visuel : A `true`, B `false`
  - A : Dans la première conception, l'eau diffusait dans un sinus thermohalin où elle échangeait sa chaleur avec l'espace à travers l'épiderme.
  - B : Dans le premier principe, l'eau du sinus thermohalin échangeait sa chaleur avec l'espace à travers l'épiderme.
- lot-073, `t42071033` — theme : A `systemes_internes`, B `energie_thermique`
  - A : La circulation thermohaline envisagée au départ obligeait à désaliniser l'eau après l'échange de chaleur.
  - B : Dans le premier principe, l'eau refroidie devait ensuite être désalinisée.
- lot-073, `t42071033` — theme : A `systemes_internes`, B `energie_thermique`
  - A : L'auteur a essayé de désaliniser en faisant congeler l'eau des parois de sorte que la glace remonte naturellement.
  - B : Pour désaliniser, l'auteur a essayé d'imaginer des dispositifs où l'eau gèle et la glace remonte naturellement.
- lot-073, `t42071033` — theme : A `systemes_internes`, B `energie_thermique`
  - A : La désalinisation par congélation envisagée s'accompagnait d'un pompage mécanique ou naturel des saumures.
  - B : Dans les dispositifs de désalinisation par congélation envisagés, les saumures étaient pompées mécaniquement ou naturellement.
- lot-073, `t42071033` — origine : A `texte_et_image`, B `texte`
  - A : La première idée des plates-formes océaniques leur donnait la forme de cloches molles.
  - B : La première idée des plates-formes océaniques était des sortes de cloches molles.
- lot-073, `t42071033` — element : A `corolle`, B `arche` ; theme : A `energie_thermique`, B `protection`
  - A : L'arche reçoit un flux thermique énorme venant de l'arrière.
  - B : L'arche reçoit un flux thermique énorme venant de l'arrière.
- lot-073, `t42071033` — visuel : A `true`, B `false`
  - A : Un cône d'ombre est aménagé vers l'avant pour éviter que le flux thermique de l'arrière ne surchauffe le corps de l'arche.
  - B : Le cône d'ombre évite que le flux thermique de l'arrière ne brûle le corps de l'arche.
- lot-073, `t42071033` — visuel : A `true`, B `false`
  - A : Le cône d'ombre évite aussi que le flux thermique de l'arrière n'évapore la masse carburant.
  - B : Le cône d'ombre évite l'évaporation de la masse de carburant située à l'avant.
- lot-073, `t42071033` — visuel : A `true`, B `false`
  - A : Un radiateur s'étendant loin radialement de l'arche se retrouverait sous le flux thermique de l'arrière, ce qui l'exclut.
  - B : Un radiateur s'étendant loin radialement hors de l'arche se retrouverait sous le flux thermique de l'arrière.
- lot-073, `t42071033` — element : A `plateforme`, B `sol`
  - A : Sur le schéma ancien, le continent a une épaisseur de 10 m.
  - B : Le continent a une épaisseur de 10 m.
- lot-073, `t42071033` — element : A `plateforme`, B `sol`
  - A : Sur le schéma ancien, le continent a une densité de 3.
  - B : Le continent a une densité de 3.
- lot-073, `t42071033` — element : A `plateforme`, B `sol`
  - A : Les continents portent des reliefs peu élevés en forme de dômes aplatis, verts, larges d'environ une à deux cellules de ballast.
  - B : Le continent porte des reliefs en forme de dômes aplatis peu élevés, d'une largeur d'environ une à deux cellules de ballast.
- lot-073, `t42071033` — element : A `plateforme`, B `sol`
  - A : Le sol du continent est une bande mince, jaune, au dessus presque horizontal et au dessous épousant le haut des ballasts.
  - B : Le sol du continent est une bande au dessus presque horizontal dont le dessous épouse le haut des ballasts.
- lot-073, `t42071033` — element : A `plateforme`, B `sol`
  - A : Le sol du continent repose sur les ballasts d'air.
  - B : Le sol du continent repose sur les ballasts d'air.
- lot-073, `t42071033` — theme : A `habitat_interieur`, B `paroi_structure`
  - A : Les parois des ballasts d'air sont organiques, de type épiderme.
  - B : Les ballasts d'air ont des parois organiques du même type que l'épiderme.
- lot-073, `t42071033` — statut : A `abandonne`, B `envisage`
  - A : Les ballasts d'air sont des cellules en cloches juxtaposées sous le sol, à sommet arrondi, côtés quasi verticaux et base polygonale aplatie.
  - B : Les ballasts d'air sont des cellules en cloches à sommet arrondi, côtés quasi verticaux et base en polygone aplati.
- lot-073, `t42071033` — statut : A `abandonne`, B `envisage`
  - A : Les ballasts d'air sont dessinés en blanc très pâle avec un fin contour noir.
  - B : Les ballasts d'air sont représentés en blanc très pâle avec un fin contour noir.
- lot-073, `t42071033` — element : A `toron`, B `paroi`
  - A : La paroi sous l'océan est faite de torons organiques.
  - B : La paroi est faite de torons organiques.
- lot-073, `t42071033` — element : A `paroi_perimetrique`, B `paroi`
  - A : Sur le schéma ancien, la paroi en torons organiques a une épaisseur de 50 m.
  - B : La paroi en torons organiques a une épaisseur de 50 m.
- lot-073, `t42071033` — element : A `paroi_perimetrique`, B `paroi`
  - A : Sur le schéma ancien, la paroi en torons organiques a une densité de 0,8.
  - B : La paroi en torons organiques a une densité de 0,8.
- lot-073, `t42071033` — statut : A `abandonne`, B `envisage`
  - A : Sur le schéma ancien, l'épiderme est à une température de 10 °C.
  - B : La température de l'épiderme est de 10 °C.
- lot-073, `t42071033` (passe 3) — type : A `fonctionnement`, B `description` ; statut : A `abandonne`, B `envisage`
  - A : L'épiderme évacue la chaleur vers l'espace par rayonnement infrarouge.
  - B : Le rayonnement infrarouge part de l'épiderme vers l'espace, figuré par des flèches ondulées rouge orangé.
- lot-073, `t42071033` — statut : A `abandonne`, B `envisage`
  - A : La longueur d'onde du rayonnement infrarouge émis par l'épiderme est de 10 µm.
  - B : L'épiderme rayonne la chaleur dans l'infrarouge à une longueur d'onde de 10 µm.
- lot-073, `t42071033` (passe 3) — type : A `fonctionnement`, B `description`
  - A : L'eau chaude et dense plonge de l'océan jusqu'aux sinus thermohalins par un chenal situé entre deux ballasts et traversant la paroi.
  - B : Le chenal d'eau chaude passe entre deux ballasts et traverse l'océan et la paroi jusqu'au sinus.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : La corolle moteur a une longueur c de 6000 m.
  - B : La corolle moteur a une longueur c de 6000 m.
- lot-073, `t42071033` — visuel : A `true`, B `false`
  - A : La surface totale des parois du corps, Sp + 2 Sr, est de 498 km².
  - B : La surface totale des parois de l'arche est de 498 km².
- lot-073, `t42071033` — visuel : A `true`, B `false`
  - A : La paroi cylindrique du corps a une surface Sp de 314 km².
  - B : La surface Sp de la paroi cylindrique est de 314 km².
- lot-073, `t42071033` — visuel : A `true`, B `false`
  - A : Chaque fond rentrant du corps a une surface Sr de 92 km².
  - B : La surface Sr d'un fond rentrant est de 92 km².
- lot-073, `t42071033` — visuel : A `true`, B `false`
  - A : Le corps de l'arche a un volume V de 610 km³.
  - B : Le volume V du corps de l'arche est de 610 km³.
- lot-073, `t42071033` — unite : A `pétales`, B `(vide)`
  - A : La corolle moteur compte 12 pétales.
  - B : La corolle moteur compte 12 pétales moteurs.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion` ; visuel : A `true`, B `false`
  - A : Chaque pétale moteur a une surface Sm de 17 km².
  - B : La surface Sm d'un pétale moteur est de 17 km².
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion` ; visuel : A `true`, B `false`
  - A : Les douze pétales moteurs ont une surface totale de 204 km².
  - B : La surface des douze pétales moteurs est de 204 km².
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : La petite base d'un pétale moteur mesure 1790 m.
  - B : La petite base d'un pétale moteur mesure 1790 m.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : Un pétale moteur a une hauteur de 6000 m.
  - B : La hauteur d'un pétale moteur est de 6000 m.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `propulsion`
  - A : La grande base d'un pétale moteur mesure 3900 m.
  - B : La grande base d'un pétale moteur mesure 3900 m.
- lot-073, `t42071033` (passe 3) — aucun écart
  - A : La paroi extérieure du corps est droite, à distance constante R de l'axe sur la longueur L.
  - B : La paroi extérieure du corps est une paroi droite de longueur L située à la distance R de l'axe.
- lot-073, `t42071033` — element : A `mat`, B `nouveau:tracé axial`
  - A : Un tracé axial bleu en deux fuseaux très plats mis bout à bout dépasse nettement le corps de l'arche aux deux bouts.
  - B : Deux fuseaux très plats mis bout à bout sont tracés en bleu sur l'axe et dépassent nettement le corps aux deux bouts.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `carburant`
  - A : Le bouclier carburant s'évase en cône depuis le bout avant du moyeu jusqu'au bord avant du corps, puis se resserre légèrement en tronc de cône jusqu'à une face avant plate.
  - B : Le bouclier carburant se termine par une face avant plate.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `carburant`
  - A : Le bouclier carburant a un diamètre égal ou très voisin de celui du corps.
  - B : Le bouclier carburant a un diamètre égal ou très voisin de celui du corps à l'aplomb du bord avant.
- lot-073, `t42071033` — theme : A `geometrie_dimensions`, B `carburant`
  - A : Le bouclier carburant dépasse le bord avant du corps d'environ six dixièmes de la longueur du corps.
  - B : Le bouclier carburant dépasse le bord avant du corps d'environ six dixièmes de la longueur du corps.
- lot-073, `t42071337` — visuel : A `true`, B `false`
  - A : Sur l'arche, toute surface de radiateur placée en regard d'une surface chaude serait de la masse perdue pour rien.
  - B : Une surface de radiateur placée en regard d'une surface chaude est de la masse perdue pour rien.
- lot-127, `fs-1798321` — type : A `grandeur`, B `hypothese_calcul`
  - A : L'accélération de la pesanteur au sol de l'Arche est de 9,81 m/s².
  - B : L'accélération de la pesanteur au sol de l'arche est de 9,81 m/s².
- lot-127, `fs-1798321` — element : A `corps`, B `arche`
  - A : La gravité dans l'Arche décroît de 9,81 m/s² au sol jusqu'à zéro quand l'altitude atteint le rayon R.
  - B : Dans l'arche, la pesanteur décroît de 9,81 m/s² au sol à zéro quand l'altitude atteint le rayon R du cylindre.
- lot-127, `fs-1798321` — element : A `corps`, B `arche`
  - A : La gravité en un point de l'Arche est le produit du carré de la vitesse angulaire par la distance à l'axe, soit g(z) = ω²(R−z) à l'altitude z au-dessus du plancher.
  - B : Dans l'arche, la pesanteur en un point est le produit du carré de la vitesse angulaire par la distance à l'axe.
- lot-127, `fs-1798321` — theme : A `ecosysteme_climat`, B `energie_thermique`
  - A : Plus on extrait de chaleur par le toit froid de l'Arche, plus le contraste thermique intérieur est marqué.
  - B : Plus on pompe de calories sur le toit froid de l'arche, meilleur est le contraste.
- lot-127, `fs-1798321` (passe 3) — aucun écart
  - A : La pression de l'air dans l'Arche décroît avec l'altitude selon P(z) = P0 exp(−(M g0/RT) z (1 − z/2R)).
  - B : La pression dans l'arche suit, en fonction de l'altitude z, la loi P(z) = P0 exp(−(M g0/RT) z (1 − z/2R)).
- lot-127, `fs-1798321` — element : A `corps`, B `moyeu`
  - A : Le moyeu de l'Arche se trouve à 5000 m d'altitude au-dessus du sol.
  - B : Le moyeu de l'arche se trouve à une altitude de 5000 m au-dessus du sol.
- lot-127, `fs-1798321` — precision : A `exacte`, B `arrondie`
  - A : La pression au moyeu de l'Arche équivaut à celle qui règne sur Terre à 2500 m d'altitude.
  - B : Au moyeu de l'arche règne une pression équivalente à celle de l'altitude 2500 m sur Terre.
- lot-127, `fs-1798374` — theme : A `ecosysteme_climat`, B `rotation_gravite`
  - A : Les mouvements de l'air dans l'Arche subissent l'accélération de Coriolis et la force centrifuge.
  - B : Outre la force de Coriolis, l'air en mouvement dans l'arche est soumis à la force centrifuge.
- lot-127, `fs-1798415` — type : A `relation`, B `description`
  - A : L'anneau solaire forme un manchon intérieur autour du moyeu.
  - B : La source de lumière de l'arche est un anneau solaire qui forme un manchon intérieur autour du moyeu.
- lot-127, `fs-1798415` — theme : A `ecosysteme_climat`, B `energie_thermique`
  - A : En première approximation, seul le sol de l'Arche est chauffé par la lumière, et l'air ne l'est ensuite que par contact avec le sol.
  - B : En première approximation, l'air de l'arche est transparent : seul le sol est chauffé par la source lumineuse.
- lot-127, `fs-1798415` — theme : A `eclairage`, B `energie_thermique`
  - A : Un spectre uniquement optique limiterait l'émission infrarouge dans la fenêtre d'absorption des gaz à effet de serre de l'atmosphère de l'Arche.
  - B : Un spectre non thermique des LED permettrait de limiter l'émission infrarouge dans la fenêtre d'absorption des gaz à effet de serre de l'atmosphère de l'arche.
- lot-127, `fs-1798415` — theme : A `ecosysteme_climat`, B `energie_thermique`
  - A : Le transport de la chaleur dans l'air de l'Arche est envisagé comme un transport par diffusion.
  - B : L'auteur envisage le transport de chaleur dans l'atmosphère de l'arche comme un transport par diffusion.
- lot-127, `fs-1798428` — element : A `trajet`, B `arche`
  - A : L'Arche quitte la Terre et le système solaire définitivement.
  - B : L'arche quitte définitivement la Terre et le système solaire.
- lot-127, `fs-1798428` — type : A `justification`, B `fonction` ; element : A `compartiment_climatique`, B `arche`
  - A : L'Arche a plusieurs zones climatiques parce qu'on veut emmener la diversité écosystémique la plus complète possible.
  - B : L'arche doit emmener la diversité écosystémique la plus complète possible.
- lot-127, `fs-1798428` — visuel : A `true`, B `false`
  - A : Le climat de l'Arche doit être stabilisé naturellement, sans appareil frigorifique, pompe ni ventilateur.
  - B : Le climat de l'arche doit être stabilisé naturellement, sans appareil frigorifique.
- lot-127, `fs-1798428` — element : A `voile_climatique`, B `ocean`
  - A : Un cloisonnement de l'océan et de l'atmosphère est éventuellement prévu pour stabiliser le climat.
  - B : Un cloisonnement de l'océan, le plus discret possible, est envisagé pour stabiliser le climat.
- lot-127, `fs-1798790` — element : A `centrale_fusion`, B `arche` ; theme : A `energie_thermique`, B `propulsion`
  - A : L'Arche, comme tout trajet interstellaire, nécessite la maîtrise de la fusion thermonucléaire.
  - B : L'arche, comme tout concept de trajet interstellaire, nécessite la maîtrise de la fusion thermonucléaire.
- lot-127, `fs-1798790` — type : A `fonctionnement`, B `relation` ; theme : A `ecosysteme_climat`, B `energie_thermique`
  - A : Le circuit de production d'énergie de l'Arche utilise l'eau de condensation pour alimenter un système de précipitation.
  - B : Le circuit de production d'énergie de l'arche utilise l'eau de condensation pour alimenter un système de précipitation.
- lot-127, `fs-1798790` — element : A `paroi`, B `arche`
  - A : Dans l'Arche, la chaleur de cogénération ne sert pas au chauffage, car on cherche au contraire à refroidir la structure.
  - B : Le chauffage n'intéresse pas l'arche : on cherche au contraire à refroidir la structure.
- lot-127, `fs-1798790` — visuel : A `false`, B `true`
  - A : La vapeur produite en masse par le circuit d'énergie, en se condensant, sert à faire pleuvoir dans l'Arche.
  - B : La vapeur cogénérée en masse sert, en se condensant, à faire pleuvoir dans l'arche.
- lot-127, `fs-1798790` — element : A `paroi`, B `centrale_fusion`
  - A : L'eau de refroidissement des centrales passe par le refroidissement de la structure, ce qui évite de construire des radiateurs supplémentaires dans le vide.
  - B : Le refroidissement des centrales passe par celui de la structure déjà en place, au lieu de radiateurs supplémentaires dans le vide.
- lot-127, `fs-1798790` — element : A `centrale_fusion`, B `moyeu`
  - A : La production d'énergie électrique est réalisée au moyeu de l'Arche.
  - B : La production d'énergie électrique est réalisée au moyeu de l'arche.
- lot-127, `fs-1798790` — type : A `description`, B `grandeur` ; theme : A `systemes_internes`, B `energie_thermique` ; valeur : A `null`, B `1` ; unite : A `(vide)`, B `unité par segment` ; precision : A `(vide)`, B `exacte`
  - A : On prévoit une unité de production d'énergie par segment de l'Arche.
  - B : On prévoit une unité de production d'électricité par segment de l'arche.
- lot-127, `fs-1798790` — theme : A `systemes_internes`, B `energie_thermique`
  - A : La production d'énergie est une grosse activité dont il vaut mieux faciliter l'accès, en la plaçant au moyeu.
  - B : La production d'énergie, grosse activité, est placée au moyeu pour en faciliter l'accès.
- lot-127, `fs-1798790` — type : A `fonctionnement`, B `description`
  - A : Avec la réaction D-D, l'énergie de fusion est emportée par des neutrons.
  - B : La réaction de fusion envisagée est la réaction D-D, dont l'énergie est en partie emportée par des neutrons.
- lot-127, `fs-1798790` — statut : A `envisage`, B `affirme`
  - A : Les neutrons de fusion sont thermalisés et leur énergie est transférée à un caloporteur.
  - B : Les neutrons de fusion sont thermalisés et leur énergie est transférée à un caloporteur.
- lot-127, `fs-1798790` — statut : A `envisage`, B `affirme`
  - A : Le caloporteur qui reçoit l'énergie des neutrons est à une température d'environ 1800 K.
  - B : Le caloporteur des centrales de l'arche est à haute température, environ 1800 K.
- lot-127, `fs-1798790` — statut : A `envisage`, B `affirme`
  - A : Le caloporteur ionisé est injecté dans la tuyère MHD, puis le cycle est fermé.
  - B : Le caloporteur ionisé est injecté dans la tuyère MHD, puis le cycle est fermé.
- lot-127, `fs-1798790` — unite : A `rendement`, B `(vide)` ; statut : A `envisage`, B `affirme`
  - A : Le rendement de la filière à neutrons et caloporteur est de l'ordre de 0,5 à 0,6.
  - B : Le rendement de la filière neutrons est de l'ordre de 0,5 à 0,6.
- lot-127, `fs-1798790` — statut : A `envisage`, B `affirme`
  - A : Pour les particules chargées (alpha), aucun échangeur thermique ni étage d'ionisation n'est nécessaire : le flux passe directement par la conversion MHD.
  - B : Le flux de particules alpha passe directement par la conversion MHD.
- lot-127, `fs-1798790` — unite : A `rendement`, B `(vide)` ; statut : A `envisage`, B `affirme`
  - A : Le rendement théorique de la conversion MHD des particules chargées est supérieur à 0,7.
  - B : Le rendement théorique de conversion des particules chargées est supérieur à 0,7.
- lot-127, `fs-1798790` — unite : A `rendement`, B `(vide)` ; statut : A `affirme`, B `envisage`
  - A : Le rendement global retenu par prudence, conversion électricité-lumière par les diodes comprise, est de 0,6.
  - B : De façon conservative, en comptant la conversion électricité-lumière par les diodes, le rendement global est pris égal à 0,6.
- lot-127, `fs-1798790` — visuel : A `false`, B `true`
  - A : L'éclairage de l'intérieur de l'Arche demande environ 125 GW lumineux.
  - B : L'éclairage de l'intérieur de l'arche demande environ 125 GW lumineux.
- lot-127, `fs-1798790` — theme : A `energie_thermique`, B `eclairage`
  - A : En comptant les pertes, l'éclairage de l'Arche demande 210 GW.
  - B : L'éclairage de l'arche demande 210 GW en comptant les pertes.
- lot-127, `fs-1798790` — type : A `relation`, B `fonctionnement`
  - A : La vapeur issue de l'ébullition remplit l'espace interparois.
  - B : Après ébullition, la vapeur d'eau remplit l'espace interparois.
- lot-127, `fs-1798790` — type : A `fonctionnement`, B `description`
  - A : L'espace interparois est maintenu au point de rosée.
  - B : L'espace interparois est maintenu au point de rosée.
- lot-127, `fs-1798790` — type : A `fonctionnement`, B `description`
  - A : De l'eau circule dans les torons en circuit hydraulique fermé.
  - B : L'eau des torons circule en circuit hydraulique fermé.
- lot-127, `fs-1798790` — theme : A `systemes_internes`, B `energie_thermique`
  - A : La charge ionique de l'eau des torons permet un pompage MHD par induction à travers les parois.
  - B : La légère charge ionique de l'eau permet de la pomper par induction MHD à travers les parois.
- lot-127, `fs-1798790` — theme : A `systemes_internes`, B `energie_thermique`
  - A : Le pompage MHD dans la partie haute compense seulement les pertes de charge.
  - B : Le pompage MHD dans la partie haute compense simplement les pertes de charge.
- lot-127, `fs-1798790` — type : A `fonctionnement`, B `fonction` ; visuel : A `false`, B `true`
  - A : Les torons rayonnent leur énergie dans le vide.
  - B : Les torons rayonnent leur énergie dans le vide.
- lot-127, `fs-1798790` — element : A `interparoi`, B `compartiment_climatique`
  - A : L'eau perdue par ébullition retombe en précipitations dans l'Arche, complétant le système climatique.
  - B : L'eau perdue par ébullition retombe en précipitations dans l'arche, ce qui complète le système climatique.
- lot-127, `fs-1798790` — element : A `centrale_fusion`, B `ocean`
  - A : La séparation entre l'eau du cycle de refroidissement et l'eau océanique est la partie du cycle qui n'est pas encore au point.
  - B : La séparation entre l'eau des précipitations et l'eau océanique est la partie du cycle qui n'est pas au point.
- lot-127, `fs-1798790` — element : A `centrale_fusion`, B `toron` ; theme : A `systemes_internes`, B `energie_thermique`
  - A : L'eau est réinjectée à haute pression en bas du cycle pour fermer le cycle de la matière.
  - B : La réinjection de l'eau en bas du cycle ferme le cycle de la matière.
- lot-127, `fs-1798790` — element : A `centrale_fusion`, B `toron` ; theme : A `systemes_internes`, B `energie_thermique`
  - A : La pression de réinjection de l'eau en bas du cycle est de 250 bars.
  - B : L'eau est réinjectée à haute pression, 250 bars, en bas du cycle.
- lot-127, `fs-1798790` — type : A `justification`, B `description`
  - A : L'Arche doit utiliser une propulsion par éjection de matière, une propulsion warp drive n'étant pas réaliste.
  - B : La propulsion de l'arche se fait par éjection de matière.
- lot-127, `fs-1802216` — type : A `justification`, B `fonction`
  - A : La surface de l'Arche doit recevoir ce qu'il faut pour la photosynthèse tout en étant chauffée le moins possible.
  - B : L'éclairage doit fournir à la surface de l'arche tout ce qu'il faut pour la photosynthèse, en chauffant le moins possible.
- lot-127, `fs-1802216` — type : A `relation`, B `fonctionnement`
  - A : Toute la chaleur injectée dans l'Arche doit finalement être évacuée dans l'espace par l'épiderme.
  - B : Toute calorie injectée dans l'arche doit finalement être évacuée dans l'espace par l'épiderme.
- lot-127, `fs-1802216` — theme : A `energie_thermique`, B `paroi_structure`
  - A : L'intérieur de l'Arche est un cocon séparé de l'espace par une muraille de bois.
  - B : L'arche est un cocon séparé de l'espace par une muraille de bois.
- lot-127, `fs-1802216` — element : A `paroi`, B `arche`
  - A : La difficulté thermique de l'Arche n'est pas de la chauffer mais de la refroidir.
  - B : La difficulté thermique de l'arche n'est pas de la chauffer mais de la refroidir.
- lot-127, `fs-1802216` — type : A `fonctionnement`, B `fonction`
  - A : Le refroidissement de l'Arche est assuré par la circulation de l'eau dans les torons.
  - B : La circulation de l'eau dans les torons sert à refroidir l'arche.
- lot-127, `fs-1802216` — type : A `justification`, B `fonction`
  - A : La circulation d'eau dans les torons est de toute façon nécessaire à la nutrition de la paroi vivante.
  - B : La circulation d'eau dans les torons est de toute façon nécessaire à la nutrition de la paroi vivante.
- lot-127, `fs-1802216` — visuel : A `false`, B `true`
  - A : La surface d'émission du manchon solaire peut rester froide.
  - B : La surface d'émission du manchon solaire peut rester froide.
- lot-127, `fs-1802216` — theme : A `energie_thermique`, B `eclairage` ; unite : A `rendement`, B `(vide)`
  - A : Le rendement de la conversion électricité-lumière du manchon solaire est supérieur à 0,90.
  - B : La conversion d'électricité en lumière du manchon solaire a un rendement supérieur à 0,90.
- lot-127, `fs-1802234` — element : A `corps`, B `chantier` ; theme : A `ecosysteme_climat`, B `construction_croissance`
  - A : L'oxygène de l'atmosphère de l'Arche sera produit par photosynthèse, c'est-à-dire par photolyse de l'eau.
  - B : L'oxygène de l'atmosphère de l'arche sera produit par photosynthèse, c'est-à-dire par photolyse de l'eau.
- lot-127, `fs-1802574` — theme : A `ecosysteme_climat`, B `energie_thermique`
  - A : En haute altitude, l'atmosphère de l'Arche est refroidie lentement au contact des parois latérales.
  - B : En haute altitude, l'atmosphère serait refroidie lentement au contact des parois latérales.
- lot-127, `fs-1802574` — type : A `fonctionnement`, B `description`
  - A : Des nuages pourraient se former près des parois latérales en haute altitude.
  - B : Des nuages pourraient se former en haute altitude près des parois latérales.
- lot-127, `fs-1802586` — visuel : A `false`, B `true`
  - A : La surface d'émission du manchon solaire peut rester froide.
  - B : La surface d'émission du manchon solaire peut rester froide.
- lot-127, `fs-1802586` — theme : A `energie_thermique`, B `eclairage` ; unite : A `rendement`, B `(vide)`
  - A : Le rendement de la conversion électricité-lumière du manchon solaire est supérieur à 0,90.
  - B : La conversion électricité-lumière du manchon solaire est supérieure à 0,90.
- lot-127, `fs-1944944` — element : A `source_lumineuse`, B `moyeu` ; visuel : A `true`, B `false`
  - A : La puissance produite au moyeu est transmise à un anneau solaire intérieur.
  - B : La puissance produite au Moyeu est transmise à l'anneau solaire intérieur.
- lot-127, `fs-1944944` — theme : A `geometrie_dimensions`, B `eclairage`
  - A : L'anneau solaire intérieur mesure 1200 m de long.
  - B : L'anneau solaire intérieur a une longueur de 1200 m.
- lot-127, `fs-1944944` — theme : A `geometrie_dimensions`, B `eclairage`
  - A : L'anneau solaire intérieur a un diamètre de 900 m.
  - B : L'anneau solaire intérieur a un diamètre de 900 m.
- lot-127, `fs-1944944` (passe 2) — aucun écart
  - A : Vu du sol, le rectangle du soleil de l'Arche a une longueur angulaire de 14°.
  - B : Vu du sol, le rectangle lumineux de l'anneau solaire mesure 14° de long.
- lot-127, `fs-1944944` — visuel : A `false`, B `true`
  - A : Le soleil de l'Arche transmet la même puissance lumineuse que le Soleil, répartie sur une étendue 180 fois plus grande.
  - B : L'anneau solaire transmet la même puissance lumineuse que le Soleil.
- lot-127, `fs-1944944` — type : A `fonctionnement`, B `question_ouverte` ; statut : A `envisage`, B `affirme`
  - A : On peut regarder de face le soleil de l'Arche sans que ce soit blessant pour les yeux.
  - B : La possibilité de regarder de face la source lumineuse de l'arche sans se blesser les yeux reste à confirmer.

## Faits présents d'un seul côté (86)

Oublis possibles d'un côté, ou fait cité ailleurs que son pendant.

### lot-001, `t7640805`

- **A seul** (description, `arche`, texte) : L'Arche est comparée à la première cellule vivante dans l'océan archéen, point de départ d'une propagation.
  - citation : « L'Arche serait comme la première cellule vivante dans l'océan archéen... »
- **A seul** (description, `arche`, texte) : Tout moyen de voyage exotique, comme la distorsion spatiale (warp drive), est écarté de la conception de l'Arche.
  - citation : « en repoussant tout moyen exotique (warp drive ou autre pour ceux qui connaissent) »
- **B seul** (fonction, `arche`, texte) : L'Arche doit être à elle seule son propre référentiel, et non être pensée par rapport à la civilisation terrestre.
  - citation : « alors il faut que l'Arche soit à elle toute seule le référentiel »

### lot-002, `t7640805`

- **A seul** (hypothese_calcul, `sinus\_thermohalin`, texte) : La puissance à dissiper par rayonnement est de 130 GW.
  - citation : « avec P puissance dissipée 130 GW »
- **B seul** (nom, `bouclier\_carburant`, texte) : Le concept d'« ice rocket » est celui où l'hydrogène et le deutérium congelés servent à la fois de réacteur, de tuyère, de combustible et d'écran.
  - citation : « Un concept intéressant est celui de "ice rocket" »
- **B seul** (description, `variantes\_propulsion`, texte) : La voile solaire serait une structure aluminisée.
  - citation : « On peut imaginer des structures aluminisées »
- **B seul** (description, `bouclier\_carburant`, texte) : La partie carburant de l'arche comprend notamment D, H, Li et B11.
  - citation : « En dehors de la partie carburant (D, H, Li, B11...) »
- **B seul** (description, `arche`, image) : Le schéma d'ensemble de l'arche est signé « design by Gilgamesh ».
  - citation : « design by Gilgamesh »
- **B seul** (description, `paroi\_perimetrique`, image) : Le pourtour plat du diabolo porte l'océan à son intérieur.
  - citation : « son pourtour plat porte l'océan à l'intérieur »
- **B seul** (relation, `palier`, image) : Les parties fixes sont raccordées à la partie tournante par des paliers.
  - citation : « Seule la partie orange tourne ; l'axe, les poutres, les anneaux de carburant et le moteur sont fixes, raccordés par des paliers »
- **B seul** (description, `mat`, image) : De chaque côté du corps, une poutre en fuseau prolonge l'axe.
  - citation : « De chaque côté, une poutre en fuseau prolonge l'axe. »
- **B seul** (relation, `bouclier\_carburant`, image) : Un anneau plat de carburant est suspendu par haubans devant chaque bout du corps.
  - citation : « Un anneau plat de carburant est suspendu par haubans devant chaque bout du corps. »
- **B seul** (description, `corolle`, image) : La corolle est conique, plus large que le corps et évasée vers l'arrière.
  - citation : « la corolle conique, plus large que le corps et évasée vers l'arrière »
- **B seul** (relation, `corolle`, image) : La corolle est haubanée à la pointe de la poutre arrière.
  - citation : « est haubanée à la pointe de la poutre arrière »
- **B seul** (nom, `moteur`, image) : Le schéma étiquette l'« anneau moteur » de la propulsion.
  - citation : « \| anneau moteur \| »
- **B seul** (description, `paroi`, image) : La paroi du diabolo a en coupe un contour fermé à deux lobes symétriques par rapport à l'axe.
  - citation : « contour fermé à deux lobes symétriques par rapport à l'axe »
- **B seul** (description, `corps`, image) : La longueur du diabolo est à peu près égale à son diamètre.
  - citation : « longueur à peu près égale au diamètre (section « carrée ») »
- **B seul** (relation, `paroi\_radiale`, image) : De chaque bout du diabolo, les fonds rentrants partent du bord extérieur et arrivent aux extrémités du moyeu.
  - citation : « partent du bord extérieur et arrivent aux extrémités du moyeu »
- **B seul** (description, `paroi\_radiale`, image) : Les fonds rentrants sont de couleur orange.
  - citation : « laissant le moyeu au milieu ; aspect : orange »
- **B seul** (description, `ocean`, image) : En coupe, l'océan suit deux segments droits parallèles à l'axe.
  - citation : « deux segments droits parallèles à l'axe »
- **B seul** (description, `moyeu`, image) : Le moyeu est un cylindre creux, vu en coupe comme deux rectangles longs de part et d'autre de l'axe.
  - citation : « deux rectangles longs de part et d'autre de l'axe (cylindre creux) »
- **B seul** (description, `mat`, image) : L'axe et les poutres sont représentés en filaire gris.
  - citation : « poutres symétriques ; aspect : filaire gris »
- **B seul** (nom, `bouclier\_carburant`, image) : Le schéma étiquette « anneau carburant (LiH...) » les anneaux de carburant.
  - citation : « anneau carburant (LiH...) \| paroi »
- **B seul** (description, `bouclier\_carburant`, image) : Le schéma montre deux anneaux de carburant plats, vus sur la tranche en segments au-dessus et au-dessous de l'axe.
  - citation : « deux anneaux plats vus sur la tranche »
- **B seul** (description, `moteur`, image) : L'anneau moteur est en arrière du diabolo, petit bord côté diabolo.
  - citation : « en arrière du diabolo, petit bord côté diabolo »
- **B seul** (description, `moteur`, image) : L'anneau moteur est dessiné d'un trait gris épais.
  - citation : « trait gris épais »
- **B seul** (description, `corolle`, image) : Le jet de plasma est représenté en violet très pâle.
  - citation : « violet très pâle »
- **B seul** (description, `corolle`, image) : La corolle est montrée ouverte d'un large secteur qui laisse voir le corps, probablement par choix de dessin.
  - citation : « secteur manquant qui laisse voir le corps (choix de dessin probable) »
- **B seul** (description, `bouclier\_carburant`, image) : L'anneau de carburant arrière se place entre la corolle et la face arrière du diabolo.
  - citation : « entre la corolle et la face arrière du diabolo »
- **B seul** (description, `corps`, image) : L'enveloppe cylindrique du corps est beige translucide avec un liseré orange au bord.
  - citation : « beige translucide ; liseré orange au bord »
- **B seul** (description, `bouclier\_carburant`, image) : L'anneau de carburant avant est violet.
  - citation : « à l'extrémité droite ; aspect : violet »
- **B seul** (nom, `mat`, image) : Le schéma étiquette la « poutre arrière » de l'arche.
  - citation : « \| poutre arrière \| »
- **B seul** (nom, `cables`, image) : Le schéma étiquette des « haubans ».
  - citation : « \| haubans \| »
- **B seul** (nom, `palier`, image) : Le schéma étiquette les « paliers ».
  - citation : « \| paliers \| »
- **B seul** (nom, `corolle`, image) : Le schéma étiquette l'« éjection plasma » à l'arrière de l'arche.
  - citation : « \| éjection plasma \| »
- **B seul** (nom, `paroi`, image) : Le schéma étiquette la « paroi » du corps.
  - citation : « \| paroi \| »
- **B seul** (nom, `moyeu`, image) : Le schéma étiquette le « moyeu ».
  - citation : « \| moyeu \| »
- **B seul** (nom, `ocean`, image) : Le schéma étiquette l'« océan » à l'intérieur du corps.
  - citation : « \| océan \| »
- **B seul** (nom, `corps`, image) : Le schéma étiquette l'« atmosphère » à l'intérieur du corps.
  - citation : « \| atmosphère \| »
- **B seul** (description, `cables`, image) : Les haubans sont représentés par de fins pointillés gris.
  - citation : « aspect : gris pointillé fin »
- **B seul** (relation, `variantes\_propulsion`, image) : Dans la variante à voile, l'arche, minuscule, est attelée à une immense voile circulaire.
  - citation : « L'arche, minuscule, attelée à une immense voile circulaire »
- **B seul** (description, `variantes\_propulsion`, image) : Aucun hauban ni liaison entre l'arche et la voile n'est dessiné.
  - citation : « Aucun hauban ni liaison entre l'arche et la voile n'est dessiné. »

### lot-073, `t42071033`

- **A seul** (description, `ocean`, image) : L'océan s'étend sous les ballasts et remonte à côté d'eux jusqu'au niveau du sol des continents, avec une surface plane horizontale.
  - citation : « l'océan s'étend sous les ballasts et affleure à droite jusqu'au niveau du sol »
- **A seul** (description, `paroi`, image) : Sous l'océan, une couche grise mince à bord supérieur ondulé, non légendée, précède la paroi en torons.
  - citation : « couche grise sous l'océan ; contour : bande à bord supérieur ondulé »
- **A seul** (description, `paroi`, image) : Le motif de la coque (ballasts, torons, festons de l'épiderme) est périodique.
  - citation : « Le motif (ballasts, torons, festons) est périodique. »
- **B seul** (nom, `arche`, image) : Le schéma en coupe nomme le vaisseau « Arche interstellaire ».
  - citation : « Arche interstellaire : vue en coupe »
- **B seul** (fonctionnement, `sinus\_thermohalin`, image) : L'eau chaude et dense plonge de l'océan vers les sinus thermohalins.
  - citation : « plongée de l'eau chaude et dense »
- **B seul** (description, `sol`, image) : Les reliefs du continent sont verts, vert clair ou vert dégradé sombre.
  - citation : « aspect : vert clair à gauche, vert dégradé sombre au centre »
- **B seul** (description, `sol`, image) : Le sol du continent est interrompu par un entonnoir d'eau et s'arrête au bord de l'océan.
  - citation : « interrompue par un entonnoir d'eau à gauche et s'arrêtant à droite sur l'océan »
- **B seul** (description, `sol`, image) : La bande de sol est beaucoup plus mince que la couche des ballasts.
  - citation : « proportion : beaucoup plus mince que la couche de ballasts »
- **B seul** (description, `sol`, image) : Le sol du continent est représenté en jaune à trame pointillée.
  - citation : « aspect : jaune à trame pointillée »
- **B seul** (description, `nouveau:écluse d'eau de mer`, image) : L'écluse d'eau de mer est en surface, au bout d'un plan d'eau central, entre un relief et l'océan.
  - citation : « position : en surface, au bout du plan d'eau central, entre le dôme sombre et l'océan de droite »
- **B seul** (description, `nouveau:écluse d'eau de mer`, image) : L'écluse d'eau de mer est dessinée en gris au trait noir.
  - citation : « aspect : gris, trait noir »
- **B seul** (description, `sinus\_thermohalin`, image) : Le conduit du chenal d'eau chaude est beaucoup plus étroit qu'une cellule de ballast.
  - citation : « proportion : conduit beaucoup plus étroit qu'une cellule »
- **B seul** (description, `sinus\_thermohalin`, image) : Le chenal d'eau chaude est représenté en bleu clair translucide.
  - citation : « aspect : bleu clair translucide »
- **B seul** (description, `ballast`, image) : Les ballasts d'air sont placés côte à côte sous le sol.
  - citation : « position : sous le sol, côte à côte »
- **B seul** (description, `ballast`, image) : Les ballasts d'air sont environ cinq fois plus hauts que la bande de sol.
  - citation : « proportion : environ cinq fois plus hautes que la bande de sol »
- **B seul** (description, `ocean`, image) : L'océan occupe toute la hauteur à côté des ballasts et se prolonge sous eux, au-dessus de la paroi.
  - citation : « occupe toute la hauteur à droite des ballasts et se prolonge sous eux, au-dessus de la paroi »
- **B seul** (description, `ocean`, image) : La surface de l'océan est au niveau du sol du continent.
  - citation : « proportion : surface au niveau du sol du continent »
- **B seul** (description, `ocean`, image) : L'océan est représenté en dégradé du bleu clair en haut au bleu foncé en bas.
  - citation : « aspect : dégradé bleu clair en haut vers bleu foncé en bas »
- **B seul** (description, `nouveau:couche grise sous l'océan`, image) : Une couche mince grise, à bord supérieur ondulé et sans légende, sépare l'océan de la première rangée de torons.
  - citation : « bande à bord supérieur ondulé ; position : entre l'océan et la première rangée de torons, sans légende ; proportion : mince ; aspect : gris uni »
- **B seul** (relation, `paroi`, image) : La paroi en torons s'étend sur toute la largeur de la coupe, sous l'océan et au-dessus des sinus thermohalins.
  - citation : « sous l'océan, au-dessus des sinus, sur toute la largeur »
- **B seul** (description, `paroi`, image) : La paroi en torons est dessinée avec une épaisseur comparable à celle des ballasts.
  - citation : « épaisseur dessinée comparable à celle des ballasts »
- **B seul** (description, `sinus\_thermohalin`, image) : Le sinus thermohalin est représenté en bleu translucide.
  - citation : « aspect : bleu translucide »
- **B seul** (description, `epiderme`, image) : L'épiderme est la limite extérieure de la coque.
  - citation : « position : limite extérieure, tout en bas »
- **B seul** (description, `epiderme`, image) : L'épiderme est très mince par rapport à la paroi.
  - citation : « proportion : très mince devant la paroi »
- **B seul** (description, `epiderme`, image) : L'épiderme est représenté par un trait noir fin.
  - citation : « aspect : trait noir fin »
- **B seul** (description, `sinus\_thermohalin`, image) : La plongée de l'eau chaude est figurée par une grosse flèche bleu foncé dégradé allant de l'océan au sinus.
  - citation : « grosse flèche verticale pointant vers le bas ; position : à gauche, dans le prolongement du chenal, de l'océan au sinus ; aspect : bleu foncé dégradé »
- **B seul** (description, `sinus\_thermohalin`, image) : Le retour de l'eau est figuré par une grosse flèche bleue ascendante allant du sinus à l'océan.
  - citation : « grosse flèche verticale pointant vers le haut ; position : au centre droit, du sinus à l'océan »
- **B seul** (description, `moyeu`, image) : Le volume rectangulaire du moyeu est plus court que lui (environ trois quarts) et environ moitié moins haut.
  - citation : « plus court que le moyeu (environ trois quarts) et environ moitié moins haut »
- **B seul** (description, `moyeu`, image) : Le volume rectangulaire du moyeu est dessiné à contour turquoise et fond très pâle.
  - citation : « aspect : contour turquoise, fond très pâle »
- **B seul** (description, `corolle`, image) : La corolle motrice est à l'arrière de l'arche et le bouclier carburant à l'avant.
  - citation : « corolle moteur à gauche (arrière), bouclier carburant à droite (avant) »
- **B seul** (description, `corolle`, image) : La longueur de la corolle vaut 0,6 fois celle du corps.
  - citation : « soit 0,6 fois la longueur du corps »
- **B seul** (description, `corolle`, image) : La corolle moteur est dessinée en trait rouge épais.
  - citation : « aspect : trait rouge épais »
- **B seul** (description, `bouclier\_eau`, image) : Le bouclier d'eau est placé juste en arrière du fond rentrant arrière et s'étend de près de l'axe au bord du corps.
  - citation : « segment vertical allant de près de l'axe au coin du corps ; position : juste en arrière (à gauche) du fond gauche »

### lot-127, `fs-1798321`

- **B seul** (description, `sol`, texte) : Le sol de l'arche est le plancher du cylindre, à partir duquel se mesure l'altitude.
  - citation : « et z l'altitude en partant du sol (plancher du cylindre). »
- **B seul** (fonctionnement, `corps`, texte) : Pour le calcul de la pression dans l'arche, le potentiel de gravité s'exprime comme une altitude équivalente H = z (1 − z/2R).
  - citation : « \[TEX\]\\int dH = z - \\frac{z^2}{2R}\\ =\\ z \\left(1\\ -\\ \\frac{z}{2R}\\right)\[/TEX\] »

### lot-127, `fs-1798374`

- **A seul** (question_ouverte, `corps`, texte) : La circulation de l'air dans l'Arche reste à évaluer au moins qualitativement, faute de moyen de simulation.
  - citation : « Y'a t'il quand même moyen d'arriver à un raisonnement qualitativement pertinent en ayant une démarche de calcul "perturbatif" ? »

### lot-127, `fs-1798415`

- **B seul** (fonctionnement, `corps`, texte) : L'air de l'arche n'est chauffé qu'ensuite, par contact avec le sol, comme sur Terre.
  - citation : « et l'air ensuite seulement par contact avec le sol, comme sur Terre. »

### lot-127, `fs-1798428`

- **A seul** (description, `compartiment\_climatique`, texte) : L'intérieur de l'Arche doit comporter à la fois une forêt équatoriale.
  - citation : « c'est un sacré défis d'avoir à la fois une forêt équatoriale »
- **B seul** (description, `compartiment\_climatique`, texte) : La stabilisation du climat de l'arche doit se faire sans ventilateur.
  - citation : « ni pompe, ni ventilateur ni autre horreurs de ce genre »
- **B seul** (justification, `compartiment\_climatique`, texte) : Les dimensions de l'arche conduisent à chercher une stabilisation du climat sans appareils mécaniques.
  - citation : « ni autre horreurs de ce genre :clin d'oeil: vu les dimensions du truc. »

### lot-127, `fs-1798790`

- **A seul** (fonctionnement, `interparoi`, texte) : Dans l'Arche, l'eau de condensation suit un circuit complexe.
  - citation : « Eau de condensation suit un circuit complexe. »
- **B seul** (fonctionnement, `centrale\_fusion`, texte) : Les particules chargées (alpha) de fusion ne nécessitent ni échangeur thermique ni étage d'ionisation.
  - citation : « des particules chargées (alpha). Pour elles pas besoin d'échangeur thermique, ni d'étage d'ionisation. »
- **B seul** (description, `corps`, texte) : La forme de l'habitacle n'entre pas dans la définition de l'Arche : une forme conique resterait la même Arche.
  - citation : « Si demain j'adopte une forme conique pour l'habitacle, ce sera toujours la "même" Arche. »
- **B seul** (justification, `arche`, texte) : Une propulsion de l'arche par warp drive n'est pas réaliste.
  - citation : « je pense qu'il n'est pas réaliste de se baser sur une propulsion warp drive »

## Faits contenus dans un fait de l'autre côté (32)

Le fait voisin est le plus ressemblant de ceux dont la citation contient celle-ci ou, à défaut, y est contenue. Une citation plus large que celle du voisin peut porter une information que l'autre côté n'a pas : à regarder.

### lot-001, `t7640805`

- **A contenu** (fonction, `arche`, texte) : L'Arche doit permettre à une humanité de vivre dans l'espace en autonomie par rapport à la Terre.
  - citation : « faire vivre une humanité dans l'espace, en autonomie par rapport à la Terre »
  - citation contenue dans celle du fait voisin de B : L'Arche désigne l'artefact humain qui abriterait une humanité vivant dans l'espace en autonomie par rapport à la Terre.
  - citation du voisin : « à faire vivre une humanité dans l'espace, en autonomie par rapport à la Terre et l'artefact humain qui abriterait cette humanité, l'Arche. »

### lot-002, `t7640805`

- **A contenu** (description, `sol\_naturel`, texte) : Le dessus des plaques continentales est formé de sol et de roches.
  - citation : « formées d'une 10aine de m de sol et de roches »
  - citation contenue dans celle du fait voisin de B : Les plaques continentales portent une dizaine de mètres de sol et de roches.
  - citation du voisin : « formées d'une 10aine de m de sol et de roches »
- **A contenu** (fonctionnement, `moteur`, texte) : La propulsion confine des noyaux légers à très haute température et densité pour les faire fusionner.
  - citation : « on confine des noyau léger à très haute température et densité pour les faire fusionner »
  - citation contenue dans celle du fait voisin de B : Des noyaux légers sont confinés à très haute température et densité pour fusionner, produisant un plasma très chaud et de l'énergie électrique.
  - citation du voisin : « on confine des noyau léger à très haute température et densité pour les faire fusionner et produire un plasma très chaud et de l'énergie électrique »
- **A contenu** (justification, `moteur`, texte) : Les réactions utilisant le tritium sont écartées parce que ce noyau est radioactif.
  - citation : « d'autres réaction utilisent le tritium ou He3 mais ces noyaux sont radioactif pour le premier »
  - citation contenue dans celle du fait voisin de B : Les réactions utilisant le tritium ou l'hélium 3 sont mises de côté, le tritium étant radioactif et l'He3 rarissime.
  - citation du voisin : « d'autres réaction utilisent le tritium ou He3 mais ces noyaux sont radioactif pour le premier et rarissime pour le second »
- **A contenu** (justification, `moteur`, texte) : Les réactions ne produisant que des protons ou des noyaux d'hélium sont idéales, mais le lithium et le bore 11 qu'elles demandent sont peu abondants.
  - citation : « Les secondes sont idéale mais le Lithium et le Bore 11 sans être rarissime »
  - citation contenue dans celle du fait voisin de B : Les réactions sans neutrons sont idéales, mais le lithium et le bore 11 ne représentent guère plus de 6 ppm des petits corps du système solaire, pour des besoins énormes.
  - citation du voisin : « Les secondes sont idéale mais le Lithium et le Bore 11 sans être rarissime représentent guère plus de 6 ppm dans les petits corps du système solaire. »
- **A contenu** (hypothese_calcul, `paroi`, texte) : Le besoin énergétique de l'arche est calculé sur une surface de 3,8e8 m².
  - citation : « 350W/m² x 3,8e8 m² = 130 GW »
  - citation contenue dans celle du fait voisin de B : La puissance d'entretien à fournir sur le trajet est de 130 GW.
  - citation du voisin : « 350W/m² x 3,8e8 m² = 130 GW »
- **A contenu** (nom, `arche`, texte) : Le nom d'« Arche » est justifié par la volonté de reproduire la plus grande diversité d'écosystèmes.
  - citation : « (justifiant l’appellation d'Arche) »
  - citation contenue dans celle du fait voisin de B : Le gradient ombrothermique sert à reproduire la plus grande diversité d'écosystèmes, ce qui justifie le nom d'Arche.
  - citation du voisin : « de manière à reproduire la plus grande diversité d'écosystème (justifiant l’appellation d'Arche) »
- **B contenu** (description, `corps`, texte) : La structure habitable de l'arche est un diabolo central.
  - citation : « La structure habitable, le diabolo central, fait 10 km de longueur »
  - citation plus large que celle du fait voisin de A : La structure habitable de l'arche est appelée le diabolo central.
  - citation du voisin : « La structure habitable, le diabolo central »
- **B contenu** (relation, `plateforme`, texte) : Les plaques continentales flottent sur l'océan.
  - citation : « sur laquelle flottent des "plaques continentales" »
  - citation contenue dans celle du fait voisin de A : Les unités flottantes portant le sol sont appelées « plaques continentales ».
  - citation du voisin : « sur laquelle flottent des "plaques continentales" »
- **B contenu** (description, `corps`, texte) : L'atmosphère intérieure de l'arche suit un cycle saisonnier.
  - citation : « cycle atmosphérique saisonnier, air humide »
  - citation contenue dans celle du fait voisin de A : L'intérieur de l'arche est érosif : cycle atmosphérique saisonnier, air humide, couche océanique.
  - citation du voisin : « l'intérieur de l'Arche est érosif (cycle atmosphérique saisonnier, air humide, couche océanique...) »
- **B contenu** (relation, `sinus\_thermohalin`, texte) : La circulation d'eau d'évacuation de la chaleur se trouve sous l'épiderme.
  - citation : « une circulation d'eau sous l'épiderme »
  - citation contenue dans celle du fait voisin de A : L'énergie d'entretien est évacuée dans l'espace par une circulation d'eau sous l'épiderme.
  - citation du voisin : « L'évacuation de cette énergie dans l'espace est assurée par une circulation d'eau sous l'épiderme »
- **B contenu** (description, `bouclier\_carburant`, texte) : Le carburant est disposé en anneaux.
  - citation : « Les anneaux de carburant (glace d'hydrogène »
  - citation contenue dans celle du fait voisin de A : Le carburant est disposé en anneaux (glace d'hydrogène et de deutérium, lithium hydrogéné LiH, fibre de bore).
  - citation du voisin : « Les anneaux de carburant (glace d'hydrogène et de deuterium, lithium hydrogéné LiH..., fibre de bore) »
- **B contenu** (description, `arche`, image) : Hormis le corps en rotation, le reste de l'arche (axe, poutres, anneaux de carburant, moteur) est statique.
  - citation : « Le reste est statique »
  - citation contenue dans celle du fait voisin de A : Seule la partie orange (le corps habitable) tourne sur elle-même ; le reste de l'arche est statique.
  - citation du voisin : « la partie orange est en rotation sur elle même. Le reste est statique »
- **B contenu** (description, `paroi\_perimetrique`, image) : Le grand côté de chaque lobe est rectiligne, parallèle à l'axe et au plus loin de celui-ci.
  - citation : « grand côté rectiligne parallèle à l'axe au plus loin de celui-ci »
  - citation contenue dans celle du fait voisin de A : En coupe, la paroi du corps a un grand côté rectiligne parallèle à l'axe au plus loin de celui-ci, des coins arrondis, puis des flancs courbes puis presque droits qui convergent vers le moyeu.
  - citation du voisin : « grand côté rectiligne parallèle à l'axe au plus loin de celui-ci, coins arrondis, puis flancs courbes puis presque droits qui convergent vers le moyeu »
- **B contenu** (description, `paroi`, image) : Les coins des lobes de la paroi sont arrondis.
  - citation : « coins arrondis »
  - citation contenue dans celle du fait voisin de A : En coupe, la paroi du corps a un grand côté rectiligne parallèle à l'axe au plus loin de celui-ci, des coins arrondis, puis des flancs courbes puis presque droits qui convergent vers le moyeu.
  - citation du voisin : « grand côté rectiligne parallèle à l'axe au plus loin de celui-ci, coins arrondis, puis flancs courbes puis presque droits qui convergent vers le moyeu »
- **B contenu** (description, `mat`, image) : L'axe central est un arbre droit qui traverse le moyeu.
  - citation : « arbre droit à travers le moyeu »
  - citation contenue dans celle du fait voisin de A : Un arbre droit traverse le moyeu et se prolonge de chaque côté par une poutre en fuseau (losange très allongé) terminée par une petite pointe.
  - citation du voisin : « arbre droit à travers le moyeu, prolongé de chaque côté par deux traits qui s'écartent puis se rejoignent (losange très allongé) jusqu'à une petite pointe »
- **B contenu** (description, `mat`, image) : Les poutres avant et arrière sont symétriques.
  - citation : « poutres symétriques »
  - citation contenue dans celle du fait voisin de A : Chaque poutre, avant et arrière, mesure environ les deux tiers à trois quarts de la longueur du diabolo, les deux poutres étant symétriques.
  - citation du voisin : « chaque poutre fait environ les deux tiers à trois quarts de la longueur du diabolo ; poutres symétriques »
- **B contenu** (description, `variantes\_propulsion`, image) : Vers l'extérieur de la voile, les anneaux se touchent.
  - citation : « vers l'extérieur ils se touchent »
  - citation contenue dans celle du fait voisin de A : La voile solaire est composée d'anneaux concentriques, séparés par des vides annulaires près du centre et jointifs vers l'extérieur.
  - citation du voisin : « près du centre les anneaux sont séparés par des vides annulaires, vers l'extérieur ils se touchent »

### lot-073, `t42071033`

- **B contenu** (relation, `sinus\_thermohalin`, texte) : Dans le premier principe, l'eau chaude diffusait dans un sinus thermohalin.
  - citation : « Puis l'eau diffusait dans un sinus thermohalin »
  - citation contenue dans celle du fait voisin de A : Dans la première conception, l'eau diffusait dans un sinus thermohalin où elle échangeait sa chaleur avec l'espace à travers l'épiderme.
  - citation du voisin : « Puis l'eau diffusait dans un sinus thermohalin où elle échangeait sa chaleur avec l'espace à travers l'épiderme. »
- **B contenu** (fonctionnement, `passerelle`, texte) : L'eau de refroidissement circule dans le plancher des passerelles de circulation.
  - citation : « pour faire circuler l'eau dans le plancher en alu »
  - citation contenue dans celle du fait voisin de A : Les passerelles de circulation servent d'échangeurs thermiques : l'eau circule dans leur plancher.
  - citation du voisin : « L'idée est d'utiliser les passerelles de circulation pour faire circuler l'eau dans le plancher en alu. »
- **B contenu** (description, `nouveau:cône d'ombre`, texte) : Un cône d'ombre dirigé vers l'avant est aménagé contre le flux thermique de l'arrière.
  - citation : « il faut donc aménager un cône d'ombre vers l'avant »
  - citation contenue dans celle du fait voisin de A : Un cône d'ombre est aménagé vers l'avant pour éviter que le flux thermique de l'arrière ne surchauffe le corps de l'arche.
  - citation du voisin : « il faut donc aménager un cône d'ombre vers l'avant pour ne pas cramer le corps de l'arche »
- **B contenu** (description, `bouclier\_carburant`, texte) : La masse de carburant de l'arche est énorme.
  - citation : « l'énorme masse carburant »
  - citation contenue dans celle du fait voisin de A : La masse carburant de l'arche est énorme et essentiellement composée de glace d'eau.
  - citation du voisin : « l'énorme masse carburant, essentiellement composée de glace d'eau »
- **B contenu** (fonction, `sinus\_thermohalin`, image) : Les sinus thermohalins servent à l'échange de chaleur.
  - citation : « sinus thermo-halins (échange de chaleur) »
  - citation contenue dans celle du fait voisin de A : Sur le schéma ancien, la pression dans les sinus thermohalins est de 110 bars.
  - citation du voisin : « sinus thermo-halins (échange de chaleur) P = 110 bars, T=40°C »
- **B contenu** (description, `toron`, image) : En coupe, les torons apparaissent comme des disques à cercles concentriques.
  - citation : « disques à cercles concentriques »
  - citation contenue dans celle du fait voisin de A : Les torons de la paroi sont empilés de façon compacte en environ cinq rangées en quinconce.
  - citation du voisin : « empilement compact de disques à cercles concentriques, rangées en quinconce (environ cinq rangées) »
- **B contenu** (description, `paroi\_perimetrique`, image) : La paroi extérieure est dessinée d'un trait fin vert très foncé.
  - citation : « à distance R de l'axe ; proportion : longueur L à peu près égale au diamètre 2R (corps aussi long que large) ; aspect : trait fin vert très foncé »
  - citation plus large que celle du fait voisin de A : Le corps de l'arche est à peu près aussi long que large.
  - citation du voisin : « longueur L à peu près égale au diamètre 2R (corps aussi long que large) »
- **B contenu** (description, `bouclier\_eau`, image) : Le bouclier d'eau est dessiné en bleu foncé épais.
  - citation : « position : juste en arrière (à gauche) du fond gauche, en haut seulement ; proportion : hauteur égale au rayon du corps ; aspect : trait bleu foncé épais »
  - citation plus large que celle du fait voisin de A : Le bouclier d'eau s'étend de près de l'axe jusqu'au bord du corps, sur une hauteur égale au rayon du corps.
  - citation du voisin : « hauteur égale au rayon du corps »

### lot-127, `fs-1798415`

- **A contenu** (nom, `source\_lumineuse`, texte) : La source de lumière intérieure de l'Arche est appelée « anneau solaire ».
  - citation : « On a un anneau solaire »
  - citation contenue dans celle du fait voisin de B : La source de lumière de l'arche est un anneau solaire qui forme un manchon intérieur autour du moyeu.
  - citation du voisin : « On a un anneau solaire qui forme un manchon intérieur autour du moyeu »
- **B contenu** (relation, `source\_lumineuse`, texte) : L'anneau solaire entoure le moyeu.
  - citation : « un manchon intérieur autour du moyeu »
  - citation contenue dans celle du fait voisin de A : L'anneau solaire forme un manchon intérieur autour du moyeu.
  - citation du voisin : « un anneau solaire qui forme un manchon intérieur autour du moyeu »

### lot-127, `fs-1798428`

- **B contenu** (description, `compartiment\_climatique`, texte) : La stabilisation du climat de l'arche doit se faire sans pompe.
  - citation : « sans appareil frigorifique, ni pompe, ni ventilateur »
  - citation contenue dans celle du fait voisin de A : Le climat de l'Arche doit être stabilisé naturellement, sans appareil frigorifique, pompe ni ventilateur.
  - citation du voisin : « je veux trouver une solution stabilisée naturellement, sans appareil frigorifique, ni pompe, ni ventilateur »

### lot-127, `fs-1798790`

- **B contenu** (description, `toron`, texte) : L'eau qui circule dans les torons est nutritive.
  - citation : « circule de l'eau (légèrement ionique et nutritive) »
  - citation contenue dans celle du fait voisin de A : De l'eau circule dans les torons en circuit hydraulique fermé.
  - citation du voisin : « les torons dans lequel circule de l'eau (légèrement ionique et nutritive) en circuit hydraulique fermé. »

### lot-127, `fs-1802574`

- **B contenu** (relation, `ocean`, texte) : L'océan est relié aux torons par des échangeurs de chaleur.
  - citation : « à l'aide d'échangeurs pour la communiquer au liquide qui circule dans les torons »
  - citation contenue dans celle du fait voisin de A : De la chaleur est pompée dans l'océan par des échangeurs et communiquée au liquide qui circule dans les torons.
  - citation du voisin : « le procédé en question consiste à pomper de la chaleur dans l'océan à l'aide d'échangeurs pour la communiquer au liquide qui circule dans les torons de l'arche. »

### lot-127, `fs-1944944`

- **A contenu** (question_ouverte, `source\_lumineuse`, texte) : Reste à vérifier qu'une source de 165 degrés carrés émettant la même puissance que le Soleil n'est pas blessante pour le regard.
  - citation : « Une source de 165 degré carré dans le ciel émettant la même puissance que le soleil serait elle blessante pour le regard à votre avis ? »
  - citation plus large que celle du fait voisin de B : La source lumineuse de l'arche couvre 165 degrés carrés dans le ciel.
  - citation du voisin : « Une source de 165 degré carré dans le ciel »
