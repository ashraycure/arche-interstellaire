# Comparatif des technologies 3D

Étape P1, 2027-01-01. Protocole : `briefs/2.1-comparatif-techno.md`. Mesures brutes et tableaux complets : `prototypes/mesures/` (`synthese.md`, `resultats/`, `planches/`, `faits-moteurs.md`). Prototypes : `prototypes/three/`, `prototypes/babylon/`, `prototypes/playcanvas/`, chacun avec ses `NOTES.md`.

## En bref

Trois moteurs ont construit les mêmes quatre scènes, aux vraies cotes de l'arche, à partir d'une géométrie commune, et sont passés par le même banc de mesure : three.js, Babylon.js et PlayCanvas (moteur seul), chacun en WebGL 2 et en WebGPU.

- **Les trois tiennent tous les points durs.** L'arche entière et un objet d'un mètre dans la même image, le monde courbe éclairé par le fuseau, l'océan, 3,37 millions d'arbres : aucun n'échoue, sur aucun des deux modes de rendu.
- **Les trois donnent des images proches** quand on leur donne la même recette ; les écarts qui restent viennent des prototypes. Le moteur ne fait pas la beauté ; ce qu'on écrira dessus la fera.
- **Les trois sont largement assez rapides** sur la machine de mesure : au pire 94 images par seconde, avec toute la végétation et un processeur ralenti quatre fois.
- **La vitesse ne les départage pas.** Le classement mesuré (PlayCanvas, puis Babylon.js, puis three.js) se reproduit, mais la vérification indépendante montre qu'il tient surtout aux choix de chaque prototype, d'abord à sa chaîne de halo. À charge égale, les trois se valent sur la scène lourde, et les à-coups de three.js sont un défaut de son prototype (voir « Vérification indépendante »).
- **Ils se séparent sur la durée** : ce que le moteur fournit tout fait, la stabilité de son interface, ce qu'il faut écrire deux fois.

**Recommandation : Babylon.js**, avec WebGPU pour mode principal et WebGL 2 en repli.

**Choix arrêté le 2027-01-01 par le responsable du projet : Babylon.js** (décision D76).

## Ce qui a été comparé

| | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Version mesurée | 0.188.0 (r188) | 9.40.0 | 2.25.0 |
| Licence | MIT | Apache 2.0 | MIT |
| Forme employée | moteur de rendu WebGPU et matériaux TSL, repli WebGL 2 du même moteur | moteurs WebGL 2 et WebGPU | moteur seul, sans l'éditeur en ligne |

Scènes (détail au brief, section 5) : `exterieur`, l'arche entière avec un secteur de coque ouvert sur un hexagone détaillé ; `interieur`, le monde intérieur éclairé par le fuseau ; `ocean` ; `vegetation-C`, toutes les cases de terre plantées, 3,37 millions d'arbres. Quinze vues fixes, un trajet de vol par scène.

Machine : AMD Ryzen 9 5900X, NVIDIA GeForce RTX 4080 SUPER, 48 Gio, Windows 11, Microsoft Edge 159. Elle est très au-dessus de l'ordinateur de bureau visé par le cahier des charges : les régimes en 3840×2160 et à processeur ralenti servent à s'en approcher, sans remplacer une mesure sur une machine modeste.

Campagne : 168 passages, aucun échec ; trajets de 8 secondes après 3 secondes de chauffe ; navigateur sans fenêtre, sur la carte graphique réelle.

## Rendu

Après une passe d'alignement (exposition étalonnée sur un blanc de référence, halo, vagues), les captures des trois moteurs montrent les mêmes formes, la même lumière et des teintes proches. Elles ne se superposent pas au pixel. Écarts relevés par la vérification, tous dus aux prototypes : sur l'océan vu de la rive, un grand reflet blanc du fuseau chez Babylon.js, une tache floue chez three.js, rien chez PlayCanvas ; en forêt, des arbres lointains sombres et mouchetés et une limite en escalier à 4000 m chez Babylon.js, où des ombres d'arbres manquent aussi au bord de l'hexagone détaillé ; un sol plus saturé chez PlayCanvas ; un halo plus large chez three.js. Dans chaque moteur, WebGL 2 et WebGPU donnent la même image, à 0 à 2,6 % de pixels près.

![L'arche entière à 45 km](../../prototypes/mesures/planches/exterieur-ensemble-45km.jpg)

![L'océan vu de la rive](../../prototypes/mesures/planches/ocean-ocean-rive.jpg)

![Le couvert forestier, 3,37 millions d'arbres](../../prototypes/mesures/planches/vegetation-C-foret-canopee.jpg)

Ces images sont des images de banc d'essai : formes simples, couleurs à plat, arbres en boules. Elles ne préjugent pas de l'aspect final.

**Stabilité d'image.** Caméra déplacée d'un dix-millionième de sa distance à la cible : au pire 0,052 % des pixels changent (three.js, mire du sol à 0,5 m), 0,017 % chez Babylon.js (océan), 0,007 % chez PlayCanvas (océan). Ni scintillement de profondeur ni tremblement des positions, de 45 km à 0,5 m, chez aucun des trois.

**Comment chacun tient l'échelle.**

| | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Profondeur sur six ordres de grandeur | profondeur inversée fournie, sur les deux modes | profondeur inversée fournie, sur les deux modes | fournie en WebGPU seulement ; en WebGL 2, 65 lignes branchées sur l'intérieur du moteur |
| Précision loin de l'origine | à écrire : 64 lignes | fournie : une option, lumières et ombres comprises | à écrire : 40 lignes |

## Fluidité

Images par seconde en cadence débridée (médiane du trajet), WebGL 2 / WebGPU.

| Scène | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Extérieur, 1920×1080 | 455 / 278 | 714 / 667 | 1111 / 909 |
| Extérieur, 3840×2160 | 313 / 270 | 588 / 500 | 1111 / 833 |
| Intérieur, 1920×1080 | 769 / 455 | 1111 / 909 | 1429 / 1000 |
| Intérieur, 3840×2160 | 435 / 455 | 625 / 556 | 1250 / 1111 |
| Océan, 1920×1080 | 714 / 333 | 1000 / 909 | 1667 / 1250 |
| Océan, 3840×2160 | 313 / 303 | 526 / 500 | 1250 / 1000 |
| Végétation C, 1920×1080 | 196 / 294 | 333 / 385 | 417 / 400 |
| Végétation C, 3840×2160 | 152 / 278 | 167 / 222 | 303 / 294 |

Processeur ralenti quatre fois, 1280×720 :

| Scène | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Extérieur | 238 / 170 | 172 / 135 | 435 / 286 |
| Intérieur | 333 / 200 | 303 / 213 | 556 / 345 |
| Océan | 313 / 192 | 263 / 196 | 455 / 313 |
| Végétation C | 106 / 94 | 141 / 110 | 233 / 233 |

Travail de la page par image sur le fil principal, en millisecondes, en 1920×1080 (attente de la carte exclue) :

| Scène | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Extérieur | 0,83 / 1,23 | 0,89 / 1,17 | 0,29 / 0,37 |
| Végétation C | 1,61 / 2,42 | 0,98 / 1,19 | 0,53 / 0,79 |

**À-coups.** Pire image du trajet, en 1920×1080 : three.js 84 ms (WebGL 2) et 188 ms (WebGPU) sur l'extérieur, avec deux images au-delà de 50 ms ; Babylon.js et PlayCanvas, de 3 à 18 ms sur toutes les scènes, aucune image au-delà de 33 ms. Ces à-coups sont un défaut du prototype three.js, pas du moteur : il crée les arbres proches en plein vol, quand les deux autres les préparent avant le départ. Le trajet parcouru une fois au préalable, sa pire image tombe à 6,4 ms (WebGL 2) et 16,7 ms (WebGPU).

**Lecture.** Ces tableaux sont ceux de la campagne. Ils se lisent avec la section « Vérification indépendante », qui les corrige :

- Au-delà de 500 images par seconde, un écart de médiane de moins de 20 % ne dit rien : l'horloge du navigateur avance par pas de 0,1 ms, et d'un passage à l'autre la même case varie jusqu'à 20 % sur la végétation et 55 % sur l'extérieur.
- La scène qui compte est la végétation : c'est la seule qui approche d'une charge réelle. Les trois y sont à égalité une fois le halo retiré, et Babylon.js et PlayCanvas y sont à égalité en WebGPU même avec lui.
- Le retard de three.js sur les scènes légères vient surtout de sa chaîne de halo (douze passes, contre quatre et huit), qui est le module fourni avec le moteur : coût réel si on le garde, mais remplaçable.
- L'avance de PlayCanvas sur les scènes légères est réelle mais plus faible que les tableaux ne le disent : de 1,0 à 1,9 fois, dont une part tient à un format de couleur deux fois plus léger que celui des deux autres.

## Chargement

| | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Transféré par page (gzip) | 267 ko | 501 ko (WebGL 2), 582 ko (WebGPU) | 373 ko |
| Fichiers construits (brotli) | 238 ko | 578 ko | 295 ko |
| Première image complète, à froid | 0,8 à 1,7 s | 0,6 à 2,1 s | 0,6 à 2,1 s |

Serveur local : ces délais mesurent le calcul et la préparation, pas le réseau. Les trois sont légers ; l'écart de poids ne pèse pas devant les textures et les données que l'application ajoutera.

## Contribution et durée

Faits relevés à la source le 2027-01-01 (`prototypes/mesures/faits-moteurs.md`), et constats des agents de prototype.

| | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Téléchargements npm sur une semaine | 50,9 millions | 527 000 | 192 000 |
| Contributeurs du dépôt | environ 363 | environ 311 | environ 158 |
| Compatibilité entre versions | avertissements de dépréciation maintenus dix versions ; l'interface WebGPU et TSL a changé en r187 et r188 | rupture de compatibilité interdite, sauf exceptions | versionnage sémantique déclaré, rares ruptures en version mineure |
| État de WebGPU | moteur de rendu dit « expérimental » par son manuel ; les anciens shaders n'y marchent pas | non marqué expérimental | non marqué expérimental |
| Types TypeScript | paquet séparé | fournis, complets | fournis |
| Shaders propres au projet | écrits une fois (TSL), pour les deux modes | écrits deux fois, GLSL et WGSL ; les matériaux par nœuds l'évitent, non essayés | écrits deux fois ; la traduction automatique est annoncée comme retirée en version 3 |
| Code écrit pour le prototype | environ 850 lignes | environ 1420 lignes | environ 1300 lignes |
| Points fragiles du prototype | un bogue du moteur contourné | lumière du fuseau greffée sur le texte interne d'un shader du moteur | quatre greffes sur des membres internes du moteur |
| Éditeur, compte, format fermé | aucun | aucun | aucun, l'éditeur en ligne n'est utile à aucune étape |

Dans les trois cas, le contenu reste en fichiers texte et le modèle est généré depuis les paramètres : la géométrie commune des prototypes (`prototypes/commun/`) est déjà un générateur indépendant du moteur.

**Ce que l'écriture par une IA a montré.** Les trois agents ont dû lire l'interface dans le paquet installé plutôt que de mémoire. Celui de Babylon.js a laissé passer une faute grave sans message d'erreur : la lumière du fuseau n'était pas appliquée, et seul un contrôle chiffré contre la formule de référence l'a montrée. Celui de PlayCanvas a commis quatre erreurs d'interface sans gravité. Celui de three.js a buté sur des noms changés d'une version à l'autre. Leçon valable pour les trois : chaque calcul de rendu propre au projet doit avoir son contrôle chiffré.

## Candidats écartés

Vérifié sur les documentations officielles le 2027-01-01.

| Moteur | Constat | Pourquoi écarté |
|---|---|---|
| Godot | l'export web reste limité au rendu « Compatibility », en WebGL 2 (documentation 4.8) | rendu le moins riche du moteur ; exécutable à télécharger pour construire ; décision D73 |
| Unreal Engine 5.9 | export navigateur expérimental, WebGPU, moteur de rendu mobile, sans Nanite, à compiler depuis les sources | licence propriétaire, éditeur obligatoire, et son avantage de rendu n'arrive pas jusqu'au web |
| Unity 6.6 | WebGPU n'est plus expérimental ; illumination globale précalculée seulement sur le web | licence propriétaire, éditeur obligatoire |
| Orillusion, Galacean | WebGPU seul et en bêta pour le premier, pensé pour le mobile pour le second | communauté et documentation sans commune mesure avec les trois retenus |
| React Three Fiber, A-Frame, Threlte, Needle | surcouches de three.js | même rendu que three.js : question d'architecture, pas de moteur |

## Recommandation

**Babylon.js, en WebGPU d'abord, WebGL 2 en repli.**

1. **Il est aussi rapide que les autres là où cela compte.** À égalité avec PlayCanvas et three.js sur la scène lourde. La vitesse ne départage pas les trois moteurs : ce motif ne joue ni pour ni contre lui.
2. **Il fournit ce que ce projet a de plus difficile.** La grande échelle s'y règle par trois options, sur les deux modes, lumières et ombres comprises. L'enchaînement des passes (anticrénelage, halo, courbe de tons, profondeur relue) y est fourni.
3. **Il est fait pour durer.** Engagement de compatibilité entre versions, types complets : c'est ce qui compte pour un dépôt que d'autres reprendront et que des IA écriront.

Ce qu'il coûte : un téléchargement deux fois plus lourd que three.js, qui reste léger ; des shaders à écrire en deux langages tant que les matériaux par nœuds n'ont pas été essayés ; des pièges silencieux, à tenir par des contrôles chiffrés.

**Les deux autres, et quand les préférer.**

- **PlayCanvas** si la vitesse sur machine modeste passe avant tout : il est le plus rapide et le plus économe en processeur. Son prototype repose pourtant sur quatre greffes dans l'intérieur du moteur, dont la profondeur en WebGL 2, et sur une traduction de shaders appelée à disparaître ; sa communauté est la plus petite.
- **three.js** si l'on veut n'écrire chaque shader qu'une fois et profiter de la plus grande communauté. Sa lenteur et ses à-coups mesurés ici tiennent à son prototype ; restent contre lui un moteur de rendu WebGPU encore dit expérimental par son manuel, une interface qui change d'une version à l'autre, et quinze envois à la carte graphique par image là où les deux autres en font un. La vérification en fait le concurrent le plus sérieux de Babylon.js.

Le choix n'enferme pas : le générateur de géométrie est indépendant du moteur, et doit le rester dans l'architecture de l'application (étape P2).

## Réserves

- **Les prototypes ne font pas le même travail à chaque image**, et c'est ce qui explique l'essentiel des écarts de cadence : détail dans « Vérification indépendante ». Les compteurs d'arbres ne sont pas comparables : three.js compte avant le tri par la caméra, d'où 1,2 million contre 0,5 million.
- **Un seul passage par case.** La dispersion d'un passage à l'autre atteint 20 % sur la végétation et 55 % sur l'extérieur. Douze passages de cadence débridée ont été lancés sur un processeur occupé et n'ont pas été refaits.
- **Machine de mesure très puissante**, et occupée à 15 ou 20 % du processeur par d'autres applications pendant la campagne : 40 passages sur 168 sont signalés comme tels. Aucune mesure n'a été faite sur une machine modeste ni sur mobile.
- **Non mesuré** : charge de la carte graphique à cadence d'écran (le régime à fenêtres visibles a été abandonné, les cadences débridées rendant la mesure sans objet) ; Firefox en WebGPU ; Safari, macOS, Linux ; le vol libre à la main.
- **Indicateur « attente de la carte graphique »** de `synthese.md` : il compte aussi le processus graphique du navigateur et ne prouve pas que la carte limite la cadence.

## Vérification indépendante

Faite par un agent qui n'avait rien produit : lecture du code des trois prototypes, trace des passes à l'exécution, relances au banc, variantes dans une copie temporaire. Ses essais durent 5 secondes, un passage par variante : ce sont des ordres de grandeur.

**Conclusion.** Le classement publié se reproduit, mais il ne mesure pas les moteurs. Il compare surtout des chaînes de halo et le coût fixe du navigateur par image. Tous restent largement assez rapides.

**Ce que chaque prototype fait de différent** (scène intérieure, WebGPU) :

| Point | three.js | Babylon.js | PlayCanvas | Sens de l'erreur |
|---|---|---|---|---|
| Halo | 12 passes, cinq niveaux | 4 passes, dont une fusion en pleine résolution | 8 petites passes | pénalise three.js, fortement |
| Envois à la carte par image | 15 | 1 | 1 | pénalise three.js ; propre au moteur |
| Format de couleur | 64 bits par pixel | 64 bits par pixel | 32 bits par pixel | avantage PlayCanvas, surtout en 3840×2160 |
| Carte d'ombres | refaite à chaque image | refaite à chaque image | refaite à chaque image | neutre |
| Plates-formes dessinées | 259 | 32 à 34, triées une à une | 259 | avantage Babylon.js |
| Arbres proches | tampons recopiés à chaque image | recopiés seulement si la liste change | recopiés à chaque image | pénalise three.js et PlayCanvas |
| Océan | copie de profondeur | profondeur résolue | prépasse : plus de triangles | pénalise PlayCanvas |

**Temps moyen par image sans le halo**, en millisecondes, 1920×1080, WebGL 2 / WebGPU :

| Scène | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Extérieur | 0,73 / 1,21 | 1,00 / 1,11 | 0,64 / 0,80 |
| Intérieur | 0,78 / 1,36 | 0,84 / 1,00 | 0,56 / 0,73 |
| Océan | 0,62 / 1,02 | 0,72 / 0,92 | 0,59 / 0,78 |
| Végétation C | 2,00 / 2,09 | 2,50 / 2,38 | 2,09 / 2,31 |

Avec son halo, three.js passe à 1,96 / 3,26 ms sur l'intérieur et 2,25 / 3,71 ms sur l'extérieur. En 3840×2160, à format de couleur égal, l'écart entre PlayCanvas et Babylon.js disparaît presque (0,90 contre 0,94 à 0,98 ms sur l'intérieur).

**Reproductibilité.** Médianes en images par seconde, valeur publiée puis deux relances :

| Passage | three.js | Babylon.js | PlayCanvas |
|---|---|---|---|
| Végétation C, WebGL 2 | 196, puis 189 et 217 | 333, puis 400 et 385 | 417, puis 455 et 455 |
| Végétation C, WebGPU | 294, puis 333 et 263 | 385, puis 417 et 400 | 400, puis 417 et 400 |
| Extérieur, WebGL 2 | 455, puis 667 et 476 | — | — |
| Extérieur, WebGPU | 278, puis 435 et 294 | — | — |

**Fidélité des tableaux.** Les 360 cases de cadence, d'à-coups, d'attente et de travail de page de `synthese.md` ont été recalculées depuis les fichiers de résultats : toutes conformes, aux arrondis près. Chargement, poids et stabilité n'ont pas été recontrôlés.

**Ce que cela change pour le choix.** Des trois motifs de la recommandation, celui de la vitesse tombe : les moteurs ne se départagent pas là-dessus. Les deux autres tiennent : ce que Babylon.js fournit tout fait, et son engagement de compatibilité. three.js en sort réhabilité sur la vitesse et les à-coups.

**Ce qui reste à faire si l'on veut des chiffres de référence** : mesurer la moyenne plutôt que la médiane, trois passages par case, sur une machine au repos, avec la même chaîne de halo et le même format de couleur pour les trois.
