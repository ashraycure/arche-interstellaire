# 01 — Vue d'ensemble

L'arche est un vaisseau de vingt-cinq kilomètres de long qui emporte vers une autre étoile un morceau de nature terrestre et la petite nation qui y vit. Elle a été imaginée par Gilgamesh d'Uruk, qui la développe depuis 2005. Ce document la présente en quelques pages, dans son dernier état connu ; chaque partie renvoie au document qui la détaille. Les marques `[S …]`, `[D …]` et `[E …]` disent si une information est sourcée, déduite ou choisie par ce projet : voir [Ce que valent les informations](README.md#ce-que-valent-les-informations).

## L'idée

L'auteur cherche la plus petite structure où des générations humaines puissent se succéder sans limite de durée, loin de la Terre et sans son aide [S fs-3931615-001, t40961497-001]. Il en tire trois partis.

- **On va lentement.** Dans un voyage entre les étoiles, c'est l'énergie qui manque, pas le temps [S t8565524-006]. Le trajet dure donc des siècles.
- **On vit bien.** Personne ne doit se sentir enfermé. C'est la distance à laquelle le regard peut porter, une dizaine de kilomètres, qui fixe la taille de l'arche, et non le nombre de ses habitants [S arche.horizon_visuel, t17421340-002].
- **On reste dans le possible.** Aucune physique inconnue n'est supposée [S t7640805-010].

Voir [Principes de conception](15-principes-de-conception.md).

## À quoi elle ressemble

![Plan coté de l'arche par Gilgamesh d'Uruk, 2019](../../sources/hfr/medias/t55774363-01.png)

*« Dimensions de l'Arche », plan de Gilgamesh d'Uruk, dessiné en 2015, version de 2019. L'arrière est à gauche. La moitié haute montre l'extérieur par transparence, la moitié basse une coupe.*

De l'arrière vers l'avant, le long d'un même axe [S arche.ordre_axial] :

| Pièce | Ce que c'est | Dimensions | Tourne ? |
|---|---|---|---|
| **Corolle** | douze pétales plats couverts de moteurs, évasés comme une fleur | 8000 m de rayon au bord [S arche.rayon_hors_tout] | non |
| **Bouclier d'eau** | un cône et une jupe d'eau borée, qui arrêtent les neutrons des moteurs | 50 cm à 1 m d'épaisseur [S bouclier_eau.epaisseur] | non |
| **Corps** | le cylindre habité, creusé à ses deux bouts | 10 000 m de long, 5000 m de rayon [S corps.longueur, corps.rayon] | oui |
| **Moyeu** | un tube où l'on travaille, dans le tunnel au centre du corps : centrales, industrie, cultures | 3000 m de long, 450 m de rayon [S moyeu.longueur, moyeu.rayon_exterieur] | oui |
| **Bouclier carburant** | une montagne de glace d'eau, logée en partie dans le creux avant du corps | dépasse de 5100 m [S bouclier_carburant.longueur_exterieure] | non |
| **Mât** | un faisceau de tubes de carbone qui traverse tout sur l'axe et porte les moteurs | environ 25 km [D arche.longueur_tracee] | non |
| **Sphère des métaux** | une réserve de métaux, à la pointe avant du mât | non cotée [S t55774363-042] | non |

Vu de profil, le corps est un carré, noir mat. Sa coque est faite de bourrelets de bois vivant de quelques mètres de large, sans aucun hublot [S paroi.hublots]. Quand les moteurs marchent, on ne voit de loin que la corolle.

L'auteur écrit « longueur hors tout 18 000 m » sur ses plans, mais les dessine avec 25 000 m ; la documentation suit le dessin et garde la question ouverte [S arche.longueur_hors_tout] [D arche.longueur_tracee]. Voir [Géométrie et rotation](02-geometrie-et-rotation.md) et [Corolle, mât et palier](09-corolle-mat-et-palier.md).

## Le monde intérieur

Le corps fait un tour en 2 minutes et 22 secondes [S corps.periode_rotation]. La force centrifuge y remplace la pesanteur : on vit sur la face intérieure du cylindre, la tête vers l'axe. En levant les yeux, on voit le sol d'en face, à 10 km [S t75583650-005].

- **Un océan** de 25 m de profondeur couvre toute la surface [S ocean.profondeur]. Environ 340 plates-formes hexagonales de 960 m y flottent et portent la terre, les forêts et la ville [S plateforme.nombre, plateforme.largeur].
- **Un soleil** immobile, cylindre de diodes de 125 GW, entoure le tunnel central [S source_lumineuse.puissance]. La nuit tombe partout en même temps ; sa lumière nourrit alors les parois [S source_lumineuse.simultaneite, source_lumineuse.usage_nuit].
- **Trois climats** se partagent le tour : chaud et humide, tempéré, chaud et sec, séparés par de grands voiles transparents. Une tente froide abrite la toundra et la glace [S compartiment_climatique.nombre, voile_climatique.nombre].
- **Un fleuve**, l'Euphrate, naît dans la forêt tropicale et coule vers l'est [D reseau_fluvial.sens], sur environ 31 km [E reseau_fluvial.longueur].
- **Une ville** flottante, Kaluga, occupe un hexagone [S ville.nom, ville.nombre].

Environ 50 000 personnes vivent à bord [S population.effectif], sans route ni voiture : elles circulent en cabines suspendues à des câbles [S transports_internes.routes]. Leur nourriture vient surtout de micro-algues cultivées au Moyeu [S alimentation.base].

Voir [Sol et océan](04-sol-et-ocean.md), [Carte du monde intérieur](05-carte-interieure.md), [Soleil intérieur](06-soleil-interieur.md), [Climat et vivant](07-climat-et-vivant.md), [Population et vie à bord](17-population-et-vie-a-bord.md).

## Une coque qui pousse

La paroi est une plante. Des cordes de bois creuses, les **torons**, larges de 4,5 m et parcourues par de l'eau, sont serrées les unes contre les autres sur 50 m d'épaisseur [S toron.diametre, paroi_perimetrique.epaisseur]. L'arche n'est donc pas assemblée : on la fait croître, autour d'un Moyeu construit le premier [S croissance.principe, croissance.depart].

Le chantier est en orbite autour d'un astéroïde glacé, à la distance de Jupiter [S chantier.lieu]. Du premier départ vers cet astéroïde jusqu'au départ de l'arche, l'auteur compte environ 500 ans [S t72340518-014].

Voir [Paroi et structure](03-paroi-et-structure.md) et [Construction et croissance](13-construction-et-croissance.md).

## Comment elle avance

L'arche tire son énergie de la fusion nucléaire. Des détonations successives, réparties sur toute la corolle, vaporisent des blocs de glace que des champs magnétiques rejettent vers l'arrière [S moteur.principe]. La glace n'est pas le combustible : c'est la matière qu'on jette pour avancer. Le combustible est une petite quantité de deutérium [S fusion.reaction_acceleration].

L'arche part donc avec bien plus de glace que de vaisseau : 400 Gt au départ, dont 380 de glace, et 20 Gt à l'arrivée [S arche.masse_depart, bouclier_carburant.masse, arche.masse_finale]. Une gigatonne (Gt) est un milliard de tonnes.

Pour freiner, elle ne se retourne pas, car une masse qui tourne sur elle-même résiste à tout basculement. C'est la corolle qui passe de l'arrière à l'avant [S arche.retournement].

Voir [Propulsion](08-propulsion.md), [Masses et carburant](10-masses-et-carburant.md), [Énergie et chaleur](11-energie-et-chaleur.md).

## Le voyage

Le voyage calculé en entier par l'auteur va vers Epsilon Eridani, à 10,5 années-lumière, en 1720 ans [S trajet.distance] [D trajet.duree]. L'application montrera aussi un voyage vers Proxima, plus proche, recalculé par ce projet : environ 937 ans [E mission-q01] [D proxima.duree].

| Phase | Ce qui se passe | Durée vers Epsilon Eridani |
|---|---|---|
| A1 | accélération ; l'essentiel de la glace est consommé | 380 ans [S acceleration.duree_a1] |
| A2 | accélération, avec un jet de plus en plus rapide | 290 ans [S acceleration.duree_a2] |
| B | vol libre, moteurs éteints, à 3000 km/s [S trajet.vitesse_pointe] | 420 ans [S vol_libre.duree] |
| — | la corolle passe à l'avant | — |
| A3 | freinage | 630 ans [S freinage.duree] |

À l'arrivée, l'arche se met en orbite et ne se pose jamais. Elle reste le lieu où l'on vit, et sert à en fabriquer d'autres [S arrivee.pose_au_sol, arrivee.role, arrivee.programme].

Voir [Mission et trajectoire](14-mission-et-trajectoire.md) et [Arrivée](16-arrivee.md).

## Ce qui reste fragile

L'auteur le dit lui-même, ou ses chiffres le montrent :

- **Le moteur** est « un énorme point d'interrogation » [S t49841064-012].
- **Le refroidissement** n'est pas bouclé : à 15 °C, le cylindre seul évacue environ 122 GW sur les 200 produits [D evacuation_chaleur.puissance_cylindre_15] [S corps.puissance_rayonnee].
- **Le freinage** se fait sans aucune protection à l'avant [S t74556255-011].
- **La plante** qui formerait la paroi n'existe pas encore ; il faudrait un bois quatre fois plus résistant [S toron.facteur_resistance].
- **La pluie et le vent** n'ont pas été calculés [S t58053251-081, t58493698-001].

Tout ce que les sources ne tranchent pas est réuni dans les [questions ouvertes](vues/questions.md) et le [registre des lacunes](vues/lacunes.md). L'arche a beaucoup changé en vingt ans : son histoire est dans la [Chronologie du design](20-chronologie.md), et les solutions écartées dans les [Variantes étudiées](19-variantes-etudiees.md).

## Aller plus loin

Restent trois sujets : la [protection et les risques](12-protection-et-risques.md), les [liaisons et vaisseaux annexes](18-liaisons-et-vaisseaux-annexes.md), et les tableaux de données, à commencer par les [paramètres](vues/parametres.md) et le [glossaire](vues/glossaire.md).
