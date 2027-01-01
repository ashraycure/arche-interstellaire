# Mesure après l'étape P2bis

2027-01-01. Parcours guidé entier rejoué par `npm run mesurer -- --passages 1`, qualité `haut`. Résultats bruts : `p2bis.json`. Seuils : `architecture.md`, section 10.2.

**Cette mesure ne vaut pas une campagne.** Un seul passage par régime au lieu de trois, et la machine n'était pas au repos : l'application était ouverte dans un autre navigateur et un agent travaillait. Elle dit que rien ne s'est effondré ; elle ne dit pas si le budget tient.

| Régime | Mode | Images par seconde (seuil) | Pire image (seuil) | Travail de la page par image |
|---|---|---|---|---|
| `4k` | WebGPU | 667 (≥ 120) | **151 ms** (≤ 25), vers `depart` | 0,61 ms |
| `4k` | WebGL 2 | 1056 (≥ 120) | **55 ms** (≤ 25), vers `corolle` | 0,40 ms |
| `cpu4` | WebGPU | 134 (≥ 90) | **60 ms** (≤ 33), vers `corps-ouvert` | 5,27 ms |
| `cpu4` | WebGL 2 | 341 (≥ 90) | **51 ms** (≤ 33), vers `corolle` | 1,96 ms |
| `1080` | WebGPU | – | – | 1,25 ms (≤ 3) |
| `1080` | WebGL 2 | – | – | 0,88 ms (≤ 3) |

48 appels de dessin, 0,97 million de triangles, 78 Mo de mémoire de script au plus. Téléchargé avant la première image : 667 Ko, polices comprises (plafond 1,5 Mo).

## Lecture

- **Les moyennes tiennent** dans les six cas.
- **La pire image dépasse le seuil dans les quatre cas où il s'applique.** Sur une machine occupée, des images isolées de 50 à 150 ms sont attendues (`maquette.md` en donne un exemple) : on ne peut pas les attribuer au code. On ne peut pas non plus l'en exonérer.
- **Un point à regarder** : en `cpu4` WebGPU, la moyenne passe de 220 à 134 images par seconde et le travail de la page de 3,1 à 5,3 ms par image depuis la mesure de l'étape P2. Entre les deux : la carte régularisée, les reliefs, la caméra, la lecture automatique, l'habillage, les étiquettes et la mise en avant. Le bruit de la machine peut en expliquer une part, pas forcément tout.

La campagne complète (trois passages, machine au repos) et la recherche des causes sont la première tâche de l'étape P3 (décisions D86 et D97).
