"""Écrit les schémas des documents de docs/arche/ : un fichier SVG par figure citée, dans docs/arche/schemas/.

Un document place un schéma par une ligne `![légende courte](schemas/<nom>.svg)`. Le nom est celui d'une figure :
celles du descriptif (outils/descriptif/figures_*.py) ou celles propres à la documentation
(outils/documentation/schemas/*.py, chaque module portant un dictionnaire FIGURES). Toutes sont tracées depuis
docs/arche/parametres/ et docs/arche/carte/ : aucune image des sources n'est reprise.

    python -X utf8 outils/documentation/generer_schemas.py                 écrit les schémas cités, retire les autres
    python -X utf8 outils/documentation/generer_schemas.py --verifier      n'écrit rien, signale ce qui n'est pas à jour
    python -X utf8 outils/documentation/generer_schemas.py --liste         nom et titre de chaque figure disponible
    python -X utf8 outils/documentation/generer_schemas.py --apercu DOSSIER [nom ...]
                                                                           SVG et PNG de contrôle, hors du dépôt
"""

import argparse
import base64
import importlib
import re
import subprocess
import sys
from html import escape
from pathlib import Path
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DOCS = ROOT / "docs" / "arche"
OUT = DOCS / "schemas"
sys.path[:0] = [str(HERE / "schemas"), str(HERE.parent / "descriptif")]

CITED = re.compile(r"!\[[^\]]*\]\(schemas/([a-z0-9_]+)\.svg\)")
SCALE = 0.5                       # pixels par unité de dessin : une figure pleine largeur fait 870 pixels
FONT = "Bahnschrift, 'DIN Alternate', 'Roboto Condensed', 'Arial Narrow', 'Liberation Sans Narrow', sans-serif"
EMBEDDED = re.compile(r'href="file:///([^"]+\.jpg)"')   # image de synthèse du descriptif : recopiée dans le fichier


def all_figures():
    """Toutes les figures disponibles, par nom. Un nom ne peut pas servir deux fois."""
    figures = {}
    modules = ["figures_vaisseau", "figures_monde", "figures_vie"] + sorted(path.stem for path in (HERE / "schemas").glob("*.py"))
    for name in modules:
        for key, function in importlib.import_module(name).FIGURES.items():
            if key in figures:
                raise SystemExit(f"figure définie deux fois : {key}")
            figures[key] = function
    return figures


def standalone(figure):
    """Le même dessin, en fichier autonome : espace de noms, taille en pixels, police, fond blanc."""
    markup = figure.render()
    body = EMBEDDED.sub(lambda match: 'href="data:image/jpeg;base64,'
                        + base64.b64encode(Path(unquote(match[1])).read_bytes()).decode("ascii") + '"', markup[markup.index(">") + 1:])
    width, height = figure.width, figure.height
    title = escape(figure.title, quote=True)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width * SCALE:g}" height="{height * SCALE:g}" '
            f'role="img" aria-label="{title}" font-family="{FONT}"><title>{title}</title>'
            f'<rect width="{width}" height="{height}" fill="#fff"/>{body}\n')


def cited_names():
    names = {}
    for path in sorted(DOCS.glob("*.md")):
        for name in CITED.findall(path.read_text(encoding="utf-8")):
            names.setdefault(name, []).append(path.name)
    return names


def preview(folder, names, figures):
    """SVG et PNG de chaque figure demandée, pour les regarder avant de les placer."""
    from generer import EDGE  # noqa: PLC0415 : le navigateur ne sert qu'ici
    if not EDGE:
        raise SystemExit("Aucun navigateur Chromium trouvé (Edge, Chrome ou Chromium).")
    folder = Path(folder).resolve()
    folder.mkdir(parents=True, exist_ok=True)
    for name in names or sorted(figures):
        figure = figures[name]()
        target = folder / f"{name}.svg"
        target.write_text(standalone(figure), encoding="utf-8", newline="\n")
        page = folder / f"{name}.html"
        page.write_text(f'<meta charset=utf-8><body style="margin:0;background:#fff"><img src="{name}.svg">', encoding="utf-8")
        subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                        f"--user-data-dir={folder / 'profil'}", f"--window-size={int(figure.width * SCALE)},{int(figure.height * SCALE)}",
                        f"--screenshot={folder / (name + '.png')}", page.as_uri()], check=True, capture_output=True, timeout=60)
        page.unlink()
        print(folder / f"{name}.png")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--verifier", action="store_true")
    parser.add_argument("--liste", action="store_true")
    parser.add_argument("--apercu", metavar="DOSSIER")
    parser.add_argument("noms", nargs="*")
    arguments = parser.parse_args()
    figures = all_figures()
    if arguments.liste:
        cited = cited_names()
        for name in sorted(figures):
            print(f"{name:<22} {figures[name]().title}" + (f"   [{', '.join(doc[:2] for doc in cited[name])}]" if name in cited else ""))
        return 0
    if arguments.apercu:
        unknown = sorted(set(arguments.noms) - set(figures))
        if unknown:
            raise SystemExit(f"figures inconnues : {', '.join(unknown)}")
        preview(arguments.apercu, arguments.noms, figures)
        return 0
    cited = cited_names()
    unknown = sorted(set(cited) - set(figures))
    if unknown:
        raise SystemExit("figures inconnues : " + ", ".join(f"{name} ({', '.join(cited[name])})" for name in unknown))
    stale = []
    OUT.mkdir(parents=True, exist_ok=True)
    for name in sorted(cited):
        path = OUT / f"{name}.svg"
        try:
            text = standalone(figures[name]())
        except FileNotFoundError as missing:      # image de synthèse absente : le schéma déjà écrit est gardé
            print(f"{name} : non refait, il manque {Path(missing.filename).name} (outils/descriptif/rendu3d.py)")
            if not path.exists():
                raise SystemExit(f"{name} : schéma absent et impossible à tracer")
            continue
        if not path.exists() or path.read_text(encoding="utf-8") != text:
            stale.append(path.name)
            if not arguments.verifier:
                path.write_text(text, encoding="utf-8", newline="\n")
    for path in sorted(OUT.glob("*.svg")):
        if path.stem not in cited:
            stale.append(f"{path.name} (à retirer)")
            if not arguments.verifier:
                path.unlink()
    print(f"{len(cited)} schémas cités dans {len({doc for docs in cited.values() for doc in docs})} documents ; "
          + (f"{'à refaire' if arguments.verifier else 'écrits ou retirés'} : {', '.join(stale)}" if stale else "rien à changer"))
    return 1 if arguments.verifier and stale else 0


if __name__ == "__main__":
    sys.exit(main())
