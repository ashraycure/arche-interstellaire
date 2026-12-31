"""Contrôle le tri des PDF lot par lot, puis le fusionne et écrit le rapport (étape 1.5).

Lit index.jsonl, tri/lot-NNN.jsonl et lectures/ dans sources/analyses/pdf/.
Si tout est conforme, écrit sources/analyses/pdf.jsonl et sources/analyses/rapport-1.5-pdf.md.
Bibliothèque standard seulement, aucun accès réseau. Ne juge pas la justesse du tri.
Usage (depuis la racine du projet) :
    python -I -X utf8 outils/analyse/valider_pdf.py            tout contrôler, puis fusionner
    python -I -X utf8 outils/analyse/valider_pdf.py --lot 2 5  contrôler ces lots seulement
    python -I -X utf8 outils/analyse/valider_pdf.py --partiel  fusionner les lots déjà triés
Code de sortie : 0 si conforme, 1 sinon.
"""
import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path, PurePosixPath

# Avec -I, Python n'ajoute pas le dossier du script aux chemins d'import.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_lots_pdf import OUTPUT, file_hash, load_records, ranges  # noqa: E402
from valider_etiquettes import not_allowed, one_line, read_jsonl, show, unique_keys  # noqa: E402

RESULT = "pdf.jsonl"
REPORT = "rapport-1.5-pdf.md"

# Schéma : outils/analyse/LISEZMOI.md, section « PDF (étape 1.5) ».
FIELDS = ["fichier", "message", "titre", "auteur", "date", "nature", "lie_a_l_arche", "presentation", "apport", "pages"]
NATURES = ["article_scientifique", "rapport_technique", "presentation", "document_de_l_auteur", "ouvrage", "presse",
           "autre"]
LINKS = ["oui", "appui", "non"]
TEXTS = ["titre", "auteur", "date", "presentation", "apport"]
REQUIRED = ["titre", "presentation"]
PAGE_CITED = re.compile(r"\b(?:p|pp|pages?)\b", re.IGNORECASE)


# Contrôle d'une ligne

def check_row(e):
    """Erreurs de schéma d'une ligne de tri."""
    errors = [f"champ manquant : {c}" for c in FIELDS if c not in e]
    errors += [f"champ inconnu : {show(c)}" for c in e if c not in FIELDS]
    for field in TEXTS:
        if field in e and not isinstance(e[field], str):
            errors.append(f"{field} : une chaîne est attendue, reçu {show(e[field])}")
        elif field in REQUIRED and field in e and not e[field].strip():
            errors.append(f"{field} : vide")
    for field, allowed in (("nature", NATURES), ("lie_a_l_arche", LINKS)):
        if field in e and e[field] not in allowed:
            errors.append(not_allowed(field, e[field], allowed))
    if isinstance(e.get("apport"), str) and e.get("lie_a_l_arche") in LINKS:
        filled = bool(e["apport"].strip())
        if filled != (e["lie_a_l_arche"] == "appui"):
            errors.append(f"apport : rempli alors que lie_a_l_arche vaut {e['lie_a_l_arche']} (attendu \"\")" if filled
                          else "apport : vide alors que lie_a_l_arche vaut appui")
    # type() et non isinstance : true vaudrait 1.
    if "pages" in e and e["pages"] is not None and (type(e["pages"]) is not int or e["pages"] < 1):
        errors.append(f"pages : {show(e['pages'])} (attendu un entier positif, ou null si le nombre est inconnu)")
    return errors


def check_reference(e, entry):
    """La ligne doit porter le message donné dans le lot, et décrire le fichier préparé."""
    errors = []
    if "message" in e and e["message"] != entry["message"]:
        errors.append(f"message : {show(e['message'])}, attendu {show(entry['message'])}")
    for item in [entry, *entry["copies"]]:
        found = file_hash(item["fichier"])
        if found is None:
            errors.append(f"{item['fichier']} : absent du disque")
        elif found != item["sha256"]:
            errors.append(f"{item['fichier']} : a changé depuis la préparation du lot, relancer preparer_lots_pdf.py")
    return errors


def check_lot(path, entries):
    """Renvoie (lignes par fichier, erreurs) pour un fichier de lot."""
    try:
        text = path.read_bytes().decode("utf-8-sig")
    except FileNotFoundError:
        return {}, ["fichier absent"]
    except UnicodeDecodeError as exc:
        return {}, [f"le fichier n'est pas en UTF-8 (octet {exc.start})"]
    expected = {p["fichier"]: p for p in entries}
    rows, errors, lines = {}, [], {}
    # split("\n") et non splitlines(), qui couperait aussi sur des caractères permis dans une chaîne JSON.
    for n, line in enumerate(text.split("\n"), 1):
        if not line.strip():
            continue
        try:
            e = json.loads(line, object_pairs_hook=unique_keys)
            json.dumps(e, ensure_ascii=False).encode("utf-8")   # demi-caractère \ud800 : impossible à réécrire
        except (ValueError, RecursionError) as exc:
            errors.append(f"ligne {n} : JSON illisible ({exc})")
            continue
        if not isinstance(e, dict):
            errors.append(f"ligne {n} : un objet JSON est attendu")
            continue
        name = e.get("fichier")
        known = isinstance(name, str) and name in expected
        place = f"ligne {n}, {name if known else 'fichier ' + show(name)}"
        found = check_row(e) + (check_reference(e, expected[name]) if known else [])
        if "fichier" in e and not isinstance(name, str):
            found.append(f"fichier : une chaîne est attendue, reçu {show(name)}")
        errors += [f"{place} : {x}" for x in found]
        if isinstance(name, str):
            lines.setdefault(name, []).append(n)
            rows[name] = e
    for name, where in lines.items():
        numbers = ", ".join(map(str, where))
        if name not in expected:
            errors.append(f"ligne en trop : {show(name)} n'est pas attendu dans ce lot (ligne {numbers})")
        elif len(where) > 1:
            errors.append(f"document en double : {name} (lignes {numbers})")
    errors += [f"ligne manquante : {name}" for name in expected if name not in lines]
    return rows, errors


def reading_name(name):
    return PurePosixPath(name).stem + ".md"


def check_readings(folder, rows):
    """Renvoie (fichiers de lecture en trop, avertissements par document dont la lecture manque)."""
    expected = {reading_name(n): n for n, e in rows.items() if e["lie_a_l_arche"] == "oui"}
    present = {f.name for f in folder.iterdir()} if folder.is_dir() else set()
    empty = {n for n in present & set(expected) if not (folder / n).is_file() or not (folder / n).read_bytes().strip()}
    warnings = [(expected[n], f"lecture complète {'vide' if n in empty else 'absente'} : lectures/{n}")
                for n in sorted(expected) if n not in present or n in empty]
    return sorted(present - set(expected)), warnings


# Fusion et rapport

def merge(lots, rows):
    """Une ligne par fichier : le tri d'un document vaut pour ses autres fichiers."""
    merged = []
    for x in lots:
        for entry in x["pdf"]:
            for item in [entry, *entry["copies"]]:
                merged.append({**{c: rows[entry["fichier"]][c] for c in FIELDS}, "fichier": item["fichier"],
                               "lot": x["lot"], "media": entry["media"], "occurrences": entry["occurrences"]})
    return merged


def write_report(index, lots, rows, files, warnings):
    entries = [p for x in lots for p in x["pdf"]]
    sorted_rows = [rows[p["fichier"]] for p in entries]
    first_date = {p["fichier"]: (p["occurrences"][0]["date"][:10] if p["occurrences"] else "") for p in entries}
    missing = [x for x in index if x not in lots]

    def table(title, field, values):
        count = Counter(e[field] for e in sorted_rows)
        return ["", f"## Par {title}", "", f"| `{field}` | Documents | Part |", "|---|---:|---:|",
                *(f"| {v} | {count[v]} | {100 * count[v] / len(sorted_rows):.1f} % |" for v in values)]

    def listing(value):
        chosen = [e for e in sorted_rows if e["lie_a_l_arche"] == value]
        lines = ["", f"## Documents `{value}` ({len(chosen)})", ""]
        for e in chosen:
            details = [one_line(e[c]) for c in ("auteur", "date") if e[c].strip()]
            details += [e["nature"], f"{e['pages']} p." if e["pages"] else "nombre de pages inconnu"]
            cited = ", ".join(filter(None, [f"`{e['message']}`" if e["message"] else "sans message connu",
                                            first_date[e["fichier"]]]))
            lines.append(f"- **{one_line(e['titre'])}** ({', '.join(details)}) — `{e['fichier']}`, {cited}")
            lines.append(f"  - {one_line(e['presentation'])}")
            if e["apport"].strip():
                lines.append(f"  - Apport : {one_line(e['apport'])}")
        return lines + ["Aucun."] * (not chosen)

    crossed = Counter((e["nature"], e["lie_a_l_arche"]) for e in sorted_rows)
    r = ["# Rapport 1.5 — Tri des PDF", "",
         "Produit par `outils/analyse/valider_pdf.py`, ne pas modifier à la main.", "",
         "## Couverture", "",
         f"- Lots contrôlés : {len(lots)} sur {len(index)}",
         f"- Documents triés : {len(sorted_rows)} sur {sum(len(x['pdf']) for x in index)}",
         f"- Fichiers couverts : {files}"]
    if missing:
        r.append(f"- Lots restant à trier : {ranges(int(x['lot'][4:]) for x in missing)}")
    r += table("nature", "nature", NATURES) + table("lien avec l'arche", "lie_a_l_arche", LINKS)
    r += ["", "## Nature et lien avec l'arche", "", "| Nature | " + " | ".join(LINKS) + " |",
          "|---|" + "---:|" * len(LINKS),
          *(f"| {n} | " + " | ".join(str(crossed[n, v]) for v in LINKS) + " |" for n in NATURES)]
    r += listing("oui") + listing("appui")
    r += ["", f"## Avertissements du validateur ({len(warnings)})", "",
          *([f"- `{name}` : {one_line(w)}" for name, w in warnings] or ["Aucun."])]
    return "\n".join(r) + "\n"


def check_index(index):
    """L'index doit décrire exactement les documents de l'inventaire."""
    _, records = load_records()
    listed = {p["fichier"]: p for x in index for p in x["pdf"]}
    if listed != {name: record["entry"] for name, record in records.items()}:
        sys.exit("Les lots ne correspondent plus à l'inventaire : relancer outils/analyse/preparer_lots_pdf.py")


def main():
    p = argparse.ArgumentParser(description="Contrôle et fusion du tri des PDF de l'étape 1.5.")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement, sans fusionner")
    p.add_argument("--partiel", action="store_true", help="fusionner les lots triés sans attendre les autres")
    p.add_argument("--dossier", type=Path, default=OUTPUT, metavar="DOSSIER",
                   help="dossier de l'index, du tri et des lectures (essai)")
    p.add_argument("--sortie", type=Path, default=OUTPUT.parent, metavar="DOSSIER",
                   help="dossier de la fusion et du rapport (défaut : sources/analyses)")
    args = p.parse_args()
    if args.lot and args.partiel:
        p.error("--lot contrôle sans fusionner : ne pas y joindre --partiel")
    # Fusionner un essai dans le dossier par défaut écraserait le vrai tri.
    if (args.dossier.resolve() != OUTPUT.resolve() and not args.lot
            and args.sortie.resolve() == OUTPUT.parent.resolve()):
        p.error("--dossier exige --sortie, vers un autre dossier que sources/analyses")

    if not (args.dossier / "index.jsonl").is_file():
        sys.exit("Index absent : lancer d'abord outils/analyse/preparer_lots_pdf.py")
    index = read_jsonl(args.dossier / "index.jsonl")
    check_index(index)

    known = {x["lot"] for x in index}
    chosen, folder = index, args.dossier / "tri"
    if args.lot:
        wanted = {f"lot-{n:03d}" for n in args.lot}
        if wanted - known:
            sys.exit("Lot inconnu : " + ", ".join(sorted(wanted - known)))
        chosen = [x for x in index if x["lot"] in wanted]
    elif args.partiel:
        chosen = [x for x in index if (folder / f"{x['lot']}.jsonl").is_file()]
        print(f"Lots restant à trier : {ranges(int(x['lot'][4:]) for x in index if x not in chosen)}.")

    rows, warnings, faulty, total = {}, [], 0, 0
    for x in chosen:
        read, errors = check_lot(folder / f"{x['lot']}.jsonl", x["pdf"])
        if errors:
            faulty, total = faulty + 1, total + len(errors)
            print(f"{x['lot']} : {len(errors)} erreur(s)")
            print("".join(f"  - {e}\n" for e in errors))
            continue
        warnings += [(name, "apport sans numéro de page") for name, e in read.items()
                     if e["lie_a_l_arche"] == "appui" and not PAGE_CITED.search(e["apport"])]
        if args.lot:
            print(f"{x['lot']} : conforme ({len(read)} PDF)")
        rows.update(read)
    if not args.lot and folder.is_dir():
        for f in sorted(folder.iterdir()):
            if f.suffix != ".jsonl" or f.stem not in known:
                faulty, total = faulty + 1, total + 1
                print(f"tri/{f.name} : fichier en trop, ne correspond à aucun lot\n")
    # Les lectures ne se jugent que sur un tri complet et conforme.
    if not args.lot and not args.partiel and not faulty:
        extra, unread = check_readings(args.dossier / "lectures", rows)
        warnings += unread
        for name in extra:
            faulty, total = faulty + 1, total + 1
            print(f"lectures/{name} : fichier en trop, ne correspond à aucun document « oui »\n")
    for name, w in warnings:
        print(f"  avertissement, {name} : {w}")

    if faulty:
        print(f"{total} erreur(s) dans {faulty} fichier(s) ; {len(chosen)} lot(s) contrôlé(s)."
              + ("" if args.lot else " Fusion non effectuée : une fusion antérieure éventuelle n'est pas à jour."))
        return 1
    print(f"{len(chosen)} lot(s) conforme(s), {len(rows)} PDF, {len(warnings)} avertissement(s).")
    if args.lot:
        return 0
    if not chosen:
        print("Aucun tri à fusionner : rien n'a été écrit.")
        return 1

    merged = merge(chosen, rows)
    report = write_report(index, chosen, rows, len(merged), warnings)
    args.sortie.mkdir(parents=True, exist_ok=True)
    (args.sortie / RESULT).write_text(
        "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in merged), encoding="utf-8", newline="\n")
    (args.sortie / REPORT).write_text(report, encoding="utf-8", newline="\n")
    print(f"Écrits : {RESULT} ({len(merged)} fichiers) et {REPORT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
