# Journal des décisions

Une ligne par décision, la plus récente en bas. On ne réécrit pas une décision passée : on en ajoute une nouvelle qui la remplace.

| Date | # | Décision | Raison |
|---|---|---|---|
| 2026-12-31 | D1 | Deux phases strictes : documentation, puis 3D après validation. | Une base documentaire solide évite de modéliser sur des suppositions. |
| 2026-12-31 | D2 | Toutes les sources possibles sont exploitées, pas seulement le fil. | Exhaustivité. |
| 2026-12-31 | D3 | Tout le fil est archivé ; analyse détaillée des messages de l'auteur ; des autres, on garde les questions auxquelles il répond et les idées qu'il adopte. | Le contexte des réponses est nécessaire, le reste est du bruit. |
| 2026-12-31 | D4 | L'auteur n'est pas sollicité pour l'instant. Le dossier lui sera peut-être transmis plus tard. | Avancer d'abord de façon autonome. |
| 2026-12-31 | D5 | La dernière déclaration de l'auteur fait foi ; historique conservé ; chaque fait cite son message daté. | Le design a évolué sur vingt ans. |
| 2026-12-31 | D6 | Trois niveaux de confiance visibles dans les documents et l'interface : sourcé, déduit, extrapolé. | Combler les lacunes sans les masquer. |
| 2026-12-31 | D7 | Public : communauté du forum. Ordinateur d'abord ; mobile si cela ne dégrade pas la version ordinateur. | Les essais existants sont lents malgré peu de détail. |
| 2026-12-31 | D8 | Pilotage arcade par défaut, mode physique réaliste en option. | Accessible, sans renoncer à la fidélité. |
| 2026-12-31 | D9 | Les phases de la vie de l'arche sont représentées, avec transitions animées et expliquées, déclenchées depuis la frise. | — |
| 2026-12-31 | D10 | Tous les modèles 3D sont produits par l'IA ; aucun travail manuel dans un logiciel de modélisation ou un éditeur. | Pas de compétence ni d'envie côté contributeurs. |
| 2026-12-31 | D11 | Documentation en français, interface en français et en anglais. | — |
| 2026-12-31 | D12 | Fonctions retenues : éclatés, comparateur d'échelle, frise, calques (liste la plus complète possible), simulateur (large), visite guidée (priorité haute). | — |
| 2026-12-31 | D13 | Dossier partageable : aucune donnée personnelle, aucune copie de conversations. `.claude/` et `_prive/` restent locaux. | Transmission prévue à l'auteur. |
| 2026-12-31 | D14 | Le contexte du projet est sauvegardé dans `docs/projet/` et tenu à jour à chaque session. | Reprise possible sans historique, par n'importe qui. |
| 2026-12-31 | D15 | Modèles : Fable pour la conception, Opus pour le code et la rédaction des synthèses, Sonnet pour l'analyse d'images et les tâches de lecture en volume. | Maîtrise du coût et bon outil par tâche. La part « rédaction des synthèses → Opus » et « tri et extraction → Sonnet » est une proposition à confirmer. |
| 2026-12-31 | D16 | Le choix de la technologie 3D est reporté à l'étape 2.1, sur comparatif mesuré. | Pas assez d'éléments pour trancher. |
| 2026-12-31 | D17 | Le dossier est versionné avec git et hébergé en ligne sous un compte dédié au projet, distinct de tout compte personnel. L'identité des commits et l'accès au dépôt distant sont réglés dans le dépôt seulement, sans toucher à la configuration globale de la machine. | Partage facile avec l'auteur et la communauté, sans lien avec une identité personnelle (D13). |
| 2026-12-31 | D18 | Hébergement sur GitHub, dépôt public, sous le compte dédié. Le site de l'application est publié depuis ce même dépôt. Condition : rien de privé n'y est envoyé (D13). | Un dépôt public ne pose pas de problème tant qu'il ne contient aucune donnée personnelle ; c'est le montage le plus simple. |
| 2026-12-31 | D19 | Répartition des modèles confirmée en entier : Sonnet pour le tri des messages et l'extraction des faits, Opus pour la rédaction des synthèses, Fable pour l'arbitrage des contradictions. Complète D15. | — |
| 2026-12-31 | D20 | L'archive du fil est publiée telle quelle dans le dépôt. Contrôle fait : pages chargées sans connexion au forum, aucune donnée de la machine, aucune coordonnée de particulier dans les messages (seule adresse trouvée : le contact professionnel d'un éditeur, cité par l'auteur). | Le fil est public ; la copie fidèle sert de référence vérifiable. |
| 2026-12-31 | D21 | Le projet est conçu dès le départ pour les contributions extérieures : copie du dépôt, propositions de modification, et travail direct pour les personnes autorisées. Conséquences : contenu séparé du code et modèle généré depuis les paramètres, fichiers fusionnables, outils libres, contrôles automatiques, critère de choix de la technologie (cahier des charges, section 4). | L'auteur et la communauté doivent pouvoir faire évoluer le projet sans dépendre de ses initiateurs. |
| 2026-12-31 | D22 | Pas de branches pour l'instant : tant que le projet n'a qu'un seul poste de travail, on travaille directement sur `main`. Le travail par branches (une branche par modification, `main` jamais modifiée directement, fusion après vérification, une copie de travail par travail parallèle) est la règle à activer à l'arrivée d'autres contributeurs. | Inutile de s'imposer cette mécanique seul ; elle devient nécessaire dès que plusieurs personnes modifient le dépôt. |
| 2026-12-31 | D23 | Le projet n'est annoncé ni partagé nulle part pour l'instant. L'ouverture se fera sur décision explicite, une fois les premiers rendus 3D faits et une page accessible en ligne. La licence, le guide de contribution et l'activation des branches (étape 0.2, D22) sont reportés à ce moment. Les contraintes de conception de D21 s'appliquent, elles, dès maintenant. | Montrer quelque chose de concret avant d'inviter des contributeurs. |
| 2026-12-31 | D24 | Licence choisie : MIT pour le code, CC BY-SA pour les documents écrits par le projet. Les textes et images de l'auteur de l'arche et les messages du forum restent la propriété de leurs auteurs et ne sont pas couverts. Les fichiers de licence sont ajoutés au moment de l'ouverture (D23). | Réutilisation libre du travail du projet, sans s'approprier celui des autres. |
| 2026-12-31 | D25 | L'auteur de l'arche est crédité dès l'ouverture du `README.md` principal, et visiblement dans l'application. Forme retenue : « Gilgamesh d'Uruk (alias Gilga) » ; pseudonyme seul tant qu'il n'a pas demandé autre chose. | C'est son œuvre ; le projet ne fait que la documenter et la représenter. |
| 2026-12-31 | D26 | Avant tout partage, le `README.md` comporte un guide pour quelqu'un qui ne connaît ni GitHub ni Claude : installer Claude Code, récupérer le dépôt, laisser le projet installer les outils manquants après validation, exemples de demandes prêtes à copier, jusqu'au partage de sa modification. | Contribuer ne doit pas supposer de savoir se servir de ces outils. |
| 2026-12-31 | D27 | Grille de tri des messages en version 2 après essai sur trois lots : nature et importance indépendantes, nature `fiction`, thèmes hors conception, drapeaux précisés, champ `note` pour les anomalies de contenu. | L'essai a montré des règles ambiguës et des cas non prévus (messages mixtes, récits, divergences de valeurs). |

## En attente

- Médias archivés : même dépôt ou dépôt séparé, à décider d'après leur poids à la fin de l'étape 1.2, avant leur premier envoi.
- À l'ouverture aux contributeurs : activer le travail par branches (D22), l'inscrire dans `CLAUDE.md` et le guide de contribution, et protéger `main` côté GitHub (réglage du dépôt, à faire par le propriétaire du compte).
- Premier envoi vers le dépôt distant `ashraycure/arche-interstellaire` (GitHub) : après création du dépôt en ligne, enregistrement de la clé du projet sur le compte, fin de l'étape 1.1 et contrôle d'absence de données personnelles.
- Contrôle avant chaque envoi : recherche automatique de noms, adresses et chemins absolus dans les fichiers suivis.
