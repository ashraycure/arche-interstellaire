# Modèles du simulateur

Un modèle répond à une question (« et si l'arche tournait plus vite ? ») en laissant le visiteur changer des entrées. Ce dossier en décrit 84, tirés des paramètres et des formules de `docs/arche/`. Il dit quoi calculer et comment ; l'affichage est l'affaire de l'application (étape 2.8).

Un fichier par modèle, nommé d'après son `id`. Le format de départ est celui de `docs/projet/briefs/2.2-calques-et-modeles.md`, section 3.2 ; ce qui le précise ou l'étend est ci-dessous.

## Comptes

| État | Modèles | Priorité 1 | Priorité 2 | Priorité 3 | Sens |
|---|---|---|---|---|---|
| `pret` | 72 | 28 | 32 | 12 | tout ce qu'il faut est dans la documentation |
| `partiel` | 6 | 0 | 1 | 5 | calculable, mais avec une donnée que les paramètres ne donnent pas ; `manque` dit laquelle |
| `a_modeliser` | 6 | 0 | 2 | 4 | le principe est connu, pas de quoi calculer |
| Total | 84 | 28 | 35 | 21 | |

295 entrées tirées des paramètres, 67 variables et 31 choix propres aux modèles, 392 sorties. Confiance des sorties : 53 `source`, 300 `deduit`, 39 `extrapole`.

## Lire un modèle

**Conventions de calcul**, à respecter par le code qui lira ces fichiers :

- **Unités.** Une expression se calcule en SI et son résultat est en SI ; `unite` dit dans quelle unité l'afficher et convertir la valeur de contrôle. Les champs `min`, `max`, `pas` et `defaut` sont dans l'unité déclarée, et convertis avant le calcul : un angle en radians, une année en secondes, un degré Celsius en kelvins. Une unité vide est un nombre pur, ou une grandeur dont le nom dit l'unité.
- **Unités ajoutées** à celles de `outils/documentation/valider_registres.py`, communes aux calques et au simulateur : `mm/s²`, `t/m`, `bit/s`, `mSv/an`, `neutrons/(m²·s)`. La pesanteur s'écrit `g0`, à afficher « g », parce que `g` y est le gramme. L'expression est alors en m/s², sans diviser par `g0`.
- **Valeur par défaut d'une entrée** : celle du paramètre.
- **Intervalles.** Un paramètre qui a une `valeur_max` vaut le milieu de l'intervalle, comme dans le validateur.
- **`{identifiant}`** vaut la valeur choisie par le visiteur si c'est une entrée, sinon celle de la documentation.
- **Noms nus** : variables, intermédiaires et sorties du même modèle, ou constantes (`pi g0 c sigma G an`). Une expression peut citer une sortie écrite plus bas : l'ordre du fichier est celui de l'affichage, l'ordre de calcul se déduit des dépendances, sans cycle. Une variable l'emporte sur une constante ; aucun nom ne se recouvre aujourd'hui.
- **Fonctions** : celles du brief, dont `min`, `max` et `abs`. `log` est le logarithme naturel.
- **Ordre d'application** : valeurs par défaut, puis options des `choix`, puis réglages du visiteur.
- **Contrôles.** Tolérance relative, absolue si la valeur attendue est nulle.

**Champs ajoutés au brief** :

| Champ | Sens |
|---|---|
| `variables` | grandeurs réglables qui ne sont pas des paramètres : année, taille du caillou, hauteur de chute. `defaut` est un nombre ou un `"{identifiant}"`. `origine` : `choix` (liberté du visiteur, sans effet sur la confiance), `source` (hypothèse de l'auteur), `deduit` ou `extrapole` |
| `choix[].defaut` | l'option active à l'ouverture |
| `choix[].options[].parametres` et `.variables` | valeurs imposées par l'option : un nombre dans l'unité du paramètre (ou de la variable), ou un `"{identifiant}"` |
| `sorties[].confiance` | confiance de cette sortie. Celle du modèle est la plus faible de ses sorties |
| `controle.origine` | `parametre` (valeur du paramètre nommé), `documentation` (valeur écrite ailleurs, `lieu` dit où) ou `calcul` (pas de référence connue : valeur calculée par le projet, qui sert seulement à repérer une régression) |
| `controles` | contrôles supplémentaires avec d'autres réglages : `choix`, `entrees`, `variables`, et les valeurs `attendu` |
| `calcul` | algorithme, quand une expression ne suffit pas. Les sorties concernées ont une `expression` vide |
| `references` | paramètres gardés à leur valeur de documentation bien qu'ils dépendent d'une entrée : soit comme étalon, soit parce que le modèle néglige leur variation |
| `comparaison` | `true` : le modèle emploie une variante abandonnée par l'auteur, à présenter comme telle |

**Paramètres périmés.** Un paramètre déduit ne suit pas les entrées : `corps.vitesse_angulaire` garde sa valeur quand le visiteur change `corps.rayon`. Les expressions recalculent donc tout ce qui dépend d'une entrée. Les seules exceptions sont dans `references`. Tout ajout doit respecter cette règle, que la validation devrait contrôler.

**Confiance.** Comme pour les calques : la plus faible des données dont la valeur dépend, abaissée à `deduit` ou `extrapole` quand le calcul ou l'hypothèse sont du projet. Un paramètre cité seulement pour contrôle ou pour contexte ne l'abaisse pas. Une sortie sans valeur correspondante dans les paramètres est donc au mieux `deduit`, comme celle dont le recalcul s'écarte de plus de 5 % du chiffre de l'auteur.

**Mots anglais** : ceux du glossaire de `../elements/LISEZMOI.md`, communs à toute l'application.

**Destination.** Les options `epsilon_eridani` et `proxima` portent les mêmes identifiants que le champ `voyage` des calques. Le simulateur n'emploie pas le champ `table` des calques.

## Choix faits

- **Deux destinations.** Quand un modèle dépend du voyage, Epsilon Eridani et Proxima sont deux options ; Epsilon Eridani, le profil de l'auteur, est celle par défaut.
- **Le voyage se calcule d'un bloc.** `voyage` et `en_route` repartent des rapports de l'auteur (r, vitesses du jet) et retrouvent ses durées à 3 % près, puis celles du recalcul vers Proxima, avec et sans vol libre. Une durée de vol libre négative veut dire « voyage impossible à cette vitesse » : à afficher ainsi.
- **Les résultats impossibles se montrent.** Les plages vont jusqu'à la rupture : mât qui plie, paroi qui cède, hexagones qui raclent le fond. Une épaisseur infinie ou négative, dans `une_arche_plus_petite`, signifie que la paroi ne se porte plus. `limites` dit ce que veut dire un résultat négatif ou de plus de 100 %. Les plages évitent en revanche les réglages contradictoires, comme un tube plus large dedans que dehors.
- **Valeur de l'auteur et formule.** Quand elles divergent, le contrôle garde la valeur de l'auteur avec une tolérance élargie, et `note` écrit l'écart.
- **Valeurs recopiées.** Les données de `ciel.etoiles`, une table, sont recopiées dans `eclat_des_etoiles`. `evacuation_chaleur.capacite_calorifique` est en joules, pour un échauffement d'un kelvin : une énergie divisée par elle est un nombre de kelvins.
- **Données extérieures** (masse d'une atmosphère, puissance du Soleil, chaleur d'évaporation, rendement du blé…) : écrites dans l'expression ou en variable, et signalées dans `note`.

## Vérification

Par programme, hors dépôt : lecture de chaque fichier par `yaml.safe_load` ; existence de chaque paramètre, calque et section de document cités ; valeur par défaut dans sa plage ; absence de paramètre périmé ; aucune entrée sans effet, sauf dans les modèles `a_modeliser` ; calcul sans erreur aux bornes de chaque plage. Les 386 contrôles des sorties (208 contre un paramètre, 51 contre un autre chiffre de la documentation, 127 de non-régression) et les 213 contrôles supplémentaires passent.

Un balayage met aussi chaque réglage, puis chaque couple de réglages, à ses bornes. Une valeur négative, au-delà de 100 % ou au-delà de la vitesse de la lumière n'apparaît plus que si elle a un sens, que `limites` donne quand il n'est pas évident.

Les deux modèles à algorithme ont été programmés à part. `usure_de_la_glace` retrouve les deux tables `courbe_usure` à 6 m près, après correction d'une ligne de celle de Proxima (ci-dessous). `chute_depuis_le_moyeu` donne 225 s et 33,7 m/s, contre 250 s et 35 m/s chez l'auteur. `en_route` retrouve les tables `trajet.courbe` et `proxima.courbe` à 31 km/s, 0,05 année-lumière et 1,8 Gt près au plus.

## Écarts relevés

Trouvés en recalculant, puis vérifiés et portés à la documentation.

| Sujet | Valeur écrite | Recalcul | Où |
|---|---|---|---|
| Perte d'eau sur le voyage (`pertes_d_eau`) | pas plus de « quelques pour cent » ; seuil dangereux à 10 % | 1 % par siècle fait 16 % en 1720 ans ; le seuil est atteint vers l'an 1050 | carburant-c15, carburant-q06 |
| Radar de proue (`radar_de_proue`) | gain 1e18, 3 millions de km pour 1 cm² | la formule donne 4e17, donc 1,7 million de km | protection-c11 |
| Centrales en service (`centrales_de_bord`) | trois suffisent | 3,4 pour les 127 GW du compte détaillé de l'éclairage ; trois pour les 100 GW ronds | energie-c13 |
| Eau des canaux des torons (`compte_des_torons`) | 1,9 Gt | 1,5 Gt pour les canaux centraux seuls | carburant-q07 |
| Antimatière vers Epsilon Eridani à 1 g (`fusee_a_1g`) | 151 kg par kilogramme | 159 avec la durée écrite, 4,92 ans | variantes-c15 |
| Chute depuis le Moyeu (`chute_depuis_le_moyeu`) | 250 s, et une minute pour les 100 premiers mètres | 225 s et 18 s en partant de 450 m de l'axe, hypothèse du projet | geometrie-l07 |
| Table `bouclier_carburant.proxima_courbe_usure`, an 133 | creux encore plein sur 3100 m pour 139,3 Gt | 2630 m avec la loi | table du projet, corrigée |

Un résultat du modèle `voyage`, à ne pas attribuer à l'auteur : vers Epsilon Eridani, à puissance égale, viser 2760 km/s au lieu de 3000 ferait arriver un peu plus tôt (1712 ans au lieu de 1720) avec 15 % d'énergie en moins.

Les écarts déjà dans `docs/arche/registres/` sont rappelés dans la `note` du modèle concerné.

## Écartés

| Candidat | Raison |
|---|---|
| Cotes de dessin : corolle, pétales, jupe et cône du bouclier d'eau, positions sur l'axe, cage d'écureuil, peignes, fonds, tente froide, reliefs, pavage des hexagones | géométrie, calculée par le générateur du modèle 3D |
| Produits simples : masse d'un voile, d'un module du Camp de base, de la chemise d'eau, volume d'une cabine, nombre d'éléments du fuseau, surface du Moyeu, stocks, effectifs des ateliers | une seule multiplication : leur place est dans la fiche |
| Volume du corps et surface des fonds selon le profil | la forme des fonds est un relevé, sans loi |
| Éclairement, pluie et température selon le lieu | calques ; `soleil_interieur` et `duree_du_jour` en donnent la moyenne |
| Flambage du corps entier, épaisseur de coquille de 2006 | calculs que leurs propres données ne redonnent pas (geometrie-c11) |
| Cerclage du mât (36 câbles, 4 m²) | fait pour la poussée de 2008, sans reprise pour l'arche actuelle |
| Précession utile aux marées, vibrations, fluage, rayonnement radio du jet, éclat de l'arche vue de loin | évoqués sans aucun chiffre |
| Bascule de la corolle | une durée (« quelques mois ») et un effectif, aucun calcul : c'est une animation |
| Canon électromagnétique, lasers, retournement temporel | aucune énergie ni vitesse chiffrée |
| Critères d'une planète habitable, jour de Proxima b | des seuils et une valeur : fiches |
| Lancement des microsondes | une vitesse, aucune accélération retenue (liaisons-c08) |
| États anciens : corolles de carburant M1 et M2, matelas de plasma, miroir, sinus thermohalins, mineuses, retour de la glace vers la Terre, eau de mer filtrée, anneau de croissance, modèle logistique de 2014 | abandonnés par l'auteur, sans intérêt de comparaison |
| Variantes : voilier sans moteur, miroir magnétique, statoréacteur, petits vaisseaux de 2006 à 2010, antimatière à c/10, habitacle immergé, comète, canot de 2010, « vache à deutérium » | `avec_une_voile`, `fusee_a_1g` et `plus_leger_plus_vite` suffisent à la comparaison |
| Profil vers Proxima selon l'auteur | une règle de trois dont les distances ne vont pas avec les vitesses (mission-c04) ; ses chiffres sont rappelés dans la note de `voyage` |
| Gouvernement, société, apprentissage | hors périmètre |

## Tous les modèles

| Modèle | Nom | Domaine | État | Priorité | Confiance | Entrées | Sorties |
|---|---|---|---|---|---|---|---|
| `air_et_altitude` | L'air, du sol au Moyeu | climat | pret | 2 | deduit | 5 | 5 |
| `arches_par_petit_corps` | Une comète, combien d'arches ? | arrivee | pret | 3 | extrapole | 4 | 2 |
| `avec_une_voile` | Et avec une voile ? | variantes | pret | 2 | deduit | 6 | 7 |
| `bilan_de_masse` | Ce que pèse l'arche | carburant | pret | 2 | deduit | 5 | 7 |
| `bilan_thermique` | Se débarrasser de la chaleur | energie | pret | 1 | deduit | 6 | 5 |
| `bouclier_contre_les_neutrons` | Le bouclier d'eau borée | protection | partiel | 3 | deduit | 4 | 4 |
| `breche_dans_la_coque` | Un trou dans la coque | protection | pret | 1 | deduit | 5 | 8 |
| `bulle_d_etoiles` | Une nation d'étoiles | arrivee | pret | 2 | deduit | 4 | 6 |
| `camp_de_base` | Un petit monde qui tourne | construction | pret | 2 | deduit | 2 | 7 |
| `carburant_du_freinage` | Fabriquer le carburant du freinage | carburant | pret | 3 | deduit | 4 | 4 |
| `centrales_de_bord` | Les centrales de bord | energie | pret | 2 | deduit | 6 | 8 |
| `centre_de_masse` | Où est le centre de masse ? | geometrie | pret | 2 | deduit | 5 | 2 |
| `choc` | Un caillou sur la route | protection | pret | 1 | extrapole | 7 | 7 |
| `chute_depuis_le_moyeu` | Sauter du Moyeu | geometrie | pret | 1 | deduit | 8 | 4 |
| `circuit_de_refroidissement` | L'eau qui porte la chaleur | energie | pret | 2 | deduit | 6 | 5 |
| `climat_des_compartiments` | Régler le climat | climat | a_modeliser | 2 | deduit | 3 | 1 |
| `compte_des_torons` | Combien de torons ? | paroi | pret | 3 | deduit | 6 | 5 |
| `cone_d_ombre` | Rester à l'ombre des moteurs | propulsion | pret | 2 | deduit | 5 | 5 |
| `courants_d_air` | L'air peut-il emporter la chaleur ? | climat | partiel | 3 | extrapole | 3 | 2 |
| `croissance_du_corps` | Faire pousser une arche | construction | pret | 1 | extrapole | 5 | 8 |
| `cycles_de_la_matiere` | Ne rien perdre | vie | a_modeliser | 3 | deduit | 2 | 1 |
| `deformation_de_la_coque` | La coque s'étire | paroi | a_modeliser | 3 | deduit | 2 | 1 |
| `dose_de_rayonnement` | La dose reçue | protection | a_modeliser | 2 | deduit | 3 | 1 |
| `duree_du_jour` | Jours, nuits et saisons | climat | pret | 2 | extrapole | 5 | 4 |
| `eclat_des_etoiles` | Le Soleil devient une étoile | mission | pret | 1 | deduit | 5 | 5 |
| `ecran_contre_le_rayonnement` | À l'abri des rayons cosmiques | protection | pret | 1 | deduit | 6 | 5 |
| `en_route` | Où en est l'arche ? | mission | pret | 1 | deduit | 9 | 10 |
| `energie_du_voyage_et_de_la_vie` | Voyager ou vivre | energie | pret | 2 | deduit | 6 | 8 |
| `essaim_allege` | Abandonner des arches pour freiner les autres | liaisons | partiel | 3 | deduit | 3 | 3 |
| `essaimage` | Une arche en fait d'autres | arrivee | pret | 1 | deduit | 4 | 6 |
| `evacuer_l_arche` | Évacuer l'arche | liaisons | pret | 2 | deduit | 4 | 3 |
| `flottaison_des_plates_formes` | Ce que peut porter un hexagone | sol | pret | 2 | deduit | 5 | 6 |
| `frequence_des_chocs` | À quelle fréquence est-on touché ? | protection | partiel | 2 | deduit | 4 | 3 |
| `fusee_a_1g` | Et avec une fusée presque aussi rapide que la lumière ? | variantes | pret | 2 | deduit | 3 | 4 |
| `generations_du_voyage` | Combien de vies pour un voyage ? | vie | pret | 1 | deduit | 5 | 3 |
| `gyroscope` | Pousser une arche qui tourne | geometrie | pret | 2 | deduit | 6 | 4 |
| `haubans` | Les haubans de la corolle | propulsion | pret | 2 | deduit | 6 | 4 |
| `isolation_de_la_paroi` | Une paroi trop isolante | paroi | partiel | 3 | extrapole | 3 | 1 |
| `jet_et_poussee` | Vitesse du jet et poussée | propulsion | pret | 1 | deduit | 5 | 7 |
| `lancer_et_coriolis` | Lancer un ballon dans l'arche | geometrie | pret | 1 | deduit | 5 | 4 |
| `lentille_du_soleil` | Le Soleil comme loupe | liaisons | pret | 3 | deduit | 2 | 4 |
| `liaison_laser` | Parler à la Terre | liaisons | pret | 1 | deduit | 9 | 7 |
| `lumiere_pour_grandir` | Nourrir la coque de lumière | construction | pret | 2 | deduit | 6 | 4 |
| `manoeuvre_d_evitement` | Éviter un obstacle | protection | pret | 1 | deduit | 7 | 6 |
| `marees_artificielles` | Fabriquer des marées | sol | a_modeliser | 3 | deduit | 2 | 1 |
| `memoire_de_l_arche` | Une bibliothèque dans la coque | vie | pret | 3 | deduit | 4 | 4 |
| `mise_en_orbite` | S'arrêter près de l'étoile | arrivee | pret | 2 | extrapole | 5 | 6 |
| `monter_la_matiere` | Une conduite vers le ciel | construction | pret | 2 | deduit | 4 | 5 |
| `navette_vers_l_orbite` | Redécoller d'une planète | liaisons | pret | 3 | deduit | 3 | 3 |
| `orbite_du_chantier` | Suspendue à un astéroïde | construction | pret | 3 | deduit | 3 | 6 |
| `oxygene_d_une_planete` | Rendre l'air respirable | arrivee | partiel | 3 | deduit | 7 | 2 |
| `palier_magnetique` | Pousser sans toucher | propulsion | pret | 2 | deduit | 3 | 5 |
| `panne_de_refroidissement` | Si le refroidissement tombe en panne | energie | pret | 1 | deduit | 3 | 3 |
| `pente_de_l_ocean` | L'océan penche | sol | pret | 1 | deduit | 6 | 5 |
| `pertes_d_eau` | L'arche se dessèche | mission | pret | 1 | deduit | 6 | 4 |
| `pesanteur_propre` | Tourner autour de l'arche | geometrie | pret | 3 | deduit | 3 | 4 |
| `peupler_l_arche` | De 5 000 à 50 000 habitants | vie | pret | 2 | deduit | 5 | 4 |
| `place_par_habitant` | De la place pour chacun | vie | pret | 2 | deduit | 4 | 5 |
| `pluie_et_fleuve` | La pluie et le fleuve | climat | pret | 3 | deduit | 3 | 5 |
| `plus_leger_plus_vite` | Plus léger, plus vite | variantes | pret | 2 | deduit | 5 | 5 |
| `pousse_d_une_fibre` | Comment pousse une fibre | construction | a_modeliser | 3 | deduit | 6 | 1 |
| `radar_de_proue` | Voir venir | protection | pret | 2 | deduit | 6 | 3 |
| `rayonnement_des_trois_zones` | Chaud, tiède, froid | energie | pret | 2 | deduit | 2 | 2 |
| `reglage_du_jet` | Le meilleur réglage du jet | mission | pret | 2 | deduit | 3 | 5 |
| `relativite` | Ce que la vitesse change au temps | mission | pret | 2 | deduit | 1 | 4 |
| `reunir_le_deuterium` | Trouver le combustible | carburant | pret | 1 | deduit | 5 | 6 |
| `rotation_et_pesanteur` | Rotation et pesanteur | geometrie | pret | 1 | deduit | 4 | 7 |
| `rotor_contrarotatif` | Annuler l'effet de toupie | geometrie | pret | 3 | deduit | 4 | 4 |
| `rythme_des_tirs` | Le rythme des explosions | propulsion | pret | 1 | deduit | 3 | 6 |
| `se_deplacer` | Traverser le monde | vie | pret | 2 | deduit | 5 | 5 |
| `se_nourrir` | Nourrir tout le monde | vie | pret | 1 | extrapole | 7 | 6 |
| `soleil_interieur` | Éclairer le monde intérieur | climat | pret | 1 | deduit | 5 | 7 |
| `soleil_vu_du_sol` | Le soleil intérieur vu d'en bas | climat | pret | 2 | deduit | 3 | 3 |
| `sondes_de_reconnaissance` | Envoyer des éclaireurs | liaisons | pret | 2 | deduit | 4 | 3 |
| `taille_de_l_essaim` | Partir à plusieurs | liaisons | pret | 3 | deduit | 4 | 2 |
| `temperature_de_la_corolle` | La chaleur de la corolle | propulsion | pret | 2 | deduit | 3 | 3 |
| `tenue_de_la_paroi` | Résistance de la paroi | paroi | pret | 1 | deduit | 7 | 6 |
| `tenue_des_fonds` | Torons pendus dans les fonds | paroi | pret | 2 | deduit | 5 | 4 |
| `tenue_du_mat` | Le mât tient-il ? | propulsion | pret | 1 | deduit | 9 | 6 |
| `travail_commun` | Faire tourner l'arche | vie | pret | 3 | deduit | 4 | 3 |
| `une_arche_plus_petite` | Changer la taille de l'arche | geometrie | pret | 1 | extrapole | 4 | 7 |
| `usure_de_la_glace` | La montagne de glace s'use | carburant | pret | 1 | extrapole | 5 | 3 |
| `vitesse_et_duree` | Ce que coûte la vitesse | mission | pret | 1 | deduit | 6 | 4 |
| `voyage` | Le voyage, phase par phase | mission | pret | 1 | deduit | 8 | 19 |

La colonne « Entrées » compte aussi les variables et les choix.

## Ce qui manque

- `bouclier_contre_les_neutrons` (partiel) : l'épaisseur qui arrête les neutrons n'a pas de loi de calcul, et ni la réserve de bore ni sa recharge ne sont décrites (protection-c02, question protection-q01).
- `climat_des_compartiments` (a_modeliser) : la part d'infrarouge que les voiles réfléchissent, leur isolation, et la chaleur prise par l'eau dans chaque compartiment.
- `courants_d_air` (partiel) : l'écart de température entre air montant et descendant, et toute vitesse de vent au sol calculée : l'auteur ne donne ni l'un ni l'autre ; 15 K est la valeur qui redonne ses 2 cm/s.
- `cycles_de_la_matiere` (a_modeliser) : la durée d'un cycle, c'est-à-dire le temps au bout duquel une matière repasse par le recyclage, et les quantités qui circulent.
- `deformation_de_la_coque` (a_modeliser) : la raideur des torons (module d'élasticité du bois vivant tendu) et celle des brides qui lient la cage à la paroi.
- `dose_de_rayonnement` (a_modeliser) : la dose hors blindage entre les étoiles et la loi d'atténuation ; l'auteur ne donne que le résultat (texte de rayonnement.dose).
- `essaim_allege` (partiel) : l'auteur ne définit pas la masse M de sa formule ; celle-ci est le bilan refait par le projet, avec 1/n à la place de N/n (mission-c18).
- `frequence_des_chocs` (partiel) : la quantité de poussières et de petits corps entre les étoiles et dans les nuages de comètes : sans elle, pas de probabilité de choc sur tout le voyage (lacune protection-l04).
- `isolation_de_la_paroi` (partiel) : la conductivité thermique de la paroi n'est pas donnée ; 0,3 W par mètre et par kelvin est un ordre de grandeur usuel pour un bois humide.
- `marees_artificielles` (a_modeliser) : la période et la longueur de l'onde, la part du volume de caisson qui change et le sens de circulation de l'air (lacune sol-l10).
- `oxygene_d_une_planete` (partiel) : aucune de ces grandeurs n'est un paramètre : elles viennent d'un calcul de 2007 cité dans le registre (arrivee-c05).
- `pousse_d_une_fibre` (a_modeliser) : le passage d'une étape à l'autre, la répartition de la matière entre elles, le nombre de fibres au départ et la façon dont elles se multiplient.
