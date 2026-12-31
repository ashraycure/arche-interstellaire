"""Collecte du site strangepaths.com : article « Arche interstellaire », ses commentaires, fils du forum.

Lit sources/strangepaths/selection.jsonl (fils retenus et écartés, avec la raison) ; écrit dans
sources/strangepaths/ : raw/ (pages telles que reçues), pages.jsonl (article), messages.jsonl
(commentaires et messages du forum), fils.jsonl, medias/, medias-manifeste.jsonl, rapport.md.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/strangepaths.py                collecte, extraction, médias, rapport
  python -I -X utf8 outils/collecte/strangepaths.py --collecte     pages seulement (réseau)
  python -I -X utf8 outils/collecte/strangepaths.py --extraction   données et rapport depuis raw/ (sans réseau)
  python -I -X utf8 outils/collecte/strangepaths.py --medias       extraction, puis médias manquants (réseau)
Options : --essai (collecte limitée à la première page de l'article et d'un fil), --reprendre (redemande
les pages déjà archivées), --reessayer (retente les médias « a_reprendre »).
"""
import argparse
import hashlib
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
from commun import (ACQUIRED, ROOT, Body, MediaManifest, Node, RawArchive, Rules, clean, host_of, inner_html,
                    markdown_table, media_type, missing_hfr_images, name_key, parse, read_jsonl, write_jsonl)
from medias import file_name, format_mb

SOURCE = "strangepaths"
OUTPUT = ROOT / "sources" / SOURCE
SITE = "https://strangepaths.com/"
FORUM = SITE + "forum/"
ARK_AUTHOR = "Gilgamesh"
ARTICLES = {"fr": SITE + "arche-interstellaire/2007/02/14/fr/", "en": SITE + "interstellar-ark/2007/02/14/en/",
            "it": SITE + "arca-interstellare/2007/02/15/it/"}
# Commentaires, propres à chaque version : fil, préfixe des identifiants, numéro de l'article, mot du titre de la liste.
COMMENTS = {"fr": ("article-arche-interstellaire", "sp-c", 106, "Commentaires"),
            "en": ("article-interstellar-ark-en", "sp-ce", 145, "Comments"),
            "it": ("article-arca-interstellare-it", "sp-ci", 151, "Commenti")}
SUBFORUMS = (5, 6, 7)                              # Physique, Calcul, Philosophie (français)
POSTS_PER_PAGE, TOPICS_PER_PAGE = 15, 50
MONTHS = {m: n for n, names in enumerate((
    "janvier january gennaio", "février february febbraio", "mars march marzo", "avril april aprile", "mai may maggio",
    "juin june giugno", "juillet july luglio", "août august agosto", "septembre september settembre",
    "octobre october ottobre", "novembre november novembre", "décembre december dicembre"), 1) for m in names.split()}
FORUM_DATE = re.compile(r"\ble (\d\d?) (\w+) (\d{4}) (\d\d):(\d\d)")
COMMENT_DATE = re.compile(r"(\d\d?) (\w+) (\d{4}), (\d\d?):(\d\d) ([ap])m")
PINGBACK = re.compile(r"\[(?:…|\.\.\.)\].*\[(?:…|\.\.\.)\]", re.S)       # extrait d'une page qui cite l'article
FORMULA = re.compile(r"strangepaths\.com/(?:wp-content/cache/|forum/images/tex/|wp-content/uploads/\d+/\d+/[0-9a-f]{32}\.gif$|wp-content/images/[0-9a-f]{40}(?:\.gif)?$)")


def iso(day, month, year, hour, minute):
    return f"{year}-{MONTHS[month.lower()]:02d}-{int(day):02d}T{int(hour):02d}:{minute}:00"


# --- Collecte -------------------------------------------------------------------

PAGE_SESSION = re.compile(rb'href="\./index\.php\?sid=([0-9a-f]{32})"')


class LightArchive(RawArchive):
    """Archive brute sans le jeton de session que le forum attribue au collecteur et répète dans chaque lien."""

    def fetch(self, url, name, force=False):
        data = super().fetch(url, name, force)
        entry = self.index[url]
        if not entry["fichier"] or "allege" in entry:
            return data
        session = PAGE_SESSION.search(data)
        # Seule la valeur de la page est neutralisée : un autre jeton viendrait d'un lien posté par un participant.
        light = data.replace(session[1], b"0" * 32) if session else data
        entry.update(octets_recus=len(data), sha256_recu=entry["sha256"], allege=light != data)
        entry.update(sha256=hashlib.sha256(light).hexdigest(), taille=len(light))
        (self.folder / entry["fichier"]).write_bytes(light)
        write_jsonl(self.index_path, sorted(self.index.values(), key=lambda x: (x["fichier"] or "~", x["adresse"])))
        return light


def article_name(language, page=1):
    return f"article-{language}.html" if page == 1 else f"article-{language}-commentaires-p{page:02d}.html"


def topic_url(topic, page=1):
    return f"{FORUM}viewtopic.php?t={topic}" + (f"&start={(page - 1) * POSTS_PER_PAGE}" if page > 1 else "")


def topic_name(topic, page=1):
    return f"t{topic}-p{page:02d}.html"


def list_url(forum, page=1):
    return f"{FORUM}viewforum.php?f={forum}" + (f"&start={(page - 1) * TOPICS_PER_PAGE}" if page > 1 else "")


def comment_page_url(language, page):
    # Sans la langue, le site renvoie vers la première page de la version anglaise.
    return f"{SITE}?p={COMMENTS[language][2]}&cp={page}&language={language}" if page > 1 else ARTICLES[language]


def forum_page_count(source):
    m = re.search(r"Page <strong>\d+</strong> sur <strong>(\d+)</strong>", source)
    return int(m[1]) if m else 1


def comment_page_count(source):
    return max([1, *map(int, re.findall(r"[?&](?:amp;|#038;)?cp=(\d+)#comments", source))])


def collect(force, trial):
    raw = LightArchive(SOURCE)

    def fetch(url, name):
        data = raw.fetch(url, name, force)
        print(f"{name:34} {len(data) if data else 'absente'}", flush=True)
        return data.decode("utf-8") if data else ""

    if trial:
        fetch(ARTICLES["fr"], article_name("fr"))
        fetch(topic_url("38"), topic_name("38"))
        return
    for language, (_, _, _, heading) in COMMENTS.items():
        first = fetch(ARTICLES[language], article_name(language))
        for page in range(2, comment_page_count(first) + 1):
            source = fetch(comment_page_url(language, page), article_name(language, page))
            if f"<strong>[{page}]</strong>" not in source or not re.search(rf'id="comments">\d+ {heading} ', source):
                raise SystemExit(f"ARRÊT : la page {page} des commentaires ({language}) n'est pas celle attendue")
    for forum in SUBFORUMS:
        first = fetch(list_url(forum), f"liste-f{forum}-p01.html")
        for page in range(2, forum_page_count(first) + 1):
            fetch(list_url(forum, page), f"liste-f{forum}-p{page:02d}.html")
    for x in read_jsonl(OUTPUT / "selection.jsonl"):
        if x["retenu"]:
            first = fetch(topic_url(x["fil"]), topic_name(x["fil"]))
            for page in range(2, forum_page_count(first) + 1):
                fetch(topic_url(x["fil"], page), topic_name(x["fil"], page))


# --- Extraction -----------------------------------------------------------------

class SiteRules(Rules):
    """Article et commentaires (WordPress), messages du forum (phpBB)."""

    internal_hosts = ("strangepaths.com",)

    def __init__(self, base):
        self.base = base
        self.captions = {}            # adresse d'image -> légende affichée à l'agrandissement

    def skip(self, node):
        return node.has_class("attachwrapper") or node.has_class("postmetadata")

    def is_quote(self, node):
        return node.tag == "blockquote" or node.has_class("quotewrapper")

    def read_quote(self, node):
        title = node.first(lambda n: n.has_class("quotetitle"))
        content = node.first(lambda n: n.has_class("quotecontent"))
        if not content:
            return None, None, node
        author = re.fullmatch(r"(.+?) a écrit ?:", clean(title.raw())) if title else None
        return author[1] if author else None, None, content

    def image_text(self, node):
        url, alt = node.attrs.get("src") or "", node.attrs.get("alt") or ""
        if "/images/smilies/" in url:
            return alt or ":smiley:"
        if node.has_class("tex") and alt:
            return f"[TEX]{alt}[/TEX]"
        if "/styles/strangepaths/" in url:
            return ""
        return None

    def image_url(self, node):
        url, parent = node.attrs.get("src") or "", node.parent
        # Une vignette de l'article mène à la taille réelle : c'est elle qu'on relève.
        if parent and parent.tag == "a" and parent.has_class("imagelink"):
            url = parent.attrs["href"].strip()
            self.captions[own_https(url)] = clean(parent.attrs.get("title") or node.attrs.get("alt") or "")
        return own_https(url)

    def attachment(self, node):
        url = node.attrs.get("href") or node.attrs.get("src") or ""
        if not re.match(r"(?:\./|https?://(?:www\.)?strangepaths\.com/forum/)?download\.php\?", url):
            return None
        image = node if node.tag == "img" else node.first(lambda n: n.tag == "img")
        name = clean((image.attrs.get("alt") if image else "") or node.raw())
        ident = parse_qs(urlsplit(url).query).get("id")
        if not ident or media_type("http://x/" + name) not in ("image", "pdf"):
            return None
        return {"url": f"{FORUM}download.php?id={ident[0]}", "nom": name}


def own_https(url):
    return re.sub(r"^http://(?:www\.)?strangepaths\.com/", SITE, url)


def rewrite_footnotes(root):
    """Appels et textes des notes de l'article : [note N], pour ne pas les confondre avec un exposant."""
    for n in root.find_all(lambda n: n.tag in ("sup", "li")):
        if n.tag == "sup":
            a = n.first(lambda x: x.tag == "a" and (x.attrs.get("href") or "").startswith("#footnote-"))
            if a:
                n.tag, n.children = "span", [f" [note {clean(a.raw())}]"]
        elif m := re.match(r"footnote-(\d+)-", n.attrs.get("id") or ""):
            back = n.first(lambda x: x.tag == "a" and (x.attrs.get("href") or "").startswith("#footnote-link"))
            if back:
                siblings = back.parent.children
                i = siblings.index(back)
                before = siblings[i - 1] if i else ""
                if isinstance(before, str) and before.rstrip().endswith("["):
                    siblings[i - 1] = before.rstrip()[:-1]
                    if i + 1 < len(siblings) and isinstance(siblings[i + 1], str):
                        siblings[i + 1] = siblings[i + 1].lstrip()[1:]
                siblings.remove(back)
            n.tag = "div"
            n.children.insert(0, f"[note {m[1]}] ")


def with_captions(reader):
    for i in reader.images:
        if reader.rules.captions.get(i["url"]):
            i["legende"] = reader.rules.captions[i["url"]]
    return reader.images


def read_article(raw, language, anomalies):
    """Fiche d'une version de l'article ; seule la version française est convertie."""
    name, url = article_name(language), ARTICLES[language]
    entry = raw.index.get(url)
    if not entry or not entry["fichier"]:
        anomalies.append(f"article ({language}) : non collecté")
        return None
    source = raw.read(name).decode("utf-8")
    post = parse(source).first(lambda n: re.fullmatch(r"post-\d+", n.attrs.get("id") or ""))
    title = post.first(lambda n: n.tag == "h2")
    byline = clean(post.first(lambda n: n.tag == "small").raw())
    date = re.search(r"(\d\d?) (\w+) (\d{4})|(\w+) (\d\d?)(?:st|nd|rd|th)?,? (\d{4})", byline)
    day, month, year = (date[1], date[2], date[3]) if date[1] else (date[5], date[4], date[6])
    author = byline.split(",")[0].strip()
    page = {"id": f"sp-article-{language}", "source": SOURCE, "titre": clean(title.raw()), "url": url, "langue": language,
            "date": f"{year}-{MONTHS[month.lower()]:02d}-{int(day):02d}", "date_collecte": entry["date_requete"],
            "auteur": author, "est_auteur_arche": author == ARK_AUTHOR, "fichier": f"raw/{name}", "converti": language == "fr"}
    if language != "fr":
        return {**page, "raison": "traduction, gardée brute (décision D36)"}
    body = post.first(lambda n: n.tag == "div" and n.attrs.get("lang") == language)
    if not body or not body.end:
        anomalies.append("article (fr) : corps introuvable ou mal fermé")
        return None
    html = inner_html(source, body)
    rewrite_footnotes(body)
    reader = Body(SiteRules(url))
    text = reader.text(body)
    return {**page, "html": html, "texte": text, "citations": reader.quotes, "liens": reader.links,
            "liens_internes": reader.internal_links, "images": with_captions(reader)}


def message(ident, thread, title, url, language, page, rank, author, date, edited, html, text, reader):
    return {"id": ident, "source": SOURCE, "fil": thread, "titre_fil": title, "url": url, "langue": language, "page": page, "rang": rank,
            "auteur": author, "est_auteur_arche": author == ARK_AUTHOR, "retrolien": False, "date": date, "date_edition": edited,
            "html": html, "texte": text, "citations": reader.quotes, "liens": reader.links,
            "liens_internes": reader.internal_links, "images": with_captions(reader), "signature": None}


def read_comments(source, language, page, title, anomalies):
    thread, prefix = COMMENTS[language][:2]
    messages, numbers = [], []
    root = parse(source)
    for li in root.find_all(lambda n: n.tag == "li" and re.fullmatch(r"comment-\d+", n.attrs.get("id") or "")):
        ident = li.attrs["id"][8:]
        author = li.first(lambda n: n.tag == "cite")
        meta = li.first(lambda n: n.has_class("commentmetadata"))
        date = COMMENT_DATE.search(clean(meta.raw())) if meta else None
        number = li.first(lambda n: n.has_class("comment-number"))
        if not (author and date and number and li.end and meta.parent is li):
            anomalies.append(f"commentaires ({language}), page {page} : commentaire {ident} incomplet")
            continue
        day, month, year, hour, minute, half = date.groups()
        hour = int(hour) % 12 + (12 if half == "p" else 0)
        html = source[source.index(">", meta.end) + 1:li.end].strip()
        li.children = li.children[li.children.index(meta) + 1:]
        reader = Body(SiteRules(ARTICLES[language]))
        text = reader.text(li)
        numbers.append(int(clean(number.raw())))
        messages.append(message(f"{prefix}{ident}", thread, title, f"{comment_page_url(language, page)}#comment-{ident}", language, page, len(messages) + 1,
                                clean(author.raw()), iso(day, month, year, hour, minute), None, html, text, reader))
    for m in messages:
        m["retrolien"] = bool(PINGBACK.fullmatch(m["texte"]))
    if len(messages) != len(re.findall(r'<li [^>]*id="comment-\d+"', source)):
        anomalies.append(f"commentaires ({language}), page {page} : nombre de blocs différent du brut")
    return messages, numbers


def read_topic_page(source, topic, title, page, anomalies):
    messages, where = [], f"fil {topic}, page {page}"
    for post in parse(source).find_all(lambda n: n.tag == "div" and re.fullmatch(r"p\d+", n.attrs.get("id") or "")):
        ident = post.attrs["id"][1:]
        head = post.first(lambda n: n.has_class("topicauthor"))
        body = post.first(lambda n: n.has_class("postbody"))
        author = head.first(lambda n: n.tag == "strong") if head else None
        date = FORUM_DATE.search(clean(head.raw())) if head else None
        if not (author and date and body and body.end):
            anomalies.append(f"{where} : message {ident} incomplet")
            continue
        notice = next((n for n in post.find_all(lambda n: n.has_class("notice")) if "édition" in n.raw()), None)
        edited = FORUM_DATE.search(clean(notice.raw())) if notice else None
        # Tout texte hors du corps, de l'en-tête et de la mention d'édition serait perdu : le signaler.
        rest = clean(" ".join(e if isinstance(e, str) else e.raw() for e in post.children if e not in (head, body, notice)))
        if rest:
            anomalies.append(f"{where} : message {ident}, texte hors du corps : {rest[:80]}")
        reader = Body(SiteRules(FORUM))
        text = reader.text(body)
        html = inner_html(source, body)
        marks = []
        for wrapper in body.find_all(lambda n: n.has_class("attachwrapper")):
            html = html.replace(source[wrapper.start:source.index(">", wrapper.end) + 1], "")
            for content in wrapper.find_all(lambda n: n.has_class("attachcontent")):
                # Commentaire laissé par l'auteur du message à côté du fichier.
                label = next((n for n in content.find_all(lambda n: n.tag == "span") if clean(n.raw()).startswith("Commentaire:")), None)
                comment = clean(label.raw())[len("Commentaire:"):].strip() if label else ""
                for n in content.find_all(lambda n: n.tag in ("a", "img")):
                    attachment = reader.rules.attachment(n)
                    if attachment and attachment["url"] not in {i["url"] for i in reader.images}:
                        mark = reader.add_image(attachment["url"], "piece_jointe", name=attachment["nom"])
                        marks.append(f"{mark} ({attachment['nom']} : {comment})" if comment else mark)
                    elif n.tag == "a" and "download.php?" in (n.attrs.get("href") or "") and not attachment:
                        # Ni image ni PDF : signalée, jamais demandée.
                        number = parse_qs(urlsplit(n.attrs["href"]).query)["id"][0]
                        name = clean(n.raw())
                        marks.append(f"[fichier « {name} »]" + (f" ({comment})" if comment else ""))
                        reader.internal_links.append({"url": f"{FORUM}download.php?id={number}", "texte": name, "contexte": "piece_jointe"})
            if not marks:
                anomalies.append(f"{where} : message {ident}, pièce jointe non relevée : {clean(wrapper.raw())[:80]}")
        if marks:
            text = (text + "\n\nPièces jointes : " + " ".join(marks)).strip()
        messages.append(message(f"sp-{ident}", topic, title, f"{FORUM}viewtopic.php?p={ident}#p{ident}", "fr", page, len(messages) + 1,
                                clean(author.raw()), iso(*date.groups()), iso(*edited.groups()) if edited else None,
                                html.strip(), text, reader))
    if len(messages) != len(re.findall(r'<div id="p\d+"', source)):
        anomalies.append(f"{where} : nombre de blocs différent du brut")
    return messages


def summary(thread, title, url, pages, messages, converted, reason=None):
    line = {"fil": thread, "titre": title, "url": url, "langue": messages[0]["langue"], "pages": pages, "messages": len(messages),
            "retroliens": sum(m["retrolien"] for m in messages),
            "premiere_date": min(m["date"] for m in messages), "derniere_date": max(m["date"] for m in messages),
            "ouvert_par": messages[0]["auteur"], "messages_auteur_arche": sum(m["est_auteur_arche"] for m in messages),
            "converti": converted}
    return {**line, "raison": reason} if reason else line


def read_lists(raw):
    """Fils annoncés par les pages de liste des sous-forums archivées."""
    topics = {}
    for name in sorted(x["fichier"] for x in raw.index.values() if (x["fichier"] or "").startswith("liste-")):
        for row in parse(raw.read(name).decode("utf-8")).find_all(lambda n: n.tag == "tr"):
            link = row.first(lambda n: n.tag == "a" and n.has_class("topictitle"))
            if link and not row.first(lambda n: n.tag == "tr"):
                ident = re.search(r"[?&]t=(\d+)", link.attrs["href"])[1]
                author = clean(row.first(lambda n: n.has_class("topicauthor")).raw())
                replies = int(clean(row.first(lambda n: n.has_class("topicdetails")).raw()))
                topics.setdefault(ident, {"fil": ident, "titre": clean(link.raw()), "auteur": author, "messages": replies + 1,
                                          "sous_forum": name.split("-")[1]})
    return topics


def extract_comments(raw, article, anomalies):
    """Commentaires d'une version de l'article : (messages, résumé du fil). Les traductions ont les leurs."""
    language = article["langue"]
    source = raw.read(article_name(language)).decode("utf-8")
    total, title = comment_page_count(source), f"{article['titre']} (commentaires de l'article)"
    announced = int(re.search(r'id="comments">(\d+) ', source)[1])
    comments, numbers = [], []
    for page in range(1, total + 1):
        if not (OUTPUT / "raw" / article_name(language, page)).exists():
            anomalies.append(f"commentaires ({language}) : page {page} manquante")
            continue
        found, n = read_comments(raw.read(article_name(language, page)).decode("utf-8"), language, page, title, anomalies)
        comments += found
        numbers += n
    if numbers != list(range(1, announced + 1)):
        anomalies.append(f"commentaires ({language}) : {announced} annoncés, {len(numbers)} extraits, ou numérotation discontinue")
    return comments, summary(COMMENTS[language][0], title, ARTICLES[language], total, comments, True)


def extract():
    raw, anomalies, everything, threads = RawArchive(SOURCE), [], [], []
    pages = [p for p in (read_article(raw, language, anomalies) for language in ARTICLES) if p]
    comments = {p["langue"]: extract_comments(raw, p, anomalies) for p in pages}
    if "fr" in comments:
        everything += comments["fr"][0]
        threads.append(comments["fr"][1])

    lists = read_lists(raw)
    selection = read_jsonl(OUTPUT / "selection.jsonl")
    for x in (x for x in selection if x["retenu"]):
        topic, messages = x["fil"], []
        if not (OUTPUT / "raw" / topic_name(topic)).exists():
            anomalies.append(f"fil {topic} : non collecté")
            continue
        source = raw.read(topic_name(topic)).decode("utf-8")
        title = clean(parse(source).first(lambda n: n.tag == "a" and n.has_class("titles")).raw())
        total, announced = forum_page_count(source), int(re.search(r"\[ (\d+) messages? \]", source)[1])
        for page in range(1, total + 1):
            if not (OUTPUT / "raw" / topic_name(topic, page)).exists():
                anomalies.append(f"fil {topic} : page {page} manquante")
                continue
            messages += read_topic_page(raw.read(topic_name(topic, page)).decode("utf-8"), topic, title, page, anomalies)
        if announced != len(messages):
            anomalies.append(f"fil {topic} : {announced} messages annoncés, {len(messages)} extraits")
        threads.append(summary(topic, title, topic_url(topic), total, messages, x["converti"], None if x["converti"] else x["raison"]))
        if x["converti"]:
            everything += messages

    # Après les fils du forum : une image citée des deux côtés garde son premier message français.
    for language in ("en", "it"):
        if language in comments:
            everything += comments[language][0]
            threads.append(comments[language][1])

    for thread in dict.fromkeys(m["fil"] for m in everything):
        ms = [m for m in everything if m["fil"] == thread]
        for a, b in zip(ms, ms[1:]):
            if b["date"] < a["date"]:
                anomalies.append(f"fil {thread} : date non croissante, {b['id']} ({b['date']}) après {a['id']} ({a['date']})")
    for ident, n in Counter(m["id"] for m in everything).items():
        if n > 1:
            anomalies.append(f"identifiant {ident} présent {n} fois")
    empty = [m["id"] for m in everything if not m["texte"]]
    if empty:
        anomalies.append(f"{len(empty)} message(s) au texte vide : {', '.join(empty)}")
    variants = {m["auteur"] for m in everything if "gilga" in m["auteur"].casefold() and not m["est_auteur_arche"]}
    if variants:
        anomalies.append(f"pseudonymes proches de celui de l'auteur, non comptés : {', '.join(sorted(variants))}")

    write_jsonl(OUTPUT / "pages.jsonl", pages)
    write_jsonl(OUTPUT / "messages.jsonl", everything)
    write_jsonl(OUTPUT / "fils.jsonl", threads)

    manifest = MediaManifest(SOURCE)
    items = []
    for m in [p for p in pages if p["converti"]] + everything:
        # Les liens vers une image du site lui-même sont internes : les relever aussi.
        shown = {i["url"] for i in m["images"]}
        own = [{**l, "url": own_https(l["url"])} for l in m["liens_internes"] if media_type(l["url"]) in ("image", "pdf")]
        items.append({**m, "liens": m["liens"] + [l for l in own if l["url"] not in shown]})
    manifest.load(items)
    for e in manifest.entries.values():
        if FORMULA.search(e["url"]):
            e["type"] = "formule"
        # Les PDF hébergés ailleurs sont inventoriés, pas demandés.
        if e["type"] == "pdf" and "nom" not in e and e["statut"] is None and host_of(e["url"]) != host_of(SITE):
            e["statut"] = "non_telecharge"
    manifest.save()
    return pages, everything, threads, manifest, anomalies, selection, lists


# --- Rapprochement avec les images du fil HardWare.fr -------------------------------

# Mots des noms de fichier du fil qui peuvent désigner le sujet de chaque schéma de l'article.
SCHEMA_WORDS = {
    "arche-esquisse.jpg": ("esquisse", "flanc", "face", "corolle", "archev0"),
    "arche-coupe.jpg": ("coupe", "flanc"),
    "arche-moyeu.jpg": ("moyeu", "axe"),
    "arche-sol.jpg": ("sol", "plancher", "paroi"),
    "archevoile.png": ("voile", "archev0"),
}
RANDOM_SUFFIX = re.compile(r"(?:\d[a-z]{2}|[a-z]{2}\d)$")      # ajouté par imageshack : archetension + gm9


def stems(name):
    """Noms comparables, sans extension : tel quel, et sans le suffixe aléatoire d'imageshack."""
    stem = re.sub(r"\.\w+$", "", name_key(name)).replace(".", "")
    short = RANDOM_SUFFIX.sub("", stem)
    return {stem} | ({short} if len(short) >= 4 else set())


def text_before(m):
    """Pour chaque image du corps d'un message : son adresse, sa cible et les 40 caractères utiles qui la précèdent."""
    for n, i in enumerate(m["images"], 1):
        position = m["texte"].find(f"[image {n}]")
        before = re.sub(r"[\W_]+", "", m["texte"][:max(position, 0)]).casefold()[-40:]
        if i["contexte"] == "corps" and len(before) == 40:
            yield i["url"], own_https(i["lien_autour"] or i["url"]), before


def match_by_text(messages, manifest, missing):
    """Images que le même texte de l'auteur introduit ici et dans le fil, où elles manquent."""
    missing, here = {x["url"]: x for x in missing}, {}
    for m in messages:
        for url, target, before in text_before(m):
            e = next((manifest.entries[u] for u in (target, url) if manifest.entries.get(u, {}).get("statut") in ACQUIRED), None)
            if e:
                here.setdefault(before, (m, e))
    for m in read_jsonl(ROOT / "sources" / "hfr" / "messages.jsonl"):
        for url, _, before in text_before(m):
            if url in missing and before in here:
                yield (*here[before], m, missing[url])


def size(e):
    return "×".join(map(str, e["dimensions"])) if e.get("dimensions") else e.get("format", "")


def ratio(e):
    d = e.get("dimensions")
    return f"{d[0] / d[1]:.2f}".replace(".", ",") if d and d[1] else ""


def base(path):
    return path.rsplit("/", 1)[-1]


# --- Rapport --------------------------------------------------------------------

STATUSES = ("recupere", "recupere_archive", "non_telecharge", "a_reprendre", "perdu", "bloque", None)


def report(pages, messages, threads, manifest, anomalies, selection, lists):
    article = next(p for p in pages if p["converti"])
    by_id = {m["id"]: m for m in [article, *messages]}
    entries = list(manifest.entries.values())
    link = lambda ident: f"[{ident}]({by_id[ident]['url']})"
    acquired = [e for e in entries if e["statut"] in ACQUIRED]
    own_site = lambda e: host_of(e["url"]) == host_of(SITE)
    own = [m for m in messages if m["est_auteur_arche"]]

    def characters(thread):
        return sum(len(m["texte"]) for m in own if m["fil"] == thread)

    lines = [(t["fil"], t["titre"], t["langue"], "oui" if t["converti"] else "non", t["pages"], t["messages"], t["retroliens"], t["messages_auteur_arche"],
              characters(t["fil"]) if t["converti"] else "", t["premiere_date"][:10], t["derniere_date"][:10], t["ouvert_par"]) for t in threads]
    total = ["**Total**", "", "", "", sum(t["pages"] for t in threads), sum(t["messages"] for t in threads), sum(t["retroliens"] for t in threads),
             sum(t["messages_auteur_arche"] for t in threads), sum(len(m["texte"]) for m in own), "", "", ""]

    from_article = lambda e: e["premier_message"] == article["id"]
    groups = [("Article, images", lambda e: from_article(e) and e["type"] == "image"),
              ("Article, formules sans texte source", lambda e: from_article(e) and e["type"] == "formule"),
              ("Messages, images hébergées par le site", lambda e: not from_article(e) and own_site(e) and e["type"] == "image"),
              ("Messages, formules sans texte source", lambda e: not from_article(e) and e["type"] == "formule"),
              ("Messages, images hébergées ailleurs", lambda e: not from_article(e) and not own_site(e) and e["type"] == "image"),
              ("PDF", lambda e: e["type"] == "pdf")]
    status_lines = []
    for heading, test in groups:
        c = Counter(e["statut"] for e in entries if test(e))
        status_lines.append((heading, *(c[s] for s in STATUSES)))
    status_lines.append(("**Total**", *(sum(l[i] for l in status_lines) for i in range(1, len(STATUSES) + 1))))

    def described(e):
        name = e.get("nom") or file_name(e["url"])
        return base(e["fichier"]), name, size(e), ratio(e), e["date"][:10]

    # Rapprochement avec les images du fil perdues, à reprendre ou connues en vignette.
    missing = missing_hfr_images()
    matched, seen = [], set()
    for e in acquired:
        names = stems(e.get("nom") or file_name(e["url"]))
        for x in missing:
            common = names & stems(file_name(x["url"]))
            if common:
                seen.add((e["url"], x["url"]))
                matched.append((*described(e), x["premier_message"], x["date"][:10], file_name(x["url"]), "vignette" if x.get("vignette") else x["statut"],
                                size(x), ratio(x), base(x["fichier"]) if x.get("fichier") else "", ", ".join(sorted(common))))
    by_text = [(*described(e), link(m["id"]), h["id"], h["date"][:10], file_name(x["url"]), "vignette" if x.get("vignette") else x["statut"])
               for m, e, h, x in match_by_text(messages, manifest, missing)]
    candidates = []
    for e in acquired:
        for x in missing:
            name = name_key(file_name(x["url"]))
            words = [w for w in SCHEMA_WORDS.get(file_name(e["url"]), ()) if w in name]
            if from_article(e) and words and x["date"][:4] in ("2006", "2007") and (e["url"], x["url"]) not in seen:
                candidates.append((base(e["fichier"]), file_name(e["url"]), size(e), ratio(e), x["premier_message"], x["date"][:10], file_name(x["url"]),
                                   "vignette" if x.get("vignette") else x["statut"], size(x), ratio(x), base(x["fichier"]) if x.get("fichier") else "", ", ".join(words)))
    hfr_by_hash = {x["sha256"]: x for x in manifest.hfr.values() if x.get("sha256")}
    same = [(base(e["fichier"]), file_name(e["url"]), base(hfr_by_hash[e["sha256"]]["fichier"])) for e in acquired if e["sha256"] in hfr_by_hash]
    referred = [(link(e["premier_message"]), e["url"], base(e["deja_dans_hfr"])) for e in entries if "deja_dans_hfr" in e]
    hfr_names = {}
    for x in manifest.hfr.values():
        if x["statut"] in ACQUIRED and x["type"] == "image":
            for s in stems(file_name(x["url"])):
                hfr_names.setdefault(s, base(x["fichier"]) + (" (vignette)" if x.get("vignette") else ""))
    retry = [(link(e["premier_message"]), e["date"][:10], "oui" if e["auteur_arche"] else "", e["url"], e.get("erreur", "non essayée"),
              next((hfr_names[s] for s in sorted(stems(file_name(e["url"])), key=len, reverse=True) if s in hfr_names), ""))
             for e in entries if e["statut"] in ("a_reprendre", None) and "deja_dans_hfr" not in e]
    viewers = [(link(m["id"]), "oui" if m["est_auteur_arche"] and l["contexte"] == "corps" else "", l["url"],
                next((hfr_names[s] for s in sorted(stems(parse_qs(urlsplit(l["url"]).query).get("image", [""])[0]), key=len, reverse=True) if s in hfr_names), ""))
               for m in messages for l in m["liens"] if "/my.php?image=" in l["url"]]

    pictures = [(f"[image {n}]", base(e["fichier"]) if (e := manifest.entries[i["url"]])["statut"] in ACQUIRED else e["statut"], file_name(i["url"]), size(e), i.get("legende", ""))
                for n, i in enumerate(article["images"], 1) if not FORMULA.search(i["url"])]
    files = [(link(m["id"]), m["auteur"], l["texte"], l["url"]) for m in messages for l in m["liens_internes"] if l["contexte"] == "piece_jointe"]
    kept = {x["fil"]: x for x in selection}
    others = [t for t in lists.values() if t["fil"] not in kept]
    examined = [(x["fil"], x["titre"], "oui" if x["retenu"] else "non", "oui" if x["converti"] else "non", x["raison"]) for x in selection]
    headings = ["", "Récupérées", "Via archive", "Non téléchargées", "À reprendre", "Perdues", "Bloquées", "Non essayées"]
    names = ["Fichier ici", "Nom ici", "Dimensions", "Rapport l/h", "Date"]
    r = f"""# Rapport — strangepaths.com

Produit par `outils/collecte/strangepaths.py`. Ne pas modifier à la main.

L'auteur de l'arche signe l'article et écrit sur le forum et dans les commentaires sous le pseudonyme « {ARK_AUTHOR} ».

## Chiffres

- Article en français ({article['date']}) : {len(article['texte'])} caractères, {len(article['images'])} images dont {sum(bool(FORMULA.search(i['url'])) for i in article['images'])} formules sans texte source
- Commentaires et messages convertis : {len(messages)}, du {min(m['date'] for m in messages)[:10]} au {max(m['date'] for m in messages)[:10]}
- Dont rétroliens (extraits de sites qui citent l'article, ajoutés d'office aux commentaires) : {sum(m['retrolien'] for m in messages)}
- Messages de l'auteur de l'arche convertis : {len(own)}, {total[8]} caractères de texte (citations exclues)
- Fichiers obtenus : {len(acquired)}, {format_mb(sum(e['taille'] for e in acquired))}, soit {len({e['sha256'] for e in acquired})} contenus différents ; peut-être tronqués : {sum(bool(e.get('tronque')) for e in acquired)}

## Pages

{markdown_table(['Identifiant', 'Titre', 'Langue', 'Date', 'Converti', 'Caractères', 'Fichier brut'], [(p['id'], p['titre'], p['langue'], p['date'], 'oui' if p['converti'] else f"non : {p['raison']}", len(p['texte']) if p['converti'] else '', p['fichier']) for p in pages])}

Les commentaires des trois versions sont distincts : ceux des versions anglaise et italienne sont convertis, l'auteur y répond.

## Messages convertis par langue

{markdown_table(['Langue', 'Messages', 'Dont rétroliens', "Messages de l'auteur", "Caractères de l'auteur"], [(language, sum(m['langue'] == language for m in messages), sum(m['langue'] == language and m['retrolien'] for m in messages), sum(m['langue'] == language for m in own), sum(len(m['texte']) for m in own if m['langue'] == language)) for language in ARTICLES])}

## Rétroliens

{markdown_table(['Message', 'Date', 'Site'], [(link(m['id']), m['date'][:10], m['auteur'].replace('|', '/')) for m in messages if m['retrolien']])}

## Fils

Les totaux comprennent les fils archivés sans conversion, sauf les caractères.

{markdown_table(['Fil', 'Titre', 'Langue', 'Converti', 'Pages', 'Messages', 'Dont rétroliens', "Messages de l'auteur", "Caractères de l'auteur", 'Du', 'Au', 'Ouvert par'], lines + [total])}

## Médias par statut (adresses distinctes)

« Non téléchargées » : fichier déjà acquis pour le fil HardWare.fr (`deja_dans_hfr`), ou PDF hébergé ailleurs, inventorié seulement. « Perdues » et « Bloquées » : état déjà établi pour la même adresse dans le fil HardWare.fr.

{markdown_table(headings, status_lines)}

## Images de l'article

{markdown_table(['Repère', 'Fichier', 'Nom', 'Dimensions', 'Légende'], pictures)}

## Images du fil HardWare.fr perdues, à reprendre ou en vignette, de même nom

Rapprochement par nom de fichier sans accents ni ponctuation, avec et sans le suffixe de trois caractères ajouté par imageshack. Un même nom ne prouve pas la même version : à comparer visuellement quand le fil a gardé une vignette.

{markdown_table([*names, 'Message HFR', 'Date', 'Nom dans le fil', 'État', 'Dimensions', 'Rapport l/h', 'Fichier du fil', 'Nom commun'], sorted(matched))}

## Images du fil HardWare.fr manquantes, introduites ici par le même texte

L'auteur a repris ici un passage du fil avec ses images : les quarante caractères qui précèdent l'image sont les mêmes.

{markdown_table([*names, 'Message', 'Message HFR', 'Date', 'Nom dans le fil', 'État'], by_text)}

## Schémas de l'article : autres paires candidates

Images du fil de 2006 et 2007 dont le nom contient un mot proche du sujet du schéma. Aucune conclusion : la comparaison visuelle reste à faire.

{markdown_table(['Schéma', 'Nom ici', 'Dimensions', 'Rapport l/h', 'Message HFR', 'Date', 'Nom dans le fil', 'État', 'Dimensions', 'Rapport l/h', 'Fichier du fil', 'Mot'], sorted(candidates))}

## Fichiers identiques à un fichier du fil

{markdown_table(['Fichier ici', 'Nom', 'Fichier du fil'], same) if same else 'Aucun.'}

## Images déjà traitées pour le fil HardWare.fr

{markdown_table(['Message', 'Adresse', 'Fichier ou statut dans le fil'], referred)}

## Médias à reprendre

Un essai direct a échoué ; la recherche dans les archives du web reste à faire.

{markdown_table(['Message', 'Date', "De l'auteur", 'Adresse', 'Réponse', 'Même nom dans le fil'], retry)}

## Liens vers une page de visionnage d'image

Pages `my.php` d'imageshack, non demandées : ce ne sont pas des adresses d'image.

{markdown_table(['Message', "De l'auteur", 'Adresse', 'Même nom dans le fil'], viewers)}

## Pièces jointes ni image ni PDF

Signalées, non demandées.

{markdown_table(['Message', 'Auteur', 'Nom', 'Adresse'], files)}

## Fils du forum examinés

{markdown_table(['Fil', 'Titre', 'Archivé', 'Converti', 'Raison'], examined)}

Écartés sur leur titre dans les listes des sous-forums français, sans rapport avec l'arche ({len(others)} fils) : {' ; '.join(f"{t['titre']} (`t={t['fil']}`, {t['auteur']})" for t in others)}.

## Anomalies

{chr(10).join('- ' + a for a in anomalies) or 'Aucune.'}
"""
    (OUTPUT / "rapport.md").write_text(r, encoding="utf-8", newline="\n")
    print(r.split("## Images de l'article")[0])
    print("Anomalies :", *(anomalies or ["aucune"]), sep="\n- ")


def main():
    a = argparse.ArgumentParser(description="Collecte de strangepaths.com")
    a.add_argument("--collecte", action="store_true")
    a.add_argument("--extraction", action="store_true")
    a.add_argument("--medias", action="store_true")
    a.add_argument("--essai", action="store_true")
    a.add_argument("--reprendre", action="store_true")
    a.add_argument("--reessayer", action="store_true")
    a = a.parse_args()
    everything = not (a.collecte or a.extraction or a.medias)
    if a.collecte or everything:
        collect(a.reprendre, a.essai)
    if a.extraction or a.medias or everything:
        results = extract()
        if a.medias or everything:
            results[3].download(site=host_of(SITE), retry=a.reessayer)
        report(*results)


if __name__ == "__main__":
    main()
