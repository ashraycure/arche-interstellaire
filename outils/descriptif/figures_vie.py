"""Figures de la vie de l'arche : énergie, chantier, croissance, voyage, bascule, arrivée."""
import math

from commun import COLORS as C, P, mast_radius
from profil import Profile
from svg import GREY, INK, RULE, Figure, arc, hexagon

W = 1740
PHASES = {"A1": "#D9472B", "A2": "#EE8D63", "B": "#5B7FA8", "A3": "#9E2C17"}
TRIPS = {
    "Epsilon Eridani": dict(years=(0, 380, 670, 1090, 1720), speeds=(1380, 3000), jets=(867, 4800), flow=(27, .9), distance=(.65, 2.1, 4.2, 3.5), total=10.5),
    "Proxima": dict(years=(0, 176, 310, 646, 937), speeds=(938, 2040), jets=(590, 3264), flow=(57.5, 1.88), distance=(.20, .66, 2.29, 1.10), total=4.25),
}


def speed(trip, year):
    """Vitesse en km/s, par les lois de la fusée à jet constant (A1, A3) et l'accélération constante (A2)."""
    t0, t1, t2, t3, t4 = trip["years"]
    v1, v2 = trip["speeds"]
    if year <= t1:
        return v1 * math.log(1 / (1 - (1 - 81.4 / 400) * year / t1)) / math.log(400 / 81.4)
    if year <= t2:
        return v1 + (v2 - v1) * (year - t1) / (t2 - t1)
    if year <= t3:
        return v2
    share = (year - t3) / (t4 - t3)
    return v2 * (1 - math.log(1 / (1 - (1 - 20 / 37.4) * share)) / math.log(37.4 / 20))


def frise():
    """Toute la vie de l'arche, à l'échelle du temps."""
    fig = Figure(W, 330, "La vie de l'arche : chantier, voyage, arrivée")
    x0, per = 0, W / 2300
    at = lambda year: x0 + (year + 500) * per
    for row, (name, trip) in enumerate(TRIPS.items()):
        y = 78 + row * 118
        fig.text(at(0) + 6 if row else at(0) + 6, y - 14, f"vers {name}", size=24, bold=True)
        blocks = [(-500, 0, C["vegetal"], "chantier, 500 ans", "#fff")]
        names = ("accélération" if row == 0 else "", "", "vol libre", "freinage")
        for i, phase in enumerate(PHASES):
            a, b = trip["years"][i], trip["years"][i + 1]
            blocks.append((a, b, PHASES[phase], names[i], "#fff"))
        for a, b, color, label, ink in blocks:
            fig.rect(at(a), y, (b - a) * per - 3, 46, fill=color, radius=4)
            if label:
                fig.text(at(a) + 12, y + 31, label, size=23, color=ink)
        end = trip["years"][-1]
        fig.arrow(at(end) + 6, y + 23, at(end) + 62, y + 23, color=INK, width=4, head=18)
        fig.text(at(end) - 3, y + 76, f"arrivée, an {end}", size=23, anchor="end", color=GREY)
    fig.line(at(0) - 1.5, 46, at(0) - 1.5, 268, stroke=INK, width=3)
    fig.text(at(0), 300, "départ, an 0", size=24, anchor="middle", bold=True)
    fig.text(at(-250), 154, "habitée dès la 250e année", size=23, anchor="middle", color=GREY)
    fig.line(at(-250), 124, at(-250), 130, stroke=GREY, width=2)
    return fig


def flux_energie():
    """Du réacteur à l'espace : largeurs proportionnelles à la puissance."""
    fig = Figure(W, 506, "Flux d'énergie de l'arche, de la fusion au rayonnement dans l'espace")
    k = 1.55                       # unités par GW
    y0 = 76

    def band(x1, a1, b1, x2, a2, b2, color, opacity=.85):
        m = (x1 + x2) / 2
        fig.path(f"M{x1},{a1} C{m},{a1} {m},{a2} {x2},{a2} L{x2},{b2} C{m},{b2} {m},{b1} {x1},{b1} z", fill=color, opacity=opacity)

    def node(x, y, power, color, w=26):
        fig.rect(x, y, w, max(power * k, 4), fill=color, radius=3)

    node(250, y0, 200, C["corolle"])
    fig.text(234, y0 + 130, "12 centrales\nà fusion", size=26, anchor="end", bold=True)
    fig.text(234, y0 + 196, "200 GW", size=32, anchor="end")
    # électricité 133, pertes 67
    band(276, y0, y0 + 133 * k, 620, y0 - 30, y0 - 30 + 133 * k, "#F3C48D")
    band(276, y0 + 133 * k, y0 + 200 * k, 1380, y0 + 198 * k, y0 + 265 * k, "#EBB3A4")
    node(620, y0 - 30, 133, C["soleil"])
    fig.text(660, 34, "électricité, 133 GW", size=25, bold=True)
    band(646, y0 - 30, y0 - 30 + 125 * k, 990, y0 - 30, y0 - 30 + 125 * k, "#F8E3A6")
    band(646, y0 - 30 + 125 * k, y0 - 30 + 125.6 * k, 990, y0 + 109 * k, y0 + 109.6 * k, INK)
    band(646, y0 - 30 + 126 * k, y0 - 30 + 133 * k, 990, y0 + 120 * k, y0 + 127 * k, "#B9C3CC")
    node(990, y0 - 30, 125, C["soleil"])
    fig.text(700, y0 + 52, "lumière, 125 GW", size=28, bold=True)
    fig.text(700, y0 + 88, "jour : paysage et climats\nnuit : parois vivantes", size=23)
    band(1016, y0 - 30, y0 - 30 + 125 * k, 1380, y0 + 65 * k, y0 + 190 * k, "#DDE8CB")
    fig.text(1000, y0 + 110 * k + 8, "habitants et industrie, 0,5 GW", size=22)
    fig.text(1000, y0 + 124 * k + 8, "autres usages et arrondis, 7 GW", size=22)
    fig.text(620, y0 + 196 * k, "pertes des centrales, 67 GW", size=25, bold=True)
    node(1380, y0 + 65 * k, 200, INK)
    fig.text(1424, y0 + 134 * k, "chaleur", size=28, bold=True)
    fig.text(1424, y0 + 134 * k + 42, "200 GW", size=34)
    fig.text(1424, y0 + 134 * k + 78, "rayonnés vers l'espace,\nen permanence", size=23, color=GREY)
    return fig


def bilan_chaleur():
    fig = Figure(840, 320, "Chaleur que la coque peut évacuer à 15 °C, comparée au besoin")
    x0, full = 250, 500
    fx = lambda v: x0 + v / 220 * full
    for i, (label, value, color) in enumerate((("cylindre seul", 122, C["corps"]), ("cylindre et fonds", 194, C["corps"]))):
        y = 76 + i * 84
        fig.text(x0 - 18, y + 32, label, size=25, anchor="end")
        fig.rect(x0, y, fx(value) - x0, 46, fill=color, radius=5)
        fig.text(x0 + 16, y + 32, f"{value} GW", size=25, color="#fff", bold=True)
    fig.line(x0, 60, x0, 232, stroke=GREY, width=2)
    fig.line(fx(200), 52, fx(200), 240, stroke=GREY, width=3.5, dash="12 8")
    fig.text(fx(200), 36, "à évacuer : 200 GW", size=25, anchor="middle", bold=True)
    fig.text(0, 290, "Puissance rayonnée par une coque noire à 15 °C", size=23, color=GREY)
    return fig


def circuit_eau():
    """Moitié supérieure du corps : l'eau descend par un fond, longe le sol et remonte par l'autre."""
    fig = Figure(840, 420, "Le trajet de l'eau dans les parois")
    p = Profile(fig, 420, 372, 66)
    fig.clip("demi", [(0, 0), (840, 0), (840, 372), (0, 372)])
    fig.group(clip_path="url(#demi)")
    p.body(fill="#F3F6F8", sea=False, width=16)
    p.sun()
    p.hub()
    fig.end()
    deep, pale = C["ocean"], "#7FB8EA"
    fig.curve_arrow([p.at(x, r) for x, r in p.end(-1)[::-1][:-4]], color=deep, width=8, head=26)
    fig.arrow(*p.at(-4300, 4985), *p.at(4300, 4985), color=deep, width=8, head=28)
    fig.curve_arrow([p.at(x, r) for x, r in p.end(1)[4:]], color=pale, width=8, head=26)
    fig.text(*p.at(0, 3050), "l'eau part du Moyeu\nà 20 °C et y revient\nvers 4 °C", size=25, anchor="middle")
    fig.text(420, 410, "30 km de trajet, 1 cm par seconde, 38 jours", size=23, anchor="middle", color=GREY)
    return fig


def chantier():
    """Le chantier à l'échelle : l'astéroïde, la conduite, l'arche."""
    fig = Figure(W, 800, "Le chantier : l'arche en orbite à 35 km d'un astéroïde glacé")
    fig.rect(0, 0, W, 800, fill=C["nuit"], radius=0)
    k = 11.4                                        # unités par km
    cx, cy, r = -60, 430, 65 * 11.4
    bumps = []
    for a in range(0, 361, 3):
        t = math.radians(a)
        rr = r * (1 + .018 * math.sin(3 * t + 1) + .012 * math.sin(7 * t) + .006 * math.sin(17 * t + 2) - .024 * math.sin(3 * 0 + 1) * 0)
        bumps.append((cx + rr * math.cos(t), cy - rr * math.sin(t)))
    fig.clip("cadre", [(0, 0), (W, 0), (W, 800), (0, 800)])
    fig.group(clip_path="url(#cadre)")
    ground = fig.gradient("glacegrise", [(0, "#4C5A66", 1), (.75, "#8FA3B1", 1), (1, "#C4D3DC", 1)], 0, 0, 1, 0)
    fig.poly(bumps, fill=ground)
    for a, d, s in ((32, .74, 50), (-20, .6, 74), (8, .48, 40), (-44, .82, 42), (52, .9, 30), (-8, .84, 26)):
        x, y = cx + r * d * math.cos(math.radians(a)), cy - r * d * math.sin(math.radians(a))
        fig.ellipse(x, y, s * .8, s, fill="#5E6E7A", opacity=.55)
    surface = cx + r * (1 + .018 * math.sin(1) + .006 * math.sin(2))
    ax = cx + 100 * k                               # axe de l'arche, à 100 km du centre
    fig.end()
    # puits, centrale, tour
    fig.rect(surface - 78, cy - 5, 70, 10, fill=C["corolle"])
    fig.rect(surface - 8, cy - 26, 20, 18, fill=C["soleil"])
    fig.rect(surface - 8, cy + 8, 34, 12, fill="#fff")
    tip = cy - 10.2 * k
    path = []
    for i in range(31):
        t = i / 30
        path.append(((1 - t) ** 2 * (surface + 24) + 2 * t * (1 - t) * (surface + 210) + t * t * ax,
                     (1 - t) ** 2 * (cy + 14) + 2 * t * (1 - t) * (cy - 40) + t * t * tip))
    fig.poly(path, closed=False, stroke="#fff", width=4)
    # arche dressée, axe parallèle à celui de l'astéroïde
    def upright(points, **style):
        fig.poly([(ax + rr * k, cy - xx * k) for xx, rr in points], **style)
    upright([(-4, -4), (-4, 4), (4, 4), (4, -4)], fill="#3A3431", stroke="#8A6242", width=3)
    upright([(4.3, -4), (4.3, 4), (8.6, 4), (8.6, -4)], fill=C["glace"])
    fig.line(ax, tip, ax, cy + 5.4 * k, stroke="#9FB0DA", width=3)
    fig.curve_arrow([(ax + 62 * math.cos(math.radians(a)), cy + 78 + 15 * math.sin(math.radians(a))) for a in range(20, 171, 10)], color="#fff", width=3, head=14)
    # textes
    white, soft = "#fff", "#B8C6D1"
    fig.text(70, 250, "Astéroïde glacé", size=34, bold=True, color=INK)
    fig.text(70, 288, "130 km de diamètre,\nsur l'orbite de Jupiter", size=24, color=INK)
    fig.callout(surface - 50, cy + 4, 480, cy + 92, "puits : la vapeur fait fondre la glace", size=24, anchor="end")
    fig.callout(surface + 4, cy - 26, surface + 60, cy - 206, "centrale à fusion", size=24, color=white)
    fig.callout(surface + 16, cy + 20, surface + 60, cy + 118, "tour de distillation\net pompes", size=24, color=white)
    fig.text(surface + 96, cy - 150, "conduite :\n40 tonnes par seconde", size=24, color=white)
    fig.callout(ax + 46, cy - 6.5 * k, ax + 150, cy - 130, "glace du voyage, en haut", size=24, color=white)
    fig.callout(ax + 46, cy + 10, ax + 150, cy + 10, "le corps grandit\net tourne déjà", size=24, color=white)
    y = 715
    for x in (surface, ax):
        fig.line(x, cy + 160 if x == ax else cy + 30, x, y + 10, stroke="#5B6B78", width=1.5)
    fig.arrow(surface, y, ax, y, color=soft, width=2, head=12, both=True)
    fig.text((surface + ax) / 2, y - 14, "35 km", size=25, anchor="middle", color=white)
    fig.text(W - 24, 776, "distances et tailles à la même échelle", size=22, anchor="end", color=soft)
    return fig


def extraction():
    """De la glace brute aux matériaux de l'arche."""
    fig = Figure(W, 330, "Ce que la tour de distillation tire de la glace, et à quoi cela sert")
    rows = [("Eau pure", "bouclier de glace", C["glace"]), ("Eau salée et nutritive", "océan et sève des parois", C["ocean"]),
            ("Méthane", "fibre de carbone", "#3D4751"), ("Ammoniac", "azote de l'air et du vivant", "#8F7BD0"), ("Boues de roche", "sols des plates-formes", C["terre"])]
    fig.rect(0, 100, 300, 130, fill="#8FA3B1", radius=10)
    fig.text(150, 158, "Glace brute", size=29, bold=True, anchor="middle", color="#fff")
    fig.text(150, 192, "fondue par la vapeur", size=23, anchor="middle", color="#fff")
    fig.arrow(312, 165, 388, 165, width=5, head=20)
    fig.rect(400, 8, 120, 314, fill="#E9EEF2", stroke="#5B6773", width=3, radius=50)
    fig.text(468, 165, "tour de distillation", size=26, anchor="middle", rotate=-90, bold=True)
    for i, (name, use, color) in enumerate(rows):
        y = 8 + i * 64
        fig.arrow(528, y + 29, 598, y + 29, color=color, width=6, head=20)
        fig.rect(610, y, 400, 56, fill=color, radius=8)
        fig.text(630, y + 37, name, size=26, bold=True, color=INK if color == C["glace"] else "#fff")
        fig.arrow(1022, y + 29, 1096, y + 29, color=RULE, width=5, head=18)
        fig.text(1112, y + 37, use, size=26)
    return fig


def growth(year):
    radius = max(500, 5000 * (1 + 124 * math.exp(-.0377 * (year - 250))) ** (-1 / 3))
    return radius, 3800 + 6200 * (radius - 500) / 4500


def croissance():
    """Le corps et son disque de glace à six âges, même échelle."""
    fig = Figure(W, 420, "Le corps de l'arche à six âges du chantier, à la même échelle")
    k = .0288
    base, x = 168, 0
    stages = [(150, "Moyeu seul"), (200, "cocon"), (250, "habitable"), (300, ""), (350, ""), (500, "adulte")]
    x = 20
    for year, note in stages:
        radius, length = growth(year)
        w, h = length * k, 2 * radius * k
        ice = radius * k if year >= 200 else 0
        complete = year == 500
        cy = base
        fig.line(x - 16, cy, x + w + (ice if not complete else 5100 * k) + 26, cy, stroke=C["mat"], width=2.5)
        if year == 150:
            fig.rect(x + w / 2 - 1500 * k, cy - 450 * k, 3000 * k, 900 * k, fill=C["moyeu"])
        else:
            fig.rect(x, cy - h / 2, w, h, fill="#3A3431")
            fig.rect(x + w / 2 - 1500 * k, cy - 450 * k, 3000 * k, 900 * k, fill=C["moyeu"])
            if complete:
                fig.poly([(x + w + 6, cy - h / 2), (x + w + 5106 * k, cy - 4000 * k), (x + w + 5106 * k, cy + 4000 * k), (x + w + 6, cy + h / 2)], fill=C["glace"])
            else:
                fig.rect(x + w + 6, cy - h / 2, ice, h, fill=C["glace"])
        centre = x + w / 2
        fig.text(centre, 366, f"an {year}", size=27, bold=True, anchor="middle")
        if note:
            fig.text(centre, 398, note, size=23, anchor="middle", color=GREY)
        x += w + (ice if not complete else 5100 * k) + 62
    return fig


def courbe_croissance():
    fig = Figure(W, 430, "Rayon du corps selon l'année du chantier")
    x0, y0, w, h = 100, 64, 1500, 280
    fx, fy = lambda t: x0 + t / 500 * w, lambda r: y0 + h - r / 5000 * h
    fig.text(0, 28, "Rayon du corps, en km", size=25, bold=True)
    for r in range(0, 5001, 1000):
        fig.line(x0, fy(r), x0 + w, fy(r), stroke=RULE, width=1.5)
        fig.text(x0 - 14, fy(r) + 8, str(r // 1000), size=22, anchor="end", color=GREY)
    for t in range(0, 501, 50):
        fig.text(fx(t), y0 + h + 34, str(t), size=22, anchor="middle", color=GREY)
    fig.text(x0 + w, y0 + h + 68, "année du chantier", size=22, anchor="end", color=GREY)
    fig.rect(fx(1), y0, fx(150) - fx(1), h, fill=C["moyeu"], opacity=.14)
    fig.text(fx(8), y0 + 34, "installation, puis Moyeu", size=24)
    fig.rect(fx(450), y0, fx(500) - fx(450), h, fill=C["glace"], opacity=.35)
    fig.text(fx(475), y0 + h - 44, "mât, corolle,\nmoteurs", size=22, anchor="middle")
    points = [(fx(t), fy(growth(t)[0])) for t in range(150, 501, 5)]
    fig.poly(points, closed=False, stroke=C["vegetal"], width=6)
    for t, label, dx, dy, anchor in ((150, "le cocon\nenveloppe le Moyeu", -16, -34, "end"), (250, "1 km : premiers habitants", -18, -22, "end"), (378, "vers l'an 378, le corps prend\n190 millions de tonnes par an", 24, 26, "start"), (500, "5 km", 14, 8, "start")):
        x, y = fx(t), fy(growth(t)[0])
        fig.circle(x, y, 10, fill=C["vegetal"], stroke="#fff", width=4)
        fig.text(x + dx, y + dy, label, size=23, anchor=anchor, halo="#fff")
    return fig


def vitesse():
    """Vitesse de l'arche, pour les deux voyages, sur les mêmes axes."""
    fig = Figure(W, 760, "Vitesse de l'arche au fil du voyage, vers Epsilon Eridani et vers Proxima")
    x0, w, h = 110, 1600, 250
    fx = lambda year: x0 + year / 1750 * w
    for row, (name, trip) in enumerate(TRIPS.items()):
        y0 = 70 + row * 376
        fy = lambda v: y0 + h - v / 3000 * h
        total = f"{trip['total']:g}".replace(".", ",")
        fig.text(x0, y0 - 26, f"Vers {name} : {total} années-lumière en {trip['years'][-1]} ans", size=27, bold=True)
        for v in (0, 1000, 2000, 3000):
            fig.line(x0, fy(v), x0 + w, fy(v), stroke=RULE, width=1.5)
            fig.text(x0 - 12, fy(v) + 8, f"{v:,}".replace(",", " "), size=21, anchor="end", color=GREY)
        labels = {"A1": "accélérer", "A2": "accélérer", "B": "vol libre", "A3": "freiner"}
        for i, phase in enumerate(PHASES):
            a, b = trip["years"][i], trip["years"][i + 1]
            points = [(fx(a + (b - a) * j / 40), fy(speed(trip, a + (b - a) * j / 40))) for j in range(41)]
            fig.poly([(fx(a), fy(0))] + points + [(fx(b), fy(0))], fill=PHASES[phase], opacity=.16)
            fig.poly(points, closed=False, stroke=PHASES[phase], width=7)
            fig.text(fx(a + (b - a) * (.76 if phase == "A1" else .5)), fy(0) - 14, phase if b - a < 200 or phase == "A1" else f"{phase}, {labels[phase]}", size=23, anchor="middle")
            fig.line(fx(b), fy(0), fx(b), fy(0) + 10, stroke=GREY, width=2)
            fig.text(fx(b), fy(0) + 36, f"an {b}", size=21, anchor="middle", color=GREY)
        fig.text(fx(0), fy(0) + 36, "an 0", size=21, anchor="middle", color=GREY)
        top = trip["speeds"][1]
        fig.text((fx(trip["years"][2]) + fx(trip["years"][3])) / 2, fy(top) + 34, f"{top:,} km/s".replace(",", " "), size=24, anchor="middle", bold=True)
    fig.text(0, 24, "km/s", size=21, color=GREY)
    return fig


def acceleration_a1():
    """Gain de vitesse par an pendant A1 : la courbe que donnent la poussée et les masses, face aux deux valeurs à comparer."""
    fig = Figure(900, 790, "Gain de vitesse par an pendant la phase A1 : valeur écrite et valeur refaite")
    x0, y0, w, h = 70, 80, 640, 600
    start, m0, m1, years = 1.82, 400, 81.4, 380       # km/s par an au départ, masses en Gt, durée en ans
    gain = lambda t: start * m0 / (m0 - (m0 - m1) * t / years)
    fx, fy = lambda t: x0 + t / years * w, lambda a: y0 + h - a / 10 * h
    fig.text(0, 28, "Gain de vitesse par an, en km/s", size=25, bold=True)
    for a in range(0, 11, 2):
        fig.line(x0, fy(a), x0 + w, fy(a), stroke=RULE, width=1.5)
        fig.text(x0 - 14, fy(a) + 8, str(a), size=22, anchor="end", color=GREY)
    for t in (0, 100, 200, 300, 380):
        fig.line(fx(t), fy(0), fx(t), fy(0) + 10, stroke=GREY, width=2)
        fig.text(fx(t), fy(0) + 36, f"an {t}", size=21, anchor="middle", color=GREY)
    fig.text(fx(0), fy(0) + 70, "400 Gt", size=21, anchor="middle", color=GREY)
    fig.text(fx(380), fy(0) + 70, "81 Gt", size=21, anchor="middle", color=GREY)
    fig.text(fx(190), fy(0) + 70, "la masse baisse, la poussée reste la même", size=21, anchor="middle", color=GREY)
    mean = 1380 / years
    fig.line(fx(0), fy(mean), fx(380), fy(mean), stroke=INK, width=2.5, dash="10 8", cap="butt")
    fig.text(fx(6), fy(mean) - 44, "3,6 : moyenne qu'il faut pour gagner\n1 380 km/s en 380 ans", size=22, halo="#fff")
    fig.line(fx(0), fy(2.3), fx(380), fy(2.3), stroke=C["mat"], width=2.5, dash="10 8", cap="butt")
    fig.text(fx(374), fy(2.3) + 34, "2,3 : fin de phase, sur le schéma", size=22, anchor="end", color=C["mat"], halo="#fff")
    points = [(fx(t), fy(gain(t))) for t in range(0, years + 1, 5)]
    fig.poly(points, closed=False, stroke=PHASES["A1"], width=7)
    for t, label, dx, dy, anchor in ((0, "1,8", 12, 42, "start"), (380, "8,9", 20, 8, "start")):
        fig.circle(fx(t), fy(gain(t)), 10, fill=PHASES["A1"], stroke="#fff", width=4)
        fig.text(fx(t) + dx, fy(gain(t)) + dy, label, size=26, anchor=anchor, bold=True, halo="#fff")
    fig.text(fx(380) + 20, fy(gain(380)) + 40, "valeur\nrefaite", size=21, color=GREY)
    return fig


def trajet():
    """Où se trouve l'arche à chaque étape, sur la droite qui joint les deux étoiles."""
    fig = Figure(W, 214, "Distances parcourues dans chaque phase")
    x0, per = 60, 1560 / 10.5
    for row, (name, trip) in enumerate(TRIPS.items()):
        y = 60 + row * 104
        x = x0
        for phase, distance in zip(PHASES, trip["distance"]):
            length = distance * per
            fig.line(x, y, x + length, y, stroke=PHASES[phase], width=14, cap="butt")
            fig.line(x, y - 14, x, y + 14, stroke="#fff", width=4)
            if distance > .5:
                fig.text(x + length / 2, y + 40, f"{distance:g} al".replace(".", ","), size=22, anchor="middle", color=GREY)
            x += length
        fig.circle(x0, y, 20, fill=C["soleil"], stroke="#fff", width=4)
        fig.circle(x, y, 18, fill="#EE8D3A" if row == 0 else "#C23B22", stroke="#fff", width=4)
        fig.text(x0, y - 32, "Soleil", size=23, anchor="middle")
        fig.text(x, y - 32, name, size=23, anchor="middle")
    return fig


def configurations():
    fig = Figure(W, 1290, "L'arche dans les quatre phases du voyage")
    cells = [("A1", "Accélérer, glace pleine", 0, 380, dict(front=10100, hollow=3100), -1, True),
             ("A2", "Accélérer, glace réduite à un disque", 380, 670, dict(front=5840, front_radius=4840, hollow=0), -1, True),
             ("B", "Vol libre, moteurs éteints", 670, 1090, dict(front=5240, front_radius=4950, hollow=0), -1, False),
             ("A3", "Freiner, corolle à l'avant", 1090, 1720, dict(front=5240, front_radius=4950, hollow=0), 1, True)]
    masses = {"A1": "400 à 81 Gt", "A2": "81 à 37 Gt", "B": "37 Gt", "A3": "37 à 20 Gt"}
    speeds = {"A1": "0 à 1 380 km/s", "A2": "1 380 à 3 000 km/s", "B": "3 000 km/s", "A3": "3 000 à 0 km/s"}
    k = 29
    for i, (phase, title, a, b, ice, side, lit) in enumerate(cells):
        x0, y0 = (i % 2) * 890, (i // 2) * 660
        fig.rect(x0, y0, 850, 622, fill=C["fond"], radius=10)
        fig.badge(x0 + 42, y0 + 42, phase, color=PHASES[phase], r=27)
        fig.text(x0 + 84, y0 + 52, title, size=29, bold=True)
        p = Profile(fig, x0 + 425 - side * 8, y0 + 322, k)
        if lit:
            p.jet(side, 2600, f"jet{phase}")
        p.shield(side)
        p.petals(lit=lit, side=side, hidden=False)
        p.stays(side)
        p.ice(side=-side, cables=phase != "A3", **ice)
        p.body(width=4)
        p.sun()
        p.hub()
        p.mast(tubes=False, width=2)
        p.sphere(-side)
        fig.text(x0 + 30, y0 + 598, f"ans {a} à {b}", size=25, bold=True)
        fig.text(x0 + 425, y0 + 598, speeds[phase], size=25, anchor="middle")
        fig.text(x0 + 820, y0 + 598, masses[phase], size=25, anchor="end")
        if lit:
            x1, x2 = (x0 + 620, x0 + 800) if side < 0 else (x0 + 230, x0 + 50)
            fig.arrow(x1, y0 + 108, x2, y0 + 108, color=PHASES[phase], width=9, head=32)
            fig.text((x1 + x2) / 2, y0 + 148, "poussée", size=23, anchor="middle")
    return fig


def bascule():
    """La corolle passe à la proue, pétale par pétale."""
    fig = Figure(W, 1030, "La corolle passe de la poupe à la proue, en six images")
    k = 17.5
    steps = [(0, "Éteindre", "les moteurs s'arrêtent,\nla corolle refroidit"), (.18, "Détacher", "les haubans passent\nà la pointe avant"), (.5, "Basculer", "chaque pétale pivote\nde 120° en glissant"),
             (.82, "Refermer", "les pétales se rangent\nautour de la proue"), (1, "Échanger", "bouclier d'eau et glace\nchangent de bout"), (1, "Freiner", "la corolle se rallume\nvers l'étoile visée")]
    for i, (t, title, note) in enumerate(steps):
        x0, y0 = (i % 3) * 590, (i // 3) * 515
        fig.rect(x0, y0, 560, 396, fill=C["fond"], radius=8)
        p = Profile(fig, x0 + 280, y0 + 198, k)
        swapped = i >= 5
        side = 1 if swapped else -1
        if swapped:
            p.jet(1, 2200, "jetbascule")
        shield_side = 1 if i >= 4 else -1
        p.shield(shield_side)
        tilt = 30 + 120 * t
        hinge = -5000 + 10000 * t
        p.petals(lit=swapped, hidden=False, side=-1, hinge_x=hinge, hinge_r=5000 + (200 if 0 < t < 1 else 0), tilt=tilt)
        p.body(width=3.5)
        p.hub()
        p.mast(tubes=False, width=1.8)
        p.ice(5240, 4950, 0, side=-1 if i >= 4 else 1, cables=False)
        if t == .5:
            for s in (1, -1):
                fig.line(*p.at(hinge, s * 5200), *p.at(hinge, s * 11100), stroke="#8A96A3", width=10, cap="butt")
        for s in (1, -1):
            a = math.radians(tilt)
            length = 6000
            tip = (hinge - math.cos(a) * length, 5000 + math.sin(a) * length)
            end = -12400 if i == 0 else 12400
            fig.line(*p.at(end, 0), *p.at(tip[0], s * tip[1]), stroke=GREY, width=1.8)
        fig.badge(x0 + 30, y0 + 30, i + 1, r=19)
        fig.text(x0 + 4, y0 + 432, title, size=27, bold=True)
        fig.text(x0 + 4, y0 + 464, note, size=23, color=GREY)
    return fig


def small_ark(fig, x, y, size, color=C["corps"], ice=True):
    """Silhouette simplifiée, couchée : corps, glace."""
    fig.rect(x - size / 2, y - size / 2, size, size, fill=color, radius=2)
    if not ice:
        return
    fig.poly([(x + size / 2 + 2, y - size / 2), (x + size + 2, y - size * .4), (x + size + 2, y + size * .4), (x + size / 2 + 2, y + size / 2)], fill=C["glace"])


def arrivee():
    fig = Figure(W, 560, "L'arche en orbite près d'un petit corps glacé, dans le système d'arrivée")
    fig.rect(0, 0, W, 560, fill=C["nuit"])
    fig.clip("ciel", [(0, 0), (W, 0), (W, 560), (0, 560)])
    fig.group(clip_path="url(#ciel)")
    glow = fig.radial("etoile", [(0, "#FFE9C4", 1), (.25, "#F2A65A", 1), (.3, "#E9824A", .45), (1, "#E9824A", 0)])
    fig.circle(70, 280, 330, fill=glow)
    for rx in (560, 900, 1330):
        fig.ellipse(70, 280, rx, rx * .3, stroke="#3C4C5A", width=2)
    fig.circle(560, 158, 26, fill="#8C6A5A")
    # petit corps, conduite, arche mère, arche fille
    x, y = 1010, 380
    blob = [(x + (92 + 9 * math.sin(3 * t + .5) + 5 * math.sin(7 * t)) * math.cos(t), y + (76 + 8 * math.sin(4 * t)) * math.sin(t)) for t in [i * math.pi / 30 for i in range(60)]]
    fig.poly(blob, fill="#A9BAC6")
    for dx, dy, r in ((-36, -18, 15), (22, 28, 20), (36, -30, 11)):
        fig.circle(x + dx, y + dy, r, fill="#7F92A0")
    fig.path(f"M{x + 88},{y - 22} Q{x + 190},{y - 60} {x + 262},{y - 132}", stroke="#fff", width=3)
    fig.rect(x + 246, y - 128, 34, 34, fill="#6B4A32", radius=3)
    fig.rect(x + 246, y - 148, 34, 17, fill=C["glace"])
    fig.line(x + 263, y - 176, x + 263, y - 70, stroke="#9FB0DA", width=3)
    fig.end()
    p = Profile(fig, 1560, 130, 10.5)
    p.shield(1)
    p.petals(lit=False, side=1, hidden=False, opacity=1)
    p.solid_body("#6B4A32")
    p.mast(tubes=False, fill="#9FB0DA", width=1.2)
    white, soft = "#fff", "#B8C6D1"
    fig.text(40, 528, "étoile", size=26, color=white)
    fig.text(600, 150, "planète", size=25, color=white)
    fig.text(600, 180, "s'il y en a une", size=23, color=soft)
    fig.text(x, y + 124, "petit corps glacé", size=26, color=white, anchor="middle")
    fig.text(x + 300, y - 66, "nouvelle arche en chantier", size=26, color=white)
    fig.text(x + 300, y - 34, "adulte en 350 à 500 ans", size=23, color=soft)
    fig.text(1390, 96, "l'arche mère,\nglace épuisée", size=26, color=white, anchor="end")
    fig.text(W - 20, 538, "tailles et distances non respectées", size=21, color=soft, anchor="end")
    return fig


def essaimage():
    """Une arche en donne une autre tous les 500 ans."""
    fig = Figure(W, 300, "Nombre d'arches après l'arrivée : elles doublent tous les 500 ans")
    steps = [(0, 1), (500, 2), (1000, 4), (1500, 8), (1660, 10)]
    x0, w, base = 60, 1540, 232
    fx = lambda year: x0 + year / 1700 * w
    fig.line(x0 - 30, base, W, base, stroke=GREY, width=2.5)
    for year, count in steps:
        x = fx(year)
        fig.line(x, base - 8, x, base + 8, stroke=GREY, width=2.5)
        fig.text(x, base + 42, "arrivée" if year == 0 else f"{year} ans" if year != 1660 else "1660 ans", size=23, anchor="middle" if year != 1500 else "end", color=GREY)
        columns = 2 if count > 2 else 1
        for i in range(count):
            row, col = divmod(i, columns)
            small_ark(fig, x - (columns - 1) * 30 + col * 60 - 9, base - 30 - row * 40 if count < 10 else base - 30 - row * 36, 26, ice=year > 0)
        top = base - 30 - (math.ceil(count / columns) - 1) * (40 if count < 10 else 36) - 30
        fig.text(x, top, str(count), size=30, bold=True, anchor="middle")
    return fig


FIGURES = {f.__name__: f for f in (frise, flux_energie, bilan_chaleur, circuit_eau, chantier, extraction, croissance, courbe_croissance, vitesse, acceleration_a1, trajet,
                                   configurations, bascule, arrivee, essaimage)}
