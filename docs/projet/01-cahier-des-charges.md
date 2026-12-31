# Cahier des charges

État : cadrage du 2026-12-31. Le choix de la technologie 3D n'est pas arrêté (voir `02-plan.md`, étape 2.1).

## 1. Objet

Offrir à la communauté du forum une visite interactive de l'arche interstellaire, dans un onglet de navigateur, fidèle à la conception de son auteur, nettement plus détaillée et plus fluide que les essais existants.

## 2. Phase 1 — Documentation

### 2.1 Sources

Toutes les sources disponibles sont exploitées :

- le fil du forum HardWare.fr (référence principale), dans son intégralité ;
- toutes les images réelles postées (pas les smileys), y compris celles dont l'hébergeur a disparu, à rechercher dans les archives du web ;
- les PDF et autres fichiers liés (présentation Starship Congress 2015, article destiné au JBIS) ;
- la chaîne YouTube « Nation spatiale » de l'auteur ;
- le wiki évoqué par l'auteur, s'il existe ;
- les fils liés sur d'autres forums (Futura-Sciences, forum d'astronautique) ;
- l'ancien projet Unity et le prototype récent partagé sur le fil, comme points de comparaison.

Tout le fil est archivé. Les messages de l'auteur sont analysés en détail. Des autres participants, on retient les questions auxquelles l'auteur répond et les idées qu'il adopte.

L'auteur n'est pas sollicité à ce stade. Le dossier pourra lui être transmis plus tard pour qu'il le fasse évoluer.

### 2.2 Livrables

- Une archive brute et une base de messages exploitable.
- Un inventaire des médias avec le statut de chacun (récupéré, récupéré via archive, perdu).
- Une documentation technique exhaustive et autosuffisante : dimensions, géométrie, composition, rotation, organisation, nommage des parties, propulsion, carburant, énergie, thermique, protection, construction, trajectoire, variantes étudiées. Quelqu'un qui ne lit que cette documentation doit comprendre l'architecture de l'arche aussi précisément que les sources le permettent.
- Un fichier de paramètres structuré, consommé directement par l'application.
- Un glossaire, une chronologie du design, une liste des contradictions et des questions ouvertes, un registre des lacunes.

### 2.3 Règles de contenu

- Traçabilité de chaque fait, avec trois niveaux : sourcé, déduit, extrapolé.
- La dernière déclaration de l'auteur fait foi ; l'historique est conservé.
- Les aspects humains (gouvernement, nation) sont hors périmètre de synthèse.

## 3. Phase 2 — Application 3D

### 3.1 Rendu et performance

- Rendu 3D temps réel aussi réaliste que possible dans un navigateur.
- Fluidité exigée sur un ordinateur de bureau correct. Mobile souhaité ; s'il impose de dégrader la version ordinateur, il est abandonné.
- Niveau de détail largement supérieur aux essais existants, qui sont peu détaillés et pourtant lents.
- Tous les modèles sont produits par l'IA (code, génération procédurale, outils scriptables). Aucune manipulation manuelle d'un logiciel de modélisation ou d'un éditeur de moteur n'est attendue des contributeurs.

### 3.2 Navigation

- Un petit vaisseau pour se déplacer autour de l'arche.
- Un petit drone pour se déplacer à l'intérieur.
- Trois modes de commande : par l'interface (« aller à tel point de vue »), au clavier, à la manette.
- Deux modes de pilotage : arcade par défaut ; physique réaliste en option (inertie, gravité centrifuge, Coriolis à l'intérieur).
- Raccourcis pour rejoindre directement un point d'intérêt.

### 3.3 Information

- À l'approche d'un élément : son nom, son rôle, ses dimensions, sa masse et les autres données connues.
- Chaque fiche indique sa source et son niveau de confiance.
- Interface en français et en anglais.

### 3.4 Phases de la vie de l'arche

Les différentes phases sont représentées (croissance, départ, accélération, vol libre, bascule de la corolle, décélération, arrivée — liste à établir d'après la documentation). Le passage d'une phase à l'autre est animé : la caméra se place à l'endroit adéquat, le modèle s'anime, un texte explique ce qui se passe.

### 3.5 Fonctions complémentaires retenues

- **Éclatés et coupes** : couches de la paroi, pièces internes, paliers, haubans.
- **Comparateur d'échelle** : humain, monuments, ville connue.
- **Frise chronologique** : elle sert aussi à déclencher l'affichage des phases (3.4).
- **Calques de données** : liste à rendre aussi complète que possible. Chaque grandeur physique documentée en phase 1 est candidate (gravité locale, flux thermique, contraintes, éclairement, climat, rayonnement, etc.).
- **Simulateur de paramètres** : large. Chaque modèle quantitatif de la documentation est candidat (équation de la fusée, durée du voyage, bilan thermique, rotation et gravité, masse des parois, etc.).
- **Visite guidée** : priorité haute.
- Mode photo, cycle jour/nuit.

## 4. Contraintes du dossier

- Dossier partageable : pas de données personnelles, pas de copie de conversations (voir `CLAUDE.md`).
- Contexte du projet intégralement sauvegardé dans le dossier, pour qu'une session ou un contributeur reparte sans historique.
- Répartition des modèles par type de tâche (voir `CLAUDE.md`).
