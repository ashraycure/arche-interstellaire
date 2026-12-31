"""Collecte du wiki space-nation.org de l'auteur de l'arche, et du blog qui lui a succédé sur le même domaine.

Le site a disparu : tout vient des archives du web. Écrit dans sources/space-nation/ : raw/ (index des
captures, captures d'origine, réponses du service de disponibilité), pages-liste.jsonl, pages.jsonl,
blog.jsonl, medias/, medias-manifeste.jsonl, rapport.md.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/wiki.py                collecte ce qui manque, puis extrait
  python -I -X utf8 outils/collecte/wiki.py --collecte     réseau seulement (captures, médias, disponibilité)
  python -I -X utf8 outils/collecte/wiki.py --extraction   données et rapport depuis raw/ (sans réseau)
  python -I -X utf8 outils/collecte/wiki.py --essai TITRE [TITRE…]   captures de quelques pages seulement
Option : --reessayer (redemande les médias et disponibilités « a_reprendre »).
"""
import argparse
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import parse_qs, unquote, urljoin, urlsplit

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import medias
from archives import CaptureArchive, Journal, ask, available, capture_url, index_digest, index_url, read_index
from commun import (ACQUIRED, ROOT, Absent, Body, Node, Rules, Transient, clean, inner_html, markdown_table, name_key, parse,
                    read_jsonl, write_jsonl)

SOURCE = "space-nation"
OUTPUT = ROOT / "sources" / SOURCE
DOMAIN = "space-nation.org"
BASE = f"http://{DOMAIN}/"
INDEX_FILE = "index-captures.json"
WIKI_END = "2019"                      # ensuite le domaine porte le blog, puis une page de mise en vente
HOME = "Accueil"
# Vues de service utiles à la liste des pages et à l'histoire du wiki.
LISTINGS = ("Spécial:Catégories", "Spécial:Suivi_des_liens/Accueil", "Spécial:Pages_liées/Accueil")
ALIASES = {"user": "Utilisateur", "user_talk": "Discussion_utilisateur", "special": "Spécial", "file": "Fichier",
           "talk": "Discussion", "image": "Fichier", "category": "Catégorie"}


def slug(title):
    t = unicodedata.normalize("NFKD", title.replace("œ", "oe"))
    t = "".join(c for c in t if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def normalize_title(title):
    title = re.sub(r"[\s_]+", "_", title.strip()).strip("_")
    space, colon, rest = title.partition(":")
    if colon and space.lower() in ALIASES:
        title = f"{ALIASES[space.lower()]}:{rest}"
    return title[:1].upper() + title[1:]


def read_address(url):
    """(titre, vue) d'une adresse du wiki. Vue : "" pour la page, sinon edit, history, oldid136… (None, None) hors wiki."""
    u = urlsplit(url.replace("&amp;", "&"))
    query = parse_qs(u.query, keep_blank_values=True)
    if m := re.fullmatch(r"/index\.php/(.+)", u.path):
        title = unquote(m[1])
    elif u.path == "/index.php" and "title" in query:
        title = query.pop("title")[0]
    else:
        return None, None
    view = ""
    if "redlink" in query:
        view = "lien_rouge"
    elif "oldid" in query or "diff" in query:
        view = "oldid" + query.get("oldid", [""])[0] + ("-diff" if "diff" in query else "")
    elif "action" in query:
        view = query["action"][0]
    elif "printable" in query:
        view = "imprimable"
    elif query:
        view = "autre"
    return normalize_title(title), view


# --- Collecte -------------------------------------------------------------------

def load_index(raw):
    data = raw.get(index_url(DOMAIN, matchType="domain"), INDEX_FILE)
    return read_index(data)


def wiki_lines(lines):
    """Captures du wiki par titre : {titre: [(vue, ligne)]}, contenus répétés une seule fois."""
    pages, seen = defaultdict(list), set()
    for l in sorted(lines, key=lambda l: l["timestamp"]):
        title, view = read_address(l["original"])
        if title and l["timestamp"] < WIKI_END:
            if l["statuscode"] == "200" and "html" in l["mimetype"]:
                if (title, view, l["digest"]) in seen:
                    continue
                seen.add((title, view, l["digest"]))
            pages[title].append((view, l))
    return pages


def usable(captures):
    """Vues à lire : la page, son texte source, ses anciennes versions, son historique."""
    return [(v, l) for v, l in captures if l["statuscode"] == "200" and "html" in l["mimetype"]
            and l["digest"] != SUSPENDED and (v in ("", "edit", "history", "raw") or v.startswith("oldid"))]


NOT_CONTENT = re.compile(r"(Spécial|Utilisateur|Discussion|Fichier|Modèle|Catégorie)[^:]*:")
DEGRADED = "201406"                    # ensuite l'accueil est vidé, puis le site suspendu
BLOG_END = "202309"
# Versions où des robots ont inséré de la publicité (709 et 22964 : accueil, annulées ensuite par l'auteur).
VANDALISED = {709, 22964, 61962, 123252}
# Deux pages n'ont qu'une capture ainsi altérée : le paragraphe publicitaire, reconnu à ses liens, en est retiré.
SPAM_HOSTS = ("beatshstore.com",)
ARK = {"Arche_interstellaire_(article)", "Arche_interstellaire", "Arche_de_Gilgamesh", "Trajet_de_l'Arche", "Sol_de_l'Arche",
       "Atmosphère_de_l'Arche", "Anneau_solaire", "Intérieur_de_l'Arche"}
OUT_OF_SCOPE = {"Nation_spatiale", "Constitution_de_la_Nation_spatiale", "La_Prophétie_de_Tsiolkovski", "Séminosphère",
                "Typologie_des_extensions_humaines", "Classification_planétaire"}
SUSPENDED = "SR2U2SBOGVJUXN3LUM4OILCY3HBR3MBT"   # page « compte suspendu » de l'hébergeur (2018)


def capture_name(title, view, line):
    return f"wiki/{slug(title)}-{line['timestamp']}{'-' + view if view else ''}.html"


def content_node(root):
    return root.first(lambda n: n.attrs.get("id") == "bodyContent")


def wiki_links(source):
    """Titres liés dans le corps d'une page : (existants, liens rouges)."""
    blue, red = [], []
    body = content_node(parse(source))
    for a in body.find_all(lambda n: n.tag == "a" and n.attrs.get("href")) if body else ():
        if a.parent.has_class("printfooter"):
            continue
        url = urljoin(BASE, a.attrs["href"])
        if (urlsplit(url).hostname or "") not in (DOMAIN, "www." + DOMAIN):
            continue
        title, view = read_address(url)
        if title and view in ("", "lien_rouge"):
            (red if view else blue).append(title)
    return blue, red


def decode(data):
    return data.decode("utf-8", "replace")


def walk(pages, read, only=()):
    """Parcourt le wiki depuis l'accueil, de lien en lien, par les captures antérieures à sa dégradation.

    read(titre, vue, ligne) donne les octets d'une capture, ou None. Renvoie les titres atteints et les
    liens rouges, chacun avec la page et la capture qui y mènent.
    """
    reached, red = {t: None for t in only or (HOME,)}, {}
    queue = list(reached)
    for title in queue:
        for view, line in usable(pages.get(title, [])):
            data = read(title, view, line)
            if not data or only or view or line["timestamp"] >= DEGRADED:
                continue
            blue_links, red_links = wiki_links(decode(data))
            for t in blue_links:
                if t not in reached and not NOT_CONTENT.match(t):
                    reached[t] = (title, line["timestamp"])
                    queue.append(t)
            for t in red_links:
                red.setdefault(t, (title, line["timestamp"]))
    return reached, red


def blog_lines(lines):
    """Captures du blog à lire : pour chaque adresse, la première, la plus volumineuse et la dernière."""
    groups = defaultdict(list)
    for l in lines:
        path = urlsplit(l["original"]).path
        if (l["statuscode"] == "200" and "html" in l["mimetype"] and WIKI_END <= l["timestamp"] < BLOG_END
                and re.match(r"/(20\d\d/|category/|blog-feed/$)", path)):
            groups[path].append(l)
    chosen = {}
    for path, ls in sorted(groups.items()):
        ls.sort(key=lambda l: l["timestamp"])
        largest = max(ls, key=lambda l: int(l["length"]))
        keep = [ls[0], largest, ls[-1]] if path.startswith("/20") else [largest]
        chosen[path] = (list({l["timestamp"]: l for l in keep}.values()), ls)
    return chosen


def blog_name(path, line):
    return f"blog/{slug(path)}-{line['timestamp']}.html"


def collect_captures(raw, lines, only):
    pages = wiki_lines(lines)

    def read(title, view, line):
        print(f"  {title} {line['timestamp']} {view}", flush=True)
        return raw.get_capture(line, capture_name(title, view, line))

    walk(pages, read, only)
    if only:
        return
    for title in LISTINGS:
        for view, line in usable(pages.get(title, [])):
            read(title, view, line)
    for path, (chosen, _) in blog_lines(lines).items():
        for line in chosen:
            print(f"  blog {path} {line['timestamp']}", flush=True)
            raw.get_capture(line, blog_name(path, line))


# --- Lecture des pages ------------------------------------------------------------

def text_of(node):
    return "".join(e if isinstance(e, str) else text_of(e) for e in node.children)


class WikiRules(Rules):
    base = BASE
    internal_hosts = (DOMAIN,)

    def __init__(self, base=BASE):
        self.base, self.removed = base, []

    def skip(self, node):
        if node.tag == "p" and node.first(lambda n: n.tag == "a" and any(h in (n.attrs.get("href") or "") for h in SPAM_HOSTS)):
            self.removed.append(node)
            return True
        return (node.attrs.get("id") in ("toc", "siteSub", "contentSub", "jump-to-nav", "catlinks")
                or any(node.has_class(c) for c in ("editsection", "magnify", "printfooter", "visualClear", "sharedaddy",
                                                   "jp-relatedposts", "screen-reader-text")))

    def image_text(self, node):
        alt = node.attrs.get("alt") or ""
        if node.has_class("tex"):
            return f"[TEX]{clean(alt.removeprefix('LaTeX:'))}[/TEX]"
        return "" if "/skins/" in (node.attrs.get("src") or "") else None


class WikiBody(Body):
    """Corps d'une page du wiki : ajoute les tableaux, le texte préformaté, le nom et la légende des images."""

    def _visit(self, node, out, context, level, link):
        for e in node.children:
            if isinstance(e, Node) and e.tag == "table" and not e.has_class("gallery") and not self.rules.skip(e):
                out.append("\n" + self._table(e, context, level) + "\n")
                continue
            if isinstance(e, Node) and e.tag == "pre":
                keep_lines(e)
            before = len(self.images)
            wrapper = Node("enveloppe", [], node, 0, 0)
            wrapper.children = [e]
            super()._visit(wrapper, out, context, level, link)
            if isinstance(e, Node) and e.tag == "img" and len(self.images) > before:
                self.images[-1].update(nom=image_name(self.images[-1]), legende=caption_of(e))

    def _table(self, table, context, level):
        rows = []
        for tr in table.find_all(lambda n: n.tag == "tr"):
            cells = [clean(self._inner(c, context, level, None)) for c in tr.children
                     if isinstance(c, Node) and c.tag in ("td", "th")]
            if any(cells):
                rows.append("| " + " | ".join(cells) + " |")
        title = table.first(lambda n: n.tag == "caption")
        return "\n".join(([clean(text_of(title))] if title else []) + rows)


PRE_SPACE = "\ue000"          # espace d'alignement d'un texte préformaté, le temps de la conversion


def keep_lines(node):
    """Texte préformaté : fins de ligne et alignements conservés."""
    children = []
    for e in node.children:
        if isinstance(e, Node):
            keep_lines(e)
            children.append(e)
            continue
        for n, line in enumerate(e.split("\n")):
            if n:
                children.append(Node("br", [], node, 0, 0))
            children.append(re.sub(r" {2,}|\t", lambda m: PRE_SPACE * max(len(m[0]), 2), line))
    node.children = children


def file_of(url):
    """Nom du fichier sur le wiki d'après une adresse d'image, vignette ou non : « 200px-X.png » donne X.png."""
    path = unquote(urlsplit(url).path)
    m = re.search(r"/images/thumb/./../([^/]+)/[^/]+$", path)
    return m[1] if m else path.rsplit("/", 1)[-1]


def full_size(url):
    return re.sub(r"/images/thumb/(./../[^/]+)/[^/]+$", r"/images/\1", url)


def image_name(image):
    title, _ = read_address(image["lien_autour"] or "")
    return title.split(":", 1)[1] if title and title.startswith("Fichier:") else file_of(image["url"])


def caption_of(img):
    node = img.parent
    while node:
        if node.has_class("thumbinner") or node.has_class("gallerybox"):
            caption = node.first(lambda n: n.has_class("thumbcaption") or n.has_class("gallerytext"))
            return clean(text_of(caption)) or None if caption else None
        node = node.parent
    return clean(img.attrs.get("alt") or "") or None


MONTHS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()


def last_change(root):
    node = root.first(lambda n: n.attrs.get("id") == "lastmod")
    m = re.search(r"le (\d+) (\S+) (\d{4}) à (\d\d:\d\d)", clean(text_of(node))) if node else None
    return f"{m[3]}-{MONTHS.index(m[2]) + 1:02d}-{int(m[1]):02d}T{m[4]}:00" if m else None


def convert(source, node, base=BASE):
    """Texte, liens et images d'un corps de page."""
    reader = WikiBody(WikiRules(base))
    text = reader.text(node)
    text = re.sub(r"(?m)^(- )? +", r"\1", text).replace(PRE_SPACE, " ")
    markup = inner_html(source, node)
    for p in reader.rules.removed:
        markup = markup.replace(source[p.start:p.end], "")
    markup = markup.split("<!-- start content -->")[-1].split('<div class="printfooter">')[0].split("<!-- \nNewPP")[0].strip()
    page = {"html": markup, "texte": text, "liens": reader.links, "liens_internes": reader.internal_links, "images": reader.images}
    if reader.rules.removed:
        page["passages_retires"] = [{"raison": "publicité insérée par un robot", "caracteres": len(clean(text_of(p)))}
                                    for p in reader.rules.removed]
    return page


def read_wiki_page(source):
    root = parse(source)
    body, heading = content_node(root), root.first(lambda n: n.attrs.get("id") == "firstHeading")
    if not body or body.first(lambda n: n.has_class("noarticletext")):
        return None
    link = root.first(lambda n: n.attrs.get("id") == "t-permalink")
    link = link and link.first(lambda n: n.tag == "a")
    revision = re.search(r"oldid=(\d+)", link.attrs.get("href") or "") if link else None
    categories = root.first(lambda n: n.attrs.get("id") == "catlinks")
    names = [clean(text_of(a)) for a in categories.find_all(lambda n: n.tag == "a")
             if "atégorie:" in unquote(a.attrs.get("href") or "")] if categories else []
    return {"titre": clean(text_of(heading)), "derniere_modification": last_change(root),
            "revision": int(revision[1]) if revision else None, "categories": names, **convert(source, body)}


def content_key(page):
    return page["texte"], tuple(i["nom"] for i in page["images"])


# --- Extraction -------------------------------------------------------------------

def scope_of(title):
    return "arche" if title in ARK else "hors_perimetre" if title in OUT_OF_SCOPE else "technique"


def wiki_url(title):
    return f"{BASE}index.php/{title}"


def build_page(title, captures, raw):
    """Fiche d'une page réelle : version de référence et autres versions, d'après ses captures archivées."""
    found = []
    for view, line in captures:
        name = capture_name(title, view, line)
        if view not in ("", ) and not view.startswith("oldid") or not (raw.folder / name).exists():
            continue
        page = read_wiki_page(decode(raw.read(name)))
        if page:
            entry = next(x for x in raw.index.values() if x["fichier"] == name)
            found.append({"capture": entry["capture"], "vue": view, "fichier": f"raw/{name}", "sha256": entry["sha256"], **page})
    if not found:
        return None
    found.sort(key=lambda p: p["capture"])
    intact = [p for p in found if p["capture"] < DEGRADED and p["revision"] not in VANDALISED and not p["vue"]]
    reference = (intact or found)[-1]
    converted = scope_of(title) != "hors_perimetre"
    versions, seen = [], {content_key(reference), reference["revision"]}
    # La page avant sa vue « oldid », qui répète la même révision avec un bandeau.
    for p in sorted(reversed(found), key=lambda p: p["vue"] != ""):
        key = content_key(p)
        # Après 2014, le wiki ne sert plus que des pages vidées : ce ne sont pas des versions.
        if key in seen or p["revision"] in seen or (p["capture"] >= DEGRADED and len(p["texte"]) < len(reference["texte"]) / 2):
            continue
        seen |= {key, p["revision"]}
        version = {k: p[k] for k in ("capture", "vue", "revision", "derniere_modification", "fichier", "sha256")}
        version["caracteres"] = len(p["texte"])
        if p["revision"] in VANDALISED:
            version["vandalisee"] = True
        elif converted:
            version.update(texte=p["texte"], images=[i["nom"] for i in p["images"]])
        versions.append(version)
    versions.sort(key=lambda v: v["capture"])
    others = [{"capture": l["timestamp"], "vue": v, "fichier": f"raw/{capture_name(title, v, l)}"} for v, l in captures
              if v in ("edit", "history", "raw") and (raw.folder / capture_name(title, v, l)).exists()]
    if not converted:
        reference = {**reference, "html": "", "texte": "", "liens": [], "liens_internes": [], "images": []}
    return {"id": f"sn-{slug(title)}", "titre": reference["titre"], "url": wiki_url(title), "capture": reference["capture"],
            "fichier": reference["fichier"], "sha256": reference["sha256"], "revision": reference["revision"],
            "derniere_modification": reference["derniere_modification"], "categories": reference["categories"],
            "perimetre": scope_of(title), "converti": converted, "html": reference["html"], "texte": reference["texte"],
            "liens": reference["liens"], "liens_internes": reference["liens_internes"], "images": reference["images"],
            **({"passages_retires": reference["passages_retires"]} if converted and "passages_retires" in reference else {}),
            "versions": versions, "autres_vues": others}


def classify(title, reached, red, pages, built):
    """(classement, règle) d'un titre rencontré dans l'index ou dans les liens des pages réelles."""
    origin = lambda x: f"« {x[0].replace('_', ' ')} », capture du {x[1][:8]}"
    if title == HOME:
        return "reelle", "page d'accueil du wiki"
    if title in reached:
        how = f"liée depuis {origin(reached[title])}"
        return "reelle", how if title in built else how + " ; aucune capture dans les archives"
    if title in red:
        return "lien_rouge", f"lien vers une page inexistante depuis {origin(red[title])}"
    if title.startswith(("Utilisateur:", "Discussion_utilisateur:")):
        return "spam", "page d'utilisateur : aucune n'est liée depuis une page réelle"
    if re.match(r"(Aide|WikiArk):|Discussion:Accueil$", title):
        return "spam", "page de service absente en 2010-2011, puis remplie par des robots à partir de mi-2012"
    if title.startswith("Discussion:"):
        return "spam", "discussion d'un article publicitaire"
    if re.match(r"(Spécial|MediaWiki):|[-$]", title):
        return "service", "page engendrée par le logiciel du wiki, sans contenu propre"
    if title.startswith("Fichier:"):
        return "service", "page de description d'un fichier"
    return "spam", "article qu'aucune page réelle ne lie, connu des archives à partir du " + min(l["timestamp"] for _, l in pages[title])[:8]


def build_list(lines, reached, red, built):
    pages = defaultdict(list)
    for l in lines:
        title, view = read_address(l["original"])
        if title:
            pages[title].append((view, l))
    listing = []
    for title in {*pages, *reached, *red}:
        kind, rule = classify(title, reached, red, pages, built)
        dates = [l["timestamp"] for _, l in pages.get(title, [])]
        listing.append({"titre": title.replace("_", " "), "adresse": wiki_url(title), "classement": kind, "regle": rule,
                        "captures": len(dates), "premiere_capture": min(dates, default=None)})
    order = {"reelle": 0, "lien_rouge": 1, "service": 2, "spam": 3}
    return sorted(listing, key=lambda x: (order[x["classement"]], x["titre"]))


def build_blog(lines, raw):
    posts, categories = [], []
    for path, (chosen, everything) in blog_lines(lines).items():
        if not path.startswith("/20"):
            categories.append((path, len(everything)))
            continue
        found = []
        for line in chosen:
            name = blog_name(path, line)
            if not (raw.folder / name).exists():
                continue
            source = decode(raw.read(name))
            root = parse(source)
            article = root.first(lambda n: n.tag == "article")
            content = article and article.first(lambda n: n.has_class("entry-content"))
            if not content:
                continue
            times = [t for t in article.find_all(lambda n: n.tag == "time") if t.attrs.get("datetime")]
            dates = {c: t.attrs["datetime"] for t in times for c in (t.attrs.get("class") or "").split()}
            found.append({"titre": clean(text_of(article.first(lambda n: n.has_class("entry-title")))), "capture": line["timestamp"],
                          "fichier": f"raw/{name}", "sha256": next(x["sha256"] for x in raw.index.values() if x["fichier"] == name),
                          "date": dates.get("published"), "derniere_modification": dates.get("updated"),
                          "categories": sorted({clean(text_of(a)) for a in article.find_all(lambda n: "category" in (n.attrs.get("rel") or ""))}),
                          "commentaires": len(list(root.find_all(lambda n: n.tag == "li" and n.has_class("comment")))),
                          **convert(source, content, f"https://{DOMAIN}{path}")})
        if not found:
            continue
        best = max(found, key=lambda p: (len(p["texte"]), p["capture"]))
        title = path.strip("/").rsplit("/", 1)[-1]
        converted = "prophetie" not in title
        versions, seen = [], {content_key(best)}
        for p in found:
            if content_key(p) not in seen:
                seen.add(content_key(p))
                versions.append({k: p[k] for k in ("capture", "fichier", "sha256")} | {"caracteres": len(p["texte"])})
        if not converted:
            best = {**best, "html": "", "texte": "", "liens": [], "liens_internes": [], "images": []}
        posts.append({"id": f"sn-blog-{title}", "titre": best["titre"], "url": f"https://{DOMAIN}{path}", "capture": best["capture"],
                      "fichier": best["fichier"], "sha256": best["sha256"], "date": best["date"],
                      "derniere_modification": best["derniere_modification"], "categories": best["categories"],
                      # L'article de bienvenue est le modèle fourni par la plateforme : converti, mais sans rapport avec l'arche.
                      "perimetre": "technique" if converted and "welcome" not in title else "hors_perimetre", "converti": converted,
                      **{k: best[k] for k in ("html", "texte", "liens", "liens_internes", "images", "commentaires")},
                      "versions": versions, "captures_comparees": [p["capture"] for p in found],
                      "autres_captures": [l["timestamp"] for l in everything if l["timestamp"] not in {p["capture"] for p in found}]})
    return posts, categories


# --- Médias -----------------------------------------------------------------------

AVAILABILITY_FILE = "disponibilite.jsonl"
STRAY = "sn-hors-page"                       # fichiers archivés qu'aucune page conservée ne montre
LOGO = "/skins/common/images/ark_corola.gif"  # logo du wiki : l'arche vue par la corolle


def archived_files(lines):
    """Images et PDF du site présents dans l'index : {nom comparable: [lignes, taille réelle d'abord]}.
    Les icônes du logiciel (skins/) sont laissées de côté, sauf le logo du wiki."""
    found = defaultdict(list)
    for l in lines:
        path = unquote(urlsplit(l["original"]).path)
        if l["statuscode"] == "200" and re.match(r"image/|application/pdf", l["mimetype"]) and (
                path.startswith("/images/") or path == LOGO):
            found[file_of(l["original"])].append(l)
    for ls in found.values():
        ls.sort(key=lambda l: ("/thumb/" in l["original"], l["timestamp"]))
    return found


def build_manifest(pages, lines, answers):
    """Une ligne par fichier référencé par une page réelle ou présent dans les archives. Hors réseau :
    les fichiers déjà acquis sont repris du manifeste précédent."""
    path = OUTPUT / "medias-manifeste.jsonl"
    known = {x["nom"]: x for x in read_jsonl(path)}
    archived, not_files, entries, ranks = archived_files(lines), html_captures(lines), {}, Counter()

    def add(name, url, kind, page, origin):
        e = entries.get(name)
        if not e:
            ranks[page["id"]] += 1
            e = entries[name] = {
                "url": full_size(url), "hote": DOMAIN, "type": kind, "statut": None, "premier_message": page["id"],
                "auteur": None, "date": page["derniere_modification"], "auteur_arche": page["id"] != STRAY, "messages": [],
                "nom": name, "adresses_vues": [], "_rang": ranks[page["id"]]}
        occurrence = {"id": page["id"], "contexte": "corps", "origine": origin}
        if page["id"] != STRAY and occurrence not in e["messages"]:
            e["messages"].append(occurrence)
        if url not in e["adresses_vues"]:
            e["adresses_vues"].append(url)

    for page in pages:
        for i in page["images"]:
            add(i["nom"], i["url"], "image", page, "image")
        for l in page["liens_internes"]:
            if urlsplit(l["url"]).path.lower().endswith(".pdf"):
                add(file_of(l["url"]), l["url"], "pdf", page, "lien")
    home = next((p for p in pages if p["id"] == "sn-accueil"), None)
    if home and file_of(LOGO) in archived:
        add(file_of(LOGO), BASE.rstrip("/") + LOGO, "image", home, "logo")
    for name, ls in sorted(archived.items()):
        if name not in entries:
            kind = "pdf" if "pdf" in ls[0]["mimetype"] else "image"
            add(name, ls[0]["original"], kind, {"id": STRAY, "derniere_modification": None}, "archive")
    for name, e in entries.items():
        old = known.get(name, {})
        if old.get("statut") in ACQUIRED and (ROOT / old["fichier"]).exists():
            e.update({k: old[k] for k in ("statut", "moyen", "fichier", "sha256", "taille", "format", "dimensions", "pages",
                                          "tronque", "vignette") if k in old})
        else:
            judge(e, name in archived, answers, not_files)
    return entries


def addresses_of(e):
    return list(dict.fromkeys([e["url"], *e["adresses_vues"]]))


def judge(e, in_index, answers, not_files):
    """Statut d'un fichier non obtenu : « perdu » si l'index et le service de disponibilité l'ignorent tous deux."""
    replies = [answers.get(u) for u in addresses_of(e)]
    if in_index or any(r is None or r["reponse"] == "panne" for r in replies):
        e.update(statut="a_reprendre", erreur="archive : capture connue, fichier non obtenu" if in_index
                 else "archive (disponibilité) : pas de réponse exploitable")
    elif announced(e, answers, not_files):
        e.update(statut="a_reprendre", erreur="archive (disponibilité) : capture annoncée, absente de l'index")
    else:
        sold = any(r["reponse"] == "capture" for r in replies)
        e.update(statut="perdu", erreur="archive (index du domaine) : " + ("page de mise en vente du domaine seulement" if sold else "aucune capture")
                 + " ; archive (disponibilité) : " + ("la même" if sold else "aucune capture"))


def write_manifest(entries):
    write_jsonl(OUTPUT / "medias-manifeste.jsonl",
                [{k: v for k, v in e.items() if not k.startswith("_")} for e in entries.values()])


def html_captures(lines):
    """Captures qui sont des pages, pas des fichiers : la mise en vente du domaine répond 200 à toute adresse."""
    return {(l["timestamp"], file_of(l["original"])) for l in lines if "html" in l["mimetype"]}


def announced(e, answers, not_files):
    """Captures annoncées par le seul service de disponibilité, au format des lignes de l'index."""
    found = [answers[u]["capture"] for u in addresses_of(e) if answers.get(u, {}).get("capture")]
    found = [c for c in found if (c["timestamp"], file_of(c["url"])) not in not_files]
    return [{"timestamp": c["timestamp"], "original": re.sub(r"^https?://web\.archive\.org/web/\d+/", "", c["url"]), "digest": None}
            for c in found if c["status"] == "200"]


def download_media(entries, lines, answers):
    folder = OUTPUT / "medias"
    folder.mkdir(parents=True, exist_ok=True)
    archived = archived_files(lines)
    for name, e in entries.items():
        candidates = archived.get(name) or announced(e, answers, html_captures(lines))
        if e["statut"] in ACQUIRED or not candidates:
            continue
        errors, digests = [], set()
        for line in candidates:
            if line["digest"] and line["digest"] in digests:
                continue
            digests.add(line["digest"])
            try:
                data, _ = ask(capture_url(line["timestamp"], line["original"]))
                ext = medias.validate(data, line["original"], e["type"])
            except (Absent, Transient, medias.Refused) as x:
                errors.append(f"archive {line['timestamp']} : {x}")
                continue
            target = folder / f"{e['premier_message']}-{e['_rang']:02d}.{ext}"
            target.write_bytes(data)
            e.pop("erreur", None)
            e.update(statut="recupere_archive", fichier=target.relative_to(ROOT).as_posix(), sha256=hashlib.sha256(data).hexdigest(),
                     moyen={"voie": "archive", "adresse": line["original"], "capture": line["timestamp"],
                            "empreinte_conforme": index_digest(data) == line["digest"] if line["digest"] else None}, taille=len(data), format=ext)
            e["pages" if ext == "pdf" else "dimensions"] = medias.pdf_pages(data) if ext == "pdf" else medias.dimensions(data, ext)
            if "/thumb/" in line["original"]:
                e["vignette"] = True
            if not medias.is_complete(data, ext):
                e["tronque"] = True
            break
        else:
            e.update(statut="a_reprendre", erreur=" ; ".join(errors))
        print(f"  {e['statut']} {name} {e.get('erreur', '')}", flush=True)
        write_manifest(entries)


def read_answers(raw):
    return {x["adresse"]: x for x in read_jsonl(raw.folder / AVAILABILITY_FILE)}


def check_availability(raw, addresses, retry):
    """Deuxième avis avant de conclure à une absence : le service de disponibilité, adresse par adresse."""
    answers = read_answers(raw)
    todo = [u for u in addresses if u not in answers or retry and answers[u]["reponse"] == "panne"]
    for n, url in enumerate(todo, 1):
        try:
            closest = available(url)
            answers[url] = {"adresse": url, "reponse": "capture" if closest else "aucune", "capture": closest}
        except Transient as e:
            answers[url] = {"adresse": url, "reponse": "panne", "erreur": str(e)}
        print(f"  disponibilité {n}/{len(todo)} {answers[url]['reponse']} {url}", flush=True)
        write_jsonl(raw.folder / AVAILABILITY_FILE, [answers[u] for u in sorted(answers)])


# --- Assemblage -------------------------------------------------------------------

def load(raw):
    """Tout ce qui se déduit de raw/, sans réseau."""
    lines = read_index(raw.read(INDEX_FILE))
    pages = wiki_lines(lines)

    def read(title, view, line):
        name = capture_name(title, view, line)
        return raw.read(name) if (raw.folder / name).exists() else None

    reached, red = walk(pages, read)
    built = {}
    for title in reached:
        if page := build_page(title, usable(pages.get(title, [])), raw):
            built[title] = page
    posts, categories = build_blog(lines, raw)
    return lines, pages, reached, red, built, posts, categories


def collect_media(raw, retry):
    lines, _, reached, _, built, posts, _ = load(raw)
    entries = build_manifest([*built.values(), *posts], lines, read_answers(raw))
    download_media(entries, lines, {})
    addresses = [u for e in entries.values() if e["statut"] not in ACQUIRED for u in addresses_of(e)]
    addresses += [u for t in reached if t not in built for u in (wiki_url(t), f"{BASE}index.php?title={t}")]
    check_availability(raw, addresses, retry)
    download_media(entries, lines, read_answers(raw))


def extract(raw):
    lines, pages, reached, red, built, posts, categories = load(raw)
    answers = read_answers(raw)
    entries = build_manifest([*built.values(), *posts], lines, answers)
    for page in [*built.values(), *posts]:
        for i in page["images"]:
            i["dans_les_archives"] = entries[i["nom"]]["statut"] in ACQUIRED
    listing = build_list(lines, reached, red, built)
    write_manifest(entries)
    write_jsonl(OUTPUT / "pages-liste.jsonl", listing)
    write_jsonl(OUTPUT / "pages.jsonl", list(built.values()))
    write_jsonl(OUTPUT / "blog.jsonl", posts)
    report(raw, lines, reached, listing, built, posts, categories, entries, answers)


# --- Rapport ----------------------------------------------------------------------

def other_media():
    """Médias déjà collectés ailleurs, par nom de fichier comparable."""
    found = defaultdict(list)
    for source in ("hfr", "futura", "strangepaths"):
        for x in read_jsonl(ROOT / "sources" / source / "medias-manifeste.jsonl"):
            for name in {name_key(medias.file_name(x["url"])), name_key(x.get("nom") or "")} - {""}:
                found[name].append((source, x))
    return found


def match(name, others):
    """(meilleur fichier obtenu, état) d'une image du wiki dans les autres collectes."""
    same = others.get(name_key(name), [])
    got = [(s, x) for s, x in same if x["statut"] in ACQUIRED]
    if got:
        source, best = max(got, key=lambda y: (not y[1].get("vignette"), (y[1].get("dimensions") or [0])[0], y[1]["fichier"]))
        size = "×".join(map(str, best["dimensions"])) if best.get("dimensions") else best.get("format", "")
        return best["fichier"], ("vignette " if best.get("vignette") else "") + size
    return "", ", ".join(sorted({f"{s} : {x['statut']}" for s, x in same})) or "inconnue ailleurs"


def report(raw, lines, reached, listing, built, posts, categories, entries, answers):
    kinds = Counter(x["classement"] for x in listing)
    scopes = Counter(p["perimetre"] for p in built.values())
    converted = [p for p in built.values() if p["converti"]]
    images = [e for e in entries.values() if e["type"] == "image" and e["premier_message"] != STRAY and e["messages"][0]["origine"] == "image"]
    pdfs = [e for e in entries.values() if e["type"] == "pdf"]
    got = [e for e in entries.values() if e["statut"] in ACQUIRED]
    others = other_media()
    captures = [x for x in raw.index.values() if x["capture"]]
    mismatched = [x["fichier"] for x in captures if x["fichier"] and x["empreinte_conforme"] is False]
    absent = [x for x in captures if not x["fichier"]]
    without = [t for t in reached if t not in built]
    icons = {l["original"] for l in lines if "/skins/" in l["original"] and l["mimetype"].startswith("image/")
             and l["statuscode"] == "200" and not l["original"].endswith(LOGO)}
    matched = [(e, *match(e["nom"], others)) for e in images]
    anomalies = []
    if mismatched:
        anomalies.append(f"empreinte différente de celle de l'index : {', '.join(mismatched)}")
    for x in absent:
        anomalies.append(f"capture illisible ({x['erreur']}) : {x['adresse']}")
    for t in without:
        said = [answers.get(u) for u in (wiki_url(t), f"{BASE}index.php?title={t}")]
        verdict = ("aucune capture selon l'index et le service de disponibilité" if all(a and a["reponse"] == "aucune" for a in said)
                   else "aucune capture selon l'index ; service de disponibilité à interroger de nouveau"
                   if any(not a or a["reponse"] == "panne" for a in said) else "capture annoncée par le service de disponibilité, à examiner")
        anomalies.append(f"page réelle « {t.replace('_', ' ')} » : {verdict}")
    for p in built.values():
        for v in p["versions"]:
            if v.get("vandalisee"):
                anomalies.append(f"« {p['titre']} », version du {v['derniere_modification'] or v['capture']} : publicité insérée par un robot, texte non repris")
        for x in p.get("passages_retires", []):
            anomalies.append(f"« {p['titre']} » : {x['caracteres']} caractères retirés ({x['raison']}), aucune capture intacte")
        if p["converti"] and not p["texte"]:
            anomalies.append(f"« {p['titre']} » : texte vide")

    def rows(scope):
        return [(p["titre"], p["capture"][:8], (p["derniere_modification"] or "")[:10], len(p["texte"]) if p["converti"] else "non convertie",
                 len(p["images"]), sum(i["dans_les_archives"] for i in p["images"]), len(p["versions"]))
                for p in built.values() if p["perimetre"] == scope]

    heads = ["Page", "Capture", "Dernière modification", "Caractères", "Images", "Dont présentes", "Autres versions"]
    text = f"""# Rapport — wiki et blog `space-nation.org`

Produit par `outils/collecte/wiki.py`. Ne pas modifier à la main.

Le site a disparu. Tout vient des archives du web, dans la forme d'origine des pages.

## Chiffres

- Index des captures : {len({l['urlkey'] for l in lines})} adresses, {len(lines)} captures, de {min(l['timestamp'] for l in lines)[:4]} à {max(l['timestamp'] for l in lines)[:4]}
- Titres du wiki : {kinds['reelle']} pages réelles (dont {len(built)} avec capture), {kinds['lien_rouge']} liens rouges, {kinds['spam']} titres de spam, {kinds['service']} adresses de service (`pages-liste.jsonl`)
- Pages réelles avec capture : {scopes['arche']} sur l'arche, {scopes['technique']} techniques, {scopes['hors_perimetre']} hors périmètre (archivées brutes)
- Texte converti : {sum(len(p['texte']) for p in converted)} caractères, dont {sum(len(p['texte']) for p in converted if p['perimetre'] == 'arche')} sur l'arche
- Pages ayant plusieurs versions distinctes : {sum(bool(p['versions']) for p in built.values())}
- Images référencées : {len(images)} fichiers, dont {sum(e['statut'] in ACQUIRED for e in images)} dans les archives, {sum(e['statut'] == 'perdu' for e in images)} perdues, {sum(e['statut'] == 'a_reprendre' for e in images)} à reprendre
- PDF du site référencés : {len(pdfs)}, dont {sum(e['statut'] in ACQUIRED for e in pdfs)} dans les archives, {sum(e['statut'] == 'perdu' for e in pdfs)} perdus, {sum(e['statut'] == 'a_reprendre' for e in pdfs)} à reprendre
- Captures archivées : {sum(bool(x['fichier']) for x in captures)}, {medias.format_mb(sum(x['taille'] or 0 for x in raw.index.values()))} avec l'index ; fichiers obtenus : {len(got)}, {medias.format_mb(sum(e['taille'] for e in got))}

## Comment les pages réelles sont reconnues

On part de l'accueil et on suit les liens, de page en page, dans les captures antérieures à juin 2014. Une page atteinte est réelle ; un lien vers une page inexistante est un lien rouge. Ce que rien ne lie est du spam : pages d'utilisateurs, articles publicitaires, pages d'aide remplies par des robots. Les adresses de service (`Spécial:`, feuilles de style) sont engendrées par le logiciel. Les pages `Fichier:` ne sont pas listées : leurs images sont dans le manifeste.

## Pages sur l'arche

{markdown_table(heads, rows('arche'))}

## Pages techniques

{markdown_table(heads, rows('technique'))}

## Pages hors périmètre

{markdown_table(heads, rows('hors_perimetre'))}

## Versions successives

{markdown_table(['Page', 'Capture', 'Dernière modification', 'Révision', 'Caractères', 'Remarque'], [(p['titre'], v['capture'][:8], (v['derniere_modification'] or '')[:10], v['revision'] or '', v['caracteres'], 'altérée par un robot' if v.get('vandalisee') else '') for p in built.values() for v in p['versions']])}

Le texte source du wiki n'a été capturé que pour l'accueil (vues `edit` dans `raw/wiki/`, champ `autres_vues`). Les pages `Spécial:Suivi_des_liens/Accueil` (2010, 2011, 2012) donnent les dates de modification des pages liées.

## Blog (2019-2020)

{markdown_table(['Article', 'Capture', 'Publié', 'Modifié', 'Caractères', 'Autres captures', 'Versions distinctes'], [(p['titre'], p['capture'][:8], (p['date'] or '')[:10], (p['derniere_modification'] or '')[:10], len(p['texte']) if p['converti'] else 'non converti', len(p['autres_captures']) + len(p['captures_comparees']) - 1, len(p['versions'])) for p in posts])}

Pages de liste archivées brutes : {', '.join(f'`{path}`' for path, _ in categories)}. L'article de bienvenue est le modèle fourni par la plateforme, à peine retouché.

## Images référencées, par page

{markdown_table(['Page', 'Référencées', 'Présentes', 'Absentes'], [(p['titre'], len(p['images']), sum(i['dans_les_archives'] for i in p['images']), ', '.join(i['nom'] for i in p['images'] if not i['dans_les_archives'])) for p in built.values() if p['images']])}

## Rapprochement avec les autres collectes

Par nom de fichier. Le nom ne prouve pas la version : un même fichier du wiki a pu être mis à jour.

Images du wiki retrouvées ailleurs : {sum(bool(f) for _, f, _ in matched)} sur {len(matched)} ; ni dans les archives ni ailleurs : {sum(not f and e['statut'] not in ACQUIRED for e, f, _ in matched)}.

{markdown_table(['Image', 'Première page', 'Légende', 'Archives', 'Fichier obtenu ailleurs', 'Dimensions ou état'], [(e['nom'], e['premier_message'], next((i['legende'] or '' for p in built.values() for i in p['images'] if i['nom'] == e['nom']), ''), e['statut'], f, s) for e, f, s in matched])}

## Fichiers obtenus dans les archives

{markdown_table(['Fichier', 'Nom', 'Dimensions ou pages', 'Taille', 'Capture', 'Remarque'], [(e['fichier'].rsplit('/', 1)[-1], e['nom'], '×'.join(map(str, e['dimensions'])) if e.get('dimensions') else f"{e.get('pages') or '?'} pages", e['taille'], e['moyen']['capture'][:8], 'vignette' if e.get('vignette') else 'logo du wiki' if e['nom'] == file_of(LOGO) else 'référencé par aucune page conservée' if e['premier_message'] == STRAY else '') for e in got])}

Images obtenues ici et manquantes ailleurs : {', '.join(f"{e['nom']} ({match(e['nom'], others)[1]})" for e in got if e['type'] == 'image' and name_key(e['nom']) in others and not match(e['nom'], others)[0]) or 'aucune'}.

Non repris : {len(icons)} icônes du logiciel du wiki (`/skins/`).

## PDF absents

{markdown_table(['Nom', 'Page', 'Statut'], [(e['nom'], e['premier_message'], e['statut']) for e in pdfs if e['statut'] not in ACQUIRED])}

## Anomalies

{chr(10).join('- ' + a for a in anomalies) or 'Aucune.'}
"""
    (OUTPUT / "rapport.md").write_text(text, encoding="utf-8", newline="\n")
    print(text.split("## Comment")[0])
    print("Anomalies :", *(anomalies or ["aucune"]), sep="\n- ")


def main():
    a = argparse.ArgumentParser(description="Collecte du wiki et du blog space-nation.org dans les archives du web")
    a.add_argument("--collecte", action="store_true")
    a.add_argument("--extraction", action="store_true")
    a.add_argument("--essai", nargs="+", metavar="TITRE")
    a.add_argument("--reessayer", action="store_true")
    a = a.parse_args()
    raw = CaptureArchive(SOURCE)
    if a.collecte or a.essai or not a.extraction:
        lines = load_index(raw)
        collect_captures(raw, lines, [normalize_title(t) for t in a.essai or ()])
        if not a.essai:
            collect_media(raw, a.reessayer)
        print(f"Requêtes : {Journal.requests}, pannes : {Journal.failures}", *Journal.messages, sep="\n  ")
    if a.extraction or not (a.collecte or a.essai):
        extract(raw)


if __name__ == "__main__":
    main()
