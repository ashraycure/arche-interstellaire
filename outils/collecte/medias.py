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
  python -I -X utf8 outils/collecte/medias.py --archives    reprend les seules recherches dans les archives du web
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

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / "sources" / "hfr"
MEDIAS = SORTIE / "medias"
MANIFESTE = SORTIE / "medias-manifeste.jsonl"

CLIENT = "Mozilla/5.0 (compatible; archive-medias/1.0)"
PAUSE = 1.2                 # secondes entre deux requêtes vers le même hébergeur
DELAI = 20                  # attente maximale d'une réponse
ARCHIVES = "web.archive.org"
ARCHIVES_SIMULTANEES = 3    # une seule après un premier 429
PAUSE_ARCHIVES = 0.4
REPRISE_ARCHIVES = (15,)
DUREE_MAX = 240             # durée maximale d'un téléchargement
PLAFOND = 50 * 1024 * 1024
CAPTURES_MAX = 5
A_TELECHARGER = ("image", "pdf", "formule")
ACQUIS = ("recupere", "recupere_archive")
PAGE_FIL = "https://forum.hardware.fr/hfr/Discussions/Sciences/interstellaire-arrieres-enfants-sujet_55411_{}.htm"
REHEBERGEURS = ("reho.st", "hfr-rehost.net")
DISPARUS = ("hfr-rehost.net",)  # domaine repris par un autre site : seules les archives comptent
MODES = r"(?:fullsize|view|preview|thumb|medium)/"

# Images servies à la place d'un fichier disparu : SHA-256 -> explication.
REMPLACEMENTS = {
    "9b5936f4006146e4e1e9025b474c02863c0b5614132ad40db4b925a10e8bfbb9": "imgur, « image supprimée »",
}
VIGNETTE = re.compile(r"/(?:medium|thumb|preview)/|\.th\.\w+$")
NOM_REMPLACEMENT = re.compile(r"(removed|not[-_]?found|placeholder|no[-_]?image|missing|deleted|error|404)[^/]*$", re.I)
PAGE_ANTIROBOT = re.compile(rb"<title>[^<]*(?:just a moment|captcha|robot|attention required)|cf-chl|anubis_challenge", re.I)


class Refus(Exception):
    """L'hébergeur refuse les scripts : ne pas insister."""


class Absent(Exception):
    """Réponse claire : pas de fichier valide à cette adresse."""


class Passager(Exception):
    """Panne peut-être temporaire : à reprendre."""


# --- Réseau -----------------------------------------------------------------

def hote_de(url):
    try:
        return (urlsplit(url).hostname or "").lower()
    except ValueError:
        return ""


def domaine(hote):
    """Clé de courtoisie : tous les serveurs d'un même service partagent la même file."""
    p = hote.split(".")
    return ".".join(p[-3:] if len(p) > 2 and len(p[-2]) <= 3 and len(p[-1]) == 2 else p[-2:])


class File:
    def __init__(self):
        self.verrou, self.dernier, self.refus, self.mort, self.pannes = threading.RLock(), 0.0, 0, None, 0


FILES, VERROU_FILES = {}, threading.Lock()


def file_de(hote):
    with VERROU_FILES:
        return FILES.setdefault(domaine(hote), File())


def attendre(hote):
    """Réserve le prochain créneau de l'hébergeur, puis attend jusque-là."""
    f = file_de(hote)
    with VERROU_FILES:
        pause = PAUSE_ARCHIVES if hote == ARCHIVES and not SERIE.is_set() else PAUSE
        f.dernier = creneau = max(time.monotonic(), f.dernier + pause)
    time.sleep(max(0, creneau - time.monotonic()))


SERIE = threading.Event()   # levé au premier 429 des archives : retour à une requête à la fois
PLACES_ARCHIVES = threading.BoundedSemaphore(ARCHIVES_SIMULTANEES)


@contextmanager
def tour(f, hote):
    """Une requête à la fois par hébergeur ; quelques-unes pour les archives du web."""
    if hote != ARCHIVES:
        with f.verrou:
            yield
    else:
        with PLACES_ARCHIVES, (f.verrou if SERIE.is_set() else nullcontext()):
            yield


def verifier_cible(url):
    """Refuse le forum, les protocoles inattendus et les adresses du réseau local."""
    u = urlsplit(url)
    hote = (u.hostname or "").lower()
    if u.scheme not in ("http", "https") or not hote:
        raise Absent(f"protocole non géré : {u.scheme}")
    if hote == "hardware.fr" or hote.endswith(".hardware.fr"):
        raise Absent("adresse du forum : aucune requête")
    try:
        infos = socket.getaddrinfo(hote, None)
    except (socket.gaierror, UnicodeError):
        raise Absent("nom d'hôte introuvable") from None
    if not all(ipaddress.ip_address(i[4][0].split("%")[0]).is_global for i in infos):
        raise Absent("adresse non publique")


class Redirection(urllib.request.HTTPRedirectHandler):
    max_redirections = 6

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        verifier_cible(newurl)
        # Sans verrou sur le nouvel hôte (risque d'interblocage), mais en respectant la pause.
        attendre(hote_de(newurl))
        return super().redirect_request(req, fp, code, msg, headers, newurl)


OUVREUR = urllib.request.build_opener(Redirection)


def normaliser(url):
    return quote(url.split("#")[0].strip(), safe="%/:=&?~+!$,;'@()*[]")


def requete(url, delai=DELAI):
    """Une requête. Renvoie (octets, adresse finale) ou lève Refus, Absent, Passager."""
    url = normaliser(url)
    verifier_cible(url)
    attendre(hote_de(url))
    debut = time.monotonic()
    req = urllib.request.Request(url, headers={"User-Agent": CLIENT, "Accept": "*/*", "Accept-Encoding": "identity"})
    try:
        with OUVREUR.open(req, timeout=delai) as r:
            annonce = r.headers.get("Content-Length")
            if annonce and annonce.isdigit() and int(annonce) > PLAFOND:
                raise Absent(f"fichier de {int(annonce)} octets, au-delà du plafond")
            morceaux, total = [], 0
            while bloc := r.read(65536):
                morceaux.append(bloc)
                total += len(bloc)
                if total > PLAFOND:
                    raise Absent("fichier au-delà du plafond")
                if time.monotonic() - debut > DUREE_MAX:
                    raise Passager("téléchargement trop lent")
            if annonce and annonce.isdigit() and total < int(annonce):
                raise Passager("téléchargement incomplet")
            return b"".join(morceaux), r.geturl()
    except urllib.error.HTTPError as e:
        try:
            corps = e.read(4096)
        except Exception:
            corps = b""
        if e.code == 429 or e.code == 503:
            if PAGE_ANTIROBOT.search(corps):
                raise Refus(f"HTTP {e.code}, vérification anti-robot") from None
            p = Passager(f"HTTP {e.code}")
            attente = e.headers.get("Retry-After") or ""
            p.attente = min(int(attente), 300) if attente.isdigit() else None
            raise p from None
        if e.code in (401, 403):
            if b"AccessControl" in corps:
                raise Absent("site exclu des archives") from None
            if b"<Code>AccessDenied" in corps or b"<Code>NoSuch" in corps:
                raise Absent(f"HTTP {e.code} (stockage : objet absent ou privé)") from None
            raise Refus(f"HTTP {e.code}") from None
        if e.code >= 500:
            raise Passager(f"HTTP {e.code}") from None
        raise Absent(f"HTTP {e.code}") from None
    except (Absent, Passager):
        raise
    except urllib.error.URLError as e:
        r = e.reason
        if isinstance(r, (Absent, Passager)):
            raise r from None
        if "CERTIFICATE" in str(r) or "SSL" in str(r):
            raise Absent("certificat ou chiffrement invalide") from None
        raise Passager(f"connexion impossible ({type(r).__name__ if isinstance(r, Exception) else 'erreur'})") from None
    except Exception as e:
        raise Passager(f"échec réseau ({type(e).__name__})") from None


def obtenir(url, attentes=(), delai=DELAI):
    """Requête sérialisée par hébergeur, avec reprise après une attente croissante."""
    f = file_de(hote_de(url))
    with tour(f, hote_de(url)):
        if f.mort:
            raise Refus(f.mort) if f.refus >= 3 else Passager(f.mort)
        for n in range(len(attentes) + 1):
            try:
                r = requete(url, delai)
                f.refus = f.pannes = 0
                return r
            except Refus as e:
                f.refus += 1
                if f.refus >= 3:
                    f.mort = f"{e} (refus répété, hébergeur non sollicité davantage)"
                raise
            except Absent:
                f.refus = f.pannes = 0
                raise
            except Passager as e:
                if hote_de(url) == ARCHIVES and ("429" in str(e) or "ConnectionRefused" in str(e)):
                    # Les archives signalent un excès de requêtes par un 429 ou en refusant la connexion.
                    SERIE.set()
                    e.attente = getattr(e, "attente", None) or 60
                if n < len(attentes):
                    time.sleep(getattr(e, "attente", None) or attentes[n])
                    continue
                f.pannes += 1
                if f.pannes >= 6 and "archive.org" not in hote_de(url):
                    f.mort = f"{e} (pannes répétées, hébergeur non sollicité davantage)"
                raise


# --- Lecture des octets -----------------------------------------------------

def identifier(o):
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
    tete = o[:4096].lstrip(b"\xef\xbb\xbf \t\r\n")
    if re.match(rb"(<\?xml[^>]*>\s*)?(<!--.*?-->\s*)*(<!DOCTYPE svg[^\[>]*(\[.*?\]\s*)?>\s*)?(<!--.*?-->\s*)*<svg[\s>]", tete, re.S):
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
            balise = re.search(rb"<svg\b[^>]*>", o, re.S)[0]
            l, h = (re.search(rb'\s' + a + rb'\s*=\s*["\']([\d.]+)', balise) for a in (b"width", b"height"))
            return [round(float(l[1])), round(float(h[1]))]
    except (struct.error, IndexError, TypeError, ValueError):
        pass
    return None


def pages_pdf(o):
    """Nombre de pages si l'arbre des pages est lisible sans décompression, sinon None."""
    n = [int(x) for bloc in re.findall(rb"<<(?:(?!<<|>>).|<<(?:(?!<<|>>).)*>>)*?/Type\s*/Pages\b(?:(?!endobj).)*?endobj", o, re.S)
         for x in re.findall(rb"/Count\s+(\d+)", bloc)]
    if n:
        return max(n)
    m = re.search(rb"/Linearized[^>]*?/N\s+(\d+)", o[:2048])
    return int(m[1]) if m else None


def complet(o, ext):
    fin = o[-2048:]
    return {"png": b"IEND" in fin, "jpg": b"\xff\xd9" in fin, "gif": o.rstrip(b"\0")[-1:] == b";",
            "pdf": b"%%EOF" in fin, "webp": len(o) >= 8 + int.from_bytes(o[4:8], "little")}.get(ext, True)


def valider(octets, finale, genre):
    """Renvoie l'extension du fichier s'il est acceptable, sinon lève Refus ou Absent."""
    ext = identifier(octets)
    if ext is None:
        if PAGE_ANTIROBOT.search(octets[:20000]) and b"<html" in octets[:5000].lower():
            raise Refus("page de vérification anti-robot")
        page = b"<html" in octets[:3000].lower() or b"<!doctype html" in octets[:3000].lower()
        raise Absent("page HTML au lieu du fichier" if page else "réponse vide" if not octets else "format non reconnu")
    if (genre == "pdf") != (ext == "pdf"):
        raise Absent(f"format inattendu ({ext})")
    empreinte = hashlib.sha256(octets).hexdigest()
    if empreinte in REMPLACEMENTS:
        raise Absent(f"image de remplacement ({REMPLACEMENTS[empreinte]})")
    d = dimensions(octets, ext)
    if ext != "pdf" and d and max(d) <= 2:
        raise Absent("image vide (pixel)")
    return ext


# --- Adresses à essayer -----------------------------------------------------

def les_deux(url):
    reste = re.sub(r"^https?://", "", url)
    return ["https://" + reste, "http://" + reste]


def candidats(url):
    """Liste ordonnée de (voie, adresse), l'adresse d'origine en premier."""
    hote, sans = hote_de(url), re.sub(r"^https?://", "", url)
    liste = [("origine", u) for u in les_deux(url)]
    if hote in REHEBERGEURS:
        chemin = sans.split("/", 1)[1].lstrip("/")
        nu = re.sub(r"^" + MODES, "", chemin)
        interne = re.sub(r"^https?://", "", nu)
        autre = REHEBERGEURS[1 - REHEBERGEURS.index(hote)]
        liste.append(("autre ré-hébergeur", f"https://{autre}/{chemin}"))
        if interne.startswith("self/"):
            for h in REHEBERGEURS:
                liste.append(("ré-hébergeur, taille réelle", f"https://{h}/{interne}"))
        elif not re.match(r"gif/", nu):
            liste.append(("ré-hébergeur, taille réelle", f"https://reho.st/{interne}"))
            liste += [("adresse enveloppée", u) for u in les_deux(interne)]
    if hote == "www.dropbox.com" and "dl=0" in url:
        liste.insert(0, ("téléchargement proposé par le partage", url.replace("dl=0", "dl=1")))
    # Vignettes : la version en taille réelle a une adresse connue. Essayée si la vignette manque.
    if hote.endswith("imageshack.us") and re.search(r"\.th\.\w+$", sans):
        liste += [("taille réelle de la vignette", u) for u in les_deux(re.sub(r"\.th(\.\w+)$", r"\1", sans))]
    if hote.endswith("space-nation.org") and "/images/thumb/" in sans:
        liste += [("taille réelle de la vignette", u) for u in les_deux(re.sub(r"/images/thumb/(.+)/[^/]+$", r"/images/\1", sans))]
    vus, sortie = set(), []
    for v, u in liste:
        if u not in vus:
            vus.add(u)
            sortie.append((v, u))
    return sortie


def par_adresse(url, genre, erreurs):
    essais, morts = candidats(url), set()
    for voie, u in essais:
        h = hote_de(u)
        if h in morts:
            continue
        try:
            octets, finale = obtenir(u, attentes=(20,) if "archive" in h else ())
            if NOM_REMPLACEMENT.search(urlsplit(finale).path) and normaliser(u) != finale:
                raise Absent("redirigé vers une image de remplacement")
            ext = valider(octets, finale, genre)
            return {"voie": voie, "adresse": u}, octets, ext
        except Refus as e:
            erreurs.append(f"{h} : {e}")
        except Absent as e:
            erreurs.append(f"{h} : {e}")
            if "introuvable" in str(e):
                morts.add(h)
        except Passager as e:
            erreurs.append(f"{h} : {e}")
    return None, None, None


def interroger_index(erreurs, **q):
    """Lignes de l'index des archives. None si l'index n'a pas répondu correctement (à reprendre)."""
    q = {"output": "json", "fl": "timestamp,original,statuscode,mimetype,digest", "limit": "3000", **q}
    try:
        octets, _ = obtenir(f"https://{ARCHIVES}/cdx/search/cdx?" + urlencode(q), attentes=REPRISE_ARCHIVES,
                            delai=120 if "matchType" in q else DELAI)
        # Sans résultat, l'index répond « [] ». Un corps vide ou une page HTML est une panne.
        lignes = json.loads(octets)
        if not isinstance(lignes, list):
            raise ValueError
        return lignes[1:]
    except ValueError:
        erreurs.append("archive (index) : indisponible, réponse illisible")
    except (Passager, Refus) as e:
        erreurs.append(f"archive (index) : {e}")
    except Absent as e:
        erreurs.append(f"archive (index) : {e}")
        if "exclu" in str(e):
            return []
    return None


def lire_capture(ts, original, genre):
    """Fichier d'origine d'une capture (id_), redirections suivies dans les archives."""
    octets, finale = obtenir(f"https://{ARCHIVES}/web/{ts}id_/{original}", attentes=REPRISE_ARCHIVES)
    if hote_de(finale) != ARCHIVES:
        raise Absent("redirection hors des archives")
    if NOM_REMPLACEMENT.search(urlsplit(finale).path) and not finale.endswith(original.rsplit("/", 1)[-1]):
        raise Absent("capture d'une image de remplacement")
    try:
        ext = valider(octets, finale, genre)
    except Refus as e:
        # Page de vérification enregistrée dans l'archive, pas un refus de l'archive elle-même.
        raise Absent(f"capture inutilisable ({e})") from None
    reel = re.search(r"/web/(\d{14})", finale)
    return octets, ext, reel[1] if reel else ts


def ecart_a(cible):
    return lambda ts: abs((datetime.strptime(ts, "%Y%m%d%H%M%S") - cible).total_seconds())


def essayer_captures(lignes, voie, genre, cible, erreurs):
    """Captures les plus proches du message d'abord ; redirections 3xx en second choix."""
    ecart = ecart_a(cible)

    def rang(l):
        bon = l[2] in ("200", "-") and "html" not in l[3]
        return (0 if bon else 1 if l[2].startswith("3") else 2, ecart(l[0]))

    digests = set()
    for ts, original, code, _, digest in sorted(lignes, key=rang):
        if digest in digests or not (code in ("200", "-") or code.startswith("3")):
            continue
        digests.add(digest)
        if len(digests) > CAPTURES_MAX:
            break
        try:
            octets, ext, reel = lire_capture(ts, original, genre)
            return {"voie": f"archive ({voie})", "adresse": original, "capture": reel}, octets, ext
        except (Absent, Passager, Refus) as e:
            erreurs.append(f"archive {ts} : {e}")
    if lignes and not digests:
        erreurs.append(f"archive : {len(lignes)} capture(s), toutes en erreur")
    return None


def par_archive(url, genre, date, erreurs):
    """Wayback Machine, adresse par adresse. Renvoie (moyen, octets, extension) ou None."""
    faites = set()
    for voie, u in candidats(url):
        cle = re.sub(r"^https?://(www\.)?", "", u)
        if cle in faites:
            continue
        faites.add(cle)
        lignes = interroger_index(erreurs, url=normaliser(cle))
        if lignes and (trouve := essayer_captures(lignes, voie, genre, datetime.fromisoformat(date), erreurs)):
            return trouve
    if not any(e.startswith("archive") for e in erreurs):
        erreurs.append("archive : aucune capture")
    return None


# Sites dont tout l'index est relevé une fois, puis rapproché par nom de fichier.
DOMAINES_ARCHIVES = ("space-nation.org",)
INDEX_DOMAINES = {}


def nom_fichier(url):
    """Nom comparable d'une image : décodé, sans préfixe de vignette MediaWiki (800px-) ni d'archive."""
    nom = unquote(re.sub(r"[?#].*", "", url).rstrip("/").rsplit("/", 1)[-1]).lower().replace(" ", "_")
    return re.sub(r"\.th(\.\w+)$", r"\1", re.sub(r"^(?:\d+px-|\d{14}!)", "", nom))


def par_domaine(url, genre, date, erreurs):
    domaine_site = next((d for d in DOMAINES_ARCHIVES if d in url), None)
    if not domaine_site:
        return None
    if INDEX_DOMAINES.get(domaine_site) is None:
        INDEX_DOMAINES[domaine_site] = interroger_index(erreurs, url=domaine_site, matchType="domain", collapse="urlkey", limit="20000")
    nom = nom_fichier(url)
    memes = {l[1] for l in INDEX_DOMAINES[domaine_site] or [] if nom_fichier(l[1]) == nom and "html" not in l[3]}

    def largeur(u):
        m = re.search(r"/(\d+)px-[^/]*$", u)
        return int(m[1]) if m else 10 ** 6     # sans préfixe : taille réelle

    for u in sorted(memes, key=largeur, reverse=True)[:6]:
        lignes = interroger_index(erreurs, url=u)
        if lignes and (trouve := essayer_captures(lignes, "même nom dans l'index du site", genre, datetime.fromisoformat(date), erreurs)):
            return trouve
    return None


PAGES_ARCHIVEES = {}


def par_page_archivee(url, page, genre, date, erreurs):
    """Adresse sous laquelle l'image a été conservée avec la page du fil, d'après les captures de cette page."""
    cible = datetime.fromisoformat(date)
    if PAGES_ARCHIVEES.get(page) is None:
        lignes = interroger_index(erreurs, url=PAGE_FIL.format(page))
        if lignes is None:
            return None
        ecart = ecart_a(cible)
        PAGES_ARCHIVEES[page] = sources = {}
        for l in sorted((l for l in lignes if l[2] == "200"), key=lambda l: ecart(l[0]))[:3]:
            try:
                octets, _ = obtenir(f"https://{ARCHIVES}/web/{l[0]}/{l[1]}", attentes=REPRISE_ARCHIVES)
            except (Absent, Passager, Refus) as e:
                erreurs.append(f"archive (page du fil) : {e}")
                PAGES_ARCHIVEES[page] = None
                return None
            for m in re.finditer(rb'(?:src|href)="(?:https?://web\.archive\.org)?/web/(\d{14})(?:[a-z]{2}_)?/(https?[^"]+)"', octets):
                original = html.unescape(m[2].decode("utf-8", "replace"))
                if hote_de(original) != "forum.hardware.fr":
                    sources.setdefault(nom_fichier(original), {})[original] = m[1].decode()
    for original, ts in list(PAGES_ARCHIVEES[page].get(nom_fichier(url), {}).items())[:3]:
        try:
            octets, ext, reel = lire_capture(ts, original, genre)
            return {"voie": "archive (page du fil archivée)", "adresse": original, "capture": reel}, octets, ext
        except (Absent, Passager, Refus) as e:
            erreurs.append(f"archive {ts} : {e}")
    return None


PROVISOIRE = re.compile(r"HTTP (?:429|5\d\d)|connexion impossible|échec réseau|trop lent|incomplet|délai dépassé|illisible|non tenté")


def verdict(e):
    """Statut d'une adresse non obtenue, d'après les réponses consignées dans « erreur ».

    « perdu » exige une réponse correcte de l'index des archives et un échec définitif des autres voies.
    """
    parties = [x.split(" : ", 1) for x in (e.get("erreur") or "").split(" ; ") if " : " in x]
    archives = [(q, m) for q, m in parties if q.startswith("archive")]
    if not archives or any(q in ("archive (index)", "archive (page du fil)") and "exclu" not in m or PROVISOIRE.search(m) or "HTTP 403" in m
                           for q, m in archives):
        return "a_reprendre"
    page = [m for q, m in parties if q in ("dans la page du fil, en https", "page du fil")]
    refuse = False
    par_hote = defaultdict(list)
    if page:
        # Essai dans la page du fil : il prime sur les réponses faites aux scripts.
        par_hote["page"] = page
    for q, m in parties:
        if not (q.startswith(("archive", "dans la page", "page du fil")) or q in DISPARUS or (page and q == "reho.st")):
            par_hote[q].append(m)
    for motifs in par_hote.values():
        definitifs = [m for m in motifs if not PROVISOIRE.search(m)]
        if not definitifs:
            return "a_reprendre"
        refuse |= any("HTTP 401" in m or "HTTP 403" in m or "anti-robot" in m for m in definitifs)
    return "bloque" if refuse else "perdu"


# --- Inventaire et manifeste ------------------------------------------------

def lire_jsonl(chemin):
    if not chemin.exists():
        return []
    with open(chemin, encoding="utf-8") as f:
        return [json.loads(l) for l in f if l.strip()]


def ecrire_jsonl(chemin, lignes):
    tmp = chemin.with_suffix(".tmp")
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        for x in lignes:
            f.write(json.dumps(x, ensure_ascii=False) + "\n")
    os.replace(tmp, chemin)


def formule(url):
    """Formule contenue dans l'adresse, en clair (LaTeX)."""
    q = urlsplit(url).query
    if "forkosh" in hote_de(url):
        return unquote(q)
    # « + » laissé tel quel : l'auteur l'écrit pour l'addition, l'espace étant codé %20.
    p = parse_qs(q.replace("+", "%2B"), keep_blank_values=True)
    return next((p[c][0].strip() for c in ("chl", "eq") if c in p), None)


def charger():
    """Une entrée par adresse distincte, enrichie de l'état déjà connu."""
    connus = {x["url"]: x for x in lire_jsonl(MANIFESTE)}
    entrees, rangs = {}, Counter()
    for o in lire_jsonl(SORTIE / "medias-inventaire.jsonl"):
        m = o["message"]
        e = entrees.get(o["url"])
        if not e:
            rangs[m["id"]] += 1
            e = entrees[o["url"]] = {
                "url": o["url"], "hote": o["hote"], "type": o["type"], "statut": None,
                "premier_message": m["id"], "auteur": m["auteur"], "date": m["date"],
                "auteur_arche": False, "messages": [], "_rang": rangs[m["id"]]}
        # Même critère que le rapport 1.1 : dans le corps d'un message de l'auteur de l'arche.
        e["auteur_arche"] |= m["est_auteur_arche"] and o["contexte"] == "corps"
        occ = {"id": m["id"], "contexte": o["contexte"], "origine": o["origine"]}
        if occ not in e["messages"]:
            e["messages"].append(occ)
    for u, e in entrees.items():
        if e["type"] == "formule":
            e["formule"] = formule(u)
        if u in connus:
            for c in ("statut", "moyen", "fichier", "sha256", "taille", "format", "dimensions", "pages", "tronque", "vignette", "erreur"):
                if c in connus[u]:
                    e[c] = connus[u][c]
        if e["type"] not in A_TELECHARGER:
            e["statut"] = "non_telecharge"
        if e["statut"] in ACQUIS and not (RACINE / e["fichier"]).exists():
            e["statut"] = None
        if e["statut"] in ("perdu", "bloque", "a_reprendre") and e["type"] in A_TELECHARGER:
            e["statut"] = verdict(e)
        if e["statut"] in ACQUIS and VIGNETTE.search(e["moyen"]["adresse"]):
            e["vignette"] = True
        # Une image de remplacement reconnue après coup est retirée.
        if e.get("sha256") in REMPLACEMENTS:
            (RACINE / e["fichier"]).unlink(missing_ok=True)
            for c in ("moyen", "fichier", "sha256", "taille", "format", "dimensions", "tronque"):
                e.pop(c, None)
            e["statut"] = None
    return entrees


def sauver(entrees):
    ecrire_jsonl(MANIFESTE, [{k: v for k, v in e.items() if not k.startswith("_")} for e in entrees.values()])


def ranger(e, octets, ext, moyen, statut, pris):
    n = e["_rang"]
    while (nom := f"{e['premier_message']}-{n:02d}") in pris:
        n += 1
    pris.add(nom)
    chemin = MEDIAS / f"{nom}.{ext}"
    chemin.write_bytes(octets)
    e.update(statut=statut, moyen=moyen, fichier=chemin.relative_to(RACINE).as_posix(),
             sha256=hashlib.sha256(octets).hexdigest(), taille=len(octets), format=ext)
    e.pop("erreur", None)
    if ext == "pdf":
        e["pages"] = pages_pdf(octets)
    else:
        e["dimensions"] = dimensions(octets, ext)
    if VIGNETTE.search(moyen["adresse"]):
        e["vignette"] = True
    if not complet(octets, ext):
        e["tronque"] = True


def repartir(liste, n):
    """n adresses réparties entre hébergeurs, les plus fournis d'abord."""
    groupes = defaultdict(list)
    for e in liste:
        groupes[domaine(e["hote"])].append(e)
    files, choix = sorted(groupes.values(), key=len, reverse=True), []
    while len(choix) < n and any(files):
        for g in files:
            if g and len(choix) < n:
                choix.append(g.pop(len(g) // 2))
    return choix


def noter_archives(e, trouve, erreurs, pris, verrou, finir):
    with verrou:
        if trouve:
            moyen, octets, ext = trouve
            ranger(e, octets, ext, moyen, "recupere_archive", pris)
        else:
            e["erreur"] = " ; ".join(dict.fromkeys(erreurs))
            e["statut"] = verdict(e)
        finir(e, trouve[0]["capture"] if trouve else e["erreur"][:160])


def passe_archives(entrees, filtre):
    """Reprise des seules archives : adresses à reprendre, et images perdues ou bloquées de l'auteur."""
    pages = {}
    for o in lire_jsonl(SORTIE / "medias-inventaire.jsonl"):
        pages.setdefault((o["url"], o["message"]["id"]), o["message"]["page"])
    todo = [e for e in entrees.values() if e["type"] in A_TELECHARGER
            and (e["statut"] in (None, "a_reprendre") or (e["statut"] in ("perdu", "bloque") and e["auteur_arche"])) and filtre in e["url"]]
    todo.sort(key=lambda e: not e["auteur_arche"])
    pris = {Path(e["fichier"]).stem for e in entrees.values() if e["statut"] in ACQUIS}
    verrou, faits, pannes = threading.Lock(), Counter(), 0
    print(f"{len(todo)} adresse(s) à chercher dans les archives", flush=True)

    def finir(e, texte):
        faits["n"] += 1
        print(f"{faits['n']}/{len(todo)} {e['statut']:17} {e['premier_message']} {e['url'][:110]}  {texte}", flush=True)
        if faits["n"] % 10 == 0:
            sauver(entrees)

    for e in todo:
        # Les réponses des autres voies restent acquises ; celles des archives sont refaites.
        autres = [x for x in (e.get("erreur") or "").split(" ; ") if x and not x.startswith("archive")]
        neuves = []
        page = pages[(e["url"], e["premier_message"])]
        trouve = (par_domaine(e["url"], e["type"], e["date"], neuves) or par_archive(e["url"], e["type"], e["date"], neuves)
                  or (par_page_archivee(e["url"], page, e["type"], e["date"], neuves) if e["auteur_arche"] and e["type"] == "image" else None))
        noter_archives(e, trouve, autres + neuves, pris, verrou, finir)
        pannes = pannes + 1 if not trouve and any(x.startswith("archive (index)") for x in neuves) else 0
        if pannes >= 8:
            print("ARRÊT : archives indisponibles, à relancer plus tard", flush=True)
            break
    sauver(entrees)


def telecharger(entrees, essai, reessayer, filtre):
    MEDIAS.mkdir(parents=True, exist_ok=True)
    todo = [e for e in entrees.values() if e["type"] in A_TELECHARGER
            and (e["statut"] in (None, "a_reprendre") or (reessayer and e["statut"] not in ACQUIS)) and filtre in e["url"]]
    if essai:
        todo = repartir(todo, essai)
    pris = {Path(e["fichier"]).stem for e in entrees.values() if e["statut"] in ACQUIS}
    verrou, attente, faits = threading.Lock(), [], Counter()

    def finir(e, texte):
        """À appeler avec le verrou : seul endroit où le manifeste est écrit."""
        faits["n"] += 1
        print(f"{faits['n']}/{len(todo)} {e['statut']:17} {e['premier_message']} {e['url'][:110]}  {texte}", flush=True)
        if faits["n"] % 10 == 0:
            sauver(entrees)

    def archives(e, erreurs):
        anciennes = [x for x in (e.get("erreur") or "").split(" ; ") if x.startswith(("dans la page du fil", "page du fil"))]
        noter_archives(e, par_archive(e["url"], e["type"], e["date"], erreurs), anciennes + erreurs, pris, verrou, finir)

    def direct(e):
        erreurs = []
        moyen, octets, ext = par_adresse(e["url"], e["type"], erreurs)
        if octets:
            with verrou:
                ranger(e, octets, ext, moyen, "recupere", pris)
                finir(e, moyen["voie"])
        else:
            attente.append(pool_archives.submit(archives, e, erreurs))

    # Les ré-hébergeurs passent en dernier : ils ont leur propre passe, par navigateur.
    todo.sort(key=lambda e: (hote_de(e["url"]) in REHEBERGEURS, not e["auteur_arche"]))
    print(f"{len(todo)} adresse(s) à traiter", flush=True)
    with ThreadPoolExecutor(ARCHIVES_SIMULTANEES) as pool_archives, ThreadPoolExecutor(12) as pool:
        for x in [pool.submit(direct, e) for e in todo]:
            x.result()
        for x in attente:
            x.result()
    sauver(entrees)


# --- Passe par navigateur -----------------------------------------------------

PAUSE_NAVIGATEUR = 2.0
ATTENTES_429 = (10, 20, 40, 60)


class Navigateur:
    """Dialogue avec naviguer.mjs. Un hébergeur qui refuse n'est plus sollicité."""

    def __init__(self):
        self.p = subprocess.Popen(["node", str(Path(__file__).with_name("naviguer.mjs"))], stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE, text=True, encoding="utf-8")
        self.dernier, self.refus, self.absents, self.arret = {}, Counter(), Counter(), {}

    def fermer(self):
        self.p.stdin.close()
        self.p.wait(60)

    def _lire(self, url):
        h = hote_de(url)
        time.sleep(max(0, self.dernier.get(h, 0) + PAUSE_NAVIGATEUR - time.monotonic()))
        self.p.stdin.write(normaliser(url) + "\n")
        self.p.stdin.flush()
        ligne = self.p.stdout.readline()
        self.dernier[h] = time.monotonic()
        if not ligne:
            raise RuntimeError("navigateur fermé")
        return json.loads(ligne)

    def obtenir(self, url, genre):
        """Renvoie (octets, extension), ou lève Refus ou Absent."""
        h = hote_de(url)
        if h in self.arret:
            raise Refus(self.arret[h])
        r = self._lire(url)
        for attente in ATTENTES_429:
            if r.get("statut") != 429:
                break
            time.sleep(attente)
            r = self._lire(url)
        octets = base64.b64decode(r.get("b64") or "")
        verification = PAGE_ANTIROBOT.search(octets[:20000]) and identifier(octets) is None
        if r.get("statut") in (401, 403, 429) or verification:
            self.refus[h] += 1
            motif = "vérification interactive" if verification else f"HTTP {r['statut']}"
            if verification or r["statut"] == 429 or self.refus[h] >= 3:
                self.arret[h] = f"{motif} dans un navigateur, hébergeur non sollicité davantage"
            raise Refus(f"{motif} dans un navigateur")
        self.refus[h] = 0
        try:
            if r.get("erreur") or r["statut"] != 200:
                raise Absent(r.get("erreur") or f"HTTP {r['statut']}")
            ext = valider(octets, r["finale"], genre)
        except Absent as e:
            self.absents[h] += 1
            if self.absents[h] >= 10:
                self.arret[h] = f"{e} (dix absences de suite dans un navigateur, hébergeur tenu pour disparu)"
            raise
        self.absents[h] = 0
        return octets, ext


def passe_navigateur(entrees):
    todo = [e for e in entrees.values() if e["statut"] in ("bloque", "a_reprendre", None) and e["type"] in A_TELECHARGER
            and hote_de(e["url"]) in REHEBERGEURS]
    todo.sort(key=lambda e: not e["auteur_arche"])
    pris = {Path(e["fichier"]).stem for e in entrees.values() if e["statut"] in ACQUIS}
    print(f"{len(todo)} adresse(s) à reprendre avec un navigateur", flush=True)
    nav, bilan = Navigateur(), Counter()
    try:
        for e in todo:
            essais = [(v, u) for v, u in candidats(e["url"]) if hote_de(u) in REHEBERGEURS and u.startswith("https:")]
            # La taille réelle d'abord : une vignette ne suffit pas pour lire un schéma.
            essais.sort(key=lambda x: "taille réelle" not in x[0])
            erreurs = []
            for voie, u in essais:
                try:
                    octets, ext = nav.obtenir(u, e["type"])
                    ranger(e, octets, ext, {"voie": f"navigateur ({voie})", "adresse": u}, "recupere", pris)
                    break
                except Refus as x:
                    erreurs.append(f"{hote_de(u)} : {x}")
                except Absent as x:
                    erreurs.append(f"{hote_de(u)} : {x}")
            if e["statut"] not in ACQUIS:
                e["erreur"] = " ; ".join(dict.fromkeys([e.get("erreur") or ""] + erreurs)).strip(" ;")
                e["statut"] = verdict(e)
            bilan[e["statut"] or "non traité"] += 1
            print(f"{sum(bilan.values())}/{len(todo)} {e['statut']} {e['url'][:100]}  {erreurs[-1] if erreurs else ''}", flush=True)
            sauver(entrees)
    finally:
        nav.fermer()
    print("navigateur :", dict(bilan), "; arrêts :", nav.arret, flush=True)


# --- Passe par les pages du fil ----------------------------------------------

PAUSE_PAGES = 4.0


def cle_image(url):
    return re.sub(r"^https?://", "", normaliser(url))


def passe_pages(entrees, hote="reho.st"):
    """L'hébergeur ne sert ses images que dans une page du forum : on lit ces pages, à rythme lent."""
    affichees, liees = defaultdict(dict), defaultdict(dict)
    restantes = {u for u, e in entrees.items() if hote_de(u) == hote and e["type"] in A_TELECHARGER and e["statut"] not in ACQUIS}
    for o in lire_jsonl(SORTIE / "medias-inventaire.jsonl"):
        if o["url"] in restantes:
            (affichees if o["origine"] == "image" else liees)[o["message"]["page"]][o["url"]] = 1
    pages = sorted({*affichees, *liees})
    pris = {Path(e["fichier"]).stem for e in entrees.values() if e["statut"] in ACQUIS}
    print(f"{len(restantes)} adresse(s) sur {len(pages)} page(s) du fil", flush=True)
    p = subprocess.Popen(["node", str(Path(__file__).with_name("images-des-pages.mjs"))], stdin=subprocess.PIPE,
                         stdout=subprocess.PIPE, text=True, encoding="utf-8")
    obtenues = 0

    def garder(u, img, voie):
        e = entrees[u]
        try:
            if img.get("erreur") or img.get("statut", 200) != 200:
                raise Absent(img.get("erreur") or f"HTTP {img['statut']}")
            octets = base64.b64decode(img["b64"])
            ranger(e, octets, valider(octets, img.get("finale") or img["url"], e["type"]), {"voie": voie, "adresse": img["url"]}, "recupere", pris)
            return 1
        except (Absent, Refus) as x:
            e["statut"] = "a_reprendre"  # reste à chercher dans les archives
            e["erreur"] = f"page du fil : {x}"
            return 0

    try:
        for n, page in enumerate(pages, 1):
            liens = [u for u in liees[page] if entrees[u]["statut"] not in ACQUIS and u not in affichees[page]]
            p.stdin.write(json.dumps({"page": PAGE_FIL.format(page), "hote": hote, "liens": liens}) + "\n")
            p.stdin.flush()
            r = json.loads(p.stdout.readline() or '{"erreur": "navigateur fermé"}')
            if r.get("erreur") or r["statut"] != 200 or not r["messages"]:
                print(f"ARRÊT page {page} : {r.get('erreur') or r['statut']} « {r.get('titre')} »", flush=True)
                break
            recues = {cle_image(i["url"]): i for i in r["images"]}
            avant = obtenues
            for u in affichees[page]:
                if entrees[u]["statut"] in ACQUIS:
                    continue
                if cle_image(u) in recues:
                    obtenues += garder(u, recues[cle_image(u)], "page du fil")
                else:
                    entrees[u].update(statut="a_reprendre", erreur="page du fil : image non demandée par le navigateur")
            for c in r["clics"]:
                if c.get("images"):
                    obtenues += garder(c["url"], max(c["images"], key=lambda i: len(i["b64"])), "page du fil, lien suivi")
                else:
                    entrees[c["url"]].update(statut="a_reprendre", erreur=f"lien suivi depuis la page du fil : {c.get('erreur') or 'aucune image, ' + str(c.get('type'))}")
            sauver(entrees)
            print(f"page {page} ({n}/{len(pages)}) : {obtenues - avant} image(s), {obtenues} au total", flush=True)
            time.sleep(PAUSE_PAGES)
    finally:
        p.stdin.close()
        p.wait(60)
        sauver(entrees)


def equivalents(url):
    """Adresses à essayer sur reho.st, en https : même chemin, taille réelle d'abord."""
    chemin = re.sub(r"^https?://[^/]+/", "", url)
    nu = re.sub(r"^" + MODES, "", chemin)
    interne = re.sub(r"^https?://(?=self/)", "", nu)
    formes = [nu, interne]
    if interne.startswith("self/pic/"):
        formes.append(interne.replace("self/pic/", "self/", 1))
    formes.append(chemin)
    return ["https://reho.st/" + normaliser(f) for f in dict.fromkeys(formes)]


def dans_le_cache(url):
    """Adresse d'origine complète demandée au cache de reho.st ; taille réelle avant la vignette imageshack."""
    formes = [re.sub(r"\.th(\.\w+)$", r"\1", url), url] if "imageshack.us" in url else [url]
    return ["https://reho.st/" + normaliser(f) for f in dict.fromkeys(formes)]


def passe_equivalents(entrees, essai, filtre, cache=False):
    """Charge une adresse reho.st à la place de l'image morte, dans la page du fil qui la contient.

    Par défaut : équivalents des adresses des deux ré-hébergeurs. Avec cache : images d'autres
    hébergeurs, que des lecteurs ont pu afficher à travers reho.st.
    """
    adresses, voie = (dans_le_cache, "cache reho.st") if cache else (equivalents, "équivalent reho.st")
    pages, mots = {}, defaultdict(list)
    for origine in ("image", "lien"):
        for o in lire_jsonl(SORTIE / "medias-inventaire.jsonl"):
            if o["origine"] == origine:
                pages.setdefault(o["url"], o["message"]["page"])
    todo = [e for u, e in entrees.items() if (hote_de(u) in REHEBERGEURS) != cache and e["statut"] not in ACQUIS and filtre in u
            and (e["type"] == "image" if cache else e["type"] in A_TELECHARGER)]

    def forme(e):
        if cache:
            return groupe_hote(e["hote"])
        return "reho.st" if e["hote"] == "reho.st" else "self" if "self/" in e["url"] else "adresse enveloppée"

    if essai and cache:
        siens = sorted((e for e in todo if e["auteur_arche"] and "imageshack" in e["hote"]), key=lambda e: e["date"])
        todo = [siens[i * len(siens) // essai] for i in range(min(essai, len(siens)))]
    elif essai:
        n = essai - essai // 3
        siens = [e for e in todo if forme(e) == "self" and e["auteur_arche"]]
        autres = [e for e in todo if forme(e) == "adresse enveloppée"]
        todo = siens[::max(1, len(siens) // n)][:n] + autres[::max(1, len(autres) // (essai - n))][:essai - n]
    pris = {Path(e["fichier"]).stem for e in entrees.values() if e["statut"] in ACQUIS}
    acquises = {e["moyen"]["adresse"]: e for e in entrees.values() if e["statut"] in ACQUIS and hote_de(e["moyen"]["adresse"]) == "reho.st"}
    for e in todo:
        # Déjà reçue par une autre adresse : le navigateur ne la redemanderait pas.
        meme = next((acquises[u] for u in adresses(e["url"]) if u in acquises), None)
        if meme:
            ranger(e, (RACINE / meme["fichier"]).read_bytes(), meme["format"],
                   {"voie": voie, "adresse": meme["moyen"]["adresse"]}, "recupere", pris)
        else:
            mots[pages[e["url"]]].append(e)
    sauver(entrees)
    print(f"{len(todo)} adresse(s) sur {len(mots)} page(s) du fil", flush=True)
    if not mots:
        return
    p = subprocess.Popen(["node", str(Path(__file__).with_name("images-des-pages.mjs"))], stdin=subprocess.PIPE,
                         stdout=subprocess.PIPE, text=True, encoding="utf-8")
    bilan, refus, faits = Counter(), 0, 0
    try:
        for page in sorted(mots, key=lambda n: (not any(e["auteur_arche"] for e in mots[n]), n)):
            mortes = [{"morte": e["url"], "essais": adresses(e["url"])} for e in mots[page]]
            p.stdin.write(json.dumps({"page": PAGE_FIL.format(page), "hote": "reho.st", "mortes": mortes}) + "\n")
            p.stdin.flush()
            r = json.loads(p.stdout.readline() or '{"erreur": "navigateur fermé"}')
            if r.get("erreur") or r["statut"] != 200 or not r["messages"]:
                print(f"ARRÊT page {page} : {r.get('erreur') or r['statut']} « {r.get('titre')} »", flush=True)
                break
            for x in r["reparations"]:
                e, faits = entrees[x["morte"]], faits + 1
                motifs = [x["erreur"]] if x.get("erreur") else []
                for i in x["recues"]:
                    try:
                        if i.get("erreur") or i.get("statut") != 200:
                            raise Absent(i.get("erreur") or f"HTTP {i.get('statut')}")
                        octets = base64.b64decode(i["b64"])
                        ranger(e, octets, valider(octets, i["finale"], e["type"]), {"voie": voie, "adresse": i["url"]}, "recupere", pris)
                        break
                    except (Absent, Refus) as z:
                        motifs.append(f"{urlsplit(i['url']).path[:24]}… {z}")
                refuse = any("HTTP 403" in m or "HTTP 429" in m for m in motifs)
                refus = refus + 1 if refuse else 0
                ok = e["statut"] in ACQUIS
                if not ok:
                    e["erreur"] = " ; ".join(dict.fromkeys([e.get("erreur") or ""] + [f"dans la page du fil, en https : {m}" for m in motifs])).strip(" ;")
                    e["statut"] = verdict(e)
                bilan[f"{forme(e)} {'obtenue' if ok else 'manquante'}"] += 1
                print(f"{faits}/{len(todo)} page {page} {'obtenue' if ok else 'manquante'} {e['url'][:110]}  {(e['moyen']['adresse'][:60], e.get('dimensions')) if ok else motifs}", flush=True)
            sauver(entrees)
            if refus >= 5:
                print("ARRÊT : reho.st refuse systématiquement", flush=True)
                break
            time.sleep(PAUSE_PAGES)
    finally:
        p.stdin.close()
        p.wait(60)
        sauver(entrees)
    print("équivalents :", dict(bilan), flush=True)


# --- Vidéos -----------------------------------------------------------------

def identite_video(url):
    h, u = hote_de(url), urlsplit(url)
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


def releve_videos(entrees):
    chemin = SORTIE / "videos.jsonl"
    connus = {x["url"]: x for x in lire_jsonl(chemin)}
    sortie, cache = [], {}
    for e in entrees.values():
        if e["type"] != "video":
            continue
        plateforme, ident = identite_video(e["url"])
        v = connus.get(e["url"])
        if not v or v["etat"] == "à reprendre":
            v = {"url": e["url"], "plateforme": plateforme, "video": ident, "titre": None, "chaine": None, "chaine_url": None}
            base = {"YouTube": ("https://www.youtube.com/oembed", "https://www.youtube.com/watch?v="),
                    "Dailymotion": ("https://www.dailymotion.com/services/oembed", "https://www.dailymotion.com/video/"),
                    "Vimeo": ("https://vimeo.com/api/oembed.json", "https://vimeo.com/")}.get(plateforme)
            if plateforme == "fichier":
                v["etat"] = "fichier vidéo direct, non téléchargé"
            elif not base:
                v["etat"] = "plateforme fermée"
            else:
                # Sans identifiant de vidéo (liste, chaîne), l'adresse complète est soumise telle quelle.
                cible = base[1] + ident if ident else e["url"]
                if cible not in cache:
                    try:
                        octets, _ = obtenir(base[0] + "?" + urlencode({"format": "json", "url": cible}), attentes=(15, 45))
                        d = json.loads(octets)
                        cache[cible] = {"titre": d.get("title"), "chaine": d.get("author_name"), "chaine_url": d.get("author_url"), "etat": "disponible"}
                    except Refus:
                        # Code 401 ou 403 : propre à la vidéo, pas un refus des scripts.
                        file_de(hote_de(base[0])).refus = 0
                        cache[cible] = {"etat": "privée ou intégration interdite"}
                    except Absent as x:
                        cache[cible] = {"etat": f"introuvable ({x})"}
                    except (Passager, ValueError):
                        cache[cible] = {"etat": "à reprendre"}
                v.update(cache[cible])
        v.update(messages=e["messages"], auteur=e["auteur"], date=e["date"], auteur_arche=e["auteur_arche"])
        sortie.append(v)
    ecrire_jsonl(chemin, sortie)


# --- Rapport ----------------------------------------------------------------

def tableau(entetes, lignes):
    prop = lambda c: re.sub(r"\s+", " ", str(c)).replace("|", "\\|")
    return "\n".join(["| " + " | ".join(entetes) + " |", "|" + "---|" * len(entetes)]
                     + ["| " + " | ".join(prop(c) for c in l) + " |" for l in lignes]) if lignes else "Aucun."


def groupe_hote(h):
    h = h.removeprefix("www.")
    if h.endswith("imageshack.us"):
        return "imageshack.us (tous serveurs)"
    return "imgur.com" if h == "i.imgur.com" else h


def par_hebergeur(entrees, seuil):
    groupes = defaultdict(Counter)
    for e in entrees:
        nav = e["statut"] == "recupere" and e["moyen"]["voie"].startswith(("navigateur", "page du fil", "équivalent", "cache"))
        groupes[groupe_hote(e["hote"])]["navigateur" if nav else e["statut"] or "non traité"] += 1
    cols = ["recupere", "navigateur", "recupere_archive", "perdu", "bloque", "a_reprendre"]
    ligne = lambda nom, c: (nom, sum(c.values()), *(c[k] for k in cols))
    grands = sorted(((h, c) for h, c in groupes.items() if sum(c.values()) >= seuil), key=lambda x: (-sum(x[1].values()), x[0]))
    petits = [c for c in groupes.values() if sum(c.values()) < seuil]
    lignes = [ligne(*g) for g in grands]
    if petits:
        lignes.append(ligne(f"autres ({len(petits)} hébergeurs)", sum(petits, Counter())))
    lignes.append(ligne("**Total**", sum(groupes.values(), Counter())))
    return tableau(["Hébergeur", "Total", "Récupéré par script", "Récupéré par navigateur", "Récupéré via archive", "Perdu", "Bloqué", "À reprendre"], lignes)


def phrase_avant(message, url):
    """Texte qui précède l'image (ou le lien) dans le message."""
    texte, pos = message["texte"], -1
    for n, i in enumerate(message["images"], 1):
        if i["url"] == url and i["contexte"] == "corps":
            pos = texte.find(f"[image {n}]")
            break
    if pos < 0:
        lien = next((l for l in message["liens"] if l["url"] == url and l["contexte"] == "corps"), None)
        if lien and lien["texte"]:
            pos = re.sub(r"\s+", " ", texte).find(lien["texte"])
            texte = re.sub(r"\s+", " ", texte)
    if pos < 0:
        return "(position non retrouvée)"
    avant = re.sub(r"\s+", " ", re.sub(r"\[(?:image|citation) \d+\]", " ", texte[:pos])).strip()
    if not avant:
        return "(début du message)"
    phrase = re.split(r"(?<=[.!?…])\s+(?=[A-ZÀ-Ý«\"\-])", avant)[-1]
    if len(phrase) < 25:
        phrase = avant[-160:]
    return phrase if len(phrase) <= 220 else "… " + phrase[-220:]


def mo(n):
    return f"{n / 1e6:.1f} Mo".replace(".", ",")


def rapport(entrees):
    tous = list(entrees.values())
    dl = [e for e in tous if e["type"] in A_TELECHARGER]
    auteur = [e for e in dl if e["auteur_arche"]]
    acquis = [e for e in dl if e["statut"] in ACQUIS]
    messages = {m["id"]: m for m in lire_jsonl(SORTIE / "messages.jsonl")}
    videos = lire_jsonl(SORTIE / "videos.jsonl")

    def liste(statut, types):
        l = []
        for e in auteur:
            if e["statut"] == statut and e["type"] in types:
                ident = next(o["id"] for o in e["messages"] if o["contexte"] == "corps" and messages[o["id"]]["est_auteur_arche"])
                l.append((f"[{ident}]({PAGE_FIL.format(messages[ident]['page'])}#{ident})", messages[ident]["date"][:10], e["url"], phrase_avant(messages[ident], e["url"])))
        return tableau(["Message", "Date", "Adresse", "Ce qui précède"], sorted(l, key=lambda x: (x[1], x[0])))

    memes = defaultdict(list)
    for e in acquis:
        memes[e["sha256"]].append(e)
    doubles = sorted((g for g in memes.values() if len(g) > 1), key=len, reverse=True)
    types = [(t, *(sum(e["type"] == t and e["statut"] in s for e in p) for p in (dl, auteur) for s in ((*ACQUIS, "perdu", "bloque", "a_reprendre", None), ACQUIS)))
             for t in A_TELECHARGER]
    decision = [(e["type"], e["premier_message"], e["date"][:10], e["auteur"], e["url"]) for e in tous if e["type"] in ("partage", "archive")]
    bloques = Counter(groupe_hote(e["hote"]) for e in dl if e["statut"] == "bloque")
    r = f"""# Rapport 1.2 — médias du fil

Produit par `outils/collecte/medias.py`. Ne pas modifier à la main.

Une ligne compte une adresse distincte. « Auteur » : adresse présente dans le corps d'au moins un message de l'auteur de l'arche. Le détail par adresse est dans `medias-manifeste.jsonl`.

## Résultat

- Adresses à télécharger : {len(dl)} ; fichiers obtenus : {len(acquis)}, soit {len(memes)} contenus différents
- Taille totale sur disque : {mo(sum(e['taille'] for e in acquis))}
- PDF récupérés : {sum(e['type'] == 'pdf' for e in acquis)} sur {sum(e['type'] == 'pdf' for e in dl)}
- Non obtenues : {sum(e['statut'] == 'perdu' for e in dl)} perdues, {sum(e['statut'] == 'bloque' for e in dl)} bloquées, {sum(e['statut'] in ('a_reprendre', None) for e in dl)} à reprendre
- Fichiers sans marque de fin, peut-être tronqués : {sum(bool(e.get('tronque')) for e in acquis)}

{tableau(['Type', 'Adresses', 'Obtenues', 'Adresses (auteur)', 'Obtenues (auteur)'], types)}

## Par hébergeur

{par_hebergeur(dl, 3)}

## Par hébergeur, médias de l'auteur de l'arche

{par_hebergeur(auteur, 2)}

## Hébergeurs qui refusent les scripts

« Bloqué » : au moins une des adresses possibles du fichier est chez un hébergeur qui refuse les scripts, et aucune autre voie n'a abouti. Le fichier n'est pas forcément encore en ligne. 

{tableau(["Hébergeur de l'adresse d'origine", 'Adresses bloquées'], bloques.most_common())}

## Images de l'auteur perdues

{liste('perdu', ('image', 'formule'))}

## Images de l'auteur à reprendre

« À reprendre » : une des réponses n'était pas concluante (archives du web indisponibles, serveur muet). Relancer `medias.py --archives`.

{liste('a_reprendre', ('image', 'formule'))}

## Images de l'auteur bloquées

{liste('bloque', ('image', 'formule'))}

## PDF de l'auteur perdus, à reprendre ou bloqués

{liste('perdu', ('pdf',))}

{liste('a_reprendre', ('pdf',))}

{liste('bloque', ('pdf',))}

## Formules en clair

{tableau(['Message', 'Date', 'Statut', 'Formule (LaTeX)'], [(e['premier_message'], e['date'][:10], e['statut'], '`' + (e['formule'] or '?') + '`') for e in dl if e['type'] == 'formule'])}

## Partages en ligne et archives, à décider

{tableau(['Type', 'Message', 'Date', 'Auteur', 'Adresse'], decision)}

## Vidéos

{len(videos)} adresses, {len({(v['plateforme'], v['video'] or v['url']) for v in videos})} vidéos distinctes (`videos.jsonl`).

{tableau(['Plateforme', 'État', 'Adresses'], [(*k, n) for k, n in Counter((v['plateforme'], v['etat']) for v in videos).most_common()])}

## Plus gros fichiers

{tableau(['Fichier', 'Taille', 'Adresse'], [(e['fichier'].rsplit('/', 1)[-1], mo(e['taille']), e['url']) for e in sorted(acquis, key=lambda e: -e['taille'])[:15]])}

## Fichiers identiques obtenus par des adresses différentes

Contrôle des images de remplacement : une même image pour des adresses sans rapport est suspecte.

{tableau(['Dimensions', 'Taille', 'Adresses'], [(g[0].get('dimensions'), g[0]['taille'], ' — '.join(e['url'] for e in g[:6]) + (f' … ({len(g)})' if len(g) > 6 else '')) for g in doubles])}
"""
    (SORTIE / "rapport-1.2.md").write_text(r, encoding="utf-8", newline="\n")


def principal():
    a = argparse.ArgumentParser(description="Récupération des médias du fil")
    a.add_argument("--essai", type=int, default=0, metavar="N")
    a.add_argument("--reessayer", action="store_true")
    a.add_argument("--navigateur", action="store_true")
    a.add_argument("--pages", action="store_true")
    a.add_argument("--equivalents", type=int, nargs="?", const=0, metavar="N")
    a.add_argument("--cache", type=int, nargs="?", const=0, metavar="N")
    a.add_argument("--archives", action="store_true")
    a.add_argument("--adresse", default="", metavar="TEXTE", help="seulement les adresses contenant ce texte")
    a.add_argument("--rapport", action="store_true")
    a = a.parse_args()
    entrees = charger()
    if a.navigateur:
        passe_navigateur(entrees)
    elif a.archives:
        passe_archives(entrees, a.adresse)
    elif a.cache is not None:
        passe_equivalents(entrees, a.cache, a.adresse, cache=True)
    elif a.equivalents is not None:
        passe_equivalents(entrees, a.equivalents, a.adresse)
    elif a.pages:
        passe_pages(entrees)
    elif not a.rapport:
        telecharger(entrees, a.essai, a.reessayer, a.adresse)
        if not a.essai and not a.adresse:
            releve_videos(entrees)
    rapport(entrees)
    print(Counter(e["statut"] for e in entrees.values()))


if __name__ == "__main__":
    principal()
