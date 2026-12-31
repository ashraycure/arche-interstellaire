# Collecte du fil HardWare.fr

Scripts sans dépendance hors bibliothèque standard. À lancer depuis la racine du projet.

| Script | Rôle | Prérequis |
|---|---|---|
| `collecter.mjs` | enregistre les pages dans `sources/hfr/raw/`, octet pour octet | Node 22 ou plus, Windows avec Edge, Chrome ou Brave |
| `extraire.py` | produit messages, liens, médias et rapport à partir des pages | Python 3.9 ou plus |
| `medias.py` | récupère images, PDF et formules, relève les titres des vidéos, écrit le rapport 1.2 | Python 3.9 ou plus, accès au réseau |
| `naviguer.mjs`, `images-des-pages.mjs` | lancés par `medias.py` pour les passes par navigateur | Node 22 ou plus, Windows avec Edge, Chrome ou Brave |

## Mettre à jour

```
node outils/collecte/collecter.mjs
python -X utf8 outils/collecte/extraire.py
```

La collecte reprend à la première page manquante, sinon à la dernière page archivée (qui a pu se compléter), et suit la pagination jusqu'à la fin. `--de N` et `--a N` fixent les bornes. Les messages anciens peuvent être édités ou supprimés par leurs auteurs : `--de 1` reprend tout (environ 5 minutes) mais **écrase** l'archive ; en garder une copie avant.

Vérifier ensuite la section « Anomalies » de `sources/hfr/rapport-1.1.md`.

## Fonctionnement de la collecte

Le forum refuse les scripts directs (403). Le script ouvre donc un vrai navigateur, avec un profil temporaire supprimé à la fin, et le pilote par son interface de débogage. Les pages sont lues une par une (2 s de pause) par des requêtes de même origine, avec contrôle d'empreinte SHA-256. La fenêtre est réduite dans la barre des tâches après son ouverture. Ne pas la fermer pendant la collecte.

Rien n'est dissimulé au site : pas de mode sans affichage, pas d'en-têtes modifiés. Si une vérification anti-robot apparaît, ou un statut autre que 200, le script s'arrête : ne pas chercher à passer outre.

Piste écartée : l'envoi des pages depuis le navigateur intégré de l'outil de développement vers un récepteur sur `127.0.0.1`. Ce navigateur bloque l'accès à la boucle locale (`net::ERR_BLOCKED_BY_CLIENT`).

## Format des données

`messages.jsonl`, un message par ligne :

- `id`, `page`, `rang`, `auteur`, `est_auteur_arche`, `date`, `date_edition` (heure affichée par le forum, sans fuseau) ;
- `html` : corps source, sans la mention d'édition ni la signature ;
- `texte` : corps sans les citations, remplacées par `[citation N]` ; images remplacées par `[image N]` (N-ième élément de `images`) ; smileys en code texte ; texte barré entre `~~` ;
- `citations` : `num`, `niveau` (2 et plus pour une citation dans une citation), `auteur` et `id_message` pour un message du forum, vides pour un bloc « Citation : » libre (souvent un extrait de document externe) ;
- `liens` (externes), `liens_internes` (forum), `images` : avec `contexte` = `corps`, `citation` ou `signature` ;
- `signature`.

Un message répété en tête de page (« Reprise du message précédent ») n'est compté qu'une fois, à sa page d'origine. « Profil supprimé » regroupe plusieurs anciens comptes.

`liens-externes.jsonl` : une ligne par occurrence, signatures comprises (filtrer sur `contexte`).

`medias-inventaire.jsonl` : une ligne par occurrence, signatures exclues. `origine` = `image` (affichée) ou `lien`. `lien_autour` donne la cible quand l'image est cliquable (souvent la version en taille réelle). `type` : `image`, `formule` (équation rendue par un service en ligne), `pdf`, `video`, `partage` (Dropbox, Google Docs…), `archive`, etc., déduit de l'adresse seulement. Un fichier dont l'adresse n'a pas d'extension reconnaissable n'apparaît que dans `liens-externes.jsonl`.

## Médias

```
python -I -X utf8 outils/collecte/medias.py --pages
python -I -X utf8 outils/collecte/medias.py
python -I -X utf8 outils/collecte/medias.py --equivalents
```

À lancer après `extraire.py`, une commande à la fois : toutes écrivent le même manifeste. La première relève les images `reho.st` en lisant les pages du fil (environ 5 minutes pour 31 pages) ; la deuxième traite tout le reste ; la troisième essaie sur `reho.st` ce qui manque encore de `reho.st` et de `hfr-rehost.net`. Le script reprend où il s'est arrêté : ce qui est acquis n'est pas retéléchargé, et seules les adresses `a_reprendre` sont retentées. `--reessayer` retente toutes les adresses non acquises, `--essai N` se limite à N adresses réparties entre hébergeurs, `--rapport` réécrit le rapport sans réseau, `--archives` ne refait que les recherches dans les archives (adresses `a_reprendre`, et images perdues de l'auteur de l'arche), `--adresse TEXTE` restreint la passe normale, `--archives` ou `--equivalents` aux adresses contenant ce texte. L'essentiel du temps va aux archives du web, qui répondent lentement et limitent le nombre de requêtes.

Ordre des essais : adresse d'origine (`https` puis `http`), même chemin sur l'autre service de ré-hébergement et adresse enveloppée, version en taille réelle quand l'adresse désigne une vignette, puis Wayback Machine (jusqu'à 5 captures par adresse, la plus proche du message d'abord).

Passe par les pages (`--pages`) : `reho.st` répond 403 à toute demande directe, y compris d'un navigateur, et ne sert ses images que lorsqu'elles sont affichées dans une page du forum. Le script ouvre donc les pages du fil dans un navigateur, comme un lecteur, et garde les images reçues ; il s'arrête si le forum répond autre chose que 200 ou présente une vérification. Les liens du forum vers la taille réelle (`/view/`) échouent, même suivis d'un clic. `--navigateur` ouvre chaque adresse directement ; il n'a rien donné sur ces deux hébergeurs. `hfr-rehost.net` a disparu (le domaine sert un autre site).

Passe des équivalents (`--equivalents`) : `reho.st` a gardé une partie du cache de `hfr-rehost.net`, sous le même chemin. Dans la page du fil, le script remplace l'image morte par son équivalent `https://reho.st/…`, comme le font les scripts de lecteurs. Résultat constaté : les adresses enveloppées (`reho.st/<adresse d'origine>`) répondent souvent ; les images déposées directement (`self/`) sont absentes (réponse 200 vide).

Cache (`--cache`) : même méthode pour les images perdues d'autres hébergeurs, à l'adresse `https://reho.st/<adresse d'origine complète>`, la taille réelle avant la vignette pour imageshack. Constaté : surtout des images imageshack de 2006, le plus souvent en vignette. Une page peut bloquer le navigateur sans fin : si la sortie n'avance plus, arrêter et relancer, le manifeste est écrit après chaque page.

Archives (`--archives`) : pour `space-nation.org`, l'index du site entier est relevé une fois et rapproché par nom de fichier, vignettes comprises ; pour les images de l'auteur, le script lit aussi les captures de la page du fil (dans les archives, sans requête au forum) pour y trouver l'adresse conservée. Il s'arrête après huit pannes de suite. Ces deux recherches n'ont été vérifiées que sur des réponses simulées, les archives étant en panne le jour de leur écriture.

Courtoisie : une requête à la fois par service, 1,2 s d'écart, nom de client générique ; trois requêtes simultanées au plus vers les archives, ramenées à une dès qu'elles répondent 429 ou refusent la connexion. Après trois refus de suite (401 ou 403), l'hébergeur n'est plus sollicité et ses adresses passent en `bloque`. Ne pas changer le nom de client pour passer outre : reprendre ces adresses avec un navigateur. Le forum et les adresses du réseau local sont exclus, y compris par redirection.

Les fichiers reçus ne sont pas fiables : ne lire que leurs octets, avec `python -I`. Un SVG ou un PDF peut contenir du code actif ; ne pas les intégrer tels quels dans l'application.

`medias-manifeste.jsonl`, une adresse par ligne :

- `url`, `hote`, `type`, `premier_message`, `auteur`, `date` (du premier message), `messages` (toutes les occurrences), `auteur_arche` (présente dans le corps d'un message de l'auteur de l'arche) ;
- `statut` : `recupere`, `recupere_archive`, `perdu` (l'index des archives a répondu « aucune capture », ou des captures inutilisables, et les autres voies ont échoué pour une raison définitive), `a_reprendre` (une réponse n'était pas concluante : archives indisponibles, serveur muet), `bloque`, `non_telecharge` ;
- `moyen` : `voie`, `adresse` qui a répondu, `capture` (AAAAMMJJhhmmss) pour une archive ;
- `fichier`, `sha256`, `taille`, `format`, `dimensions` [largeur, hauteur], `pages` (vide si illisible sans décompression), `tronque` (marque de fin absente), `vignette` (version réduite, la taille réelle manque) ;
- `formule` en LaTeX, `erreur` (toutes les réponses reçues ; le statut d'une adresse non obtenue en est recalculé à chaque lancement).

Les fichiers sont nommés `<premier message>-<rang>.<extension>` ; l'extension suit le contenu réel, pas l'adresse. Pour écarter une nouvelle image de remplacement, ajouter son empreinte à `REMPLACEMENTS` dans le script et le relancer : le fichier est retiré et l'adresse retentée.

`videos.jsonl` : `plateforme`, `video` (identifiant), `titre`, `chaine`, `etat`, et les messages d'origine. Aucune vidéo n'est téléchargée.
