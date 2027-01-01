"""Met en liens les documents de docs/arche/*.md : à relancer après toute modification d'un document.

Chaque identifiant cité (fait, paramètre, entrée de registre) mène à son entrée dans docs/arche/vues/ ; chaque
fichier cité entre accents graves et chaque renvoi « document 08 » mène au fichier. On écrit les marques sous leur
forme simple, [S a, b] ; l'outil les met sous la forme [S [a], [b]] et écrit les adresses en fin de fichier.
Relancer l'outil sans rien changer ne modifie aucun fichier.
Avec --verifier, n'écrit rien et signale les documents qui ne sont pas à jour.
"""

import argparse
import collections
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from commun_doc import ROOT
from liens_doc import Catalogue, documents_to_link, link_document, media_index


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--verifier", action="store_true", help="ne rien écrire ; code de sortie 1 si un document n'est pas à jour")
    arguments = parser.parse_args()
    catalogue, medias = Catalogue(), media_index()
    stale, added, paths = [], collections.Counter(), documents_to_link()
    for path in paths:
        raw = path.read_bytes().decode("utf-8")
        text = raw.replace("\r\n", "\n")
        linked, counts = link_document(text, path, catalogue, medias)
        added.update(counts)
        if linked != text:
            stale.append(path.relative_to(ROOT).as_posix())
            if not arguments.verifier:
                # Les fins de ligne du fichier sont gardées.
                path.write_bytes((linked.replace("\n", "\r\n") if "\r\n" in raw else linked).encode("utf-8"))
    for name in stale:
        print("à relier :" if arguments.verifier else "relié :", name)
    print(f"{len(paths)} documents, {len(stale)} {'à relier' if arguments.verifier else 'modifié(s)'}"
          + "".join(f" ; {kind} : {count}" for kind, count in sorted(added.items()) if count))
    return 1 if arguments.verifier and stale else 0


if __name__ == "__main__":
    sys.exit(main())
