# Mesures comparées des moteurs 3D

Produit par `prototypes/commun/synthese.py` : ne pas modifier à la main. Protocole : `docs/projet/briefs/2.1-comparatif-techno.md`, section 4.

## Conditions

- Machine : AMD Ryzen 9 5900X 12-Core Processor, 48 Gio, win32 10.0.26300
- Navigateur et carte graphique : Edg/159.0.4402.78, NVIDIA GeForce RTX 4080 SUPER, pilote 32.0.16.1656
- Durée des trajets : 8 s, après 3 s de chauffe
- Passages : 168, dont 0 en échec et 40 lancés sur une machine déjà occupée

| Candidat | Moteur et version déclarés |
|---|---|
| three.js | three 188 |
| Babylon.js | babylon 9.40.0 |
| PlayCanvas | PlayCanvas 2.25.0 |

## Cadence débridée, 1920×1080

### Images par seconde : médiane / centième le plus lent

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 454 / 104 | 278 / 37 | 714 / 333 | 667 / 167 | 1 111 / 430 | 909 / 118 |
| Intérieur | 769 / 324 | 454 / 94 | 1 111 / 336 | 909 / 153 | 1 429 / 537 | 1 000 / 83 |
| Océan | 714 / 330 | 333 / 87 | 1 000 / 369 | 909 / 161 | 1 667 / 612 | 1 250 / 160 |
| Végétation C | 196 / 94 | 294 / 98 | 333 / 142 | 385 / 108 | 417 / 231 | 400 / 93 |

### Intervalle entre images, en ms : 95ᵉ centile / 99ᵉ centile / pire

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 3,2 / 4,1 / 83,8 | 5,0 / 9,3 / 188,3 | 2,1 / 2,6 / 6,8 | 2,1 / 3,1 / 13,9 | 1,6 / 1,9 / 6,4 | 1,8 / 2,5 / 17,2 |
| Intérieur | 1,9 / 2,6 / 15,8 | 3,2 / 6,4 / 24,3 | 1,3 / 2,6 / 5,0 | 1,6 / 2,5 / 17,0 | 1,4 / 1,6 / 4,3 | 1,6 / 3,8 / 17,9 |
| Océan | 1,9 / 2,5 / 10,6 | 4,0 / 7,0 / 17,4 | 1,4 / 2,1 / 6,4 | 1,5 / 2,1 / 16,1 | 1,0 / 1,3 / 3,3 | 1,3 / 1,7 / 17,7 |
| Végétation C | 6,9 / 8,2 / 20,6 | 4,3 / 5,4 / 24,0 | 5,9 / 6,6 / 9,2 | 3,6 / 6,5 / 17,4 | 3,3 / 3,8 / 7,4 | 3,8 / 6,9 / 17,3 |

### À-coups : images au-delà de 33 ms / de 50 ms

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 2 / 2 | 2 / 2 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Intérieur | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Océan | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Végétation C | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

### Part du temps passée à attendre la carte graphique, en %

Cette attente compte aussi le processus graphique du navigateur : elle ne prouve pas que la carte limite la cadence.

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 55 | 64 | 20 | 22 | 37 | 61 |
| Intérieur | 61 | 71 | 40 | 43 | 36 | 61 |
| Océan | 62 | 68 | 24 | 37 | 38 | 64 |
| Végétation C | 63 | 28 | 60 | 51 | 63 | 63 |

### Travail de la page sur le fil principal, en ms par image, attente de la carte exclue

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 0,83 | 1,23 | 0,89 | 1,17 | 0,29 | 0,37 |
| Intérieur | 0,34 | 0,58 | 0,45 | 0,56 | 0,20 | 0,28 |
| Océan | 0,36 | 0,81 | 0,53 | 0,69 | 0,19 | 0,24 |
| Végétation C | 1,61 | 2,42 | 0,98 | 1,19 | 0,53 | 0,79 |

## Cadence débridée, 3840×2160

### Images par seconde : médiane / centième le plus lent

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 312 / 73 | 270 / 42 | 588 / 261 | 500 / 111 | 1 111 / 405 | 833 / 168 |
| Intérieur | 435 / 240 | 454 / 82 | 625 / 260 | 556 / 116 | 1 250 / 336 | 1 111 / 161 |
| Océan | 312 / 174 | 303 / 85 | 526 / 261 | 500 / 106 | 1 250 / 412 | 1 000 / 161 |
| Végétation C | 152 / 95 | 278 / 82 | 167 / 71 | 222 / 112 | 303 / 162 | 294 / 104 |

### Intervalle entre images, en ms : 95ᵉ centile / 99ᵉ centile / pire

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 4,7 / 5,9 / 76,3 | 5,3 / 11,0 / 121,7 | 2,5 / 3,2 / 6,9 | 3,0 / 5,7 / 42,9 | 1,6 / 2,0 / 10,4 | 1,9 / 2,7 / 16,6 |
| Intérieur | 2,9 / 3,5 / 16,1 | 3,0 / 7,5 / 25,1 | 2,4 / 3,1 / 11,6 | 2,3 / 5,7 / 15,3 | 1,6 / 2,3 / 6,6 | 1,3 / 2,0 / 16,6 |
| Océan | 4,4 / 5,0 / 9,1 | 4,4 / 8,1 / 15,4 | 2,6 / 3,1 / 11,3 | 2,9 / 6,0 / 16,9 | 1,5 / 2,0 / 6,1 | 1,3 / 2,1 / 17,1 |
| Végétation C | 8,8 / 10,0 / 11,3 | 5,8 / 8,0 / 16,4 | 12,6 / 13,4 / 19,5 | 6,9 / 7,6 / 12,1 | 5,2 / 5,8 / 8,7 | 5,9 / 7,2 / 15,3 |

### À-coups : images au-delà de 33 ms / de 50 ms

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 2 / 2 | 2 / 2 | 0 / 0 | 1 / 0 | 0 / 0 | 0 / 0 |
| Intérieur | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Océan | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Végétation C | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

### Part du temps passée à attendre la carte graphique, en %

Cette attente compte aussi le processus graphique du navigateur : elle ne prouve pas que la carte limite la cadence.

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 65 | 64 | 26 | 43 | 40 | 65 |
| Intérieur | 75 | 72 | 57 | 66 | 41 | 72 |
| Océan | 73 | 68 | 61 | 66 | 53 | 71 |
| Végétation C | 69 | 56 | 81 | 73 | 76 | 75 |

### Travail de la page sur le fil principal, en ms par image, attente de la carte exclue

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 0,95 | 1,29 | 0,99 | 1,15 | 0,27 | 0,37 |
| Intérieur | 0,36 | 0,51 | 0,44 | 0,51 | 0,20 | 0,21 |
| Océan | 0,59 | 0,91 | 0,50 | 0,61 | 0,19 | 0,24 |
| Végétation C | 1,59 | 1,59 | 1,11 | 1,22 | 0,68 | 0,82 |

## Processeur ralenti quatre fois, 1280×720, cadence débridée

### Images par seconde : médiane / centième le plus lent

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 238 / 49 | 170 / 32 | 172 / 51 | 135 / 61 | 435 / 121 | 286 / 59 |
| Intérieur | 333 / 116 | 200 / 52 | 303 / 141 | 213 / 60 | 556 / 235 | 345 / 59 |
| Océan | 312 / 166 | 192 / 68 | 263 / 83 | 196 / 72 | 454 / 206 | 312 / 59 |
| Végétation C | 106 / 41 | 94 / 32 | 141 / 72 | 110 / 43 | 233 / 96 | 233 / 107 |

### Intervalle entre images, en ms : 95ᵉ centile / 99ᵉ centile / pire

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 8,1 / 12,3 / 68,9 | 8,3 / 16,5 / 85,0 | 14,5 / 17,6 / 27,7 | 11,4 / 14,3 / 19,9 | 5,1 / 6,6 / 17,6 | 6,2 / 16,5 / 17,7 |
| Intérieur | 4,8 / 7,0 / 17,2 | 6,6 / 15,5 / 31,2 | 4,5 / 5,7 / 17,0 | 7,6 / 16,3 / 17,5 | 2,7 / 3,3 / 13,1 | 6,4 / 16,8 / 17,6 |
| Océan | 4,2 / 5,0 / 14,6 | 6,7 / 12,9 / 17,6 | 8,8 / 10,4 / 18,0 | 7,5 / 9,3 / 17,0 | 3,3 / 4,0 / 14,3 | 6,5 / 16,6 / 17,4 |
| Végétation C | 13,1 / 22,9 / 25,4 | 25,4 / 29,8 / 35,1 | 10,3 / 12,7 / 15,6 | 15,3 / 20,6 / 27,3 | 7,2 / 8,9 / 15,9 | 6,2 / 7,8 / 16,7 |

### À-coups : images au-delà de 33 ms / de 50 ms

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 2 / 2 | 4 / 2 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Intérieur | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Océan | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Végétation C | 0 / 0 | 1 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

### Part du temps passée à attendre la carte graphique, en %

Cette attente compte aussi le processus graphique du navigateur : elle ne prouve pas que la carte limite la cadence.

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 8 | 2 | 6 | 8 | 16 | 17 |
| Intérieur | 14 | 0 | 12 | 13 | 20 | 17 |
| Océan | 12 | 0 | 10 | 11 | 17 | 16 |
| Végétation C | 14 | 1 | 6 | 9 | 11 | 18 |

### Travail de la page sur le fil principal, en ms par image, attente de la carte exclue

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 3,57 | 5,00 | 5,21 | 6,82 | 1,42 | 2,23 |
| Intérieur | 2,17 | 4,10 | 2,32 | 3,73 | 0,96 | 1,71 |
| Océan | 2,44 | 4,21 | 2,92 | 4,28 | 1,32 | 2,06 |
| Végétation C | 6,75 | 9,21 | 6,16 | 8,42 | 3,03 | 3,19 |

## Chargement et mémoire

### Délai à froid jusqu'à la première image complète, en s (médiane ; extrêmes)

Serveur local : ce délai mesure le calcul et la préparation, pas le réseau.

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 1,18 ; 1,17 à 1,39 | 1,74 ; 1,56 à 1,91 | 0,96 ; 0,94 à 0,97 | 1,91 ; 1,83 à 2,12 | 0,78 ; 0,73 à 0,78 | 0,93 ; 0,93 à 0,98 |
| Intérieur | 0,79 ; 0,73 à 0,82 | 0,90 ; 0,88 à 0,92 | 0,55 ; 0,55 à 0,55 | 1,05 ; 0,98 à 1,06 | 0,61 ; 0,61 à 0,64 | 0,77 ; 0,68 à 0,88 |
| Océan | 1,35 ; 1,29 à 1,48 | 1,52 ; 1,31 à 1,53 | 1,27 ; 1,24 à 1,32 | 1,77 ; 1,75 à 1,79 | 1,30 ; 1,27 à 1,30 | 1,28 ; 1,26 à 1,41 |
| Végétation C | 1,36 ; 1,36 à 1,51 | 1,54 ; 1,43 à 1,58 | 1,43 ; 1,43 à 1,46 | 2,12 ; 2,06 à 2,15 | 1,88 ; 1,83 à 1,95 | 2,07 ; 1,88 à 2,13 |

### Octets transférés, en ko (gzip)

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 267 | 267 | 501 | 582 | 373 | 373 |
| Intérieur | 267 | 267 | 501 | 582 | 373 | 373 |
| Océan | 267 | 267 | 501 | 582 | 373 | 373 |
| Végétation C | 267 | 267 | 501 | 582 | 373 | 373 |

### Poids des fichiers construits, en ko (tables de correspondance exclues)

| Candidat | Fichiers | Brut | gzip | brotli |
|---|---|---|---|---|
| three.js | 4 | 1 200 | 295 | 238 |
| Babylon.js | 133 | 2 832 | 693 | 578 |
| PlayCanvas | 3 | 1 572 | 383 | 295 |

### Mémoire JavaScript en fin de trajet, en Mio

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 36 | 8 | 34 | 36 | 31 | 9 |
| Intérieur | 13 | 31 | 30 | 20 | 28 | 32 |
| Océan | 26 | 13 | 32 | 43 | 15 | 9 |
| Végétation C | 18 | 9 | 35 | 30 | 30 | 22 |

### Déclaré par le prototype, moyenne du trajet : appels de dessin / triangles / instances

| Passage | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|
| Extérieur | 49 / 685 792 / 460 | 49 / 687 092 / 462 | 34 / 376 662 / 315 | 34 / 379 596 / 313 | 38 / 644 884 / 386 | 38 / 645 676 / 384 |
| Intérieur | 24 / 543 153 / 435 | 24 / 544 165 / 435 | 17 / 178 408 / 67 | 17 / 177 936 / 67 | 19 / 498 573 / 435 | 19 / 498 538 / 435 |
| Océan | 25 / 589 472 / 436 | 25 / 589 432 / 436 | 18 / 215 179 / 42 | 18 / 215 188 / 42 | 28 / 826 685 / 435 | 28 / 826 679 / 435 |
| Végétation C | 55 / 10 990 088 / 1 199 474 | 55 / 11 738 751 / 1 207 742 | 38 / 8 871 748 / 518 102 | 38 / 10 391 165 / 526 427 | 42 / 9 683 342 / 509 852 | 42 / 9 932 829 / 510 932 |

## Stabilité d'image

Part des pixels qui changent de plus de 8/255 quand la caméra bouge d'un dix-millionième de sa distance à la cible, en %. Entre parenthèses, le témoin (même pose reprise deux fois) quand il n'est pas nul : l'image bouge alors sans que la caméra bouge.

| Passage | Vue | three.js, WebGL 2 | three.js, WebGPU | Babylon.js, WebGL 2 | Babylon.js, WebGPU | PlayCanvas, WebGL 2 | PlayCanvas, WebGPU |
|---|---|---|---|---|---|---|---|
| Extérieur | Ensemble, à 45 km | 0,000 | 0,000 | 0,000 | 0,000 | 0,001 | 0,001 |
| Extérieur | Bord d'un pétale | 0,002 | 0,003 | 0,001 | 0,001 | 0,001 | 0,001 |
| Extérieur | Coque, à 50 m | 0,000 | 0,000 | 0,006 | 0,006 | 0,000 | 0,000 |
| Extérieur | Hexagone détaillé, vu de 300 m | 0,001 | 0,001 | 0,000 | 0,000 | 0,000 | 0,000 |
| Extérieur | Pied de la silhouette, à 1,7 m du sol | 0,000 | 0,000 | 0,000 | 0,000 | 0,001 | 0,001 |
| Extérieur | Mire du sol, à 0,5 m | 0,052 | 0,052 | 0,000 | 0,000 | 0,000 | 0,000 |
| Extérieur | Mire de la sphère des métaux, à 0,5 m | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| Intérieur | Au sol à l'équateur, vers le nord | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| Intérieur | Au sol à l'équateur, vers l'est | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| Intérieur | À 2000 m d'altitude, près d'un relief | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| Océan | Rive, 2 m au-dessus de l'eau | 0,001 | 0,001 | 0,005 | 0,005 | 0,007 | 0,007 |
| Océan | 300 m au-dessus d'un bord de plate-forme | 0,000 | 0,000 | 0,017 | 0,017 | 0,000 | 0,000 |
| Végétation C | En forêt, à 1,7 m | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 | 0,000 |
| Végétation C | 30 m au-dessus du couvert | 0,003 | 0,003 | 0,007 | 0,007 | 0,003 | 0,002 |
| Végétation C | À 1500 m d'altitude, tout le tour en vue | 0,000 | 0,000 | 0,004 | 0,004 | 0,000 | 0,000 |

## Passages lancés sur une machine occupée

À refaire machine au repos avant d'en tirer une conclusion.

- `babylon/libre_exterieur_webgpu_1920x1080` : processeur 16 %, carte graphique 1 %, mémoire de la carte 22 %
- `babylon/libre_exterieur_webgpu_3840x2160` : processeur 16 %, carte graphique 2 %, mémoire de la carte 19 %
- `babylon/libre_interieur_webgpu_1920x1080` : processeur 21 %, carte graphique 6 %, mémoire de la carte 22 %
- `babylon/libre_interieur_webgpu_3840x2160` : processeur 20 %, carte graphique 8 %, mémoire de la carte 22 %
- `playcanvas/chargement_interieur_webgl2_1920x1080_2` : processeur 23 %, carte graphique 4 %, mémoire de la carte 17 %
- `playcanvas/chargement_ocean_webgl2_1920x1080_1` : processeur 16 %, carte graphique 6 %, mémoire de la carte 19 %
- `playcanvas/chargement_ocean_webgl2_1920x1080_3` : processeur 16 %, carte graphique 3 %, mémoire de la carte 19 %
- `playcanvas/chargement_ocean_webgpu_1920x1080_1` : processeur 22 %, carte graphique 1 %, mémoire de la carte 19 %
- `playcanvas/chargement_vegetation-C_webgpu_1920x1080_1` : processeur 21 %, carte graphique 6 %, mémoire de la carte 18 %
- `playcanvas/chargement_vegetation-C_webgpu_1920x1080_3` : processeur 17 %, carte graphique 3 %, mémoire de la carte 18 %
- `playcanvas/libre_exterieur_webgl2_1920x1080` : processeur 25 %, carte graphique 9 %, mémoire de la carte 18 %
- `playcanvas/libre_interieur_webgl2_3840x2160` : processeur 17 %, carte graphique 5 %, mémoire de la carte 19 %
- `playcanvas/libre_interieur_webgpu_3840x2160` : processeur 16 %, carte graphique 8 %, mémoire de la carte 19 %
- `playcanvas/vues_interieur_webgpu_1920x1080` : processeur 19 %, carte graphique 7 %, mémoire de la carte 24 %
- `three/chargement_exterieur_webgl2_1920x1080_1` : processeur 20 %, carte graphique 8 %, mémoire de la carte 19 %
- `three/chargement_exterieur_webgl2_1920x1080_2` : processeur 18 %, carte graphique 7 %, mémoire de la carte 17 %
- `three/chargement_exterieur_webgl2_1920x1080_3` : processeur 20 %, carte graphique 6 %, mémoire de la carte 19 %
- `three/chargement_exterieur_webgpu_1920x1080_1` : processeur 43 %, carte graphique 6 %, mémoire de la carte 17 %
- `three/chargement_exterieur_webgpu_1920x1080_2` : processeur 28 %, carte graphique 8 %, mémoire de la carte 18 %
- `three/chargement_exterieur_webgpu_1920x1080_3` : processeur 17 %, carte graphique 5 %, mémoire de la carte 19 %
- `three/chargement_interieur_webgl2_1920x1080_1` : processeur 35 %, carte graphique 7 %, mémoire de la carte 17 %
- `three/chargement_interieur_webgl2_1920x1080_2` : processeur 21 %, carte graphique 8 %, mémoire de la carte 19 %
- `three/chargement_interieur_webgl2_1920x1080_3` : processeur 23 %, carte graphique 6 %, mémoire de la carte 16 %
- `three/chargement_interieur_webgpu_1920x1080_1` : processeur 17 %, carte graphique 13 %, mémoire de la carte 19 %
- `three/chargement_interieur_webgpu_1920x1080_2` : processeur 36 %, carte graphique 6 %, mémoire de la carte 17 %
- `three/chargement_interieur_webgpu_1920x1080_3` : processeur 26 %, carte graphique 8 %, mémoire de la carte 20 %
- `three/chargement_ocean_webgl2_1920x1080_1` : processeur 30 %, carte graphique 6 %, mémoire de la carte 19 %
- `three/chargement_ocean_webgl2_1920x1080_2` : processeur 21 %, carte graphique 5 %, mémoire de la carte 19 %
- `three/chargement_ocean_webgl2_1920x1080_3` : processeur 16 %, carte graphique 8 %, mémoire de la carte 19 %
- `three/chargement_ocean_webgpu_1920x1080_1` : processeur 18 %, carte graphique 5 %, mémoire de la carte 17 %
- `three/chargement_ocean_webgpu_1920x1080_2` : processeur 17 %, carte graphique 6 %, mémoire de la carte 19 %
- `three/chargement_vegetation-C_webgl2_1920x1080_1` : processeur 17 %, carte graphique 8 %, mémoire de la carte 20 %
- `three/chargement_vegetation-C_webgpu_1920x1080_1` : processeur 17 %, carte graphique 6 %, mémoire de la carte 16 %
- `three/chargement_vegetation-C_webgpu_1920x1080_2` : processeur 15 %, carte graphique 5 %, mémoire de la carte 17 %
- `three/chargement_vegetation-C_webgpu_1920x1080_3` : processeur 20 %, carte graphique 6 %, mémoire de la carte 17 %
- `three/libre_exterieur_webgl2_1920x1080` : processeur 16 %, carte graphique 7 %, mémoire de la carte 17 %
- `three/libre_exterieur_webgpu_1920x1080` : processeur 26 %, carte graphique 8 %, mémoire de la carte 17 %
- `three/libre_interieur_webgl2_1920x1080` : processeur 19 %, carte graphique 6 %, mémoire de la carte 17 %
- `three/libre_ocean_webgpu_3840x2160` : processeur 16 %, carte graphique 6 %, mémoire de la carte 16 %
- `three/libre_vegetation-C_webgpu_1920x1080` : processeur 16 %, carte graphique 7 %, mémoire de la carte 17 %
