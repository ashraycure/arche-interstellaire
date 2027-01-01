"""Figures du vaisseau : anatomie, dimensions, rotation, parois, cœur, propulsion, structure, masses, protection."""
import json
import math

from commun import BUILD_DIR, COLORS as C, P
from profil import Profile
from svg import GREY, INK, RULE, Figure, arc, hexagon, person

W = 1740


def anatomie():
    """Écorché annoté."""
    height = 1108
    fig = Figure(W, height, "Écorché de l'arche : un quart du corps, du bouclier et de la corolle est retiré")
    anchors = json.loads((BUILD_DIR / "ecorche.json").read_text(encoding="utf-8"))
    fig.add(f'<image href="{(BUILD_DIR / "ecorche.jpg").as_uri()}" x="0" y="0" width="{W}" height="{height}"/>')

    def spot(name):
        x, y = anchors[name]
        return x * W, y * height

    labels = [
        ("corolle", 1, 255, 1010, "Corolle", "start"), ("bouclier_eau", 2, 120, 330, "Bouclier d'eau", "start"),
        ("corps", 3, 800, 1000, "Corps", "start"), ("moyeu", 4, 640, 75, "Moyeu", "start"),
        ("soleil", 5, 940, 75, "Soleil intérieur", "start"), ("glace", 6, 1230, 1000, "Bouclier carburant", "start"),
        ("mat", 7, 60, 470, "Mât", "start"), ("sphere", 8, 1395, 860, "Sphère des métaux", "start"),
    ]
    for name, number, lx, ly, label, anchor in labels:
        x, y = spot(name)
        fig.line(x, y, lx, ly, stroke="#fff", width=5)
        fig.line(x, y, lx, ly, stroke=INK, width=2.2)
        fig.circle(x, y, 6, fill=INK, stroke="#fff", width=2.5)
        fig.badge(lx, ly, number)
        fig.text(lx + 28, ly + 9, label, size=28, bold=True, halo="#fff")
    return fig


def dimensions():
    fig = Figure(W, 1120, "Coupe longitudinale cotée de l'arche")
    k = 62
    cx, cy = 822, 545
    p = Profile(fig, cx, cy, k)
    # cône d'ombre
    a = p.at(-10200, 8000)
    b = p.at(12300, 8000 - 22500 * 4000 / 20300)
    fig.line(*a, *b, stroke=C["corolle"], width=1.8, dash="9 7")
    p.shield()
    p.petals(hidden=False, opacity=.82)
    p.stays()
    p.ice()
    p.body()
    p.sun()
    p.hub()
    p.mast()
    p.sphere()
    # cotes horizontales
    top, low = cy - 5000 * k / 1000, cy + 5000 * k / 1000
    y = low + 60
    for x in (-5000, 5000):
        fig.line(p.at(x, 0)[0], low + 8, p.at(x, 0)[0], y + 14, stroke=RULE, width=2)
    fig.dim(p.at(-5000, 0)[0], y, p.at(5000, 0)[0], y, "corps 10 000 m")
    fig.dim(p.at(5000, 0)[0], y, p.at(10100, 0)[0], y, "glace 5 100 m")
    fig.line(p.at(10100, 0)[0], cy + 4000 * k / 1000 + 8, p.at(10100, 0)[0], y + 14, stroke=RULE, width=2)
    y3 = cy + 8000 * k / 1000 + 34
    fig.dim(p.at(-10200, 0)[0], y3, p.at(-5000, 0)[0], y3, "corolle 5 200 m")
    fig.line(p.at(-5000, 0)[0], y, p.at(-5000, 0)[0], y3 + 12, stroke=RULE, width=2)
    fig.dim(p.at(-12400, 0)[0], 1098, p.at(12500, 0)[0], 1098, "25 000 m d'une pointe du mât à l'autre", size=25)
    for x in (-12400, 12500):
        fig.line(p.at(x, 0)[0], cy + 14, p.at(x, 0)[0], 1108, stroke=RULE, width=1.5)
    # cotes intérieures
    fig.dim(*p.at(-1900, -2750), *p.at(1900, -2750), "tunnel central 3 800 m", halo=C["habitat"])
    fig.dim(*p.at(1900, -3350), *p.at(5000, -3350), "3 100 m", offset=32)
    fig.dim(*p.at(-1000, 30), *p.at(-1000, 4990), "rayon 5 000 m", halo=C["habitat"])
    # cotes verticales extérieures
    x = 24
    fig.dim(x, cy, x, cy - 8000 * k / 1000, "8 000 m")
    fig.line(x, cy, p.at(-12400, 0)[0], cy, stroke=RULE, width=1.5)
    fig.line(x, cy - 8000 * k / 1000, p.at(-10200, 0)[0], cy - 8000 * k / 1000, stroke=RULE, width=1.5)
    fig.dim(*p.at(11000, 0), *p.at(11000, 4000), "4 000 m")
    fig.text(*p.at(5600, 5350), "11° : limite de l'ombre", size=22, color=C["corolle"], rotate=11.1)
    # noms
    fig.text(*p.at(-700, 4250), "océan et terres", size=24)
    fig.text(*p.at(6150, 2450), "glace d'eau\n380 Gt", size=24)
    fig.callout(*p.at(500, -380), *p.at(500, -1350), "Moyeu 3 000 m", size=23, anchor="middle", gap=0, halo=C["habitat"])
    fig.callout(*p.at(900, 620), *p.at(1150, 1500), "soleil", size=23, anchor="middle", gap=0, halo=C["habitat"])
    fig.callout(*p.at(7600, -150), *p.at(7600, -1500), "mât, fixe", size=23, anchor="middle", gap=0, halo=C["glace"])
    return fig


def vue_arriere():
    """La corolle vue de l'arrière, avec le corps dans son ombre."""
    fig = Figure(790, 826, "L'arche vue de l'arrière : douze pétales autour de l'axe")
    cx, cy, k = 395, 400, 45 / 1000
    fig.circle(cx, cy, 7230 * k, fill="#BCC5CC", stroke=C["bouclier_trait"], width=2)
    fig.circle(cx, cy, 5000 * k, fill="#35302D")
    fig.circle(cx, cy, 5000 * k, fill="#D5DBE0", stroke=C["bouclier_trait"], width=2)
    small, large = P("petale.petit_cote") / 2, P("petale.grand_cote") / 2
    for i in range(12):
        a = math.radians(15 + 30 * i)
        points = []
        for r, w in ((5000, -small), (5000, small), (8000, large), (8000, -large)):
            points.append((cx + (r * math.sin(a) + w * math.cos(a)) * k, cy - (r * math.cos(a) - w * math.sin(a)) * k))
        fig.poly(points, fill=C["corolle"], stroke="#fff", width=2)
    fig.circle(cx, cy, 1000 * k, fill="#35302D", stroke=C["bouclier_trait"], width=2)
    for i in range(12):
        a = math.radians(30 * i)
        fig.line(cx, cy, cx + 8000 * k * math.sin(a), cy - 8000 * k * math.cos(a), stroke=INK, width=1.3)
    fig.circle(cx, cy, 8, fill=C["mat"])
    fig.text(cx, 812, "Vue de l'arrière : 12 pétales de 17 km²", size=25, anchor="middle")
    return fig


def echelle():
    """Comparaison à des hauteurs connues."""
    fig = Figure(900, 826, "Comparaison de la taille de l'arche avec l'Everest et Paris")
    k = 26
    p = Profile(fig, 440, 225, k)
    p.shield()
    p.petals(hidden=False)
    p.ice(cables=False)
    p.solid_body()
    p.mast(tubes=False, width=2)
    base = 680
    fig.line(0, base, 900, base, stroke=INK, width=2.5)
    u = k / 1000
    # Everest, au-dessus du niveau de la mer
    peak = 8849 * u
    fig.poly([(20, base), (95, base - peak * .45), (128, base - peak * .58), (190, base - peak), (232, base - peak * .72),
              (262, base - peak * .6), (350, base)], fill="#8895A1")
    fig.poly([(150, base - peak * .71), (190, base - peak), (232, base - peak * .72), (208, base - peak * .78), (188, base - peak * .7), (172, base - peak * .78)], fill="#fff", stroke="#8895A1", width=2)
    fig.text(185, base + 34, "Everest, 8 849 m", size=24, anchor="middle")
    fig.rect(455, base - 828 * u, 4, 828 * u, fill=INK)
    fig.text(457, base + 34, "Burj Khalifa, 828 m", size=24, anchor="middle")
    wide = 11000 * u
    fig.ellipse(725, base - 4, wide / 2, 10, fill="#C9A27E")
    fig.dim(725 - wide / 2, base - 42, 725 + wide / 2, base - 42, "11 km", size=22)
    fig.text(725, base + 34, "Paris, d'ouest en est", size=24, anchor="middle")
    fig.text(440, 812, "Même échelle pour tout", size=25, anchor="middle")
    return fig


def rotation():
    fig = Figure(W, 770, "Le corps en rotation : la pesanteur croît de l'axe vers le sol")
    cx, cy, r = 385, 375, 300
    fig.circle(cx, cy, r + 14, fill=C["corps"])
    fig.circle(cx, cy, r, fill="#DCEBF7")
    fig.circle(cx, cy, r, stroke=C["ocean"], width=8)
    for a in range(0, 360, 12):
        if a % 120 in (48, 60):
            continue
        fig.poly(arc(cx, cy, r - 6, a, a + 10, 6), closed=False, stroke=C["vegetal"], width=9, cap="butt")
    fig.circle(cx, cy, 38, fill=C["soleil"])
    fig.circle(cx, cy, 27, fill=C["moyeu"])
    fig.circle(cx, cy, 15, fill="#fff")
    fig.circle(cx, cy, 9, fill=C["mat"])
    for a in (0, 90, 180, 270):
        x, y = cx + (r - 9) * math.sin(math.radians(a)), cy - (r - 9) * math.cos(math.radians(a))
        person(fig, x, y, 74, angle=a + 180)
    fig.curve_arrow(arc(cx, cy, r + 40, 40, 78, 30), color=INK, width=4, head=20)
    fig.curve_arrow(arc(cx, cy, r + 40, 220, 258, 30), color=INK, width=4, head=20)
    fig.text(cx, 752, "1 tour en 142 s. Vu de l'arrière. Habitants 700 fois trop grands.", size=23, anchor="middle", color=GREY)
    fig.callout(cx + 4, cy + 4, cx + 62, cy + 112, "mât, immobile", size=22)
    # pesanteur selon l'altitude
    def chart(x0, y0, w, h, title, ymin, ymax, ticks, curve, marks, fmt):
        fig.text(x0, y0 - 46, title, size=27, bold=True)
        fx = lambda z: x0 + w * z / 5000
        fy = lambda v: y0 + h - h * (v - ymin) / (ymax - ymin)
        for v in ticks:
            fig.line(x0, fy(v), x0 + w, fy(v), stroke=RULE, width=1.5)
            fig.text(x0 - 12, fy(v) + 8, fmt(v), size=22, anchor="end", color=GREY)
        for z in range(0, 5001, 1000):
            fig.text(fx(z), y0 + h + 32, f"{z / 1000:.0f} km" if z else "sol", size=22, anchor="middle", color=GREY)
        zs = [i * 50 for i in range(101)]
        fig.poly([(fx(z), fy(curve(z))) for z in zs], closed=False, stroke=C["ocean"], width=6)
        for z, label, dx, dy, anchor in marks:
            fig.circle(fx(z), fy(curve(z)), 9, fill=C["ocean"], stroke="#fff", width=4)
            fig.text(fx(z) + dx, fy(curve(z)) + dy, label, size=22, anchor=anchor, halo="#fff")

    gravity = lambda z: 1 - z / 5000
    pressure = lambda z: 1013 * math.exp(-(.02896 * 9.81 / (8.314 * 288)) * z * (1 - z / 10000))
    chart(930, 78, 770, 215, "Pesanteur selon l'altitude", 0, 1, (0, .5, 1), gravity,
          [(0, "au sol, 1 g", 22, -12, "start"), (2500, "à mi-hauteur, 0,5 g", 18, -10, "start"), (4600, "Moyeu, 0,05 à 0,09 g", -22, 4, "end")],
          lambda v: f"{v:g} g".replace(".", ","))
    chart(930, 446, 770, 215, "Pression de l'air selon l'altitude", 0, 1013, (0, 500, 1000), pressure,
          [(0, "au sol, 1 013 hPa", 20, 46, "start"), (4500, "au ras du tunnel central, 755 hPa", 8, 46, "end")], lambda v: f"{v:g} hPa")
    return fig


def paroi():
    """Coupe de la paroi sous l'océan et section d'un toron."""
    fig = Figure(W, 812, "Coupe de la paroi de bois sous l'océan, et section d'un toron")
    k = 10.4
    x0, width = 0, 860
    water_top, top = 62, 62 + 12 * k          # l'océan est abrégé
    fig.rect(x0, water_top, width, top - water_top, fill=C["ocean_clair"])
    fig.path(f"M{x0},{water_top} " + " ".join(f"q20,-9 40,0 t40,0" for _ in range(10)) + f" L{x0 + width},{water_top + 12} L{x0},{water_top + 12} z", fill=C["ocean_clair"])
    fig.text(x0 + 20, water_top + 62, "océan, 25 m (abrégé)", size=24)
    fig.line(x0, top, x0 + width, top, stroke=INK, width=5, cap="butt")
    y = top
    d = 4.5 * k
    fig.clip("paroi", [(x0, top), (x0 + width, top), (x0 + width, 790), (x0, 790)])

    def rows(count, y, flip):
        fig.rect(x0, y, width, (4.5 + (count - 1) * 3.9) * k, fill="#4B3526")
        for row in range(count):
            shift = d / 2 if (row + flip) % 2 else 0
            for i in range(-1, int(width / d) + 2):
                fig.circle(x0 + shift + i * d, y + (row * 3.9 + 2.25) * k, d / 2 - 1.5, fill=C["corps_clair"])
                fig.circle(x0 + shift + i * d, y + (row * 3.9 + 2.25) * k, d / 6, fill="#BBE0E3", stroke=C["vegetal"], width=2)
        return y + (4.5 + (count - 1) * 3.9) * k

    def band(y):
        fig.rect(x0, y, width, d, fill="#B08560")
        for i in range(1, 7):
            fig.line(x0, y + d * i / 7, x0 + width, y + d * i / 7, stroke="#8A6242", width=2)
        return y + d

    fig.group(clip_path="url(#paroi)")
    marks = []
    for kind, count in (("rang", 4), ("bande", 0), ("rang", 2), ("bande", 0), ("rang", 4)):
        start = y
        y = rows(count, y, 0) if kind == "rang" else band(y)
        marks.append((kind, count, start, y))
    fig.end()
    skin = y
    fig.path(f"M{x0},{skin} " + f"h{width} v8 " + " ".join(f"q{-d / 2:.1f},9 {-d:.1f},0" for _ in range(int(width / d) + 1)) + " z", fill=INK)
    # passerelle, tous les 100 m
    px = x0 + 330
    for dx in (0, 49):
        fig.line(px + dx, skin + 8, px + dx, skin + 8 + 3.5 * k, stroke="#7C8A96", width=4)
    fig.line(px - 6, skin + 8 + 3.5 * k, px + 55, skin + 8 + 3.5 * k, stroke="#7C8A96", width=6)
    person(fig, px + 25, skin + 5 + 3.5 * k, 19)
    fig.text(px + 76, skin + 42, "passerelle d'inspection", size=23)
    fig.text(x0 + 20, skin + 42, "espace", size=24)
    lx = x0 + width + 22
    fig.line(lx - 8, top, lx - 8, skin + 6, stroke=GREY, width=2)
    names = [("4 rangs de torons", marks[0]), ("torons des fonds", marks[1]), ("2 rangs", marks[2]), ("torons des fonds", marks[3]), ("4 rangs", marks[4])]
    for label, (_, _, a, b) in names:
        fig.line(lx - 16, b, lx, b, stroke=GREY, width=2)
        fig.text(lx + 8, (a + b) / 2 + 8, label, size=23)
    fig.callout(x0 + width - 30, skin + 6, lx + 4, skin + 58, "bitume, 50 cm", size=23)
    fig.text(x0, 34, "La paroi sous l'océan : 50 m de bois vivant", size=28, bold=True)
    # section d'un toron
    cx, cy, r = 1462, 395, 232
    fig.text(1462, 34, "Un toron en coupe : 4,5 m", size=28, bold=True, anchor="middle")
    pitch = 2 * r / 9.0
    fig.circle(cx, cy, r + 16, fill="#2B2119")
    lattice = []
    for i in range(-5, 6):
        for j in range(-5, 6):
            norm = i * i + i * j + j * j
            if norm <= 19:
                lattice.append((norm, cx + pitch * (i + j / 2), cy + pitch * j * math.sqrt(3) / 2))
    for norm, x, y in lattice:
        if norm in (9, 12):
            fig.circle(x, y, pitch * .36, fill="#BBE0E3", stroke="#2B2119", width=2)
        elif norm > 1:
            fig.circle(x, y, pitch * .49, fill=C["corps_clair"], stroke="#7A5636", width=2)
    for norm, x, y in lattice:
        if norm <= 1:
            fig.circle(x, y, pitch * .62, fill="#BBE0E3")
    fig.circle(cx, cy, pitch * 1.48, stroke=C["vegetal"], width=7)
    for a in range(0, 360, 20):
        x1, y1 = cx + pitch * 1.42 * math.cos(math.radians(a)), cy + pitch * 1.42 * math.sin(math.radians(a))
        fig.line(x1, y1, cx + pitch * .85 * math.cos(math.radians(a + 9)), cy + pitch * .85 * math.sin(math.radians(a + 9)), stroke=C["vegetal"], width=2)
    fig.circle(cx, cy, 11, fill=C["soleil"], stroke="#fff", width=3)
    person(fig, cx - r - 46, cy + r, 2 * r * 1.75 / 4.5, color=INK)
    fig.badge(cx - 2, cy - 2, 1, color=C["corolle"], r=15)
    fig.badge(cx - pitch * 1.48, cy, 2, color=C["corolle"], r=15)
    fig.badge(cx - pitch * 1.9, cy - pitch * 2.6, 3, color=C["corolle"], r=15)
    for i, label in enumerate(("Fibre optique : elle éclaire le canal", "Cellules vivantes et racines, au bord\ndu canal d'eau de 1,5 m",
                               "54 fibres de bois, mortes et porteuses,\net 12 petits canaux d'eau")):
        y = 682 + (0, 36, 98)[i]
        fig.badge(1228, y - 8, i + 1, color=C["corolle"], r=15)
        fig.text(1254, y, label, size=23)
    return fig


def fonds():
    """Double peau des fonds, et segment de toron entre deux peignes."""
    fig = Figure(W, 620, "La double paroi des fonds, et un toron tendu entre deux peignes")
    k = 13
    x0, y0, h = 170, 62, 420
    layers = [(8, "bois"), (30, "vide"), (8, "bois")]
    fig.text(0, 30, "Un fond : deux peaux séparées par 30 m de vapeur", size=28, bold=True)
    fig.rect(0, y0, x0 - 6, h, fill=C["nuit"])
    fig.text(82, y0 + h / 2, "espace", size=24, anchor="middle", color="#fff")
    fig.rect(x0 - 6, y0, 8, h, fill=INK)
    x = x0
    for thickness, kind in layers:
        w = thickness * k
        if kind == "bois":
            fig.rect(x, y0, w, h, fill="#4B3526")
            for column in range(2):
                cx = x + (2.05 + column * 3.9) * k
                fig.rect(cx - 2.0 * k, y0, 4.0 * k - 3, h, fill=C["corps_clair"])
                fig.rect(cx - .7 * k, y0, 1.4 * k, h, fill="#BBE0E3")
        else:
            fig.rect(x, y0, w, h, fill=C["fond"])
            for i in range(5):
                yy = y0 + 66 + i * 76
                fig.curve_arrow([(x + 22 + t * (w - 60), yy - 20 * math.sin(t * math.pi)) for t in [j / 16 for j in range(17)]], color=C["ocean"], width=2.5, dash="7 6")
            fig.arrow(x + w - 14, y0 + 50, x + w - 14, y0 + h - 14, color=C["ocean"], width=7, head=22)
            fig.text(x + w / 2 - 10, y0 + 26, "vapeur, 0,02 bar", size=23, anchor="middle")
        x += w
    sky = fig.gradient("ciel", [(0, "#9CC3E2", 1), (1, "#E6F1F9", 1)], 0, 0, 1, 0)
    fig.rect(x, y0, 8, h, fill="#4F8FC6")
    fig.rect(x + 8, y0, 172, h, fill=sky)
    fig.text(x + 94, y0 + h / 2 - 12, "intérieur", size=24, anchor="middle")
    y = y0 + h + 32
    fig.dim(x0, y, x0 + 8 * k, y, "8 m", offset=34)
    fig.dim(x0 + 8 * k, y, x0 + 38 * k, y, "30 m", offset=34)
    fig.dim(x0 + 38 * k, y, x0 + 46 * k, y, "8 m", offset=34)
    fig.callout(x + 4, y0 + h - 40, x + 38, y0 + h + 34, "voile bleu ciel", size=23)
    fig.callout(x0 + 37.2 * k, y0 + h - 60, x0 + 24 * k, y0 + h + 100, "l'eau ruisselle : une pluie sans sel", size=23, anchor="end")
    # segment entre deux peignes
    ox = 1040
    fig.text(ox, 30, "Un toron est tendu entre deux peignes", size=28, bold=True)
    for px in (ox + 10, ox + 620):
        fig.rect(px, 90, 66, 360, fill="#3D4751", radius=6)
        for i in range(6):
            fig.rect(px + 20, 108 + i * 57, 26, 38, fill="#8FA0AE", radius=3)
    for i in range(7):
        yy = 116 + i * 51
        fig.rect(ox + 76, yy - 20, 544, 40, fill=C["corps_clair"], stroke="#7A5636", width=2, radius=18)
        fig.line(ox + 92, yy, ox + 604, yy, stroke="#BBE0E3", width=12)
        fig.arrow(*((ox + 180, yy, ox + 300, yy) if i % 2 else (ox + 520, yy, ox + 400, yy)), color=C["ocean"], width=3, head=14)
        for s in range(9):
            fig.line(ox + 104 + s * 58, yy - 19, ox + 124 + s * 58, yy - 8, stroke="#7A5636", width=2)
            fig.line(ox + 104 + s * 58, yy + 8, ox + 124 + s * 58, yy + 19, stroke="#7A5636", width=2)
    fig.dim(ox + 76, 486, ox + 620, 486, "220 m sous l'océan, 375 m sur les fonds", offset=34)
    fig.callout(ox + 43, 440, ox + 20, 566, "peigne de carbone creux : eau, lumière, techniciens", size=23)
    return fig


def coeur():
    """Coupe de la région de l'axe, à l'échelle."""
    fig = Figure(W, 640, "Coupe longitudinale du centre de l'arche, à l'échelle")
    k = W / 4560
    cx, cy = W / 2, 330
    at = lambda x, r: (cx + x * k, cy - r * k)
    sky = "#E8F2F9"
    fig.rect(0, 0, W, 640, fill=sky)
    for s in (1, -1):
        # fonds
        for side in (1, -1):
            pts = [at(side * 1900, s * 500), at(side * 2280, s * 1180), at(side * 2280, s * 500)]
            fig.poly(pts, fill="#fff")
            fig.poly([at(side * 1900, s * 500), at(side * 2280, s * 1180)], closed=False, stroke=C["corps"], width=8 * k * 2)
            fig.poly([at(side * 1862, s * 538), at(side * 2242, s * 1210)], closed=False, stroke=C["corps"], width=8 * k * 2)
        fig.poly([at(-1900, s * 500), at(1900, s * 500), at(1900, 0), at(-1900, 0)], fill="#fff")
        for side in (1, -1):
            fig.poly([at(side * 1900, s * 500), at(side * 2280, s * 500), at(side * 2280, 0), at(side * 1900, 0)], fill="#fff")
        for r in (504, 542):
            fig.line(*at(-1900, s * r), *at(1900, s * r), stroke=C["corps"], width=5, cap="butt")
        for x in range(-1800, 1801, 200):
            fig.line(*at(x, s * 504), *at(x, s * 542), stroke=C["corps"], width=2)
        arch = [(x, 556 + 114 * (1 - (x / 1400) ** 2)) for x in range(-1400, 1401, 100)]
        fig.poly([at(-1400, s * 552)] + [at(x, s * r) for x, r in arch] + [at(1400, s * 552)], fill=C["soleil"])
        for a in range(-1300, 1301, 200):
            top = 556 + 114 * (1 - (a / 1400) ** 2)
            fig.line(*at(a, s * (top + 22)), *at(a * 1.06, s * (top + 92)), stroke=C["soleil"], width=3.5)
        # Moyeu
        x, y = at(-1500, 450 if s > 0 else -250)
        fig.rect(x, y, 3000 * k, 200 * k, fill=C["moyeu"])
        for level in range(1, 20):
            fig.line(*at(-1500, s * (250 + level * 10)), *at(1500, s * (250 + level * 10)), stroke="#fff", width=.9, opacity=.55)
        fig.line(*at(-1500, s * 445), *at(1500, s * 445), stroke="#8FD14F", width=10 * k + 1, cap="butt")
        # centrales
        fig.rect(*at(550, 275 if s > 0 else -250), 100 * k, 25 * k, fill=C["corolle"])
        # cage, anneaux, brides, câbles du palier
        fig.line(*at(-1850, s * 236), *at(1850, s * 236), stroke="#5B8FC9", width=3.5, cap="butt")
        for side in (1, -1):
            for ring in (1600, 1700, 1800):
                fig.line(*at(side * ring, s * 205), *at(side * ring, s * 262), stroke=INK, width=5, cap="butt")
                fig.line(*at(side * ring, s * 262), *at(side * (ring - 180 if ring != 1800 else ring + 60), s * 500), stroke="#E0A100", width=3.5)
                fig.line(*at(side * ring, s * 205), *at(side * 25, s * -26), stroke=INK, width=1.6)
    # mât
    for side in (1, -1):
        xs = [i * 76 for i in range(31)]
        rr = [max(20, 58 + 132 * (1 - ((x - 6200) / 6200) ** 2)) if x > 130 else 16 + x * .36 for x in xs]
        fig.poly([at(side * x, r) for x, r in zip(xs, rr)] + [at(side * x, -r) for x, r in zip(xs[::-1], rr[::-1])], fill="#D8DEEE", stroke=C["mat"], width=3)
        for share in (.55, 0, -.55):
            fig.poly([at(side * x, r * share) for x, r in zip(xs, rr)], closed=False, stroke=C["mat"], width=1.6)
    for dx in (-9, 0, 9):
        fig.line(cx + dx, cy - 17, cx + dx, cy + 17, stroke=C["corolle"], width=5, cap="butt")
    marks = [((0, 640), 1), ((1000, 524), 2), ((-1050, 350), 3), ((600, 318), 4), ((1240, 236), 5), ((-1649, 330), 6), ((0, 0), 7), ((1480, -60), 8)]
    for (x, r), number in marks:
        px, py = at(x, r)
        if number == 7:
            fig.line(px, py, px + 62, py + 62, stroke=INK, width=2)
            px, py = px + 62, py + 62
        fig.badge(px, py, number)
    fig.dim(*at(-1500, -780), *at(1500, -780), "Moyeu : 3 000 m", size=24)
    return fig


def zoom_corolle():
    fig = Figure(W, 500, "De la corolle au moteur : pétale, grand hexagone, moteur")
    red, pale = C["corolle"], "#F6D5CC"
    # corolle
    cx, cy, k = 200, 215, 24 / 1000
    small, large = 895, 1950
    for i in range(12):
        a = math.radians(15 + 30 * i)
        pts = [(cx + (r * math.sin(a) + w * math.cos(a)) * k, cy - (r * math.cos(a) - w * math.sin(a)) * k)
               for r, w in ((5000, -small), (5000, small), (8000, large), (8000, -large))]
        fig.poly(pts, fill=red if i == 1 else pale, stroke=red, width=2)
    fig.text(cx, 450, "Corolle", size=27, bold=True, anchor="middle")
    fig.text(cx, 482, "12 pétales, 204 km²", size=23, anchor="middle", color=GREY)
    # pétale
    px, top, kk = 660, 40, 62 / 1000
    shape = [(px - small * kk, top), (px + small * kk, top), (px + large * kk, top + 6000 * kk), (px - large * kk, top + 6000 * kk)]
    fig.clip("petale", shape)
    fig.poly(shape, fill=pale)
    fig.group(clip_path="url(#petale)")
    size = 185 * kk
    for i in range(-14, 15):
        for j in range(0, 24):
            x = px + i * size * 1.5
            y = top + (j + (.5 if i % 2 else 0)) * size * math.sqrt(3)
            fig.poly(hexagon(x, y, size), fill="none", stroke=red, width=1.6)
    fig.poly(hexagon(px, top + 15 * size * math.sqrt(3), size), fill=red)
    fig.end()
    fig.poly(shape, stroke=red, width=3.5)
    fig.dim(px - small * kk, 18, px + small * kk, 18, "", ticks=True)
    fig.text(px + small * kk + 16, 26, "1 790 m", size=22, color=GREY)
    fig.dim(px + large * kk + 28, top, px + large * kk + 28, top + 6000 * kk, "6 000 m", size=22)
    fig.text(px, 450, "Pétale", size=27, bold=True, anchor="middle")
    fig.text(px, 482, "144 grands hexagones, 3 900 m au bord", size=23, anchor="middle", color=GREY)
    # grand hexagone
    hx, hy, half = 1140, 220, 165
    fig.poly(hexagon(hx, hy, half), fill=pale, stroke=red, width=3.5)
    cells = []
    for i in range(-5, 6):
        for j in range(-5, 6):
            norm = i * i + i * j + j * j
            if 0 < norm <= 13:
                cells.append((i, j))
    step = half / 4.35
    for i, j in cells:
        x = hx + step * 1.0 * (i + j / 2)
        y = hy + step * 1.0 * j * math.sqrt(3) / 2
        on = (i, j) == (3, 1)
        fig.poly(hexagon(x, y, step * .56, flat_top=False), fill=red if on else "#fff", stroke=red, width=1.8)
        fig.circle(x, y, step * .3, fill="#fff" if on else pale, stroke=red, width=1.2)
    fig.text(hx, 450, "Grand hexagone", size=27, bold=True, anchor="middle")
    fig.text(hx, 482, "54 moteurs, 370 m de large", size=23, anchor="middle", color=GREY)
    # moteur
    mx, my, half = 1560, 220, 150
    fig.poly(hexagon(mx, my, half, flat_top=False), fill=pale, stroke=red, width=4)
    for r, color in ((92, "#2B3440"), (80, "#42505E"), (64, "#5A3A66"), (44, "#8F7BD0"), (22, "#fff")):
        fig.circle(mx, my, r, fill=color)
    for a in range(0, 360, 30):
        x, y = mx + 86 * math.cos(math.radians(a)), my + 86 * math.sin(math.radians(a))
        fig.circle(x, y, 7, fill=C["soleil"])
    fig.dim(mx - 92, my + 128, mx + 92, my + 128, "30 m", size=22, offset=-10)
    fig.text(mx, 450, "Moteur", size=27, bold=True, anchor="middle")
    fig.text(mx, 482, "93 312 en tout, 50 m de large", size=23, anchor="middle", color=GREY)
    # renvois
    for x1, y1, x2, y2 in ((cx + 150, 118, px - small * kk - 20, 60), (px + size, top + 15 * size * 1.732, hx - 170, hy + 30), (hx + 3.5 * step + 22, hy + 30, mx - 140, my)):
        fig.line(x1, y1, x2, y2, stroke=INK, width=1.6, dash="6 6")
    return fig


def tir():
    """Un tir, en cinq temps."""
    fig = Figure(W, 430, "Un tir de moteur en cinq temps")
    w = 330
    titles = ["Charger", "Viser", "Fusionner", "Chauffer", "Pousser"]
    notes = ["une charge de deutérium\nau cœur d'un bloc de glace", "le bloc, lancé dans le vide,\narrive au foyer", "un faisceau comprime\net allume la charge", "les neutrons s'arrêtent\ndans la glace : plasma", "le champ magnétique\nrejette le plasma"]
    for i in range(5):
        x0 = i * (w + 22.5)
        cx, cy = x0 + 190, 150
        fig.rect(x0, 0, w, 300, fill=C["nuit"], radius=8)
        # bouclier et bobines : le moteur est à droite, le jet part à gauche
        fig.rect(x0 + 285, 30, 22, 240, fill="#5B6773", radius=4)
        for dy in (-92, 92):
            fig.circle(cx + 55, cy + dy, 17, fill=C["soleil"])
            fig.circle(cx + 55, cy + dy, 7, fill=C["nuit"])
        for s in (-1, 1):
            fig.path(f"M{cx + 84},{cy + s * 20} C{cx + 60},{cy + s * 70} {cx - 30},{cy + s * 78} {x0 + 20},{cy + s * 105}", stroke="#5E7FB5", width=2, dash="5 6")
        if i == 0:
            fig.circle(cx + 62, cy, 34, fill=C["glace"])
            fig.circle(cx + 62, cy, 9, fill=C["corolle"])
        if i == 1:
            fig.line(cx + 90, cy, cx + 30, cy, stroke=C["glace"], width=3, dash="6 6")
            fig.circle(cx - 10, cy, 34, fill=C["glace"])
            fig.circle(cx - 10, cy, 9, fill=C["corolle"])
        if i == 2:
            for a in (35, 90, 145, 215, 270, 325):
                x, y = cx - 10 + 112 * math.cos(math.radians(a)), cy + 112 * math.sin(math.radians(a))
                fig.line(x, y, cx - 10, cy, stroke="#FF8A70", width=3)
            fig.circle(cx - 10, cy, 34, fill=C["glace"], opacity=.85)
            fig.circle(cx - 10, cy, 12, fill="#fff")
        if i == 3:
            fig.circle(cx - 10, cy, 56, fill=fig.radial("plasma", [(0, "#fff", 1), (.5, "#CDBDF5", .95), (1, "#8F7BD0", 0)]))
            for a in range(0, 360, 45):
                c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
                fig.arrow(cx - 10 + 12 * c, cy + 12 * s, cx - 10 + 46 * c, cy + 46 * s, color=C["nuit"], width=2.5, head=10)
        if i == 4:
            fig.poly([(cx + 10, cy - 20), (x0 + 8, cy - 92), (x0 + 8, cy + 92), (cx + 10, cy + 20)], fill=fig.gradient("souffle", [(0, "#8F7BD0", .25), (1, "#fff", 1)], 0, 0, 1, 0))
            fig.arrow(cx - 30, cy, x0 + 22, cy, color=C["nuit"], width=5, head=20)
            fig.arrow(x0 + 232, 268, x0 + 322, 268, color="#FF8A70", width=7, head=24)
        fig.badge(x0 + 24, 26, i + 1, color=C["corolle"], r=17)
        fig.text(x0 + 4, 338, titles[i], size=27, bold=True)
        fig.text(x0 + 4, 370, notes[i], size=23, color=GREY)
    return fig


def chemin_poussee():
    fig = Figure(W, 800, "Le chemin de la poussée, des moteurs à la paroi du corps")
    k = 48
    p = Profile(fig, 790, 400, k)
    p.shield(opacity=.55)
    p.petals(hidden=False, opacity=.9)
    p.ice(cables=False, opacity=.6)
    p.body(fill="#F3F0EA")
    for s in (1, -1):
        for r in (5000, 6000, 7000, 8000):
            x = -(5000 + 5200 * (r - 5000) / 3000)
            fig.line(*p.at(-12400, 0), *p.at(x, s * r), stroke=INK, width=2.5)
    p.mast(fill=C["mat"], tubes=False)
    for s in (1, -1):
        for side in (1, -1):
            fig.line(*p.at(0, 0), *p.at(side * 1700, s * 240), stroke=INK, width=3)
            fig.line(*p.at(side * 1700, s * 240), *p.at(side * 1350, s * 520), stroke="#E0A100", width=5)
        fig.line(*p.at(-1850, s * 240), *p.at(1850, s * 240), stroke="#5B8FC9", width=3)
    fig.circle(*p.at(0, 0), 15, fill="#fff", stroke=C["corolle"], width=6)
    for a in (15, 45):
        for s in (1, -1):
            r = 6600 * math.cos(math.radians(a))
            x0, y0 = p.at(-7800, s * r)
            fig.arrow(x0 - 30, y0, x0 + 62, y0, color="#fff", width=8, head=26)
    fig.arrow(*p.at(-9000, 0), *p.at(-2500, 0), color="#fff", width=6, head=26)
    fig.arrow(*p.at(-2600, -3000), *p.at(1700, -3000), color=C["corolle"], width=14, head=44)
    fig.text(*p.at(-2500, -3750), "tout le corps avance", size=25)
    for (x, r), number in (((-9600, 6700), 1), ((-11400, 3700), 2), ((-6200, 0), 3), ((0, 0), 4), ((1790, 240), 5), ((1400, -560), 6)):
        px, py = p.at(x, r)
        if number == 4:
            fig.line(px, py - 15, px, py - 95, stroke=INK, width=2)
            py -= 95
        if number == 5:
            fig.line(px, py, px + 62, py - 75, stroke=INK, width=2)
            px, py = px + 62, py - 75
        if number == 6:
            fig.line(px, py, px + 84, py + 62, stroke=INK, width=2)
            px, py = px + 84, py + 62
        fig.badge(px, py, number, r=20)
    return fig


def masses():
    """Masse totale aux grands moments du voyage."""
    fig = Figure(W, 330, "Masse de l'arche à quatre moments du voyage")
    rows = [("Départ", 400, 380), ("Fin de la première accélération", 81.4, 61.4), ("Vol libre", 37.4, 17.4), ("Arrivée", 20, 0)]
    x0, full = 430, 1130
    fig.rect(x0, 2, 24, 24, fill=C["corps"], radius=3)
    fig.text(x0 + 34, 23, "arche", size=23)
    fig.rect(x0 + 130, 2, 24, 24, fill=C["glace"], radius=3)
    fig.text(x0 + 164, 23, "glace", size=23)
    for i, (label, total, ice) in enumerate(rows):
        y = 52 + i * 70
        fig.text(x0 - 20, y + 32, label, size=25, anchor="end")
        own = (total - ice) / 400 * full
        fig.rect(x0, y, own, 46, fill=C["corps"])
        if ice:
            fig.rect(x0 + own + 4, y, ice / 400 * full - 4, 46, fill=C["glace"], radius=5)
        fig.text(x0 + total / 400 * full + 16, y + 32, f"{total:.0f} Gt", size=27, bold=True)
    return fig


def usure_glace():
    fig = Figure(W, 466, "Le bouclier de glace à cinq moments du voyage")
    shapes = [("Départ", 10100, 4000, 3100, "380 Gt"), ("An 200", 6960, 4610, 3100, "212 Gt"), ("An 286", 5840, 4840, 3100, "140 Gt"),
              ("An 380", 5840, 4840, 0, "61 Gt"), ("Vol libre, an 670", 5240, 4950, 0, "17 Gt")]
    k = 30
    for i, (title, front, radius, hollow, mass) in enumerate(shapes):
        x0 = i * 350
        p = Profile(fig, x0 + 18, 200, k)
        fig.clip(f"glace{i}", [(x0, 0), (x0 + 345, 0), (x0 + 345, 380), (x0, 380)])
        fig.group(clip_path=f"url(#glace{i})")
        p.body(width=4)
        p.ice(front, radius, hollow, cables=False)
        p.mast(tubes=False, width=1.6)
        fig.end()
        fig.text(x0, 420, title, size=26, bold=True)
        fig.text(x0, 454, f"{mass} de glace", size=23, color=GREY)
    return fig


def composition():
    fig = Figure(W, 150, "De quoi sont faites les 20 gigatonnes de l'arche")
    parts = [("Eau", 8.2, C["ocean"], "#fff"), ("Bois, sans son eau", 6.6, C["corps_clair"], INK), ("Carbone : plates-formes, Moyeu, mât", 3.1, "#3D4751", "#fff"),
             ("Sols", 1.3, C["terre"], "#fff"), ("Air", .7, "#B9D9EE", INK)]
    total = sum(v for _, v, _, _ in parts)
    x = 0
    for label, value, color, ink in parts:
        w = value / total * W
        fig.rect(x, 40, w - 4, 58, fill=color, radius=5)
        fig.text(x + 14 if w > 90 else x + w / 2 - 2, 78, f"{value:g}".replace(".", ",") + (" Gt" if w > 120 else ""), size=25, color=ink, anchor="start" if w > 90 else "middle", bold=True)
        fig.text(x + 2, 26, label.split(" :")[0], size=24)
        x += w
    fig.text(0, 136, "« Carbone » réunit les plates-formes, le Moyeu, le mât et les câbles.", size=22, color=GREY)
    return fig


def ombre():
    fig = Figure(W, 704, "Trois zones de température, séparées par l'ombre du bouclier d'eau et du corps")
    k = 42
    cx, cy = 850, 352
    p = Profile(fig, cx, cy, k)
    hot = fig.gradient("chaud", [(0, "#F4B8A8", .9), (1, "#F4B8A8", 0)], 0, 0, 1, 0)
    # zone éclairée par la corolle, au-delà de l'ombre
    for s in (1, -1):
        a, b = p.at(-10200, s * 8000), p.at(12800, s * (8000 - 23000 * .197))
        edge = cy - s * 350
        fig.poly([a, b, (b[0], edge), (a[0], edge)], fill=hot)
        fig.line(*a, *b, stroke=C["corolle"], width=2.5, dash="10 7")
    p.jet(-1, 2200, "jetombre")
    p.shield()
    p.petals(hidden=False)
    p.ice(cables=False)
    p.solid_body()
    fig.text(*p.at(0, 500), "15 °C", size=44, anchor="middle", color="#fff", bold=True)
    fig.text(*p.at(0, -400), "coque noire, rayonne 390 W/m²", size=23, anchor="middle", color="#fff")
    fig.text(*p.at(7550, 2500), "−60 °C", size=40, anchor="middle", bold=True)
    fig.text(*p.at(7550, 1750), "glace, au plus", size=23, anchor="middle")
    x, y = p.at(-7600, 0)
    fig.text(x, y - 8, "5 100 à\n5 700 °C", size=36, anchor="middle", color=INK, bold=True, halo="#fff")
    fig.text(*p.at(9800, 6300), "zone chauffée par la corolle", size=24, anchor="middle")
    fig.text(*p.at(1200, 6150), "11°", size=26, color=C["corolle"], bold=True)
    return fig


def alerte():
    """Ce que l'on voit devant l'arche, sur une échelle de distances linéaire."""
    fig = Figure(W, 330, "Portées de détection et distance nécessaire à une manœuvre d'évitement")
    x0, full, top = 40, 1640, 70
    fx = lambda d: x0 + d / 70 * full
    for d in range(0, 71, 10):
        fig.line(fx(d), top - 8, fx(d), 250, stroke=RULE, width=1.5)
        fig.text(fx(d), 284, str(d), size=22, anchor="middle", color=GREY)
    fig.text(x0 + full / 2, 320, "millions de kilomètres devant l'arche", size=23, anchor="middle", color=GREY)
    cone = fig.gradient("cone", [(0, C["ocean_clair"], .9), (1, C["ocean_clair"], .25)], 0, 0, 1, 0)
    fig.poly([(x0, 160), (fx(67), top + 6), (fx(67), 244)], fill=cone)
    for d in (3, 30):
        fig.line(fx(d), 78, fx(d), 236, stroke=C["ocean"], width=5)
    fig.text(fx(3) + 12, 62, "gravier de 1 cm repéré", size=23)
    fig.text(fx(30), 62, "bloc de 1 m repéré", size=23, anchor="middle")
    fig.line(fx(67), 78, fx(67), 244, stroke=C["corolle"], width=5)
    fig.text(fx(67) + 46, 62, "manœuvre d'évitement : 6 à 9 heures", size=23, anchor="end")
    for d, y in ((66, 96), (66, 128), (66, 160), (66, 192), (66, 224)):
        fig.poly([(fx(d) - 12, y - 9), (fx(d) + 12, y), (fx(d) - 12, y + 9)], fill=INK)
    fig.text(fx(64.4), 168, "sondes", size=23, anchor="end")
    fig.poly([(x0 - 30, 148), (x0 + 6, 160), (x0 - 30, 172)], fill=C["corps"])
    return fig


def moyeu_travers():
    """Coupe en travers du centre de l'arche, à l'échelle."""
    fig = Figure(540, 540, "Coupe en travers du centre de l'arche")
    cx = cy = 270
    k = .377
    fig.circle(cx, cy, 268, fill="#E8F2F9")
    fig.circle(cx, cy, 670 * k, fill=C["soleil"])
    fig.circle(cx, cy, 550 * k, fill=C["corps"])
    fig.circle(cx, cy, 538 * k, fill="#F3E7DB")
    fig.circle(cx, cy, 508 * k, fill=C["corps"])
    fig.circle(cx, cy, 500 * k, fill="#fff")
    fig.circle(cx, cy, 450 * k, fill="#8FD14F")
    fig.circle(cx, cy, 440 * k, fill=C["moyeu"])
    for r in range(270, 440, 20):
        fig.circle(cx, cy, r * k, stroke="#fff", width=1.3, opacity=.5)
    fig.circle(cx, cy, 250 * k, fill="#fff")
    for i in range(12):
        c, s = math.cos(math.radians(15 + 30 * i)), math.sin(math.radians(15 + 30 * i))
        fig.circle(cx + 263 * k * c, cy + 263 * k * s, 12.5 * k + 1, fill=C["corolle"], stroke="#fff", width=1.2)
        c, s = math.cos(math.radians(30 * i)), math.sin(math.radians(30 * i))
        fig.circle(cx + 238 * k * c, cy + 238 * k * s, 4.5, fill="#5B8FC9")
        fig.circle(cx + 114 * k * c, cy + 114 * k * s, 15 * k, fill="#fff", stroke=C["mat"], width=3)
    spots = [(1, 610, -90), (2, 524, -125), (3, 350, -155), (4, 263, 15), (5, 238, 60), (8, 114, 150)]
    for number, r, a in spots:
        x, y = cx + r * k * math.cos(math.radians(a)), cy + r * k * math.sin(math.radians(a))
        if number in (4, 5, 8):
            far = {4: 372, 5: 372, 8: 30}[number]
            x2, y2 = cx + far * k * math.cos(math.radians(a)), cy + far * k * math.sin(math.radians(a))
            fig.line(x, y, x2, y2, stroke=INK, width=2)
            x, y = x2, y2
        fig.badge(x, y, number)
    return fig


FIGURES = {f.__name__: f for f in (moyeu_travers, anatomie, dimensions, vue_arriere, echelle, rotation, paroi, fonds, coeur, zoom_corolle, tir,
                                   chemin_poussee, masses, usure_glace, composition, ombre, alerte)}
