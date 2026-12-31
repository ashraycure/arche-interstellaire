"""Récupère les médias référencés dans le fil (images, PDF, formules) et relève les titres des vidéos.

Lit sources/hfr/medias-inventaire.jsonl et messages.jsonl ; écrit dans sources/hfr/ :
medias/, medias-manifeste.jsonl, videos.jsonl, rapport-1.2.md. Bibliothèque standard seulement.

Usage (depuis la racine du projet) :
  python -I -X utf8 outils/collecte/medias.py               reprend où le travail s'est arrêté
  python -I -X utf8 outils/collecte/medias.py --essai 20    vingt adresses réparties entre hébergeurs
  python -I -X utf8 outils/collecte/medias.py --reessayer   retente aussi les adresses perdues ou bloquées
  python -I -X utf8 outils/collecte/medias.py --navigateur  reprend les adresses bloquées des ré-hébergeurs avec un navigateur (Node 22)
  python -I -X utf8 outils/collecte/medias.py --pages       relève les images reho.st en lisant les pages du fil (Node 22)
  python -I -X utf8 outils/collecte/medias.py --equivalents [N]  essaie sur reho.st, dans les pages du fil, ce qui manque des deux ré-hébergeurs
  python -I -X utf8 outils/collecte/medias.py --cache [N]  cherche dans le cache de reho.st les images perdues des autres hébergeurs
  python -I -X utf8 outils/collecte/medias.py --archives [--duree MINUTES]  reprend les seules recherches dans les archives du web
  python -I -X utf8 outils/collecte/medias.py --rapport     réécrit seulement le rapport (sans réseau)

Les fichiers reçus sont des données non fiables : seuls leurs octets sont lus (signature,
dimensions, empreinte). Rien n'est ouvert, exécuté ni décompressé.
"""
import argparse
import base64
import hashlib
import html
import ipaddress
import json
import os
import re
import socket
import struct
import subprocess
import threading
import time
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager, nullcontext
from datetime import datetime
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlencode, urlsplit

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "sources" / "hfr"
MEDIA = OUTPUT / "medias"
MANIFEST = OUTPUT / "medias-manifeste.jsonl"

CLIENT = "Mozilla/5.0 (compatible; archive-medias/1.0)"
PAUSE = 1.2                 # secondes entre deux requêtes vers le même hébergeur
TIMEOUT = 20                # attente maximale d'une réponse
ARCHIVES = "web.archive.org"
CONCURRENT_ARCHIVES = 3     # une seule après un premier 429
ARCHIVE_PAUSE = 0.4
SERIAL_ARCHIVE_PAUSE = 1.6  # une requête à la fois ; doublée à chaque demande de ralentir
MAX_ARCHIVE_PAUSE = 12
ARCHIVE_TIMEOUT = 90        # l'index met souvent plus de 20 secondes à répondre
ARCHIVE_RETRY_WAITS = (20, 60)
MAX_ARCHIVE_FAILURES = 8    # pannes de suite, toutes adresses confondues
MAX_DURATION = 240          # durée maximale d'un téléchargement
MAX_BYTES = 50 * 1024 * 1024
MAX_CAPTURES = 5
DOWNLOADABLE = ("image", "pdf", "formule")
ACQUIRED = ("recupere", "recupere_archive")
THREAD_PAGE = "https://forum.hardware.fr/hfr/Discussions/Sciences/interstellaire-arrieres-enfants-sujet_55411_{}.htm"
REHOSTERS = ("reho.st", "hfr-rehost.net")
DEFUNCT = ("hfr-rehost.net", "space-nation.org", "www.space-nation.org")  # domaine en vente ou repris par un autre site : seules les archives comptent
MODES = r"(?:fullsize|view|preview|thumb|medium)/"

# Images servies à la place d'un fichier disparu : SHA-256 -> explication.
REPLACEMENTS = {
    "9b5936f4006146e4e1e9025b474c02863c0b5614132ad40db4b925a10e8bfbb9": "imgur, « image supprimée »",
    "0abd843ce4058cc7b88e4cf429e6d0c8f4a1304050059fbf9772283d96cd4c5a": "annonce de l'hébergeur",
}
THUMBNAIL = re.compile(r"/(?:medium|thumb|preview)/|\.th\.\w+$")
REPLACEMENT_NAME = re.compile(r"(removed|not[-_]?found|placeholder|no[-_]?image|missing|deleted|error|404)[^/]*$", re.I)
ANTIBOT_PAGE = re.compile(rb"<title>[^<]*(?:just a moment|captcha|robot|attention required)|cf-chl|anubis_challenge", re.I)


class Refused(Exception):
    """L'hébergeur refuse les scripts : ne pas insister."""


class Absent(Exception):
    """Réponse claire : pas de fichier valide à cette adresse."""


class Transient(Exception):
    """Panne peut-être temporaire : à reprendre."""


# --- Réseau -----------------------------------------------------------------

def host_of(url):
    try:
        return (urlsplit(url).hostname or "").lower()
    except ValueError:
        return ""


def domain(host):
    """Clé de courtoisie : tous les serveurs d'un même service partagent la même file."""
    p = host.split(".")
    return ".".join(p[-3:] if len(p) > 2 and len(p[-2]) <= 3 and len(p[-1]) == 2 else p[-2:])


class HostQueue:
    def __init__(self):
        self.lock, self.last, self.refusals, self.dead, self.failures = threading.RLock(), 0.0, 0, None, 0


QUEUES, QUEUES_LOCK = {}, threading.Lock()


def is_archive(host):
    """Vrai pour les deux services des archives du web : captures et index, disponibilité."""
    return domain(host) == "archive.org"


def slow_archives():
    global SERIAL_ARCHIVE_PAUSE
    if SERIAL.is_set():
        SERIAL_ARCHIVE_PAUSE = min(SERIAL_ARCHIVE_PAUSE * 2, MAX_ARCHIVE_PAUSE)
    SERIAL.set()


def queue_for(host):
    with QUEUES_LOCK:
        return QUEUES.setdefault(domain(host), HostQueue())


def wait_turn(host):
    """Réserve le prochain créneau de l'hébergeur, puis attend jusque-là."""
    f = queue_for(host)
    with QUEUES_LOCK:
        pause = PAUSE if not is_archive(host) else SERIAL_ARCHIVE_PAUSE if SERIAL.is_set() else ARCHIVE_PAUSE
        f.last = slot = max(time.monotonic(), f.last + pause)
    time.sleep(max(0, slot - time.monotonic()))


SERIAL = threading.Event()   # levé au premier 429 des archives : retour à une requête à la fois
ARCHIVE_SLOTS = threading.BoundedSemaphore(CONCURRENT_ARCHIVES)


@contextmanager
def turn(f, host):
    """Une requête à la fois par hébergeur ; quelques-unes pour les archives du web."""
    if host != ARCHIVES:
        with f.lock:
            yield
    else:
        with ARCHIVE_SLOTS, (f.lock if SERIAL.is_set() else nullcontext()):
            yield


def check_target(url):
    """Refuse le forum, les protocoles inattendus et les adresses du réseau local."""
    u = urlsplit(url)
    host = (u.hostname or "").lower()
    if u.scheme not in ("http", "https") or not host:
        raise Absent(f"protocole non géré : {u.scheme}")
    if host == "hardware.fr" or host.endswith(".hardware.fr"):
        raise Absent("adresse du forum : aucune requête")
    try:
        infos = socket.getaddrinfo(host, None)
    except (socket.gaierror, UnicodeError):
        raise Absent("nom d'hôte introuvable") from None
    if not all(ipaddress.ip_address(i[4][0].split("%")[0]).is_global for i in infos):
        raise Absent("adresse non publique")


class Redirection(urllib.request.HTTPRedirectHandler):
    max_redirections = 6

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        check_target(newurl)
        # Sans verrou sur le nouvel hôte (risque d'interblocage), mais en respectant la pause.
        wait_turn(host_of(newurl))
        return super().redirect_request(req, fp, code, msg, headers, newurl)


OPENER = urllib.request.build_opener(Redirection)


def normalize(url):
    return quote(url.split("#")[0].strip(), safe="%/:=&?~+!$,;'@()*[]")


def request(url, timeout=TIMEOUT):
    """Une requête. Renvoie (octets, adresse finale) ou lève Refus, Absent, Passager."""
    url = normalize(url)
    check_target(url)
    wait_turn(host_of(url))
    start = time.monotonic()
    req = urllib.request.Request(url, headers={"User-Agent": CLIENT, "Accept": "*/*", "Accept-Encoding": "identity"})
    try:
        with OPENER.open(req, timeout=timeout) as r:
            declared = r.headers.get("Content-Length")
            if declared and declared.isdigit() and int(declared) > MAX_BYTES:
                raise Absent(f"fichier de {int(declared)} octets, au-delà du plafond")
            chunks, total = [], 0
            while block := r.read(65536):
                chunks.append(block)
                total += len(block)
                if total > MAX_BYTES:
                    raise Absent("fichier au-delà du plafond")
                if time.monotonic() - start > MAX_DURATION:
                    raise Transient("téléchargement trop lent")
            if declared and declared.isdigit() and total < int(declared):
                raise Transient("téléchargement incomplet")
            return b"".join(chunks), r.geturl()
    except urllib.error.HTTPError as e:
        try:
            body = e.read(4096)
        except Exception:
            body = b""
        if e.code == 429 or e.code == 503:
            if ANTIBOT_PAGE.search(body):
                raise Refused(f"HTTP {e.code}, vérification anti-robot") from None
            p = Transient(f"HTTP {e.code}")
            wait = e.headers.get("Retry-After") or ""
            p.wait = min(int(wait), 300) if wait.isdigit() else None
            raise p from None
        if e.code in (401, 403):
            if b"AccessControl" in body:
                raise Absent("site exclu des archives") from None
            if b"<Code>AccessDenied" in body or b"<Code>NoSuch" in body:
                raise Absent(f"HTTP {e.code} (stockage : objet absent ou privé)") from None
            raise Refused(f"HTTP {e.code}") from None
        if e.code >= 500:
            raise Transient(f"HTTP {e.code}") from None
        raise Absent(f"HTTP {e.code}") from None
    except (Absent, Transient):
        raise
    except urllib.error.URLError as e:
        r = e.reason
        if isinstance(r, (Absent, Transient)):
            raise r from None
        if "CERTIFICATE" in str(r) or "SSL" in str(r):
            raise Absent("certificat ou chiffrement invalide") from None
        raise Transient(f"connexion impossible ({type(r).__name__ if isinstance(r, Exception) else 'erreur'})") from None
    except Exception as e:
        raise Transient(f"échec réseau ({type(e).__name__})") from None


def fetch(url, waits=(), timeout=TIMEOUT):
    """Requête sérialisée par hébergeur, avec reprise après une attente croissante."""
    f, archive = queue_for(host_of(url)), is_archive(host_of(url))
    if archive:
        timeout = max(timeout, ARCHIVE_TIMEOUT)
    with turn(f, host_of(url)):
        if f.dead:
            raise Refused(f.dead) if f.refusals >= 3 else Transient(f.dead)
        for n in range(len(waits) + 1):
            try:
                r = request(url, timeout)
                f.refusals = f.failures = 0
                return r
            except Refused as e:
                f.refusals += 1
                if f.refusals >= 3:
                    f.dead = f"{e} (refus répété, hébergeur non sollicité davantage)"
                raise
            except Absent:
                f.refusals = f.failures = 0
                raise
            except Transient as e:
                if archive:
                    f.failures += 1
                    print(f"  panne des archives ({f.failures} de suite) : {e}", flush=True)
                    if f.failures >= MAX_ARCHIVE_FAILURES:
                        f.dead = f"{e} ({f.failures} pannes de suite, archives non sollicitées davantage)"
                        raise
                    if "429" in str(e) or "ConnectionRefused" in str(e):
                        # Les archives signalent un excès de requêtes par un 429 ou en refusant la connexion.
                        slow_archives()
                        e.wait = getattr(e, "wait", None) or 60
                if n < len(waits):
                    time.sleep(getattr(e, "wait", None) or waits[n])
                    continue
                f.failures += not archive
                if f.failures >= 6 and not archive:
                    f.dead = f"{e} (pannes répétées, hébergeur non sollicité davantage)"
                raise


# --- Lecture des octets -----------------------------------------------------

def detect_format(o):
    """Renvoie l'extension d'après la signature, ou None."""
    if o.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if o.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if o[:6] in (b"GIF87a", b"GIF89a"):
        return "gif"
    if o[:4] == b"RIFF" and o[8:12] == b"WEBP":
        return "webp"
    if o[:2] == b"BM" and len(o) > 30 and struct.unpack("<I", o[14:18])[0] in (12, 40, 52, 56, 64, 108, 124):
        return "bmp"
    if o[:1024].lstrip().startswith(b"%PDF-"):
        return "pdf"
    head = o[:4096].lstrip(b"\xef\xbb\xbf \t\r\n")
    if re.match(rb"(<\?xml[^>]*>\s*)?(<!--.*?-->\s*)*(<!DOCTYPE svg[^\[>]*(\[.*?\]\s*)?>\s*)?(<!--.*?-->\s*)*<svg[\s>]", head, re.S):
        return "svg"
    return None


def dimensions(o, ext):
    try:
        if ext == "png":
            return list(struct.unpack(">II", o[16:24]))
        if ext == "gif":
            return list(struct.unpack("<HH", o[6:10]))
        if ext == "bmp":
            if struct.unpack("<I", o[14:18])[0] == 12:
                return list(struct.unpack("<HH", o[18:22]))
            l, h = struct.unpack("<ii", o[18:26])
            return [l, abs(h)]
        if ext == "webp":
            if o[12:16] == b"VP8X":
                return [1 + int.from_bytes(o[24:27], "little"), 1 + int.from_bytes(o[27:30], "little")]
            if o[12:16] == b"VP8L":
                b = int.from_bytes(o[21:25], "little")
                return [1 + (b & 0x3FFF), 1 + ((b >> 14) & 0x3FFF)]
            l, h = struct.unpack("<HH", o[26:30])
            return [l & 0x3FFF, h & 0x3FFF]
        if ext == "jpg":
            i = 2
            while i + 9 < len(o):
                if o[i] != 0xFF:
                    i += 1
                    continue
                m = o[i + 1]
                if m == 0xFF:
                    i += 1
                elif m in (0x01, *range(0xD0, 0xDA)):
                    i += 2
                elif 0xC0 <= m <= 0xCF and m not in (0xC4, 0xC8, 0xCC):
                    h, l = struct.unpack(">HH", o[i + 5:i + 9])
                    return [l, h]
                else:
                    i += 2 + struct.unpack(">H", o[i + 2:i + 4])[0]
        if ext == "svg":
            tag = re.search(rb"<svg\b[^>]*>", o, re.S)[0]
            l, h = (re.search(rb'\s' + a + rb'\s*=\s*["\']([\d.]+)', tag) for a in (b"width", b"height"))
            return [round(float(l[1])), round(float(h[1]))]
    except (struct.error, IndexError, TypeError, ValueError):
        pass
    return None


def pdf_pages(o):
    """Nombre de pages si l'arbre des pages est lisible sans décompression, sinon None."""
    n = [int(x) for block in re.findall(rb"<<(?:(?!<<|>>).|<<(?:(?!<<|>>).)*>>)*?/Type\s*/Pages\b(?:(?!endobj).)*?endobj", o, re.S)
         for x in re.findall(rb"/Count\s+(\d+)", block)]
    if n:
        return max(n)
    m = re.search(rb"/Linearized[^>]*?/N\s+(\d+)", o[:2048])
    return int(m[1]) if m else None


def is_complete(o, ext):
    tail = o[-2048:]
    return {"png": b"IEND" in tail, "jpg": b"\xff\xd9" in tail, "gif": o.rstrip(b"\0")[-1:] == b";",
            "pdf": b"%%EOF" in tail, "webp": len(o) >= 8 + int.from_bytes(o[4:8], "little")}.get(ext, True)


def validate(data, final_url, kind):
    """Renvoie l'extension du fichier s'il est acceptable, sinon lève Refus ou Absent."""
    ext = detect_format(data)
    if ext is None:
        if ANTIBOT_PAGE.search(data[:20000]) and b"<html" in data[:5000].lower():
            raise Refused("page de vérification anti-robot")
        page = b"<html" in data[:3000].lower() or b"<!doctype html" in data[:3000].lower()
        raise Absent("page HTML au lieu du fichier" if page else "réponse vide" if not data else "format non reconnu")
    if (kind == "pdf") != (ext == "pdf"):
        raise Absent(f"format inattendu ({ext})")
    fingerprint = hashlib.sha256(data).hexdigest()
    if fingerprint in REPLACEMENTS:
        raise Absent(f"image de remplacement ({REPLACEMENTS[fingerprint]})")
    d = dimensions(data, ext)
    if ext != "pdf" and d and max(d) <= 2:
        raise Absent("image vide (pixel)")
    return ext


# --- Adresses à essayer -----------------------------------------------------

def both_schemes(url):
    rest = re.sub(r"^https?://", "", url)
    return ["https://" + rest, "http://" + rest]


def candidates(url):
    """Liste ordonnée de (voie, adresse), l'adresse d'origine en premier."""
    host, schemeless = host_of(url), re.sub(r"^https?://", "", url)
    listing = [("origine", u) for u in both_schemes(url)]
    if host in REHOSTERS:
        path = schemeless.split("/", 1)[1].lstrip("/")
        bare = re.sub(r"^" + MODES, "", path)
        inner = re.sub(r"^https?://", "", bare)
        other = REHOSTERS[1 - REHOSTERS.index(host)]
        listing.append(("autre ré-hébergeur", f"https://{other}/{path}"))
        if inner.startswith("self/"):
            for h in REHOSTERS:
                listing.append(("ré-hébergeur, taille réelle", f"https://{h}/{inner}"))
        elif not re.match(r"gif/", bare):
            listing.append(("ré-hébergeur, taille réelle", f"https://reho.st/{inner}"))
            listing += [("adresse enveloppée", u) for u in both_schemes(inner)]
    if host == "www.dropbox.com" and "dl=0" in url:
        listing.insert(0, ("téléchargement proposé par le partage", url.replace("dl=0", "dl=1")))
    # Vignettes : la version en taille réelle a une adresse connue. Essayée si la vignette manque.
    if host.endswith("imageshack.us") and re.search(r"\.th\.\w+$", schemeless):
        listing += [("taille réelle de la vignette", u) for u in both_schemes(re.sub(r"\.th(\.\w+)$", r"\1", schemeless))]
    if host.endswith("space-nation.org") and "/images/thumb/" in schemeless:
        listing += [("taille réelle de la vignette", u) for u in both_schemes(re.sub(r"/images/thumb/(.+)/[^/]+$", r"/images/\1", schemeless))]
    seen, output = set(), []
    for v, u in listing:
        if u not in seen:
            seen.add(u)
            output.append((v, u))
    return output


def fetch_by_url(url, kind, errors):
    attempts, dead_hosts = candidates(url), set()
    for route, u in attempts:
        h = host_of(u)
        if h in dead_hosts:
            continue
        try:
            data, final_url = fetch(u, waits=(20,) if "archive" in h else ())
            if REPLACEMENT_NAME.search(urlsplit(final_url).path) and normalize(u) != final_url:
                raise Absent("redirigé vers une image de remplacement")
            ext = validate(data, final_url, kind)
            return {"voie": route, "adresse": u}, data, ext
        except Refused as e:
            errors.append(f"{h} : {e}")
        except Absent as e:
            errors.append(f"{h} : {e}")
            if "introuvable" in str(e):
                dead_hosts.add(h)
        except Transient as e:
            errors.append(f"{h} : {e}")
    return None, None, None


def query_index(errors, **q):
    """Lignes de l'index des archives. None si l'index n'a pas répondu correctement (à reprendre)."""
    q = {"output": "json", "fl": "timestamp,original,statuscode,mimetype,digest", "limit": "3000", **q}
    try:
        data, _ = fetch(f"https://{ARCHIVES}/cdx/search/cdx?" + urlencode(q), waits=ARCHIVE_RETRY_WAITS)
        # Sans résultat, l'index répond « [] ». Un corps vide ou une page HTML est une panne.
        lines = json.loads(data)
        if not isinstance(lines, list):
            raise ValueError
        return lines[1:]
    except ValueError:
        errors.append("archive (index) : indisponible, réponse illisible")
    except (Transient, Refused) as e:
        errors.append(f"archive (index) : {e}")
    except Absent as e:
        errors.append(f"archive (index) : {e}")
        if "exclu" in str(e):
            return []
    return None


def read_capture(ts, original, kind):
    """Fichier d'origine d'une capture (id_), redirections suivies dans les archives."""
    data, final_url = fetch(f"https://{ARCHIVES}/web/{ts}id_/{original}", waits=ARCHIVE_RETRY_WAITS)
    if host_of(final_url) != ARCHIVES:
        raise Absent("redirection hors des archives")
    if REPLACEMENT_NAME.search(urlsplit(final_url).path) and not final_url.endswith(original.rsplit("/", 1)[-1]):
        raise Absent("capture d'une image de remplacement")
    try:
        ext = validate(data, final_url, kind)
    except Refused as e:
        # Page de vérification enregistrée dans l'archive, pas un refus de l'archive elle-même.
        raise Absent(f"capture inutilisable ({e})") from None
    actual_ts = re.search(r"/web/(\d{14})", final_url)
    return data, ext, actual_ts[1] if actual_ts else ts


def distance_to(target):
    return lambda ts: abs((datetime.strptime(ts, "%Y%m%d%H%M%S") - target).total_seconds())


def try_captures(lines, route, kind, target, errors):
    """Captures les plus proches du message d'abord ; redirections 3xx en second choix."""
    distance = distance_to(target)

    def rank(l):
        usable = l[2] in ("200", "-") and "html" not in l[3]
        return (0 if usable else 1 if l[2].startswith("3") else 2, distance(l[0]))

    digests = set()
    for ts, original, code, _, digest in sorted(lines, key=rank):
        if digest in digests or not (code in ("200", "-") or code.startswith("3")):
            continue
        digests.add(digest)
        if len(digests) > MAX_CAPTURES:
            break
        try:
            data, ext, actual_ts = read_capture(ts, original, kind)
            return {"voie": f"archive ({route})", "adresse": original, "capture": actual_ts}, data, ext
        except (Absent, Transient, Refused) as e:
            errors.append(f"archive {ts} : {e}")
    if lines and not digests:
        errors.append(f"archive : {len(lines)} capture(s), toutes en erreur")
    return None


def query_availability(errors, address):
    """Capture annoncée par le service de disponibilité, au format des lignes de l'index : liste d'une ligne ou vide.
    None si le service n'a pas répondu correctement (à reprendre)."""
    try:
        data, _ = fetch("https://archive.org/wayback/available?" + urlencode({"url": address}), waits=ARCHIVE_RETRY_WAITS)
        closest = json.loads(data)["archived_snapshots"].get("closest")
        if not closest:
            return []
        original = re.sub(r"^https?://web\.archive\.org/web/\d+[a-z_]*/", "", closest["url"])
        return [[closest["timestamp"], original, closest["status"], "", closest["timestamp"]]]
    except (ValueError, KeyError, TypeError, AttributeError):
        errors.append("archive (disponibilité) : réponse illisible")
    except (Transient, Refused, Absent) as e:
        # Ce service répond 200 même pour une adresse inconnue : toute autre réponse est une panne.
        errors.append(f"archive (disponibilité) : non tenté jusqu'au bout ({e})")
    return None


def confirm_absence(url, keys, seen, kind, date, errors):
    """Second avis avant de conclure à une absence. Renvoie un fichier si le service connaît une capture que l'index ignore.

    « keys » : adresses sans capture dans l'index ; « seen » : dates des captures déjà lues ou écartées.
    """
    answers = []
    for route, key in keys:
        known = KNOWN_ABSENT.get(comparable(key))
        lines = [] if known else query_availability(errors, normalize(key if "://" in key else "http://" + key))
        answers.append(lines)
        fresh = [l for l in lines or [] if l[0] not in seen]
        if fresh and (found := try_captures(fresh, route, kind, datetime.fromisoformat(date), errors)):
            return found
    if None not in answers:
        errors.append("archive (disponibilité) : " + ("aucune autre capture" if any(answers) or seen else "aucune capture"))
    return None


def comparable(url):
    return unquote(re.sub(r"^https?://(www\.)?", "", url))


def fetch_by_archive(url, kind, date, errors, confirm=False):
    """Wayback Machine, adresse par adresse. Renvoie (moyen, octets, extension) ou None.

    Avec « confirm », le service de disponibilité est consulté aussi avant de conclure à une absence.
    """
    tried, without, seen = set(), [], set()
    for route, u in candidates(url):
        key = re.sub(r"^https?://(www\.)?", "", u)
        if key in tried:
            continue
        tried.add(key)
        # Site dont tout l'index a déjà été relevé et rapproché par fetch_by_domain : rien de plus à demander.
        covered = any(key.startswith(d + "/") and DOMAIN_INDEXES.get(d) is not None for d in ARCHIVED_DOMAINS)
        lines = [] if covered else query_index(errors, url=normalize(key))
        seen.update(l[0] for l in lines or [])
        if lines == []:
            without.append((route, key))
        if lines and (found := try_captures(lines, route, kind, datetime.fromisoformat(date), errors)):
            return found
    if not any(e.startswith("archive") for e in errors):
        errors.append("archive : aucune capture")
    # Toujours au moins une demande : sa réponse, dans « erreur », montre que la vérification a été faite.
    if confirm and not any(e.startswith("archive (index)") for e in errors):
        return confirm_absence(url, without or [(candidates(url)[0][0], min(tried, key=len))], seen, kind, date, errors)
    return None


# Sites dont tout l'index est relevé une fois, puis rapproché par nom de fichier.
ARCHIVED_DOMAINS = ("space-nation.org",)
DOMAIN_INDEXES = {}
KNOWN_ABSENT = {}     # adresses que la collecte du site a déjà vérifiées auprès du service de disponibilité


def load_domain_evidence():
    """Index du site et réponses du service de disponibilité déjà relevés par wiki.py : rien n'est redemandé."""
    raw = ROOT / "sources" / "space-nation" / "raw"
    if not (raw / "index-captures.json").exists():
        return
    header, *lines = json.loads((raw / "index-captures.json").read_text(encoding="utf-8"))
    columns = [header.index(c) for c in ("timestamp", "original", "statuscode", "mimetype", "digest")]
    DOMAIN_INDEXES["space-nation.org"] = [[l[c] for c in columns] for l in lines]
    KNOWN_ABSENT.update({comparable(x["adresse"]): True for x in read_jsonl(raw / "disponibilite.jsonl") if x["reponse"] == "aucune"})


def file_name(url):
    """Nom comparable d'une image : décodé, sans préfixe de vignette MediaWiki (800px-) ni d'archive."""
    name = unquote(re.sub(r"[?#].*", "", url).rstrip("/").rsplit("/", 1)[-1]).lower().replace(" ", "_")
    return re.sub(r"\.th(\.\w+)$", r"\1", re.sub(r"^(?:\d+px-|\d{14}!)", "", name))


def fetch_by_domain(url, kind, date, errors):
    site_domain = next((d for d in ARCHIVED_DOMAINS if d in url), None)
    if not site_domain:
        return None
    if DOMAIN_INDEXES.get(site_domain) is None:
        DOMAIN_INDEXES[site_domain] = query_index(errors, url=site_domain, matchType="domain", limit="20000")
    name = file_name(url)
    matching = {l[1] for l in DOMAIN_INDEXES[site_domain] or [] if file_name(l[1]) == name and "html" not in l[3]}

    if not matching and DOMAIN_INDEXES[site_domain] is not None:
        errors.append("archive (index du domaine) : aucune capture")

    def width(u):
        m = re.search(r"/(\d+)px-[^/]*$", u)
        return int(m[1]) if m else 10 ** 6     # sans préfixe : taille réelle

    for u in sorted(matching, key=width, reverse=True)[:6]:
        lines = [l for l in DOMAIN_INDEXES[site_domain] if l[1] == u]
        if lines and (found := try_captures(lines, "même nom dans l'index du site", kind, datetime.fromisoformat(date), errors)):
            return found
    return None


ARCHIVED_PAGES = {}


def fetch_by_archived_page(url, page, kind, date, errors):
    """Adresse sous laquelle l'image a été conservée avec la page du fil, d'après les captures de cette page."""
    target = datetime.fromisoformat(date)
    if ARCHIVED_PAGES.get(page) is None:
        lines = query_index(errors, url=THREAD_PAGE.format(page))
        if lines is None:
            return None
        distance = distance_to(target)
        ARCHIVED_PAGES[page] = sources = {}
        for l in sorted((l for l in lines if l[2] == "200"), key=lambda l: distance(l[0]))[:3]:
            try:
                data, _ = fetch(f"https://{ARCHIVES}/web/{l[0]}/{l[1]}", waits=ARCHIVE_RETRY_WAITS)
            except (Absent, Transient, Refused) as e:
                errors.append(f"archive (page du fil) : {e}")
                ARCHIVED_PAGES[page] = None
                return None
            for m in re.finditer(rb'(?:src|href)="(?:https?://web\.archive\.org)?/web/(\d{14})(?:[a-z]{2}_)?/(https?[^"]+)"', data):
                original = html.unescape(m[2].decode("utf-8", "replace"))
                if host_of(original) != "forum.hardware.fr":
                    sources.setdefault(file_name(original), {})[original] = m[1].decode()
    for original, ts in list(ARCHIVED_PAGES[page].get(file_name(url), {}).items())[:3]:
        try:
            data, ext, actual_ts = read_capture(ts, original, kind)
            return {"voie": "archive (page du fil archivée)", "adresse": original, "capture": actual_ts}, data, ext
        except (Absent, Transient, Refused) as e:
            errors.append(f"archive {ts} : {e}")
    return None


TEMPORARY = re.compile(r"HTTP (?:429|5\d\d)|connexion impossible|échec réseau|trop lent|incomplet|délai dépassé|illisible|non tenté")


def verdict(e):
    """Statut d'une adresse non obtenue, d'après les réponses consignées dans « erreur ».

    « perdu » exige une réponse correcte de l'index des archives et un échec définitif des autres voies.
    """
    parts = [x.split(" : ", 1) for x in (e.get("erreur") or "").split(" ; ") if " : " in x]
    archives = [(q, m) for q, m in parts if q.startswith("archive")]
    if not archives or any(q in ("archive (index)", "archive (page du fil)") and "exclu" not in m or TEMPORARY.search(m) or "HTTP 403" in m
                           for q, m in archives):
        return "a_reprendre"
    page = [m for q, m in parts if q in ("dans la page du fil, en https", "page du fil")]
    refused = False
    by_host = defaultdict(list)
    if page:
        # Essai dans la page du fil : il prime sur les réponses faites aux scripts.
        by_host["page"] = page
    for q, m in parts:
        if not (q.startswith(("archive", "dans la page", "page du fil")) or q in DEFUNCT or (page and q == "reho.st")):
            by_host[q].append(m)
    for reasons in by_host.values():
        definitive = [m for m in reasons if not TEMPORARY.search(m)]
        if not definitive:
            return "a_reprendre"
        refused |= any("HTTP 401" in m or "HTTP 403" in m or "anti-robot" in m for m in definitive)
    return "bloque" if refused else "perdu"


# --- Inventaire et manifeste ------------------------------------------------

def read_jsonl(path):
    if not path.exists():
        return []
    with open(path, encoding="utf-8") as f:
        return [json.loads(l) for l in f if l.strip()]


def write_jsonl(path, lines):
    tmp = path.with_suffix(".tmp")
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        for x in lines:
            f.write(json.dumps(x, ensure_ascii=False) + "\n")
    os.replace(tmp, path)


def formula(url):
    """Formule contenue dans l'adresse, en clair (LaTeX)."""
    q = urlsplit(url).query
    if "forkosh" in host_of(url):
        return unquote(q)
    # « + » laissé tel quel : l'auteur l'écrit pour l'addition, l'espace étant codé %20.
    p = parse_qs(q.replace("+", "%2B"), keep_blank_values=True)
    return next((p[c][0].strip() for c in ("chl", "eq") if c in p), None)


def load_entries():
    """Une entrée par adresse distincte, enrichie de l'état déjà connu."""
    known = {x["url"]: x for x in read_jsonl(MANIFEST)}
    entries, ranks = {}, Counter()
    for o in read_jsonl(OUTPUT / "medias-inventaire.jsonl"):
        m = o["message"]
        e = entries.get(o["url"])
        if not e:
            ranks[m["id"]] += 1
            e = entries[o["url"]] = {
                "url": o["url"], "hote": o["hote"], "type": o["type"], "statut": None,
                "premier_message": m["id"], "auteur": m["auteur"], "date": m["date"],
                "auteur_arche": False, "messages": [], "_rang": ranks[m["id"]]}
        # Même critère que le rapport 1.1 : dans le corps d'un message de l'auteur de l'arche.
        e["auteur_arche"] |= m["est_auteur_arche"] and o["contexte"] == "corps"
        occ = {"id": m["id"], "contexte": o["contexte"], "origine": o["origine"]}
        if occ not in e["messages"]:
            e["messages"].append(occ)
    for u, e in entries.items():
        if e["type"] == "formule":
            e["formule"] = formula(u)
        if u in known:
            for c in ("statut", "moyen", "fichier", "sha256", "taille", "format", "dimensions", "pages", "tronque", "vignette", "erreur"):
                if c in known[u]:
                    e[c] = known[u][c]
        if e["type"] not in DOWNLOADABLE:
            e["statut"] = "non_telecharge"
        if e["statut"] in ACQUIRED and not (ROOT / e["fichier"]).exists():
            e["statut"] = None
        if e["statut"] in ("perdu", "bloque", "a_reprendre") and e["type"] in DOWNLOADABLE:
            e["statut"] = verdict(e)
        if e["statut"] in ACQUIRED and THUMBNAIL.search(e["moyen"]["adresse"]):
            e["vignette"] = True
        # Une image de remplacement reconnue après coup est retirée.
        if e.get("sha256") in REPLACEMENTS:
            (ROOT / e["fichier"]).unlink(missing_ok=True)
            e["erreur"] = f"{host_of(e['moyen']['adresse'])} : image de remplacement ({REPLACEMENTS[e['sha256']]})"
            for c in ("moyen", "fichier", "sha256", "taille", "format", "dimensions", "tronque"):
                e.pop(c, None)
            e["statut"] = None
    return entries


def save_entries(entries):
    write_jsonl(MANIFEST, [{k: v for k, v in e.items() if not k.startswith("_")} for e in entries.values()])


def store(e, data, ext, means, status, taken):
    n = e["_rang"]
    while (name := f"{e['premier_message']}-{n:02d}") in taken:
        n += 1
    taken.add(name)
    path = MEDIA / f"{name}.{ext}"
    path.write_bytes(data)
    e.update(statut=status, moyen=means, fichier=path.relative_to(ROOT).as_posix(),
             sha256=hashlib.sha256(data).hexdigest(), taille=len(data), format=ext)
    e.pop("erreur", None)
    if ext == "pdf":
        e["pages"] = pdf_pages(data)
    else:
        e["dimensions"] = dimensions(data, ext)
    if THUMBNAIL.search(means["adresse"]):
        e["vignette"] = True
    if not is_complete(data, ext):
        e["tronque"] = True


def spread(listing, n):
    """n adresses réparties entre hébergeurs, les plus fournis d'abord."""
    groups = defaultdict(list)
    for e in listing:
        groups[domain(e["hote"])].append(e)
    queues, chosen = sorted(groups.values(), key=len, reverse=True), []
    while len(chosen) < n and any(queues):
        for g in queues:
            if g and len(chosen) < n:
                chosen.append(g.pop(len(g) // 2))
    return chosen


def record_archive_result(e, found, errors, taken, lock, finish):
    with lock:
        if found:
            means, data, ext = found
            store(e, data, ext, means, "recupere_archive", taken)
        else:
            e["erreur"] = " ; ".join(dict.fromkeys(errors))
            e["statut"] = verdict(e)
        finish(e, found[0]["capture"] if found else e["erreur"][:160])


def is_confirmed(e):
    """Perte déjà vérifiée auprès des deux services des archives."""
    return e["statut"] == "perdu" and "archive (disponibilité) : aucune" in (e.get("erreur") or "")


def run_archive_pass(entries, url_filter, minutes=0, again=False):
    """Reprise des seules archives : adresses à reprendre, et images perdues ou bloquées de l'auteur."""
    pages = {}
    for o in read_jsonl(OUTPUT / "medias-inventaire.jsonl"):
        pages.setdefault((o["url"], o["message"]["id"]), o["message"]["page"])
    todo = [e for e in entries.values() if e["type"] in DOWNLOADABLE
            and (e["statut"] in (None, "a_reprendre") or (e["statut"] in ("perdu", "bloque") and e["auteur_arche"]))
            and url_filter in e["url"] and (again or not is_confirmed(e))]
    todo.sort(key=lambda e: ("space-nation.org" in e["url"], not e["auteur_arche"]))
    SERIAL.set()
    load_domain_evidence()
    start = time.monotonic()
    taken = {Path(e["fichier"]).stem for e in entries.values() if e["statut"] in ACQUIRED}
    lock, done = threading.Lock(), Counter()
    print(f"{len(todo)} adresse(s) à chercher dans les archives", flush=True)

    def finish(e, text):
        done["n"] += 1
        print(f"{done['n']}/{len(todo)} {e['statut']:17} {e['premier_message']} {e['url'][:110]}  {text}", flush=True)
        if done["n"] % 10 == 0:
            save_entries(entries)

    for e in todo:
        if minutes and time.monotonic() - start > minutes * 60:
            print(f"Durée atteinte : {len(todo) - done['n']} adresse(s) non traitées, à relancer", flush=True)
            break
        # Les réponses des autres voies restent acquises ; celles des archives sont refaites.
        others = [x for x in (e.get("erreur") or "").split(" ; ") if x and not x.startswith("archive")]
        fresh = []
        page = pages[(e["url"], e["premier_message"])]
        found = (fetch_by_domain(e["url"], e["type"], e["date"], fresh) or fetch_by_archive(e["url"], e["type"], e["date"], fresh, confirm=True)
                  or (fetch_by_archived_page(e["url"], page, e["type"], e["date"], fresh) if e["auteur_arche"] and e["type"] == "image" else None))
        record_archive_result(e, found, others + fresh, taken, lock, finish)
        if queue_for(ARCHIVES).dead:
            print("ARRÊT : archives indisponibles, à relancer plus tard", flush=True)
            break
    save_entries(entries)


def download(entries, sample_size, retry, url_filter):
    MEDIA.mkdir(parents=True, exist_ok=True)
    todo = [e for e in entries.values() if e["type"] in DOWNLOADABLE
            and (e["statut"] in (None, "a_reprendre") or (retry and e["statut"] not in ACQUIRED)) and url_filter in e["url"]]
    if sample_size:
        todo = spread(todo, sample_size)
    taken = {Path(e["fichier"]).stem for e in entries.values() if e["statut"] in ACQUIRED}
    lock, pending, done = threading.Lock(), [], Counter()

    def finish(e, text):
        """À appeler avec le verrou : seul endroit où le manifeste est écrit."""
        done["n"] += 1
        print(f"{done['n']}/{len(todo)} {e['statut']:17} {e['premier_message']} {e['url'][:110]}  {text}", flush=True)
        if done["n"] % 10 == 0:
            save_entries(entries)

    def archives(e, errors):
        previous = [x for x in (e.get("erreur") or "").split(" ; ") if x.startswith(("dans la page du fil", "page du fil"))]
        record_archive_result(e, fetch_by_archive(e["url"], e["type"], e["date"], errors), previous + errors, taken, lock, finish)

    def direct(e):
        errors = []
        means, data, ext = fetch_by_url(e["url"], e["type"], errors)
        if data:
            with lock:
                store(e, data, ext, means, "recupere", taken)
                finish(e, means["voie"])
        else:
            pending.append(archive_pool.submit(archives, e, errors))

    # Les ré-hébergeurs passent en dernier : ils ont leur propre passe, par navigateur.
    todo.sort(key=lambda e: (host_of(e["url"]) in REHOSTERS, not e["auteur_arche"]))
    print(f"{len(todo)} adresse(s) à traiter", flush=True)
    with ThreadPoolExecutor(CONCURRENT_ARCHIVES) as archive_pool, ThreadPoolExecutor(12) as pool:
        for x in [pool.submit(direct, e) for e in todo]:
            x.result()
        for x in pending:
            x.result()
    save_entries(entries)


# --- Passe par navigateur -----------------------------------------------------

BROWSER_PAUSE = 2.0
WAITS_429 = (10, 20, 40, 60)


class Browser:
    """Dialogue avec naviguer.mjs. Un hébergeur qui refuse n'est plus sollicité."""

    def __init__(self):
        self.p = subprocess.Popen(["node", str(Path(__file__).with_name("naviguer.mjs"))], stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, text=True, encoding="utf-8")
        self.last, self.refusals, self.absences, self.stopped = {}, Counter(), Counter(), {}

    def close(self):
        self.p.stdin.close()
        self.p.wait(60)

    def _read(self, url):
        h = host_of(url)
        time.sleep(max(0, self.last.get(h, 0) + BROWSER_PAUSE - time.monotonic()))
        self.p.stdin.write(normalize(url) + "\n")
        self.p.stdin.flush()
        line = self.p.stdout.readline()
        self.last[h] = time.monotonic()
        if not line:
            raise RuntimeError("navigateur fermé")
        return json.loads(line)

    def fetch(self, url, kind):
        """Renvoie (octets, extension), ou lève Refus ou Absent."""
        h = host_of(url)
        if h in self.stopped:
            raise Refused(self.stopped[h])
        r = self._read(url)
        for wait in WAITS_429:
            if r.get("statut") != 429:
                break
            time.sleep(wait)
            r = self._read(url)
        data = base64.b64decode(r.get("b64") or "")
        verification = ANTIBOT_PAGE.search(data[:20000]) and detect_format(data) is None
        if r.get("statut") in (401, 403, 429) or verification:
            self.refusals[h] += 1
            reason = "vérification interactive" if verification else f"HTTP {r['statut']}"
            if verification or r["statut"] == 429 or self.refusals[h] >= 3:
                self.stopped[h] = f"{reason} dans un navigateur, hébergeur non sollicité davantage"
            raise Refused(f"{reason} dans un navigateur")
        self.refusals[h] = 0
        try:
            if r.get("erreur") or r["statut"] != 200:
                raise Absent(r.get("erreur") or f"HTTP {r['statut']}")
            ext = validate(data, r["finale"], kind)
        except Absent as e:
            self.absences[h] += 1
            if self.absences[h] >= 10:
                self.stopped[h] = f"{e} (dix absences de suite dans un navigateur, hébergeur tenu pour disparu)"
            raise
        self.absences[h] = 0
        return data, ext


def run_browser_pass(entries):
    todo = [e for e in entries.values() if e["statut"] in ("bloque", "a_reprendre", None) and e["type"] in DOWNLOADABLE
            and host_of(e["url"]) in REHOSTERS]
    todo.sort(key=lambda e: not e["auteur_arche"])
    taken = {Path(e["fichier"]).stem for e in entries.values() if e["statut"] in ACQUIRED}
    print(f"{len(todo)} adresse(s) à reprendre avec un navigateur", flush=True)
    nav, summary = Browser(), Counter()
    try:
        for e in todo:
            attempts = [(v, u) for v, u in candidates(e["url"]) if host_of(u) in REHOSTERS and u.startswith("https:")]
            # La taille réelle d'abord : une vignette ne suffit pas pour lire un schéma.
            attempts.sort(key=lambda x: "taille réelle" not in x[0])
            errors = []
            for route, u in attempts:
                try:
                    data, ext = nav.fetch(u, e["type"])
                    store(e, data, ext, {"voie": f"navigateur ({route})", "adresse": u}, "recupere", taken)
                    break
                except Refused as x:
                    errors.append(f"{host_of(u)} : {x}")
                except Absent as x:
                    errors.append(f"{host_of(u)} : {x}")
            if e["statut"] not in ACQUIRED:
                e["erreur"] = " ; ".join(dict.fromkeys([e.get("erreur") or ""] + errors)).strip(" ;")
                e["statut"] = verdict(e)
            summary[e["statut"] or "non traité"] += 1
            print(f"{sum(summary.values())}/{len(todo)} {e['statut']} {e['url'][:100]}  {errors[-1] if errors else ''}", flush=True)
            save_entries(entries)
    finally:
        nav.close()
    print("navigateur :", dict(summary), "; arrêts :", nav.stopped, flush=True)


# --- Passe par les pages du fil ----------------------------------------------

PAGE_PAUSE = 4.0


def image_key(url):
    return re.sub(r"^https?://", "", normalize(url))


def run_page_pass(entries, host="reho.st"):
    """L'hébergeur ne sert ses images que dans une page du forum : on lit ces pages, à rythme lent."""
    displayed, linked = defaultdict(dict), defaultdict(dict)
    remaining = {u for u, e in entries.items() if host_of(u) == host and e["type"] in DOWNLOADABLE and e["statut"] not in ACQUIRED}
    for o in read_jsonl(OUTPUT / "medias-inventaire.jsonl"):
        if o["url"] in remaining:
            (displayed if o["origine"] == "image" else linked)[o["message"]["page"]][o["url"]] = 1
    pages = sorted({*displayed, *linked})
    taken = {Path(e["fichier"]).stem for e in entries.values() if e["statut"] in ACQUIRED}
    print(f"{len(remaining)} adresse(s) sur {len(pages)} page(s) du fil", flush=True)
    p = subprocess.Popen(["node", str(Path(__file__).with_name("images-des-pages.mjs"))], stdin=subprocess.PIPE,
                         stdout=subprocess.PIPE, text=True, encoding="utf-8")
    obtained = 0

    def keep(u, img, route):
        e = entries[u]
        try:
            if img.get("erreur") or img.get("statut", 200) != 200:
                raise Absent(img.get("erreur") or f"HTTP {img['statut']}")
            data = base64.b64decode(img["b64"])
            store(e, data, validate(data, img.get("finale") or img["url"], e["type"]), {"voie": route, "adresse": img["url"]}, "recupere", taken)
            return 1
        except (Absent, Refused) as x:
            e["statut"] = "a_reprendre"  # reste à chercher dans les archives
            e["erreur"] = f"page du fil : {x}"
            return 0

    try:
        for n, page in enumerate(pages, 1):
            links = [u for u in linked[page] if entries[u]["statut"] not in ACQUIRED and u not in displayed[page]]
            p.stdin.write(json.dumps({"page": THREAD_PAGE.format(page), "hote": host, "liens": links}) + "\n")
            p.stdin.flush()
            r = json.loads(p.stdout.readline() or '{"erreur": "navigateur fermé"}')
            if r.get("erreur") or r["statut"] != 200 or not r["messages"]:
                print(f"ARRÊT page {page} : {r.get('erreur') or r['statut']} « {r.get('titre')} »", flush=True)
                break
            received = {image_key(i["url"]): i for i in r["images"]}
            before = obtained
            for u in displayed[page]:
                if entries[u]["statut"] in ACQUIRED:
                    continue
                if image_key(u) in received:
                    obtained += keep(u, received[image_key(u)], "page du fil")
                else:
                    entries[u].update(statut="a_reprendre", erreur="page du fil : image non demandée par le navigateur")
            for c in r["clics"]:
                if c.get("images"):
                    obtained += keep(c["url"], max(c["images"], key=lambda i: len(i["b64"])), "page du fil, lien suivi")
                else:
                    entries[c["url"]].update(statut="a_reprendre", erreur=f"lien suivi depuis la page du fil : {c.get('erreur') or 'aucune image, ' + str(c.get('type'))}")
            save_entries(entries)
            print(f"page {page} ({n}/{len(pages)}) : {obtained - before} image(s), {obtained} au total", flush=True)
            time.sleep(PAGE_PAUSE)
    finally:
        p.stdin.close()
        p.wait(60)
        save_entries(entries)


def equivalent_urls(url):
    """Adresses à essayer sur reho.st, en https : même chemin, taille réelle d'abord."""
    path = re.sub(r"^https?://[^/]+/", "", url)
    bare = re.sub(r"^" + MODES, "", path)
    inner = re.sub(r"^https?://(?=self/)", "", bare)
    forms = [bare, inner]
    if inner.startswith("self/pic/"):
        forms.append(inner.replace("self/pic/", "self/", 1))
    forms.append(path)
    return ["https://reho.st/" + normalize(f) for f in dict.fromkeys(forms)]


def cache_urls(url):
    """Adresse d'origine complète demandée au cache de reho.st ; taille réelle avant la vignette imageshack."""
    forms = [re.sub(r"\.th(\.\w+)$", r"\1", url), url] if "imageshack.us" in url else [url]
    return ["https://reho.st/" + normalize(f) for f in dict.fromkeys(forms)]


def run_equivalent_pass(entries, sample_size, url_filter, cache=False):
    """Charge une adresse reho.st à la place de l'image morte, dans la page du fil qui la contient.

    Par défaut : équivalents des adresses des deux ré-hébergeurs. Avec cache : images d'autres
    hébergeurs, que des lecteurs ont pu afficher à travers reho.st.
    """
    urls_for, route = (cache_urls, "cache reho.st") if cache else (equivalent_urls, "équivalent reho.st")
    pages, dead_by_page = {}, defaultdict(list)
    for origin in ("image", "lien"):
        for o in read_jsonl(OUTPUT / "medias-inventaire.jsonl"):
            if o["origine"] == origin:
                pages.setdefault(o["url"], o["message"]["page"])
    todo = [e for u, e in entries.items() if (host_of(u) in REHOSTERS) != cache and e["statut"] not in ACQUIRED and url_filter in u
            and (e["type"] == "image" if cache else e["type"] in DOWNLOADABLE)]

    def form(e):
        if cache:
            return host_group(e["hote"])
        return "reho.st" if e["hote"] == "reho.st" else "self" if "self/" in e["url"] else "adresse enveloppée"

    if sample_size and cache:
        own = sorted((e for e in todo if e["auteur_arche"] and "imageshack" in e["hote"]), key=lambda e: e["date"])
        todo = [own[i * len(own) // sample_size] for i in range(min(sample_size, len(own)))]
    elif sample_size:
        n = sample_size - sample_size // 3
        own = [e for e in todo if form(e) == "self" and e["auteur_arche"]]
        others = [e for e in todo if form(e) == "adresse enveloppée"]
        todo = own[::max(1, len(own) // n)][:n] + others[::max(1, len(others) // (sample_size - n))][:sample_size - n]
    taken = {Path(e["fichier"]).stem for e in entries.values() if e["statut"] in ACQUIRED}
    acquired_by_url = {e["moyen"]["adresse"]: e for e in entries.values() if e["statut"] in ACQUIRED and host_of(e["moyen"]["adresse"]) == "reho.st"}
    for e in todo:
        # Déjà reçue par une autre adresse : le navigateur ne la redemanderait pas.
        twin = next((acquired_by_url[u] for u in urls_for(e["url"]) if u in acquired_by_url), None)
        if twin:
            store(e, (ROOT / twin["fichier"]).read_bytes(), twin["format"],
                   {"voie": route, "adresse": twin["moyen"]["adresse"]}, "recupere", taken)
        else:
            dead_by_page[pages[e["url"]]].append(e)
    save_entries(entries)
    print(f"{len(todo)} adresse(s) sur {len(dead_by_page)} page(s) du fil", flush=True)
    if not dead_by_page:
        return
    p = subprocess.Popen(["node", str(Path(__file__).with_name("images-des-pages.mjs"))], stdin=subprocess.PIPE,
                         stdout=subprocess.PIPE, text=True, encoding="utf-8")
    summary, refusals, done = Counter(), 0, 0
    try:
        for page in sorted(dead_by_page, key=lambda n: (not any(e["auteur_arche"] for e in dead_by_page[n]), n)):
            dead_images = [{"morte": e["url"], "essais": urls_for(e["url"])} for e in dead_by_page[page]]
            p.stdin.write(json.dumps({"page": THREAD_PAGE.format(page), "hote": "reho.st", "mortes": dead_images}) + "\n")
            p.stdin.flush()
            r = json.loads(p.stdout.readline() or '{"erreur": "navigateur fermé"}')
            if r.get("erreur") or r["statut"] != 200 or not r["messages"]:
                print(f"ARRÊT page {page} : {r.get('erreur') or r['statut']} « {r.get('titre')} »", flush=True)
                break
            for x in r["reparations"]:
                e, done = entries[x["morte"]], done + 1
                reasons = [x["erreur"]] if x.get("erreur") else []
                for i in x["recues"]:
                    try:
                        if i.get("erreur") or i.get("statut") != 200:
                            raise Absent(i.get("erreur") or f"HTTP {i.get('statut')}")
                        data = base64.b64decode(i["b64"])
                        store(e, data, validate(data, i["finale"], e["type"]), {"voie": route, "adresse": i["url"]}, "recupere", taken)
                        break
                    except (Absent, Refused) as z:
                        reasons.append(f"{urlsplit(i['url']).path[:24]}… {z}")
                refused = any("HTTP 403" in m or "HTTP 429" in m for m in reasons)
                refusals = refusals + 1 if refused else 0
                ok = e["statut"] in ACQUIRED
                if not ok:
                    e["erreur"] = " ; ".join(dict.fromkeys([e.get("erreur") or ""] + [f"dans la page du fil, en https : {m}" for m in reasons])).strip(" ;")
                    e["statut"] = verdict(e)
                summary[f"{form(e)} {'obtenue' if ok else 'manquante'}"] += 1
                print(f"{done}/{len(todo)} page {page} {'obtenue' if ok else 'manquante'} {e['url'][:110]}  {(e['moyen']['adresse'][:60], e.get('dimensions')) if ok else reasons}", flush=True)
            save_entries(entries)
            if refusals >= 5:
                print("ARRÊT : reho.st refuse systématiquement", flush=True)
                break
            time.sleep(PAGE_PAUSE)
    finally:
        p.stdin.close()
        p.wait(60)
        save_entries(entries)
    print("équivalents :", dict(summary), flush=True)


# --- Vidéos -----------------------------------------------------------------

def video_identity(url):
    h, u = host_of(url), urlsplit(url)
    if h.endswith("youtu.be"):
        return "YouTube", u.path.strip("/").split("/")[0]
    if h.endswith("youtube.com"):
        q = parse_qs(u.query)
        m = re.match(r"/(?:v|embed|shorts|live)/([\w-]{11})", u.path)
        return "YouTube", q["v"][0][:11] if "v" in q else m[1] if m else None
    if h.endswith("dailymotion.com"):
        m = re.match(r"/(?:video|swf)/([a-z0-9]+)", u.path)
        return "Dailymotion", m[1] if m else None
    if h.endswith("vimeo.com"):
        m = re.search(r"/(\d+)", u.path)
        return "Vimeo", m[1] if m else None
    return ("Google Video", None) if "video.google" in h else ("fichier", None)


def collect_videos(entries):
    path = OUTPUT / "videos.jsonl"
    known = {x["url"]: x for x in read_jsonl(path)}
    output, cache = [], {}
    for e in entries.values():
        if e["type"] != "video":
            continue
        platform, ident = video_identity(e["url"])
        v = known.get(e["url"])
        if not v or v["etat"] == "à reprendre":
            v = {"url": e["url"], "plateforme": platform, "video": ident, "titre": None, "chaine": None, "chaine_url": None}
            base = {"YouTube": ("https://www.youtube.com/oembed", "https://www.youtube.com/watch?v="),
                    "Dailymotion": ("https://www.dailymotion.com/services/oembed", "https://www.dailymotion.com/video/"),
                    "Vimeo": ("https://vimeo.com/api/oembed.json", "https://vimeo.com/")}.get(platform)
            if platform == "fichier":
                v["etat"] = "fichier vidéo direct, non téléchargé"
            elif not base:
                v["etat"] = "plateforme fermée"
            else:
                # Sans identifiant de vidéo (liste, chaîne), l'adresse complète est soumise telle quelle.
                target = base[1] + ident if ident else e["url"]
                if target not in cache:
                    try:
                        data, _ = fetch(base[0] + "?" + urlencode({"format": "json", "url": target}), waits=(15, 45))
                        d = json.loads(data)
                        cache[target] = {"titre": d.get("title"), "chaine": d.get("author_name"), "chaine_url": d.get("author_url"), "etat": "disponible"}
                    except Refused:
                        # Code 401 ou 403 : propre à la vidéo, pas un refus des scripts.
                        queue_for(host_of(base[0])).refusals = 0
                        cache[target] = {"etat": "privée ou intégration interdite"}
                    except Absent as x:
                        cache[target] = {"etat": f"introuvable ({x})"}
                    except (Transient, ValueError):
                        cache[target] = {"etat": "à reprendre"}
                v.update(cache[target])
        v.update(messages=e["messages"], auteur=e["auteur"], date=e["date"], auteur_arche=e["auteur_arche"])
        output.append(v)
    write_jsonl(path, output)


# --- Rapport ----------------------------------------------------------------

def markdown_table(headings, lines):
    clean = lambda c: re.sub(r"\s+", " ", str(c)).replace("|", "\\|")
    return "\n".join(["| " + " | ".join(headings) + " |", "|" + "---|" * len(headings)]
                     + ["| " + " | ".join(clean(c) for c in l) + " |" for l in lines]) if lines else "Aucun."


def host_group(h):
    h = h.removeprefix("www.")
    if h.endswith("imageshack.us"):
        return "imageshack.us (tous serveurs)"
    return "imgur.com" if h == "i.imgur.com" else h


def table_by_host(entries, threshold):
    groups = defaultdict(Counter)
    for e in entries:
        nav = e["statut"] == "recupere" and e["moyen"]["voie"].startswith(("navigateur", "page du fil", "équivalent", "cache"))
        groups[host_group(e["hote"])]["navigateur" if nav else e["statut"] or "non traité"] += 1
    cols = ["recupere", "navigateur", "recupere_archive", "perdu", "bloque", "a_reprendre"]
    line = lambda name, c: (name, sum(c.values()), *(c[k] for k in cols))
    large = sorted(((h, c) for h, c in groups.items() if sum(c.values()) >= threshold), key=lambda x: (-sum(x[1].values()), x[0]))
    small = [c for c in groups.values() if sum(c.values()) < threshold]
    lines = [line(*g) for g in large]
    if small:
        lines.append(line(f"autres ({len(small)} hébergeurs)", sum(small, Counter())))
    lines.append(line("**Total**", sum(groups.values(), Counter())))
    return markdown_table(["Hébergeur", "Total", "Récupéré par script", "Récupéré par navigateur", "Récupéré via archive", "Perdu", "Bloqué", "À reprendre"], lines)


def sentence_before(message, url):
    """Texte qui précède l'image (ou le lien) dans le message."""
    text, pos = message["texte"], -1
    for n, i in enumerate(message["images"], 1):
        if i["url"] == url and i["contexte"] == "corps":
            pos = text.find(f"[image {n}]")
            break
    if pos < 0:
        link = next((l for l in message["liens"] if l["url"] == url and l["contexte"] == "corps"), None)
        if link and link["texte"]:
            pos = re.sub(r"\s+", " ", text).find(link["texte"])
            text = re.sub(r"\s+", " ", text)
    if pos < 0:
        return "(position non retrouvée)"
    before = re.sub(r"\s+", " ", re.sub(r"\[(?:image|citation) \d+\]", " ", text[:pos])).strip()
    if not before:
        return "(début du message)"
    sentence = re.split(r"(?<=[.!?…])\s+(?=[A-ZÀ-Ý«\"\-])", before)[-1]
    if len(sentence) < 25:
        sentence = before[-160:]
    return sentence if len(sentence) <= 220 else "… " + sentence[-220:]


def format_mb(n):
    return f"{n / 1e6:.1f} Mo".replace(".", ",")


def report(entries):
    everything = list(entries.values())
    downloadable = [e for e in everything if e["type"] in DOWNLOADABLE]
    author = [e for e in downloadable if e["auteur_arche"]]
    acquired = [e for e in downloadable if e["statut"] in ACQUIRED]
    messages = {m["id"]: m for m in read_jsonl(OUTPUT / "messages.jsonl")}
    videos = read_jsonl(OUTPUT / "videos.jsonl")

    def listing(status, types):
        l = []
        for e in author:
            if e["statut"] == status and e["type"] in types:
                ident = next(o["id"] for o in e["messages"] if o["contexte"] == "corps" and messages[o["id"]]["est_auteur_arche"])
                l.append((f"[{ident}]({THREAD_PAGE.format(messages[ident]['page'])}#{ident})", messages[ident]["date"][:10], e["url"], sentence_before(messages[ident], e["url"])))
        return markdown_table(["Message", "Date", "Adresse", "Ce qui précède"], sorted(l, key=lambda x: (x[1], x[0])))

    matching = defaultdict(list)
    for e in acquired:
        matching[e["sha256"]].append(e)
    duplicates = sorted((g for g in matching.values() if len(g) > 1), key=len, reverse=True)
    types = [(t, *(sum(e["type"] == t and e["statut"] in s for e in p) for p in (downloadable, author) for s in ((*ACQUIRED, "perdu", "bloque", "a_reprendre", None), ACQUIRED)))
             for t in DOWNLOADABLE]
    decision = [(e["type"], e["premier_message"], e["date"][:10], e["auteur"], e["url"]) for e in everything if e["type"] in ("partage", "archive")]
    blocked = Counter(host_group(e["hote"]) for e in downloadable if e["statut"] == "bloque")
    r = f"""# Rapport 1.2 — médias du fil

Produit par `outils/collecte/medias.py`. Ne pas modifier à la main.

Une ligne compte une adresse distincte. « Auteur » : adresse présente dans le corps d'au moins un message de l'auteur de l'arche. Le détail par adresse est dans `medias-manifeste.jsonl`.

## Résultat

- Adresses à télécharger : {len(downloadable)} ; fichiers obtenus : {len(acquired)}, soit {len(matching)} contenus différents
- Taille totale sur disque : {format_mb(sum(e['taille'] for e in acquired))}
- PDF récupérés : {sum(e['type'] == 'pdf' for e in acquired)} sur {sum(e['type'] == 'pdf' for e in downloadable)}
- Non obtenues : {sum(e['statut'] == 'perdu' for e in downloadable)} perdues, {sum(e['statut'] == 'bloque' for e in downloadable)} bloquées, {sum(e['statut'] in ('a_reprendre', None) for e in downloadable)} à reprendre
- Fichiers sans marque de fin, peut-être tronqués : {sum(bool(e.get('tronque')) for e in acquired)}

{markdown_table(['Type', 'Adresses', 'Obtenues', 'Adresses (auteur)', 'Obtenues (auteur)'], types)}

## Par hébergeur

{table_by_host(downloadable, 3)}

## Par hébergeur, médias de l'auteur de l'arche

{table_by_host(author, 2)}

## Hébergeurs qui refusent les scripts

« Bloqué » : au moins une des adresses possibles du fichier est chez un hébergeur qui refuse les scripts, et aucune autre voie n'a abouti. Le fichier n'est pas forcément encore en ligne. 

{markdown_table(["Hébergeur de l'adresse d'origine", 'Adresses bloquées'], blocked.most_common())}

## Images de l'auteur perdues

{listing('perdu', ('image', 'formule'))}

## Images de l'auteur à reprendre

« À reprendre » : une des réponses n'était pas concluante (archives du web indisponibles, serveur muet). Relancer `medias.py --archives`.

{listing('a_reprendre', ('image', 'formule'))}

## Images de l'auteur bloquées

{listing('bloque', ('image', 'formule'))}

## PDF de l'auteur perdus, à reprendre ou bloqués

{listing('perdu', ('pdf',))}

{listing('a_reprendre', ('pdf',))}

{listing('bloque', ('pdf',))}

## Formules en clair

{markdown_table(['Message', 'Date', 'Statut', 'Formule (LaTeX)'], [(e['premier_message'], e['date'][:10], e['statut'], '`' + (e['formule'] or '?') + '`') for e in downloadable if e['type'] == 'formule'])}

## Partages en ligne et archives, à décider

{markdown_table(['Type', 'Message', 'Date', 'Auteur', 'Adresse'], decision)}

## Vidéos

{len(videos)} adresses, {len({(v['plateforme'], v['video'] or v['url']) for v in videos})} vidéos distinctes (`videos.jsonl`).

{markdown_table(['Plateforme', 'État', 'Adresses'], [(*k, n) for k, n in Counter((v['plateforme'], v['etat']) for v in videos).most_common()])}

## Plus gros fichiers

{markdown_table(['Fichier', 'Taille', 'Adresse'], [(e['fichier'].rsplit('/', 1)[-1], format_mb(e['taille']), e['url']) for e in sorted(acquired, key=lambda e: -e['taille'])[:15]])}

## Fichiers identiques obtenus par des adresses différentes

Contrôle des images de remplacement : une même image pour des adresses sans rapport est suspecte.

{markdown_table(['Dimensions', 'Taille', 'Adresses'], [(g[0].get('dimensions'), g[0]['taille'], ' — '.join(e['url'] for e in g[:6]) + (f' … ({len(g)})' if len(g) > 6 else '')) for g in duplicates])}
"""
    (OUTPUT / "rapport-1.2.md").write_text(r, encoding="utf-8", newline="\n")


def main():
    a = argparse.ArgumentParser(description="Récupération des médias du fil")
    a.add_argument("--essai", type=int, default=0, metavar="N")
    a.add_argument("--reessayer", action="store_true")
    a.add_argument("--navigateur", action="store_true")
    a.add_argument("--pages", action="store_true")
    a.add_argument("--equivalents", type=int, nargs="?", const=0, metavar="N")
    a.add_argument("--cache", type=int, nargs="?", const=0, metavar="N")
    a.add_argument("--archives", action="store_true")
    a.add_argument("--duree", type=float, default=0, metavar="MINUTES", help="avec --archives : arrêt après ce temps")
    a.add_argument("--adresse", default="", metavar="TEXTE", help="seulement les adresses contenant ce texte")
    a.add_argument("--rapport", action="store_true")
    a = a.parse_args()
    entries = load_entries()
    if a.navigateur:
        run_browser_pass(entries)
    elif a.archives:
        run_archive_pass(entries, a.adresse, a.duree, a.reessayer)
    elif a.cache is not None:
        run_equivalent_pass(entries, a.cache, a.adresse, cache=True)
    elif a.equivalents is not None:
        run_equivalent_pass(entries, a.equivalents, a.adresse)
    elif a.pages:
        run_page_pass(entries)
    elif not a.rapport:
        download(entries, a.essai, a.reessayer, a.adresse)
        if not a.essai and not a.adresse:
            collect_videos(entries)
    report(entries)
    print(Counter(e["statut"] for e in entries.values()))


if __name__ == "__main__":
    main()
