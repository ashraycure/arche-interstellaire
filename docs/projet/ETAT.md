# État du projet

Mis à jour le 2026-12-31.

## Où on en est

- **Phase 0 (cadrage)** : terminée. Cahier des charges, plan, décisions et inventaire des sources sont écrits.
- **Phase 1 (documentation)** :
  - 1.1 archivage brut du fil : **fait et vérifié**. 110 pages et 4 327 messages uniques, dont 1 317 de l'auteur de l'arche ; 637 adresses de médias inventoriées. Chiffres et anomalies : `sources/hfr/rapport-1.1.md` ; format et mise à jour : `outils/collecte/LISEZMOI.md`.
  - 1.2 récupération des médias : **lancée**, brief `docs/projet/briefs/1.2-medias.md`. Résultat à vérifier dans `sources/hfr/rapport-1.2.md`.
- **Phase 2 (3D)** : non commencée. Technologie non choisie.
- **Dépôt** : `ashraycure/arche-interstellaire` sur GitHub, public.

## Prochaine étape

1. Vérifier le résultat de l'étape 1.2.
2. Écrire les briefs 1.3 (autres sources : PDF hors fil, chaîne YouTube, site `space-nation.org`, fils d'autres forums) et 1.4 (tri et étiquetage des messages de l'auteur, sous Sonnet). L'étape 1.4 ne dépend que de `sources/hfr/messages.jsonl` et peut démarrer sans attendre les médias.

## Points d'attention pour la suite

- Dans `messages.jsonl`, le champ `texte` remplace citations et images par des repères `[citation N]` et `[image N]`. C'est voulu : la position des images dans le raisonnement est conservée.
- 52 messages cités n'existent plus dans le fil ; seul le texte cité en subsiste.
- « Profil supprimé » (314 messages) regroupe d'anciens comptes ; on ne peut pas savoir si certains messages viennent de l'auteur.
- Le fil est actif : relancer la collecte avant de figer la documentation.

## Points en attente d'une décision

Voir la section « En attente » de `03-decisions.md`.

## Journal

- 2026-12-31 — Reconnaissance du fil. Accès possible par navigateur seulement. Cadrage rédigé. Brief 1.1 écrit et lancé.
- 2026-12-31 — Étape 1.1 exécutée. Le navigateur intégré bloque l'envoi vers la boucle locale ; repli retenu : navigateur installé, fenêtre réduite, profil temporaire, piloté par son interface de débogage. Aucune vérification anti-robot rencontrée.
- 2026-12-31 — Étape 1.1 vérifiée indépendamment : 110 pages, 4 327 identifiants uniques, tous présents dans le HTML brut et réciproquement ; sondage de 25 messages conforme au brut. Contrôle de confidentialité fait (D20). Dépôt initialisé, premier envoi. Brief 1.2 écrit et lancé.
