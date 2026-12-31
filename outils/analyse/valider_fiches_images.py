"""Contrôle les fiches d'images lot par lot, puis les fusionne et écrit le rapport (étape 1.5).

Lit index.jsonl et fiches/lot-NNN.jsonl dans sources/analyses/images/.
Si tout est conforme, écrit sources/analyses/images.jsonl et sources/analyses/rapport-1.5-images.md.
Bibliothèque standard seulement, aucun accès réseau.
Usage (depuis la racine du projet) :
    python -I -X utf8 outils/analyse/valider_fiches_images.py              tout contrôler, puis fusionner
    python -I -X utf8 outils/analyse/valider_fiches_images.py --lot 7 12   contrôler ces lots seulement
    python -I -X utf8 outils/analyse/valider_fiches_images.py --partiel    fusionner les lots déjà analysés
Code de sortie : 0 si conforme, 1 sinon.
"""
import argparse
import json
import sys
from collections import Counter
from pathlib import Path

# Avec -I, Python n'ajoute pas le dossier du script aux chemins d'import.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preparer_lots_images import (  # noqa: E402
    OUTPUT, SECOND_LOOK_GENRES, SOURCE_NAMES, entry_key, file_hash, load_media, ranges, source_rank)
from valider_etiquettes import not_allowed, read_jsonl, show, unique_keys, one_line  # noqa: E402

REPORT = "rapport-1.5-images.md"

# Schéma : docs/projet/briefs/1.5-analyse-images.md, sections « Fiche d'une image » et « Décrire la géométrie ».
FIELDS = ["fichier", "message", "rang", "genre", "provenance", "montre", "vue", "formes", "description",
          "texte_lisible", "cotes", "elements", "echelle", "lisibilite", "utilite", "incertitudes", "versions"]
GENRES = ["schema_cote", "schema", "coupe", "rendu_3d", "graphique", "tableau", "capture", "photo",
          "illustration", "formule", "autre"]
ORIGINS = ["auteur", "participant", "externe", "incertaine"]
VIEWS = ["coupe_longitudinale", "coupe_transversale", "exterieur_profil", "exterieur_face", "perspective",
         "interieur", "detail", "sans_objet"]
LEGIBILITIES = ["bonne", "moyenne", "mauvaise"]
SCORES = [0, 1, 2, 3]
SHAPE_FIELDS = ["quoi", "contour", "position", "role_dans_le_dessin", "aspect", "proportion"]
SHAPE_ROLES = ["silhouette_exterieure", "surface_interieure", "axe", "piece", "faisceau", "cote", "decor"]
DIMENSION_FIELDS = ["quoi", "valeur", "unite"]
VERSION_FIELDS = ["fichier", "ecart"]
TOP_ELEMENTS = 40


# Contrôle d'une fiche

def check_fields(e, fields):
    return ([f"champ manquant : {c}" for c in fields if c not in e]
            + [f"champ inconnu : {show(c)}" for c in e if c not in fields])


def check_text(field, value, required=False):
    if not isinstance(value, str):
        return [f"{field} : une chaîne est attendue, reçu {show(value)}"]
    return [f"{field} : vide"] if required and not value.strip() else []


def check_objects(field, value, fields, required):
    """Contrôle une liste d'objets de même forme, dont tous les champs sont des chaînes."""
    if not isinstance(value, list):
        return [f"{field} : une liste est attendue, reçu {show(value)}"]
    errors = []
    for n, item in enumerate(value, 1):
        place = f"{field}, entrée {n}"
        if not isinstance(item, dict):
            errors.append(f"{place} : un objet JSON est attendu, reçu {show(item)}")
            continue
        errors += [f"{place} : {x}" for x in check_fields(item, fields)]
        for c in fields:
            if c in item:
                errors += [f"{place} : {x}" for x in check_text(c, item[c], c in required)]
        if isinstance(item.get("valeur"), (int, float)):
            errors.append(f"{place} : écrire la valeur entre guillemets, telle qu'elle figure sur l'image")
    return errors


def check_view(value, may_be_empty, formula=False):
    if not isinstance(value, str):
        return check_text("vue", value)
    if formula:
        return [] if value == "sans_objet" else [f"vue : {show(value)}, attendu \"sans_objet\" pour une formule"]
    if not value.strip():
        return [] if may_be_empty else ["vue : vide alors que l'utilité n'est pas 0"]
    base, sep, detail = value.partition(" : ")
    if base not in VIEWS:
        if ":" in base:
            return [f"vue : {show(value)} mal formé (attendu <valeur> ou <valeur> : <précision>)"]
        return [not_allowed("vue", base, VIEWS)]
    return ["vue : précision vide après « : »"] if sep and not detail.strip() else []


def check_sheet(e):
    """Erreurs de schéma d'une fiche."""
    errors = check_fields(e, FIELDS)
    # type() et non isinstance : true vaudrait 1.
    score = e.get("utilite")
    score_ok = type(score) is int and score in SCORES
    if "utilite" in e and not score_ok:
        errors.append(f"utilite : {show(score)} (attendu un entier parmi 0, 1, 2, 3)")
    useful = score_ok and score > 0
    formula = e.get("genre") == "formule"   # transcription, vue et lisibilité dues quelle que soit l'utilité
    may_be_empty = not useful and not formula   # une utilité fautive est déjà signalée : pas d'erreurs en cascade
    for field, allowed in (("genre", GENRES), ("provenance", ORIGINS)):
        if field in e and e[field] not in allowed:
            errors.append(not_allowed(field, e[field], allowed))
    for field in ("montre", "description", "texte_lisible", "echelle", "incertitudes"):
        if field in e:
            errors += check_text(field, e[field], field == "montre" or (field == "description" and useful)
                                 or (field == "texte_lisible" and formula))
    if "vue" in e:
        errors += check_view(e["vue"], may_be_empty, formula)
    if "lisibilite" in e and e["lisibilite"] not in LEGIBILITIES and not (e["lisibilite"] == "" and may_be_empty):
        errors.append(not_allowed("lisibilite", e["lisibilite"], LEGIBILITIES))
    if "formes" in e:
        errors += check_objects("formes", e["formes"], SHAPE_FIELDS, ["quoi", "contour", "position"])
        for n, shape in enumerate(e["formes"] if isinstance(e["formes"], list) else [], 1):
            role = shape.get("role_dans_le_dessin") if isinstance(shape, dict) else None
            if isinstance(role, str) and role not in SHAPE_ROLES:
                errors.append(f"formes, entrée {n} : {not_allowed('role_dans_le_dessin', role, SHAPE_ROLES)}")
        if e["formes"] == [] and useful and e.get("genre") in SECOND_LOOK_GENRES:
            errors.append(f"formes : vide pour un document de genre {e['genre']} et d'utilité {score}")
    if "cotes" in e:
        errors += check_objects("cotes", e["cotes"], DIMENSION_FIELDS, ["quoi", "valeur"])
    if "elements" in e:
        errors += check_elements(e["elements"])
    if "versions" in e:   # la liste attendue dépend du lot : voir check_versions
        errors += check_objects("versions", e["versions"], VERSION_FIELDS, VERSION_FIELDS)
    return errors


def check_elements(value):
    if not isinstance(value, list):
        return [f"elements : une liste est attendue, reçu {show(value)}"]
    errors = []
    for i, x in enumerate(value):
        if not isinstance(x, str) or not x.strip():
            errors.append(f"elements : une chaîne non vide est attendue, reçu {show(x)}")
        elif x in value[:i]:
            errors.append(f"elements : {show(x)} en double")
    return errors


def check_reference(e, entry):
    """La fiche doit porter le message et le rang donnés dans le lot, et décrire le fichier préparé."""
    errors = []
    if "message" in e and e["message"] != entry["message"]:
        errors.append(f"message : {show(e['message'])}, attendu {show(entry['message'])}")
    if "rang" in e and (type(e["rang"]) is not type(entry["rang"]) or e["rang"] != entry["rang"]):
        errors.append(f"rang : {show(e['rang'])}, attendu {show(entry['rang'])}")
    if entry["type"] == "formule" and e.get("genre") in GENRES and e["genre"] != "formule":
        errors.append(f"genre : {show(e['genre'])}, attendu \"formule\" (le lot donne cette image pour une formule)")
    if isinstance(e.get("versions"), list):
        errors += check_versions(e["versions"], [v["fichier"] for v in entry["versions_anterieures"]])
    found = file_hash(entry["fichier"])
    if found is None:
        errors.append("fichier : absent du disque")
    elif found != entry["sha256"]:
        errors.append("le fichier a changé depuis la préparation du lot, relancer preparer_lots_images.py")
    return errors


def check_versions(value, expected):
    """Une entrée, et une seule, par version antérieure listée dans le lot."""
    names = [v["fichier"] for v in value if isinstance(v, dict) and isinstance(v.get("fichier"), str)]
    errors = [f"versions : version antérieure manquante : {name}" for name in expected if name not in names]
    for name, count in Counter(names).items():
        if name not in expected:
            errors.append(f"versions : {show(name)} n'est pas une version antérieure listée dans le lot")
        elif count > 1:
            errors.append(f"versions : {name} en double")
    return errors


def find_warnings(e):
    """Incohérences probables d'une fiche conforme : à relire, sans bloquer."""
    warnings = []
    if e["utilite"] == 0:
        filled = [c for c in ("formes", "cotes") if e[c]] + ["description"] * bool(e["description"].strip())
        if filled:
            warnings.append(f"utilité 0 mais {', '.join(filled)} non vide : vérifier si l'image est liée à l'arche")
    if e["utilite"] >= 1 and e["genre"] == "schema_cote" and not e["cotes"]:
        warnings.append("schéma coté sans aucune cote relevée")
    text = "".join(e["texte_lisible"].split())
    warnings += [f"cote {show(c['valeur'])} absente de texte_lisible" for c in e["cotes"]
                 if "".join(c["valeur"].split()) not in text]
    if e["utilite"] == 3 and e["lisibilite"] == "mauvaise":
        warnings.append("utilité 3 avec une mauvaise lisibilité")
    if e["utilite"] >= 2 and not e["formes"] and e["genre"] != "formule":
        warnings.append(f"utilité {e['utilite']} sans aucune forme décrite")
    return warnings


def check_lot(path, entries):
    """Renvoie (fiches par fichier, erreurs) pour un fichier de lot."""
    try:
        text = path.read_bytes().decode("utf-8-sig")
    except FileNotFoundError:
        return {}, ["fichier absent"]
    except UnicodeDecodeError as exc:
        return {}, [f"le fichier n'est pas en UTF-8 (octet {exc.start})"]
    expected = {i["fichier"]: i for i in entries}
    sheets, errors, lines = {}, [], {}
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
        found = check_sheet(e) + (check_reference(e, expected[name]) if known else [])
        if "fichier" in e and not isinstance(name, str):
            found.append(f"fichier : une chaîne est attendue, reçu {show(name)}")
        errors += [f"{place} : {x}" for x in found]
        if isinstance(name, str):
            lines.setdefault(name, []).append(n)
            sheets[name] = e
    for name, where in lines.items():
        if name not in expected:
            errors.append(f"fiche en trop : {show(name)} n'est pas attendu dans ce lot "
                          f"(ligne {', '.join(map(str, where))})")
        elif len(where) > 1:
            errors.append(f"fiche en double : {name} (lignes {', '.join(map(str, where))})")
    errors += [f"fiche manquante : {name}" for name in expected if name not in lines]
    return sheets, errors


# Fusion et rapport

def merge(lots, sheets, documents):
    """Une ligne par fichier : la fiche d'une image est recopiée pour ses autres fichiers."""
    rows = []
    for x in lots:
        for image in x["images"]:
            sheet = {c: sheets[image["fichier"]][c] for c in FIELDS}
            occurrences = [{c: o[c] for c in ("source", "message", "rang", "contexte")} for o in image["occurrences"]]
            for name in [image["fichier"], *image["copies"]]:
                rows.append({**sheet, "fichier": name, "lot": x["lot"],
                             "copie_de": "" if name == image["fichier"] else image["fichier"],
                             "media": image["media"], "occurrences": occurrences})
    rows.sort(key=lambda r: (entry_key({**r, "fichier": r["copie_de"] or r["fichier"]}, documents),
                             r["copie_de"] != "", r["fichier"]))
    return rows


def table(title, values, order):
    count, total = Counter(values), len(values)
    lines = [f"| {title} | Images | Part |", "|---|---:|---:|"]
    lines += [f"| {'(vide)' if k == '' else k} | {count[k]} | {100 * count[k] / total:.1f} % |"
              for k in order if k != "" or count[k]]
    return lines + [""]


def write_report(index, lots, rows, warnings, documents, media):
    sheets = [r for r in rows if not r["copie_de"]]

    def item(r, text):
        if not r["message"]:
            return f"- `{r['fichier']}` (sans message ni page) — {text}"
        date = (documents[r["message"]]["date"] or "sans date")[:10]
        return f"- `{r['fichier']}` (`{r['message']}`, {date}) — {text}"

    def section(title, items, none="Aucune."):
        return ["", f"## {title} ({len(items)})", "", *(items or [none])]

    missing = [x for x in index if x not in lots]
    r = ["# Rapport 1.5 — Analyse des images", "",
         "Produit par `outils/analyse/valider_fiches_images.py`, ne pas modifier à la main.", "",
         "## Couverture", "",
         f"- Lots contrôlés : {len(lots)} sur {len(index)}",
         f"- Images distinctes analysées : {len(sheets)} sur {sum(len(x['images']) for x in index)}",
         f"- Fichiers couverts : {len(rows)}, dont {len(rows) - len(sheets)} autres fichiers d'une même image "
         "(copie, vignette, version réduite : fiche recopiée)"]
    if missing:
        r.append(f"- Lots restant à analyser : {ranges(int(x['lot'][4:]) for x in missing)}")
    r += [f"- Fiches minimales (utilité 0) : {sum(e['utilite'] == 0 for e in sheets)}",
          f"- Formes décrites : {sum(len(e['formes']) for e in sheets)}",
          f"- Cotes relevées : {sum(len(e['cotes']) for e in sheets)}", "",
          "Les tableaux et les listes comptent les images distinctes.", ""]
    r += ["## Par source", "",
          "« Présentes » : images qui apparaissent dans la source, une même image pouvant compter dans plusieurs. "
          "« Fichier décrit » : images dont le fichier décrit vient de cette source.", "",
          "| Source | Présentes | Fichier décrit |", "|---|---:|---:|"]
    present = Counter(s for e in sheets for s in {o["source"] for o in e["occurrences"]})
    described = Counter(media[e["media"]]["main_file"]["source"] for e in sheets)
    r += [f"| {SOURCE_NAMES.get(s, s)} | {present[s]} | {described[s]} |"
          for s in sorted({*present, *described}, key=lambda s: (source_rank(s), s))]
    without = sum(not e["occurrences"] for e in sheets)
    r += [f"| Sans aucune apparition connue | {without} | |"] * bool(without) + [""]
    r += ["## Par genre", "", *table("Genre", [e["genre"] for e in sheets], GENRES)]
    r += ["## Par provenance", "", *table("Provenance", [e["provenance"] for e in sheets], ORIGINS)]
    r += ["## Par vue", "", *table("Vue", [e["vue"].strip().partition(" : ")[0] for e in sheets], VIEWS + [""])]
    r += ["## Par lisibilité", "", *table("Lisibilité", [e["lisibilite"] for e in sheets], LEGIBILITIES + [""])]
    r += ["## Par utilité", "", *table("Utilité", [e["utilite"] for e in sheets], SCORES)]
    crossed = Counter((e["utilite"], e["provenance"]) for e in sheets)
    r += ["## Utilité et provenance", "", "| Utilité | " + " | ".join(ORIGINS) + " |", "|---|" + "---:|" * len(ORIGINS)]
    r += [f"| {s} | " + " | ".join(str(crossed[s, o]) for o in ORIGINS) + " |" for s in SCORES]

    r += section("Images d'utilité 3", [item(e, f"{e['genre']} : {one_line(e['montre'])}")
                                        for e in sheets if e["utilite"] == 3])
    again = [item(e, e["genre"]) for e in sheets if e["utilite"] == 3 and e["genre"] in SECOND_LOOK_GENRES]
    r += section("Images à décrire une seconde fois", again)
    if again:
        r += ["", "Utilité 3 et genre " + ", ".join(f"`{g}`" for g in SECOND_LOOK_GENRES) + ". Préparer leurs lots :", "",
              "```", "python -I -X utf8 outils/analyse/preparer_lots_images.py --relecture "
                     "--sortie sources/analyses/images-relecture", "```"]
    versioned = [e for e in sheets if e["versions"]]
    r += section("Images à versions", ["\n".join([
        item(e, one_line(e["montre"])),
        *(f"  - par rapport à `{v['fichier']}` : {one_line(v['ecart'])}" for v in e["versions"])]) for e in versioned])
    reduced = []
    for e in sheets:
        record = media[e["media"]]
        states = [label for label, wanted in (
            ("vignette", record["main_file"]["vignette"]),
            ("largeur réduite", record["taille_reelle_manquante"] and not record["main_file"]["vignette"]),
            ("tronquée", record["main_file"].get("tronque"))) if wanted]
        if e["utilite"] >= 2 and states:
            reduced.append(item(e, f"{', '.join(states)}, utilité {e['utilite']} : {one_line(e['montre'])}"))
    r += section("Images utiles disponibles seulement en vignette, réduites ou tronquées", reduced)
    r += ["", "Utilité 2 ou 3 : à rechercher en priorité si les archives sont reprises."]
    r += section("Incertitudes des images utiles", [item(e, one_line(e["incertitudes"])) for e in sheets
                                                   if e["utilite"] >= 2 and e["incertitudes"].strip()])
    count = Counter(" ".join(x.split()) for e in sheets for x in e["elements"])
    top = sorted(count, key=lambda x: (-count[x], x))[:TOP_ELEMENTS]
    r += ["", "## Éléments les plus fréquents", "",
          f"{len(top)} sur {len(count)} noms distincts, sans regroupement des graphies.", ""]
    if top:
        r += ["| Élément | Images |", "|---|---:|", *(f"| {one_line(x)} | {count[x]} |" for x in top)]
    r += section("Avertissements du validateur",
                 [f"- {lot}, `{name}` : {one_line(w)}" for lot, name, w in warnings], "Aucun.")
    return "\n".join(r) + "\n"


def check_index(index, media, complete):
    """L'index doit correspondre à l'inventaire ; un index de relecture n'en couvre qu'une partie."""
    known = {i.get("media"): i for x in index for i in x["images"]}
    current = all(ident in media and [i["fichier"], i["sha256"], i["copies"], i["versions_anterieures"], i["occurrences"]]
                  == [media[ident]["fichier"], media[ident]["sha256"], [f["chemin"] for f in media[ident]["copies"]],
                      media[ident]["versions_anterieures"], media[ident]["occurrences"]] for ident, i in known.items())
    if not current or (complete and set(media) - set(known)):
        sys.exit("Les lots ne correspondent plus à l'inventaire : relancer outils/analyse/preparer_lots_images.py")


def main():
    p = argparse.ArgumentParser(description="Contrôle et fusion des fiches d'images de l'étape 1.5.")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement, sans fusionner")
    p.add_argument("--partiel", action="store_true", help="fusionner les lots analysés sans attendre les autres")
    p.add_argument("--dossier", type=Path, default=OUTPUT, metavar="DOSSIER",
                   help="dossier de l'index et des fiches (relecture ou essai)")
    p.add_argument("--sortie", type=Path, default=OUTPUT.parent, metavar="DOSSIER",
                   help="dossier de la fusion et du rapport (défaut : sources/analyses)")
    args = p.parse_args()
    main_folder = args.dossier.resolve() == OUTPUT.resolve()
    if args.lot and args.partiel:
        p.error("--lot contrôle sans fusionner : ne pas y joindre --partiel")
    # Fusionner une relecture ou un essai dans le dossier par défaut écraserait les vraies fiches.
    if not main_folder and not args.lot and args.sortie.resolve() == OUTPUT.parent.resolve():
        p.error("--dossier exige --sortie, vers un autre dossier que sources/analyses")

    if not (args.dossier / "index.jsonl").is_file():
        sys.exit("Index absent : lancer d'abord outils/analyse/preparer_lots_images.py")
    index = read_jsonl(args.dossier / "index.jsonl")
    documents, media = load_media()
    check_index(index, media, main_folder)

    known = {x["lot"] for x in index}
    chosen, folder = index, args.dossier / "fiches"
    if args.lot:
        wanted = {f"lot-{n:03d}" for n in args.lot}
        if wanted - known:
            sys.exit("Lot inconnu : " + ", ".join(sorted(wanted - known)))
        chosen = [x for x in index if x["lot"] in wanted]
    elif args.partiel:
        chosen = [x for x in index if (folder / f"{x['lot']}.jsonl").is_file()]
        waiting = [int(x["lot"][4:]) for x in index if x not in chosen]
        print(f"Lots restant à analyser : {ranges(waiting)}.")

    sheets, warnings, faulty, total = {}, [], 0, 0
    for x in chosen:
        read, errors = check_lot(folder / f"{x['lot']}.jsonl", x["images"])
        if errors:
            faulty, total = faulty + 1, total + len(errors)
            print(f"{x['lot']} : {len(errors)} erreur(s)")
            print("".join(f"  - {e}\n" for e in errors))
            continue
        found = [(x["lot"], i["fichier"], w) for i in x["images"] for w in find_warnings(read[i["fichier"]])]
        if args.lot:
            print(f"{x['lot']} : conforme ({len(read)} images)")
        for lot, name, w in found:
            print(f"  avertissement, {lot}, {name} : {w}")
        warnings += found
        sheets.update(read)
    if not args.lot and folder.is_dir():
        for f in sorted(folder.glob("*")):
            if f.suffix != ".jsonl" or f.stem not in known:
                faulty, total = faulty + 1, total + 1
                print(f"{f.name} : fichier en trop, ne correspond à aucun lot\n")

    if faulty:
        print(f"{total} erreur(s) dans {faulty} fichier(s) sur {len(chosen)} lot(s) contrôlé(s)."
              + ("" if args.lot else " Fusion non effectuée : une fusion antérieure éventuelle n'est pas à jour."))
        return 1
    print(f"{len(chosen)} lot(s) conforme(s), {len(sheets)} images, {len(warnings)} avertissement(s).")
    if args.lot:
        return 0
    if not chosen:
        print("Aucune fiche à fusionner : rien n'a été écrit.")
        return 1

    rows = merge(chosen, sheets, documents)
    report = write_report(index, chosen, rows, warnings, documents, media)
    args.sortie.mkdir(parents=True, exist_ok=True)
    (args.sortie / "images.jsonl").write_text(
        "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8", newline="\n")
    (args.sortie / REPORT).write_text(report, encoding="utf-8", newline="\n")
    print(f"Écrits : images.jsonl ({len(rows)} fichiers) et {REPORT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
