# Choix de représentation du lot T : le passage de la corolle à la proue

Ce que les sources ne tranchent pas, ce que le projet a pris, et pourquoi. Rien ici n'est attribué à l'auteur. Réglages : `app/contenu/representation/bascule.yaml` ; calcul : `app/src/model/flip.ts` ; contrôle : `app/tests/bascule.test.ts`. Le mouvement des pétales est celui du registre (`propulsion-q10`, `propulsion-q11`) et n'a pas changé.

## L'ordre

Trois temps, moteurs éteints. Chacun finit avant que le suivant commence.

| Temps | Bascule | Ce qui se passe |
|---|---|---|
| Tout se détend | 0 à 0,10 | le bouclier d'eau se vide, les haubans de la corolle et ceux de la glace rentrent, télescopes et radars se rangent, les pétales s'écartent de la coque |
| Tout se croise | 0,10 à 0,62 | les pétales glissent vers la proue en se retournant ; la glace et la sphère des métaux vont à la poupe |
| Tout se retend | 0,62 à 1 | les pétales se posent et leurs haubans ressortent, le bouclier d'eau se remplit à la proue, les haubans de la glace se nouent à la sphère, à la poupe |

## Les choix

| Sujet | Pris | Raison | Réglage | Autre possibilité |
|---|---|---|---|---|
| Moment où la glace change de bout | pendant que la corolle longe la coque | la proue doit être libre avant que la corolle s'y pose, et la poupe avant que la glace y arrive : seul ce moment convient aux deux. L'auteur dit aussi que les deux transferts se font en même temps | `glace` | glace après la corolle, comme avant ce lot : elle traverse ses haubans et le bouclier d'eau |
| Chemin de la glace | bloc par bloc, non montré en route : l'épaisseur baisse d'un côté et monte de l'autre | l'auteur la fait tracter le long du mât ; un bloc est assez petit pour passer, le disque entier non | `glace` | blocs montrés en chemin (étape P6) |
| Chemin de la sphère des métaux | par le dehors : elle quitte l'axe droit vers le large, s'arrondit vers la poupe, longe la coque, et redescend à l'autre pointe | par l'axe, le mât, le palier et les câbles en X lui barrent la route. Dans le plan du milieu d'un vide entre deux pétales, elle ne peut pas les rencontrer, où qu'ils en soient | `sphere` | défaite en blocs et refaite à la poupe, comme la glace |
| Vide emprunté | le plus proche de la longitude 90°, côté des vues du dehors | le mouvement se voit ; le nombre de pétales peut changer | `sphere_longitude` | n'importe quel autre vide |
| Hauteur de la sphère au-dessus de la coque | celle du petit bord des pétales (5200 m de l'axe) ; plus haut si sa taille le demande | un seul couloir autour du corps. Il reste 130 m entre elle et la coque qui tourne | calculé : `corolle.bascule_rayon_bord`, `proue.sphere_rayon` | plus au large |
| Haubans de proue | rentrés avant tout déplacement, ressortis à la poupe quand la sphère y est | ils se nouent sur la sphère : elle ne peut pas partir tant qu'ils sont tendus. Moteurs éteints, ils ne portent rien | `haubans_glace_detente`, `haubans_glace_tension` | nœud laissé à la pointe du mât |
| Télescopes et radars | réduits à rien pendant que les haubans se détendent | la glace qui les porte s'en va ; ils disparaissaient d'un coup. Ils ne sont pas remontés à la poupe, comme avant ce lot | `haubans_glace_detente` | transportés et remontés à la poupe |

## Ce qui reste

- **Chapes des haubans de la corolle.** Pendant que les câbles rentrent ou ressortent, leurs chapes glissent avec le bout du câble et traversent, à quelques instants, une entretoise, un collier de la pointe, la jupe ou une nervure du bouclier d'eau. À reprendre avec les haubans, un à un, à l'étape P6.
- **Ligne des navettes.** Repliée au bord de la jupe, elle s'y réduit jusqu'à être plus petite que la nervure qui la porte, et s'y noie. Sans effet visible.

Le balayage ne regarde pas ces instants : ces deux exceptions sont donc écrites dans `tests/bascule.test.ts`, et non dans `ecarts.yaml`.
