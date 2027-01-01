# Étape P3 : relecture des captures et vérification indépendante, à la clôture

2027-01-01. Deux contrôles faits par des agents qui n'avaient rien produit dans l'étape, comme le demande son critère de fin. Ni l'un ni l'autre n'a modifié de fichier.

## Chiffres et cotes

**Chiffres montrés au visiteur : 191 contrôlés, aucune erreur.** 35 renvois des étapes et 84 renvois des fiches vers un paramètre (le bon paramètre, le bon facteur, la bonne unité), et environ 72 nombres écrits en toutes lettres, recalculés depuis `docs/arche/parametres/`. Trois remarques, qui ne sont pas des erreurs :

- le diamètre des haubans affiché (3,2 m) est celui du vaisseau prévu pour les deux voyages ; vers Epsilon Eridani seul, la documentation donne 2,6 m. Le visiteur n'en est pas averti ;
- « quatre centimètres par jour » de glace ne vaut que vers Epsilon Eridani (environ 8,8 vers Proxima) ;
- l'épaisseur du bouclier d'eau va de 0,5 à 1 m ; il n'a pas été vérifié que la fiche affiche la fourchette.

**Cotes des pièces : 71 mesurées sur les maillages, 64 à moins de 1 % de la documentation.** Les sept écarts sont tous expliqués :

- cinq tiennent au décalage de 150 m de la glace, voulu (document 02, « Règle pour le modèle ») ;
- deux tiennent au pavage des pétales : 333 m de large pour un grand hexagone au lieu de 370, et 40 m pour une alvéole de moteur au lieu de 50. Les comptes sont justes (144 hexagones par pétale, 54 moteurs par hexagone). Le modèle ne loge que des hexagones entiers, alors que 370 m est une moyenne sans perte au bord : choix du lot, écrit dans `choix-P1.md`. Conséquence à connaître : les hexagones couvrent environ 166 km² sur les 204 de la corolle.

Relevé en passant : les tubes du mât s'effilent à leurs deux bouts, si bien que `mat.rayon_bouts` n'est pas tenu au bout même. Non contrôlé : le petit côté denté des pétales, le diamètre intérieur des tubes, les épaisseurs de la paroi et du bouclier d'eau, l'affichage réel dans un navigateur.

## Captures du parcours

Les 21 étapes, en 1280×720. Verdicts : 6 bonnes, 9 avec un défaut mineur, 6 avec un défaut net. Ce qui revient, du plus gênant au moins gênant :

1. **L'image s'arrête net au bord du panneau** (étapes 3, 6, 8, 9, 12). C'est voulu depuis l'habillage : dehors, le ciel continue derrière le panneau et l'arche s'arrête à son bord (`briefs/2.3bis-habillage.md`). De près, sur une grande surface, l'arrêt se remarque.
2. **La corolle allumée est un aplat blanc** (étapes 2, 16, 21) : ni filet, ni moteurs, ni haubans ne s'y lisent.
3. **La paroi en coupe est chargée** (étape 12) : les voiles et reliefs du monde intérieur, encore sommaires, font des éclats plats derrière ; les deux bandes en long ne se repèrent pas.
4. **Le palier ne se lit pas** (étape 5) : on ne sait pas quelle pièce est le palier, ni son échelle.
5. **La coque est presque noire** (étape 9) : grain et bourrelets à peine visibles. Le noir réel est un choix du responsable du projet (D108).

Viennent ensuite : le bouclier d'eau, masse grise à caissons qui n'évoque pas l'eau (étape 6) ; les télescopes et les miroirs, disques noirs lus comme des trous (étapes 7 et 8) ; les puits des moteurs, pastilles sans profondeur (étape 3) ; le Moyeu et le mât, cités mais difficiles à repérer (étapes 1 et 11).

Ce sont presque tous des choix d'aspect, pas des erreurs de géométrie : ils se jugent à l'écran. Le tableau complet des 21 étapes n'est pas reproduit ici.

## Étiquettes

Étiquettes allumées, 46 sur 53 se montrent. Ne se montrent pas, faute de place ou parce que leur point d'accroche est caché : « Les pétales » (étape 3), « Le cône du bouclier d'eau » (6), « Le mât » (7), « La coque » (10), « Le Moyeu » (11), « Les peignes » (12). « Les torons » (12) se montre depuis que chaque accroche du bloc de paroi est au cœur de sa couche.
