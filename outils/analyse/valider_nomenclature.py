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
from valider_etiquettes import hors_liste, lire_jsonl, montrer, objet_sans_doublon, une_ligne  # noqa: E402

RACINE = Path(__file__).resolve().parents[2]
HFR = RACINE / "sources" / "hfr"
DOSSIER = RACINE / "sources" / "faits" / "nomenclature"
LOTS = DOSSIER / "lots"
DRAPEAU = "nomme_element"

# Schéma : docs/projet/briefs/1.6-extraction-faits.md, section A.
CATEGORIES = ["structure", "propulsion", "habitat", "systeme", "lieu", "vaisseau", "phase", "vocabulaire"]
CHAMPS = ["nom", "variantes", "categorie", "definition", "fait_partie_de", "message", "citation", "remarque"]
NON_VIDES = ["nom", "definition", "message", "citation"]
CITATION_MAX = 300

TYPOGRAPHIE = str.maketrans({"’": "'", "‘": "'", "“": '"', "”": '"', "…": "..."})


def comparable(texte):
    """Neutralise ce que la recopie depuis le lot peut changer sans changer le passage."""
    texte = unicodedata.normalize("NFC", texte).translate(TYPOGRAPHIE).replace("↪", " ")
    return " ".join(texte.split())


def lire_lot(chemin):
    """Renvoie {identifiant: (texte du message, citations d'autres participants)}, prêts à comparer."""
    messages = {}
    contenu = chemin.read_text(encoding="utf-8")
    for m in re.finditer(r"^━━━━ MESSAGE (t\d+) .*?\n(.*?)^━━━━ FIN \1$", contenu, re.M | re.S):
        avant, _, reste = m[2].partition("━━ TEXTE\n")
        texte = re.split(r"^━━ ", reste, maxsplit=1, flags=re.M)[0]
        messages[m[1]] = comparable(texte), comparable(re.sub(r"^> ?", "", avant, flags=re.M))
    return messages


def controler_citation(citation, message):
    texte, autres = message
    cherche = comparable(citation)
    if cherche in texte:
        return []
    if cherche in autres:
        return ["citation : le passage vient d'une citation d'un autre participant, pas du texte de l'auteur"]
    # Plus long début retrouvé : montre à celui qui corrige où la recopie s'écarte du message.
    bas, haut = 0, len(cherche)
    while bas < haut:
        milieu = (bas + haut + 1) // 2
        bas, haut = (milieu, haut) if cherche[:milieu] in texte else (bas, milieu - 1)
    if bas < 10:
        return ["citation : passage introuvable dans le message"]
    fin = texte.index(cherche[:bas]) + bas
    debut = max(0, bas - 30)
    return [f"citation : s'écarte du message après {montrer_texte(cherche[debut:bas])} ; "
            f"message : {montrer_texte(texte[fin:fin + 30])}, citation : {montrer_texte(cherche[bas:bas + 30])}"]


def montrer_texte(texte):
    """Extrait lisible : accents gardés, caractères de contrôle échappés."""
    return "« " + "".join(c if c.isprintable() else ascii(c)[1:-1] for c in texte) + " »"


def controler_ligne(e, lot):
    if not isinstance(e, dict):
        return ["un objet JSON est attendu"]
    erreurs = [f"champ manquant : {c}" for c in CHAMPS if c not in e]
    erreurs += [f"champ inconnu : {montrer(c)}" for c in e if c not in CHAMPS]
    for champ in CHAMPS:
        if champ not in e or champ in ("variantes", "categorie"):
            continue
        if not isinstance(e[champ], str):
            erreurs.append(f"{champ} : une chaîne est attendue, reçu {montrer(e[champ])}")
        elif champ in NON_VIDES and not comparable(e[champ]):
            erreurs.append(f"{champ} : vide")
    if "categorie" in e and e["categorie"] not in CATEGORIES:
        erreurs.append(hors_liste("categorie", e["categorie"], CATEGORIES))
    if "variantes" in e:
        v = e["variantes"]
        if not isinstance(v, list) or not all(isinstance(x, str) and x.strip() for x in v):
            erreurs.append(f"variantes : une liste de chaînes non vides est attendue, reçu {montrer(v)}")
    message, citation = e.get("message"), e.get("citation")
    if isinstance(citation, str) and len(citation) > CITATION_MAX:
        erreurs.append(f"citation : {len(citation)} caractères, {CITATION_MAX} au plus")
    if isinstance(message, str) and message.strip():
        if message not in lot:
            erreurs.append(f"message : {montrer(message)} n'appartient pas à ce lot")
        elif isinstance(citation, str) and comparable(citation):
            erreurs += controler_citation(citation, lot[message])
    return erreurs


def controler_lot(chemin, lot):
    """Renvoie (lignes du relevé, erreurs) pour un fichier de lot."""
    try:
        texte = chemin.read_bytes().decode("utf-8-sig")
    except FileNotFoundError:
        return [], ["fichier absent (un lot sans aucun nom demande un fichier vide)"]
    except UnicodeDecodeError as exc:
        return [], [f"le fichier n'est pas en UTF-8 (octet {exc.start})"]
    lignes, erreurs, vues = [], [], {}
    for n, ligne in enumerate(texte.split("\n"), 1):
        if not ligne.strip():
            continue
        try:
            e = json.loads(ligne, object_pairs_hook=objet_sans_doublon)
        except (ValueError, RecursionError) as exc:
            erreurs.append(f"ligne {n} : JSON illisible ({exc})")
            continue
        nom = e.get("nom") if isinstance(e, dict) else None
        trouvees = controler_ligne(e, lot)
        erreurs += [f"ligne {n}, nom {montrer(nom)} : {x}" for x in trouvees]
        if not trouvees:
            cle = (comparable(e["nom"]), e["message"], comparable(e["citation"]))
            if cle in vues:
                erreurs.append(f"ligne {n}, nom {montrer(nom)} : répète la ligne {vues[cle]}")
            vues.setdefault(cle, n)
            lignes.append(e)
    return lignes, erreurs


def normaliser(nom):
    """Forme de regroupement : minuscules, sans accents, espaces et tirets unifiés, pluriel simple retiré."""
    texte = comparable(nom).lower().replace("œ", "oe").replace("æ", "ae")
    texte = "".join(c for c in unicodedata.normalize("NFD", texte) if not unicodedata.combining(c))
    mots = re.sub(r"[\s\-‐‑–—\"«»]+", " ", texte).split()
    return " ".join(m[:-1] if len(m) > 3 and re.search(r"([^s]s|[ae]ux)$", m) else m for m in mots)


def rediger_rapport(lignes, dates, ids):
    groupes = defaultdict(list)
    for e in lignes:
        groupes[normaliser(e["nom"])].append(e)
    ordre = sorted(groupes, key=lambda g: (-len(groupes[g]), g))
    lisible = lambda textes: ", ".join(une_ligne(t) for t in textes)  # noqa: E731
    lieu = lambda e: f"`{e['message']}`, {dates[e['message']][:10]}"  # noqa: E731

    r = ["# Relevé de nomenclature", "",
         "Produit par `outils/analyse/valider_nomenclature.py`, ne pas modifier à la main.", "",
         f"- Lignes : {len(lignes)}", f"- Noms distincts après normalisation : {len(groupes)}",
         f"- Messages ayant donné au moins un nom : {len({e['message'] for e in lignes})} sur {len(ids)}", "",
         "## Par catégorie", "", "| Catégorie | Lignes |", "|---|---:|"]
    categories = Counter(e["categorie"] for e in lignes)
    r += [f"| {c} | {categories[c]} |" for c in CATEGORIES]
    r += ["", "## Noms", "",
          "Regroupés sans tenir compte de la casse, des accents, des tirets ni du pluriel simple. "
          "Le nom affiché est la graphie la plus fréquente.", "",
          "| Nom | Lignes | Catégories | Premier message | Dernier message | Autres graphies | Variantes |",
          "|---|---:|---|---|---|---|---|"]
    for g in ordre:
        es = groupes[g]
        graphies = [n for n, _ in Counter(" ".join(e["nom"].split()) for e in es).most_common()]
        variantes = dict.fromkeys(" ".join(v.split()) for e in es for v in e["variantes"])
        cats = Counter(e["categorie"] for e in es).most_common()
        r.append(f"| {une_ligne(graphies[0])} | {len(es)} | "
                 + ", ".join(c if len(cats) == 1 else f"{c} ({n})" for c, n in cats)
                 + f" | {lieu(es[0])} | {lieu(es[-1])} | {lisible(graphies[1:])} | "
                 + f"{lisible(v for v in variantes if v not in graphies)} |")
    uniques = [groupes[g][0] for g in sorted(groupes) if len(groupes[g]) == 1]
    r += ["", f"## Noms à une seule occurrence ({len(uniques)})", ""]
    r += [f"- {une_ligne(e['nom'])} ({lieu(e)}) — {une_ligne(e['definition'])}" for e in uniques] or ["Aucun."]
    remarques = [e for e in lignes if e["remarque"].strip()]
    r += ["", f"## Remarques ({len(remarques)})", ""]
    r += [f"- {une_ligne(e['nom'])} ({lieu(e)}) — {une_ligne(e['remarque'])}" for e in remarques] or ["Aucune."]
    releves = {e["message"] for e in lignes}
    muets = [i for i in ids if i not in releves]
    r += ["", f"## Messages sans aucun nom relevé ({len(muets)})", "",
          ", ".join(f"`{i}`" for i in muets) or "Aucun."]
    return "\n".join(r) + "\n"


def main():
    p = argparse.ArgumentParser(description="Contrôle et fusion du relevé de nomenclature (étape 1.6 A).")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="contrôler ces lots seulement, sans fusionner")
    p.add_argument("--releves", type=Path, default=DOSSIER, metavar="DOSSIER",
                   help="dossier des relevés (pour un essai)")
    p.add_argument("--sortie", type=Path, default=DOSSIER, metavar="DOSSIER",
                   help="dossier de la fusion et du rapport (pour un essai)")
    args = p.parse_args()

    refaire = f"relancer preparer_lots.py --drapeau {DRAPEAU} --sortie sources/faits/nomenclature/lots"
    if not (LOTS / "index.jsonl").is_file():
        sys.exit(f"Lots absents : {refaire}")
    index = lire_jsonl(LOTS / "index.jsonl")
    ids = [i for x in index for i in x["ids"]]
    if sorted(ids) != sorted(e["id"] for e in lire_jsonl(HFR / "etiquettes.jsonl") if DRAPEAU in e["drapeaux"]):
        sys.exit(f"Les lots ne correspondent plus au tri : {refaire}")

    connus = {x["lot"] for x in index}
    choisis = index
    if args.lot:
        demandes = {f"lot-{n:03d}" for n in args.lot}
        if demandes - connus:
            sys.exit("Lot inconnu : " + ", ".join(sorted(demandes - connus)))
        choisis = [x for x in index if x["lot"] in demandes]

    releve, fautifs, total = [], 0, 0
    for x in choisis:
        lot = lire_lot(LOTS / x["fichier"])
        if list(lot) != x["ids"]:
            sys.exit(f"{x['fichier']} ne correspond pas à l'index : {refaire}")
        lignes, erreurs = controler_lot(args.releves / f"{x['lot']}.jsonl", lot)
        if erreurs:
            fautifs, total = fautifs + 1, total + len(erreurs)
            print(f"{x['lot']} : {len(erreurs)} erreur(s)")
            print("".join(f"  - {e}\n" for e in erreurs))
        else:
            muets = len(set(x["ids"]) - {e["message"] for e in lignes})
            print(f"{x['lot']} : conforme ({len(lignes)} noms relevés, {muets} message(s) sur {len(lot)} sans nom)")
        releve += lignes
    if not args.lot:
        for f in sorted(args.releves.glob("lot-*")):
            if f.suffix != ".jsonl" or f.stem not in connus:
                fautifs, total = fautifs + 1, total + 1
                print(f"{f.name} : fichier en trop, ne correspond à aucun lot\n")

    if fautifs:
        print(f"{total} erreur(s) dans {fautifs} fichier(s) sur {len(choisis)} lot(s) contrôlé(s)."
              + ("" if args.lot else " Fusion non effectuée : une fusion antérieure éventuelle n'est pas à jour."))
        return 1
    if args.lot:
        return 0

    rang = {i: n for n, i in enumerate(ids)}
    releve.sort(key=lambda e: rang[e["message"]])   # tri stable : l'ordre du relevé est gardé dans un message
    dates = {m["id"]: m["date"] for m in lire_jsonl(HFR / "messages.jsonl")}
    args.sortie.mkdir(parents=True, exist_ok=True)
    (args.sortie / "releve.jsonl").write_text(
        "".join(json.dumps({c: e[c] for c in CHAMPS}, ensure_ascii=False) + "\n" for e in releve),
        encoding="utf-8", newline="\n")
    (args.sortie / "rapport.md").write_text(rediger_rapport(releve, dates, ids), encoding="utf-8", newline="\n")
    print(f"{len(choisis)} lot(s) conforme(s), {len(releve)} noms relevés. Écrits : releve.jsonl et rapport.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
