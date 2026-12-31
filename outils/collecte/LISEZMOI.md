# Collecte

Scripts sans dépendance hors bibliothèque standard. À lancer depuis la racine du projet.

| Script | Rôle | Prérequis |
|---|---|---|
| `collecter.mjs` | enregistre les pages dans `sources/hfr/raw/`, octet pour octet | Node 22 ou plus, Windows avec Edge, Chrome ou Brave |
| `extraire.py` | produit messages, liens, médias et rapport à partir des pages | Python 3.9 ou plus |
| `medias.py` | récupère images, PDF et formules, relève les titres des vidéos, écrit le rapport 1.2 | Python 3.9 ou plus, accès au réseau |
| `commun.py` | socle des collectes hors HardWare.fr (section « Autres sources ») | importé par les scripts ci-dessous |
| `futura.py` | fils de l'auteur sur le forum Futura-Sciences | Python 3.9 ou plus, accès au réseau |
| `strangepaths.py` | article de 2007, ses commentaires et les fils du forum de `strangepaths.com` | Python 3.9 ou plus, accès au réseau |
| `astronautique.py` | fils du Forum de la conquête spatiale | Python 3.9 ou plus ; ne plus le lancer sur le réseau (voir sa section) |
| `videos_auteur.py` | inventaire des vidéos de la chaîne de l'auteur | Python 3.9 ou plus, accès au réseau |
| `sous-titres-des-pages.mjs` | relève les sous-titres français de ces vidéos dans le panneau « Transcription » de leurs pages | Node 22 ou plus, Windows avec Edge, Chrome ou Brave |
| `wiki.py`, `divers.py`, `archives.py` | wiki et blog `space-nation.org`, documents et fils disparus, cherchés dans les archives du web ; `archives.py` porte l'accès au service | Python 3.9 ou plus, accès au réseau |
| `reprise_archives.py` | cherche dans les archives du web les médias `a_reprendre` des autres sources | Python 3.9 ou plus, accès au réseau |
| `inventaire.py` | inventaire unique des médias de toutes les sources, avec la meilleure version de chaque image | Python 3.9 ou plus, sans réseau |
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

Le navigateur est lancé en mode invité, sans synchronisation ni extensions (`--guest --disable-sync --disable-extensions`) : sans ces options, Edge ouvre le profil temporaire avec le compte de la session Windows et y installe les extensions de l'utilisateur, qui peuvent modifier les pages lues. Vérifié avec Edge seulement.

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

Archives (`--archives`) : une requête à la fois, 1,6 s d'écart, doublé quand le service demande de ralentir ; arrêt après huit pannes de suite, ou après `--duree MINUTES`. Une adresse n'est `perdu` que si l'index des captures et le service de disponibilité l'ignorent tous deux, ou si ses captures sont inutilisables. Une perte ainsi confirmée n'est plus recherchée, sauf avec `--reessayer`. Exception connue : 39 images du fil qui ne sont pas de l'auteur gardent un statut `perdu` fondé sur l'index seul, établi avant cette règle et non revérifié. Pour `space-nation.org`, l'index et les réponses déjà relevés par `wiki.py` sont relus sans nouvelle demande. Pour les images de l'auteur, le script lit aussi les captures de la page du fil (dans les archives, sans requête au forum) ; cette lecture a tourné sans erreur mais n'a retrouvé aucune image, ce qui ne prouve pas qu'elle sache en retrouver. Passe complète : environ 25 minutes. Vérifié en conditions réelles le 2026-12-31.

Courtoisie : une requête à la fois par service, 1,2 s d'écart, nom de client générique ; trois requêtes simultanées au plus vers les archives pendant la passe normale seulement, ramenées à une dès qu'elles répondent 429 ou refusent la connexion. Après trois refus de suite (401 ou 403), l'hébergeur n'est plus sollicité et ses adresses passent en `bloque`. Ne pas changer le nom de client pour passer outre : reprendre ces adresses avec un navigateur. Le forum et les adresses du réseau local sont exclus, y compris par redirection.

Les fichiers reçus ne sont pas fiables : ne lire que leurs octets, avec `python -I`. Un SVG ou un PDF peut contenir du code actif ; ne pas les intégrer tels quels dans l'application.

`medias-manifeste.jsonl`, une adresse par ligne :

- `url`, `hote`, `type`, `premier_message`, `auteur`, `date` (du premier message), `messages` (toutes les occurrences), `auteur_arche` (présente dans le corps d'un message de l'auteur de l'arche) ;
- `statut` : `recupere`, `recupere_archive`, `perdu` (l'index des archives a répondu « aucune capture », ou des captures inutilisables, et les autres voies ont échoué pour une raison définitive ; avec `--archives` et `reprise_archives.py`, le service de disponibilité doit aussi confirmer), `a_reprendre` (une réponse n'était pas concluante : archives indisponibles, serveur muet), `bloque`, `non_telecharge` ;
- `moyen` : `voie`, `adresse` qui a répondu, `capture` (AAAAMMJJhhmmss) pour une archive ;
- `fichier`, `sha256`, `taille`, `format`, `dimensions` [largeur, hauteur], `pages` (vide si illisible sans décompression), `tronque` (marque de fin absente), `vignette` (version réduite, la taille réelle manque) ;
- `formule` en LaTeX, `erreur` (toutes les réponses reçues ; le statut d'une adresse non obtenue en est recalculé à chaque lancement).

Les fichiers sont nommés `<premier message>-<rang>.<extension>` ; l'extension suit le contenu réel, pas l'adresse. Pour écarter une nouvelle image de remplacement, ajouter son empreinte à `REPLACEMENTS` dans le script et le relancer : le fichier est retiré et l'adresse retentée.

`videos.jsonl` : `plateforme`, `video` (identifiant), `titre`, `chaine`, `etat`, et les messages d'origine. Aucune vidéo n'est téléchargée.

## Autres sources

Les sections qui précèdent portent sur le fil HardWare.fr. Chaque autre source a son script, bâti sur le même socle, et son dossier `sources/<source>/`.

`python -I -X utf8 outils/collecte/reprise_archives.py futura strangepaths astronautique [--duree MINUTES] [--adresse TEXTE]` cherche dans les archives du web, jamais sur le site d'origine, les médias `a_reprendre` de ces manifestes (`adresse_origine` si elle existe). Ce qui est déjà établi pour le fil est repris sans requête ; `--reste` s'en tient là. Relancer ensuite l'extraction hors réseau de chaque source, puis `inventaire.py`.

### Socle commun

`commun.py` ne se lance pas : il est importé. Il réutilise `extraire.py` et `medias.py` sans les modifier.

- `request_page(url)` : une requête, 1,6 s au moins entre deux demandes à un même service (archives du web comprises). Lève `Stop` et arrête tout sur 401, 403, 429 ou vérification anti-robot.
- `RawArchive(source)` : `.fetch(url, nom, force=False)` rend les octets de la page, demandée seulement si elle manque dans `raw/` ; `.read(nom)` relit et contrôle l'empreinte ; `.index` décrit chaque page (`raw/index.jsonl` : adresse demandée et finale, statut, date de la requête en temps universel, empreinte, `capture` pour une archive).
- `Rules` : règles d'un site, à dériver (ce qui est une citation, un smiley, une formule, une pièce jointe, un bloc à ignorer). `Body(rules).text(noeud, contexte)` produit le `texte` et remplit `quotes`, `links`, `internal_links`, `images`. `parse(source)` donne l'arbre.
- `MediaManifest(source)` : `.load(messages)` dresse l'inventaire et reprend l'état acquis (sans réseau), `.download(site=…, select=…, retry=…)` fait un essai direct par adresse, `.save()` écrit. Une adresse déjà traitée pour le fil n'est pas redemandée : `deja_dans_hfr` donne le fichier du fil, ou le statut si elle n'y est pas acquise. Ce renvoi ne reconnaît qu'une adresse identique : une image acquise pour le fil sous l'enveloppe d'un intermédiaire peut y paraître `perdu`. C'est l'inventaire unique (`sources/medias.jsonl`) qui fait foi pour savoir si une image est disponible.
- `name_key`, `url_key`, `missing_hfr_images` : rapprochement avec les images manquantes du fil.

Le texte suit les conventions du fil. S'y ajoutent les exposants et indices, que le fil n'emploie pas : `10^28`, `10^(-3)`, `n_e`.

Pour les archives du web, `medias.py` fournit `query_index`, `try_captures` et `fetch_by_archive` ; importées avec `commun.py`, elles passent à une requête à la fois. Une page se demande à `https://web.archive.org/web/<date>id_/<adresse>`.

### Futura-Sciences

```
python -I -X utf8 outils/collecte/futura.py
python -I -X utf8 outils/collecte/futura.py --extraction
```

La première commande fait tout (environ 5 minutes) ; la seconde refait les données et le rapport depuis `raw/`, sans réseau, à l'identique. `--collecte` et `--medias` séparent les deux passes réseau ; `--fil N` limite la collecte à un fil, pour un essai ; `--reprendre` redemande les pages archivées ; `--reessayer` retente les médias `a_reprendre` ; `--liste-auteur FORUM…` liste les fils ouverts par l'auteur dans un sous-forum (nom tel qu'il figure dans l'adresse).

`sources/futura/selection.jsonl` est tenu à la main : fils retenus et écartés, avec la raison. Pour ajouter un fil, y mettre `"retenu": true` et relancer.

`messages.jsonl` a le format du fil, plus `source`, `fil`, `titre_fil` et `url`. Particularités :

- identifiant `fs-<numéro du message sur le forum>` ; l'heure affichée est sans secondes, écrites `:00` ;
- comptes supprimés : « invite » suivi d'un code. Les citations gardent souvent le pseudonyme d'origine ;
- formules : source LaTeX entre `[TEX]` et `[/TEX]`. Smileys : `:titre du smiley:` ;
- pièces jointes : dans `images`, `contexte` = `piece_jointe` et `nom` = nom du fichier déposé ; celles qui suivent le corps sont sur une dernière ligne « Pièces jointes : ». Dans une citation, le contexte reste `citation` ;
- page annoncée en ISO-8859-1, lue en Windows-1252 comme le font les navigateurs ; le faux message promotionnel de chaque page est écarté.

`fils.jsonl` : une ligne par fil. Dans le manifeste, les PDF hébergés ailleurs sont inventoriés (`non_telecharge`), pas demandés.

Le fichier `robots.txt` du site exclut la recherche interne et les profils : le script ne les utilise pas. Les listes des sous-forums, triées par auteur, sont permises ; elles ne montrent que les fils ouverts par l'auteur, pas ceux où il est seulement intervenu.

### strangepaths.com

```
python -I -X utf8 outils/collecte/strangepaths.py
```

Collecte l'article « Arche interstellaire » (2007) dans ses trois langues, les commentaires de chaque version et les fils du forum retenus dans `sources/strangepaths/selection.jsonl`, puis extrait, récupère les images et écrit `rapport.md`. `--collecte` ne fait que les pages, `--extraction` retravaille `raw/` sans réseau, `--medias` extrait puis demande les images manquantes. `--essai` limite la collecte à la première page de l'article et d'un fil ; `--reprendre` redemande les pages archivées ; `--reessayer` retente les médias `a_reprendre`. Pour ajouter un fil : une ligne dans `selection.jsonl` (`fil`, `titre`, `retenu`, `converti`, `raison`).

Le site accepte les scripts. Les pages de commentaires se demandent avec `&language=<langue>` : sans ce paramètre, le site renvoie vers la première page de la version anglaise, et le script s'arrête s'il ne reçoit pas la page attendue.

Le forum répète dans chaque lien un jeton de session attribué au visiteur (`sid=`). Le script le remplace par 32 zéros avant d'archiver la page. `raw/index.jsonl` le signale par `allege: true` et garde l'empreinte et la taille de la page reçue (`sha256_recu`, `octets_recus`) à côté de celles de la page écrite.

- `pages.jsonl` : l'article. Seule la version française est convertie ; les traductions ont `converti: false`. Les notes sont écrites `[note N]`. `images[].legende` reprend la légende affichée à l'agrandissement, absente de `texte`.
- `messages.jsonl` : format du fil, plus `source`, `fil`, `titre_fil`, `url`, `langue` (`fr`, `en`, `it`) et `retrolien`. L'auteur de l'arche y est « Gilgamesh ». Forum : `sp-<n>`. Chaque version de l'article a ses propres commentaires, qui ne sont pas des traductions, et l'auteur répond dans les trois :

  | Langue | Fil | Identifiants |
  |---|---|---|
  | fr | `article-arche-interstellaire` | `sp-c<n>` |
  | en | `article-interstellar-ark-en` | `sp-ce<n>` |
  | it | `article-arca-interstellare-it` | `sp-ci<n>` |

  Dans les commentaires, une citation faite sans balise (« You said: … ») reste dans `texte`. `retrolien: true` marque les extraits de sites qui citent l'article, ajoutés d'office par le blog à ses commentaires : à écarter d'un décompte des participants. Les pièces jointes sont listées en fin de `texte` avec le commentaire qui les accompagne ; un fichier ni image ni PDF y figure par son nom, sans être demandé.
- `fils.jsonl` : une ligne par fil archivé, avec sa langue et son nombre de rétroliens ; `converti: false` et `raison` pour les textes hors périmètre technique, gardés bruts.
- `medias-manifeste.jsonl` : format du fil, plus `deja_dans_hfr` (fichier ou statut dans le fil, sans nouvelle demande). `type: formule` : équation en image, sans texte source.

`rapport.md` rapproche les images obtenues de celles qui manquent au fil HardWare.fr : par nom (avec et sans le suffixe de trois caractères d'imageshack), par texte identique avant l'image, et par paires candidates à comparer visuellement.

### Forum de la conquête spatiale

**Ne plus lancer ce script sur le réseau.** Le `robots.txt` du site autorise les pages de fils aux visiteurs ordinaires, mais interdit tout le site à une liste de robots nommés, dont la bibliothèque qu'emploie le script. Ce constat a été fait après la collecte ; elle est gardée (décision D41), et une mise à jour passerait par un vrai navigateur. Seule l'extraction, hors réseau, reste d'usage :

```
python -I -X utf8 outils/collecte/astronautique.py --extraction
```

Elle refait les données et le rapport depuis `raw/`, à l'identique. Les autres modes (`--collecte`, `--medias`, `--listes`, `--reprendre`, `--reessayer`) ont servi à la collecte du 2026-12-31 et sont gardés pour mémoire.

Les fils collectés sont ceux marqués `retenu` dans `sources/astronautique/selection.jsonl`, qui garde aussi les fils écartés et la raison.

Particularités du site (moteur Forumactif) :

- 25 messages par page ; le dernier message d'une page est répété en tête de la suivante, il n'est compté qu'à sa page d'origine ;
- la cible des liens posés sur un texte est retirée aux visiteurs et ne laisse aucune trace ; les adresses écrites en clair sont relevées dans `liens` ;
- les citations donnent l'auteur cité, jamais l'identifiant du message ;
- les fils ont été cherchés par les listes de sujets, archivées dans `raw/liste-*.html` ;
- les images externes passent par `2img.net`, qui garde en cache certaines images disparues et sert une image par défaut pour les autres (reconnue par son empreinte).

`messages.jsonl` suit le format du fil, avec `source`, `fil`, `titre_fil` et `url` ; identifiants `cs-<message>`. Dans `medias-manifeste.jsonl`, `adresse_origine` donne l'adresse sous l'enveloppe d'un intermédiaire (`2img.net`, `hfr-rehost.net`, `reho.st`) : c'est elle qu'il faut chercher dans les archives du web. `deja_dans_hfr` renvoie au fichier, ou au statut, de la même image dans le fil HardWare.fr.

### Vidéos de l'auteur

`videos_auteur.py` inventorie les vidéos de la chaîne de l'auteur. **Aucune vidéo ni piste audio n'est téléchargée.**

```
python -I -X utf8 outils/collecte/videos_auteur.py
python -I -X utf8 outils/collecte/videos_auteur.py --refaire
python -I -X utf8 outils/collecte/videos_auteur.py --extraire
node outils/collecte/sous-titres-des-pages.mjs
```

La première commande collecte ce qui manque puis extrait ; `--refaire` redemande tout ; `--extraire` refait les données sans réseau ; la dernière relève les sous-titres.

**Fonctionnement.** La chaîne est celle de la signature de l'auteur (`sources/hfr/liens-externes.jsonl`). La liste réunit le flux public et les vidéos de la même chaîne citées dans le fil, ce qui ajoute la vidéo non répertoriée. Pour chacune : service d'intégration (oEmbed), page, vignette. Une requête à la fois, 2 s d'écart, nom de client générique. Le script s'arrête devant un écran de consentement, une vérification ou un excès de requêtes.

**Sous-titres.** Les adresses de pistes annoncées par les pages répondent 200 sans contenu à un script, mais la page affiche la transcription à tout visiteur. `sous-titres-des-pages.mjs` (option `--video <identifiant>` pour une seule) ouvre chaque page dans un navigateur, déplie la description, ouvre la transcription et la lit ; 5 s entre deux pages, aucune vidéo enregistrée, arrêt si une vérification ou une demande de connexion s'affiche. Il écrit le texte tel que lu dans `sources/videos/raw/transcription-<identifiant>.txt` et une ligne `[mm:ss] texte` par segment dans `sources/videos/sous-titres/<identifiant>.fr.txt` (`fr-auto` pour une piste automatique doublée d'une manuelle). Lancer ensuite `videos_auteur.py --extraire`. Ce qui est déjà écrit n'est pas redemandé : pour relire une vidéo, supprimer ses fichiers. Constaté : les paramètres de la transcription ne nomment pas toujours la langue (bouton absent à certaines visites, ou langue non indiquée quand il n'y a qu'une piste) ; le script s'en remet alors à l'inventaire si une seule piste est annoncée, sinon il échoue et il faut relancer. Une page peut se recharger d'elle-même pendant la lecture, qui est alors reprise sans nouvelle ouverture. Les titres de chapitre éventuels occupent leur propre ligne ; ceux de S01E03 sont générés par la plateforme, pas écrits par l'auteur. Les pistes automatiques (S01E0, S01E04) déforment noms propres et chiffres : à vérifier avant de citer.

**Confidentialité.** Les pages reçues contiennent l'adresse IP du visiteur et des jetons de session : seule leur partie utile est écrite (`allege: true` dans l'index). La vignette de la vidéo non répertoriée, qui montre une personne, n'est pas archivée.

**Données.**

| Fichier | Contenu |
|---|---|
| `sources/videos-auteur.jsonl` | une ligne par vidéo : `video`, `url`, `titre`, `date` (UTC), `duree` (secondes), `description`, `etat` (`publique`, `non_repertoriee`, `indisponible`), `chaine`, `sous_titres`, `messages`, `montre_schemas` (`oui`, `non`, `inconnu`), `indices` |
| champ `sous_titres` | une entrée par piste annoncée : `langue`, `automatique`, `fichier` (`null` si non obtenu), `caracteres` (sans l'horodatage), `reponse` (réponse reçue) |
| `sources/videos/raw/` | réponses reçues et transcriptions telles que lues ; `index.jsonl` : `cle`, `url`, `statut`, `type`, `date`, `octets_recus`, `sha256_recu`, `fichier`, `sha256`, `allege` (les transcriptions n'y figurent pas) |
| `sources/videos/vignettes/` | image de présentation, plus grande taille disponible |
| `sources/videos/rapport.md` | tableau et manques, écrit par le script |

`montre_schemas` et `indices` viennent de mots-clés dans le titre, la description et les sous-titres, complétés par quelques relevés faits à la lecture (`READINGS` dans le script). Les vidéos n'ont pas été visionnées.

### Wiki, blog et documents disparus (archives du web)

```
python -I -X utf8 outils/collecte/wiki.py
python -I -X utf8 outils/collecte/divers.py
```

`wiki.py` collecte ce qui manque du wiki `space-nation.org` et du blog qui lui a succédé, puis extrait. `--collecte` : réseau seulement ; `--extraction` : sans réseau ; `--essai TITRE…` : captures de quelques pages ; `--reessayer` : redemande les disponibilités en panne. `divers.py` cherche les documents et fils disparus cités par l'auteur (`--extraction`, `--reessayer`, `--essai N`). Ne lancer qu'un des deux à la fois.

`archives.py` porte l'accès aux archives : une requête à la fois, 1,6 s d'écart (doublé, jusqu'à 12 s, après un 429 ou une connexion refusée), trois reprises par adresse, arrêt après huit pannes de suite. Une panne n'est jamais notée comme une absence. Les captures sont lues dans leur forme d'origine (`id_`) et comparées à l'empreinte de l'index.

Les adresses IP de contributeurs anonymes du wiki sont remplacées par `0.0.0.0` avant écriture dans `raw/`. L'entrée de `raw/index.jsonl` porte alors `allege: true`, avec l'empreinte et la taille de la capture reçue (`sha256_recu`, `octets_recus`) ; `sha256` et `taille` décrivent le fichier écrit, et `empreinte_conforme` compare toujours la capture reçue à l'index des archives.

Pages réelles : on part de l'accueil et on suit les liens dans les captures antérieures à juin 2014. Ce que rien ne lie est du spam, listé mais non archivé. Des robots ont aussi inséré de la publicité dans de vraies pages : la version antérieure intacte sert alors de référence ; à défaut, le paragraphe est retiré et signalé dans `passages_retires`.

Dans `sources/space-nation/` :

- `raw/` : `index-captures.json` (index du domaine), `wiki/`, `blog/`, `disponibilite.jsonl`, `index.jsonl` (`adresse_origine`, `capture`, `sha256`, `empreinte_conforme`) ;
- `pages-liste.jsonl` : `titre`, `adresse`, `classement` (`reelle`, `lien_rouge`, `service`, `spam`), `regle` ;
- `pages.jsonl` et `blog.jsonl` : `texte` selon les conventions du fil, formules en `[TEX]…[/TEX]`, tableaux en lignes `| a | b |` ; `perimetre` (`arche`, `technique`, `hors_perimetre`), `converti` (faux : archivé brut) ; `images` avec `nom`, `legende`, `dans_les_archives` ; `versions` (autres contenus distincts, `vandalisee` si un robot a altéré la page) ; `passages_retires` (publicité ôtée faute de capture intacte) ;
- `medias/`, `medias-manifeste.jsonl` : une ligne par fichier du site, `nom` et `adresses_vues` en plus ; `perdu` exige l'accord de l'index et du service de disponibilité.

`sources/autres/divers.jsonl` : `nature`, `messages`, `essais`, `statut`, `origine` (raison de garder `a_reprendre` quand l'original subsiste peut-être ailleurs), `fichiers`.

## Inventaire unique des médias

```
python -I -X utf8 outils/collecte/inventaire.py
python -I -X utf8 outils/collecte/inventaire.py --verifier
```

Sans réseau. À relancer après toute collecte ou tout nouveau rapprochement. La première commande réunit les manifestes de toutes les sources présentes, les vignettes des vidéos et les rapprochements jugés ; la seconde contrôle sans écrire (fichiers, empreintes, adresses, identifiants, lignes de rapprochement) et signale un inventaire périmé.

| Fichier | Rôle |
|---|---|
| `sources/rapprochements.jsonl` | paires jugées, **tenu à la main** |
| `sources/medias.jsonl` | une ligne par image ou document distinct, écrit par le script |
| `sources/medias-rapport.md` | chiffres, images retrouvées, manques, versions voisines, incertains, paires à juger, substitutions dans les lots, images à ajouter |

**Regroupement.** Deux adresses sont la même image si elles sont égales une fois retirées les enveloppes (`hfr-rehost.net`, `reho.st`, `2img.net`, archives du web) et la marque de vignette d'imageshack (`.th.`) ou de reho.st (`medium/`…), si les octets sont identiques, ou si un rapprochement `meme_image` les réunit. Une largeur réduite par un wiki (`800px-…`) n'est pas réunie d'office : le fichier du wiki a pu changer.

**Champs de `medias.jsonl`.** `id` (dérivé de la première adresse connue, le fil d'abord), `type`, `nom`, `date` (première apparition), `auteur_arche`, `statut` (`acquis`, `vignette_seulement`, `a_reprendre`, `perdu`, `non_telecharge` ; une image bloquée ou remplacée par une annonce compte en `a_reprendre`), `meilleure_version` (plus grande définition, à analyser ; vide si aucune) et ses `dimensions`, `taille_reelle_manquante` (cette version est une vignette ou une réduction de wiki), `origine_meilleure_version` (`fil` ou la source, avec méthode, verdict, contrôle, confiance et note du rapprochement), `fichiers`, `adresses`, `occurrences` (`rang` = N du repère `[image N]`, `null` si l'image est seulement liée), `versions_voisines` (jugées `autre_version`, à analyser comme images distinctes), `a_verifier` (jugées `incertain`) ; dans ces deux listes, `role_dans_la_note` (`image` ou `candidat`) dit lequel des deux termes de la note désigne la voisine, l'autre désignant l'entrée elle-même.

**Ajouter un rapprochement.** Une ligne par paire dans `rapprochements.jsonl` :

- `image` et `candidat` : `source` (nom du dossier), `adresse` (le champ `url` du manifeste, à l'identique), `message`, `fichier` (ou `null`) ;
- `methode` : `octets_identiques`, `meme_adresse`, `meme_nom`, `texte_identique`, `date_et_contexte`, `visuel` ;
- `verdict` : `meme_image`, `autre_version` (dire en quoi), `different`, `incertain` ;
- `controle` : `visuel` (les deux fichiers ont été regardés), `contexte` (candidat confronté au message), `aucun` ;
- `confiance` : `sourcé` pour des octets ou une adresse identiques, `déduit` sinon ;
- `note` : ce qui fonde le verdict, les différences, les dimensions des deux côtés.

Un même nom ne prouve pas une même version. Lancer ensuite `--verifier`, puis le script. Il refuse deux verdicts sur la même paire et signale un `autre_version` entre deux images réunies par ailleurs. La section « Paires de même nom restant à juger » du rapport propose les candidats nouveaux.

Une image de remplacement enregistrée à tort comme acquise se déclare par son empreinte dans `PLACEHOLDERS` (ici) et dans `REPLACEMENTS` (`medias.py`).
