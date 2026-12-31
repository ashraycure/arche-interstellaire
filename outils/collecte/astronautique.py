"""Collecte des fils du Forum de la conquête spatiale (moteur Forumactif) où l'arche est discutée.

Lit sources/astronautique/selection.jsonl (fils retenus et écartés, avec la raison) ; écrit dans sources/astronautique/ :
raw/ (pages telles que reçues), fils.jsonl, messages.jsonl, medias/, medias-manifeste.jsonl, rapport.md.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/astronautique.py                 collecte, extraction, médias, rapport
  python -I -X utf8 outils/collecte/astronautique.py --collecte      pages seulement (réseau)
  python -I -X utf8 outils/collecte/astronautique.py --extraction    données et rapport depuis raw/ (sans réseau)
  python -I -X utf8 outils/collecte/astronautique.py --medias        extraction, puis médias manquants (réseau)
  python -I -X utf8 outils/collecte/astronautique.py --listes ADRESSE [ADRESSE…]
        archive les listes de sujets de ces sous-forums (ex. f21-autres) et affiche les fils à examiner
Options : --fil N (un seul fil) et --pages N (N premières pages) pour un essai de collecte,
--reprendre (redemande les pages déjà archivées), --reessayer (retente les médias « a_reprendre »).
"""
import argparse
import re
import sys
from collections import Counter
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parent))
import medias
from commun import (ACQUIRED, ROOT, Body, MediaManifest, RawArchive, Rules, clean, inner_html, markdown_table,
                    name_key, parse, read_jsonl, url_key, write_jsonl)
from medias import file_name, format_mb

SOURCE = "astronautique"
OUTPUT = ROOT / "sources" / SOURCE
SITE = "https://astronautique.actifforum.com/"
ARK_AUTHOR = "Gilgamesh"
TOPICS_PER_LIST = 50
POSTS_PER_PAGE = 25
MONTHS = ("Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Aoû", "Sep", "Oct", "Nov", "Déc")
DATE = r"\w{3} (\d{1,2}) (\w{3,4}) (\d{4}) - (\d{1,2}):(\d\d)"
EDITED = re.compile(rf"Dernière édition par .*? ?le {DATE}, édité \d+ fois")
# Le forum retire aux visiteurs les liens posés sur un texte et montre les adresses nues sans les rendre cliquables.
BARE_URL = re.compile(r"(?:(?:https?|ftp)://|\bwww\.)(?:(?!~~)[^\s<>\"\[\]«»])+", re.I)
# Service d'images du forum : ce qu'il sert à la place d'une image disparue (reconnu par medias.validate).
medias.REPLACEMENTS["d28f3347aa8d5ef1cff4e57c589a8ce825b4350e1667d9808a29fa8c89d8e96b"] = "2img.net, image par défaut"


def node_text(node):
    return "".join(e if isinstance(e, str) else node_text(e) for e in node.children)


# --- Collecte -------------------------------------------------------------------

def page_name(thread, page):
    return f"t{thread}-p{page:02d}.html"


def page_url(first_url, page, step):
    """« t690-titre » → « t690p25-titre » : le rang du premier élément suit le numéro."""
    return first_url if page == 1 else re.sub(r"/([tf]\d+)-", rf"/\1p{(page - 1) * step}-", first_url)


def page_count(source):
    m = re.search(r"Page <strong>\d+</strong> sur <strong>(\d+)</strong>", source)
    return int(m[1]) if m else 1


def collect(threads, force, limit):
    raw = RawArchive(SOURCE)
    for t in threads:
        first = raw.fetch(t["url"], page_name(t["fil"], 1), force)
        if first is None:
            print(f"{t['fil']} : introuvable", flush=True)
            continue
        total = page_count(first.decode("utf-8"))
        for page in range(2, min(total, limit or total) + 1):
            raw.fetch(page_url(t["url"], page, POSTS_PER_PAGE), page_name(t["fil"], page), force)
        print(f"{t['fil']} : {total} page(s)  {t['url']}", flush=True)


def read_list(source):
    """Sujets d'une page de liste : (fil, titre, auteur, dernier message, nombre de réponses)."""
    for li in parse(source).find_all(lambda n: n.tag == "li" and n.has_class("row")):
        a = li.first(lambda n: n.has_class("topictitle"))
        author = li.first(lambda n: n.has_class("span-tab"))
        last = li.first(lambda n: n.has_class("lastpost"))
        m = re.match(r"/t(\d+)", a.attrs.get("href") or "") if a else None
        if m and author:
            name = re.sub(r"^par ", "", clean(node_text(author)))
            last = clean(node_text(last)).replace(" Derniers Messages", ", ") if last else ""
            replies = li.first(lambda n: n.tag == "dd" and n.has_class("posts"))
            replies = re.match(r"\s*(\d+)", node_text(replies)) if replies else None
            yield m[1], clean(node_text(a)), name, last, int(replies[1]) if replies else None


def collect_lists(forums, force):
    raw = RawArchive(SOURCE)
    for forum in forums:
        code = forum.split("-")[0]
        total = page_count(raw.fetch(SITE + forum, f"liste-{code}-p01.html", force).decode("utf-8"))
        for page in range(2, total + 1):
            raw.fetch(page_url(SITE + forum, page, TOPICS_PER_LIST), f"liste-{code}-p{page:02d}.html", force)
        topics = {}
        for page in range(1, total + 1):
            for topic in read_list(raw.read(f"liste-{code}-p{page:02d}.html").decode("utf-8")):
                topics[topic[0]] = topic
        print(f"## {forum} : {total} page(s), {len(topics)} sujets", flush=True)
        for ident, title, author, last, _ in topics.values():
            if author == ARK_AUTHOR or ARK_AUTHOR in last or re.search(r"\barches?\b|interstell|fusion|hélium|deut[ée]r", title, re.I):
                print(f"{ident}\t{author}\t{title}\t{last}", flush=True)


# --- Extraction -----------------------------------------------------------------

class ForumRules(Rules):
    base = SITE
    internal_hosts = ("astronautique.actifforum.com", "forum-conquete-spatiale.fr")

    def skip(self, node):
        return node.tag == "cite"          # « Untel a écrit: », lu par read_quote

    def read_quote(self, node):
        content = next((e for e in node.children if not isinstance(e, str) and e.tag == "div"), node)
        cite = next((e for e in content.children if not isinstance(e, str)), None)
        author = clean(node_text(cite)) if cite and cite.tag == "cite" else ""
        return re.sub(r"\s*a écrit\s*:$", "", author) or None, None, content

    def image_text(self, node):
        url = node.attrs.get("src") or ""
        if node.has_class("emojione"):
            return node.attrs.get("title") or node.attrs.get("alt") or ""
        if re.search(r"/smiles/\d+\.gif", url):
            return f":{node.attrs.get('alt') or 'smiley'}:"
        return "" if "2img.net/i/" in url else None


def add_bare_links(reader, text, context):
    """Adresses écrites en clair dans un texte, absentes des liens du code source."""
    known = {x["url"] for x in reader.links + reader.internal_links if x["contexte"] == context}
    for m in BARE_URL.finditer(text):
        shown = m[0].rstrip(".,;:!?'’…")
        while shown.endswith(")") and shown.count(")") > shown.count("("):
            shown = shown[:-1].rstrip(".,;:!?'’…")
        url = shown if "://" in shown else "http://" + shown
        host = medias.host_of(url)
        if not host or url in known:
            continue
        known.add(url)
        internal = any(host == h or host.endswith("." + h) for h in reader.rules.internal_hosts)
        (reader.internal_links if internal else reader.links).append({"url": url, "texte": shown, "contexte": context})


def iso(m, first=1):
    day, month, year, hour, minute = (m[i] for i in range(first, first + 5))
    return f"{year}-{MONTHS.index(month) + 1:02d}-{int(day):02d}T{int(hour):02d}:{minute}:00"


def read_page(source, thread, title, page, url, anomalies):
    """Messages d'une page. Les publicités, placées entre les messages, n'ont pas d'identifiant et sont ignorées."""
    messages, where = [], f"fil {thread}, page {page}"
    expected = len(re.findall(r'<div id="p\d+" class="post ', source))
    for post in parse(source).find_all(lambda n: n.tag == "div" and n.has_class("post") and re.fullmatch(r"p\d+", n.attrs.get("id") or "")):
        ident = post.attrs["id"][1:]
        body = post.first(lambda n: n.has_class("postbody"))
        content = body and body.first(lambda n: n.tag == "div" and n.has_class("content"))
        content = content and content.first(lambda n: n.tag == "div")
        profile = post.first(lambda n: n.has_class("postprofile"))
        author = profile and profile.first(lambda n: n.tag == "strong")
        # La date précède le message, dans le titre « author » de son bandeau.
        date = re.search(rf'<h2 class="author">(?:(?!</h2>).)*?-->\s*{DATE}</h2></div><div id="p{ident}"', source, re.S)
        if not (content and content.end and author and date):
            anomalies.append(f"{where} : message {ident} incomplet")
            continue
        if post.first(lambda n: re.fullmatch(r"p\d+", n.attrs.get("id") or "")):
            anomalies.append(f"{where} : message {ident} mal fermé, contient le suivant")
        reader = Body(ForumRules())
        text = reader.text(content)
        add_bare_links(reader, text, "corps")
        for q in reader.quotes:
            add_bare_links(reader, q["texte"], "citation")
        signature = body.first(lambda n: n.has_class("signature_div"))
        sig = None
        if signature:
            s = Body(reader.rules)
            sig = re.sub(r"^_{5,}\s*", "", s.text(signature, "signature"))
            add_bare_links(s, sig, "signature")
            # Repères renumérotés à la suite des images du corps.
            sig = re.sub(r"\[image (\d+)\]", lambda m: f"[image {int(m[1]) + len(reader.images)}]", sig) or None
            reader.links += s.links
            reader.internal_links += s.internal_links
            reader.images += s.images
        edited = EDITED.search(clean(source[content.end:profile.start]))
        name = clean(node_text(author))
        messages.append({
            "id": f"cs-{ident}", "source": SOURCE, "fil": thread, "titre_fil": title, "url": f"{url}#{ident}",
            "page": page, "rang": len(messages) + 1, "auteur": name, "est_auteur_arche": name == ARK_AUTHOR,
            "date": iso(date), "date_edition": iso(edited) if edited else None,
            "html": inner_html(source, content), "texte": text, "citations": reader.quotes, "liens": reader.links,
            "liens_internes": reader.internal_links, "images": reader.images, "signature": sig})
    if len(messages) != expected:
        anomalies.append(f"{where} : {expected} messages dans le brut, {len(messages)} extraits")
    return messages


def original_url(url):
    """Adresse d'origine d'une image servie par un intermédiaire (service d'images du forum, ré-hébergeurs)."""
    while True:
        inner = re.sub(r"^https?://(?:hfr-rehost\.net|reho\.st)/(?:(?:fullsize|view|preview|thumb|medium)/)?(?=https?:|[\w-]+\.[\w.-]+/)", "", url)
        inner = re.sub(r"^https?://2img\.net/r/ihimizer/(img\d+)/", r"http://\1.imageshack.us/\1/", inner)
        inner = re.sub(r"^https?://2img\.net/(?:h/)?(?=[\w-]+\.[\w.-]+/)", "", inner)
        if inner == url:
            return url
        url = inner if "://" in inner else "http://" + inner


def image_key(url):
    return re.sub(r"^alt\d\.", "", url_key(original_url(url)))


class ForumManifest(MediaManifest):
    """Manifeste qui reconnaît une même image derrière ses intermédiaires.

    « adresse_origine » : adresse sous l'enveloppe, quand il y en a une. C'est elle qui est demandée, sauf pour
    les images que le service du forum a en cache (2img.net/h/…), souvent disparues de leur site d'origine.
    """

    def __init__(self, source):
        super().__init__(source)
        self.hfr_by_key = {}
        for x in self.hfr.values():
            known = self.hfr_by_key.get(image_key(x["url"]))
            if not known or self.quality(x) > self.quality(known):
                self.hfr_by_key[image_key(x["url"])] = x

    @staticmethod
    def quality(x):
        return 0 if x["statut"] not in ACQUIRED else 1 if x.get("vignette") else 2

    def _refer_to_hfr(self, e):
        origin = original_url(e["url"])
        if origin != e["url"]:
            e["adresse_origine"] = origin
        twin = self.hfr_by_key.get(image_key(e["url"]))
        cached = re.match(r"https?://2img\.net/(?!r/)", e["url"])
        if not twin or e["statut"] in ACQUIRED or cached and self.quality(twin) < 2:
            return
        acquired = twin["statut"] in ACQUIRED
        e["statut"] = "non_telecharge" if acquired else twin["statut"]
        e["deja_dans_hfr"] = twin["fichier"] if acquired else twin["statut"]
        if twin.get("vignette"):
            e["vignette"] = True

    def save(self):
        write_jsonl(self.path, [{k: e.get("_url", v) if k == "url" else v for k, v in e.items() if not k.startswith("_")}
                                for e in self.entries.values()])

    def download(self, **options):
        for e in self.entries.values():
            if (e.get("erreur") or "").find(" : non tenté (") > 0:
                e["statut"] = None           # hébergeur écarté en cours de passe : l'adresse reste à essayer
            if "adresse_origine" in e and not e["url"].startswith("https://2img.net/h/"):
                e["_url"], e["url"] = e["url"], e["adresse_origine"]
        try:
            super().download(**options)
        finally:
            for e in self.entries.values():
                e["url"] = e.pop("_url", e["url"])
            self.share()
            self.save()

    def share(self):
        """Une image demandée sous deux adresses et obtenue par une seule vaut pour les deux."""
        acquired = {image_key(e["url"]): e for e in self.entries.values() if e["statut"] in ACQUIRED}
        for e in self.entries.values():
            twin = acquired.get(image_key(e["url"]))
            if twin and e["statut"] == "a_reprendre":
                e.pop("erreur", None)
                e.update({k: twin[k] for k in self.KEPT if k in twin})


def extract():
    raw, anomalies, threads, everything, repeated = RawArchive(SOURCE), [], [], [], 0
    selection = read_jsonl(OUTPUT / "selection.jsonl")
    listed = {}
    for entry in raw.index.values():
        if (entry["fichier"] or "").startswith("liste-"):
            for topic in read_list(raw.read(entry["fichier"]).decode("utf-8")):
                listed[topic[0]] = topic
    for t in (x for x in selection if x["retenu"]):
        thread, messages, pages, title = t["fil"], [], 1, t["titre"]
        page = 1
        while page <= pages:
            url = page_url(t["url"], page, POSTS_PER_PAGE)
            entry = raw.index.get(url)
            if not entry or not entry["fichier"]:
                anomalies.append(f"fil {thread} : page {page} non collectée")
            else:
                source = raw.read(entry["fichier"]).decode("utf-8")
                if page == 1:
                    pages = page_count(source)
                    title = clean(node_text(parse(source).first(lambda n: n.tag == "h1" and n.has_class("page-title"))))
                found = read_page(source, thread, title, page, url, anomalies)
                if messages and found and found[0]["id"] == messages[-1]["id"]:
                    # Le forum répète en tête de page le dernier message de la page précédente.
                    if found.pop(0)["texte"] != messages[-1]["texte"]:
                        anomalies.append(f"fil {thread} : {messages[-1]['id']} diffère entre les pages {page - 1} et {page}")
                    for m in found:
                        m["rang"] -= 1
                    repeated += 1
                messages += found
            page += 1
        if not messages:
            continue
        if thread in listed and listed[thread][4] != len(messages) - 1:
            anomalies.append(f"fil {thread} : {listed[thread][4]} réponses annoncées par la liste du sous-forum, {len(messages) - 1} extraites")
        for a, b in zip(messages, messages[1:]):
            if b["date"] < a["date"]:
                anomalies.append(f"fil {thread} : date non croissante, {b['id']} ({b['date']}) après {a['id']} ({a['date']})")
        threads.append({
            "fil": thread, "titre": title, "url": t["url"], "pages": pages, "messages": len(messages),
            "premiere_date": messages[0]["date"], "derniere_date": messages[-1]["date"], "ouvert_par": messages[0]["auteur"],
            "messages_auteur_arche": sum(m["est_auteur_arche"] for m in messages)})
        everything += messages
    for ident, n in Counter(m["id"] for m in everything).items():
        if n > 1:
            anomalies.append(f"identifiant {ident} présent {n} fois")
    empty = [m["id"] for m in everything if not m["texte"]]
    if empty:
        anomalies.append(f"{len(empty)} message(s) au texte vide : {', '.join(empty)}")
    write_jsonl(OUTPUT / "messages.jsonl", everything)
    write_jsonl(OUTPUT / "fils.jsonl", threads)
    manifest = ForumManifest(SOURCE)
    manifest.load(everything)
    for e in manifest.entries.values():
        if e["type"] == "pdf" and e["statut"] is None:
            e["statut"] = "non_telecharge"        # PDF de tiers : inventoriés, pas demandés
    manifest.save()
    return SimpleNamespace(messages=everything, threads=threads, manifest=manifest, anomalies=anomalies, selection=selection, repeated=repeated)


# --- Rapport --------------------------------------------------------------------

STATUSES = {"recupere": "Récupérées", "non_telecharge": "Non téléchargées", "a_reprendre": "À reprendre", "perdu": "Perdues",
            "bloque": "Bloquées", None: "Non essayées"}


def report(r):
    by_id = {m["id"]: m for m in r.messages}
    entries = list(r.manifest.entries.values())
    images = [e for e in entries if e["type"] == "image"]
    own = [m for m in r.messages if m["est_auteur_arche"]]

    def link(ident):
        return f"[{ident}]({by_id[ident]['url']})"

    def by_status(group):
        c = Counter(e["statut"] for e in group)
        return [c[s] for s in STATUSES]

    lines = []
    for t in r.threads:
        ms = [m for m in own if m["fil"] == t["fil"]]
        lines.append((t["fil"], t["titre"], f"{t['premiere_date'][:10]} → {t['derniere_date'][:10]}", t["pages"], t["messages"],
                      len(ms), sum(len(m["texte"]) for m in ms),
                      *by_status([e for e in images if by_id[e["premier_message"]]["fil"] == t["fil"]])))
    total = ["**Total**", "", "", *(sum(l[i] for l in lines) for i in range(3, len(lines[0])))]
    per_page = []
    for t in r.threads:
        for page in range(1, t["pages"] + 1):
            ms = [m for m in r.messages if m["fil"] == t["fil"] and m["page"] == page]
            mine = [m for m in ms if m["est_auteur_arche"]]
            per_page.append((t["fil"], page, f"{ms[0]['date'][:10]} → {ms[-1]['date'][:10]}" if ms else "", len(ms), len(mine),
                             sum(len(m["texte"]) for m in mine)))

    acquired = [e for e in entries if e["statut"] in ACQUIRED]
    files = {e["fichier"]: e for e in acquired}
    missing = {}
    for x in r.manifest.hfr.values():
        if x["type"] == "image" and r.manifest.quality(x) < 2:
            missing.setdefault(image_key(x["url"]), x)
            missing.setdefault(name_key(file_name(x["url"])), x)
    found = []
    for e in files.values():
        x = missing.get(image_key(e["url"])) or missing.get(name_key(file_name(e["url"])))
        short = re.search(r"i\.servimg\.com/.*/(\w{6,8})\d\d(\.\w+)$", e["url"])
        if not x and short:
            # Ce service ne garde que le début du nom, suivi d'un numéro : « Interstellar_ark.gif » → « inters10.gif ».
            start = short[1].replace("_", "").lower()
            x = next((v for k, v in missing.items() if "/" not in k and k.startswith(start) and k.endswith(short[2].lower())), None)
        if x:
            found.append((x["premier_message"], x["date"][:10], x["url"], "vignette" if x.get("vignette") else x["statut"],
                          e["fichier"].rsplit("/", 1)[-1], "×".join(map(str, e.get("dimensions") or [])), link(e["premier_message"])))
    referred = [(link(e["premier_message"]), e.get("adresse_origine", e["url"]), e["deja_dans_hfr"].rsplit("/", 1)[-1])
                for e in entries if "deja_dans_hfr" in e]
    same_name = {name_key(file_name(x["url"])): x["fichier"].rsplit("/", 1)[-1] + (" (vignette)" if x.get("vignette") else "")
                 for x in r.manifest.hfr.values() if x["statut"] in ACQUIRED}
    retry = [(link(e["premier_message"]), e["date"][:10], "oui" if e["auteur_arche"] else "", e.get("adresse_origine", e["url"]),
              e.get("erreur") or "non essayée", same_name.get(name_key(file_name(e["url"])), "")) for e in entries if e["statut"] in ("a_reprendre", None)]
    text = f"""# Rapport — Forum de la conquête spatiale

Produit par `outils/collecte/astronautique.py`. Ne pas modifier à la main.

L'auteur de l'arche écrit sur ce forum sous le pseudonyme « {ARK_AUTHOR} ».

## Chiffres

- Fils : {len(r.threads)} ; pages : {total[3]} ; messages : {len(r.messages)} (répétitions en tête de page écartées : {r.repeated})
- Période : {min(m['date'] for m in r.messages)[:10]} → {max(m['date'] for m in r.messages)[:10]}
- Messages de l'auteur de l'arche : {len(own)}, {total[6]} caractères de texte (citations exclues)
- Fichiers obtenus : {len(files)}, {format_mb(sum(e['taille'] for e in files.values()))} ; peut-être tronqués : {sum(bool(e.get('tronque')) for e in files.values())}

Images : adresses distinctes hors signatures, comptées dans le premier fil où elles paraissent. « Non téléchargées » : déjà acquises pour le fil HardWare.fr (`deja_dans_hfr`).

{markdown_table(['Fil', 'Titre', 'Période', 'Pages', 'Messages', "Messages de l'auteur", "Caractères de l'auteur", *('Images : ' + s.lower() for s in STATUSES.values())], lines + [total])}

Dont images du corps d'un message de l'auteur : {', '.join(f'{n} {s.lower()}' for n, s in zip(by_status([e for e in images if e['auteur_arche']]), STATUSES.values()) if n) or 'aucune'}. PDF hébergés ailleurs, inventoriés seulement : {sum(e['type'] == 'pdf' for e in entries)}.

## Messages de l'auteur par page

{markdown_table(['Fil', 'Page', 'Période', 'Messages', "De l'auteur", "Caractères de l'auteur"], per_page)}

## Images du fil HardWare.fr manquantes, retrouvées ici

Rapprochement par adresse d'origine ou par nom de fichier, à confirmer à l'œil : le service `servimg.com` ne garde que le début du nom.

{markdown_table(['Message HFR', 'Date', 'Image manquante', 'État dans le fil', 'Fichier obtenu ici', 'Dimensions', 'Message'], sorted(found)) if found else 'Aucune.'}

## Images déjà traitées pour le fil HardWare.fr

{markdown_table(['Message', "Adresse d'origine", 'Fichier ou statut dans le fil'], referred) if referred else 'Aucune.'}

## Médias à reprendre

Un essai direct a échoué ; la recherche dans les archives du web reste à faire.

{markdown_table(['Message', 'Date', "De l'auteur", "Adresse d'origine", 'Réponse', 'Même nom dans le fil'], retry) if retry else 'Aucun.'}

## Autres fils examinés

Repérés dans les listes de sujets de sept sous-forums (`raw/liste-*.html`) : fils ouverts par l'auteur, fils où il a écrit le dernier message, titres évoquant l'arche, l'interstellaire ou la fusion. La recherche du forum n'a pas été utilisée : son `robots.txt` exclut `/search`. Un fil où l'auteur est intervenu sans l'ouvrir ni le clore a donc pu échapper.

{markdown_table(['Fil', 'Titre', 'Retenu', 'Raison'], [(f"[{x['fil']}]({x['url']})", x['titre'], 'oui' if x['retenu'] else 'non', x['raison']) for x in r.selection])}

## Limites connues

- Le forum retire aux visiteurs la cible des liens posés sur un texte : seul le texte reste, sans trace dans la page. Les adresses écrites en clair sont relevées dans `liens`.
- Les citations donnent le nom de l'auteur cité, jamais l'identifiant du message.
- « Invité » regroupe des visiteurs et d'anciens comptes.

## Anomalies

{chr(10).join('- ' + a for a in r.anomalies) or 'Aucune.'}
"""
    (OUTPUT / "rapport.md").write_text(text, encoding="utf-8", newline="\n")
    print(text.split("## Messages de l'auteur par page")[0])
    print("Anomalies :", *(r.anomalies or ["aucune"]), sep="\n- ")


def main():
    a = argparse.ArgumentParser(description="Collecte du Forum de la conquête spatiale")
    a.add_argument("--collecte", action="store_true")
    a.add_argument("--extraction", action="store_true")
    a.add_argument("--medias", action="store_true")
    a.add_argument("--listes", nargs="+", metavar="ADRESSE")
    a.add_argument("--fil", metavar="N")
    a.add_argument("--pages", type=int, metavar="N")
    a.add_argument("--reprendre", action="store_true")
    a.add_argument("--reessayer", action="store_true")
    a = a.parse_args()
    if a.listes:
        collect_lists(a.listes, a.reprendre)
        return
    everything = not (a.collecte or a.extraction or a.medias)
    if a.collecte or everything:
        threads = [x for x in read_jsonl(OUTPUT / "selection.jsonl") if x["retenu"] and a.fil in (None, x["fil"])]
        collect(threads, a.reprendre, a.pages)
    if a.extraction or a.medias or everything:
        results = extract()
        if a.medias or everything:
            results.manifest.download(site=medias.host_of(SITE), retry=a.reessayer)
        report(results)


if __name__ == "__main__":
    main()
