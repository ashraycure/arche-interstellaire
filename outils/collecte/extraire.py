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

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / "sources" / "hfr"
RAW = SORTIE / "raw"
BASE = "https://forum.hardware.fr/hfr/Discussions/Sciences/"
AUTEURS_ARCHE = {"gilgamesh d'uruk", "humwawa"}
VIDES = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "wbr"}
BLOCS = {"p", "div", "table", "tr", "ul", "ol", "li"}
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
PAR_EXTENSION = {e: t for t, es in EXTENSIONS.items() for e in es.split()}
HOTES_VIDEO = ("youtube.com", "youtu.be", "dailymotion.com", "vimeo.com", "video.google.com", "video.google.fr")
HOTES_PARTAGE = ("dropbox.com", "drive.google.com", "docs.google.com", "mega.nz", "mega.co.nz", "1fichier.com",
                 "wetransfer.com", "cjoint.com", "onedrive.live.com", "1drv.ms", "skydrive.live.com", "dl.free.fr")
HOTES_FORMULE = ("chart.apis.google.com", "www.forkosh.dreamhost.com", "www.sciweavers.org", "latex.codecogs.com")


class Noeud:
    __slots__ = ("tag", "attrs", "enfants", "parent", "debut", "fin", "ouverture")

    def __init__(self, tag, attrs, parent, debut, ouverture):
        self.tag, self.attrs, self.parent = tag, dict(attrs), parent
        self.enfants, self.debut, self.ouverture, self.fin = [], debut, ouverture, None

    def classe(self, c):
        return c in (self.attrs.get("class") or "").split()

    def tous(self, test):
        for e in self.enfants:
            if isinstance(e, Noeud):
                if test(e):
                    yield e
                yield from e.tous(test)

    def premier(self, test):
        return next(self.tous(test), None)

    def brut(self):
        return "".join(e if isinstance(e, str) else e.brut() for e in self.enfants)


class Arbre(HTMLParser):
    """Arbre fidèle à l'imbrication de la source ; garde la position de chaque balise."""

    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
        self.lignes = [0] + [m.end() for m in re.finditer("\n", source)]
        self.racine = self.courant = Noeud("racine", [], None, 0, 0)
        self.feed(source)
        self.close()

    def position(self):
        ligne, col = self.getpos()
        return self.lignes[ligne - 1] + col

    def handle_starttag(self, tag, attrs):
        p = self.position()
        n = Noeud(tag, attrs, self.courant, p, p + len(self.get_starttag_text()))
        self.courant.enfants.append(n)
        if tag not in VIDES:
            self.courant = n

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VIDES:
            self.courant = self.courant.parent

    def handle_endtag(self, tag):
        n = self.courant
        while n and n.tag != tag:
            # une balise fermante orpheline ne doit pas sortir du tableau ou du bloc courant
            if n.tag in ("table", "td", "div") and tag not in ("table", "div", "td", "tr", "body", "html"):
                return
            n = n.parent
        if n and n.parent:
            n.fin = self.position()
            self.courant = n.parent

    def handle_data(self, d):
        self.courant.enfants.append(d)


def propre(s):
    return re.sub(r"\s+", " ", re.sub("[\u200b\u200c\u200d\ufeff]", "", s)).strip()


def est_citation(n):
    return n.tag == "table" and (n.classe("citation") or n.classe("quote"))


def est_smiley(url):
    return (urlsplit(url).hostname or "") == "forum-images.hardware.fr"


def iso(m):
    return f"{m[3]}-{m[2]}-{m[1]}T{m[4]}"


class Corps:
    """Parcourt un corps de message : texte, citations, liens, images."""

    def __init__(self):
        self.citations, self.liens, self.internes, self.images = [], [], [], []

    def texte(self, noeud, contexte, niveau=0):
        morceaux = []
        self._visiter(noeud, morceaux, contexte, niveau, None)
        t = "".join(morceaux).replace("\u200b", "").replace("\u00a0", " ")
        t = re.sub(r"[ \t]+\n", "\n", t)
        t = re.sub(r"\n (?! )", "\n", t)
        return re.sub(r"\n{3,}", "\n\n", t).strip()

    def _visiter(self, noeud, out, contexte, niveau, lien):
        for e in noeud.enfants:
            if isinstance(e, str):
                out.append(re.sub(r"[ \t\r\n]+", " ", e))
                continue
            if e.classe("edited") or e.classe("signature") or e.tag in ("script", "style"):
                continue
            if est_citation(e):
                num = self._citation(e, niveau)
                out.append(f"\n[citation {num}]\n")
            elif e.tag == "br":
                out.append("\n")
            elif e.tag == "img":
                url = (e.attrs.get("src") or "").strip()
                if est_smiley(url):
                    out.append(e.attrs.get("alt") or "")
                elif url:
                    self.images.append({"url": urljoin(BASE, url), "contexte": contexte, "lien_autour": lien})
                    out.append(f"[image {len(self.images)}]")
            elif e.tag == "a" and e.attrs.get("href"):
                url = urljoin(BASE, e.attrs["href"].strip())
                sous = []
                self._visiter(e, sous, contexte, niveau, url)
                txt = propre("".join(sous))
                out.append("".join(sous))
                if url.startswith(("http://", "https://", "ftp://")):
                    cible = self.internes if (urlsplit_sur(url)[0]) == "forum.hardware.fr" else self.liens
                    cible.append({"url": url, "texte": txt, "contexte": contexte})
            elif e.tag == "strike":
                sous = []
                self._visiter(e, sous, contexte, niveau, lien)
                out.append("~~" + "".join(sous) + "~~")
            else:
                if e.tag in BLOCS:
                    out.append("\n")
                if e.tag == "li":
                    out.append("- ")
                self._visiter(e, out, contexte, niveau, lien)
                if e.tag in BLOCS:
                    out.append("\n")

    def _citation(self, table, niveau):
        entree = {"num": len(self.citations) + 1, "niveau": niveau + 1, "auteur": None, "id_message": None, "texte": ""}
        self.citations.append(entree)
        td = table.premier(lambda n: n.tag == "td") or table
        titre = next((n for n in td.enfants if isinstance(n, Noeud) and n.tag == "b" and n.classe("s1")), None)
        if titre:
            m = re.match(r"(.+?) a écrit\s*:", propre(titre.brut()))
            entree["auteur"] = m[1] if m else None
            a = titre.premier(lambda n: n.tag == "a")
            m = re.search(r"#(t\d+)", (a.attrs.get("href") or "") if a else "")
            entree["id_message"] = m[1] if m else None
            td.enfants.remove(titre)
        entree["texte"] = self.texte(td, "citation", niveau + 1)
        return entree["num"]


def urlsplit_sur(url):
    try:
        u = urlsplit(url)
        return (u.hostname or "").lower(), unquote(u.path)
    except ValueError:
        return "", ""


def sans_sous_blocs(source, para):
    """HTML du corps, sans la mention d'édition ni la signature."""
    coupes = [(n.debut, source.find(">", n.fin) + 1) for n in para.tous(lambda n: n.classe("edited") or n.classe("signature")) if n.fin]
    html, p = [], para.ouverture
    for d, f in sorted(coupes):
        if d >= p:
            html.append(source[p:d])
            p = f
    html.append(source[p:para.fin])
    return "".join(html)


def lire_page(chemin, page, anomalies):
    source = chemin.read_bytes().decode("utf-8")
    messages, rang, pubs = [], 0, 0
    for t in Arbre(source).racine.tous(lambda n: n.tag == "table" and n.classe("messagetable")):
        auteur_n = t.premier(lambda n: n.tag == "b" and n.classe("s2"))
        auteur = propre(auteur_n.brut()) if auteur_n else ""
        ancre = t.premier(lambda n: n.tag == "a" and re.fullmatch(r"t\d+", n.attrs.get("name") or ""))
        if not ancre:
            if auteur == "Publicité":
                pubs += 1
            else:
                anomalies.append(f"page {page} : bloc sans identifiant (auteur « {auteur} »)")
            continue
        rang += 1
        ident = ancre.attrs["name"]
        para = t.premier(lambda n: n.tag == "div" and (n.attrs.get("id") or "") == "para" + ident[1:])
        barre = t.premier(lambda n: n.classe("toolbar"))
        date = DATE.search(propre(barre.brut())) if barre else None
        if not (para and para.fin and date and auteur):
            anomalies.append(f"page {page} : message {ident} incomplet")
            continue
        edite = para.premier(lambda n: n.classe("edited"))
        m_ed = re.search(r"Message édité par .*? le " + DATE.pattern, propre(edite.brut())) if edite else None
        html = sans_sous_blocs(source, para)
        reprise = bool(re.match(r"\s*<p><strong>Reprise du message précédent :</strong>", html))
        if reprise:
            # Retirer la seule mention ajoutée par le forum : le message suit parfois dans le même paragraphe.
            p1 = para.premier(lambda n: n.tag == "p")
            p1.enfants = [e for e in p1.enfants if not (isinstance(e, Noeud) and e.tag == "strong" and e.brut().startswith("Reprise du message"))]
        sig = para.premier(lambda n: n.classe("signature"))
        c = Corps()
        texte = c.texte(para, "corps")
        signature = None
        if sig:
            sig.attrs["class"] = ""
            s = Corps()
            signature = re.sub(r"^-{5,}\s*", "", s.texte(sig, "signature"))
            c.liens += s.liens
            c.images += s.images
        messages.append({
            "id": ident, "page": page, "rang": rang, "auteur": auteur,
            "est_auteur_arche": auteur.casefold().replace("’", "'") in AUTEURS_ARCHE,
            "date": iso(date), "date_edition": iso(m_ed) if m_ed else None,
            "html": html, "texte": texte, "citations": c.citations, "liens": c.liens,
            "liens_internes": c.internes, "images": c.images, "signature": signature, "_reprise": reprise,
        })
    return messages, pubs


def type_media(url):
    hote, chemin = urlsplit_sur(url)
    ext = chemin.rsplit(".", 1)[-1].lower() if "." in chemin.rsplit("/", 1)[-1] else ""
    if ext in PAR_EXTENSION and chemin.strip("/"):
        return PAR_EXTENSION[ext]
    if any(hote == h or hote.endswith("." + h) for h in HOTES_VIDEO):
        return "video"
    if any(hote == h or hote.endswith("." + h) for h in HOTES_PARTAGE):
        return "partage"
    return None


def ecrire_jsonl(nom, lignes):
    with open(SORTIE / nom, "w", encoding="utf-8", newline="\n") as f:
        for x in lignes:
            f.write(json.dumps(x, ensure_ascii=False) + "\n")


def tableau(entetes, lignes):
    return "\n".join(["| " + " | ".join(entetes) + " |", "|" + "---|" * len(entetes)]
                     + ["| " + " | ".join(str(c).replace("|", "\\|") for c in l) + " |" for l in lignes])


def principal():
    anomalies, vus, reprises = [], {}, 0
    fichiers = {int(p.stem[5:]): p for p in RAW.glob("page-*.html")}
    if not fichiers:
        raise SystemExit("aucune page dans sources/hfr/raw/")
    trous = sorted(set(range(1, max(fichiers) + 1)) - set(fichiers))
    if trous:
        anomalies.append(f"pages manquantes : {trous}")
    pubs, precedent, annonce = 0, None, max(fichiers)
    for page in sorted(fichiers):
        annonce = max([annonce] + [int(n) for n in re.findall(rb'sujet_55411_(\d+)\.htm" class="cHeader"', fichiers[page].read_bytes())])
        messages, p = lire_page(fichiers[page], page, anomalies)
        pubs += p
        if not messages:
            anomalies.append(f"page {page} : aucun message")
        for m in messages:
            if m.pop("_reprise"):
                # Le forum répète en tête de page le dernier message de la page précédente.
                reprises += 1
                if m["id"] in vus:
                    if m["id"] != precedent:
                        anomalies.append(f"page {page} : le message repris {m['id']} n'est pas le dernier de la page précédente")
                    continue
                anomalies.append(f"page {page} : le message repris {m['id']} est absent de la page précédente (gardé, rattaché à la page {page})")
            elif m["id"] in vus:
                anomalies.append(f"page {page} : identifiant {m['id']} déjà vu page {vus[m['id']]['page']}")
                continue
            vus[m["id"]] = m
        precedent = messages[-1]["id"] if messages else None
    if annonce > max(fichiers):
        anomalies.append(f"la pagination annonce {annonce} pages, {max(fichiers)} archivées")

    msgs = list(vus.values())
    par_page = Counter(m["page"] for m in msgs)
    # rang recalculé sans le message repris, pour désigner la position réelle dans la page
    rangs = Counter()
    for m in msgs:
        rangs[m["page"]] += 1
        m["rang"] = rangs[m["page"]]
    for a, b in zip(msgs, msgs[1:]):
        if b["date"] < a["date"]:
            anomalies.append(f"date non croissante : {b['id']} ({b['date']}) après {a['id']} ({a['date']})")
    vides = [m["id"] for m in msgs if not m["texte"]]
    if vides:
        anomalies.append(f"{len(vides)} message(s) au texte vide : {', '.join(vides[:20])}")
    cites = {c["id_message"]: c["auteur"] for m in msgs for c in m["citations"] if c["id_message"] and c["id_message"] not in vus}
    orphelines = set(cites)
    de_arche = sum((a or "").casefold() in AUTEURS_ARCHE for a in cites.values())
    if orphelines:
        anomalies.append(f"{len(orphelines)} message(s) cité(s) mais absent(s) du fil archivé (supprimés, ou d'un autre fil), dont {de_arche} attribué(s) à l'auteur de l'arche : "
                         + ", ".join(sorted(orphelines, key=lambda x: int(x[1:]))))

    liens, medias = [], []
    for m in msgs:
        origine = {"id": m["id"], "page": m["page"], "auteur": m["auteur"], "est_auteur_arche": m["est_auteur_arche"], "date": m["date"]}
        for l in m["liens"]:
            hote = urlsplit_sur(l["url"])[0]
            liens.append({**l, "hote": hote, "message": origine})
            t = type_media(l["url"])
            if t and l["contexte"] != "signature":
                medias.append({"url": l["url"], "hote": hote, "type": t, "origine": "lien", "contexte": l["contexte"],
                               "lien_autour": None, "message": origine})
        for i in m["images"]:
            if i["contexte"] == "signature":
                continue
            hote = urlsplit_sur(i["url"])[0]
            medias.append({"url": i["url"], "hote": hote, "type": "formule" if hote in HOTES_FORMULE else "image",
                           "origine": "image", "contexte": i["contexte"], "lien_autour": i["lien_autour"], "message": origine})
    ecrire_jsonl("messages.jsonl", msgs)
    ecrire_jsonl("liens-externes.jsonl", liens)
    ecrire_jsonl("medias-inventaire.jsonl", medias)

    auteurs = Counter(m["auteur"] for m in msgs)
    arche = [m for m in msgs if m["est_auteur_arche"]]
    urls = defaultdict(set)
    urls_auteur = defaultdict(set)
    for x in medias:
        urls[x["type"]].add(x["url"])
        if x["message"]["est_auteur_arche"] and x["contexte"] == "corps":
            urls_auteur[x["type"]].add(x["url"])
    affichees = {x["url"]: x["hote"] for x in medias if x["origine"] == "image"}
    aff_auteur = {x["url"]: x["hote"] for x in medias
                  if x["origine"] == "image" and x["message"]["est_auteur_arche"] and x["contexte"] == "corps"}
    fich = {x["url"]: (x["hote"], x["type"]) for x in medias if x["origine"] == "lien"}
    h_img, h_aut, h_fic = Counter(affichees.values()), Counter(aff_auteur.values()), Counter(h for h, _ in fich.values())
    premier = msgs[0]
    r = f"""# Rapport 1.1 — archivage du fil

Produit par `outils/collecte/extraire.py`. Ne pas modifier à la main.

## Chiffres

- Pages archivées : {len(fichiers)} (pagination annoncée : {annonce})
- Messages uniques : {len(msgs)}
- Blocs « Publicité » écartés : {pubs}
- Reprises en tête de page (« Reprise du message précédent ») : {reprises}, dédoublonnées
- Période : {min(m['date'] for m in msgs)} → {max(m['date'] for m in msgs)} (heure affichée par le forum)
- Messages de l'auteur de l'arche : {len(arche)} ({', '.join(f'{a} : {n}' for a, n in Counter(m['auteur'] for m in arche).most_common())})
- Auteurs distincts : {len(auteurs)}
- Premier message : `{premier['id']}`, {len(premier['texte'])} caractères de texte, édité le {premier['date_edition']}
- Liens externes : {len(liens)} occurrences, {len({l['url'] for l in liens})} adresses distinctes (dont {sum(l['contexte'] == 'signature' for l in liens)} occurrences dans des signatures)
- Médias inventoriés : {len(medias)} occurrences, {len({x['url'] for x in medias})} adresses distinctes (signatures exclues)

## Dix premiers auteurs

{tableau(['Auteur', 'Messages'], auteurs.most_common(10))}

## Médias par type (adresses distinctes)

{tableau(['Type', 'Total', "Dans le corps des messages de l'auteur de l'arche"], [(t, len(u), len(urls_auteur[t])) for t, u in sorted(urls.items(), key=lambda x: -len(x[1]))])}

## Images affichées, par hébergeur (adresses distinctes)

{tableau(['Hébergeur', 'Total', "Dont auteur de l'arche"], [(h, n, h_aut[h]) for h, n in h_img.most_common()])}

## Fichiers en lien, par hébergeur (adresses distinctes)

{tableau(['Hébergeur', 'Fichiers'], h_fic.most_common())}

## Anomalies

{chr(10).join('- ' + a for a in anomalies) or 'Aucune.'}

## Messages par page

{tableau(['Page', 'Messages'], [(p, par_page[p]) for p in sorted(fichiers)])}
"""
    (SORTIE / "rapport-1.1.md").write_text(r, encoding="utf-8", newline="\n")
    print(r.split("## Messages par page")[0])


if __name__ == "__main__":
    principal()
