# Inventaire des médias

Produit par `outils/collecte/inventaire.py`. Ne pas modifier à la main : les jugements se notent dans `sources/rapprochements.jsonl`.

## Chiffres

Une image présente dans plusieurs sources est comptée une fois au total, et une fois dans chaque source.

| Images distinctes | Total | Acquises | En vignette | À reprendre | Perdues | Non téléchargées | Dont taille réelle manquante |
|---|---|---|---|---|---|---|---|
| hfr | 435 | 287 | 18 | 23 | 107 | 0 | 24 |
| futura | 99 | 78 | 5 | 3 | 13 | 0 | 13 |
| strangepaths | 169 | 116 | 6 | 0 | 47 | 0 | 6 |
| astronautique | 75 | 52 | 3 | 0 | 20 | 0 | 3 |
| space-nation | 62 | 34 | 1 | 0 | 27 | 0 | 9 |
| videos | 7 | 7 | 0 | 0 | 0 | 0 | 0 |
| **Toutes les images** | 592 | 378 | 22 | 26 | 166 | 0 | 30 |
| Dont de l'auteur de l'arche | 425 | 278 | 20 | 3 | 124 | 0 | 28 |

« Taille réelle manquante » : la meilleure version est une vignette ou une largeur réduite par un wiki (`800px-…`), même lisible.

| Autres documents | Acquis | En vignette | À reprendre | Perdus | Non téléchargés |
|---|---|---|---|---|---|
| archive | 0 | 0 | 0 | 0 | 1 |
| formule | 21 | 0 | 0 | 11 | 0 |
| partage | 0 | 0 | 0 | 0 | 4 |
| pdf | 36 | 0 | 3 | 41 | 64 |
| video | 0 | 0 | 0 | 0 | 112 |

Rapprochements jugés : 176.

| Verdict | Contrôle visuel | Contrôle contexte | Contrôle aucun | Total |
|---|---|---|---|---|
| meme_image | 26 | 61 | 9 | 96 |
| autre_version | 34 | 9 | 0 | 43 |
| different | 14 | 6 | 0 | 20 |
| incertain | 0 | 17 | 0 | 17 |

## Images du fil retrouvées

Adresses du fil HardWare.fr qui n'y donnaient pas l'image en taille réelle et dont l'inventaire a maintenant une version. « Fil » : le fichier vient du fil lui-même, à une autre adresse. « Contexte » : l'image du fil n'existe plus, le candidat a été confronté au message.

|  | De l'auteur | Des participants |
|---|---|---|
| Perdues ou à reprendre → acquises | 26 | 1 |
| Vignettes → taille réelle | 0 | 5 |

| Message | Date | Nom | De l'auteur | État dans le fil | Fichier retenu | Dimensions | Origine | Méthode | Verdict | Contrôle | Confiance |
|---|---|---|---|---|---|---|---|---|---|---|---|
| t7645011 | 2006-02-12 | archev037fe0xz.th.png |  | vignette | fs-422654-01.png | 1498×1418 | futura | meme_nom | meme_image | visuel | déduit |
| t7645011 | 2006-02-12 | archevoile2sq.th.png |  | vignette | t7640805-02.png | 643×655 | fil | visuel | meme_image | visuel | déduit |
| t9051233 | 2006-07-27 | d10alfb9.th.png | oui | perdue | sp-c294-05.png | 1024×768 | strangepaths | texte_identique | meme_image | contexte | déduit |
| t9051233 | 2006-07-27 | d25alwr7.th.png | oui | perdue | sp-c294-06.png | 1024×768 | strangepaths | texte_identique | meme_image | contexte | déduit |
| t9051233 | 2006-07-27 | d50aliy6.th.png | oui | perdue | sp-c294-07.png | 1024×768 | strangepaths | texte_identique | meme_image | contexte | déduit |
| t9051233 | 2006-07-27 | d100alcp1.th.png | oui | perdue | sp-c294-08.png | 1024×768 | strangepaths | texte_identique | meme_image | contexte | déduit |
| t10418249 | 2007-01-19 | maccftei5.png | oui | perdue | sp-article-fr-15.png | 640×560 | strangepaths | meme_nom | meme_image | contexte | déduit |
| t10655937 | 2007-02-14 | campsdebaseorbitalfs1.gif | oui | perdue | fs-995624-01.gif | 604×598 | futura | texte_identique | meme_image | contexte | déduit |
| t11773770 | 2007-06-09 | reacteurmhdom5.png | oui | perdue | sp-819-01.png | 640×401 | strangepaths | meme_nom | meme_image | contexte | déduit |
| t17447479 | 2009-02-04 | exo_3.jpg |  | perdue | t9826863-01.jpg | 314×266 | fil | meme_nom | meme_image | contexte | déduit |
| t24363491 | 2010-10-24 | Interstellar_ark.gif | oui | perdue | cs-219908-01.gif | 800×578 | astronautique | date_et_contexte | meme_image | contexte | déduit |
| t27738732 | 2011-09-12 | Compartiments_climatiques_arche_interstellaire.png | oui | perdue | fs-3737252-04.png | 800×465 (réduite) | futura | meme_nom | meme_image | contexte | déduit |
| t27805536 | 2011-09-17 | Arche_ecosystemes.png | oui | perdue | t27432118-01.png | 1222×469 | fil | meme_adresse | meme_image |  | sourcé |
| t28163402 | 2011-10-23 | 43082683923d7261a784bc4a7417524fab130a0d.png | oui | perdue | fs-3752053-01.png | 455×97 | futura | texte_identique | meme_image | contexte | déduit |
| t28163402 | 2011-10-23 | d889fe0c2cd2525ba15047fbca7ffaa7ca9695d5.png | oui | perdue | fs-3752053-02.png | 522×56 | futura | texte_identique | meme_image | contexte | déduit |
| t28163402 | 2011-10-23 | c72c9a4f34fbee06364de140951caceef84e7518.jpeg | oui | perdue | fs-3752053-03.jpg | 500×192 | futura | date_et_contexte | meme_image | contexte | déduit |
| t30748051 | 2012-06-26 | 800px-Arche_moyeu.png | oui | perdue | fs-3934122-02.png | 1187×765 | futura | meme_nom | meme_image | contexte | déduit |
| t32526944 | 2012-12-01 | 800px-Changement_de_trajectoire.png | oui | perdue | fs-3927662-02.png | 961×644 | futura | meme_nom | meme_image | contexte | déduit |
| t32526944 | 2012-12-01 | 800px-Arche_accélération.png | oui | perdue | fs-3930449-01.png | 800×464 (réduite) | futura | meme_nom | meme_image | contexte | déduit |
| t32526944 | 2012-12-01 | 800px-Arche_vol_libre.png | oui | perdue | fs-3930449-02.png | 800×463 (réduite) | futura | meme_nom | meme_image | contexte | déduit |
| t32526944 | 2012-12-01 | 800px-Arche_freinage.png | oui | perdue | fs-3930449-03.png | 800×462 (réduite) | futura | meme_nom | meme_image | contexte | déduit |
| t32528633 | 2012-12-01 | 388px-Arche_coupe_paroi_&_ocean.png | oui | perdue | fs-3737252-03.png | 388×600 (réduite) | futura | meme_nom | meme_image | contexte | déduit |
| t33046017 | 2013-01-21 | monoergol.gif | oui | perdue | sn-propulsion-a-monoergol-01.gif | 230×368 | space-nation | meme_nom | meme_image | contexte | déduit |
| t33454126 | 2013-02-27 | Climat.png | oui | perdue | t58487733-02.png | 878×522 | fil | meme_nom | meme_image | contexte | déduit |
| t33454126 | 2013-02-27 | 800px-Arche_ecosystemes.png | oui | perdue | t27432118-01.png | 1222×469 | fil | meme_nom | meme_image | contexte | déduit |
| t33454126 | 2013-02-27 | 800px-Compartiments_climatiques_arche_interstellaire.png | oui | perdue | fs-3737252-04.png | 800×465 (réduite) | futura | meme_nom | meme_image | contexte | déduit |
| t33552392 | 2013-03-08 | Arche_enveloppe.png | oui | perdue | fs-3737252-02.png | 765×404 | futura | texte_identique | meme_image | contexte | déduit |
| t33552392 | 2013-03-08 | 800px-Interstellar_ark_dimensions.png | oui | perdue | fs-3737252-01.png | 800×539 (réduite) | futura | meme_nom | meme_image | contexte | déduit |
| t33552392 | 2013-03-08 | Arche_corolle_hauban.png | oui | perdue | t14640506-01.jpg | 584×426 | fil | meme_nom | meme_image | contexte | déduit |
| t58177673 | 2019-11-25 | eabb02f9b5f5d944d6d37c0d569f71d09c8daf44.png |  | vignette | t58177673-02.png | 1920×1080 | fil | meme_adresse | meme_image |  | sourcé |
| t58388675 | 2019-12-21 | eeed737358b4e296c11f5caa9dd166811ba966e9.png |  | vignette | t58388675-01.png | 766×833 | fil | meme_adresse | meme_image |  | sourcé |
| t58388675 | 2019-12-21 | a6d19b316ab4fad124c6f42a8de0638db56dae74.png |  | vignette | t58388675-02.png | 515×582 | fil | meme_adresse | meme_image |  | sourcé |

## Images de l'auteur encore manquantes ou en vignette

Images du fil, dans le corps d'un message de l'auteur de l'arche.

| Message | Date | Nom | État | Meilleure version | Dimensions | Versions voisines | À vérifier |
|---|---|---|---|---|---|---|---|
| t7721261 | 2006-02-21 | torons8vv.th.png | perdu |  |  |  | t10015432-01.png, sp-1247-01.png |
| t8411263 | 2006-05-15 | paroichainette1pb.th.png | vignette_seulement | t8411263-01.jpg | 152×115 |  |  |
| t8412622 | 2006-05-15 | archecoupetransversale21yb.th.png | vignette_seulement | t8412622-01.jpg | 152×112 |  |  |
| t8501972 | 2006-05-25 | archeclimat6yo.th.jpg | vignette_seulement | t8501972-01.jpg | 152×128 |  |  |
| t8510226 | 2006-05-26 | archecoupe1gv.th.gif | vignette_seulement | t8510226-01.jpg | 152×132 | sp-article-fr-19.jpg |  |
| t8557756 | 2006-05-31 | archeflanc9ku.th.gif | vignette_seulement | t8557756-01.jpg | 152×167 |  |  |
| t8557756 | 2006-05-31 | archeflanc20ma.th.gif | vignette_seulement | t8557756-02.jpg | 152×167 |  |  |
| t8574490 | 2006-06-02 | archeface4bh.th.gif | vignette_seulement | t8574490-01.jpg | 136×167 |  |  |
| t8576957 | 2006-06-02 | archeface27rw.th.gif | vignette_seulement | t8576957-01.jpg | 136×167 |  |  |
| t8723385 | 2006-06-19 | archecoupeb0dtailplancher3vz.th.gif | vignette_seulement | t8723385-01.jpg | 152×114 | sp-article-fr-21.jpg |  |
| t8723385 | 2006-06-19 | archecoupeb0dtailmoyeu1lq.th.gif | vignette_seulement | t8723385-02.jpg | 152×129 | sp-article-fr-20.jpg |  |
| t8790495 | 2006-06-26 | axepoussee8sw.th.png | vignette_seulement | t8790495-01.jpg | 152×119 | fs-3927662-02.png |  |
| t8790495 | 2006-06-26 | axearche1bh.th.png | perdu |  |  |  | fs-3927662-01.png |
| t8814303 | 2006-06-28 | moyeu6lu.th.png | perdu |  |  | t8834348-01.jpg | sp-article-fr-20.jpg |
| t8834348 | 2006-06-30 | moyeu1wz.th.png | vignette_seulement | t8834348-01.jpg | 152×128 | sp-article-fr-20.jpg, moyeu6lu.th.png |  |
| t10099649 | 2006-12-06 | image1kx4.png | perdu |  |  |  |  |
| t10108701 | 2006-12-07 | chutelibrefk0.png | perdu |  |  |  |  |
| t10124290 | 2006-12-10 | picture033tr7.th.jpg | perdu |  |  |  |  |
| t10144037 | 2006-12-13 | ventmc3.png | perdu |  |  |  |  |
| t10322165 | 2007-01-08 | tsiolkovskisa1.png | perdu |  |  |  |  |
| t10322165 | 2007-01-08 | tsiolkovski2sg5.png | perdu |  |  |  |  |
| t10503624 | 2007-01-29 | alysseideoy7.gif | perdu |  |  |  |  |
| t10503624 | 2007-01-29 | forcedanslarchezi0.gif | perdu |  |  |  |  |
| t10517323 | 2007-01-30 | Bloc-diagramme.gif | perdu |  |  |  |  |
| t11009726 | 2007-03-26 | archev2alpha2uw4.png | perdu |  |  |  |  |
| t11770783 | 2007-06-09 | image1ol3.png | perdu |  |  |  |  |
| t12001409 | 2007-07-02 | 180px-Stanford_torus_external_view_by_Don_Davis_AC76-0525.jpg | vignette_seulement | t12001409-01.jpg | 180×141 |  |  |
| t12001409 | 2007-07-02 | 800px-Internal_view_of_the_Stanford_torus.jpg | vignette_seulement | t12001409-02.jpg | 800×595 |  |  |
| t12001727 | 2007-07-02 | 769px-Stanford_torus_under_construction.jpg | vignette_seulement | t12001727-01.jpg | 769×600 |  |  |
| t14646181 | 2008-04-19 | 653b5f88eae192d7aad63f6eebf37.png | perdu |  |  |  | cs-112268-01.png |
| t14646181 | 2008-04-19 | d038dc7bd4b18774e232ce82b5255.png | perdu |  |  |  | fs-3930449-02.png |
| t14646181 | 2008-04-19 | 9fccf2363ab27a37837106506e3de.png | perdu |  |  |  | fs-3930449-03.png |
| t14656056 | 2008-04-21 | 02958b5af58f2ab82935e8d2cd56b.png | perdu |  |  |  |  |
| t14656056 | 2008-04-21 | 0e3de2ba55276ebad4fcc9e1b0c8a.png | perdu |  |  |  |  |
| t16547748 | 2008-10-25 | 800px-Vegetation.png | vignette_seulement | t16547748-02.png | 800×423 |  |  |
| t16747939 | 2008-11-16 | e0f78c63db5728128811aeb1f7e67.png | perdu |  |  |  | fs-3866638-04.png |
| t16805564 | 2008-11-23 | c1cc022c86a3a28322c7f773b9e16.png | perdu |  |  |  |  |
| t16918106 | 2008-12-07 | 32a0bc1673e093325d66bb77e4df4.png | perdu |  |  |  |  |
| t16918106 | 2008-12-07 | 9d21ec5d28659de14f540f0836485.png | perdu |  |  |  |  |
| t16919731 | 2008-12-07 | p2js6.png | perdu |  |  |  |  |
| t16919731 | 2008-12-07 | p1uc4.png | perdu |  |  |  |  |
| t16920902 | 2008-12-07 | 2881361e820b058dcbfd8a3c0789c.png | perdu |  |  |  |  |
| t16931551 | 2008-12-09 | fff70db3bed7c8e8b91b7148d2216.jpg | perdu |  |  |  |  |
| t17486483 | 2009-02-08 | compositionchimiquearchjb0.png | perdu |  |  |  |  |
| t17640767 | 2009-02-24 | compositionchimiquearchjb0.png | perdu |  |  |  |  |
| t17937843 | 2009-03-26 | biome.th.png | perdu |  |  |  |  |
| t18855478 | 2009-06-16 | bordhaxagonepetit.png | perdu |  |  | fs-3737252-03.png | t58510205-01.png |
| t19986537 | 2009-09-27 | f1621805a5dc484ffcde48a58f90817c30d055f5.png | perdu |  |  |  |  |
| t20139214 | 2009-10-09 | b4042da5778531cc148591ff41b192ab2727b7c1.gif | perdu |  |  |  | fs-995624-01.gif |
| t21387437 | 2010-01-30 | a-new-eden.jpg | perdu |  |  |  |  |
| t22424802 | 2010-05-01 | d84d8168c5cef19c200a212e446b244ef4f26fbc.gif | perdu |  |  |  |  |
| t22428496 | 2010-05-02 | 218ae3f0dd005627b855a2be83b2cb607d55e98e.gif | perdu |  |  |  |  |
| t22428496 | 2010-05-02 | 24b72d09f74db1d3e3bcde873ee0b248603760ae.gif | perdu |  |  |  |  |
| t22428496 | 2010-05-02 | f3a0b539d6e316261797fa96126c85776119811f.gif | perdu |  |  |  |  |
| t22428496 | 2010-05-02 | blocdiagrammekg6.gif | perdu |  |  |  |  |
| t22439601 | 2010-05-03 | nano1dw1.gif | perdu |  |  |  |  |
| t24003617 | 2010-09-19 | firstpage.jpg | perdu |  |  |  |  |
| t24006460 | 2010-09-19 | firstpagewiki.jpg | perdu |  |  |  |  |
| t24506203 | 2010-11-06 | d09ce6414f272983f61a25b1f8f4c452b9bdf730.png | perdu |  |  |  |  |
| t24514543 | 2010-11-07 | 74aebc0a45beae0377e0b77e9aa25254e505cc15.png | perdu |  |  |  |  |
| t24545253 | 2010-11-10 | archevandale.gif | perdu |  |  |  |  |
| t24547591 | 2010-11-10 | shadok.png | perdu |  |  |  |  |
| t25503846 | 2011-02-12 | 800px-Hexa_vue_test.jpg | perdu |  |  |  |  |
| t25503846 | 2011-02-12 | Hexagone_pavage_hexagonal.jpg | perdu |  |  |  |  |
| t25503846 | 2011-02-12 | Hexagone_pavage_triangulaire.jpg | perdu |  |  |  |  |
| t25506689 | 2011-02-12 | 200px-Arche_ecosystemes.png | perdu |  |  | t27432118-01.png | t16547748-01.png |
| t27805536 | 2011-09-17 | 20110917204350!Arche_ecosystemes.png | perdu |  |  | t27432118-01.png | t16547748-01.png |
| t30474412 | 2012-06-03 | 00fb4a71fbbf182812fe09ab91c90d7b734462c0.png | perdu |  |  |  |  |
| t30748051 | 2012-06-26 | Eclairement_arche.png | perdu |  |  |  |  |
| t30748608 | 2012-06-26 | 781b388896c96779b1e585a3f0d9f528ef8a2270.png | perdu |  |  |  | fs-3930449-03.png |
| t31322580 | 2012-08-13 | c0dee01ab3831f0137ed91a73702a90a3173a24c.png | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | spaceshuttlesolidrocket.gif | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | biergol.gif | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | fisk4.jpg | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | ionengine.gif | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | hallthruster2.jpg | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | wfmhallthrustersvg.png | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | 250px-Diagramme_d'un_ascenseur_spatial.png | vignette_seulement | t33046017-44.png | 250×431 |  |  |
| t33046017 | 2013-01-21 | ikaros.gif | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | ikaros.gif | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | ptff.gif | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | Interstellar_flight_med.jpg | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | laserramjet.gif | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | orion.gif | perdu |  |  |  |  |
| t33046017 | 2013-01-21 | dspimagevistaengine.gif | perdu |  |  |  |  |
| t33552735 | 2013-03-08 | 79602392ju9.jpg | perdu |  |  |  | sp-1173-02.jpg |
| t34120822 | 2013-04-26 | 9292ac4983665014722bb122c3c8bafe7c42d895.png | perdu |  |  |  |  |
| t34120822 | 2013-04-26 | f843562164ddf81066922982f11738247f92d5d9.png | perdu |  |  |  |  |
| t34120938 | 2013-04-26 | 90f910acddee7ed14bf80a0fd90853d6e6086479.png | perdu |  |  | fs-3930449-01.png |  |
| t34120938 | 2013-04-26 | 0b10ecd4ccdfe53286e2ec93877e10cb56250f96.png | perdu |  |  |  | fs-3930449-03.png |
| t34646183 | 2013-06-13 | e6174ae68bac4c258701b2ef24ff3f52d73f299f.png | perdu |  |  |  |  |
| t34658142 | 2013-06-14 | ?t=Ark Cooling | perdu |  |  |  |  |
| t34658142 | 2013-06-14 | ?pluriel&t=archonautes | perdu |  |  |  |  |

## Versions voisines

Même sujet, dessin ou valeurs modifiés : à analyser comme images distinctes.

| Image | Date | Candidat | Date | Contrôle | Note |
|---|---|---|---|---|---|
| t8510226-01.jpg | 2006-05-26 | sp-article-fr-19.jpg | 2007-02-14 | visuel | Même coupe longitudinale, redessinée : la vignette (original annoncé 850×649) est au trait, sans couleurs, sans titre ni bouclier avant. Dimensions : 152×132 ; candidat 640×530. |
| t8718923-01.gif | 2006-06-18 | sp-article-fr-19.jpg | 2007-02-14 | visuel | Même « Plan en coupe de l'Arche interstellaire ». Version de 2007 : corolle avant reculée jusqu'au contact du cylindre, qu'elle recouvre en partie, jet propulsif ajouté, échelle réduite à une barre « 1 km », sol redessiné ; celle de juin 2006 laisse un écart et donne un tableau d'échelles. Dimensions : 1024×764 ; candidat 640×530. |
| t8723385-02.jpg | 2006-06-19 | sp-article-fr-20.jpg | 2007-02-14 | visuel | Même sujet (moyeu et brides en croisillons), état antérieur : une seule moitié, sans légendes, axe plein au lieu de la poutre et de la cage d'écureuil ; original annoncé 922×688. Dimensions : 152×129 ; candidat 640×485. |
| t8834348-01.jpg | 2006-06-30 | sp-article-fr-20.jpg | 2007-02-14 | visuel | Même sujet, état antérieur : une moitié du moyeu, avec anneaux d'amarrage, câblerie et anneaux industriels légendés ; ni poussée « 8 Mt » ni médaillon du palier central ; original annoncé 1119×828. Dimensions : 152×128 ; candidat 640×485. |
| t8723385-01.jpg | 2006-06-19 | sp-article-fr-21.jpg | 2007-02-14 | visuel | Même angle entre paroi radiale et plancher, au trait et sans légendes ; le candidat ajoute plateformes, océan, caissons gazeux et texte ; original annoncé 918×592. Dimensions : 152×114 ; candidat 568×431. |
| cs-219908-01.gif | 2010-10-27 | fs-3866638-01.png | 2012-01-13 | visuel | Même dessin en français, avec le Soleil, la durée (57 ans), l'accélération et les masses de l'atmosphère, de l'océan et des parois ; proportions générales reprises. Dimensions : 800×578 ; candidat 800×464. |
| t27805536 : 20110917204350!Arche_ecosystemes.png | 2011-09-17 | t27432118-01.png | 2011-08-13 | contexte | L'image du fil est la « v1 », remplacée le 2011-09-17. Le fichier montre les trois vélums de la « v2 ». Son adresse était celle du fichier courant du wiki : il a été enregistré après la mise à jour, et ne montre pas ce que voyaient les lecteurs le 2011-08-13. Dimensions : fichier absent ; candidat 1222×469. |
| t27805536 : 20110917204350!Arche_ecosystemes.png | 2011-09-17 | fs-3739425-01.png | 2011-10-12 | contexte | L'image du fil est la « v1 », le candidat la « v2 » : cloisonnement à trois vélums. Dimensions : fichier absent ; candidat 800×307. |
| t25506689 : 200px-Arche_ecosystemes.png | 2011-02-12 | fs-3739425-01.png | 2011-10-12 | contexte | Message du 2011-02-12, antérieur à la mise à jour du 2011-09-17 : les lecteurs voyaient la version d'avant le cloisonnement. Dimensions : fichier absent ; candidat 800×307. |
| t25506689 : 200px-Arche_ecosystemes.png | 2011-02-12 | t27432118-01.png | 2011-08-13 | contexte | Message du 2011-02-12, antérieur à la mise à jour du 2011-09-17 : les lecteurs voyaient la version d'avant le cloisonnement. Dimensions : fichier absent ; candidat 1222×469. |
| t16547748-01.png | 2008-10-25 | t27432118-01.png | 2011-08-13 | visuel | 2008 : un vélum chaud et la tente froide, prairies tempérées et fleuve étendus à l'est. 2011 : trois vélums sur reliefs à 0°, 120°E et 120°W, biomes redistribués autour. Dimensions : 1217×458 ; candidat 1222×469. |
| t58487733-03.png | 2020-01-07 | t27432118-01.png | 2011-08-13 | visuel | Même carte à trois vélums ; celle de 2020 a des légendes anglaises simplifiées, sans noms de biomes, et deux îlots au lieu de trois dans l'océan chaud. Dimensions : 2040×844 ; candidat 1222×469. |
| fs-3737252-04.png | 2011-10-11 | t58487733-01.png | 2020-01-07 | visuel | Même schéma repris en 2020 : légendes agrandies et en partie anglaises, voile et reliefs nommés, flèche tempéré-froid recolorée. Dimensions : 800×465 ; candidat 1475×879. |
| fs-3737252-04.png | 2011-10-11 | t53444368-01.jpg | 2018-06-02 | visuel | Même schéma repris en diapositive en 2018, vélums numérotés de 1 à 3. Dimensions : 800×465 ; candidat 1434×1077. |
| t30748051 : 800px-Arche_moyeu.png | 2012-06-26 | sp-article-fr-20.jpg | 2007-02-14 | contexte | Version de 2007 : même dessin avec un paragraphe d'explication sous le schéma, donc un format plus haut, que la vignette du wiki de 2012 exclut (120×77 et non 120×91). Dimensions : fichier absent ; candidat 640×485. |
| fs-3934122-02.png | 2012-03-01 | sp-article-fr-20.jpg | 2007-02-14 | visuel | Même dessin et mêmes légendes ; 2007 ajoute sous le schéma le paragraphe « La poussée de la corolle est transmise… », supprimé dans le fichier du wiki. Dimensions : 1187×765 ; candidat 640×485. |
| fs-3737252-01.png | 2011-10-11 | fs-4597112-01.png | 2013-09-09 | visuel | 2013 : un seul mât, longueur hors tout 18 000 m au lieu de 24 000 m, un volume carburant Mc de 78 km³ au lieu de M1 et M2 (47 et 35 km³), moyeu b = 1400 m au lieu de 1000 m, r = 3650 m au lieu de 4550 m. Dimensions : 800×539 ; candidat 757×691. |
| fs-3737252-01.png | 2011-10-11 | t42071033-02.png | 2015-05-26 | visuel | 2015 : longueur hors tout 18 000 m au lieu de 24 000 m, bouclier carburant unique de 450 km³ au lieu de M1 et M2, longueur du moyeu 3800 m indiquée. Dimensions : 800×539 ; candidat 1015×671. |
| t42071033-02.png | 2015-05-26 | fs-4597112-01.png | 2013-09-09 | visuel | Même configuration à 18 000 m ; 2013 : carburant 78 km³, b = 1400 m, r = 3650 m ; 2015 : bouclier de 450 km³, b = 1000 m, r = 4550 m. Dimensions : 1015×671 ; candidat 757×691. |
| t8790495-01.jpg | 2006-06-26 | fs-3927662-02.png | 2012-02-25 | visuel | Même schéma redessiné : 2006, trajectoire en trait fin et titre « trajectoire », original annoncé 320×217 ; 2012, trajectoire en pointillé épais et titre « Changements de trajectoire ». Dimensions : 152×119 ; candidat 961×644. |
| fs-4477172-01.jpg | 2013-04-25 | fs-3866638-01.png | 2012-01-13 | visuel | Le candidat est le premier des trois schémas que la planche de 2013 empile (accélération, vol libre, freinage), en plus petit et sans changement visible. Dimensions : 590×1024 ; candidat 800×464. |
| t34120938 : 90f910acddee7ed14bf80a0fd90853d6e6086479.png | 2013-04-26 | fs-3866638-01.png | 2012-01-13 | contexte | Original imprimé au recto d'un tee-shirt, « configuration d'accélération » ; la photo t34120822-03 montre le même dessin sans légendes, sous le titre « Arche interstellaire ». Dimensions : fichier absent ; candidat 800×464. |
| t50363041-01.png | 2017-07-17 | fs-3737252-03.png | 2011-10-11 | visuel | 2017 : paroi faite des seules fibres périmétriques, sans les deux couches transversales de 2011, plateforme sans arcs internes ni tuyau. Dimensions : 595×768 ; candidat 388×600. |
| t18855478 : bordhaxagonepetit.png | 2009-06-16 | fs-3737252-03.png | 2011-10-11 | contexte | Même bord d'hexagone, intégré à une coupe qui descend jusqu'à la paroi ; le wiki garde les deux fichiers séparément. Dimensions : fichier absent ; candidat 388×600. |
| t49828372-01.png | 2017-05-22 | t56998013-01.png | 2019-07-06 | visuel | Traduction française de la même diapositive, mêmes valeurs. Dimensions : 818×612 ; candidat 703×512. |
| t49841072-01.png | 2017-05-24 | fs-5731417-01.jpg | 2016-11-11 | visuel | Même schéma coté ; la version de 2016 s'intitule « Dimensions » et porte en plus un médaillon : océan ~25 m, paroi de fibres végétales ~50 m. Dimensions : 817×586 ; candidat 840×612. |
| t49841072-01.png | 2017-05-24 | t55774363-01.png | 2019-02-12 | visuel | Traduction française, mêmes cotes. Dimensions : 817×586 ; candidat 1444×1075. |
| t53444368-01.jpg | 2018-06-02 | fs-5744623-01.png | 2016-11-24 | visuel | Même diapositive ; version de 2018 : titres et légendes en français, sans la seconde mention du relief ; schéma identique. Dimensions : 1434×1077 ; candidat 960×720. |
| t53444368-02.jpg | 2018-06-02 | fs-5744623-02.png | 2016-11-24 | visuel | Même diapositive ; version de 2018 : « Carte des biômes », climats en français ; carte identique. Dimensions : 1437×1077 ; candidat 960×720. |
| t53444368-03.jpg | 2018-06-02 | fs-5744623-03.png | 2016-11-24 | visuel | Même diapositive ; version de 2018 : titre français ; carte et légendes identiques. Dimensions : 1432×1076 ; candidat 960×720. |
| t53444368-04.jpg | 2018-06-02 | fs-5744623-04.png | 2016-11-24 | visuel | Même diapositive ; version de 2018 : titre français ; carte et légendes identiques. Dimensions : 1433×1073 ; candidat 960×720. |
| t53444368-05.jpg | 2018-06-02 | fs-5744623-05.png | 2016-11-24 | visuel | Même diapositive ; version de 2018 : titre français, « Compartiments tempéré et froid » ; carte et légendes identiques. Dimensions : 1432×1077 ; candidat 960×720. |
| t47926169-01.png | 2016-12-03 | fs-5459997-01.png | 2016-01-09 | visuel | Janvier 2016 : croissance en ~1 siècle, débit ~100 t/s. Fin 2016 : ~3 siècles, 40 t/s, bouclier de glace et masse finale de 400 Gt ajoutés. Dimensions : 960×720 ; candidat 960×720. |
| t47926169-01.png | 2016-12-03 | t56999334-01.png | 2019-07-06 | visuel | 2019 : astéroïde 911 Agamemnon (rayon ~65 km, 10^18 kg au lieu de ~15 km, 10^16 kg), orbite ~50 km et 6,6 h au lieu de ~100 km et 10 jours, surface rayonnante ajoutée. Dimensions : 960×720 ; candidat 963×650. |
| t47926169-01.png | 2016-12-03 | t67018762-01.png | 2022-10-16 | visuel | 2022 : version française ; rayon ~65 km et 10^18 kg au lieu de ~15 km et 10^16 kg, orbite inchangée (~100 km, ~10 jours). Dimensions : 960×720 ; candidat 866×656. |
| t40956828-01.jpg | 2015-02-05 | fs-5744621-05.png | 2016-11-24 | visuel | Le candidat est une diapositive titrée « Overall view » qui reprend la même capture en plus petit, un peu rognée en bas ; aucune information de plus. Dimensions : 994×753 ; candidat 960×720. |
| t16839090-02.jpg | 2008-11-26 | fs-5744621-04.jpg | 2016-11-24 | visuel | Le candidat est une diapositive titrée qui reprend le même rendu en plus petit ; aucune information de plus. Dimensions : 960×540 ; candidat 959×719. |
| t8814303 : moyeu6lu.th.png | 2006-06-28 | t8834348-01.jpg | 2006-06-30 | contexte | Deux jours plus tard, l'auteur annonce une mise à jour : anneau industriel d'un seul tenant au lieu de segments. Dimensions : fichier absent ; candidat 152×128. |
| t7640805-01.png | 2006-02-11 | fs-415137 : archev035ez.png | 2005-11-23 | contexte | Version antérieure d'une semaine à « archev037fe » : l'auteur présente la suivante comme retravaillée, avec le carburant réparti des deux côtés au lieu d'un seul. Dimensions : 1014×960 ; candidat fichier absent. |
| cs-112268-01.png | 2008-11-13 | fs-3866638-01.png | 2012-01-13 | visuel | Même configuration de départ : 2008 au trait, avec la seule collerette grise et M1, M2 sans masses ; 2012 colorée, avec durée, accélération et masses, collerette nommée bouclier d'eau. Dimensions : 640×529 ; candidat 800×464. |
| fs-3737252-01.png | 2011-10-11 | sp-1246-01.png | 2008-06-01 | visuel | Plan de juin 2008 des seules masses M1 et M2, mêmes cotes (a1, a2, b1, b2, h1, h2, m1, m2) ; celui de 2011 ajoute corolle, bouclier d'eau, volumes, surfaces et longueur hors tout. Dimensions : 800×539 ; candidat 851×563. |
| sp-1248-01.png | 2008-06-03 | t9944471-01.png | 2006-11-14 | visuel | Le candidat de 2006 situe l'anneau solaire sur le plan en coupe ; la planche de 2008 le reprend en médaillon et ajoute les éléments émissifs hexagonaux, leur coupe et les cotes (1200 m, rayon 450 m). Dimensions : 800×640 ; candidat 800×632. |
| sp-989-01.jpg | 2007-09-17 | sp-article-fr-19.jpg | 2007-02-14 | visuel | La planche de septembre 2007 reprend le même plan en coupe, avec une nomenclature (plasma, poupe, moyeu, plancher, corolles, proue, mât), et y ajoute une vue 3D légendée. Dimensions : 800×1391 ; candidat 640×530. |

## Rapprochements incertains

Ni confirmés ni écartés.

| Image | Date | Candidat | Date | Contrôle | Note |
|---|---|---|---|---|---|
| t8814303 : moyeu6lu.th.png | 2006-06-28 | sp-article-fr-20.jpg | 2007-02-14 | contexte | Le message décrit un moyeu retravaillé, mât fixe aboutissant au palier central : c'est le sujet du candidat, mais la version publiée deux jours plus tard (t8834348) est encore différente. Sans doute un état antérieur. Dimensions : fichier absent ; candidat 640×485. |
| t27805536 : 20110917204350!Arche_ecosystemes.png | 2011-09-17 | t16547748-01.png | 2008-10-25 | contexte | Carte d'octobre 2008, avec un seul vélum chaud et la tente froide, soit l'état que l'auteur dit avoir quitté en septembre 2011. Rien ne prouve que la « v1 » du wiki soit ce fichier. Dimensions : fichier absent ; candidat 1217×458. |
| t25506689 : 200px-Arche_ecosystemes.png | 2011-02-12 | t16547748-01.png | 2008-10-25 | contexte | Carte d'octobre 2008 à un seul vélum : même époque de conception que l'image perdue, sans preuve que ce soit le même fichier. Dimensions : fichier absent ; candidat 1217×458. |
| t8790495 : axearche1bh.th.png | 2006-06-26 | fs-3927662-01.png | 2012-02-25 | contexte | Le candidat « Géométrie de la poussée » montre l'angle de poussée autour du centre de masse, sujet du message, et accompagne en 2012 le schéma de trajectoire comme en 2006. Sans doute une version redessinée. Dimensions : fichier absent ; candidat 904×520. |
| t34120938 : 0b10ecd4ccdfe53286e2ec93877e10cb56250f96.png | 2013-04-26 | fs-3866638-03.png | 2012-01-13 | contexte | Original imprimé au verso, « configuration de freinage » : sans doute le même dessin sans légendes, mais aucune image ne le montre. Dimensions : fichier absent ; candidat 800×462. |
| t30748608 : 781b388896c96779b1e585a3f0d9f528ef8a2270.png | 2012-06-26 | fs-3866638-03.png | 2012-01-13 | contexte | Le message répond que ce sont les mêmes moteurs, déplacés vers l'avant : le schéma de freinage convient, sans preuve. Dimensions : fichier absent ; candidat 800×462. |
| t16747939 : e0f78c63db5728128811aeb1f7e67.png | 2008-11-16 | fs-3866638-04.png | 2012-01-13 | contexte | Le message de 2008 énumère les valeurs de cette planche (57 et 42 ans, 2,15 et 2,91 mm/s², 4187 km/s, 5,2 t/s), avec une masse de départ de 36,4 Gt au lieu de 36,5. Sans doute les mêmes courbes, la mise en page de 2012 est postérieure. Dimensions : fichier absent ; candidat 800×588. |
| t18855478 : bordhaxagonepetit.png | 2009-06-16 | t58510205-01.png | 2020-01-09 | contexte | Le candidat de 2020 est la coupe légendée du bord des hexagones que décrit le message (double anneau ovoïde, sol de 3 m, océan de 25 m) ; la vignette de Bordhaxagone.png sur le wiki, 200×158, n'a pas tout à fait les mêmes proportions. Dimensions : fichier absent ; candidat 1432×1097. |
| t7721261 : torons8vv.th.png | 2006-02-21 | t10015432-01.png | 2006-11-23 | contexte | Torons et bonhomme bleu présents, mais le message annonce l'architecture des parois sous l'océan et le candidat ne montre que trois torons ; publié neuf mois plus tard, comme rappel de l'état de départ. Dimensions : fichier absent ; candidat 800×385. |
| cs-219908-01.gif | 2010-10-27 | sn-arche-de-gilgamesh : Interstellar_ark.png | 2012-08-11 | contexte | Même nom, format différent ; la vignette du wiki de 2012 fait 400×294, le GIF de 2010 donnerait 400×289 : recadrage ou autre version. Dimensions : 800×578 ; candidat fichier absent. |
| sp-1305-02.gif | 2009-07-01 | sp-ce748 : 12lys.html | 2007-03-10 | contexte | Même nom, mais sur un autre site, et l'adresse est celle d'une page : sans doute une carte voisine des étoiles à moins de 12,5 années-lumière. Dimensions : 640×480 ; candidat fichier absent. |
| t20139214 : b4042da5778531cc148591ff41b192ab2727b7c1.gif | 2009-10-09 | fs-995624-01.gif | 2007-02-27 | contexte | Message de 2009 : « Camp de base orbital », image GIF comme le candidat ; rien ne décrit le dessin, que l'auteur souhaite alors faire refaire. Dimensions : fichier absent ; candidat 604×598. |
| t14646181 : 653b5f88eae192d7aad63f6eebf37.png | 2008-04-19 | cs-112268-01.png | 2008-11-13 | contexte | Le message d'avril 2008 présente trois configurations avec M1, M2 et une corolle rouge (chaude) ou bleue (froide) ; l'image de rang 1 serait celle de départ et accélération, ordre supposé. Le candidat ajoute la collerette, introduite en novembre 2008 : au mieux une version postérieure. Dimensions : fichier absent ; candidat 640×529. |
| t14646181 : d038dc7bd4b18774e232ce82b5255.png | 2008-04-19 | fs-3866638-02.png | 2012-01-13 | contexte | Le message d'avril 2008 présente trois configurations avec M1, M2 et une corolle rouge (chaude) ou bleue (froide) ; l'image de rang 2 serait celle de vol libre, ordre supposé. Le candidat de 2012 porte le bouclier d'eau et des légendes postérieurs : au mieux une version redessinée. Dimensions : fichier absent ; candidat 800×463. |
| t14646181 : 9fccf2363ab27a37837106506e3de.png | 2008-04-19 | fs-3866638-03.png | 2012-01-13 | contexte | Le message d'avril 2008 présente trois configurations avec M1, M2 et une corolle rouge (chaude) ou bleue (froide) ; l'image de rang 3 serait celle de freinage, ordre supposé. Le candidat de 2012 porte le bouclier d'eau et des légendes postérieurs : au mieux une version redessinée. Dimensions : fichier absent ; candidat 800×462. |
| t7721261 : torons8vv.th.png | 2006-02-21 | sp-1247-01.png | 2008-06-02 | contexte | Couches de torons et bonhomme bleu pour l'échelle, comme le dit le message ; mais le candidat est publié en 2008, avec un vide entre deux parois que le message de 2006 ne mentionne pas. Dimensions : fichier absent ; candidat 707×542. |
| t33552735 : 79602392ju9.jpg | 2013-03-08 | sp-1173-02.jpg | 2008-03-22 | contexte | Même sujet, le mât à douze poutres creuses rotulées au milieu ; l'image perdue avait été publiée sur Futura deux jours avant le candidat (fs-1608811), sous un autre nom. Peut être une autre vue du même modèle. Dimensions : fichier absent ; candidat 846×494. |

## Paires de même nom restant à juger

Proposées par le script, sans valeur de preuve : à regarder, puis à noter dans `sources/rapprochements.jsonl`.

Aucune.

## Substitutions dans les lots d'analyse

Fichiers des lots de `sources/analyses/images/index.jsonl` pour lesquels l'inventaire a une meilleure version de la même image. « Déjà dans » : cette version est elle-même dans un lot, il suffit de ne pas décrire la moins bonne.

Aucune.

## Images à ajouter en nouveaux lots

### Images du fil retrouvées, absentes des lots

Aucune.

### Images des autres sources sans équivalent dans le fil

Les formules et les images de présentation des vidéos ne sont pas listées.

Aucune.

## Images de remplacement enregistrées à tort

Fichiers donnés pour acquis par un manifeste, mais qui montrent l'annonce d'un hébergeur au lieu de l'image.

Aucune.
