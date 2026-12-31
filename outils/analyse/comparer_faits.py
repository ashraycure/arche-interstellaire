"""Compare deux extractions indépendantes des mêmes lots (étape 1.6 B, pour l'essai C).

Lit deux dossiers de fichiers lot-NNN.jsonl. Écrit comparaison.jsonl et comparaison.md dans le dossier de --sortie.
Bibliothèque standard seulement, aucun accès réseau, sortie déterministe.
Usage (depuis la racine du projet) :
    python -I -X utf8 outils/analyse/comparer_faits.py --b sources/faits/essai/extraction --lot 1 40 200
Sans --lot, compare tous les lots présents des deux côtés.
Avec --sans-controle, accepte des fichiers écrits pour un autre état du schéma : il suffit que chaque ligne soit du JSON
lisible, qu'elle désigne un message du lot et que sa citation se retrouve dans le texte ou dans le bloc d'image.
Code de sortie : 0 si la comparaison est écrite, 1 si un fichier n'est pas conforme (ou pas comparable).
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
from preparer_lots_faits import FOLDER  # noqa: E402
from valider_etiquettes import one_line, show  # noqa: E402
from valider_faits import FIELDS, NONE, check_lot, choose_lots, load_context  # noqa: E402
from valider_nomenclature import comparable, normalize  # noqa: E402

COMPARED = ["type", "element", "theme", "valeur", "unite", "precision", "statut", "variante", "origine", "visuel"]
OVERLAP_MIN = 0.5
# Troisième passe : part de mots communs exigée entre deux énoncés. Mieux vaut un isolé de trop qu'une paire fausse.
SHARED_WORDS_MIN = 0.5
NATURES = ["paire", "a_contenu", "b_contenu", "a_seul", "b_seul"]
PLACES = {"texte": "Texte", "image": "Images"}
# Mots sans contenu, sous la forme que leur donne normalize(). « sans », « pas », « sur » et « sous » portent du sens.
EMPTY_WORDS = set(normalize("le la les l de du des d un une et ou a à au aux en dans par pour est sont que qui se s son sa "
                            "ses avec il elle ce cette n ne y").split())
# Deux énoncés qui ne diffèrent que par l'un de ces mots disent des choses différentes.
OPPOSITES = [(normalize(x), normalize(y)) for x, y in (
    ("avant", "arrière"), ("intérieur", "extérieur"), ("intérieure", "extérieure"), ("haut", "bas"),
    ("gauche", "droite"), ("supérieur", "inférieur"), ("supérieure", "inférieure"), ("minimum", "maximum"),
    ("minimale", "maximale"), ("sur", "sous"), ("chaude", "froide"), ("chaud", "froid"))]
DEFAULTS = {"valeur": None, "valeur_max": None, "image": None, "visuel": False}


def read_loose(path, row, spaces):
    """(faits numérotés, erreurs) comme check_lot, en n'exigeant que ce qu'il faut pour comparer."""
    try:
        text = path.read_bytes().decode("utf-8-sig")
    except (FileNotFoundError, UnicodeDecodeError) as exc:
        return [], ["fichier absent" if isinstance(exc, FileNotFoundError) else "le fichier n'est pas en UTF-8"]
    facts, errors = [], []
    for n, line in enumerate(text.split("\n"), 1):
        if not line.strip():
            continue
        try:
            e = json.loads(line)
            json.dumps(e, ensure_ascii=False).encode("utf-8")   # demi-caractère \ud800 : impossible à réécrire
        except (ValueError, RecursionError) as exc:
            errors.append(f"ligne {n} : JSON illisible ({exc})")
            continue
        if not isinstance(e, dict):
            errors.append(f"ligne {n} : un objet JSON est attendu")
            continue
        e = {**{c: DEFAULTS.get(c, "") for c in FIELDS}, **e}
        wrong = [c for c in FIELDS if c not in DEFAULTS and not isinstance(e[c], str)]
        if wrong:
            errors.append(f"ligne {n} : une chaîne est attendue pour {', '.join(wrong)}")
        elif e["image"] is not None and type(e["image"]) is not int:
            errors.append(f"ligne {n} : image {show(e['image'])} (attendu un rang sans guillemets, ou null)")
        elif e["message"] not in row["ids"]:
            errors.append(f"ligne {n} : message {show(e['message'])} n'appartient pas à ce lot")
        elif e["type"] != NONE and not (comparable(e["citation"]) and find_spans(e, spaces[e["message"]])[1]):
            errors.append(f"ligne {n}, {e['message']} : citation vide ou introuvable à l'endroit que dit l'origine")
        else:
            facts.append((n, e))
    return facts, errors


def find_spans(e, spaces):
    """(endroit, [(début, fin)…]) : tous les emplacements de la citation dans le texte ou le bloc d'image."""
    place = e["image"] if e["origine"] == "image" and e["image"] is not None else 0
    # Un rang d'image inconnu ne donne aucun emplacement : read_loose le signale.
    text, needle = spaces["images"].get(place, "") if place else spaces["text"], comparable(e["citation"])
    spans, start = [], text.find(needle)
    while start >= 0:
        spans.append((start, start + len(needle)))
        start = text.find(needle, start + 1)
    return place, spans


def overlap(a, b):
    """Part de la plus courte des deux citations couverte par l'autre."""
    if a[0] != b[0]:
        return 0.0
    return max((max(0, min(x[1], y[1]) - max(x[0], y[0])) / min(x[1] - x[0], y[1] - y[0])
                for x in a[1] for y in b[1]), default=0.0)


def is_inside(a, b):
    """Vrai si la citation a est entièrement contenue dans la citation b, au même endroit."""
    return a[0] == b[0] and any(y[0] <= x[0] and x[1] <= y[1] for x in a[1] for y in b[1])


def resemblance(a, b):
    """Ressemblance des énoncés, caractère par caractère : départage des candidats déjà plausibles."""
    return difflib.SequenceMatcher(None, comparable(a["enonce"]), comparable(b["enonce"]), False).ratio()


def find_words(e):
    return set(re.findall(r"\w+", normalize(e["enonce"]))) - EMPTY_WORDS


def shared_words(a, b):
    """Part de mots communs aux deux énoncés ; 0 s'ils s'opposent par un mot ou par leurs nombres."""
    x, y = find_words(a), find_words(b)
    for one, other in OPPOSITES:
        if {one, other} & x == {one} and {one, other} & y == {other} \
                or {one, other} & x == {other} and {one, other} & y == {one}:
            return 0.0
    digits_x, digits_y = ({w for w in words if w[0].isdigit()} for words in (x, y))
    if digits_x and digits_y and not digits_x & digits_y:
        return 0.0
    return 2 * len(x & y) / max(len(x) + len(y), 1)


def disagree(a, b):
    return a["valeur"] is not None and b["valeur"] is not None and a["valeur"] != b["valeur"]


def rank_pair(a, b, shared):
    """Clé de tri, la meilleure paire d'abord : une même phrase peut porter plusieurs faits de chaque côté.

    À recouvrement égal (au dixième), la ressemblance des énoncés décide ; mais « 11° de large » et « 14° de long » se
    ressemblent : deux valeurs contraires passent en dernier, et une valeur commune vaut un peu de ressemblance.
    """
    same = a["valeur"] is not None and a["valeur"] == b["valeur"]
    return (-round(shared, 1), disagree(a, b), -round(resemblance(a, b) + 0.2 * same, 6),
            -(a["type"] == b["type"]) - (a["element"] == b["element"]))


def pair_facts(first, second, spans_a, spans_b):
    """Paires (rang dans A, rang dans B, recouvrement, passe), un fait servant au plus une fois.

    Passe 1 : citations qui se recouvrent. Passe 2 : même type et même valeur. Passe 3 : même endroit, même élément ou
    même valeur, énoncés qui partagent au moins la moitié de leurs mots.
    """
    passes = [], [], []
    for i, a in enumerate(first):
        for j, b in enumerate(second):
            if a["message"] != b["message"]:
                continue
            shared = overlap(spans_a[i], spans_b[j])
            same = a["valeur"] is not None and a["valeur"] == b["valeur"]
            if shared >= OVERLAP_MIN:
                passes[0].append((rank_pair(a, b, shared), i, j, shared))
                continue
            if same and a["type"] == b["type"]:
                passes[1].append((rank_pair(a, b, shared), i, j, shared))
            if spans_a[i][0] == spans_b[j][0] and (same or a["element"] == b["element"]) and not disagree(a, b):
                words = shared_words(a, b)
                if words >= SHARED_WORDS_MIN:
                    passes[2].append(((-round(words, 6), *rank_pair(a, b, shared)), i, j, shared))
    pairs, used_a, used_b = [], set(), set()
    for number, candidates in enumerate(passes, 1):
        for _, i, j, shared in sorted(candidates):
            if i not in used_a and j not in used_b:
                used_a.add(i)
                used_b.add(j)
                pairs.append((i, j, shared, number))
    return sorted(pairs)


def compare_lot(row, first, second, spaces):
    """Paires et faits isolés d'un lot, message par message."""
    a, b = ([e for _, e in facts if e["type"] != NONE] for facts in (first, second))
    spans_a, spans_b = ([find_spans(e, spaces[e["message"]]) for e in facts] for facts in (a, b))
    pairs = pair_facts(a, b, spans_a, spans_b)

    def make_row(nature, one, other, **more):
        return {"lot": row["lot"], "message": (one or other)["message"], "nature": nature, "passe": None,
                "recouvrement": None, "ecarts": [], "a": one, "b": other, "sens": None, "voisin": None, **more}

    rows = [make_row("paire", a[i], b[j], passe=number, recouvrement=round(shared, 2),
                     ecarts=[c for c in COMPARED if a[i][c] != b[j][c]]) for i, j, shared, number in pairs]
    for side, facts, spans, others, other_spans, used in (
            ("a", a, spans_a, b, spans_b, {p[0] for p in pairs}), ("b", b, spans_b, a, spans_a, {p[1] for p in pairs})):
        for i, e in enumerate(facts):
            if i in used:
                continue
            # D'abord les faits plus larges que celui-ci, ensuite les plus étroits, puis le plus ressemblant.
            near = []
            for j, o in enumerate(others):
                if o["message"] == e["message"]:
                    inside = is_inside(spans[i], other_spans[j])
                    if inside or is_inside(other_spans[j], spans[i]):
                        near.append((not inside, -resemblance(e, o), j))
            wider, _, j = min(near, default=(None, None, None))
            rows.append(make_row(f"{side}_{'contenu' if near else 'seul'}", e if side == "a" else None,
                                 e if side == "b" else None, voisin=others[j] if near else None,
                                 sens=("contient" if wider else "contenue") if near else None))
    order = {ident: n for n, ident in enumerate(row["ids"])}
    return sorted(rows, key=lambda r: (order[r["message"]], NATURES.index(r["nature"])))


def rate(part, total):
    return f"{100 * part / total:.0f} %" if total else "—"


def place_of(e):
    """Endroit de la citation : `texte_et_image` cite le texte."""
    return "image" if e["origine"] == "image" and e["image"] is not None else "texte"


def count_sides(rows, place=None):
    """Colonnes communes des tableaux : faits, appariés, contenus et seuls de chaque côté, puis les deux accords.

    Comptées en faits et non en paires : les deux faits d'une paire de la passe 2 peuvent être à deux endroits.
    """
    n = Counter((side, q["nature"]) for q in rows for side in "ab" if q[side] and place in (None, place_of(q[side])))
    total = {side: sum(v for (s, _), v in n.items() if s == side) for side in "ab"}
    paired = n["a", "paire"] + n["b", "paire"]
    inside = n["a", "a_contenu"] + n["b", "b_contenu"]
    matched = str(n["a", "paire"]) if n["a", "paire"] == n["b", "paire"] else f"{n['a', 'paire']} / {n['b', 'paire']}"
    return (f"{total['a']} | {total['b']} | {matched} | {n['a', 'a_contenu']} | {n['b', 'b_contenu']} | "
            f"{n['a', 'a_seul']} | {n['b', 'b_seul']} | {rate(paired, sum(total.values()))} | "
            f"{rate(paired + inside, sum(total.values()))} |")


def shown(value):
    return "`" + ("null" if value is None else "(vide)" if value == "" else str(value).lower() if isinstance(value, bool)
                  else str(value).replace("`", "'")) + "`"


def describe_alone(q):
    side = "a" if q["a"] else "b"
    e, near = q[side], q["voisin"]
    lines = [f"- **{side.upper()} {'contenu' if near else 'seul'}** ({e['type']}, `{one_line(e['element'])}`, "
             f"{PLACES[place_of(e)].lower().rstrip('s')}) : {one_line(e['enonce'])}",
             f"  - citation : « {one_line(e['citation'])} »"]
    if near:
        lines += [f"  - citation {'contenue dans celle' if q['sens'] == 'contenue' else 'plus large que celle'} "
                  f"du fait voisin de {'B' if side == 'a' else 'A'} : {one_line(near['enonce'])}",
                  f"  - citation du voisin : « {one_line(near['citation'])} »"]
    return lines


def list_alone(title, note, rows):
    r, place = ["", f"## {title} ({len(rows)})", "", note], None
    for q in rows:
        if (q["lot"], q["message"]) != place:
            place = q["lot"], q["message"]
            r += ["", f"### {q['lot']}, `{q['message']}`", ""]
        r += describe_alone(q)
    return r + ([] if rows else ["", "Aucun."])


def write_report(rows, lots, loose):
    pairs = [q for q in rows if q["nature"] == "paire"]
    header = "Faits A | Faits B | Appariés | A contenus | B contenus | A seuls | B seuls | Accord | Accord large |"
    rule = "---:|" * 9
    r = ["# Comparaison de deux extractions", "",
         "Produit par `outils/analyse/comparer_faits.py`, ne pas modifier à la main.", "",
         f"Lots comparés : {', '.join(x['lot'] for x in lots)}."
         + (" Fichiers lus sans contrôle de conformité (`--sans-controle`)." if loose else ""), "",
         "- **Accord** : part des faits, des deux côtés réunis, appariés à un fait de l'autre côté.",
         "- **Contenu** : fait sans pendant, mais dont la citation est contenue dans celle d'un fait de l'autre côté, "
         "ou la contient. En général un découpage différent du même passage, pas un oubli.",
         "- **Accord large** : les faits contenus comptent comme retrouvés.", "",
         "## Par lot", "", f"| Lot | Série | {header}", f"|---|---|{rule}"]
    r += [f"| {x['lot']} | {x['serie']} | {count_sides([q for q in rows if q['lot'] == x['lot']])}" for x in lots]
    r += [f"| Total |  | {count_sides(rows)}", "",
          "## Texte et images", "", "D'après l'endroit de la citation : l'origine `texte_et_image` compte dans le texte. "
          "« n / m » : faits appariés de A et de B, quand une paire réunit deux endroits.", "",
          f"| Lot | Endroit | {header}", f"|---|---|{rule}"]
    r += [f"| {label} | {PLACES[p]} | {count_sides(chosen, p)}"
          for label, chosen in [*((x["lot"], [q for q in rows if q["lot"] == x["lot"]]) for x in lots), ("Total", rows)]
          for p in PLACES if any(q[s] and place_of(q[s]) == p for q in chosen for s in "ab")]
    passes = Counter(q["passe"] for q in pairs)
    r += ["", "## Paires par passe", "", "| Passe | Paires |", "|---|---:|",
          f"| 1. Citations qui se recouvrent | {passes[1]} |", f"| 2. Même type et même valeur | {passes[2]} |",
          f"| 3. Même endroit, énoncés ressemblants, même élément ou même valeur | {passes[3]} |"]
    differing = Counter(c for q in pairs for c in q["ecarts"])
    r += ["", "## Écarts entre faits appariés", "", "| Champ | Paires en écart | Part |", "|---|---:|---:|"]
    r += [f"| `{c}` | {differing[c]} | {rate(differing[c], len(pairs))} |" for c in COMPARED]
    r += ["", f"Paires sans aucun écart : {sum(not q['ecarts'] for q in pairs)} sur {len(pairs)}.", "",
          "### Détail", "", "Les paires des passes 2 et 3 sont toutes listées, même sans écart : ce sont les moins sûres.", ""]
    r += [f"- {q['lot']}, `{q['message']}`" + (f" (passe {q['passe']})" if q["passe"] > 1 else "") + " — "
          + (" ; ".join(f"{c} : A {shown(q['a'][c])}, B {shown(q['b'][c])}" for c in q["ecarts"]) or "aucun écart")
          + f"\n  - A : {one_line(q['a']['enonce'])}\n  - B : {one_line(q['b']['enonce'])}"
          for q in pairs if q["ecarts"] or q["passe"] > 1] or ["Aucun."]
    r += list_alone("Faits présents d'un seul côté", "Oublis possibles d'un côté, ou fait cité ailleurs que son pendant.",
                    [q for q in rows if q["nature"].endswith("_seul")])
    r += list_alone("Faits contenus dans un fait de l'autre côté",
                    "Le fait voisin est le plus ressemblant de ceux dont la citation contient celle-ci ou, à défaut, y est "
                    "contenue. Une citation plus large que celle du voisin peut porter une information que l'autre côté "
                    "n'a pas : à regarder.",
                    [q for q in rows if q["nature"].endswith("_contenu")])
    return "\n".join(r) + "\n"


def main():
    p = argparse.ArgumentParser(description="Compare deux extractions des mêmes lots.")
    p.add_argument("--a", type=Path, default=FOLDER / "extraction", metavar="DOSSIER",
                   help="fichiers lot-NNN.jsonl de la première extraction (défaut : sources/faits/extraction)")
    p.add_argument("--b", type=Path, required=True, metavar="DOSSIER",
                   help="fichiers lot-NNN.jsonl de la seconde extraction")
    p.add_argument("--lot", type=int, nargs="+", metavar="N", help="lots à comparer (défaut : ceux présents des deux côtés)")
    p.add_argument("--sortie", type=Path, default=FOLDER / "essai", metavar="DOSSIER",
                   help="dossier de la comparaison (défaut : sources/faits/essai)")
    p.add_argument("--sans-controle", action="store_true",
                   help="ne pas exiger la conformité au schéma actuel : JSON lisible et citations localisables suffisent")
    args = p.parse_args()
    if args.a.resolve() == args.b.resolve():
        p.error("--a et --b désignent le même dossier")

    index, _, spaces, vocabulary = load_context()
    lots = choose_lots(index, args.lot) if args.lot else [
        x for x in index if all((folder / f"{x['lot']}.jsonl").is_file() for folder in (args.a, args.b))]
    if not lots:
        sys.exit("Aucun lot présent des deux côtés : rien n'a été écrit.")
    rows, faulty = [], 0
    for x in lots:
        sides = []
        for label, folder in (("A", args.a), ("B", args.b)):
            path = folder / f"{x['lot']}.jsonl"
            facts, errors = read_loose(path, x, spaces) if args.sans_controle else check_lot(path, x, spaces, vocabulary)
            sides.append(facts)
            if errors:
                faulty += 1
                print(f"{x['lot']}, extraction {label} : {len(errors)} erreur(s)")
                print("".join(f"  - {e}\n" for e in errors))
        if not faulty:
            rows += compare_lot(x, *sides, spaces)
    if faulty:
        print(f"{faulty} fichier(s) {'non comparable(s)' if args.sans_controle else 'non conforme(s)'} : "
              "comparaison non effectuée."
              + ("" if args.sans_controle else " Fichiers d'un ancien état du schéma : ajouter --sans-controle."))
        return 1

    args.sortie.mkdir(parents=True, exist_ok=True)
    (args.sortie / "comparaison.jsonl").write_text(
        "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8", newline="\n")
    (args.sortie / "comparaison.md").write_text(write_report(rows, lots, args.sans_controle), encoding="utf-8", newline="\n")
    count = Counter(r["nature"] for r in rows)
    print(f"{len(lots)} lot(s) comparé(s) : {count['paire']} paires ; contenus dans un fait de l'autre côté : "
          f"{count['a_contenu']} de A, {count['b_contenu']} de B ; seuls : {count['a_seul']} de A, {count['b_seul']} de B. "
          "Écrits : comparaison.jsonl et comparaison.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
