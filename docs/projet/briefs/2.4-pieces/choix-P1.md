# Choix de représentation du lot P1 : corolle, moteurs, haubans, jets

Ce que les sources ne tranchent pas, et ce que le projet a pris. Rien ici n'est attribué à l'auteur. Réglages : `app/contenu/representation/dessin/propulsion.yaml` (noté D) et `matieres/propulsion.yaml` (noté M). Fiche : `propulsion.md`.

## Pétale

| Sujet | Pris | Pourquoi | Réglage | Autre possibilité |
|---|---|---|---|---|
| Contour | hexagones entiers, en dents ; câble de rive sur le trapèze coté ; filet nu entre les deux | cartouche des plans et rendus publiés par l'auteur ; un filet tendu a besoin d'une ralingue | D `rive_*` | bord droit |
| Largeur d'un grand hexagone | 333 m, calculée : la plus grande qui en loge 144 entiers | 370 m est une moyenne (surface / 144), sans la perte au bord | aucun : suit les cotes du pétale | 370 m, hexagones coupés |
| Compte impossible à loger juste | les hexagones en trop sont ôtés aux coins | le compte vient de l'auteur ; les rendus ont des coins incomplets | – | changer le compte |
| Petit bord | taillé en arc le long de la jupe, à 5 m au moins ; le jeu de 20 m avec le corps est gardé | décision D89 ; la rive suit ce qui la borde | D `recul_petales: 0` | `70` : pétales reculés, trapèze presque entier |
| Épaisseur | mince au petit bord, 100 m environ 230 m plus loin | le filet ne fléchit qu'entre ses attaches ; l'angle avec la jupe n'est que de 30° | – | 100 m partout : traverse la jupe |
| Dos | un nœud sous chaque hexagone, câbles porteurs dans la longueur, câbles en biais, trois étais par hexagone | deux nappes séparées résistent à la flexion | D `porteur_`, `nappe_`, `etai_diametre` | – |
| Pétale trop large | s'arrête à 60 m de son voisin | deux pétales ne peuvent pas se toucher | D `vide_minimal` | – |
| Teinte | carbone très sombre, fond clair sous les moteurs | carbone (auteur) ; modèle de 2015 | M `petal`, `petal-cell` (`plaque`, `culot`) | gris clair uni |

## Moteurs

L'intérieur d'un moteur est une proposition du projet ; la fiche de l'application le dit.

| Sujet | Pris | Pourquoi | Réglage |
|---|---|---|---|
| Place des 54 moteurs | réseau triangulaire de 61 places, moins les six coins et le centre, pris par les étais et le câble porteur | tombe juste sur 54 ; les rendus montrent un réseau triangulaire de points ronds | aucun : suit le nombre |
| Écart entre moteurs | 40 m environ, et non 50 m | 50 m est une moyenne qui compte les joints et la rive ; l'ouverture reste de 30 m | – |
| Puits | oblique, parallèle à l'axe de l'arche, haut de 9 m au-dessus du plan coté du pétale, où est son fond | le jet est parallèle à l'axe ; plus creux, on ne verrait plus le fond de face | D `puits_profondeur` |
| Dedans | deux anneaux de bobines, une buse, quatre fenêtres de tir | le moins solide possible (auteur) | D `bobine_`, `buse_`, `fenetres` |
| De loin à près | le puits sort de la plaque le long de son axe : sa trace coïncide avec le disque clair vu de loin ; au bord du morceau il est tout entier sous la plaque, de même teinte | rien ne saute | D `puits_portee`, `puits_plein` |

## Lueur

- Allumée : blanche, à 14 fois le blanc de l'écran. C'est un symbole : la vraie serait des milliers de fois plus forte. Seuls les fonds et les parois des puits brillent ; plaque, joints, filet et rive restent sombres. M `eclat`.
- Extinction : la température descend de `corolle.temperature` à 800 K avec la variable `moteurs`. La teinte suit la loi de Wien ; la clarté est resserrée (M `contraste`), sans quoi tout serait noir dès l'orange. Chaque moteur refroidit un peu plus ou moins vite (M `inegalite`).
- Étincelles rares : **non faites**, il manque un temps aux motifs.

## Haubans et liens

| Sujet | Pris | Pourquoi | Réglage |
|---|---|---|---|
| Un brin | quatre câbles parallèles de même section totale, écartés de 5 m, tenus tous les 500 m | redondance de quatre ; un choc ne doit pas les couper tous | D `brins_ecart`, `entretoise_*` |
| Attaches | une chape au nœud, et à chaque bord de pétale ; à la pointe, celle du mât | il faut passer l'effort d'un câble à l'autre | D `chape_longueur` |
| Premier brin | court au ras du cône du bouclier d'eau, au large, et se noue au deuxième juste avant la fente, à 12 m du cône | une ligne droite jusqu'à la pointe percerait le cône ; sur les images de 2010 à 2013, la ligne grise du petit bord suit le flanc du cône. La section de chaque brin est déjà quatre fois celle qu'il faut | D `noeud_garde` |
| Pointe du mât | chaque faisceau part de l'axe de sa chape, sur la boule du mât | pièces du lot du mât | `dessin/mat.yaml` |
| Liens entre pétales | quatre par vide, aux attaches des haubans, moitié moins gros qu'un faisceau | la patte d'oie tire les deux bords l'un vers l'autre ; liens visibles sur les rendus | D `liens_diametre` |
| Nombre de faisceaux | un par vide, le premier à la longitude 0 | convention commune avec le bouclier d'eau | `liaisons.yaml` |

## Jets

Douze nappes à la section des pétales, séparées par les vides, autour d'un cœur vide. Voile très faible (M `force: 0.008`) ; `0.2` donne le jet franc. Longueur : deux longueurs de corps au départ, puis selon la racine cubique du débit. Ce raccourci est graphique : le vrai jet ne s'efface pas si tôt, il est seulement presque invisible. Ouverture : 4° au plus, moins quand le jet est plus long.
