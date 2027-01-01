# Énergie et chaleur

L'arche vit de la fusion nucléaire. Ses centrales, logées dans le Moyeu, produisent en continu de l'ordre de 100 GW d'électricité, autant qu'en consomme un grand pays. Presque tout devient de la lumière : pour le paysage intérieur le jour, pour les parois vivantes la nuit. Les habitants n'en prennent qu'un demi pour cent. [S corps.puissance_entretien, centrale_fusion.part_habitants]

Cette énergie finit entièrement en chaleur. Dans le vide, chauffer est facile et refroidir est difficile : l'arche doit rayonner environ 200 GW vers l'espace, en permanence [S corps.puissance_rayonnee]. Pour cela, de l'eau pompée porte la chaleur de l'intérieur jusqu'à des radiateurs d'aluminium posés à la surface du cylindre, que l'auteur appelle les « passerelles radiantes ». Le compte n'est pas entièrement bouclé, et ce document dit où il manque.

La propulsion pose un problème à part : la corolle rayonne à plusieurs milliers de degrés, et la forme de l'arche sert d'abord à garder le corps et la glace dans son ombre.

Vu du dehors, presque rien de tout cela n'est visible. Le rayonnement du corps est infrarouge ; l'œil ne voit qu'une écorce noire, et de près, des passerelles de métal.

## Une machine thermique

L'arche est une machine thermodynamique d'un genre particulier : sa source chaude est à l'intérieur, et sa seule source froide est l'espace [S cs-40134-001]. Elle marche d'autant mieux que l'écart entre les deux est grand [S fs-304066-004].

Ce n'est pas une construction figée. Elle se renouvelle en consommant de l'énergie, surtout de la lumière [S fs-4092739-013]. Cet apport constant combat l'usure et compense la petitesse du milieu [S t41910627-002, t44357407-017]. Si elle évacue autant d'énergie qu'elle en reçoit, elle peut fonctionner sans perdre ni consommer de matière [S fs-303770-005], et le recyclage complet ne demande au bout du compte que de l'énergie [S t20235579-006]. L'espace lui sert de dépotoir pour le désordre produit par la vie, ce que l'auteur appelle un « réservoir d'entropie » [S t17762258-001].

L'arche est donc viable à deux conditions : recevoir de l'énergie et réussir à évacuer la chaleur [S t43299857-008]. L'auteur tient cette seconde condition pour centrale [S t56979229-001]. Il voulait au départ que l'ensemble tourne presque seul, avec le moins possible de pompes et de vannes [S sp-ce228-027, t43299857-001].

Loin du Soleil, elle vit sur ses réserves [S sp-c19774-014]. Le projet ne comporte presque pas de panneaux solaires [S fs-3364860-006], et l'électricité est la forme d'énergie quasi exclusive à bord [S t27342949-007]. Tout repose donc sur la fusion, que l'auteur tient pour une condition préalable du projet : aucune autre source ne convient, et elle doit être disponible dès l'origine [S t33711338-002, t47342615-015]. Près d'une étoile, la lumière de celle-ci pourrait suffire à l'entretien [S sn-trajet-de-l-arche-007].

## Combien d'énergie

### Les trois chiffres à ne pas confondre

| Grandeur | Valeur | Source |
|---|---|---|
| Électricité pour entretenir le corps, parois et écosystème | de l'ordre de 100 GW | [S corps.puissance_entretien] |
| Lumière, dans le compte détaillé de l'éclairage | 125 GW | [S source_lumineuse.puissance] |
| Énergie de fusion, qui devient chaleur à évacuer | 200 GW | [S centrale_fusion.puissance_primaire] |

L'auteur cite tantôt 100, tantôt 125 ou 130, tantôt 200 GW [S t75539719-001, sp-1316-038, t56979229-005]. Ces valeurs ne se contredisent pas toutes, car elles ne mesurent pas la même chose [D energie-c01]. Pour 125 GW de lumière et un rendement de deux tiers à la production, il faut environ 190 GW de fusion, soit en gros les 200 GW cités [D energie-c01, sn-anneau-solaire-004, t30748051-015]. L'auteur le dit en 2009 : les 200 GW nécessaires « à la production de l'électricité puis de la lumière » doivent être évacués [S sp-1316-072]. En revanche, quand il n'évacue que 100 GW, en 2015 et 2018, il oublie les pertes des centrales [S t42070447-005, t53454518-004].

L'ordre de grandeur vient de la surface à éclairer. Le [soleil intérieur](06-soleil-interieur.md) explique ce compte.

### Ce que prennent les habitants

L'industrie, les transports et les logements ne pèsent presque rien : 500 MW, soit 10 kW par personne [S population.puissance_totale, population.puissance_par_habitant] et 0,5 % de l'électricité produite [S centrale_fusion.part_habitants]. Doubler ou tripler cette part resterait marginal [S t20235579-010]. L'énergie de fusion est disponible sous forme électrique, très souple à employer [S fs-3362473-015]. C'est ce qui permet, par exemple, de récupérer une substance indispensable à la vie qui se serait fixée quelque part dans l'écosystème [S t54554314-015].

### Ce que cela coûte en carburant

Les centrales brûlent de l'ordre de 1 g de noyaux par seconde [S centrale_fusion.debit_carburant], soit environ 30 t par an [S centrale_fusion.consommation_annuelle] et 30 000 t en mille ans [S centrale_fusion.consommation_millenaire].

Ce chiffre rond remonte aux premières centrales, au deutérium. Avec du bore 11, qui libère moins d'énergie par kilogramme, il faudrait 2,6 g/s pour fournir les 200 GW [D centrale_fusion.debit_bore_11]. L'effet sur la masse de l'arche est nul dans tous les cas.

### Comparé au voyage

Entretenir la vie à bord pendant mille ans demande environ 4 × 10²¹ J [S centrale_fusion.energie_millenaire]. Accélérer puis freiner l'arche en demande cent mille fois plus [S centrale_fusion.rapport_propulsion]. Le tableau change donc du tout au tout selon qu'on voyage ou qu'on reste sur place : voir [Mission et trajectoire](14-mission-et-trajectoire.md).

L'arche pourrait ainsi vivre très longtemps moteurs éteints, en empruntant quelques millionièmes de l'énergie de propulsion [S fs-3338405-012]. En 2012, l'auteur calculait que 1 % du carburant de propulsion suffirait pour 5 millions d'années [S centrale_fusion.autonomie_marge]. Ce qui la limite est moins l'énergie que l'eau, dont elle perd toujours un peu [S t30749718-018].

## Les centrales à fusion

### Principe

La fusion produit un plasma, c'est-à-dire un gaz si chaud que ses particules portent une charge électrique. Un tel plasma en mouvement est déjà un courant [S t30748051-011]. Il tourne dans un tore, et une bobine extérieure recueille par induction le courant produit [S t30748051-012, t30748051-013]. Ce procédé, dit magnétohydrodynamique ou MHD, se passe de turbine [S centrale_fusion.principe].

Le rendement retenu est de deux tiers [S centrale_fusion.rendement]. Les quelque 66 GW restants sont perdus en chaleur dès la conversion [D centrale_fusion.puissance_residuelle].

L'idée vient d'un participant, Lambda0 : puisque la fusion produit des particules chargées, il est dommage de les refroidir pour faire bouillir de l'eau. L'auteur l'a adoptée en 2007 et le dit encore en 2008 [S t11770783-001, t16918106-001].

### Réaction

En 2018, l'auteur prévoit a priori la même réaction que pour la propulsion : proton et bore 11, ou lithium ; le deutérium peut aussi brûler [S centrale_fusion.reaction]. Une seule technique suffit alors pour tout le vaisseau [S t30749718-005], et le produit final, l'hélium 4, est inerte : il n'y a pratiquement pas de déchets [S t30749718-007].

La réaction du bore 11 a surtout l'avantage de ne pas produire de neutrons [S t30749718-003]. Les neutrons, sans charge, échappent aux bobines : il faut les arrêter dans un fluide porté à 1800 K, et le rendement tombe à 50 ou 60 % [S t16918106-045, t16918106-046, t16918106-047]. Or la propulsion est passée depuis au deutérium, qui en produit. L'auteur n'a pas dit si les centrales, installées au milieu d'un lieu habité, avaient suivi [D energie-q02]. Voir [Masses et carburant](10-masses-et-carburant.md).

### Nombre et puissance

| Grandeur | Valeur | Source |
|---|---|---|
| Nombre de centrales | 12 | [S centrale_fusion.nombre] |
| Centrales nécessaires, à pleine puissance | 3 | [S centrale_fusion.nombre_necessaires] |
| Puissance électrique d'une centrale | 35 à 40 GW | [S centrale_fusion.puissance_unitaire] |
| Puissance installée, secours compris | 450 GW | [D centrale_fusion.puissance_installee] |

Trois centrales donnent 105 à 120 GW : c'est assez pour les 100 GW que l'auteur compte le plus souvent [S corps.puissance_entretien]. Avec les 125 GW que le projet retient pour le fuseau, il en faudrait une quatrième à charge partielle [D energie-c13].

Le nombre suit la symétrie d'ordre 12 de l'arche. Pour une centrale en marche, il y en a quatre en tout [S centrale_fusion.redondance]. C'est la règle des pièces vitales : une en service, un jumeau pour la relayer à chaud, une autre démontable pour la maintenance, une dernière hors service [S t58494950-005].

### Emplacement et forme

Les centrales sont dans le Moyeu, à l'intérieur de l'anneau habité, accolées à la « cage d'écureuil », la charpente qui entoure le palier [S centrale_fusion.emplacement]. Cette cage tient ensemble le Moyeu, le corps et les centrales [S fs-4598135-046].

L'auteur précise qu'elles manquent sur ses plans [S fs-4595042-014]. Il les décrit comme des cylindres, ou des capsules oblongues [S centrale_fusion.forme]. Les seules cotes datent de 2008 : 100 m de long et 25 m de diamètre [S centrale_fusion.longueur, centrale_fusion.diametre]. Le projet les dessine en un anneau de 12 cylindres parallèles à l'axe, un tous les 30°, contre la cage [E centrale_fusion.disposition]. Ni les attaches, ni les câbles vers le fuseau solaire ne sont décrits [D energie-l01].

### Pourquoi dans le Moyeu

L'auteur plaçait d'abord la production d'électricité dans la corolle, à l'arrière. Il l'a ramenée dans le Moyeu en 2007 [S cs-47475-003], pour quatre raisons :

- Mieux vaut transporter un gramme de combustible par seconde que le courant, qui demanderait beaucoup de câbles [S t11770678-006, t11770678-004].
- La chaleur perdue peut servir sur place, au lieu d'être jetée [S t11770678-007].
- Une activité aussi stratégique y est plus sûre et plus accessible [S sp-867-032, fs-3737342-012].
- L'habitat reste autonome en énergie [S fs-1445172-017], si bien qu'une arche construite pour rester sur place peut recevoir des moteurs plus tard [S cs-111968-043].

### À quoi sert l'électricité

Le jour, elle alimente le fuseau solaire. La nuit, la lumière est envoyée dans les fibres des torons, que leur propre photosynthèse nourrit [S centrale_fusion.usage, source_lumineuse.usage_nuit]. Ce relais permet une production sans à-coups [S sp-1316-039].

Le plasma des centrales a un second usage : vaporiser les déchets trop compliqués à recycler autrement, pour en séparer les éléments par dépôt sous vide [S fs-3931615-005].

Les centrales servent dès la croissance de l'arche, éclairée par la fusion plutôt que par le Soleil [S t47342615-011, t47342615-010]. Voir [Construction et croissance](13-construction-et-croissance.md).

## Le trajet de la chaleur

### Du réacteur à l'eau

La chaleur perdue par le réacteur passe par plusieurs échangeurs, des appareils où deux fluides se côtoient sans se mélanger [S centrale_fusion.circuit] :

1. Un circuit d'hélium 4 la prend au réacteur ; un premier échangeur réchauffe le plasma frais [S t30748051-016, t30748051-063].
2. Un échangeur entre hélium et eau stérilise à environ 400 °C, sous pression, l'eau revenue des parois [S centrale_fusion.temperature_sterilisation]. En 2016, l'auteur pense que 200 °C suffiraient [S t44691368-004].
3. Un dernier échangeur, d'eau à eau, passe la chaleur à l'eau des parois, qui entame sa descente [S t30748051-019].

Chaque toron a son propre circuit d'eau. À la sortie, cette eau est filtrée, dégazée, puis refroidit les centrales avant de repartir [S t44691368-003]. Une maladie ne peut donc pas passer d'un toron à l'autre. Voir [Paroi et structure](03-paroi-et-structure.md).

### Dans les parois

L'eau est le fluide idéal pour porter la chaleur : très efficace, abondante dans le Système solaire, stable et non toxique [S t12002778-003]. Les parois en ont de toute façon besoin pour vivre [S t16919731-010].

Elle part du Moyeu, descend dans une paroi radiale, traverse la paroi périmétrique et remonte par l'autre paroi radiale [S t16919731-014]. Pour l'essentiel, elle circule dans le canal des torons [S t30748051-030]. La pesanteur étant nulle sur l'axe et entière au sol, la colonne pèse comme 2500 m d'eau et non 5000 [S t30748051-038, t30748051-039], d'où une pression de 250 bars en bas [S toron.pression_max].

| Circuit de l'eau | Valeur | Source |
|---|---|---|
| Longueur du trajet | 30 km | [S evacuation_chaleur.longueur_circuit] |
| Vitesse | environ 1 cm/s | [S evacuation_chaleur.vitesse_eau] |
| Durée | 38 jours | [S evacuation_chaleur.duree_circuit] |
| Température d'entrée | 20 °C | [S evacuation_chaleur.temperature_entree] |
| Température visée à la fin | 4 °C | [S evacuation_chaleur.temperature_sortie] |

Les 30 km sont une hypothèse de calcul, que l'auteur ne détaille pas. Le trajet décrit plus haut, mesuré sur le profil du corps, n'en fait que 21,5 [E energie-l08].

L'eau ne doit jamais geler dans les parois, sinon l'arche meurt [S t34648951-014]. À l'inverse, si elle ne circulait pas, les fibres extérieures resteraient congelées et l'intérieur serait trop chaud. Elle doit amener sa chaleur à moins d'un mètre de l'épiderme [S sp-1316-075, sp-1316-076]. Une circulation lente limite l'énergie perdue en frottements [S fs-1240428-012].

Elle porte des sels nutritifs, qui la rendent un peu conductrice. On peut donc la pousser avec des pompes électromagnétiques, sans pièce mobile : un courant et un champ magnétique suffisent à créer une force sur le liquide [S evacuation_chaleur.pompage]. Plus l'eau est chargée, mieux la pompe travaille [S t16920902-004], et plus le point de gel est bas [S t16920902-005]. L'auteur donne environ 10 g de sels par litre en 2008 et 2011, et 2 g en 2012 [S toron.sels_nutritifs, t16920902-007, t30748051-021].

Les parois sont ainsi les « bonnes à tout faire » thermiques de l'arche : la chaleur se stocke et se déstocke dans leur eau [S t53468077-001, t53468077-002].

### L'océan et la pluie

L'eau de l'interparoi, l'espace vide de 30 m entre les deux épaisseurs des parois radiales, refroidit l'océan par des échangeurs [S t30748051-029]. Il y règne un vide partiel, où l'eau s'évapore à 20 °C puis se condense sur la paroi intérieure [S interparoi.largeur, interparoi.temperature, t30748051-026]. Ce cycle fournit une eau de pluie sans sel [S t30748051-028]. La chaleur qu'il faut de toute façon évacuer sert donc à faire pleuvoir [S t11770678-010]. En tirer encore de l'électricité ne vaudrait pas la peine, l'écart de température avec l'extérieur étant trop faible [S t12003572-002]. La suite est dans [Climat et vivant](07-climat-et-vivant.md).

Pour la tente froide, où l'on veut moins de -10 °C, l'eau gèlerait dans les tuyaux : il faut de l'eau glycolée ou de l'ammoniac [S evacuation_chaleur.caloporteur, t53454518-014].

## Rayonner vers l'espace

### Deux leviers seulement

Le vide interdit la conduction et la convection, sauf à perdre de la matière, ce que l'arche veut éviter [S t53454518-006, t53454518-005]. Il ne reste que le rayonnement. La puissance rayonnée suit la loi de Stefan, P = σAT⁴ : elle ne dépend que de la surface exposée A et de la température T, σ étant une constante [S t56979229-002]. Le fond du ciel, à 3 K, et le Soleil, trop lointain, ne comptent pas [S fs-1239525-002, t42071337-001]. Comme la température y figure à la puissance quatre, une coque laissée sans apport de chaleur se refroidit et ne rayonne presque plus [S t53454518-008].

La coque doit donc rester presque aussi chaude que l'intérieur, vers 15 °C [S t53454518-007, epiderme.temperature]. La chaleur ne peut pas y venir seule : la paroi, épaisse de plusieurs dizaines de mètres, est très isolante. Pour qu'elle suffise, l'intérieur devrait dépasser la température où le bois brûle [S t53454518-010, t53453632-002]. Il faut transporter la chaleur avec un fluide [S t53454518-011].

C'est aussi pourquoi le corps est très sombre : une surface noire rayonne au mieux [S t16839090-003, epiderme.emissivite]. Et c'est pourquoi il ne faut surtout pas isoler l'arche : il faudrait alors éteindre la lumière et vivre dans le noir [S fs-304066-003, fs-304066-005].

La forme générale du corps doit d'abord faciliter ce rayonnement [S fs-5744621-017]. Selon l'auteur, les fonds rentrants y aident en augmentant la surface d'échange [S fs-4595042-008]. Le relief de l'écorce aussi : il la préfère à une surface lisse « de type parking » [S t14212064-006].

La chaleur sort ainsi par le sol, et non par le haut comme sur Terre. Les mouvements verticaux de l'air en sont réduits [S fs-1797770-020], ce que détaille [Climat et vivant](07-climat-et-vivant.md).

### Les passerelles radiantes

En 2015, l'auteur renonce à compter sur l'épiderme, qui isole trop, et choisit des échangeurs classiques [S t42071033-007, t42071033-009]. L'eau circulera dans le plancher d'aluminium des passerelles extérieures [S t42071033-010, t42071033-011]. En 2018, il se résout, à regret, à d'« immenses surfaces de radiateurs », à paroi fine et conductrice, à la surface du cylindre [S t53453313-002, t53453313-003]. En 2019, ce sont des « passerelles radiantes » [S t58358962-006].

Ces radiateurs ne peuvent pas s'écarter beaucoup de la coque. S'ils dépassaient de l'ombre de la corolle, ils recevraient de plein fouet sa chaleur [S t42071033-016]. Et deux surfaces chaudes face à face ne se refroidissent pas : ce serait de la masse perdue [S t42071337-003].

Le système sert aussi de réglage. Couper les robinets du circuit suffit à isoler l'intérieur, et donc à le réchauffer [S evacuation_chaleur.reglage].

Le raccord entre l'eau des torons et celle des passerelles, à travers l'épiderme, n'est pas décrit. Les peignes de carbone sont le passage le plus probable, puisqu'ils échangent déjà la chaleur et portaient des radiateurs d'aluminium en 2011 [D energie-l02, fs-3737342-017, fs-3737342-020].

### Le bilan ne boucle pas encore

Le calcul se refait en une ligne à partir de la loi de Stefan. Le tableau donne la température qu'il faudrait à une surface parfaitement noire.

| Chaleur à évacuer | Surface qui rayonne | Température nécessaire | Source |
|---|---|---|---|
| 100 GW | cylindre seul, 314 km² | 1 °C | [S evacuation_chaleur.temperature_100_gw, evacuation_chaleur.surface_ciel] |
| 200 GW | cylindre seul, 314 km² | 52 °C | [D evacuation_chaleur.temperature_200_gw, energie-c02] |
| 200 GW | cylindre et fonds, 498 km² | 17 °C | [D energie-c02, t56979229-005, t42071033-052] |
| 100 GW | un dixième du cylindre | 214 °C | [D energie-c03] |
| 200 GW | un dixième du cylindre | 306 °C | [D energie-c03] |

Trois points restent en suspens.

**La surface.** En 2019, l'auteur évacue 200 GW à environ 15 °C [S corps.puissance_rayonnee, t56979229-006]. Il écrit « au niveau du cylindre » [S t56979229-005], mais le calcul ne tombe juste qu'en comptant aussi les deux fonds. Or il écrit en 2015 que seule la paroi périmétrique « voit le ciel » [S t42070447-008], et un fond est rempli de glace pendant que l'autre fait face au bouclier d'eau. À 15 °C, le cylindre seul n'évacue que 122 GW [D evacuation_chaleur.puissance_cylindre_15]. Ce document conserve les deux valeurs de l'auteur et signale l'écart [D energie-c02, energie-q03].

**L'étendue des radiateurs.** L'hypothèse de 2013 était de 10 % de la surface [S passerelle.part_surface]. À 15 °C, cela n'évacue que 12 GW [D passerelle.puissance_10_pour_cent]. Il faut donc que les radiateurs couvrent l'essentiel du cylindre, ou que l'écorce rayonne avec eux. L'auteur n'a pas donné de chiffre depuis [D energie-q01].

**L'eau.** Pour emporter 200 GW en passant de 20 à 4 °C, il faut un débit de 3000 m³/s, celui d'un grand fleuve [D evacuation_chaleur.debit_eau]. À 1 cm/s, tous les torons du sol réunis n'en débitent que 390 [D energie-c04]. Prélever l'eau dans les étendues les plus chaudes, vers 30 °C, améliorerait le bilan ; l'auteur l'envisage [S t53454518-012, t53454518-013].

### Si le refroidissement s'arrête

L'arche a une grande inertie : il faut environ 5 × 10¹⁶ J pour l'échauffer d'un degré [S evacuation_chaleur.capacite_calorifique]. Sans refroidissement, avec 100 GW entrants, elle gagne un degré tous les 6 jours [S evacuation_chaleur.duree_echauffement, t43299857-015]. Tout y meurt de chaleur en moins de six mois [S panne.refroidissement_survie]. Pendant la croissance de l'arche, la question reste à étudier [S t47933709-019] ; l'auteur envisage d'évacuer la chaleur en trop par le lien qui relie l'arche à son astéroïde [S t47933709-022]. Les autres pannes sont dans [Protection et risques](12-protection-et-risques.md).

## Les passerelles extérieures

Les passerelles ont deux rôles. Elles servent de chemin de ronde pour inspecter l'épiderme, et de radiateurs [S passerelle.definition].

### Ce qu'on y voit

Elles sont accrochées sous la face externe de la paroi, du côté de l'espace : des montants verticaux et un plancher [S sp-1247-023]. L'auteur les place au creux des sillons de l'écorce, le plancher tourné vers le « Grand Dehors » [S sp-ce228-039]. Leurs attaches traversent l'épiderme et forment un pont thermique [S sp-ce228-040]. La rotation rejette tout vers le dehors. On y marche donc la tête vers l'axe, l'écorce au-dessus de soi et le vide sous les pieds, avec la « sensation vertigineuse » de surplomber un espace infini [S passerelle.pesanteur, fs-4536149-006]. On y va en scaphandre [S fs-4536149-025], en traversant la paroi par les peignes de carbone [S t27342949-026].

| Passerelle | Valeur | Source |
|---|---|---|
| Matériau | aluminium | [S passerelle.materiau] |
| Disposition | anneaux qui font le tour du cylindre | [S passerelle.disposition] |
| Écart entre deux passerelles | environ 100 m | [S passerelle.espacement] |
| Nombre | environ 100 | [D passerelle.nombre] |
| Largeur | 4,7 m, celle d'un toron | [D passerelle.largeur] |
| Hauteur sous l'écorce | 3,5 m | [D passerelle.hauteur] |

La largeur et la hauteur sont mesurées sur un schéma de 2008, `sp-1247-01.png`, où rien ne garantit que la passerelle soit à l'échelle de la paroi. Le plancher y est à claire-voie, avec un montant tous les 3,7 m [D passerelle.hauteur].

Leur teinte n'est pas dite. L'auteur voulait en 2013 un traitement de surface qui les fasse rayonner au mieux [S passerelle.materiau]. Le projet propose un aluminium mat, gris foncé [E energie-l03].

> **Dans les récits.** Vues d'une navette ou d'un quai, les passerelles jettent par endroits un éclat filant sur la masse noire du corps [S t17860802-027, t30532391-029].

### Le système d'inspection de 2008

En mars 2008, l'auteur envisage un ensemble plus complet, dessiné sur `t14272236-01.png` et jamais repris depuis :

- Environ 60 passerelles, d'aluminium et de carbone, portent des mâts [S t14272236-008, t14272236-001, t14272236-002]. Chacune est doublée d'un câble annulaire, à faible distance de la surface [S sp-1153-017].
- Des paires de câbles sont tendues d'une passerelle à l'autre, parallèlement à l'axe, sur 166 m [S t14272236-019, t14272236-009].
- Une nacelle glisse le long de chaque paire, et la paire se déplace autour du cylindre. On atteint ainsi n'importe quel point de l'écorce [S passerelle.nacelles, t14272236-022].
- Les passerelles servent à la promenade de routine, les nacelles aux interventions [S t14272236-006, t14272236-007].

De petits robots compléteraient l'inspection, de 10 kg au plus [S bots_arachneens.masse]. Ils s'agrippent sous l'écorce comme à un plafond. Un petit mât photovoltaïque les alimente, éclairé par des lasers placés en haut des mâts des passerelles [S t14272236-015, t14272236-016].

## La chaleur de la propulsion

La puissance des moteurs, 10 PW, dépasse de très loin celle du bord [S moteur.puissance]. L'arche doit séparer trois zones, sans faire appel à une physique inconnue ; c'est l'une des principales contraintes sur sa forme [S t56979229-009].

| Zone | Température | Rayonnement | Sources |
|---|---|---|---|
| Ultra-chaude : corolle allumée | environ 6000 K (5400 K en refaisant le calcul) | visible, maximum vers 0,48 µm | [S corolle.temperature] [D evacuation_chaleur.longueur_onde_corolle] |
| Tiède : corps | environ 15 °C, soit 288 K | infrarouge, vers 10 µm ; 390 W/m² | [S evacuation_chaleur.longueur_onde] [D corps.temperature_rayonnement, evacuation_chaleur.flux_corps] |
| Froide : glace du bouclier carburant | -60 °C au plus, soit 213 K | infrarouge, au-delà de 13,6 µm ; 117 W/m² au plus | [D bouclier_carburant.temperature_max, evacuation_chaleur.longueur_onde_glace, evacuation_chaleur.flux_glace] |

En 2019, l'auteur dit seulement qu'il faut rayonner à « plusieurs milliers de degrés » [S t56979229-004]. Les 6000 K supposent que toute la puissance des moteurs part en chaleur, ce qui est un maximum [S corolle.temperature].

Le corps et la glace restent dans un cône d'ombre ménagé vers l'avant ; sinon le premier brûlerait et la seconde s'évaporerait [S t42071033-013, t42071033-012]. La [géométrie](02-geometrie-et-rotation.md) en découle.

La corolle ne pourrait pas tenir cette puissance en continu. Les tirs pulsés laissent aux surfaces le temps de rayonner, et ce rayonnement pousse lui aussi un peu [S t55913254-004, t55913254-005]. Accélérer le plus lentement possible va dans le même sens [S t41167732-002]. La très grande surface de la corolle aussi [S t42070447-024].

Depuis 2026, le bouclier d'eau borée, derrière l'arche, recueille une partie de cette chaleur [S t74653641-023]. Elle pourrait fournir l'électricité du champ magnétique de la corolle [S t74653641-024]. Comment ce bouclier se refroidit lui-même n'est pas dit [D protection-q02]. Voir [Propulsion](08-propulsion.md) et [Protection et risques](12-protection-et-risques.md).

## La chemise d'eau du Moyeu

Le Moyeu est enveloppé d'une double paroi remplie d'eau, qui forme toute sa surface extérieure [S chemise_eau.definition]. Elle a 10 m d'épaisseur [S chemise_eau.epaisseur], ce qui fait 84 Mt d'eau [D chemise_eau.masse].

Elle a deux fonctions [S chemise_eau.role] :

- **Nourrir.** On y cultive des algues et des bactéries, dans une eau enrichie en gaz carbonique et éclairée par des flashs intenses [S chemise_eau.eclairage, t33454126-009]. C'est la base de l'alimentation, à la place des grandes cultures [S t54418433-006]. En 2009, l'auteur y ajoutait de petits animaux, comme des crustacés [S sp-1316-087]. Voir [Population et vie à bord](17-population-et-vie-a-bord.md).
- **Protéger.** Elle arrête le rayonnement cosmique, même si l'on devait séparer le Moyeu du corps [S t57003057-010]. Ses habitants seraient alors aussi bien protégés que sur Terre [S fs-5749767-008].

Rien n'indique qu'elle serve à refroidir quoi que ce soit, en dehors d'un récit. Le projet la représente comme une eau verte et lumineuse derrière des parois épaisses et transparentes [E chemise_eau.aspect]. Ses cloisons et ses raccords ne sont pas décrits [D energie-l05].

> **Dans les récits.** Le plancher de l'hôpital en apesanteur laisse voir l'eau verte qui emmaillote le Moyeu [S t30547516-005]. Au fond d'une autre pièce, l'eau est au contraire limpide, formée de la vapeur condensée des centrales, et l'on voit l'espace au travers [S t30547516-053, t30547516-055]. Les deux images s'accordent mal ; la première convient mieux à une culture d'algues [D energie-c12].

## Ce que l'application montre

- **À l'œil nu**, le rayonnement du corps ne se voit pas. On dessine l'écorce noire et les passerelles. Les radiateurs supplémentaires, dont l'aspect est inconnu, ne sont pas dessinés, et l'écart est signalé [D energie-q01].
- **Une vue infrarouge**, parmi les calques de données, colore l'arche selon sa température [E energie-q06]. Les trois zones du tableau ci-dessus en fournissent l'échelle. Le corps y est montré à 15 °C, la valeur de l'auteur, et le simulateur affiche ce qui manque alors, 78 GW sur 200 [E energie-q07, evacuation_chaleur.temperature_affichee]. À 52 °C, le cylindre seul suffirait, mais une coque plus chaude que l'intérieur supposerait des pompes à chaleur, dont l'auteur ne parle pas [D evacuation_chaleur.temperature_200_gw]. Les pièces dont la température n'est pas connue, comme le bouclier d'eau ou le mât, restent en gris neutre [E energie-l07]. En vol libre, moteurs éteints, la corolle a plus de trois siècles pour refroidir [S t49830828-018]. Le corps lui-même n'est pas uniforme : d'après un texte de 2008, l'eau y descend d'un côté et remonte de l'autre, si bien que la paroi est « chaude » côté poupe et « froide » côté proue [S t16920902-033].
- **Le matelas de plasma, le miroir et les membranes**, présentés plus bas, ne sont pas dessinés : l'auteur ne les a jamais confirmés pour l'arche actuelle [D energie-q04].

## Historique

### Avant 2007 : la circulation thermohaline

En 2005, évacuer la chaleur est un « problème crucial » [S fs-303691-001]. L'arche a alors 50 km de long [S fs-303691-007] et devrait rayonner 1 TW, ce qui porterait sa coque à 26 °C [S fs-303691-009, fs-303691-011]. L'auteur juge cette température trop élevée, puisque rien à l'intérieur ne pourrait être plus froid [S fs-303691-013]. Il cherche à augmenter la surface d'échange, écarte un habitat en anneau qui aurait exigé un pompage énorme [S fs-333904-027], et imagine des passerelles servant de ponts thermiques [S fs-309411-010]. Il envisage aussi de protéger la coque du Soleil, par une forme légèrement biseautée ou un bouclier thermique arrière [S fs-300727-040, fs-300727-041].

Son idée est de se passer de pompes. Dans les tout premiers projets, représentés sur `sp-1063-05.png`, la saumure de lacs chauds descend par des conduites jusqu'à des sinus en forme de lentilles aplaties, puis remonte dans l'océan [S sp-1063-115, sp-1063-117, sp-1063-118]. Elle devait ressortir à 0 °C au pôle froid de l'arche [S fs-304115-031, fs-304115-032].

Le principe est le suivant. Une eau très salée, même chaude, reste plus dense qu'une eau froide ; elle coule donc d'elle-même [S fs-303691-025]. Le circuit de 2006, dessiné sur `t7798987-01.jpg`, fonctionnait ainsi :

1. Des écluses mènent l'eau de l'océan dans des lagunes, où elle chauffe jusqu'à 35 °C et se charge en sel jusqu'à 55 g/l [S t7798987-006, t7798987-007, t7798987-008].
2. Cette eau plonge entre les ballasts, à travers l'océan et la paroi, jusqu'aux **sinus thermohalins** : une nappe d'eau mince entre les torons et l'épiderme [S t7798987-009, sinus_thermohalin.definition].
3. Elle y cède sa chaleur à l'espace, est débarrassée de son sel, s'allège et remonte [S t7798987-010].

| Sinus thermohalins | Valeur | Source |
|---|---|---|
| Épaisseur d'eau | 2 à 5 m | [S sinus_thermohalin.epaisseur] |
| Température | 40 °C | [S sinus_thermohalin.temperature] |
| Salinité de l'eau descendante | 55 g/l | [S sinus_thermohalin.salinite] |
| Pression | 6 bars | [S sinus_thermohalin.pression] |
| Différence de pression motrice | environ 1 bar | [S sinus_thermohalin.pression_motrice] |

Le schéma de 2006 indique 120 bars dans les sinus, dix fois trop pour la centaine de mètres d'eau et de paroi qui les surmonte [S t7798987-030] [D energie-c11]. Ces sinus devaient aussi être accessibles aux humains et former une première protection contre le rayonnement cosmique [S sp-ce228-045, sp-ce228-047].

Le dessalement n'a jamais trouvé de solution. L'auteur a pensé à des micro-organismes qui stockeraient le sel et à une congélation de l'eau [S t43299857-003, t42071033-005]. Concentrer l'eau par évaporation aurait demandé de transformer l'arche en « barbecue géant » [S cs-40134-015]. En 2015, il abandonne l'idée [S t42071033-002, t42071033-003]. Elle conviendrait à un roman, écrit-il, « il suffit de ne pas faire le calcul » [S t43299857-004]. En 2019, il la dit encore « pas bien efficace » [S t58053251-062].

### 2007 : la machine à vapeur, puis l'induction

En mai 2007, l'auteur étudie une centrale classique : réacteur, vapeur, turbine et alternateur. C'est un point de départ, avec les techniques connues [S cs-47698-001]. Le schéma `t11770678-01.png` en donne les étapes.

| Étape | État de l'eau | Source |
|---|---|---|
| Entrée de la turbine | vapeur à 100 bars et 530 °C | [S t11770678-019, t11770678-020] |
| Après la première détente | 10 bars, puis réchauffe à 530 °C | [S t11770678-022, t11770678-023] |
| Sortie de turbine | vapeur à 0,02 bar et 20 °C, descendant par l'interparoi | [S cs-47475-079, t11770678-084] |
| Bas du circuit | condensée dans l'eau douce, sous 40 m d'eau, à 4 bars | [S t11770678-037, t11770678-044, t11770678-045] |
| Remontée | pompée à 250 bars jusqu'au Moyeu, où elle arrive à 1 bar | [S t11770678-049, t11770678-052] |

Le circuit restait volontairement à pression et température modérées, pour durer des siècles [S t11770678-018]. Le chauffage intermédiaire évitait que des gouttes n'abîment les turbines [S t11770678-024]. Le rendement total n'était que de 0,36 [S t11770678-067], pour 350 GW de fusion [S t11770678-068] et 85 t de vapeur par seconde [S t11770678-069]. Le mot « sinus » désignait alors une nappe d'eau douce en U, sous l'océan et sur ses côtés [S t11770678-079]. La vapeur s'y condensait et cédait sa chaleur à cette eau, dont une quantité égale s'évaporait dans l'interparoi pour donner la pluie ; l'écart de température n'était que de 5 °C [S t11770678-037, cs-47475-037, sp-722-037]. L'auteur remontre cette nappe en 2012, mais la coupe actuelle de la paroi ne lui laisse plus de place [S sinus_thermohalin.nappe_eau_douce] [D energie-q05].

Quelques jours plus tard, la conversion MHD remplace la turbine [S sp-765-001, t11770783-011]. L'eau ne change plus d'état et n'a plus besoin d'être très pure [S t11770783-012, t11770783-013]. Le schéma `t11770783-02.png` montre le nouveau circuit : un réacteur allongé entouré de bobines, deux échangeurs côte à côte, puis une boucle d'eau qui longe toute la paroi extérieure, poussée en bas par une pompe sans pièce mobile [S t11770783-042, t11770783-046, t11770783-051]. C'est un schéma de principe : la place et la forme des appareils n'y sont pas à prendre à la lettre.

Le rendement passe à 0,63 [S cs-47698-007], et l'eau de refroidissement nécessaire tombe de 85 à 42 m³/s [S evacuation_chaleur.eau_condensee]. En juin, l'auteur étudie aussi un réacteur sphérique à billes de deutérium, entouré d'un gaz qui arrêterait les neutrons ; il doute alors qu'un tore convienne [S sp-819-001, sp-819-005]. Le plasma y atteindrait un milliard de degrés et son enveloppe 3000 K [S t11773770-003, t11773770-008]. Cette piste est restée sans suite pour les centrales.

### 2008 : arrêter la chaleur des moteurs

Les moteurs de 2008, qui fonctionnaient en continu, perdaient une chaleur immense : jusqu'à 50 GW/m² [S cs-90078-014]. Aucune surface solide ne peut y résister [S cs-90077-009]. Un radiateur à 1500 K aurait dû couvrir dix kilomètres carrés pour chaque moteur ; à 20 000 K, 300 m² suffisaient, mais seul un plasma supporte cette température [S cs-86270-016, cs-86270-019, cs-86270-020]. L'auteur imagine deux barrières successives entre les moteurs et l'arche, dessinées sur `t14646171-02.png` :

- **Le matelas de plasma**, dit aussi couverture ou coussin de plasma. C'est une couche d'hydrogène ionisé, tenue par un champ magnétique de 0,8 T, à environ 20 000 K. Elle absorbe les rayons X, gamma et les neutrons, puis réémet leur énergie en ultraviolet, des deux côtés. Une perte soudaine d'opacité aurait été « assez catastrophique » [S cs-90077-026, matelas_plasma.definition, matelas_plasma.champ, moteur.plasma_absorbant].
- **Le miroir**, un film mince qui renvoie cet ultraviolet. Sa face arrière est noire, pour rayonner le peu qu'il absorbe, et le film défile pour être sans cesse régénéré [S miroir.definition]. Il ne devrait laisser passer que 4 × 10⁻⁸ du rayonnement, une performance hors d'atteinte aujourd'hui sur de grandes surfaces [S miroir.part_transmise, t14646172-034]. Deux surfaces successives rendraient l'exigence plus raisonnable [S t14646172-041].

L'épaisseur calculée pour le plasma, 10 m, est fausse d'un facteur dix : avec les données de l'auteur, il en faut 100 [S matelas_plasma.epaisseur] [D energie-c09].

En 2015, l'auteur garde l'idée comme une piste. Il remplace le miroir par des membranes étagées, une pour l'ultraviolet, une pour la lumière visible et une pour l'infrarouge [S miroir.membranes]. Il estime alors les pertes des moteurs proches d'un exawatt, cent fois la puissance totale retenue depuis [S evacuation_chaleur.pertes_propulsion] [D energie-c08]. Ces barrières ne sont plus mentionnées avec les tirs pulsés et le bouclier d'eau borée.

### 2007 à 2013 : refroidir par les torons

De 2007 à 2013, l'eau de refroidissement circule dans les torons, qui rayonnent à travers l'épiderme [S t16918106-038, t12062745-006]. Une étude de 2007 comptait 90 GW à évacuer ainsi et s'inquiétait déjà du gel [S fs-1240428-004, fs-1240428-006]. L'auteur note en 2008 que le bois mouillé conduit trop mal la chaleur [S t16919731-016]. En 2011, des radiateurs d'aluminium solidaires des peignes s'y ajoutent [S fs-3737342-019].

En juin 2013, il pose le problème à un participant. Le modèle est un tube de bois parcouru par l'eau, tourné pour moitié vers le vide, dessiné sur `t34629468-01.png` [S t34629468-006, t34633866-004]. Réponse : il faut 38 jours pour refroidir l'eau [S t34655458-001]. C'est « un réel problème » si l'on ne veut consacrer que 10 % de la surface au rayonnement [S t34667105-001]. Cette étude prépare l'abandon de 2015.

### Les centrales, de version en version

| Date | État | Source |
|---|---|---|
| avant 2007-05 | dans la corolle | [S t11770678-003] |
| 2007-05 | 12 unités au Moyeu, une par segment, au deutérium | [S sp-722-012, fs-3737342-014, cs-47475-005] |
| 2008-12 | deux anneaux de 12 capsules à chaque extrémité du cylindre, au deutérium et à l'hélium 3 ; 10,7 t d'hélium 3 par an | [S t16918106-008, t16918106-009, t16918106-027] |
| 2009-10 | 24 réacteurs, 130 GW électriques | [S sp-1316-037, sp-1316-038] |
| 2011-10 | proton et bore 11 | [S fs-3737342-001] |
| 2012-06 | 12 centrales, dont 3 suffisent | [S t30748051-005, t30748051-007] |

La part de l'entretien dans la dépense totale a beaucoup varié sous la plume de l'auteur : 1 % en 2006 [S t7640805-102], un millionième en 2013 [S fs-4477172-005], un cent-millième depuis 2016 [S t47345234-001]. Seul le dernier chiffre s'accorde avec ses énergies actuelles [D energie-c07].

## Ce qui reste ouvert

| Question | Renvoi |
|---|---|
| Quelle part de la coque les radiateurs couvrent-ils, et à quoi ressemblent-ils ? | [D energie-q01, energie-l03] |
| Quelle réaction les centrales brûlent-elles aujourd'hui ? | [D energie-q02] |
| Faut-il évacuer 100 ou 200 GW, et les fonds du corps y participent-ils ? | [D energie-q03] |
| Le matelas de plasma et les membranes sont-ils toujours prévus ? | [D energie-q04] |
| Reste-t-il une nappe d'eau douce sous l'océan ? | [D energie-q05] |
| Comment redémarrer les centrales après un arrêt complet ? | [D energie-l06] |
