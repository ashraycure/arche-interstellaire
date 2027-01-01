"""Écrit scene.json : toutes les cotes, cases et réglages que le socle commun emploie.

Lit docs/arche/parametres/*.yaml, docs/arche/milieux/milieux.yaml et docs/arche/carte/releve-2020.csv.
Déterministe : mêmes entrées, même fichier, à l'octet près.

    python -X utf8 prototypes/commun/generer_scene.py
"""

import csv
import json
import math
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1] / "docs" / "arche"
OUTPUT = HERE / "scene.json"

# Paramètres recopiés de la documentation, avec leur identifiant, leur unité et leur confiance.
PARAMETER_IDS = """
corps.longueur corps.rayon corps.longueur_col corps.profondeur_fond corps.rayon_col corps.rayon_col_face_air
corps.profil_fond corps.sens_rotation corps.vitesse_angulaire
moyeu.longueur moyeu.rayon_exterieur moyeu.rayon_interieur
paroi_perimetrique.rayon_interieur paroi_perimetrique.epaisseur toron.diametre epiderme.couleur epiderme.relief
arche.position_pointe_poupe arche.position_cone_arriere arche.rayon_cone_arriere arche.position_bord_corolle
arche.position_bord_jupe arche.rayon_bord_jupe arche.rayon_hors_tout arche.position_fond_bouclier
arche.position_avant_bouclier_a1 arche.position_sphere_metaux
bouclier_carburant.rayon_base bouclier_carburant.rayon_avant bouclier_carburant.rayon_petit_bout
bouclier_carburant.diametre_evidement
corolle.nombre_petales corolle.angle_axe corolle.rayon_interieur corolle.couleur_allumee
petale.petit_cote petale.grand_cote petale.longueur petale.epaisseur petale.nombre_hexagones
petale.largeur_hexagone petale.decalage_angulaire moteur.largeur_alveole moteur.ouverture
mat.nombre_fuseaux mat.longueur_fuseau mat.nombre_poutres mat.diametre_poutre mat.rayon_bouts mat.rayon_renflement
cables.haubans_corolle_nombre cables.haubans_corolle_diametre proue.sphere_rayon
source_lumineuse.longueur source_lumineuse.rayon_dessin source_lumineuse.rayon_max_dessin
source_lumineuse.profil_eclairement source_lumineuse.rendu_plancher source_lumineuse.rendu_velum_chaud
source_lumineuse.temperature_couleur
ocean.rayon_surface ocean.profondeur sol.repere sol.orientation_nord_sud sol.degre_longitude
plateforme.largeur plateforme.pas_nord_sud plateforme.pas_est_ouest plateforme.orientation
plateforme.pavage_reference plateforme.pavage_decalage plateforme.altitude_sol plateforme.tirant_eau
plateforme.epaisseur_dalle bordure_plateforme.largeur bordure_plateforme.crete bordure_plateforme.ecart
bordure_plateforme.profil bordure.largeur
relief.nombre relief.hauteur relief.longitudes relief.largeur_base relief.longueur_crete relief.forme
""".split()

# Valeurs de banc d'essai : ni sourcées ni déduites, ce ne sont PAS des données de l'arche.
BENCH = {
    # Décalages entre pièces fixes et corps : règle de docs/arche/02-geometrie-et-rotation.md (geometrie-l03).
    "sternShift": (-200, "m ; recul de la corolle et du bouclier d'eau (02-geometrie, règle pour le modèle, geometrie-l03)"),
    "iceShift": (150, "m ; avance du bouclier de glace (02-geometrie, règle pour le modèle, geometrie-l03)"),
    "cutawayCenter": (-60, "degrés ; longitude du milieu du secteur ouvert"),
    "cutawayWidth": (60, "degrés ; largeur du secteur ouvert, imposée par le brief 2.1"),
    "cutawayLip": (20, "m ; lèvre laissée en place au-delà de la face air des fonds"),
    # Budget de rendu commun (brief 2.1, section 5)
    "airExtinction": (4e-5, "par mètre ; transmittance exp(-d x extinction)"),
    "airColor": ([0.55, 0.70, 0.95], "couleur linéaire du voile d'air"),
    "shadowMapSize": (2048, "pixels de côté ; une seule carte d'ombres"),
    "shadowWidth": (600, "m ; largeur de la carte d'ombres, centrée sous la caméra"),
    "shadowDepth": (1400, "m ; étendue de la carte d'ombres le long de la lumière, centrée sur le sol"),
    "msaaSamples": (4, "échantillons d'anticrénelage"),
    "lightIntensity": (3.14159265, "E0 en unités de rendu : un blanc diffus en pleine lumière renvoie une radiance de 1"),
    "lightColor": ([1.0, 0.975, 0.95], "couleur linéaire de la lumière du fuseau, proche de 6000 K"),
    "ambientIntensity": (0.9, "éclairement ambiant constant, mêmes unités que lightIntensity ; relevé de 0,35 à 0,9 après la première comparaison : sous-bois illisible"),
    "ambientColor": ([0.55, 0.70, 0.95], "couleur linéaire de l'ambiante, bleutée"),
    "spindleRadiance": (12, "radiance émise par le fuseau ; 1 = blanc de l'écran"),
    "engineRadiance": (4, "radiance des alvéoles de la corolle allumée"),
    "bloomThreshold": (1.0, "seuil du halo"),
    "bloomStrength": (0.35, "force du halo"),
    "exposure": (0.9, "exposition avant la courbe de tons"),
    "spaceLightDirection": ([-0.35, 0.45, -0.82], "direction VERS la lumière d'appoint de la scène extérieure, sans ombre portée"),
    "spaceLightIntensity": (1.2, "éclairement de cette lumière d'appoint"),
    "spaceAmbientIntensity": (0.12, "ambiante de la scène extérieure, hors du corps"),
    "environmentMapSize": (256, "pixels ; carte d'environnement cubique prise une fois, pour l'océan"),
    # Végétation (brief 2.1, section 5.4)
    "forestDensity": (400, "arbres par hectare dans les forêts"),
    "otherDensity": (40, "arbres par hectare ailleurs"),
    "lodFine": (150, "m ; maillage fin en deçà"),
    "lodMedium": (800, "m ; maillage moyen en deçà"),
    "lodLow": (4000, "m ; croix de deux plans en deçà, rien au-delà"),
    "treeHeight": (16, "m ; hauteur des maillages d'arbre à l'échelle 1"),
    "treeScale": ([0.6, 1.4], "échelle des arbres, minimum et maximum"),
    "treeBlock": (120, "m ; côté des blocs qui subdivisent une case d'arbres"),
    "treeJitter": (0.8, "part du pas de la grille laissée au hasard"),
    "levelRings": ({"A": 0, "B": 2}, "couronnes de voisines autour de la case de base ; C = toutes les terres"),
    "treeClearings": ([["CH-05-09", 0, 0, 7]], "case, est, nord, rayon (m) : pas de tronc là où passe la caméra"),
    "leafColor": ([1.0, 1.0, 1.0], "feuillage : blanc, à multiplier par la teinte de la case"),
    "trunkColor": ([0.9, 0.55, 0.4], "tronc, avant multiplication par la teinte"),
    "billboardSize": (128, "pixels ; texture des arbres lointains"),
    # Océan : quatre vagues de Gerstner. wavesAround = nombre de crêtes sur le tour (entier : le motif se referme).
    "waves": ([
        {"wavesAround": 780, "alongAxis": 0.050, "amplitude": 0.34, "steepness": 0.45},
        {"wavesAround": 1180, "alongAxis": -0.140, "amplitude": 0.20, "steepness": 0.40},
        {"wavesAround": -1500, "alongAxis": 0.330, "amplitude": 0.11, "steepness": 0.35},
        {"wavesAround": 3300, "alongAxis": 0.270, "amplitude": 0.06, "steepness": 0.30},
    ], "crêtes sur le tour (signe = sens), nombre d'onde le long de l'axe (rad/m), amplitude (m), cambrure (0 à 1)"),
    "gravity": (9.81, "m/s² ; pour la vitesse des vagues"),
    "waveFade": ([350, 750], "m ; distance au centre du maillage proche où les vagues s'éteignent"),
    "oceanPatchHalf": (800, "m ; demi-côté du maillage proche de l'océan"),
    "oceanPatchStep": (1.0, "m ; maille au centre du maillage proche"),
    "oceanPatchCells": (80, "mailles par demi-côté"),
    "oceanDeepColor": ("#06344a", "teinte de l'eau profonde"),
    "oceanShallowColor": ("#2a8c8c", "teinte de l'eau peu profonde"),
    "oceanSpeed": (50, "m/s ; vitesse du trajet de l'océan"),
    # Objets de l'hexagone détaillé
    "personHeight": (1.75, "m ; silhouette humaine"),
    "targetSize": (1.0, "m ; côté d'une mire"),
    "targetStripe": (0.01, "m ; largeur d'une rayure"),
    "detailTrees": (200, "arbres de l'hexagone détaillé"),
    "detailClearing": (25, "m ; rayon sans arbre autour de la silhouette"),
    "detailApproach": ([-90, 60, 90], "couloir d'approche sans arbre : azimut depuis le nord (degrés), demi-angle, longueur (m)"),
    "detailBuildings": ([
        # est, nord, largeur est-ouest, largeur nord-sud, hauteur (m), rotation (degrés)
        [38, 12, 9, 7, 3, 0], [46, -14, 12, 8, 6, 12], [60, 22, 14, 14, 10, -8], [78, -6, 20, 12, 15, 5],
        [95, 35, 16, 16, 22, 0], [118, 4, 18, 18, 30, 20], [52, 48, 10, 8, 4, -15], [84, -42, 24, 10, 8, 30],
    ], "bâtiments : est, nord, largeur, profondeur, hauteur, rotation"),
    "cityBlocks": ({"pitch": 46, "size": [18, 36], "height": [4, 30], "radius": 370},
                   "ville en blocs simples : pas de la trame, côtés, hauteurs, rayon (m)"),
    "reliefTerraces": (9, "terrasses par versant des reliefs"),
    "reliefNoise": (28, "m ; irrégularité des versants"),
    "rockColor": ("#8b867c", "roche des abrupts"),
    "cityColors": (["#d9d2c4", "#c8bfae", "#b9c2c9", "#e2ddd2"], "façades de la ville"),
    "petalCellRim": (10, "m ; largeur de la bordure d'un grand hexagone de la corolle"),
    "petalCellDepth": (30, "m ; enfoncement des cellules dans le pétale"),
    "slabFloorDepth": (40, "m ; fond sombre du pétale, sous les cellules"),
    # Finesse des maillages
    "tessellation": ({
        "aroundStep": 1, "hullAlong": 20, "capRings": 32, "columnAlong": 8, "spindleAlong": 16,
        "iceAround": 180, "iceAlong": 8, "sphere": [64, 32], "mastSides": 12, "mastAlong": 48, "cableSides": 8,
        "tile": 8, "detailTile": 16, "reliefAlong": 160, "reliefAcross": 54, "oceanAlong": 24, "borderAcross": 2,
    }, "nombre de mailles ; aroundStep en degrés"),
    "materials": ({
        "hull": ["#0b0b0c", 0.95, 0.0, "exterior"],
        "hull-cap": ["#0d0d0e", 0.95, 0.0, "exterior"],
        "hull-cut": ["#8a5a1e", 0.9, 0.0, "exterior"],
        "water-cut": ["#0f4c66", 0.3, 0.0, "exterior"],
        "neck": ["#2b2c30", 0.8, 0.0, "exterior"],
        "hub": ["#55585e", 0.6, 0.3, "exterior"],
        "water-shield": ["#8d9196", 0.7, 0.0, "exterior"],
        "ice": ["#cfe2ee", 0.35, 0.0, "exterior"],
        "mast": ["#6d7076", 0.6, 0.2, "exterior"],
        "cable": ["#3a3c40", 0.7, 0.2, "exterior"],
        "metal": ["#a8a39a", 0.35, 0.9, "exterior"],
        "petal": ["#b9bcc0", 0.7, 0.1, "exterior"],
        "petal-cell": ["#ffffff", 1.0, 0.0, "exterior"],
        "cap-air": ["#8fb6dc", 0.9, 0.0, "interior"],
        "column-air": ["#9fb4c8", 0.9, 0.0, "interior"],
        "spindle": ["#fff6ea", 1.0, 0.0, "interior"],
        "ocean": ["#0d5673", 0.08, 0.0, "interior"],
        "ground": ["#ffffff", 0.95, 0.0, "interior"],
        "border": ["#6f8a45", 0.95, 0.0, "interior"],
        "relief": ["#ffffff", 0.95, 0.0, "interior"],
        "building": ["#d9d2c4", 0.8, 0.0, "interior"],
        "person": ["#b0432e", 0.8, 0.0, "interior"],
        "target": ["#ffffff", 0.9, 0.0, "interior"],
        "target-space": ["#ffffff", 0.9, 0.0, "exterior"],
        "tree": ["#ffffff", 0.95, 0.0, "interior"],
    }, "couleur sRGB, rugosité, métal, éclairage ; une couleur par instance ou par sommet multiplie la couleur du matériau"),
    "ridgeHeight": (0.9, "m ; flèche des bourrelets de la coque, rendus par le matériau"),
    "ridgeFade": ([150, 1200], "m ; distance où les bourrelets s'estompent puis disparaissent"),
    "flight": ({"speedPerDistance": 0.6, "minSpeed": 0.5, "maxSpeed": 9000, "smoothing": 0.18, "mouse": 0.0022,
                "wheel": 1.15, "boost": 4, "floor": 0.4, "rollReturn": 2.5},
               "vol libre : vitesse par mètre de distance à l'obstacle, bornes (m/s), lissage (s), souris (rad/px), etc."),
}

COMPARTMENT_LABELS = {"chaud_humide": "chaud et humide", "tempere": "tempéré et froid", "chaud_sec": "chaud et sec"}
# Case de référence de chaque bloc du pavage (note de plateforme.pavage_reference) : colonne, rangée.
REFERENCE_CELLS = {
    "chaud et humide": (1, 6), "tempéré et froid": (3, 6),
    "chaud et sec, moitié ouest": (2, 6), "chaud et sec, moitié est": (9, 6),
}
FOREST_BIOMES = {
    "foret_tropicale_humide", "mangrove", "coniferes_tropicaux", "foret_tropicale_seche",
    "foret_temperee_feuillue", "foret_temperee_coniferes", "taiga",
}
BARE_BIOMES = {"desert", "glace"}
NATURE_COLORS = {"ocean": "#0d5673", "eau_douce": "#1f7f8f", "ilot": "#7c9a55", "ville": "#9a958c"}
DETAIL_CELL = "CH-06-04"
FOREST_CELL = "CH-05-09"


def load_parameters():
    found = {}
    for path in sorted((DOCS / "parametres").glob("*.yaml")):
        for item in yaml.safe_load(path.read_text(encoding="utf-8"))["parametres"]:
            found[item["id"]] = item
    missing = [name for name in PARAMETER_IDS if name not in found]
    if missing:
        raise SystemExit("Paramètres introuvables : " + ", ".join(missing))
    return {
        name: {"value": found[name]["valeur"], "unit": found[name].get("unite", ""), "confidence": found[name]["confiance"]}
        for name in PARAMETER_IDS
    }


def wrap(longitude):
    return (longitude + 180) % 360 - 180


def load_cells(value, colors):
    """Recale chaque case sur un pavage exact, dans le bloc de sa case de référence."""
    degree = value("sol.degre_longitude")
    step_east, step_north = value("plateforme.pas_est_ouest"), value("plateforme.pas_nord_sud")
    references = {name: center for name, center in value("plateforme.pavage_reference")}
    shifts = dict(value("plateforme.pavage_decalage"))
    cells = []
    with open(DOCS / "carte" / "releve-2020.csv", encoding="utf-8", newline="") as stream:
        for row in csv.DictReader(stream):
            label = COMPARTMENT_LABELS[row["compartiment"]]
            shift = shifts[label]
            on_grid = bool(row["rangee"])
            if on_grid:
                column, rank = int(row["colonne"]), int(row["rangee"])
                block = label
                if label == "chaud et sec":
                    block += ", moitié ouest" if column <= 6 else ", moitié est"
                ref_column, ref_rank = REFERENCE_CELLS[block]
                ref_longitude, ref_x = references[block]
                offset = 0.5 if (column - ref_column) % 2 else 0.0
                longitude = ref_longitude + shift + (column - ref_column) * step_east / degree
                x = ref_x + (ref_rank - offset - rank) * step_north
            else:
                longitude = float(row["longitude"]) + shift
                x = float(row["distance_equateur"])
            biome, nature = row["biome"], row["nature"]
            if nature != "terre" or biome in BARE_BIOMES:
                density = 0
            else:
                density = BENCH["forestDensity" if biome in FOREST_BIOMES else "otherDensity"][0]
            cells.append({
                "id": row["identifiant"], "lon": round(wrap(longitude), 4), "x": round(x, 2), "nature": nature,
                "biome": biome, "color": colors[biome] if biome else NATURE_COLORS[nature],
                # Le relief a son propre maillage ; l'eau n'a pas de plate-forme.
                "tile": nature in ("terre", "ilot", "ville"), "onGrid": on_grid, "scale": 1, "density": density,
            })
    fit_floating_tiles(cells, degree, value("plateforme.largeur") / 2)
    return cells


def hexagon_gauge(east, north):
    """Distance « hexagonale » : vaut 1 sur le bord d'un hexagone de rayon 1, sommets à l'est et à l'ouest."""
    east, north = abs(east), abs(north)
    return max(north / (math.sqrt(3) / 2), east + north / math.sqrt(3))


def fit_floating_tiles(cells, degree, radius):
    """Réduit un objet hors pavage pour qu'il ne chevauche aucune plate-forme déjà posée."""
    placed = [cell for cell in cells if cell["tile"] and cell["onGrid"]]
    for cell in (c for c in cells if c["tile"] and not c["onGrid"]):
        scale = 1.0
        for other in placed:
            gauge = hexagon_gauge(wrap(cell["lon"] - other["lon"]) * degree, cell["x"] - other["x"]) / radius
            scale = min(scale, gauge - other["scale"])
        cell["scale"] = math.floor(scale * 1000) / 1000
        if cell["scale"] < 0.4:
            raise SystemExit(f"{cell['id']} : plus de place ({cell['scale']})")
        placed.append(cell)


def petal_cells(value):
    """Place exactement petale.nombre_hexagones centres dans le trapèze, colonnes dans le sens de la longueur."""
    target = value("petale.nombre_hexagones")
    length, inner, outer = value("petale.longueur"), value("petale.petit_cote") / 2, value("petale.grand_cote") / 2
    width = value("petale.largeur_hexagone")
    while width > 0:
        column_step = width * math.sqrt(3) / 2
        for phase in range(0, 100):
            centers = []
            for column in range(-8, 9):
                across = column * column_step
                start = (phase / 100 + (0.5 if column % 2 else 0)) % 1
                for rank in range(0, int(length / width) + 2):
                    along = (start + rank) * width
                    if along < length and abs(across) < inner + (outer - inner) * along / length:
                        centers.append([round(across, 2), round(along, 2)])
            if len(centers) == target:
                return {"width": width, "centers": centers}
        width -= 1
    raise SystemExit("Pavage du pétale introuvable")


def build_views():
    """Vues et trajets. Un point se donne en : surface [longitude, x, altitude], cell + offset [est, nord, altitude],
    cartesian [x, y, z], polar [x, r, longitude], ou anchor (point nommé calculé par le module).
    L'altitude se compte depuis l'océan pour surface, depuis le sol de la plate-forme pour cell."""
    shore = "CS-06-04"
    views = [
        ("ensemble-45km", "exterieur", "Ensemble, à 45 km", {"polar": [-22800, 38800, -66]}, {"cartesian": [0, 0, 0]}, "axis", 45),
        ("petale-bord", "exterieur", "Bord d'un pétale", {"anchor": "petalEdgeEye"}, {"anchor": "petalEdge"}, "axis", 50),
        ("coque-50m", "exterieur", "Coque, à 50 m", {"polar": [1200, 5050, -115]}, {"polar": [1420, 5000, -113.2]}, "outward", 55),
        ("hexagone-300m", "exterieur", "Hexagone détaillé, vu de 300 m",
         {"cell": DETAIL_CELL, "offset": [-210, -60, 205]}, {"cell": DETAIL_CELL, "offset": [30, 0, 5]}, "inward", 50),
        ("silhouette-pied", "exterieur", "Pied de la silhouette, à 1,7 m du sol",
         {"cell": DETAIL_CELL, "offset": [-3, -0.6, 1.7]}, {"cell": DETAIL_CELL, "offset": [0, 0, 0.45]}, "inward", 55),
        ("mire-sol", "exterieur", "Mire du sol, à 0,5 m", {"anchor": "groundTargetEye"}, {"anchor": "groundTarget"}, "inward", 60),
        ("mire-sphere", "exterieur", "Mire de la sphère des métaux, à 0,5 m", {"anchor": "sphereTargetEye"},
         {"anchor": "sphereTarget"}, "axis", 60),
        ("sol-nord", "interieur", "Au sol à l'équateur, vers le nord", {"surface": [15.5, 0, 4.9]}, {"surface": [15.5, 200, 12]}, "inward", 60),
        ("sol-est", "interieur", "Au sol à l'équateur, vers l'est", {"surface": [15.5, 0, 4.9]}, {"surface": [17.8, 0, 16]}, "inward", 60),
        ("relief-2000m", "interieur", "À 2000 m d'altitude, près d'un relief", {"surface": [22, -1500, 2000]},
         {"surface": [-4, 600, 700]}, "inward", 60),
        ("ocean-rive", "ocean", "Rive, 2 m au-dessus de l'eau", {"cell": shore, "offset": [403, 160, -1.2]},
         {"cell": shore, "offset": [763, 10, 16]}, "inward", 60),
        ("ocean-300m", "ocean", "300 m au-dessus d'un bord de plate-forme", {"cell": shore, "offset": [250, -120, 297]},
         {"cell": shore, "offset": [520, 120, 0]}, "inward", 55),
        ("foret-sol", "vegetation", "En forêt, à 1,7 m", {"cell": FOREST_CELL, "offset": [0, 0, 1.7]},
         {"cell": FOREST_CELL, "offset": [40, 30, 4]}, "inward", 60),
        ("foret-canopee", "vegetation", "30 m au-dessus du couvert", {"cell": FOREST_CELL, "offset": [-60, -80, 50]},
         {"cell": FOREST_CELL, "offset": [300, 220, 12]}, "inward", 60),
        ("foret-1500m", "vegetation", "À 1500 m d'altitude, tout le tour en vue", {"cell": FOREST_CELL, "offset": [-2300, 1100, 1500]},
         {"cell": FOREST_CELL, "offset": [500, 0, 350]}, "inward", 70),
    ]
    keys = ("id", "group", "label", "position", "target", "up", "fov")
    paths = [
        {"id": "trajet-exterieur", "group": "exterieur", "label": "De 45 km à la silhouette, par l'ouverture", "mode": "approach",
         "focus": {"cell": DETAIL_CELL, "offset": [0, 0, 1.1]},
         "keys": [
             {"u": 0, "position": {"polar": [-22800, 38800, -66]}, "target": {"cartesian": [0, 0, 0]}, "up": "axis", "fov": 45},
             {"u": 0.22, "position": {"polar": [-3600, 17000, -66]}, "target": {"polar": [0, 1500, 0]}, "up": "axis", "fov": 48},
             {"u": 0.42, "position": {"polar": [300, 5400, -62]}, "target": {"cell": DETAIL_CELL, "offset": [0, 0, 0]}, "up": "inward", "fov": 52},
             {"u": 0.60, "position": {"cell": DETAIL_CELL, "offset": [-900, -200, 1400]}, "target": {"cell": DETAIL_CELL, "offset": [0, 0, 0]}, "up": "inward", "fov": 55},
             {"u": 0.80, "position": {"cell": DETAIL_CELL, "offset": [-75, -22, 45]}, "target": {"cell": DETAIL_CELL, "offset": [8, 0, 2]}, "up": "inward", "fov": 55},
             {"u": 1, "position": {"cell": DETAIL_CELL, "offset": [-4, -0.8, 1.7]}, "target": {"cell": DETAIL_CELL, "offset": [0, 0, 1]}, "up": "inward", "fov": 55}]},
        {"id": "trajet-interieur", "group": "interieur", "label": "Vol de drone, du sol au voisinage du fuseau", "mode": "surface",
         "keys": [
             {"u": 0, "position": [15.5, 0, 4.9], "target": [17.8, 0, 16], "fov": 60},
             {"u": 0.25, "position": [20, 250, 60], "target": [27, 500, 90], "fov": 60},
             {"u": 0.55, "position": [42, 1100, 900], "target": [62, 300, 500], "fov": 62},
             {"u": 0.8, "position": [75, 1700, 2600], "target": [110, -300, 2500], "fov": 65},
             {"u": 1, "position": [100, 1500, 3700], "target": [140, -700, 3500], "fov": 65}]},
        {"id": "trajet-ocean", "group": "ocean", "label": "Vol à 10 m de l'eau, 50 m/s", "mode": "cruise",
         "start": {"lon": -58.5, "x": 1632, "altitude": 10}, "lookAhead": 300, "lookAltitude": 14, "fov": 60},
        {"id": "trajet-vegetation", "group": "vegetation", "label": "De la forêt à 1500 m d'altitude", "mode": "cell",
         "cell": FOREST_CELL,
         "keys": [
             {"u": 0, "position": [0, 0, 1.7], "target": [40, 30, 4], "fov": 60},
             {"u": 0.15, "position": [0, 0, 5], "target": [42, 32, 8], "fov": 60},
             {"u": 0.35, "position": [0, 0, 42], "target": [120, 90, 20], "fov": 60},
             {"u": 0.55, "position": [-60, -80, 50], "target": [300, 220, 12], "fov": 60},
             {"u": 1, "position": [-2300, 1100, 1500], "target": [500, 0, 350], "fov": 70}]},
    ]
    return [dict(zip(keys, view)) for view in views], paths


def dump(data):
    """JSON lisible et fusionnable : une entrée par ligne."""
    compact = lambda value: json.dumps(value, ensure_ascii=False, separators=(", ", ": "))
    sections = []
    for key, value in data.items():
        if isinstance(value, dict) and value:
            body = ",\n".join(f"  {compact(name)}: {compact(item)}" for name, item in value.items())
            sections.append(f"{compact(key)}: {{\n{body}\n }}")
        elif isinstance(value, list) and value:
            body = ",\n".join("  " + compact(item) for item in value)
            sections.append(f"{compact(key)}: [\n{body}\n ]")
        else:
            sections.append(f"{compact(key)}: {compact(value)}")
    return "{\n " + ",\n ".join(sections) + "\n}\n"


def main():
    parameters = load_parameters()
    value = lambda name: parameters[name]["value"]
    biomes = yaml.safe_load((DOCS / "milieux" / "milieux.yaml").read_text(encoding="utf-8"))["milieux"]
    colors = {biome["id"]: biome["aspect"]["couleur_ete"] for biome in biomes}
    cells = load_cells(value, colors)
    views, paths = build_views()
    data = {
        "format": 1,
        "notice": "Fichier produit par generer_scene.py, à ne pas modifier à la main. « parameters » vient de docs/arche/parametres ; "
                  "« bench » n'est fait que de valeurs de banc d'essai, qui ne sont pas des données de l'arche.",
        "parameters": parameters,
        "bench": {name: {"value": item, "note": note} for name, (item, note) in BENCH.items()},
        "detailCell": DETAIL_CELL,
        "forestCell": FOREST_CELL,
        "petalPaving": petal_cells(value),
        "views": views,
        "paths": paths,
        "cells": cells,
    }
    OUTPUT.write_text(dump(data), encoding="utf-8", newline="\n")
    print(f"scene.json : {len(parameters)} paramètres, {len(cells)} cases, "
          f"{sum(c['tile'] for c in cells)} plates-formes, {len(views)} vues, {len(paths)} trajets")
    print(f"pétale : {len(data['petalPaving']['centers'])} hexagones de {data['petalPaving']['width']} m")
    print("objets réduits :", ", ".join(f"{c['id']} {c['scale']}" for c in cells if c["scale"] < 1) or "aucun")


if __name__ == "__main__":
    main()
