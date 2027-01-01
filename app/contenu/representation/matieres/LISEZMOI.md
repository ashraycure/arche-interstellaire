# Matières

Couleurs et matières de l'application. Choix du projet, jamais présentés comme venant de l'auteur de l'arche. Un fichier par groupe de pièces ; la compilation les réunit et refuse une matière donnée deux fois.

| Champ | Sens |
|---|---|
| `id` | nom que les pièces emploient |
| `couleur` | sRGB. Une couleur par exemplaire ou par sommet la multiplie : les matières concernées sont blanches |
| `rugosite`, `metal`, `opacite` | de 0 à 1 ; `opacite` vaut 1 si elle manque |
| `emission` | radiance émise, 1 = blanc de l'écran ; `suit_moteurs: true` la multiplie par l'état des moteurs |
| `eclairage` | `interieur` : soleil intérieur et voile d'air ; `exterieur` : lumière d'appoint du dehors |
| `double_face` | la surface se voit des deux côtés |
| `motif` | `{type: …}` et ses réglages |

Les réglages d'un motif sont déclarés en tête de son fichier, `src/render/materials/patterns/`. Un nombre y est un choix de dessin ; **une cote de l'arche s'écrit en formule**, `"{toron.diametre}"`, pour que le motif suive l'arche. Une période peut s'écrire `{taille: …, etendue: …}` : le motif prend la période voisine de la taille dont l'étendue contient un nombre entier.

Couleur, rugosité, métal, émission et opacité ne coûtent rien de plus : elles voyagent avec les exemplaires, et toutes les matières qui n'en diffèrent que par là partagent un programme. Un motif, ou un réglage de motif différent, en ajoute un.
