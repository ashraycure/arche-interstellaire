"""Planche de contrôle : affiche quelques figures sur une page, en image, sans passer par le PDF."""
import subprocess
import sys

from commun import BUILD_DIR
from generer import EDGE, all_figures

names = sys.argv[1:]
figures = all_figures()
html = "<style>body{margin:8px;font-family:Bahnschrift,sans-serif;background:#fff;zoom:1.5}svg{display:block;margin-bottom:14px;outline:1px dashed #eee}</style>"
html += "".join(figures[name]().render() for name in names)
page = BUILD_DIR / f"planche-{names[0]}.html"
page.write_text("<meta charset=utf-8>" + html, encoding="utf-8")
height = int(sum(figures[name]().height for name in names) / 10 * 3.78 * 1.5 + 60 * len(names))
shot = page.with_suffix(".png")
subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", f"--user-data-dir={BUILD_DIR / 'profil' / names[0]}", f"--window-size=1010,{height}",
                f"--screenshot={shot}", page.as_uri()], check=True, capture_output=True, timeout=60)
print(shot)
