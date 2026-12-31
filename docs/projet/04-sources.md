# Sources

Inventaire des sources et de la façon d'y accéder. Complété au fil de la collecte.

## 1. Fil du forum HardWare.fr (référence)

- Titre : « Arche interstellaire : les étoiles pour nos arrières petits enfants ? »
- Adresse : `https://forum.hardware.fr/hfr/Discussions/Sciences/interstellaire-arrieres-enfants-sujet_55411_<page>.htm`
- Au 2026-12-31 : 110 pages, 4 327 messages uniques, du 11-02-2006 à aujourd'hui. Le fil est toujours actif.
- Auteur du design : « Gilgamesh d'Uruk » (1 260 messages), aussi « Humwawa » (57 messages), même personne : 1 317 messages, soit 30 % du fil.
- Archive : `sources/hfr/` (pages brutes, base de messages, inventaires). Chiffres détaillés et anomalies dans `sources/hfr/rapport-1.1.md`. Mise à jour et format des données dans `outils/collecte/LISEZMOI.md`.
- Médias inventoriés : 637 adresses distinctes, dont 466 images, 112 vidéos et 42 PDF. Dans les messages de l'auteur : 308 images et 31 PDF.
- Le premier message (environ 30 000 caractères, édité pour la dernière fois le 14-12-2018) contient l'exposé de base et deux schémas.

### Accès

- Un téléchargement par script direct est refusé (403, page de vérification anti-robot). Ne pas chercher à contourner.
- Un vrai navigateur charge les pages normalement. Les pages sont en UTF-8.
- Méthode retenue : un navigateur installé sur la machine, fenêtre réduite, profil temporaire, piloté par son interface de débogage (`outils/collecte/collecter.mjs`). Le navigateur intégré à l'outil de développement ne peut pas servir à l'enregistrement : il bloque l'envoi vers la machine locale.
- Rythme lent (au moins 1,5 s entre deux pages), arrêt immédiat en cas de blocage ou de vérification interactive.

### Structure d'une page

- Un message : `table.messagetable`.
- Auteur : `td.messCase1 b.s2` (le pseudo contient des caractères invisibles U+200B à retirer).
- Corps : `div[id^="para"]`.
- Identifiant : ancre `a[name^="t"]` (exemple `t7640805`).
- Date : texte « Posté le JJ-MM-AAAA à HH:MM:SS » dans la barre du message.
- Les blocs « Publicité » sont des faux messages à ignorer.
- Smileys à exclure : images servies par `forum-images.hardware.fr` (dossiers `images/perso`, `icones`, `themes`).

### Hébergeurs d'images (447 adresses affichées dans les messages)

| Hébergeur | Adresses | État constaté sur échantillon |
|---|---|---|
| reho.st | 86 | répond |
| hfr-rehost.net | 83 | probablement disparu, à vérifier |
| imageshack.us (tous serveurs) | 72 | ne répond plus |
| imgur.com | 30 | répond |
| space-nation.org | 18 | à vérifier ; semble être un site de l'auteur |
| image-dream.com | 12 | à vérifier |
| i.postimg.cc | 10 | répond |
| chart.apis.google.com (formules) | 8 | à vérifier |
| autres | 128 | à vérifier |

L'état réel de chaque adresse est établi à l'étape 1.2.

Pour les disparus : chercher dans les archives du web (Wayback Machine), et vérifier si une image `hfr-rehost.net` existe sous `reho.st`.

## 2. Autres sources repérées

| Source | Où | État |
|---|---|---|
| Présentation « Starship Congress 2015 » (PDF) | lien Dropbox posté par l'auteur vers la page 60 | à récupérer |
| Article destiné au JBIS | évoqué par l'auteur en 2015 | à rechercher |
| Chaîne YouTube « Nation spatiale : la chaîne de l'Arche interstellaire » | signature de l'auteur | à inventorier (vidéos, transcriptions) |
| Wiki de l'arche | évoqué par l'auteur en 2015 | existence à vérifier |
| Fil Futura-Sciences | lié depuis la page 1 (`forums.futura-sciences.com/thread52274.html`) | à examiner |
| Fil du forum d'astronautique | lié depuis la page 1 | à examiner |
| Site `space-nation.org` | héberge 18 images du fil ; c'était un wiki (MediaWiki) | le site d'origine ne répond plus ; les archives du web en conservent environ 1 800 adresses, mais la plupart sont du spam (pages d'utilisateurs robots, articles publicitaires). Le contenu réel de l'auteur est à isoler : quelques dizaines de pages au plus, à confirmer à l'étape 1.3 |
| Fils du forum Futura-Sciences | 13 liens dans les messages de l'auteur, dont « Arche interstellaire : refonte complète de structure » et « chapitre III » | à collecter ; ce forum héberge ses pièces jointes, qui peuvent contenir des schémas perdus sur le fil |
| Site `strangepaths.com` | 24 liens : article « Arche interstellaire » de 2007 en trois langues, fils de forum, récit « Une Arche » | à collecter |
| Ancien « projet Unity » | cité par l'auteur le 28-12-2026 | à rechercher dans le fil |
| Prototype récent partagé sur le fil | lien posté le 29-12-2026 | point de comparaison seulement |

## 3. Premiers repères techniques (premier message, à confirmer en phase 1)

Structure habitable en « diabolo » de 10 km de long et 5 km de rayon ; paroi en fibres végétales d'environ 100 m ; épiderme de 80 cm ; océan de 100 m sous des plaques flottantes ; masse sèche d'environ 55 Gt et près de 100 Gt au départ ; propulsion par fusion avec tuyère magnétique ; vitesse d'éjection de 15 000 km/s ; environ 1 000 ans pour 10 années-lumière ; 50 000 habitants ; 130 GW d'énergie d'entretien ; système propulsif et carburant non tournants ; corolle propulsive haubanée, basculable pour la décélération.

Ambiguïtés déjà visibles : la vitesse de pointe (4 000 ou 4 500 km/s selon le paragraphe) ; la géométrie exacte du diabolo, que le texte seul ne fixe pas.
