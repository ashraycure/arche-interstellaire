"""Le sol de l'arche, tel que le projet le représente : pavage, cases, reliefs et fleuve, lus dans la documentation.

Repère de la carte : longitude en degrés, positive vers l'est ; distance à l'équateur en mètres, positive vers le nord.
"""
import csv
import math
from collections import Counter, namedtuple
from functools import lru_cache

import numpy as np

from commun import P, ROOT

MAP_DIR = ROOT / "docs" / "arche" / "carte"
Cell = namedtuple("Cell", "name compartment column nature biome lon dist scale")
COMPARTMENTS = ("chaud_humide", "tempere", "chaud_sec")
# Ordre de tracé : les terres couvrent l'eau, les objets flottants couvrent tout.
LAYERS = {"ocean": 0, "eau_douce": 1, "terre": 2, "relief": 3, "ilot": 4, "ville": 5}

HALF_LENGTH = P("corps.longueur") / 2
AROUND = 2 * math.pi * P("corps.rayon")
DEGREE = AROUND / 360                                        # mètres par degré de longitude
BORDER = P("bordure.largeur")
COLUMNS, ROWS = P("plateforme.colonnes"), P("plateforme.rangees")
COLUMN_STEP = AROUND / COLUMNS
ROW_STEP = (2 * HALF_LENGTH - 2 * BORDER - 2 * P("plateforme.bande_eau")) / ROWS
HALF_WIDTH, HALF_HEIGHT = COLUMN_STEP * 2 / 3, ROW_STEP / 2
CREST_HALF = P("relief.longueur_crete") / 2
RELIEF_TIP = COLUMN_STEP / 2 + HALF_WIDTH                    # de la crête aux pointes du pied
RELIEF_NOTCH = COLUMN_STEP / 2 + HALF_WIDTH / 2              # de la crête aux creux du pied


def wrap(lon):
    return (lon + 180) % 360 - 180


def tile(scale=1.0):
    """Contour d'une case autour de son centre : écarts est et nord, en mètres."""
    return [(x * HALF_WIDTH * scale, y * HALF_HEIGHT * scale) for x, y in ((-1, 0), (-.5, 1), (.5, 1), (1, 0), (.5, -1), (-.5, -1))]


def _gauge(a, b):
    """Écart entre deux cases, ramené à 1 quand elles se touchent."""
    across, along = abs(wrap(a[0] - b[0])) * DEGREE / (2 * HALF_WIDTH), abs(a[1] - b[1]) / (2 * HALF_HEIGHT)
    return max(along, across + along / 2)


@lru_cache(maxsize=None)
def cells():
    """Cases et objets flottants, dans l'ordre de tracé. Les îles du lac, dessinées contre la rive, sont réduites pour ne pas y mordre."""
    with (MAP_DIR / "hexagones.csv").open(encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))
    place = lambda row: (float(row["longitude"]), float(row["distance_equateur"]))
    shore = [place(row) for row in rows if row["rangee"] and row["nature"] in ("terre", "relief")]
    result = []
    for row in rows:
        scale = 1.0 if row["rangee"] else .97
        if row["identifiant"].startswith("IL"):
            scale *= min(1, min(2 * _gauge(place(row), other) - 1 for other in shore))
        result.append(Cell(row["identifiant"], row["compartiment"], int(row["colonne"]) if row["colonne"] else None, row["nature"], row["biome"], *place(row), scale))
    return tuple(sorted(result, key=lambda cell: LAYERS[cell.nature]))


def cell(name):
    return next(found for found in cells() if found.name == name)


@lru_cache(maxsize=None)
def river():
    """Tronçons de l'Euphrate, d'amont en aval : (nature, points). nature : lit, lac ou voute."""
    reaches = {}
    with (MAP_DIR / "fleuve.csv").open(encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            reaches.setdefault((row["troncon"], row["nature"]), []).append((float(row["longitude"]), float(row["distance_equateur"])))
    return tuple((nature, tuple(points)) for (_, nature), points in reaches.items())


def relief_foot(side, dist):
    """De la crête d'un relief à son pied, en mètres. side : 1 à l'est, -1 à l'ouest. Accepte des tableaux.

    Le pied suit le bord des cases de flanc ; au droit des bandes d'eau, il gagne l'alignement des pointes.
    """
    place = dist / ROW_STEP + (ROWS - 1) / 2 + np.where(side < 0, 0, .5)
    along = RELIEF_TIP - (RELIEF_TIP - RELIEF_NOTCH) * 2 * np.abs(place - np.round(place))
    last = ROWS * HALF_HEIGHT
    beyond = np.clip((np.abs(dist) - last) / P("plateforme.bande_eau"), 0, 1)
    outer = np.where(side < 0, RELIEF_NOTCH + (RELIEF_TIP - RELIEF_NOTCH) * beyond, RELIEF_TIP)
    return np.where(np.abs(dist) > last, outer, along)


def flanks():
    """Les six flancs des reliefs : (longitude de la crête, côté, milieu)."""
    biome = {(c.compartment, c.column): c.biome for c in cells() if c.nature == "relief"}
    last = COLUMNS // len(COMPARTMENTS) - 1
    for k, name in enumerate(COMPARTMENTS):
        lon = P(f"compartiment_climatique.{name}")[0]
        yield lon, -1, biome[COMPARTMENTS[k - 1], last]
        yield lon, 1, biome[name, 0]


def flank_strips(side):
    """Un flanc découpé en bandes d'une demi-case, du sud au nord : contours (écart à la crête, distance à l'équateur)."""
    water = HALF_LENGTH - BORDER
    bounds = [-HALF_LENGTH, -water] + [k * HALF_HEIGHT for k in range(-ROWS, ROWS + 1)] + [water, HALF_LENGTH]
    for a, b in zip(bounds, bounds[1:]):
        # le pied est pris juste à l'intérieur de la bande : il saute d'une pointe à un creux au droit de la bande d'eau
        inside = [a + (b - a) * share for share in (1e-6, 1 - 1e-6)]
        yield [(0, b), (0, a)] + [(side * float(relief_foot(side, y)), edge) for y, edge in zip(inside, (a, b))]


def column_biomes():
    """Milieu le plus étendu de chaque colonne de paysage : (longitude ouest, longitude est, milieu), colonnes voisines réunies."""
    counts = {}
    for c in cells():
        if c.column is not None and c.nature == "terre":
            counts.setdefault(round(c.lon % 360, 2), Counter())[c.biome] += 1
    half = 180 / COLUMNS
    bands = []
    for lon in sorted(counts):
        biome = counts[lon].most_common(1)[0][0]
        if bands and bands[-1][2] == biome and lon - half - bands[-1][1] < .1:
            bands[-1][1] = lon + half
        else:
            bands.append([lon - half, lon + half, biome])
    return bands
