"""Schémas de la documentation : géométrie, paroi, propulsion, corolle, mât et palier (documents 02, 03, 08 et 09)."""
import math

from commun import COLORS as C, P, mast_radius, smooth_profile
from profil import Profile
from svg import GREY, INK, RULE, Figure, arc

W = 1740
PHASES = {"A1": "#D9472B", "A2": "#EE8D63", "B": "#5B7FA8", "A3": "#9E2C17"}   # mêmes teintes que le descriptif
ORANGE = "#E0A100"                    # brides et déviations
CAGE = "#5B8FC9"
WATER = "#BBE0E3"                     # eau des torons, couleur des schémas de l'auteur
WOOD = "#4B3526"
HOOP, RADIAL, AXIAL = C["corps"], "#D08B00", "#A23E2A"     # trois directions de torons

RB, COL = P("corps.rayon"), P("corps.rayon_col")
COL_AIR = P("corps.rayon_col_face_air")
HALF_COL = P("corps.longueur_col") / 2
HALF_BODY = P("corps.longueur") / 2
HUB_IN, HUB_OUT, HUB_HALF = P("moyeu.rayon_interieur"), P("moyeu.rayon_exterieur"), P("moyeu.longueur") / 2
TIP, BULGE, END = P("mat.longueur_fuseau"), P("mat.rayon_renflement"), P("mat.rayon_bouts")
TUBES, TUBE = P("mat.nombre_poutres"), P("mat.diametre_poutre")


def num(value, digits=0):
    """Nombre écrit à la française."""
    return f"{value:,.{digits}f}".replace(",", " ").replace(".", ",")


def offset_curve(points, distance):
    """Courbe parallèle, décalée à gauche du sens de parcours."""
    out = []
    for i, (x, y) in enumerate(points):
        x0, y0 = points[max(i - 1, 0)]
        x1, y1 = points[min(i + 1, len(points) - 1)]
        size = math.hypot(x1 - x0, y1 - y0) or 1
        out.append((x - (y1 - y0) / size * distance, y + (x1 - x0) / size * distance))
    return out


# --- Document 02 -----------------------------------------------------------------------------------------------------

def profil_fond():
    """Profil mesuré d'un fond, comparé au cône droit des volumes écrits par l'auteur."""
    fig = Figure(W, 1010, "Profil d'un fond du corps, comparé à un fond conique")
    k, x0, y0 = .185, 310, 70                      # x0 : face du corps ; y0 : rayon extérieur
    at = lambda depth, r: (x0 + depth * k, y0 + (RB - r) * k)
    depth_max = P("corps.profondeur_fond")
    curve = smooth_profile()
    wall = COL_AIR - COL
    inner = offset_curve([(d, r) for r, d in curve], wall)
    right = depth_max + 750
    fig.poly([at(*p) for p in inner] + [at(right, COL_AIR), at(right, RB)], fill=C["habitat"])
    fig.rect(x0 - 200, y0, 200, (RB - COL) * k, fill=C["fond"])
    fig.poly([at(0, RB)] + [at(d, r) for r, d in curve] + [at(0, COL)], fill=C["fond"])
    for r in range(1000, 5001, 1000):
        fig.line(x0 - 200, at(0, r)[1], at(right, r)[0], at(0, r)[1], stroke=RULE, width=1.5)
        fig.text(x0 - 212, at(0, r)[1] + 8, num(r), size=22, anchor="end", color=GREY)
    for depth in range(0, 3001, 1000):
        fig.line(*at(depth, RB), *at(depth, COL), stroke=RULE, width=1.5)
        fig.text(at(depth, 0)[0], at(0, COL)[1] + 40, num(depth), size=22, anchor="middle", color=GREY)
    fig.text(at(1500, 0)[0], at(0, COL)[1] + 76, "profondeur sous la face du corps, en mètres", size=23, anchor="middle", color=GREY)
    fig.text(20, 34, "distance à l'axe, en mètres", size=23, color=GREY)
    # paroi, à l'échelle
    fig.poly([at(d, r) for r, d in curve] + [at(*p) for p in inner[::-1]], fill=C["corps"])
    fig.line(*at(0, RB), *at(right, RB), stroke=C["corps"], width=9, cap="butt")
    fig.line(*at(depth_max, (COL + COL_AIR) / 2), *at(right, (COL + COL_AIR) / 2), stroke=C["corps"], width=wall * k, cap="butt")
    fig.line(*at(0, RB), *at(depth_max, COL), stroke=C["corolle"], width=4, dash="14 10")
    for r, d in P("corps.profil_fond"):
        fig.circle(*at(d, r), 7, fill="#fff", stroke=INK, width=3)
    fig.text(*at(-980, 2650), "espace", size=25)
    fig.text(*at(2850, 3600), "intérieur\nhabité", size=25)
    fig.callout(*at(150, 4750), *at(-300, 4250), "lèvre", size=24, anchor="end", gap=8)
    fig.callout(*at(depth_max + 300, COL_AIR), *at(depth_max + 300, 1250), "col", size=24, anchor="middle", gap=0)
    # deux lectures
    lx = 1060
    fig.poly([(lx, 190), (lx + 70, 190)], closed=False, stroke=C["corps"], width=wall * k)
    fig.circle(lx + 35, 190, 7, fill="#fff", stroke=INK, width=3)
    fig.text(lx + 92, 199, "Fond bombé, mesuré sur le plan", size=26, bold=True)
    fig.text(lx + 92, 238, f"surface d'un fond : {num(P('paroi_radiale.surface_tracee'))} km²\nvolume du corps : {num(P('corps.volume_trace'))} km³\nC'est celui que le projet dessine.", size=24, leading=1.35)
    fig.line(lx, 400, lx + 70, 400, stroke=C["corolle"], width=4, dash="14 10")
    fig.text(lx + 92, 409, "Fond conique, tout droit", size=26, bold=True)
    fig.text(lx + 92, 448, f"surface d'un fond : {num(P('paroi_radiale.surface'))} km²\nvolume du corps : {num(P('corps.volume'))} km³\nCe sont les valeurs écrites par l'auteur.", size=24, leading=1.35)
    # situation dans le corps
    p = Profile(fig, 1390, 790, 33)
    p.body(width=4)
    x, y = p.at(-HALF_BODY, RB)
    fig.rect(x - 9, y - 9, depth_max * p.k + 18, (RB - COL) * p.k + 18, stroke=C["corolle"], width=3.5)
    fig.text(*p.at(0, -RB - 1150), "la partie agrandie, sur le corps entier", size=23, anchor="middle", color=GREY)
    return fig


def cotes_col():
    """Les cotes R, r et b des plans, et les rayons de la région de l'axe."""
    fig = Figure(W, 900, "Les trois cotes R, r et b, et le bout du col agrandi")
    k = 84
    p = Profile(fig, 470, 640, k)
    fig.clip("moitie", [(0, 0), (960, 0), (960, 640 + 70), (0, 640 + 70)])
    fig.group(clip_path="url(#moitie)")
    p.body()
    p.sun()
    p.hub()
    fig.end()
    fig.line(20, 640, 940, 640, stroke=C["mat"], width=2.5, dash="22 8 4 8")
    fig.text(22, 676, "axe", size=23, color=C["mat"])
    fig.dim(*p.at(-500, 0), *p.at(-500, RB), f"R = {num(RB)} m", size=25, side="left", halo=C["habitat"])
    fig.dim(*p.at(200, HUB_OUT), *p.at(200, RB), f"r = {num(P('corps.hauteur_moyeu'))} m", size=25, halo=C["habitat"])
    fig.text(470, 40, "Le corps, moitié haute", size=27, bold=True, anchor="middle")
    x, y = p.at(1250, 760)
    fig.rect(x, y, 1000 * p.k, 1380 * p.k, stroke=C["corolle"], width=3.5)
    fig.text(470, 790, "R va jusqu'à la face extérieure de la paroi,\nr part de la face extérieure du Moyeu.", size=24, anchor="middle", color=GREY)
    # bout du col, agrandi
    z, cx, cy = .53, 1000, 478
    at = lambda x, r: (cx + (x - 1250) * z, cy - r * z)
    edge = 2300
    fig.text(1310, 40, "Le bout avant du col, agrandi", size=27, bold=True, anchor="middle")
    fig.clip("bout", [at(1250, 760), at(edge, 760), at(edge, -760), at(1250, -760)])
    fig.group(clip_path="url(#bout)")
    fig.rect(*at(1250, 760), (edge - 1250) * z, 1520 * z, fill=C["habitat"])
    end = [(HALF_BODY - d, r) for r, d in smooth_profile()][::-1]
    for s in (1, -1):
        void = [(x, s * r) for x, r in end if r <= 2200]
        fig.poly([at(1250, 0), at(1250, s * COL)] + [at(*q) for q in void] + [at(5000, 0)], fill="#fff")
        outer = offset_curve(void, s * (COL_AIR - COL))
        fig.rect(*at(1250, COL_AIR if s > 0 else -COL), (HALF_COL - 1250) * z, (COL_AIR - COL) * z, fill=C["corps"])
        fig.poly([at(*q) for q in void] + [at(*q) for q in outer[::-1]], fill=C["corps"])
        fig.rect(*at(1250, HUB_OUT if s > 0 else -HUB_IN), (HUB_HALF - 1250) * z, (HUB_OUT - HUB_IN) * z, fill=C["moyeu"])
        half, base = P("source_lumineuse.longueur") / 2, P("source_lumineuse.rayon_dessin")
        rise = P("source_lumineuse.rayon_max_dessin") - base
        fig.poly([at(x, s * (base + rise * (1 - (x / half) ** 2))) for x in range(1250, int(half) + 1, 10)] + [at(1250, s * base)], fill=C["soleil"])
    xs = list(range(1250, edge + 1, 50))
    fig.poly([at(x, mast_radius(x) + TUBE / 2) for x in xs] + [at(x, -mast_radius(x) - TUBE / 2) for x in xs[::-1]], fill="#D8DEEE", stroke=C["mat"], width=3)
    fig.end()
    fig.rect(*at(1250, 760), (edge - 1250) * z, 1520 * z, stroke=C["corolle"], width=3.5)
    fig.dim(*at(HALF_COL, -COL), *at(HALF_COL, COL), "", size=25)
    fig.text(at(HALF_COL, 0)[0] + 14, at(0, 325)[1], f"b = {num(P('moyeu.diametre_evidement'))} m", size=25, halo="#fff")
    fig.text(*at(1275, 325), "Moyeu", size=25, color="#fff", bold=True)
    fig.text(*at(1275, -18), "mât", size=25, color=C["mat"], bold=True)
    fig.text(*at(1290, 680), "intérieur habité", size=24)
    fig.text(*at(1620, 340), "vide", size=24, color=GREY)
    # échelle des rayons
    lx = at(edge, 0)[0]
    for r, label, dy in ((HUB_IN, "Moyeu, dedans", 0), (HUB_OUT, "Moyeu, dehors", 20), (COL, "col, côté axe", 2), (COL_AIR, "col, côté air", -18)):
        yy = at(0, r)[1]
        x1 = at(HUB_HALF if r <= HUB_OUT else HALF_COL - 60, 0)[0]
        fig.line(x1, yy, lx, yy, stroke=INK, width=1.3, dash="4 6")
        fig.line(lx, yy, lx + 18, yy + dy, stroke=INK, width=1.5)
        fig.text(lx + 24, yy + dy + 8, f"{num(r)} m", size=22)
    return fig


def tourne_fixe():
    """Ce qui tourne et ce qui ne tourne pas."""
    fig = Figure(W, 660, "À gauche ce qui tourne, à droite ce qui ne tourne pas")
    k = 32

    def turning(p):
        p.body()
        p.sun()
        p.hub()
        half, radius = P("cage_ecureuil.longueur") / 2, P("cage_ecureuil.rayon")
        for s in (1, -1):
            fig.line(*p.at(-half, s * radius), *p.at(half, s * radius), stroke=CAGE, width=3, cap="butt")

    def still(p):
        p.shield()
        p.petals(hidden=False)
        p.stays()
        p.ice()
        p.mast()
        p.sphere()

    for i, (title, strong, weak) in enumerate((("Tourne, en un seul bloc", turning, still), ("Ne tourne pas", still, turning))):
        p = Profile(fig, 430 + i * 880, 345, k)
        fig.text(430 + i * 880, 36, title, size=29, bold=True, anchor="middle")
        fig.group(opacity=".13")
        weak(p)
        fig.end()
        strong(p)
        if i == 0:
            fig.callout(*p.at(-3600, 4000), *p.at(-3300, 6300), "corps", size=24, anchor="middle", gap=0)
            fig.callout(*p.at(-900, -350), *p.at(-900, -2300), "Moyeu", size=24, anchor="middle", gap=0)
            fig.callout(*p.at(1750, -240), *p.at(3900, -6100), "cage d'écureuil", size=24, anchor="middle", gap=0, halo="#fff")
            x, y = p.at(6600, 0)
            front = [(x + 42 * math.cos(math.radians(a)), y + 150 * math.sin(math.radians(a))) for a in range(75, -76, -5)]
            back = [(x + 42 * math.cos(math.radians(a)), y + 150 * math.sin(math.radians(a))) for a in range(105, 256, 5)]
            fig.poly(back, closed=False, stroke=INK, width=3, dash="7 7")
            fig.curve_arrow(front, width=6, head=26)
            fig.text(x + 60, y - 14, f"1 tour en\n{num(P('corps.periode_rotation'))} s", size=25, halo="#fff")
        else:
            fig.callout(*p.at(-9300, 4300), *p.at(-11300, 8300), "corolle", size=24, anchor="middle", gap=0)
            fig.callout(*p.at(-11300, 900), *p.at(-12100, -5600), "bouclier\nd'eau", size=24, anchor="middle", gap=0)
            fig.callout(*p.at(7300, 2700), *p.at(8000, 6000), "bouclier carburant", size=24, anchor="middle", gap=0)
            fig.callout(*p.at(1500, 60), *p.at(1500, -1500), "mât", size=24, anchor="middle", gap=0)
            fig.callout(*p.at(12500, 0), *p.at(11000, -5400), "sphère\ndes métaux", size=24, anchor="middle", gap=0)
    return fig


def coriolis():
    """Direction de la déviation selon celle du mouvement."""
    fig = Figure(W, 660, "Direction de l'effet de Coriolis selon le mouvement")
    titles = (("Autour de l'arche", "déviation verticale"), ("En montant", "déviation de côté"), ("Le long de l'axe", "aucune déviation"))
    for i, (title, result) in enumerate(titles):
        cx, cy, r = 270 + i * 600, 245, 205
        if i < 2:
            fig.circle(cx, cy, r + 8, fill=C["corps"])
            fig.circle(cx, cy, r, fill=C["habitat"])
            fig.circle(cx, cy, r - 3, stroke=C["ocean"], width=6)
            fig.circle(cx, cy, r * .134, fill=C["soleil"])
            fig.circle(cx, cy, r * .11, fill="#fff")
            fig.circle(cx, cy, r * .09, fill=C["moyeu"])
        else:
            p = Profile(fig, cx, cy, 42)
            p.body()
            p.sun()
            p.hub()
            fig.line(cx - 250, cy, cx + 250, cy, stroke=C["mat"], width=2.5, dash="22 8 4 8")
        if i == 0:
            fig.curve_arrow(arc(cx, cy, r - 52, 218, 322, 40), color=C["ocean"], width=9, head=34)
            fig.arrow(cx, cy + r - 104, cx, cy + r - 8, color=ORANGE, width=8, head=26, both=True)
        elif i == 1:
            fig.arrow(cx, cy + r - 14, cx, cy + 50, color=C["ocean"], width=9, head=34)
            fig.arrow(cx - 78, cy + 128, cx + 78, cy + 128, color=ORANGE, width=8, head=26, both=True)
        else:
            fig.arrow(cx - 125, cy + 166, cx + 125, cy + 166, color=C["ocean"], width=9, head=34)
        fig.text(cx, 512, title, size=28, bold=True, anchor="middle")
        fig.text(cx, 550, result, size=25, anchor="middle")
    fig.arrow(430, 620, 520, 620, color=C["ocean"], width=9, head=30)
    fig.text(536, 629, "mouvement de l'air", size=24)
    fig.arrow(880, 620, 970, 620, color=ORANGE, width=8, head=26, both=True)
    fig.text(986, 629, "direction où il est dévié", size=24)
    return fig


# --- Document 03 -----------------------------------------------------------------------------------------------------

def trois_parois():
    """Direction des torons dans les trois parois."""
    fig = Figure(W, 930, "Direction des torons dans les trois parois du corps")
    k, cx, cy = .077, 420, 455
    at = lambda x, r: (cx + x * k, cy - r * k)
    top, left, size = cy - RB * k, cx - HALF_BODY * k, 2 * RB * k
    fig.text(cx, 34, "De profil : dehors en haut, en coupe en bas", size=26, bold=True, anchor="middle")
    fig.rect(left, top, size, size / 2, fill=HOOP)
    step = size / 40
    for i in range(1, 40):
        fig.line(left + i * step, top, left + i * step, cy, stroke=C["corps_clair"], width=2.2, cap="butt")
    ring = [(-HALF_BODY, -RB), (HALF_BODY, -RB)] + [(HALF_BODY - d, -r) for r, d in smooth_profile()] + [(d - HALF_BODY, -r) for r, d in smooth_profile()[::-1]]
    fig.poly([at(*q) for q in ring], fill=C["habitat"])
    for side in (1, -1):
        fig.poly([at(side * (HALF_BODY - d), -r) for r, d in smooth_profile()], closed=False, stroke=RADIAL, width=12, cap="butt")
    for i in range(41):
        fig.circle(left + i * step, cy + RB * k, 8, fill=C["corps_clair"], stroke=HOOP, width=4)
    columns = int(2 * HALF_COL * k / step)
    for i in range(columns + 1):
        fig.circle(cx - columns * step / 2 + i * step, cy + COL * k, 8, fill="#F0C9BE", stroke=AXIAL, width=4)
    fig.line(left - 20, cy, left + size + 20, cy, stroke=C["mat"], width=2.5, dash="22 8 4 8")
    fig.text(left + size + 28, cy + 9, "axe", size=23, color=C["mat"])
    # vue de face
    fx = 1290
    fig.text(fx, 34, "De face, en regardant le long de l'axe", size=26, bold=True, anchor="middle")
    fig.circle(fx, cy, RB * k, fill=C["habitat"])
    for i in range(72):
        c, s = math.cos(math.radians(i * 5)), math.sin(math.radians(i * 5))
        fig.line(fx + COL * k * c, cy + COL * k * s, fx + (RB - 150) * k * c, cy + (RB - 150) * k * s, stroke=RADIAL, width=4, cap="butt")
    for r in (RB - 130, RB - 20, RB + 90):
        fig.circle(fx, cy, r * k, stroke=HOOP, width=5)
    fig.circle(fx, cy, (COL + 60) * k, fill="#fff", stroke=AXIAL, width=5)
    fig.circle(fx, cy, (COL - 50) * k, stroke=AXIAL, width=5)
    for i, (color, label) in enumerate(((HOOP, "périmétrique : en cerceaux, sous l'océan"), (RADIAL, "radiales : en rayons, sur les deux fonds"), (AXIAL, "axiale : en anneaux, autour du col"))):
        x = (20, 620, 1210)[i]
        fig.rect(x, 896, 34, 20, fill=color, radius=3)
        fig.text(x + 46, 915, label, size=23)
    return fig


def _rows(fig, inside, y_low, count, x_from, x_to, place, flip=0):
    """Rangs de torons vus en bout, emboîtés ; inside(x, h) dit si un toron tient dans la paroi."""
    d = P("toron.diametre")
    for row in range(count):
        h = y_low + d / 2 + row * d * math.sqrt(3) / 2
        x = x_from + d / 2 + (d / 2 if (row + flip) % 2 else 0)
        while x < x_to:
            if inside(x, h):
                px, py, z = place(x, h)
                fig.circle(px, py, d / 2 * z - 1, fill=C["corps_clair"])
                fig.circle(px, py, d / 6 * z, fill=WATER)
            x += d


def raccord_fond():
    """L'angle entre un fond et le cylindre, d'après le dessin non coté de 2007."""
    fig = Figure(W, 1010, "L'angle entre un fond du corps et la paroi sous l'océan")
    z, x0, y0 = 7.4, 150, 890                        # unités par mètre ; face du corps ; face extérieure
    at = lambda x, h: (x0 + x * z, y0 - h * z)        # h : hauteur au-dessus de la face extérieure
    layers = [thickness for _, thickness in P("paroi_perimetrique.coupe_dessin")]
    levels = [0]
    for thickness in layers:
        levels.append(levels[-1] + thickness)
    skin, low, band_out, mid, band_in, floor = levels[1], levels[2], levels[3], levels[4], levels[5], levels[6]
    radius_out, radius_in = P("paroi_radiale.rayon_arrondi_externe"), P("paroi_radiale.rayon_arrondi_interne")
    layer, gap = P("paroi_radiale.epaisseur_unitaire"), P("interparoi.largeur")
    right, top = 150, 112
    profile = [(RB - r, d) for r, d in smooth_profile()]

    def slope(h):
        for (h0, d0), (h1, d1) in zip(profile, profile[1:]):
            if h0 <= h <= h1 and h1 > h0:
                return (d1 - d0) / (h1 - h0)
        return 0

    def face(center_x, base, radius):
        """Face extérieure d'une épaisseur : sous l'océan, l'arrondi, puis le profil du fond."""
        points = [(right + 20, base), (center_x, base)]
        angle = 0
        while angle < 90:
            x = center_x - radius * math.sin(math.radians(angle))
            h = base + radius * (1 - math.cos(math.radians(angle)))
            points.append((x, h))
            if 90 - angle <= math.degrees(math.atan(slope(h))):
                break
            angle += 2
        x, h = points[-1]
        while h < top + 20:
            h += 2
            x += 2 * slope(h)
            points.append((x, h))
        return points

    def band(outer, thin):
        """Épaisseur de bois : un toron sous l'océan, deux sur le fond, le passage se fait dans l'arrondi."""
        total = len(outer)
        bend = next(i for i, (x, _) in enumerate(outer) if x < outer[1][0])
        last = next(i for i in range(bend, total) if outer[i][1] > outer[1][1] + .75 * radius_in)
        inner = []
        for i, (x, h) in enumerate(offset_curve(outer, -1)):
            share = min(max((i - bend) / (last - bend), 0), 1)
            width = thin + (layer - thin) * share
            ox, oh = outer[i]
            inner.append((ox + (x - ox) * width, oh + (h - oh) * width))
        return inner

    out_face = face(radius_out, low, radius_out)
    out_back = band(out_face, band_out - low)
    in_center = layer + gap + radius_in + 1
    in_face = face(in_center, mid, radius_in)
    in_back = band(in_face, band_in - mid)

    def x_at(curve, h):
        """Abscisse de la partie montante d'une courbe à la hauteur h."""
        best = None
        for (xa, ha), (xb, hb) in zip(curve, curve[1:]):
            if min(ha, hb) <= h <= max(ha, hb) and ha != hb:
                best = xa + (xb - xa) * (h - ha) / (hb - ha)
        return best

    fig.clip("angle", [at(-20, top), at(right, top), at(right, -14), at(-20, -14)])
    fig.group(clip_path="url(#angle)")
    fig.rect(*at(-20, top), (right + 20) * z, (top + 14) * z, fill=C["fond"])
    # intérieur : océan puis air
    fig.poly([at(*q) for q in in_back if q[1] >= band_in] + [at(right + 20, top + 20), at(right + 20, band_in)], fill="#DCEBF7")
    sea = floor + P("ocean.profondeur")
    shore = [q for q in in_back if floor <= q[1] <= sea]
    fig.poly([at(*q) for q in shore] + [at(x_at(in_back, sea), sea), at(right + 20, sea), at(right + 20, floor), at(x_at(in_back, floor), floor)], fill=C["ocean_clair"])
    # vide entre les deux épaisseurs, et bois qui remplit le coin
    fill_top = band_out + 15
    fig.poly([at(*q) for q in out_back if q[1] >= band_out] + [at(*q) for q in in_face[::-1] if q[1] >= mid], fill="#fff")
    wedge = [q for q in out_back if band_out - .01 <= q[1] <= fill_top]
    fig.poly([at(right + 20, band_out)] + [at(*q) for q in wedge] + [at(x_at(in_face, fill_top), fill_top)] + [at(*q) for q in in_face[::-1] if q[1] <= fill_top], fill=WOOD)
    fig.poly([at(radius_out, skin), at(right + 20, skin), at(right + 20, low), at(radius_out, low)], fill=WOOD)
    fig.poly([at(x_at(in_back, floor), floor)] + [at(*q) for q in in_back[::-1] if band_in - .01 <= q[1] <= floor] + [at(right + 20, band_in), at(right + 20, floor)], fill=WOOD)
    place = lambda x, h: (*at(x, h), z)
    margin = P("toron.diametre") / 2
    clear = lambda curve, x, h: min(math.hypot(x - a, h - b) for a, b in curve) >= margin - .1
    _rows(fig, lambda x, h: True, skin, 4, radius_out, right + 8, place)
    _rows(fig, lambda x, h: h + margin <= fill_top + .6 and clear(out_back, x, h) and clear(in_face, x, h)
          and x > (x_at(out_back, h) or 0) and (h < mid and x > 0 or x < (x_at(in_face, h) or 0)), band_out, 5, 0, right + 8, place)
    _rows(fig, lambda x, h: clear(in_back, x, h) and x > (x_at(in_back, h) or 0), band_in, 4, 40, right + 8, place)
    # les deux épaisseurs du fond
    for outer, inner in ((out_face, out_back), (in_face, in_back)):
        fig.poly([at(*q) for q in outer] + [at(*q) for q in inner[::-1]], fill="#B08560", stroke=WOOD, width=2.5)
        for share in (.25, .5, .75):
            fig.poly([at(a + (c - a) * share, b + (d - b) * share) for (a, b), (c, d) in zip(outer, inner)], closed=False, stroke="#8A6242", width=2)
    # épiderme
    outside = [(right + 20, skin / 2), (radius_out - skin / 2, skin / 2), (radius_out - skin / 2, low - skin / 2)]
    outside += [(x - skin / 2, h) for x, h in out_face if x < radius_out and h > low + .2]
    fig.poly([at(*q) for q in outside], closed=False, stroke=INK, width=7, cap="butt")
    fig.end()
    fig.text(*at(-17, 60), "espace", size=25)
    fig.text(*at(112, sea - 11), "océan, 25 m".replace("25", num(P("ocean.profondeur"))), size=25)
    fig.text(*at(112, 96), "intérieur", size=25)
    upper = 101
    a, b = x_at(out_back, upper), x_at(in_face, upper)
    fig.dim(at(x_at(out_face, upper), 0)[0], at(0, upper)[1], at(a, 0)[0], at(0, upper)[1], "")
    fig.dim(at(a, 0)[0], at(0, upper)[1], at(b, 0)[0], at(0, upper)[1], f"{num(gap)} m", size=24)
    fig.dim(at(b, 0)[0], at(0, upper)[1], at(x_at(in_back, upper), 0)[0], at(0, upper)[1], "")
    for curve, back in ((out_face, out_back), (in_face, in_back)):
        fig.text((at(x_at(curve, upper), 0)[0] + at(x_at(back, upper), 0)[0]) / 2, at(0, upper)[1] - 14, f"{num(layer)} m", size=24, anchor="middle", halo="#fff")
    fig.text(*at((a + b) / 2, 78), "vapeur", size=24, anchor="middle", color=GREY)
    # rayons des arrondis
    for center_x, base, radius, angle in ((radius_out, low, radius_out, 48), (in_center, mid, radius_in, 40)):
        px, ph = center_x - radius * math.sin(math.radians(angle)), base + radius * (1 - math.cos(math.radians(angle)))
        fig.arrow(*at(center_x, base + radius), *at(px, ph), color=C["corolle"], width=3, head=16)
        fig.circle(*at(center_x, base + radius), 6, fill=C["corolle"], stroke="#fff", width=2)
        fig.text(at(center_x, 0)[0] + 12, at(0, base + radius)[1] + 9, f"{num(radius)} m", size=24, color=C["corolle"], bold=True, halo="#fff")
    lx = at(right, 0)[0]
    for (a, b), label in zip(((skin, low), (low, band_out), (band_out, mid), (mid, band_in), (band_in, floor)),
                             ("4 rangs en cerceaux", "bande externe", "2 rangs", "bande interne", "4 rangs en cerceaux")):
        fig.line(lx + 10, at(0, a)[1], lx + 10, at(0, b)[1], stroke=GREY, width=3)
        fig.text(lx + 24, at(0, (a + b) / 2)[1] + 8, label, size=23)
    y = at(0, -7)[1]
    fig.dim(at(0, 0)[0], y, at(radius_out, 0)[0], y, f"{num(radius_out)} m", size=24, offset=36)
    fig.callout(*at(95, skin / 2), *at(100, -8), "épiderme de bitume", size=24)
    fig.text(x0 - 148, 34, "fond du corps, double", size=25, bold=True)
    return fig


def toron_maille():
    """Construction de la section du toron, et emboîtement des mailles."""
    fig = Figure(W, 840, "Construire la section d'un toron : une maille, puis le pavage")
    pitch_m, diameter = P("toron.diametre_fibre"), P("toron.diametre")
    lattice = [(i * i + i * j + j * j, i + j / 2, j * math.sqrt(3) / 2) for i in range(-5, 6) for j in range(-5, 6)]
    cell = [q for q in lattice if q[0] <= 19]
    shown = {"canal": sum(1 for q in cell if q[0] <= 1), "petits": sum(1 for q in cell if q[0] in (9, 12))}
    shown["fibres"] = len(cell) - shown["canal"] - shown["petits"]
    if (shown["fibres"], shown["petits"]) != (P("toron.nombre_fibres"), P("toron.nombre_petits_canaux")):
        raise SystemExit(f"toron_maille : motif en désaccord avec les paramètres ({shown})")

    def draw(cx, cy, pitch, turn, tint, outline):
        c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
        spots = [(norm, cx + pitch * (x * c - y * s), cy - pitch * (x * s + y * c)) for norm, x, y in cell]
        for norm, x, y in spots:
            if norm <= 1:
                fig.circle(x, y, pitch * .62, fill=WATER)
        for norm, x, y in spots:
            if norm in (9, 12):
                fig.circle(x, y, pitch * .38, fill=WATER, stroke="#4A90B8", width=outline)
            elif norm > 1:
                fig.circle(x, y, pitch * .485, fill=tint, stroke="#7A5636", width=outline)
        return spots

    # une maille
    cx, cy, pitch = 400, 400, 74
    fig.text(cx, 34, "Une maille : 73 places".replace("73", num(len(cell))), size=27, bold=True, anchor="middle")
    spots = draw(cx, cy, pitch, 0, C["corps_clair"], 2)
    for norm, x, y in spots:
        if norm <= 1:
            fig.circle(x, y, 5, fill=INK)
    fig.arrow(cx, cy, cx + 3 * pitch, cy, color=C["corolle"], width=5, head=20)
    fig.text(cx + 1.95 * pitch, cy - 16, "3 pas", size=25, color=C["corolle"], bold=True, anchor="middle", halo="#fff")
    fig.arrow(cx, cy, cx, cy - 2 * math.sqrt(3) * pitch, color=C["mat"], width=5, head=20)
    fig.text(cx + 14, cy - 2.05 * pitch, f"{num(2 * math.sqrt(3), 2)} pas", size=25, color=C["mat"], bold=True, halo="#fff")
    legend = ((WATER, f"canal central : {shown['canal']} places vides"), (C["corps_clair"], f"{shown['fibres']} fibres, une par place"), ("petit", f"{shown['petits']} petits canaux d'eau"))
    for i, (color, label) in enumerate(legend):
        x = 110 + (i % 2) * 400
        y = 776 + (i // 2) * 42
        fig.circle(x, y - 8, 11 if color == "petit" else 15, fill=WATER if color == "petit" else color, stroke="#4A90B8" if color == "petit" else "#7A5636" if i else None, width=2)
        fig.text(x + 26, y, label, size=23)
    fig.text(536, 818, f"un pas : {num(pitch_m, 2)} m", size=23)
    # le pavage
    px, py = 1290, 400
    spacing = 236
    small = spacing / math.sqrt(73)
    turn = -math.degrees(math.atan2(math.sqrt(3) / 2, 8.5))
    fig.text(px, 34, "Les torons voisins s'engrènent", size=27, bold=True, anchor="middle")
    tints = ("#D9B896", "#C08D5E", "#E8D2B4")
    for j in range(-1, 2):
        for i in range(-2, 3):
            x, y = px + spacing * (i + j / 2), py - spacing * j * math.sqrt(3) / 2
            if math.hypot(x - px, y - py) < spacing * 1.1:
                draw(x, y, small, turn, tints[(i - j) % 3], 1)
    fig.line(px, py, px + spacing, py, stroke=INK, width=3)
    for x in (px, px + spacing):
        fig.circle(x, py, 6, fill=INK)
    fig.text(px + spacing / 2, py - 14, f"{num(diameter, 1)} m", size=25, bold=True, anchor="middle", halo="#fff")
    fig.line(px, py, px + 1.0 * spacing * math.cos(math.radians(turn)), py - 1.0 * spacing * math.sin(math.radians(turn)), stroke=C["corolle"], width=3)
    fig.text(px + spacing / 2, py + 54, f"{num(abs(turn), 1)}°", size=25, bold=True, anchor="middle", color=C["corolle"], halo="#fff")
    fig.text(px, 776, "même motif partout ; les trois teintes ne servent\nqu'à distinguer les torons", size=23, anchor="middle", color=GREY)
    return fig


def peignes():
    """Où passent les peignes, sur le cylindre et sur les fonds."""
    fig = Figure(W, 930, "Place des peignes sur le cylindre et sur les fonds")
    comb, k, cx, cy = "#3D4751", .077, 420, 455
    count, rings = P("peigne.nombre_perimetrique"), P("peigne.nombre_radial")
    left, size = cx - HALF_BODY * k, 2 * RB * k
    fig.text(cx, 34, "Le cylindre, de profil", size=26, bold=True, anchor="middle")
    fig.rect(left, cy - size / 2, size, size, fill=C["corps_clair"])
    for i in range(count // 2 + 1):
        y = cy - RB * k * math.cos(math.radians(360 / count * i))
        fig.line(left, y, left + size, y, stroke=comb, width=3, cap="butt")
    fig.text(cx, cy + size / 2 + 44, f"{num(count)} peignes sur le tour, parallèles à l'axe", size=24, anchor="middle")
    fx = 1290
    fig.text(fx, 34, "Un fond, de face", size=26, bold=True, anchor="middle")
    fig.circle(fx, cy, RB * k, fill=C["corps_clair"])
    path = smooth_profile()[::-1]                      # du col vers le sol
    walked, radii = 0, []
    for (r0, d0), (r1, d1) in zip(path, path[1:]):
        part = math.hypot(r1 - r0, d1 - d0)
        while len(radii) < rings and walked + part >= (len(radii) + 1) * P("peigne.espacement_radial"):
            radii.append(r0 + (r1 - r0) * ((len(radii) + 1) * P("peigne.espacement_radial") - walked) / part)
        walked += part
    for r in radii:
        fig.circle(fx, cy, r * k, stroke=comb, width=3)
    for i in range(count):
        c, s = math.cos(math.radians(360 / count * i)), math.sin(math.radians(360 / count * i))
        fig.line(fx + (RB + 40) * k * c, cy + (RB + 40) * k * s, fx + (RB + 260) * k * c, cy + (RB + 260) * k * s, stroke=comb, width=3, cap="butt")
    fig.circle(fx, cy, COL * k, fill="#fff", stroke=C["corps"], width=4)
    fig.text(fx, cy + 9, "col", size=23, anchor="middle")
    fig.text(fx, cy + size / 2 + 62, f"{num(len(radii))} étages, en anneaux autour de l'axe", size=24, anchor="middle")
    return fig


# --- Document 08 -----------------------------------------------------------------------------------------------------

def regimes_jet():
    """Vitesse du jet et vitesse de l'arche pendant les quatre phases."""
    fig = Figure(W, 850, "Vitesse du jet et vitesse de l'arche, phase par phase")
    spans = [("A1", P("acceleration.duree_a1")), ("A2", P("acceleration.duree_a2")), ("B", P("vol_libre.duree")), ("A3", P("freinage.duree"))]
    total = sum(years for _, years in spans)
    x0, y0, w, h, top = 130, 90, 1570, 600, 5000
    fx, fy = lambda t: x0 + w * t / total, lambda v: y0 + h - h * v / top
    starts, t = {}, 0
    for name, years in spans:
        starts[name] = t
        fig.rect(fx(t), y0, w * years / total, h, fill=PHASES[name], opacity=.12)
        fig.badge((fx(t) + fx(t + years)) / 2, y0 - 36, name, color=PHASES[name], r=26)
        fig.text((fx(t) + fx(t + years)) / 2, y0 + h + 40, f"{num(years)} ans", size=24, anchor="middle", color=GREY)
        t += years
    for v in range(0, top + 1, 1000):
        fig.line(x0, fy(v), x0 + w, fy(v), stroke=RULE, width=1.5)
        fig.text(x0 - 12, fy(v) + 8, num(v), size=22, anchor="end", color=GREY)
    fig.text(6, 34, "km/s", size=23, color=GREY)
    end_a1, peak = P("acceleration.vitesse_fin_a1"), P("trajet.vitesse_pointe")
    jet1, jet2a, jet2b, jet3 = (P("moteur.vitesse_ejection_" + part) for part in ("a1", "a2_debut", "a2_fin", "a3"))

    def constant_jet(gain, jet, years):
        """v(t) = u ln(M), la masse baissant régulièrement jusqu'au rapport exp(gain / u)."""
        lost = 1 - math.exp(-gain / jet)
        return [(years * i / 40, -jet * math.log(1 - lost * i / 40)) for i in range(41)]

    a1, a2, b, a3 = (dict(spans)[name] for name in ("A1", "A2", "B", "A3"))
    ship = constant_jet(end_a1, jet1, a1) + [(starts["B"], peak), (starts["A3"], peak)]
    ship += [(starts["A3"] + dt, peak - dv) for dt, dv in constant_jet(peak, jet3, a3)]
    fig.poly([(fx(starts["A2"]), fy(jet2a)), (fx(starts["B"]), fy(jet2b))], closed=False, stroke=C["corolle"], width=17, cap="butt")
    fig.line(fx(0), fy(jet1), fx(a1), fy(jet1), stroke=C["corolle"], width=8, cap="butt")
    fig.line(fx(a1), fy(jet1), fx(a1), fy(jet2a), stroke=C["corolle"], width=3, dash="5 7")
    fig.line(fx(starts["A3"]), fy(jet3), fx(total), fy(jet3), stroke=C["corolle"], width=8, cap="butt")
    fig.poly([(fx(t), fy(v)) for t, v in ship], closed=False, stroke=INK, width=6)
    fig.text(fx(30), fy(jet1) - 20, f"jet constant, {num(jet1)}", size=24, color=C["corolle"], bold=True)
    fig.text(fx(a1) - 10, fy(end_a1) - 22, num(end_a1), size=24, bold=True, anchor="end")
    fig.text(fx(starts["A2"]) + 12, fy(3900), "le jet suit l'arche :\nmême vitesse,\nen sens inverse", size=24, color=C["corolle"], bold=True)
    fig.text(fx(starts["B"] + b / 2), fy(peak) - 20, num(peak), size=24, bold=True, anchor="middle")
    fig.text(fx(starts["B"] + b / 2), fy(1500), "moteurs éteints", size=24, anchor="middle")
    fig.text(fx(starts["A3"] + a3 / 2), fy(jet3) + 42, f"jet constant, {num(jet3)}, vers l'avant", size=24, color=C["corolle"], bold=True, anchor="middle")
    fig.line(560, 802, 620, 802, stroke=INK, width=6)
    fig.text(634, 810, "vitesse de l'arche", size=24)
    fig.line(930, 802, 990, 802, stroke=C["corolle"], width=8)
    fig.text(1004, 810, "vitesse du jet, vue de l'arche", size=24)
    return fig


# --- Document 09 -----------------------------------------------------------------------------------------------------

def direction_jets():
    """Jets parallèles à l'axe ou perpendiculaires au pétale."""
    fig = Figure(W, 660, "Deux directions possibles pour les jets d'un pétale incliné")
    tilt = math.radians(P("corolle.angle_axe"))
    lost = math.sin(tilt)
    for i, title in enumerate(("Parallèles à l'axe", "Perpendiculaires au pétale")):
        ox = i * 880
        bx, by = ox + 640, 490                          # petit bord, près du corps
        length = 520
        ux, uy = -math.cos(tilt), -math.sin(tilt)       # du petit bord vers le grand
        fig.text(ox + 430, 36, title, size=28, bold=True, anchor="middle")
        fig.line(ox + 20, 585, ox + 850, 585, stroke=C["mat"], width=2.5, dash="22 8 4 8")
        fig.text(ox + 850, 620, "axe de l'arche", size=23, color=C["mat"], anchor="end")
        fig.text(ox + 20, 620, "vers l'arrière", size=23, color=GREY)
        count = 7
        for j in range(count):
            a, b = length * j / count, length * (j + 1) / count
            p0, p1 = (bx + ux * a, by + uy * a), (bx + ux * b, by + uy * b)
            mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
            if i == 0:
                # marche d'escalier : la sortie de l'alvéole est perpendiculaire à l'axe
                dx, dy = -uy * 26, ux * 26
                fig.poly([p1, (p1[0], p0[1]), p0, (p0[0] + dx, p0[1] + dy), (p1[0] + dx, p1[1] + dy)], fill="#F6D5CC", stroke=C["corolle"], width=3)
                fig.arrow(p1[0] - 8, my, p1[0] - 158, my, color="#8F7BD0", width=7, head=24)
            else:
                nx, ny = uy, -ux                         # vers l'arrière et vers l'axe
                fig.poly([p0, p1, (p1[0] - nx * 26, p1[1] - ny * 26), (p0[0] - nx * 26, p0[1] - ny * 26)], fill="#F6D5CC", stroke=C["corolle"], width=3)
                size = min(150, (560 - my) / ny)
                fig.arrow(mx + nx * 8, my + ny * 8, mx + nx * size, my + ny * size, color="#8F7BD0", width=7, head=24)
        # le plan du pétale, prolongé jusqu'à l'axe
        foot = bx + (585 - by) / math.tan(tilt)
        fig.line(bx, by, foot, 585, stroke=GREY, width=2, dash="5 7")
        fig.poly(arc(foot, 585, 92, 180 - math.degrees(tilt), 180, 12), closed=False, stroke=GREY, width=2.5)
        fig.text(foot - 102, 572, f"{num(P('corolle.angle_axe'))}°", size=24, anchor="end")
        note = "toute la poussée va dans l'axe" if i == 0 else ("la moitié de la poussée est perdue" if abs(lost - .5) < .01 else "une part de la poussée est perdue")
        fig.text(ox + 430, 76, note, size=24, anchor="middle")
    return fig


def mat():
    """Le mât : silhouette vraie, profil grossi en travers, sections."""
    fig = Figure(W, 1000, "Le mât : deux fuseaux de douze tubes, mis bout à bout")
    k, cx = 1640 / (2 * TIP), W / 2
    # à l'échelle
    fig.text(0, 30, "À l'échelle", size=26, bold=True)
    y = 100
    xs = [TIP * i / 60 for i in range(-60, 61)]
    edge = [(cx + x * k, (mast_radius(x) + TUBE / 2) * k) for x in xs]
    fig.poly([(x, y - r) for x, r in edge] + [(x, y + r) for x, r in edge[::-1]], fill=C["mat"])
    # grossi en travers
    grow, y = 9, 330
    fig.text(0, 176, f"Largeur grossie {num(grow)} fois", size=26, bold=True)
    for side in (1, -1):
        part = [side * TIP * i / 60 for i in range(61)]
        outline = [(cx + x * k, mast_radius(x) * k * grow) for x in part]
        fig.poly([(x, y - r) for x, r in outline] + [(x, y + r) for x, r in outline[::-1]], fill="#EEF1F8")
        for tube in range(TUBES // 2):
            share = math.cos(math.radians(360 / TUBES * (tube + .5)))
            fig.poly([(cx + x * k, y - mast_radius(x) * k * grow * share) for x in part], closed=False, stroke=C["mat"], width=5)
        collars = P("mat.nombre_colliers")
        for i in range(collars):
            x = side * TIP * (i + 1) / (collars + 1)
            r = mast_radius(x) * k * grow + 9
            fig.line(cx + x * k, y - r, cx + x * k, y + r, stroke=ORANGE, width=5)
    fig.circle(cx, y, 13, fill="#fff", stroke=C["corolle"], width=6)
    fig.callout(cx, y - 16, cx, y - 110, "palier", size=24, anchor="middle", gap=0, dot=False)
    fig.text(0, y + 212, "pointe arrière", size=24)
    fig.text(W, y + 212, "pointe avant", size=24, anchor="end")
    collar_x = cx + TIP * k * 9 / 12
    fig.callout(collar_x, y - mast_radius(TIP * 9 / 12) * k * grow - 6, collar_x + 60, y - 150, "colliers et câbles de cerclage", size=24, anchor="middle", gap=0)
    dim_y = y + 168
    for x in (-TIP, 0, TIP):
        fig.line(cx + x * k, dim_y - 50, cx + x * k, dim_y + 12, stroke=RULE, width=2)
    fig.dim(cx - TIP * k, dim_y, cx, dim_y, f"fuseau de poupe, {num(TIP)} m", size=24)
    fig.dim(cx, dim_y, cx + TIP * k, dim_y, f"fuseau de proue, {num(TIP)} m", size=24)
    # sections
    z, cy = .84, 790
    for sx, radius, title in ((330, END, "aux bouts"), (870, BULGE, "à mi-longueur d'un fuseau")):
        fig.circle(sx, cy, radius * z, stroke=ORANGE if radius == BULGE else RULE, width=2, dash="6 6")
        for i in range(TUBES):
            a = math.radians(360 / TUBES * (i + .5))
            fig.circle(sx + radius * z * math.cos(a), cy + radius * z * math.sin(a), (TUBE / 2) * z - 2, fill="#fff", stroke=C["mat"], width=P("mat.epaisseur_paroi_poutre") * z + 1.5)
        fig.line(sx, cy, sx + radius * z, cy, stroke=INK, width=2)
        fig.circle(sx, cy, 4, fill=INK)
        if radius == BULGE:
            fig.text(sx + radius * z / 2, cy - 10, f"{num(radius)} m", size=24, anchor="middle")
        else:
            fig.callout(sx + radius * z / 2, cy, sx + 120, cy + 70, f"{num(radius)} m", size=24, dot=False)
        fig.text(sx, 985, title, size=24, anchor="middle")
    fig.text(0, 596, "En coupe", size=26, bold=True)
    tx, big = 1390, 4.4
    fig.circle(tx, cy, TUBE / 2 * big, fill=C["mat"])
    fig.circle(tx, cy, P("mat.diametre_interieur_poutre") / 2 * big, fill="#fff")
    fig.text(tx, cy + 9, "creux", size=24, anchor="middle")
    fig.dim(tx - TUBE / 2 * big, cy - 100, tx + TUBE / 2 * big, cy - 100, f"{num(TUBE)} m", size=24)
    fig.text(tx, 985, "un tube, agrandi", size=24, anchor="middle")
    return fig


def haubans_corolle():
    """Un faisceau de haubans, de profil et de face."""
    fig = Figure(W, 880, "Un faisceau de haubans, de profil et vu face aux pétales")
    k, cx, cy = .085, 1110, 760
    at = lambda x, r: (cx + x * k, cy - r * k)
    inner, outer = P("corolle.rayon_interieur"), P("arche.rayon_hors_tout")
    edge_x, cone_x, cone_r = P("arche.position_bord_corolle"), P("arche.position_cone_arriere"), P("arche.rayon_cone_arriere")
    hinge = -HALF_BODY
    fig.text(20, 34, "De profil, moitié haute", size=27, bold=True)
    fig.rect(*at(hinge, RB), 130, RB * k, fill="#35302D")
    fig.text(at(hinge, 0)[0] + 65, at(0, 2500)[1], "corps", size=24, color="#fff", anchor="middle")
    fig.poly([at(cone_x, 0), at(cone_x, cone_r), at(hinge, inner), at(hinge, 0)], fill="#D5DBE0")
    fig.line(*at(cone_x, cone_r), *at(hinge, inner), stroke=C["bouclier_trait"], width=6)
    fig.line(*at(hinge, inner), *at(P("arche.position_bord_jupe"), P("arche.rayon_bord_jupe")), stroke=C["bouclier_trait"], width=6)
    fig.line(*at(hinge, inner), *at(edge_x, outer), stroke=C["corolle"], width=14)
    fig.line(20, cy, at(hinge, 0)[0] + 130, cy, stroke=C["mat"], width=2.5, dash="22 8 4 8")
    fig.text(at(hinge, 0)[0] + 130, cy + 36, "axe", size=23, color=C["mat"], anchor="end")
    count = P("cables.haubans_corolle_attaches")
    slope = (inner - cone_r) / (hinge - cone_x)
    for i in range(count):
        r = inner + (outer - inner) * i / (count - 1)
        x = hinge + (edge_x - hinge) * i / (count - 1)
        fig.line(*at(-TIP, 0), *at(x, r), stroke=INK, width=3.5)
        fig.circle(*at(x, r), 8, fill="#fff", stroke=INK, width=3.5)
        rise = r / (x + TIP)
        if 0 < i < count - 1:
            # point où le brin traverse le cône
            cross = (cone_r - slope * (cone_x + TIP)) / (rise - slope)
            fig.circle(*at(-TIP + cross, rise * cross), 11, fill=ORANGE, stroke="#fff", width=3)
        px, py = at(x, r)
        low = i == 1                    # sous le pétale : la jupe occupe la place au-dessus
        fig.text(px + (-46 if low else 22), py + (32 if low else -14), f"{num(r)} m", size=23, anchor="end" if low else "start")
    fig.circle(*at(-TIP, 0), 9, fill=C["mat"], stroke="#fff", width=2)
    fig.callout(*at(-TIP, 0), at(-TIP, 0)[0], cy + 54, "pointe arrière du mât", size=24, gap=-20)
    fig.text(*at(-8300, 1150), "cône du bouclier d'eau", size=24)
    fig.callout(*at(-5900, 6560), *at(-5400, 7450), "jupe", size=24, halo="#fff")
    fig.callout(*at(-9350, 7510), *at(-8600, 8450), "pétale", size=24)
    fig.circle(375, cy + 74, 11, fill=ORANGE)
    fig.text(396, cy + 82, "passage à travers le cône", size=24)
    # face aux pétales
    z, px, py = .108, 1290, 770                      # py : petit bord
    fig.text(px, 34, "Face aux pétales, un vide", size=27, bold=True, anchor="middle")
    length = P("petale.longueur")
    near, far = P("petale.intervalle_interieur") / 2, P("petale.intervalle_exterieur") / 2
    reach = 1900
    for side in (1, -1):
        fig.poly([(px + side * near * z, py), (px + side * far * z, py - length * z), (px + side * reach * z, py - length * z), (px + side * reach * z, py)], fill=C["corolle"], opacity=.85)
        fig.text(px + side * 1180 * z, py - length * z * .52, "pétale", size=24, color="#fff", anchor="middle")
    for i in range(count):
        s = length * i / (count - 1)
        half = near + (far - near) * i / (count - 1)
        node = (px, py - s * z + 34)
        fig.line(px + (i - 1.5) * 7, py + 66, *node, stroke=INK, width=3)
        for side in (1, -1):
            tip = (px + side * (half + 130) * z, py - s * z + (12 if i < count - 1 else 14) - (20 if i == 0 else 0))
            fig.line(*node, *tip, stroke=INK, width=3)
            fig.circle(*tip, 7, fill="#fff", stroke=INK, width=3)
    fig.dim(px - near * z, py + 84, px + near * z, py + 84, "", size=23)
    fig.text(px + near * z + 18, py + 92, f"{num(near * 2)} m", size=23, color=GREY)
    fig.text(px, py - length * z - 16, f"{num(far * 2)} m", size=23, color=GREY, anchor="middle")
    fig.text(px - reach * z, py + 40, "petit bord,\ncôté corps", size=23, color=GREY, anchor="start")
    return fig


def centre_masse():
    """Le centre de gravité et le palier, à trois moments du voyage."""
    fig = Figure(W, 560, "Place du centre de gravité par rapport au palier, à trois moments")
    states = (("A1", "Départ", "a1", P("corps.profondeur_fond")), ("A2", "Début de A2", "a2", 0), ("B", "Vol libre", "b", 0))
    slope = (RB - P("bouclier_carburant.rayon_avant")) / (P("arche.position_avant_bouclier_a1") - HALF_BODY)
    for i, (phase, title, key, hollow) in enumerate(states):
        cx = 285 + i * 588
        p = Profile(fig, cx, 245, 21.5)
        fig.badge(cx - 250, 26, phase, color=PHASES[phase], r=24)
        fig.text(cx - 214, 36, title, size=27, bold=True)
        front = P(f"arche.position_avant_bouclier_{key}")
        p.shield()
        p.petals(lit=phase != "B", hidden=False)
        p.ice(front, RB - slope * (front - HALF_BODY), hollow, cables=False)
        p.body(width=4)
        p.mast(tubes=False, width=1.8)
        x, y = p.at(0, 0)
        mass_x, _ = p.at(P(f"arche.position_centre_masse_{key}"), 0)
        low = 462
        for xx in (x, mass_x):
            fig.line(xx, y, xx, low + 12, stroke=INK, width=2)
        fig.circle(x, y, 11, fill="#fff", stroke=C["corolle"], width=6)
        fig.circle(mass_x, y, 15, fill="#fff", stroke=INK, width=3)
        for a in (0, 180):
            fig.poly([(mass_x, y)] + arc(mass_x, y, 15, a, a + 90, 8), fill=INK)
        fig.arrow(x, low, mass_x, low, width=3, head=14, both=True)
        fig.text(mass_x + 16, low + 9, f"{num(P(f'arche.position_centre_masse_{key}'))} m", size=25, bold=True)
    fig.circle(560, 530, 11, fill="#fff", stroke=C["corolle"], width=6)
    fig.text(584, 539, "palier", size=24)
    fig.circle(790, 530, 15, fill="#fff", stroke=INK, width=3)
    for a in (0, 180):
        fig.poly([(790, 530)] + arc(790, 530, 15, a, a + 90, 8), fill=INK)
    fig.text(816, 539, "centre de gravité de toute l'arche", size=24)
    return fig


def cage_ecureuil():
    """La cage d'écureuil et le palier, à l'échelle, avec le palier agrandi."""
    fig = Figure(W, 1170, "La cage d'écureuil entre le mât et le Moyeu, et le palier agrandi")
    k, cx, cy = .385, 790, 280
    at = lambda x, r: (cx + x * k, cy - r * k)
    cage, half = P("cage_ecureuil.rayon"), P("cage_ecureuil.longueur") / 2
    fig.rect(*at(-HALF_COL, COL), 2 * HALF_COL * k, 2 * COL * k, fill=C["fond"])
    for s in (1, -1):
        y = at(0, COL_AIR)[1] if s > 0 else at(0, -COL)[1]
        fig.rect(at(-HALF_COL, 0)[0], y, 2 * HALF_COL * k, (COL_AIR - COL) * k, fill=C["corps"])
        fig.rect(*at(-HUB_HALF, HUB_OUT if s > 0 else -HUB_IN), 2 * HUB_HALF * k, (HUB_OUT - HUB_IN) * k, fill=C["moyeu"])
    fig.text(*at(-900, 325), "Moyeu", size=27, color="#fff", bold=True, anchor="middle")
    # liaison à barreaux, au droit du palier
    for dx in (-22, 22):
        for s in (1, -1):
            fig.line(*at(dx, s * HUB_IN), *at(dx, s * 45), stroke=C["moyeu"], width=3)
    for r in range(60, int(HUB_IN), 22):
        for s in (1, -1):
            fig.line(*at(-22, s * r), *at(22, s * r), stroke=C["moyeu"], width=2)
    # mât
    for side in (1, -1):
        xs = [100 + i * 60 for i in range(32)]
        xs = [x for x in xs if x <= 2100]
        body = [(side * x, mast_radius(x) + TUBE / 2) for x in xs]
        fig.poly([at(side * 25, 10)] + [at(*q) for q in body] + [at(x, -r) for x, r in body[::-1]] + [at(side * 25, -10)], fill="#D8DEEE", stroke=C["mat"], width=3)
    rings = P("cage_ecureuil.position_anneaux")
    for s in (1, -1):
        fig.line(*at(-half, s * cage), *at(half, s * cage), stroke=CAGE, width=6, cap="butt")
        for ring in rings:
            side = 1 if ring > 0 else -1
            for lean in (-1, 1):
                foot = min(max(abs(ring) + lean * (COL - cage) * .9, HUB_HALF - 20), HALF_COL - 20)
                fig.line(*at(ring, s * cage), *at(side * foot, s * COL), stroke=ORANGE, width=4)
            fig.line(*at(ring, s * cage), *at(side * P("palier.ecart_bagues") / 2, -s * P("palier.diametre_bagues") / 2), stroke=INK, width=2)
            fig.line(*at(ring, s * (cage - 26)), *at(ring, s * (cage + 26)), stroke=INK, width=8, cap="butt")
        for side in (1, -1):
            fig.line(*at(side * (HUB_HALF - 30), s * (COL - 6)), *at(side * (HALF_COL - 10), s * (COL - 6)), stroke=ORANGE, width=9)
    fig.circle(cx, cy, 15, fill="#fff", stroke=C["corolle"], width=6)
    # étiquettes
    fig.text(20, 36, "Le tunnel central, à l'échelle", size=27, bold=True)
    fig.callout(*at(1720, 350), *at(1985, 420), "brides", size=24, gap=8)
    fig.callout(*at(1800, cage), *at(1985, 300), "anneaux", size=24, gap=8)
    fig.callout(*at(1100, -cage), *at(1040, -655), "cage : douze tiges".replace("douze", num(P("cage_ecureuil.nombre_tiges"))), size=24, anchor="middle", gap=0)
    fig.callout(*at(-1120, -165), *at(-1120, -655), "câbles du palier", size=24, anchor="middle", gap=0)
    fig.callout(*at(0, -150), *at(0, -655), "liaison à barreaux", size=24, anchor="middle", gap=0)
    fig.text(*at(-1700, -25), "mât", size=27, color=C["mat"], bold=True, anchor="middle")
    fig.callout(*at(1300, 523), *at(1985, 560), "paroi du tunnel", size=24, gap=8)
    # palier agrandi
    z, px, py = 6.2, W / 2, 910
    spot = lambda x, r: (px + x * z, py - r * z)
    fig.text(20, 620, "Le palier, agrandi", size=27, bold=True)
    fig.clip("palier", [(290, 695), (1450, 695), (1450, 1125), (290, 1125)])
    fig.rect(290, 695, 1160, 430, fill=C["fond"])
    fig.group(clip_path="url(#palier)")
    disc, ring_r, ring_x = P("palier.diametre") / 2, P("palier.diametre_bagues") / 2, P("palier.ecart_bagues") / 2
    for side in (1, -1):
        fig.poly([spot(side * 14, 8), spot(side * 100, 46), spot(side * 100, -46), spot(side * 14, -8)], fill="#D8DEEE", stroke=C["mat"], width=3, dash="12 9")
        for s in (1, -1):
            for ring in rings[len(rings) // 2:]:
                x1, r1 = side * ring, s * cage
                x2, r2 = side * ring_x, -s * ring_r
                share = (100 - ring_x) / (ring - ring_x)
                fig.line(*spot(x2, r2), *spot(x2 + (x1 - x2) * share, r2 + (r1 - r2) * share), stroke=INK, width=3)
            fig.line(*spot(side * ring_x, s * ring_r), *spot(0, 0), stroke=INK, width=3)
        fig.ellipse(*spot(side * ring_x, 0), 20, ring_r * z, stroke=INK, width=8)
    for i in range(P("palier.nombre_disques")):
        fig.rect(*spot((i - 1) * 7.5 - 2.5, disc), 5 * z, 2 * disc * z, fill=C["corolle"], stroke="#fff", width=2, radius=4)
    fig.end()
    fig.callout(*spot(0, disc - 2), px, 668, f"{num(P('palier.nombre_disques'))} disques, {num(2 * disc)} m de diamètre", size=24, anchor="middle", gap=0)
    fig.callout(px + ring_x * z + 20, py - 30, 1480, 790, f"bague,\n{num(2 * ring_r)} m de diamètre", size=24, gap=8)
    fig.callout(*spot(-57, -26.9), 272, 1010, "fin du mât,\nnon décrite", size=24, anchor="end", gap=8)
    fig.dim(px - ring_x * z, 1100, px + ring_x * z, 1100, f"{num(2 * ring_x)} m", size=24, offset=-12, halo=C["fond"])
    return fig


FIGURES = {f.__name__: f for f in (profil_fond, cotes_col, tourne_fixe, coriolis, trois_parois, raccord_fond, toron_maille, peignes,
                                   regimes_jet, direction_jets, mat, haubans_corolle, centre_masse, cage_ecureuil)}
