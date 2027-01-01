# Cahier des charges

État : cadrage du 2026-12-31, complété le 2027-01-01. Technologie 3D retenue : Babylon.js (décision D76, `techno.md`).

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
- Une documentation qui se lit en naviguant. Partout où un lien interne est possible, il existe : chaque identifiant de source, de paramètre ou d'entrée de registre mène à ce qu'il désigne, et chaque entrée renvoie aux documents qui la citent. Des schémas accompagnent les passages qu'un texte seul rend mal (formes, dispositions, enchaînements, comparaisons de grandeurs). Ils sont tracés par programme depuis les paramètres, comme ceux du descriptif, et signalés comme étant du projet : aucun n'est de l'auteur.

### 2.3 Règles de contenu

- Traçabilité de chaque fait, avec trois niveaux : sourcé, déduit, extrapolé.
- La dernière déclaration de l'auteur fait foi ; l'historique est conservé.
- Les aspects humains (gouvernement, nation) sont hors périmètre de synthèse.

### 2.4 Descriptif technique illustré

Un PDF destiné à tous présente l'arche, ses parties, sa construction et son voyage, chaque page étant illustrée (`docs/descriptif/`). Ses schémas et images sont tous créés par le projet : aucune image des sources n'y est reprise. Il suit les règles d'affichage des sources de la section 3.3.

## 3. Phase 2 — Application 3D

### 3.1 Rendu et performance

- Rendu 3D temps réel aussi réaliste que possible dans un navigateur.
- Fluidité exigée sur un ordinateur de bureau correct. Mobile souhaité ; s'il impose de dégrader la version ordinateur, il est abandonné.
- Niveau de détail largement supérieur aux essais existants, qui sont peu détaillés et pourtant lents.
- Tous les modèles sont produits par l'IA (code, génération procédurale, outils scriptables). Aucune manipulation manuelle d'un logiciel de modélisation ou d'un éditeur de moteur n'est attendue des contributeurs.

### 3.2 Parcours guidé et vol libre

**Parcours guidé, mode par défaut (décision D72).** À l'ouverture, l'application raconte l'arche d'un bout à l'autre : elle commence à sa construction et finit à son arrivée et à son arrêt. Se suivent les états de la construction, des vues d'ensemble, des détails de l'arche, puis les étapes du voyage.

- Chaque étape montre une vue et un texte court sur ce qu'on voit. Un lien « en savoir plus » ouvre le détail : données, sources, niveau de confiance.
- **Lecture automatique, par défaut** : le parcours enchaîne seul les étapes. Le temps passé sur chacune dépend du temps de lecture de son texte. Le visiteur peut mettre en pause et reprendre à tout moment.
- Boutons Suivant et Précédent. Un menu ou une frise permet de retrouver directement un passage.
- **Vitesse des animations réglable** par le visiteur.
- On ne passe jamais brusquement d'une étape à l'autre : la caméra se déplace, les pièces se construisent, apparaissent ou disparaissent, le modèle s'anime.
- À chaque étape, la caméra se place au meilleur angle pour ce que l'étape veut montrer.
- Dans une vue, le visiteur reste libre de regarder : glisser fait tourner la caméra autour du sujet, la molette rapproche et éloigne, et un geste ramène au cadrage de l'étape. Le vol libre sert à partir ailleurs.
- Un changement d'étape demandé en plein mouvement s'enchaîne sans retour en arrière.
- Le parcours montre aussi l'arche en coupe, au moment où il présente la pièce : la paroi et ses couches, un hexagone du sol avec la mer dessous et la paroi, la façon dont les hexagones s'assemblent.
- Les étapes sont du contenu (4.1) : leur ordre, leur vue, l'état de l'arche et leurs textes vivent dans des fichiers texte.

**Vol libre, en option.** Le visiteur peut quitter le parcours pour se promener lui-même :

- un petit vaisseau pour se déplacer autour de l'arche, un petit drone pour se déplacer à l'intérieur ;
- trois modes de commande : par l'interface (« aller à tel point de vue »), au clavier, à la manette ;
- deux modes de pilotage : arcade par défaut ; physique réaliste en option (inertie, gravité centrifuge, Coriolis à l'intérieur) ;
- raccourcis pour rejoindre directement un point d'intérêt.

### 3.3 Information

- À l'approche d'un élément : son nom, son rôle, ses dimensions, sa masse et les autres données connues.
- Priorité à l'essentiel : un affichage rapide, fiable et pertinent de ce qu'est l'élément. Le détail n'apparaît que s'il est utile, et à la demande.
- La source et le niveau de confiance restent accessibles pour chaque fiche, mais discrets : masqués par défaut, ou en petit en bas. Aucune marque du type `[S …]` dans un texte destiné au visiteur. Ce que le projet a choisi lui-même est signalé, sans peser sur la lecture.
- Une source ne s'affiche jamais sous la forme d'un identifiant technique (« t66225992-002 ») : c'est un lien vers le message ou le média, avec un court texte qui dit ce que c'est.
- Dans le texte d'une étape, les mots qui désignent un élément visible à l'écran sont mis en avant ; les survoler met l'élément en avant sur l'arche.
- L'auteur de l'arche est crédité de façon visible dès l'écran d'accueil, avec un lien vers son fil.
- Interface en français et en anglais.

### 3.4 Phases de la vie de l'arche

Les différentes phases sont représentées (croissance, départ, accélération, vol libre, bascule de la corolle, décélération, arrivée — liste à établir d'après la documentation). Le passage d'une phase à l'autre est animé : la caméra se place à l'endroit adéquat, le modèle s'anime, un texte explique ce qui se passe. Les phases sont des étapes du parcours guidé (3.2). Le décor de chaque phase est représenté en 3D : l'astéroïde du chantier, Jupiter et le Soleil ; le ciel du voyage ; à l'arrivée, l'étoile et les corps glacés du système atteint. Ce que l'auteur ne décrit pas est imaginé par le projet et signalé comme tel.

### 3.5 Fonctions complémentaires retenues

- **Éclatés et coupes** : couches de la paroi, pièces internes, paliers, haubans.
- **Comparateur d'échelle** : humain, monuments, ville connue.
- **Frise chronologique** : elle sert de menu au parcours guidé (3.2) et déclenche l'affichage des phases (3.4).
- **Calques de données** : liste à rendre aussi complète que possible. Chaque grandeur physique documentée en phase 1 est candidate (gravité locale, flux thermique, contraintes, éclairement, climat, rayonnement, etc.).
- **Simulateur de paramètres** : large. Chaque modèle quantitatif de la documentation est candidat (équation de la fusée, durée du voyage, bilan thermique, rotation et gravité, masse des parois, etc.).
  - **Essai de valeurs à l'écran.** Le visiteur change une valeur de l'arche (une dimension, par exemple) et voit l'arche se transformer sous ses yeux, par une transition animée, sans rechargement de la page.
  - **Tout ce qui en dépend suit**, partout où une relation existe : agrandir le corps recalcule ses surfaces, ses masses, le carburant, le voyage. Une valeur qui ne suit pas alors qu'elle le devrait est un défaut.
  - **L'essai est local.** Il ne vit que chez le visiteur, le temps de sa visite : les fichiers de l'arche ne sont jamais modifiés et gardent les valeurs de la documentation, auxquelles un bouton ramène.
- **Visite guidée** : devenue le mode par défaut de l'application (3.2).
- Mode photo, cycle jour/nuit.

## 4. Ouverture aux contributions

Le dépôt est public. N'importe qui doit pouvoir le copier, le modifier de son côté et proposer ses modifications ; les personnes à qui on donne les droits doivent pouvoir travailler directement dedans. Ce mode de fonctionnement est une contrainte de conception dès le départ, pas un ajout tardif : aucun choix ne doit le rendre difficile, et les choix doivent le faciliter.

### 4.1 Le contenu est séparé du code

Tout ce qu'un contributeur sans compétence 3D peut vouloir corriger vit dans des fichiers texte simples, hors du code :

- les paramètres de l'arche (dimensions, masses, vitesses…) ;
- les fiches des éléments, les points d'intérêt, les étapes de la visite guidée, les phases et leurs explications ;
- les traductions ;
- la définition des calques et des paramètres du simulateur.

Le modèle 3D est généré à partir de ces paramètres : changer une dimension dans le fichier de paramètres change l'arche affichée, sans toucher au code. C'est aussi ce qui permettra à l'auteur de faire évoluer son design.

### 4.2 Des fichiers qui se fusionnent bien

- Fichiers texte, petits, découpés par sujet ; pas de gros fichier unique que tout le monde modifie.
- Ordre stable et générateurs déterministes : relancer un script sans rien changer ne produit aucune différence.
- Ce qui est généré est séparé de ce qui est écrit à la main, et n'est pas versionné quand il peut être reconstruit.
- Pas de format binaire propriétaire pour ce qui doit être modifié à plusieurs.

### 4.3 Reprise sans friction

- Installation et lancement en une commande chacun, versions des dépendances figées.
- Uniquement des outils libres et gratuits, sans compte, sans clé, sans licence d'éditeur.
- Fonctionne sous Windows, macOS et Linux pour tout ce qu'un contributeur doit lancer.
- Documentation de contribution en français : comment proposer une correction, une source, une amélioration.

**Guide pour débutant complet.** Le `README.md` contient une rubrique destinée à quelqu'un qui ne connaît ni GitHub ni Claude, et qui doit pouvoir, en la suivant, modifier le projet et partager sa modification :

- installer Claude Code, créer un dossier, lui demander de récupérer le contenu du dépôt ;
- une mise en place aussi automatique que possible : le projet fournit de quoi détecter les outils manquants et les installer, chaque installation étant validée par la personne ; configuration réduite au minimum ;
- des exemples de demandes prêtes à copier : récupérer le projet, le lancer, corriger une valeur ou une fiche, vérifier, proposer sa modification ;
- les étapes qui ne peuvent pas être automatisées (créer un compte, autoriser un accès) expliquées pas à pas.

Cette rubrique doit exister avant tout partage du projet. Elle se teste en la suivant depuis une machine vierge.

### 4.4 Contrôles automatiques sur chaque proposition

Chaque proposition de modification déclenche automatiquement : validation du format des fichiers de contenu, contrôle de traçabilité (pas de fait sans source ni niveau de confiance), recalcul de cohérence des chiffres, construction de l'application, contrôle d'absence de données personnelles. La mise en ligne du site se fait automatiquement depuis la branche principale.

### 4.5 Qui décide du contenu

La conception de l'arche reste celle de son auteur. Une contribution qui modifie un fait technique doit citer sa source dans les écrits de l'auteur, ou être marquée comme extrapolation. Les règles de `CLAUDE.md` s'appliquent à tous les contributeurs, humains ou IA.

### 4.6 Poids du dépôt

Chaque contributeur télécharge tout le dépôt. Les vidéos n'y entrent jamais, l'application construite non plus. Le sort des médias archivés (même dépôt ou dépôt séparé) est décidé d'après leur poids réel, avant leur premier envoi.

## 5. Contraintes du dossier

- Dossier partageable : pas de données personnelles, pas de copie de conversations (voir `CLAUDE.md`).
- Contexte du projet intégralement sauvegardé dans le dossier, pour qu'une session ou un contributeur reparte sans historique.
- Répartition des modèles par type de tâche (voir `CLAUDE.md`).
