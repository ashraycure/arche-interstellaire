# Rapport 1.3 — collecte des autres sources

Étape E1, faite le 2026-12-31 d'après `docs/projet/briefs/1.3-autres-sources.md` et `sources/autres/reconnaissance.md`. Écrit à la main à partir des rapports que chaque script produit ; ces rapports font foi pour le détail.

Les chiffres de texte comptent les caractères du champ `texte` (citations exclues). « Auteur » désigne l'auteur de l'arche, qui écrit « Gilgamesh » sur les trois forums.

## 1. Statut de chaque source

| # | Source | Statut | Ce qui est archivé | Texte de l'auteur | Dossier, rapport détaillé |
|---|---|---|---|---|---|
| A | Forum Futura-Sciences | **collectée** | 35 fils, 75 pages, 1 667 messages (2005-07 → 2022-03) | 518 messages, 719 151 caractères | `sources/futura/`, `rapport.md` |
| B | Wiki `space-nation.org` | **collectée dans les archives du web** ; le site a disparu | 49 pages réelles sur 58 (9 sans aucune capture), 6 pages à plusieurs versions | 256 685 caractères convertis, dont 121 021 sur l'arche (8 pages) | `sources/space-nation/`, `rapport.md` |
| B' | Blog du même domaine (2019-2020) | **collecté dans les archives** | 3 articles | « Question d'énergie » : 20 869 caractères | `sources/space-nation/blog.jsonl` |
| C | `strangepaths.com` | **collectée** | article de 2007 en trois langues, ses commentaires (157 fr, 134 en, 5 it), 8 fils du forum ; 39 pages | article : 61 737 caractères ; 191 messages, 463 448 caractères | `sources/strangepaths/`, `rapport.md` |
| D | Forum de la conquête spatiale | **collectée** ; plus de requête par script vers ce forum (D41) | 5 fils, 18 pages, 365 messages (2006-01 → 2015-03) | 110 messages, 178 976 caractères | `sources/astronautique/`, `rapport.md` |
| E | Vidéos de l'auteur | **inventoriées**, aucune vidéo téléchargée | 8 vidéos d'une seule chaîne (117 min), sous-titres français des 6 qui en ont | 111 224 caractères de sous-titres (4 pistes manuelles, 2 automatiques) | `sources/videos-auteur.jsonl`, `sources/videos/` |
| F | Documents et partages de l'auteur | **perdus** | rien : deux documents Google, le partage de 2006 et le PDF d'optimisation de 2015 sont absents des archives | — | `sources/autres/divers.jsonl` |
| G | Divers | **1 retrouvé, 1 perdu, 6 à reprendre** | l'article de 2008 publié sur un autre site (brut, hors périmètre technique) | — | `sources/autres/divers.jsonl` |
| H | Fil HardWare.fr | **à jour** | aucun message nouveau depuis l'archive | — | `sources/hfr/` |

Total du texte de l'auteur hors du fil : environ 1,8 million de caractères, dont 1,36 million dans les trois forums.

### Écarts au périmètre de la reconnaissance

- **Futura-Sciences** : 22 fils de plus que les 13 prévus (décision D39) : 4 fils sur l'arche trouvés à la collecte, 5 fils généralistes où l'auteur écrit sur l'arche, 13 fils de calcul qu'il a ouverts pour la concevoir. Les fils vus et écartés, avec la raison, sont dans `sources/futura/selection.jsonl`.
- **strangepaths** : 3 fils de plus (`t=102`, `t=111`, `t=117`), et les commentaires anglais et italiens de l'article, où l'auteur répond (décision D40). Les fils `t=78` (Prophétie de Tsiolkovski) et `t=108` (récit) sont archivés bruts, non convertis (D36). `f=14&t=30` demande un compte : non collecté.
- **Conquête spatiale** : 3 fils de plus (`t6885`, `t11638`, `t16616`). Le `robots.txt` du site interdit le site à des robots nommés, dont la bibliothèque du script : constat fait après la collecte, tranché par la décision D41.
- **Recherche des autres fils** : la recherche interne de Futura-Sciences et du forum de la conquête spatiale est exclue par leur `robots.txt` et n'a pas été utilisée. Les fils ont été cherchés par les listes des sous-forums. Un fil où l'auteur n'a fait qu'intervenir, sous un titre sans rapport, a pu échapper.

### Ce qui n'a pas pu être obtenu

| Élément | Constat |
|---|---|
| Schémas du wiki | 58 images référencées sur 59 sont absentes des archives ; 21 existent sous le même nom dans les autres collectes |
| 9 pages réelles du wiki | aucune capture : Tore de Stanford, CSO, Année-lumière, Impulsion spécifique, quatre fiches de bibliographie, Miroirs pour le cylindre O'Neill |
| `optimisation_energetique_arche.pdf` (2015) | perdu : une seule capture, qui est une page d'erreur |
| Article destiné au JBIS | aucune trace de publication |
| Document LaTeX de 2015 lié dans le fil `t16616` du forum de la conquête spatiale | le forum retire la cible des liens aux visiteurs : adresse inconnue |
| Fils de groupes de discussion `fr.sci.*` (5), fil de les-mathématiques.net | absents des archives ; l'original existe peut-être sous une autre adresse : `a_reprendre` |
| Sous-titres anglais et russes des vidéos | annoncés par la plateforme, non relevés : seule la piste française a été lue |

## 2. Médias

Inventaire unique de tous les médias, toutes sources : `sources/medias.jsonl`, avec son rapport `sources/medias-rapport.md` (écrit par `outils/collecte/inventaire.py`). Il donne pour chaque image sa meilleure version disponible. Les rapprochements entre sources sont jugés un par un dans `sources/rapprochements.jsonl`.

| Images distinctes | Total | Acquises | En vignette | À reprendre | Perdues |
|---|---|---|---|---|---|
| Fil HardWare.fr | 435 | 287 | 18 | 23 | 107 |
| Futura-Sciences | 99 | 78 | 5 | 3 | 13 |
| strangepaths | 169 | 116 | 6 | 0 | 47 |
| Conquête spatiale | 75 | 52 | 3 | 0 | 20 |
| Wiki | 62 | 34 | 1 | 0 | 27 |
| Vidéos (vignettes) | 7 | 7 | 0 | 0 | 0 |
| **Toutes sources** | **592** | **378** | **22** | **26** | **166** |
| dont de l'auteur | 425 | 278 | 20 | 3 | 124 |

S'y ajoutent 36 PDF acquis et 21 formules en image. 176 rapprochements entre sources sont jugés : 96 « même image », 43 « autre version », 20 « différent », 17 « incertain ».

Une image présente dans plusieurs sources compte une fois au total et une fois dans chaque source.

### Images du fil retrouvées ailleurs

27 adresses du fil qui ne donnaient plus d'image en ont maintenant une, dont **26 de l'auteur** (24 images distinctes) ; 5 vignettes de participants ont retrouvé leur taille réelle. Six planches déjà acquises dans le fil gagnent en outre une meilleure définition. La liste complète, avec message, date, fichier retenu, méthode et verdict, est dans `sources/medias-rapport.md`, section « Images du fil retrouvées ». Niveau de confiance : `déduit` (nom, date, texte autour de l'image), sauf adresse ou octets identiques (`sourcé`).

| Image du fil | Message | Retrouvée dans | Fichier |
|---|---|---|---|
| Quatre abaques de stratégie (10, 25, 50, 100 al) | `t9051233`, 2006-07-27 | commentaires de l'article strangepaths | `sp-c294-05` à `-08.png` |
| `maccftei5.png` | `t10418249`, 2007-01-19 | article strangepaths | `sp-article-fr-15.png` |
| `reacteurmhdom5.png` | `t11773770`, 2007-06-09 | forum strangepaths | `sp-819-01.png` |
| `Interstellar_ark.gif`, schéma annoté en anglais | `t24363491`, 2010-10-24 | forum de la conquête spatiale | `cs-219908-01.gif` |
| `Compartiments_climatiques_arche_interstellaire.png` | `t27738732`, `t33454126` | pièce jointe Futura (800 px) | `fs-3737252-04.png` |
| Trois schémas de lentille gravitationnelle | `t28163402`, 2011-10-23 | pièces jointes Futura | `fs-3752053-01` à `-03` |
| `Arche_moyeu.png` (version de 2012) | `t30748051` | pièce jointe Futura, 1187×765 | `fs-3934122-02.png` |
| `Changement_de_trajectoire.png` | `t32526944` | pièce jointe Futura, 961×644 | `fs-3927662-02.png` |
| `Arche_accélération`, `Arche_vol_libre`, `Arche_freinage` | `t32526944`, 2012-12-01 | pièces jointes Futura (800 px) | `fs-3930449-01` à `-03.png` |
| `Arche_coupe_paroi_&_ocean.png` | `t32528633` | pièce jointe Futura (388 px) | `fs-3737252-03.png` |
| `Arche_enveloppe.png` | `t33552392`, 2013-03-08 | pièce jointe Futura | `fs-3737252-02.png` |
| `Arche_ecosystemes.png` (version à trois vélums), `Climat.png` | `t27805536`, `t33454126` | le fil lui-même, à une autre adresse | `t27432118-01.png`, `t58487733-02.png` |
| `monoergol.gif` | `t33046017` | wiki archivé | `sn-propulsion-a-monoergol-01.gif` |
| `campsdebaseorbitalfs1.gif` | `t10655937`, 2007-02-14 | Futura-Sciences, par les archives du web | `fs-995624-01.gif` |

Meilleure définition d'images que le fil avait déjà :

| Image du fil | Fichier retenu | Dimensions |
|---|---|---|
| Premier schéma du fil, planche annotée de 2005 (`t7640805-01`, 1014×960) | `fs-422654-01.png` | 1498×1418 |
| Premiers projets d'arche et coupes repostés en 2019 en 640 pixels (`t58053251-02` à `-06`) | `sp-1063-01` à `-05.png` | 1022×700 à 1166×823 |

### Ce que le rapprochement a infirmé ou laissé ouvert

- **Les vignettes de 2006 restent des vignettes.** Aucun des douze schémas de l'auteur réduits sur le fil en 2006 n'a retrouvé sa taille réelle. Les schémas de l'article de 2007 sont des dessins voisins : douze rapprochements proposés par le nom ont été infirmés à l'image.
- **Un même nom ne prouve pas une même version.** 43 paires sont jugées `autre_version` : ce sont des états successifs du design, à analyser comme des images distinctes. Exemples : `Arche_moyeu` de 2007 et de 2012 ; trois états cotés des dimensions (2011, 2013, 2015) ; `Arche_ecosystemes` avant et après le 2011-09-17, la première version restant manquante.
- **17 rapprochements `incertain`**, faute d'image du fil à comparer : notamment `moyeu6lu`, `axearche1bh`, `torons8vv`, les trois configurations M1 et M2 de `t14646181`, les cartes écosystémiques d'avant septembre 2011, la planche de trajet de 2008.
- **Reste manquant parmi les images de l'auteur** : dans le fil, 93 adresses (76 perdues, 17 en vignette) ; toutes sources, 124 images perdues et 20 en vignette. La liste est dans `sources/medias-rapport.md`. Les plus regrettables : torons, axe, `moyeu6lu`, blocs-diagrammes des parois, paroi rayonnante et peignes de 2008, `bordhaxagonepetit`, coupes de torons de 2010, `Eclairement_arche`, les trois images d'hexagones, la première version de `Arche_ecosystemes`.

### Images nouvelles, sans équivalent dans le fil

Les autres sources apportent plusieurs dizaines d'images de l'auteur que le fil n'a jamais portées : pièces jointes de Futura-Sciences (`Trajet_arche`, tableau des chiffres clés ; `arche-dimensions`, `arche-torons`, `arche-monomat`, `centre poussée arche`, `arche 3 config`, `sondes arche`, `Géometrie_de_la_poussée`, diapositives de 2016), schémas de l'article de 2007 (`arche-esquisse`, `arche-coupe`, `arche-moyeu`, `arche-sol`), `archetensiongm9` (forces entre corolle et cylindre), et les images retrouvées dans les archives (corolles M1 et M2 cotées, anneau solaire coté, parois interne et externe, plan en coupe annoté de 2007, configuration de départ de novembre 2008). Elles formeront de nouveaux lots d'analyse à l'étape E2.

### Reprise dans les archives du web

Faite le 2026-12-31, le service répondant, avec deux pannes brèves. Environ 24 minutes pour le fil et 13 pour les trois forums.

- **Fil HardWare.fr** : 141 adresses reprises, aucune image nouvelle ; 117 pertes confirmées par l'index des captures et par le service de disponibilité, 24 restent à reprendre (dont 2 de l'auteur, des PDF de tiers). Deux fichiers enregistrés à tort comme acquis (une annonce de l'hébergeur à la place de `compositionchimiquearchjb0.png`) ont été retirés.
- **Forums** : 88 adresses distinctes interrogées, **35 images retrouvées, dont 34 dans des messages de l'auteur** (45 fichiers avec les copies d'une source à l'autre), 48 pertes confirmées, 5 à reprendre. Parmi elles : la planche annotée « Arche interstellaire » du 2005-11-30 en 1498×1418 (`fs-422654-01.png`, pleine définition du premier schéma du fil), les corolles de carburant M1 et M2 cotées et l'anneau solaire coté de juin 2008 (`sp-1246-01.png`, `sp-1248-01.png`), les parois interne et externe (`sp-1247-01.png`), un plan en coupe annoté de 2007 (`sp-989-01.jpg`), les camps de base orbitaux (`fs-995624-01.gif`), la configuration de départ de novembre 2008 (`cs-112268-01.png`).
- **Non revérifié** : 39 images perdues du fil qui ne sont pas de l'auteur gardent un statut `perdu` établi un jour où le service était en panne.

## 3. Vérification

Un agent qui n'a rien produit a recontrôlé les fichiers, hors réseau :

- **couverture** : identifiants de messages relevés dans les pages brutes par un calcul séparé, comparés aux données : aucun manque, aucun doublon (1 667, 461 et 365 messages) ;
- **fidélité** : auteur et date de tous les messages comparés au brut ; 45 messages, 15 pages du wiki, 5 passages chiffrés de l'article et les 6 fichiers de sous-titres relus : conformes ;
- **médias** : empreintes, tailles, formats et dimensions conformes aux manifestes ; 18 rapprochements regardés à nouveau, tous confirmés ; la reprise dans les archives recontrôlée à part ;
- **reproductibilité** : chaque extraction relancée hors réseau redonne les mêmes fichiers ;
- **confidentialité** : rien de la machine de collecte dans les fichiers. Trois corrections faites à la suite : identifiants de session du visiteur retirés des pages brutes de strangepaths, adresses IP d'éditeurs anonymes retirées de deux pages du wiki, vignette d'une vidéo non répertoriée (portrait d'une personne) non archivée.

Non vérifié : le contenu des PDF ; les images de remplacement au-delà des sondages ; les modes de collecte des scripts, qui n'ont pas été relancés sur le réseau.

## 4. À savoir pour la lecture (étape E2)

- **Formats.** Les messages des trois forums ont le format de `sources/hfr/messages.jsonl`, plus `source`, `fil`, `titre_fil`, `url` (et `langue`, `retrolien` pour strangepaths). Identifiants préfixés : `fs-`, `sp-`, `cs-`. Le wiki, le blog et l'article sont dans des `pages.jsonl`. Détail : `outils/collecte/LISEZMOI.md`.
- **Formules.** Sur Futura-Sciences et le wiki, la source LaTeX est dans le texte entre `[TEX]` et `[/TEX]`. Sur strangepaths, 23 formules n'existent qu'en image (`type: formule` dans le manifeste) : à lire à l'image.
- **Pièces jointes.** Elles sont dans `images` avec `contexte: piece_jointe` et un repère `[image N]` en fin de texte.
- **Langues.** 35 messages de l'auteur sont en anglais et 2 en italien (commentaires de l'article). Certains citent leur interlocuteur sans balise (« You said: … ») : ne pas attribuer ces phrases à l'auteur.
- **Sous-titres automatiques** (S01E0, S01E04) : noms propres et chiffres déformés, à vérifier avant de citer. Les titres de chapitre de S01E03 sont générés par la plateforme, pas écrits par l'auteur.
- **Textes repris d'une source à l'autre.** La page `Arche_interstellaire_(article)` du wiki reprend l'article de 2007 ; le blog « Question d'énergie » est le texte de la vidéo S01E03 ; plusieurs messages de Futura-Sciences sont repris sur le fil. L'extraction des faits devra dater chaque version plutôt que compter trois fois le même énoncé.
- **Wiki.** Deux pages ne subsistent qu'avec de la publicité insérée par des robots : le passage est retiré et signalé (`passages_retires`). Les pages hors périmètre technique sont brutes, non converties.
- **Lots d'images.** L'index compte toujours 38 lots (294 images : l'image de remplacement a quitté le lot 10). `sources/medias-rapport.md` liste les 11 fichiers à substituer dans les lots, 7 doublons à ne pas décrire deux fois, et les images à ranger dans de nouveaux lots : `preparer_lots_images.py` ne lit aujourd'hui que le manifeste du fil.
