"""Contrôle les étiquettes lot par lot, puis les fusionne et écrit le rapport (étape 1.4).

Lit sources/hfr/lots/index.jsonl et sources/hfr/etiquettes/lot-NNN.jsonl.
Si tout est conforme, écrit sources/hfr/etiquettes.jsonl et sources/hfr/rapport-1.4.md.
Bibliothèque standard seulement, aucun accès réseau.
Usage (depuis la racine du projet) :
    python -I -X utf8 outils/analyse/valider_etiquettes.py              tout contrôler, puis fusionner
    python -I -X utf8 outils/analyse/valider_etiquettes.py --lot 7 12   contrôler ces lots seulement
Code de sortie : 0 si conforme, 1 sinon.
"""
import argparse
import difflib
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HFR = ROOT / "sources" / "hfr"

# Grille en version 2 : docs/projet/briefs/1.4-tri-messages.md, partie B.
NATURES = ["technique_arche", "technique_contexte", "humain", "fiction", "meta", "hors_sujet"]
THEMES = [
    "geometrie_dimensions", "paroi_structure", "habitat_interieur", "ecosysteme_climat", "eclairage",
    "rotation_gravite", "propulsion", "carburant", "energie_thermique", "protection",
    "construction_croissance", "mission_trajectoire", "arrivee_colonisation", "variantes", "vie_a_bord",
    "systemes_internes", "navigation_communication", "vaisseaux_annexes", "risques_pannes", "bilan_masse",
    "societe", "motivations", "vie_extraterrestre", "astronomie", "physique_generale", "diffusion_projet",
]
IMPORTANCES = [0, 1, 2, 3]
FLAGS = ["chiffres", "calcul", "image_commentee", "image_non_commentee", "modifie_design", "valeur_divergente",
         "speculatif", "nomme_element", "renvoi_auteur", "renvoi_tiers", "reponse_objection"]
# Valeurs de la version 1 : la ressemblance seule ne suggérerait qu'une des deux remplaçantes.
REPLACED = {"renvoi_document": "renvoi_auteur ou renvoi_tiers"}
FIELDS = ["id", "nature", "themes", "importance", "drapeaux", "resume", "a_revoir", "note"]
FREE_THEME = re.compile(r"autre:[^\W_][^\s:]*(?: [^\W_][^\s:]*)?")   # autre:<un ou deux mots>


def show(value):
    """Valeur citée dans un message d'erreur : échappée et bornée, car non fiable."""
    text = json.dumps(value, ensure_ascii=True)
    return text if len(text) <= 80 else text[:77] + "..."


def not_allowed(field, value, allowed):
    if isinstance(value, str) and value in REPLACED:
        return f"{field} : {show(value)} hors liste (remplacé par {REPLACED[value]})"
    close = difflib.get_close_matches(value, allowed, 1) if isinstance(value, str) else []
    hint = f"proche : {close[0]}" if close else "valeurs permises : " + ", ".join(map(str, allowed))
    return f"{field} : {show(value)} hors liste ({hint})"


def check_list(field, value, allowed, free=None):
    if not isinstance(value, list):
        return [f"{field} : une liste est attendue, reçu {show(value)}"]
    errors, seen = [], []
    for v in value:
        if v in seen:
            errors.append(f"{field} : {show(v)} en double")
        seen.append(v)
        if free and isinstance(v, str) and v.startswith("autre:") and v[6:].replace(" ", "_") in allowed:
            errors.append(f"{field} : {show(v)} existe dans la liste, écrire {v[6:].replace(' ', '_')}")
            continue
        if isinstance(v, str) and (v in allowed or (free and free.fullmatch(v))):
            continue
        if free and isinstance(v, str) and v.startswith("autre"):
            errors.append(f"{field} : {show(v)} mal formé (attendu autre:<un ou deux mots>, sans espace après « : »)")
        else:
            errors.append(not_allowed(field, v, allowed))
    return errors


def check_label(e):
    """Erreurs de schéma d'une étiquette."""
    if not isinstance(e, dict):
        return ["un objet JSON est attendu"]
    errors = [f"champ manquant : {c}" for c in FIELDS if c not in e]
    errors += [f"champ inconnu : {show(c)}" for c in e if c not in FIELDS]
    if "id" in e and not isinstance(e["id"], str):
        errors.append(f"id : une chaîne est attendue, reçu {show(e['id'])}")
    if "nature" in e and e["nature"] not in NATURES:
        errors.append(not_allowed("nature", e["nature"], NATURES))
    if "themes" in e:
        errors += check_list("themes", e["themes"], THEMES, FREE_THEME)
    # type() et non isinstance : true vaudrait 1.
    if "importance" in e and (type(e["importance"]) is not int or e["importance"] not in IMPORTANCES):
        errors.append(f"importance : {show(e['importance'])} (attendu un entier parmi 0, 1, 2, 3)")
    if "drapeaux" in e:
        errors += check_list("drapeaux", e["drapeaux"], FLAGS)
    for field in ("resume", "a_revoir", "note"):
        if field in e and not isinstance(e[field], str):
            errors.append(f"{field} : une chaîne est attendue, reçu {show(e[field])}")
    if isinstance(e.get("resume"), str) and not e["resume"].strip() and e.get("nature") != "hors_sujet":
        errors.append("resume : vide alors que la nature n'est pas hors_sujet")
    if (isinstance(e.get("drapeaux"), list) and "valeur_divergente" in e["drapeaux"]
            and isinstance(e.get("note"), str) and not e["note"].strip()):
        errors.append("note : vide alors que le drapeau valeur_divergente est posé (y préciser les deux valeurs)")
    return errors


def unique_keys(pairs):
    names = [k for k, _ in pairs]
    if len(set(names)) != len(names):
        raise ValueError("champ répété dans l'objet")
    return dict(pairs)


def check_lot(path, expected):
    """Renvoie (étiquettes, erreurs) pour un fichier de lot."""
    try:
        text = path.read_bytes().decode("utf-8-sig")
    except FileNotFoundError:
        return [], ["fichier absent"]
    except UnicodeDecodeError as exc:
        return [], [f"le fichier n'est pas en UTF-8 (octet {exc.start})"]
    labels, errors, lines_by_id = [], [], {}
    # split("\n") et non splitlines(), qui couperait aussi sur des caractères permis dans une chaîne JSON.
    for n, line in enumerate(text.split("\n"), 1):
        if not line.strip():
            continue
        try:
            e = json.loads(line, object_pairs_hook=unique_keys)
        except (ValueError, RecursionError) as exc:
            errors.append(f"ligne {n} : JSON illisible ({exc})")
            continue
        ident = e.get("id") if isinstance(e, dict) else None
        place = f"ligne {n}, {ident if isinstance(ident, str) and re.fullmatch(r't[0-9]+', ident) else 'id ' + show(ident)}"
        errors += [f"{place} : {x}" for x in check_label(e)]
        if isinstance(ident, str):
            lines_by_id.setdefault(ident, []).append(n)
            labels.append(e)
    for ident, lines in lines_by_id.items():
        if ident not in expected:
            errors.append(f"identifiant en trop : {show(ident)} (ligne {', '.join(map(str, lines))})")
        elif len(lines) > 1:
            errors.append(f"identifiant en double : {ident} (lignes {', '.join(map(str, lines))})")
    errors += [f"identifiant manquant : {i}" for i in expected if i not in lines_by_id]
    return labels, errors


def table(title, count, order, total):
    lines = [f"| {title} | Messages | Part |", "|---|---:|---:|"]
    lines += [f"| {k} | {count[k]} | {100 * count[k] / total:.1f} % |" for k in order]
    return lines + [""]


def one_line(text):
    """Texte produit par un modèle, rendu inerte dans une liste Markdown."""
    return re.sub(r"([\\`*_\[\]<>|])", r"\\\1", " ".join(text.split()))


def write_report(messages, labels):
    total = len(messages)
    pairs = [(m, labels[m["id"]]) for m in messages]
    es = [e for _, e in pairs]
    themes = Counter(t for e in es for t in e["themes"])
    free_themes = Counter({t: n for t, n in themes.items() if t not in THEMES})
    years = sorted({m["date"][:4] for m in messages})
    by_year = Counter((m["date"][:4], e["nature"]) for m, e in pairs)
    major = [(m, e) for m, e in pairs if e["importance"] == 3]
    doubts = [(m, e) for m, e in pairs if e["a_revoir"].strip()]
    notes = [(m, e) for m, e in pairs if e["note"].strip()]

    r = ["# Rapport 1.4 — Tri des messages de l'auteur", "",
         "Produit par `outils/analyse/valider_etiquettes.py`, ne pas modifier à la main.", "",
         f"{total} messages étiquetés, du {messages[0]['date'][:10]} au {messages[-1]['date'][:10]}.", "",
         "## Par nature", ""]
    r += table("Nature", Counter(e["nature"] for e in es), NATURES, total)
    r += ["## Par thème", "", "Un message peut porter plusieurs thèmes, ou aucun.", ""]
    r += table("Thème", themes, sorted(THEMES, key=lambda t: (-themes[t], t)), total)
    r += [f"Messages sans thème : {sum(not e['themes'] for e in es)}.", "", "### Thèmes libres", ""]
    r += table("Thème", free_themes, sorted(free_themes, key=lambda t: (-free_themes[t], t)), total) \
        if free_themes else ["Aucun.", ""]
    r += ["## Par importance", ""]
    r += table("Importance", Counter(e["importance"] for e in es), IMPORTANCES, total)
    r += ["## Par année", "", "| Année | Messages | " + " | ".join(NATURES) + " |",
          "|---|---:|" + "---:|" * len(NATURES)]
    for a in years:
        values = [by_year[a, n] for n in NATURES]
        r.append(f"| {a} | {sum(values)} | " + " | ".join(map(str, values)) + " |")
    r += ["", "## Par drapeau", ""]
    r += table("Drapeau", Counter(d for e in es for d in e["drapeaux"]), FLAGS, total)
    r += [f"## Messages d'importance 3 ({len(major)})", ""]
    r += [f"- `{m['id']}` ({m['date'][:10]}, page {m['page']}) — {', '.join(e['themes']) or 'sans thème'} : "
          f"{one_line(e['resume'])}" for m, e in major] or ["Aucun."]
    r += ["", f"## Classements à revoir ({len(doubts)})", ""]
    r += [f"- `{m['id']}` ({m['date'][:10]}, page {m['page']}) — {one_line(e['a_revoir'])}"
          for m, e in doubts] or ["Aucun."]
    r += ["", f"## Notes sur le contenu ({len(notes)})", ""]
    r += [f"- `{m['id']}` ({m['date'][:10]}, page {m['page']}) — {one_line(e['note'])}"
          for m, e in notes] or ["Aucune."]
    return "\n".join(r) + "\n"


def read_jsonl(path):
    with path.open(encoding="utf-8") as f:
        return [json.loads(line) for line in f]


def main():
    p = argparse.ArgumentParser(description="Contrôle et fusion des étiquettes de l'étape 1.4.")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement, sans fusionner")
    p.add_argument("--etiquettes", type=Path, default=HFR / "etiquettes", metavar="DOSSIER",
                   help="dossier des étiquettes (pour un essai)")
    p.add_argument("--sortie", type=Path, default=HFR, metavar="DOSSIER",
                   help="dossier de la fusion et du rapport (pour un essai)")
    args = p.parse_args()

    index_path = HFR / "lots" / "index.jsonl"
    if not index_path.is_file():
        sys.exit("Index absent : lancer d'abord outils/analyse/preparer_lots.py")
    index = read_jsonl(index_path)
    messages = [m for m in read_jsonl(HFR / "messages.jsonl") if m["est_auteur_arche"]]
    if sorted(i for x in index for i in x["ids"]) != sorted(m["id"] for m in messages):
        sys.exit("Les lots ne correspondent plus à messages.jsonl : relancer outils/analyse/preparer_lots.py")

    known = {x["lot"] for x in index}
    chosen = index
    if args.lot:
        wanted = {f"lot-{n:03d}" for n in args.lot}
        if wanted - known:
            sys.exit("Lot inconnu : " + ", ".join(sorted(wanted - known)))
        chosen = [x for x in index if x["lot"] in wanted]

    labels, faulty, total = {}, 0, 0
    for x in chosen:
        read, errors = check_lot(args.etiquettes / f"{x['lot']}.jsonl", x["ids"])
        if errors:
            faulty, total = faulty + 1, total + len(errors)
            print(f"{x['lot']} : {len(errors)} erreur(s)")
            print("".join(f"  - {e}\n" for e in errors))
        elif args.lot:
            print(f"{x['lot']} : conforme ({len(read)} messages)")
        labels.update((e["id"], e) for e in read)
    if not args.lot:
        for f in sorted(args.etiquettes.glob("*")):
            if f.suffix != ".jsonl" or f.stem not in known:
                faulty, total = faulty + 1, total + 1
                print(f"{f.name} : fichier en trop, ne correspond à aucun lot\n")

    if faulty:
        print(f"{total} erreur(s) dans {faulty} fichier(s) sur {len(chosen)} lot(s) contrôlé(s)."
              + ("" if args.lot else " Fusion non effectuée : une fusion antérieure éventuelle n'est pas à jour."))
        return 1
    print(f"{len(chosen)} lot(s) conforme(s), {len(labels)} messages.")
    if args.lot:
        return 0

    args.sortie.mkdir(parents=True, exist_ok=True)
    (args.sortie / "etiquettes.jsonl").write_text(
        "".join(json.dumps({c: labels[m["id"]][c] for c in FIELDS}, ensure_ascii=False) + "\n" for m in messages),
        encoding="utf-8", newline="\n")
    (args.sortie / "rapport-1.4.md").write_text(write_report(messages, labels), encoding="utf-8", newline="\n")
    print("Écrits : etiquettes.jsonl et rapport-1.4.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
