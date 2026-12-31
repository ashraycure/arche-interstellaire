"""Contrôle les étiquettes lot par lot, puis les fusionne et écrit le rapport (étape 1.4).

Lit sources/hfr/lots/index.jsonl et sources/hfr/etiquettes/lot-NNN.jsonl.
Si tout est conforme, écrit sources/hfr/etiquettes.jsonl et sources/hfr/rapport-1.4.md.
Avec --source, fait de même dans le dossier d'une autre source, avec les thèmes de la version 3 de la grille.
Bibliothèque standard seulement, aucun accès réseau.
Usage (depuis la racine du projet) :
    python -I -X utf8 outils/analyse/valider_etiquettes.py              tout contrôler, puis fusionner
    python -I -X utf8 outils/analyse/valider_etiquettes.py --lot 7 12   contrôler ces lots seulement
    python -I -X utf8 outils/analyse/valider_etiquettes.py --source futura [--lot 7 12]
                                                    autre source : futura, strangepaths, astronautique, pages
Code de sortie : 0 si conforme, 1 sinon.
"""
import argparse
import difflib
import json
import re
import sys
from collections import Counter
from pathlib import Path

# Avec -I, Python n'ajoute pas le dossier du script aux chemins d'import.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_lots import SOURCE_TYPES, load_texts, source_folder  # noqa: E402

# Grille : docs/projet/briefs/1.4-tri-messages.md, partie B. Version 2 pour le fil, version 3 pour les autres sources.
NATURES = ["technique_arche", "technique_contexte", "humain", "fiction", "meta", "hors_sujet"]
THEMES = [
    "geometrie_dimensions", "paroi_structure", "habitat_interieur", "ecosysteme_climat", "eclairage",
    "rotation_gravite", "propulsion", "carburant", "energie_thermique", "protection",
    "construction_croissance", "mission_trajectoire", "arrivee_colonisation", "variantes", "vie_a_bord",
    "systemes_internes", "navigation_communication", "vaisseaux_annexes", "risques_pannes", "bilan_masse",
    "societe", "motivations", "vie_extraterrestre", "astronomie", "physique_generale", "diffusion_projet",
]
THEMES_V3 = THEMES + ["conscience", "science_fiction", "exploitation_asteroides", "noms_des_arches",
                      "habitats_spatiaux", "technologie_spatiale"]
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


def check_label(e, theme_list=THEMES):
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
        errors += check_list("themes", e["themes"], theme_list, FREE_THEME)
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


def check_lot(path, expected, theme_list=THEMES):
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
        known = isinstance(ident, str) and (ident in expected or re.fullmatch(r"t[0-9]+", ident))
        place = f"ligne {n}, {ident if known else 'id ' + show(ident)}"
        errors += [f"{place} : {x}" for x in check_label(e, theme_list)]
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


def table(title, count, order, total, noun="Messages"):
    lines = [f"| {title} | {noun} | Part |", "|---|---:|---:|"]
    lines += [f"| {k} | {count[k]} | {100 * count[k] / total:.1f} % |" for k in order]
    return lines + [""]


def one_line(text):
    """Texte produit par un modèle, rendu inerte dans une liste Markdown."""
    return re.sub(r"([\\`*_\[\]<>|])", r"\\\1", " ".join(text.split()))


def location(m):
    """Date et emplacement d'un texte, pour les listes du rapport."""
    if "nature_texte" in m:
        return f"{m['date'][:10]}, {m['nature_texte']} « {one_line(m['titre'])} »"
    thread = f"fil « {one_line(m['titre_fil'])} », " if m.get("titre_fil") else ""
    return f"{m['date'][:10]}, {thread}page {m['page']}"


def write_report(messages, labels, source="hfr", theme_list=THEMES):
    pages = source == "pages"
    noun, title = ("Textes", "Tri des textes de l'auteur") if pages else ("Messages", "Tri des messages de l'auteur")
    if source != "hfr":
        title += f" (source : {source})"
    total = len(messages)
    pairs = [(m, labels[m["id"]]) for m in messages]
    es = [e for _, e in pairs]
    themes = Counter(t for e in es for t in e["themes"])
    free_themes = Counter({t: n for t, n in themes.items() if t not in theme_list})
    years = sorted({m["date"][:4] for m in messages})
    by_year = Counter((m["date"][:4], e["nature"]) for m, e in pairs)
    major = [(m, e) for m, e in pairs if e["importance"] == 3]
    doubts = [(m, e) for m, e in pairs if e["a_revoir"].strip()]
    notes = [(m, e) for m, e in pairs if e["note"].strip()]

    r = [f"# Rapport 1.4 — {title}", "",
         "Produit par `outils/analyse/valider_etiquettes.py`, ne pas modifier à la main.", "",
         f"{total} {noun.lower()} étiquetés, du {messages[0]['date'][:10]} au {messages[-1]['date'][:10]}.", "",
         "## Par nature", ""]
    r += table("Nature", Counter(e["nature"] for e in es), NATURES, total, noun)
    r += ["## Par thème", "", f"Un {noun.lower()[:-1]} peut porter plusieurs thèmes, ou aucun.", ""]
    r += table("Thème", themes, sorted(theme_list, key=lambda t: (-themes[t], t)), total, noun)
    r += [f"{noun} sans thème : {sum(not e['themes'] for e in es)}.", "", "### Thèmes libres", ""]
    r += table("Thème", free_themes, sorted(free_themes, key=lambda t: (-free_themes[t], t)), total, noun) \
        if free_themes else ["Aucun.", ""]
    r += ["## Par importance", ""]
    r += table("Importance", Counter(e["importance"] for e in es), IMPORTANCES, total, noun)
    r += ["## Par année", "", f"| Année | {noun} | " + " | ".join(NATURES) + " |",
          "|---|---:|" + "---:|" * len(NATURES)]
    for a in years:
        values = [by_year[a, n] for n in NATURES]
        r.append(f"| {a} | {sum(values)} | " + " | ".join(map(str, values)) + " |")
    r += ["", "## Par drapeau", ""]
    r += table("Drapeau", Counter(d for e in es for d in e["drapeaux"]), FLAGS, total, noun)
    r += [f"## {noun} d'importance 3 ({len(major)})", ""]
    r += [f"- `{m['id']}` ({location(m)}) — {', '.join(e['themes']) or 'sans thème'} : "
          f"{one_line(e['resume'])}" for m, e in major] or ["Aucun."]
    r += ["", f"## Classements à revoir ({len(doubts)})", ""]
    r += [f"- `{m['id']}` ({location(m)}) — {one_line(e['a_revoir'])}"
          for m, e in doubts] or ["Aucun."]
    r += ["", f"## Notes sur le contenu ({len(notes)})", ""]
    r += [f"- `{m['id']}` ({location(m)}) — {one_line(e['note'])}"
          for m, e in notes] or ["Aucune."]
    return "\n".join(r) + "\n"


def read_jsonl(path):
    with path.open(encoding="utf-8") as f:
        return [json.loads(line) for line in f]


def main():
    p = argparse.ArgumentParser(description="Contrôle et fusion des étiquettes de l'étape 1.4.")
    p.add_argument("--source", choices=SOURCE_TYPES, default="hfr", help="textes étiquetés (défaut : hfr, le fil)")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement, sans fusionner")
    p.add_argument("--etiquettes", type=Path, metavar="DOSSIER",
                   help="dossier des étiquettes (pour un essai)")
    p.add_argument("--sortie", type=Path, metavar="DOSSIER",
                   help="dossier de la fusion et du rapport (pour un essai)")
    args = p.parse_args()

    folder = source_folder(args.source)
    label_folder, output = args.etiquettes or folder / "etiquettes", args.sortie or folder
    theme_list = THEMES if args.source == "hfr" else THEMES_V3
    noun = "textes" if args.source == "pages" else "messages"
    prepare = "outils/analyse/preparer_lots.py" + ("" if args.source == "hfr" else f" --source {args.source}")

    index_path = folder / "lots" / "index.jsonl"
    if not index_path.is_file():
        sys.exit(f"Index absent : lancer d'abord {prepare}")
    index = read_jsonl(index_path)
    messages = load_texts(args.source)
    if sorted(i for x in index for i in x["ids"]) != sorted(m["id"] for m in messages):
        archive = "l'archive" if args.source == "pages" else "messages.jsonl"
        sys.exit(f"Les lots ne correspondent plus à {archive} : relancer {prepare}")

    known = {x["lot"] for x in index}
    chosen = index
    if args.lot:
        wanted = {f"lot-{n:03d}" for n in args.lot}
        if wanted - known:
            sys.exit("Lot inconnu : " + ", ".join(sorted(wanted - known)))
        chosen = [x for x in index if x["lot"] in wanted]

    labels, faulty, total = {}, 0, 0
    for x in chosen:
        read, errors = check_lot(label_folder / f"{x['lot']}.jsonl", x["ids"], theme_list)
        if errors:
            faulty, total = faulty + 1, total + len(errors)
            print(f"{x['lot']} : {len(errors)} erreur(s)")
            print("".join(f"  - {e}\n" for e in errors))
        elif args.lot:
            print(f"{x['lot']} : conforme ({len(read)} {noun})")
        labels.update((e["id"], e) for e in read)
    if not args.lot:
        for f in sorted(label_folder.glob("*")):
            if f.suffix != ".jsonl" or f.stem not in known:
                faulty, total = faulty + 1, total + 1
                print(f"{f.name} : fichier en trop, ne correspond à aucun lot\n")

    if faulty:
        print(f"{total} erreur(s) dans {faulty} fichier(s) sur {len(chosen)} lot(s) contrôlé(s)."
              + ("" if args.lot else " Fusion non effectuée : une fusion antérieure éventuelle n'est pas à jour."))
        return 1
    print(f"{len(chosen)} lot(s) conforme(s), {len(labels)} {noun}.")
    if args.lot:
        return 0

    output.mkdir(parents=True, exist_ok=True)
    (output / "etiquettes.jsonl").write_text(
        "".join(json.dumps({c: labels[m["id"]][c] for c in FIELDS}, ensure_ascii=False) + "\n" for m in messages),
        encoding="utf-8", newline="\n")
    (output / "rapport-1.4.md").write_text(
        write_report(messages, labels, args.source, theme_list), encoding="utf-8", newline="\n")
    print("Écrits : etiquettes.jsonl et rapport-1.4.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
