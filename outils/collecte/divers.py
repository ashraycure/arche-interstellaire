"""Dernière recherche, dans les archives du web, des documents et fils cités par l'auteur de l'arche et disparus.

Pour chaque adresse et ses variantes : l'index des captures, puis le service de disponibilité. Les sites
d'origine ne sont pas interrogés. Lit sources/hfr/liens-externes.jsonl ; écrit sources/autres/divers.jsonl
et sources/autres/divers/raw/ (captures et réponses reçues). Rien n'est converti.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/divers.py                cherche ce qui n'a pas encore de réponse
  python -I -X utf8 outils/collecte/divers.py --reessayer    reprend aussi les réponses « panne »
  python -I -X utf8 outils/collecte/divers.py --extraction   réécrit divers.jsonl sans réseau
Option : --essai N (N premières adresses seulement).
"""
import argparse
import re
import sys
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from archives import CaptureArchive, Journal, available, captures_of
from commun import ROOT, Transient, read_jsonl, write_jsonl

LINKS = ROOT / "sources" / "hfr" / "liens-externes.jsonl"
RECORDS = ROOT / "sources" / "autres" / "divers.jsonl"
SOURCE = "autres/divers"
ANSWERS = "reponses.jsonl"
MAX_FILES = 6                    # captures différentes gardées par adresse


def group_forms(group, thread):
    path = f"/group/{group}/browse_thread/thread/{thread}"
    return [f"groups.google.fr{path}*", f"groups.google.com{path}*"]


# (nom court, nature, début de l'adresse citée dans le fil, variantes ; « * » final : toutes les adresses qui commencent ainsi)
TARGETS = [
    ("google-doc-2008", "document Google publié : traduction hongroise de l'article sur l'arche", "http://docs.google.com/View?docid=dttzp83_2gx9hnt",
     ["docs.google.com/View?docid=dttzp83_2gx9hnt", "docs.google.com/View?id=dttzp83_2gx9hnt", "docs.google.com/Doc?docid=dttzp83_2gx9hnt",
      "docs.google.com/Doc?id=dttzp83_2gx9hnt"]),
    ("google-doc-linen", "document Google publié : « L'histoire de Linen », récit", "https://docs.google.com/document/pub?id=1Iue4j3WoiffejkiL01E8CX9mct52YkEyOGdxGcchsb8",
     ["docs.google.com/document/pub?id=1Iue4j3WoiffejkiL01E8CX9mct52YkEyOGdxGcchsb8"]),
    ("google-doc-linen-2", "document Google publié : « L'histoire de Linen », récit (seconde adresse)",
     "https://docs.google.com/document/d/1Iue4j3WoiffejkiL01E8CX9mct52YkEyOGdxGcchsb8/pub",
     ["docs.google.com/document/d/1Iue4j3WoiffejkiL01E8CX9mct52YkEyOGdxGcchsb8*"]),
    ("cjoint-2006", "fichier déposé sur un service de partage temporaire", "http://cjoint.com/?hCuD6Wi0LW",
     ["cjoint.com/?hCuD6Wi0LW", "cjoint.com/data/hCuD6Wi0LW*"]),
    ("optimisation-energetique", "PDF de l'auteur : essai d'optimisation de la propulsion d'un trajet interstellaire habité",
     "http://www.space-nation.org/optimisation_energetique_arche.pdf", ["space-nation.org/optimisation_energetique_arche.pdf*"]),
    ("fr-sci-philo-1", "fil du groupe de discussion fr.sci.philo", "http://groups.google.fr/group/fr.sci.philo/browse_thread/thread/b99b863c03a1ecee",
     group_forms("fr.sci.philo", "b99b863c03a1ecee")),
    ("fr-sci-philo-2", "fil du groupe de discussion fr.sci.philo", "http://groups.google.fr/group/fr.sci.philo/browse_thread/thread/a8482970bf69d949",
     group_forms("fr.sci.philo", "a8482970bf69d949")),
    ("fr-sci-philo-3", "fil du groupe de discussion fr.sci.philo", "http://groups.google.fr/group/fr.sci.philo/browse_thread/thread/5a2c26e920062cf5",
     group_forms("fr.sci.philo", "5a2c26e920062cf5")),
    ("fr-sci-astronautique", "fil du groupe de discussion fr.sci.astronautique, « Vaisseaux planètes »",
     "http://groups.google.fr/group/fr.sci.astronautique/browse_thread/thread/8608a5029f956f16", group_forms("fr.sci.astronautique", "8608a5029f956f16")),
    ("fr-sci-astrophysique", "fil du groupe de discussion fr.sci.astrophysique",
     "http://groups.google.fr/group/fr.sci.astrophysique/browse_thread/thread/e57dc42d855b1ae9", group_forms("fr.sci.astrophysique", "e57dc42d855b1ae9")),
    ("les-mathematiques", "fil du forum les-mathématiques.net", "http://les-mathematiques.u-strasbg.fr/phorum5/read.php?4,481225",
     ["les-mathematiques.u-strasbg.fr/phorum5/read.php?4,481225*", "les-mathematiques.net/phorum/read.php?4,481225*"]),
    ("ultimate-project", "fil du forum « The Ultimate Project »", "http://the-up.org/phpBB2/viewtopic.php?t=80",
     ["the-up.org/phpBB2/viewtopic.php?t=80", "the-up.org/phpBB2/viewtopic.php?t=80&*"]),
    ("schizodoxe-article", "article « La Prophétie de Tsiolkovsky » publié sur un autre site", "http://www.schizodoxe.com/2008/10/24/la-prophetie-de-tsiolkovsky",
     ["schizodoxe.com/2008/10/24/la-prophetie-de-tsiolkovsky-par-gilgamesh-d*"]),
    ("schizodoxe-etiquette", "liste des articles de l'auteur sur ce même site", "http://www.schizodoxe.com/tag/gilgamesh-duruk/",
     ["schizodoxe.com/tag/gilgamesh-duruk*"]),
]

# Absent des archives, mais l'original existe peut-être encore : pas « perdu ». État relevé à la reconnaissance.
ORIGIN_MAY_REMAIN = {
    **{n: "anciennes adresses en 404 ; le fil existe peut-être encore sous une autre adresse du service"
       for n in ("fr-sci-philo-1", "fr-sci-philo-2", "fr-sci-philo-3", "fr-sci-astronautique", "fr-sci-astrophysique")},
    "les-mathematiques": "ancien hôte disparu ; le forum a changé de domaine, injoignable lors de la reconnaissance",
    "schizodoxe-etiquette": "site en ligne qui refuse les scripts : non sollicité",
}


def is_page(line):
    """Capture lisible : une réponse correcte du site, ou la répétition d'une capture déjà connue."""
    return line["statuscode"] in ("200", "-")


def search(raw, targets, retry):
    path = raw.folder / ANSWERS
    answers = {(x["voie"], x["adresse"]): x for x in read_jsonl(path)}

    def consult(route, address, question):
        known = answers.get((route, address))
        if known and not (retry and known["reponse"] == "panne"):
            return known
        try:
            found = question()
            entry = {"voie": route, "adresse": address, "reponse": "capture" if found else "aucune", "captures": found or []}
        except Transient as e:
            entry = {"voie": route, "adresse": address, "reponse": "panne", "erreur": str(e), "captures": []}
        answers[route, address] = entry
        raw.folder.mkdir(parents=True, exist_ok=True)
        write_jsonl(path, [answers[k] for k in sorted(answers)])
        return entry

    for name, _, cited, forms in targets:
        lines = []
        for form in forms:
            prefix = {"matchType": "prefix"} if form.endswith("*") else {}
            entry = consult("index", form, lambda: captures_of(form.rstrip("*"), **prefix))
            lines += entry["captures"]
            address = "http://" + form.rstrip("*&")
            entry = consult("disponibilite", address, lambda: [c] if (c := available(address)) else [])
            for c in entry["captures"]:
                original = re.sub(r"^https?://web\.archive\.org/web/\d+/", "", c["url"])
                lines.append({"timestamp": c["timestamp"], "original": original, "statuscode": c["status"], "digest": None, "mimetype": ""})
        for rank, line in enumerate(distinct(lines), 1):
            raw.get_capture(line, f"{name}-{line['timestamp']}-{rank}.{extension(line)}")
        print(f"{name} : {len(lines)} capture(s) annoncée(s), {len(files_of(raw, name))} fichier(s)", flush=True)


def distinct(lines):
    """Captures à lire : lisibles, contenus différents, les plus anciennes d'abord."""
    chosen, seen = [], set()
    for l in sorted(lines, key=lambda l: (l["timestamp"], l["digest"] is None)):
        keys = {l["digest"], l["timestamp"]} - {None}
        if is_page(l) and not keys & seen and re.search(r"html|pdf|image|^$|revisit", l["mimetype"]):
            chosen.append(l)
        seen |= keys
    return chosen[:MAX_FILES]


def extension(line):
    return "pdf" if "pdf" in line["mimetype"] else "html"


def files_of(raw, name):
    return [x for x in raw.index.values() if x["fichier"] and re.match(re.escape(name) + r"-\d{14}-", x["fichier"])]


def extract(raw):
    answers = {(x["voie"], x["adresse"]): x for x in read_jsonl(raw.folder / ANSWERS)}
    links = read_jsonl(LINKS)
    records = []
    refused = {(x["adresse_origine"], x["capture"]): x["erreur"] for x in raw.index.values() if not x["fichier"]}
    for name, nature, cited, forms in TARGETS:
        messages = [l for l in links if l["url"].startswith(cited)]
        tries = [answers.get(k) for f in forms for k in (("index", f), ("disponibilite", "http://" + f.rstrip("*&")))]
        files = files_of(raw, name)
        if files:
            status = "recupere_archive"
        elif name in ORIGIN_MAY_REMAIN or any(t is None or t["reponse"] == "panne" for t in tries):
            status = "a_reprendre"
        else:
            status = "perdu"
        records.append({
            "id": name, "nature": nature, "url": messages[0]["url"] if messages else cited,
            "messages": list(dict.fromkeys(l["message"]["id"] for l in messages)),
            "essais": [{"voie": t["voie"], "adresse": t["adresse"], "reponse": t["reponse"],
                        "captures": [f"{c['timestamp']} {c.get('statuscode') or c.get('status')}" for c in t["captures"][:10]],
                        **({"lecture": sorted({refused[k] for c in t["captures"] if (k := (c.get("original"), c["timestamp"])) in refused})}
                           if any((c.get("original"), c["timestamp"]) in refused for c in t["captures"]) else {}),
                        **({"erreur": t["erreur"]} if "erreur" in t else {})} for t in tries if t],
            "statut": status, "origine": ORIGIN_MAY_REMAIN.get(name),
            "fichiers": [{"fichier": f"sources/{SOURCE}/raw/{x['fichier']}", "adresse": x["adresse_origine"], "capture": x["capture"],
                          "sha256": x["sha256"], "taille": x["taille"]} for x in files]})
    write_jsonl(RECORDS, records)
    for r in records:
        print(f"{r['statut']:17} {r['id']:25} {', '.join(r['messages'])}  {len(r['fichiers'])} fichier(s)")


def main():
    a = argparse.ArgumentParser(description="Documents disparus cités par l'auteur, dans les archives du web")
    a.add_argument("--extraction", action="store_true")
    a.add_argument("--reessayer", action="store_true")
    a.add_argument("--essai", type=int, metavar="N")
    a = a.parse_args()
    raw = CaptureArchive(SOURCE)
    if not a.extraction:
        search(raw, TARGETS[:a.essai], a.reessayer)
        print(f"Requêtes : {Journal.requests}, pannes : {Journal.failures}", *Journal.messages, sep="\n  ")
    extract(raw)


if __name__ == "__main__":
    main()
