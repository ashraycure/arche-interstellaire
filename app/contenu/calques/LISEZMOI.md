# Calques de données

Un calque colore le modèle 3D, ou y pose des marques, selon une grandeur documentée : pesanteur, lumière, tension, chaleur, blindage. Ce dossier en décrit 130, tirés des paramètres de `docs/arche/parametres/`. Il dit quoi montrer et comment le calculer ; l'affichage lui-même est l'affaire de l'application (étape 2.8).

Un fichier par domaine de paramètres, calques rangés par `id`. Le format de départ est celui de `docs/projet/briefs/2.2-calques-et-modeles.md`, section 3.1 ; ce qui le précise ou l'étend est ci-dessous. Le domaine `variantes` n'a pas de fichier : ses solutions sont abandonnées.

## Comptes

| État | Nombre | Sens |
|---|---|---|
| `pret` | 103 | tout ce qu'il faut est dans les paramètres ou les fichiers de données |
| `partiel` | 22 | montrable en partie ; `manque` dit quelle donnée fait défaut |
| `a_modeliser` | 5 | le principe est connu, pas de quoi calculer |

| Support | `sol` | `hexagones` | `volume_interieur` | `coque` | `paroi_coupe` | `piece` | `axe` | `espace` | `temps` |
|---|---|---|---|---|---|---|---|---|---|
| Calques | 15 | 16 | 13 | 9 | 7 | 31 | 3 | 21 | 15 |

Par priorité : 42 de priorité 1 (parlants pour tous), 57 de priorité 2, 31 de priorité 3 (spécialistes). Par confiance : 20 `source`, 80 `deduit`, 30 `extrapole`.

## Lire un calque

La valeur vient de l'un de ces champs, jamais de deux à la fois :

| Champ | Quand |
|---|---|
| `expression` | la grandeur varie de façon continue avec les `variables` |
| `valeurs` | une valeur par pièce, par nature de case ou par courbe ; chacune a sa propre `expression` |
| `moments` | une valeur par moment du voyage, par saison ou par destination ; chacune a sa propre `expression` |
| `categories` | des classes sans ordre de grandeur ; `donnee` dit où lire la classe |

Un calque `partiel` ou `a_modeliser` peut n'en avoir aucun : `donnee` et `manque` disent alors ce qui existe et ce qui fait défaut.

Conventions, à respecter par le code qui lira ces fichiers :

- **Unités.** Une expression se calcule en SI et son résultat est en SI ; `unite` dit dans quelle unité l'afficher et convertir la valeur de contrôle. Les bornes `de` et `a`, le champ `ou` d'un contrôle et les abscisses d'une table sont dans l'unité de la variable, et convertis avant le calcul : un angle en radians, une année en secondes, un degré Celsius en kelvins. Une borne écrite `"{identifiant}"` est un paramètre.
- **Unités ajoutées** à celles de `outils/documentation/valider_registres.py`, communes aux calques et au simulateur : `mm/s²`, `t/m`, `bit/s`, `mSv/an`, `neutrons/(m²·s)`. La pesanteur s'écrit `g0`, à afficher « g », parce que `g` y est le gramme. L'expression est alors en m/s², sans diviser par `g0`.
- **Intervalles.** Un paramètre qui a une `valeur_max` vaut le milieu de l'intervalle, comme dans le validateur.
- **`table`** : la valeur se lit dans la table du paramètre `parametre`, ou du `fichier`. `entree` est la variable cherchée dans la première colonne, `colonne` le numéro de la colonne lue (la première est 1), `champ` le champ lu quand la source est un fichier, `sortie` le nom que la valeur prend dans l'expression, `unite` son unité, `interpolation` `lineaire` ou `aucune`. Un moment ou une valeur peut remplacer `colonne` ou `table`.
- **`valeurs` sur les hexagones** : l'`id` de chaque valeur est une nature de case quand `donnee` le dit ; sinon il nomme un cas (moyenne, maximum).
- **`pieces`** : identifiants de `docs/arche/nomenclature.yaml`. **`epaisseur`** : épaisseur d'une couche, en mètres, empilée dans l'ordre de la liste. **`voyage`** : destination pour laquelle le moment vaut, `epsilon_eridani` ou `proxima`, comme les options du choix `destination` du simulateur ; absent, il vaut pour les deux.
- **`rendu: marques`** : le calque pose des traits ou des points au lieu de colorer une surface.
- **`echelle`** : `graduation: logarithmique` quand les valeurs couvrent plusieurs ordres de grandeur. Les bornes sont dans l'unité du calque.
- **`controle`** : la `valeur` attendue au point `ou`. Tolérance relative, absolue si la valeur attendue est nulle. `parametre` nomme la valeur de la documentation retrouvée. `somme` contrôle une pile de couches, `comptes` le nombre de cases de chaque classe. `autres_controles` en ajoute.
- **`confiance`** : la plus faible des données dont la valeur dépend, abaissée à `deduit` ou `extrapole` quand le calcul ou l'hypothèse sont du projet. Un paramètre cité seulement pour contrôle ou pour contexte ne l'abaisse pas.
- **Mots anglais** : ceux du glossaire de `../elements/LISEZMOI.md`, communs à toute l'application.
- **`note`** : pour les contributeurs, pas pour le visiteur. Elle signale les paramètres que l'auteur n'a donnés que comme des idées.

Repère : x sur l'axe, positif vers la proue, qui est au nord du sol ; longitude positive vers l'est ; z compté depuis le sol, r depuis l'axe.

## Choix faits

- **Les deux voyages.** Quand la grandeur dépend de la destination, Epsilon Eridani et Proxima sont deux `moments`, ou deux calques quand les étoiles diffèrent.
- **Lumière.** Le schéma climatique est montré à la lettre (décision de la documentation, climat-q05), même s'il laisse la forêt tempérée presque dans le noir. Le rendu adouci n'est pas un calque.
- **Température du corps.** 15 °C, la valeur de l'auteur, comme le demande la documentation. Les pièces de température inconnue restent grises.
- **Pièces sans valeur.** Aucune n'est inventée : elles manquent dans `valeurs` et restent en gris neutre.
- **Supports limites.** Les grandeurs qui courent le long des fonds sont sur `coque`. Les comparaisons entre pièces sont sur `piece`, même quand la valeur est un flux ou une force.
- **Deux calques ne sont pas des grandeurs physiques** : `origine_des_formes` et `confiance_de_la_carte`. Ils répondent à l'exigence de signaler ce que le projet a choisi.
- **Modèles ajoutés par le projet**, signalés dans `note` : chute sans air, arche réduite à un point pour son attraction, soleil assimilé à un cylindre mince, ajustement de la pénombre, baisse régulière de la température de l'eau des parois.

## Tous les calques


### `arrivee.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `vitesses_autour_de_l_etoile` | Vitesses autour d'Epsilon Eridani | espace | pret | 3 | deduit |

### `carburant.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `glace_le_long_de_l_axe` | Masse de glace le long de l'axe | axe | pret | 3 | deduit |
| `glace_restante` | Glace restante | temps | pret | 1 | extrapole |
| `masse_au_fil_du_voyage` | Masse de l'arche | temps | pret | 1 | deduit |
| `masse_des_pieces` | Masse des grandes pièces | piece | partiel | 1 | deduit |
| `part_d_eau` | Où est l'eau ? | piece | pret | 1 | deduit |

### `climat.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `altitude_equivalente` | À quelle altitude sur Terre ? | volume_interieur | pret | 2 | source |
| `boucles_d_air` | Boucles d'air | volume_interieur | partiel | 2 | deduit |
| `compartiments_climatiques` | Compartiments climatiques | sol | pret | 1 | deduit |
| `couvert_des_arbres` | Ombre des arbres | hexagones | pret | 3 | extrapole |
| `densite_de_l_air` | Densité de l'air | volume_interieur | pret | 3 | deduit |
| `eau_sur_les_voiles` | Eau qui traverse les voiles | piece | a_modeliser | 3 | source |
| `eclairement_du_sol` | Lumière reçue par le sol | sol | pret | 1 | extrapole |
| `eclairement_en_montant` | Lumière en montant vers le soleil | volume_interieur | pret | 3 | extrapole |
| `eclairement_nord_sud` | Lumière, du centre aux bords | sol | partiel | 3 | extrapole |
| `grands_animaux` | Grands animaux | hexagones | pret | 2 | extrapole |
| `hauteur_de_la_vegetation` | Hauteur de la végétation | hexagones | pret | 2 | extrapole |
| `humidite` | Humidité de l'air | hexagones | pret | 2 | extrapole |
| `journee` | La lumière au fil de la journée | temps | pret | 2 | extrapole |
| `lumiere_jour_et_nuit` | Où va la lumière, jour et nuit | piece | pret | 2 | deduit |
| `milieux_naturels` | Milieux naturels | hexagones | pret | 1 | deduit |
| `nuages` | Nuages et pluie | volume_interieur | partiel | 2 | deduit |
| `pluie` | Pluie par an | hexagones | pret | 1 | extrapole |
| `pluie_du_schema` | Pluie, selon le schéma climatique | sol | pret | 3 | deduit |
| `pression_de_l_air` | Pression de l'air | volume_interieur | pret | 1 | source |
| `soleil_visible` | Part du soleil visible | sol | pret | 2 | deduit |
| `taille_du_soleil` | Taille du soleil dans le ciel | volume_interieur | pret | 3 | deduit |
| `temperature_de_l_air` | Température de l'air | hexagones | pret | 1 | extrapole |
| `temperature_de_l_ocean` | Température de l'eau | hexagones | a_modeliser | 3 | source |
| `temperature_des_zones` | Température des grandes zones | sol | pret | 2 | deduit |
| `temperature_en_altitude` | Température en altitude | volume_interieur | pret | 2 | deduit |
| `vent` | Vent au sol | hexagones | pret | 2 | extrapole |
| `vent_allege_ou_alourdi` | Ce que la rotation fait au vent | hexagones | pret | 3 | extrapole |

### `construction.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `masse_en_croissance` | Masse de bois et de glace | temps | pret | 2 | extrapole |
| `ordre_de_construction` | Ordre de construction | piece | pret | 1 | extrapole |
| `origine_des_matieres` | D'où vient la matière | piece | pret | 2 | deduit |
| `pesanteur_asteroide` | Attraction de l'astéroïde | espace | pret | 3 | deduit |
| `pesanteur_camp_de_base` | Pesanteur au Camp de base | piece | pret | 3 | source |
| `pression_dans_la_conduite` | Pression dans la conduite spatiale | espace | partiel | 3 | deduit |
| `rotation_en_croissance` | Durée d'un tour, pendant la croissance | temps | pret | 2 | extrapole |
| `taille_en_croissance` | Taille de l'arche qui pousse | temps | pret | 1 | extrapole |

### `energie.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `chaleur_rayonnee` | Chaleur rayonnée | piece | pret | 1 | deduit |
| `couleur_du_rayonnement` | Couleur du rayonnement | piece | pret | 3 | deduit |
| `eau_de_refroidissement` | Refroidissement de l'eau des parois | coque | partiel | 2 | extrapole |
| `etat_des_centrales` | Centrales en service et en réserve | piece | pret | 2 | extrapole |
| `faces_qui_voient_le_ciel` | Faces tournées vers le ciel | coque | pret | 2 | deduit |
| `passerelles_radiantes` | Passerelles radiantes | coque | pret | 2 | extrapole |
| `puissances_a_bord` | Où passe l'énergie | piece | pret | 1 | source |
| `temperature_des_pieces` | Vue infrarouge | piece | partiel | 1 | deduit |
| `voyage_de_l_eau_des_parois` | Voyage de l'eau dans les parois | coque | partiel | 3 | deduit |

### `geometrie.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `centre_de_masse` | Centre de masse | axe | pret | 2 | deduit |
| `decalage_de_chute` | Décalage en tombant | volume_interieur | pret | 2 | deduit |
| `distance_du_regard` | À quelle distance est-ce ? | sol | pret | 1 | deduit |
| `origine_des_formes` | Ce qui vient de l'auteur | piece | pret | 2 | extrapole |
| `parties_tournantes` | Ce qui tourne, ce qui est fixe | piece | pret | 1 | source |
| `pesanteur_apparente` | Pesanteur apparente | volume_interieur | pret | 1 | source |
| `pesanteur_propre` | Attraction de l'arche | espace | pret | 3 | deduit |
| `vitesse_entrainement` | Vitesse due à la rotation | volume_interieur | pret | 2 | source |
| `vitesse_limite_chute` | Vitesse de chute libre | volume_interieur | pret | 2 | deduit |
| `vitesse_satellisation` | Vitesse pour tourner autour de l'arche | espace | pret | 3 | deduit |

### `liaisons.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `debit_vers_la_terre` | Débit vers la Terre | espace | pret | 2 | deduit |
| `delai_des_messages` | Délai des messages | espace | pret | 1 | deduit |
| `eclairement_du_laser` | Force du signal reçu | espace | pret | 3 | deduit |
| `faisceau_laser` | Largeur du faisceau laser | espace | pret | 2 | deduit |
| `loupe_du_soleil` | Le Soleil comme loupe | espace | pret | 3 | source |
| `rideau_de_sondes` | Sondes éclaireuses | espace | pret | 2 | deduit |
| `trajet_des_navettes` | Trajet des navettes de service | piece | partiel | 2 | deduit |

### `mission.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `acceleration_du_voyage` | Accélération ressentie | temps | pret | 2 | deduit |
| `changement_de_couleur` | Changement de couleur des étoiles | espace | pret | 3 | deduit |
| `deplacement_des_etoiles` | Déplacement des étoiles dû à la vitesse | espace | pret | 3 | deduit |
| `distance_au_soleil` | Distance au Soleil | temps | pret | 1 | deduit |
| `eclat_des_etoiles_epsilon_eridani` | Éclat du Soleil et d'Epsilon Eridani | temps | pret | 2 | deduit |
| `eclat_des_etoiles_proxima` | Éclat du Soleil et de Proxima | temps | pret | 2 | deduit |
| `energie_par_phase` | Énergie dépensée par phase | temps | pret | 2 | deduit |
| `regions_traversees` | Régions traversées | temps | pret | 1 | deduit |
| `vitesse_du_voyage` | Vitesse de l'arche | temps | pret | 1 | deduit |

### `paroi.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `contrainte_fonds` | Tension le long des fonds | coque | pret | 2 | deduit |
| `contraintes_structure` | Tension dans la structure | piece | pret | 1 | deduit |
| `couches_fond` | Couches des fonds | paroi_coupe | pret | 1 | source |
| `couches_paroi_sol` | Couches de la paroi, sous l'océan | paroi_coupe | pret | 1 | extrapole |
| `direction_des_torons` | Direction des cordes de bois | coque | pret | 2 | source |
| `marge_securite` | Marge de sécurité | piece | pret | 2 | deduit |
| `materiaux` | De quoi c'est fait | piece | pret | 1 | extrapole |
| `pression_eau_torons` | Pression de l'eau dans les parois | coque | pret | 2 | source |
| `pressions_a_travers_la_coque` | Pressions, de l'air à l'espace | paroi_coupe | pret | 2 | deduit |
| `reseau_des_peignes` | Peignes de carbone | coque | pret | 3 | extrapole |
| `temperature_a_travers_la_paroi` | Température dans la paroi | paroi_coupe | partiel | 2 | source |

### `propulsion.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `champ_magnetique` | Champs magnétiques | espace | partiel | 3 | source |
| `chemin_de_la_poussee` | Chemin de la poussée | piece | pret | 1 | source |
| `compression_du_mat` | Compression du mât | piece | pret | 2 | deduit |
| `debattement_du_mat` | Débattement du mât | axe | pret | 3 | deduit |
| `densite_du_jet` | Densité du jet | espace | partiel | 3 | deduit |
| `efforts_de_la_poussee` | Forces dans les pièces de poussée | piece | pret | 2 | deduit |
| `poussee_par_petale` | Poussée de chaque pétale | piece | pret | 1 | deduit |
| `rythme_des_tirs` | Rythme des tirs | piece | partiel | 2 | deduit |
| `traction_ou_compression` | Tiré ou poussé | piece | pret | 1 | deduit |
| `vitesse_du_gaz` | Le jet vu du point de départ | espace | pret | 2 | deduit |

### `protection.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `blindage` | Protection contre le rayonnement | piece | pret | 1 | deduit |
| `chaleur_du_bouclier_eau` | Chaleur reçue par le bouclier d'eau | piece | partiel | 3 | deduit |
| `cone_de_danger` | Cône de danger | espace | pret | 1 | deduit |
| `cone_ombre` | Cône d'ombre | espace | pret | 1 | deduit |
| `dose_de_rayonnement` | Dose de rayonnement | volume_interieur | a_modeliser | 2 | source |
| `dose_pres_de_la_corolle` | Danger près des moteurs | espace | a_modeliser | 2 | source |
| `energie_d_un_gravier` | Énergie d'un gravier | temps | pret | 2 | deduit |
| `exposition_aux_chocs` | Où frappent les chocs | coque | pret | 2 | deduit |
| `flux_de_neutrons` | Neutrons des moteurs | espace | partiel | 2 | deduit |
| `matiere_traversee` | Matière traversée, de l'espace à l'air | paroi_coupe | pret | 2 | deduit |
| `portee_du_radar` | Portée du radar | espace | pret | 2 | deduit |
| `projectile_arrete` | Taille des chocs arrêtés | piece | pret | 1 | deduit |

### `sol.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `altitude_du_sol` | Altitude du terrain | sol | partiel | 2 | deduit |
| `cases_mobiles` | Ce qui se déplace | hexagones | pret | 2 | extrapole |
| `charge_des_plateformes` | Poids porté par les plates-formes | hexagones | partiel | 3 | source |
| `circuit_eau_douce` | Circuit de l'eau douce | sol | pret | 1 | deduit |
| `confiance_de_la_carte` | Lu sur la carte, ou ajouté | hexagones | pret | 3 | extrapole |
| `coupe_sous_les_pieds` | Sous vos pieds | paroi_coupe | pret | 1 | deduit |
| `courants_marins` | Courants marins | sol | a_modeliser | 3 | deduit |
| `denivele_ocean` | Pente de l'océan | sol | pret | 1 | deduit |
| `duree_descente_fleuve` | Voyage d'une goutte d'eau | sol | pret | 2 | deduit |
| `hauteur_eau_salee` | Hauteur d'eau de mer | hexagones | partiel | 2 | deduit |
| `maree_artificielle` | Marée artificielle | sol | partiel | 2 | source |
| `nature_des_cases` | Terres et eaux | hexagones | pret | 1 | extrapole |
| `pression_dans_l_ocean` | Pression en plongeant | paroi_coupe | pret | 3 | deduit |
| `salinite` | Eau douce, eau salée | piece | pret | 2 | deduit |

### `vie.yaml`

| Calque | Nom | Support | État | Priorité | Confiance |
|---|---|---|---|---|---|
| `densite_de_population` | Où vivent les habitants | hexagones | partiel | 1 | deduit |
| `generations` | Générations successives | temps | pret | 2 | deduit |
| `origine_de_la_nourriture` | D'où vient la nourriture | piece | pret | 2 | deduit |
| `poids_en_cabine` | Votre poids en cabine | piece | pret | 1 | deduit |
| `reseau_de_cabines` | Réseau des lignes de cabines | sol | partiel | 1 | extrapole |
| `temps_de_trajet` | Temps de trajet depuis la ville | sol | pret | 1 | extrapole |
| `usages_du_moyeu` | Ce que contient le Moyeu | piece | partiel | 1 | extrapole |

## Ce qui manque

| Calque | État | Ce qui manque |
|---|---|---|
| `masse_des_pieces` | partiel | La masse de la corolle et de ses moteurs, que l'auteur ne donne pas (carburant-q04). |
| `boucles_d_air` | partiel | La vitesse de l'air en altitude : le sens et la taille des boucles permettent des flèches, sans couleur. |
| `eau_sur_les_voiles` | a_modeliser | Le débit d'eau condensée et la température des voiles ; le bilan de l'Euphrate montre seulement qu'il doit être grand (climat-c14). |
| `eclairement_nord_sud` | partiel | Le réglage des tubes et l'effet du renflement, qui servent justement à compenser cette baisse. |
| `nuages` | partiel | L'étendue et la fréquence des nuages hors de la forêt humide (climat-l02). |
| `temperature_de_l_ocean` | a_modeliser | Une température d'eau par bassin : seul un maximum de 30 °C est écrit, et il n'est pas un paramètre. |
| `pression_dans_la_conduite` | partiel | Le diamètre de la conduite, qui fixe les pertes par frottement. |
| `eau_de_refroidissement` | partiel | Le tracé exact des 30 km : un fond, le cylindre et l'autre fond n'en font que 21,5. |
| `temperature_des_pieces` | partiel | La température du bouclier d'eau, du mât, des bouts du Moyeu, des fonds du corps, et celle de la corolle en vol libre (energie-l07). |
| `voyage_de_l_eau_des_parois` | partiel | Le tracé exact des 30 km, comme pour le calque eau_de_refroidissement. |
| `trajet_des_navettes` | partiel | La longueur et le tracé entre la station du haut, la corolle et le mât (liaisons-q03). |
| `temperature_a_travers_la_paroi` | partiel | La conductivité du bois gorgé d'eau et du bitume, et la température de l'eau à chaque rang de torons : sans elles, pas de profil entre les points connus. |
| `champ_magnetique` | partiel | Le champ des tuyères magnétiques de la corolle, jamais chiffré pour le moteur pulsé. |
| `densite_du_jet` | partiel | L'ouverture du jet, que l'auteur n'a pas su évaluer : sans elle, la densité n'est connue qu'à la sortie des moteurs. |
| `rythme_des_tirs` | partiel | La taille actuelle des boules de neige et l'ordre des tirs : l'auteur parle en 2026 d'un « rythme élevé », qui suppose des boules bien plus petites (propulsion-c01). Le nombre de moteurs est douteux aussi pour des tirs séparés (propulsion-c10). |
| `chaleur_du_bouclier_eau` | partiel | La part des neutrons qui atteint le bouclier et son refroidissement (protection-q02). |
| `dose_de_rayonnement` | a_modeliser | Le flux de rayons cosmiques entre les étoiles et sa loi d'affaiblissement dans le bois et l'eau ; l'auteur donne 1 à 5 mSv par an sans calcul. |
| `dose_pres_de_la_corolle` | a_modeliser | La part des neutrons et des rayons gamma qui sort des boules de neige, et la radioactivité laissée dans la corolle. |
| `flux_de_neutrons` | partiel | La part des neutrons arrêtée dans la boule de neige, et leur répartition autour de la corolle. |
| `altitude_du_sol` | partiel | Le modelé du terrain dans chaque hexagone et le profil des terrasses. |
| `charge_des_plateformes` | partiel | La masse de la structure, de la végétation et des bâtiments de chaque case : seuls la terre et le maximum sont chiffrés. |
| `courants_marins` | a_modeliser | Le tracé et la vitesse des courants : un schéma montre seulement qu'ils vont au fond et reviennent. |
| `hauteur_eau_salee` | partiel | La profondeur des lacs, dont le fond est fait d'hexagones noyés, et l'eau sous les reliefs. |
| `maree_artificielle` | partiel | La période et la longueur de l'onde ; le projet propose deux cycles par jour (sol-l10), sans paramètre. |
| `densite_de_population` | partiel | La répartition entre la ville et la campagne, et l'emplacement des hameaux (sol-l09). |
| `reseau_de_cabines` | partiel | Le tracé des branches, la place des stations et des hameaux, et le passage des reliefs et des voiles (vie-q03). |
| `usages_du_moyeu` | partiel | Le nombre de niveaux donné à chaque usage (vie-l04). |

## Candidats écartés

| Domaine | Candidat | Pourquoi |
|---|---|---|
| geometrie | Hauteur au-dessus du sol, quadrillage de longitudes, cotes le long de l'axe | aides à la lecture de l'interface, pas des grandeurs à colorer |
| geometrie | Moment d'inertie, stabilité gyroscopique | un seul nombre pour toute l'arche ; simulateur |
| geometrie | Trajectoire d'une chute depuis le Moyeu | calcul pas à pas ; simulateur. La vitesse limite est dans `vitesse_limite_chute` |
| geometrie | Rotor contrarotatif | piste qui n'est sur aucun plan |
| paroi | Parties vivantes et mortes du toron, fibres et canaux | détail d'un éclaté, sans grandeur qui varie |
| paroi | Âge ou renouvellement des torons | aucune durée de renouvellement donnée |
| paroi | Teneur en latex, émissivité, couleur | valeur uniforme |
| paroi | Flambage et déformation du cylindre sous la poussée | calculs de l'auteur non reproductibles (geometrie-c11), effet négligé (geometrie-l06) |
| sol | Épaisseur et densité de la terre, tirant d'eau | uniformes ; l'épaisseur est dans `coupe_sous_les_pieds` |
| sol | Part du sol occupée par l'homme | emplacement inconnu ; repris dans `densite_de_population` |
| sol | Largeur et profondeur du fleuve | une seule section mesurée ; fiche de l'élément |
| climat | Éclairement adouci de l'image | réglage du rendu, pas une donnée |
| climat | Heure locale | la même partout à bord |
| climat | Température de couleur, spectre | uniformes dans l'espace ; cycle jour et nuit de l'application |
| climat | Oxygène, gaz carbonique | proportionnels à la pression, composition choisie par le projet |
| climat | Nombre d'espèces et d'écorégions par lieu | donnés pour l'arche entière |
| climat | Orages, neige | jugés douteux ou non chiffrés ; la saison de la pluie est dans la table de `pluie` |
| propulsion | Puissance, débit et nombre de moteurs par pétale | uniformes sur la corolle ; la phase les fait varier, simulateur |
| propulsion | État des moteurs et place de la corolle | phases du voyage, déjà montrées par le modèle |
| propulsion | Température du foyer et matelas de plasma | un point ; piste abandonnée |
| carburant | Teneur en deutérium de la glace | uniforme |
| carburant | Pertes d'eau à travers la paroi | dans le texte seulement, pour l'arche entière |
| carburant | Composition chimique | pour l'arche entière ; fiche |
| energie | Température qu'il faudrait pour tout évacuer, déficit du bilan, échauffement en cas de panne | bilans globaux ; simulateur |
| energie | Sinus thermohalins, matelas de plasma, miroir | états anciens du design |
| protection | Fuite d'air par une brèche, durée d'évitement, cratères | calculs globaux ; simulateur |
| protection | Redondance des systèmes | règle générale ; montrée pour les centrales |
| protection | Micro-impacts par mètre carré | un seul total, près du Soleil |
| mission | Profil détaillé entre les jalons, optimisation, durée du voyage | simulateur |
| mission | Déplacement des constellations | liste de textes ; scène de ciel plutôt que calque |
| arrivee | Nombre d'arches, essaimage, critères d'habitabilité, terraformation | simulateur ou récit ; rien qui se pose sur l'arche |
| vie | Effectifs par secteur de travail | 3000 partout : rien à colorer |
| vie | Mémoire logée dans la paroi, rendement des cultures | uniformes |
| liaisons | Places des télescopes et radars | géométrie du modèle |
| liaisons | Satellites, essaim d'arches, sondes de reconnaissance | ni positions ni nombre utilisables, ou non montrés (liaisons-q06) |
| construction | Pesanteur pendant la croissance | un g à tout âge, par choix du projet |
| construction | Éclairement et rendement de la croissance, extraction, énergie du chantier | grandeurs globales ; simulateur |
| construction | Mineuses, anneau de croissance, Alambic | états anciens du design |
| variantes | Toutes | solutions abandonnées |

## Écarts entre chiffres et formules

Tous sont dans la documentation, et rappelés dans la `note` du calque. Ceux que ce catalogue a fait relever, avec l'endroit où les lire :

| Sujet | Valeur écrite | Calcul | Calque | Où |
|---|---|---|---|---|
| Pression au fond de l'océan | environ 4 bars, pour l'océan de 30 m de 2006 | 3,5 bars pour les 25 m actuels | `pression_dans_l_ocean` | paramètre `ocean.pression_fond` |
| Vitesse en orbite à 1 UA d'Epsilon Eridani | environ 30 km/s | 27 km/s, d'après ses 38 km/s de chute libre | `vitesses_autour_de_l_etoile` | note de `arrivee.vitesse_orbite` |
| Part d'eau de la paroi | 50 % | 42 %, d'après les masses de fibre et d'eau | `part_d_eau` | paroi-c20, et carburant-q07 pour l'eau des canaux |
| Trajet de l'eau dans les parois | 30 km | 21,5 km : deux fonds de 5750 m et 10 km de cylindre | `eau_de_refroidissement` | energie-l08 |
| Portée du radar | 3 millions de km pour 1 cm² | 1,7 million de km | `portee_du_radar` | protection-c11 |
| Plus long déplacement au sol | 15 km | 15,7 km, un demi-tour | `temps_de_trajet` | note de `transports_internes.distance_max` |

Deux conséquences des chiffres, que l'auteur n'écrit pas, sont aussi dans la documentation. Une cabine lancée à 100 km/h autour de l'arche fait varier le poids de ses passagers d'un quart, en plus ou en moins (`poids_en_cabine` ; paramètres `transports_internes.pesanteur_vers_est` et `pesanteur_vers_ouest`). Et les fonds arrêtent cinq fois moins de rayonnement que le sol : 13 t/m², à peine plus que l'atmosphère terrestre (`blindage` ; paramètre `rayonnement.ecran_fonds`, question protection-q08).

## Modifier ou ajouter un calque

1. Écrire le calque dans le fichier de son domaine, à sa place alphabétique.
2. Ne citer que des paramètres existants, et les reprendre tous dans `parametres`.
3. Donner un `controle` à chaque expression, si possible contre un paramètre de la documentation. On ne corrige pas l'auteur : si son chiffre et le calcul divergent, son chiffre reste la valeur de contrôle quand la tolérance le permet, et l'écart va dans `note`.
4. Rédiger `nom` et `resume` en français et en anglais, sans marque de source.

État au moment de l'écriture : 245 contrôles calculés, tous justes. Ont aussi été vérifiés par programme la relecture des fichiers, l'existence des paramètres, des pièces et des sections citées, et le fait que les valeurs tiennent dans leur échelle.
