"""Tire du catalogue HYG les étoiles visibles à l'œil nu depuis un point quelconque des deux trajets.

    python outils/ciel/deriver_etoiles.py <hyg_v44.csv.gz> [--sortie app/contenu/etoiles/etoiles.csv]

Le fichier d'origine n'est pas dans le dépôt : adresse, version et empreinte dans app/contenu/etoiles/LISEZMOI.md. Une empreinte différente
arrête le script.

Critère : une étoile est gardée si, au point du trajet où elle paraît la plus brillante, sa magnitude ne dépasse pas LIMIT. Une étoile trop
faible vue du Soleil mais qui s'allume en chemin est donc gardée (Proxima, à 11,0 vue d'ici). Les trajets sont des segments de droite, du
Soleil à chaque étoile visée, lus dans docs/arche/parametres/mission.yaml. Étoiles supposées fixes, comme dans `ciel.constellations`.
Même entrée, mêmes octets en sortie.
"""
import argparse
import csv
import gzip
import hashlib
import io
import math
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
PARAMETERS = ROOT / "docs/arche/parametres/mission.yaml"
OUTPUT = ROOT / "app/contenu/etoiles/etoiles.csv"
SHA256 = "00b349893b9a53106dd488d8371e8d2fa586043e500bb3cdb8bff3931682197d"
LIMIT = 6.5  # magnitude à la limite de l'œil nu, sous un ciel parfait
PARSEC = 3.0856775814913673e16 / 9.4607304725808e15  # années-lumière
UNKNOWN_DISTANCE = 100000  # parsecs : valeur de remplissage de HYG quand la parallaxe manque
NEAREST = 1e-5  # al : évite de diviser par zéro à l'arrivée
TARGETS = {"Epsilon Eridani": "trajet.distance", "Proxima du Centaure": "proxima.distance"}


def direction(right_ascension, declination):
    a, d = math.radians(right_ascension), math.radians(declination)
    return math.cos(d) * math.cos(a), math.cos(d) * math.sin(a), math.sin(d)


def read_routes():
    """Direction et longueur (al) de chaque trajet."""
    entries = yaml.safe_load(PARAMETERS.read_text(encoding="utf-8"))["parametres"]
    values = {entry["id"]: entry["valeur"] for entry in entries}
    stars = {name: (ra, dec) for name, ra, dec, *_ in values["ciel.etoiles"]}
    return [(direction(*stars[name]), values[parameter]) for name, parameter in TARGETS.items()]


def brightest(position, absolute, routes):
    """Plus petite magnitude de l'étoile le long des trajets."""
    best = math.inf
    for axis, length in routes:
        along = min(length, max(0.0, sum(p * a for p, a in zip(position, axis))))
        closest = max(NEAREST, math.dist(position, [along * a for a in axis]))
        best = min(best, absolute + 5 * math.log10(closest / PARSEC / 10))
    return best


def select(rows, routes):
    for row in rows:
        if row["id"] == "0":  # le Soleil : l'application le place elle-même, d'après ciel.etoiles
            continue
        degrees, declination, magnitude = float(row["ra"]) * 15, float(row["dec"]), float(row["mag"])
        known = float(row["dist"]) < UNKNOWN_DISTANCE
        if known:
            distance = float(row["dist"]) * PARSEC
            position = [distance * c for c in direction(degrees, declination)]
            seen = min(magnitude, brightest(position, float(row["absmag"]), routes))
        else:
            seen = magnitude
        if seen > LIMIT:
            continue
        yield (
            int(row["id"]), f"{degrees % 360:.2f}", f"{declination:.2f}", f"{distance:.4g}" if known else "",
            f"{magnitude:.2f}", f"{float(row['ci']):.2f}" if row["ci"] else "",
        )


def main():
    parser = argparse.ArgumentParser(description="Tire du catalogue HYG les étoiles visibles depuis les deux trajets.")
    parser.add_argument("catalogue", type=Path, help="hyg_v44.csv.gz, téléchargé à part")
    parser.add_argument("--sortie", type=Path, default=OUTPUT)
    options = parser.parse_args()
    data = options.catalogue.read_bytes()
    found = hashlib.sha256(data).hexdigest()
    if found != SHA256:
        sys.exit(f"ERREUR : empreinte inattendue, {found} ; attendue : {SHA256}")
    stars = sorted(select(csv.DictReader(io.StringIO(gzip.decompress(data).decode("utf-8"))), read_routes()))
    lines = ["hyg,ad,dec,distance,magnitude,bv", *(",".join(map(str, star)) for star in stars)]
    options.sortie.write_bytes(("\n".join(lines) + "\n").encode("ascii"))
    unknown = sum(1 for star in stars if not star[3])
    print(f"{len(stars)} étoiles gardées, dont {unknown} sans distance connue ; {options.sortie.stat().st_size / 1000:.0f} ko.")


if __name__ == "__main__":
    main()
