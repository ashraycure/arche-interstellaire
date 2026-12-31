"""Collecte des fils du forum Futura-Sciences où l'auteur de l'arche expose sa conception.

Lit sources/futura/selection.jsonl (fils retenus et écartés, avec la raison) ; écrit dans sources/futura/ :
raw/ (pages telles que reçues), fils.jsonl, messages.jsonl, medias/, medias-manifeste.jsonl, rapport.md.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/futura.py                 collecte, extraction, médias, rapport
  python -I -X utf8 outils/collecte/futura.py --collecte      pages seulement (réseau)
  python -I -X utf8 outils/collecte/futura.py --extraction    données et rapport depuis raw/ (sans réseau)
  python -I -X utf8 outils/collecte/futura.py --medias        extraction, puis médias manquants (réseau)
  python -I -X utf8 outils/collecte/futura.py --liste-auteur FORUM   fils ouverts par l'auteur dans un sous-forum
Options : --fil N (collecte d'un seul fil, pour un essai), --reprendre (redemande les pages déjà archivées),
--reessayer (retente les médias « a_reprendre »).
"""
import argparse
import codecs
import html
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

sys.path.insert(0, str(Path(__file__).resolve().parent))
from commun import (ACQUIRED, ROOT, Body, MediaManifest, Node, RawArchive, Rules, clean, inner_html, markdown_table,
                    missing_hfr_images, name_key, parse, read_jsonl, request_page, write_jsonl)
from medias import file_name, format_mb

SOURCE = "futura"
OUTPUT = ROOT / "sources" / SOURCE
SITE = "https://forums.futura-sciences.com/"
ARK_AUTHOR = "Gilgamesh"
EDITED = re.compile(r"Dernière modification par (.+?) ; (\d\d)/(\d\d)/(\d{4}) à (\d\d)h(\d\d)")
POSTED = re.compile(r"(\d\d)/(\d\d)/(\d{4}), (\d\d)h(\d\d)")

# Annoncé en ISO-8859-1, le site emploie comme les navigateurs les caractères propres à Windows-1252.
codecs.register_error("latin1", lambda e: (e.object[e.start:e.end].decode("latin-1"), e.end))


def decode(data):
    return data.decode("cp1252", errors="latin1")


def iso(day, month, year, hour, minute):
    return f"{year}-{month}-{day}T{hour}:{minute}:00"


# --- Collecte -------------------------------------------------------------------

def page_name(thread, page):
    return f"{thread}-p{page:02d}.html"


def page_count(source):
    m = re.search(r"Page \d+ sur (\d+)</a>", source)
    return int(m[1]) if m else 1


def collect(threads, force):
    raw = RawArchive(SOURCE)
    for thread in threads:
        first = raw.fetch(f"{SITE}thread{thread}.html", page_name(thread, 1), force)
        if first is None:
            print(f"{thread} : introuvable", flush=True)
            continue
        address = raw.index[f"{SITE}thread{thread}.html"]["adresse_finale"]
        total = page_count(decode(first))
        for page in range(2, total + 1):
            raw.fetch(re.sub(r"\.html$", f"-{page}.html", address), page_name(thread, page), force)
        print(f"{thread} : {total} page(s)  {address}", flush=True)


def list_author_threads(forum):
    """Fils ouverts par l'auteur : liste du sous-forum triée par auteur, parcourue par dichotomie."""
    def read(page):
        suffix = f"{page}/" if page > 1 else ""
        data, _ = request_page(f"{SITE}{forum}/{suffix}?sort=postusername&order=asc&daysprune=-1")
        source = decode(data)
        rows = []
        for t in parse(source).find_all(lambda n: n.tag == "li" and (n.attrs.get("id") or "").startswith("thread_")):
            a = t.first(lambda n: n.tag == "a" and n.has_class("title"))
            author = t.first(lambda n: n.has_class("author"))
            m = re.match(r"(.*?), (\d\d/\d\d/\d{4}), ", clean(node_text(author))) if author else None
            if a and m and not t.first(lambda n: n.has_class("sticky")):
                rows.append((m[1], m[2], t.attrs["id"][7:], clean(node_text(a))))
        return rows, page_count(source)

    key = ARK_AUTHOR.casefold()
    rows, last = read(1)
    low, high, seen = 1, last, {1: rows}
    while low < high:
        middle = (low + high) // 2
        seen[middle] = seen.get(middle) or read(middle)[0]
        if not seen[middle]:
            raise SystemExit(f"{forum} : page {middle} illisible")
        low, high = (middle + 1, high) if seen[middle][-1][0].casefold() < key else (low, middle)
    page, found = low, []
    while page <= last:
        seen[page] = seen.get(page) or read(page)[0]
        found += [r for r in seen[page] if r[0].casefold() == key]
        if not seen[page] or seen[page][-1][0].casefold() > key:
            break
        page += 1
    print(f"## {forum} : {last} page(s), {len(found)} fil(s) ouvert(s) par l'auteur", flush=True)
    for _, date, ident, title in found:
        print(f"{ident}\t{date}\t{title}", flush=True)


def node_text(node):
    return "".join(e if isinstance(e, str) else node_text(e) for e in node.children)


# --- Extraction -----------------------------------------------------------------

class FuturaRules(Rules):
    base = SITE
    internal_hosts = ("forums.futura-sciences.com",)

    def skip(self, node):
        return node.has_class("vsly-player") or node.has_class("bbcode_postedby")

    def is_quote(self, node):
        return node.has_class("bbcode_quote")

    def read_quote(self, node):
        posted = node.first(lambda n: n.has_class("bbcode_postedby"))
        message = node.first(lambda n: n.has_class("message"))
        if not posted or not message:
            return None, None, node
        author = posted.first(lambda n: n.tag == "strong")
        link = posted.first(lambda n: n.tag == "a")
        ident = re.search(r"#post(\d+)", link.attrs.get("href") or "") if link else None
        return clean(node_text(author)) if author else None, f"fs-{ident[1]}" if ident else None, message

    def image_text(self, node):
        url = node.attrs.get("data-src") or node.attrs.get("src") or ""
        if node.has_class("tex-img"):
            formula = re.sub(r"\s*<br ?/?>\s*", " ", url.split("?", 1)[-1])
            return f"[TEX]{formula}[/TEX]"
        if "/images/smilies/" in url:
            return f":{node.attrs.get('title') or node.attrs.get('alt') or 'smiley'}:"
        if url.startswith(SITE + "images/"):
            return ""
        return None

    def image_url(self, node):
        return node.attrs.get("data-src") or node.attrs.get("src")

    def attachment(self, node):
        url = node.attrs.get("href") or node.attrs.get("src") or ""
        if not re.match(r"(?:https?://forums\.futura-sciences\.com)?/?attachments?[/.]", url):
            return None
        label = node.attrs.get("title") or node.attrs.get("alt") or ""
        image = node.first(lambda n: n.tag == "img") if node.tag == "a" else None
        if image and not label:
            label = image.attrs.get("alt") or ""
        name = re.search(r"Nom : *(.*)", label)
        name = clean(unquote(html.unescape(name[1])).replace("\u200e", "")) if name else ""
        if not name and node.tag == "a":
            text = clean(node_text(node)).replace("\u200e", "")
            name = "" if text.startswith("Pièce jointe") else text
        # « d<date> » désigne le fichier, « t<date> » sa vignette.
        url = re.sub(r"(/\d+)t(\d+-)", r"\1d\2", url)
        return {"url": url, "nom": name or re.sub(r"^\d+(?:d\d+)?-", "", url.rsplit("/", 1)[-1])}


def attachment_number(url):
    m = re.search(r"forums\.futura-sciences\.com/attachments/(?:[^/]+/)?(\d+)(d\d+)?-", url)
    return (m[1], bool(m[2])) if m else (None, False)


def unify_attachments(messages, slugs):
    """Une pièce jointe reprise ailleurs est désignée par une adresse sans date : même adresse et même nom partout."""
    known = {}
    for m in messages:
        for i in m["images"]:
            number, dated = attachment_number(i["url"])
            if number:
                # Nom tiré de l'adresse faute de mieux : retirer le titre du fil qui le précède.
                i["nom"] = re.sub(r"^(?:%s)-" % "|".join(map(re.escape, slugs)), "", i.get("nom", ""))
                if dated:
                    known.setdefault(number, i)
    for m in messages:
        for i in m["images"]:
            number, dated = attachment_number(i["url"])
            if number in known and not dated:
                i.update(url=known[number]["url"], nom=known[number]["nom"])


def read_page(source, thread, title, page, page_url, anomalies):
    messages, promotions = [], 0
    where = f"fil {thread}, page {page}"
    for li in parse(source).find_all(lambda n: n.tag == "li" and re.fullmatch(r"post_\d+", n.attrs.get("id") or "")):
        ident = li.attrs["id"][5:]
        body = li.first(lambda n: n.attrs.get("id") == f"post_message_{ident}")
        content = body and body.first(lambda n: n.tag == "blockquote" and n.has_class("postcontent"))
        if li.first(lambda n: n.has_class("vsly-player")):
            promotions += 1
            continue
        author = li.first(lambda n: n.has_class("username"))
        date = li.first(lambda n: n.has_class("postdate"))
        date = POSTED.search(clean(node_text(date))) if date else None
        number = li.first(lambda n: n.has_class("nodecontrols"))
        number = re.search(r"#(\d+)", node_text(number)) if number else None
        if not (content and content.end and author and date and number):
            anomalies.append(f"{where} : message {ident} incomplet")
            continue
        if li.first(lambda n: n.tag == "li" and re.fullmatch(r"post_\d+", n.attrs.get("id") or "")):
            anomalies.append(f"{where} : message {ident} mal fermé, contient le suivant")
        reader = Body(FuturaRules())
        text = reader.text(content)
        after = li.first(lambda n: n.has_class("after_content"))
        edited = after.first(lambda n: n.has_class("lastedited")) if after else None
        edited = EDITED.search(clean(node_text(edited))) if edited else None
        signature = after.first(lambda n: n.has_class("signaturecontainer")) if after else None
        # Pièces jointes listées sous le message, hors du corps.
        shown = {i["url"] for i in reader.images}
        marks = []
        for n in li.find_all(lambda n: n.tag in ("a", "img")):
            attachment = reader.rules.attachment(n)
            if attachment and content.start < n.start < content.end:
                continue
            if attachment and SITE + attachment["url"].lstrip("/") not in shown:
                marks.append(reader.add_image(attachment["url"], "piece_jointe", name=attachment["nom"]))
                shown.add(reader.images[-1]["url"])
        if marks:
            text = (text + "\n\nPièces jointes : " + " ".join(marks)).strip()
        sig = None
        if signature:
            s = Body(reader.rules)
            sig = s.text(signature, "signature")
            reader.links += s.links
            reader.internal_links += s.internal_links
            reader.images += s.images
        name = clean(node_text(author))
        messages.append({
            "id": f"fs-{ident}", "source": SOURCE, "fil": thread, "titre_fil": title, "url": f"{page_url}#post{ident}",
            "page": page, "rang": len(messages) + 1, "auteur": name, "est_auteur_arche": name == ARK_AUTHOR,
            "date": iso(*date.groups()), "date_edition": iso(*edited.groups()[1:]) if edited else None,
            "html": inner_html(source, content), "texte": text, "citations": reader.quotes, "liens": reader.links,
            "liens_internes": reader.internal_links, "images": reader.images, "signature": sig, "_numero": int(number[1])})
    return messages, promotions


def extract():
    raw, anomalies, threads, everything, promotions = RawArchive(SOURCE), [], [], [], 0
    selection = read_jsonl(OUTPUT / "selection.jsonl")
    for thread in (x["fil"] for x in selection if x["retenu"]):
        first = raw.index.get(f"{SITE}thread{thread}.html")
        if not first or not first["fichier"]:
            anomalies.append(f"fil {thread} : non collecté")
            continue
        source = decode(raw.read(first["fichier"]))
        title = clean(node_text(parse(source).first(lambda n: n.has_class("threadtitle") and n.tag == "span")))
        messages, pages = [], page_count(source)
        announced = None
        for page in range(1, pages + 1):
            entry = next((x for x in raw.index.values() if x["fichier"] == page_name(thread, page)), None)
            if not entry:
                anomalies.append(f"fil {thread} : page {page} manquante")
                continue
            source = decode(raw.read(entry["fichier"]))
            m = re.search(r"Affichage des résultats \d+ à \d+ sur (\d+)", source)
            announced = int(m[1]) if m else announced
            found, p = read_page(source, thread, title, page, entry["adresse_finale"], anomalies)
            messages += found
            promotions += p
        if [m.pop("_numero") for m in messages] != list(range(1, len(messages) + 1)):
            anomalies.append(f"fil {thread} : numérotation discontinue")
        if announced and announced != len(messages):
            anomalies.append(f"fil {thread} : {announced} messages annoncés, {len(messages)} extraits")
        for a, b in zip(messages, messages[1:]):
            if b["date"] < a["date"]:
                anomalies.append(f"fil {thread} : date non croissante, {b['id']} ({b['date']}) après {a['id']} ({a['date']})")
        threads.append({
            "fil": thread, "titre": title, "url": first["adresse_finale"], "pages": pages, "messages": len(messages),
            "premiere_date": messages[0]["date"], "derniere_date": messages[-1]["date"], "ouvert_par": messages[0]["auteur"],
            "messages_auteur_arche": sum(m["est_auteur_arche"] for m in messages)})
        everything += messages
    unify_attachments(everything, [re.sub(r"^\d+-|\.html$", "", t["url"].rsplit("/", 1)[-1]) for t in threads])
    for ident, n in Counter(m["id"] for m in everything).items():
        if n > 1:
            anomalies.append(f"identifiant {ident} présent {n} fois")
    empty = [m["id"] for m in everything if not m["texte"]]
    if empty:
        anomalies.append(f"{len(empty)} message(s) au texte vide : {', '.join(empty)}")
    write_jsonl(OUTPUT / "messages.jsonl", everything)
    write_jsonl(OUTPUT / "fils.jsonl", threads)
    manifest = MediaManifest(SOURCE)
    manifest.load(everything)
    for e in manifest.entries.values():
        # Les PDF hébergés ailleurs sont inventoriés, pas demandés.
        if e["type"] == "pdf" and "nom" not in e and e["statut"] is None:
            e["statut"] = "non_telecharge"
    manifest.save()
    return everything, threads, manifest, anomalies, promotions, selection


# --- Rapport --------------------------------------------------------------------

STATUSES = ("recupere", "recupere_archive", "non_telecharge", "a_reprendre", "perdu", "bloque", None)


def size(e):
    return "×".join(map(str, e["dimensions"])) if e.get("dimensions") else e.get("format", "")


def link(m):
    return f"[{m['id']}]({m['url']})"


def report(messages, threads, manifest, anomalies, promotions, selection):
    by_id = {m["id"]: m for m in messages}
    entries = list(manifest.entries.values())
    attachments = [e for e in entries if "nom" in e]
    others = [e for e in entries if "nom" not in e and e["type"] == "image"]
    external_pdf = [e for e in entries if "nom" not in e and e["type"] == "pdf"]
    own = [m for m in messages if m["est_auteur_arche"]]

    lines = []
    for t in threads:
        ms = [m for m in messages if m["fil"] == t["fil"]]
        lines.append((t["fil"], t["titre"], t["pages"], t["messages"], t["messages_auteur_arche"],
                      sum(len(m["texte"]) for m in ms if m["est_auteur_arche"]),
                      sum(by_id[e["premier_message"]]["fil"] == t["fil"] for e in attachments),
                      sum(by_id[e["premier_message"]]["fil"] == t["fil"] for e in others)))
    total = ["**Total**", "", *(sum(l[i] for l in lines) for i in range(2, 8))]

    def by_status(group):
        c = Counter(e["statut"] for e in group)
        return [c[s] for s in STATUSES]

    # Rapprochement avec les images manquantes ou en vignette du fil HardWare.fr.
    missing = {}
    for x in missing_hfr_images():
        missing.setdefault(name_key(file_name(x["url"])), []).append(x)
    hfr_by_hash = {x["sha256"]: x for x in manifest.hfr.values() if x.get("sha256")}
    matched, alone = [], []
    for e in entries:
        if e["statut"] not in ACQUIRED:
            continue
        twins = missing.get(name_key(e.get("nom") or file_name(e["url"])), [])
        for x in twins:
            matched.append((x["premier_message"], x["date"][:10], x["url"], "vignette" if x.get("vignette") else x["statut"],
                            e["fichier"].rsplit("/", 1)[-1], size(e), e["date"][:10], e.get("nom") or e["url"], by_id[e["premier_message"]]["fil"]))
        if not twins and "nom" in e:
            same = hfr_by_hash.get(e["sha256"])
            alone.append((e["fichier"].rsplit("/", 1)[-1], e["nom"], size(e), e["date"][:10], e["auteur"], link(by_id[e["premier_message"]]),
                          same["fichier"].rsplit("/", 1)[-1] if same else ""))
    found_urls = {l[2] for l in matched}
    remaining = [(x["premier_message"], x["date"][:10], x["url"]) for group in missing.values() for x in group
                 if x["url"] not in found_urls and "space-nation.org" in x["url"]]
    referred = [(link(by_id[e["premier_message"]]), e["url"], e["deja_dans_hfr"].rsplit("/", 1)[-1]) for e in entries if "deja_dans_hfr" in e]
    hfr_names = {name_key(file_name(x["url"])): x["fichier"].rsplit("/", 1)[-1] for x in manifest.hfr.values() if x["statut"] in ACQUIRED}
    retry = [(link(by_id[e["premier_message"]]), e["date"][:10], "oui" if e["auteur_arche"] else "", e["url"], e.get("erreur") or (f"déjà « {e['deja_dans_hfr']} » pour le fil" if "deja_dans_hfr" in e else "non essayée"),
              hfr_names.get(name_key(file_name(e["url"])), ""))
             for e in entries if e["statut"] in ("a_reprendre", None)]
    acquired = [e for e in entries if e["statut"] in ACQUIRED]
    headings = ["", "Récupérées", "Via archive", "Non téléchargées", "À reprendre", "Perdues", "Bloquées", "Non essayées"]
    r = f"""# Rapport — forum Futura-Sciences

Produit par `outils/collecte/futura.py`. Ne pas modifier à la main.

L'auteur de l'arche écrit sur ce forum sous le pseudonyme « {ARK_AUTHOR} ».

## Chiffres

- Fils : {len(threads)} ; pages : {total[2]} ; messages : {len(messages)} ; faux messages promotionnels écartés : {promotions}
- Période : {min(m['date'] for m in messages)[:10]} → {max(m['date'] for m in messages)[:10]}
- Messages de l'auteur de l'arche : {len(own)}, {total[5]} caractères de texte (citations exclues)
- Fichiers obtenus : {len(acquired)}, {format_mb(sum(e['taille'] for e in acquired))}, soit {len({e['sha256'] for e in acquired})} contenus différents ; peut-être tronqués : {sum(bool(e.get('tronque')) for e in acquired)}

Une image citée dans plusieurs fils est comptée dans le premier.

{markdown_table(['Fil', 'Titre', 'Pages', 'Messages', "Messages de l'auteur", "Caractères de l'auteur", 'Pièces jointes', 'Autres images'], lines + [total])}

## Médias par statut (adresses distinctes)

« Non téléchargées » : fichier déjà acquis pour le fil HardWare.fr (`deja_dans_hfr`), ou PDF hébergé ailleurs, inventorié seulement.

{markdown_table(headings, [("Pièces jointes", *by_status(attachments)), ("Images hébergées ailleurs", *by_status(others)), ("Dont corps d'un message de l'auteur", *by_status([e for e in others if e['auteur_arche']])), ("PDF hébergés ailleurs", *by_status(external_pdf))])}

## Images du fil HardWare.fr retrouvées ici

Rapprochement par nom de fichier (sans préfixe de largeur, accents ni ponctuation) entre les fichiers obtenus et les images du fil manquantes ou connues en vignette. Le nom ne prouve pas la version : un même fichier du wiki a pu être mis à jour entre les deux dates.

{markdown_table(['Message HFR', 'Date', 'Image manquante', 'État', 'Fichier obtenu ici', 'Dimensions', 'Date', 'Nom', 'Fil'], sorted(matched))}

## Images de `space-nation.org` toujours manquantes

{markdown_table(['Message HFR', 'Date', 'Adresse'], sorted(remaining))}

## Pièces jointes sans équivalent par le nom

« Même contenu » : fichier du fil HardWare.fr identique octet pour octet.

{markdown_table(['Fichier', 'Nom', 'Dimensions', 'Date', 'Auteur', 'Message', 'Même contenu'], alone)}

## Images déjà traitées pour le fil HardWare.fr

{markdown_table(['Message', 'Adresse', 'Fichier ou statut dans le fil'], referred)}

## Médias à reprendre

Un essai direct a échoué ; la recherche dans les archives du web reste à faire. « Même nom dans le fil » : simple indice, un nom courant (`climat.png`) peut désigner une autre image.

{markdown_table(['Message', 'Date', "De l'auteur", 'Adresse', 'Réponse', 'Même nom dans le fil'], retry)}

## Autres fils examinés

{markdown_table(['Fil', 'Titre', 'Retenu', 'Raison'], [(x['fil'], x['titre'], 'oui' if x['retenu'] else 'non', x['raison']) for x in selection if x['raison'] != 'reconnaissance'])}

## Anomalies

{chr(10).join('- ' + a for a in anomalies) or 'Aucune.'}
"""
    (OUTPUT / "rapport.md").write_text(r, encoding="utf-8", newline="\n")
    print(r.split("## Images du fil")[0])
    print("Anomalies :", *(anomalies or ["aucune"]), sep="\n- ")


def main():
    a = argparse.ArgumentParser(description="Collecte du forum Futura-Sciences")
    a.add_argument("--collecte", action="store_true")
    a.add_argument("--extraction", action="store_true")
    a.add_argument("--medias", action="store_true")
    a.add_argument("--fil", metavar="N")
    a.add_argument("--reprendre", action="store_true")
    a.add_argument("--reessayer", action="store_true")
    a.add_argument("--liste-auteur", nargs="+", metavar="FORUM")
    a = a.parse_args()
    if a.liste_auteur:
        for forum in a.liste_auteur:
            list_author_threads(forum)
        return
    everything = not (a.collecte or a.extraction or a.medias)
    if a.collecte or everything:
        threads = [x["fil"] for x in read_jsonl(OUTPUT / "selection.jsonl") if x["retenu"]]
        collect([a.fil] if a.fil else threads, a.reprendre)
    if a.extraction or a.medias or everything:
        results = extract()
        if a.medias or everything:
            results[2].download(site=SITE.split("/")[2], retry=a.reessayer)
        report(*results)


if __name__ == "__main__":
    main()
