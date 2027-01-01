# Arche interstellaire

> **Conception originale : Gilgamesh d'Uruk** (alias Gilga).
> L'arche présentée ici est son œuvre. Il la développe depuis 2006 sur le forum HardWare.fr, dans le fil [« Arche interstellaire : les étoiles pour nos arrières petits enfants ? »](https://forum.hardware.fr/hfr/Discussions/Sciences/interstellaire-arrieres-enfants-sujet_55411_1.htm), et sur sa chaîne [Nation spatiale](https://www.youtube.com/channel/UCbKo_G0-pCWfOIHvWjTuZ7A).
> Ce dépôt ne fait que rassembler, documenter et représenter ce qu'il a conçu.

## Le projet

Offrir une visite interactive de l'arche dans un navigateur : en faire le tour à bord d'un petit vaisseau, en explorer l'intérieur avec un drone, et trouver pour chaque élément son nom, son rôle, ses dimensions et la source de ces informations.

Il avance en deux temps :

1. **Documenter.** Archiver le fil et ses médias, puis écrire une documentation technique complète de l'arche, où chaque fait renvoie au message de l'auteur dont il provient.
2. **Représenter.** Construire le modèle 3D à partir de cette documentation, et seulement à partir d'elle.

## Où en est-on

Pour découvrir l'arche, le plus simple est le [descriptif technique illustré](docs/descriptif/arche-descriptif-technique.pdf) (PDF, 24 pages).

La documentation technique complète est écrite : commencer par la [vue d'ensemble](docs/arche/01-vue-d-ensemble.md). Elle est validée. L'application 3D en est à sa maquette : toute l'arche à ses cotes, en formes simples, avec un premier parcours guidé (pour la lancer sous Windows : double-clic sur `lancer.cmd` ; [détail](app/LISEZMOI.md)) ; le détail de l'extérieur, puis de l'intérieur, vient ensuite. L'état courant est tenu dans [`docs/projet/ETAT.md`](docs/projet/ETAT.md).

## Contenu du dépôt

| Dossier | Contenu |
|---|---|
| `docs/projet/` | cahier des charges, plan, décisions, état d'avancement |
| [`docs/arche/`](docs/arche/README.md) | documentation technique de l'arche : vingt documents, paramètres, glossaire |
| [`docs/descriptif/`](docs/descriptif/arche-descriptif-technique.pdf) | descriptif technique illustré, en PDF |
| `sources/` | archive du fil et de ses médias, et ce qui en est extrait |
| `outils/` | scripts de collecte, d'extraction et de calcul |
| [`app/`](app/LISEZMOI.md) | application web 3D : maquette jouable, contenu en fichiers texte |
| `prototypes/` | prototypes jetables des essais de technologie |

Les règles de travail du projet sont dans [`CLAUDE.md`](CLAUDE.md).

## Fidélité et niveaux de confiance

La conception est celle de son auteur ; quand elle a évolué, sa déclaration la plus récente fait foi. Chaque information est marquée : **sourcée** (dite par l'auteur), **déduite** (calculée à partir de ce qu'il a dit) ou **extrapolée** (choix de représentation là où il n'a rien précisé). Une extrapolation n'engage que ce projet, pas l'auteur.

## Droits

Les textes et les images de Gilgamesh d'Uruk restent sa propriété, et les messages des autres participants du forum celle de leurs auteurs ; ils sont archivés ici comme référence. Le travail propre à ce projet sera placé sous licence libre : MIT pour le code, CC BY-SA pour les documents.

---

*Original design by **Gilgamesh d'Uruk** (a.k.a. Gilga), developed since 2006 on the HardWare.fr forum. This repository gathers and documents his interstellar ark, and aims to offer an interactive 3D visit of it in the browser. The project documentation is in French; the application will be available in French and English.*
