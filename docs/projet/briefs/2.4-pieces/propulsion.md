# Fiche de détail : la propulsion et ce qui la porte

Lecture faite pour l'étape P3. Renvois : `08` = `docs/arche/08-propulsion.md`, `09` = `docs/arche/09-corolle-mat-et-palier.md`, etc. ; les identifiants en `code` sont ceux de `docs/arche/parametres/` ou des registres. Confiance : **S** sourcé, **D** déduit (calcul montré ou image citée), **E** extrapolé (choix du projet). « Exposé p. N » = page N de `sources/hfr/medias/t43183187-01.pdf` (septembre 2015).

## 0. Images regardées, et ce qu'elles valent

| Image | Ce qu'elle montre pour ce groupe | Valeur |
|---|---|---|
| Exposé p. 20 (plan actuel), rendue à 500 points par pouce ; `t55774363-01.png` (2019), `t74653641-01.png` (2026), mêmes tracés | six pétales rouges de profil, cône et jupe gris, mât bleu en deux fuseaux, haubans de proue pointillés, point noir ; cartouche du pétale | plan de référence |
| Exposé p. 21 | même vue, entière, sans cotes : haubans de proue au-dessus et au-dessous de l'axe ; **aucun hauban de corolle dessiné** | référence |
| Exposé p. 24 | principe : corolle pleine à douze côtés, douze haubans de la pointe arrière vers les sommets du grand bord, d'autres vers le petit bord ; boule grise à **chaque** pointe du mât ; « driving corolla (carbon, metals) », « mast (carbon) » | schéma de principe |
| Exposé p. 28 = `t40956828-01.jpg` (février 2015) | modèle 3D en quatre vues : pétales à bord dentelé, cadres entre pétales, haubans, colliers du mât en nœuds réguliers, câbles de la jupe | meilleure vue de la **câblerie** ; jupe dans son ancien sens |
| Exposé p. 34 = `t16839090-02.jpg` (2008) | vue à travers le mât : tubes, colliers, câbles de cerclage, pétales allumés | **seule vue de près**, du mât comme des moteurs |
| `t16839090-03.jpg` (2008) | trois quarts arrière, corolle allumée | aspect allumé |
| `t14640506-01.jpg` (2008) | trois quarts arrière, éteint : pétales plats, tranche, liens entre pétales, haubans gris, mât jaune avec anneau au renflement | structure, avant la corolle inclinée à 30° |
| `sp-1173-02.jpg` (2008) | un fuseau seul, douze tubes, jointifs au bout | forme du mât |
| `fs-3934122-02.png` (2007, republiée en 2012-2013), `sp-article-fr-20.jpg` | coupe de l'axe : palier, bagues, câbles en X, cage, anneaux, brides | seule coupe du palier |
| `sp-686-01.jpg` (2007) | schéma des forces et des poulies | principe |
| `cs-219908-01.gif` (2010), `fs-3930449-01.png` (2012), `fs-4477172-01.jpg` (2013) | « éjection plasma » mauve pâle ; mât incliné en pointillé ; **ligne grise de la pointe du mât au petit bord des pétales, confondue avec le flanc du cône** | jet ; cône et haubans |
| `fs-3737252-01.png` (2011), `t42071033-02.png` (mai 2015) | plans cotés : 30°, 60°, angle droit entre pétale et jupe (ancien sens de la jupe) | cotes |
| `t56998013-01.png` (2019) | quatre configurations ; rouge allumé, bleu foncé éteint | états |
| `fs-5744621-02.png`, `sp-989-01.jpg` | pétales bleu pâle, pleins, bord net ; jet blanc flou sortant du grand bord (2007) | anciens |

- **Attribution.** Les rendus de 2008 sont d'un participant, Schimz ; l'auteur les a publiés et repris dans son exposé. Écrire « rendu publié par l'auteur », pas « dessin de l'auteur ».
- Toute mesure sur ces images est **D**.

---

## 1. Corolle (ensemble)

**1. Ce que c'est.** Douze pétales plats en couronne, évasés vers l'arrière, portant tous les moteurs. Elle ne tourne pas et ne touche pas le corps.

**2. Cotes.** `corolle.nombre_petales` 12 (S) · `corolle.angle_axe` 30° (S) · `corolle.rayon_interieur` 5000 m (D) · `arche.rayon_hors_tout` 8000 m (S) · `corolle.longueur_axiale` 5200 m (D) · `corolle.surface` 204 km² (S) · `petale.decalage_angulaire` 15° (D) · `petale.intervalle_interieur` 860 m, `petale.intervalle_exterieur` 370 m (D) · `corolle.temperature` 6000 K (S, maximum ; recalcul 5400 K, D).
- Conséquence peu visible sur les plans : à 30° de l'axe, **la face des moteurs regarde surtout vers l'axe** (normale : 0,87 vers l'axe, 0,5 vers l'arrière) (D). La corolle est un entonnoir, non un disque.
- Coins du grand bord : √(8000² + 1950²) = **8234 m** de l'axe si 8000 m est pris au milieu du bord, comme dans la maquette (D). Voir question 4.

**3. Aspect.**
- Allumée : mosaïque de cellules « d'un blanc éblouissant » (S, `corolle.couleur_allumee`, `09` « La corolle allumée et éteinte » ; `t16839090-03.jpg`). Blanche en vue réaliste, rouge en vue schématique (E, `propulsion-q08`, tranché).
- Éteinte : gris clair (S, `corolle.couleur_eteinte`, d'après `t14640506-01.jpg`). **Mais** le modèle de février 2015, repris dans l'exposé p. 28, la montre **gris très sombre** (D, image regardée). Voir question 5.
- Tout est en câbles, sauf les moteurs (S, `09` « La structure »).
- **Armature entre pétales** : sur `t14640506-01.jpg`, des liens fins franchissent chaque vide, l'un au grand bord, les autres échelonnés jusqu'au petit bord ; sur `t40956828-01.jpg`, un cadre plus épais court le long du grand bord, du petit bord, et un lien traverse à mi-longueur (D). L'auteur : les pétales sont « solidement reliés entre eux par des câbles » (S, sp-290-004).

**4. Manques et propositions.**
- Nombre et section des liens : quatre polygones, aux rayons des quatre attaches de haubans (5000, 6000, 7000, 8000 m) (**E** ; appui : images ci-dessus, et la patte d'oie tire les deux bords l'un vers l'autre, effort qu'un lien en travers doit reprendre). Diamètre 1,6 m, la moitié d'un hauban (**E**).
- Ces liens sont dans le vide entre deux jets : ils ne reçoivent pas le souffle, seulement le rayonnement.

**5. Distances.** 45 km : fleur à douze pétales, vides nets ; allumée, rien d'autre n'est lisible. 5 km : hexagones, bord dentelé, liens entre pétales. 50 m et contact : voir pétale et moteur. *Vraie forme* : pétales, liens. *Motif* : grain des moteurs.

**6. Maquette.** Douze pétales corrects aux cotes. Manquent tous les liens entre pétales.

## 2. Pétale

**1. Ce que c'est.** Un trapèze plat de 6 km : un filet de câbles tendus, un moteur à chaque nœud.

**2. Cotes.** `petale.petit_cote` 1790 m, `petale.grand_cote` 3900 m, `petale.longueur` 6000 m, `petale.surface` 17 km² (S ; 3900 m tranché par `propulsion-q07`) · `petale.nombre_hexagones` 144 (S) · `petale.largeur_hexagone` 370 m (D) · `petale.epaisseur` 100 m (E).
- Environ 8000 moteurs par pétale (S, fs-3930704-003) ; 144 × 54 = 7776 (D).

**3. Aspect.**
- **Cartouche des plans** (exposé p. 20) : hexagones sur un fond uni ; deux côtés parallèles aux bases ; colonnes dans la longueur ; 3 hexagones pleins au petit bord ; colonnes ajoutées par paliers vers le grand bord. **Aucun hexagone n'est coupé** : il reste un triangle de fond entre la dernière colonne et le bord (D).
- **Rendus** : les pétales n'ont pas de bord droit ; le contour suit les hexagones, **en dents** (D, `t16839090-02.jpg`, `-03.jpg`, `t40956828-01.jpg`). Au-delà des hexagones, au bout du pétale, un **plateau sombre** à coins arrondis dépasse (D, `t16839090-02.jpg`, à droite).
- Filet de câbles, moteurs arrimés aux nœuds (S, t49830828-005). Carbone et métaux (S, `corolle.materiau`).
- Tranche visible, claire, sur `t14640506-01.jpg` (D).
- Éléments modulaires, remplaçables un par un (S, fs-3930704-001, -005).
- Pas de bouclier devant les moteurs (S, fs-3930704-006).
- En 2008, un film miroir posé sur le « plancher » des hexagones (S, t14646181-008 ; état ancien).

**4. Manques et propositions.**

| Manque | Proposition (**E**) | Appui |
|---|---|---|
| Bord du pétale | contour denté par les grands hexagones entiers, tendu dans un **câble de rive** qui suit, lui, le trapèze coté ; filet nu dans les triangles restants | cartouche et rendus ; un filet en tension a besoin d'une ralingue, comme une voile |
| Face avant, côté corps | filet visible : câbles porteurs dans la longueur, tous les 370 m, câbles en travers, puis mailles de 50 m ; au nœud, le fond d'un moteur, avec ses câbles d'arrimage | `propulsion-l03` |
| Ce qui occupe les 100 m | deux nappes de câbles, une sous les moteurs, une au dos, reliées par des câbles obliques ; vide entre les deux | épaisseur nécessaire pour qu'un filet résiste à la flexion ; `petale.epaisseur` |
| Sens de la couleur | structure de carbone très sombre, film réfléchissant clair sous les moteurs | carbone (S) ; film de 2008 ; règle ensemble les deux teintes de la corolle éteinte |
| Circulation des équipes | mains courantes et lignes de vie le long des câbles porteurs, pas de passerelles pleines | on y circule en scaphandre, en apesanteur (S, `09` « Y vivre et y travailler ») |
| Arrivée des glaçons | une ligne de convoyage par câble porteur, à partir des haubans | `propulsion-l07` (E) ; 27 t/s au départ, soit 2,25 t/s par pétale (D) |

**5. Distances.** 45 km : trapèze, lumineux d'un côté, sombre de l'autre. 5 km : bord denté, 144 hexagones, au dos les câbles porteurs. 50 m : moteurs un à un, filet, étais. Contact : torons d'un câble, attaches, lignes de vie. *Vraie forme* : contour denté, rive, câbles porteurs, tranche ajourée. *Motif* (à remplacer par des formes sous 2 km environ) : mailles de 50 m, moteurs.

**6. Maquette.** `petal-slab` : dalle pleine de 100 m, flancs et dos lisses : **faux dans l'esprit** (« un pétale n'est pas une plaque », `09`). Hexagones **coupés** par le trapèze : contraire au cartouche et aux rendus. Petit bord taillé en biseau : voir section 14. 144 centres : juste.

## 3. Moteurs et alvéoles

**1. Ce que c'est.** Des puits hexagonaux où des charges de fusion explosent une à une dans le vide. Deux niveaux : 144 grands hexagones par pétale, 54 moteurs dans chacun.

**2. Cotes.** `moteur.nombre` 93 312 (S ; se dit « près de cent mille ») · `moteur.nombre_par_hexagone` 54 (S) · `moteur.largeur_alveole` 50 m (D) · `moteur.ouverture` 30 m (S) · `moteur.puissance` 10 PW (S) · `moteur.puissance_unitaire` 107 GW (D) · `moteur.boule_diametre` 10 m (S, envisagé en 2019). En 2019, l'auteur parle de « plusieurs milliers d'alvéoles » (S) : `propulsion-c10`, `propulsion-q02`, ouvert ; le projet dessine les deux niveaux.

**3. Aspect.**
- `t16839090-02.jpg` : chaque grand hexagone est une **plaque distincte, à bord net**, semée de **points lumineux ronds** en réseau triangulaire serré, sur fond sombre ; un halo surexpose son centre. On compte une dizaine de points sur sa largeur, donc plus que 54 en tout (D). Les joints entre hexagones restent à peine plus sombres.
- `t16839090-03.jpg` : de loin, blanc uni avec un fin réseau de joints noirs.
- Chaque moteur tire « devant un bouclier de glace », dans un fort champ magnétique (S, t55913254-007, -009). Barillet, laser ou faisceau d'électrons (S, `moteur.sequence_tir`).
- « Le moins solide possible », presque aucune pièce mobile (S, `08` « Des moteurs presque sans matière », « Le point faible »).
- L'auteur tient la structure du moteur pour « un énorme point d'interrogation » (S, t49841064-012).

**4. Manques et propositions.**
- **Orientation (`propulsion-q06`, E : alvéoles vers l'arrière, en marches).** Vérification géométrique (D) :

  | Marche | Hauteur vers l'extérieur (× sin 30°) | Avancée le long de l'axe (× cos 30°) | Creux sous le plan du pétale |
  |---|---|---|---|
  | un moteur, 50 m | 25 m | 43 m | 22 m : tient dans les 100 m |
  | un grand hexagone, 370 m | 185 m | 320 m | 160 m : **ne tient pas** |

  Les marches sont donc à l'échelle du **moteur**, pas du grand hexagone. Et une ouverture **ronde** de 30 m tournée vers l'arrière ne tient pas dans une marche de 25 m : deux voisins se masqueraient.
- **Proposition (E)** : un puits hexagonal dont les parois sont parallèles à l'axe de l'arche, donc oblique par rapport au pétale ; ouverture de 30 m mesurée dans le plan du pétale (vue de l'arrière, une ellipse de 30 × 15 m) ; fond en marche, face à l'arrière. Cela respecte ensemble les 30 m, les 50 m et la direction du jet. Vu de face, on voit les fonds ; vu de côté, des persiennes.
- **Contenu (E, `propulsion-l02`, à dire comme tel)** : anneau de bobines au bord (section 4) ; orifice central de 1 à 2 m par où sort la charge ; trois à six petites fenêtres de tir au pourtour ; fond clair réfléchissant, marqué par l'usage. Rien d'autre.
- **Cadence (D, avec les chiffres de 2026).** Il faut 7 à 10 cm d'eau autour de la charge (S, t74653641-013), donc une boule d'au moins 20 cm de diamètre, soit 3,8 kg. Au débit de A1, chaque moteur consomme 27 000 / 93 312 = 0,29 kg/s : **un tir toutes les 13 s par moteur**, environ **7000 tirs par seconde sur la corolle**, 1,4 TJ chacun. Fin de A2 : un tir toutes les 160 s environ. Cela soutient le choix « scintillement continu » (E, `propulsion-q01`). Au freinage, plus de boule de neige (S, `moteur.charge_freinage`) : cadence inconnue.
- **Ce que l'œil verrait** : le plasma traverse 30 m en 35 µs (30 m / 867 km/s, D). L'éclair est instantané ; ce qui dure, c'est la surface chaude. À 60 images par seconde, environ 120 moteurs sur 93 312 tirent pendant une image (D) : **lueur stable, piquée d'étincelles rares**, et non clignotement général. C'est aussi plus sûr pour les personnes photosensibles.

**5. Distances.** 45 km : blanc uni, joints des hexagones à la limite. 5 km : hexagones, grain des moteurs. 50 m : un ou deux moteurs, puits, bobines, étincelle. Contact : fond, orifice, gaine des bobines. *Motif* jusqu'à 1 ou 2 km ; *vraie forme* au-delà, seulement autour de la caméra.

**6. Maquette.** `petal-cells` : fond plat à 30 m sous la face ; moteurs rendus par un motif d'hexagones clairs. Manquent : orientation vers l'arrière, points ronds sur fond sombre, étincelles. Le creux de 30 m des grands hexagones et leur bord de 10 m sont des choix sans source ; le rendu montre plutôt des plaques affleurantes séparées par un joint.

## 4. Tuyère magnétique

**1. Ce que c'est.** Un champ magnétique qui contient l'explosion et oriente le jet. L'élément le plus constant de la propulsion, cité depuis 2006.

**2. Cotes.** `moteur.champ_magnetique` (S, sans valeur). Aucune cote.

**3. Aspect.** Aucun dessin. En 2008, l'auteur envisageait des **tubes creux où circule un plasma** parcouru par un fort courant (S, sp-1242-018). Courant tiré de la chaleur du bouclier d'eau (S, t74653641-024, hypothèse).

**4. Proposition (E).** Deux anneaux de bobines par moteur, l'un au fond, l'un à l'ouverture de 30 m, section de 2 m, gaine claire réfléchissante, câbles d'alimentation vers le filet. Appui : il faut un champ plus fort au fond qu'à la sortie pour pousser le plasma dehors ; une bobine supraconductrice doit rester froide à côté d'une source à plusieurs milliers de degrés, d'où l'écran réfléchissant. Le champ lui-même ne se voit pas : pas de lignes de champ en vue réaliste.

**5. Distances.** Invisible à 45 et 5 km ; anneau à 50 m ; gaine et raccords au contact. *Vraie forme*, comprise dans le moteur proche.

**6. Maquette.** Absente (`couverture.yaml`, `sans_cote`).

## 5. Jets

**1. Ce que c'est.** De la glace devenue plasma, éjectée parallèlement à l'axe. Vers l'arrière en A1 et A2, vers l'étoile en A3, rien en vol libre.

**2. Cotes.** `moteur.vitesse_ejection_a1` 867 km/s, `…_a2_debut` 1380, `…_a2_fin` 3000, `…_a3` 4800 (S) · `moteur.debit_a1` 27 t/s, 10,5 → 2,2, puis 0,9 (S) · `moteur.direction_jet` (S) · `moteur.couleur_jet` (E) · densité moyenne 1,5 × 10⁻¹⁰ kg/m³ au départ, 9 × 10⁻¹³ au freinage (D, `08` « Ce que l'on voit »).

**3. Aspect.**
- Zone **mauve pâle**, légendée « éjection plasma », qui commence **au grand bord** des pétales et va jusqu'au cadre, en pâlissant ou non selon l'image ; elle couvre tout le disque, axe compris (D, `fs-3930449-01.png`, `cs-219908-01.gif`, `fs-4477172-01.jpg`). C'est un aplat de schéma.
- En 2007, un blanc flou, **un jet par pétale**, séparés (D, `sp-989-01.jpg`).
- Depuis 2013, plus aucun jet dessiné (D). Aucun rendu en volume n'en montre, même corolle allumée (D, `t16839090-03.jpg`).
- Une traînée de plasma en expansion, qui se recombine en s'éloignant (S, `moteur.jet_trace`).

**4. Manques.** Ouverture, température, ionisation, éclat : section 13. Proposition déjà prise : voile blanc bleuté qui pâlit vers le mauve et s'efface en une à deux longueurs de corps (E, `propulsion-l05`).
- **Forme (D)** : douze nappes, à la section des pétales vus de l'arrière, séparées par les douze vides, autour d'un **cœur vide** de 5000 m de rayon où se trouvent le cône, la pointe du mât et l'émetteur.
- **Ouverture : 4° au plus (D)**, sinon le souffle atteint les haubans, ce que l'auteur exclut (S, sp-290-003). Calcul : à r = 5000 m, le brin extérieur passe à x = -11 035 m, soit 6015 m derrière les moteurs, avec un demi-vide de 430 m ; arctan(430 / 6015) = 4,1°.

**5. Distances.** 45 km : voile très faible, ou rien. 5 km : bord de nappe, vides. 50 m et contact : rien, on est dedans ou dehors. *Ni motif ni forme* : volume additif.

**6. Maquette.** Aucun jet.

## 6. Mât (fuseaux, tubes, colliers, pointes)

**1. Ce que c'est.** Deux fuseaux bout à bout sur l'axe, chacun fait de douze tubes de carbone autour d'un vide. Seule pièce comprimée de l'arche.

**2. Cotes.** `mat.longueur_fuseau` 12 400 m (D) · `mat.nombre_poutres` 12, `mat.diametre_poutre` 30 m, `mat.diametre_interieur_poutre` 24 m (S) · `mat.rayon_bouts` 58 m, `mat.rayon_renflement` 190 m (D) · profil parabolique (E, `propulsion-l04`) · `mat.nombre_colliers` 11 par fuseau (E) · `cables.mat_nombre` 36, `cables.mat_diametre` 70 cm (S).

**3. Aspect.**
- Tubes lisses, gris sombre, mats, sans joint ni marque (D, `t16839090-02.jpg`) ; gris moyen sur `sp-1173-02.jpg`. Carbone (S).
- **Colliers** (`mat.colliers`, S ; détail lu sur `t16839090-02.jpg`, D ; échelle : tube de 30 m ≈ 128 pixels) : manchon **carré à angles abattus**, à peine plus large que le tube (environ 35 m), long d'environ 30 m, raccordé au tube par un épaulement ; alignés d'un tube à l'autre.
- **Cerclage** entre deux colliers voisins : **six faisceaux plats de trois câbles noirs**, soit 18 câbles, sur environ 17 m. Chaque câble y mesure environ 0,7 m : l'image confirme les 70 cm et les groupes de trois du texte (D). Le compte diffère des 36 câbles du texte, qui sont des câbles de calcul : ne pas confondre.
- Rien au milieu du fuseau, ni rotule ni entretoise (D, `sp-1173-02.jpg`) ; un anneau au renflement sur `t14640506-01.jpg` (D).
- Bouts : douze disques clairs jointifs, tubes coupés droit (D, `sp-1173-02.jpg`).
- Modèle de 2015 : nœuds serrés près de la pointe, plus larges au milieu, régulièrement espacés (D, `t40956828-01.jpg`).

**4. Manques et propositions.**
- **Cerclage au renflement** : les tubes y sont à 98 m d'axe en axe (2π × 190 / 12, D). Garder six faisceaux de trois câbles de 0,70 m par intervalle, à chaque rang (**E**, d'après le rendu).
- **Pointe** (`propulsion-l04`) : cône de raccord d'une centaine de mètres, du cercle de 146 m à un **nœud** ; anneau portant douze chapes, une par faisceau de haubans, dans les plans des vides (**E**). Appui : un nœud unique retient la corolle (S, fs-5744621-045) ; boules grises de l'exposé p. 24. Nœud d'environ 30 m.
- **Appareillage de la pointe** : une poulie double par chape, un amortisseur à l'attache (**E** pour la forme ; S pour l'existence : poulies de `sp-686-01.jpg`, dont trois à la pointe ; amortisseurs fs-3934122-002).
- **Sas** : un par tube, rond, à bord épais, fermé par deux paupières (S, récit, `navette.sas_mat`). Place : côté poupe, entre le bouclier d'eau et le corps (**E**, `liaisons-l04`). Diamètre proposé 8 m (**E** : il doit laisser passer une navette de 4 m de large).
- Lueur : voir section 13, le mât est à l'ombre du cône.

**5. Distances.** 45 km : un trait qui s'épaissit. 5 km : douze tubes distincts au renflement, rangs de colliers. 50 m : collier, dix-huit câbles noirs, sas. Contact : surface de carbone, fibres enroulées (**E** : enroulement hélicoïdal, façon ordinaire de faire un tube en fibre). *Vraie forme* : tubes, colliers, cerclage, raccords. *Motif* : fibres.

**6. Maquette.** `mast` : douze tubes par fuseau, au bon profil. Manquent colliers, cerclage, cônes de raccord, nœud, sas. Les tubes s'arrêtent net à la pointe et au palier, sans rien pour les réunir. Teinte `#6d7076` plus claire que les rendus.

## 7. Haubans de la corolle

**1. Ce que c'est.** Douze faisceaux, un par vide, de la pointe arrière du mât aux pétales. Toute la poussée y passe.

**2. Cotes.** `cables.haubans_corolle_nombre` 12 (S) · `cables.haubans_corolle_attaches` 4 (E) · `cables.haubans_corolle_diametre_proxima` 3,2 m (D ; tranché `mission-q07`) · `cables.contrainte` 600 MPa (S) · `redondance.exemplaires` 4 (S).
- Les 3,2 m sont le diamètre d'un **faisceau entier**. La maquette donne 3,2 m à **chacun des quatre brins** : la section est alors quatre fois celle qui porte la charge, ce qui correspond à la redondance de quatre. À garder, en le disant (D).

| Brin, attache à r = | Longueur | Angle avec l'axe | Rencontre le cône du bouclier d'eau |
|---|---|---|---|
| 5000 m | 8910 m | 34° | jamais en route : il court **dessous**, et sort au petit bord |
| 6000 m | 8240 m | 47° | à r = 1690 m, x = -10 805 m |
| 7000 m | 8020 m | 61° | à r = 1150 m, x = -11 756 m |
| 8000 m | 8290 m | 75° | non : passe 390 m au large du petit bout |

(D, jeu de 20 m compris.) Deux brins sur trois seulement traversent donc vraiment la coque ; le premier l'effleure à son attache.

**3. Aspect.** Fibre de carbone (S). Fins, gris, en éventail depuis la pointe (D, `t14640506-01.jpg`, où un brin aboutit à chaque coin de petit bord). Sur `t40956828-01.jpg`, les faisceaux vont aussi à mi-longueur et au grand bord (D). Boucles fermées qui défilent devant des capteurs (S, sp-692-030, -031). Ils restent à l'abri du souffle (S).

**4. Propositions (E).**
- Chaque brin : quatre câbles parallèles de 1,6 m (même section qu'un câble de 3,2 m), écartés de 5 m par des entretoises tous les 500 m. Appui : redondance de quatre ; un impact ne doit pas couper les quatre à la fois ; les boucles défilent, donc aller et retour.
- Patte d'oie : pièce de jonction, deux câbles courts, poulie sur la rive du pétale.
- Gaine claire sur la partie exposée : le carbone nu, à quelques centaines de mètres d'une surface à plusieurs MW/m², chaufferait trop (section 13).

**5. Distances.** 45 km : rien, ou un trait d'un pixel. 5 km : éventails. 50 m : quatre câbles, entretoises. Contact : torons. *Vraie forme* partout, avec épaisseur minimale à l'écran ; torons en *motif*.

**6. Maquette.** `corolla-stays` : tracé conforme. Traverse le cône sans ouverture. Un seul câble par brin, pas de jonction ni d'attache.

## 8. Haubans de proue

**1. Ce que c'est.** Câbles de la pointe avant du mât au bord de la face avant de la glace.

**2. Cotes.** `cables.haubans_proue` (S) · `cables.haubans_proue_traction` 2,2 Mtf (D). Nombre : aucun paramètre.

**3. Aspect.** Exposé p. 20 agrandie : **six lignes pointillées au-dessus de l'axe** ; un faisceau semblable en dessous sur la page 21, non compté. La plus haute part de l'arête ; les autres, de points échelonnés sur la face, aux hauteurs 1 – 0,89 – 0,79 – 0,68 – 0,52 – 0,34 du rayon (D). Modèle de 2015 : des câbles partent aussi du bord arrière de la glace et passent à l'arête avant (D, `t40956828-01.jpg`).

**4. Propositions (E).** **Vingt-quatre** câbles sur l'arête, deux par secteur : de profil, les deux moitiés se superposent et il reste douze traits, comme dessiné. Réserve : un cercle de 24 points réguliers donnerait 0,99 – 0,92 – 0,79 – 0,61 – 0,38 – 0,13, ce qui ne colle pas bien ; l'autre lecture est une répartition sur la face, qui tiendrait mieux le bloc. À chaque attache, une plaque d'appui noyée dans la glace, qui répartit l'effort (la glace casse sous charge ponctuelle).

**5. Distances.** Comme les haubans de corolle. **6. Maquette.** `ice-stays` : douze câbles sur l'arête seule : de profil, moins de traits que les six comptés au-dessus de l'axe.

## 9. Palier, bagues, câbles en X

**1. Ce que c'est.** Une rotule magnétique supraconductrice : le mât fixe y pousse le corps qui tourne, sans contact.

**2. Cotes.** `palier.diametre` 25 m (S) · `palier.nombre_disques` 3 (S) · `palier.diametre_bagues` 53 m, `palier.ecart_bagues` 50 m (D) · `palier.segments` 12, `palier.jeux` 4 (S) · `palier.champ` 18 T (S) · `palier.coquilles_secours` 3 (S, envisagé) · `palier.rayon_secours` 137 m (D).

**3. Aspect** (`fs-3934122-02.png`, médaillon ; D) :
- trois **disques** bleu-violet serrés, vus par la tranche, que traverse le faisceau bleu nuit du mât ;
- **câbles noirs** qui passent au ras des disques, s'écartent jusqu'aux bagues, y changent de pente, puis filent en X vers les anneaux ; les extérieurs sont groupés par quatre ou cinq et se séparent en s'éloignant ;
- **bagues** bleu clair, avec un nœud à chaque câble ;
- une bande à barreaux, bleu très pâle, d'un côté à l'autre du Moyeu, entre les deux bagues.
- Métal ou céramique (S, fs-4537064-048). Forme sphérique (S). Douze segments en étoile (S).

**4. Propositions (E).**
- Raccord du mât : cône d'une centaine de mètres par fuseau, de 146 m à 25 m de diamètre (`propulsion-c17`).
- Trois disques de 25 m, épais de 5 m, faces bombées en calotte, divisés en douze segments ; jour de quelques dizaines de centimètres entre fixe et tournant. Appui : rotule, lévitation.
- Un jeu de trois segments sur quatre écarté de la surface : celui qui est en entretien (S pour le roulement ; E pour la pose).
- Cryostat clair autour des bobines ; conduites vers le Moyeu, côté tournant.
- Coquilles de secours : ne pas les dessiner (envisagées, jamais dessinées, placées aux anneaux sans cote).

**5. Distances.** Invisible du dehors. Dans le tunnel : à 500 m, le nœud et le X ; à 50 m, disques, bagues, segments ; au contact, le jour entre fixe et tournant, et le **défilement** : à 12,5 m de rayon, le bord passe à 0,55 m/s (0,044 rad/s × 12,5 m, D). *Vraie forme* en entier.

**6. Maquette.** `bearing` : sphère de 25 m, sans disques. `bearing-rings` : bagues dans le repère **fixe**, alors que la coupe range la câblerie du palier parmi les pièces « en rotation » et que `09` dit que les câbles en rotation se resserrent sur les bagues (fs-4595042-062, S). **À corriger.** Câbles en X absents.

## 10. Cage d'écureuil, brides

**1. Ce que c'est.** La cage reçoit la poussée du palier par les câbles en X ; les brides la passent à la paroi du tunnel. Tout tourne.

**2. Cotes.** `cage_ecureuil.rayon` 240 m (D), `.longueur` 3700 m (E), `.nombre_tiges` 12 (D), `.nombre_anneaux` 6 (S), `.position_anneaux` ±1600, ±1700, ±1800 m (E) · `cables.brides_paroi` (S).

**3. Aspect** (`fs-3934122-02.png`) : anneaux larges, bleu clair, avec un **œillet** à chaque tige ; tiges bleu clair. Brides **jaune d'or**, croisées, chaque anneau relié à plusieurs points d'une longue **plaque en lentille** ancrée à travers la paroi ; trois V par côté, de 40 à 50° (S, `09`). « Végétales » : elles prolongent la paroi vivante (S).

**4. Propositions (E).** Brides : de r = 240 m à la paroi du col, 500 m, soit 260 m de haut ; à 45°, 260 m de portée le long de l'axe. Anneau à ±1800 m : sa branche extérieure dépasserait le bout du tunnel (1900 m) ; la raccourcir, ou l'ancrer sur la lèvre du fond. Douze brides par anneau et par sens, une par tige. Bois noueux qui s'épaissit en racine à l'ancrage, couleur de bois clair plutôt que jaune vif. Câbles en X : quatre par tige et par côté (redondance ; médaillon).

**5. Distances.** Visibles seulement dans le tunnel et en coupe. *Vraie forme* ; écorce en *motif*.

**6. Maquette.** Cage et anneaux présents (autre fichier de pièces). Brides et câbles en X absents : **la chaîne de la poussée est interrompue à deux endroits**.

## 11. Sphère des métaux

**1. Ce que c'est.** La réserve de métaux, à la pointe avant du mât ; à la poupe pendant le freinage.

**2. Cotes.** `arche.masse_sphere_metaux` 5 Mt (S) · `proue.sphere_rayon` 70 m (D, peut n'être qu'un symbole) · `arche.position_sphere_metaux` +12 500 m (D).
- 5 × 10⁹ kg / (4/3 π 70³) = 3480 kg/m³, soit 44 % de la densité du fer (D) : à cette taille, **ce n'est pas une boule pleine**.

**3. Aspect.** Point noir (D, exposé p. 20). Les récits en font la « sphère des Oboles », où l'on conduit les morts (S, récit, `18`).

**4. Proposition (E).** Une pelote de lingots et de pièces serrés dans un filet de câbles, sur un noyau porté par la pointe du mât ; intervalles visibles. Appui : densité ci-dessus ; une réserve doit se prélever morceau par morceau ; en micropesanteur, un filet suffit. Teinte sombre, éclats métalliques.

**5. Distances.** 45 km : un point. 5 km : une boule au foyer des haubans. 50 m : blocs, filet, nœud des haubans. Contact : métal brut. *Vraie forme* : silhouette bosselée, filet ; *motif* : blocs à distance.

**6. Maquette.** Boule lisse, métallique claire ; haubans qui entrent dans son centre, sans nœud.

## 12. Pointes du mât : communications, pilotage ; pylônes

- **Communications.** Émetteur laser à la pointe arrière, sur l'axe (E, `communications.emplacement_emetteur`, `liaisons-q01` ouverte) ; télescope de 2 m sur socle orientable (`liaisons-l01`). Puissance 1 MW (S). Faisceau invisible dans le vide : **ne pas le dessiner**. À 50 m, petit tube sur son socle, avec pare-lumière (E : la corolle l'entoure). Motif : aucun. Maquette : absent. En A3, il est à côté de la sphère des métaux, qui lui boucherait la vue s'il est exactement sur l'axe : le décaler (E).
- **Pilotage.** La direction se prend en inclinant le mât (`mat.debattement` 10° au plus, S ; environ 2° au départ, D), par des moteurs électriques qui tirent sur des câbles (S, t17527282-055, -056). Rien n'est à voir aux pointes. Proposition : douze cabestans dans le tunnel, près des anneaux de la cage ou des bagues (E). Aucune source ne les place : rang faible, montrer seulement si le tunnel se visite.
- **Pylônes.** **Aucune source n'en place dans la propulsion.** Le mot n'existe, chez l'auteur, que pour le téléphérique intérieur, entre hexagones (S, t16547748-045). À retirer de la liste de ce groupe.

---

## 13. Les jets et l'éclat de la corolle

### Ce que la documentation permet d'affirmer
- En marche, l'arche brille en lumière visible, en ultraviolet, en rayons X et gamma, et c'est une forte source radio (S, t31375394-003, -004 ; `moteur.rayonnement_jet`).
- L'auteur donne à la corolle 10¹⁶ W **rayonnés** sur 2 × 10⁸ m², d'où 6000 K (S, exposé p. 23). C'est un **maximum** : toute la puissance y est supposée perdue.
- Or les mêmes 10 PW sont la puissance du **jet** : ½ q u² les redonne dans les trois phases (D, `moteur.puissance`). On ne peut pas avoir les deux. **La part perdue en chaleur, f, est la grandeur qui commande tout** ; l'auteur ne la connaît pas : « 20 %, 10 % ou 1 % » (S, t14656056-003, 2008).

### Ce que f change (D : T = (f P / S σ)^¼, corps noir, une face, 204 km²)

| f | Température | Couleur | Puissance émise | Part visible | Luminance |
|---|---|---|---|---|---|
| 100 % | 5420 K | blanc, très proche du Soleil | 49 MW/m² | 45 % | 1,4 × 10⁹ cd/m² (le Soleil : environ 1,6 à 2 × 10⁹) |
| 20 % | 3630 K | blanc chaud, jaune orangé | 9,8 MW/m² | 23 % | 1,3 × 10⁸ |
| 10 % | 3050 K | lampe halogène | 4,9 MW/m² | 13 % | 3 × 10⁷ |
| 1 % | 1720 K | orange rouge | 0,5 MW/m² | 1 % | 6 × 10⁴ |

- Le blanc éblouissant reste juste : c'est ce que dit et montre l'auteur. Mais la couleur blanche **suppose** une perte proche du maximum, ou un plasma plus chaud qui ne couvre qu'une partie de la surface.
- À 20 000 K (matelas de plasma, piste de 2008 à 2015, `energie-q04`), le maximum est à 145 nm, en ultraviolet, et la teinte visible est bleutée.
- Aucun solide ne tient à 5400 K (le carbone se sublime vers 3900 K). **Ce qui brille est le plasma ou une surface brièvement portée à très haute température ; le filet, les joints, la rive restent des silhouettes sombres.** C'est ce que montrent les rendus de 2008.

### Où va la lumière (D ; tirage de 400 000 rayons, pétales plats et pleins, cotes de la documentation, jeu de 20 m)

| Destination | Émission perpendiculaire au pétale | Émission tournée vers l'arrière (fonds en marches) |
|---|---|---|
| Espace | 56 % | 91 % |
| Autres pétales | 12 % | 4 % |
| **Cône du bouclier d'eau** | **31 %**, soit 20 MW/m² en moyenne pour f = 100 % | 4 %, soit 2,9 MW/m² |
| Jupe | 1,2 %, soit 1,2 MW/m² | 0,9 % |
| Mât | 0, sauf ses 380 derniers mètres (0,4 MW/m²) | 0 |
| Coque | moins de 0,1 % | 0 |
| Glace | 0 | 0 |

Conséquences pour le rendu :
1. **La corolle n'éclaire ni la coque ni la glace** : c'est le but du cône d'ombre (S, t42071033-013). Elle ne peut pas servir de lumière principale pour le corps. De côté et de l'avant, l'arche est noire, avec une fleur de lumière derrière. Une lumière d'appoint reste nécessaire pour voir le corps, et elle est un choix.
2. Elle éclaire violemment le **cône**, la face arrière de la jupe, les haubans, la pointe du mât, et les pétales entre eux. Ce sont ces surfaces qui disent sa puissance.
3. Vue de l'avant ou de côté, on voit le **dos sombre** des pétales proches ; la lumière passe par les vides.
4. Émission presque nulle vers l'avant (1,4 % de ce qui s'échappe, puis 0).
5. À 45 km dans l'axe, derrière : 580 fois l'éclairement du Soleil sur Terre pour f = 100 % ; il faut reculer à 1000 km pour retrouver celui du Soleil (D : loi de Lambert, 102 km² projetés).
6. Un objet blanc en plein soleil a une luminance d'environ 3 × 10⁴ cd/m² : la corolle est des dizaines de milliers de fois plus brillante. L'émission de 4 dans la maquette (1 = blanc de l'écran) est un symbole ; c'est le **halo** et l'assombrissement du reste qui doivent rendre l'éclat.

**Alerte.** Avec 20 MW/m², un mètre d'eau atteint l'ébullition en une vingtaine de secondes (1000 kg/m² × 4180 J/kg/K × 80 K / 20 MW/m², D). Le cône ne peut être ni noir ni gris mat côté moteurs : il lui faut un **miroir**. C'est ce qu'était ce cône en 2008, un film réfléchissant posé sur la câblerie (S, t14646181-006). Proposition : face arrière du cône et de la jupe en miroir clair, face avant graphite (**E**). `protection-l01` propose un graphite uni : à rapprocher.

### Le jet émet-il de la lumière visible ?
- Composition : hydrogène et oxygène ionisés, un peu d'hélium, traces du reste (D : glace et deutérium) en A1 et A2 ; hélium et restes de proton et bore en A3 (S pour la réaction, envisagée).
- Lumière du jet, ordre de grandeur (D, sous hypothèses : trois électrons libres par molécule d'eau, 10 000 K, 16 km d'épaisseur) :

| | A1 | fin de A2 | A3 |
|---|---|---|---|
| Recombinaison de l'hydrogène (rouge, 656 nm) | 0,3 à 1,3 cd/m² | 10⁻⁴ à 10⁻³ | 10⁻⁵ |
| Lumière de la corolle diffusée par les électrons (même teinte qu'elle) | 7 à 13 cd/m² | 0,2 à 0,3 | 0,04 à 0,08 |

- Le jet du départ serait donc visible à l'œil accoutumé au noir, **mais cent millions à un milliard de fois moins brillant que la corolle** (pour f = 100 %). Avec une exposition réaliste, corolle dans le champ, **on ne verrait pas de jet**. En freinage, il serait invisible.
- Il ne s'efface pas en deux longueurs de corps : la recombinaison demande environ 250 s, soit 200 000 km (D), et une ouverture de 4° ne double la largeur qu'après une centaine de kilomètres. L'effacement retenu est un choix graphique, à dire comme tel.
- Le mauve se défend : blanc bleuté diffusé, plus un peu de rouge de l'hydrogène (D). Il s'accorde aux schémas.
- **Proposition (E)** : voile très discret en vue réaliste, plus fort en A1, décroissant avec le débit, presque nul en A3 ; voile franc en vue schématique. Au plus près des alvéoles, blanc. Texte public : « On verrait à peine le jet : c'est presque un vide. L'éclat vient de la corolle. »

### À l'extinction
- Refroidissement par rayonnement d'une face (D ; masse du pétale **inconnue**, `propulsion-l09`) : pour 100 kg/m² de carbone, 2000 K en 2 min, 1000 K en 20 min, 800 K (dernière lueur rouge) en 40 min, température ordinaire en une demi-journée. Dix fois plus ou moins selon la masse.
- En vol libre, la corolle est donc **éteinte et sombre**, sans rougeoiement. Blanc, orange, rouge, gris : quelques secondes à l'écran pendant la mise à l'arrêt.

### Ce qui manque pour calculer
f ; température et durée de l'éclair ; ionisation et température du jet ; ouverture du jet ; part du rayonnement en X et gamma ; masse par mètre carré du pétale ; réflexion du bouclier d'eau.

## 14. Pétales, jupe et haubans

### Ce que les plans montrent à l'attache
- **Exposé p. 20, à 500 points par pouce** (1 pixel de l'agrandissement ≈ 2,5 m) (D) :
  - la jupe part à environ 5 m de la face arrière du corps, au rayon de 5000 m ;
  - le petit bord des pétales est à environ **30 m** du corps, donc **25 m derrière** l'attache de la jupe ;
  - le coin du pétale le plus haut arrive **au rayon de la coque, pas au-dessus** ;
  - un petit coin gris dépasse : le bout du cône, environ 75 m plus haut que la coque, derrière la jupe ;
  - la jupe est dessinée **par-dessus** les pétales, translucide. Aucune attache, aucune épaisseur, aucune ouverture.
- C'est un dessin par transparence de formes superposées : il ne dit pas comment les pièces s'évitent. Les plans cotés (`fs-3737252-01.png`, `t42071033-02.png`) font partir pétale et jupe **d'un même point**.
- Modèle de 2015 (`t40956828-01.jpg`) : pétales nettement **détachés** du bouclier, qui est tenu par des **câbles** allant de l'attache jusqu'à son bord libre (D ; ancien sens de la jupe).
- Aucun biseau sur aucune image.

### Pourquoi les pièces se traversent
Pétale plat de 1790 m, milieu du petit bord à 5000 m : ses coins sont à √(5000² + 895²) = **5079 m**. La jupe, elle, est ronde. Au point d'attache commun, les coins dépassent donc de 79 m et percent la jupe. L'épaisseur aggrave : entre pétale et jupe, l'angle n'est que de 30°, et 100 m d'épaisseur côté corps touchent la jupe sur les 173 premiers mètres (100 / tan 30°).

### Proposition (E)
1. **Reculer les pétales de 70 m par rapport à l'attache du bouclier d'eau**, qui garde son jeu de 20 m. La face des moteurs redevient un trapèze entier, sans coin rogné. Contrôle (D) : coin à 21 m de la jupe (70 × sin 60° – 79 × cos 60°) ; milieu du bord à 35 m du cône. Le plan dessine déjà un recul, de 25 m.
2. **Amincir le dos sur les 150 premiers mètres**, de quelques mètres au petit bord à 100 m. Justification : le filet finit sur un câble de rive ; l'épaisseur n'est utile que là où le pétale fléchit, entre les attaches.
3. Cela remplace le biseau et l'arc de la maquette, sans source ni fonction.
4. Il faut un accord : `geometrie-q07` fait reculer corolle et bouclier d'eau **ensemble** de 20 m. À défaut, garder le biseau et l'expliquer par le câble de rive.

### Haubans et cône
- Images de 2010 à 2013 : la ligne grise qui va de la pointe du mât au petit bord des pétales **suit exactement le flanc du cône** (D, `fs-3930449-01.png`, `cs-219908-01.gif` agrandies). Texte de 2008 : le cône est posé sur la câblerie de la corolle (S, t14646181-006). **Le cône était donc porté par les haubans intérieurs.** Depuis septembre 2015, son petit bout est plus large, et la ligne n'est plus dessinée.
- Proposition (E) :
  - **brin de 5000 m** : court sous le cône et le porte, par des suspentes ; il sort au petit bord, dans le jour entre cône et pétales ;
  - **brins de 6000 et 7000 m** : même plan, donc **une seule fente par vide**, douze en tout, ouverte depuis le petit bout du cône jusqu'à r = 1700 m, large de 10 m, à lèvres renforcées. Une encoche au bord se monte et se démonte sans couper le câble, ce que la bascule exige ; un trou, non ;
  - **brin de 8000 m** : libre.
  - Les fentes sont en face des vides, non des pétales ; mais les pétales voisins les voient de biais : un volet en chicane derrière la fente (E).

## 15. Couverture

| Élément de `couverture.yaml` | Proposition |
|---|---|
| `tuyere_magnetique` | **devient montrable** avec le moteur proche, forme extrapolée, dite comme telle |
| `communications` | **devient montrable** : émetteur de 2 m à la pointe arrière ; place et forme extrapolées |
| `pilotage` | reste absent : fonction ; les cabestans relèveraient de `cables` |
| `navette` | les douze navettes de débarquement sont sur le mât arrière (S), 60 m, une par tube (E, `liaisons-l03`) : montrables, hors de ce groupe. Navettes de service : sas du mât montrable, le reste d'après les récits |
| `fusion`, `poupe` | restent absents : réaction, région |
| `evacuation_chaleur` | reste absent ; la lueur de la corolle en est la part visible |

Pièces manquantes sans ligne dans `couverture.yaml`, parce que leur élément est déjà représenté : colliers et cerclage (`mat`), liens entre pétales et câbles en X et brides (`cables`), jets (`moteur`). Les brides et les câbles en X mériteraient un élément distinct, pour être désignés.

## 16. Parcours et points d'intérêt

**Étapes du parcours**
1. **« Le gréement »** (après « La corolle ») : depuis l'arrière, près de la pointe du mât, moteurs éteints ou très atténués, on suit un faisceau jusqu'au pétale. La corolle tire sur ses haubans, le mât est la seule pièce comprimée.
2. **« Une mosaïque de moteurs »** : approche d'un pétale, de 5 km à 100 m. Hexagones, puis moteurs, puis un puits. Dire que l'intérieur est une proposition du projet.
3. **« La pièce qui pousse un monde »** : dans le tunnel, le palier. Tout converge sur 25 m ; d'un côté l'immobile, de l'autre ce qui tourne.
4. À modifier, « Quatre siècles moteurs éteints » : montrer l'extinction, du blanc au rouge puis au gris.

**Points d'intérêt**

| Titre | Ce qu'on voit | D'où |
|---|---|---|
| La pointe arrière du mât (existe) | nœud, douze chapes, poulies, émetteur | reprendre à 300 m ; la vue actuelle est à plus de 2 km |
| À travers le mât | un collier, les câbles noirs, et la corolle derrière : hommage au rendu de 2008 | x ≈ -12 250 m, à 150 m des tubes, regard vers le grand bord des pétales |
| Le dos d'un pétale | le filet, les fonds de moteurs, la lumière par les vides | entre jupe et pétale, r ≈ 7500 m |
| Un moteur (existe : « Les moteurs de près ») | un puits, ses bobines | 50 m, dans l'axe du jet, moteurs éteints |
| L'encoche du bouclier d'eau | deux haubans qui traversent le cône | r ≈ 1700 m, côté poupe |
| Les brides | racines de bois dans la paroi du tunnel | x ≈ 1750 m, r ≈ 350 m |
| La sphère des métaux (existe) | blocs et filet, nœud des haubans | garder |

La vue « à travers le mât » n'est possible que dans les 380 m de mât qui dépassent du cône : plus en avant, il cache les pétales (D). Or le rang de colliers le plus proche de la pointe, à un par kilomètre, tombe sous le cône : il faut un rang de plus vers x = -12 200 m, au pied du cône de raccord (E), utile aussi là où les haubans tirent.

## 17. Questions non tranchées

**Pour le projet**
1. Quelle part de chaleur perdue f afficher ? Le blanc suppose f proche de 100 % ; le simulateur et les textes doivent dire « au plus ».
2. Accepte-t-on qu'en vue réaliste le jet soit presque invisible ?
3. Reculer les pétales de 70 m derrière l'attache du bouclier d'eau, ce qui modifie `geometrie-q07` ?
4. Rayon de 8000 m : au milieu du grand bord (coins à 8234 m, qui dépassent de la ligne du cône d'ombre) ou aux coins (milieu à 7760 m environ) ? Le plan de profil met 8000 m au point le plus haut, donc à un coin.
5. Corolle éteinte : gris clair (2008, `corolle.couleur_eteinte`) ou gris très sombre (modèle de 2015, exposé p. 28) ? Le plus récent est le sombre, et c'est la teinte du carbone.
6. Bord des pétales : denté, comme sur les rendus et le cartouche, ou droit, comme de profil ?
7. Haubans de proue : 12 ou 24, sur l'arête ou répartis sur la face ?
8. Face du bouclier d'eau tournée vers les moteurs : miroir, ou graphite (`protection-l01`) ?

**Pour l'auteur** (déjà au registre, rien ne les tranche ici) : `propulsion-q01` (rythme ; les 7 à 10 cm d'eau mènent à des milliers de tirs par seconde), `propulsion-q02` (nombre d'alvéoles), `propulsion-q06` (direction des jets), `energie-q04` (matelas de plasma), `liaisons-q01` (émetteur).

**Points de documentation à vérifier, non corrigés**
- `propulsion-l01` et `09` disent que seuls les haubans extérieurs passent librement et que « les autres » traversent le cône : par le calcul, celui de 5000 m reste dessous et ne le rencontre qu'à son attache.
- `corolle.temperature` : 10 PW servent à la fois de puissance du jet et de puissance rayonnée. La note dit « maximum » ; les deux à la fois feraient 20 PW.
- `propulsion-q06` : les « marches d'escalier » ne sont possibles qu'à l'échelle du moteur, et pas avec une ouverture ronde de 30 m face à l'arrière.
- `08` donne la densité du jet en divisant par 204 km² ; vue de l'arrière, la corolle n'en présente que la moitié, 102 km² : la densité serait double.
