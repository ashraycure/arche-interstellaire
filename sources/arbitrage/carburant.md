# Note au rédacteur : carburant, fusion et bilan de masse

Paramètres : `docs/arche/parametres/carburant.yaml`. Registre : `docs/arche/registres/carburant.yaml`.

## L'essentiel

- L'arche part à **400 Gt** et arrive à **20 Gt**. Le corps habité pèse 20 Gt, le bouclier carburant 380 Gt. Ce jeu date de septembre 2015 ; il est redonné en 2016, 2017, 2019 et 2022, et le schéma qui en découle est republié tel quel en 2026.
- Il est cohérent de bout en bout : masses, volumes, vitesses d'éjection, parts consommées, énergies et durées se retrouvent toutes par le calcul.
- Le bouclier est un bloc plein de **glace d'eau** (99 %), 410 km³, 8,2 km de long : un tronc de cône dans le creux avant du corps, un autre devant.
- L'eau n'est pas un combustible. C'est la **masse de réaction** : une petite quantité de matière fusible la chauffe, l'ionise, et la tuyère magnétique l'éjecte.
- Emporter vingt fois sa masse pour ralentir le jet économise environ 10 % d'énergie, donc de matière fusible, la ressource rare. D'où le titre de l'exposé de 2015, « une montagne de glace pour économiser l'énergie ».
- La fusion retenue est **deutérium-deutérium** à l'accélération (depuis juin 2019). Le deutérium est dans la glace, qui doit donc être enrichie.
- Au freinage, il faut une fusion sans neutrons : **proton-bore 11**, avec du bore 11 produit à bord. C'est une idée de mai 2026, à présenter comme une piste.
- La glace s'use vite : 84 % partent en A1, 12 % en A2, 5 % au freinage. En vol libre il reste 17 Gt, une dalle d'environ 240 m.
- Le même bloc sert de carburant, de blindage de proue, d'écran au rayonnement et de réserve d'eau.
- M1, M2 et Mc sont des noms d'états disparus : voir la chronologie.

## Plan proposé

Deux documents : « Bilan de masse » et « Bouclier carburant et fusion ». S'il n'en faut qu'un, garder cet ordre.

### A. Bilan de masse

1. **Le vocabulaire.** Masse sèche, masse utile, masse de structure, masse finale désignent la même chose : l'arche sans carburant (fs-308612-002, fs-1587641-001). « Matière sèche » (8 Gt, fs-4923218-003) est autre chose : la matière sans son eau.
2. **Le bilan actuel.** 20 + 380 = 400 Gt ; rapport 20 (t56725817-002, t56725817-004, t55774363-014, t49828372-010, t49828372-012, fs-5731383-008). 96 % d'eau pour l'ensemble (t52315876-004). Ordres de grandeur utiles au lecteur : trois ordres au-delà des plus grandes réalisations humaines (t41631265-002), une dizaine sous une sphère de Dyson (t52315876-005), plus de trois paquebots géants par passager (sn-blog-question-denergie-067, yt-cZlJAk8DUvQ-065).
3. **Pourquoi vingt fois sa masse.** Formule de base M₀/M = exp(2v/u), carré dû au freinage (t74556255-003, sp-1130-002, sn-arche-interstellaire-article-140, yt-cZlJAk8DUvQ-036, sn-blog-question-denergie-045) ; vérification relativiste sans effet (t10322165-001, t10322165-004, t10312270-011). Puis l'optimisation en deux temps : jet constant dilué en 2012 (t31320566-020, fs-4136719-036 à -038), jet égal à la vitesse du vaisseau en 2015 (t56725817-002, t49841064-009). Le tableau des rapports de masse selon r (pdf-t43183187-01-029 à -039, -050) montre que r ≈ 0,5 donne 20. Le détail des phases est chez « mission ».
4. **La masse au fil du voyage.** 400 Gt au départ, 81 à la fin de A1, 37 en vol libre, 20 à l'arrivée (paramètres déduits). L'allègement fait varier l'accélération (t49828372-009). Un tableau par phase convient ; donner la formule de chacune.
5. **De quoi sont faites les 20 Gt.** Deux découpages indépendants, à montrer côte à côte :
   - par pièce (2010-2013) : parois 11,3, océan et ce qu'il porte 8, atmosphère 0,7, Moyeu 0,002 devenu 0,13 (fs-4477172-030 à -036, t47933709-017, t57003057-033) ;
   - par matière (2009-2012) : eau 8,2, fibre végétale 6,6, bâti de carbone 3,1, silicates 1,3, solutés 0,2 (fs-2502327-003 à -011, fs-3790262-003 à -019, t31320566-050 à -053).

   Ils se recoupent, ce que le projet a établi et que l'auteur n'écrit pas : 6,6 + 2,8 + 1,9 = 11,3 (parois), dont 9,4 de torons humides ; 3,5 + 1,3 + 3,1 = 7,9 (océan et surnageant). « Eau lumineuse » se lit alors comme l'eau de la lumière centrale des torons.
   - Composition élémentaire hors silice : O 0,54, C 0,34, H 0,07, N 0,04 (t17486483-006, -009, -012, -015) ; silicium 3 % (sn-arche-de-gilgamesh-157). La comparaison aux glaces planétaires va au domaine construction.
6. **Pourquoi pas moins.** La masse vient de l'horizon visuel (yt-cZlJAk8DUvQ-051), de l'océan (fs-1015133-010), de la tension des parois (t57292985-002), non de la population (yt-cZlJAk8DUvQ-060, sn-blog-question-denergie-063). C'est la masse minimale d'une colonie durable (t69544138-003). La masse critique reste un programme ouvert (t47367513-001, -005). L'auteur demande de ne pas « fétichiser » 10 km et 20 Gt (yt-cZlJAk8DUvQ-056). La construction en tension allège (t58557802-002, fs-415137-035) ; une seule grande arche coûte moins que plusieurs petites (fs-1015133-004).
7. **Les pertes.** Évaporation d'environ 1 % par siècle (fs-4084655-007, t30749718-015), pas nulle parce que les parois sont vivantes (t30749718-016) ; ne pas perdre plus de quelques pour cent d'eau (t69540632-009, t69540632-008) ; seuil de danger à un dixième de la masse et 4 kg/m²/an (t14471860-004, t14471860-006) ; facteur limitant : l'eau plus que l'énergie (t30749718-018). La cible de recyclage de 1 % par millénaire (fs-3931615-004) porte sur autre chose, le recyclage interne.

### B. Bouclier carburant et fusion

1. **À quoi il sert.** Carburant et fluide propulsif (t55774363-016), protection de proue contre les chocs et le rayonnement (t56725817-007, t74556255-010, fs-5749767-003, fs-5752025-004), protection du Moyeu (t57003057-036), compensation d'une perte d'eau (t55774363-017, -018, fs-4136719-049), réserve de survie : une marge de 1 % ferait vivre l'arche des millions d'années moteurs éteints (t30749718-013, t38976009-046 à -050).
2. **Forme et cotes.** t55774363-037 à -043, pdf-t43183187-01-095 à -097, -117 et -118. Partie logée : 3100 m, de 500 à 5000 m de rayon. Partie extérieure : 5100 m, de 5000 à 4000 m. Le flanc extérieur est incliné de 11°, exactement la limite du cône d'ombre (t55774363-044). Passage du mât de 1 km (fs-4595978-004), bouclier compté parmi les tores (t58377840-002). Montrer le calcul du volume : 90 + 326 - 6 = 410 km³, et la masse volumique 927 kg/m³ qui en sort, celle de la glace.
3. **Attache et construction.** Organe attenant au mât (t37327240-002, fs-3338405-025) ; câbles vers la pointe de proue ou la sphère des métaux (t31322528-010, fs-4595042-028, t55774363-059) ; grands hexagones de glace (fs-4595042-027) ; blocs déplaçables un par un (t49830828-007, -008) ; aucun réservoir, le froid suffit (sp-694-013, sp-ce257-001, -007). Mains courantes sur la « banquise » (fs-4595042-031), galeries inspectables (fs-4536149-028). Le bouclier ne tourne pas avec le corps (premier message, 2006) ; une légère rotation de stabilisation est évoquée dans le texte de fs-4595042.
4. **Rester froid.** -60 °C au plus, pour éviter la sublimation (t56979229-008, t42071033-015, fs-4136719-041). Place à l'avant, à l'abri du corps et du bouclier d'eau (sp-867-027, sp-1246-004, t42071033-013).
5. **La glace qui s'use.** Parts par phase, puis formes dessinées par l'auteur : solide complet en A1, disque en A2, lame en B et A3 (t74653641-090 à -094, t74556255-062 à -067, pdf-t43183187-01-157, -159). Donner les épaisseurs déduites. Signaler que l'ordre de prélèvement n'est pas dit. Circuit : prélever à l'avant, extraire le deutérium, le loger dans un glaçon profilé, le convoyer à l'arrière (t63140159-002, -003).
6. **Le freinage.** Bouclier en poupe, corolle en proue (t74556255-011, fs-4595086-005, fs-4477172-023) ; proue sans protection, « pas très cohérent » ; bouclier aminci, donc arche plus fragile (t72960090-005). Raison ancienne : garder la glace au froid (fs-4477172-025).
7. **Quelle fusion.** Critères de choix : exothermique, peu de protons, deux réactifs, deux produits au moins (sp-article-fr-063 à -067). Le dilemme de vingt ans : noyaux abondants mais neutrons, ou réactions propres mais noyaux rares (sp-article-fr-074 à -080, t7640805-041 à -044). Pourquoi ni hélium 3 (t72947341-002, -003, t56809309-001 à -003, sp-950-012), ni tritium (fs-667789-006), ni proton-proton (t10157184-001, -002, sp-article-fr-068). Pourquoi le deutérium : abondant, facile à fusionner et à stocker (t56725817-021, t69212114-004, sp-996-002). Tableau des réactions : sn-arche-interstellaire-article-075 à -097, à garder en annexe comme données externes. Repères de température d'ignition : t33711338-014, -015, t30749718-004.
8. **Les neutrons apprivoisés.** Charge de deutérium dans une boule de neige (t56725817-016 à -018, t74653641-007) ; 1,7×10³⁸ neutrons (t74653641-030) ; 2,3 Gt de deutérium (déduit). Au freinage plus d'eau pour les arrêter : fusion sans neutrons (t74653641-027), bore 11 surgénéré (t74653641-028, -032, -033), bore 10 à emporter (t74653641-035 à -037). Dire l'objection de `carburant-q01` avec prudence : elle vient du projet.
9. **Une arche multi-carburant.** Prendre tous les noyaux fusibles qu'on trouve (t56725817-019, -020, sp-c288-012, cs-42289-002, fs-311581-002).
10. **Le pari.** Sans fusion en masse, pas de voyage (t75539719-006, t66377001-002, t72894185-001 et -002, t33711338-001, t53443648-002, t69212114-003). Seule source d'énergie retenue, faute de mieux (fs-3867051-001, -002, sp-article-fr-059).
11. **D'où vient le carburant.** En bref, renvoi à « construction » : accumulation pendant des siècles avant le départ (t70023496-006, t73867083-037, t38300570-023), quantité fixée par la vitesse et non par la distance (t73867083-038, t53563456-017), enrichissement à voir (t70023496-007).

## Chronologie

| Date | Masse de départ | Sans carburant | Carburant | Nature |
|---|---|---|---|---|
| 07-2005 | 4000 Gt | n. d. | n. d. | première version (fs-305899-005) |
| 09 à 11-2005 | n. d. | 100 à 200 Gt | 100 Gt | LiH, H, He-3 (fs-358425-003 à -005, fs-417094-014) |
| 02-2006 | près de 100 Gt | 55 puis 48 Gt | environ 40 Gt | glaces d'hydrogène, LiH, bore, deux anneaux (t7640805, t7764496) |
| 06-2006 | 62 Gt | 34 à 35 Gt | 21 Gt annoncées | D, Li, B (cs-18388, fs-667789) |
| 12-2006 | 50 Gt | 27 Gt | 22 Gt | hydrogène semi-lourd, surgénération (t10217496) |
| 02-2007 | 46 Gt | 25 Gt | 21 Gt | hydrogène lourd (sp-article-fr) |
| 11-2007 à mi-2012 | 36 à 36,5 Gt | 20 Gt | 16 à 16,5 Gt | deutérium, puis D et He-3 (sp-c19905, sp-1246, t16747939, fs-3866638) |
| 11-2011 | n. d. | 20 Gt | 27 Gt | essai p-B11 pur (fs-3795715) |
| 08-2012 à 2014 | 98,6 Gt | 20 Gt | 78,6 Gt | 16,5 Gt de bore 11 et 62,1 Gt d'eau (t31320566, fs-4595042) |
| 09-2015 à aujourd'hui | 400 Gt | 20 Gt | 380 Gt | glace d'eau, bore et lithium, puis deutérium (2019) |

Forme : culot arrière puis carburant à l'avant (2005) ; deux anneaux plats, un à chaque bout (11-2005 à 2008) ; un seul anneau à l'avant (cs-86270-003, 03-2008) ; corolles **M1 et M2** (04-2008 à 2013) ; cône plein **Mc** percé pour le mât (09-2013, fs-4595978-003, fs-4597112-022 et -037) ; double tronc de cône actuel (05-2015, t42071033-075).

- **M1** : carburant d'accélération, 57 %, 9,4 Gt, tronc de cône devant le corps. **M2** : carburant de freinage, 43 %, 7,0 Gt, tronc de cône logé dans le creux avant (sp-1246-001 à -038). Chacun fait de 12 pétales jointifs, épais de 472 m. Les parts viennent de exp(0,6) et exp(0,3).
- **Mc** : la masse totale de carburant, dans les formules (Mc/M = exp(2v/u) - 1, t38639623-002) comme sur les schémas de 2013. « VM2 » y est une erreur d'étiquette, corrigée par l'auteur (fs-4597112-008).
- Depuis 2015, plus de distinction : un bloc unique, « bouclier de glaces carburant ».

Fusion : multi-carburant (2005-2006) ; deutérium surgénéré (11-2006, mis en doute 02-2007, cs-42192-003, cs-42270-007) ; D-D (2007-2008) ; D-He3 (12-2008 à 2011) ; p-B11 (06-2012) ; bore et lithium (2017 à début 2019) ; deutérium (06-2019) ; deutérium puis bore 11 au freinage (05-2026).

## À écarter

- **Le premier message du fil** (t7640805) : édité en 2018, mais son texte est celui de février 2006. Rien de ses masses, de ses anneaux ni de ses vitesses n'est actuel.
- Les textes repris qui parlent encore de glaces d'hydrogène : t53525291 (2018), t17402603, t14212311, et les pages du wiki de 2012 (sn-arche-de-gilgamesh, sn-arche-interstellaire-article), qui mêlent 21 Gt, 16 Gt, D et He-3 alors que l'auteur est passé au bore.
- L'épaisseur de 600 m et la table des cratères (t7643043-015 à -019, fs-3927766-006 à -010) : calculées pour l'ancienne couche ; le sujet est chez « protection ».
- Les faits marqués `ancien` tirés de t56998013 : le schéma porte sur Epsilon Eridani, mais reste la référence ; seule la durée ne vaut pas pour Proxima.
- Les pastilles ou pellicules de deutérium ultra-dense (sp-1295-001, -011, sp-1293) : boutade et doute de l'auteur.
- Le borohydrure de lithium pour les panneaux (sp-1250) : candidat de 2008, sans suite.
- Les calculs CBFR et QED (t8804759) : d'un contributeur, pour une charge de 100 Gt.
- Les masses de vaisseaux d'énergie équivalente (sn-blog-question-denergie-036 à -042) : comparaisons, pas l'arche.
- « Une dizaine de Gt de bore 11 » (fs-4477172-006) : ordre de grandeur de conversation.
- Les récits (t30547516-083 à -086, t53432851-053 à -055, -065) : belles images de la « voûte » du bouclier et de ses feux de position, à citer comme fiction.

## Nomenclature

- `bouclier_carburant` : ajouter les alias « bouclier de glaces carburant », « bouclier de glace », « Fuel shield », « montagne de glace », Mc ; et, pour les états anciens, M1, M2, « corolle carburant », « anneaux de carburant », « corolle bouclier ».
- Créer `sphere_metaux` : trois écritures dans le dossier (`nouveau:metals sphere`, `nouveau:sphère de métaux`, `nouveau:Sphère des métaux`).
- « Eau lumineuse » (t31320566-052) : rattacher à `toron` et non à `source_lumineuse`.
- La « corolle » de 28 Gt de juin 2006 (t8818961-003 à -014) était faite de glace carburant : c'est le carburant, pas les moteurs.
- `nouveau:couverture de plasma`, `nouveau:couverture plasma`, `nouveau:matelas de plasma` : un seul élément, à tenir par « propulsion ».
- `nouveau:anneau abyssal`, `nouveau:lagune`, `nouveau:gangue` : états de 2005-2009, à traiter comme historique du corps.
- t33711467-010 et t10108701-003 : un corps humain de 80 kg, classé une fois sous `corps` par erreur.

## Pour les autres domaines

- **geometrie, sol** : les masses par pièce sont tenues ici seulement, sous `arche.masse_…`.
- **mission, propulsion** : vérifié à partir du schéma des configurations. Énergies 1,20, 0,91 et 2,00×10²⁶ J, soit 29, 22 et 49 % ; durées 379, 288 et 634 ans à 10 PW ; débits q = 2P/u² de 27, 10,5 à 2,2, puis 0,9 t/s. Tout concorde. En 2026 le texte dit 4500 km/s au freinage (t74653641-026), le schéma 4800 : avec 4500, le rapport de masse ne serait plus tout à fait 20.
- **propulsion** : le débit de 25 t/s (fs-4595042-022) vaut pour 78,6 Gt en un siècle ; il ressemble par hasard aux 27 t/s de la phase A1. Le bloc actuel a changé la position du centre de masse (fs-4595086-003).
- **protection** : bore 10, 2,9 Gt au départ (t74653641-035). À 4 % d'acide borique, l'eau ne porte que 0,7 % de bore, dont un cinquième de bore 10 dans le bore naturel : 2,9 Gt demanderaient environ 400 Gt d'eau, ou 2 000 si le bore n'est pas enrichi. L'auteur cite aussi des borohydrures, plus denses en bore. Contradiction ouverte : protection-c02. Proue nue au freinage (t74556255-011).
- **construction** : 40 t/s pendant 300 ans font 380 Gt, la masse du bouclier (t67018762-017). Le deutérium de l'accélération suppose de traiter 100 000 Gt de glace ordinaire, plus que l'astéroïde de 10¹⁶ kg de 2015. L'eau de mer à traiter (1,5 million de km³, t47933709-027) contient 5 à 6 Gt de bore 11, ce que demandent justement les 4,1×10²⁶ J du trajet.
- **energie** : 1 g/s pendant 100 millions d'années font 3 Gt et non 1 (fs-4092739-019). La centrale brûle « a priori le même combustible que la propulsion », p-B11 et Li, ou du deutérium (t53558015-002 à -004) : à dater d'avant 2019. Les 60 sphères d'hélium 3 (t16918106-014 à -029) relèvent de l'état de 2008.
- **variantes** : p-B11 pur (t31320566-022 à -024), carburant en deux étapes (sp-1130-004 à -006), essaims et élagage (t74556255-008 à -015).
