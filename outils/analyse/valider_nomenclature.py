"""Contrôle le relevé de nomenclature lot par lot, puis le fusionne et écrit son rapport (étape 1.6 A).

Lit sources/faits/nomenclature/lots/ et sources/faits/nomenclature/lot-NNN.jsonl.
Si tout est conforme, écrit releve.jsonl et rapport.md dans sources/faits/nomenclature/.
Bibliothèque standard seulement, aucun accès réseau.
Usage (depuis la racine du projet) :
    python -I -X utf8 outils/analyse/valider_nomenclature.py            tout contrôler, puis fusionner
    python -I -X utf8 outils/analyse/valider_nomenclature.py --lot 2    contrôler ce lot seulement
Code de sortie : 0 si conforme, 1 sinon.
"""
import argparse
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

# Avec -I, Python n'ajoute pas le dossier du script aux chemins d'import.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from valider_etiquettes import not_allowed, read_jsonl, show, unique_keys, one_line  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
HFR = ROOT / "sources" / "hfr"
FOLDER = ROOT / "sources" / "faits" / "nomenclature"
LOTS = FOLDER / "lots"
FLAG = "nomme_element"

# Schéma : docs/projet/briefs/1.6-extraction-faits.md, section A.
CATEGORIES = ["structure", "propulsion", "habitat", "systeme", "lieu", "vaisseau", "phase", "vocabulaire"]
FIELDS = ["nom", "variantes", "categorie", "definition", "fait_partie_de", "message", "citation", "remarque"]
REQUIRED = ["nom", "definition", "message", "citation"]
QUOTE_MAX = 300

TYPOGRAPHY = str.maketrans({"’": "'", "‘": "'", "“": '"', "”": '"', "…": "..."})


def comparable(text):
    """Neutralise ce que la recopie depuis le lot peut changer sans changer le passage."""
    text = unicodedata.normalize("NFC", text).translate(TYPOGRAPHY).replace("↪", " ")
    return " ".join(text.split())


def read_lot(path):
    """Renvoie {identifiant: (texte du message, citations d'autres participants)}, prêts à comparer."""
    messages = {}
    content = path.read_text(encoding="utf-8")
    for m in re.finditer(r"^━━━━ MESSAGE (t\d+) .*?\n(.*?)^━━━━ FIN \1$", content, re.M | re.S):
        before, _, rest = m[2].partition("━━ TEXTE\n")
        text = re.split(r"^━━ ", rest, maxsplit=1, flags=re.M)[0]
        messages[m[1]] = comparable(text), comparable(re.sub(r"^> ?", "", before, flags=re.M))
    return messages


def check_quote(quote, message):
    text, others = message
    needle = comparable(quote)
    if needle in text:
        return []
    if needle in others:
        return ["citation : le passage vient d'une citation d'un autre participant, pas du texte de l'auteur"]
    # Plus long début retrouvé : montre à celui qui corrige où la recopie s'écarte du message.
    low, high = 0, len(needle)
    while low < high:
        middle = (low + high + 1) // 2
        low, high = (middle, high) if needle[:middle] in text else (low, middle - 1)
    if low < 10:
        return ["citation : passage introuvable dans le message"]
    end = text.index(needle[:low]) + low
    start = max(0, low - 30)
    return [f"citation : s'écarte du message après {show_text(needle[start:low])} ; "
            f"message : {show_text(text[end:end + 30])}, citation : {show_text(needle[low:low + 30])}"]


def show_text(text):
    """Extrait lisible : accents gardés, caractères de contrôle échappés."""
    return "« " + "".join(c if c.isprintable() else ascii(c)[1:-1] for c in text) + " »"


def check_entry(e, lot):
    if not isinstance(e, dict):
        return ["un objet JSON est attendu"]
    errors = [f"champ manquant : {c}" for c in FIELDS if c not in e]
    errors += [f"champ inconnu : {show(c)}" for c in e if c not in FIELDS]
    for field in FIELDS:
        if field not in e or field in ("variantes", "categorie"):
            continue
        if not isinstance(e[field], str):
            errors.append(f"{field} : une chaîne est attendue, reçu {show(e[field])}")
        elif field in REQUIRED and not comparable(e[field]):
            errors.append(f"{field} : vide")
    if "categorie" in e and e["categorie"] not in CATEGORIES:
        errors.append(not_allowed("categorie", e["categorie"], CATEGORIES))
    if "variantes" in e:
        v = e["variantes"]
        if not isinstance(v, list) or not all(isinstance(x, str) and x.strip() for x in v):
            errors.append(f"variantes : une liste de chaînes non vides est attendue, reçu {show(v)}")
    message, quote = e.get("message"), e.get("citation")
    if isinstance(quote, str) and len(quote) > QUOTE_MAX:
        errors.append(f"citation : {len(quote)} caractères, {QUOTE_MAX} au plus")
    if isinstance(message, str) and message.strip():
        if message not in lot:
            errors.append(f"message : {show(message)} n'appartient pas à ce lot")
        elif isinstance(quote, str) and comparable(quote):
            errors += check_quote(quote, lot[message])
    return errors


def check_lot(path, lot):
    """Renvoie (lignes du relevé, erreurs) pour un fichier de lot."""
    try:
        text = path.read_bytes().decode("utf-8-sig")
    except FileNotFoundError:
        return [], ["fichier absent (un lot sans aucun nom demande un fichier vide)"]
    except UnicodeDecodeError as exc:
        return [], [f"le fichier n'est pas en UTF-8 (octet {exc.start})"]
    entries, errors, seen = [], [], {}
    for n, line in enumerate(text.split("\n"), 1):
        if not line.strip():
            continue
        try:
            e = json.loads(line, object_pairs_hook=unique_keys)
        except (ValueError, RecursionError) as exc:
            errors.append(f"ligne {n} : JSON illisible ({exc})")
            continue
        name = e.get("nom") if isinstance(e, dict) else None
        found = check_entry(e, lot)
        errors += [f"ligne {n}, nom {show(name)} : {x}" for x in found]
        if not found:
            entry_key = (comparable(e["nom"]), e["message"], comparable(e["citation"]))
            if entry_key in seen:
                errors.append(f"ligne {n}, nom {show(name)} : répète la ligne {seen[entry_key]}")
            seen.setdefault(entry_key, n)
            entries.append(e)
    return entries, errors


def normalize(name):
    """Forme de regroupement : minuscules, sans accents, espaces et tirets unifiés, pluriel simple retiré."""
    text = comparable(name).lower().replace("œ", "oe").replace("æ", "ae")
    text = "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))
    words = re.sub(r"[\s\-‐‑–—\"«»]+", " ", text).split()
    return " ".join(m[:-1] if len(m) > 3 and re.search(r"([^s]s|[ae]ux)$", m) else m for m in words)


def write_report(entries, dates, ids):
    groups = defaultdict(list)
    for e in entries:
        groups[normalize(e["nom"])].append(e)
    order = sorted(groups, key=lambda g: (-len(groups[g]), g))
    readable = lambda texts: ", ".join(one_line(t) for t in texts)  # noqa: E731
    place = lambda e: f"`{e['message']}`, {dates[e['message']][:10]}"  # noqa: E731

    r = ["# Relevé de nomenclature", "",
         "Produit par `outils/analyse/valider_nomenclature.py`, ne pas modifier à la main.", "",
         f"- Lignes : {len(entries)}", f"- Noms distincts après normalisation : {len(groups)}",
         f"- Messages ayant donné au moins un nom : {len({e['message'] for e in entries})} sur {len(ids)}", "",
         "## Par catégorie", "", "| Catégorie | Lignes |", "|---|---:|"]
    categories = Counter(e["categorie"] for e in entries)
    r += [f"| {c} | {categories[c]} |" for c in CATEGORIES]
    r += ["", "## Noms", "",
          "Regroupés sans tenir compte de la casse, des accents, des tirets ni du pluriel simple. "
          "Le nom affiché est la graphie la plus fréquente.", "",
          "| Nom | Lignes | Catégories | Premier message | Dernier message | Autres graphies | Variantes |",
          "|---|---:|---|---|---|---|---|"]
    for g in order:
        es = groups[g]
        spellings = [n for n, _ in Counter(" ".join(e["nom"].split()) for e in es).most_common()]
        variants = dict.fromkeys(" ".join(v.split()) for e in es for v in e["variantes"])
        cats = Counter(e["categorie"] for e in es).most_common()
        r.append(f"| {one_line(spellings[0])} | {len(es)} | "
                 + ", ".join(c if len(cats) == 1 else f"{c} ({n})" for c, n in cats)
                 + f" | {place(es[0])} | {place(es[-1])} | {readable(spellings[1:])} | "
                 + f"{readable(v for v in variants if v not in spellings)} |")
    singles = [groups[g][0] for g in sorted(groups) if len(groups[g]) == 1]
    r += ["", f"## Noms à une seule occurrence ({len(singles)})", ""]
    r += [f"- {one_line(e['nom'])} ({place(e)}) — {one_line(e['definition'])}" for e in singles] or ["Aucun."]
    remarks = [e for e in entries if e["remarque"].strip()]
    r += ["", f"## Remarques ({len(remarks)})", ""]
    r += [f"- {one_line(e['nom'])} ({place(e)}) — {one_line(e['remarque'])}" for e in remarks] or ["Aucune."]
    recorded = {e["message"] for e in entries}
    silent = [i for i in ids if i not in recorded]
    r += ["", f"## Messages sans aucun nom relevé ({len(silent)})", "",
          ", ".join(f"`{i}`" for i in silent) or "Aucun."]
    return "\n".join(r) + "\n"


def main():
    p = argparse.ArgumentParser(description="Contrôle et fusion du relevé de nomenclature (étape 1.6 A).")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement, sans fusionner")
    p.add_argument("--releves", type=Path, default=FOLDER, metavar="DOSSIER",
                   help="dossier des relevés (pour un essai)")
    p.add_argument("--sortie", type=Path, default=FOLDER, metavar="DOSSIER",
                   help="dossier de la fusion et du rapport (pour un essai)")
    args = p.parse_args()

    redo = f"relancer preparer_lots.py --drapeau {FLAG} --sortie sources/faits/nomenclature/lots"
    if not (LOTS / "index.jsonl").is_file():
        sys.exit(f"Lots absents : {redo}")
    index = read_jsonl(LOTS / "index.jsonl")
    ids = [i for x in index for i in x["ids"]]
    if sorted(ids) != sorted(e["id"] for e in read_jsonl(HFR / "etiquettes.jsonl") if FLAG in e["drapeaux"]):
        sys.exit(f"Les lots ne correspondent plus au tri : {redo}")

    known = {x["lot"] for x in index}
    chosen = index
    if args.lot:
        wanted = {f"lot-{n:03d}" for n in args.lot}
        if wanted - known:
            sys.exit("Lot inconnu : " + ", ".join(sorted(wanted - known)))
        chosen = [x for x in index if x["lot"] in wanted]

    records, faulty, total = [], 0, 0
    for x in chosen:
        lot = read_lot(LOTS / x["fichier"])
        if list(lot) != x["ids"]:
            sys.exit(f"{x['fichier']} ne correspond pas à l'index : {redo}")
        entries, errors = check_lot(args.releves / f"{x['lot']}.jsonl", lot)
        if errors:
            faulty, total = faulty + 1, total + len(errors)
            print(f"{x['lot']} : {len(errors)} erreur(s)")
            print("".join(f"  - {e}\n" for e in errors))
        else:
            silent = len(set(x["ids"]) - {e["message"] for e in entries})
            print(f"{x['lot']} : conforme ({len(entries)} noms relevés, {silent} message(s) sur {len(lot)} sans nom)")
        records += entries
    if not args.lot:
        for f in sorted(args.releves.glob("lot-*")):
            if f.suffix != ".jsonl" or f.stem not in known:
                faulty, total = faulty + 1, total + 1
                print(f"{f.name} : fichier en trop, ne correspond à aucun lot\n")

    if faulty:
        print(f"{total} erreur(s) dans {faulty} fichier(s) sur {len(chosen)} lot(s) contrôlé(s)."
              + ("" if args.lot else " Fusion non effectuée : une fusion antérieure éventuelle n'est pas à jour."))
        return 1
    if args.lot:
        return 0

    rank = {i: n for n, i in enumerate(ids)}
    records.sort(key=lambda e: rank[e["message"]])   # tri stable : l'ordre du relevé est gardé dans un message
    dates = {m["id"]: m["date"] for m in read_jsonl(HFR / "messages.jsonl")}
    args.sortie.mkdir(parents=True, exist_ok=True)
    (args.sortie / "releve.jsonl").write_text(
        "".join(json.dumps({c: e[c] for c in FIELDS}, ensure_ascii=False) + "\n" for e in records),
        encoding="utf-8", newline="\n")
    (args.sortie / "rapport.md").write_text(write_report(records, dates, ids), encoding="utf-8", newline="\n")
    print(f"{len(chosen)} lot(s) conforme(s), {len(records)} noms relevés. Écrits : releve.jsonl et rapport.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
