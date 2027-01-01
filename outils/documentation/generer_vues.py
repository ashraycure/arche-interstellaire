"""Génère les vues lisibles tirées des fichiers de contenu : à relancer après toute modification.

Entrée : docs/arche/nomenclature.yaml, docs/arche/parametres/*.yaml, docs/arche/registres/*.yaml,
docs/arche/*.md, sources/faits/faits.jsonl.
Sortie, dans docs/arche/vues/ : glossaire.md, parametres.md, contradictions.md, questions.md, lacunes.md
et references-<source>.md (chaque fait cité, avec sa date, sa citation et l'adresse du message).
Avec --verifier, n'écrit rien et signale une vue qui n'est pas à jour.
"""

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from commun_doc import DOCS, ROOT, format_number, load_domains, load_facts, load_yaml
from valider_documents import MARK

VIEWS = DOCS / "vues"
NOTICE = "<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->\n\n"
CONFIDENCE = {"source": "sourcé", "deduit": "déduit", "extrapole": "extrapolé"}
SOURCES = {
    "hfr": "Fil du forum HardWare.fr", "futura": "Forum Futura-Sciences", "strangepaths": "strangepaths.com",
    "astronautique": "Forum de la conquête spatiale", "pages": "Wiki, article, blog et vidéos",
    "pdf": "Diapositives du Starship Congress 2015",
}


def cell(value):
    return str(value if value is not None else "").replace("|", "\\|").replace("\n", " ").strip()


def read_jsonl(path):
    with path.open(encoding="utf-8") as handle:
        return [json.loads(line) for line in handle if line.strip()]


def message_addresses():
    """Adresse publique de chaque texte."""
    base = ROOT / "sources"
    addresses = {}
    for item in read_jsonl(base / "hfr" / "messages.jsonl"):
        addresses[item["id"]] = (
            "https://forum.hardware.fr/hfr/Discussions/Sciences/"
            f"interstellaire-arrieres-enfants-sujet_55411_{item['page']}.htm#{item['id']}")
    for path in ("futura/messages.jsonl", "strangepaths/messages.jsonl", "astronautique/messages.jsonl",
                 "strangepaths/pages.jsonl", "space-nation/pages.jsonl", "space-nation/blog.jsonl"):
        for item in read_jsonl(base / path):
            address = item.get("url") or ""
            if item.get("capture") and address:
                address = f"https://web.archive.org/web/{item['capture']}/{address}"
            addresses[item["id"]] = address
    for item in read_jsonl(base / "videos-auteur.jsonl"):
        addresses["yt-" + item["video"]] = item["url"]
    return addresses


def show_value(item):
    value = item.get("valeur")
    if isinstance(value, list):
        text = ", ".join(str(part) for part in value)
    elif isinstance(value, (int, float)) and not isinstance(value, bool):
        text = format_number(value).replace(".", ",")
        if item.get("valeur_max") is not None:
            text += " à " + format_number(item["valeur_max"]).replace(".", ",")
    else:
        text = "" if value is None else str(value)
    mark = {"arrondie": "~ ", "ordre_de_grandeur": "≈ ", "borne_min": "≥ ", "borne_max": "≤ "}.get(item.get("precision"), "")
    return f"{mark}{text} {item.get('unite') or ''}".strip()


def view_glossary(nomenclature):
    names = {item["id"]: item["nom"] for item in nomenclature["elements"]}
    lines = [NOTICE + "# Glossaire et nommage", "",
             "Tiré de `docs/arche/nomenclature.yaml`. « Autres noms » : termes employés par l'auteur à un moment ou un autre.", "",
             "| Nom | Identifiant | Partie de | État | Autres noms | Ce que c'est |", "|---|---|---|---|---|---|"]
    for item in sorted(nomenclature["elements"], key=lambda entry: entry["nom"].lower()):
        lines.append("| " + " | ".join(cell(part) for part in (
            item["nom"], f"`{item['id']}`", names.get(item.get("parent"), ""), item.get("statut", ""),
            ", ".join(map(str, item.get("alias") or [])), item.get("note", ""))) + " |")
    lines += ["", "## Phases", "", "| Nom | Identifiant | Autres noms | Ce que c'est |", "|---|---|---|---|"]
    for item in nomenclature["phases"]:
        lines.append("| " + " | ".join(cell(part) for part in (
            item["nom"], f"`{item['id']}`", ", ".join(map(str, item.get("alias") or [])), item.get("note", ""))) + " |")
    return "\n".join(lines) + "\n"


def view_parameters(domains):
    lines = [NOTICE + "# Tableau des paramètres", "",
             "Tiré de `docs/arche/parametres/`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum.", ""]
    for domain in domains:
        path = DOCS / "parametres" / f"{domain['id']}.yaml"
        if not path.exists():
            continue
        lines += [f"## {domain['titre']}", "", "| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures |",
                  "|---|---|---|---|---|---|---|"]
        for item in (load_yaml(path) or {}).get("parametres") or []:
            name = f"{item['nom']} (`{item['id']}`)" + (f" — {item['condition']}" if item.get("condition") else "")
            history = " ; ".join(f"{show_value(old)} ({old.get('date', '')})" for old in item.get("historique") or [])
            lines.append("| " + " | ".join(cell(part) for part in (
                name, show_value(item), CONFIDENCE[item["confiance"]], item["etat"], item.get("date", ""),
                ", ".join(item.get("sources") or []), history)) + " |")
        lines.append("")
    return "\n".join(lines).rstrip("\n") + "\n"


def view_registers(domains, section):
    titles = {
        "contradictions": ("Contradictions", "Affirmations de l'auteur qui ne s'accordent pas, et ce que la documentation retient."),
        "questions": ("Questions ouvertes", "Ce que les sources ne tranchent pas. « Pour l'auteur » : lui seul peut répondre. « Pour le projet » : choix de représentation."),
        "lacunes": ("Registre des lacunes", "Ce que les sources ne disent pas, et ce que cela empêche."),
    }
    title, intro = titles[section]
    lines = [NOTICE + f"# {title}", "", intro + " Tiré de `docs/arche/registres/`.", ""]
    effects = {"bloquant": "bloquant pour la représentation", "genant": "gênant", "mineur": "mineur"}
    for domain in domains:
        path = DOCS / "registres" / f"{domain['id']}.yaml"
        items = (load_yaml(path) or {}).get(section) or [] if path.exists() else []
        if not items:
            continue
        lines += [f"## {domain['titre']}", ""]
        for item in items:
            if section == "contradictions":
                mark = "" if item["certitude"] == "tranche" else " (provisoire)"
                lines += [f"### {item['id']} — {item['sujet']}", ""]
                lines += [f"- {version['enonce']} — {version.get('date', '')} [{', '.join(version.get('sources') or [])}]"
                          for version in item["versions"]]
                lines += ["", f"**Retenu{mark} :** {item['retenu']}", "", f"**Pourquoi :** {item['raison']}", ""]
            elif section == "questions":
                if item.get("reponse"):
                    continue
                who = "pour l'auteur" if item["pour"] == "auteur" else "pour le projet"
                lines += [f"### {item['id']} ({who})", "", f"**{str(item['question']).strip()}**", "", str(item["pourquoi"]).strip(), ""]
                if item.get("options"):
                    lines += [f"- {option}" for option in item["options"]] + [""]
                if item.get("sources"):
                    lines += [f"Sources : {', '.join(item['sources'])}", ""]
            else:
                lines += [f"### {item['id']} ({effects[item['effet']]})", "", str(item["manque"]).strip(), ""]
                if item.get("proposition"):
                    lines += [f"**Proposition du projet :** {str(item['proposition']).strip()}", ""]
                if item.get("sources"):
                    lines += [f"Sources : {', '.join(item['sources'])}", ""]
    if section == "questions":
        lines += ["## Tranchées par le projet", "",
                  "Choix de représentation du projet, faute d'indication de l'auteur. Ils ne l'engagent pas.", "",
                  "| Question | Réponse | Date |", "|---|---|---|"]
        for domain in domains:
            path = DOCS / "registres" / f"{domain['id']}.yaml"
            for item in (load_yaml(path) or {}).get(section) or [] if path.exists() else []:
                if item.get("reponse"):
                    lines.append(f"| {item['id']} — {cell(item['question'])} | {cell(item['reponse'])} | {item.get('date_reponse', '')} |")
    return "\n".join(lines).rstrip("\n") + "\n"


def cited_facts(facts):
    names = set()
    for path in DOCS.glob("*.md"):
        for _, content in MARK.findall(path.read_text(encoding="utf-8")):
            names.update(part.strip() for part in content.split(","))

    def collect(node):
        if isinstance(node, dict):
            for key, value in node.items():
                if key == "sources" and isinstance(value, list):
                    names.update(value)
                else:
                    collect(value)
        elif isinstance(node, list):
            for value in node:
                collect(value)

    for folder in ("parametres", "registres", "milieux"):
        for path in (DOCS / folder).glob("*.yaml"):
            collect(load_yaml(path))
    return [fact for fact in facts if fact["id"] in names]


def view_references(facts, addresses, source):
    lines = [NOTICE + f"# Références — {SOURCES[source]}", "",
             "Passages exacts de l'auteur sur lesquels s'appuie la documentation. "
             "« image » : le passage vient de la description d'un schéma de l'auteur.", ""]
    message = None
    for fact in facts:
        if fact["message"] != message:
            message = fact["message"]
            address = addresses.get(message, "")
            link = f"[{message}]({address})" if address else message
            if lines[-1]:
                lines.append("")
            lines += [f"## {link} — {fact['date'][:10]}", ""]
        origin = f" (image `{fact['fichier_image']}`)" if fact["fichier_image"] else ""
        origin += f" (diapositive {fact['page']})" if fact["page"] else ""
        lines.append(f"- **{fact['id']}**{origin} : « {cell(fact['citation'])} »")
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--verifier", action="store_true")
    arguments = parser.parse_args()
    domains = load_domains()
    views = {
        "glossaire.md": view_glossary(load_yaml(DOCS / "nomenclature.yaml")),
        "parametres.md": view_parameters(domains),
        "contradictions.md": view_registers(domains, "contradictions"),
        "questions.md": view_registers(domains, "questions"),
        "lacunes.md": view_registers(domains, "lacunes"),
    }
    facts = cited_facts(load_facts())
    addresses = message_addresses()
    for source in SOURCES:
        selected = sorted((fact for fact in facts if fact["source"] == source), key=lambda fact: (fact["date"], fact["id"]))
        if selected:
            views[f"references-{source}.md"] = view_references(selected, addresses, source)
    stale = []
    VIEWS.mkdir(parents=True, exist_ok=True)
    for name, text in views.items():
        path = VIEWS / name
        if not path.exists() or path.read_text(encoding="utf-8") != text:
            stale.append(name)
            if not arguments.verifier:
                path.write_text(text, encoding="utf-8", newline="\n")
    print(f"{len(views)} vues, {len(facts)} faits cités ; "
          + (f"{'à régénérer' if arguments.verifier else 'écrites'} : {', '.join(stale)}" if stale else "rien à changer"))
    return 1 if arguments.verifier and stale else 0


if __name__ == "__main__":
    sys.exit(main())
