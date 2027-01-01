"""Tableaux comparatifs et planches de captures, à partir des résultats de mesurer.mjs.

    python -X utf8 prototypes/commun/synthese.py [--sortie dossier]

Lit <dossier>/resultats/<candidat>/*.json et <dossier>/captures/, écrit <dossier>/synthese.md et
<dossier>/planches/<scene>-<vue>.jpg. Le dossier est prototypes/mesures par défaut. Déterministe :
mêmes résultats, même texte.
"""
import argparse
import json
import statistics
from pathlib import Path
from urllib.parse import parse_qs

from PIL import Image, ImageDraw, ImageFont, ImageOps

CANDIDATES = {"three": "three.js", "babylon": "Babylon.js", "playcanvas": "PlayCanvas", "factice": "Page factice"}
BACKENDS = {"webgl2": "WebGL 2", "webgpu": "WebGPU"}
PASSES = {
    "exterieur": "Extérieur", "interieur": "Intérieur", "ocean": "Océan",
    "vegetation-A": "Végétation A", "vegetation-B": "Végétation B", "vegetation-C": "Végétation C",
}
SHEET_WIDTH = 2400
MARGIN = 12
LEGEND_HEIGHT = 44
MISSING = "–"


def number(value, digits=1):
    """Nombre à la française : virgule décimale, espace insécable pour les milliers."""
    if value is None:
        return MISSING
    return f"{value:,.{digits}f}".replace(",", "\u00a0").replace(".", ",")


def dig(data, *keys):
    for key in keys:
        if not isinstance(data, dict):
            return None
        data = data.get(key)
    return data


def rank(mapping, key):
    """Ordre des dictionnaires ci-dessus, puis alphabétique pour l'inconnu."""
    return (list(mapping).index(key) if key in mapping else len(mapping), str(key))


def load_results(folder):
    results = []
    for path in sorted((folder / "resultats").glob("*/*.json")):
        result = json.loads(path.read_text(encoding="utf-8"))
        result["_fichier"] = f"{path.parent.name}/{path.stem}"
        # Une variante propre à un moteur ne se mêle pas à la mesure de base.
        result["_variante"] = parse_qs(result.get("parametres", "")).get("variante", [None])[0]
        results.append(result)
    return results


def table(headers, rows):
    lines = ["| " + " | ".join(headers) + " |", "|" + "---|" * len(headers)]
    lines += ["| " + " | ".join(str(cell).replace("|", "\\|").replace("\n", " ") for cell in row) + " |" for row in rows]
    return lines + [""]


def fields(*paths, digits=1):
    """Case faite d'une ou plusieurs valeurs du premier passage réussi, séparées par des barres."""
    return lambda found: " / ".join(number(dig(found[0], *path.split(".")), digits) for path in paths)


def counter(result, key):
    mean = dig(result, "compteurs", key, "mean")
    return mean if mean is not None else dig(result, "info", key)


def load_font(size):
    """Première police à accents trouvée ; celle de Pillow n'en a pas."""
    for name in ("arial.ttf", "DejaVuSans.ttf", "LiberationSans-Regular.ttf", "Arial.ttf", "Helvetica.ttc"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


def load_time(found):
    times = [r["pret_ms"] / 1000 for r in found]
    return f"{number(statistics.median(times), 2)} ; {number(min(times), 2)} à {number(max(times), 2)}"


class Report:
    def __init__(self, results):
        self.results = results
        self.base = [r for r in results if not r["_variante"]]
        self.candidates = sorted({r["candidat"] for r in results}, key=lambda c: rank(CANDIDATES, c))
        self.columns = sorted({(r["candidat"], r["mode_de_rendu"]) for r in self.base if "mode_de_rendu" in r},
                              key=lambda c: (rank(CANDIDATES, c[0]), rank(BACKENDS, c[1])))
        self.headers = [f"{CANDIDATES.get(c, c)}, {BACKENDS.get(b, b)}" for c, b in self.columns]
        self.lines = []

    def select(self, **criteria):
        return [r for r in self.base if all(r.get(key) == value for key, value in criteria.items())]

    def comparison(self, title, cell, note=None, **criteria):
        """Un tableau : passages en lignes, candidats × modes en colonnes ; `cell` reçoit les passages réussis de la case."""
        group = self.select(**criteria)
        if not group:
            return
        self.lines += [f"### {title}", ""] + ([note, ""] if note else [])
        rows = []
        for pass_id in sorted({r["passage"] for r in group}, key=lambda p: rank(PASSES, p)):
            row = [PASSES.get(pass_id, pass_id)]
            for candidate, backend in self.columns:
                found = [r for r in group if (r["passage"], r["candidat"], r["mode_de_rendu"]) == (pass_id, candidate, backend)]
                succeeded = [r for r in found if r["statut"] == "ok"]
                row.append(cell(succeeded) if succeeded else "échec" if found else MISSING)
            rows.append(row)
        self.lines += table(["Passage", *self.headers], rows)

    def frames(self, heading, regime, resolution):
        criteria = {"regime": regime, "resolution": resolution}
        if not self.select(**criteria):
            return
        self.lines += [f"## {heading}", ""]
        self.comparison("Images par seconde : médiane / centième le plus lent", fields("images.ips_medianes", "images.ips_centieme_le_plus_lent", digits=0), **criteria)
        self.comparison("Intervalle entre images, en ms : 95ᵉ centile / 99ᵉ centile / pire", fields("images.centile_95_ms", "images.centile_99_ms", "images.pire_ms"), **criteria)
        self.comparison("À-coups : images au-delà de 33 ms / de 50 ms", fields("images.au_dela_33_ms", "images.au_dela_50_ms", digits=0), **criteria)
        if regime == "ecran":
            self.comparison("Fil principal, en ms par image : script / toutes les tâches", fields("processeur.script_ms_par_image", "processeur.tache_ms_par_image", digits=2), **criteria)
        else:
            self.comparison("Part du temps passée à attendre la carte graphique, en %", fields("attente_carte_pct", digits=0),
                            "Cette attente compte aussi le processus graphique du navigateur : elle ne prouve pas que la carte limite la cadence.", **criteria)
            self.comparison("Travail de la page sur le fil principal, en ms par image, attente de la carte exclue", fields("processeur.rappels_ms_par_image", digits=2), **criteria)

    def conditions(self):
        measured = [r for r in self.results if "machine" in r]
        machines = sorted({f"{r['machine']['processeur']}, {r['machine']['memoire_gio']} Gio, {r['machine']['systeme']}" for r in measured})
        browsers = sorted({f"{r['navigateur']['version']}, {r['navigateur']['carte']}, pilote {r['navigateur']['pilote']}" for r in measured if r.get("navigateur")})
        durations = sorted({r["duree_trajet_s"] for r in measured if "images" in r})
        failures = sum(r["statut"] != "ok" for r in measured)
        busy = sum(bool(r.get("machine_occupee")) for r in measured)
        self.lines += ["## Conditions", ""]
        self.lines += [f"- Machine : {text}" for text in machines]
        self.lines += [f"- Navigateur et carte graphique : {text}" for text in browsers]
        if durations:
            self.lines.append(f"- Durée des trajets : {', '.join(number(d, 0) for d in durations)} s, après 3 s de chauffe")
        self.lines += [f"- Passages : {len(measured)}, dont {failures} en échec et {busy} lancés sur une machine déjà occupée", ""]
        rows = []
        for candidate in self.candidates:
            versions = sorted({f"{r['info'].get('engine') or '?'} {r['info'].get('version') or '?'}" for r in measured if r["candidat"] == candidate and r.get("info")})
            rows.append([CANDIDATES.get(candidate, candidate), ", ".join(versions) or MISSING])
        self.lines += table(["Candidat", "Moteur et version déclarés"], rows)

    def weights(self):
        found = sorted((r for r in self.base if r["regime"] == "poids"), key=lambda r: rank(CANDIDATES, r["candidat"]))
        if not found:
            return
        self.lines += ["### Poids des fichiers construits, en ko (tables de correspondance exclues)", ""]
        rows = [[CANDIDATES.get(r["candidat"], r["candidat"]), r["total"]["fichiers"], *(number(r["total"][key] / 1000, 0) for key in ("brut", "gzip", "brotli"))] for r in found]
        self.lines += table(["Candidat", "Fichiers", "Brut", "gzip", "brotli"], rows)

    @staticmethod
    def stability_cell(view):
        if view is None or "erreur" in view:
            return "échec"
        if view["image_unie"]:
            return "image unie"
        control = view["temoin"]["part"]
        return number(100 * view["stabilite"]["part"], 3) + (f" ({number(100 * control, 3)})" if control else "")

    def stability(self):
        group = self.select(regime="vues")
        if not group:
            return
        self.lines += ["## Stabilité d'image", "", "Part des pixels qui changent de plus de 8/255 quand la caméra bouge d'un dix-millionième de sa distance à la cible, "
                       "en %. Entre parenthèses, le témoin (même pose reprise deux fois) quand il n'est pas nul : l'image bouge alors sans que la caméra bouge.", ""]
        rows = []
        for pass_id in sorted({r["passage"] for r in group}, key=lambda p: rank(PASSES, p)):
            by_column = {(r["candidat"], r["mode_de_rendu"]): r.get("vues", {}) for r in group if r["passage"] == pass_id}
            names = {view_id: view["nom"] for views in by_column.values() for view_id, view in views.items()}
            for view_id, name in names.items():
                rows.append([PASSES.get(pass_id, pass_id), name, *(self.stability_cell(by_column[c].get(view_id)) if c in by_column else MISSING for c in self.columns)])
        self.lines += table(["Passage", "Vue", *self.headers], rows)

    def variants(self):
        found = sorted((r for r in self.results if r["_variante"] and "images" in r), key=lambda r: (rank(CANDIDATES, r["candidat"]), r["_fichier"]))
        if not found:
            return
        self.lines += ["## Variantes propres à un moteur", ""]
        rows = [[CANDIDATES.get(r["candidat"], r["candidat"]), r["_variante"], PASSES.get(r["passage"], r["passage"]), BACKENDS.get(r["mode_de_rendu"], r["mode_de_rendu"]),
                 r["regime"], r["resolution"], number(r["images"]["ips_medianes"], 0), number(r["images"]["ips_centieme_le_plus_lent"], 0), number(r["images"]["pire_ms"])] for r in found]
        self.lines += table(["Candidat", "Variante", "Passage", "Mode", "Régime", "Résolution", "Images/s", "Centième lent", "Pire, ms"], rows)

    def incidents(self):
        failures = [r for r in self.results if r["statut"] != "ok"]
        busy = [r for r in self.results if r.get("machine_occupee")]
        if failures:
            self.lines += ["## Échecs", ""] + [f"- `{r['_fichier']}` : {r['erreur'].splitlines()[0]}" for r in failures] + [""]
        if busy:
            self.lines += ["## Passages lancés sur une machine occupée", "", "À refaire machine au repos avant d'en tirer une conclusion.", ""]
            for r in busy:
                gpu = lambda key: number(dig(r, "avant", "carte_graphique", key), 0)
                self.lines.append(f"- `{r['_fichier']}` : processeur {number(r['avant']['processeur_pct'], 0)} %, carte graphique {gpu('charge_pct')} %, mémoire de la carte {gpu('memoire_pct')} %")
            self.lines.append("")

    def build(self):
        self.lines = ["# Mesures comparées des moteurs 3D", "",
                      "Produit par `prototypes/commun/synthese.py` : ne pas modifier à la main. Protocole : `docs/projet/briefs/2.1-comparatif-techno.md`, section 4.", ""]
        screen = {"regime": "ecran", "resolution": "1920x1080"}
        free = {"regime": "libre", "resolution": "1920x1080"}
        self.conditions()
        self.frames("Cadence débridée, 1920×1080", "libre", "1920x1080")
        self.frames("Cadence débridée, 3840×2160", "libre", "3840x2160")
        self.frames("Synchronisé sur l'écran, 1920×1080", "ecran", "1920x1080")
        self.comparison("Carte graphique, médianes : charge, en % / puissance, en W / fréquence, en MHz",
                        fields(*(f"carte_graphique.{key}.mediane" for key in ("charge_pct", "puissance_w", "frequence_mhz")), digits=0),
                        "Charge de toute la machine, autres programmes compris. À comparer à fréquence égale : la carte ralentit quand on lui demande peu.", **screen)
        self.frames("Processeur ralenti quatre fois, 1280×720, cadence débridée", "cpu4", "1280x720")
        self.lines += ["## Chargement et mémoire", ""]
        self.comparison("Délai à froid jusqu'à la première image complète, en s (médiane ; extrêmes)", load_time,
                        "Serveur local : ce délai mesure le calcul et la préparation, pas le réseau.", regime="chargement")
        self.comparison("Octets transférés, en ko (gzip)", lambda found: number(statistics.median(r["transfert"]["octets"] for r in found) / 1000, 0), regime="chargement")
        self.weights()
        self.comparison("Mémoire JavaScript en fin de trajet, en Mio", fields("tas_js_mio", digits=0), **free)
        self.comparison("Déclaré par le prototype, moyenne du trajet : appels de dessin / triangles / instances",
                        lambda found: " / ".join(number(counter(found[0], key), 0) for key in ("drawCalls", "triangles", "instances")), **free)
        self.stability()
        self.variants()
        self.incidents()
        return "\n".join(self.lines).rstrip() + "\n"


def build_sheets(results, folder):
    """Une planche par vue : candidats en colonnes, modes de rendu en lignes."""
    views = {}
    for result in results:
        if result["regime"] != "vues" or result["_variante"]:
            continue
        for view_id, view in result.get("vues", {}).items():
            title = f"{PASSES.get(result['passage'], result['passage'])} : {view['nom']}"
            entry = views.setdefault(f"{result['passage']}-{view_id}", {"title": title, "cells": {}})
            entry["cells"][result["candidat"], result["mode_de_rendu"]] = view.get("capture")
    if not views:
        return 0
    output = folder / "planches"
    output.mkdir(parents=True, exist_ok=True)
    title_font, font = load_font(30), load_font(24)
    candidates = sorted({c for entry in views.values() for c, _ in entry["cells"]}, key=lambda c: rank(CANDIDATES, c))
    width = (SHEET_WIDTH - MARGIN * (len(candidates) + 1)) // len(candidates)
    height = width * 9 // 16
    row_height = LEGEND_HEIGHT + height + MARGIN
    for key, entry in sorted(views.items()):
        sheet = Image.new("RGB", (SHEET_WIDTH, LEGEND_HEIGHT + MARGIN + len(BACKENDS) * row_height), (24, 24, 24))
        draw = ImageDraw.Draw(sheet)
        draw.text((MARGIN, 8), entry["title"], font=title_font, fill="white")
        for row, backend in enumerate(BACKENDS):
            top = LEGEND_HEIGHT + MARGIN + row * row_height
            for column, candidate in enumerate(candidates):
                left = MARGIN + column * (width + MARGIN)
                draw.text((left, top + 8), f"{CANDIDATES.get(candidate, candidate)}, {BACKENDS[backend]}", font=font, fill="white")
                capture = entry["cells"].get((candidate, backend))
                if capture and (folder / capture).exists():
                    with Image.open(folder / capture) as image:
                        picture = ImageOps.contain(image.convert("RGB"), (width, height), Image.Resampling.LANCZOS)
                    sheet.paste(picture, (left, top + LEGEND_HEIGHT))
                else:
                    draw.rectangle((left, top + LEGEND_HEIGHT, left + width - 1, top + LEGEND_HEIGHT + height - 1), outline=(120, 120, 120))
                    draw.text((left + 20, top + LEGEND_HEIGHT + 20), "pas de capture", font=font, fill=(200, 200, 200))
        sheet.save(output / f"{key}.jpg", quality=85, optimize=True)
    return len(views)


def main():
    parser = argparse.ArgumentParser(description="Tableaux comparatifs et planches de captures.")
    parser.add_argument("--sortie", type=Path, default=Path(__file__).resolve().parent.parent / "mesures", help="dossier des mesures (prototypes/mesures par défaut)")
    folder = parser.parse_args().sortie
    results = load_results(folder)
    if not results:
        parser.exit(1, "ERREUR : aucun résultat ; lancer d'abord mesurer.mjs\n")
    (folder / "synthese.md").write_text(Report(results).build(), encoding="utf-8", newline="\n")
    print(f"synthese.md écrit ({len(results)} résultats), {build_sheets(results, folder)} planche(s)")


if __name__ == "__main__":
    main()
