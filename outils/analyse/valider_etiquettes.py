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

RACINE = Path(__file__).resolve().parents[2]
HFR = RACINE / "sources" / "hfr"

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
DRAPEAUX = ["chiffres", "calcul", "image_commentee", "image_non_commentee", "modifie_design", "valeur_divergente",
            "speculatif", "nomme_element", "renvoi_auteur", "renvoi_tiers", "reponse_objection"]
# Valeurs de la version 1 : la ressemblance seule ne suggérerait qu'une des deux remplaçantes.
REMPLACEES = {"renvoi_document": "renvoi_auteur ou renvoi_tiers"}
CHAMPS = ["id", "nature", "themes", "importance", "drapeaux", "resume", "a_revoir", "note"]
THEME_LIBRE = re.compile(r"autre:[^\W_][^\s:]*(?: [^\W_][^\s:]*)?")   # autre:<un ou deux mots>


def montrer(valeur):
    """Valeur citée dans un message d'erreur : échappée et bornée, car non fiable."""
    texte = json.dumps(valeur, ensure_ascii=True)
    return texte if len(texte) <= 80 else texte[:77] + "..."


def hors_liste(champ, valeur, permises):
    if isinstance(valeur, str) and valeur in REMPLACEES:
        return f"{champ} : {montrer(valeur)} hors liste (remplacé par {REMPLACEES[valeur]})"
    proche = difflib.get_close_matches(valeur, permises, 1) if isinstance(valeur, str) else []
    aide = f"proche : {proche[0]}" if proche else "valeurs permises : " + ", ".join(map(str, permises))
    return f"{champ} : {montrer(valeur)} hors liste ({aide})"


def controler_liste(champ, valeur, permises, libre=None):
    if not isinstance(valeur, list):
        return [f"{champ} : une liste est attendue, reçu {montrer(valeur)}"]
    erreurs, vus = [], []
    for v in valeur:
        if v in vus:
            erreurs.append(f"{champ} : {montrer(v)} en double")
        vus.append(v)
        if libre and isinstance(v, str) and v.startswith("autre:") and v[6:].replace(" ", "_") in permises:
            erreurs.append(f"{champ} : {montrer(v)} existe dans la liste, écrire {v[6:].replace(' ', '_')}")
            continue
        if isinstance(v, str) and (v in permises or (libre and libre.fullmatch(v))):
            continue
        if libre and isinstance(v, str) and v.startswith("autre"):
            erreurs.append(f"{champ} : {montrer(v)} mal formé (attendu autre:<un ou deux mots>, sans espace après « : »)")
        else:
            erreurs.append(hors_liste(champ, v, permises))
    return erreurs


def controler_ligne(e):
    """Erreurs de schéma d'une étiquette."""
    if not isinstance(e, dict):
        return ["un objet JSON est attendu"]
    erreurs = [f"champ manquant : {c}" for c in CHAMPS if c not in e]
    erreurs += [f"champ inconnu : {montrer(c)}" for c in e if c not in CHAMPS]
    if "id" in e and not isinstance(e["id"], str):
        erreurs.append(f"id : une chaîne est attendue, reçu {montrer(e['id'])}")
    if "nature" in e and e["nature"] not in NATURES:
        erreurs.append(hors_liste("nature", e["nature"], NATURES))
    if "themes" in e:
        erreurs += controler_liste("themes", e["themes"], THEMES, THEME_LIBRE)
    # type() et non isinstance : true vaudrait 1.
    if "importance" in e and (type(e["importance"]) is not int or e["importance"] not in IMPORTANCES):
        erreurs.append(f"importance : {montrer(e['importance'])} (attendu un entier parmi 0, 1, 2, 3)")
    if "drapeaux" in e:
        erreurs += controler_liste("drapeaux", e["drapeaux"], DRAPEAUX)
    for champ in ("resume", "a_revoir", "note"):
        if champ in e and not isinstance(e[champ], str):
            erreurs.append(f"{champ} : une chaîne est attendue, reçu {montrer(e[champ])}")
    if isinstance(e.get("resume"), str) and not e["resume"].strip() and e.get("nature") != "hors_sujet":
        erreurs.append("resume : vide alors que la nature n'est pas hors_sujet")
    if (isinstance(e.get("drapeaux"), list) and "valeur_divergente" in e["drapeaux"]
            and isinstance(e.get("note"), str) and not e["note"].strip()):
        erreurs.append("note : vide alors que le drapeau valeur_divergente est posé (y préciser les deux valeurs)")
    return erreurs


def objet_sans_doublon(paires):
    noms = [k for k, _ in paires]
    if len(set(noms)) != len(noms):
        raise ValueError("champ répété dans l'objet")
    return dict(paires)


def controler_lot(chemin, attendus):
    """Renvoie (étiquettes, erreurs) pour un fichier de lot."""
    try:
        texte = chemin.read_bytes().decode("utf-8-sig")
    except FileNotFoundError:
        return [], ["fichier absent"]
    except UnicodeDecodeError as exc:
        return [], [f"le fichier n'est pas en UTF-8 (octet {exc.start})"]
    etiquettes, erreurs, lignes_par_id = [], [], {}
    # split("\n") et non splitlines(), qui couperait aussi sur des caractères permis dans une chaîne JSON.
    for n, ligne in enumerate(texte.split("\n"), 1):
        if not ligne.strip():
            continue
        try:
            e = json.loads(ligne, object_pairs_hook=objet_sans_doublon)
        except (ValueError, RecursionError) as exc:
            erreurs.append(f"ligne {n} : JSON illisible ({exc})")
            continue
        ident = e.get("id") if isinstance(e, dict) else None
        lieu = f"ligne {n}, {ident if isinstance(ident, str) and re.fullmatch(r't[0-9]+', ident) else 'id ' + montrer(ident)}"
        erreurs += [f"{lieu} : {x}" for x in controler_ligne(e)]
        if isinstance(ident, str):
            lignes_par_id.setdefault(ident, []).append(n)
            etiquettes.append(e)
    for ident, lignes in lignes_par_id.items():
        if ident not in attendus:
            erreurs.append(f"identifiant en trop : {montrer(ident)} (ligne {', '.join(map(str, lignes))})")
        elif len(lignes) > 1:
            erreurs.append(f"identifiant en double : {ident} (lignes {', '.join(map(str, lignes))})")
    erreurs += [f"identifiant manquant : {i}" for i in attendus if i not in lignes_par_id]
    return etiquettes, erreurs


def tableau(titre, compte, ordre, total):
    lignes = [f"| {titre} | Messages | Part |", "|---|---:|---:|"]
    lignes += [f"| {k} | {compte[k]} | {100 * compte[k] / total:.1f} % |" for k in ordre]
    return lignes + [""]


def une_ligne(texte):
    """Texte produit par un modèle, rendu inerte dans une liste Markdown."""
    return re.sub(r"([\\`*_\[\]<>|])", r"\\\1", " ".join(texte.split()))


def rediger_rapport(messages, etiquettes):
    total = len(messages)
    paires = [(m, etiquettes[m["id"]]) for m in messages]
    es = [e for _, e in paires]
    themes = Counter(t for e in es for t in e["themes"])
    libres = Counter({t: n for t, n in themes.items() if t not in THEMES})
    annees = sorted({m["date"][:4] for m in messages})
    par_annee = Counter((m["date"][:4], e["nature"]) for m, e in paires)
    fortes = [(m, e) for m, e in paires if e["importance"] == 3]
    doutes = [(m, e) for m, e in paires if e["a_revoir"].strip()]
    notes = [(m, e) for m, e in paires if e["note"].strip()]

    r = ["# Rapport 1.4 — Tri des messages de l'auteur", "",
         "Produit par `outils/analyse/valider_etiquettes.py`, ne pas modifier à la main.", "",
         f"{total} messages étiquetés, du {messages[0]['date'][:10]} au {messages[-1]['date'][:10]}.", "",
         "## Par nature", ""]
    r += tableau("Nature", Counter(e["nature"] for e in es), NATURES, total)
    r += ["## Par thème", "", "Un message peut porter plusieurs thèmes, ou aucun.", ""]
    r += tableau("Thème", themes, sorted(THEMES, key=lambda t: (-themes[t], t)), total)
    r += [f"Messages sans thème : {sum(not e['themes'] for e in es)}.", "", "### Thèmes libres", ""]
    r += tableau("Thème", libres, sorted(libres, key=lambda t: (-libres[t], t)), total) if libres else ["Aucun.", ""]
    r += ["## Par importance", ""]
    r += tableau("Importance", Counter(e["importance"] for e in es), IMPORTANCES, total)
    r += ["## Par année", "", "| Année | Messages | " + " | ".join(NATURES) + " |",
          "|---|---:|" + "---:|" * len(NATURES)]
    for a in annees:
        valeurs = [par_annee[a, n] for n in NATURES]
        r.append(f"| {a} | {sum(valeurs)} | " + " | ".join(map(str, valeurs)) + " |")
    r += ["", "## Par drapeau", ""]
    r += tableau("Drapeau", Counter(d for e in es for d in e["drapeaux"]), DRAPEAUX, total)
    r += [f"## Messages d'importance 3 ({len(fortes)})", ""]
    r += [f"- `{m['id']}` ({m['date'][:10]}, page {m['page']}) — {', '.join(e['themes']) or 'sans thème'} : "
          f"{une_ligne(e['resume'])}" for m, e in fortes] or ["Aucun."]
    r += ["", f"## Classements à revoir ({len(doutes)})", ""]
    r += [f"- `{m['id']}` ({m['date'][:10]}, page {m['page']}) — {une_ligne(e['a_revoir'])}"
          for m, e in doutes] or ["Aucun."]
    r += ["", f"## Notes sur le contenu ({len(notes)})", ""]
    r += [f"- `{m['id']}` ({m['date'][:10]}, page {m['page']}) — {une_ligne(e['note'])}"
          for m, e in notes] or ["Aucune."]
    return "\n".join(r) + "\n"


def lire_jsonl(chemin):
    with chemin.open(encoding="utf-8") as f:
        return [json.loads(ligne) for ligne in f]


def main():
    p = argparse.ArgumentParser(description="Contrôle et fusion des étiquettes de l'étape 1.4.")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement, sans fusionner")
    p.add_argument("--etiquettes", type=Path, default=HFR / "etiquettes", metavar="DOSSIER",
                   help="dossier des étiquettes (pour un essai)")
    p.add_argument("--sortie", type=Path, default=HFR, metavar="DOSSIER",
                   help="dossier de la fusion et du rapport (pour un essai)")
    args = p.parse_args()

    chemin_index = HFR / "lots" / "index.jsonl"
    if not chemin_index.is_file():
        sys.exit("Index absent : lancer d'abord outils/analyse/preparer_lots.py")
    index = lire_jsonl(chemin_index)
    messages = [m for m in lire_jsonl(HFR / "messages.jsonl") if m["est_auteur_arche"]]
    if sorted(i for x in index for i in x["ids"]) != sorted(m["id"] for m in messages):
        sys.exit("Les lots ne correspondent plus à messages.jsonl : relancer outils/analyse/preparer_lots.py")

    connus = {x["lot"] for x in index}
    choisis = index
    if args.lot:
        demandes = {f"lot-{n:03d}" for n in args.lot}
        if demandes - connus:
            sys.exit("Lot inconnu : " + ", ".join(sorted(demandes - connus)))
        choisis = [x for x in index if x["lot"] in demandes]

    etiquettes, fautifs, total = {}, 0, 0
    for x in choisis:
        lues, erreurs = controler_lot(args.etiquettes / f"{x['lot']}.jsonl", x["ids"])
        if erreurs:
            fautifs, total = fautifs + 1, total + len(erreurs)
            print(f"{x['lot']} : {len(erreurs)} erreur(s)")
            print("".join(f"  - {e}\n" for e in erreurs))
        elif args.lot:
            print(f"{x['lot']} : conforme ({len(lues)} messages)")
        etiquettes.update((e["id"], e) for e in lues)
    if not args.lot:
        for f in sorted(args.etiquettes.glob("*")):
            if f.suffix != ".jsonl" or f.stem not in connus:
                fautifs, total = fautifs + 1, total + 1
                print(f"{f.name} : fichier en trop, ne correspond à aucun lot\n")

    if fautifs:
        print(f"{total} erreur(s) dans {fautifs} fichier(s) sur {len(choisis)} lot(s) contrôlé(s)."
              + ("" if args.lot else " Fusion non effectuée : une fusion antérieure éventuelle n'est pas à jour."))
        return 1
    print(f"{len(choisis)} lot(s) conforme(s), {len(etiquettes)} messages.")
    if args.lot:
        return 0

    args.sortie.mkdir(parents=True, exist_ok=True)
    (args.sortie / "etiquettes.jsonl").write_text(
        "".join(json.dumps({c: etiquettes[m["id"]][c] for c in CHAMPS}, ensure_ascii=False) + "\n" for m in messages),
        encoding="utf-8", newline="\n")
    (args.sortie / "rapport-1.4.md").write_text(rediger_rapport(messages, etiquettes), encoding="utf-8", newline="\n")
    print("Écrits : etiquettes.jsonl et rapport-1.4.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
