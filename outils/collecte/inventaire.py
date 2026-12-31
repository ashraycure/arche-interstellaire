"""Inventaire unique des médias de toutes les sources, avec la meilleure version de chaque image.

Lit les manifestes sources/<source>/medias-manifeste.jsonl, les messages, les vignettes des vidéos et la
table tenue à la main sources/rapprochements.jsonl ; écrit sources/medias.jsonl et sources/medias-rapport.md.
Sans réseau, bibliothèque standard seulement ; mêmes entrées, mêmes sorties.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/inventaire.py              écrit l'inventaire et le rapport
  python -I -X utf8 outils/collecte/inventaire.py --verifier   contrôle les données sans rien écrire

Deux adresses désignent la même image si elles sont identiques une fois retirées les enveloppes des
intermédiaires et la marque de vignette d'imageshack ou de reho.st, si leurs fichiers ont les mêmes octets,
ou si un rapprochement jugé « meme_image » les réunit. Les fichiers sont des données non fiables :
seuls leurs octets sont lus.
"""
import argparse
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict, deque
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))   # nécessaire sous « python -I »
from commun import ACQUIRED, ROOT, markdown_table, medias, name_key, read_jsonl, url_key, write_jsonl

SOURCES = ROOT / "sources"
MATCHES = SOURCES / "rapprochements.jsonl"
INVENTORY = SOURCES / "medias.jsonl"
REPORT = SOURCES / "medias-rapport.md"
LOTS = SOURCES / "analyses" / "images" / "index.jsonl"
VIDEOS = "videos"
THREAD = "hfr"
SOURCE_ORDER = (THREAD, "futura", "strangepaths", "astronautique", "space-nation")   # les autres suivent, par nom

METHODS = ("octets_identiques", "meme_adresse", "meme_nom", "texte_identique", "date_et_contexte", "visuel")
VERDICTS = ("meme_image", "autre_version", "different", "incertain")
CONTROLS = ("visuel", "contexte", "aucun")
CONFIDENCES = ("sourcé", "déduit")
STATUSES = ("acquis", "vignette_seulement", "a_reprendre", "perdu", "non_telecharge")

# Images servies à la place d'un fichier disparu et enregistrées comme acquises : SHA-256 -> explication.
# Le fichier reste à l'inventaire (« remplacement »), mais il ne compte pas comme une version de l'image.
PLACEHOLDERS = {
    "0abd843ce4058cc7b88e4cf429e6d0c8f4a1304050059fbf9772283d96cd4c5a": "imageshack, « Click and discover Imageshack »",
}

REHOST = re.compile(r"^(?:hfr-rehost\.net|reho\.st)/+(?:(?:fullsize|view|preview|thumb|medium)/+)?(.+)$", re.I)
ENVELOPES = (re.compile(r"^2img\.net/h/(.+)$", re.I),
             re.compile(r"^web\.archive\.org/web/\d+(?:\w\w_)?/(.+)$", re.I))
IHIMIZER = re.compile(r"^2img\.net/r/ihimizer/(img\d+)/(.+)$", re.I)
REDUCED_NAME = re.compile(r"(?:^|/)\d+px-[^/]*$")


# --- Lecture ----------------------------------------------------------------------

def address_key(url):
    """Adresse d'origine comparable : sans schéma ni www., enveloppes et marques de vignette retirées."""
    key = url_key(url)
    while True:
        if m := IHIMIZER.match(key):
            key = f"{m[1]}.imageshack.us/{m[1]}/{m[2]}"
            continue
        if (m := REHOST.match(key)) and not m[1].startswith("self/"):
            key = url_key(m[1])
            continue
        if m:
            return "reho.st/" + m[1]
        inner = next((m[1] for e in ENVELOPES if (m := e.match(key))), None)
        if inner is None:
            break
        key = url_key(inner)
    host, slash, path = key.partition("/")
    host = re.sub(r":80$", "", host.lower())
    if host.endswith("imageshack.us"):
        path = re.sub(r"\.th(\.\w+)$", r"\1", path)
    return host + slash + path


def placeholder(sha256):
    return PLACEHOLDERS.get(sha256)


def source_rank(name):
    return (SOURCE_ORDER.index(name), "") if name in SOURCE_ORDER else (len(SOURCE_ORDER), name)


def load_entries():
    """Toutes les adresses de tous les manifestes, dans un ordre fixe : le fil d'abord."""
    entries = []
    names = sorted((p.parent.name for p in SOURCES.glob("*/medias-manifeste.jsonl")), key=source_rank)
    for name in names:
        for record in read_jsonl(SOURCES / name / "medias-manifeste.jsonl"):
            entries.append({"source": name, **record})
    entries += load_video_thumbnails()
    for n, e in enumerate(entries):
        e["_n"] = n
        e["_key"] = address_key(e.get("adresse_origine") or e["url"])
    return entries


def load_video_thumbnails():
    folder = SOURCES / VIDEOS
    videos = {v["video"]: v for v in read_jsonl(SOURCES / "videos-auteur.jsonl")}
    found = []
    for x in read_jsonl(folder / "raw" / "index.jsonl"):
        if not x["cle"].startswith("vignette:") or not x.get("fichier"):
            continue
        path = folder / x["fichier"]
        if not path.exists():
            continue
        data = path.read_bytes()
        ident = x["cle"].split(":", 1)[1]
        kind = path.suffix[1:]
        found.append({
            "source": VIDEOS, "url": x["url"], "type": "image", "statut": "recupere", "premier_message": ident,
            "date": (videos.get(ident, {}).get("date") or "")[:19] or None, "auteur_arche": True,
            "nom": f"présentation de la vidéo « {videos.get(ident, {}).get('titre', ident)} »",
            "messages": [{"id": ident, "contexte": "presentation_video", "origine": "image"}],
            "fichier": path.relative_to(ROOT).as_posix(), "sha256": x["sha256"], "format": kind,
            "dimensions": medias.dimensions(data, kind), "taille": len(data), "moyen": {"voie": "origine"}})
    return sorted(found, key=lambda e: (e["date"] or "~", e["premier_message"]))


def load_messages():
    """{(source, identifiant): message}, pages d'article et de wiki comprises."""
    found = {}
    for path in sorted([*SOURCES.glob("*/messages.jsonl"), *SOURCES.glob("*/pages.jsonl")]):
        for m in read_jsonl(path):
            if "id" in m:
                found[path.parent.name, m["id"]] = m
    return found


def has_file(entry):
    return bool(entry.get("fichier")) and entry.get("statut") in ACQUIRED


# --- Regroupement -------------------------------------------------------------------

class Inventory:
    def __init__(self):
        self.entries = load_entries()
        self.messages = load_messages()
        self.matches = read_jsonl(MATCHES)
        self.by_address = {(e["source"], e["url"]): e for e in self.entries}
        self.by_file = {e["fichier"]: e for e in self.entries if e.get("fichier")}
        self.links = defaultdict(list)            # entrée -> [(autre entrée, rapprochement)]
        self.parent = list(range(len(self.entries)))
        self.problems = []
        self.resolved = []                        # [(ligne, entrée image, entrée candidate, rapprochement)]
        self._link_strictly()
        self._link_judged()
        self._build()

    def _find(self, n):
        while self.parent[n] != n:
            self.parent[n] = self.parent[self.parent[n]]
            n = self.parent[n]
        return n

    def _join(self, a, b, how):
        self.links[a["_n"]].append((b["_n"], how))
        self.links[b["_n"]].append((a["_n"], how))
        x, y = sorted((self._find(a["_n"]), self._find(b["_n"])))
        self.parent[y] = x                        # la racine est la première entrée : identifiant stable

    def _link_strictly(self):
        first_key, first_bytes = {}, {}
        for e in self.entries:
            if (first := first_key.setdefault(e["_key"], e)) is not e:
                self._join(first, e, {"methode": "meme_adresse", "verdict": "meme_image", "confiance": "sourcé"})
            if has_file(e) and not placeholder(e["sha256"]):
                if (first := first_bytes.setdefault(e["sha256"], e)) is not e:
                    self._join(first, e, {"methode": "octets_identiques", "verdict": "meme_image", "confiance": "sourcé"})
            twin = self.by_file.get(e.get("deja_dans_hfr"))
            if twin and self._find(twin["_n"]) != self._find(e["_n"]):
                self._join(twin, e, {"methode": "meme_adresse", "verdict": "meme_image", "confiance": "sourcé"})

    def _side(self, line, name, side):
        """Entrée de manifeste désignée par un côté d'un rapprochement, ou None avec un problème noté."""
        where = f"rapprochements.jsonl, ligne {line}, {name}"
        entry = self.by_address.get((side.get("source"), side.get("adresse")))
        if not entry:
            self.problems.append(f"{where} : adresse absente du manifeste « {side.get('source')} » : {side.get('adresse')}")
            return None
        if side.get("fichier") and side["fichier"] != entry.get("fichier"):
            self.problems.append(f"{where} : fichier {side['fichier']}, le manifeste indique {entry.get('fichier')}")
        if side.get("message") not in [o["id"] for o in entry["messages"]]:
            self.problems.append(f"{where} : message {side.get('message')} étranger à cette adresse")
        return entry

    def _link_judged(self):
        seen = {}
        for line, m in enumerate(self.matches, 1):
            for field, allowed in (("methode", METHODS), ("verdict", VERDICTS), ("controle", CONTROLS), ("confiance", CONFIDENCES)):
                if m.get(field) not in allowed:
                    self.problems.append(f"rapprochements.jsonl, ligne {line} : {field} = {m.get(field)!r} (attendu : {', '.join(allowed)})")
            if not m.get("note"):
                self.problems.append(f"rapprochements.jsonl, ligne {line} : note vide")
            image, candidate = (self._side(line, side, m.get(side) or {}) for side in ("image", "candidat"))
            if not image or not candidate:
                continue
            pair = frozenset((image["_n"], candidate["_n"]))
            if pair in seen:
                self.problems.append(f"rapprochements.jsonl : lignes {seen[pair]} et {line} portent sur la même paire")
            seen[pair] = line
            self.resolved.append((line, image, candidate, m))
            if m.get("verdict") == "meme_image":
                self._join(image, candidate, m)
        for line, image, candidate, m in self.resolved:
            if m["verdict"] != "meme_image" and self._find(image["_n"]) == self._find(candidate["_n"]):
                self.problems.append(f"rapprochements.jsonl, ligne {line} : verdict « {m['verdict']} » entre deux adresses "
                                     f"réunies par ailleurs ({image['url']} et {candidate['url']})")

    def _build(self):
        members = defaultdict(list)
        for e in self.entries:
            members[self._find(e["_n"])].append(e)
        self.groups, self.group_of = [], {}
        for root in sorted(members):
            group = self._describe(members[root])
            self.groups.append(group)
            for e in members[root]:
                self.group_of[e["_n"]] = group
        for _, image, candidate, m in sorted(self.resolved, key=lambda x: (CONTROLS.index(x[3]["controle"]), x[0])):
            field = {"autre_version": "versions_voisines", "incertain": "a_verifier"}.get(m["verdict"])
            if not field:
                continue
            for here, there, role in ((image, candidate, "candidat"), (candidate, image, "image")):   # role : celui de la voisine
                a, b = self.group_of[here["_n"]], self.group_of[there["_n"]]
                if a is not b and b["id"] not in [x["id"] for x in a[field]]:
                    a[field].append({"id": b["id"], "nom": b["nom"], "fichier": b["meilleure_version"], "adresse": there["url"], "source": there["source"],
                                     "message": there["premier_message"], "methode": m["methode"], "controle": m["controle"],
                                     "note": m["note"], "role_dans_la_note": role})

    def _describe(self, members):
        first = members[0]
        files = [describe_file(e) for e in members if has_file(e)]
        usable = [f for f in files if "remplacement" not in f]
        best = max(usable, key=lambda f: (area(f), not is_reduced(f), -files.index(f)), default=None)
        occurrences, dates = self._occurrences(members)
        group = {
            "id": "med-" + hashlib.sha256(first["_key"].encode()).hexdigest()[:12],
            "type": first["type"],
            "nom": display_name(first),
            "date": min(dates, default=None),
            "auteur_arche": any(bool(e.get("auteur_arche")) for e in members),
            "statut": global_status(members, usable),
            "meilleure_version": best["chemin"] if best else "",
            "dimensions": best.get("dimensions") if best else None,
            "taille_reelle_manquante": bool(best) and is_reduced(best),
            "origine_meilleure_version": self.origin(first, best["chemin"] if best else None),
            "fichiers": files,
            "adresses": [{"source": e["source"], "adresse": e["url"], "statut": e.get("statut"),
                          **({"adresses_vues": e["adresses_vues"]} if e.get("adresses_vues") else {})} for e in members],
            "occurrences": occurrences, "versions_voisines": [], "a_verifier": [],
        }
        group["_members"] = members
        return group

    def _occurrences(self, members):
        found, dates = {}, []
        for e in members:
            if e.get("date"):
                dates.append(e["date"])
            for o in e["messages"]:
                message = self.messages.get((e["source"], o["id"]), {})
                date = message.get("date") or (e.get("date") if o["id"] == e["premier_message"] else None)
                if date:
                    dates.append(date)
                rank = find_rank(message, e["url"], o["contexte"])
                found[e["source"], o["id"], o["contexte"], rank or 0, o.get("origine") or ""] = {
                    "source": e["source"], "message": o["id"], "date": date, "contexte": o["contexte"],
                    "origine": o.get("origine"), "rang": rank}
        order = sorted(found, key=lambda k: (found[k]["date"] or "~", source_rank(k[0]), *k[1:]))
        return [found[k] for k in order], dates

    def origin(self, start, path):
        """D'où vient ce fichier, et le lien le plus court qui le rattache à l'adresse « start »."""
        if not path:
            return None
        target = self.by_file[path]
        origin = {"source": "fil" if target["source"] == THREAD else target["source"]}
        if target is start:
            return origin
        previous, queue = {start["_n"]: None}, deque([start["_n"]])
        while queue and target["_n"] not in previous:
            here = queue.popleft()
            for there, how in self.links[here]:
                if there not in previous:
                    previous[there] = (here, how)
                    queue.append(there)
        chain, here = [], target["_n"]
        while previous[here]:
            here, how = previous[here]
            chain.insert(0, how)
        judged = [h for h in chain if "controle" in h]
        shown = next((h for h in judged if h["confiance"] == "déduit"), (judged or chain)[0])
        origin.update({k: shown[k] for k in ("methode", "verdict", "controle", "confiance", "note") if k in shown})
        return origin


def describe_file(e):
    f = {"chemin": e["fichier"], "source": e["source"], "adresse": e["url"], "sha256": e["sha256"], "format": e["format"],
         "taille": e.get("taille"), "dimensions": e.get("dimensions"), "vignette": bool(e.get("vignette")),
         "largeur_reduite": any(REDUCED_NAME.search(x or "") for x in (e.get("nom"), e["url"], (e.get("moyen") or {}).get("adresse"))),
         "voie": (e.get("moyen") or {}).get("voie")}
    if e.get("tronque"):
        f["tronque"] = True
    if label := placeholder(e["sha256"]):
        f["remplacement"] = label
    return f


def is_reduced(f):
    return f["vignette"] or f["largeur_reduite"]


def area(f):
    d = f.get("dimensions")
    return d[0] * d[1] if d else 0


def global_status(members, usable):
    if any(not f["vignette"] for f in usable):
        return "acquis"
    if usable:
        return "vignette_seulement"
    states = {"a_reprendre" if has_file(e) else e.get("statut") for e in members}     # has_file : image de remplacement
    if states - {"perdu", "non_telecharge"}:                                          # bloqué ou jamais essayé compris
        return "a_reprendre"
    return "perdu" if "perdu" in states else "non_telecharge"


def display_name(e):
    return e.get("nom") or url_key(e.get("adresse_origine") or e["url"]).rstrip("/").rsplit("/", 1)[-1][:120]


def find_rank(message, url, context):
    """N du premier repère [image N] qui porte cette adresse, ou dont la vignette y mène."""
    images = message.get("images") or []
    for field in ("url", "lien_autour"):
        for n, image in enumerate(images, 1):
            if image.get(field) == url and image.get("contexte") == context:
                return n
    return None


# --- Propositions à juger -------------------------------------------------------------

def name_stems(entry):
    """Noms comparables d'une adresse : sans extension, avec et sans le suffixe de trois caractères d'imageshack."""
    if entry["source"] == VIDEOS:
        return set()
    found = set()
    for name in filter(None, (entry.get("nom"), entry.get("adresse_origine") or entry["url"])):
        stem = re.sub(r"\.\w+$", "", name_key(name))
        found.add(stem)
        if "imageshack" in entry["_key"] and re.search(r"[a-z0-9]{3}$", stem):
            found.add(stem[:-3])
    return {s for s in found if len(s) >= 5 and not re.fullmatch(r"image\d*|[0-9a-f]{20,}", s)}


def find_proposals(inventory):
    """Paires de même nom, jamais jugées, dont l'une au moins manque ou n'existe qu'en taille réduite."""
    judged = {frozenset((inventory.group_of[a["_n"]]["id"], inventory.group_of[b["_n"]]["id"])) for _, a, b, _ in inventory.resolved}
    stems = defaultdict(list)
    for g in inventory.groups:
        if g["type"] == "image":
            for stem in sorted(set().union(*(name_stems(e) for e in g["_members"]))):
                stems[stem].append(g)
    found = {}
    for stem, groups in stems.items():
        for i, a in enumerate(groups):
            for b in groups[i + 1:]:
                pair = frozenset((a["id"], b["id"]))
                missing = [g for g in (a, b) if g["statut"] != "acquis" or g["taille_reelle_manquante"]]
                if pair not in judged and missing and (a["meilleure_version"] or b["meilleure_version"]):
                    wanted = missing[0]
                    found.setdefault(pair, (wanted, b if wanted is a else a, stem))
    return list(found.values())


# --- Rapport ----------------------------------------------------------------------------

def size(d):
    return f"{d[0]}×{d[1]}" if d else ""


def label(path):
    return path.rsplit("/", 1)[-1] if path else ""


def first_message(g):
    """Premier message du fil qui porte l'image, sinon premier message connu."""
    found = [o["message"] for o in g["occurrences"]]
    return next((o["message"] for o in g["occurrences"] if o["source"] == THREAD), found[0] if found else "")


def table(headings, lines):
    return markdown_table(headings, lines) if lines else "Aucune."


def previous_state(e):
    """État d'une image du fil avant tout rapprochement, ou None si elle y était acquise en taille réelle."""
    if has_file(e):
        if placeholder(e["sha256"]):
            return "image de remplacement"
        return "vignette" if e.get("vignette") else None
    return {"perdu": "perdue", "a_reprendre": "à reprendre", "bloque": "bloquée"}.get(e.get("statut"))


def thread_images(inventory):
    """[(adresse du fil, état avant, image de l'inventaire)] pour ce qui manquait au fil."""
    found = [(e, previous_state(e), inventory.group_of[e["_n"]]) for e in inventory.entries
             if e["source"] == THREAD and e["type"] == "image"]
    return sorted((x for x in found if x[1]), key=lambda x: (x[0]["date"], x[0]["_n"]))


def is_found(state, group):
    """Vrai si l'inventaire donne mieux que ce que le fil avait."""
    return group["statut"] == "acquis" if state != "vignette" else group["statut"] == "acquis" and not group["taille_reelle_manquante"]


def lot_files():
    return [(lot["lot"], image) for lot in read_jsonl(LOTS) for image in lot["images"]]


def substitutions(inventory):
    in_lots = {image["sha256"]: lot for lot, image in lot_files()}
    found = []
    for lot, image in lot_files():
        entry = inventory.by_file.get(image["fichier"])
        if not entry:
            continue
        group = inventory.group_of[entry["_n"]]
        if placeholder(entry["sha256"]):
            found.append((lot, image["fichier"], group, "image de remplacement : " + (label(group["meilleure_version"]) or "à retirer du lot")))
        elif group["meilleure_version"]:
            best = next(f for f in group["fichiers"] if f["chemin"] == group["meilleure_version"])
            if best["sha256"] != image["sha256"]:
                found.append((lot, image["fichier"], group, f"déjà dans {in_lots[best['sha256']]}" if best["sha256"] in in_lots else "à substituer"))
    return found


def write_report(inventory):
    groups = inventory.groups
    images = [g for g in groups if g["type"] == "image"]
    parts = ["# Inventaire des médias", "",
             "Produit par `outils/collecte/inventaire.py`. Ne pas modifier à la main : les jugements se notent dans `sources/rapprochements.jsonl`.", ""]

    parts += ["## Chiffres", "", "Une image présente dans plusieurs sources est comptée une fois au total, et une fois dans chaque source.", ""]
    names = sorted({e["source"] for e in inventory.entries if e["source"] != VIDEOS}, key=source_rank) + [VIDEOS]
    lines = []
    for title, chosen in [(n, [g for g in images if any(e["source"] == n for e in g["_members"])]) for n in names] + [
            ("**Toutes les images**", images), ("Dont de l'auteur de l'arche", [g for g in images if g["auteur_arche"]])]:
        count = Counter(g["statut"] for g in chosen)
        lines.append([title, len(chosen)] + [count[s] for s in STATUSES] + [sum(g["taille_reelle_manquante"] for g in chosen)])
    parts += [table(["Images distinctes", "Total", "Acquises", "En vignette", "À reprendre", "Perdues", "Non téléchargées",
                     "Dont taille réelle manquante"], lines), "",
              "« Taille réelle manquante » : la meilleure version est une vignette ou une largeur réduite par un wiki (`800px-…`), même lisible.", ""]
    others = Counter((g["type"], g["statut"]) for g in groups if g["type"] != "image")
    kinds = sorted({k for k, _ in others})
    parts += [table(["Autres documents"] + ["Acquis", "En vignette", "À reprendre", "Perdus", "Non téléchargés"],
                    [[k] + [others[k, s] for s in STATUSES] for k in kinds]), ""]
    judged = Counter((m["verdict"], m["controle"]) for m in inventory.matches)
    parts += [f"Rapprochements jugés : {len(inventory.matches)}.", "",
              table(["Verdict"] + [f"Contrôle {c}" for c in CONTROLS] + ["Total"],
                    [[v] + [judged[v, c] for c in CONTROLS] + [sum(judged[v, c] for c in CONTROLS)] for v in VERDICTS]), ""]

    missing = thread_images(inventory)
    found = [x for x in missing if is_found(x[1], x[2])]
    parts += ["## Images du fil retrouvées", "",
              "Adresses du fil HardWare.fr qui n'y donnaient pas l'image en taille réelle et dont l'inventaire a maintenant une version. "
              "« Fil » : le fichier vient du fil lui-même, à une autre adresse. « Contexte » : l'image du fil n'existe plus, le candidat a été confronté au message.", ""]
    count = Counter(("vignette" if s == "vignette" else "manquante", bool(e.get("auteur_arche"))) for e, s, _ in found)
    parts += [table(["", "De l'auteur", "Des participants"],
                    [["Perdues ou à reprendre → acquises", count["manquante", True], count["manquante", False]],
                     ["Vignettes → taille réelle", count["vignette", True], count["vignette", False]]]), ""]
    lines = []
    for e, state, g in found:
        o = inventory.origin(e, g["meilleure_version"])
        lines.append([e["premier_message"], e["date"][:10], display_name(e), "oui" if e.get("auteur_arche") else "", state, label(g["meilleure_version"]),
                      size(g["dimensions"]) + (" (réduite)" if g["taille_reelle_manquante"] else ""), o["source"], o.get("methode", ""),
                      o.get("verdict", ""), o.get("controle", ""), o.get("confiance", "")])
    parts += [table(["Message", "Date", "Nom", "De l'auteur", "État dans le fil", "Fichier retenu", "Dimensions", "Origine", "Méthode",
                     "Verdict", "Contrôle", "Confiance"], lines), ""]

    parts += ["## Images de l'auteur encore manquantes ou en vignette", "", "Images du fil, dans le corps d'un message de l'auteur de l'arche.", ""]
    parts += [table(["Message", "Date", "Nom", "État", "Meilleure version", "Dimensions", "Versions voisines", "À vérifier"],
                    [[e["premier_message"], e["date"][:10], display_name(e), g["statut"], label(g["meilleure_version"]), size(g["dimensions"]),
                      ", ".join(label(v["fichier"]) or v["nom"] for v in g["versions_voisines"]),
                      ", ".join(label(v["fichier"]) or v["nom"] for v in g["a_verifier"])]
                     for e, s, g in missing if e.get("auteur_arche") and not is_found(s, g)]), ""]

    for verdict, title, text in (
            ("autre_version", "Versions voisines", "Même sujet, dessin ou valeurs modifiés : à analyser comme images distinctes."),
            ("incertain", "Rapprochements incertains", "Ni confirmés ni écartés.")):
        parts += [f"## {title}", "", text, "",
                  table(["Image", "Date", "Candidat", "Date", "Contrôle", "Note"],
                        [[label(a.get("fichier")) or f"{a['premier_message']} : {display_name(a)}", (a.get("date") or "")[:10],
                          label(b.get("fichier")) or f"{b['premier_message']} : {display_name(b)}", (b.get("date") or "")[:10], m["controle"], m["note"]]
                         for _, a, b, m in inventory.resolved if m["verdict"] == verdict]), ""]

    parts += ["## Paires de même nom restant à juger", "",
              "Proposées par le script, sans valeur de preuve : à regarder, puis à noter dans `sources/rapprochements.jsonl`.", "",
              table(["Image", "Message", "Statut", "Candidat", "Dimensions", "Message", "Nom commun"],
                    [[a["nom"], first_message(a), a["statut"], label(b["meilleure_version"]) or b["nom"], size(b["dimensions"]),
                      first_message(b), stem] for a, b, stem in find_proposals(inventory)]), ""]

    swaps = substitutions(inventory)
    parts += ["## Substitutions dans les lots d'analyse", "",
              "Fichiers des lots de `sources/analyses/images/index.jsonl` pour lesquels l'inventaire a une meilleure version de la même image. "
              "« Déjà dans » : cette version est elle-même dans un lot, il suffit de ne pas décrire la moins bonne.", "",
              table(["Lot", "Fichier actuel", "Meilleure version", "Dimensions", "Action"],
                    [[lot, name, g["meilleure_version"], size(g["dimensions"]), action] for lot, name, g, action in swaps]), ""]

    in_lots = {image["sha256"] for _, image in lot_files()}

    def is_new(g):
        return g["meilleure_version"] and not any(f["sha256"] in in_lots for f in g["fichiers"])

    recovered = [g for g in images if is_new(g) and g["_members"][0]["source"] == THREAD]
    fresh = [g for g in images if is_new(g) and g["_members"][0]["source"] not in (THREAD, VIDEOS)]
    headings = ["Fichier", "Nom", "Dimensions", "Date", "De l'auteur", "Message", "Versions voisines"]

    def rows(chosen):
        return [[g["meilleure_version"], g["nom"], size(g["dimensions"]), (g["date"] or "")[:10], "oui" if g["auteur_arche"] else "",
                 first_message(g), ", ".join(label(v["fichier"]) or v["nom"] for v in g["versions_voisines"])]
                for g in sorted(chosen, key=lambda g: (not g["auteur_arche"], g["date"] or "~", g["id"]))]

    parts += ["## Images à ajouter en nouveaux lots", "", "### Images du fil retrouvées, absentes des lots", "", table(headings, rows(recovered)), "",
              "### Images des autres sources sans équivalent dans le fil", "",
              "Les formules et les images de présentation des vidéos ne sont pas listées.", "", table(headings, rows(fresh)), ""]
    fakes = [(f, g) for g in groups for f in g["fichiers"] if "remplacement" in f]
    parts += ["## Images de remplacement enregistrées à tort", "",
              "Fichiers donnés pour acquis par un manifeste, mais qui montrent l'annonce d'un hébergeur au lieu de l'image.", "",
              table(["Fichier", "Nom attendu", "Contenu"], [[f["chemin"], g["nom"], f["remplacement"]] for f, g in fakes]), ""]
    return "\n".join(parts)


# --- Contrôles ------------------------------------------------------------------------------

def check(inventory):
    problems = list(inventory.problems)
    for ident, n in Counter(g["id"] for g in inventory.groups).items():
        if n > 1:
            problems.append(f"identifiant en double : {ident}")
    listed = Counter()
    for g in inventory.groups:
        for f in g["fichiers"]:
            listed[f["chemin"]] += 1
            path = ROOT / f["chemin"]
            if not path.exists():
                problems.append(f"fichier absent : {f['chemin']}")
            elif hashlib.sha256(path.read_bytes()).hexdigest() != f["sha256"]:
                problems.append(f"empreinte différente : {f['chemin']}")
    present = {p.relative_to(ROOT).as_posix() for pattern in ("*/medias/*", f"{VIDEOS}/vignettes/*") for p in SOURCES.glob(pattern) if p.is_file()}
    problems += [f"fichier hors inventaire : {name}" for name in sorted(present - set(listed))]
    problems += [f"fichier inscrit {n} fois : {name}" for name, n in sorted(listed.items()) if n > 1]
    addresses = Counter((a["source"], a["adresse"]) for g in inventory.groups for a in g["adresses"])
    problems += [f"adresse inscrite {addresses[e['source'], e['url']]} fois : {e['url']}" for e in inventory.entries
                 if addresses[e["source"], e["url"]] != 1]
    return problems


def output_lines(inventory):
    return [{k: v for k, v in g.items() if not k.startswith("_")} for g in inventory.groups]


def main():
    parser = argparse.ArgumentParser(description="Inventaire unique des médias de toutes les sources.")
    parser.add_argument("--verifier", action="store_true", help="contrôle les données sans rien écrire")
    options = parser.parse_args()
    inventory = Inventory()
    problems = check(inventory)
    for p in problems:
        print("PROBLÈME :", p)
    lines, report = output_lines(inventory), write_report(inventory)
    if options.verifier:
        if read_jsonl(INVENTORY) != json.loads(json.dumps(lines)) or not REPORT.exists() or REPORT.read_text(encoding="utf-8") != report:
            print("À noter : l'inventaire écrit n'est plus à jour, relancer le script sans option.")
        print(f"{len(lines)} médias, {len(inventory.matches)} rapprochements, {len(problems)} problème(s)")
        raise SystemExit(1 if problems else 0)
    write_jsonl(INVENTORY, lines)
    with open(REPORT, "w", encoding="utf-8", newline="\n") as f:
        f.write(report)
    print(f"{len(lines)} médias inventoriés, {len(problems)} problème(s) ; voir {REPORT.relative_to(ROOT).as_posix()}")


if __name__ == "__main__":
    main()
