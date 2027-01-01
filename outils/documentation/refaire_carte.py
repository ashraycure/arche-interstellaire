"""Refait la carte du sol du projet à partir du relevé de la carte de l'auteur, sur un pavage qui se referme.

Entrées : docs/arche/carte/releve-2020.csv (relever_hexagones.py), docs/arche/carte/corrections.yaml (choix du projet),
docs/arche/parametres/ (taille du corps, nombre de colonnes et de rangées, bordures, place ancienne des îlots).
Sorties : docs/arche/carte/hexagones.csv, une ligne par case ou objet ; fleuve.csv, le tracé de l'Euphrate ; controle.png,
la carte de l'auteur au-dessus de celle du projet.

Le script affiche aussi ce que les paramètres redisent de la carte : comptes, surfaces, emprises, longueur du fleuve.
Mêmes entrées, mêmes fichiers. Dépend de Pillow et de NumPy, en plus de PyYAML.
"""

import argparse
import collections
import csv
import io
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))

import relever_hexagones as survey
from commun_doc import DOCS, load_yaml

FOLDER = DOCS / "carte"
TABLE, RIVER, CONTROL = FOLDER / "hexagones.csv", FOLDER / "fleuve.csv", FOLDER / "controle.png"
CORRECTIONS = FOLDER / "corrections.yaml"
FIELDS = survey.FIELDS + ["case_du_releve"]
RIVER_FIELDS = ["troncon", "nature", "case", "sommet", "longitude", "distance_equateur"]

# Compartiment -> préfixe, relief de l'ouest, relief de l'est, intitulé dans plateforme.pavage_decalage.
COMPARTMENTS = {
    "chaud_humide": ("CH", "0°", "120° est", "chaud et humide"),
    "tempere": ("TF", "120° est", "120° ouest", "tempéré et froid"),
    "chaud_sec": ("CS", "120° ouest", "0°", "chaud et sec"),
}
PREFIXES = {prefix: name for name, (prefix, *_) in COMPARTMENTS.items()}
# Sommet d'une case : écarts est et nord, en demi-largeurs et en demi-hauteurs.
CORNERS = {"O": (-1, 0), "NO": (-0.5, 1), "NE": (0.5, 1), "E": (1, 0), "SE": (0.5, -1), "SO": (-0.5, -1)}
# Recherche d'une place libre pour la ville, un îlot ou un champ de glace : pas et portée, en mètres ; écart minimal entre deux objets, en parts de case.
SEARCH_STEP, SEARCH_REACH, SPACING = 10, 2500, 1.02


class Grid:
    """Pavage du projet : colonnes de même largeur sur tout le tour, rangées entre les deux bandes d'eau."""

    def __init__(self, parameters):
        number = lambda name: parameters[name]["valeur"]
        self.columns, self.rows = number("plateforme.colonnes"), number("plateforme.rangees")
        self.around, self.length = 2 * math.pi * number("corps.rayon"), number("corps.longueur")
        self.border = number("bordure.largeur")
        self.column_step = self.around / self.columns
        self.row_step = (self.length - 2 * self.border - 2 * number("plateforme.bande_eau")) / self.rows
        self.half_width, self.half_height = self.column_step * 2 / 3, self.row_step / 2
        self.area = self.column_step * self.row_step / 1e6
        self.degree = self.around / 360
        self.starts = {name: parameters[f"compartiment_climatique.{name}"]["valeur"][0] for name in COMPARTMENTS}
        if self.columns % 6:
            sys.exit("il faut un nombre de colonnes multiple de 6 : un tour fermé et trois reliefs semblables")

    def per_compartment(self):
        return self.columns // 3

    def count(self, column):
        """Cases d'une colonne : une colonne sur deux en a une de moins, décalée d'un demi-pas."""
        return self.rows if column % 2 else self.rows - 1

    def center(self, compartment, column, row):
        """Longitude en degrés et distance à l'équateur en mètres."""
        longitude = self.starts[compartment] + (column + 0.5) * 360 / self.columns
        return longitude, ((self.rows + 1) / 2 - row - (0 if column % 2 else 0.5)) * self.row_step

    def corner(self, cell, name):
        longitude, distance = self.center(*split(cell))
        east, north = CORNERS[name]
        return longitude + east * self.half_width / self.degree, distance + north * self.half_height

    def gauge(self, east, north):
        """Écart entre deux cases, en mètres ramené à 1 quand elles se touchent."""
        across, along = abs(east) / (2 * self.half_width), abs(north) / (2 * self.half_height)
        return max(along, across + along / 2)

    def apart(self, a, b):
        return self.gauge(wrap(a[0] - b[0]) * self.degree, a[1] - b[1])


def wrap(longitude):
    return (longitude + 180) % 360 - 180


def split(cell):
    prefix, column, row = cell.split("-")
    return PREFIXES[prefix], int(column), int(row)


def name_of(compartment, column, row):
    return f"{COMPARTMENTS[compartment][0]}-{column:02d}-{row:02d}"


def build_cells(grid, source, corrections):
    """Cases du pavage : chacune prend la nature et le milieu d'une case du relevé, à la même rangée."""
    read = {row["identifiant"]: row for row in source if row["rangee"]}
    cells, last = [], grid.per_compartment() - 1
    for compartment, (_, west, east, _) in COMPARTMENTS.items():
        table = corrections["colonnes"][compartment]
        if len(table) != last + 1:
            sys.exit(f"corrections.yaml : {compartment} a {len(table)} colonnes, il en faut {last + 1}")
        for column, origin in enumerate(table):
            added = [item["texte"] for item in corrections["remarques"] if item["compartiment"] == compartment and column in item["colonnes"]]
            for row in range(1, grid.count(column) + 1):
                flank = column in (0, last)
                # Un flanc n'a qu'un milieu sur toute sa longueur : une case de plus ou de moins n'y change rien.
                old = read.get(name_of(compartment, origin, row)) or (read[name_of(compartment, origin, 1)] if flank else None)
                if old is None:
                    sys.exit(f"{name_of(compartment, column, row)} : pas de case {origin}-{row} dans le relevé ; les deux colonnes n'ont pas la même parité")
                notes = list(added)
                if flank:
                    notes.append(f"flanc {'est' if column == 0 else 'ouest'} du relief de {west if column == 0 else east}")
                    if row in (1, grid.count(column)):
                        notes.append("en partie sur la face en biseau du bout")
                else:
                    notes += [part for part in old["remarque"].split(" ; ") if part.startswith(("DOUTEUX", "case "))]
                longitude, distance = grid.center(compartment, column, row)
                cells.append({
                    "identifiant": name_of(compartment, column, row), "compartiment": compartment, "rangee": row, "colonne": column,
                    "longitude": longitude, "distance_equateur": distance, "nature": old["nature"], "biome": old["biome"],
                    "confiance": "extrapole" if added else old["confiance"], "remarque": " ; ".join(notes), "case_du_releve": old["identifiant"],
                })
    return cells


def place_floating(grid, source, cells, corrections, parameters):
    """Objets hors pavage, chacun à l'endroit libre le plus proche de celui qu'il devrait avoir."""
    shifts = dict(parameters["plateforme.pavage_decalage"]["valeur"])
    read = [row for row in source if row["rangee"]]
    by_origin = {cell["case_du_releve"]: cell for cell in cells}
    place = lambda row: (float(row["longitude"]), float(row["distance_equateur"]))
    solid = [place(cell) for cell in cells if cell["nature"] in ("terre", "relief")]
    oceans = [place(cell) for cell in cells if cell["nature"] == "ocean"]
    limit = grid.length / 2 - grid.border - grid.half_height
    offsets = sorted((math.hypot(east, north), east, north) for east in range(-SEARCH_REACH, SEARCH_REACH + 1, SEARCH_STEP)
                     for north in range(-SEARCH_REACH, SEARCH_REACH + 1, SEARCH_STEP))
    placed = []

    def put(row, wanted, note=""):
        """Une plate-forme entière tient si elle ne mord ni sur une terre, ni sur un relief, ni sur un autre objet."""
        def free(spot):
            return (abs(spot[1]) <= limit and all(grid.apart(spot, other) >= 1 - 1e-6 for other in solid)
                    and all(grid.apart(spot, place(other)) >= SPACING for other in placed))
        spot, moved = wanted, 0
        if row["identifiant"][:2] != "IL":
            near = [(math.hypot(wrap(x - wanted[0]) * grid.degree, y - wanted[1]), wrap(x - wanted[0]) * grid.degree, y - wanted[1]) for x, y in oceans]
            for moved, east, north in sorted(offsets + near):
                spot = (wanted[0] + east / grid.degree, wanted[1] + north)
                if free(spot):
                    break
            else:
                sys.exit(f"{row['identifiant']} : aucune place libre")
        remark = [row["remarque"]] + ([note] if moved > 1 else [])
        placed.append({**row, "longitude": spot[0], "distance_equateur": spot[1], "remarque": " ; ".join(remark), "case_du_releve": row["identifiant"],
                       "compartiment": next(name for name, start in reversed(grid.starts.items()) if (spot[0] % 360) >= start % 360)})

    floating = [row for row in source if not row["rangee"]]
    for row in floating:
        kind = row["identifiant"][:2]
        if kind not in ("IL", "GL"):
            continue
        nature = "eau_douce" if kind == "IL" else "ocean"
        host = min((cell for cell in read if cell["nature"] == nature and cell["compartiment"] == row["compartiment"]),
                   key=lambda cell: math.hypot(wrap(place(cell)[0] - place(row)[0]) * grid.degree, place(cell)[1] - place(row)[1]))
        new = by_origin[host["identifiant"]]
        put(row, (new["longitude"] + wrap(place(row)[0] - place(host)[0]), new["distance_equateur"] + place(row)[1] - place(host)[1]))
    first = corrections["places_en_premier"]
    for row in sorted((row for row in floating if row["identifiant"][:2] in ("VI", "IM")),
                      key=lambda row: (first.index(row["identifiant"]) if row["identifiant"] in first else len(first), row["confiance"] != "deduit", row["identifiant"])):
        longitude, distance = place(row)
        put(row, (longitude + shifts[COMPARTMENTS[row["compartiment"]][3]], distance), "déplacé vers l'eau libre la plus proche")
    order = {row["identifiant"]: k for k, row in enumerate(floating)}
    return sorted(placed, key=lambda row: order[row["identifiant"]])


def size_of(grid, row, cells):
    """Une île du lac est dessinée par l'auteur contre la rive : réduite d'autant, comme dans l'application, pour ne pas mordre sur la terre."""
    if not row["identifiant"].startswith("IL"):
        return 1
    spot = (row["longitude"], row["distance_equateur"])
    return min(1, min(2 * grid.apart(spot, (cell["longitude"], cell["distance_equateur"])) - 1 for cell in cells if cell["nature"] in ("terre", "relief")))


def build_river(grid, cells, corrections):
    """Points du fleuve, d'amont en aval. Entre deux points du lit, il y a toujours un côté de case, jamais bordé par l'océan."""
    nature = {cell["identifiant"]: cell["nature"] for cell in cells}
    key = lambda point: (round(point[0] % 360 * grid.degree), round(point[1]))
    sides = collections.defaultdict(list)
    for cell in nature:
        corners = [key(grid.corner(cell, name)) for name in CORNERS]
        for a, b in zip(corners, corners[1:] + corners[:1]):
            sides[frozenset((a, b))].append(cell)
    points, previous = [], None
    for reach in corrections["fleuve"]:
        line = [(text.split()[0], text.split()[1], grid.corner(*text.split())) for text in reach["sommets"]]
        if previous and key(previous) != key(line[0][2]):
            sys.exit(f"fleuve, {reach['troncon']} : ne part pas d'où finit le tronçon précédent")
        previous = line[-1][2]
        for (cell, corner, a), (_, _, b) in zip(line, line[1:]):
            banks = [nature[name] for name in sides.get(frozenset((key(a), key(b))), [])]
            if reach["nature"] == "lit" and (len(banks) != 2 or "ocean" in banks or banks == ["relief", "relief"]):
                sys.exit(f"fleuve, {reach['troncon']}, {cell} {corner} : pas un côté entre deux terres ({banks or 'aucun côté'})")
        if reach["nature"] == "lac" and nature[reach["case"]] != "eau_douce":
            sys.exit(f"fleuve, {reach['troncon']} : {reach['case']} n'est pas un lac")
        for cell, corner, (longitude, distance) in line:
            points.append({"troncon": reach["troncon"], "nature": reach["nature"], "case": cell, "sommet": corner, "longitude": longitude, "distance_equateur": distance})
    return points


def reach_lengths(grid, points):
    lengths = collections.OrderedDict()
    for a, b in zip(points, points[1:]):
        if a["troncon"] == b["troncon"]:
            step = math.hypot(wrap(b["longitude"] - a["longitude"]) * grid.degree, b["distance_equateur"] - a["distance_equateur"])
            lengths[a["troncon"], a["nature"]] = lengths.get((a["troncon"], a["nature"]), 0) + step
    return lengths


def write_rows(path, fields, rows):
    buffer = io.StringIO()
    writer = csv.DictWriter(buffer, fields, lineterminator="\n")
    writer.writeheader()
    for row in rows:
        longitude = round(wrap(row["longitude"]), 2)
        writer.writerow({**row, "longitude": longitude + 0.0, "distance_equateur": round(row["distance_equateur"]) + 0})
    path.write_text(buffer.getvalue(), encoding="utf-8", newline="\n")


def foot(grid, side, distance):
    """De la crête au pied d'un relief : le pied suit le bord des cases de flanc, puis s'écarte jusqu'à la pointe au droit des bandes d'eau."""
    tip, notch = grid.column_step / 2 + grid.half_width, grid.column_step / 2 + grid.half_width / 2
    last, strip = grid.rows * grid.half_height, grid.length / 2 - grid.border - grid.rows * grid.half_height
    offset = (grid.rows - 1) / 2 + (0 if side < 0 else 0.5)
    place = distance / grid.row_step + offset
    along = tip - (tip - notch) * 2 * abs(place - round(place))
    beyond = abs(distance) - last
    if beyond > 0:
        along = tip if side > 0 else min(tip, notch + (tip - notch) * beyond / strip)
    return along


def write_control(grid, cells, floating, river, parameters):
    """Carte de l'auteur en haut, carte du projet en bas, à la même échelle."""
    source = Image.open(survey.SOURCE).convert("RGB")
    fine = 2
    width, height = source.width * fine, round(source.width * grid.length / grid.around) * fine
    color = lambda name: survey.COLORS[name][0]
    image = Image.new("RGB", (width, height), color("ocean"))
    pen = ImageDraw.Draw(image)
    scale = width / grid.around
    spot = lambda longitude, distance, turn=0: (((longitude + 60) % 360 * grid.degree + turn * grid.around) * scale, (grid.length / 2 - distance) * scale)
    for top in (0, height - grid.border * scale):
        pen.rectangle([0, top, width, top + grid.border * scale], fill=color("bordure"))

    def polygon(longitude, distance, offsets, fill, outline=None):
        for turn in (-1, 0, 1):
            x, y = spot(longitude, distance, turn)
            points = [(x + east * scale, y - north * scale) for east, north in offsets]
            pen.polygon(points, fill=fill)
            if outline:
                pen.line(points + points[:1], fill=outline, width=fine)

    shape = [(east * grid.half_width, north * grid.half_height) for east, north in CORNERS.values()]
    dark = lambda rgb, factor=0.75: tuple(round(value * factor) for value in rgb)
    for cell in cells:
        if cell["nature"] in ("terre", "eau_douce"):
            fill = color(cell["biome"] or cell["nature"])
            polygon(cell["longitude"], cell["distance_equateur"], shape, fill, dark(fill) if cell["nature"] == "terre" else None)
    half_rows = [max(-grid.length / 2, min(grid.length / 2, k * grid.half_height)) for k in range(-grid.rows - 2, grid.rows + 3)]
    crest = parameters["relief.longueur_crete"]["valeur"] / 2
    flank = {(cell["compartiment"], cell["colonne"]): cell["biome"] for cell in cells if cell["nature"] == "relief"}
    names = list(COMPARTMENTS)
    for k, name in enumerate(names):
        longitude = grid.starts[name]
        for side, biome in ((-1, flank[names[k - 1], grid.per_compartment() - 1]), (1, flank[name, 0])):
            fill = color("flanc:" + biome)
            for j, (a, b) in enumerate(zip(half_rows, half_rows[1:])):
                if b > a:
                    edge = [(side * foot(grid, side, y), y) for y in (a, (a + b) / 2, b)]
                    polygon(longitude, 0, [(0, b), (0, a)] + edge, fill if j % 2 else dark(fill, 0.86))
        tip = grid.column_step / 2 + grid.half_width
        for end in (-1, 1):
            polygon(longitude, 0, [(0, end * crest), (-tip, end * grid.length / 2), (tip, end * grid.length / 2)], color("biseau"), (150, 150, 150))
        pen.line([spot(longitude, crest), spot(longitude, -crest)], fill=(90, 90, 90), width=2 * fine)
    for row in floating:
        small = [(0.97 * size_of(grid, row, cells) * east, 0.97 * size_of(grid, row, cells) * north) for east, north in shape]
        polygon(row["longitude"], row["distance_equateur"], small, color(row["biome"] or "ilot"), (70, 70, 80))
        x, y = spot(row["longitude"], row["distance_equateur"])
        radius = 11 * fine if row["nature"] == "ville" else 7 * fine
        if row["nature"] == "ville":
            pen.ellipse([x - radius, y - radius, x + radius, y + radius], fill=(255, 255, 153))
        elif row["confiance"] == "extrapole":
            pen.ellipse([x - radius, y - radius, x + radius, y + radius], outline=(255, 255, 255), width=2 * fine)
    for a, b in zip(river, river[1:]):
        if a["troncon"] != b["troncon"]:
            continue
        x0, y0 = spot(a["longitude"], a["distance_equateur"])
        length, rise = wrap(b["longitude"] - a["longitude"]) * grid.degree * scale, (a["distance_equateur"] - b["distance_equateur"]) * scale
        for turn in (-width, 0):
            at = lambda t: (x0 + turn + length * t, y0 + rise * t)
            if a["nature"] == "voute":
                for k in range(8):
                    pen.line([at(k / 8), at((k + 0.55) / 8)], fill=(255, 255, 255), width=2 * fine)
            elif a["nature"] == "lit":
                pen.line([at(0), at(1)], fill=color("eau_douce"), width=3 * fine)
    west, east = parameters["tente_froide.longitudes"]["valeur"]
    (left, _), (right, _) = spot(west, 0), spot(east, 0)
    pen.rectangle([left, 0, right, height - 1], outline=(120, 120, 120), width=fine)
    drawn = image.resize((source.width, height // fine), Image.LANCZOS)
    picture = Image.new("RGB", (source.width, source.height + 12 + drawn.height), "white")
    picture.paste(source, (0, 0))
    picture.paste(drawn, (0, source.height + 12))
    picture.save(CONTROL, optimize=True)


def span(grid, cells):
    """Emprise d'un groupe de cases : longitudes d'ouest en est, distances du sud au nord, arrondies."""
    longitudes = [cell["longitude"] for cell in cells]
    edge = grid.half_width / grid.degree
    distances = [cell["distance_equateur"] for cell in cells]
    return (round(wrap(min(longitudes) - edge)), round(wrap(max(longitudes) + edge)),
            round(min(distances) - grid.half_height, -1), round(max(distances) + grid.half_height, -1))


def report(grid, cells, floating, river, corrections):
    rows = cells + floating
    print(f"pavage : {grid.columns} colonnes de {grid.column_step:.1f} m, {grid.rows} rangées de {grid.row_step:.1f} m ; case de "
          f"{2 * grid.half_width:.0f} m de large, {grid.area * 100:.1f} ha, étirée de {grid.half_width * math.sqrt(3) / 2 / grid.half_height - 1:+.1%}")
    tip = grid.column_step / 2 + grid.half_width
    print(f"relief : {2 * tip:.0f} m entre pointes, {foot(grid, -1, 0) + foot(grid, 1, 0):.0f} m en section")
    natures = collections.Counter(row["nature"] for row in rows)
    print("par nature :", dict(sorted(natures.items())), "; par confiance :", dict(sorted(collections.Counter(row["confiance"] for row in rows).items())))
    print("émergées :", sum(natures[name] for name in ("terre", "relief", "ilot", "ville")), "; avec les lacs :", sum(natures.values()) - natures["ocean"])
    for nature in ("terre", "relief"):
        groups = collections.defaultdict(list)
        for row in rows:
            if row["nature"] == nature:
                groups[row["biome"]].append(row)
        for biome, members in sorted(groups.items()):
            west, east, south, north = span(grid, members)
            print(f"  {nature:<7}{biome:<26}{len(members):3d} cases, {len(members) * grid.area:5.1f} km², longitudes {west} à {east}, distances {south} à {north} m")
    lake = [cell for cell in cells if cell["nature"] == "eau_douce" and cell["compartiment"] == "chaud_humide"]
    print("lac émissaire :", span(grid, lake), "; eau douce :", f"{(natures['eau_douce'] - sum(row['identifiant'].startswith('IL') for row in rows)) * grid.area:.1f} km²")
    for basin in corrections["bassins"]:
        inside = [cell for cell in cells if cell["nature"] == "ocean" and cell["compartiment"] == basin["compartiment"]
                  and basin["colonnes"][0] <= cell["colonne"] <= basin["colonnes"][1] and basin["rangees"][0] <= cell["rangee"] <= basin["rangees"][1]]
        print(f"bassin « {basin['nom']} » :", span(grid, inside), f"{len(inside)} cases")
    tent = corrections["tente_froide"]
    middle = grid.center(tent["compartiment"], tent["colonne"], 1)[0]
    print(f"tente froide : {middle - tent['ouverture'] / 2:.1f} à {middle + tent['ouverture'] / 2:.1f}°")
    lengths = reach_lengths(grid, river)
    for (name, nature), length in lengths.items():
        print(f"  fleuve, {name} ({nature}) : {length:.0f} m")
    print(f"fleuve : {sum(lengths.values()) / 1000:.1f} km, dont lit {sum(v for (_, kind), v in lengths.items() if kind == 'lit') / 1000:.1f}")
    print("objets :", "; ".join(f"{row['identifiant']} ({wrap(row['longitude']):.1f} ; {row['distance_equateur']:.0f})" for row in floating))


def main():
    argparse.ArgumentParser(description=__doc__.splitlines()[0]).parse_args()
    parameters = {}
    for domain in ("geometrie", "sol", "climat"):
        parameters.update({item["id"]: item for item in load_yaml(DOCS / "parametres" / f"{domain}.yaml")["parametres"]})
    corrections, grid, source = load_yaml(CORRECTIONS), Grid(parameters), survey.read_table()
    cells = build_cells(grid, source, corrections)
    floating = place_floating(grid, source, cells, corrections, parameters)
    river = build_river(grid, cells, corrections)
    write_rows(TABLE, FIELDS, cells + floating)
    write_rows(RIVER, RIVER_FIELDS, river)
    write_control(grid, cells, floating, river, parameters)
    report(grid, cells, floating, river, corrections)
    return 0


if __name__ == "__main__":
    sys.exit(main())
