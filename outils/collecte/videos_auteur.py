"""Inventorie les vidéos de la chaîne de l'auteur de l'arche et relève leurs sous-titres.

Aucune vidéo ni piste audio n'est téléchargée : métadonnées, sous-titres et vignettes seulement.
Lit sources/hfr/ (videos.jsonl, liens-externes.jsonl, messages.jsonl) ; écrit dans sources/ :
videos/raw/, videos/vignettes/, videos/sous-titres/, videos/rapport.md, videos-auteur.jsonl.
Bibliothèque standard seulement.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/videos_auteur.py             collecte ce qui manque, puis extrait
  python -I -X utf8 outils/collecte/videos_auteur.py --refaire   redemande tout, puis extrait
  python -I -X utf8 outils/collecte/videos_auteur.py --extraire  extrait seulement (sans réseau)
"""
import argparse
import hashlib
import html
import json
import re
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from medias import CLIENT, ROOT, dimensions, markdown_table, read_jsonl, write_jsonl  # noqa: E402

FORUM = ROOT / "sources" / "hfr"
OUTPUT = ROOT / "sources" / "videos"
RAW = OUTPUT / "raw"
INDEX = RAW / "index.jsonl"
SUBTITLES = OUTPUT / "sous-titres"
THUMBNAILS = OUTPUT / "vignettes"
RECORDS = ROOT / "sources" / "videos-auteur.jsonl"

SITE = "https://www.youtube.com"
PAUSE = 2.0                  # secondes entre deux requêtes
TIMEOUT = 30
MAX_BYTES = 20 * 1024 * 1024
THUMBNAIL_SIZES = ("maxresdefault", "sddefault", "hqdefault")
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015",
      "media": "http://search.yahoo.com/mrss/"}
# Paramètres gardés dans l'adresse d'une piste : les autres sont propres à la visite (signature, session).
TRACK_PARAMETERS = ("v", "lang", "kind", "name", "caps", "exp")

# Ce qui, dans un texte, laisse penser que la vidéo montre l'arche elle-même.
ARK_WORDS = re.compile(r"\b(?:arches?|arks?|vaisseau[- ]mondes?|world ?ships?)\b", re.I)
PICTURE_WORDS = re.compile(r"\b(?:sch[ée]mas?|plans? de l'arche|rendus?|mod[èe]les? 3d|3d|unity|blender|animations? de l'arche"
                           r"|coupe|maquette|mod[ée]lisations?)\b", re.I)

# Plan de la chaîne, recopié dans plusieurs descriptions : il annonce des saisons, pas le contenu de la vidéo.
SEASON_PLAN = re.compile(r"^\W*(?:Saison \d|S\d\dE\d\d)\b")
# Relevé à la lecture des descriptions et des vignettes, hors de portée des mots-clés : (jugement ou None, indice).
READINGS = {
    "VjyxD0SeGTs": ("non", "description : morceau de musique illustré par les images d'un ouvrage de science-fiction "
                           "(« Spacecraft 2000-2100 AD »)"),
    "dNUO7qb_lWE": (None, "vignette : emblème de la chaîne, un vaisseau stylisé devant un anneau"),
}


class Blocked(Exception):
    """La plateforme refuse ou interpose un écran : on n'insiste pas."""


# --- Collecte (réseau) -------------------------------------------------------

LAST_REQUEST = [0.0]


def receive(url):
    """Une requête, sans reprise. Renvoie (statut, type, octets, adresse finale)."""
    time.sleep(max(0, LAST_REQUEST[0] + PAUSE - time.monotonic()))
    req = urllib.request.Request(url, headers={"User-Agent": CLIENT, "Accept": "*/*", "Accept-Language": "fr"})
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            result = r.status, r.headers.get("Content-Type", ""), r.read(MAX_BYTES + 1), r.geturl()
    except urllib.error.HTTPError as e:
        result = e.code, e.headers.get("Content-Type", ""), e.read(MAX_BYTES), e.geturl()
    finally:
        LAST_REQUEST[0] = time.monotonic()
    if len(result[2]) > MAX_BYTES:
        raise Blocked("réponse au-delà du plafond de taille")
    host = urlsplit(result[3]).hostname or ""
    if host.startswith("consent."):
        raise Blocked("écran de consentement interposé (aucune réponse donnée)")
    if result[0] == 429 or "/sorry/" in result[3]:
        raise Blocked(f"HTTP {result[0]}, vérification anti-robot ou excès de requêtes")
    return result


def public_track_url(url):
    """Adresse d'une piste sans ce qui est propre à la visite."""
    parts = urlsplit(url)
    kept = [(k, v) for k, v in parse_qsl(parts.query) if k in TRACK_PARAMETERS]
    return f"{parts.scheme}://{parts.netloc}{parts.path}?{urlencode(kept)}"


def read_player(page):
    """Bloc de description que la page de la vidéo destine à son lecteur."""
    m = re.search(r"ytInitialPlayerResponse\s*=\s*(?=\{)", page)
    return json.JSONDecoder().raw_decode(page[m.end():])[0] if m else None


def caption_tracks(player):
    return ((player.get("captions") or {}).get("playerCaptionsTracklistRenderer") or {}).get("captionTracks") or []


def lighten(player):
    """Partie utile de la page. Le reste porte l'adresse IP du visiteur et des jetons de session."""
    kept = {k: player[k] for k in ("playabilityStatus", "videoDetails", "microformat") if k in player}
    kept["playabilityStatus"] = {k: v for k, v in kept.get("playabilityStatus", {}).items() if k in ("status", "reason")}
    kept["captionTracks"] = [{**t, "baseUrl": public_track_url(t["baseUrl"])} for t in caption_tracks(player)]
    return kept


class Archive:
    """Fichiers bruts et leur index, clé par rôle (flux, oembed, page, sous-titres, vignette)."""

    def __init__(self):
        self.lines = {x["cle"]: x for x in read_jsonl(INDEX)}

    def has(self, key):
        x = self.lines.get(key)
        return bool(x) and x["statut"] < 500 and (not x["fichier"] or (OUTPUT / x["fichier"]).exists())

    def store(self, key, url, status, mime, data, name=None, received=None):
        """Écrit les octets (s'il y en a) et l'entrée d'index. « received » : octets d'origine d'un fichier allégé."""
        original = data if received is None else received
        path = None
        if name and data:
            path = OUTPUT / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        self.lines[key] = {
            "cle": key, "url": url, "statut": status, "type": mime.split(";")[0],
            "date": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "octets_recus": len(original), "sha256_recu": hashlib.sha256(original).hexdigest(),
            "fichier": name if path else None, "sha256": hashlib.sha256(data).hexdigest() if path else None,
            "allege": received is not None}
        RAW.mkdir(parents=True, exist_ok=True)
        write_jsonl(INDEX, [self.lines[k] for k in sorted(self.lines)])


def author_channel():
    """Identifiant de la chaîne liée dans la signature de l'auteur."""
    for x in read_jsonl(FORUM / "liens-externes.jsonl"):
        m = re.search(r"youtube\.com/channel/(UC[\w-]{22})", x["url"])
        if m and x["contexte"] == "signature" and x["message"]["est_auteur_arche"]:
            return m.group(1)
    raise SystemExit("Chaîne de l'auteur introuvable dans liens-externes.jsonl.")


def read_feed(channel):
    """Titre de la chaîne et entrées du flux public, par identifiant de vidéo."""
    path = RAW / f"flux-{channel}.xml"
    if not path.exists():
        return None, {}
    root = ET.fromstring(path.read_bytes())
    entries = {}
    for e in root.findall("a:entry", NS):
        entries[e.findtext("yt:videoId", namespaces=NS)] = {
            "titre": e.findtext("a:title", namespaces=NS), "date": e.findtext("a:published", namespaces=NS),
            "description": e.findtext("media:group/media:description", default="", namespaces=NS)}
    return root.findtext("a:title", namespaces=NS), entries


def list_videos(channel):
    """Vidéos du flux, plus celles de la même chaîne citées dans le fil (dont les non répertoriées)."""
    title, feed = read_feed(channel)
    cited = [x["video"] for x in read_jsonl(FORUM / "videos.jsonl") if title and x["chaine"] == title and x["video"]]
    return title, feed, list(dict.fromkeys([*feed, *cited]))


def collect_page(archive, video):
    """Page de la vidéo, puis chaque piste de sous-titres à l'adresse que la page annonce."""
    url = f"{SITE}/watch?" + urlencode({"v": video, "hl": "fr"})
    status, mime, data, _ = receive(url)
    player = read_player(data.decode("utf-8", "replace")) if status == 200 else None
    if not player:
        archive.store(f"page:{video}", url, status, mime, b"")
        print(f"  page sans description de lecteur (HTTP {status})")
        return
    # Les pistes d'abord : leur adresse, signée, ne vaut que quelques heures et n'est pas conservée.
    for t in caption_tracks(player):
        kind = "auto" if t.get("kind") == "asr" else "manuel"
        s, m, content, _ = receive(t["baseUrl"])
        ext = "json" if "json" in m else "xml"
        archive.store(f"sous-titres:{video}:{t['languageCode']}:{kind}", public_track_url(t["baseUrl"]), s, m,
                      content if s == 200 else b"", f"raw/sous-titres-{video}.{t['languageCode']}.{kind}.{ext}")
        print(f"  sous-titres {t['languageCode']} ({kind}) : HTTP {s}, {len(content)} octets")
    light = json.dumps(lighten(player), ensure_ascii=False, indent=1).encode("utf-8")
    archive.store(f"page:{video}", url, status, mime, light, f"raw/page-{video}.json", received=data)


def is_unlisted(video):
    path = RAW / f"page-{video}.json"
    return path.exists() and '"isUnlisted": true' in path.read_text(encoding="utf-8")


def collect_thumbnail(archive, video):
    for size in THUMBNAIL_SIZES:
        url = f"https://i.ytimg.com/vi/{video}/{size}.jpg"
        status, mime, data, _ = receive(url)
        if status == 200 and data[:2] == b"\xff\xd8":
            archive.store(f"vignette:{video}", url, status, mime, data, f"vignettes/{video}.jpg")
            return
    archive.store(f"vignette:{video}", url, status, mime, b"")


def collect(redo):
    archive, channel = Archive(), author_channel()
    needed = lambda key: redo or not archive.has(key)
    if needed("flux"):
        url = f"{SITE}/feeds/videos.xml?channel_id={channel}"
        status, mime, data, _ = receive(url)
        if status != 200:
            raise Blocked(f"flux de la chaîne : HTTP {status}")
        archive.store("flux", url, status, mime, data, f"raw/flux-{channel}.xml")
    for video in list_videos(channel)[2]:
        print(video)
        if needed(f"oembed:{video}"):
            url = f"{SITE}/oembed?" + urlencode({"format": "json", "url": f"{SITE}/watch?v={video}"})
            status, mime, data, _ = receive(url)
            archive.store(f"oembed:{video}", url, status, mime, data if status == 200 else b"", f"raw/oembed-{video}.json")
        if needed(f"page:{video}"):
            collect_page(archive, video)
        # Une vidéo non répertoriée n'a pas été rendue publique, et sa vignette montre une personne : on ne l'archive pas.
        if needed(f"vignette:{video}") and not is_unlisted(video):
            collect_thumbnail(archive, video)


# --- Extraction (hors réseau) ------------------------------------------------

def read_segments(data):
    """Segments (secondes, texte) d'une piste XML : <text start> en secondes ou <p t> en millisecondes."""
    root, segments = ET.fromstring(data), []
    for x in root.iter():
        if x.tag == "text":
            start = float(x.get("start", 0))
        elif x.tag == "p":
            start = int(x.get("t", 0)) / 1000
        else:
            continue
        text = re.sub(r"\s+", " ", html.unescape("".join(x.itertext()))).strip()
        if text:
            segments.append((start, text))
    return segments


def timestamp(seconds):
    return f"[{int(seconds) // 60:02d}:{int(seconds) % 60:02d}]"


def extract_subtitles(archive, video, tracks):
    """Convertit les pistes reçues ; un texte déposé par un autre moyen au même nom est pris en compte tel quel."""
    result = []
    for t in tracks:
        lang, auto = t["languageCode"], t.get("kind") == "asr"
        # La piste manuelle garde le nom simple ; l'automatique le prend si elle est seule dans sa langue.
        alone = sum(x["languageCode"] == lang for x in tracks) == 1
        path = SUBTITLES / f"{video}.{lang if alone or not auto else lang + '-auto'}.txt"
        entry = archive.lines.get(f"sous-titres:{video}:{lang}:{'auto' if auto else 'manuel'}")
        if entry and entry["fichier"]:
            segments = read_segments((OUTPUT / entry["fichier"]).read_bytes())
            SUBTITLES.mkdir(parents=True, exist_ok=True)
            path.write_text("".join(f"{timestamp(s)} {x}\n" for s, x in segments), encoding="utf-8", newline="\n")
        found = path.exists()
        size = sum(len(re.sub(r"^\[\d+:\d\d\] ?", "", l)) for l in path.read_text(encoding="utf-8").splitlines()) if found else 0
        result.append({"langue": lang, "automatique": auto,
                       "fichier": path.relative_to(ROOT).as_posix() if found else None, "caracteres": size,
                       "reponse": f"HTTP {entry['statut']}, {entry['octets_recus']} octets" if entry else "non demandé"})
    return result


def find_clues(texts):
    """Extraits qui nomment l'arche ou une image technique, avec leur provenance."""
    clues, kinds = [], set()
    for origin, text in texts:
        for line in text.splitlines():
            if origin == "description" and SEASON_PLAN.search(line):
                continue
            ark, picture = ARK_WORDS.search(line), PICTURE_WORDS.search(line)
            if ark or picture:
                kinds.update(["arche"] * bool(ark) + ["image"] * bool(picture))
                start = max(0, (ark or picture).start() - 80)
                clues.append(f"{origin} : {'…' if start else ''}{line[start:start + 200].strip()}")
    return clues, kinds


def to_utc(date):
    return datetime.fromisoformat(date).astimezone(timezone.utc).isoformat(timespec="seconds") if date else None


def extract():
    archive, channel = Archive(), author_channel()
    title, feed, videos = list_videos(channel)
    citations = {v: {} for v in videos}
    for x in read_jsonl(FORUM / "videos.jsonl"):
        if x["video"] in citations:
            citations[x["video"]].update({m["id"]: None for m in x["messages"]})
    for m in read_jsonl(FORUM / "messages.jsonl"):
        for v in videos:
            if v in m["html"]:
                citations[v][m["id"]] = None
    records = []
    for v in videos:
        path = RAW / f"page-{v}.json"
        page = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
        details = page.get("videoDetails") or {}
        micro = (page.get("microformat") or {}).get("playerMicroformatRenderer") or {}
        listed = feed.get(v, {})
        if page.get("playabilityStatus", {}).get("status") != "OK":
            state = "indisponible"
        else:
            state = "non_repertoriee" if micro.get("isUnlisted") else "publique"
        description = details.get("shortDescription") or listed.get("description") or ""
        name = details.get("title") or listed.get("titre")
        subtitles = extract_subtitles(archive, v, page.get("captionTracks") or [])
        texts = [("titre", name or ""), ("description", description)]
        texts += [("sous-titres", (ROOT / s["fichier"]).read_text(encoding="utf-8")) for s in subtitles if s["fichier"]]
        clues, kinds = find_clues(texts)
        judgment, reading = READINGS.get(v, (None, None))
        clues += [reading] if reading else []
        records.append({
            "video": v, "url": f"{SITE}/watch?v={v}", "titre": name,
            "date": to_utc(listed.get("date") or micro.get("publishDate")),
            "duree": int(details["lengthSeconds"]) if details.get("lengthSeconds") else None,
            "description": description, "etat": state, "chaine": details.get("author") or title,
            "sous_titres": subtitles, "messages": sorted(citations[v], key=lambda i: int(i[1:])),
            # Un texte muet ne prouve rien : sans mention explicite, la réponse reste « inconnu ».
            "montre_schemas": judgment or ("oui" if kinds == {"arche", "image"} else "inconnu"), "indices": clues})
    records.sort(key=lambda r: (r["date"] or "", r["video"]))
    write_jsonl(RECORDS, records)
    write_report(archive, channel, title, records)
    return records


# --- Rapport -----------------------------------------------------------------

def duration(seconds):
    return "?" if seconds is None else f"{seconds // 60} min {seconds % 60:02d} s"


def thumbnail_size(video):
    path = THUMBNAILS / f"{video}.jpg"
    size = dimensions(path.read_bytes(), "jpg") if path.exists() else None
    return "absente" if not path.exists() else f"{size[0]} × {size[1]}" if size and size[0] else "dimensions illisibles"


def write_report(archive, channel, title, records):
    states = {"publique": "publique", "non_repertoriee": "non répertoriée", "indisponible": "indisponible"}
    rows, missing = [], []
    for r in records:
        subs = [f"{s['langue']} ({'automatique' if s['automatique'] else 'manuel'}) : "
                + (f"{s['caracteres']} caractères" if s["fichier"] else "annoncés, non obtenus") for s in r["sous_titres"]]
        rows.append((f"[{r['titre'] or r['video']}]({r['url']})", (r["date"] or "?")[:10], duration(r["duree"]),
                     states[r["etat"]], " ; ".join(subs) or "aucune piste annoncée", thumbnail_size(r["video"]),
                     len(r["messages"]), r["montre_schemas"]))
        name = r["titre"] or r["video"]
        if r["etat"] == "indisponible":
            missing.append(f"- {name} : page de la vidéo non exploitable.")
        if not r["sous_titres"]:
            missing.append(f"- {name} : la page n'annonce aucune piste de sous-titres.")
        by_answer = {}
        for s in r["sous_titres"]:
            if not s["fichier"]:
                by_answer.setdefault(s["reponse"], []).append(f"{s['langue']} ({'automatique' if s['automatique'] else 'manuel'})")
        for answer, tracks in by_answer.items():
            missing.append(f"- {name} : pistes annoncées par la page mais non livrées, {', '.join(tracks)}. Réponse : {answer}.")
        if r["etat"] == "non_repertoriee":
            missing.append(f"- {name} : vignette volontairement non archivée (vidéo non répertoriée, l'image montre une personne).")
        elif not (THUMBNAILS / f"{r['video']}.jpg").exists():
            missing.append(f"- {name} : vignette absente.")
    known = sum(r["duree"] or 0 for r in records)
    lines = [
        "# Vidéos de l'auteur", "",
        "Écrit par `outils/collecte/videos_auteur.py`. Aucune vidéo ni piste audio n'a été téléchargée.", "",
        f"Chaîne : [{title}]({SITE}/channel/{channel}). {len(records)} vidéos, {duration(known)} au total. Dates en temps universel.", "",
        markdown_table(["Vidéo", "Date", "Durée", "État", "Sous-titres", "Vignette", "Messages du fil", "Schémas de l'arche"], rows), "",
        "## Ce qui manque", "", *(missing or ["Rien."]), "",
    ]
    if any(not s["fichier"] and s["reponse"] == "HTTP 200, 0 octets" for r in records for s in r["sous_titres"]):
        lines += ["Une réponse 200 sans contenu n'est pas une absence de sous-titres : la page annonce la piste, mais le service "
                  "ne la livre pas à une requête simple. Cause probable, non confirmée par la réponse : un jeton que seul le "
                  "lecteur de la plateforme produit. La voie a été arrêtée là, sans contournement.", ""]
    lines += [
        "## Indices sur les images de l'arche", "",
        "Relevés par mots-clés dans le titre, la description et les sous-titres obtenus. « oui » : l'arche et un mot désignant "
        "un schéma ou un rendu y figurent ; « non » : la description dit que les images sont autres ; « inconnu » : rien ne permet "
        "de conclure. Le plan des saisons, recopié d'une description à l'autre, est ignoré. Les vidéos n'ont pas été visionnées.", ""]
    for r in records:
        lines += [f"- **{r['titre'] or r['video']}** ({r['montre_schemas']})", *(f"  - {c}" for c in r["indices"] or ["aucun indice"])]
    lines += ["", "## Fichiers bruts", "",
              "`raw/index.jsonl` donne pour chaque requête l'adresse, le statut, la date et les empreintes. Les pages des vidéos sont "
              "allégées avant écriture (`allege`) : elles contiennent l'adresse IP du visiteur et des jetons de session. "
              "`sha256_recu` est l'empreinte de la réponse complète, `sha256` celle du fichier conservé.", ""]
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "rapport.md").write_text("\n".join(lines), encoding="utf-8", newline="\n")


def main():
    parser = argparse.ArgumentParser(description="Inventaire des vidéos de l'auteur et de leurs sous-titres.")
    parser.add_argument("--extraire", action="store_true", help="extraction seule, sans réseau")
    parser.add_argument("--refaire", action="store_true", help="redemande aussi ce qui a déjà été reçu")
    options = parser.parse_args()
    stopped = None
    if not options.extraire:
        try:
            collect(options.refaire)
        except (Blocked, urllib.error.URLError, OSError) as e:
            stopped = e.reason if isinstance(e, urllib.error.URLError) else e
            print(f"Collecte arrêtée : {stopped}")
    records = extract()
    obtained = sum(bool(s["fichier"]) for r in records for s in r["sous_titres"])
    print(f"{len(records)} vidéos, {obtained} pistes de sous-titres converties.")
    sys.exit(1 if stopped else 0)


if __name__ == "__main__":
    main()
