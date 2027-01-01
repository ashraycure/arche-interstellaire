"""Tire de la carte du ciel de la NASA l'image de la Voie lactée que l'application met derrière les étoiles.

    python outils/ciel/deriver_voie_lactee.py <milkyway_2020_4k.exr> [--sortie app/contenu/etoiles/voie-lactee.jpg]

Le fichier d'origine n'est pas dans le dépôt : adresse et empreinte dans app/contenu/etoiles/LISEZMOI.md. Une empreinte différente arrête le
script. Il faut `ffmpeg` (lecture du format EXR), `numpy` et `Pillow`.

La carte donne, en lumière linéaire, la clarté du ciel sans ses étoiles brillantes : projection plate carrée, coordonnées célestes J2000,
centre à 0 h d'ascension droite, qui croît vers la gauche, nord en haut. Son grain, fait d'étoiles une à une, est d'abord lissé (SMOOTHING) :
agrandi à l'écran, il ferait des taches, alors que l'œil voit là une lueur unie. Elle est ensuite réduite de moitié, mise à
l'échelle pour que sa clarté moyenne sur toute la sphère vaille MEAN, puis enregistrée par sa racine carrée : les parties sombres, presque
tout le ciel, gardent ainsi leurs nuances sur 8 bits. L'application relève la valeur au carré et la divise par MEAN : la carte ne fait que
répartir une clarté moyenne qui vient d'ailleurs (`ciel_luminance`, app/contenu/representation/lumiere.yaml).
"""
import argparse
import hashlib
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "app/contenu/etoiles/voie-lactee.jpg"
SHA256 = "2eb802d6e68d170b410f766c7fec07f7518619f6b6708fdc81e9302d93e74fdb"
WIDTH, HEIGHT = 4096, 2048  # taille du fichier d'origine
MEAN = 1 / 32  # clarté moyenne de l'image enregistrée ; le même nombre est dans app/src/render/materials/stars.ts
LUMINANCE = (0.2126, 0.7152, 0.0722)
QUALITY = 92
SMOOTHING = 0.15  # degrés, écart type du lissage


def mean_luminance(rgb):
    """Moyenne sur la sphère : chaque ligne pèse selon le cosinus de sa déclinaison."""
    rows = rgb.shape[0]
    weight = np.cos((np.arange(rows) + 0.5) / rows * np.pi - np.pi / 2)[:, None]
    light = sum(c * rgb[..., k] for k, c in enumerate(LUMINANCE))
    return float((light * weight).sum() / (weight.sum() * rgb.shape[1]))


def smooth(image, sigma):
    """Lissage gaussien, en points de l'image. L'ascension droite se referme sur elle-même ; aux pôles, le bord est répété."""
    reach = int(np.ceil(3 * sigma))
    kernel = np.exp(-0.5 * (np.arange(-reach, reach + 1) / sigma) ** 2)
    kernel /= kernel.sum()
    wide = np.concatenate([image[:, -reach:], image, image[:, :reach]], axis=1)
    across = sum(k * wide[:, i:i + image.shape[1]] for i, k in enumerate(kernel))
    tall = np.concatenate([across[:1].repeat(reach, axis=0), across, across[-1:].repeat(reach, axis=0)], axis=0)
    return sum(k * tall[i:i + image.shape[0]] for i, k in enumerate(kernel))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("source", type=Path)
    parser.add_argument("--sortie", type=Path, default=OUTPUT)
    args = parser.parse_args()
    found = hashlib.sha256(args.source.read_bytes()).hexdigest()
    if found != SHA256:
        sys.exit(f"empreinte inattendue : {found}")
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(args.source), "-f", "rawvideo", "-pix_fmt", "gbrpf32le", "-"], check=True, capture_output=True).stdout
    green, blue, red = np.frombuffer(raw, dtype="<f4").reshape(3, HEIGHT, WIDTH).astype(np.float64)
    full = np.stack([red, green, blue], axis=-1)
    half = smooth(full, SMOOTHING * WIDTH / 360).reshape(HEIGHT // 2, 2, WIDTH // 2, 2, 3).mean(axis=(1, 3))
    scaled = np.clip(half * (MEAN / mean_luminance(half)), 0, 1)
    stored = np.round(np.sqrt(scaled) * 255).astype(np.uint8)
    args.sortie.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(stored, "RGB").save(args.sortie, "JPEG", quality=QUALITY, subsampling=0, optimize=True)
    back = (np.asarray(Image.open(args.sortie), dtype=np.float64) / 255) ** 2
    print(f"{args.sortie.relative_to(ROOT).as_posix()} : {stored.shape[1]} x {stored.shape[0]}, {args.sortie.stat().st_size} octets")
    print(f"clarté moyenne relue : {mean_luminance(back):.5f} (visée : {MEAN:.5f}) ; part de points écrêtés : {(half * (MEAN / mean_luminance(half)) > 1).any(axis=-1).mean():.5%}")


if __name__ == "__main__":
    main()
