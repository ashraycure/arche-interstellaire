# Mesure de la maquette (étape P2)

2027-01-01. Parcours guidé entier (147 s, treize étapes) rejoué par `npm run mesurer`, qualité `haut`, trois passages par régime, machine au calme. Résultats bruts : `maquette.json`. Seuils : `architecture.md`, section 10.2.

Machine : AMD Ryzen 9 5900X, NVIDIA GeForce RTX 4080 SUPER, Windows, navigateur Edge sans fenêtre. Elle est très au-dessus des cibles. **Aucune machine modeste n'a encore mesuré** : `?banc=1` le permet à n'importe qui.

## Résultat

**WebGPU, le mode par défaut, tient tout le budget. WebGL 2, le repli, ne le tient pas** : trois passages sur six, en `4k` et en `cpu4`, ont une pire image au-dessus du seuil (environ 630 000 images mesurées en tout dans ces six passages).

Moins bon des trois passages :

| Régime | Mesure | Seuil | WebGPU | WebGL 2 |
|---|---|---|---|---|
| `4k` | images par seconde | ≥ 120 | 767 | 1062 |
| | pire image | ≤ 25 ms | 22,7 ms | **52,4 ms** |
| | une image sur cent dépasse | – | 2,3 ms | 1,6 ms |
| `cpu4` | images par seconde | ≥ 90 | 220 | 341 |
| | pire image | ≤ 33 ms | 29,6 ms | **37,2 ms** |
| | une image sur cent dépasse | – | 16,5 ms | 6,1 ms |
| `1080` | travail de la page par image | ≤ 3 ms | 0,81 ms | 0,64 ms |
| | tâche la plus longue | ≤ 50 ms | aucune au-delà | aucune au-delà |

Pire image de chaque passage, en millisecondes, et étape où elle tombe :

| | Seuil | Passage 1 | Passage 2 | Passage 3 |
|---|---|---|---|---|
| `4k`, WebGPU | 25 | 20,3 `freinage` | 19,6 `corps-ouvert` | 22,7 `corps-ouvert` |
| `4k`, WebGL 2 | 25 | **33,2** `corolle` | **52,4** `bascule` | 10,2 `bascule` |
| `cpu4`, WebGPU | 33 | 29,6 `coque` | 27,3 `deuxieme-acceleration` | 29,0 `soleil-interieur` |
| `cpu4`, WebGL 2 | 33 | 25,5 `deuxieme-acceleration` | **37,2** `corolle` | 32,9 `deuxieme-acceleration` |

| Ressource | Plafond | Mesuré |
|---|---|---|
| Appels de dessin | 400 | 50 au plus |
| Triangles, qualité `haut` | 3 millions | 1,03 million au plus |
| Mémoire du script | 400 Mo | 79 Mo au plus |
| Téléchargé avant la première image | 1,5 Mo | 0,58 Mo (relevé avant les dernières corrections) |
| Première image, serveur local | 3 s | 1,3 à 2,0 s |

Non mesuré : mémoire de la carte graphique.

## Causes trouvées et corrections

Relevées par traces du fil principal, processeur ralenti quatre fois.

**Premier tour**

| Cause | Correction |
|---|---|
| Ramasse-miettes complet, jusqu'à 20 ms, nourri par 82 ko alloués par image et par les tableaux de la glace refaits trente fois par seconde | tableaux réutilisés, exemplaires autour de l'axe déduits du premier par rotation |
| Mémoire du chargement ramassée en plein parcours | ramassée par le banc avant le départ ; les ramassages dus au parcours restent comptés |
| Formateur de date créé en pleine transition, environ 50 ms | créé au chargement |
| Frise entièrement redessinée à chaque étape | seules quelques classes changent |
| Deux horloges mêlées dans le banc : des intervalles gonflés de plusieurs millisecondes | une seule horloge |

**Second tour**

| Cause | Correction |
|---|---|
| Le travail du moteur par appel de dessin domine les images longues ; la glace n'y compte que pour 2 à 3 ms | corps fermé, les pièces du monde intérieur ne sont plus dessinées du dehors, ni celles du dehors du dedans : 5,0 à 3,1 ms de page par image en `cpu4` |
| Mise en page du texte à chaque changement d'étape, 7 à 9 ms | contenue dans ses cadres ; reste le plus gros pic régulier |
| Forme de la glace résolue plusieurs fois par image | dernières réponses gardées |

Les allocations sont passées de 82 à environ 21 ko par image (dernière valeur relevée en WebGL 2 sur une partie du parcours), dont près de la moitié dans le moteur.

## Ce qui reste hors budget

**WebGL 2, `4k` : 33,2 et 52,4 ms. Cause non établie.** Le travail de la page ne dépasse 5 ms dans aucune image de ces passages. Six passages tracés ensuite n'ont pas reproduit le dépassement : pires images de 18,7, 11,8, 23,0, 11,9 et 13,3 ms, et moins de 20 ms pour le sixième. Pendant l'image de 23,0 ms, aucune tâche de plus de 3 ms n'apparaît dans la trace : la page attendait.

**WebGL 2, `cpu4` : 37,2 ms.** Trois passages tracés ensuite ont donné 26,1, 26,5 et 31,3 ms, tous sous le seuil. Deux viennent du script de la page, le troisième d'un ramassage complet. La marge est donc mince, et un passage peut dépasser.

## Lecture

Le régime `4k` rend compte du remplissage de l'écran, pas de la géométrie ni du processeur d'une machine modeste. Un écart de moins de 20 % entre deux mesures ne prouve rien.
