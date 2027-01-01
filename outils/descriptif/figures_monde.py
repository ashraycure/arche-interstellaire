"""Figures du monde intérieur : climats, jour et nuit, carte du sol, plates-formes, vie à bord."""
import math

import sol
from commun import BIOMES, COLORS as C, FRESH_WATER, OCEAN, P, cell_color
from svg import GREY, INK, RULE, Figure, arc, hexagon, person, tree

W = 1740


def blend(color, share):
    """Couleur mêlée de blanc ; share : 1 pour la couleur pure."""
    return "#" + "".join(f"{round(255 + (int(color[i:i + 2], 16) - 255) * share):02X}" for i in (1, 3, 5))


def climats():
    """Coupe en travers, vue de l'arrière : trois voiles, trois climats."""
    fig = Figure(1080, 960, "Coupe du corps en travers : trois climats séparés par trois voiles")
    cx, cy, r = 540, 505, 385
    k = r / 5000
    screen = lambda lon: 90 + lon                     # 0° en haut, l'est vers la gauche
    at = lambda lon, rr: (cx + rr * math.cos(math.radians(screen(lon))), cy - rr * math.sin(math.radians(screen(lon))))

    def veil(lon):
        points = []
        for i in range(41):
            part = i / 40
            rr = (5000 - 600 - part * (4400 - 670)) * k
            points.append(at(lon - 84 * part ** 1.7, rr))
        return points

    veils = {lon: veil(lon) for lon in (0, 120, 240)}
    sectors = [(0, 120, "#CFE8D3"), (120, 240, "#DDEBF3"), (240, 360, "#F8E6C4")]
    for a, b, color in sectors:
        inner = arc(cx, cy, 670 * k, screen(b - 84), screen(a - 84), 30)
        ground = [at(a + (b - a) * i / 60, 4925 * k) for i in range(61)]
        fig.poly(ground + [at(b, 4400 * k)] + veils[b % 360][1:] + inner[1:-1] + veils[a][::-1], fill=color)
    fig.circle(cx, cy, r + 5, stroke=C["corps"], width=11)
    fig.circle(cx, cy, r - 5, stroke=C["ocean"], width=6)
    for a, b, biome in sol.column_biomes():
        fig.poly(arc(cx, cy, r - 12, screen(a), screen(b), 20), closed=False, stroke=BIOMES[biome][1], width=10, cap="butt")
    for lon in (0, 120, 240):
        half = P("relief.largeur_section") / 2 / sol.DEGREE
        fig.poly([at(lon - half, 4920 * k), at(lon, 4320 * k), at(lon + half, 4920 * k)], fill="#7B8B5A", stroke="#fff", width=1.5)
        fig.poly(veils[lon], closed=False, stroke="#fff", width=10)
        fig.poly(veils[lon], closed=False, stroke="#4F8FC6", width=5)
    # tente froide
    west, east = P("tente_froide.longitudes")
    middle, top = (west + east) / 2, P("ocean.rayon_surface") - P("tente_froide.hauteur")
    a, ridge, b = at(west, 4900 * k), at(middle, top * k), at(east, 4900 * k)
    fig.poly([a, ridge, b], closed=False, stroke="#4F8FC6", width=5)
    # nuage et pluie
    for lon, rr, size in ((14, 2700, 34), (22, 3000, 42), (30, 2800, 36), (37, 2600, 26)):
        fig.circle(*at(lon, rr * k), size, fill="#fff")
    for lon in (14, 19, 24, 29, 34):
        fig.line(*at(lon, 3450 * k), *at(lon + .5, 3850 * k), stroke=C["ocean"], width=4)
    fig.circle(cx, cy, 668 * k, fill=C["soleil"])
    fig.circle(cx, cy, 540 * k, fill="#fff")
    fig.circle(cx, cy, 450 * k, fill=C["moyeu"])
    fig.circle(cx, cy, 250 * k, fill="#fff")
    fig.circle(cx, cy, 8, fill=C["mat"])
    # lumière et pluie, anneaux extérieurs
    light, shower = P("source_lumineuse.profil_eclairement"), P("compartiment_climatique.profil_precipitations")

    def level(table, lon):
        for (l0, v0), (l1, v1) in zip(table, table[1:]):
            if l0 <= lon <= l1:
                return v0 + (v1 - v0) * (lon - l0) / (l1 - l0)
        return 0

    for lon in range(0, 360, 3):
        value = level(light, lon + 1.5)
        fig.poly(arc(cx, cy, r + 30, screen(lon), screen(lon + 3.2), 3), closed=False, stroke=blend(C["soleil"], value), width=20, cap="butt")
        rain = level(shower, lon + 1.5)
        if rain > .02:
            fig.poly(arc(cx, cy, r + 54, screen(lon), screen(lon + 3.2), 3), closed=False, stroke=blend(C["ocean"], rain), width=20, cap="butt")
    for radius in (19, 43, 65):
        fig.circle(cx, cy, r + radius, stroke=RULE, width=1.5)
    for lon, label, dx, dy, anchor in ((0, "0°", 0, -12, "middle"), (120, "120° est", -12, 30, "end"), (240, "120° ouest", 12, 30, "start")):
        x, y = at(lon, r + 72)
        fig.text(x + dx, y + dy, label, size=24, anchor=anchor, color=GREY)
    fig.text(*at(74, 3250 * k), "Chaud\net humide", size=30, bold=True, anchor="middle")
    fig.text(at(180, 2850 * k)[0], at(180, 2500 * k)[1], "Tempéré et froid", size=30, bold=True, anchor="middle")
    fig.text(at(285, 2650 * k)[0], at(285, 2400 * k)[1], "Chaud\net sec", size=30, bold=True, anchor="middle")
    fig.callout(*at((west + middle) / 2, (top + 4900) / 2 * k), 395, 742, "tente froide", size=24, anchor="middle", gap=0)
    fig.callout(*veils[240][14], at(250, 3900 * k)[0] - 30, at(250, 3900 * k)[1] + 42, "voile", size=24, anchor="middle", gap=0)
    return fig


def jour_nuit():
    fig = Figure(620, 560, "La même puissance éclaire le sol le jour et les parois la nuit")
    for i, (title, note) in enumerate((("Jour", "125 GW vers le sol"), ("Nuit", "125 GW dans les parois"))):
        cx, cy, r = 160 + i * 300, 190, 128
        day = i == 0
        fig.circle(cx, cy, r, fill="#DCEBF7" if day else "#17212B")
        fig.circle(cx, cy, r, stroke=C["corps"] if day else "#9FCB5A", width=16)
        if not day:
            fig.circle(cx, cy, r, stroke="#E7F3A8", width=5, dash="4 9")
        fig.circle(cx, cy, 24, fill=C["soleil"] if day else "#3D4751")
        if day:
            for a in range(0, 360, 30):
                c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
                fig.arrow(cx + 34 * c, cy + 34 * s, cx + 110 * c, cy + 110 * s, color="#D99A00", width=4, head=14)
        fig.text(cx, 372, title, size=28, bold=True, anchor="middle")
        fig.text(cx, 404, note, size=23, anchor="middle", color=GREY)
    x0, full, y = 20, 580, 450
    for a, b, color in ((0, 6, "#17212B"), (6, 18, C["soleil"]), (18, 24, "#17212B")):
        fig.rect(x0 + a / 24 * full, y, (b - a) / 24 * full - 3, 34, fill=color, radius=4)
    for hour in (0, 6, 12, 18, 24):
        fig.text(x0 + hour / 24 * full, y + 64, f"{hour} h", size=22, anchor="middle" if 0 < hour < 24 else "start" if hour == 0 else "end", color=GREY)
    return fig


def carte():
    """Carte déroulée du sol : la carte du projet, ses reliefs et le tracé du fleuve."""
    height = 760
    fig = Figure(W, height, "Carte du sol de l'arche, déroulée")
    per_m = W / sol.AROUND
    top = 58
    fx = lambda lon: ((lon + 60) % 360) / 360 * W
    fy = lambda dist: top + (sol.HALF_LENGTH - dist) * per_m
    bottom, border = fy(-sol.HALF_LENGTH), sol.BORDER * per_m

    def shape(lon, dist, offsets, **style):
        """Contour donné en mètres autour d'un point, répété de part et d'autre du raccord de la carte."""
        x, y = fx(lon), fy(dist)
        reach = max(abs(east) for east, _ in offsets) * per_m
        for turn in (-W, 0, W):
            if -reach < x + turn < W + reach:
                fig.poly([(x + turn + east * per_m, y - north * per_m) for east, north in offsets], **style)

    fig.clip("sol", [(0, top), (W, top), (W, bottom), (0, bottom)])
    fig.rect(0, top, W, bottom - top, fill=OCEAN)
    fig.group(clip_path="url(#sol)")
    fig.rect(0, top, W, border, fill="#8FA865")
    fig.rect(0, bottom - border, W, border, fill="#8FA865")
    grounds = [cell for cell in sol.cells() if cell.nature not in ("ocean", "relief")]
    for cell in grounds:
        shape(cell.lon, cell.dist, sol.tile(cell.scale), fill=cell_color(cell.nature, cell.biome), stroke="#fff", width=.9)
    # reliefs : deux flancs en gradins, une crête droite, deux bouts en biseau
    for lon, side, biome in sol.flanks():
        for i, strip in enumerate(sol.flank_strips(side)):
            shape(lon, 0, strip, fill=blend(BIOMES[biome][1], 1 if i % 2 else .84))
    for lon in P("relief.longitudes"):
        for sign in (1, -1):
            end = [(0, sign * sol.CREST_HALF), (-sol.RELIEF_TIP, sign * sol.HALF_LENGTH), (sol.RELIEF_TIP, sign * sol.HALF_LENGTH)]
            shape(lon, 0, end, fill="#EDEFEA", stroke=INK, width=2)
        x = fx(lon)
        fig.line(x, fy(sol.CREST_HALF), x, fy(-sol.CREST_HALF), stroke="#fff", width=8)
        fig.line(x, fy(sol.CREST_HALF), x, fy(-sol.CREST_HALF), stroke=INK, width=3.5)
    # fleuve : plein le long des cases, en tirets sous les reliefs ; dans un lac, l'eau se voit déjà
    for nature, course in sol.river():
        points = [(fx(lon), fy(dist)) for lon, dist in course]
        if nature == "lit":
            fig.poly(points, closed=False, stroke="#fff", width=7)
            fig.poly(points, closed=False, stroke="#3E9BE6", width=4.5)
        elif nature == "voute":
            fig.poly(points, closed=False, stroke="#fff", width=7, cap="butt")
            fig.poly(points, closed=False, stroke="#3E9BE6", width=4.5, dash="9 6", cap="butt")
    # tente froide
    west, east = P("tente_froide.longitudes")
    middle, ridge = (west + east) / 2, P("tente_froide.faitage") / 2
    x1, x2, xm = fx(west), fx(east), fx(middle)
    fig.rect(x1, top, x2 - x1, bottom - top, fill="#DDF0F8", opacity=.28)
    fig.rect(x1, top + 1, x2 - x1, bottom - top - 2, stroke="#fff", width=3, dash="10 7")
    fig.line(xm, fy(ridge), xm, fy(-ridge), stroke="#fff", width=3, dash="10 7")
    for x in (x1, x2):
        fig.line(x, top, xm, fy(ridge), stroke="#fff", width=2.5, dash="10 7")
        fig.line(x, bottom, xm, fy(-ridge), stroke="#fff", width=2.5, dash="10 7")
    city = next(cell for cell in grounds if cell.nature == "ville")
    shape(city.lon, city.dist, sol.tile(city.scale), fill="#fff", stroke=C["corolle"], width=5)
    fig.circle(fx(city.lon), fy(city.dist), 9, fill=C["corolle"])
    fig.end()
    fig.rect(0, top, W, bottom - top, stroke=INK, width=3)
    for lon in range(-60, 301, 30):
        x = (lon + 60) / 360 * W
        shown = lon if lon <= 180 else lon - 360
        label = "0°" if shown == 0 else "180°" if abs(shown) == 180 else f"{abs(shown)}° {'E' if shown > 0 else 'O'}"
        fig.line(x, bottom, x, bottom + 10, stroke=INK, width=2)
        fig.text(min(max(x, 33), W - 33), bottom + 36, label, size=21, anchor="middle", color=GREY)
    for a, b, label in ((0, 120, "Chaud et humide"), (120, 240, "Tempéré et froid")):
        fig.text((fx(a) + fx(b)) / 2, 36, label, size=27, bold=True, anchor="middle")
    fig.text(fx(-32), 36, "Chaud et sec", size=27, bold=True, anchor="middle")
    fig.text(fx(-91), 36, "Chaud et sec", size=27, bold=True, anchor="middle")
    spring, outlet = (sol.cell(P(f"reseau_fluvial.{name}")[index]) for name, index in (("lac_emissaire_cases", 9), ("lac_exutoire", 0)))
    bend = sol.river()[0][1][8]
    marks = [(1, spring.lon, spring.dist), (2, *bend), (3, city.lon, city.dist), (4, outlet.lon, outlet.dist), (5, middle, ridge)]
    for number, lon, dist in marks + [(6, lon, 0) for lon in P("relief.longitudes")]:
        fig.badge(fx(lon), fy(dist) - (42 if number == 3 else 0), number, r=18)
    fig.text(0, bottom + 78, "nord en haut, côté proue", size=22, color=GREY)
    fig.dim(W - 10000 * per_m, bottom + 72, W, bottom + 72, "10 km", size=22)
    fig.height = bottom + 92
    return fig


def legende_biomes():
    """Pastilles de la carte."""
    items = [(label, color) for label, color in BIOMES.values()] + [("Lac et fleuve", FRESH_WATER), ("Océan", OCEAN), ("Îlot mobile", "#9AA3AB")]
    fig = Figure(W, 128, "Légende de la carte")
    for i, (label, color) in enumerate(items):
        x, y = (0, 335, 690, 965, 1195, 1445)[i % 6], (i // 6) * 42
        fig.poly(hexagon(x + 14, y + 16, 14), fill=color, stroke="#8895A1" if color == "#EEF6FA" else None, width=1.5)
        fig.text(x + 38, y + 24, label, size=22)
    return fig


def plateforme():
    """Jonction de deux plates-formes, à l'échelle."""
    fig = Figure(W, 632, "Coupe de deux plates-formes flottantes séparées par le fleuve")
    k = 10.4
    cx, sea = 760, 285
    y = lambda h: sea - h * k
    fig.rect(0, sea, W, 25 * k, fill=C["ocean_clair"])
    fig.rect(0, y(-25), W, 84, fill=C["corps"])
    for i in range(-1, 39):
        for row in range(2):
            fig.circle(i * 46.8 + (23.4 if row else 0), y(-25) + 24 + row * 40.6, 22, fill=C["corps_clair"])
            fig.circle(i * 46.8 + (23.4 if row else 0), y(-25) + 24 + row * 40.6, 7.5, fill="#BBE0E3")
    fig.rect(0, y(-25) + 84, W, 6, fill="#fff")
    for side in (-1, 1):
        sx = lambda m: cx + side * m * k
        # air comprimé sous la dalle
        edge = 15.4
        end = cx / k if side < 0 else (W - cx) / k
        fig.poly([(sx(edge), y(-1.8)), (sx(end), y(-1.8)), (sx(end), y(-20)), (sx(edge), y(-20))], fill="#F1F6FA")
        for i in range(8):
            a = edge + 4 + i * 10.5
            if a + 10 < end:
                fig.poly([(sx(a), y(-2)), (sx(a + 5.2), y(-9.5)), (sx(a + 10.4), y(-2))], closed=False, stroke="#3D4751", width=5)
                fig.line(sx(a + 5.2), y(-9.5), sx(min(a + 15.7, end)), y(-9.5), stroke="#3D4751", width=5)
        # dalle, filtre, terre
        fig.poly([(sx(edge), y(-1.8)), (sx(end), y(-1.8)), (sx(end), y(-.8)), (sx(edge), y(-.8))], fill="#3D4751")
        fig.poly([(sx(edge), y(-.8)), (sx(end), y(-.8)), (sx(end), y(.2)), (sx(edge), y(.2))], fill="#C9B79C")
        fig.poly([(sx(edge + 4), y(.2)), (sx(end), y(.2)), (sx(end), y(3.2)), (sx(edge + 6), y(3.2)), (sx(edge - 1), y(5.2)), (sx(edge - 7), y(4.6)), (sx(edge - 3), y(2))], fill=C["terre"])
        fig.poly([(sx(end), y(3.2)), (sx(edge + 6), y(3.2)), (sx(edge - 1), y(5.2)), (sx(edge - 7), y(4.6))], closed=False, stroke=C["vegetal"], width=9)
        # boudin gonflé
        bulb = [(1.6, -4), (2.4, -1), (9, 3.4), (12.4, 3.6), (14.6, 1.6), (15.4, -2), (15.4, -17.4), (14, -20), (11.6, -19.4), (3.2, -7.4)]
        path = []
        for i in range(len(bulb)):
            p0, p1, p2, p3 = (bulb[(i + d) % len(bulb)] for d in (-1, 0, 1, 2))
            for s in range(6):
                t = s / 6
                path.append(tuple(.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t ** 3) for a in (0, 1)))
        fig.poly([(sx(a), y(b)) for a, b in path], fill="#F7C873", stroke="#A8701A", width=5)
    # fleuve dans sa jupe
    fig.poly([(cx - 9 * k, y(3.3)), (cx - 4.8 * k, y(-1.3)), (cx + 4.8 * k, y(-1.3)), (cx + 9 * k, y(3.3))], fill="#fff")
    bed = [(-4.8, -1.3), (-3.2, -4.4), (-1.2, -7.4), (0, -7.9), (1.2, -7.4), (3.2, -4.4), (4.8, -1.3)]
    fig.poly([(cx + a * k, y(b)) for a, b in bed], fill=FRESH_WATER)
    fig.poly([(cx - 9 * k, y(3.3))] + [(cx + a * k, y(b)) for a, b in bed] + [(cx + 9 * k, y(3.3))], closed=False, stroke="#1E5E93", width=5)
    # vie en surface
    for m, h in ((-64, 12), (-56, 15), (-40, 10), (-31, 13), (34, 14), (43, 11), (62, 16), (70, 12), (84, 14)):
        tree(fig, cx + m * k, y(3.3), h * k)
    person(fig, cx - 14.4 * k, y(5.3), 1.8 * k)
    person(fig, cx + 27 * k, y(3.5), 1.8 * k)
    # cotes et légendes
    fig.dim(cx + 88 * k, y(0), cx + 88 * k, y(-25), "25 m", halo="#F1F6FA", side="left")
    fig.dim(cx - 69 * k, y(-20), cx - 69 * k, y(-25), "5 m", size=22, halo=C["ocean_clair"])
    fig.text(cx - 46 * k, y(-15.5), "air sous pression, 2 bars", size=25, anchor="middle")
    fig.text(cx + 50 * k, y(-15.5), "grande salle visitable sous la dalle", size=25, anchor="middle")
    fig.text(cx + 30 * k, y(-23.2), "océan salé", size=25, anchor="middle")
    fig.callout(cx, y(-3.4), cx, 40, "fleuve d'eau douce", size=25, anchor="middle", gap=0, halo="#fff")
    fig.callout(cx + 10 * k, y(-6), cx + 22.5 * k, y(-18.2), "boudin gonflé", size=24, halo="#F1F6FA")
    fig.text(cx - 52 * k, y(1.1), "3 m de terre", size=23, color="#fff", anchor="middle")
    fig.text(cx + 55 * k, y(1.1), "terre", size=23, color="#fff", anchor="middle")
    fig.callout(cx - 13 * k, y(4.6), cx - 24 * k, 62, "digue", size=24, anchor="end")
    fig.text(W - 20, y(-25) + 54, "paroi de bois", size=25, anchor="end", halo=C["corps"], color="#fff")
    return fig


def vue_hexagones():
    """Plates-formes aux cotes de l'auteur ; la carte du projet les élargit un peu (voir la note de la page)."""
    fig = Figure(560, 400, "Les plates-formes vues du dessus")
    half = 104
    colors = ["#4B8F4E", "#8CC063", "#4B8F4E", "#8CC063", "#E9D566"]
    fig.rect(0, 0, 560, 400, fill=OCEAN, radius=10)
    centres = [(125, 110), (281, 200), (125, 290), (437, 110)]
    for (x, y), color in zip(centres, colors):
        fig.poly(hexagon(x, y, half - 3), fill=color, stroke=FRESH_WATER, width=6)
    fig.arrow(437, 226, 437, 300, color="#fff", width=6, head=22)
    fig.text(437, 340, "elle se déplace", size=23, anchor="middle", color="#fff")
    fig.dim(125 - half, 290, 125 + half, 290, f"{P('plateforme.largeur')} m", size=24, color="#fff", offset=-12, halo=None)
    fig.text(281, 208, f"{P('plateforme.surface')} ha", size=26, anchor="middle", bold=True)
    return fig


def deplacements():
    """Se déplacer au sol, à l'échelle."""
    fig = Figure(W, 490, "Cabines à 25 m du sol, passerelles à 15 m, maison basse et sentier")
    k = 11
    ground = 440
    sky = fig.gradient("cielsol", [(0, "#CFE4F4", 1), (1, "#F4F9FC", 1)])
    fig.rect(0, 0, W, ground, fill=sky)
    fig.rect(0, ground, W, 50, fill=C["vegetal"])
    fig.rect(0, ground + 16, W, 34, fill=C["terre"])
    y = lambda h: ground - h * k
    for m, h in ((4, 13), (14, 9), (61, 8), (68, 10), (133, 11), (143, 14), (151, 9)):
        tree(fig, m * k, ground + 2, h * k)
    # pylône
    px = 79 * k
    fig.line(px, ground, px, y(38.5), stroke="#3D4751", width=12)
    fig.line(px - 52, y(30), px + 52, y(30), stroke="#3D4751", width=8)
    fig.line(px - 52, y(30), px, y(35), stroke="#3D4751", width=4)
    fig.line(px + 52, y(30), px, y(35), stroke="#3D4751", width=4)
    for dy in (0, .7, 1.4):
        fig.path(f"M0,{y(28.2 - dy) + 10} Q{px / 2},{y(27 - dy) + 14} {px},{y(29.6 - dy)} Q{(px + W) / 2},{y(27 - dy) + 14} {W},{y(28.2 - dy) + 10}", stroke=INK, width=2)
    for x, people in ((430, 2), (1300, 3)):
        fig.line(x, y(27.3), x, y(25.2), stroke=INK, width=5)
        fig.rect(x - 52, y(25.2), 104, 34, fill=C["corolle"], radius=12)
        fig.rect(x - 42, y(25.2) + 7, 84, 15, fill="#DCEBF7", radius=5)
    # passerelle
    fig.path(f"M{W},{y(17.5)} Q{1420},{y(14.5)} 1040,{y(15.4)}", stroke="#8A6242", width=9)
    fig.path(f"M{W},{y(20)} Q{1420},{y(16)} 1040,{y(18)}", stroke=INK, width=2.5)
    for i in range(24):
        t = i / 23
        x = (1 - t) ** 2 * W + 2 * t * (1 - t) * 1420 + t * t * 1040
        a = (1 - t) ** 2 * 17.5 + 2 * t * (1 - t) * 14.5 + t * t * 15.4
        b = (1 - t) ** 2 * 20 + 2 * t * (1 - t) * 16 + t * t * 18
        fig.line(x, y(a), x, y(b), stroke=INK, width=1.5)
    fig.line(1040, ground, 1040, y(19), stroke="#8A6242", width=9)
    for x, h in ((1180, 15.1), (1235, 15.05), (1560, 15.75)):
        person(fig, x, y(h), 1.8 * k)
    # maison
    hx = 255
    fig.rect(hx, y(3), 150, 3 * k, fill=C["corps_clair"])
    fig.poly([(hx - 14, y(3)), (hx + 75, y(5.6)), (hx + 164, y(3))], fill="#8A4B33")
    fig.rect(hx + 60, y(2.1), 22, 2.1 * k, fill="#5F4130")
    for x in (hx + 18, hx + 102):
        fig.rect(x, y(2.2), 28, 12, fill="#DCEBF7")
    person(fig, hx + 190, ground, 1.8 * k)
    person(fig, hx + 212, ground, 1.3 * k)
    # lions
    for x in (1290, 1345):
        fig.ellipse(x, ground - 11, 13, 5.5, fill="#C99A3B")
        for dx in (-10, -6, 6, 10):
            fig.line(x + dx, ground - 9, x + dx, ground, stroke="#C99A3B", width=3, cap="butt")
        fig.circle(x + 14, ground - 15, 7.5, fill="#8A5A22")
        fig.circle(x + 17, ground - 14, 4, fill="#DDB25A")
    fig.dim(545, ground, 545, y(25), "cabines : 25 m, 100 km/h", size=24)
    fig.dim(1120, ground, 1120, y(15.2), "passerelles : 15 m", size=24)
    fig.text(hx + 75, ground + 42, "maison avec jardin", size=23, anchor="middle", color="#fff")
    fig.text(1330, ground + 42, "savane : on passe au-dessus des lions", size=23, anchor="middle", color="#fff")
    fig.text(px + 20, y(36.4), f"pylône tous les {P('transports_internes.portee_cables')} m", size=23)
    return fig


def kaluga():
    """La ville flottante ; hauteurs multipliées par six."""
    fig = Figure(W, 330, "Coupe de Kaluga, la ville flottante : une ville sous la surface")
    kx, kz = 1560 / P("plateforme.largeur"), 10
    x0, sea = 90, 86
    fig.rect(0, sea, W, 25 * kz, fill=C["ocean_clair"])
    fig.rect(x0, sea - 42, 1560, 42, fill="#E9EEF2", stroke="#5B6773", width=3)
    for i in range(38):
        fig.rect(x0 + 16 + i * 40.6, sea - 32, 24, 20, fill="#F8DE94")
    fig.poly([(x0, sea), (x0 + 1560, sea), (x0 + 1530, sea + 20 * kz), (x0 + 30, sea + 20 * kz)], fill="#F4F7F9", stroke="#5B6773", width=4)
    for level in range(6):
        y = sea + level * 20 * kz / 6
        inset = level * 5
        for i in range(38):
            x = x0 + 14 + inset + i * ((1560 - 2 * inset - 24) / 38)
            if 575 < x - x0 < 975:
                continue
            fig.rect(x, y + 7, 30, 20, fill="#F8DE94" if (i * 7 + level * 5) % 4 else "#DCE4EA")
        fig.line(x0 + inset, y, x0 + 1560 - inset, y, stroke="#5B6773", width=2)
    cx = x0 + 780
    hall = 125 * kx
    fig.poly([(cx - hall, sea - 42), (cx + hall, sea - 42), (cx + hall * .4, sea + 20 * kz - 6), (cx - hall * .4, sea + 20 * kz - 6)], fill="#fff", stroke="#5B6773", width=3)
    for i in range(9):
        t = i / 9
        w = hall * (1 - .6 * t)
        yy = sea - 20 + t * (20 * kz + 6)
        for s in (-1, 1):
            fig.line(cx + s * w, yy, cx + s * (w - 26), yy, stroke="#5B6773", width=5, cap="butt")
    fig.text(cx, sea + 60, "amphithéâtre", size=25, anchor="middle", bold=True)
    fig.text(cx, sea + 92, "toute la population\npeut s'y asseoir", size=22, anchor="middle", color=GREY)
    fig.dim(x0, 24, x0 + 1560, 24, f"{P('plateforme.largeur')} m", size=24, offset=8)
    fig.dim(40, sea, 40, sea + 20 * kz, "", size=22)
    fig.text(50, sea + 226, "20 m", size=23)
    fig.text(W - 16, sea + 232, "océan", size=25, anchor="end")
    return fig


def surfaces():
    """Surface de chaque milieu terrestre, aux couleurs de la carte."""
    names = ["foret_tropicale_humide", "mangrove", "savane_tropicale", "coniferes_tropicaux", "savane_inondee", "foret_tropicale_seche",
             "foret_temperee_feuillue", "toundra", "foret_temperee_coniferes", "taiga", "glace", "desert", "prairie_temperee", "mediterraneen"]
    areas = [(name, P(f"ecosysteme.biome_{name}")) for name in names]
    groups = [("chaud et humide", 6), ("tempéré et froid", 5), ("chaud et sec", 3)]
    fig = Figure(W, 132, "Surface de chaque milieu naturel, en kilomètres carrés")
    per = (W - 28) / sum(v for _, v in areas)
    x, index = 0, 0
    for g, (title, count) in enumerate(groups):
        start = x
        for biome, value in areas[index:index + count]:
            width = value * per
            dark = biome in ("foret_tropicale_humide", "mangrove", "taiga", "foret_temperee_coniferes", "coniferes_tropicaux", "foret_tropicale_seche")
            fig.rect(x, 42, width - 3, 52, fill=BIOMES[biome][1], radius=3, stroke="#8895A1" if biome == "glace" else None, width=1.5)
            if value > 1.5:
                fig.text(x + width / 2 - 1.5, 76, f"{value:g}".replace(".", ","), size=22, anchor="middle", color="#fff" if dark else INK, bold=True)
            x += width
        fig.text(start, 26, f"{title}, {sum(v for _, v in areas[index:index + count]):.0f} km²", size=23)
        index += count
        x += 14
    fig.text(0, 124, "Surface des milieux terrestres en km², reliefs non compris. Mêmes couleurs que la carte.", size=21, color=GREY)
    return fig


FIGURES = {f.__name__: f for f in (surfaces, climats, jour_nuit, carte, legende_biomes, plateforme, vue_hexagones, deplacements, kaluga)}
