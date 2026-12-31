"""Contrôle les faits extraits lot par lot, puis les fusionne et écrit le rapport (étape 1.6 B).

Lit sources/faits/lots/index.jsonl, les textes et images du corpus (reconstruits comme dans les lots), et les fichiers
extraction/lot-NNN.jsonl et relecture/lot-NNN.jsonl de sources/faits/.
Si tout est conforme, écrit faits.jsonl, rapport-1.6.md et remarques.md dans sources/faits/.
Bibliothèque standard seulement, aucun accès réseau, sortie déterministe.
Usage (depuis la racine du projet) :
    python -I -X utf8 outils/analyse/valider_faits.py --lot 7 12                      contrôler l'extraction de ces lots
    python -I -X utf8 outils/analyse/valider_faits.py --passe relecture --lot 7       contrôler leur relecture
    python -I -X utf8 outils/analyse/valider_faits.py --partiel                       fusionner les lots déjà extraits
    python -I -X utf8 outils/analyse/valider_faits.py                                 tout contrôler, puis fusionner
Code de sortie : 0 si conforme, 1 sinon.
"""
import argparse
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

# Avec -I, Python n'ajoute pas le dossier du script aux chemins d'import.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_lots_faits import (  # noqa: E402
    FOLDER, NOT_RETRIEVED, OUTPUT, SERIES, check_coverage, load_corpus, load_nomenclature,
    sheet_lines)
from preparer_lots_images import ranges  # noqa: E402
from preparer_lots import wrap  # noqa: E402
from valider_etiquettes import THEMES, not_allowed, one_line, read_jsonl, show, unique_keys  # noqa: E402
from valider_nomenclature import check_quote, comparable, normalize, show_text  # noqa: E402

# Schéma : docs/projet/briefs/1.6-extraction-faits.md, « Schéma d'un fait ».
FIELDS = ["message", "type", "element", "element_lie", "theme", "enonce", "grandeur", "valeur", "valeur_max", "unite",
          "precision", "calcul", "statut", "variante", "condition", "origine", "image", "visuel", "citation", "remarque"]
NUMBERS = ["valeur", "valeur_max"]
NONE = "aucun"
TYPES = ["grandeur", "hypothese_calcul", "exigence", "description", "relation", "fonction", "fonctionnement",
         "justification", "nom", "changement", "question_ouverte", NONE]
VALUE_TYPES = ["grandeur", "hypothese_calcul", "changement"]   # les seuls à porter une valeur ; `grandeur` l'exige
STATUSES = ["affirme", "envisage", "abandonne", "ancien", "fiction", "tiers"]
ORIGINS = ["texte", "image", "texte_et_image"]
OWN_SOURCES = ["auteur", "incertaine"]           # provenances d'une image qui donne des faits par elle-même
VALUE_FIELDS = ["texte_lisible", "cotes"]        # lignes d'un bloc d'image d'où peut venir une valeur
PRECISIONS = ["exacte", "arrondie", "ordre_de_grandeur", "borne_min", "borne_max"]
DESIGN_THEMES = THEMES[:THEMES.index("bilan_masse") + 1]
NEW = "nouveau:"
QUOTE_MAX = 300
REMARK_MAX = 10          # faits d'un lot portant la même remarque, avant avertissement
IMAGE_FACTS_MAX = 70     # faits d'origine image pour une même image, avant avertissement
STEPS = ["extraction", "relecture"]
REPORT, REMARKS = "rapport-1.6.md", "remarques.md"
PRONOUN = re.compile(r"(?:il|elle|ils|elles|celui-ci|celle-ci|ceux-ci|celles-ci)\b", re.I)
# Comparés à la forme que rend normalize(), qui ôte accents, majuscules et « s » final (« foi », « san »).
BAD_UNIT = re.compile(r"(?:rendement|ratio|sans? unite)$|(?:foi|fois|du|de la)\b")
UNITLESS = re.compile(r"(?:rapport|rendement|facteur|densite|part|nombre)\b")
SCALE_BAR = "barre d'echelle"


# Textes où chercher les citations

def value_passages(sheet):
    """Les lignes `texte_lisible` et `cotes` d'un bloc d'image, telles que le lot les montre."""
    if sheet is None or sheet["utilite"] == 0:   # hors propos : le bloc ne montre pas ces lignes
        return ""
    kept = {c: v if c in VALUE_FIELDS else [] if isinstance(v, list) else "" for c, v in sheet.items()}
    return comparable(wrap("\n".join(sheet_lines(kept, []))))


def quote_spaces(text):
    """Passages citables d'un texte, prêts à comparer : le texte, les citations d'autrui, chaque bloc d'image."""
    # La ligne de titre d'un bloc d'image est un délimiteur, pas un passage.
    return {"serie": text["serie"], "text": comparable(text["body"]), "others": comparable(text["quoted"]),
            "images": {n: "" if i["sheet"] is None else comparable(i["block"].partition("\n")[2])
                       for n, i in text["images"].items()},
            "sheets": {n: i["sheet"] for n, i in text["images"].items()},
            "values": {n: value_passages(i["sheet"]) for n, i in text["images"].items()}}


class Vocabulary:
    def __init__(self):
        elements, phases = load_nomenclature()
        self.names = {e["id"]: e["nom"] for e in elements + phases}
        self.known = {}
        for e in elements + phases:
            for name in (e["id"].replace("_", " "), e["nom"], *e.get("alias", [])):
                self.known.setdefault(normalize(name), e["id"])


# Contrôle d'un fait

def is_number(value):
    return type(value) in (int, float) and math.isfinite(value)   # type() : true vaudrait 1


def check_types(e):
    errors = [f"champ manquant : {c}" for c in FIELDS if c not in e]
    errors += [f"champ inconnu : {show(c)}" for c in e if c not in FIELDS]
    for c in FIELDS:
        if c not in e:
            continue
        v = e[c]
        if c in NUMBERS:
            if v is not None and not is_number(v):
                errors.append(f"{c} : {show(v)} (attendu un nombre sans guillemets, ou null)")
        elif c == "image":
            if v is not None and type(v) is not int:
                errors.append(f"image : {show(v)} (attendu le N du bloc IMAGE N, sans guillemets, ou null)")
        elif c == "visuel":
            if type(v) is not bool:
                errors.append(f"visuel : {show(v)} (attendu true ou false, sans guillemets)")
        elif not isinstance(v, str):
            errors.append(f"{c} : une chaîne est attendue, reçu {show(v)}")
    return errors


def check_none(e):
    """Ligne `aucun` : seuls `message`, `type` et `enonce` sont remplis."""
    errors = [f"{c} : {show(e[c])}, attendu vide (null pour valeur, valeur_max et image, false pour visuel) "
              f"pour le type {NONE}" for c in FIELDS
              if c not in ("message", "type", "enonce") and e[c] is not None and e[c] is not False and e[c] != ""]
    return errors + ([] if e["enonce"].strip() else ["enonce : vide (dire pourquoi le message ne donne aucun fait)"])


def check_element(field, value, vocabulary):
    if value in vocabulary.names or (value.startswith(NEW) and value[len(NEW):].strip()):
        return []
    if value.lower().startswith("nouveau"):
        return [f"{field} : {show(value)} mal formé (attendu {NEW}<nom>)"]
    ids = list(vocabulary.names)
    error = not_allowed(field, value, ids)
    alias = vocabulary.known.get(normalize(value)) if value.strip() else None
    return [f"{field} : {show_text(value[:80])} inconnu de la nomenclature ("
            + (f"écrire {alias}" if alias else error.rpartition("(")[2].rstrip(")") if "proche" in error
               else f"attendu un identifiant, ou {NEW}<nom>") + ")"]


def check_values(e):
    errors = []
    if e["type"] == "grandeur" and e["valeur"] is None:
        errors.append("valeur : null alors que le type est grandeur (quantité vague : type description)")
    if e["type"] not in VALUE_TYPES and e["valeur"] is not None:
        errors.append(f"valeur : {show(e['valeur'])}, attendu null pour le type {e['type']} "
                      f"(seuls {', '.join(VALUE_TYPES)} portent une valeur ; le nombre a son propre fait)")
    if e["valeur"] is not None:
        errors += [f"{c} : vide alors que valeur est remplie" for c in ("grandeur", "precision") if not e[c].strip()]
    elif e["valeur_max"] is not None:
        errors.append("valeur_max : remplie alors que valeur vaut null")
    return errors


def check_provenance(n, sheet):
    """Une image ne donne un fait par elle-même que si elle est de l'auteur, ou peut-être de lui (règle 22)."""
    if sheet["utilite"] == 0:
        return [f"image : le bloc IMAGE {n} est hors propos, il ne donne pas de fait d'origine image"]
    if sheet["provenance"] not in OWN_SOURCES:
        return [f"image : le bloc IMAGE {n} est de provenance {sheet['provenance']}, il ne donne pas de fait d'origine "
                "image (si le texte de l'auteur reprend l'image pour l'arche : origine texte_et_image, citation du texte)"]
    return []


def check_origin(e, spaces):
    """L'image désignée doit exister, et la citation être un passage exact de l'endroit que dit l'origine."""
    errors, image, quote = [], e["image"], comparable(e["citation"])
    if len(e["citation"]) > QUOTE_MAX:
        errors.append(f"citation : {len(e['citation'])} caractères, {QUOTE_MAX} au plus")
    if not quote:
        errors.append("citation : vide")
    if spaces["serie"] == "pdf":
        if image is not None:
            errors.append(f"image : {show(image)}, attendu null pour la série pdf")
        return errors + (check_quote(e["citation"], (spaces["text"], "")) if quote else [])

    images, usable = spaces["images"], False
    if image is not None and image not in images:
        errors.append(f"image : ce message n'a pas de bloc IMAGE {image} "
                      f"(blocs : {', '.join(map(str, images)) or 'aucun'})")
    elif image is not None and e["origine"] == "texte":
        errors.append("image : remplie alors que l'origine est texte (attendu null, ou l'origine texte_et_image)")
    elif image is None and e["origine"] in ("image", "texte_et_image"):
        errors.append(f"image : null alors que l'origine est {e['origine']}")
    elif image is not None and not images[image]:
        errors.append(f"image : le bloc IMAGE {image} n'a pas de description ({NOT_RETRIEVED})")
    elif e["origine"] == "image" and check_provenance(image, spaces["sheets"][image]):
        errors += check_provenance(image, spaces["sheets"][image])
    else:
        usable = True
    if not quote or (e["origine"] == "image" and not usable):
        return errors
    if e["origine"] == "image":
        found = check_quote(e["citation"], (images[image], ""))
        where = [f"le bloc IMAGE {n}" for n, block in images.items() if quote in block]
        where += ["le bloc TEXTE"] if quote in spaces["text"] else []
        if found and where:
            found = [f"citation : absente du bloc IMAGE {image}, mais présente dans {', '.join(where)}"]
        if not found and e["valeur"] is not None and quote not in spaces["values"][image]:
            found = [f"valeur : {show(e['valeur'])}, mais la citation ne vient ni de `cotes` ni de `texte_lisible` "
                     f"du bloc IMAGE {image} (citer la cote ; une proportion lue sur le dessin est une description, "
                     "valeur null)"]
        return errors + [x.replace("dans le message", f"dans le bloc IMAGE {image}").replace("du message", "du bloc")
                         .replace("message :", "bloc :") for x in found]
    found = check_quote(e["citation"], (spaces["text"], spaces["others"]))
    where = [f"IMAGE {n}" for n, block in images.items() if quote in block]
    if found and where and quote not in spaces["others"]:
        found = [f"citation : absente du bloc TEXTE, mais présente dans le bloc {', '.join(where)} "
                 "(origine image, ou citer le texte)"]
    return errors + found


def check_fact(e, ids, spaces, vocabulary):
    if not isinstance(e, dict):
        return ["un objet JSON est attendu"]
    errors = check_types(e)
    if isinstance(e.get("message"), str) and e["message"] not in ids:
        errors.append(f"message : {show(e['message'])} n'appartient pas à ce lot")
    if e.get("type") not in TYPES and "type" in e:
        errors.append(not_allowed("type", e["type"], TYPES))
    if errors:   # les contrôles suivants supposent des champs présents et du bon genre
        return errors
    if e["type"] == NONE:
        return check_none(e)
    for field, allowed in (("statut", STATUSES), ("origine", ORIGINS), ("theme", DESIGN_THEMES)):
        if e[field] not in allowed:
            errors.append(not_allowed(field, e[field], allowed))
    if e["precision"] and e["precision"] not in PRECISIONS:
        errors.append(not_allowed("precision", e["precision"], PRECISIONS))
    errors += check_element("element", e["element"], vocabulary)
    if e["type"] == "relation":
        errors += check_element("element_lie", e["element_lie"], vocabulary) if e["element_lie"].strip() \
            else ["element_lie : vide alors que le type est relation"]
    elif e["element_lie"]:
        errors.append(f"element_lie : {show(e['element_lie'])}, attendu vide pour le type {e['type']}")
    if not e["enonce"].strip():
        errors.append("enonce : vide")
    return errors + check_values(e) + (check_origin(e, spaces[e["message"]]) if e["origine"] in ORIGINS else [])


def find_warnings(e, vocabulary):
    """Maladresses probables d'un fait conforme : à relire, sans bloquer."""
    if e["type"] == NONE:
        return []
    warnings = []
    if e["type"] == "grandeur" and not e["unite"].strip() and not UNITLESS.match(normalize(e["grandeur"])):
        warnings.append("unité vide pour une grandeur")
    if BAD_UNIT.match(normalize(e["unite"])):
        warnings.append(f"unité douteuse : {show_text(e['unite'])} (nombre pur : unité vide, `grandeur` dit de quoi)")
    if e["statut"] == "abandonne" and e["type"] in ("justification", "exigence"):
        warnings.append(f"statut abandonne pour le type {e['type']} (option écartée d'emblée : affirme)")
    if any(SCALE_BAR in normalize(e[c]) for c in ("enonce", "grandeur")):
        warnings.append("barre d'échelle : convention du dessin, pas un fait sur l'arche")
    if e["valeur"] is None:
        filled = [c for c in ("unite", "precision") if e[c].strip()]
        warnings += [f"{' et '.join(filled)} sans valeur"] if filled else []
    elif e["valeur_max"] is not None and e["valeur_max"] <= e["valeur"]:
        warnings.append("valeur_max n'est pas plus grande que valeur")
    if len(e["enonce"].strip()) < 20:
        warnings.append(f"énoncé très court : {show_text(e['enonce'])}")
    if PRONOUN.match(e["enonce"].strip()):
        warnings.append("énoncé qui commence par un pronom")
    for field in ("element", "element_lie"):
        if e[field].startswith(NEW):
            known = vocabulary.known.get(normalize(e[field][len(NEW):]))
            warnings += [f"{field} : {show_text(e[field])} est un nom ou un alias de {known}"] if known else []
    return warnings


def find_lot_warnings(facts):
    """[(ligne, message, avertissement)] pour ce qui se voit à l'échelle du lot ; la ligne est celle du premier cas."""
    remarks, images = {}, {}
    for n, e in facts:
        if e["remarque"].strip():
            remarks.setdefault(comparable(e["remarque"]), []).append((n, e["message"]))
        if e["origine"] == "image" and e["image"] is not None:
            images.setdefault((e["message"], e["image"]), []).append((n, e["message"]))
    warnings = [(*where[0], f"même remarque sur {len(where)} faits du lot : {show_text(remark[:80])}")
                for remark, where in remarks.items() if len(where) > REMARK_MAX]
    return warnings + [(*where[0], f"{len(where)} faits d'origine image pour l'IMAGE {image} : le dessin est trop détaillé")
                       for (_, image), where in images.items() if len(where) > IMAGE_FACTS_MAX]


# Contrôle d'un fichier

def reject_constant(name):
    raise ValueError(f"{name} n'est pas un nombre JSON")


def fact_key(e):
    return e["message"], comparable(e["citation"]), comparable(e["enonce"])


def check_lot(path, row, spaces, vocabulary, step="extraction", extracted=None):
    """Renvoie (faits conformes avec leur numéro de ligne, erreurs) pour le fichier d'un lot.

    `extracted` : faits déjà extraits du même lot, pour contrôler une relecture.
    """
    try:
        text = path.read_bytes().decode("utf-8-sig")
    except FileNotFoundError:
        return [], ["fichier absent" + (" (une relecture sans ajout demande un fichier vide)" if step == "relecture" else "")]
    except UnicodeDecodeError as exc:
        return [], [f"le fichier n'est pas en UTF-8 (octet {exc.start})"]
    already = {fact_key(e): n for n, e in extracted or []}
    facts, errors, seen, lines, empty = [], [], {}, {}, {}
    # split("\n") et non splitlines(), qui couperait aussi sur des caractères permis dans une chaîne JSON.
    for n, line in enumerate(text.split("\n"), 1):
        if not line.strip():
            continue
        try:
            e = json.loads(line, object_pairs_hook=unique_keys, parse_constant=reject_constant)
            json.dumps(e, ensure_ascii=False).encode("utf-8")   # demi-caractère \ud800 : impossible à réécrire
        except (ValueError, RecursionError) as exc:
            errors.append(f"ligne {n} : JSON illisible ({exc})")
            continue
        ident = e.get("message") if isinstance(e, dict) else None
        known = isinstance(ident, str) and ident in row["ids"]
        place = f"ligne {n}, {ident if known else 'message ' + show(ident)}"
        if known:   # même fautive, la ligne compte : le message n'est pas signalé en plus comme oublié
            lines.setdefault(ident, []).append(n)
            if e.get("type") == NONE:
                empty.setdefault(ident, []).append(n)
        found = check_fact(e, row["ids"], spaces, vocabulary)
        if not found:
            key = fact_key(e)
            if step == "relecture" and e["type"] == NONE:
                found.append(f"type {NONE} : sans objet en relecture, n'écrire que ce qui manque")
            elif key in seen:
                found.append(f"doublon : répète la ligne {seen[key]} (même message, même citation, même énoncé)")
            elif key in already:
                found.append(f"déjà présent dans l'extraction de ce lot (ligne {already[key]})")
            seen.setdefault(key, n)
            facts.append((n, e))
        errors += [f"{place} : {x}" for x in found]
    if step == "extraction":
        errors += [f"message sans aucune ligne : {i}" for i in row["ids"] if i not in lines]
        errors += [f"{i} : ligne {NONE} ({', '.join(map(str, where))}) alors que le message a d'autres lignes"
                   for i, where in empty.items() if len(lines[i]) > 1]
    return facts, errors


# Fusion

def find_page(quote, body):
    """Page de la lecture où commence la citation ; None avant la première page ou après la dernière."""
    needle, position, page, spots = comparable(quote), 0, None, []
    pieces = re.split(r"^(?=## )", body, flags=re.M)
    for piece in pieces:
        m = re.match(r"## Page (\d+)\b", piece)
        page = int(m[1]) if m else None
        spots.append((position, page))
        position += len(comparable(piece)) + 1 if comparable(piece) else 0
    start = comparable(body).index(needle)
    return [p for begin, p in spots if begin <= start][-1]


def merge(chosen, read, corpus):
    """Une ligne par fait. Une ligne `aucun` disparaît si le message a un fait ailleurs (autre partie, relecture)."""
    with_fact = {e["message"] for facts in read.values() for _, e in facts if e["type"] != NONE}
    kept, seen_none = [], set()
    for x in chosen:
        for step in STEPS:
            for _, e in read.get((x["lot"], step), []):
                if e["type"] == NONE and (e["message"] in with_fact or e["message"] in seen_none):
                    continue
                if e["type"] == NONE:   # texte en plusieurs parties, toutes sans fait : une ligne suffit
                    seen_none.add(e["message"])
                kept.append((x["lot"], step, e))
    rank, numbers = Counter(), {}
    for step in STEPS:   # l'extraction d'abord : une relecture ajoutée plus tard ne décale pas ses numéros
        for i, (_, s, e) in enumerate(kept):
            if s == step:
                rank[e["message"]] += 1
                numbers[i] = rank[e["message"]]
    rows = []
    for i, (lot, step, e) in enumerate(kept):
        text = corpus[e["message"]]
        image = text["images"][e["image"]] if e["image"] is not None else None
        rows.append({
            "id": f"{e['message']}-{numbers[i]:03d}", "source": text["serie"], "date": text["date"], "lot": lot,
            "passe": step, **{c: e[c] for c in FIELDS},
            "fichier_image": image["sheet"]["fichier"] if image else "",
            "image_contestee": bool(image and image["contested"]),
            "page": find_page(e["citation"], text["body"]) if text["serie"] == "pdf" and e["type"] != NONE else None,
            "attribution": text["attribution"]})
    return rows


def find_repeats(chosen, read):
    """Faits répétés d'un lot à l'autre : possible seulement pour un texte découpé en parties."""
    errors, seen = [], {}
    for x in chosen:
        for step in STEPS:
            for n, e in read.get((x["lot"], step), []):
                first = seen.setdefault(fact_key(e), (x["lot"], step, n))
                if first[0] != x["lot"] and e["type"] != NONE:
                    errors.append(f"{x['lot']} ({step}), ligne {n}, {e['message']} : doublon de {first[0]} "
                                  f"({first[1]}), ligne {first[2]}")
    return errors


# Rapport

def table(title, count, order):
    total = sum(count.values())
    return [f"| {title} | Faits | Part |", "|---|---:|---:|",
            *(f"| {k} | {count[k]} | {100 * count[k] / max(total, 1):.1f} % |" for k in order), ""]


def by_count(count):
    return sorted(count, key=lambda k: (-count[k], k))


def write_report(index, chosen, reviewed, rows, warnings, corpus, vocabulary):
    facts = [r for r in rows if r["type"] != NONE]
    covered = dict.fromkeys(i for x in chosen for i in x["ids"])
    silent = [r for r in rows if r["type"] == NONE]
    missing = [x for x in index if x not in chosen]
    r = ["# Rapport 1.6 — Extraction des faits", "",
         "Produit par `outils/analyse/valider_faits.py`, ne pas modifier à la main.", "",
         "## Couverture", "",
         f"- Lots extraits : {len(chosen)} sur {len(index)}",
         f"- Lots relus : {len(reviewed)}" + (f" ({ranges(int(x[4:]) for x in reviewed)})" if reviewed else ""),
         f"- Textes couverts : {len(covered)} sur {len(corpus)}",
         f"- Textes sans autre ligne que `{NONE}` : {len(silent)}",
         f"- Faits : {len(facts)}",
         f"- Faits qui servent à représenter l'arche (`visuel`) : {sum(e['visuel'] for e in facts)}, "
         f"soit {100 * sum(e['visuel'] for e in facts) / max(len(facts), 1):.1f} %",
         f"- Faits tirés d'une image contestée : {sum(e['image_contestee'] for e in facts)}",
         f"- Faits d'attribution incertaine : {sum(e['attribution'] == 'incertaine' for e in facts)}"]
    if missing:
        r.append(f"- Lots restant à extraire : {ranges(int(x['lot'][4:]) for x in missing)}")
    r += ["", f"Les tableaux ne comptent pas les lignes `{NONE}`.", ""]
    for title, column, field, order in (
            ("Par série", "Série", "source", list(SERIES)), ("Par passe", "Passe", "passe", STEPS),
            ("Par type", "Type", "type", TYPES[:-1]), ("Par statut", "Statut", "statut", STATUSES),
            ("Par origine", "Origine", "origine", ORIGINS), ("Par thème", "Thème", "theme", DESIGN_THEMES)):
        r += [f"## {title}", "", *table(column, Counter(e[field] for e in facts), order)]
    years = Counter(e["date"][:4] for e in facts)
    r += ["## Par année", "", *table("Année", years, sorted(years))]
    elements = Counter(e["element"] for e in facts)
    known = Counter({k: n for k, n in elements.items() if not k.startswith(NEW)})
    r += ["## Par élément", "", "Champ `element` seul ; les éléments nouveaux sont listés plus bas.", ""]
    r += table("Élément", known, by_count(known))
    unused = [f"`{i}`" for i in vocabulary.names if i not in known]
    r += [f"Éléments et phases de la nomenclature sans aucun fait ({len(unused)}) : {', '.join(unused) or 'aucun'}.", ""]
    groups, spellings = Counter(), {}
    for e in facts:
        for field in ("element", "element_lie"):
            if e[field].startswith(NEW):
                name = " ".join(e[field][len(NEW):].split())
                key = normalize(name)
                groups[key] += 1
                spellings.setdefault(key, Counter())[name] += 1
    r += [f"## Éléments nouveaux ({len(groups)})", "",
          "Regroupés sans tenir compte de la casse, des accents, des tirets ni du pluriel simple ; "
          "`element` et `element_lie` confondus.", ""]
    r += (["| Nom | Faits | Autres graphies |", "|---|---:|---|"]
          + [f"| {one_line(by_count(spellings[k])[0])} | {groups[k]} | {one_line(', '.join(by_count(spellings[k])[1:]))} |"
             for k in by_count(groups)]) if groups else ["Aucun."]
    remarks = sum(bool(e["remarque"].strip()) for e in facts)
    r += ["", "## Remarques", "", f"{remarks} fait(s) portent une remarque : voir `{REMARKS}`.", "",
          f"## Avertissements du validateur ({len(warnings)})", ""]
    r += [f"- {lot} ({step}), ligne {n}, `{ident}` : {one_line(w)}" for lot, step, n, ident, w in warnings] or ["Aucun."]
    return "\n".join(r) + "\n"


def write_remarks(rows):
    noted = [r for r in rows if r["remarque"].strip()]
    lines = ["# Remarques portées par les faits", "",
             "Produit par `outils/analyse/valider_faits.py`, ne pas modifier à la main.", "",
             f"{len(noted)} fait(s), dans l'ordre de la base.", ""]
    lines += [f"- `{r['id']}` ({r['date'][:10]}, `{one_line(r['element'])}`) — {one_line(r['enonce'])} "
              f"**Remarque :** {one_line(r['remarque'])}" for r in noted] or ["Aucune."]
    return "\n".join(lines) + "\n"


# Déroulement

def load_context():
    """Index, corpus, passages citables et vocabulaire ; l'index doit couvrir exactement le corpus."""
    redo = "relancer outils/analyse/preparer_lots_faits.py"
    if not (OUTPUT / "index.jsonl").is_file():
        sys.exit(f"Index absent : {redo}")
    index = read_jsonl(OUTPUT / "index.jsonl")
    corpus, _ = load_corpus()
    items = [[(x["parties"]["id"], x["parties"]["rang"], x["parties"]["nombre"])] if "parties" in x
             else [(i, 1, 1) for i in x["ids"]] for x in index]
    try:
        check_coverage([(0, "", i) for i in items], corpus)
    except SystemExit:
        sys.exit(f"Les lots ne correspondent plus au corpus : {redo}")
    return index, corpus, {i: quote_spaces(t) for i, t in corpus.items()}, Vocabulary()


def choose_lots(index, numbers):
    wanted = {f"lot-{n:03d}" for n in numbers}
    unknown = wanted - {x["lot"] for x in index}
    if unknown:
        sys.exit("Lot inconnu : " + ", ".join(sorted(unknown)))
    return [x for x in index if x["lot"] in wanted]


def main():
    p = argparse.ArgumentParser(description="Contrôle et fusion des faits de l'étape 1.6.")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement, sans fusionner")
    p.add_argument("--passe", choices=STEPS, help="passe à contrôler, sans fusionner (défaut avec --lot : extraction)")
    p.add_argument("--partiel", action="store_true", help="fusionner les lots extraits sans attendre les autres")
    p.add_argument("--faits", type=Path, default=FOLDER, metavar="DOSSIER",
                   help="dossier qui contient extraction/ et relecture/ (pour un essai)")
    p.add_argument("--sortie", type=Path, default=FOLDER, metavar="DOSSIER",
                   help="dossier de la fusion et du rapport (défaut : sources/faits)")
    args = p.parse_args()
    check_only = bool(args.lot or args.passe)
    if check_only and args.partiel:
        p.error("--lot et --passe contrôlent sans fusionner : ne pas y joindre --partiel")
    # Fusionner un essai dans le dossier par défaut écraserait la vraie base.
    if not check_only and args.faits.resolve() != FOLDER.resolve() and args.sortie.resolve() == FOLDER.resolve():
        p.error("--faits exige --sortie, vers un autre dossier que sources/faits")

    index, corpus, spaces, vocabulary = load_context()
    chosen = choose_lots(index, args.lot) if args.lot else index
    path_of = lambda x, step: args.faits / step / f"{x['lot']}.jsonl"  # noqa: E731
    if args.partiel:
        chosen = [x for x in index if path_of(x, "extraction").is_file()]
        print(f"Lots restant à extraire : {ranges(int(x['lot'][4:]) for x in index if x not in chosen) or 'aucun'}.")

    if check_only:
        steps = {x["lot"]: [args.passe or "extraction"] for x in chosen}
    else:   # la relecture peut ne porter que sur un échantillon : seuls les fichiers présents sont fusionnés
        steps = {x["lot"]: ["extraction"] + ["relecture"] * path_of(x, "relecture").is_file() for x in chosen}

    read, warnings, faulty, total = {}, [], 0, 0
    for x in chosen:
        for step in steps[x["lot"]]:
            extracted, before = None, []
            if step == "relecture":
                extracted, _ = check_lot(path_of(x, "extraction"), x, spaces, vocabulary)
                if not path_of(x, "extraction").is_file():
                    before = ["extraction du même lot absente : la relecture la suppose faite"]
            facts, errors = check_lot(path_of(x, step), x, spaces, vocabulary, step, extracted)
            errors = before + errors
            if errors:
                faulty, total = faulty + 1, total + len(errors)
                print(f"{x['lot']} ({step}) : {len(errors)} erreur(s)")
                print("".join(f"  - {e}\n" for e in errors))
                continue
            read[x["lot"], step] = facts
            if check_only:
                count = sum(e["type"] != NONE for _, e in facts)
                silent = len(facts) - count
                print(f"{x['lot']} ({step}) : conforme ({count} fait(s)"
                      + (f", {silent} message(s) sur {len(x['ids'])} sans fait)" if step == "extraction" else ")"))
            found = [(n, e["message"], w) for n, e in facts for w in find_warnings(e, vocabulary)]
            for n, ident, w in found + find_lot_warnings(facts):
                warnings.append((x["lot"], step, n, ident, w))
                print(f"  avertissement, {x['lot']} ({step}), ligne {n}, {ident} : {w}")
    if not args.lot:
        known = {x["lot"] for x in index}
        extracted_lots = {f.stem for f in (args.faits / "extraction").glob("*.jsonl")}
        for step in [args.passe] if args.passe else STEPS:
            for f in sorted((args.faits / step).glob("*")):
                reason = "ne correspond à aucun lot" if f.suffix != ".jsonl" or f.stem not in known else \
                    "relecture d'un lot non extrait" if step == "relecture" and not args.passe \
                    and f.stem not in extracted_lots else ""
                if reason:
                    faulty, total = faulty + 1, total + 1
                    print(f"{step}/{f.name} : fichier en trop, {reason}\n")
    if not check_only and not faulty:
        repeats = find_repeats(chosen, read)
        if repeats:
            faulty, total = len({x[:7] for x in repeats}), len(repeats)
            print("".join(f"{e}\n" for e in repeats))

    if faulty:
        print(f"{total} erreur(s) dans {faulty} fichier(s), pour {len(chosen)} lot(s) contrôlé(s)."
              + ("" if check_only else " Fusion non effectuée : une fusion antérieure éventuelle n'est pas à jour."))
        return 1
    print(f"{len(chosen)} lot(s) conforme(s), {sum(e['type'] != NONE for f in read.values() for _, e in f)} faits, "
          f"{len(warnings)} avertissement(s).")
    if check_only:
        return 0
    if not chosen:
        print("Aucun fait à fusionner : rien n'a été écrit.")
        return 1

    rows = merge(chosen, read, corpus)
    reviewed = [x["lot"] for x in chosen if (x["lot"], "relecture") in read]
    args.sortie.mkdir(parents=True, exist_ok=True)
    for name, content in (
            ("faits.jsonl", "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows)),
            (REPORT, write_report(index, chosen, reviewed, rows, warnings, corpus, vocabulary)),
            (REMARKS, write_remarks(rows))):
        (args.sortie / name).write_text(content, encoding="utf-8", newline="\n")
    print(f"Écrits : faits.jsonl ({len(rows)} lignes), {REPORT} et {REMARKS}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
