"""Assemble le descriptif technique : contenu, figures, puis PDF.

    python -X utf8 outils/descriptif/rendu3d.py     images de synthèse (quelques minutes, une seule fois)
    python -X utf8 outils/descriptif/generer.py     le PDF (quelques secondes)
"""
import re
import shutil
import subprocess
from pathlib import Path

import figures_monde
import figures_vaisseau
import figures_vie
from commun import BUILD_DIR, OUT_DIR

HERE = Path(__file__).resolve().parent
PDF = OUT_DIR / "arche-descriptif-technique.pdf"
CANDIDATES = [r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "chromium", "chromium-browser", "google-chrome", "microsoft-edge"]
EDGE = next((found for found in (shutil.which(c) or (c if Path(c).exists() else None) for c in CANDIDATES) if found), None)


def all_figures():
    return {**figures_vaisseau.FIGURES, **figures_monde.FIGURES, **figures_vie.FIGURES}


def typography(html):
    """Espaces insécables et apostrophes françaises, dans le texte seulement (ni balises, ni style)."""
    thin, hard = "\u202f", "\u00a0"

    def polish(text):
        text = text.replace("'", "\u2019")
        text = re.sub(r" ([:»])", hard + r"\1", text)
        text = re.sub(r" ([;?!%])", thin + r"\1", text)
        text = text.replace("« ", "«" + hard)
        text = re.sub(r"(?<=\d) (?=\d{3}(?!\d))", thin, text)
        return re.sub(r"(?<=\d) (?=(?:km|m|cm|mm|g|Gt|Mt|GW|PW|MW|t|hPa|bars?|ans|an|ha|al|°C|UA|tonnes|kW)(?:[²³/]|\b))", hard, text)

    parts = re.split(r"(<style>.*?</style>|<[^>]+>)", html, flags=re.S)
    return "".join(part if part.startswith("<") else polish(part) for part in parts)


def main():
    if not EDGE:
        raise SystemExit("Aucun navigateur Chromium trouvé (Edge, Chrome ou Chromium).")
    absent = [name for name in ("couverture", "ecorche", "interieur") if not (BUILD_DIR / f"{name}.jpg").exists()]
    if absent:
        raise SystemExit(f"Images de synthèse manquantes : {', '.join(absent)}. Lancer d'abord rendu3d.py.")
    figures = all_figures()
    template = (HERE / "contenu.html").read_text(encoding="utf-8")
    used = re.findall(r"\{\{figure:(\w+)\}\}", template)
    missing = sorted(set(used) - set(figures))
    if missing:
        raise SystemExit(f"Figures inconnues : {missing}")
    print("figures non employées :", sorted(set(figures) - set(used)) or "aucune")
    html = re.sub(r"\{\{figure:(\w+)\}\}", lambda m: figures[m[1]]().render(), template)
    html = html.replace("{{style}}", (HERE / "style.css").read_text(encoding="utf-8")).replace("{{images}}", BUILD_DIR.as_uri())
    page = BUILD_DIR / "descriptif.html"
    page.write_text(typography(html), encoding="utf-8")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--no-pdf-header-footer",
                    f"--user-data-dir={BUILD_DIR / 'profil' / 'pdf'}", f"--print-to-pdf={PDF}", page.as_uri()], check=True, capture_output=True, timeout=120)
    print("écrit :", PDF.name, f"{PDF.stat().st_size / 1e6:.1f} Mo")


if __name__ == "__main__":
    main()
