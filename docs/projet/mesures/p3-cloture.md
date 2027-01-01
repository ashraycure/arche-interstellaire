# Fluidité à la clôture de l'étape P3 : mesure réduite

2027-01-01. Résultats bruts : `p3-cloture.json`. Seuils : `architecture.md`, section 10.2. Machine : celle de `maquette.md`, en service pendant les mesures. Forme de la mesure arrêtée par le responsable du projet (D118).

## Ce qui est mesuré, et ce qui ne l'est pas

- **Mesuré** : le parcours de la 5ᵉ à la 82ᵉ seconde, soit les enchaînements vers la corolle, la mosaïque de moteurs, le gréement, le palier et le bouclier d'eau. Un passage par régime et par mode de rendu.
- **Pas mesuré** : le reste du parcours (217 secondes sur 299), dont la coque vue de près, la paroi en coupe, tout le monde intérieur et le voyage. Un seul passage : la règle des trois passages est suspendue (D104). Aucune machine modeste.

Commande : `node outils/mesurer.mjs --passages 1 --reprises 0 --de 5 --a 82 --sans-seuil`, après `npm run build`.

## Résultat

**Les moyennes tiennent partout avec une large marge. Le mode de repli, WebGL 2, tient tout le budget sur ce tronçon. En WebGPU, une image isolée dépasse le seuil à la sortie du tunnel du Moyeu, dans quatre passages sur cinq (34 à 62 ms) : voir la fin de cette page.**

Passages retenus :

| Mode | Régime | Images par seconde (seuil) | Pire image, ms (seuil) | Où | Verdict |
|---|---|---|---|---|---|
| WebGPU | `4k`, 3840×2160 | 506 (120) | 15,3 (25) | vers la mosaïque de moteurs | tenu |
| WebGPU | `cpu4`, processeur ralenti 4 fois | 158 (90) | 34,1 (33) | vers le bouclier d'eau | **une image hors seuil** |
| WebGPU | `1080`, 60 images par seconde | travail de 1,76 ms par image (3) | plus longue tâche : aucune (50) | | tenu |
| WebGL 2 | `4k` | 548, puis 667 au second passage (120) | 15,5 puis 13,9 (25) | | tenu |
| WebGL 2 | `cpu4` | 200 (90) | 29,7 (33) | vers la mosaïque de moteurs | tenu |
| WebGL 2 | `1080` | travail de 1,77 ms par image (3) | plus longue tâche : aucune (50) | | tenu |

Le banc relève 55 appels de dessin et 817 056 triangles au plus sur ce tronçon (plafonds : 400 et 3 millions), et 176 à 218 Mo de mémoire de script (plafond : 400).

## Deux séries, et pourquoi

La première série a fait les six passages d'affilée. Pendant ses trois passages WebGPU, d'autres programmes occupaient la carte graphique et le processeur (des captures d'écran de l'application, lancées par la session elle-même). Elle a donné en WebGPU une image de 61,8 ms en `4k` et une de 40,7 ms en `cpu4`, toutes deux vers le bouclier d'eau. Le critère de pollution du banc ne les a pas écartées : il ne regarde que le processeur, et la charge moyenne était juste sous son seuil (14,2 % pour 15).

La seconde série a refait ces deux passages, machine tranquille, avec l'application telle que validée ensuite (poussière d'étoiles de la Voie lactée comprise), plus un passage WebGL 2 en `4k` pour voir ce que coûte cette poussière. Ce sont eux que le tableau retient pour ces trois lignes. Le passage WebGL 2 de la seconde série est marqué pollué par le banc (une pointe de charge à 52 %) ; il est dans le budget malgré cela.

**Établi alors, et démenti depuis (voir plus bas)** : l'image de 61,8 ms en `4k` WebGPU n'a pas reparu dans ce passage-là. La poussière d'étoiles ne coûte rien de mesurable : les moyennes en `4k` sont plus hautes après qu'avant, dans les deux modes.

**Pas établi** : l'origine de l'image de 34,1 ms en `cpu4` WebGPU. Elle tombe au même enchaînement que dans la première série, à la sortie du tunnel du Moyeu vers le bouclier d'eau ; un seul passage ne dit pas si elle revient à chaque fois. La baisse en `cpu4` WebGPU relevée au début de l'étape (`p3-fluidite.md`) reste sans explication : 158 images par seconde en WebGPU contre 200 en WebGL 2.

## Après les corrections d'image (D120)

Un seul passage, WebGPU en `4k`, même tronçon, machine tranquille (9 % d'autre charge en moyenne, 16 % au plus), pour voir ce que coûtent la découpe de la tranche et l'ombre du cône ajoutées au rendu.

- **Moyenne : 470 images par seconde**, dans la fourchette des passages d'avant (469 et 506) : ces ajouts ne coûtent rien de mesurable.
- **Pire image : 42,8 ms, vers le bouclier d'eau, pour un seuil de 25.**

Cette image longue dément la conclusion de la seconde série. En WebGPU, elle est apparue au même enchaînement, la sortie du tunnel du Moyeu vers le bouclier d'eau, dans quatre passages sur cinq : 61,8 et 42,8 ms en `4k`, 40,7 et 34,1 ms en `cpu4` ; un seul passage `4k` ne l'a pas eue (15,3 ms). Elle ne tient donc pas à la charge de la machine. **Elle est réelle, intermittente, propre à WebGPU sur ce tronçon, et sa cause n'est pas cherchée.** WebGL 2 ne l'a montrée dans aucun de ses quatre passages.

## L'image longue en WebGPU : ce qui est établi

Recherche faite par essais de 14 à 18 secondes sur le tronçon du tunnel (de la 58ᵉ à la 76ᵉ seconde), 3840×2160 sauf mention.

| Essais | Cadence | Passages avec une image de plus de 25 ms |
|---|---|---|
| 17 passages WebGPU, dont 11 essais courts | débridée (régimes `4k` et `cpu4`) | 7 |
| 6 passages WebGPU (1920×1080), soit environ 6 500 images | 60 par seconde, celle d'un écran | 0 (pire image : 17 ms) |
| 4 passages WebGL 2 | débridée | 0 |

**Établi :**

- Pendant l'image longue, la page ne travaille pas : 1 ms de script, et 35 à 52 ms d'attente de la carte graphique.
- La page ne fait rien créer à la carte pendant le trajet : ni programme, ni texture, seulement deux tampons de 20 octets. Tout a été créé au chargement (2 569 appels).
- Elle lui envoie peu de données : 13 ko par image en moyenne, 112 ko au plus, et aucun gros envoi ne tombe sur une image longue.
- L'instant varie d'un essai à l'autre (58,2, 63,4, 64,3, 68,3, 69,9 s) : ce n'est pas un endroit du trajet.
- La carte n'était pas occupée par autre chose : 2 à 5 % de charge avant chaque passage.
- À 60 images par seconde, l'image longue n'apparaît pas. Avec sept passages touchés sur dix-sept à cadence débridée, n'en voir aucun sur six par hasard aurait environ quatre chances sur cent.

**Conclusion.** L'image longue ne vient pas de l'application : aucun de ses appels ne la précède. C'est un travail du navigateur ou du pilote de la carte, propre à WebGPU, qui ne se voit que lorsque la carte n'a aucun temps libre entre deux images. Sur cette machine, à la cadence d'un écran, il ne fait sauter aucune image.

**Pas établi.** Ce qu'est ce travail, et pourquoi il tombe dans ce trajet plutôt qu'un autre. Et surtout ce qu'il devient sur une machine modeste : le régime `4k` débridé en tient lieu (`architecture.md`, 10.2), et une carte qui peine à tenir 60 images par seconde n'a pas non plus de temps libre. Seule une mesure sur une telle machine le dira ; il n'y en a pas eu.

**Ajouté au banc** (D121) : le régime `1080`, à 60 images par seconde, refuse désormais toute image de plus de 25 ms. Jusqu'ici il ne jugeait que le travail de la page : une image sautée à la cadence d'un écran serait passée inaperçue.
