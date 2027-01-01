"""Fonctions communes aux outils de la documentation (étape E4)."""

import json
import re
import sys
import unicodedata
from pathlib import Path

try:
    import yaml
except ImportError:  # pragma: no cover
    sys.exit("PyYAML est nécessaire : python -m pip install pyyaml")

ROOT = Path(__file__).resolve().parents[2]
FACTS = ROOT / "sources" / "faits" / "faits.jsonl"
DOMAINS = ROOT / "outils" / "documentation" / "domaines.yaml"
DOSSIERS = ROOT / "sources" / "arbitrage" / "dossiers"
DOCS = ROOT / "docs" / "arche"


def load_facts():
    """Faits de la base, sans les lignes « aucun »."""
    with FACTS.open(encoding="utf-8") as handle:
        facts = [json.loads(line) for line in handle if line.strip()]
    return [fact for fact in facts if fact["type"] != "aucun"]


def load_yaml(path):
    with Path(path).open(encoding="utf-8") as handle:
        return yaml.safe_load(handle)


def load_domains():
    return load_yaml(DOMAINS)["domaines"]


def normalize(text):
    """Texte ramené à ses mots, sans casse ni accents."""
    text = unicodedata.normalize("NFD", text or "")
    text = "".join(char for char in text if not unicodedata.combining(char))
    return " ".join(re.findall(r"[a-z0-9]+", text.lower()))


def domain_of(fact, domains):
    """Domaine d'un fait : d'abord les règles par élément, puis le thème entier."""
    for domain in domains:
        elements = domain.get("themes_elements", {}).get(fact["theme"], [])
        if fact["element"] in elements:
            return domain["id"]
    for domain in domains:
        if fact["theme"] in domain.get("themes", []):
            return domain["id"]
    raise ValueError(f"thème sans domaine : {fact['theme']}")


def format_number(value):
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer() and abs(value) < 1e15:
        value = int(value)
    return str(value)


def format_value(fact):
    if fact["valeur"] is None:
        return ""
    text = format_number(fact["valeur"])
    if fact["valeur_max"] is not None:
        text += "–" + format_number(fact["valeur_max"])
    mark = {"arrondie": "~", "ordre_de_grandeur": "≈", "borne_min": "≥", "borne_max": "≤"}.get(
        fact["precision"], ""
    )
    return f"{mark}{text} {fact['unite']}".strip()
