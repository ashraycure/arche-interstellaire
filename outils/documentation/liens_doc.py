"""Liens entre la documentation et les vues : forme des marques, cible de chaque identifiant, mise en liens d'un texte.

Partagé par lier_documents.py, generer_vues.py et valider_documents.py. La cible d'un identifiant est calculée
depuis les données (base des faits, paramètres, registres), jamais en lisant les vues.
"""

import collections
import os
import re

from commun_doc import DOCS, ROOT, load_facts, load_yaml

MARK = re.compile(r"\[([SDE]) ((?:[^\[\]\n]|\[[^\[\]\n]*\])+)\]")
DEFINITION = re.compile(r"^\[([^\]]+)\]: (\S+)$", re.MULTILINE)
MARKER = "<!-- liens : écrits par outils/documentation/lier_documents.py, ne pas modifier à la main -->"
GENERATED = "<!-- généré"
REGISTER_SECTIONS = ("contradictions", "questions", "lacunes")
SPLIT_SOURCES = ("hfr", "futura")       # sources dont les références sont découpées par année
SPLIT_REGISTERS = ("contradictions",)   # registres dont la vue est découpée par domaine

TOKEN = r"(?<![\w.-])[a-z]\w*(?:(?:-+|\.)\w+)*"
SPAN = re.compile("|".join((
    r"(?P<code>(?P<ticks>`+)[^`]+(?P=ticks))",
    r"(?P<mark>" + MARK.pattern.replace("([SDE]) (", "[SDE] (?:") + ")",
    r"(?P<link>!?\[(?:[^\[\]]|\[[^\[\]]*\])*\](?:\([^)\n]*\)|\[[^\[\]]+\]))",
    r"(?P<reference>\[(?P<label>[^\[\]\s]+)\](?:\[\])?)",
    r"(?P<raw><[a-zA-Z/!][^<>\n]*>|https?://\S+)",
    r"(?P<document>\b[Dd]ocument(?:[ \u00a0]\d\d|s[ \u00a0]\d\d(?:(?:, | et | ou )\d\d)*)\b(?![ \u00a0\u202f]\d{3}))",
    r"(?P<name>" + TOKEN + ")",
)))


def mark_names(content):
    """Identifiants d'une marque, écrite « a, b » ou « [a], [b] »."""
    return [part.strip() for part in re.sub(r"[\[\]]", "", content).split(",")]


def reference_view(fact):
    """Vue qui donne le passage exact d'un fait."""
    year = f"-{fact['date'][:4]}" if fact["source"] in SPLIT_SOURCES else ""
    return f"references-{fact['source']}{year}.md"


class Catalogue:
    """Faits, paramètres et entrées de registre, et l'endroit des vues où chacun est décrit."""

    def __init__(self):
        self.facts = {fact["id"]: fact for fact in load_facts()}
        self.parameters, self.registers = {}, {}
        self.targets = {name: f"{reference_view(fact)}#{name}" for name, fact in self.facts.items()}
        for path in sorted((DOCS / "parametres").glob("*.yaml")):
            for item in (load_yaml(path) or {}).get("parametres") or []:
                self.parameters[item["id"]] = item
                self.targets[item["id"]] = f"parametres-{path.stem}.md#{item['id']}"
        for path in sorted((DOCS / "registres").glob("*.yaml")):
            data = load_yaml(path) or {}
            for section in REGISTER_SECTIONS:
                for item in data.get(section) or []:
                    self.registers[item["id"]] = item
                    view = f"{section}-{path.stem}" if section in SPLIT_REGISTERS else section
                    self.targets[item["id"]] = f"{view}.md#{item['id']}"

    def names_in(self, text):
        """Identifiants connus cités dans un texte, en mots entiers ; les adresses des liens ne comptent pas."""
        text = re.sub(r"\]\([^)\n]*\)|https?://\S+", "] ", text)
        return [name for name in re.findall(TOKEN, text) if name in self.targets]


def media_index():
    """Fichiers de sources/*/medias/ par nom, quand le nom est unique."""
    paths = collections.defaultdict(list)
    for path in sorted(ROOT.glob("sources/*/medias/*")):
        paths[path.name].append(path)
    return {name: found[0] for name, found in paths.items() if len(found) == 1}


def relative_link(path, folder):
    return os.path.relpath(path, folder).replace(os.sep, "/") + ("/" if path.is_dir() else "")


def cited_file(name, folder, medias):
    """Lien vers le fichier ou le dossier que nomme un texte, ou None."""
    if not re.fullmatch(r"\w[\w./*-]*", name) or not re.search(r"[./]", name):
        return None
    if "*" in name:
        name = name.split("*")[0].rpartition("/")[0]
    for base in (folder, ROOT):
        path = base / name
        if name and path.exists() and path.resolve().as_posix().endswith("/" + name.rstrip("/")):
            return relative_link(path, folder)
    return relative_link(medias[name], folder) if name in medias else None


class Linker:
    """Met en liens les lignes d'un fichier et retient les identifiants qui demandent une définition."""

    def __init__(self, catalogue, prefix="", folder=None, medias=None, own_name=""):
        self.catalogue, self.prefix, self.folder, self.medias, self.own_name = catalogue, prefix, folder, medias, own_name
        self.used, self.added = set(), collections.Counter()

    def reference(self, name, following=""):
        """Lien de référence ; « [] » évite qu'un signe collé derrière ne soit lu comme la suite du lien."""
        self.used.add(name)
        return f"[{name}]" + ("[]" if following in ("(", "[", ":") else "")

    def line(self, text):
        return SPAN.sub(self._replace, text)

    def _target(self, name):
        return self.prefix + self.catalogue.targets[name]

    def _replace(self, match):
        whole, known = match.group(0), self.catalogue.targets
        following = match.string[match.end():match.end() + 1]
        return getattr(self, "_" + kind_of(match))(match, whole, known, following)

    def _mark(self, match, whole, known, following):
        def link(part):
            name = part.group(0)
            return self.reference(name) if name in known else name

        content = whole[3:-1]
        plain = re.sub(r"[\[\]]", "", content)
        linked = re.sub(r"[^,\s][^,]*?(?=\s*(?:,|$))", link, plain)
        if linked != content:
            self.added["marques"] += len(mark_names(content))
        return whole[:3] + linked + "]"

    def _code(self, match, whole, known, following):
        name = whole.strip("`")
        if name in known:
            self.added["identifiants hors marque"] += 1
            return f"[{whole}]({self._target(name)})"
        target = cited_file(name, self.folder, self.medias) if self.folder else None
        if target:
            self.added["fichiers"] += 1
            return f"[{whole}]({target})"
        return whole

    def _link(self, match, whole, known, following):
        """Un lien existant est laissé ; s'il vise une vue et nomme un seul identifiant, il mène à son entrée."""
        text, opening, target = whole.rpartition("](")
        names = set(self.catalogue.names_in(text)) if opening and target.startswith(self.prefix or "#") else ()
        if len(names) != 1:
            return whole
        linked = f"{text}]({self._target(names.pop())})"
        self.added["liens précisés"] += linked != whole
        return linked

    def _reference(self, match, whole, known, following):
        name = match.group("label")
        return self.reference(name, following) if name in known else whole

    def _raw(self, match, whole, known, following):
        return whole

    def _document(self, match, whole, known, following):
        if not self.folder:
            return whole
        several = len(re.findall(r"\d\d", whole)) > 1

        def link(part):
            found = sorted(self.folder.glob(part.group("number") + "-*.md"))
            if len(found) != 1 or found[0].name == self.own_name:
                return part.group(0)
            self.added["renvois à un document"] += 1
            return f"[{part.group(0)}]({found[0].name})"

        return re.sub(r"(?P<number>\d\d)" if several else r"\w+[ \u00a0](?P<number>\d\d)", link, whole)

    def _name(self, match, whole, known, following):
        if whole not in known or match.string[:match.start()].endswith("]"):
            return whole
        self.added["identifiants hors marque"] += 1
        return self.reference(whole, following)

    def definitions(self):
        return [f"[{name}]: {self._target(name)}" for name in sorted(self.used)]


def kind_of(match):
    return next(kind for kind in ("code", "mark", "link", "reference", "raw", "document", "name") if match.group(kind))


def split_definitions(text):
    """Texte du rédacteur, puis bloc de définitions écrit par l'outil (vide s'il n'y en a pas)."""
    body, marker, block = text.partition(MARKER)
    return (body.rstrip("\n") + "\n", block) if marker else (text, "")


def unlink(text, catalogue):
    """Texte aux marques simples, sans les crochets des liens de référence."""
    text = MARK.sub(lambda match: f"[{match.group(1)} {re.sub(r'[][]', '', match.group(2))}]", text)
    return re.sub(r"\[([^\[\]\s]+)\](?:\[\]|(?!\())",
                  lambda match: match.group(1) if match.group(1) in catalogue.targets else match.group(0), text)


def link_document(text, path, catalogue, medias):
    """Document mis en liens, et nombre de liens ajoutés par type."""
    linker = Linker(catalogue, "vues/", path.parent, medias, path.name)
    body, _ = split_definitions(text)
    lines, fenced = [], False
    for line in body.split("\n"):
        stripped = line.lstrip()
        fence = stripped.startswith(("```", "~~~"))
        fenced ^= fence
        lines.append(line if fence or fenced or stripped.startswith(("#", "![")) else linker.line(line))
    linked = "\n".join(lines)
    if linker.used:
        linked = linked.rstrip("\n") + f"\n\n{MARKER}\n\n" + "\n".join(linker.definitions()) + "\n"
    return linked, linker.added


def documents_to_link():
    """Documents rédigés à la main de docs/arche/."""
    return [path for path in sorted(DOCS.glob("*.md")) if not path.read_text(encoding="utf-8").startswith(GENERATED)]
