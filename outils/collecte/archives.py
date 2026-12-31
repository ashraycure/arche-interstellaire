"""Lecture des archives du web (web.archive.org) : index des captures, captures d'origine, disponibilité.

Une requête à la fois, avec la pause du socle, allongée si le service demande de ralentir. Une panne
n'est jamais prise pour une absence : après plusieurs reprises l'appelant reçoit Transient, et huit
pannes de suite arrêtent tout. S'appuie sur commun.py et medias.py sans les modifier.
"""
import base64
import hashlib
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote, urlencode

sys.path.insert(0, str(Path(__file__).resolve().parent))
import medias
from commun import RawArchive, Stop, write_jsonl
from medias import Absent, Refused, Transient

INDEX = "https://web.archive.org/cdx/search/cdx?"
AVAILABILITY = "https://archive.org/wayback/available?"
FIELDS = "urlkey,timestamp,original,statuscode,mimetype,digest,length"
TIMEOUT = 90
WAITS = (20, 60, 120)          # attentes entre deux essais d'une même adresse
MAX_FAILURES = 8               # pannes de suite, toutes adresses confondues
MAX_PAUSE = 12


class Journal:
    """État du service pendant la session : nombre de requêtes, pannes, pannes de suite."""
    requests = failures = in_a_row = 0
    messages = []


def ask(url):
    """Une demande aux archives, reprise après une panne. Lève Absent, Transient ou Stop."""
    for wait in (*WAITS, None):
        Journal.requests += 1
        try:
            answer = medias.request(url, timeout=TIMEOUT)
            Journal.in_a_row = 0
            return answer
        except Refused as e:
            raise Stop(f"ARRÊT : les archives refusent la demande ({e}). Adresse : {url}") from None
        except Absent:
            Journal.in_a_row = 0
            raise
        except Transient as e:
            Journal.failures += 1
            Journal.in_a_row += 1
            stamp = datetime.now(timezone.utc).strftime("%H:%M:%S")
            Journal.messages.append(f"{stamp} {e}")
            print(f"  panne {stamp} : {e}", flush=True)
            if Journal.in_a_row >= MAX_FAILURES:
                raise Stop(f"ARRÊT : {MAX_FAILURES} pannes de suite ({e}). Reprendre plus tard.") from None
            if "429" in str(e) or "ConnectionRefused" in str(e):
                medias.PAUSE = min(medias.PAUSE * 2, MAX_PAUSE)
                wait = wait and max(wait, 60)
            if wait is None:
                raise
            time.sleep(max(getattr(e, "wait", None) or 0, wait))


def read_index(data):
    """Lignes d'une réponse de l'index, en dictionnaires. Lève Transient si ce n'est pas une réponse d'index."""
    try:
        lines = json.loads(data)
        if not isinstance(lines, list):
            raise ValueError
    except ValueError:
        raise Transient("réponse de l'index illisible") from None
    return [dict(zip(lines[0], l)) for l in lines[1:]] if lines else []


def index_url(address, **options):
    return INDEX + urlencode({"url": address, "output": "json", "fl": FIELDS, "limit": "20000", **options})


def captures_of(address, **options):
    """Captures connues de l'index : liste, vide si l'index répond qu'il n'y en a aucune. Lève Transient."""
    try:
        return read_index(ask(index_url(address, **options))[0])
    except Absent as e:
        # Un site exclu est une réponse claire ; tout autre refus de l'index n'est pas une absence.
        if "exclu" in str(e):
            return []
        raise Transient(f"index : {e}") from None


def available(address):
    """Capture la plus proche d'après le service de disponibilité : dictionnaire, ou None. Lève Transient."""
    try:
        answer = json.loads(ask(AVAILABILITY + urlencode({"url": address}))[0])
        snapshots = answer["archived_snapshots"]
    except (ValueError, KeyError, TypeError):
        raise Transient("réponse du service de disponibilité illisible") from None
    except Absent as e:
        raise Transient(f"disponibilité : {e}") from None
    return snapshots.get("closest")


def capture_url(timestamp, original):
    """Adresse d'une capture dans sa forme d'origine (id_ : sans la barre ni les adresses réécrites)."""
    return f"https://web.archive.org/web/{timestamp}id_/{quote(original, safe='%/:=&?~+!$,;@()*[]')}"


def index_digest(data):
    """Empreinte telle que la calcule l'index des archives (SHA-1 en base 32)."""
    return base64.b32encode(hashlib.sha1(data).digest()).decode()


IP = rb"(?:(?:\d{1,3}\.){3}\d{1,3}|(?:[0-9A-Fa-f]{1,4}:){7}[0-9A-Fa-f]{1,4})"
# Marques d'un contributeur anonyme, que le wiki désigne par son adresse IP.
CONTRIBUTOR = re.compile(rb"(?:Contributions/|(?:Utilisateur|User|Discussion[ _]utilisateur|User[ _]talk)(?::|%3A)|mw-userlink\">)("
                         + IP + rb")(?![\w.:]*\d)", re.I)
# Onglets du visiteur non connecté : l'adresse est celle du robot d'archivage, pas d'une personne.
VISITOR = re.compile(rb'<li id="pt-anon.*?</li>', re.S)
MASKED_IP = b"0.0.0.0"


def mask_contributors(data):
    """(octets, nombre d'adresses remplacées) : les adresses IP de contributeurs du wiki deviennent 0.0.0.0."""
    total = 0
    for ip in set(CONTRIBUTOR.findall(VISITOR.sub(b"", data))) - {MASKED_IP}:
        data, n = re.subn(rb"(?<![\d.])" + re.escape(ip) + rb"(?![\w:]|\.\d)", MASKED_IP, data)
        total += n
    return data, total


class CaptureArchive(RawArchive):
    """raw/ d'une source tirée des archives : l'index y ajoute l'adresse d'origine et l'empreinte annoncée."""

    def get(self, url, name, original=None, timestamp=None, digest=None):
        """Octets d'une adresse des archives, demandée une seule fois. None si elle répond clairement « absent »."""
        known = self.index.get(url)
        if known:
            if not known["fichier"]:
                return None
            if (self.folder / known["fichier"]).exists():
                return self.read(known["fichier"])
        taken = next((x for x in self.index.values() if x["fichier"] == name and x["adresse"] != url), None)
        if taken:
            raise ValueError(f"raw/{name} contient déjà {taken['adresse']}")
        entry = {"adresse": url, "adresse_origine": original, "capture": timestamp, "statut": None, "sha256": None,
                 "empreinte_index": digest, "empreinte_conforme": None, "taille": None, "fichier": None,
                 "date_requete": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
        data = None
        try:
            data, final_url = ask(url)
            served = re.search(r"//web\.archive\.org/web/(\d{14})", final_url)
            entry.update(statut=200, sha256=hashlib.sha256(data).hexdigest(), taille=len(data), fichier=name)
            if served and served[1] != timestamp:
                entry["capture"], entry["capture_demandee"] = served[1], timestamp
            if digest:
                entry["empreinte_conforme"] = index_digest(data) == digest
            data = self.lighten(entry, data)
            path = self.folder / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        except Absent as e:
            code = re.search(r"HTTP (\d+)", str(e))
            entry.update(statut=int(code[1]) if code else None, erreur=str(e))
        self.index[url] = entry
        self.save()
        return data

    @staticmethod
    def lighten(entry, data):
        """Octets à écrire, sans adresse IP de contributeur. L'index garde l'empreinte et la taille de la capture reçue."""
        written, count = mask_contributors(data)
        if count:
            entry.update(allege=True, sha256_recu=entry["sha256"], octets_recus=entry["taille"],
                         sha256=hashlib.sha256(written).hexdigest(), taille=len(written))
        return written

    def lighten_archived(self):
        """Applique la même règle aux captures déjà écrites. Renvoie {fichier: nombre d'adresses remplacées}."""
        done = {}
        for entry in self.index.values():
            if entry["fichier"] and not entry.get("allege"):
                data = self.read(entry["fichier"])
                written = self.lighten(entry, data)
                if entry.get("allege"):
                    (self.folder / entry["fichier"]).write_bytes(written)
                    done[entry["fichier"]] = mask_contributors(data)[1]
        if done:
            self.save()
        return done

    def get_capture(self, line, name):
        """Capture désignée par une ligne de l'index."""
        return self.get(capture_url(line["timestamp"], line["original"]), name, line["original"], line["timestamp"],
                        line["digest"])

    def save(self):
        self.folder.mkdir(parents=True, exist_ok=True)
        lines = sorted(self.index.values(), key=lambda x: (x["fichier"] or "~", x["adresse"]))
        for attempt in range(6):
            try:
                return write_jsonl(self.index_path, lines)
            except PermissionError:          # Windows : fichier ouvert un instant par un autre programme
                if attempt == 5:
                    raise
                time.sleep(0.5 * (attempt + 1))
