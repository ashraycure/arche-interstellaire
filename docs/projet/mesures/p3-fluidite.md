# Fluidité, avant l'extérieur détaillé (étape P3, point 0)

2027-01-01. Résultats bruts : `p3-fluidite.json`. Seuils : `architecture.md`, section 10.2. Machine : celle de `maquette.md`, en service pendant les mesures.

## Résultat

**Aucune campagne complète n'a été faite, ni au départ ni après correction.** La campagne de départ a été arrêtée avant son premier résultat, par décision du responsable du projet. Il n'y a que des essais de 2 à 30 secondes sur des tronçons. **Ils ne disent pas si le budget tient.** Le parcours entier, dans les trois régimes et les deux modes, reste à mesurer à la clôture de l'étape.

Ce qu'ils ont donné :

- Une cause d'images longues est établie dans l'application, et corrigée : la couture au bord du panneau.
- Une cause est établie dans le banc, et corrigée : des images de 16 à 18 ms en WebGPU.
- La baisse en `cpu4` WebGPU est en partie réelle. Son origine n'est pas trouvée.

## Images longues : la couture du panneau

Depuis l'étape P2bis, un calque de la page fondait l'image au bord du panneau pendant les trajets, par une transition d'opacité de 0,6 s. Une image de 32 à 58 ms tombait 40 à 80 ms après le premier changement entre trajet et arrêt ; en WebGL 2, souvent une seconde, 0,6 s plus tard, à la fin de la transition. La page ne travaillait pas : elle attendait la carte.

Pire image de chaque essai, en millisecondes, régime `4k` (seuil 25) :

| Variante | Tronçon | WebGL 2 | WebGPU |
|---|---|---|---|
| couture avec transition (code de départ) | 10,5 à 14 s | 52, 55, 49, 40, 34 | 52, 57, 53, 51 |
| couture retirée | 10,5 à 14 s | 18, 17, 16, 10, 9 | 21, 18, 18, 20 |
| couture gardée, sans transition | 10,5 à 14 s | 19, 25, 31, 11, 10 | – |
| **corrigé** | 1 à 3,2 s | 12, 15 | 19, 15, 14, 19 |

**Établi** : la transition de ce calque provoque l'image longue ; la retirer la supprime, dans les deux modes. Les 31 et 25 ms de la troisième ligne tombent à un autre moment (10,8 et 11,8 s), sans cause connue.

**Hypothèse** : le navigateur prépare à ce moment les programmes qui mêlent un calque translucide à l'image. En WebGL 2, jouer la transition avant le départ supprime le défaut ; en WebGPU, non.

**Correction** : la couture est dessinée par le rendu, dans la dernière passe. La page n'a plus de calque à cet endroit. Contrôle chiffré ajouté (`couture`), avec sa faute volontaire.

Ce que cela n'explique pas : les 33,2 et 52,4 ms de l'étape P2, antérieurs à la couture. L'habillage d'alors avait d'autres transitions ; l'essai n'a pas été fait.

## Images longues : le banc

En WebGPU, cadence débridée, des images de 16 à 18 ms apparaissaient sans travail de la page ni de la carte : le navigateur attendait un rythme de 60 par seconde. **Établi** par essai alterné sur le tronçon de 14 à 21 s : 20, 34, 6 et 10 images de plus de 8 ms avant ; 3, 0, 6 et 2 après, et plus aucune due à cette attente parmi les plus longues. Le banc change maintenant un pixel de la page à chaque image WebGPU.

Ces images restaient sous le seuil. Les moyennes et les centiles WebGPU d'avant cette correction ne se comparent plus exactement à ceux d'après.

## Baisse en `cpu4` WebGPU depuis l'étape P2

Images par seconde, travail de la page par image, et autre charge de la machine en moyenne :

| Tronçon | Série | Fin de P2 | Départ de P3 |
|---|---|---|---|
| 0 à 30 s | 1 | pollué (78 ; 9,3 ms ; 54 %) | 231 ; 2,63 ms ; 15 % |
| 0 à 30 s | 2 | 309 ; 2,20 ms ; 13 % | 243 ; 2,86 ms ; 14 % |
| 46 à 76 s | 1 | 190 ; 3,91 ms ; 15 % | 165 ; 4,68 ms ; 20 % |
| 46 à 76 s | 2 | pollué (45 ; 17 ms ; 71 %) | 167 ; 4,57 ms ; 10 % |

- **Constaté** : une machine occupée fausse ce régime d'un facteur trois ou plus, à code égal.
- **Indice, non établi** : à charge voisine, le code actuel fait 13 à 21 % d'images de moins et 20 à 30 % de travail en plus. Un seul couple par tronçon : c'est à la limite du bruit de 20 % admis.
- **Hypothèse** : la chute de 220 à 134 relevée à l'étape P2bis tient en partie à la charge, qui n'était pas mesurée.
- **Non cherché** : quelle partie du code coûte ce travail de plus. Aucun profil n'a été fait.

## Charge de la machine

Le banc relève la part du processeur prise hors de son navigateur. Un passage est pollué au-delà de 15 % en moyenne ou de 50 % pendant une seconde. Ce seuil a été relevé en cours de travail : le premier, 8 % et 20 %, écartait tout, la machine étant à 13 % en moyenne verrou posé. Pendant les essais, la charge est allée de 6 à 85 %. **Plusieurs essais du premier tableau dépassent le critère** ; ils sont gardés parce que l'écart se répète à toutes les charges. Les deux essais corrigés en WebGL 2 ont été faits à 64 %.

Lire le temps de calcul du navigateur pendant un passage a été écarté par prudence : il n'est lu qu'avant et après.

## Ce qui reste

- Régimes `4k`, `cpu4` et `1080` sur le parcours entier, deux modes : **non mesurés**, avant comme après.
- Pire image en `cpu4` : non cherchée. Des images de 34 à 58 ms y ont été vues, couture encore en place.
- Au départ d'un trajet, 9 à 22 ms d'attente de la carte en `4k` : le changement de texte du panneau est une cause possible, non vérifiée.
- Une image de 42 ms à 0,24 s, vue une fois sur deux essais en WebGL 2 ; cause inconnue.
- Le banc rejoue le parcours sans la couture animée. Son calcul, lui, se fait à chaque image et est donc compté.

À vérifier en priorité à la clôture : la pire image en `4k` dans les deux modes, la pire image en `cpu4`, puis la moyenne `cpu4` WebGPU, avec la charge relevée.
