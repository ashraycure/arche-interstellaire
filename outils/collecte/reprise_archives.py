"""Cherche dans les archives du web les médias « a_reprendre » du manifeste d'une ou de plusieurs sources.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/reprise_archives.py futura strangepaths astronautique
Options : --duree MINUTES (arrêt propre), --adresse TEXTE (seulement les adresses contenant ce texte),
--reste (essaie sans réseau ce que le fil HardWare.fr a déjà établi, et s'arrête là).

Seules les archives du web sont interrogées, jamais le site d'origine, une requête à la fois. L'adresse cherchée
est « adresse_origine » si elle existe, sinon « url ». Une adresse déjà cherchée pour le fil HardWare.fr n'est pas
redemandée : son résultat est repris. Une image demandée par plusieurs lignes n'est cherchée qu'une fois.
Le manifeste est modifié sur place ; l'extraction hors réseau de chaque source conserve ces champs.
"""
import argparse
import re
import sys
import time
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import medias
from commun import ACQUIRED, HFR_MANIFEST, ROOT, read_jsonl, write_jsonl

COPIED = ("moyen", "fichier", "sha256", "taille", "format", "dimensions", "pages", "tronque", "vignette")


def address_of(e):
    return e.get("adresse_origine") or e["url"]


def bare_key(url):
    """Adresse sans enveloppe de ré-hébergeur : la même image demandée de deux façons a la même clé."""
    key = re.sub(r"^https?://", "", url)
    while m := re.match(r"(?:www\.)?(?:reho\.st|hfr-rehost\.net)/+(?!self/)(?:" + medias.MODES + r")?(?:https?://)?(?=[\w-]+\.[\w.-]+/)", key):
        key = key[m.end():]
    return medias.comparable(key)


class Source:
    """Manifeste d'une source, lu et réécrit ligne à ligne."""

    def __init__(self, name):
        self.name = name
        self.folder = ROOT / "sources" / name / "medias"
        self.path = ROOT / "sources" / name / "medias-manifeste.jsonl"
        self.lines = read_jsonl(self.path)
        if not self.lines:
            raise SystemExit(f"Manifeste absent ou vide : {name}")
        self.taken = {Path(e["fichier"]).stem for e in self.lines if e.get("fichier")}
        ranks = Counter()
        self.ranks = {}
        for e in self.lines:                 # même rang que MediaManifest.load : ordre des adresses dans le message
            ranks[e["premier_message"]] += 1
            self.ranks[e["url"]] = ranks[e["premier_message"]]

    def save(self):
        write_jsonl(self.path, self.lines)

    def store(self, e, means, data, ext):
        """Écrit le fichier selon la règle de nommage commune : <premier message>-<rang>.<extension>."""
        self.folder.mkdir(parents=True, exist_ok=True)
        rank = self.ranks[e["url"]]
        while (name := f"{e['premier_message']}-{rank:02d}") in self.taken:
            rank += 1
        self.taken.add(name)
        path = self.folder / f"{name}.{ext}"
        path.write_bytes(data)
        e.pop("erreur", None)
        e.update(statut="recupere_archive", moyen=means, fichier=path.relative_to(ROOT).as_posix(),
                 sha256=medias.hashlib.sha256(data).hexdigest(), taille=len(data), format=ext)
        if ext == "pdf":
            e["pages"] = medias.pdf_pages(data)
        else:
            e["dimensions"] = medias.dimensions(data, ext)
        if medias.THUMBNAIL.search(means["adresse"]):
            e["vignette"] = True
        if not medias.is_complete(data, ext):
            e["tronque"] = True


def add_archive_answer(e, answers):
    """Ajoute les réponses des archives à celles des autres voies, et en déduit le statut."""
    others = [x for x in (e.get("erreur") or "").split(" ; ") if x and not x.startswith("archive")]
    e["erreur"] = " ; ".join(dict.fromkeys(others + answers))
    e["statut"] = medias.verdict(e)


def hfr_results():
    """{clé : ligne du fil}, pour les adresses acquises ou dont la perte a été vérifiée auprès des archives."""
    found = {}
    for x in read_jsonl(HFR_MANIFEST):
        if x["type"] in medias.DOWNLOADABLE and (x["statut"] in ACQUIRED or "archive (disponibilité) : aucune" in (x.get("erreur") or "")):
            known, key = found.get(bare_key(x["url"])), bare_key(x["url"])
            if not known or known["statut"] not in ACQUIRED or known.get("vignette") and x["statut"] in ACQUIRED and not x.get("vignette"):
                found[key] = x
    return found


def reuse(e, twin):
    """Reprend pour e le résultat déjà établi pour la même adresse dans le fil."""
    if twin["statut"] in ACQUIRED:
        e.pop("erreur", None)
        e.update(statut="non_telecharge", deja_dans_hfr=twin["fichier"])
        if twin.get("vignette"):
            e["vignette"] = True
    else:
        add_archive_answer(e, [x for x in twin["erreur"].split(" ; ") if x.startswith("archive")])


def main():
    a = argparse.ArgumentParser(description="Reprise des médias manquants dans les archives du web")
    a.add_argument("sources", nargs="+", metavar="SOURCE", help="nom du dossier dans sources/")
    a.add_argument("--duree", type=float, default=0, metavar="MINUTES")
    a.add_argument("--adresse", default="", metavar="TEXTE")
    a.add_argument("--reste", action="store_true")
    a = a.parse_args()
    if "hfr" in a.sources:
        raise SystemExit("Pour le fil HardWare.fr : medias.py --archives")
    sources = [Source(name) for name in a.sources]
    known, groups = hfr_results(), {}
    for s in sources:
        for e in s.lines:
            if e["statut"] == "a_reprendre" and "deja_dans_hfr" not in e and e["type"] in medias.DOWNLOADABLE and a.adresse in address_of(e):
                groups.setdefault(bare_key(address_of(e)), []).append((s, e))
    counts, reused = Counter(), 0
    for key in [k for k in groups if k in known]:
        for s, e in groups.pop(key):
            reuse(e, known[key])
            reused += 1
            print(f"repris du fil : {e['statut']:16} {s.name} {e['premier_message']} {address_of(e)[:110]}", flush=True)
    for s in sources:
        s.save()
    todo = sorted(groups.values(), key=lambda g: ("space-nation.org" in address_of(g[0][1]), not any(e["auteur_arche"] for _, e in g)))
    print(f"{reused} ligne(s) réglées d'après le fil, {len(todo)} adresse(s) à chercher dans les archives", flush=True)
    if a.reste:
        return
    medias.load_domain_evidence()
    start = time.monotonic()
    for n, group in enumerate(todo, 1):
        if a.duree and time.monotonic() - start > a.duree * 60:
            print(f"Durée atteinte : {len(todo) - n + 1} adresse(s) non traitées, à relancer", flush=True)
            break
        first, answers = group[0][1], []
        # L'adresse enveloppée est la plus riche en variantes : ré-hébergeurs puis adresse nue.
        address = max((address_of(e) for _, e in group), key=len)
        found = (medias.fetch_by_domain(address, first["type"], first["date"], answers)
                 or medias.fetch_by_archive(address, first["type"], first["date"], answers, confirm=True))
        stored = {}
        for s, e in group:
            if not found:
                add_archive_answer(e, answers)
            elif s.name in stored:           # même image sous deux adresses d'une même source : un seul fichier
                e.pop("erreur", None)
                e.update(statut="recupere_archive", **{k: stored[s.name][k] for k in COPIED if k in stored[s.name]})
            else:
                s.store(e, *found)
                stored[s.name] = e
            counts[s.name, e["statut"]] += 1
            s.save()
        print(f"{n}/{len(todo)} {first['statut']:17} {first['premier_message']} {address[:110]}  "
              f"{found[0]['capture'] if found else ' ; '.join(answers)[:160]}", flush=True)
        if medias.queue_for(medias.ARCHIVES).dead:
            print("ARRÊT : archives indisponibles, à relancer plus tard", flush=True)
            break
    for (name, status), n in sorted(counts.items()):
        print(f"{name:15} {status:17} {n}")


if __name__ == "__main__":
    main()
