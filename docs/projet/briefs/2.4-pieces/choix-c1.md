# Lot C1 : choix de représentation faits

Coque, fonds, col, passerelles. Chaque ligne est un choix du projet, jamais attribué à Gilgamesh d'Uruk. Réglages : `app/contenu/representation/matieres/corps.yaml` (M) et `dessin/corps.yaml` (D).

| Sujet | Pris | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|---|
| Teinte de la peau | noir de l'auteur, `#1c1c1e`, le même partout | décision D108 | M, `&peau`, une ligne | gris sombre `#32343a` de la maquette |
| Satiné de la peau | rugosité 0,8 quand les bourrelets se voient, 0,95 de loin | un noir ne montre son relief que par son reflet ; de loin, les flancs le dispersent et le corps redevient mat | M, `&mat`, `rugosite_loin` | mat partout : relief presque perdu au Départ |
| Creux assombris | sillons et craquelures plus sombres, crêtes plus claires, à clarté moyenne égale | en vol libre, aucune source n'a de direction : seule la clarté dessine le relief | M, `creux` | peau de clarté unie |
| Forme d'un bourrelet | arc de cercle de rayon 2,75 m, sillons de 1,17 m | une peau d'épaisseur constante sur un toron rond (fiche, section 5) | formule de `toron.diametre` et `epiderme.epaisseur` | peau plus épaisse au creux, sillons moins profonds |
| Crêtes | à 5000 m de l'axe ; les sillons sont en retrait | `corps.rayon` est la face extérieure | – | rayon pris au milieu du relief |
| Satiné de loin | la normale moyenne penche vers l'œil, comme le ferait la moyenne des flancs visibles | les bourrelets passent sous le pixel | calculé | reflet uni |
| Marqueterie | morceaux d'un peigne au suivant, larges de 2, 8 et 32 torons, quelques pour cent d'écart | les segments sont remplacés un par un | M, `marqueterie` | peau uniforme |
| Trace des peignes | bande de 4,5 m, à 60 % de la hauteur des bourrelets, à (k + ½) × 2,5° | l'épiderme recouvre le mur ; le décalage évite les bords du secteur ouvert | D, `peigne_niveau`, `peigne_epaulement` | bande à fleur de crête |
| Craquelures, grain | plaques de 0,5 à 0,75 m ressoudées, grain de 2 à 17 cm | croûte dure sur latex fluide | M, `craquelure`, `grain` | peau lisse |
| Bord (question Q4) | marche de 16,7 m au neuvième sillon (40,5 m de la face), ses quatre rangs de torons en quinconce visibles ; arrondi de 40 m ; raccord au profil des fonds à 200 m du bord | l'arrondi du registre l'emporte près du bord ; un raccord à 100 m ferait une vague | D, `bord_raccord` | garder le profil des fonds jusqu'au bord |
| Torons des fonds | un compte par étage, multiple de 12, pour 4,5 m au milieu de l'étage ; un anneau par peigne | « torons ajoutés à chaque étage » (paroi-q05) | D, `torons_multiple` | torons plus fins vers le col |
| Passerelles sur les fonds | aucune | la pesanteur y plaque contre la paroi | – | sentier posé |
| Entrée du col | arrondi de 10 m | petit rayon lu sur la coupe de 2012, non coté | D, `col_arrondi` | – |
| Face du col | même peau, bourrelets autour de l'axe, 14 peignes sur le tour | face au vide ; même longueur de segment que la coque | – | paroi lisse |
| Place des passerelles | sous la crête la plus proche de chaque multiple de 100 m | montants dans les deux sillons voisins | – | – |
| Montants | tubes de 12 cm, 59 par travée de peigne (3,70 m) | dessin de l'auteur : deux montants fins | D, `montant_*` | – |
| Mains courantes | deux lisses de chaque côté, à 1,1 m et à mi-hauteur | qui lâche tombe dans le vide | D, `lisse_*` | un câble d'assurage |
| Plancher | lattes de 14 cm dans le sens de la marche, jours de 2 cm, traverses | l'eau passe dans le plancher, le dessin est en pointillé | M, `walkway` | tôle pleine |
| Teinte des passerelles | aluminium gris foncé `#5c6066` | traité pour rayonner (energie-l03) | M, `&aluminium` | aluminium clair |
| Accès | à chaque peigne : trappe de 2 m × 1,2 m, échelle, deux conduites d'eau | on traverse la paroi par les peignes | D, `trappe_*`, `echelle_*`, `conduite_rayon` | – |
| Silhouette | une seule, en scaphandre, 1,9 m, sur l'anneau du milieu | échelle ; on y va en scaphandre | D, `silhouette_*` | aucune |
