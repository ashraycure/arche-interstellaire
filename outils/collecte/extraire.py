"""Extrait messages, liens et médias des pages archivées (sources/hfr/raw/).

Écrit dans sources/hfr/ : messages.jsonl, liens-externes.jsonl, medias-inventaire.jsonl,
rapport-1.1.md. Bibliothèque standard seulement, aucun accès réseau.
Usage (depuis la racine du projet) : python -X utf8 outils/collecte/extraire.py
"""
import json
import re
from collections import Counter, defaultdict
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "sources" / "hfr"
RAW = OUTPUT / "raw"
BASE = "https://forum.hardware.fr/hfr/Discussions/Sciences/"
ARK_AUTHORS = {"gilgamesh d'uruk", "humwawa"}
VOID_TAGS = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "wbr"}
BLOCK_TAGS = {"p", "div", "table", "tr", "ul", "ol", "li"}
DATE = re.compile(r"(\d\d)-(\d\d)-(\d{4})\s*à\s*(\d\d:\d\d:\d\d)")

EXTENSIONS = {
    "image": "jpg jpeg png gif bmp svg webp tif tiff",
    "pdf": "pdf ps djvu",
    "tableur": "xls xlsx ods csv",
    "document": "doc docx odt rtf txt ppt pptx pps ppsx odp",
    "archive": "zip rar 7z gz tar tgz",
    "video": "avi mpg mpeg mp4 mov wmv flv webm mkv swf",
    "audio": "mp3 ogg wav m4a",
    "modele3d": "blend obj stl skp 3ds dae fbx gltf glb step stp unitypackage",
}
TYPE_BY_EXTENSION = {e: t for t, exts in EXTENSIONS.items() for e in exts.split()}
VIDEO_HOSTS = ("youtube.com", "youtu.be", "dailymotion.com", "vimeo.com", "video.google.com", "video.google.fr")
SHARING_HOSTS = ("dropbox.com", "drive.google.com", "docs.google.com", "mega.nz", "mega.co.nz", "1fichier.com",
                 "wetransfer.com", "cjoint.com", "onedrive.live.com", "1drv.ms", "skydrive.live.com", "dl.free.fr")
FORMULA_HOSTS = ("chart.apis.google.com", "www.forkosh.dreamhost.com", "www.sciweavers.org", "latex.codecogs.com")


class Node:
    __slots__ = ("tag", "attrs", "children", "parent", "start", "end", "opening_end")

    def __init__(self, tag, attrs, parent, start, opening_end):
        self.tag, self.attrs, self.parent = tag, dict(attrs), parent
        self.children, self.start, self.opening_end, self.end = [], start, opening_end, None

    def has_class(self, c):
        return c in (self.attrs.get("class") or "").split()

    def find_all(self, test):
        for e in self.children:
            if isinstance(e, Node):
                if test(e):
                    yield e
                yield from e.find_all(test)

    def first(self, test):
        return next(self.find_all(test), None)

    def raw(self):
        return "".join(e if isinstance(e, str) else e.raw() for e in self.children)


class Tree(HTMLParser):
    """Arbre fidèle à l'imbrication de la source ; garde la position de chaque balise."""

    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
        self.lines = [0] + [m.end() for m in re.finditer("\n", source)]
        self.root = self.current = Node("racine", [], None, 0, 0)
        self.feed(source)
        self.close()

    def position(self):
        line, col = self.getpos()
        return self.lines[line - 1] + col

    def handle_starttag(self, tag, attrs):
        p = self.position()
        n = Node(tag, attrs, self.current, p, p + len(self.get_starttag_text()))
        self.current.children.append(n)
        if tag not in VOID_TAGS:
            self.current = n

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID_TAGS:
            self.current = self.current.parent

    def handle_endtag(self, tag):
        n = self.current
        while n and n.tag != tag:
            # une balise fermante orpheline ne doit pas sortir du tableau ou du bloc courant
            if n.tag in ("table", "td", "div") and tag not in ("table", "div", "td", "tr", "body", "html"):
                return
            n = n.parent
        if n and n.parent:
            n.end = self.position()
            self.current = n.parent

    def handle_data(self, d):
        self.current.children.append(d)


def clean(s):
    return re.sub(r"\s+", " ", re.sub("[\u200b\u200c\u200d\ufeff]", "", s)).strip()


def is_quote(n):
    return n.tag == "table" and (n.has_class("citation") or n.has_class("quote"))


def is_smiley(url):
    return (urlsplit(url).hostname or "") == "forum-images.hardware.fr"


def iso(m):
    return f"{m[3]}-{m[2]}-{m[1]}T{m[4]}"


class Body:
    """Parcourt un corps de message : texte, citations, liens, images."""

    def __init__(self):
        self.quotes, self.links, self.internal_links, self.images = [], [], [], []

    def text(self, node, context, level=0):
        chunks = []
        self._visit(node, chunks, context, level, None)
        t = "".join(chunks).replace("\u200b", "").replace("\u00a0", " ")
        t = re.sub(r"[ \t]+\n", "\n", t)
        t = re.sub(r"\n (?! )", "\n", t)
        return re.sub(r"\n{3,}", "\n\n", t).strip()

    def _visit(self, node, out, context, level, link):
        for e in node.children:
            if isinstance(e, str):
                out.append(re.sub(r"[ \t\r\n]+", " ", e))
                continue
            if e.has_class("edited") or e.has_class("signature") or e.tag in ("script", "style"):
                continue
            if is_quote(e):
                num = self._quote(e, level)
                out.append(f"\n[citation {num}]\n")
            elif e.tag == "br":
                out.append("\n")
            elif e.tag == "img":
                url = (e.attrs.get("src") or "").strip()
                if is_smiley(url):
                    out.append(e.attrs.get("alt") or "")
                elif url:
                    self.images.append({"url": urljoin(BASE, url), "contexte": context, "lien_autour": link})
                    out.append(f"[image {len(self.images)}]")
            elif e.tag == "a" and e.attrs.get("href"):
                url = urljoin(BASE, e.attrs["href"].strip())
                inner = []
                self._visit(e, inner, context, level, url)
                txt = clean("".join(inner))
                out.append("".join(inner))
                if url.startswith(("http://", "https://", "ftp://")):
                    target = self.internal_links if (safe_urlsplit(url)[0]) == "forum.hardware.fr" else self.links
                    target.append({"url": url, "texte": txt, "contexte": context})
            elif e.tag == "strike":
                inner = []
                self._visit(e, inner, context, level, link)
                out.append("~~" + "".join(inner) + "~~")
            else:
                if e.tag in BLOCK_TAGS:
                    out.append("\n")
                if e.tag == "li":
                    out.append("- ")
                self._visit(e, out, context, level, link)
                if e.tag in BLOCK_TAGS:
                    out.append("\n")

    def _quote(self, table, level):
        entry = {"num": len(self.quotes) + 1, "niveau": level + 1, "auteur": None, "id_message": None, "texte": ""}
        self.quotes.append(entry)
        td = table.first(lambda n: n.tag == "td") or table
        title = next((n for n in td.children if isinstance(n, Node) and n.tag == "b" and n.has_class("s1")), None)
        if title:
            m = re.match(r"(.+?) a écrit\s*:", clean(title.raw()))
            entry["auteur"] = m[1] if m else None
            a = title.first(lambda n: n.tag == "a")
            m = re.search(r"#(t\d+)", (a.attrs.get("href") or "") if a else "")
            entry["id_message"] = m[1] if m else None
            td.children.remove(title)
        entry["texte"] = self.text(td, "citation", level + 1)
        return entry["num"]


def safe_urlsplit(url):
    try:
        u = urlsplit(url)
        return (u.hostname or "").lower(), unquote(u.path)
    except ValueError:
        return "", ""


def strip_sub_blocks(source, para):
    """HTML du corps, sans la mention d'édition ni la signature."""
    cuts = [(n.start, source.find(">", n.end) + 1) for n in para.find_all(lambda n: n.has_class("edited") or n.has_class("signature")) if n.end]
    html, p = [], para.opening_end
    for d, f in sorted(cuts):
        if d >= p:
            html.append(source[p:d])
            p = f
    html.append(source[p:para.end])
    return "".join(html)


def read_page(path, page, anomalies):
    source = path.read_bytes().decode("utf-8")
    messages, rank, ads = [], 0, 0
    for t in Tree(source).root.find_all(lambda n: n.tag == "table" and n.has_class("messagetable")):
        author_node = t.first(lambda n: n.tag == "b" and n.has_class("s2"))
        author = clean(author_node.raw()) if author_node else ""
        anchor = t.first(lambda n: n.tag == "a" and re.fullmatch(r"t\d+", n.attrs.get("name") or ""))
        if not anchor:
            if author == "Publicité":
                ads += 1
            else:
                anomalies.append(f"page {page} : bloc sans identifiant (auteur « {author} »)")
            continue
        rank += 1
        ident = anchor.attrs["name"]
        para = t.first(lambda n: n.tag == "div" and (n.attrs.get("id") or "") == "para" + ident[1:])
        toolbar = t.first(lambda n: n.has_class("toolbar"))
        date = DATE.search(clean(toolbar.raw())) if toolbar else None
        if not (para and para.end and date and author):
            anomalies.append(f"page {page} : message {ident} incomplet")
            continue
        edited = para.first(lambda n: n.has_class("edited"))
        m_ed = re.search(r"Message édité par .*? le " + DATE.pattern, clean(edited.raw())) if edited else None
        html = strip_sub_blocks(source, para)
        repeated = bool(re.match(r"\s*<p><strong>Reprise du message précédent :</strong>", html))
        if repeated:
            # Retirer la seule mention ajoutée par le forum : le message suit parfois dans le même paragraphe.
            p1 = para.first(lambda n: n.tag == "p")
            p1.children = [e for e in p1.children if not (isinstance(e, Node) and e.tag == "strong" and e.raw().startswith("Reprise du message"))]
        sig = para.first(lambda n: n.has_class("signature"))
        c = Body()
        text = c.text(para, "corps")
        signature = None
        if sig:
            sig.attrs["class"] = ""
            s = Body()
            signature = re.sub(r"^-{5,}\s*", "", s.text(sig, "signature"))
            c.links += s.links
            c.images += s.images
        messages.append({
            "id": ident, "page": page, "rang": rank, "auteur": author,
            "est_auteur_arche": author.casefold().replace("’", "'") in ARK_AUTHORS,
            "date": iso(date), "date_edition": iso(m_ed) if m_ed else None,
            "html": html, "texte": text, "citations": c.quotes, "liens": c.links,
            "liens_internes": c.internal_links, "images": c.images, "signature": signature, "_reprise": repeated,
        })
    return messages, ads


def media_type(url):
    host, path = safe_urlsplit(url)
    ext = path.rsplit(".", 1)[-1].lower() if "." in path.rsplit("/", 1)[-1] else ""
    if ext in TYPE_BY_EXTENSION and path.strip("/"):
        return TYPE_BY_EXTENSION[ext]
    if any(host == h or host.endswith("." + h) for h in VIDEO_HOSTS):
        return "video"
    if any(host == h or host.endswith("." + h) for h in SHARING_HOSTS):
        return "partage"
    return None


def write_jsonl(name, lines):
    with open(OUTPUT / name, "w", encoding="utf-8", newline="\n") as f:
        for x in lines:
            f.write(json.dumps(x, ensure_ascii=False) + "\n")


def markdown_table(headings, lines):
    return "\n".join(["| " + " | ".join(headings) + " |", "|" + "---|" * len(headings)]
                     + ["| " + " | ".join(str(c).replace("|", "\\|") for c in l) + " |" for l in lines])


def main():
    anomalies, seen, repeats = [], {}, 0
    files = {int(p.stem[5:]): p for p in RAW.glob("page-*.html")}
    if not files:
        raise SystemExit("aucune page dans sources/hfr/raw/")
    gaps = sorted(set(range(1, max(files) + 1)) - set(files))
    if gaps:
        anomalies.append(f"pages manquantes : {gaps}")
    ads, previous, announced = 0, None, max(files)
    for page in sorted(files):
        announced = max([announced] + [int(n) for n in re.findall(rb'sujet_55411_(\d+)\.htm" class="cHeader"', files[page].read_bytes())])
        messages, p = read_page(files[page], page, anomalies)
        ads += p
        if not messages:
            anomalies.append(f"page {page} : aucun message")
        for m in messages:
            if m.pop("_reprise"):
                # Le forum répète en tête de page le dernier message de la page précédente.
                repeats += 1
                if m["id"] in seen:
                    if m["id"] != previous:
                        anomalies.append(f"page {page} : le message repris {m['id']} n'est pas le dernier de la page précédente")
                    continue
                anomalies.append(f"page {page} : le message repris {m['id']} est absent de la page précédente (gardé, rattaché à la page {page})")
            elif m["id"] in seen:
                anomalies.append(f"page {page} : identifiant {m['id']} déjà vu page {seen[m['id']]['page']}")
                continue
            seen[m["id"]] = m
        previous = messages[-1]["id"] if messages else None
    if announced > max(files):
        anomalies.append(f"la pagination annonce {announced} pages, {max(files)} archivées")

    msgs = list(seen.values())
    by_page = Counter(m["page"] for m in msgs)
    # rang recalculé sans le message repris, pour désigner la position réelle dans la page
    ranks = Counter()
    for m in msgs:
        ranks[m["page"]] += 1
        m["rang"] = ranks[m["page"]]
    for a, b in zip(msgs, msgs[1:]):
        if b["date"] < a["date"]:
            anomalies.append(f"date non croissante : {b['id']} ({b['date']}) après {a['id']} ({a['date']})")
    empty = [m["id"] for m in msgs if not m["texte"]]
    if empty:
        anomalies.append(f"{len(empty)} message(s) au texte vide : {', '.join(empty[:20])}")
    cited = {c["id_message"]: c["auteur"] for m in msgs for c in m["citations"] if c["id_message"] and c["id_message"] not in seen}
    orphans = set(cited)
    by_ark_author = sum((a or "").casefold() in ARK_AUTHORS for a in cited.values())
    if orphans:
        anomalies.append(f"{len(orphans)} message(s) cité(s) mais absent(s) du fil archivé (supprimés, ou d'un autre fil), dont {by_ark_author} attribué(s) à l'auteur de l'arche : "
                         + ", ".join(sorted(orphans, key=lambda x: int(x[1:]))))

    links, media = [], []
    for m in msgs:
        origin = {"id": m["id"], "page": m["page"], "auteur": m["auteur"], "est_auteur_arche": m["est_auteur_arche"], "date": m["date"]}
        for l in m["liens"]:
            host = safe_urlsplit(l["url"])[0]
            links.append({**l, "hote": host, "message": origin})
            t = media_type(l["url"])
            if t and l["contexte"] != "signature":
                media.append({"url": l["url"], "hote": host, "type": t, "origine": "lien", "contexte": l["contexte"],
                               "lien_autour": None, "message": origin})
        for i in m["images"]:
            if i["contexte"] == "signature":
                continue
            host = safe_urlsplit(i["url"])[0]
            media.append({"url": i["url"], "hote": host, "type": "formule" if host in FORMULA_HOSTS else "image",
                           "origine": "image", "contexte": i["contexte"], "lien_autour": i["lien_autour"], "message": origin})
    write_jsonl("messages.jsonl", msgs)
    write_jsonl("liens-externes.jsonl", links)
    write_jsonl("medias-inventaire.jsonl", media)

    authors = Counter(m["auteur"] for m in msgs)
    ark_messages = [m for m in msgs if m["est_auteur_arche"]]
    urls = defaultdict(set)
    author_urls = defaultdict(set)
    for x in media:
        urls[x["type"]].add(x["url"])
        if x["message"]["est_auteur_arche"] and x["contexte"] == "corps":
            author_urls[x["type"]].add(x["url"])
    displayed = {x["url"]: x["hote"] for x in media if x["origine"] == "image"}
    author_displayed = {x["url"]: x["hote"] for x in media
                  if x["origine"] == "image" and x["message"]["est_auteur_arche"] and x["contexte"] == "corps"}
    linked_files = {x["url"]: (x["hote"], x["type"]) for x in media if x["origine"] == "lien"}
    image_hosts, author_hosts, file_hosts = Counter(displayed.values()), Counter(author_displayed.values()), Counter(h for h, _ in linked_files.values())
    first = msgs[0]
    r = f"""# Rapport 1.1 — archivage du fil

Produit par `outils/collecte/extraire.py`. Ne pas modifier à la main.

## Chiffres

- Pages archivées : {len(files)} (pagination annoncée : {announced})
- Messages uniques : {len(msgs)}
- Blocs « Publicité » écartés : {ads}
- Reprises en tête de page (« Reprise du message précédent ») : {repeats}, dédoublonnées
- Période : {min(m['date'] for m in msgs)} → {max(m['date'] for m in msgs)} (heure affichée par le forum)
- Messages de l'auteur de l'arche : {len(ark_messages)} ({', '.join(f'{a} : {n}' for a, n in Counter(m['auteur'] for m in ark_messages).most_common())})
- Auteurs distincts : {len(authors)}
- Premier message : `{first['id']}`, {len(first['texte'])} caractères de texte, édité le {first['date_edition']}
- Liens externes : {len(links)} occurrences, {len({l['url'] for l in links})} adresses distinctes (dont {sum(l['contexte'] == 'signature' for l in links)} occurrences dans des signatures)
- Médias inventoriés : {len(media)} occurrences, {len({x['url'] for x in media})} adresses distinctes (signatures exclues)

## Dix premiers auteurs

{markdown_table(['Auteur', 'Messages'], authors.most_common(10))}

## Médias par type (adresses distinctes)

{markdown_table(['Type', 'Total', "Dans le corps des messages de l'auteur de l'arche"], [(t, len(u), len(author_urls[t])) for t, u in sorted(urls.items(), key=lambda x: -len(x[1]))])}

## Images affichées, par hébergeur (adresses distinctes)

{markdown_table(['Hébergeur', 'Total', "Dont auteur de l'arche"], [(h, n, author_hosts[h]) for h, n in image_hosts.most_common()])}

## Fichiers en lien, par hébergeur (adresses distinctes)

{markdown_table(['Hébergeur', 'Fichiers'], file_hosts.most_common())}

## Anomalies

{chr(10).join('- ' + a for a in anomalies) or 'Aucune.'}

## Messages par page

{markdown_table(['Page', 'Messages'], [(p, by_page[p]) for p in sorted(files)])}
"""
    (OUTPUT / "rapport-1.1.md").write_text(r, encoding="utf-8", newline="\n")
    print(r.split("## Messages par page")[0])


if __name__ == "__main__":
    main()
