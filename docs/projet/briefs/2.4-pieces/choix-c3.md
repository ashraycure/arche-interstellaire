# Choix de représentation du lot C3 : les liaisons

Quais et navettes de service, vaisseaux de débarquement, émetteur, sas du mât. Gilgamesh d'Uruk n'a dessiné aucune de ces pièces. Il en donne des nombres, des places, des fonctions et, dans ses récits, des aspects. Ce fichier dit ce qui vient de lui, et d'où, puis ce que le projet a choisi, pourquoi, et quel réglage le porte. Les réglages sont dans `app/contenu/representation/dessin/liaisons.yaml`, sauf mention ; les proportions des formes, en tête de chaque forme dans `app/src/model/parts/link-forms.ts`.

## 1. Ce qui vient de l'auteur

| Pièce | De lui | Où il le dit |
|---|---|---|
| Vaisseaux de débarquement | douze, un par secteur ; sur le mât, à l'arrière ; décollage horizontal, freinage dans l'atmosphère, réacteurs et fusée à hydrogène | texte technique : `navette.debarquement_nombre`, `.debarquement_place`, `.debarquement_vol`, `.debarquement_propulsion` |
| Navette de service | coque d'eau, six places, un bras pour s'accrocher aux câbles, petit propulseur de secours | texte technique : `navette.service_coque`, `.service_places` |
| Son aspect | gros œuf, lourde porte arrière à huit fermetures, parois transparentes, bras en étoile à poings électromagnétiques, pilotes devant, banquettes basses face à face | récits : `navette.service_forme`, `.service_accroche`, `.service_interieur` ; t30532391-019, t53432851-050 |
| La ligne | trois câbles jaune vif, carbone et aluminium ; 100 m entre deux navettes | récits : `navette.service_cables`, `.espacement` ; t30532391-024, -025 |
| Le quai | dans le vide, au pied du bouclier d'eau, côté ombre ; navette l'arrière branché sur un sas à fenêtre ; la coque défile en contrebas | récits : `navette.quai_depart` |
| La station | petite, d'aspect fragile, deux sas, deux navettes à la fois ; elle pivote pour les lancer | récits : `navette.quai_haut` |
| Le sas du mât | rond, à bords épais fuselés, comme un œil ; deux paupières ; un par tube | récits : `navette.sas_mat` |
| L'émetteur | faisceau de 1 m de rayon, donc optique de 2 m ; rayon infrarouge, invisible | texte technique : `communications.rayon_faisceau_emission`, `.longueur_onde` |

La place de l'émetteur et toutes les longueurs des navettes (8 m, 60 m) sont des choix du projet déjà inscrits dans les paramètres, en confiance `extrapolé`.

## 2. Ce que le projet a choisi

### Vaisseaux de débarquement

| Choix | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|
| Aile delta épaisse, fuselage gros, envergure des deux tiers de la longueur | vole et freine dans l'air ; l'hydrogène est peu dense | `debarquement_envergure` ; `LANDER` | corps portant sans aile |
| Amarré par le dos, ventre vers le dehors | le bouclier thermique du ventre ne doit être percé par aucune attache | aucun | amarré par le nez |
| Deux dérives en bout d'aile, aucune au milieu | une dérive centrale buterait contre le tube | `LANDER` | – |
| Trois bras articulés et un tunnel d'accès, à 9 m du tube | les tubes du mât sont circulables | `debarquement_ecart`, `_bras`, `_tunnel` | – |
| Une longueur derrière le renflement du mât | le renflement est le point le plus dégagé, mais un collier du mât peut s'y trouver | `debarquement_recul` | au renflement même |
| Ventre et bords d'attaque sombres, dos clair, joints tous les 2,5 m | bouclier thermique ; donner l'échelle au contact | `ventre`, `clair`, `debarquement_panneau`, `_joint` | – |

### Navette de service, quai, ligne, station

| Choix | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|
| Une seule ligne, du côté éclairé du dehors, à la longitude d'un tube du mât | une ligne suffit à comprendre ; douze alourdiraient sans rien apprendre | `ligne_longitude` | douze lignes |
| Une navette à quai, une en route à 100 m | l'écart du récit se voit | `navettes_en_route` | la ligne pleine |
| Trois bras, un par câble ; deux pilotes et quatre passagers | le récit met un bras par câble ; six places en tout | nombres tirés des paramètres | – |
| Deux parois transparentes, l'eau entre elles teintée de bleu | le récit les dit transparentes | matière `link-water` | coque opaque |
| Ligne à cheval sur un joint entre deux secteurs de la jupe ; pieds ancrés à mi-épaisseur de l'eau | la nervure du joint passe entre les pieds ; rien ne ressort du côté des moteurs | calculé | – |
| La ligne court à 14 m de la jupe | la station doit pivoter, navettes en place, sans la toucher | calculé | – |
| Le quai à 46 m du pied de la jupe | deux fois le jeu de 20 m avec la coque, qui tourne | calculé | au ras du pied |
| Salle d'attente en cylindre, plateforme à claire-voie, garde-corps de 1,1 m, deux postes | aucune pesanteur ici : une salle pressurisée, des prises partout ; teintes sombres, car tout est à l'ombre du bouclier d'eau et paraîtrait sinon au soleil | `quai_*`, `clair`, `moyen`, `garde_corps` | – |
| Portiques tous les 300 m | 2500 m de câble ne tiennent pas seuls ; ils portent les câbles par le dehors, la navette passe dedans | `portique_pas` | câble nu |
| Station : tambour à deux sas opposés, sur une fourche maigre, 30 m sous le bord | pivoter d'un demi-tour présente au départ la navette qui vient d'arriver ; plus haut, elle sortirait de l'ombre de la jupe | `station_tambour`, `station_col` | les deux sas côte à côte |
| Feux de service faibles : vitres, lampes de quai, une balise par portique | sans eux on ne verrait rien ; **les récits disent ce côté noir** | matière `link-light`, `emission` | noir des récits |

### Émetteur et sas du mât

| Choix | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|
| Télescope de 2 m sur monture à deux axes, volet rabattu, socle posé sur la boule qui finit le mât | il faut viser la Terre et protéger le miroir | proportions dans `emitter` | – |
| Aucun rayon visible | le faisceau est infrarouge, dans le vide | aucun | un trait, dans un calque seulement |
| Sas de 10 m, à 100 m derrière la face du corps | là où arriverait une ligne venue du quai, entre le corps et le cône | `sas_mat_largeur` | – |
| Œil en amande, bien que le récit le dise rond | deux paupières sur un bord fuselé dessinent une amande | `eye` | cercle |

## 3. Pendant le passage de la corolle à la proue

La jupe se vide depuis son pied. Le quai remonte avec le bord de l'eau, les portiques se replient en arrivant à la station, puis tout rapetisse et disparaît au bord libre. La ligne se redéploie de la même façon à la proue quand la jupe s'y remplit. Réglage : `station_repli`. L'auteur ne dit rien de ce moment. Les vaisseaux de débarquement ne bougent pas. L'émetteur se replie à mesure que la sphère des métaux approche de la pointe arrière.

## 4. Ce qui n'est pas montré

- **Les douze lignes de câbles vers le mât.** Le passage de la face extérieure de la jupe à l'intérieur du cône n'est pas décrit ; les dessiner demanderait d'inventer une ouverture.
- **L'accès au quai depuis le corps**, qui tourne : non décrit.
- **Robots d'inspection** : choix provisoire du brief.
- **Sondes éclaireuses** : à des millions de kilomètres.

## 5. À signaler

- **L'émetteur au freinage.** La sphère des métaux et le fût qui la porte prennent alors sa place, à la pointe arrière du mât, et cacheraient la Terre. Le projet ne le montre donc plus pendant le freinage ; où il se trouve alors n'est pas tranché. À verser à la question `liaisons-q01`.
- **Le dessin de la jupe.** La fiche plaçait le quai entre r = 5010 et 5040, x = −5030 et −5060 : à ces cotes, la moitié du quai serait de l'autre côté de la jupe.
