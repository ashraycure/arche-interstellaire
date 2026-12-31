# État du projet

Mis à jour le 2026-12-31.

## Où on en est

- **Phase 0 (cadrage)** : terminée. Cahier des charges, plan, décisions et inventaire des sources sont écrits.
- **Phase 1 (documentation)** :
  - 1.1 archivage brut du fil : **fait et vérifié**. 110 pages et 4 327 messages uniques, dont 1 317 de l'auteur de l'arche ; 637 adresses de médias inventoriées. Chiffres et anomalies : `sources/hfr/rapport-1.1.md` ; format et mise à jour : `outils/collecte/LISEZMOI.md`.
  - 1.2 récupération des médias : **lancée**, brief `docs/projet/briefs/1.2-medias.md`. Résultat à vérifier dans `sources/hfr/rapport-1.2.md`.
  - 1.4 tri des messages de l'auteur : **fait et vérifié**. Les 1 317 messages sont étiquetés (nature, thèmes, importance, drapeaux, résumé) dans `sources/hfr/etiquettes.jsonl` ; bilan dans `sources/hfr/rapport-1.4.md` ; grille dans `docs/projet/briefs/1.4-tri-messages.md`. 438 messages décrivent la conception de l'arche ; 476 ont une importance de 2 ou 3 (environ un million de caractères), 693 une importance d'au moins 1.
  - 1.6 A nomenclature provisoire : **faite**. Relevé de 1 054 lignes et 650 noms distincts dans `sources/faits/nomenclature/` ; arbitrage en 52 éléments et 7 phases dans `docs/arche/nomenclature.yaml`. Les rattachements marqués « incertain » et la longue traîne des noms rares seront repris à l'étape 1.7, avec les faits.
- **Phase 2 (3D)** : non commencée. Technologie non choisie.
- **Dépôt** : `ashraycure/arche-interstellaire` sur GitHub, public.

## Prochaine étape

1. Vérifier le résultat de l'étape 1.2.
2. Écrire le brief 1.3 (autres sources : PDF hors fil, chaîne YouTube, site `space-nation.org`, fils d'autres forums).
3. Les briefs 1.5 (analyse des images et PDF) et 1.6 (extraction des faits) sont écrits. Ordre : médias (1.2), puis images (1.5), puis extraction (1.6). La nomenclature provisoire (1.6, sous-étape A) peut démarrer sans attendre.

## Points d'attention pour la suite

- Dans `messages.jsonl`, le champ `texte` remplace citations et images par des repères `[citation N]` et `[image N]`. C'est voulu : la position des images dans le raisonnement est conservée.
- 52 messages cités n'existent plus dans le fil ; seul le texte cité en subsiste.
- « Profil supprimé » (314 messages) regroupe d'anciens comptes ; on ne peut pas savoir si certains messages viennent de l'auteur.
- Le fil est actif : relancer la collecte avant de figer la documentation.
- **Forme du corps non tranchée.** Le relevé des noms donne « diabolo » en 2006 et « cylindre » ensuite, ce qui ne prouve pas un changement de forme. Hypothèse de travail, non sourcée, à vérifier sur les schémas : enveloppe extérieure cylindrique, et parois intérieures dont le profil se resserre vers l'axe, donnant à l'intérieur une forme de diabolo arrondi. Ne rien conclure avant l'analyse des images. Schéma d'ensemble récent à examiner en priorité : `sources/hfr/medias/t74556255-01.png`, posté par l'auteur le 17-04-2026 (message `t74556255`, phases de la propulsion).
- Le tri est un index, pas une vérité : 138 classements sont marqués incertains (`a_revoir`) et l'importance 3 est attribuée largement (270 messages). C'est sans danger pour l'extraction, qui relit les messages en entier.
- 157 messages portent une `note` sur leur contenu, dont 41 divergences de valeurs. Les erreurs de calcul signalées sont des recalculs du modèle de tri, non vérifiés : à reprendre à l'étape 1.9.
- L'auteur a écrit dix récits situés dans l'arche (nature `fiction`). Leurs détails sont des illustrations, pas des spécifications.
- Thèmes libres apparus au tri et absents de la grille : conscience, science-fiction, exploitation des astéroïdes, noms des arches. À intégrer si la grille est réutilisée.

## Points en attente d'une décision

Voir la section « En attente » de `03-decisions.md`.

## Journal

- 2026-12-31 — Reconnaissance du fil. Accès possible par navigateur seulement. Cadrage rédigé. Brief 1.1 écrit et lancé.
- 2026-12-31 — Étape 1.1 exécutée. Le navigateur intégré bloque l'envoi vers la boucle locale ; repli retenu : navigateur installé, fenêtre réduite, profil temporaire, piloté par son interface de débogage. Aucune vérification anti-robot rencontrée.
- 2026-12-31 — Étape 1.1 vérifiée indépendamment : 110 pages, 4 327 identifiants uniques, tous présents dans le HTML brut et réciproquement ; sondage de 25 messages conforme au brut. Contrôle de confidentialité fait (D20). Dépôt initialisé, premier envoi. Brief 1.2 écrit et lancé.
- 2026-12-31 — Étape 1.4 : lots préparés (53), essai sur trois lots, grille révisée en version 2, tri complet sous Sonnet. Vérifié indépendamment : 1 317 identifiants couverts, 98,9 % des nombres cités dans les résumés se retrouvent dans le message correspondant.
