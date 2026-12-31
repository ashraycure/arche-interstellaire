"""Socle commun des collectes hors HardWare.fr : requêtes, archives brutes, corps de message, médias.

Bibliothèque standard seulement. Un script par source l'importe et lui passe les règles du site.
S'appuie sur extraire.py (arbre HTML) et medias.py (requêtes, lecture des fichiers), sans les modifier.

Les fichiers reçus sont des données non fiables : seuls leurs octets sont lus, rien n'est exécuté
ni décompressé, seuls les images et les PDF sont gardés.
"""
import hashlib
import json
import re
import sys
import time
import unicodedata
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))   # nécessaire sous « python -I »
import medias
from extraire import BLOCK_TAGS, Node, Tree, clean, markdown_table, media_type
from medias import ACQUIRED, Absent, Refused, Transient, host_of, read_jsonl, write_jsonl

ROOT = medias.ROOT
HFR_MANIFEST = medias.MANIFEST
PAUSE = 1.6                      # secondes entre deux requêtes vers un même service
medias.PAUSE = PAUSE             # ce processus seulement : medias.py lancé seul garde ses réglages
medias.SERIAL.set()              # archives du web comprises : une requête à la fois, même pause

VERIFICATION_PAGE = re.compile(rb"<title>[^<]*(?:just a moment|captcha|attention required|are you a robot|un instant)"
                               rb"|cf-chl|anubis_challenge", re.I)


class Stop(SystemExit):
    """Le site refuse ou demande une vérification : on arrête tout, sans chercher à passer outre."""


# --- Requêtes et archives brutes ----------------------------------------------

def request_page(url, waits=(20,)):
    """Une page : (octets, adresse finale). Lève Stop sur 401, 403, 429 ou vérification anti-robot,
    Absent si la page n'existe pas, Transient si la panne persiste après une reprise."""
    for wait in (*waits, None):
        try:
            data, final_url = medias.request(url)
        except Refused as e:
            raise Stop(f"ARRÊT : {host_of(url)} refuse la demande ({e}). Adresse : {url}") from None
        except Transient as e:
            if "429" in str(e):
                raise Stop(f"ARRÊT : {host_of(url)} demande de ralentir ({e}). Reprendre plus tard.") from None
            if wait is None:
                raise
            time.sleep(getattr(e, "wait", None) or wait)
            continue
        if VERIFICATION_PAGE.search(data[:20000]):
            raise Stop(f"ARRÊT : {host_of(url)} présente une vérification anti-robot. Adresse : {url}")
        return data, final_url


class RawArchive:
    """Pages telles que reçues dans sources/<source>/raw/, avec leur index (raw/index.jsonl)."""

    def __init__(self, source):
        self.folder = ROOT / "sources" / source / "raw"
        self.index_path = self.folder / "index.jsonl"
        self.index = {x["adresse"]: x for x in read_jsonl(self.index_path)}

    def fetch(self, url, name, force=False):
        """Octets de la page, demandée seulement si elle n'est pas déjà archivée (ou si force). None si absente.

        Pour une capture d'archive (https://web.archive.org/web/<date>id_/<adresse>), la date réelle
        de la capture servie est notée dans « capture ».
        """
        known = self.index.get(url)
        if known and not force:
            if known["fichier"] and (self.folder / known["fichier"]).exists():
                return self.read(known["fichier"])
            if not known["fichier"]:
                return None
        taken = next((x for x in self.index.values() if x["fichier"] == name and x["adresse"] != url), None)
        if taken:
            raise ValueError(f"raw/{name} contient déjà {taken['adresse']}")
        self.folder.mkdir(parents=True, exist_ok=True)
        entry = {"adresse": url, "adresse_finale": None, "statut": None,
                 "date_requete": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                 "sha256": None, "taille": None, "fichier": None, "capture": None}
        data = None
        try:
            data, final_url = request_page(url)
            capture = re.search(r"//web\.archive\.org/web/(\d{14})", final_url)
            entry.update(adresse_finale=final_url, statut=200, sha256=hashlib.sha256(data).hexdigest(),
                         taille=len(data), fichier=name, capture=capture[1] if capture else None)
            path = self.folder / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        except Absent as e:
            code = re.search(r"HTTP (\d+)", str(e))
            entry.update(statut=int(code[1]) if code else None, erreur=str(e))
        if known and known["fichier"] and not entry["fichier"]:
            return self.read(known["fichier"])     # disparue depuis : l'exemplaire archivé est conservé
        self.index[url] = entry
        write_jsonl(self.index_path, sorted(self.index.values(), key=lambda x: (x["fichier"] or "~", x["adresse"])))
        return data

    def read(self, name):
        """Octets d'une page archivée, après contrôle de son empreinte."""
        data = (self.folder / name).read_bytes()
        entry = next((x for x in self.index.values() if x["fichier"] == name), None)
        if entry and hashlib.sha256(data).hexdigest() != entry["sha256"]:
            raise ValueError(f"raw/{name} ne correspond plus à son empreinte")
        return data


# --- Corps de message -----------------------------------------------------------

def parse(source):
    """Arbre HTML d'un texte déjà décodé. Les nœuds gardent leur position dans la source."""
    return Tree(source).root


def inner_html(source, node):
    return source[node.opening_end:node.end]


class Rules:
    """Règles d'un site pour Body. À dériver : chaque méthode a un comportement par défaut neutre."""

    base = ""                 # adresse servant à compléter les liens relatifs
    internal_hosts = ()       # domaines dont les liens vont dans liens_internes

    def skip(self, node):
        """Vrai pour un bloc à ignorer (mention d'édition, signature, publicité)."""
        return False

    def is_quote(self, node):
        return node.tag == "blockquote"

    def read_quote(self, node):
        """(auteur ou None, identifiant du message cité ou None, nœud du texte cité)."""
        return None, None, node

    def image_text(self, node):
        """Texte à écrire à la place d'une image : code d'un smiley, [TEX]…[/TEX], "" pour un décor.
        None si c'est une véritable image, à relever."""
        return None

    def image_url(self, node):
        return node.attrs.get("src")

    def attachment(self, node):
        """Pour un lien ou une image désignant une pièce jointe : {"url", "nom"} de la taille réelle, sinon None."""
        return None


class Body:
    """Texte d'un corps de message selon les conventions du fil HardWare.fr, avec citations, liens, images.

    Citations → [citation N], images → [image N], smileys en code, texte barré entre ~~.
    Exposants et indices, absents du fil HardWare.fr : 10^6, 10^(-3), n_e.
    """

    def __init__(self, rules):
        self.rules = rules
        self.quotes, self.links, self.internal_links, self.images = [], [], [], []

    def text(self, node, context="corps", level=0):
        chunks = []
        self._visit(node, chunks, context, level, None)
        t = "".join(chunks).replace("\u200b", "").replace("\u00a0", " ")
        t = re.sub(r"[ \t]+\n", "\n", t)
        t = re.sub(r"\n (?! )", "\n", t)
        return re.sub(r"\n{3,}", "\n\n", t).strip()

    def add_image(self, url, context, link=None, name=None):
        image = {"url": urljoin(self.rules.base, url.strip()), "contexte": context, "lien_autour": link}
        if name:
            image["nom"] = name
        self.images.append(image)
        return f"[image {len(self.images)}]"

    def _inner(self, node, context, level, link):
        out = []
        self._visit(node, out, context, level, link)
        return "".join(out)

    def _visit(self, node, out, context, level, link):
        for e in node.children:
            if isinstance(e, str):
                out.append(re.sub(r"[ \t\r\n]+", " ", e))
            elif e.tag in ("script", "style", "noscript") or self.rules.skip(e):
                continue
            elif self.rules.is_quote(e):
                out.append(f"\n[citation {self._quote(e, level)}]\n")
            elif e.tag == "br":
                out.append("\n")
            elif e.tag in ("a", "img") and (attachment := self.rules.attachment(e)):
                # Dans une citation, elle garde le contexte « citation » : elle n'est pas de l'auteur du message.
                out.append(self.add_image(attachment["url"], "piece_jointe" if context == "corps" else context, link, attachment["nom"]))
            elif e.tag == "img":
                replacement = self.rules.image_text(e)
                url = self.rules.image_url(e)
                if replacement is not None:
                    out.append(replacement)
                elif url:
                    out.append(self.add_image(url, context, link))
            elif e.tag == "a" and e.attrs.get("href"):
                self._link(e, out, context, level)
            elif e.tag in ("strike", "s", "del") or "line-through" in (e.attrs.get("style") or ""):
                out.append("~~" + self._inner(e, context, level, link) + "~~")
            elif e.tag in ("sup", "sub"):
                t = self._inner(e, context, level, link).strip()
                if t:
                    out.append(("^" if e.tag == "sup" else "_") + (t if re.fullmatch(r"\w+", t) else f"({t})"))
            else:
                block = e.tag in BLOCK_TAGS or e.tag in ("blockquote", "pre", "h1", "h2", "h3", "h4", "h5", "h6", "dt", "dd")
                if block:
                    out.append("\n")
                if e.tag == "li":
                    out.append("- ")
                self._visit(e, out, context, level, link)
                if block:
                    out.append("\n")

    def _link(self, a, out, context, level):
        try:
            url = urljoin(self.rules.base, a.attrs["href"].strip())
        except ValueError:
            url = a.attrs["href"].strip()
        inner = self._inner(a, context, level, url)
        out.append(inner)
        if url.startswith(("http://", "https://", "ftp://")):
            host = host_of(url)
            internal = any(host == h or host.endswith("." + h) for h in self.rules.internal_hosts)
            (self.internal_links if internal else self.links).append({"url": url, "texte": clean(inner), "contexte": context})

    def _quote(self, node, level):
        author, ident, content = self.rules.read_quote(node)
        entry = {"num": len(self.quotes) + 1, "niveau": level + 1, "auteur": author, "id_message": ident, "texte": ""}
        self.quotes.append(entry)
        entry["texte"] = self.text(content, "citation", level + 1)
        return entry["num"]


# --- Médias ---------------------------------------------------------------------

def url_key(url):
    """Adresse comparable : sans schéma, sans www., décodée, sans ancre."""
    return unquote(re.sub(r"^https?://(?:www\.)?", "", url.split("#")[0].strip(), flags=re.I))


def name_key(name):
    """Nom de fichier comparable : sans largeur (800px-), date d'archive, vignette, accents ni ponctuation."""
    name = re.sub(r"[?#].*", "", name).rstrip("/").rsplit("/", 1)[-1]
    name = re.sub(r"-([c-f][0-9a-f])-([89ab][0-9a-f])", r"%\1%\2", name, flags=re.I)   # octets UTF-8 écrits -c3-a9
    name = unicodedata.normalize("NFKD", unquote(name))
    name = "".join(c for c in name if not unicodedata.combining(c)).lower()
    name = re.sub(r"\.th(\.\w+)$", r"\1", re.sub(r"^(?:\d{14}!|\d+px-)+", "", name))
    return re.sub(r"[^a-z0-9.]", "", name)


class MediaManifest:
    """Manifeste des médias d'une source, au format de sources/hfr/medias-manifeste.jsonl.

    Fichiers dans sources/<source>/medias/, nommés <premier message>-<rang>.<extension>.
    """

    KEPT = ("statut", "moyen", "fichier", "sha256", "taille", "format", "dimensions", "pages", "tronque",
            "vignette", "erreur", "deja_dans_hfr")

    def __init__(self, source):
        self.folder = ROOT / "sources" / source / "medias"
        self.path = ROOT / "sources" / source / "medias-manifeste.jsonl"
        self.known = {x["url"]: x for x in read_jsonl(self.path)}
        self.hfr = {}
        for x in read_jsonl(HFR_MANIFEST):
            self.hfr.setdefault(url_key(x["url"]), x)
        self.entries = {}

    def load(self, messages):
        """Une entrée par adresse, d'après les images et les liens directs vers une image ou un PDF
        (signatures exclues), avec l'état déjà acquis. Hors réseau."""
        self.entries, ranks = {}, Counter()
        for m in messages:
            found = [(i["url"], "image", i["contexte"], "image", i.get("nom")) for i in m["images"]]
            found += [(l["url"], media_type(l["url"]), l["contexte"], "lien", None) for l in m["liens"]]
            for url, kind, context, origin, name in found:
                if context == "signature" or kind not in ("image", "pdf"):
                    continue
                if name and name.lower().endswith(".pdf"):
                    kind = "pdf"
                e = self.entries.get(url)
                if not e:
                    ranks[m["id"]] += 1
                    e = self.entries[url] = {
                        "url": url, "hote": host_of(url), "type": kind, "statut": None, "premier_message": m["id"],
                        "auteur": m["auteur"], "date": m["date"], "auteur_arche": False, "messages": [],
                        "_rang": ranks[m["id"]]}
                    if name:
                        e["nom"] = name
                    e.update({k: self.known[url][k] for k in self.KEPT if k in self.known.get(url, {})})
                    if e["statut"] in ACQUIRED and not (ROOT / e["fichier"]).exists():
                        e["statut"] = None
                    self._refer_to_hfr(e)
                e["auteur_arche"] |= m["est_auteur_arche"] and context != "citation"
                occurrence = {"id": m["id"], "contexte": context, "origine": origin}
                if occurrence not in e["messages"]:
                    e["messages"].append(occurrence)
        return self.entries

    def _refer_to_hfr(self, e):
        """Adresse déjà traitée pour le fil HardWare.fr : renvoi, sans nouvelle demande."""
        twin = self.hfr.get(url_key(e["url"]))
        if twin and e["statut"] not in ACQUIRED:
            acquired = twin["statut"] in ACQUIRED
            e["statut"] = "non_telecharge" if acquired else twin["statut"]
            e["deja_dans_hfr"] = twin["fichier"] if acquired else twin["statut"]
            if twin.get("vignette"):
                e["vignette"] = True

    def save(self):
        write_jsonl(self.path, [{k: v for k, v in e.items() if not k.startswith("_")} for e in self.entries.values()])

    def download(self, site="", select=lambda e: True, retry=False):
        """Un essai direct par adresse sans statut (et, avec retry, par adresse « a_reprendre »).

        Un refus ou un 429 du site lui-même (domaine « site ») arrête tout ; venant d'un autre
        hébergeur, il écarte cet hébergeur jusqu'à la fin de la passe.
        """
        self.folder.mkdir(parents=True, exist_ok=True)
        todo = [e for e in self.entries.values() if select(e) and "deja_dans_hfr" not in e
                and (e["statut"] is None or retry and e["statut"] == "a_reprendre")]
        taken = {Path(e["fichier"]).stem for e in self.entries.values() if e["statut"] in ACQUIRED}
        dropped = {}
        try:
            for n, e in enumerate(todo, 1):
                host = host_of(e["url"])
                key = medias.domain(host)
                try:
                    if key in dropped:
                        raise Transient(f"non tenté ({dropped[key]})")
                    data, final_url = medias.fetch(e["url"])
                    if medias.REPLACEMENT_NAME.search(urlsplit(final_url).path) and medias.normalize(e["url"]) != final_url:
                        raise Absent("redirigé vers une image de remplacement")
                    kind = "pdf" if "nom" in e and data.startswith(b"%PDF-") else e["type"]
                    ext = medias.validate(data, final_url, kind)
                    e["type"] = kind
                    self._store(e, data, ext, taken)
                except (Refused, Absent, Transient) as x:
                    e.update(statut="a_reprendre", erreur=f"{host} : {x}")
                    if key not in dropped and (isinstance(x, Refused) or "429" in str(x)):
                        if site and key == medias.domain(site):
                            raise Stop(f"ARRÊT : {host} refuse un fichier ({x}). Adresse : {e['url']}") from None
                        dropped[key] = f"{x}, hébergeur non sollicité davantage"
                print(f"{n}/{len(todo)} {e['statut']:12} {e['url'][:110]}  {e.get('erreur', '')}", flush=True)
                if n % 10 == 0:
                    self.save()
        finally:
            self.save()

    def _store(self, e, data, ext, taken):
        n = e["_rang"]
        while (name := f"{e['premier_message']}-{n:02d}") in taken:
            n += 1
        taken.add(name)
        path = self.folder / f"{name}.{ext}"
        path.write_bytes(data)
        e.pop("erreur", None)
        e.update(statut="recupere", moyen={"voie": "origine", "adresse": e["url"]}, fichier=path.relative_to(ROOT).as_posix(),
                 sha256=hashlib.sha256(data).hexdigest(), taille=len(data), format=ext)
        if ext == "pdf":
            e["pages"] = medias.pdf_pages(data)
        else:
            e["dimensions"] = medias.dimensions(data, ext)
        if medias.THUMBNAIL.search(e["url"]):
            e["vignette"] = True
        if not medias.is_complete(data, ext):
            e["tronque"] = True


def missing_hfr_images():
    """Images du fil HardWare.fr absentes ou connues en vignette seulement."""
    return [x for x in read_jsonl(HFR_MANIFEST) if x["type"] == "image" and (x["statut"] not in ACQUIRED or x.get("vignette"))]
