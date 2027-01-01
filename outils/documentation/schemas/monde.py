"""Figures du monde intérieur propres à la documentation : sol, carte, soleil, climats, vie à bord.

Les cotes viennent de docs/arche/parametres/ et de docs/arche/carte/. Une valeur qui n'est pas un paramètre est
nommée en tête de fichier, avec le document et la marque de source d'où elle vient.
"""
import math
from functools import lru_cache

import yaml

import sol
from commun import BIOMES, COLORS as C, FRESH_WATER, OCEAN, PARAM_DIR, P, cell_color, end_profile, smooth_profile
from svg import GREY, INK, RULE, Figure, arc, hexagon, person, tree

W = 1740
VEIL = "#4F8FC6"
AIR = "#E8F2F9"
VEGETATION = "#7B8B5A"

# Valeurs écrites dans les documents, sans paramètre à elles.
SADDLE_DROP = 90                 # document 04 : cols jusqu'à 90 m sous les sommets [E sol-q11]
AUTHOR_TENT = (149, 186)         # document 06 : bords du creux de lumière sur le schéma de l'auteur [D climat-c04]
WRITTEN_LENGTH = 1200            # document 06 : longueur du fuseau écrite par l'auteur [S sn-anneau-solaire-009]


@lru_cache(maxsize=None)
def upper_values():
    """Borne haute des paramètres qui en ont une (champ valeur_max)."""
    table = {}
    for path in sorted(PARAM_DIR.glob("*.yaml")):
        for item in yaml.safe_load(path.read_text(encoding="utf-8"))["parametres"]:
            if "valeur_max" in item:
                table[item["id"]] = item["valeur_max"]
    return table


def number(value, digits=None):
    """Nombre à la française : virgule, espace entre les milliers, vrai signe moins."""
    text = f"{value:,.{digits}f}" if digits is not None else f"{value:,}"
    return text.replace(",", "\u00a0").replace(".", ",").replace("-", "−")


def signed(value):
    return ("+ " if value > 0 else "− ") + number(abs(value))


def blend(color, share):
    """Couleur mêlée de blanc ; share : 1 pour la couleur pure."""
    return "#" + "".join(f"{round(255 + (int(color[i:i + 2], 16) - 255) * share):02X}" for i in (1, 3, 5))


def interpolate(table, x):
    for (x0, y0), (x1, y1) in zip(table, table[1:]):
        if x0 <= x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    raise ValueError(x)


# ---------------------------------------------------------------- document 04


def niveaux_bord():
    """Bord de deux hexagones : cotes du boudin et niveaux de référence."""
    k, sea, cx = 21, 170, 830
    fig = Figure(W, 760, "Bord de deux hexagones : niveaux mesurés depuis la surface de l'océan")
    y = lambda h: sea - h * k
    draft, floor = P("plateforme.tirant_eau"), P("ocean.profondeur")
    ground, crest = P("plateforme.altitude_sol"), P("bordure_plateforme.crete")
    soil, under, slab = P("sol_naturel.epaisseur"), P("sol_naturel.milieu_filtrant"), P("plateforme.epaisseur_dalle")
    gap, width, height = P("bordure_plateforme.ecart"), P("bordure_plateforme.largeur"), P("bordure_plateforme.hauteur")
    low, high = P("reseau_fluvial.niveau"), upper_values()["reseau_fluvial.niveau"]
    left, right = 290, 1370
    fig.rect(left, sea, right - left, floor * k, fill=C["ocean_clair"])
    fig.rect(left, y(-floor), right - left, 26, fill=C["corps"])
    inner = gap / 2 + width
    for side in (-1, 1):
        sx = lambda m: cx + side * m * k
        end = (cx - left) / k if side < 0 else (right - cx) / k
        bottom = ground - soil - under
        fig.poly([(sx(inner), y(bottom)), (sx(end), y(bottom)), (sx(end), y(-draft)), (sx(inner), y(-draft))], fill="#F1F6FA")
        fig.poly([(sx(inner), y(bottom)), (sx(end), y(bottom)), (sx(end), y(bottom + slab)), (sx(inner), y(bottom + slab))], fill="#3D4751")
        fig.poly([(sx(inner), y(bottom + slab)), (sx(end), y(bottom + slab)), (sx(end), y(ground - soil)), (sx(inner), y(ground - soil))], fill="#C9B79C")
        top = [(end, ground), (inner + 5, ground), (inner - 1, crest), (inner - 7, crest - .6)]
        fig.poly([(sx(inner + 3), y(ground - soil)), (sx(end), y(ground - soil))] + [(sx(a), y(b)) for a, b in top] + [(sx(inner - 3), y(2)), (sx(inner - 3), y(ground - soil))], fill=C["terre"])
        fig.poly([(sx(a), y(b)) for a, b in top], closed=False, stroke=C["vegetal"], width=10)
        # boudin : goutte triangulaire, flanc presque droit côté hexagone, pointe vers le chenal
        shape = [(0, .67), (.06, .8), (.54, .985), (.78, 1), (.94, .91), (1, .76), (1, .11), (.9, .005), (.72, .03), (.12, .53)]
        bulb = [(gap / 2 + a * width, -draft + b * height) for a, b in shape]
        outline = []
        for i in range(len(bulb)):
            p0, p1, p2, p3 = (bulb[(i + d) % len(bulb)] for d in (-1, 0, 1, 2))
            for s in range(6):
                t = s / 6
                outline.append(tuple(.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t
                                           + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t ** 3) for a in (0, 1)))
        fig.poly([(sx(a), y(b)) for a, b in outline], fill="#F7C873", stroke="#A8701A", width=6)
    # fleuve : niveau courant plein, niveau maximal en clair
    half_low, half_high = P("reseau_fluvial.largeur") / 2, upper_values()["reseau_fluvial.largeur"] / 2
    bed = low - P("reseau_fluvial.profondeur")
    lower = [(-half_low, low), (-3.2, low - 3.1), (-1.2, bed + .5), (0, bed), (1.2, bed + .5), (3.2, low - 3.1), (half_low, low)]
    to_page = lambda points: [(cx + a * k, y(b)) for a, b in points]
    fig.poly(to_page([(-half_high, high)] + lower + [(half_high, high)]), fill="#D6EAFA")
    fig.poly(to_page(lower), fill=FRESH_WATER)
    fig.poly(to_page([(-half_high, high)] + lower + [(half_high, high)]), closed=False, stroke="#1E5E93", width=6)
    fig.line(cx - half_high * k, y(high), cx + half_high * k, y(high), stroke="#1E5E93", width=2.5, dash="10 7")
    # niveaux : le fleuve à gauche, le reste à droite
    for h, label in ((high, "fleuve, au plus haut"), (low, "fleuve, niveau courant")):
        edge = cx - (half_high if h == high else half_low) * k
        fig.line(left - 10, y(h), edge, y(h), stroke="#1E5E93", width=2, dash="4 7")
        fig.text(left - 20, y(h) - 4, label, size=22, anchor="end", color="#1E5E93")
        fig.text(left - 20, y(h) + 24, signed(h) + " m", size=24, anchor="end", bold=True, color="#1E5E93")
    for h, label, start in ((crest, "sommet de la digue", cx + (inner - 1) * k), (ground, "surface du sol", right), (0, "océan", right), (-draft, "bas de la structure", right), (-floor, "fond de l'océan", right)):
        fig.line(start, y(h), right + 14, y(h), stroke=INK, width=2, dash="4 7")
        fig.text(right + 24, y(h) + 8, (signed(h) if h else "0") + " m", size=24, bold=True)
        fig.text(right + 130, y(h) + 8, label, size=22)
    # cotes du boudin
    fig.dim(cx - (inner + 1.4) * k, y(height - draft), cx - (inner + 1.4) * k, y(-draft), f"{number(height)} m", size=24, side="left", halo="#F1F6FA")
    fig.dim(cx - inner * k, y(-draft - 2.3), cx - gap / 2 * k, y(-draft - 2.3), f"{number(width)} m", size=24, offset=34, halo=C["ocean_clair"])
    fig.dim(cx - gap / 2 * k, y(-10.5), cx + gap / 2 * k, y(-10.5), f"{number(gap)} m", size=24, offset=36, halo=C["ocean_clair"])
    for side in (-1, 1):
        fig.line(cx + side * gap / 2 * k, y(-4.5), cx + side * gap / 2 * k, y(-10), stroke=GREY, width=2, dash="4 6")
    fig.text(cx + (gap / 2 + 9.6) * k, y(-6.5), "boudin", size=25, anchor="middle")
    fig.text(cx + (inner + 5.5) * k, y(-11), "air sous\npression", size=24, anchor="middle")
    fig.text(cx + (inner + 6.4) * k, y(1.3), "terre", size=23, anchor="middle", color="#fff")
    fig.callout(cx, y(-4), cx, 36, "eau douce, dans sa jupe", size=24, anchor="middle", gap=0)
    fig.text(cx + 4 * k, y(-23.5), "eau de mer", size=25)
    person(fig, cx + (inner - 2) * k, y(crest) - 2, 1.8 * k)
    return fig


def pente_ocean():
    """Surface de l'océan au repos et sous poussée, hauteurs très exagérées."""
    fig = Figure(W, 590, "L'océan s'incline quand les moteurs poussent, et les plates-formes avec lui")
    x0, x1, kz = 190, 1550, 5.6
    depth, draft, rows = P("ocean.profondeur"), P("plateforme.tirant_eau"), P("plateforme.rangees")
    top = P("plateforme.altitude_sol")
    middle = (x0 + x1) / 2
    for index, drop in enumerate((0, P("ocean.hauteur_sous_plateforme"))):
        floor = 226 + index * 300
        level = lambda x: floor - (depth - drop * (x - middle) / (x1 - middle)) * kz
        fig.poly([(x0, floor), (x1, floor), (x1, level(x1)), (x0, level(x0))], fill=C["ocean_clair"])
        fig.rect(x0 - 14, floor, x1 - x0 + 28, 16, fill=C["corps"])
        for x in (x0 - 14, x1):
            fig.rect(x, floor - 190, 14, 190, fill=C["corps"])
        step = (x1 - x0) / rows
        for i in range(rows):
            a, b = x0 + i * step + 5, x0 + (i + 1) * step - 5
            fig.poly([(a, level(a) + draft * kz), (b, level(b) + draft * kz), (b, level(b) - top * kz), (a, level(a) - top * kz)], fill="#F1F6FA", stroke="#5B6773", width=2.5)
            fig.poly([(a, level(a)), (b, level(b)), (b, level(b) - top * kz), (a, level(a) - top * kz)], fill=C["terre"])
            fig.line(a, level(a) - top * kz, b, level(b) - top * kz, stroke=C["vegetal"], width=7, cap="butt")
        fig.text(x0 - 30, floor - 56, "arrière", size=24, anchor="end", color=GREY)
        fig.text(x1 + 30, floor - 56, "avant", size=24, color=GREY)
        if index:
            fig.line(x0, floor - depth * kz, x1, floor - depth * kz, stroke=INK, width=2, dash="10 8")
            fig.text(x0 + 10, floor - 198, "Les moteurs poussent", size=27, bold=True)
            fig.arrow(x0 + 330, floor - 207, x0 + 430, floor - 207, width=5, head=20)
            fig.text(x0 + 446, floor - 199, "l'arche accélère vers l'avant, l'eau monte vers l'arrière", size=24)
            fig.circle(x1 - 8, floor - 3, 15, stroke=C["corolle"], width=5)
            limit = number(P("ocean.acceleration_echouage"))
            fig.text(x1, floor + 50, f"limite : à {limit} m/s², la plate-forme de l'avant touche le fond", size=24, anchor="end", color=C["corolle"])
        else:
            fig.text(x0 + 10, floor - 188, "Au repos", size=27, bold=True)
            x = x0 + 5 * step
            fig.callout(x, floor - 12, x + 130, floor + 42, f"{P('ocean.hauteur_sous_plateforme')} m d'eau libre sous les plates-formes", size=23)
    return fig


def relief_formes():
    """Un relief en coupe et en long : silhouette seulement."""
    fig = Figure(W, 884, "Un relief, en coupe d'ouest en est, puis vu de côté sur toute sa longueur")
    height = P("relief.hauteur")
    # coupe, sur une ligne est-ouest : une pointe du pied à l'ouest, un creux à l'est
    k, cx, sea = .62, 830, 490
    at = lambda s, h: (cx + s * k, sea - h * k)
    west, east = sol.RELIEF_TIP, sol.RELIEF_NOTCH
    fig.rect(180, sea, 1300, P("ocean.profondeur") * k, fill=C["ocean_clair"])
    fig.rect(180, sea + P("ocean.profondeur") * k, 1300, 50 * k, fill=C["corps"])

    def flank(side, reach, levels, tread=.5):
        """Replats séparés par des abrupts, de la crête au pied. levels : altitudes relatives des replats."""
        points = [at(0, height)]
        for level in levels:
            centre = 1 - level
            half = tread / (len(levels) + 1) / 2
            points += [at(side * reach * (centre - half), height * level), at(side * reach * (centre + half), height * level)]
        return points + [at(side * reach, 0)]

    left, right = flank(-1, west, (.77, .52, .27)), flank(1, east, (.73, .48, .23))
    veil = [at(-430 * (t / 20) ** 1.6, height - SADDLE_DROP + 330 * t / 20) for t in range(21)]
    fig.poly(veil, closed=False, stroke=VEIL, width=7)
    fig.poly(left[::-1] + right[1:], fill=VEGETATION, stroke="#4E5B36", width=4)
    hollow = [at(-west * .8, 22), at(0, height * .8), at(east * .8, 22)]
    fig.poly(hollow, fill="#F4F6F0", stroke="#4E5B36", width=2.5)
    for side, edge in ((-1, -west * k), (1, east * k)):
        start = cx + edge
        fig.rect(180 if side < 0 else start, sea - 6, abs(start - (180 if side < 0 else 1480)), 8, fill=C["vegetal"])
    fig.text(*at(-20, 130), "intérieur\ncreux", size=25, anchor="middle")
    a, b = left[3], left[4]
    fig.callout((a[0] + b[0]) / 2, a[1], 330, a[1] - 70, "replat", size=25, anchor="end")
    c = left[5]
    fig.callout((b[0] + c[0]) / 2, (b[1] + c[1]) / 2, 330, b[1] + 20, "abrupt", size=25, anchor="end")
    fig.callout(*veil[16], veil[16][0] - 130, veil[16][1] + 8, "voile climatique", size=25, anchor="end")
    edge = cx + east * k + 70
    fig.line(*at(12, height), edge + 12, sea - height * k, stroke=GREY, width=2, dash="4 7")
    fig.dim(edge, sea - height * k, edge, sea, f"{height} m au plus", size=25)
    fig.dim(cx - west * k, sea + 76, cx + east * k, sea + 76, f"{number(P('relief.largeur_section'))} m", size=25, offset=36)
    fig.text(190, sea - 18, "ouest", size=24, color=GREY)
    fig.text(1470, sea - 18, "est", size=24, color=GREY, anchor="end")
    fig.text(0, 40, "En coupe", size=28, bold=True)
    # vue de côté, même échelle dans les deux sens
    k2 = W / (2 * sol.HALF_LENGTH + 60)
    base, mid = 800, W / 2
    to = lambda x, h: (mid + x * k2, base - h * k2)
    bounds = [i * sol.HALF_HEIGHT for i in range(-sol.ROWS, sol.ROWS + 1)]
    saddles = [1, .55, .8, .45, .9, .6]
    crest = []
    for i, (a, b) in enumerate(zip(bounds, bounds[1:])):
        crest += [(a, height - SADDLE_DROP * saddles[i % 6]), (a + (b - a) * (.42 + .16 * (i % 2)), height)]
    half = P("relief.longueur_crete") / 2
    inside = [(x, h) for x, h in crest if abs(x) < half]
    line = [(-sol.HALF_LENGTH, 0), (-half, height - 50)] + inside + [(half, height - 50), (sol.HALF_LENGTH, 0)]
    fig.poly([to(-half, height - SADDLE_DROP), to(half, height - SADDLE_DROP), to(half - 260, height + 420), to(-half + 260, height + 420)], fill=VEIL, opacity=.18)
    fig.poly([to(x, h) for x, h in line], fill=VEGETATION, stroke="#4E5B36", width=3)
    for i, (a, b) in enumerate(zip(bounds, bounds[1:])):
        reach = lambda x: interpolate(line, x)
        if abs(a) < half and i:
            fig.line(*to(a, reach(a)), *to(a, 0), stroke="#4E5B36", width=2)
        for level in (.75, .5, .25):
            h = height * (level + (.04 if i % 2 else -.04))
            if h < min(reach(a + 30), reach(b - 30)):
                fig.line(*to(a + 30, h), *to(b - 30, h), stroke="#DDE5CB", width=3.5)
    fig.line(*to(-half, height - SADDLE_DROP), *to(half, height - SADDLE_DROP), stroke="#fff", width=2.5, dash="8 6")
    fig.rect(0, base, W, 8, fill=C["ocean"])
    fig.text(0, 650, "Vu de côté", size=28, bold=True)
    peak = next(point for point in inside[8:] if point[1] == height)
    low = min(inside, key=lambda p: (p[1], abs(p[0])))
    fig.callout(*to(*peak), to(*peak)[0] - 40, base - 158, "sommet", size=24, anchor="middle", gap=0)
    fig.callout(*to(*low), to(*low)[0] + 70, base - 158, f"col, jusqu'à {SADDLE_DROP} m plus bas", size=24, anchor="start", gap=0)
    fig.callout(*to(half - 500, height - SADDLE_DROP), to(half - 500, 0)[0] + 20, base - 158, "pied du voile", size=24, anchor="middle", gap=0)
    fig.dim(mid - half * k2, base + 36, mid + half * k2, base + 36, f"crête : {number(P('relief.longueur_crete'))} m", size=24, offset=36)
    fig.text(0, base + 44, "sud", size=24, color=GREY)
    fig.text(W, base + 44, "nord", size=24, color=GREY, anchor="end")
    return fig


# ---------------------------------------------------------------- document 05


def pavage():
    """Cases du compartiment chaud et humide, numérotées, et pas de la grille."""
    fig = Figure(W, 1046, "Numéros des cases d'un compartiment, et cotes de la grille")
    k, x0, y0 = .0885, 60, 80
    px = lambda lon: x0 + lon * sol.DEGREE * k
    py = lambda dist: y0 + (sol.HALF_LENGTH - dist) * k
    right, bottom = px(120), py(-sol.HALF_LENGTH)
    fig.clip("pavage", [(x0, y0), (right, y0), (right, bottom), (x0, bottom)])
    fig.rect(x0, y0, right - x0, bottom - y0, fill=OCEAN)
    fig.group(clip_path="url(#pavage)")
    for y in (y0, bottom - sol.BORDER * k):
        fig.rect(x0, y, right - x0, sol.BORDER * k, fill="#8FA865")
    shown, columns = None, {}
    for c in sol.cells():
        if c.compartment != sol.COMPARTMENTS[0] or c.column is None or not c.name.startswith("CH-"):
            continue
        x, y = px(c.lon), py(c.dist)
        columns[c.column] = x
        color = OCEAN if c.nature == "ocean" else blend(BIOMES[c.biome][1], .55) if c.nature == "relief" else cell_color(c.nature, c.biome)
        fig.poly([(x + e * k, y - n * k) for e, n in sol.tile()], fill=color, stroke="#fff", width=1.5)
        light = color in (OCEAN,) or c.biome in ("foret_tropicale_humide", "mangrove", "coniferes_tropicaux") and c.nature == "terre"
        fig.text(x, y + 9, str(int(c.name.split("-")[2])), size=22, anchor="middle", color="#fff" if light else INK)
        if c.name == "CH-03-07":
            shown = (c, x, y)
    c, x, y = shown
    fig.poly([(x + e * k, y - n * k) for e, n in sol.tile()], fill="#fff", stroke=C["corolle"], width=7)
    fig.text(x, y + 9, str(int(c.name.split("-")[2])), size=23, anchor="middle", color=C["corolle"], bold=True)
    fig.end()
    fig.rect(x0, y0, right - x0, bottom - y0, stroke=INK, width=3)
    fig.text(x0, 26, "colonne", size=22, color=GREY)
    for column, cx in columns.items():
        chosen = column == c.column
        fig.text(cx, 64, str(column), size=24, anchor="middle", bold=True, color=C["corolle"] if chosen else INK)
    for lon in (0, 120):
        fig.text(px(lon), bottom + 32, "0°" if not lon else "120° est", size=23, anchor="middle", color=GREY)
    for lon, anchor in ((0, "start"), (120, "end")):
        fig.text(px(lon), bottom + 66, "flanc de relief : colonne " + ("0" if not lon else str(max(columns))), size=22, anchor=anchor)
    # à droite : la case en exemple, puis les cotes
    tx = right + 70
    fig.text(tx, 130, c.name, size=40, bold=True, color=C["corolle"])
    fig.text(tx, 172, "chaud et humide, colonne 3, rangée 7", size=24)
    fig.text(tx, 232, "colonnes impaires : 11 rangées\ncolonnes paires : 10 rangées,\ndécalées d'une demi-case", size=24, color=GREY)
    s, cx, cy = .27, tx + 190, 620
    dx, dy = P("plateforme.pas_est_ouest_represente") * s, P("plateforme.pas_nord_sud_represente") * s
    for a, b, color in ((0, -.5, "#8CC063"), (0, .5, "#8CC063"), (1, 0, "#4B8F4E")):
        fig.poly([(cx + a * dx + e * s, cy + b * dy - n * s) for e, n in sol.tile(.985)], fill=color)
        fig.circle(cx + a * dx, cy + b * dy, 6, fill=INK)
    half = P("plateforme.largeur_representee") * s / 2
    fig.dim(cx, cy - dy / 2, cx, cy + dy / 2, f"{P('plateforme.pas_nord_sud_represente')} m", size=24, halo="#8CC063")
    for a, b in ((0, -.5), (1, 0)):
        fig.line(cx + a * dx, cy + b * dy, cx + a * dx, cy - dy - 30, stroke=GREY, width=2, dash="4 7")
    fig.dim(cx, cy - dy - 30, cx + dx, cy - dy - 30, f"{P('plateforme.pas_est_ouest_represente')} m", size=24, offset=-16)
    for sign in (-1, 1):
        fig.line(cx + sign * half, cy + dy / 2, cx + sign * half, cy + dy + 34, stroke=GREY, width=2, dash="4 7")
    fig.dim(cx - half, cy + dy + 34, cx + half, cy + dy + 34, f"{P('plateforme.largeur_representee')} m", size=24, offset=36)
    return fig


def parcours_euphrate():
    """Le trajet de l'eau douce, de la pluie aux parois ; le fleuve est à l'échelle de sa longueur."""
    fig = Figure(W, 560, "Le trajet de l'eau douce : pluie, lac émissaire, Euphrate, lac exutoire, sable, parois")
    start, per_km, y = 250, 36.5, 300
    reaches, run, last = [], 0, None
    west, east = P("tente_froide.longitudes")
    tent = []
    for nature, points in sol.river():
        begin = run
        for a, b in zip(points, points[1:]):
            step = math.hypot(sol.wrap(b[0] - a[0]) * sol.DEGREE, b[1] - a[1]) / 1000
            if west <= (a[0] % 360 + sol.wrap(b[0] - a[0]) / 2) <= east:
                tent += [run, run + step]
            run += step
        reaches.append((nature, begin, run))
    px = lambda km: start + km * per_km
    vaults = [(a, b) for nature, a, b in reaches if nature == "voute"]
    end = px(run)
    # compartiments traversés
    limits = [0] + [(a + b) / 2 for a, b in vaults] + [run]
    for (a, b), color, title in zip(zip(limits, limits[1:]), ("#CFE8D3", "#DDEBF3", "#F8E6C4"), ("Chaud et humide", "Tempéré et froid", "Chaud et sec")):
        left, right = px(a) if a else 20, px(b) if b < run else end + 75
        fig.rect(left, 120, right - left, 250, fill=color)
        fig.text((max(left, start) + right) / 2, 104, title, size=27, bold=True, anchor="middle")
    fig.poly([(px(min(tent)), 262), ((px(min(tent)) + px(max(tent))) / 2, 200), (px(max(tent)), 262)], fill="#fff", stroke=VEIL, width=4, opacity=.9)
    fig.text((px(min(tent)) + px(max(tent))) / 2, 190, "sous la tente froide", size=23, anchor="middle")
    # fleuve, lacs, voûtes
    fig.line(start - 20, y, end, y, stroke="#3E9BE6", width=12, cap="butt")
    for a, b in vaults:
        middle = (px(a) + px(b)) / 2
        fig.poly([(px(a), y + 14), (middle, y - 100), (px(b), y + 14)], fill=VEGETATION, stroke="#4E5B36", width=3)
        fig.line(px(a), y, px(b), y, stroke="#fff", width=16, cap="butt")
        fig.line(px(a), y, px(b), y, stroke="#3E9BE6", width=8, dash="10 7", cap="butt")
        fig.text(middle, y + 50, "sous le relief", size=22, anchor="middle")
    lakes = [(a, b) for nature, a, b in reaches if nature == "lac"]
    for a, b in lakes:
        fig.ellipse((px(a) + px(b)) / 2, y, (b - a) * per_km / 2 + 5, 20, fill=FRESH_WATER, stroke="#3E9BE6", width=3)
    fig.text(px(lakes[0][0]) + 14, y + 50, "lac", size=22, anchor="middle")
    fig.text((px(lakes[1][0]) + px(lakes[1][1])) / 2 - 8, y - 34, "lac", size=22, anchor="middle")
    fig.text((px(lakes[2][0]) + px(lakes[-1][1])) / 2 + 20, y - 34, "trois lacs", size=22, anchor="middle")
    # source
    for dx, dy, r in ((70, 160, 24), (105, 148, 31), (142, 160, 25)):
        fig.circle(20 + dx, dy, r, fill="#fff")
    for dx in (62, 90, 118, 146):
        fig.line(20 + dx, 200, 12 + dx, 236, stroke=C["ocean"], width=4)
    fig.ellipse(130, y, 102, 44, fill=FRESH_WATER, stroke="#3E9BE6", width=3)
    fig.text(130, y + 9, "lac émissaire", size=24, anchor="middle", bold=True)
    fig.arrow(px(3), y - 40, px(6.5), y - 40, color="#1E5E93", width=4, head=16)
    fig.text(px(.6), y - 62, f"{P('reseau_fluvial.nom_fleuve')}, vers l'est", size=24, color="#1E5E93")
    fig.dim(start, 410, end, 410, f"environ {P('reseau_fluvial.longueur')} km", size=24, offset=38)
    # fin du circuit, en descendant
    ex = end + 18
    fig.circle(ex, y, 26, fill=FRESH_WATER, stroke="#3E9BE6", width=3)
    bx, bw = end + 92, W - end - 92
    steps = [("lac exutoire", "fin du fleuve", FRESH_WATER, 106), (f"{P('reseau_fluvial.filtre_sable')} m de sable", "l'eau est filtrée", "#EBD9A8", 222),
             ("vide entre\nles deux parois", "une partie s'évapore", "#F1F4F6", 338), ("pompe", "vers les fibres\nde la coque", C["corps_clair"], 484)]
    fig.line(ex + 24, y - 14, bx, 148, stroke=INK, width=2, dash="5 6")
    for i, (title, note, color, top) in enumerate(steps):
        tall = 104 if "\n" in title + note and i == 2 else 76 if i == 3 else 78
        fig.rect(bx, top, bw, tall, radius=8, fill=color)
        lines = title.count("\n")
        if i == 3:
            fig.text(bx + 14, top + 46, title, size=24, bold=True)
            fig.text(bx + 108, top + 31, note, size=22)
        else:
            fig.text(bx + bw / 2, top + 31, title, size=24, anchor="middle", bold=True)
            fig.text(bx + bw / 2, top + 61 + lines * 29, note, size=22, anchor="middle")
        if i < 3:
            fig.arrow(bx + bw / 2, top + tall + 4, bx + bw / 2, steps[i + 1][3] - 4, width=4, head=16)
    return fig


# ---------------------------------------------------------------- document 06


def element_lumineux():
    """Un élément du fuseau, tube rentré puis sorti, et la tache de lumière au sol."""
    fig = Figure(W, 800, "Un élément lumineux : tube rentré, tache large ; tube sorti, tache étroite")
    k = 62
    width, tube = P("source_lumineuse.element_diametre") * k, P("source_lumineuse.tube_longueur") * k
    ground, plate = 700, 190
    beam = fig.gradient("faisceau", [(0, C["soleil"], .55), (1, C["soleil"], .12)])
    fig.rect(0, ground, W, 14, fill=C["vegetal"])
    fig.rect(0, ground + 14, W, 26, fill=C["terre"])
    spot = 190
    for cx, out, reach in ((430, .9 * k, 400), (1250, tube, spot / 2)):
        low = plate + out
        fig.poly([(cx - width / 2, low), (cx + width / 2, low), (cx + reach, ground), (cx - reach, ground)], fill=beam)
        fig.rect(cx - reach, ground - 7, 2 * reach, 14, fill=C["soleil"])
        # eau, ailettes, plaque de diodes, alimentation
        fig.rect(cx - 130, plate - 92, 260, 84, fill=C["ocean_clair"])
        fig.rect(cx - 10, 30, 20, plate - 40, fill="#5B6773")
        for i in range(-3, 4):
            if i:
                fig.rect(cx + i * 10.5 - 2.5, plate - 66, 5, 62, fill="#3D4751")
        fig.rect(cx - width / 2, plate - 8, width, 12, fill=C["corolle"])
        for side in (-1, 1):
            fig.rect(cx + side * (width / 2 + 3) - 4, plate - 10, 8, out + 10, fill="#9AA5AE")
    x = 430
    fig.callout(x + 4, 52, x + 190, 52, "électricité et eau", size=24)
    fig.callout(x + 110, plate - 60, x + 190, plate - 74, "eau de refroidissement", size=24)
    fig.callout(x + 31, plate - 30, x + 190, plate - 22, "ailettes", size=24)
    fig.callout(x + 20, plate - 2, x + 190, plate + 30, "plaque de diodes", size=24)
    fig.callout(x + width / 2 + 3, plate + 40, x + 190, plate + 82, "tube réfléchissant, rentré", size=24)
    x = 1250
    fig.dim(x - 74, plate, x - 74, plate + tube, f"{P('source_lumineuse.tube_longueur')} m", size=25, side="left")
    fig.callout(x + width / 2 + 3, plate + 240, x + 120, plate + 240, "tube réfléchissant, sorti", size=24)
    fig.dim(x - width / 2, plate - 110, x + width / 2, plate - 110, "", size=24)
    fig.text(x + width / 2 + 16, plate - 102, f"{number(P('source_lumineuse.element_diametre'))} m", size=25)
    fig.text(430, ground + 82, "tache large", size=27, bold=True, anchor="middle")
    fig.text(1250, ground + 82, f"tache étroite, {P('source_lumineuse.tache_min')} m au plus serré", size=27, bold=True, anchor="middle")
    fig.text(960, 610, "distance au sol\nnon à l'échelle", size=22, anchor="middle", color=GREY)
    return fig


def inner_side(points, at, sign):
    """Contour d'un fond, du sol vers le col, à l'écran."""
    return [at(sign * (sol.HALF_LENGTH - depth), radius) for radius, depth in points]


def half_section(fig, cx, axis, k, fill=AIR):
    """Moitié de la coupe en long, le sol en bas et l'axe en haut : volume d'air, fonds, sol, col."""
    at = lambda x, r: (cx + x * k, axis + r * k)
    profile = smooth_profile(4)
    left, right = inner_side(profile, at, -1), inner_side(profile, at, 1)
    fig.poly(left + right[::-1], fill=fill)
    fig.line(*at(-sol.HALF_LENGTH, P("corps.rayon")), *at(sol.HALF_LENGTH, P("corps.rayon")), stroke=C["ocean"], width=7, cap="butt")
    for side in (left, right):
        fig.poly(side, closed=False, stroke=C["corps"], width=8)
    fig.line(*left[-1], *right[-1], stroke=C["corps"], width=8)
    return at


def sun_shape(at):
    half, low, high = P("source_lumineuse.longueur") / 2, P("source_lumineuse.rayon_dessin"), P("source_lumineuse.rayon_max_dessin")
    arch = [(half * i / 12, low + (high - low) * (1 - (i / 12) ** 2)) for i in range(-12, 13)]
    return [at(-half, low - 20)] + [at(x, r) for x, r in arch] + [at(half, low - 20)]


def penombre():
    """Ce que chaque point du sol voit du fuseau, du nord au sud."""
    fig = Figure(W, 890, "Le fuseau éclaire tout le sol, sauf une bande de pénombre à chaque bout")
    k, cx, axis = .15, W / 2, 30
    at = half_section(fig, cx, axis, k)
    full, none = P("source_lumineuse.bande_penombre"), upper_values()["source_lumineuse.bande_penombre"]
    half, radius = P("source_lumineuse.longueur") / 2, P("source_lumineuse.rayon_dessin")
    ground = P("corps.rayon")
    fig.poly([at(full, ground), at(-half, radius), at(half, radius)], fill=C["soleil"], opacity=.3)
    fig.poly([at(0, ground), at(-half, radius), at(half, radius)], fill=C["soleil"], opacity=.3)
    fig.line(*at(-none, ground), *at(half, radius), stroke=C["corolle"], width=3.5, dash="12 8")
    fig.poly(sun_shape(at), fill=C["soleil"])
    size = P("moyeu.longueur") / 2
    fig.rect(*at(-size, P("moyeu.rayon_interieur")), 2 * size * k, (P("moyeu.rayon_exterieur") - P("moyeu.rayon_interieur")) * k, fill=C["moyeu"])
    fig.line(cx - 1000 * 2.2 * k, axis, cx + 1000 * 2.2 * k, axis, stroke=C["mat"], width=2, dash="14 6 3 6")
    fig.text(cx + 1000 * 2.3 * k, axis + 8, "axe", size=23)
    fig.callout(*at(-1200, 350), *at(-2600, 560), "Moyeu", size=24, anchor="end")
    fig.callout(*at(-900, 600), *at(-2400, 1180), "fuseau", size=25, anchor="end", bold=True)
    # bande du sol : pleine lumière, puis pénombre
    y = at(0, ground)[1] + 16
    fig.rect(at(-full, 0)[0], y, 2 * full * k, 22, fill=C["soleil"])
    for side in (-1, 1):
        shade = fig.gradient(f"penombre{side + 1}", [(0, C["soleil"] if side > 0 else C["nuit"], 1), (1, C["nuit"] if side > 0 else C["soleil"], 1)], 0, 0, 1, 0)
        a, b = sorted((at(side * full, 0)[0], at(side * none, 0)[0]))
        fig.rect(a, y, b - a, 22, fill=shade)
        fig.text((a + b) / 2, y + 54, "pénombre", size=24, anchor="middle")
    fig.text(cx, y + 54, "le fuseau est vu en entier", size=24, anchor="middle")
    person_size = 42
    for x in (0, full, -none):
        px, py = at(x, ground)
        person(fig, px + (10 if x < 0 else 0), py - 3, person_size)
    fig.text(at(-1900, 0)[0], at(0, 3650)[1], "du bord, le fond\ncache le fuseau", size=24, anchor="middle", color=C["corolle"])
    for x, label in ((-sol.HALF_LENGTH, "sud"), (sol.HALF_LENGTH, "nord")):
        fig.text(at(x, 0)[0], at(0, 3300)[1], label, size=24, anchor="start" if x < 0 else "end", color=GREY)
    fig.text(cx + 14, at(0, 4250)[1], "équateur", size=23, color=GREY)
    for distance, offset in ((full, 88), (none, 88)):
        side = 1 if distance == full else -1
        fig.line(at(side * distance, 0)[0], y + 60, at(side * distance, 0)[0], y + offset + 8, stroke=GREY, width=2)
        fig.line(cx, y + 64, cx, y + offset + 8, stroke=GREY, width=2)
        fig.arrow(cx, y + offset, at(side * distance, 0)[0], y + offset, color=GREY, width=2)
        fig.text((cx + at(side * distance, 0)[0]) / 2, y + offset - 8, f"{number(distance)} m", size=23, anchor="middle", halo="#fff")
    return fig


def profil_lumiere():
    """Éclairement le long du tour : schéma de l'auteur, carte du projet, image adoucie."""
    fig = Figure(W, 620, "Part de lumière reçue au sol le long du tour de l'arche")
    x0, x1, top, base = 110, 1700, 90, 430
    px = lambda lon: x0 + lon / 360 * (x1 - x0)
    py = lambda value: base - value * (base - top)
    for name, a, b, color, title in (("h", 0, 120, "#CFE8D3", "Chaud et humide"), ("t", 120, 240, "#DDEBF3", "Tempéré et froid"), ("s", 240, 360, "#F8E6C4", "Chaud et sec")):
        fig.rect(px(a), top - 20, px(b) - px(a), base - top + 20, fill=color, opacity=.55)
        fig.text(px((a + b) / 2), 44, title, size=27, bold=True, anchor="middle")
    west, east = P("tente_froide.longitudes")
    fig.rect(px(west), top - 20, px(east) - px(west), base - top + 20, fill="#fff", opacity=.75)
    fig.text(px((west + east) / 2), top + 60, "tente froide", size=23, anchor="middle")
    for value in (0, .5, 1):
        fig.line(x0, py(value), x1, py(value), stroke=RULE, width=2)
        fig.text(x0 - 14, py(value) + 8, number(value) if value else "0", size=23, anchor="end", color=GREY)
    table = [point for point in P("source_lumineuse.profil_eclairement") if point[0] >= 0]
    edge = next(point for point in table if point[1] and 0 < point[0] < 360)
    author = [(0, 1), (AUTHOR_TENT[0], 0), (AUTHOR_TENT[1], 0), tuple(edge), (360, 1)]
    floor = P("source_lumineuse.rendu_plancher")
    soft = [(lon, floor + (1 - floor) * value) for lon, value in table]
    fig.poly([(px(a), py(b)) for a, b in soft], closed=False, stroke="#D99A00", width=5, dash="4 10")
    fig.poly([(px(a), py(b)) for a, b in author], closed=False, stroke=GREY, width=4, dash="14 9")
    fig.poly([(px(a), py(b)) for a, b in table], closed=False, stroke=C["ocean"], width=7)
    for a, b in table:
        fig.circle(px(a), py(b), 8, fill=C["ocean"], stroke="#fff", width=2)
    for lon in range(0, 361, 60):
        shown = lon if lon <= 180 else 360 - lon
        label = "0°" if lon in (0, 360) else "180°" if lon == 180 else f"{shown}° {'est' if lon < 180 else 'ouest'}"
        fig.line(px(lon), base, px(lon), base + 10, stroke=INK, width=2)
        fig.text(px(lon), base + 40, label, size=23, anchor="middle" if 0 < lon < 360 else "start" if lon == 0 else "end", color=GREY)
    for x, y, color, width, dash, label in ((x0, 520, GREY, 4, "14 9", "schéma de l'auteur"), (x0 + 480, 520, C["ocean"], 7, None, "carte du projet : le creux suit la tente"),
                                            (x0, 572, "#D99A00", 5, "4 10", f"image de l'application, adoucie : de {P('source_lumineuse.rendu_velum_chaud')} W/m² au voile de 0° à {P('source_lumineuse.rendu_tente_froide')} W/m² sous la tente")):
        fig.line(x, y, x + 70, y, stroke=color, width=width, dash=dash)
        fig.text(x + 86, y + 8, label, size=24)
    return fig


def fuseau_ciel():
    """Taille apparente du fuseau au zénith, comparée à celle du Soleil."""
    fig = Figure(W, 560, "Le fuseau vu de l'équateur : sa taille dans le ciel, comparée à celle du Soleil")
    k, cx, cy = 23, 620, 265
    ends, length = P("source_lumineuse.largeur_apparente"), P("source_lumineuse.longueur_apparente")
    middle = 2 * math.degrees(math.asin(P("source_lumineuse.rayon_max") / P("corps.rayon")))
    short = 2 * math.degrees(math.atan(WRITTEN_LENGTH / 2 / (P("corps.rayon") - P("source_lumineuse.rayon"))))
    disc = math.sqrt(4 * ends * length / (math.pi * P("source_lumineuse.rapport_luminance_soleil")))
    sky = fig.gradient("ciel", [(0, "#9CC7EA", 1), (1, "#CFE4F4", 1)])
    fig.rect(0, 0, W, 560, fill=sky, radius=10)
    shape = lambda sign: [(cx + length / 2 * k * i / 20, cy + sign * k / 2 * (ends + (middle - ends) * (1 - (i / 20) ** 2))) for i in range(-20, 21)]
    fig.poly(shape(-1) + shape(1)[::-1], fill="#FFF3C4", stroke=C["soleil"], width=6)
    fig.rect(cx - short / 2 * k, cy - ends / 2 * k, short * k, ends * k, stroke="#A87500", width=3, dash="12 8")
    fig.text(cx, cy - 4, f"avec {number(WRITTEN_LENGTH)} m de long :\n{short:.0f}°", size=24, anchor="middle", color="#7A5600")
    left, right = cx - length / 2 * k, cx + length / 2 * k
    fig.dim(left, 490, right, 490, f"{length}° du nord au sud", size=25, offset=40, color=INK, halo=None)
    fig.dim(right + 34, cy - ends / 2 * k, right + 34, cy + ends / 2 * k, f"{ends}° aux\nextrémités", size=25, color=INK, halo=None)
    fig.dim(left - 30, cy - middle / 2 * k, left - 30, cy + middle / 2 * k, f"{middle:.0f}°", size=25, side="left", color=INK, halo=None)
    fig.text(left - 44, cy + 48, "au milieu", size=22, anchor="end")
    fig.circle(1500, cy, disc / 2 * k, fill="#fff", stroke=C["soleil"], width=3)
    fig.text(1500, cy + 54, "le Soleil,\nvu de la Terre", size=25, anchor="middle")
    return fig


# ---------------------------------------------------------------- document 07


def voile():
    """Un voile vu de face, puis ses deux fonctions."""
    fig = Figure(W, 640, "Un voile climatique vu de face, et ce qu'il fait de l'eau et des infrarouges")
    k, cx, foot = .096, 440, 540
    low, high = P("corps.rayon") - P("relief.hauteur"), P("corps.rayon_col")
    at = lambda x, r: (cx + x * k, foot - (low - r) * k)
    half = P("voile_climatique.largeur_pied") / 2
    side = [(half, low)] + [(sol.HALF_LENGTH - d, r) for r, d in smooth_profile(4) if r < low and sol.HALF_LENGTH - d < half]
    outline = [at(x, r) for x, r in side] + [at(-x, r) for x, r in side[::-1]]
    fig.poly(outline, fill="#D7E8F6", stroke=VEIL, width=6)
    for share in range(1, 9):
        r = high + (low - high) * share / 9
        reach = interpolate([(b, a) for a, b in side[::-1]], r)
        sag = min(330, (low - r) * .8)
        fig.poly([at(x / 10 * reach, r + sag * (1 - (x / 10) ** 2)) for x in range(-10, 11)], closed=False, stroke=VEIL, width=1.8, opacity=.7)
    sun = P("source_lumineuse.longueur") / 2
    fig.rect(*at(-P("corps.longueur_col") / 2, high - 20), P("corps.longueur_col") * k, 10, fill=C["corps"])
    fig.rect(at(-sun, high)[0], at(0, high)[1] - 32, 2 * sun * k, 22, fill=C["soleil"])
    fig.poly([at(-half, low), at(half, low), (cx + sol.HALF_LENGTH * k * .93, foot + 44), (cx - sol.HALF_LENGTH * k * .93, foot + 44)], fill=VEGETATION)
    fig.text(cx, foot + 32, "crête du relief", size=24, color="#fff", anchor="middle")
    fig.text(cx, at(0, high)[1] - 46, "fuseau", size=24, anchor="middle")
    top_half = P("voile_climatique.largeur_sommet") / 2
    fig.dim(*at(-top_half, high + 190), *at(top_half, high + 190), f"{number(P('voile_climatique.largeur_sommet'))} m", size=24, offset=34, halo="#D7E8F6")
    fig.dim(*at(-half, low + 620), *at(half, low + 620), f"{number(P('voile_climatique.largeur_pied'))} m", size=24, offset=34)
    fig.line(*at(top_half, high), at(half, 0)[0] + 28, at(0, high)[1], stroke=GREY, width=2, dash="4 7")
    fig.dim(at(half, 0)[0] + 18, at(0, high)[1], at(half, 0)[0] + 18, foot, f"{number(P('voile_climatique.hauteur'))} m", size=24)
    fig.text(0, 34, "Vu de face", size=28, bold=True)
    fig.callout(*at(-interpolate([(b, a) for a, b in side[::-1]], 2400), 2400), 130, 262, "", size=23)
    fig.text(112, 212, "bord contre\nla paroi", size=23, anchor="middle")
    # fonctions
    for left, title, colors, names in ((960, "L'eau", ("#F8E6C4", "#CFE8D3"), ("côté sec", "côté humide")), (1370, "Les infrarouges", ("#F9D9CC", "#DDEBF3"), ("côté chaud", "côté froid"))):
        middle = left + 185
        fig.text(left, 34, title, size=28, bold=True)
        fig.rect(left, 60, 185, 520, fill=colors[0])
        fig.rect(middle, 60, 185, 520, fill=colors[1])
        fig.rect(middle - 7, 60, 14, 520, fill=VEIL)
        for i, name in enumerate(names):
            fig.text(left + 92 + i * 185, 616, name, size=24, anchor="middle")
    m = 960 + 185
    for dx, dy in ((-150, 170), (-120, 200), (-145, 235), (-95, 180), (-90, 225)):
        fig.circle(m + dx, dy, 7, fill="#fff", stroke=C["ocean"], width=2.5)
    fig.text(m - 98, 130, "vapeur", size=23, anchor="middle")
    fig.arrow(m - 76, 205, m - 14, 205, color=C["ocean"], width=5, head=18)
    fig.text(m - 98, 290, "se condense", size=23, anchor="middle")
    fig.arrow(m - 40, 345, m + 50, 345, color=C["ocean"], width=7, head=22)
    fig.text(m + 98, 320, "traverse", size=23, anchor="middle")
    fig.curve_arrow([(m + 20, 385), (m + 20, 540)], color=C["ocean"], width=6, head=20)
    fig.text(m + 102, 470, "ruisselle", size=23, anchor="middle")
    m = 1370 + 185
    red = C["corolle"]
    fig.curve_arrow([(m - 165, 160), (m - 12, 235), (m - 165, 310)], color=red, width=6, head=20)
    fig.text(m - 98, 370, "réfléchis", size=23, anchor="middle")
    fig.arrow(m + 165, 235, m + 10, 235, color=red, width=6, head=20)
    fig.text(m + 98, 210, "absorbés", size=23, anchor="middle")
    return fig


def tente():
    """La tente froide, en perspective et en coupe."""
    fig = Figure(W, 430, "La tente froide : un toit à deux pentes, coupé en biseau aux deux bouts")
    k = .098
    length, width = P("tente_froide.longueur") * 1000, P("tente_froide.largeur")
    ridge, height = P("tente_froide.faitage"), P("tente_froide.hauteur")
    ox, oy = 60, 270
    place = lambda a, b, h: (ox + a * k + b * k * .5, oy - b * k * .3 - h * k)
    near = [place(0, 0, 0), place(length, 0, 0)]
    far = [place(length, width, 0), place(0, width, 0)]
    start, stop = (length - ridge) / 2, (length + ridge) / 2
    r0, r1 = place(start, width / 2, height), place(stop, width / 2, height)
    fig.poly(near + far, fill="#B3D3CB")
    fig.poly([far[1], far[0], r1, r0], fill="#EAF4FA", stroke=VEIL, width=3)
    fig.poly([near[0], r0, far[1]], fill="#D5E8F4", stroke=VEIL, width=3)
    fig.poly([near[1], far[0], r1], fill="#C6DEEE", stroke=VEIL, width=3)
    fig.poly([near[0], near[1], r1, r0], fill="#DCECF6", stroke=VEIL, width=4, opacity=.95)
    fig.line(*r0, *r1, stroke=C["mat"], width=6)
    fig.text((r0[0] + r1[0]) / 2, r0[1] - 48, f"faîtage : {number(ridge)} m", size=25, anchor="middle")
    fig.arrow(r0[0], r0[1] - 30, r1[0], r1[1] - 30, color=GREY, width=2, head=11, both=True)
    fig.dim(near[0][0], oy + 40, near[1][0], oy + 40, f"{P('tente_froide.longueur')} km, d'un bord à l'autre du sol", size=25, offset=40)
    fig.text(near[0][0] - 2, oy + 34, "sud", size=24, color=GREY, anchor="end")
    fig.text(near[1][0] + 14, oy + 48, "nord", size=24, color=GREY)
    fig.text(0, 34, "Vue d'ensemble", size=28, bold=True)
    # coupe d'ouest en est
    s, cx, base = .125, 1510, 270
    a, top, b = (cx - width / 2 * s, base), (cx, base - height * s), (cx + width / 2 * s, base)
    fig.poly([a, top, b], fill="#EAF4FA", stroke=VEIL, width=6)
    fig.rect(a[0], base, b[0] - a[0], 12, fill="#B3D3CB")
    fig.dim(cx, top[1] + 6, cx, base, "", size=24, ticks=False)
    fig.text(cx, top[1] - 24, f"environ {height} m de haut", size=25, anchor="middle")
    fig.dim(a[0], base + 62, b[0], base + 62, f"{number(width)} m", size=25, offset=40)
    fig.text(1290, 34, "En coupe", size=28, bold=True)
    fig.text(a[0], base + 40, "ouest", size=23, color=GREY, anchor="start")
    fig.text(b[0], base + 40, "est", size=23, color=GREY, anchor="end")
    return fig


def ciel():
    """Ce qu'on voit depuis le sol, d'est en ouest puis du nord au sud."""
    fig = Figure(W, 850, "Ce qu'on voit depuis le sol, en travers et en long")
    k, axis = .068, 420
    radius = P("corps.rayon")
    sun = P("source_lumineuse.rayon_max_dessin")
    # en travers
    cx = 400
    fig.circle(cx, axis, radius * k, fill=AIR, stroke=C["corps"], width=10)
    fig.circle(cx, axis, radius * k - 8, stroke=C["vegetal"], width=7)
    eye = (cx, axis + radius * k - 50)
    fig.poly([eye] + arc(cx, axis, radius * k - 12, 62, 118, 20), fill="#9CC3E2", opacity=.35)
    fig.circle(cx, axis, sun * k, fill=C["soleil"])
    fig.circle(cx, axis, P("corps.rayon_col") * k, fill="#fff")
    fig.arrow(*eye, cx, axis + sun * k + 4, color="#B27C00", width=5, head=20)
    fig.arrow(eye[0], eye[1], *arc(cx, axis, radius * k - 16, 102, 102, 1)[0], color=C["ocean"], width=4, head=18)
    for sign in (-1, 1):
        rise = arc(cx, axis, radius * k - 32, 270 + sign * 12, 270 + sign * 62, 24)
        fig.curve_arrow(rise, color="#3E6B28", width=5, head=20)
    person(fig, cx, axis + radius * k - 12, 52)
    fig.text(cx, 40, "D'est en ouest", size=28, bold=True, anchor="middle")
    fig.text(cx + 62, axis + 8, "fuseau,\nà 5 km", size=24)
    fig.text(cx, axis - radius * k + 70, f"sol d'en face, à {P('corps.distance_antipode')} km", size=24, anchor="middle", halo=AIR)
    fig.text(cx + 78, axis + 200, "le sol\ns'élève", size=24, color="#3E6B28")
    fig.text(cx - 78, axis + 200, "le sol\ns'élève", size=24, color="#3E6B28", anchor="end")
    # en long
    cx = 1260
    at = lambda x, r: (cx + x * k, axis + r * k)
    profile = smooth_profile(4)
    ends = {}
    for turn in (1, -1):
        left = [at(-(sol.HALF_LENGTH - d), turn * r) for r, d in profile]
        right = [at(sol.HALF_LENGTH - d, turn * r) for r, d in profile]
        fig.poly(left + right[::-1], fill=AIR)
        fig.line(*at(-sol.HALF_LENGTH, turn * radius), *at(sol.HALF_LENGTH, turn * radius), stroke=C["corps"], width=10)
        fig.line(*at(-sol.HALF_LENGTH + 60, turn * (radius - 110)), *at(sol.HALF_LENGTH - 60, turn * (radius - 110)), stroke=C["vegetal"], width=7, cap="butt")
        for points, side in ((left, -1), (right, 1)):
            fig.poly(points, closed=False, stroke=C["corps"], width=6)
            fig.poly([(x - side * 9, y) for x, y in points], closed=False, stroke="#4A9BE0", width=11)
            ends[turn, side] = points
        fig.line(*left[-1], *right[-1], stroke=C["corps"], width=6)
        fig.poly(sun_shape(lambda x, r: at(x, turn * r)), fill=C["soleil"])
    eye = at(0, radius - 740)
    for side in (-1, 1):
        target = ends[1, side][len(profile) // 2]
        fig.arrow(*eye, target[0] - side * 20, target[1], color="#1F6DB0", width=4, head=18)
    fig.arrow(*eye, cx, axis + sun * k + 4, color="#B27C00", width=5, head=20)
    person(fig, cx, at(0, radius - 180)[1], 52)
    fig.text(cx, 40, "Du nord au sud", size=28, bold=True, anchor="middle")
    fig.text(cx, axis + 8, "fuseau", size=24, anchor="middle")
    fig.text(cx, axis - radius * k + 70, "sol d'en face", size=24, anchor="middle")
    for side in (-1, 1):
        x, y = ends[1, side][len(profile) // 3]
        fig.callout(x - side * 9, y, x + side * 75, axis + 134, "", size=24)
        fig.text(x + side * 90, axis + 92, "voile bleu\ndu ciel", size=24, anchor="middle")
    fig.text(at(-sol.HALF_LENGTH, 0)[0], axis + radius * k + 46, "sud", size=24, color=GREY)
    fig.text(at(sol.HALF_LENGTH, 0)[0], axis + radius * k + 46, "nord", size=24, color=GREY, anchor="end")
    return fig


def circulation_air():
    """Coupe en travers vue de l'arrière : boucles d'air, passage de l'eau dans les voiles, nuages."""
    fig = Figure(1240, 1010, "Une boucle d'air par compartiment, et le sens de passage de l'eau dans les voiles")
    cx, cy, radius = 620, 505, P("corps.rayon")
    k = 430 / radius
    screen = lambda lon: 90 + lon                     # 0° en haut, l'est vers la gauche
    at = lambda lon, r: (cx + r * k * math.cos(math.radians(screen(lon))), cy - r * k * math.sin(math.radians(screen(lon))))
    foot, sun, shift = radius - P("relief.hauteur"), P("source_lumineuse.rayon_max_dessin"), P("voile_climatique.decalage_sommet")
    veil_point = lambda lon, part: at(lon - shift * part ** 1.7, foot - part * (foot - sun))
    veils = {lon: [veil_point(lon, i / 40) for i in range(41)] for lon in (0, 120, 240)}
    for a, b, color in ((0, 120, "#CFE8D3"), (120, 240, "#DDEBF3"), (240, 360, "#F8E6C4")):
        inner = arc(cx, cy, sun * k, screen(b - shift), screen(a - shift), 30)
        ground = [at(a + (b - a) * i / 60, P("ocean.rayon_surface")) for i in range(61)]
        fig.poly(ground + veils[b % 360] + inner[1:-1] + veils[a][::-1], fill=color)
    fig.circle(cx, cy, 430 + 5, stroke=C["corps"], width=12)
    fig.circle(cx, cy, 430 - 5, stroke=C["ocean"], width=7)
    # nuages et pluie, entre les deux altitudes lues sur la coupe de l'auteur
    low, high = P("atmosphere.nuages_altitude"), upper_values()["atmosphere.nuages_altitude"]
    for lon, share, size in ((9, .2, 44), (17, .32, 52), (12, .55, 50), (4, .76, 42), (22, .7, 40)):
        fig.circle(*at(lon, radius - low - (high - low) * share), size, fill="#fff")
    for lon in (7, 11, 15, 19):
        fig.line(*at(lon, radius - low + 130), *at(lon + .4, radius - low + 620), stroke=C["ocean"], width=5)
    # boucles d'air, dans le sens horaire
    orbit = P("ocean.rayon_surface") - P("compartiment_climatique.diametre_cellule") / 2 - 150
    loop = P("compartiment_climatique.diametre_cellule") / 2 * k
    for lon in (0, 120, 240):
        x, y = at(lon + 35, orbit)
        for turn in range(0, 360, 120):
            head = screen(lon + 35) + 35 - turn
            fig.curve_arrow(arc(x, y, loop, head + 100, head, 30), color="#5B6773", width=6, head=24)
    for lon in (0, 120, 240):
        half = P("relief.largeur_section") / 2 / sol.DEGREE
        fig.poly([at(lon - half, 4920), at(lon, foot), at(lon + half, 4920)], fill=VEGETATION, stroke="#fff", width=1.5)
        fig.poly(veils[lon], closed=False, stroke="#fff", width=12)
        fig.poly(veils[lon], closed=False, stroke=VEIL, width=6)
        # l'eau passe vers l'est à 0°, vers l'ouest aux deux autres voiles
        for part in (.2, .36):
            (x0, y0), (x1, y1) = veil_point(lon, part - .03), veil_point(lon, part + .03)
            length = math.hypot(x1 - x0, y1 - y0)
            nx, ny = (y1 - y0) / length, -(x1 - x0) / length
            mx, my = veil_point(lon, part)
            ahead = at(lon + 20 - shift * part ** 1.7, foot - part * (foot - sun))
            sign = 1 if (ahead[0] - mx) * nx + (ahead[1] - my) * ny > 0 else -1
            sign *= 1 if lon == 0 else -1
            fig.arrow(mx - sign * nx * 34, my - sign * ny * 34, mx + sign * nx * 40, my + sign * ny * 40, color=C["ocean"], width=8, head=24)
    fig.circle(cx, cy, sun * k, fill=C["soleil"])
    fig.circle(cx, cy, P("source_lumineuse.rayon_dessin") * k, fill="#fff")
    fig.circle(cx, cy, P("moyeu.rayon_exterieur") * k, fill=C["moyeu"])
    fig.circle(cx, cy, P("moyeu.rayon_interieur") * k, fill="#fff")
    for lon, label in ((35, "Chaud\net humide"), (155, "Tempéré\net froid"), (275, "Chaud\net sec")):
        x, y = at(lon, orbit)
        fig.text(x, y - 4, label, size=29, bold=True, anchor="middle")
    for lon, label, dx, dy, anchor in ((0, "0°", 0, -14, "middle"), (120, "120° est", -14, 20, "end"), (240, "120° ouest", 14, 20, "start")):
        x, y = at(lon, radius + 130)
        fig.text(x + dx, y + dy, label, size=25, anchor=anchor, color=GREY)
    fig.arrow(20, 900, 90, 900, color="#5B6773", width=6, head=24)
    fig.text(106, 909, "air", size=25)
    fig.arrow(20, 950, 90, 950, color=C["ocean"], width=8, head=24)
    fig.text(106, 959, "eau à travers le voile", size=25)
    return fig


def temperatures_milieux():
    """Températures d'été et d'hiver, et pluie, milieu par milieu."""
    temperatures = {row[0]: row[1:5] for row in P("ecosysteme.temperatures")}
    rain = {row[0]: row[1] for row in P("ecosysteme.pluie")}
    step, top = 46, 116
    fig = Figure(W, top + step * len(temperatures) + 62, "Températures et pluie proposées pour chaque milieu naturel")
    x0, x1, low, high = 430, 1260, -30, 40
    px = lambda t: x0 + (t - low) / (high - low) * (x1 - x0)
    base = top + step * len(temperatures)
    summer, winter = "#E0702F", "#3F7FB8"
    for t in range(low, high + 1, 10):
        fig.line(px(t), top - 8, px(t), base, stroke=INK if t == 0 else RULE, width=2.5 if t == 0 else 1.5)
        fig.text(px(t), base + 34, f"{number(t)} °C", size=22, anchor="middle", color=GREY)
    fig.text(x0, 34, "Température, de la nuit au jour", size=26, bold=True)
    fig.rect(x0, 56, 56, 15, fill=summer, radius=7)
    fig.text(x0 + 70, 72, "été", size=23)
    fig.rect(x0 + 150, 56, 56, 15, fill=winter, radius=7)
    fig.text(x0 + 220, 72, "hiver", size=23)
    rx = 1330
    fig.text(rx, 34, "Pluie par an", size=26, bold=True)
    per = 270 / max(rain.values())
    for i, (name, (day, night, cold_day, cold_night)) in enumerate(temperatures.items()):
        y = top + i * step
        label, color = BIOMES[name]
        if i % 2 == 0:
            fig.rect(0, y, W, step, fill=C["fond"], opacity=.7)
        fig.poly(hexagon(18, y + step / 2, 14), fill=color, stroke="#8895A1" if name == "glace" else None, width=1.5)
        fig.text(44, y + 31, label, size=23)
        for a, b, tint, dy in ((night, day, summer, 8), (cold_night, cold_day, winter, 25)):
            fig.rect(px(a), y + dy, px(b) - px(a), 13, fill=tint, radius=6)
        fig.rect(rx, y + 13, rain[name] * per, 20, fill=C["ocean"], radius=3)
        fig.text(rx + rain[name] * per + 10, y + 31, f"{number(rain[name])} mm", size=22)
    return fig


# ---------------------------------------------------------------- document 17


def montee_moyeu():
    """Monter au Moyeu par la paroi, en redescendre par les airs."""
    fig = Figure(W, 850, "Le téléphérique suit la paroi jusqu'au col ; le planeur redescend dans l'air")
    k, cx, axis = .15, W / 2, 40
    at = half_section(fig, cx, axis, k)
    fig.poly(sun_shape(at), fill=C["soleil"])
    size = P("moyeu.longueur") / 2
    inner, outer = P("moyeu.rayon_interieur"), P("moyeu.rayon_exterieur")
    fig.rect(*at(-size, inner), 2 * size * k, (outer - inner) * k, fill=C["moyeu"])
    fig.text(cx, at(0, 385)[1], "Moyeu", size=23, anchor="middle", color="#fff", bold=True)
    fig.text(cx, at(0, 870)[1], "fuseau", size=23, anchor="middle")
    radius = P("corps.rayon")
    # câble posé le long de la paroi, décalé vers l'air pour rester visible
    points = inner_side([(r, d) for r, d in smooth_profile(4)], at, -1)
    cable = []
    for i in range(1, len(points) - 1):
        (xa, ya), (xb, yb) = points[i - 1], points[i + 1]
        length = math.hypot(xb - xa, yb - ya) or 1
        cable.append((points[i][0] - (yb - ya) / length * 20, points[i][1] + (xb - xa) / length * 20))
    cable = [(x, y) for x, y in cable if y < at(0, radius)[1] - 12]
    fig.poly(cable, closed=False, stroke=C["corolle"], width=5)
    for share in (.3, .62):
        x, y = cable[int(len(cable) * share)]
        fig.rect(x - 4, y - 2, 34, 20, fill=C["corolle"], radius=6)
    straight = number(P("transports_internes.longueur_moyeu"))
    fig.line(*at(-sol.HALF_LENGTH, radius), *at(-P("corps.longueur_col") / 2, P("corps.rayon_col")), stroke=GREY, width=3, dash="12 8")
    fig.text(20, 300, f"en ligne droite :\nenviron {straight} m", size=24, color=GREY)
    fig.line(300, 318, *at(-3330, 2580), stroke=GREY, width=1.8)
    x, y = cable[int(len(cable) * .45)]
    fig.callout(x, y, x + 120, y + 60, "téléphérique", size=25, bold=True, color=C["corolle"])
    # hauteur du Moyeu au-dessus du sol, cotée hors du corps
    edge = at(sol.HALF_LENGTH, 0)[0] + 50
    fig.line(at(size, 0)[0] + 10, at(0, outer)[1], edge + 12, at(0, outer)[1], stroke=GREY, width=2, dash="4 7")
    fig.dim(edge, at(0, outer)[1], edge, at(0, radius)[1], f"{number(P('corps.hauteur_moyeu'))} m", size=25, side="left")
    # retour en planeur : trajet indicatif
    p0, p1, p2, p3 = at(1750, 620), at(2050, 2500), at(900, 3900), at(2900, 4870)
    glide = [tuple((1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i / 40 for i in range(41))]
    fig.curve_arrow(glide, color=C["mat"], width=5, head=22, dash="14 9")
    gx, gy = glide[18]
    fig.poly([(gx - 46, gy - 12), (gx + 46, gy - 12), (gx + 6, gy + 2), (gx, gy + 12), (gx - 6, gy + 2)], fill=C["mat"])
    fig.text(gx - 30, gy + 62, "planeur", size=25, anchor="end", bold=True, color=C["mat"])
    fig.text(p3[0] + 16, p3[1] - 30, "point d'arrivée\nnon fixé", size=23, color=GREY)
    fig.text(cx, at(0, radius)[1] + 44, "sol", size=25, anchor="middle")
    for x, label, anchor in ((-sol.HALF_LENGTH, "paroi sud", "start"), (sol.HALF_LENGTH, "paroi nord", "end")):
        fig.text(at(x, 0)[0], at(0, radius)[1] + 44, label, size=24, anchor=anchor, color=GREY)
    return fig


def reseau_cabines():
    """Les trois lignes est-ouest du réseau de cabines, sur la carte éclaircie."""
    fig = Figure(W, 690, "Le réseau de cabines : une ligne le long du fleuve, une le long de chaque paroi")
    per_m, top = W / sol.AROUND, 20
    fx = lambda lon: ((lon + 60) % 360) / 360 * W
    fy = lambda dist: top + (sol.HALF_LENGTH - dist) * per_m
    bottom = fy(-sol.HALF_LENGTH)

    def shape(lon, dist, offsets, **style):
        x, y = fx(lon), fy(dist)
        reach = max(abs(a) for a, _ in offsets) * per_m
        for turn in (-W, 0, W):
            if -reach < x + turn < W + reach:
                fig.poly([(x + turn + a * per_m, y - b * per_m) for a, b in offsets], **style)

    fig.clip("reseau", [(0, top), (W, top), (W, bottom), (0, bottom)])
    fig.group(clip_path="url(#reseau)")
    fig.rect(0, top, W, bottom - top, fill=blend(OCEAN, .3))
    for y in (top, bottom - sol.BORDER * per_m):
        fig.rect(0, y, W, sol.BORDER * per_m, fill=blend("#8FA865", .5))
    for c in sol.cells():
        if c.nature not in ("ocean", "relief"):
            shape(c.lon, c.dist, sol.tile(c.scale), fill=blend(cell_color(c.nature, c.biome), .38 if c.nature != "eau_douce" else .8), stroke="#fff", width=.9)
    for lon, side, _ in sol.flanks():
        for strip in sol.flank_strips(side):
            shape(lon, 0, strip, fill="#D3D9C4")
    for lon in P("relief.longitudes"):
        fig.line(fx(lon), fy(sol.CREST_HALF), fx(lon), fy(-sol.CREST_HALF), stroke=VEGETATION, width=4)
    red = C["corolle"]
    # lignes des parois : pleines entre les reliefs, en tirets à leur passage
    foot = sol.RELIEF_TIP / sol.DEGREE
    for dist in (sol.HALF_LENGTH - sol.BORDER / 2, -sol.HALF_LENGTH + sol.BORDER / 2):
        for a in (0, 120, 240):
            for low, high, dash in ((a + foot, a + 120 - foot, None), (a - foot, a + foot, "9 8")):
                for turn in (-360, 0):
                    left, right = (low + 60 + turn) / 360 * W, (high + 60 + turn) / 360 * W
                    if right > 0 and left < W:
                        fig.line(left, fy(dist), right, fy(dist), stroke=red, width=6, dash=dash, cap="butt")
    # le fleuve et ses deux rives
    for nature, course in sol.river():
        if nature == "lac":                           # un lac d'un hexagone : les deux rives en font le tour
            (west, dist), (east, _) = course
            shape(west + sol.wrap(east - west) / 2, dist, sol.tile(), fill=blend(FRESH_WATER, .8), stroke=red, width=5)
            continue
        points = [(fx(lon), fy(dist)) for lon, dist in course]
        dash = "9 8" if nature == "voute" else None
        if nature == "voute":
            fig.poly(points, closed=False, stroke=red, width=14, dash=dash, cap="butt")
        else:
            fig.poly(points, closed=False, stroke=red, width=14)
        fig.poly(points, closed=False, stroke="#3E9BE6", width=5)
    city = next(c for c in sol.cells() if c.nature == "ville")
    shape(city.lon, city.dist, sol.tile(city.scale), fill="#fff", stroke=INK, width=3)
    fig.end()
    fig.rect(0, top, W, bottom - top, stroke=INK, width=3)
    fig.text(fx(city.lon), fy(city.dist) - 36, P("ville.nom"), size=23, anchor="middle", halo="#fff")
    for dist, label, dy in ((sol.HALF_LENGTH, "ligne de la paroi nord", 62), (-sol.HALF_LENGTH, "ligne de la paroi sud", -42)):
        fig.text(fx(60), fy(dist) + dy, label, size=25, anchor="middle", halo="#fff")
    fig.text(fx(74), fy(150), "ligne principale, sur les deux rives de l'Euphrate", size=25, anchor="middle", halo="#fff")
    for lon in P("relief.longitudes"):
        fig.text(fx(lon), bottom + 34, "relief", size=23, anchor="middle", color=GREY)
    y = bottom + 84
    fig.line(0, y, 70, y, stroke=red, width=6)
    fig.text(86, y + 8, "câbles", size=24)
    fig.line(220, y, 290, y, stroke=red, width=6, dash="9 8", cap="butt")
    fig.text(306, y + 8, "passage d'un relief : solution inconnue", size=24)
    fig.text(W, y + 8, "nord en haut", size=23, anchor="end", color=GREY)
    return fig


FIGURES = {f.__name__: f for f in (niveaux_bord, pente_ocean, relief_formes, pavage, parcours_euphrate, element_lumineux, penombre, profil_lumiere,
                                   fuseau_ciel, voile, tente, ciel, circulation_air, temperatures_milieux, montee_moyeu, reseau_cabines)}
