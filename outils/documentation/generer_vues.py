"""Génère les vues lisibles tirées des fichiers de contenu : à relancer après toute modification.

Entrée : docs/arche/nomenclature.yaml, docs/arche/parametres/*.yaml, docs/arche/registres/*.yaml,
docs/arche/*.md, sources/faits/faits.jsonl.
Sortie, dans docs/arche/vues/ : glossaire.md, questions.md, lacunes.md, parametres.md et contradictions.md (sommaires),
parametres-<domaine>.md et contradictions-<domaine>.md, references-<source>.md (chaque fait cité, avec sa date, sa citation et l'adresse du
message) ; pour HardWare.fr et Futura-Sciences, un sommaire et un fichier par année.
Chaque entrée porte une ancre à son identifiant, et la liste des documents qui la citent. Une vue générée devenue
inutile est supprimée. Erreur si une vue dépasse 160 Ko : GitHub n'affiche pas en rendu une page trop lourde (constaté à 214 Ko pour 1 400 liens).
Avec --verifier, n'écrit rien et signale une vue qui n'est pas à jour.
"""

import argparse
import collections
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from commun_doc import DOCS, ROOT, format_number, load_domains, load_yaml
from liens_doc import (REGISTER_SECTIONS, SPLIT_REGISTERS, SPLIT_SOURCES, Catalogue, Linker, media_index, reference_view, relative_link,
                       split_definitions)

VIEWS = DOCS / "vues"
NOTICE = "<!-- généré par outils/documentation/generer_vues.py : ne pas modifier à la main -->\n\n"
MAX_SIZE = 160 * 1024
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


class Citations:
    """Qui cite quoi : documents par identifiant, paramètres par fait, et l'ensemble des faits cités."""

    def __init__(self, catalogue):
        self.pages, self.documents = {}, collections.defaultdict(list)
        self.parameters, self.facts = collections.defaultdict(list), set()
        for path in sorted(DOCS.glob("*.md")):
            names = set(catalogue.names_in(split_definitions(path.read_text(encoding="utf-8"))[0]))
            self.facts.update(names & catalogue.facts.keys())
            number = path.name[:2]
            if number.isdigit():
                self.pages[number] = path.name
                for name in names:
                    self.documents[name].append(number)
        for item in catalogue.parameters.values():
            for fact in sorted({name for entry in [item] + (item.get("historique") or []) for name in entry.get("sources") or []}):
                self.parameters[fact].append(item["id"])

        def collect(node, prose):
            if isinstance(node, dict):
                for key, value in node.items():
                    if key == "sources" and isinstance(value, list):
                        self.facts.update(value)
                    else:
                        collect(value, prose)
            elif isinstance(node, list):
                for value in node:
                    collect(value, prose)
            elif prose and isinstance(node, str):
                self.facts.update(name for name in catalogue.names_in(node) if name in catalogue.facts)

        for folder in ("parametres", "registres", "milieux"):
            for path in (DOCS / folder).glob("*.yaml"):
                collect(load_yaml(path), folder == "registres")


class Page:
    """Une vue : ses lignes, et les définitions des liens qu'elle emploie."""

    def __init__(self, catalogue, citations, title, *intro, parent=""):
        self.catalogue, self.citations = catalogue, citations
        self.linker, self.extra = Linker(catalogue), {}
        back = "[Retour à la documentation](../README.md)" + (f" · {parent}" if parent else "")
        self.lines = [NOTICE + f"# {title}", "", back, "", *(part for text in intro for part in (text, ""))]

    def prose(self, text):
        return self.linker.line(str(text if text is not None else "").strip())

    def names(self, names):
        return ", ".join(self.linker.reference(name) for name in names or [])

    def defined(self, label, target):
        self.extra[label] = target
        return f"[{label}]"

    def documents(self, name):
        """Documents qui citent une entrée : « [02], [09] »."""
        return self.numbers(self.citations.documents.get(name, []))

    def numbers(self, numbers):
        return ", ".join(self.defined(number, f"../{self.citations.pages[number]}") for number in numbers)

    def text(self):
        definitions = self.linker.definitions() + [f"[{label}]: {target}" for label, target in sorted(self.extra.items())]
        body = "\n".join(self.lines).rstrip("\n") + "\n"
        return body + ("\n" + "\n".join(definitions) + "\n" if definitions else "")


def anchor(name):
    return f'<a id="{name}"></a>'


def row(*parts):
    return "| " + " | ".join(cell(part) for part in parts) + " |"


def most_citing(element, catalogue, citations):
    """Les trois documents qui citent le plus de paramètres d'un élément."""
    tally = collections.Counter(number for item in catalogue.parameters.values() if item["element"] == element
                                for number in citations.documents.get(item["id"], []))
    return [number for number, _ in sorted(tally.items(), key=lambda entry: (-entry[1], entry[0]))[:3]]


def view_glossary(nomenclature, catalogue, citations):
    names = {item["id"]: item["nom"] for item in nomenclature["elements"]}
    page = Page(catalogue, citations, "Glossaire et nommage",
                "Tiré de `docs/arche/nomenclature.yaml`. « Autres noms » : termes employés par l'auteur à un moment ou un autre. "
                "« Documents » : ceux qui en parlent le plus, trois au plus.")
    page.lines += ["| Nom | Identifiant | Partie de | État | Autres noms | Ce que c'est | Documents |", "|---|---|---|---|---|---|---|"]
    for item in sorted(nomenclature["elements"], key=lambda entry: entry["nom"].lower()):
        parent = item.get("parent")
        if parent:
            page.defined(parent, f"#{parent}")
        page.lines.append(row(
            anchor(item["id"]) + item["nom"], f"`{item['id']}`", f"[{names[parent]}][{parent}]" if parent else "", item.get("statut", ""),
            ", ".join(map(str, item.get("alias") or [])), page.prose(item.get("note")),
            page.numbers(most_citing(item["id"], catalogue, citations))))
    page.lines += ["", "## Phases", "", "| Nom | Identifiant | Autres noms | Ce que c'est |", "|---|---|---|---|"]
    for item in nomenclature["phases"]:
        page.lines.append(row(anchor(item["id"]) + item["nom"], f"`{item['id']}`", ", ".join(map(str, item.get("alias") or [])),
                              page.prose(item.get("note"))))
    return page.text()


def view_parameters(domains, catalogue, citations):
    """Sommaire des paramètres, et un tableau par domaine."""
    summary = Page(catalogue, citations, "Tableau des paramètres", "Tiré de `docs/arche/parametres/`, un tableau par domaine.")
    summary.lines += ["| Domaine | Paramètres |", "|---|---|"]
    views = {}
    for domain in domains:
        path = DOCS / "parametres" / f"{domain['id']}.yaml"
        if not path.exists():
            continue
        items, name = (load_yaml(path) or {}).get("parametres") or [], f"parametres-{domain['id']}.md"
        summary.lines.append(row(f"[{domain['titre']}]({name})", len(items)))
        page = Page(catalogue, citations, f"Paramètres — {domain['titre']}",
                    f"Tiré de `docs/arche/parametres/{domain['id']}.yaml`. Marques : ~ arrondi, ≈ ordre de grandeur, ≥ minimum, ≤ maximum. "
                    "« Documents » : ceux qui citent le paramètre.", parent="[Tous les paramètres](parametres.md)")
        page.lines += ["| Paramètre | Valeur | Confiance | État | Date | Sources | Valeurs antérieures | Documents |",
                       "|---|---|---|---|---|---|---|---|"]
        for item in items:
            title = f"{anchor(item['id'])}{item['nom']} (`{item['id']}`)" + (f" — {item['condition']}" if item.get("condition") else "")
            history = " ; ".join(f"{show_value(old)} ({old.get('date', '')})" for old in item.get("historique") or [])
            page.lines.append(row(title, show_value(item), CONFIDENCE[item["confiance"]], item["etat"], item.get("date", ""),
                                  page.names(item.get("sources")), history, page.documents(item["id"])))
        views[name] = page.text()
    return {"parametres.md": summary.text(), **views}


def view_registers(domains, section, catalogue, citations):
    titles = {
        "contradictions": ("Contradictions", "Affirmations de l'auteur qui ne s'accordent pas, et ce que la documentation retient."),
        "questions": ("Questions ouvertes", "Ce que les sources ne tranchent pas. « Pour l'auteur » : lui seul peut répondre. « Pour le projet » : choix de représentation."),
        "lacunes": ("Registre des lacunes", "Ce que les sources ne disent pas, et ce que cela empêche."),
    }
    title, intro = titles[section]
    intro += " Tiré de `docs/arche/registres/`. « Documents » : ceux qui citent l'entrée."
    split = section in SPLIT_REGISTERS
    page = Page(catalogue, citations, title, intro.split(" « Documents »")[0] + " Un fichier par domaine." if split else intro)
    if split:
        page.lines += ["| Domaine | Entrées |", "|---|---|"]
    summary, views = page, {}
    lines, prose = page.lines, page.prose
    effects = {"bloquant": "bloquant pour la représentation", "genant": "gênant", "mineur": "mineur"}

    def footer(item):
        """Sources et documents d'une entrée, sur une ligne."""
        parts = []
        if section != "contradictions" and item.get("sources"):
            parts.append(f"Sources : {page.names(item['sources'])}")
        if citations.documents.get(item["id"]):
            parts.append(f"Documents : {page.documents(item['id'])}")
        return ["<br>\n".join(parts), ""] if parts else []

    for domain in domains:
        path = DOCS / "registres" / f"{domain['id']}.yaml"
        items = (load_yaml(path) or {}).get(section) or [] if path.exists() else []
        if not items:
            continue
        if split:       # une page par domaine, et sa ligne au sommaire
            name = f"{section}-{domain['id']}.md"
            summary.lines.append(row(f"[{domain['titre']}]({name})", len(items)))
            page = Page(catalogue, citations, f"{title} — {domain['titre']}", intro, parent=f"[Tous les domaines]({section}.md)")
            lines, prose = page.lines, page.prose
        else:
            lines += [f"## {domain['titre']}", ""]
        for item in items:
            heading = f"### {anchor(item['id'])}{item['id']}"
            if section == "contradictions":
                mark = "" if item["certitude"] == "tranche" else " (provisoire)"
                lines += [f"{heading} — {item['sujet']}", ""]
                lines += [f"- {prose(version['enonce'])} — {version.get('date', '')} [{page.names(version.get('sources'))}]"
                          for version in item["versions"]]
                lines += ["", f"**Retenu{mark} :** {prose(item['retenu'])}", "", f"**Pourquoi :** {prose(item['raison'])}", ""]
            elif section == "questions":
                if item.get("reponse"):
                    continue
                who = "pour l'auteur" if item["pour"] == "auteur" else "pour le projet"
                lines += [f"{heading} ({who})", "", f"**{prose(item['question'])}**", "", prose(item["pourquoi"]), ""]
                if item.get("options"):
                    lines += [f"- {prose(option)}" for option in item["options"]] + [""]
            else:
                lines += [f"{heading} ({effects[item['effet']]})", "", prose(item["manque"]), ""]
                if item.get("proposition"):
                    lines += [f"**Proposition du projet :** {prose(item['proposition'])}", ""]
            lines += footer(item)
        if split:
            views[name] = page.text()
    if section == "questions":
        lines += ["## Tranchées par le projet", "",
                  "Choix de représentation du projet, faute d'indication de l'auteur. Ils ne l'engagent pas.", "",
                  "| Question | Réponse | Date | Documents |", "|---|---|---|---|"]
        for domain in domains:
            path = DOCS / "registres" / f"{domain['id']}.yaml"
            for item in (load_yaml(path) or {}).get(section) or [] if path.exists() else []:
                if item.get("reponse"):
                    lines.append(row(f"{anchor(item['id'])}{item['id']} — {prose(item['question'])}", prose(item["reponse"]),
                                     item.get("date_reponse", ""), page.documents(item["id"])))
    return {f"{section}.md": summary.text(), **views}


def view_references(facts, addresses, source, catalogue, citations, medias):
    """Passages cités d'une source : un fichier, ou un sommaire et un fichier par année."""
    title = f"Références — {SOURCES[source]}"
    groups = collections.defaultdict(list)
    for fact in facts:
        groups[reference_view(fact)].append(fact)
    views = {}
    if source in SPLIT_SOURCES:
        summary = Page(catalogue, citations, title, "Passages exacts de l'auteur sur lesquels s'appuie la documentation, un fichier par année.")
        summary.lines += ["| Année | Messages | Passages |", "|---|---|---|"]
        summary.lines += [row(f"[{group[0]['date'][:4]}]({name})", len({fact["message"] for fact in group}), len(group))
                          for name, group in groups.items()]
        views[f"references-{source}.md"] = summary.text()
    for name, group in groups.items():
        split = source in SPLIT_SOURCES
        page = Page(catalogue, citations, title + (f", {group[0]['date'][:4]}" if split else ""),
                    "Passages exacts de l'auteur sur lesquels s'appuie la documentation. "
                    "« image » : le passage vient de la description d'un schéma de l'auteur. "
                    "« Cité par » : les documents et les paramètres qui s'appuient sur le passage.",
                    parent=f"[Toutes les années](references-{source}.md)" if split else "")
        lines, message = page.lines, None
        for fact in group:
            if fact["message"] != message:
                message = fact["message"]
                address = addresses.get(message, "")
                link = f"[{message}]({address})" if address else message
                if lines[-1]:
                    lines.append("")
                lines += [f"## {link} — {fact['date'][:10]}", ""]
            origin = ""
            if fact["fichier_image"]:
                image = medias.get(fact["fichier_image"])
                if image:
                    page.extra[image.name] = relative_link(image, VIEWS)
                    origin = f" (image [`{image.name}`][{image.name}])"
                else:
                    origin = f" (image `{fact['fichier_image']}`)"
            origin += f" (diapositive {fact['page']})" if fact["page"] else ""
            citing = ", ".join(filter(None, (page.documents(fact["id"]), page.names(citations.parameters.get(fact["id"])))))
            lines.append(f"- {anchor(fact['id'])}**{fact['id']}**{origin} : « {cell(fact['citation'])} »" + (f"<br>Cité par : {citing}" if citing else ""))
        views[name] = page.text()
    return views


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--verifier", action="store_true")
    arguments = parser.parse_args()
    domains, catalogue = load_domains(), Catalogue()
    citations = Citations(catalogue)
    views = {
        "glossaire.md": view_glossary(load_yaml(DOCS / "nomenclature.yaml"), catalogue, citations),
        **view_parameters(domains, catalogue, citations),
    }
    for section in REGISTER_SECTIONS:
        views.update(view_registers(domains, section, catalogue, citations))
    facts = [fact for fact in catalogue.facts.values() if fact["id"] in citations.facts]
    addresses, medias = message_addresses(), media_index()
    for source in SOURCES:
        selected = sorted((fact for fact in facts if fact["source"] == source), key=lambda fact: (fact["date"], fact["id"]))
        if selected:
            views.update(view_references(selected, addresses, source, catalogue, citations, medias))
    heavy = {name: len(text.encode("utf-8")) for name, text in views.items() if len(text.encode("utf-8")) > MAX_SIZE}
    for name, size in heavy.items():
        print(f"ERREUR : {name} fait {size // 1024} Ko, plus que les {MAX_SIZE // 1024} Ko permis ; rien n'est écrit")
    if heavy:
        return 1
    stale = []
    VIEWS.mkdir(parents=True, exist_ok=True)
    for name, text in views.items():
        path = VIEWS / name
        if not path.exists() or path.read_text(encoding="utf-8") != text:
            stale.append(name)
            if not arguments.verifier:
                path.write_text(text, encoding="utf-8", newline="\n")
    for path in sorted(VIEWS.glob("*.md")):
        if path.name not in views and path.read_text(encoding="utf-8").startswith(NOTICE.strip()):
            stale.append(f"{path.name} ({'à supprimer' if arguments.verifier else 'supprimée'})")
            if not arguments.verifier:
                path.unlink()
    print(f"{len(views)} vues, {len(facts)} faits cités ; "
          + (f"{'à régénérer' if arguments.verifier else 'écrites'} : {', '.join(stale)}" if stale else "rien à changer"))
    return 1 if arguments.verifier and stale else 0


if __name__ == "__main__":
    sys.exit(main())
