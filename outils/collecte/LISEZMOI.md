# Collecte du fil HardWare.fr

Deux scripts, sans dépendance hors bibliothèque standard. À lancer depuis la racine du projet.

| Script | Rôle | Prérequis |
|---|---|---|
| `collecter.mjs` | enregistre les pages dans `sources/hfr/raw/`, octet pour octet | Node 22 ou plus, Windows avec Edge, Chrome ou Brave |
| `extraire.py` | produit messages, liens, médias et rapport à partir des pages | Python 3.9 ou plus |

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
