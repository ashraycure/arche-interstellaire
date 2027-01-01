"""Contrôle les paramètres et les registres de la documentation, et recalcule les valeurs déduites.

Entrée : docs/arche/parametres/*.yaml, docs/arche/registres/*.yaml, sources/faits/faits.jsonl,
docs/arche/nomenclature.yaml, outils/documentation/domaines.yaml.

Erreurs : fichier illisible, champ inconnu ou manquant, identifiant répété, source absente de la base,
niveau de confiance sans ce qui le justifie, formule qui ne redonne pas la valeur.
Avertissements : valeur sourcée qu'aucun fait cité ne porte, élément tenu par un autre domaine.
"""

import argparse
import ast
import collections
import math
import operator
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from commun_doc import DOCS, load_domains, load_facts, load_yaml

PARAMETER_FIELDS = {
    "id", "nom", "element", "valeur", "valeur_max", "unite", "precision", "confiance", "etat", "date",
    "sources", "formule", "tolerance", "calcul", "condition", "visuel", "note", "historique",
}
REQUIRED = {"id", "nom", "element", "valeur", "unite", "confiance", "etat"}
PRECISIONS = {"exacte", "arrondie", "ordre_de_grandeur", "borne_min", "borne_max"}
CONFIDENCE = {"source", "deduit", "extrapole"}
STATES = {"actuel", "envisage", "ancien"}
HISTORY_FIELDS = {"valeur", "valeur_max", "unite", "date", "sources", "note"}
REGISTER_FIELDS = {
    "contradictions": ({"id", "sujet", "elements", "versions", "retenu", "raison", "certitude"}, set()),
    "questions": ({"id", "question", "elements", "pourquoi", "pour"}, {"options", "sources", "reponse", "date_reponse"}),
    "lacunes": ({"id", "manque", "elements", "effet"}, {"proposition", "sources"}),
}

YEAR = 365.25 * 86400
UNITS = {
    "": 1, "%": 0.01, "ppm": 1e-6, "°": math.pi / 180, "rad": 1, "tr/min": 2 * math.pi / 60, "rad/s": 1,
    "nm": 1e-9, "µm": 1e-6, "mm": 1e-3, "cm": 1e-2, "m": 1, "km": 1e3, "UA": 1.495978707e11, "al": 9.4607304725808e15,
    "mm²": 1e-6, "cm²": 1e-4, "m²": 1, "ha": 1e4, "km²": 1e6, "L": 1e-3, "m³": 1, "km³": 1e9,
    "µg": 1e-9, "mg": 1e-6, "g": 1e-3, "kg": 1, "t": 1e3, "kt": 1e6, "Mt": 1e9, "Gt": 1e12, "Tt": 1e15,
    "s": 1, "min": 60, "h": 3600, "j": 86400, "an": YEAR, "Hz": 1, "kHz": 1e3, "MHz": 1e6, "GHz": 1e9,
    "m/s": 1, "km/h": 1 / 3.6, "km/s": 1e3, "c": 299792458, "m/s²": 1, "g0": 9.80665, "km/s/an": 1e3 / YEAR,
    "N": 1, "kN": 1e3, "MN": 1e6, "GN": 1e9, "tf": 9806.65, "Mtf": 9806.65e6, "Pa": 1, "hPa": 100, "kPa": 1e3,
    "bar": 1e5, "atm": 101325, "MPa": 1e6, "GPa": 1e9, "J": 1, "kJ": 1e3, "MJ": 1e6, "GJ": 1e9, "TJ": 1e12,
    "PJ": 1e15, "EJ": 1e18, "ZJ": 1e21, "YJ": 1e24, "kWh": 3.6e6, "eV": 1.602176634e-19, "keV": 1.602176634e-16,
    "MeV": 1.602176634e-13, "W": 1, "kW": 1e3, "MW": 1e6, "GW": 1e9, "TW": 1e12, "PW": 1e15, "EW": 1e18,
    "W/m²": 1, "kW/m²": 1e3, "MW/m²": 1e6, "W/kg": 1, "kW/kg": 1e3, "K": 1, "kg·m²": 1, "°C": 1, "kg/m³": 1, "kg/m²": 1, "t/m²": 1e3, "kg/s": 1, "t/s": 1e3, "g/s": 1e-3, "cm/j": 0.01 / 86400, "mm/an": 1e-3 / YEAR, "m/an": 1 / YEAR,
    "t/an": 1e3 / YEAR, "m³/s": 1, "T": 1, "V": 1, "kV": 1e3, "MV": 1e6, "A": 1, "hab": 1, "hab/km²": 1e-6,
}
CELSIUS_OFFSET = 273.15
FUNCTIONS = {name: getattr(math, name) for name in ("sqrt", "exp", "log", "log10", "sin", "cos", "tan", "asin", "acos", "atan")}
CONSTANTS = {"pi": math.pi, "g0": 9.80665, "c": 299792458.0, "sigma": 5.670374419e-8, "G": 6.6743e-11, "an": YEAR}
OPERATORS = {
    ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
    ast.Pow: operator.pow, ast.USub: operator.neg, ast.UAdd: operator.pos,
}


def to_si(value, unit):
    return value + CELSIUS_OFFSET if unit == "°C" else value * UNITS[unit]


def from_si(value, unit):
    return value - CELSIUS_OFFSET if unit == "°C" else value / UNITS[unit]


def evaluate(expression, values):
    """Évalue une formule ; {id} vaut le paramètre en unités SI."""
    names = {}

    def replace(match):
        name = f"p{len(names)}"
        names[name] = values[match.group(1)]
        return name

    tree = ast.parse(re.sub(r"\{([^}]+)\}", replace, expression), mode="eval")

    def visit(node):
        if isinstance(node, ast.Expression):
            return visit(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return node.value
        if isinstance(node, ast.Name):
            return names[node.id] if node.id in names else CONSTANTS[node.id]
        if isinstance(node, ast.BinOp):
            return OPERATORS[type(node.op)](visit(node.left), visit(node.right))
        if isinstance(node, ast.UnaryOp):
            return OPERATORS[type(node.op)](visit(node.operand))
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and not node.keywords:
            return FUNCTIONS[node.func.id](*[visit(argument) for argument in node.args])
        raise ValueError("élément interdit dans la formule")

    return visit(tree)


class Checker:
    def __init__(self):
        self.facts = {fact["id"]: fact for fact in load_facts()}
        nomenclature = load_yaml(DOCS / "nomenclature.yaml")
        self.elements = {item["id"] for key in ("elements", "phases") for item in nomenclature[key]}
        self.owners = {element: domain["id"] for domain in load_domains() for element in domain["elements"]}
        self.errors, self.warnings = [], []
        self.parameters = {}
        self.home = {}
        self.register_ids = set()
        self.recomputed = []

    def error(self, where, text):
        self.errors.append(f"{where} : {text}")

    def warn(self, where, text):
        self.warnings.append(f"{where} : {text}")

    def check_sources(self, where, sources):
        if not isinstance(sources, list):
            self.error(where, "« sources » doit être une liste")
            return []
        for source in sources:
            if source not in self.facts:
                self.error(where, f"source inconnue : {source}")
        return [source for source in sources if source in self.facts]

    def check_element(self, where, element):
        if element not in self.elements and not str(element).startswith("nouveau:"):
            self.error(where, f"élément inconnu : {element}")

    def check_value_in_sources(self, where, item, sources):
        value = item.get("valeur")
        if not isinstance(value, (int, float)) or isinstance(value, bool) or not sources:
            return
        candidates = []
        for source in sources:
            fact = self.facts[source]
            text = " ".join((fact["enonce"], fact["citation"], fact["calcul"]))
            candidates += [fact["valeur"], fact["valeur_max"]]
            candidates += [float(re.sub(r"\s", "", number).replace(",", "."))
                           for number in re.findall(r"\d{1,3}(?:\s\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?", text)]
        for candidate in candidates:
            if not isinstance(candidate, (int, float)):
                continue
            if candidate == value == 0:
                return
            if candidate and value and candidate * value > 0:
                ratio = math.log10(abs(value / candidate))
                if abs(ratio - round(ratio)) < 0.003 or any(
                        abs(value / candidate / factor - 1) < 0.01 for factor in (0.5, 2, 3.6, 1 / 3.6, 60, 1 / 60)):
                    return
        self.warn(where, f"valeur {value} absente des faits cités")

    def read_parameters(self, path):
        domain = path.stem
        try:
            data = load_yaml(path) or {}
        except Exception as problem:  # noqa: BLE001
            self.error(path.name, f"illisible : {problem}")
            return
        for index, item in enumerate(data.get("parametres") or [], 1):
            where = f"{path.name} {item.get('id', f'n°{index}')}"
            for field in sorted(set(item) - PARAMETER_FIELDS):
                self.error(where, f"champ inconnu : {field}")
            for field in sorted(REQUIRED - set(item)):
                self.error(where, f"champ manquant : {field}")
            if REQUIRED - set(item):
                continue
            if item["id"] in self.parameters:
                self.error(where, "identifiant répété")
            self.parameters[item["id"]] = item
            self.home[item["id"]] = domain
            if not re.fullmatch(r"[a-z0-9_]+(\.[a-z0-9_]+)+", item["id"]):
                self.error(where, "identifiant mal formé (attendu : element.grandeur)")
            self.check_element(where, item["element"])
            owner = self.owners.get(item["element"])
            if owner and owner != domain and not (domain == "carburant" and item["id"].startswith("arche.masse")):
                self.warn(where, f"l'élément « {item['element']} » est tenu par le domaine « {owner} »")
            if item["confiance"] not in CONFIDENCE:
                self.error(where, f"confiance inconnue : {item['confiance']}")
            if item["etat"] not in STATES:
                self.error(where, f"état inconnu : {item['etat']}")
            if item.get("precision") and item["precision"] not in PRECISIONS:
                self.error(where, f"précision inconnue : {item['precision']}")
            if item["unite"] not in UNITS and isinstance(item["valeur"], (int, float)):
                self.error(where, f"unité hors liste : {item['unite']}")
            sources = self.check_sources(where, item.get("sources") or [])
            if item["confiance"] == "source":
                if not sources:
                    self.error(where, "paramètre sourcé sans source")
                self.check_value_in_sources(where, item, sources)
            if item["confiance"] == "deduit" and not (item.get("formule") or item.get("calcul")):
                self.error(where, "paramètre déduit sans formule ni calcul")
            if item["confiance"] == "extrapole" and not item.get("note"):
                self.error(where, "paramètre extrapolé sans note qui le justifie")
            for old in item.get("historique") or []:
                for field in sorted(set(old) - HISTORY_FIELDS):
                    self.error(where, f"historique, champ inconnu : {field}")
                self.check_value_in_sources(where + " (historique)", old,
                                            self.check_sources(where, old.get("sources") or []))
                if not old.get("sources"):
                    self.error(where, "historique sans source")

    def si_values(self):
        values = {}
        for name, item in self.parameters.items():
            value = item["valeur"]
            if isinstance(value, (int, float)) and not isinstance(value, bool) and item["unite"] in UNITS:
                if item.get("valeur_max") is not None and isinstance(item["valeur_max"], (int, float)):
                    value = (value + item["valeur_max"]) / 2
                values[name] = to_si(value, item["unite"])
        return values

    def check_formulas(self):
        values = self.si_values()
        for name, item in self.parameters.items():
            if not item.get("formule"):
                continue
            try:
                result = from_si(evaluate(item["formule"], values), item["unite"])
            except KeyError as missing:
                self.error(name, f"formule : paramètre inconnu ou non numérique {missing}")
                continue
            except Exception as problem:  # noqa: BLE001
                self.error(name, f"formule illisible : {problem}")
                continue
            low = item["valeur"]
            high = item["valeur_max"] if isinstance(item.get("valeur_max"), (int, float)) else low
            if not isinstance(low, (int, float)):
                self.error(name, "formule pour une valeur non numérique")
                continue
            tolerance = item.get("tolerance", 0.05)
            margin = tolerance * max(abs(low), abs(high))
            agrees = min(low, high) - margin <= result <= max(low, high) + margin
            self.recomputed.append((name, low, high, result, item["unite"], agrees, item["confiance"]))
            if not agrees:
                text = f"la formule donne {result:.4g} {item['unite']}, valeur inscrite {low}"
                (self.error if item["confiance"] == "deduit" else self.warn)(name, text)

    def read_habitats(self, path):
        """Milieux naturels : sources connues, paramètre existant, hauteurs ordonnées."""
        if not path.exists():
            return
        try:
            habitats = (load_yaml(path) or {}).get("milieux") or []
        except Exception as problem:  # noqa: BLE001
            self.error(path.name, f"illisible : {problem}")
            return
        seen = set()
        for item in habitats:
            where = f"{path.name} {item.get('id')}"
            if item.get("id") in seen:
                self.error(where, "identifiant répété")
            seen.add(item.get("id"))
            if item.get("parametre") and item["parametre"] not in self.parameters:
                self.error(where, f"paramètre inconnu : {item['parametre']}")
            for animal in item.get("animaux_cites") or []:
                if not self.check_sources(where, animal.get("sources") or []):
                    self.error(where, f"animal cité sans source : {animal.get('nom')}")
            for plant in item.get("plantes") or []:
                low, high = plant.get("hauteur") or (0, 0)
                if low > high:
                    self.error(where, f"hauteurs inversées : {plant.get('nom')}")

    def read_register(self, path):
        try:
            data = load_yaml(path) or {}
        except Exception as problem:  # noqa: BLE001
            self.error(path.name, f"illisible : {problem}")
            return
        for section in sorted(set(data) - set(REGISTER_FIELDS) - {"domaine"}):
            self.error(path.name, f"section inconnue : {section}")
        for section, (required, optional) in REGISTER_FIELDS.items():
            for index, item in enumerate(data.get(section) or [], 1):
                where = f"registres/{path.name} {item.get('id', f'{section} n°{index}')}"
                for field in sorted(set(item) - required - optional):
                    self.error(where, f"champ inconnu : {field}")
                for field in sorted(required - set(item)):
                    self.error(where, f"champ manquant : {field}")
                if item.get("id") in self.register_ids:
                    self.error(where, "identifiant répété")
                self.register_ids.add(item.get("id"))
                for element in item.get("elements") or []:
                    self.check_element(where, element)
                self.check_sources(where, item.get("sources") or [])
                for version in item.get("versions") or []:
                    if not version.get("sources"):
                        self.error(where, "version sans source")
                    self.check_sources(where, version.get("sources") or [])
                if section == "contradictions" and item.get("certitude") not in ("tranche", "provisoire"):
                    self.error(where, "certitude : tranche ou provisoire")
                if section == "questions" and item.get("pour") not in ("auteur", "projet"):
                    self.error(where, "pour : auteur ou projet")
                if section == "lacunes" and item.get("effet") not in ("bloquant", "genant", "mineur"):
                    self.error(where, "effet : bloquant, genant ou mineur")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--domaine", action="append", help="n'afficher que ce domaine (répétable)")
    parser.add_argument("--recalculs", action="store_true", help="lister toutes les formules évaluées")
    arguments = parser.parse_args()
    checker = Checker()
    for path in sorted((DOCS / "parametres").glob("*.yaml")):
        checker.read_parameters(path)
    checker.check_formulas()
    checker.read_habitats(DOCS / "milieux" / "milieux.yaml")
    for path in sorted((DOCS / "registres").glob("*.yaml")):
        checker.read_register(path)
    shown = arguments.domaine
    owned = {name for name, domain in checker.home.items() if not shown or domain in shown}

    def visible(text):
        return not shown or any(f"{name}.yaml" in text for name in shown) or text.split(" ")[0] in owned

    errors = [text for text in checker.errors if visible(text)]
    warnings = [text for text in checker.warnings if visible(text)]
    if arguments.recalculs:
        for name, low, high, result, unit, agrees, confidence in checker.recomputed:
            if name in owned:
                print(f"{'  ' if agrees else '! '}{name} = {low}" + (f"–{high}" if high != low else "") + f" {unit} ; recalcul {result:.4g} ({confidence})")
    for text in warnings:
        print("avertissement :", text)
    for text in errors:
        print("ERREUR :", text)
    tally = collections.Counter(item["confiance"] for item in checker.parameters.values())
    print(f"{len(checker.parameters)} paramètres ({', '.join(f'{key} {count}' for key, count in sorted(tally.items()))}), "
          f"{len(checker.register_ids)} entrées de registre, {len(checker.recomputed)} formules ; "
          f"{len(errors)} erreur(s), {len(warnings)} avertissement(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
