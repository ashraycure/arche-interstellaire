"""Contrôle la traçabilité des documents de docs/arche/*.md.

Marques attendues dans le texte (docs/projet/briefs/1.8-redaction.md) :
  [S t42071033-015, t55774363-023]    sourcé : faits de la base
  [D corps.surface_sol]               déduit : paramètre déduit, ou faits de départ
  [E paroi_radiale.profil]            extrapolé : paramètre ou lacune du registre
lier_documents.py les met sous la forme [S [t42071033-015], [t55774363-023]] ; les deux sont acceptées.

Erreurs : identifiant inconnu, marque mal formée, lien interne rompu, document qui n'est pas à jour de ses
liens, niveau qui ne correspond pas à celui du paramètre cité. Avertissements : bloc chiffré sans marque, nombre qu'aucune source citée dans
le bloc ne porte. Option --couverture : faits affirmés d'un domaine que rien ne cite.
"""

import argparse
import collections
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from commun_doc import DOCS, domain_of, format_value, load_domains
from liens_doc import (DEFINITION, GENERATED, MARK, Catalogue, link_document, mark_names, media_index, split_definitions,
                       unlink)

SUSPECT_MARK = re.compile(r"\[(?:[sde]|sourcé|déduit|extrapolé)[ :][^\]\n]*\](?!\()", re.IGNORECASE)
NUMBER = re.compile(r"(?<![\w.,-])\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d+)?|(?<![\w-])\d+(?:[.,]\d+)?")
LINK = re.compile(r"\[[^\]]*\]\(([^)\s]+)\)")
LEVELS = {"S": "source", "D": "deduit", "E": "extrapole"}


def to_number(text):
    return float(re.sub(r"\s", "", text).replace(",", "."))


def numbers_in(text):
    return [to_number(match.group(0)) for match in NUMBER.finditer(text)]


def same_number(value, candidate):
    """Égal à l'arrondi près et à une puissance de mille près (changement de préfixe)."""
    if value == candidate:
        return True
    if not value or not candidate:
        return False
    candidate = abs(candidate)
    for power in (0, 3, 6, 9, 12, -3, -6, -9, -12, 2, -2):
        if abs(value / (candidate * 10 ** power) - 1) < 0.02:
            return True
    return False


class Library(Catalogue):
    def __init__(self):
        super().__init__()
        self.medias, self.anchors = media_index(), {}

    def anchors_of(self, path):
        """Ancres d'un fichier : titres et ancres explicites <a id="…">."""
        if path not in self.anchors:
            text = path.read_text(encoding="utf-8")
            self.anchors[path] = {slug(line.lstrip("#")) for line in text.split("\n") if line.startswith("#")}
            self.anchors[path].update(re.findall(r'<a id="([^"]+)">', text))
        return self.anchors[path]

    def numbers_of(self, name):
        if name in self.facts:
            fact = self.facts[name]
            numbers = numbers_in(" ".join((fact["enonce"], fact["citation"], fact["calcul"], fact["condition"], fact["grandeur"])))
            return numbers + [value for value in (fact["valeur"], fact["valeur_max"]) if value is not None]
        if name in self.parameters:
            item = self.parameters[name]
            text = " ".join(str(item.get(field) or "") for field in ("nom", "calcul", "note", "condition", "valeur"))
            numbers = numbers_in(re.sub(r"(?<![\w.])-(?=\d)", " ", text))
            for entry in [item] + (item.get("historique") or []):
                numbers += [entry[field] for field in ("valeur", "valeur_max") if isinstance(entry.get(field), (int, float))]
                for source in entry.get("sources") or []:
                    if source in self.facts:
                        numbers += self.numbers_of(source)
            return numbers
        return numbers_in(str(self.registers.get(name, "")))


def blocks_of(text):
    """Blocs de texte : paragraphe, élément de liste, ligne de tableau. Le code est ignoré."""
    text = re.sub(r"```.*?```", lambda match: "\n" * match.group(0).count("\n"), text, flags=re.DOTALL)
    block, start = [], 0
    for number, line in enumerate(text.split("\n") + [""], 1):
        stripped = line.strip()
        alone = stripped.startswith(("|", "#"))
        begins = alone or re.match(r"([-*+]|\d+\.)\s", stripped)
        if (not stripped or begins) and block:
            yield start, " ".join(block)
            block = []
        if stripped:
            if not block:
                start = number
            block.append(stripped)
            if alone:
                yield start, stripped
                block = []


def slug(title):
    title = re.sub(r"<[^>]+>|[`*]", "", title).strip().lower()
    return re.sub(r"\s", "-", re.sub(r"[^\w\s-]", "", title))


def check_document(path, library, errors, warnings, cited):
    text = path.read_text(encoding="utf-8")
    where = path.relative_to(DOCS).as_posix()
    if text.startswith(GENERATED):
        return
    if link_document(text, path, library, library.medias)[0] != text:
        errors.append(f"{where} : liens pas à jour, lancer python -X utf8 outils/documentation/lier_documents.py")
    text, definitions = split_definitions(text)
    text = unlink(text, library)
    for number, block in blocks_of(text):
        place = f"{where}:{number}"
        block = re.sub(r"`[^`]*`", "`…`", block)
        plain = LINK.sub(lambda match: match.group(0).split("](")[0][1:], block)
        for match in SUSPECT_MARK.finditer(block):
            if not MARK.fullmatch(match.group(0)):
                errors.append(f"{place} : marque mal formée {match.group(0)}")
        names = []
        for level, content in MARK.findall(block):
            for name in mark_names(content):
                names.append(name)
                cited[name] += 1
                if name in library.facts:
                    if level == "E":
                        errors.append(f"{place} : un fait de la base ne justifie pas une extrapolation ({name})")
                elif name in library.parameters:
                    expected = library.parameters[name]["confiance"]
                    if expected != LEVELS[level]:
                        errors.append(f"{place} : {name} est « {expected} », marqué {level}")
                elif name not in library.registers:
                    errors.append(f"{place} : identifiant inconnu {name}")
        if block.startswith("#") or re.fullmatch(r"\|[\s:|-]+\|?", block):
            continue
        prose = re.sub(r"^\d+\.\s", "", MARK.sub(" ", plain))
        prose = re.sub(r"10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+|10\^\(?-?\d+\)?", " ", prose)
        prose = re.sub(r"\b[a-z]+[a-z0-9_]*\.[a-z0-9_.]+\b|`[^`]*`", " ", prose)
        found = [value for value in numbers_in(prose) if value not in (0, 1, 2, 3) and path.name != "README.md"]
        found = [value for value in found if not (1995 <= value <= 2030 and value == int(value))]
        if not found:
            continue
        if not names:
            warnings.append(f"{place} : chiffres sans marque — {prose[:110]}")
            continue
        available = [number for name in names for number in library.numbers_of(name)]
        missing = [value for value in found if not any(same_number(value, other) for other in available)]
        if missing:
            shown = ", ".join(f"{value:g}" for value in missing[:6])
            warnings.append(f"{place} : absent des sources citées : {shown}")
    for target in LINK.findall(text) + [target for _, target in DEFINITION.findall(definitions)]:
        if re.match(r"[a-z]+:", target):
            continue
        file_part, _, anchor = target.partition("#")
        destination = (path.parent / file_part).resolve() if file_part else path
        if not destination.exists():
            errors.append(f"{where} : lien rompu {target}")
        elif anchor and anchor not in library.anchors_of(destination):
            errors.append(f"{where} : ancre introuvable {target}")


def show_coverage(library, cited, wanted):
    used = set(cited)
    for item in library.parameters.values():
        used.update(item.get("sources") or [])
        for entry in item.get("historique") or []:
            used.update(entry.get("sources") or [])
    for item in library.registers.values():
        used.update(item.get("sources") or [])
        for version in item.get("versions") or []:
            used.update(version.get("sources") or [])
    domains = load_domains()
    groups = collections.defaultdict(list)
    for fact in library.facts.values():
        groups[domain_of(fact, domains)].append(fact)
    for domain in domains:
        if wanted and domain["id"] != wanted:
            continue
        facts = [fact for fact in groups[domain["id"]] if fact["statut"] == "affirme"]
        messages = {fact["message"] for fact in facts}
        touched = {fact["message"] for fact in groups[domain["id"]] if fact["id"] in used}
        count = sum(1 for fact in facts if fact["id"] in used)
        print(f"{domain['id']:<13} faits affirmés cités {count}/{len(facts)} ; messages cités {len(messages & touched)}/{len(messages)}")
        if wanted:
            for fact in sorted(facts, key=lambda item: (item["element"], item["date"])):
                if fact["id"] not in used:
                    value = format_value(fact)
                    print(f"  {fact['element']} | {fact['id']} [{fact['date'][:7]}] {fact['enonce']}" + (f" {{{value}}}" if value else ""))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("documents", nargs="*", help="documents à contrôler ; tous par défaut")
    parser.add_argument("--couverture", nargs="?", const="", help="faits affirmés cités ou non ; un domaine pour la liste")
    arguments = parser.parse_args()
    library = Library()
    errors, warnings, cited = [], [], collections.Counter()
    paths = [Path(name).resolve() for name in arguments.documents] or sorted(DOCS.glob("*.md"))
    for path in paths:
        check_document(path, library, errors, warnings, cited)
    if arguments.couverture is not None:
        show_coverage(library, cited, arguments.couverture)
        return 0
    for text in warnings:
        print("avertissement :", text)
    for text in errors:
        print("ERREUR :", text)
    print(f"{len(paths)} document(s), {sum(cited.values())} références à {len(cited)} identifiants ; "
          f"{len(errors)} erreur(s), {len(warnings)} avertissement(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
