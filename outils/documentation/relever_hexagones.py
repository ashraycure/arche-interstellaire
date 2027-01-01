"""Relève les hexagones de la carte du sol de 2020 et contrôle le relevé en redessinant la carte.

Entrée : sources/hfr/medias/t58487733-07.png (carte déroulée sans légende),
docs/arche/parametres/sol.yaml (îlots absents de la carte de 2020, position de la ville, bordures).
Sortie : docs/arche/carte/releve-2020.csv, une ligne par hexagone, et docs/arche/carte/releve-2020.png,
l'original au-dessus de la carte redessinée à partir du seul fichier CSV. La carte du projet s'en déduit :
refaire_carte.py.

Le pavage est régulier dans chaque compartiment ; il est décrit par la table BLOCKS, relevée sur
l'image. Chaque case reçoit la couleur dominante de ses pixels, ramenée à un milieu par la table
COLORS, qui donne aussi les teintes vues à travers la tente froide (gris à 40 %) et les voiles.
Les objets posés hors du pavage (îlots, ville, champs de glace, îles du lac) sont cherchés à part.

Dépend de Pillow et de NumPy, en plus de PyYAML.
"""

import argparse
import collections
import csv
import io
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))

from commun_doc import DOCS, ROOT, load_yaml

MEDIA = ROOT / "sources" / "hfr" / "medias"
SOURCE = MEDIA / "t58487733-07.png"
FOLDER = DOCS / "carte"
TABLE = FOLDER / "releve-2020.csv"
CONTROL = FOLDER / "releve-2020.png"

# Échelle de l'image : 1 857 pixels pour 360°, 590 pixels pour 10 km ; l'équateur est à y = 298.
MAP_WIDTH, MAP_WEST, EQUATOR, PIXELS_PER_KM = 1857, -60.0, 298.0, 59.0
COLUMN_STEP, ROW_STEP, FIRST_ROW = 42.77, 49.3, 53.0
HEX_WIDTH = 57.0
HEX_AREA_KM2 = 3 * math.sqrt(3) / 8 * 0.96 ** 2

# Compartiment, préfixe, abscisse et numéro de la première colonne, dernière colonne,
# parité des colonnes de 11 hexagones (les autres en ont 10, décalées d'un demi-pas).
BLOCKS = [
    ("chaud_humide", "CH", 330.2, 0, 13, 1),
    ("tempere", "TF", 929.2, 0, 14, 1),
    ("chaud_sec", "CS", 1569.5, 0, 6, 0),
    ("chaud_sec", "CS", 32.5, 7, 13, 1),
]
# Colonnes qui sont un flanc de relief : (compartiment, colonne) -> relief, flanc, milieu.
FLANKS = {
    ("chaud_humide", 0): ("0°", "est", "foret_tropicale_humide"),
    ("chaud_humide", 13): ("120° est", "ouest", "foret_tropicale_humide"),
    ("tempere", 0): ("120° est", "est", "foret_temperee_feuillue"),
    ("tempere", 14): ("120° ouest", "ouest", "prairie_montagne"),
    ("chaud_sec", 0): ("120° ouest", "est", "mediterraneen"),
    ("chaud_sec", 13): ("0°", "ouest", "desert"),
}
# Classe -> couleurs sur la carte. La première sert à redessiner ; les suivantes sont des teintes.
COLORS = {
    "ocean": [(51, 51, 153), (82, 82, 143), (82, 61, 122), (72, 82, 122), (92, 51, 122)],
    "eau_douce": [(143, 143, 255), (137, 137, 204), (145, 155, 204), (155, 134, 204)],
    "foret_tropicale_humide": [(0, 81, 0)],
    "mangrove": [(9, 115, 9), (0, 128, 0), (31, 143, 0), (38, 133, 7)],
    "savane_tropicale": [(164, 158, 19)],
    "savane_inondee": [(100, 139, 100), (111, 152, 80)],
    "coniferes_tropicaux": [(107, 132, 43)],
    "foret_tropicale_seche": [(128, 128, 0)],
    "foret_temperee_feuillue": [(155, 220, 82), (165, 196, 66)],
    "foret_temperee_coniferes": [(51, 153, 51)],
    "toundra": [(150, 209, 195), (141, 176, 168)],
    "taiga": [(0, 98, 89), (51, 110, 104)],
    "glace": [(186, 223, 226), (163, 185, 187)],
    "prairie_temperee": [(246, 234, 100)],
    "mediterraneen": [(134, 107, 144)],
    "desert": [(178, 106, 72), (193, 95, 58)],
    "ilot": [(128, 128, 128)],
    "bordure": [(204, 255, 102), (204, 153, 0)],
    "biseau": [(245, 251, 255), (178, 178, 178)],
    "flanc:foret_tropicale_humide": [(3, 100, 8), (15, 87, 46), (43, 111, 37), (33, 121, 6), (43, 115, 76), (7, 104, 13),
                                     (1, 103, 1), (6, 101, 15), (0, 96, 0), (0, 101, 0), (37, 124, 10), (65, 133, 61), (5, 97, 16)],
    "flanc:desert": [(209, 90, 6), (177, 80, 37), (158, 87, 46), (199, 139, 68), (204, 108, 12), (214, 96, 10), (188, 97, 16),
                     (197, 100, 8), (210, 121, 54), (203, 106, 9)],
    "flanc:foret_temperee_feuillue": [(148, 197, 8), (122, 158, 46), (150, 186, 76), (152, 201, 13), (152, 201, 7)],
    "flanc:prairie_montagne": [(199, 216, 122), (167, 175, 122), (158, 194, 153), (197, 245, 153), (202, 219, 126), (190, 198, 146),
                               (203, 222, 119), (192, 216, 105)],
    "flanc:mediterraneen": [(130, 105, 145), (109, 90, 147), (134, 109, 150), (125, 101, 145)],
}
LAND = [name for name in COLORS if name not in ("ocean", "eau_douce", "ilot", "bordure", "biseau", "glace") and ":" not in name]
CLASSES = list(COLORS)
# Cartes de détail légendées : colonnes concernées et décalage approché par rapport à la carte d'ensemble.
DETAILS = [
    ("t58487733-04.png", "CH", 1, 12, 415, 198),
    ("t58487733-05.png", "TF", 1, 13, -185, 198),
    ("t58487733-06.png", "CS", 1, 6, -823, 196),
    ("t58487733-06.png", "CS", 7, 12, 1057, 198),
]
FIELDS = ["identifiant", "compartiment", "rangee", "colonne", "longitude", "distance_equateur", "nature", "biome", "confiance", "remarque"]


def longitude_of(x):
    value = (MAP_WEST + x * 360 / MAP_WIDTH + 180) % 360 - 180
    return round(value, 1)


def x_of(longitude):
    return ((longitude - MAP_WEST) % 360) / 360 * MAP_WIDTH


def distance_of(y):
    return int(round((EQUATOR - y) / PIXELS_PER_KM * 100)) * 10


def y_of(distance):
    return EQUATOR - distance / 1000 * PIXELS_PER_KM


def classify(image):
    """Numéro de classe de chaque pixel, -1 pour les traits et les couleurs mêlées."""
    result = np.full(image.shape[:2], -1)
    for number, name in enumerate(CLASSES):
        for color in COLORS[name]:
            near = np.abs(image - np.array(color)).max(axis=2) <= 3
            result[near & (result < 0)] = number
    return result


def hexagon_offsets(scale):
    """Pixels d'un hexagone centré, côtés plats en haut et en bas."""
    radius = HEX_WIDTH / 2 * scale
    reach = int(radius) + 1
    return np.array([(dy, dx) for dy in range(-reach, reach + 1) for dx in range(-reach, reach + 1)
                     if abs(dy) <= radius * math.sqrt(3) / 2 and abs(dx) * math.sqrt(3) + abs(dy) <= radius * math.sqrt(3)])


FULL, INNER = hexagon_offsets(0.96), hexagon_offsets(0.8)
OUTER = np.array([point for point in map(tuple, hexagon_offsets(1.16)) if point not in set(map(tuple, hexagon_offsets(1.04)))])


def pixels_at(classes, x, y, offsets):
    rows = np.round(y - 0.5 + offsets[:, 0]).astype(int)
    columns = np.round(x - 0.5 + offsets[:, 1]).astype(int)
    inside = (rows >= 0) & (rows < classes.shape[0]) & (columns >= 0) & (columns < classes.shape[1])
    return classes[rows[inside], columns[inside]]


def share(values, name):
    return float((values == CLASSES.index(name)).mean()) if len(values) else 0.0


def isolated(classes, name, x, y, reach):
    """Meilleure position d'un hexagone isolé de la classe donnée autour d'un point, et sa netteté."""
    best = (-9.0, 0, 0, 0)
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            inside = share(pixels_at(classes, x + dx, y + dy, FULL), name)
            around = share(pixels_at(classes, x + dx, y + dy, OUTER), name)
            # À netteté égale, le plus petit déplacement l'emporte.
            best = max(best, (round(inside - around, 4), -abs(dx) - abs(dy), dx, dy))
    return best[0], x + best[2], y + best[3]


def components(mask, gap):
    """Groupes de pixels voisins à « gap » près, du plus à l'ouest au plus à l'est."""
    pending = set(zip(*(index.tolist() for index in np.nonzero(mask))))
    groups = []
    while pending:
        start = min(pending)
        pending.discard(start)
        queue, group = collections.deque([start]), [start]
        while queue:
            row, column = queue.popleft()
            for dy in range(-gap, gap + 1):
                for dx in range(-gap, gap + 1):
                    other = (row + dy, column + dx)
                    if other in pending:
                        pending.discard(other)
                        queue.append(other)
                        group.append(other)
        groups.append(np.array(group))
    return groups


def find_objects(classes):
    """Îlots, ville et champs de glace : (nature, biome, x, y)."""
    found = []
    for name, nature, gap, low in (("ilot", "ilot", 1, 700), ("glace", "terre", 4, 1500)):
        for group in components(classes == CLASSES.index(name), gap):
            top, left = group.min(axis=0)
            bottom, right = group.max(axis=0)
            if len(group) < low or right - left > 66 or bottom - top > 60:
                continue
            # La ville est un anneau gris autour d'un damier : même emprise, deux fois moins de gris.
            kind = "ville" if nature == "ilot" and len(group) < 1200 else nature
            x = (left + right + 1) / 2
            if right - left < 52:  # îlot entamé à l'ouest par le trait d'un voile
                x = right + 1 - (HEX_WIDTH - 2) / 2
            found.append((kind, "glace" if name == "glace" else "", x, (top + bottom + 1) / 2))
    return sorted(found, key=lambda item: (longitude_of(item[2]), item[3]))


def lattice():
    for compartment, prefix, start, first, last, parity in BLOCKS:
        for column in range(first, last + 1):
            tall = column % 2 == parity
            for row in range(1, 12 if tall else 11):
                y = FIRST_ROW + (row - 1) * ROW_STEP + (0 if tall else ROW_STEP / 2)
                yield compartment, prefix, column, row, start + (column - first) * COLUMN_STEP, y


def survey(classes):
    objects = find_objects(classes)
    ignored = [CLASSES.index(name) for name in ("ilot", "glace", "biseau", "bordure")]
    rows, islands = [], []
    for compartment, prefix, column, row, x, y in lattice():
        cell = {"identifiant": f"{prefix}-{column:02d}-{row:02d}", "compartiment": compartment, "rangee": row, "colonne": column,
                "longitude": longitude_of(x), "distance_equateur": distance_of(y), "confiance": "deduit"}
        values = pixels_at(classes, x, y, INNER)
        known = values[(values >= 0) & ~np.isin(values, ignored)]
        remarks = []
        flank = FLANKS.get((compartment, column))
        if flank:
            crest, side, biome = flank
            remarks.append(f"flanc {side} du relief de {crest}")
            if share(values, "biseau") > 0.3:
                remarks.append("en partie sur la face en biseau du bout")
            if len(known) and share(known, "flanc:" + biome) < 0.6:
                remarks.append("DOUTEUX : couleur de flanc minoritaire")
            rows.append({**cell, "nature": "relief", "biome": biome, "remarque": " ; ".join(remarks)})
            continue
        covering = [item for item in objects if abs((item[2] - x + MAP_WIDTH / 2) % MAP_WIDTH - MAP_WIDTH / 2) < 34 and abs(item[3] - y) < 34]
        counts = collections.Counter(known.tolist())
        name, ratio = "ocean", 0.0
        if counts:
            number, count = min(counts.items(), key=lambda item: (-item[1], item[0]))
            name, ratio = CLASSES[number], count / len(known)
        if len(known) < 0.15 * len(values):
            name, ratio = "ocean", 1.0
            remarks.append("case presque entièrement cachée par un objet flottant")
        elif covering:
            remarks.append("un objet flottant en couvre une partie")
        # Île du lac : hexagone de forêt posé de travers sur une case d'eau douce.
        if name == "foret_tropicale_humide" and compartment == "chaud_humide" and column <= 4:
            score, near_x, near_y = isolated(classes, name, x, y, 22)
            wet = share(pixels_at(classes, near_x, near_y, OUTER), "eau_douce")
            if wet > 0.35 and score > 0.5 and abs(near_x - x) + abs(near_y - y) >= 4:
                islands.append(("terre", name, near_x, near_y))
                name, ratio = "eau_douce", 1.0
                remarks.append("case du lac, occupée par une île")
        nature = {"ocean": "ocean", "eau_douce": "eau_douce"}.get(name, "terre")
        if ratio < 0.75:
            other = counts.most_common(2)[1]
            remarks.append(f"DOUTEUX : {name} {ratio:.0%}, {CLASSES[other[0]]} {other[1] / len(known):.0%}")
        elif nature == "terre":
            # Certaines rangées sont dessinées un peu décalées : on le dit, sans déplacer la case.
            shifts = [(round(share(pixels_at(classes, x + dx, y + dy, FULL), name), 3), -abs(dx) - abs(dy), dx, dy)
                      for dy in range(-6, 7) for dx in range(-6, 7)]
            best = max(shifts)
            if best[0] - share(pixels_at(classes, x, y, FULL), name) > 0.04:
                remarks.append(f"dessiné décalé de {round(best[2] / PIXELS_PER_KM * 1000, -1):+.0f} m vers l'est, "
                               f"{round(-best[3] / PIXELS_PER_KM * 1000, -1):+.0f} m vers le nord")
        rows.append({**cell, "nature": nature, "biome": name if nature == "terre" else "", "remarque": " ; ".join(remarks)})
    return rows, objects, islands


def compartment_of(longitude):
    if longitude < -120:
        return "tempere"
    if longitude < 0:
        return "chaud_sec"
    return "chaud_humide" if longitude < 116 else "tempere"


def floating_rows(objects, islands, parameters):
    """Lignes des objets hors pavage, dont les îlots que le projet ajoute."""
    rows, counters = [], collections.Counter()

    def add(prefix, nature, biome, longitude, distance, confidence, remark):
        counters[prefix] += 1
        rows.append({"identifiant": f"{prefix}-{counters[prefix]:02d}", "compartiment": compartment_of(longitude), "rangee": "",
                     "colonne": "", "longitude": longitude, "distance_equateur": distance, "nature": nature, "biome": biome,
                     "confiance": confidence, "remarque": remark})

    for nature, biome, x, y in objects:
        prefix, remark = {"ilot": ("IM", "îlot mobile, carte de 2020"), "ville": ("VI", "Kaluga ; mobile"),
                          "terre": ("GL", "champ de glace, sous la tente froide")}[nature]
        add(prefix, nature, biome, longitude_of(x), distance_of(y), "deduit", remark)
    for name, confidence, remark in (("plateforme.ilots_mobiles_positions_2008", "deduit", "îlot mobile, carte de 2008"),
                                     ("plateforme.ilots_mobiles_positions_ajoutees", "extrapole", "îlot mobile placé par le projet")):
        for longitude, distance in parameters[name]["valeur"]:
            add("IM", "ilot", "", longitude, distance, confidence, remark)
    for nature, biome, x, y in sorted(islands, key=lambda item: (item[2], item[3])):
        add("IL", nature, biome, longitude_of(x), distance_of(y), "deduit", "île du lac émissaire, hors pavage")
    return rows


def write_table(rows):
    buffer = io.StringIO()
    writer = csv.DictWriter(buffer, FIELDS, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    TABLE.write_text(buffer.getvalue(), encoding="utf-8", newline="\n")


def read_table():
    with TABLE.open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def class_of(row):
    if row["nature"] == "terre":
        return row["biome"]
    return "flanc:" + row["biome"] if row["nature"] == "relief" else row["nature"]


def redraw(rows, border_width, added):
    """Carte redessinée à partir des lignes du fichier : numéros de classe (la ville compte comme un îlot)."""
    canvas = Image.new("L", (MAP_WIDTH, 598), CLASSES.index("ocean"))
    pen = ImageDraw.Draw(canvas)
    band = border_width / 1000 * PIXELS_PER_KM
    top, bottom = y_of(5000), y_of(-5000)
    for low, high in ((top, top + band), (bottom - band, bottom)):
        pen.rectangle([0, round(low), MAP_WIDTH, round(high) - 1], fill=CLASSES.index("bordure"))
    order = {"ocean": 0, "eau_douce": 1, "terre": 2, "relief": 3, "ilot": 4, "ville": 4}
    for row in sorted(rows, key=lambda item: (order[item["nature"]], item["rangee"] == "")):
        if row["confiance"] == "extrapole" or "2008" in row["remarque"]:
            if not added:
                continue
        x, y = x_of(float(row["longitude"])), y_of(float(row["distance_equateur"]))
        radius, half = HEX_WIDTH / 2, HEX_WIDTH / 2 * math.sqrt(3) / 2
        name = class_of(row)
        for shift in (-MAP_WIDTH, 0, MAP_WIDTH):
            points = [(x + shift + dx, y + dy) for dx, dy in ((-radius, 0), (-radius / 2, -half), (radius / 2, -half),
                                                              (radius, 0), (radius / 2, half), (-radius / 2, half))]
            pen.polygon(points, fill=CLASSES.index("ilot" if name == "ville" else name))
    return np.array(canvas)


def write_control(image, drawn, rows):
    palette = np.array([COLORS[name][0] for name in CLASSES], dtype=np.uint8)
    picture = Image.fromarray(np.vstack([image.astype(np.uint8), np.full((12, MAP_WIDTH, 3), 255, np.uint8), palette[drawn]]))
    pen = ImageDraw.Draw(picture)
    for row in rows:  # la ville et les îlots ajoutés, à distinguer des onze de 2020
        x, y = x_of(float(row["longitude"])), y_of(float(row["distance_equateur"])) + 610
        if row["nature"] == "ville":
            pen.ellipse([x - 12, y - 12, x + 12, y + 12], fill=(255, 255, 153))
        elif row["confiance"] == "extrapole":
            pen.ellipse([x - 8, y - 8, x + 8, y + 8], outline=(255, 255, 255), width=2)
    picture.save(CONTROL, optimize=True)


def cross_check(rows):
    """Compare chaque case à la carte de détail légendée du même compartiment."""
    for name, prefix, first, last, guess_x, guess_y in DETAILS:
        classes = classify(np.array(Image.open(MEDIA / name).convert("RGB")).astype(int))
        cells = [row for row in rows if row["rangee"] and row["identifiant"].startswith(prefix) and first <= int(row["colonne"]) <= last]
        best = None
        for dy in range(-6, 7):
            for dx in range(-6, 7):
                differences = []
                for row in cells:
                    x = x_of(float(row["longitude"])) + guess_x + dx
                    y = y_of(float(row["distance_equateur"])) + guess_y + dy
                    values = pixels_at(classes, x, y, INNER)
                    values = values[(values >= 0) & (values != CLASSES.index("ilot")) & (values != CLASSES.index("glace"))]
                    if len(values) < 0.3 * len(INNER):
                        continue  # case sous une étiquette, un îlot ou la ville
                    fraction = share(values, class_of(row))
                    if fraction < 0.5 and "île" not in row["remarque"]:
                        differences.append((row["identifiant"], class_of(row), CLASSES[collections.Counter(values.tolist()).most_common(1)[0][0]]))
                if best is None or (len(differences), abs(dx) + abs(dy)) < best[0]:
                    best = ((len(differences), abs(dx) + abs(dy)), differences, len(cells))
        print(f"recoupement {name}, colonnes {first} à {last} : {len(best[1])} case(s) différente(s) sur {best[2]}")
        for difference in best[1]:
            print("    %s : %s ici, %s sur la carte de détail" % difference)


def report(classes, rows, parameters, climate):
    drawn = redraw(rows, parameters["bordure.largeur"]["valeur"], False)
    known = (classes >= 0) & (classes != CLASSES.index("biseau"))
    same = known & (classes == drawn)
    print(f"concordance : {same.sum() / known.sum():.1%} des pixels classés ({known.mean():.0%} de l'image)")
    for number, name in enumerate(CLASSES):
        mine = known & (classes == number)
        if mine.sum():
            print(f"  {name:<32} {(mine & same).sum() / mine.sum():6.1%} de {mine.sum()} pixels")
    print("par nature :", dict(sorted(collections.Counter(row["nature"] for row in rows).items())))
    biomes = collections.Counter(row["biome"] for row in rows if row["nature"] == "terre")
    for name, count in sorted(biomes.items()):
        # Le paramètre porte la carte du projet ; la mesure en pixels sur la carte de l'auteur est dans son historique.
        item = climate.get("ecosysteme.biome_" + name, {})
        expected = (item.get("historique") or [item])[-1].get("valeur", "?")
        print(f"  {name:<28} {count:3d} hexagones, {count * HEX_AREA_KM2:5.1f} km² ; mesurés en pixels : {expected}")
    flanks = collections.Counter(row["biome"] for row in rows if row["nature"] == "relief")
    print("flancs :", dict(sorted(flanks.items())))
    emerged = sum(row["nature"] in ("terre", "relief", "ilot", "ville") for row in rows)
    print(f"émergés : {emerged}")
    for row in rows:
        if "DOUTEUX" in row["remarque"]:
            print("  douteux :", row["identifiant"], row["longitude"], row["distance_equateur"], row["nature"], row["biome"], "|", row["remarque"])
    expected = sorted(map(tuple, parameters["plateforme.ilots_mobiles_positions"]["valeur"])) + [tuple(parameters["ville.position"]["valeur"][0])]
    measured = sorted((float(row["longitude"]), int(row["distance_equateur"])) for row in rows if "carte de 2020" in row["remarque"])
    measured += [(float(row["longitude"]), int(row["distance_equateur"])) for row in rows if row["nature"] == "ville"]
    gaps = [max(abs(a[0] - b[0]) * 87.3, abs(a[1] - b[1])) for a, b in zip(expected, measured)]
    print(f"îlots et ville : {len(measured)} relevés, {len(expected)} attendus, écart maximal {max(gaps):.0f} m")
    return drawn


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--controle-seul", action="store_true", help="relire le fichier CSV sans refaire le relevé")
    arguments = parser.parse_args()
    parameters = {item["id"]: item for item in load_yaml(DOCS / "parametres" / "sol.yaml")["parametres"]}
    climate = {item["id"]: item for item in load_yaml(DOCS / "parametres" / "climat.yaml")["parametres"]}
    image = np.array(Image.open(SOURCE).convert("RGB")).astype(int)
    classes = classify(image)
    FOLDER.mkdir(parents=True, exist_ok=True)
    if not arguments.controle_seul:
        rows, objects, islands = survey(classes)
        write_table(rows + floating_rows(objects, islands, parameters))
    rows = read_table()
    report(classes, rows, parameters, climate)
    cross_check(rows)
    write_control(image, redraw(rows, parameters["bordure.largeur"]["valeur"], True), rows)
    return 0


if __name__ == "__main__":
    sys.exit(main())
