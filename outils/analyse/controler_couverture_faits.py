"""Repère par programme ce qu'une extraction de faits a pu oublier (étape 1.6 E, volet 1).

Deux contrôles, sur les lots dont l'extraction existe : les nombres suivis d'une unité, dans le texte de l'auteur,
qu'aucun fait ne cite ni ne reprend dans son calcul ; les cotes des images de l'auteur dont aucun fait ne porte la valeur.
Lit sources/faits/lots/index.jsonl, les textes et images du corpus (reconstruits comme dans les lots), et les fichiers
extraction/lot-NNN.jsonl et relecture/lot-NNN.jsonl de sources/faits/. Écrit couverture.jsonl et couverture.md.
Un signalement n'est pas une erreur : c'est un passage à relire.
Bibliothèque standard seulement, aucun accès réseau, sortie déterministe.
Usage (depuis la racine du projet) :
    python -I -X utf8 outils/analyse/controler_couverture_faits.py                  tous les lots extraits
    python -I -X utf8 outils/analyse/controler_couverture_faits.py --lot 7 12 --sortie DOSSIER
Code de sortie : 0 si le contrôle est fait, même avec des signalements ; 1 si un fichier est absent ou illisible.
"""
import argparse
import json
import math
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

# Avec -I, Python n'ajoute pas le dossier du script aux chemins d'import.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_lots import WRAP_MARK, one_line as plain_line  # noqa: E402
from preparer_lots_faits import FOLDER, RULE, SERIES, split_text  # noqa: E402
from valider_etiquettes import one_line, unique_keys  # noqa: E402
from valider_faits import NONE, choose_lots, load_context  # noqa: E402
from valider_nomenclature import comparable  # noqa: E402

RESULT, REPORT = "couverture.jsonl", "couverture.md"
USED_FIELDS = ["message", "type", "enonce", "valeur", "valeur_max", "unite", "calcul", "image", "citation"]
PASSAGE_MAX = 300         # longueur d'une citation : le passage signalé peut être recopié tel quel


# Nombres

SUPERSCRIPTS = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺", "0123456789-+")
POWER = r"10\s?(?:(?:\^|\*\*)\s?\(?\s?[-+−]?\s?\d+\)?|[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)"
DECIMAL = r"\d+(?:[.,]\d+)?"
NUMBER = (rf"(?:{DECIMAL}\s?[x×*.·]?\s?{POWER}|{POWER}|{DECIMAL}\s?[eE][-+−]?\d+(?![\w])|\d+\s?/\s?\d+(?![\d.,]*\d)"
          rf"|\d{{1,3}}(?:[ '.]\d{{3}})+(?:,\d+)?(?!\d)|\d+(?:[.,]\d+)?)")
WORD_VALUES = {"deux": 2, "trois": 3, "quatre": 4, "cinq": 5, "six": 6, "sept": 7, "huit": 8, "neuf": 9, "dix": 10,
               "onze": 11, "douze": 12, "quinze": 15, "vingt": 20, "trente": 30, "quarante": 40, "cinquante": 50,
               "soixante": 60, "cent": 100, "mille": 1000, "une dizaine": 10, "une quinzaine": 15, "une vingtaine": 20,
               "une trentaine": 30, "une cinquantaine": 50, "une centaine": 100, "un millier": 1000, "un million": 1e6,
               "un milliard": 1e9}
WORDS = "|".join(w + r"s?(?:\sde\b|\sd')?" * w.startswith("un") for w in sorted(WORD_VALUES, key=len, reverse=True))
MULTIPLIERS = {"k": 1e3, "m": 1e6, "mille": 1e3, "millier": 1e3, "million": 1e6, "milliard": 1e9,
               "billion": 1e12, "thousand": 1e3}
MULTIPLIER = r"(?:mille|milliers?|millions?|milliards?|billions?|thousand)"

NUMBER_RE = re.compile(rf"(?<![\w.,^/])({NUMBER})(?:\s?({MULTIPLIER})\b)?")


def read_values(number, multiplier=""):
    """Valeurs possibles d'un nombre écrit : « 25.000 » se lit 25 ou 25 000, « 3 millions » 3 ou 3 000 000."""
    text = re.sub(r"\s(?:de|d')$", "", number.replace("−", "-").strip())
    word = text.lower() if text.lower() in WORD_VALUES else text.lower().rstrip("s")   # « une dizaines »
    if word in WORD_VALUES:
        values = {float(WORD_VALUES[word])}
    else:
        m = re.fullmatch(rf"(?:({DECIMAL})\s?[x×*.·]?\s?)?10\s?(?:\^|\*\*)?\s?\(?\s?"
                         r"([-+]?\s?\d+|[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+)\)?", text)
        if m and re.fullmatch(rf"(?:{DECIMAL}\s?[x×*.·]?\s?)?{POWER}", text):
            bases, exponent = [m[1] or "1"], int(m[2].translate(SUPERSCRIPTS).replace(" ", ""))
        elif re.search(r"[eE]", text):
            base, exponent = re.split(r"\s?[eE]", text)
            bases, exponent = [base], int(exponent)
        elif "/" in text:
            top, bottom = (int(x) for x in text.split("/"))
            return {top / bottom} if bottom else set()
        else:
            bases, exponent = [text], 0
            if re.fullmatch(r"\d{1,3}(?:[ '.,]\d{3})+(?:,\d+)?", text):
                head, comma, tail = text.rpartition(",")
                grouped = [re.sub(r"\D", "", text)] if not comma or len(tail) == 3 else []
                grouped += [re.sub(r"\D", "", head) + "." + tail] if comma else []
                bases = grouped + ([text] if re.fullmatch(DECIMAL, text) else [])
        # Un exposant démesuré est un numéro mal lu, pas une valeur.
        values = {float(b.replace(",", ".")) * 10.0 ** exponent for b in bases} if abs(exponent) < 200 else set()
    factor = MULTIPLIERS.get(multiplier.lower().rstrip("s"))
    return values | {v * factor for v in values} if factor else values


def same(a, b):
    return math.isclose(abs(a), abs(b), rel_tol=1e-6)   # le signe se perd entre « - 10 °C » et « -10 »


def any_same(values, others):
    return any(same(a, b) for a in values for b in others)


# Unités : les symboles respectent la casse, les mots non

SYMBOL = (r"(?:°\s?[CKF]\b|°(?!\s?[NSEOW]\b)|%|‰|a\.l\.|a-l|(?<=\d)[kM]|[µμnpkcdmMGTP]?m[²³23]|(?:[µμnpkcdmM]?m|Mkm"
          r"|[µμnmkMGT]?g|[µμnmp]?s"
          r"|[µμnmkMGTPE]?(?:W|J|N)|[kKMGTP]w|[kMGT]Wh|[µμmkMGh]?Pa|[mkMG]?K|[mkMGT]?[eE][vV]|[mkMGT]?t|[mµμk]?T|[mkMG]?V"
          r"|[mkM]A|(?<=\s)A|[kMGT]?Hz|[µμm]?Sv|[µμmcdh]?[lL]|m?bars?|[mk]?mol|[kKMGT][ob]|[kMGT]?bits?|[kMG]bps|[kMG]B"
          r"|[kM]?pc|[MG]a|dBm?|gt|h|min"
          r"|j|ha|atm|al|AL|ly|UA|ua|AU|Gtep|ppm|ppb|rad|mas|uma|rpm|tr|torr|mm?Hg|hab|c))")
UNIT_PREFIX = r"(?:micro|milli|centi|déci|hecto|kilo|méga|mega|giga|téra|tera|péta|nano)?"
WORD = (rf"(?:{UNIT_PREFIX}(?:m[èe]tres?|meters?|grammes?|tonnes?|watts?|joules?|newtons?|pascals?|teslas?|volts?|ampères?|hertz"
        r"|sieverts?|litres?|secondes?|octets?|barns?|électrons?-?volts?)|microns?|tons?|minutes?|heures?|jours?|semaines?|mois"
        r"|an(?:s|nées?)?[- ]lumières?|ans?|années?|décennies|siècles?|millénaires?|générations?|degrés?|kelvins?|bars?"
        r"|atmosphères?|hectares?|parsecs?|unités? astronomiques?|pour ?cents?|moles?|light[- ]years?|years?|days?|hours?"
        r"|seconds?|centur(?:y|ies)|percent|tours?(?=\s?/|\spar\s)"
        r"|habitants?|personnes?|individus?|humains?|hommes|âmes|colons?|passagers?|archonautes?|foyers?|familles?"
        r"|people|enfants?|photons?|inhabitants?)")
UNIT_WORDS = [("années?-?lumières?|a\\.l\\.|a-l", "al"), ("kilom[èe]tres?", "km"), ("centim[èe]tres?", "cm"),
              ("millim[èe]tres?", "mm"), ("m[èe]tres?", "m"),
              ("mégatonnes?", "mt"), ("gigatonnes?", "gt"), ("tonnes?", "t"), ("secondes?", "s"), ("années?|ans$", "an"),
              ("carrée?s?", "2"), ("cubes?", "3"), ("par", "/")]
# Pièces de l'arche que l'auteur compte.
COUNTED = (r"(?:pétales?|torons?|câbles?|haubans?|hexagones?|étages?|niveaux|moteurs?|réacteurs?|centrales?|couches?"
           r"|plates?[- ]formes?|écorégions?|compartiments?|secteurs?|anneaux|navettes?|sondes?|arches|mâts?|poutres?|tuyères?)")
ATOM = rf"(?:{SYMBOL}|(?i:{WORD}))"
EXPONENT = r"(?:\s?(?:carrée?s?|cubes?)\b|\^\s?[({]\s?[-−]?\s?\d\s?[)}]|\^?[-−]?\d\b|[⁻]?[¹²³⁴])?"
UNIT = (rf"(?:{ATOM}{EXPONENT}(?:\s?[/·*]\s?{ATOM}{EXPONENT}|\.{SYMBOL}{EXPONENT}(?!\w)"
        rf"|\s(?:par|per)\s(?:(?i:{WORD})|{SYMBOL})(?![\w'’]))*|(?i:{COUNTED}))"
        r"(?![\w²³°^'])")
LINK = r"\s?(?:à|-|–|ou|et|x|×|→|~|to|or)\s?~?"
MENTION = re.compile(
    rf"(?:(?<![\w.,^/])(?P<numbers>{NUMBER}(?:{LINK}{NUMBER})*)|(?<![\w-])(?P<words>(?i:{WORDS})(?:\s(?:à|ou)\s(?i:{WORDS}))?))"
    rf"\s?(?:(?P<multiplier>(?i:{MULTIPLIER})|k(?=\s\w{{4}})|M(?=\sd'))\s(?:de\s|d')?)?"
    rf"(?P<unit>(?(words)(?!niveaux|couches)){UNIT})")

# Ce qui ressemble à une mesure sans en être une ; remplacé par des blancs de même longueur.
MASKED = re.compile(
    r"(?:https?://|www\.)\S+|\S+\.(?:html?|jpe?g|png|gif|pdf|php)\b\S*"
    r"|\[(?:citation|image) \d+\]"
    r"|\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{4}-\d\d-\d\d\b"
    r"|\b\d{1,2}\s?:\s?\d\d(?:\s?:\s?\d\d)?\b"
    r"|\b\d{1,2}\s?h\s?[0-5]\d\b(?!\s?[a-zA-Z%°])|\b(?:à|vers|dès)\s\d{1,2}\s?h\b(?!/)"
    r"|\b\d{1,2}\s?h\s?\d{1,2}\s?min\b|(?-i:\bSESSION\s\d)"
    r"|\b(?:p\.|pages?|pp\.|n°|post|message|lot|fig\.|figure)\s?\d+", re.I)
# « 1/2 m v² » : m est une masse, pas un mètre
EQUATION = re.compile(r"\s?[.*×]?\s?[vVcωΩ]\s?(?:²|\^2|2\b)|\s?=|\s\+\s|\s?/\s?v")


def logical_lines(text):
    """(position dans le texte normalisé, ligne normalisée), les lignes repliées étant recollées."""
    lines, position = [], 0
    for line in text.replace("\n" + WRAP_MARK, " ").split("\n"):
        line = comparable(line)
        if line:
            lines.append((position, line))
            position += len(line) + 1
    return lines


def find_mentions(text):
    """Nombres suivis d'une unité : (positions des nombres, valeurs possibles de chacun, écriture, passage)."""
    mentions = []
    for offset, line in logical_lines(text):
        hidden = MASKED.sub(lambda m: "\0" * len(m[0]), line)
        for m in MENTION.finditer(hidden):
            if re.fullmatch(r"[mcghtTVAKNs]", m["unit"]) and EQUATION.match(hidden, m.end()):
                continue
            multiplier = m["multiplier"] or ""
            if m["words"]:
                spots = [(m.start("words"), m.end("words"))]
                parts = re.split(r"\s(?:à|ou)\s", m["words"])
                values = [read_values(p, multiplier) for p in parts]
                spots *= len(parts)
            else:
                found = [(m.start("numbers") + x.start(), m.start("numbers") + x.end(), x[0])
                         for x in re.finditer(NUMBER, m["numbers"])]
                spots = [(a, b) for a, b, _ in found]
                values = [read_values(x, multiplier) for _, _, x in found]
            if m["unit"] == "c" and not all(max(v, default=0) <= 1 for v in values):
                continue   # c, vitesse de la lumière : seulement une fraction
            mentions.append({"spots": [(a + offset, b + offset) for a, b in spots], "values": values,
                             "shown": line[m.start():m.end()], "unit": m["unit"],
                             "passage": find_passage(line, m.start(), m.end())})
    return mentions


def find_passage(line, start, end):
    """Phrase qui contient le nombre ; trop longue, elle est réduite autour de lui, aux mots."""
    cuts = [m.end() for m in re.finditer(r"(?:[.!?]+[)\"»]?|;)\s(?=\W*[A-ZÀ-Ý0-9])", line)]
    begin = max((c for c in cuts if c <= start), default=0)
    finish = min((c for c in cuts if c >= end), default=len(line))
    if finish - begin > PASSAGE_MAX:
        room = max(0, PASSAGE_MAX - (end - start)) // 2
        low, high = max(begin, start - room), min(finish, end + room)
        if low > begin:
            low = min(line.find(" ", low, start) + 1 or start, start)
        if high < finish:
            high = max(line.rfind(" ", end, high), end)
        begin, finish = low, high
    return line[begin:finish].strip()


# Faits

def read_facts(path):
    """Faits d'un fichier ; ValueError s'il est illisible. La conformité au schéma est l'affaire de valider_faits.py."""
    try:
        content = path.read_bytes().decode("utf-8-sig")
    except OSError:
        raise ValueError("fichier impossible à ouvrir") from None
    except UnicodeDecodeError as exc:
        raise ValueError(f"le fichier n'est pas en UTF-8 (octet {exc.start})") from None
    facts = []
    for n, line in enumerate(content.split("\n"), 1):
        if not line.strip():
            continue
        try:
            e = json.loads(line, object_pairs_hook=unique_keys)
        except (ValueError, RecursionError) as exc:
            raise ValueError(f"ligne {n} : JSON illisible ({exc})") from None
        missing = [c for c in USED_FIELDS if c not in e] if isinstance(e, dict) else USED_FIELDS
        if missing or not all(isinstance(e[c], str) for c in ("message", "type", "enonce", "unite", "calcul", "citation")):
            raise ValueError(f"ligne {n} : champs absents ou mal formés (contrôler d'abord avec valider_faits.py)")
        facts.append(e)
    return facts


def fact_values(e):
    return [float(e[c]) for c in ("valeur", "valeur_max") if type(e[c]) in (int, float) and math.isfinite(e[c])]


def written_values(text):
    return [v for m in NUMBER_RE.finditer(comparable(text)) for v in read_values(m[1], m[2] or "")]


# Nombres du texte

def find_spans(needle, text):
    spans, start = [], text.find(needle) if needle else -1
    while start >= 0:
        spans.append((start, start + len(needle)))
        start = text.find(needle, start + 1)
    return spans


def unit_key(unit):
    """Unité rapprochée de ses autres écritures : « km² » et « km2 », « tonnes » et « t »."""
    key = re.sub(r"[\s^(){}]", "", unit.translate(SUPERSCRIPTS)).lower()
    for word, symbol in UNIT_WORDS:
        key = re.sub(word, symbol, key)
    return key if len(key) < 3 else key.rstrip("s")


def in_calculation(values, unit, facts):
    """Le nombre figure-t-il dans un champ `calcul`, avec la même unité ou sans unité ?

    Sans unité, un chiffre isolé (« v²/2 ») ne compte pas.
    """
    for e in facts:
        text = comparable(e["calcul"])
        with_unit = list(MENTION.finditer(text))
        for m in with_unit:
            if unit_key(m["unit"]) == unit_key(unit) and any(
                    any_same(values, read_values(x, m["multiplier"] or "")) for x in re.findall(NUMBER, m["numbers"] or "")):
                return True
        for m in NUMBER_RE.finditer(text):
            if not any(u.start() <= m.start() < u.end() for u in with_unit) and any(
                    any_same(values, [v]) for v in read_values(m[1], m[2] or "") if v >= 10 or v != int(v)):
                return True
    return False


def already_carried(wanted, unit, facts):
    """D'autres faits portent-ils déjà ces valeurs, dans la même unité ? Simple indice pour la relecture."""
    values = [v for e in facts if unit_key(e["unite"]) == unit_key(unit) for v in fact_values(e)]
    return bool(wanted) and all(any_same(w, values) for w in wanted)


def uncovered_numbers(text, scope, facts, strict=False):
    """Nombres du passage `scope` du texte (tout le texte, ou la partie que porte le lot) qu'aucun fait ne couvre.

    `strict` : être cité ou repris dans un calcul ne suffit pas, un fait doit aussi dire la valeur (champ ou énoncé).
    """
    whole = comparable(text["body"])
    spans = [s for e in facts if e["type"] != NONE for s in find_spans(comparable(e["citation"]), whole)]
    stated = [v for e in facts if e["type"] != NONE for v in fact_values(e) + written_values(e["enonce"])] if strict else []
    found = []
    for mention in find_mentions(text["body"]):
        if not scope[0] <= mention["spots"][0][0] < scope[1]:
            continue
        if all((any(a <= start and end <= b for a, b in spans) or in_calculation(values, mention["unit"], facts))
               and (not strict or any_same(values, stated))
               for (start, end), values in zip(mention["spots"], mention["values"])):
            continue
        found.append({"nature": "nombre", "image": None, "passage": mention["passage"], "valeur": mention["shown"],
                      "known": already_carried(mention["values"], mention["unit"], facts)})
    return found


# Cotes des images

def carries(e, wanted, written):
    """Le fait porte-t-il la valeur de la cote, dans ses champs ou dans sa citation ?"""
    quote = comparable(e["citation"])
    if not wanted:   # cote littérale (« 3r »)
        return re.search(rf"(?<!\w){re.escape(written)}(?!\w)", quote) is not None
    values = fact_values(e) + written_values(quote)
    return all(any_same(w, values) for w in wanted)


def missing_dimensions(sheet, number, facts):
    """Cotes d'une image de l'auteur dont aucun fait de cette image ne porte la valeur.

    Deux cotes de même valeur demandent deux faits, sauf si l'un cite les deux lignes.
    """
    own = [e for e in facts if e["type"] != NONE and e["image"] == number]
    waiting, used = [], set()
    for c in sheet["cotes"]:
        written = comparable(plain_line(c["valeur"]))
        if not written or re.search(r"échelle", c["quoi"], re.I):   # une barre d'échelle ne donne pas de fait
            continue
        line = comparable(f"{plain_line(c['quoi'])} : {written} {plain_line(c['unite'])}")
        wanted = [read_values(m[1], m[2] or "") for m in NUMBER_RE.finditer(written)]
        direct = [i for i, e in enumerate(own) if carries(e, wanted, written)
                  and (comparable(e["citation"]) in line or line in comparable(e["citation"]))]
        used.update(direct)
        if not direct:
            waiting.append((line, written, wanted, plain_line(c["unite"])))
    others = [e for e in facts if e["image"] != number]
    found = []
    for line, written, wanted, unit in waiting:
        free = [i for i, e in enumerate(own) if i not in used and carries(e, wanted, written)]
        # Une cote en deux valeurs (« 0 → 1380 ») peut avoir donné deux faits.
        split = len(wanted) > 1 and all(any(any_same(w, fact_values(e)) for e in own) for w in wanted)
        if free:
            used.add(free[0])
        elif not split:
            found.append({"nature": "cote", "image": number, "passage": line, "valeur": f"{written} {unit}".strip(),
                          "known": already_carried(wanted, unit, others)})
    return found


# Lots

def lot_scope(row, corpus):
    """{texte: ((début, fin) dans le texte normalisé, images du lot)} ; un texte découpé n'est vu que par sa partie."""
    part = row.get("parties")
    if not part:
        return {i: ((0, math.inf), list(corpus[i]["images"])) for i in row["ids"]}
    text = corpus[part["id"]]
    whole, position = comparable(text["body"]), 0
    for k, block in enumerate(split_text(text, part["nombre"]), 1):
        body = comparable(re.search(rf"^{RULE * 2} TEXTE\n(.*?)(?=\n\n{RULE}|\Z)", block, re.M | re.S)[1])
        start = whole.find(body, position)
        if start < 0:   # partie sans texte : la suite des images
            start, body = position, ""
        if k == part["rang"]:
            images = [int(n) for n in re.findall(rf"^{RULE * 2} IMAGE (\d+)", block, re.M)]
            return {part["id"]: ((start, start + len(body)), images)}
        position = start + len(body)


def check_lot(row, corpus, facts_by_text, strict=False):
    found = []
    for ident, (scope, images) in lot_scope(row, corpus).items():
        text, facts = corpus[ident], facts_by_text[ident]
        rows = uncovered_numbers(text, scope, facts, strict)
        for n in images:
            sheet = text["images"][n]["sheet"]
            if sheet and sheet["provenance"] == "auteur" and sheet["utilite"] >= 2:
                rows += missing_dimensions(sheet, n, facts)
        found += [{"lot": row["lot"], "message": ident, **r} for r in rows]
    return found


# Rapport

def write_report(chosen, rows):
    flagged = [x for x in chosen if any(r["lot"] == x["lot"] for r in rows)]
    r = ["# Contrôle de couverture des faits", "",
         "Produit par `outils/analyse/controler_couverture_faits.py`, ne pas modifier à la main.", "",
         "Un signalement est un passage à relire, pas une erreur. Pour chacun : ajouter le fait qui manque dans "
         "`relecture/lot-NNN.jsonl`, ou dire dans le compte rendu pourquoi le passage n'en donne pas (physique générale, "
         "étape de démonstration, autre vaisseau, redite). « Valeur déjà portée » : un autre fait du même message a la même "
         "valeur dans la même unité ; c'est souvent une redite, à vérifier.", "",
         f"{len(rows)} signalement(s) dans {len(flagged)} lot(s), sur {len(chosen)} lot(s) contrôlé(s).", "",
         "## Par série", "", "| Série | Lots contrôlés | Lots signalés | Nombres | Cotes |", "|---|---:|---:|---:|---:|"]
    natures = Counter((x["lot"], x["nature"]) for x in rows)
    for serie in [*SERIES, "Total"]:
        lots = [x for x in chosen if serie in (x["serie"], "Total")]
        r.append(f"| {serie} | {len(lots)} | {sum(x in flagged for x in lots)} | "
                 f"{sum(natures[x['lot'], 'nombre'] for x in lots)} | {sum(natures[x['lot'], 'cote'] for x in lots)} |")
    r += ["", "## Par lot", "", "| Lot | Série | Nombres | Cotes |", "|---|---|---:|---:|"]
    r += [f"| {x['lot']} | {x['serie']} | {natures[x['lot'], 'nombre']} | {natures[x['lot'], 'cote']} |" for x in chosen]
    r += ["", f"Lots signalés ({len(flagged)}) : {', '.join(x['lot'] for x in flagged) or 'aucun'}.", "", "## Signalements"]
    for x in flagged:
        r += ["", f"### {x['lot']}"]
        groups = {}
        for row in rows:
            if row["lot"] == x["lot"]:
                key = row["message"], row["nature"], row["image"], row["passage"] if row["nature"] == "nombre" else ""
                groups.setdefault(key, []).append(row)
        message = None
        for (ident, nature, image, passage), group in groups.items():
            if ident != message:
                message = ident
                r += ["", f"#### `{ident}`", ""]
            known = lambda g: " (valeur déjà portée)" if g["known"] else ""  # noqa: E731
            if nature == "nombre":
                shown = " ; ".join(f"**{one_line(g['valeur'])}**{known(g)}" for g in group)
                r.append(f"- texte : {shown} — « {one_line(passage)} »")
            else:
                r += [f"- image {image} : cote « {one_line(g['passage'])} »{known(g)}" for g in group]
    return "\n".join(r + ([] if flagged else ["", "Aucun."])) + "\n"


def main():
    p = argparse.ArgumentParser(description="Signale les nombres et les cotes qu'aucun fait extrait ne reprend.")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement")
    p.add_argument("--faits", type=Path, default=FOLDER, metavar="DOSSIER",
                   help="dossier qui contient extraction/ et relecture/ (défaut : sources/faits)")
    p.add_argument("--sortie", type=Path, metavar="DOSSIER",
                   help="dossier des résultats (défaut : celui de --faits)")
    p.add_argument("--strict", action="store_true",
                   help="signaler aussi un nombre cité ou repris dans un calcul, mais qu'aucun fait n'énonce")
    args = p.parse_args()

    index, corpus, _, _ = load_context()
    path_of = lambda x, step: args.faits / step / f"{x['lot']}.jsonl"  # noqa: E731
    extracted = [x for x in index if path_of(x, "extraction").is_file()]
    chosen = choose_lots(index, args.lot) if args.lot else extracted
    errors = [f"{x['lot']} (extraction) : fichier absent" for x in chosen if x not in extracted]
    # Les faits des autres parties d'un texte découpé comptent aussi : une citation peut venir de la partie voisine.
    texts = {i for x in chosen for i in x["ids"]}
    facts_by_text = defaultdict(list)
    for x in extracted:
        if texts.isdisjoint(x["ids"]):
            continue
        for step in ("extraction", "relecture"):
            if step == "extraction" or path_of(x, step).is_file():
                try:
                    for e in read_facts(path_of(x, step)):
                        facts_by_text[e["message"]].append(e)
                except ValueError as exc:
                    errors.append(f"{x['lot']} ({step}) : {exc}")
    if errors:
        print("\n".join(errors) + "\nContrôle non effectué : rien n'a été écrit.")
        return 1
    if not chosen:
        print("Aucun lot extrait : rien n'a été écrit.")
        return 0

    rows = [r for x in chosen for r in check_lot(x, corpus, facts_by_text, args.strict)]
    folder = args.sortie or args.faits
    folder.mkdir(parents=True, exist_ok=True)
    fields = ["lot", "message", "nature", "image", "passage", "valeur"]
    for name, content in (
            (RESULT, "".join(json.dumps({c: r[c] for c in fields}, ensure_ascii=False) + "\n" for r in rows)),
            (REPORT, write_report(chosen, rows))):
        (folder / name).write_text(content, encoding="utf-8", newline="\n")
    count = Counter(r["nature"] for r in rows)
    flagged = list(dict.fromkeys(r["lot"] for r in rows))
    print(f"{len(chosen)} lot(s) contrôlé(s), {len(flagged)} signalé(s) : {count['nombre']} nombre(s) non couvert(s), "
          f"{count['cote']} cote(s) non reprise(s).")
    if flagged:
        print("Lots signalés : " + ", ".join(flagged))
    print(f"Écrits : {RESULT} et {REPORT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
