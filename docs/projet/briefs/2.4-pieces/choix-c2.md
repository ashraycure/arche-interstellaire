# Choix de représentation : la paroi en coupe (lot C2)

Ce que les sources ne tranchent pas, ce que l'application montre, et pourquoi. Aucun de ces choix n'est de Gilgamesh d'Uruk. Fiche : `corps.md`, sections 4 à 8 et 20. Réglages : `app/contenu/representation/dessin/coupe.yaml`, sauf mention.

## Phrases justes, pour le texte du parcours

- **À dire dans le détail de l'étape** : « L'ordre des couches est une proposition : les dessins de l'auteur varient. » / "The order of the layers is a proposal: the author's drawings vary."
- **De l'auteur, sans réserve** : 50 m de paroi ; des torons de 4,5 m de diamètre, creux, emboîtés en quinconce ; dix rangs qui font le tour du corps ; un épiderme de bitume noir ; dans les fonds, deux épaisseurs séparées par 30 m de vide partiel ; des peignes de carbone creux, où l'on circule.
- **Du projet** : la place des deux bandes en long entre les rangs (4, bande, 2, bande, 4) et leur épaisseur d'un seul toron ; l'intérieur d'un peigne (murs doubles, conduites, galerie de 2 m, un plancher par rang, fenêtres rondes) ; la forme des cavaliers.
- **À ne pas écrire** : que l'auteur a dessiné cette coupe ; que l'accrochage des fibres est connu (il le tient pour non résolu) ; que le peigne du bloc est à sa vraie place autour du corps.

## Choix

| Sujet | Pris | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|---|
| Ordre des couches de la coque | épiderme, 4 rangs, bande, 2 rangs, bande, 4 rangs | paramètre `paroi_perimetrique.coupe_dessin` (registre paroi-c03) ; les trois dessins de l'auteur diffèrent | la table du paramètre : la coupe suit son ordre et ses nombres de rangs | un des dessins de 2007, 2011 ou 2017 |
| Somme des couches, 50,3 m pour 50 | torons serrés de moins de 1 %, sur toute l'épaisseur | la paroi reste pleine quelles que soient son épaisseur et la taille d'un toron. La fiche proposait de tout rattraper côté océan : l'écart se voyait alors sur une seule couche | aucun | rattrapage sur la dernière couche |
| Nombre de rangs changé par le visiteur | rangs ajoutés ou ôtés côté océan, torons serrés ou écartés | la table ne connaît que dix rangs | aucun | – |
| Plan de coupe | passe à 12 % d'un diamètre de l'axe des torons | au milieu d'un rang il passerait entre deux torons du rang voisin, qui ne montrerait que du latex | `plan_de_coupe` | par l'axe |
| Section d'un toron | maille de 73 places du document 03 : canal en étoile, 54 fibres, 12 petits canaux | compté par le projet sur les schémas de 2011 et 2017 | motif `torons` | section simplifiée de 2016 |
| Nombre de fibres | fixe, comme la maille ; le pas des fibres suit le diamètre du toron | une maille qui s'emboîte ne se dessine pas avec un nombre quelconque de fibres | aucun | – |
| Teintes | ocre des schémas, assombri ; bout plus sombre que long ; fibres plus sombres vers le dehors | le bois vu en bout est plus sombre ; les fibres du dehors sont les plus anciennes | `matieres/coupe.yaml`, `wall-layers.ts` | couleurs vives des schémas |
| Torsion des fibres | un tour tous les 4 diamètres, sens inversé d'un rang à l'autre | ordre courant d'un câble ; deux sens annulent le couple | `pas_helice` | – |
| Bord du corps | les couches finissent sur la surface du lot C1 : les rangs extérieurs à la marche, le reste sous l'arrondi | une seule forme pour le dehors et la coupe | `bord_mailles` | – |
| Virage des fonds | les deux épaisseurs tournent et deviennent les deux bandes sous l'océan ; leurs deux rangs se fondent en un ; le vide s'arrête dans l'angle | dessin de 2007 de l'auteur, non coté ; arrondi du dehors : `paroi_radiale.rayon_arrondi_externe`. Celui du dedans vaut `rayon_arrondi_interne` le long de l'axe, mais moins en hauteur : la place manque entre l'océan et la bande | aucun | abaisser la bande intérieure |
| Vide des fonds | noir, sans buée ; peignes vus par la tranche, à intervalles égaux | à 0,02 bar la vapeur est transparente ; rôle d'entretoise proposé par le registre paroi-l03 | – | buée et ruissellement sur la face basse |
| Place du bloc | contre le bord ouest du secteur, 1000 m vers la proue, entre deux passerelles | il suit le secteur sans refaire de maillage | `bloc_position` | – |
| Place du peigne dans le bloc | à 9 m de la tranche, quel que soit le secteur | le vrai peigne le plus proche peut être à 110 m : il sortirait du bloc | `bloc_avant_peigne` | bloc calé sur un vrai peigne, qui sauterait de 220 m quand le secteur s'ouvre |
| Retrait des couches | un diamètre de toron, au lieu des 3 m de la fiche | à 3 m, une bande en long ne montrerait qu'une part de toron | `bloc_recul` | 3 m |
| Torons tronqués | trois sur cinq environ, longueurs tirées une fois pour toutes | lire la direction des cordes | `depassement` | – |
| Intérieur d'un peigne | murs doubles, conduites d'eau et gaines optiques en nappe, galerie de 2 m, un plancher par rang, fenêtres du diamètre du canal | fonctions dites par l'auteur ; cotes du registre paroi-l04 | `galerie`, `tole_*`, `conduite_*` | – |
| Lampes et fenêtres éclairées | faibles | une galerie noire ne se lirait pas ; les torons s'éclairent quand il fait nuit dans l'arche | `matieres/coupe.yaml`, `comb-light` | noir |
| Cavaliers | selle ronde sur deux pieds, une fibre affinée autour | une fibre tendue ne supporte pas une arête vive | `selle_rayon`, `boucle` | dent pleine |
| Boucles montrées | celles des torons que la face coupe | les autres sont derrière | – | – |
| Silhouettes | deux dans la galerie, une sur le fond de l'océan | l'échelle | – | une sur une passerelle |
