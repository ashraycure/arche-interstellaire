"""Cotes de l'arche, charte de couleurs et chemins, partagés par les générateurs du descriptif."""
import csv
import math
from functools import lru_cache
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
PARAM_DIR = ROOT / "docs" / "arche" / "parametres"
MAP_FILE = ROOT / "docs" / "arche" / "carte" / "hexagones.csv"
BUILD_DIR = Path(__file__).resolve().parent / "_rendu"
OUT_DIR = ROOT / "docs" / "descriptif"


@lru_cache(maxsize=None)
def _parameters():
    table = {}
    for path in sorted(PARAM_DIR.glob("*.yaml")):
        for item in yaml.safe_load(path.read_text(encoding="utf-8"))["parametres"]:
            table[item["id"]] = item.get("valeur")
    return table


def P(identifier):
    """Valeur d'un paramètre de la documentation (docs/arche/parametres)."""
    return _parameters()[identifier]


# Une couleur par pièce, la même dans toutes les figures.
COLORS = {
    "encre": "#17212B",
    "texte2": "#56626E",
    "filet": "#C9D1D8",
    "fond": "#F3F6F8",
    "corps": "#6B4A32",
    "corps_clair": "#C9A27E",
    "habitat": "#E4EFD6",
    "moyeu": "#1D8C86",
    "glace": "#A9D3EA",
    "glace_trait": "#4A90B8",
    "corolle": "#D9472B",
    "bouclier": "#9AA5AE",
    "bouclier_trait": "#6D7982",
    "mat": "#2C3E78",
    "ocean": "#2F6FA8",
    "ocean_clair": "#9CC3E2",
    "soleil": "#F0B41E",
    "vegetal": "#5C9440",
    "terre": "#8A6A45",
    "nuit": "#0B121B",
}

BIOMES = {
    "foret_tropicale_humide": ("Forêt tropicale humide", "#1F5B33"),
    "foret_tropicale_seche": ("Forêt tropicale sèche", "#8D8A3A"),
    "coniferes_tropicaux": ("Conifères tropicaux", "#66813F"),
    "mangrove": ("Mangrove", "#3F8F5B"),
    "savane_inondee": ("Savane inondée", "#8FB08A"),
    "savane_tropicale": ("Savane tropicale", "#C2A83E"),
    "foret_temperee_feuillue": ("Forêt tempérée de feuillus", "#8CC063"),
    "foret_temperee_coniferes": ("Forêt tempérée de conifères", "#4B8F4E"),
    "prairie_montagne": ("Prairie de montagne", "#C9DB8E"),
    "toundra": ("Toundra", "#B3D3CB"),
    "taiga": ("Taïga", "#2F6F66"),
    "glace": ("Champ de glace", "#EEF6FA"),
    "prairie_temperee": ("Prairie tempérée", "#E9D566"),
    "mediterraneen": ("Maquis méditerranéen", "#A58AA6"),
    "desert": ("Désert", "#CF8B58"),
}
OCEAN = "#2B5F94"
FRESH_WATER = "#7FB8EA"
ISLET = "#9AA3AB"


def map_cells():
    """Cases de la carte du sol : (nature, biome, longitude en degrés, distance à l'équateur en m)."""
    with MAP_FILE.open(encoding="utf-8") as handle:
        for row in csv.DictReader(handle):
            yield row["nature"], row["biome"], float(row["longitude"]), float(row["distance_equateur"])


def cell_color(nature, biome):
    if nature == "ocean":
        return OCEAN
    if nature == "eau_douce":
        return FRESH_WATER
    if nature in ("ilot", "ville"):
        return ISLET
    return BIOMES[biome][1]


def end_profile():
    """Profil d'un fond du corps : liste de (rayon, profondeur) en mètres, du bord vers le col."""
    return [tuple(point) for point in P("corps.profil_fond")]


def smooth_profile(steps=8):
    """Le même profil, lissé (Catmull-Rom), pour un tracé sans angle."""
    points = end_profile()
    result = []
    for i in range(len(points) - 1):
        p0 = points[max(i - 1, 0)]
        p1, p2 = points[i], points[i + 1]
        p3 = points[min(i + 2, len(points) - 1)]
        for k in range(steps):
            t = k / steps
            result.append(tuple(
                0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t
                       + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t
                       + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t ** 3)
                for a in (0, 1)))
    result.append(points[-1])
    return result


def mast_radius(x):
    """Rayon de la couronne de tubes du mât à l'abscisse x (m)."""
    return 58 + 132 * (1 - ((abs(x) - 6200) / 6200) ** 2)


def deg(angle):
    return math.radians(angle)
