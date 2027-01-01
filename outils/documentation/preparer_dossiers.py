"""Compose un dossier de faits par domaine, pour l'arbitrage et la rédaction.

Entrée : sources/faits/faits.jsonl, outils/documentation/domaines.yaml.
Sortie : sources/arbitrage/dossiers/<domaine>.md (reconstructibles, non versionnés).

Dans un dossier, les faits sont rangés par élément ; pour chacun, d'abord les grandeurs chiffrées,
par nom de grandeur puis par date, ensuite le reste par type puis par date. Les redites exactes
(même énoncé, ou même grandeur et même valeur dans les mêmes conditions) sont réunies sur la ligne
de la plus récente ; les identifiants des autres suivent. L'annexe donne les grandeurs chiffrées
rangées ailleurs, pour les éléments dont ce domaine a le plus de faits.
"""

import argparse
import collections
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from commun_doc import DOSSIERS, domain_of, format_value, load_domains, load_facts, normalize

TYPE_ORDER = [
    "grandeur", "hypothese_calcul", "changement", "nom", "exigence", "description", "relation",
    "fonction", "fonctionnement", "justification", "question_ouverte",
]
STATUS_MARKS = {
    "affirme": "", "envisage": "ENVISAGÉ ", "abandonne": "ABANDONNÉ ", "ancien": "ANCIEN ",
    "fiction": "FICTION ", "tiers": "TIERS ",
}

HEADER = """# Dossier « {title} »

{count} faits en {lines} lignes, {annex} lignes d'annexe. Une ligne par fait :

`id [date] STATUT énoncé {{grandeur = valeur}} (précisions)` ; `=` devant des identifiants : redites du même fait.
Marques de précision : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. `img` : fichier d'où vient le fait,
`img!` si sa description est contestée. La citation exacte de chaque fait se lit par
`python -X utf8 outils/documentation/consulter_faits.py <id> [<id>…]`, ou `--cherche "<expression>"`.
"""


def merge_key(fact):
    context = (fact["element"], fact["statut"], normalize(fact["variante"]), normalize(fact["condition"]))
    if fact["valeur"] is not None:
        return context + (
            "valeur", normalize(fact["grandeur"]), fact["valeur"], fact["valeur_max"],
            normalize(fact["unite"]),
        )
    return context + ("enonce", normalize(fact["enonce"]))


def format_group(group):
    fact = group[-1]
    parts = [f"{fact['id']} [{fact['date'][:7]}] {STATUS_MARKS[fact['statut']]}{fact['enonce']}"]
    value = format_value(fact)
    if value:
        parts.append(f"{{{fact['grandeur']} = {value}}}")
    details = []
    if fact["variante"]:
        details.append(f"variante : {fact['variante']}")
    if fact["condition"]:
        details.append(f"condition : {fact['condition']}")
    if fact["calcul"]:
        details.append(f"calcul : {fact['calcul']}")
    if fact["element_lie"]:
        details.append(f"lié à : {fact['element_lie']}")
    if fact["fichier_image"]:
        mark = "img!" if fact["image_contestee"] else "img"
        details.append(f"{mark} : {fact['fichier_image'].rsplit('/', 1)[-1]}")
    if fact["remarque"]:
        details.append(f"remarque : {fact['remarque']}")
    if details:
        parts.append(f"({' ; '.join(details)})")
    if len(group) > 1:
        parts.append("= " + ", ".join(f"{other['id']} [{other['date'][:7]}]" for other in group[:-1]))
    return " ".join(parts)


def group_facts(facts):
    groups = collections.OrderedDict()
    for fact in sorted(facts, key=lambda item: (item["date"], item["id"])):
        groups.setdefault(merge_key(fact), []).append(fact)
    return list(groups.values())


def format_element(facts):
    groups = group_facts(facts)
    valued = [group for group in groups if group[-1]["valeur"] is not None]
    others = [group for group in groups if group[-1]["valeur"] is None]
    lines = []
    if valued:
        valued.sort(key=lambda group: (normalize(group[-1]["grandeur"]), group[-1]["date"], group[-1]["id"]))
        lines.append("### Grandeurs")
        lines.extend(format_group(group) for group in valued)
    for kind in TYPE_ORDER:
        selected = [group for group in others if group[-1]["type"] == kind]
        if selected:
            lines.append(f"### {kind}")
            lines.extend(format_group(group) for group in selected)
    return lines


def compose(domain, facts, others, homes):
    by_element = collections.defaultdict(list)
    for fact in facts:
        by_element[fact["element"]].append(fact)
    order = sorted(by_element, key=lambda element: (-len(by_element[element]), element))
    body = []
    for element in order:
        body.append(f"\n## {element} ({len(by_element[element])} faits)\n")
        body.extend(format_element(by_element[element]))
    main_elements = {element for element in homes if homes[element] == domain["id"]}
    extra = [fact for fact in others if fact["element"] in main_elements and fact["type"] in ("grandeur", "changement")
             and fact["statut"] not in ("tiers", "fiction") and fact["valeur"] is not None]
    annex = []
    for element in sorted({fact["element"] for fact in extra}):
        annex.append(f"\n## Annexe — {element} : grandeurs rangées dans un autre domaine\n")
        annex.extend(line for line in format_element([f for f in extra if f["element"] == element])
                     if not line.startswith("###"))
    count = lambda rows: sum(1 for row in rows if row and not row.lstrip("\n").startswith("#"))
    header = HEADER.format(title=domain["titre"], count=len(facts), lines=count(body), annex=count(annex))
    return header + "\n".join(body + annex) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--domaine", help="ne composer que ce dossier")
    arguments = parser.parse_args()
    domains = load_domains()
    facts = load_facts()
    assigned = {fact["id"]: domain_of(fact, domains) for fact in facts}
    counts = collections.defaultdict(collections.Counter)
    for fact in facts:
        counts[fact["element"]][assigned[fact["id"]]] += 1
    homes = {element: counter.most_common(1)[0][0] for element, counter in counts.items()}
    DOSSIERS.mkdir(parents=True, exist_ok=True)
    for domain in domains:
        if arguments.domaine and domain["id"] != arguments.domaine:
            continue
        inside = [fact for fact in facts if assigned[fact["id"]] == domain["id"]]
        outside = [fact for fact in facts if assigned[fact["id"]] != domain["id"]]
        text = compose(domain, inside, outside, homes)
        (DOSSIERS / f"{domain['id']}.md").write_text(text, encoding="utf-8", newline="\n")
        print(f"{domain['id']:<13} {len(inside):>6} faits  {len(text):>8} caractères")


if __name__ == "__main__":
    main()
