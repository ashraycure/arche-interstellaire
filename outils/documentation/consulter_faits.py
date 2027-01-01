"""Affiche des faits en entier, citation comprise, par identifiant ou par recherche.

Exemples :
  consulter_faits.py t42071033-003 t42071033-015
  consulter_faits.py --message t42071033
  consulter_faits.py --cherche "longueur hors" --element corps --depuis 2013
"""

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from commun_doc import format_value, load_facts


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--message")
    parser.add_argument("--cherche", help="expression régulière, dans l'énoncé, la citation et la grandeur")
    parser.add_argument("--element")
    parser.add_argument("--depuis", default="", help="date minimale, par exemple 2013 ou 2013-05")
    parser.add_argument("--max", type=int, default=60)
    arguments = parser.parse_args()
    if not (arguments.ids or arguments.message or arguments.cherche or arguments.element):
        parser.error("donner des identifiants, --message, --cherche ou --element")
    wanted = set(arguments.ids)
    pattern = re.compile(arguments.cherche, re.IGNORECASE) if arguments.cherche else None
    found = []
    for fact in load_facts():
        if wanted and fact["id"] not in wanted:
            continue
        if arguments.message and fact["message"] != arguments.message:
            continue
        if arguments.element and fact["element"] != arguments.element:
            continue
        if fact["date"] < arguments.depuis:
            continue
        if pattern and not pattern.search(" ".join((fact["enonce"], fact["citation"], fact["grandeur"]))):
            continue
        found.append(fact)
    found.sort(key=lambda item: (item["date"], item["id"]))
    for fact in found[: arguments.max]:
        value = format_value(fact)
        print(f"{fact['id']} [{fact['date'][:10]}] {fact['element']} / {fact['theme']} / {fact['type']} / {fact['statut']}")
        print(f"  énoncé   : {fact['enonce']}" + (f" {{{fact['grandeur']} = {value}}}" if value else ""))
        print(f"  citation : {fact['citation']}")
        for name in ("variante", "condition", "calcul", "fichier_image", "remarque"):
            if fact[name]:
                print(f"  {name} : {fact[name]}")
    print(f"{len(found)} fait(s)" + (f", {arguments.max} affichés" if len(found) > arguments.max else ""))
    missing = wanted - {fact["id"] for fact in found}
    if missing:
        print("introuvables : " + ", ".join(sorted(missing)))


if __name__ == "__main__":
    main()
