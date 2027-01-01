"""Schémas propres aux documents 10, 11, 12 et 18 : masses, chaleur, protection, liaisons.

Chaque fonction rend une Figure (outils/descriptif/svg.py). Les cotes et les valeurs viennent de docs/arche/parametres/.
"""
import math

from commun import COLORS as C, P
from profil import Profile
from svg import Figure, arc, person

METAL = "#8C979F"
HELIUM = "#8F7BD0"
CABIN = "#E3B800"          # câbles des navettes, jaune vif dans les récits
DANGER = "#9E2C17"


def fr(value, digits=0):
    """Nombre à la française : espace fine insécable pour les milliers, virgule décimale."""
    return f"{value:,.{digits}f}".replace(",", "\u202f").replace(".", ",")


def metres(value):
    return f"{fr(value)} m"


def angle_mark(fig, x, y, radius, start, end, label, color=C["encre"], gap=16, size=25):
    """Arc entre deux directions (degrés, sens trigonométrique) et sa valeur."""
    fig.poly(arc(x, y, radius, start, end), closed=False, stroke=color, width=2.4)
    middle = math.radians((start + end) / 2)
    fig.text(x + (radius + gap) * math.cos(middle), y - (radius + gap) * math.sin(middle) + 9, label,
             size=size, anchor="middle" if abs(math.cos(middle)) < .3 else "start" if math.cos(middle) > 0 else "end",
             color=color, bold=True, halo="#fff")


# --- 10. Masses et carburant -------------------------------------------------------------------------------------------

def masses_corps():
    fig = Figure(1740, 420, "Les masses du corps, par pièce puis par matière")
    scale, top, low, high = 84, 50, 190, 88
    fibre, tissue, channel = P("arche.masse_fibre_vegetale"), P("arche.masse_eau_constitutive"), P("arche.masse_eau_lumieres")
    sea, soil, frame = P("arche.masse_eau_oceanique"), P("arche.masse_sols"), P("arche.masse_bati")
    air = P("arche.masse_atmosphere")
    groups = [
        ("Parois", P("arche.masse_parois"),
         [("fibre végétale", fibre, C["corps_clair"], C["encre"]), ("eau des tissus", tissue, C["ocean"], "#fff"),
          ("eau des\ncanaux", channel, C["ocean"], "#fff")]),
        ("Océan et ce qu'il porte", P("arche.masse_ocean"),
         [("eau de l'océan", sea, C["ocean"], "#fff"), ("sols", soil, C["terre"], "#fff"), ("bâti", frame, "#3E4852", "#fff")]),
        ("Air", air, [("", air, C["ocean_clair"], C["encre"])]),
    ]
    x = 4
    for name, mass, parts in groups:
        width = mass * scale
        fig.rect(x, top, width - 5, high, radius=4, fill="#DDE3E8")
        if name == "Air":
            fig.text(x + (width - 5) / 2, top - 14, name, size=25, anchor="middle", bold=True)
            fig.text(x + (width - 5) / 2, top + 54, fr(mass, 1), size=24, anchor="middle", bold=True)
        else:
            fig.text(x + 18, top + 54, f"{name}, {fr(mass, 1 if mass % 1 else 0)} Gt", size=28, bold=True)
        total, left = sum(part[1] for part in parts), x
        for label, share, fill, text in parts:
            part_width = share * scale
            fig.rect(left, low, part_width - 5, 122, radius=4, fill=fill)
            middle = left + (part_width - 5) / 2
            if label:
                two = "\n" in label
                fig.text(middle, low + (34 if two else 48), label, size=24, anchor="middle", color=text)
                fig.text(middle, low + (104 if two else 88), fr(share, 1) + (" Gt" if part_width > 130 else ""), size=26, anchor="middle", color=text, bold=True)
            else:
                fig.text(middle, low + 72, fr(share, 1), size=24, anchor="middle", color=text, bold=True)
            left += part_width
        for edge in (x, x + total * scale - 5):
            fig.line(edge, top + high + 6, edge, low - 6, stroke=C["filet"], width=3)
        x += width
    fig.rect(4, 352, 30, 30, radius=4, fill=C["ocean"])
    fig.text(46, 377, f"eau, {fr(P('arche.masse_eau_corps'), 1)} Gt en tout", size=25)
    fig.text(1736, 377, "« Bâti » : plates-formes, Moyeu, mât et câbles", size=24, anchor="end", color=C["texte2"])
    return fig


def bouclier_cote():
    fig = Figure(1740, 860, "Coupe cotée du bouclier carburant au départ, au-dessus de l'axe")
    view = Profile(fig, 250, 690, 118)
    half = P("corps.longueur") / 2
    lodged, outside = P("bouclier_carburant.longueur_logee"), P("bouclier_carburant.longueur_exterieure")
    base, front_r, small = P("bouclier_carburant.rayon_base"), P("bouclier_carburant.rayon_avant"), P("bouclier_carburant.rayon_petit_bout")
    view.cx = 250 - 900 * view.k                       # le dessin commence un peu en arrière du fond du creux
    front = half + outside
    axis = view.at(0, 0)[1]
    fig.clip("bc-haut", [(0, 0), (1740, 0), (1740, axis + 1), (0, axis + 1)])
    fig.group(clip_path="url(#bc-haut)")
    view.body()
    view.ice(front=front, front_radius=front_r, hollow=lodged, cables=True)
    view.mast()
    fig.end()
    fig.line(0, axis, 1740, axis, stroke=C["texte2"], width=2, dash="24 8 4 8")
    fig.text(1736, axis + 34, "axe de l'arche", size=23, anchor="end", color=C["texte2"])
    fig.text(20, view.at(0, 2900)[1], "intérieur\ndu corps", size=27)
    # vide entre la glace et le fond bombé
    fig.callout(*view.at(3120, 2950), *view.at(2150, 4150), "vide", anchor="end", size=27, bold=True, halo=C["habitat"])
    fig.text(*view.at(6900, 2650), "glace d'eau", size=32, bold=True, anchor="middle")
    fig.text(view.at(6900, 0)[0], view.at(0, 2650)[1] + 42, f"{fr(P('bouclier_carburant.masse'))} Gt", size=28, anchor="middle")
    # inclinaison du flanc
    ex, ey = view.at(half, base)
    fig.line(ex, ey, ex + 560, ey, stroke=C["texte2"], width=2, dash="10 8")
    slope = P("bouclier_carburant.demi_angle_avant")
    angle_mark(fig, ex, ey, 430, 0, -slope, f"{fr(slope, 1)}°")
    # rayons
    x = view.at(half, 0)[0]
    fig.arrow(x, axis, x, ey, color=C["encre"], width=2.2, both=True)
    fig.text(x - 14, view.at(0, 2100)[1], metres(base), size=26, anchor="end", halo=C["glace"])
    x = view.at(front, 0)[0] + 36
    fig.dim(x, axis, x, view.at(0, front_r)[1], metres(front_r), size=26)
    x = view.at(half - lodged, 0)[0]
    fig.dim(x - 26, axis, x - 26, view.at(0, small)[1], metres(small), size=25, side="left", halo=C["habitat"])
    mid = view.at(7700, 0)[0]
    hole = P("bouclier_carburant.diametre_evidement") * 1000 / 2
    fig.callout(mid, view.at(0, hole * .74)[1], mid, view.at(0, 1050)[1], f"passage du mât, {fr(P('bouclier_carburant.diametre_evidement'))} km de diamètre",
                anchor="middle", size=25)
    # longueurs
    y = axis + 62
    for a, b, value in ((half - lodged, half, lodged), (half, front, outside)):
        fig.dim(view.at(a, 0)[0], y + 34, view.at(b, 0)[0], y + 34, metres(value), offset=-10, size=26)
    fig.dim(view.at(half - lodged, 0)[0], y + 92, view.at(front, 0)[0], y + 92, f"{metres(P('bouclier_carburant.longueur'))} en tout", offset=-10, size=26)
    return fig


def surgeneration():
    fig = Figure(1740, 490, "Du deutérium de l'accélération au bore 11 du freinage")
    fig.rect(0, 0, 1290, 490, radius=12, fill=C["fond"])
    fig.rect(1310, 0, 430, 490, radius=12, fill="#FBEDE9")
    fig.text(24, 46, "Pendant l'accélération", size=29, bold=True)
    fig.text(1334, 46, "Au freinage", size=29, bold=True)
    y = 205
    centers = [150, 480, 815, 1145, 1525]
    for a, b, label in ((0, 1, ""), (1, 2, "neutrons\nralentis"), (2, 3, ""), (3, 4, "")):
        fig.arrow(centers[a] + 98, y, centers[b] - 98, y, width=4.5, head=20)
        if label:
            fig.text((centers[a] + centers[b]) / 2, y - 52, label, size=23, anchor="middle")
    # 1. deutérium
    fig.circle(centers[0], y, 82, fill="#fff", stroke=C["glace_trait"], width=4)
    for dx in (-30, 30):
        fig.circle(centers[0] + dx, y, 28, fill=C["glace"], stroke=C["glace_trait"], width=3)
        fig.text(centers[0] + dx, y + 10, "D", size=27, anchor="middle", bold=True)
    # 2. boule de neige : la charge au centre, l'eau autour
    fig.circle(centers[1], y, 82, fill=C["glace"], stroke=C["glace_trait"], width=4)
    fig.circle(centers[1], y, 20, fill=C["corolle"])
    for k in range(6):
        a = math.radians(30 + 60 * k)
        fig.arrow(centers[1] + 27 * math.cos(a), y + 27 * math.sin(a), centers[1] + 72 * math.cos(a), y + 72 * math.sin(a), width=3, head=13)
    # 3. bouclier d'eau, bore 10
    fig.rect(centers[2] - 82, y - 82, 164, 164, radius=8, fill="#D5DBE0", stroke=C["bouclier_trait"], width=4)
    fig.text(centers[2], y + 13, "bore 10", size=29, anchor="middle", bold=True)
    # 4. bore 11
    fig.circle(centers[3], y, 82, fill="#fff", stroke=C["bouclier_trait"], width=4, dash="12 9")
    fig.text(centers[3], y + 13, "bore 11", size=29, anchor="middle", bold=True)
    # 5. fusion du freinage
    fig.circle(centers[4], y, 82, fill=C["corolle"])
    fig.text(centers[4], y - 4, "proton +\nbore 11", size=27, anchor="middle", color="#fff", bold=True)
    texts = [
        ("Deutérium brûlé", f"{fr(P('fusion.masse_deuterium_acceleration'), 1)} Gt", "tiré de la glace"),
        ("Boule de neige", "", "la fusion émet des\nneutrons, l'eau\nles ralentit"),
        ("Bouclier d'eau", f"{fr(P('bouclier_eau.masse_bore_10'), 1)} Gt de bore 10", "capture les neutrons"),
        ("Bore 11 obtenu", f"{fr(P('fusion.masse_bore_11_surgenere'), 1)} Gt", "si toutes les captures\nen donnent"),
        ("Fusion sans neutrons", f"{fr(P('fusion.masse_bore_11_freinage'), 1)} Gt de bore 11", "nécessaires"),
    ]
    for x, (title, value, detail) in zip(centers, texts):
        fig.text(x, 340, title, size=27, anchor="middle", bold=True)
        if value:
            fig.text(x, 378, value, size=26, anchor="middle")
        fig.text(x, 414 if value else 378, detail, size=23, anchor="middle", color=C["texte2"])
    x = (centers[2] + centers[3]) / 2
    fig.circle(x, y - 52, 24, fill="#fff", stroke=DANGER, width=4)
    fig.text(x, y - 42, "?", size=29, anchor="middle", color=DANGER, bold=True)
    fig.line(x, y - 78, x, 94, stroke=DANGER, width=2)
    fig.text(x, 80, "étape mise en doute par le projet", size=23, anchor="middle", color=DANGER)
    return fig


# --- 11. Énergie et chaleur --------------------------------------------------------------------------------------------

def circuit_centrale():
    fig = Figure(1740, 640, "La chaleur d'une centrale, du réacteur à l'eau des parois")
    y = 240
    # réacteur : tore de plasma et bobines
    fig.ellipse(165, y, 128, 84, stroke=C["corolle"], width=34)
    fig.ellipse(165, y, 128, 84, stroke="#F6B9A8", width=10)
    for k in range(10):
        a = math.radians(36 * k + 18)
        px, py = 165 + 128 * math.cos(a), y + 84 * math.sin(a)
        nx, ny = math.cos(a) / 128, math.sin(a) / 84
        size = math.hypot(nx, ny)
        nx, ny = nx / size * 29, ny / size * 29
        fig.line(px - nx, py - ny, px + nx, py + ny, stroke=C["encre"], width=8)
    fig.text(165, y + 10, "plasma", size=25, anchor="middle")
    fig.text(165, 388, "Réacteur", size=29, anchor="middle", bold=True)
    fig.text(165, 424, "des bobines recueillent\nle courant", size=23, anchor="middle", color=C["texte2"])
    fig.arrow(165, 118, 165, 62, color=C["soleil"], width=9, head=26)
    fig.text(192, 52, f"électricité, rendement {fr(P('centrale_fusion.rendement') * 100)} %", size=25)
    # trois échangeurs : deux fluides côte à côte, sans mélange
    boxes = [(460, HELIUM, "#F6B9A8", "hélium", "plasma frais", "1", "Hélium et hélium", "réchauffe\nle plasma frais"),
             (850, HELIUM, C["ocean_clair"], "hélium", "eau revenue", "2", "Hélium et eau",
              f"stérilise l'eau revenue\ndes parois, sous pression,\nvers {fr(P('centrale_fusion.temperature_sterilisation'))} °C"),
             (1240, C["ocean_clair"], C["ocean"], "eau stérilisée", "eau des parois", "3", "Eau et eau", "passe la chaleur\nà l'eau des parois")]
    width, half = 220, 86
    for x, upper, lower, first, second, number, title, detail in boxes:
        fig.rect(x, y - half, width, half - 4, radius=6, fill=upper)
        fig.rect(x, y + 4, width, half - 4, radius=6, fill=lower)
        fig.text(x + width / 2, y - 34, first, size=25, anchor="middle", color="#fff" if upper == HELIUM else C["encre"], bold=True)
        fig.text(x + width / 2, y + 56, second, size=25, anchor="middle", color="#fff" if lower == C["ocean"] else C["encre"], bold=True)
        for share in (.22, .5, .78):
            fig.arrow(x + width * share, y - 15, x + width * share, y + 19, color=C["corolle"], width=5, head=15)
        fig.badge(x + 20, 367 + 10, number, r=19)
        fig.text(x + 50, 388, title, size=27, bold=True)
        fig.text(x, 424, detail, size=23, color=C["texte2"])
    # circuit d'hélium, fermé
    top = y - half / 2
    fig.arrow(318, top, 454, top, color=HELIUM, width=6, head=20)
    fig.arrow(686, top, 844, top, color=HELIUM, width=6, head=20)
    fig.curve_arrow([(960, y - half - 4), (960, 92), (262, 92), (262, 158)], color=HELIUM, width=5, head=18, dash="14 9")
    fig.text(660, 78, "circuit d'hélium", size=24, anchor="middle", color="#6A55B0")
    # plasma frais vers le réacteur
    low = y + half / 2
    fig.arrow(454, low, 318, low, color=C["corolle"], width=5, head=18)
    # eau
    fig.curve_arrow([(1076, low), (1150, low), (1150, top), (1234, top)], color=C["ocean_clair"], width=7, head=20)
    fig.curve_arrow([(790, 575), (790, low), (844, low)], color=C["ocean_clair"], width=7, head=20)
    fig.text(790, 612, "eau revenue des parois", size=25, anchor="middle")
    fig.curve_arrow([(1466, low), (1610, low), (1610, 540)], color=C["ocean"], width=8, head=24)
    fig.text(1610, 580, "vers les parois,", size=25, anchor="middle")
    fig.text(1610, 612, f"à {fr(P('evacuation_chaleur.temperature_entree'))} °C", size=25, anchor="middle")
    return fig


def passerelle():
    fig = Figure(1740, 900, "Une passerelle accrochée sous l'écorce, vue en coupe")
    k, cx = 78, 760                                    # unités de dessin par mètre
    pitch, skin = P("toron.diametre") * k, P("epiderme.epaisseur") * k
    width, height = P("passerelle.largeur") * k, P("passerelle.hauteur") * k
    radius, cy = pitch / 2, 150
    centers = [cx + pitch * i for i in (-2, -1, 0, 1, 2)]
    left, right = 300, centers[-1] + radius - 40
    bottom = cy + radius                               # bas des torons
    fig.clip("ps-paroi", [(left, 0), (right, 0), (right, 900), (left, 900)])
    fig.group(clip_path="url(#ps-paroi)")
    for x in centers:                                  # écorce festonnée, puis torons
        fig.circle(x, cy, radius + skin, fill="#1C1C1E")
    fig.rect(left, 0, right - left, cy, fill="#1C1C1E")
    for row, shift in ((0, 0), (-1, .5)):
        for i in range(-3, 4):
            x, y = cx + pitch * (i + shift), cy + row * pitch * .866
            fig.circle(x, y, radius - 2, fill=C["corps_clair"], stroke=C["corps"], width=4)
            fig.circle(x, y, P("toron.diametre_canal") / 2 * k, fill=C["ocean_clair"], stroke=C["corps"], width=3)
    fig.end()
    floor = bottom + height
    x0, x1 = cx - width / 2, cx + width / 2
    for x in (x0, x1):                                 # attache à travers l'écorce, puis montant
        fig.line(x, cy + radius * .35, x, floor, stroke=METAL, width=11, cap="butt")
    slat = width / 12
    for i in range(12):                                # plancher à claire-voie, parcouru par l'eau
        fig.rect(x0 + i * slat + 4, floor, slat - 8, 24, radius=3, fill=METAL)
        fig.circle(x0 + (i + .5) * slat, floor + 12, 7, fill=C["ocean_clair"])
    person(fig, cx - 50, floor, 1.75 * k, color=C["encre"])
    fig.dim(x0, floor + 66, x1, floor + 66, f"{fr(P('passerelle.largeur'), 1)} m", offset=40, size=26)
    fig.dim(x1 + 70, bottom, x1 + 70, floor, f"{fr(P('passerelle.hauteur'), 1)} m", size=26)
    fig.line(cx, bottom, x1 + 82, bottom, stroke=C["texte2"], width=1.8, dash="8 7")
    fig.line(x1, floor, x1 + 82, floor, stroke=C["texte2"], width=1.8, dash="8 7")
    # sens
    fig.arrow(70, 330, 70, 130, width=6, head=24)
    fig.text(14, 372, "vers l'axe", size=27, bold=True)
    fig.arrow(70, 590, 70, 790, width=6, head=24)
    fig.text(14, 560, "vers l'espace", size=27, bold=True)
    fig.text(14, 832, "la rotation rejette\ntout de ce côté", size=24, color=C["texte2"])
    # étiquettes
    fig.callout(centers[1], bottom + skin * .5, centers[1] - 70, 500, "épiderme noir", anchor="end", size=26)
    fig.callout(centers[3] + 40, cy + 110, centers[3] + 150, 440, "toron de la paroi", size=26)
    fig.callout(x1, bottom - 30, centers[3] + 150, 510, "attache, à travers l'épiderme", size=26)
    fig.callout(x1, floor - 80, centers[3] + 150, 580, "montant d'aluminium", size=26)
    fig.callout(x1 - slat * 1.5, floor + 12, centers[3] + 150, 740, "plancher à claire-voie,\noù l'eau circule", size=26)
    fig.text(cx, 868, "vide", size=30, anchor="middle", bold=True, color=C["texte2"])
    return fig


# --- 12. Protection et risques -----------------------------------------------------------------------------------------

def bouclier_eau():
    fig = Figure(1740, 900, "Le bouclier d'eau, entre la corolle et le corps : demi-coupe")
    view = Profile(fig, 1440, 830, 92)
    half, body = P("corps.longueur") / 2, P("corps.rayon")
    skirt_x, skirt_r = P("arche.position_bord_jupe"), P("arche.rayon_bord_jupe")
    cone_x, cone_r = P("arche.position_cone_arriere"), P("arche.rayon_cone_arriere")
    tip_x, tip_r = P("arche.position_bord_corolle"), P("arche.rayon_hors_tout")
    axis = view.at(0, 0)[1]
    fig.clip("be-haut", [(0, 0), (1740, 0), (1740, axis + 1), (0, axis + 1)])
    fig.group(clip_path="url(#be-haut)")
    view.body()
    view.mast()
    fig.end()
    fig.line(0, axis, 1740, axis, stroke=C["texte2"], width=2, dash="24 8 4 8")
    hinge = view.at(-half, body)
    # limite de l'ombre : du bout des pétales au bord avant du corps
    slope = (tip_r - body) / (half - tip_x)
    far = 2900
    fig.line(*view.at(tip_x, tip_r), *view.at(far, tip_r - slope * (far - tip_x)), stroke=C["corolle"], width=3, dash="14 10")
    fig.text(*view.at(-700, 6750), f"limite de l'ombre, {fr(P('arche.angle_cone_ombre'))}°", size=26, color=DANGER)
    for (x, r), color, width in (((tip_x, tip_r), C["corolle"], 15), ((cone_x, cone_r), C["bouclier"], 15), ((skirt_x, skirt_r), C["bouclier"], 15)):
        fig.line(*hinge, *view.at(x, r), stroke=color, width=width, cap="round")
    # parallèle à l'axe, pour lire les angles
    fig.line(*hinge, hinge[0] - 480, hinge[1], stroke=C["texte2"], width=2, dash="10 8")
    petal, skirt, cone = P("corolle.angle_axe"), P("bouclier_eau.inclinaison_jupe"), P("bouclier_eau.inclinaison_cone")
    angle_mark(fig, *hinge, 330, 180, 180 + cone, f"{fr(cone)}°")
    angle_mark(fig, *hinge, 300, 180 - petal, 180, f"{fr(petal)}°")
    angle_mark(fig, *hinge, 190, 180 - skirt, 180 - petal, f"{fr(P('bouclier_eau.angle_jupe_corolle'))}°")
    # noms
    def along(x, r, share, offset):
        px, py = view.at(-half + (x + half) * share, body + (r - body) * share)
        return px, py + offset
    fig.text(view.at(tip_x, 0)[0] - 24, view.at(0, tip_r)[1] + 10, "pétales", size=30, anchor="end", bold=True, color=DANGER)
    fig.callout(*along(skirt_x, skirt_r, .72, 0), *view.at(-4300, 7500), f"jupe, à {fr(skirt)}° de l'axe", size=30, bold=True)
    fig.text(*along(cone_x, cone_r, .8, -44), "cône arrière", size=30, anchor="end", bold=True)
    fig.text(*view.at(-1900, 3000), "corps", size=30, bold=True)
    fig.text(*view.at(-4900, 1350), "face arrière\nà l'abri", size=25, anchor="middle", color=C["texte2"])
    # rayons
    for x, r, side in ((skirt_x, skirt_r, None), (cone_x, cone_r, None), (tip_x, tip_r, "left")):
        px = view.at(x, 0)[0]
        fig.arrow(px, axis, px, view.at(0, r)[1] + 10, color=C["texte2"], width=2, head=13, both=True)
    fig.text(view.at(skirt_x, 0)[0] + 12, view.at(0, 1900)[1], metres(skirt_r), size=25, halo="#fff")
    fig.text(view.at(cone_x, 0)[0] + 14, view.at(0, 330)[1], metres(cone_r), size=25, halo="#fff")
    fig.text(view.at(tip_x, 0)[0] - 14, view.at(0, 5300)[1], metres(tip_r), size=25, anchor="end", halo="#fff")
    fig.text(1736, axis + 34, "axe", size=23, anchor="end", color=C["texte2"])
    fig.arrow(1500, axis + 42, 1640, axis + 42, width=4, head=18)
    fig.text(1486, axis + 51, "vers l'avant", size=24, anchor="end")
    return fig


# --- 18. Liaisons et vaisseaux annexes ---------------------------------------------------------------------------------

def rate(value):
    return f"{fr(value / 1e6)} Mbit/s" if value >= 1e6 else f"{fr(value / 1e3)} kbit/s"


def faisceau():
    fig = Figure(1740, 560, "Le faisceau s'élargit et le débit baisse avec la distance")
    x0, unit, y = 130, 138, 235
    spread = 15.5                                      # demi-largeur dessinée par année-lumière, très exagérée
    reach = P("communications.delai_aller")            # années-lumière jusqu'à Epsilon Eridani
    paint = fig.gradient("fa", [(0, "#D9472B", .75), (1, "#D9472B", .12)], 0, 0, 1, 0)
    fig.poly([(x0, y - 3), (x0 + reach * unit, y - reach * spread), (x0 + reach * unit, y + reach * spread), (x0, y + 3)], fill=paint)
    fig.poly([(x0 + 2, y), (x0 - 34, y - 17), (x0 - 34, y + 17)], fill=C["corps"])
    fig.text(x0 - 20, y - 76, "arche", size=27, anchor="middle", bold=True)
    fig.text(x0 - 20, y - 42, rate_power(), size=24, anchor="middle", color=C["texte2"])
    base = 440
    fig.line(x0, base, x0 + reach * unit + 10, base, stroke=C["filet"], width=3)
    stops = [(1, P("communications.debit_1al"), ""), (P("proxima.distance"), P("communications.debit_proxima"), "Proxima"),
             (reach, P("communications.debit_destination"), "Epsilon Eridani")]
    for distance, flow, name in stops:
        x, r = x0 + distance * unit, distance * spread
        fig.ellipse(x, y, 5 + r * .11, r, stroke=C["corolle"], width=3, fill="#fff", opacity=.75)
        fig.circle(x, y, 6, fill=C["ocean"])
        fig.line(x, y + r + 8, x, base + 10, stroke=C["texte2"], width=1.8, dash="6 6")
        anchor = "end" if distance == reach else "middle"
        tx = x + 20 if distance == reach else x
        fig.text(tx, base + 44, f"{fr(distance, 2 if distance % .5 else 1 if distance % 1 else 0)} année{'s' if distance >= 2 else ''}-lumière" + (f", {name}" if name else ""), size=24, anchor=anchor, color=C["texte2"])
        fig.text(tx, base + 84, rate(flow), size=31, anchor=anchor, bold=True)
    x = x0 + P("proxima.distance") * unit
    fig.callout(x, y, x + 120, 60, "récepteur : un hectare, le même à chaque distance", size=25, color=C["ocean"])
    return fig


def rate_power():
    return f"{fr(P('communications.puissance'))} MW"


def lentille():
    fig = Figure(1740, 500, "Le Soleil comme lentille entre l'arche et la station relais")
    y, sun, r = 205, 640, 74
    unit = 1.2
    focus, relay = sun + P("lentille.distance_min") * unit, sun + P("lentille.distance_relais") * unit
    fig.line(focus, y, 1730, y, stroke=C["soleil"], width=26, cap="butt", opacity=.45)
    graze = r + 16
    for sign in (1, -1):
        fig.poly([(96, y), (sun, y - sign * graze), (relay - 16, y)], closed=False, stroke=C["corolle"], width=4)
        fig.arrow(330, y - sign * graze * (330 - 96) / (sun - 96), 372, y - sign * graze * (372 - 96) / (sun - 96), color=C["corolle"], width=4, head=20)
    fig.line(96, y, 1730, y, stroke=C["texte2"], width=1.8, dash="6 9")
    fig.circle(sun, y, r, fill=C["soleil"])
    fig.text(sun, y + 11, "Soleil", size=29, anchor="middle", bold=True)
    fig.text(sun, y - graze - 24, "la masse du Soleil courbe les ondes", size=25, anchor="middle")
    fig.poly([(104, y), (40, y - 24), (40, y + 24)], fill=C["corps"])
    fig.text(20, y - 46, "arche", size=29, bold=True)
    fig.text(20, y + 66, "à des années-\nlumière", size=24, color=C["texte2"])
    for dx in (0, 14):                                 # distance coupée
        fig.line(228 + dx, y + 64, 244 + dx, y - 64, stroke="#fff", width=9)
    # station relais
    fig.poly(arc(relay - 46, y, 46, -62, 62), closed=False, stroke=C["encre"], width=8)
    fig.circle(relay - 26, y, 8, fill=C["encre"])
    fig.text(relay + 10, y - 70, "station relais", size=29, anchor="middle", bold=True)
    # Terre, près du Soleil
    ex, ey = sun + 150, y + 150
    fig.circle(ex, ey, 17, fill=C["ocean"])
    fig.text(ex - 30, ey + 10, "Terre", size=27, anchor="end", bold=True)
    fig.arrow(relay - 10, y + 48, ex + 28, ey - 4, color=C["ocean"], width=3.5, head=18, dash="14 9")
    fig.text((relay + ex) / 2 + 30, ey + 12, "liaison ordinaire", size=25, color=C["ocean"])
    # distances au Soleil
    for x, value, yy, label in ((focus, P("lentille.distance_min"), 415, "au moins "), (relay, P("lentille.distance_relais"), 470, "")):
        fig.line(x, y + 20, x, yy + 9, stroke=C["texte2"], width=1.6, dash="5 6")
        fig.dim(sun, yy, x, yy, f"{label}{fr(value)} UA", offset=9, size=25)
    fig.line(sun, y + r + 6, sun, 480, stroke=C["texte2"], width=1.6, dash="5 6")
    return fig


def face_avant():
    fig = Figure(1400, 880, "La face avant du bouclier de glace, vue de face")
    k, cx, cy = .104, 440, 440
    front = P("bouclier_carburant.rayon_avant")
    fig.circle(cx, cy, front * k, fill=C["glace"], stroke=C["glace_trait"], width=4)
    count, ring, size = P("proue.telescopes_nombre"), P("proue.telescopes_rayon_cercle"), P("proue.telescopes_diametre_trace")
    dishes, dish_ring, dish = P("radar.nombre_dessine"), P("radar.rayon_cercle"), P("radar.diametre")
    for radius in (ring, dish_ring):
        fig.circle(cx, cy, radius * k, stroke=C["glace_trait"], width=2, dash="8 8")
    for i in range(12):                                # haubans, du bord de la face vers la sphère
        a = math.radians(30 * i + 15)
        fig.line(cx, cy, cx + front * k * math.cos(a), cy - front * k * math.sin(a), stroke=C["texte2"], width=1.8)

    def place(i, total, radius, shift=0.):
        a = math.radians(360 * i / total + shift)
        return cx + radius * k * math.cos(a), cy - radius * k * math.sin(a)
    for i in range(count):
        x, y = place(i, count, ring)
        fig.circle(x, y, size / 2 * k, fill="#EEF3F6", stroke=C["encre"], width=3)
        fig.circle(x, y, size * .07 * k, fill=C["encre"])
    for i in range(dishes):
        fig.circle(*place(i, dishes, dish_ring), dish / 2 * k, fill=C["corolle"], stroke="#fff", width=2)
    fig.circle(cx, cy, P("bouclier_carburant.diametre_evidement") * 500 * k, fill="#fff", stroke=C["glace_trait"], width=3)
    for i in range(12):
        a = math.radians(30 * i + 15)
        fig.line(cx, cy, cx + 500 * k * math.cos(a), cy - 500 * k * math.sin(a), stroke=C["texte2"], width=1.8)
    fig.circle(cx, cy, P("proue.sphere_rayon") * k, fill=C["encre"])
    lx = 920
    x, y = place(1, count, ring)
    fig.callout(x + 30, y - 30, lx, 150, f"{count} télescopes\nde {metres(size)}", size=28, bold=True)
    x, y = place(0, dishes, dish_ring)
    fig.callout(x, y, lx, 330, f"{dishes} paraboles radar\nde {metres(dish)}", size=28, bold=True)
    fig.callout(cx, cy, lx, 520, "sphère des métaux,\nloin devant, au bout du mât", size=28, bold=True)
    fig.callout(*place(0, 1, 3600, -45), lx, 690, "haubans, du bord de la glace\nà la sphère", size=28)
    fig.text(lx + 10, 820, f"Rayon de la face au départ : {metres(front)}", size=26, color=C["texte2"])
    return fig


def crabe():
    fig = Figure(1740, 590, "Changer de route en crabe : l'arche glisse de côté sans tourner")
    places = [(190, 140), (690, 205), (1120, 325), (1560, 390)]
    route = [(20, 140), (560, 140)]
    for i in range(41):                                # raccord arrondi entre les deux segments parallèles
        t = i / 40
        route.append((560 + 740 * t, 140 + 250 * (3 * t * t - 2 * t ** 3)))
    route += [(1300, 390), (1735, 390)]
    places[1] = (745, 140 + 250 * (3 * .25 ** 2 - 2 * .25 ** 3))
    places[2] = (1115, 140 + 250 * (3 * .75 ** 2 - 2 * .75 ** 3))
    fig.curve_arrow(route, color=C["ocean"], width=5, head=24, dash="18 11")
    for i, (x, y) in enumerate(places):
        fig.line(x - 170, y, x + 170, y, stroke=C["encre"], width=1.8, dash="22 7 4 7")
        view = Profile(fig, x, y, 10)
        view.petals(hidden=False)
        view.shield(opacity=.9)
        view.solid_body()
        view.ice(front=5840, hollow=0, cables=False)
        view.mast(tubes=False, width=1.5)
    x, y = places[0]
    fig.arrow(x - 60, y - 105, x + 70, y - 105, color=C["corolle"], width=8, head=26)
    fig.text(x, y + 138, "la poussée suit l'axe", size=26, anchor="middle")
    x, y = places[1]
    fig.arrow(x - 60, y - 118, x + 72, y - 92, color=C["corolle"], width=8, head=26)
    fig.text(x - 20, y + 148, "la poussée s'incline un peu", size=26, anchor="middle")
    x, y = places[2]
    fig.text(x + 20, y - 140, "l'arche glisse de côté, son axe\nreste parallèle à lui-même", size=26, anchor="middle")
    x, y = places[3]
    fig.text(x + 10, y + 138, "route décalée,\nparallèle à la première", size=26, anchor="middle")
    return fig


def trajet_navette():
    fig = Figure(1740, 1070, "Le trajet d'une navette de service, du quai au Moyeu")
    view = Profile(fig, 1500, 970, 118)
    half, body = P("corps.longueur") / 2, P("corps.rayon")
    skirt_x, skirt_r = P("arche.position_bord_jupe"), P("arche.rayon_bord_jupe")
    cone_x, cone_r = P("arche.position_cone_arriere"), P("arche.rayon_cone_arriere")
    tip_x, tip_r = P("arche.position_bord_corolle"), P("arche.rayon_hors_tout")
    axis = view.at(0, 0)[1]
    hub = P("moyeu.longueur") / 2
    fig.clip("tn-haut", [(0, 0), (1740, 0), (1740, axis + 1), (0, axis + 1)])
    fig.group(clip_path="url(#tn-haut)")
    view.body()
    view.hub()
    view.mast()
    hinge = view.at(-half, body)
    fig.line(*hinge, *view.at(tip_x, tip_r), stroke=C["corolle"], width=14)
    fig.line(*hinge, *view.at(cone_x, cone_r), stroke=C["bouclier"], width=14)
    fig.line(*hinge, *view.at(skirt_x, skirt_r), stroke=C["bouclier"], width=14)
    fig.end()
    fig.line(0, axis, 1740, axis, stroke=C["texte2"], width=2, dash="24 8 4 8")
    # montée, du côté de l'ombre
    shift = 210
    length = math.hypot(skirt_x + half, skirt_r - body)
    nx, ny = (skirt_r - body) / length, -(skirt_x + half) / length
    low, high = (-half + nx * shift, body + ny * shift), (skirt_x + nx * shift, skirt_r + ny * shift)
    fig.arrow(*view.at(*low), *view.at(*high), color=C["encre"], width=11, head=34)
    fig.arrow(*view.at(*low), *view.at(*high), color=CABIN, width=6, head=26)
    # lignes vers le mât, entre le corps et le bouclier d'eau
    lane = -half - 170
    start, end = view.at(lane, body - 480), view.at(lane, 205)
    fig.arrow(*start, *end, color=C["encre"], width=11, head=34)
    fig.arrow(*start, *end, color=CABIN, width=6, head=26)
    tube = (view.at(lane, 95), view.at(-hub - 60, 95))
    fig.arrow(*tube[0], *tube[1], color=C["encre"], width=11, head=34)
    fig.arrow(*tube[0], *tube[1], color=CABIN, width=6, head=26)
    fig.arrow(*view.at(-hub + 40, 110), *view.at(-hub + 40, 330), color=C["encre"], width=5, head=18)
    # noms des pièces
    fig.text(view.at(tip_x, 0)[0] - 24, view.at(0, tip_r)[1] + 24, "corolle", size=29, bold=True, color=DANGER, anchor="end")
    fig.text(*view.at(-8700, 3350), "bouclier d'eau", size=29, bold=True, anchor="end")
    fig.text(*view.at(-2300, 3300), "intérieur\ndu corps", size=27)
    fig.text(*view.at(-250, 560), "Moyeu", size=28, bold=True, color="#136560", halo=C["habitat"])
    # pastilles
    fig.badge(view.at(*low)[0] + 48, view.at(*low)[1] - 12, 1, r=22)
    mid = ((low[0] + high[0]) / 2 + 330, (low[1] + high[1]) / 2 + 190)
    fig.badge(*view.at(*mid), 2, r=22)
    fig.badge(view.at(*high)[0] + 42, view.at(*high)[1] - 24, 3, r=22)
    fig.badge(view.at(lane, 0)[0] - 48, view.at(0, 2500)[1], 4, r=22)
    fig.badge(view.at(lane, 0)[0] - 48, view.at(0, 330)[1], 5, r=22)
    fig.badge(view.at(-3250, 0)[0], view.at(0, 480)[1], 6, r=22)
    fig.badge(view.at(-hub, 0)[0] - 34, view.at(0, 640)[1], 7, r=22)
    # cotes
    fig.text(view.at(*mid)[0] + 36, view.at(*mid)[1] + 10, metres(P("navette.trajet_bouclier")), size=26)
    fig.dim(view.at(-half, 0)[0], axis + 52, view.at(-hub, 0)[0], axis + 52, metres(half - hub), offset=-10, size=26)
    fig.text(20, axis + 62, "D'après les récits, reporté sur l'arche actuelle", size=26, color=C["texte2"])
    return fig


def sondes():
    fig = Figure(1740, 620, "Les sondes éclaireuses, à la base du cône de danger")
    x0, base, second, y, spread = 90, 1330, 1000, 285, 215
    slope = spread / (base - x0)
    paint = fig.gradient("so", [(0, C["ocean_clair"], .9), (1, C["ocean_clair"], .3)], 0, 0, 1, 0)
    fig.poly([(x0, y), (base, y - spread), (base, y + spread)], fill=paint)
    fig.poly([(x0 + 6, y), (x0 - 54, y - 20), (x0 - 54, y + 20)], fill=C["corps"])
    fig.text(x0 - 54, y - 44, "arche", size=28, bold=True)
    for x, count, color, r in ((base, 7, C["ocean"], 42), (second, 5, "#5E8FBE", 0)):
        reach = slope * (x - x0)
        for i in range(count):
            py = y + reach * (-1 + (2 * i + 1) / count)
            if r:                                       # zones de détection qui se chevauchent
                fig.ellipse(x + 16, py, 26, r, fill=C["ocean_clair"], stroke=C["ocean"], width=2, opacity=.6)
            fig.poly([(x + 14, py), (x - 12, py - 10), (x - 12, py + 10)], fill=color, stroke="#fff", width=1.5)
    fig.text(base, y - spread - 28, "première ligne", size=27, anchor="middle", bold=True)
    fig.text(second, y - slope * (second - x0) - 40, "seconde ligne", size=27, anchor="middle", bold=True)
    fig.text(base + 70, y - 20, "elle détecte, tire,\nsuit les débris et\nalerte la seconde", size=25)
    fig.text(second - 34, y - 4, "sondes légères\net nerveuses", size=25, anchor="end")
    # corps qui dérive de côté
    fig.circle(1490, 560, 13, fill=C["terre"])
    fig.arrow(1484, 545, 1420, 400, color=C["terre"], width=4, head=20)
    fig.text(1515, 556, f"corps qui dérive,\n{fr(P('cone_danger.vitesse_transverse'))} km/s", size=25)
    fig.dim(x0, 560, base, 560, f"chemin parcouru pendant une manœuvre d'évitement : {fr(P('cone_danger.longueur_vol_libre') / 1e6)} millions de km", offset=-14, size=26)
    return fig


FIGURES = {
    "masses_corps": masses_corps,
    "bouclier_cote": bouclier_cote,
    "surgeneration": surgeneration,
    "circuit_centrale": circuit_centrale,
    "passerelle": passerelle,
    "bouclier_eau": bouclier_eau,
    "faisceau": faisceau,
    "lentille": lentille,
    "face_avant": face_avant,
    "crabe": crabe,
    "trajet_navette": trajet_navette,
    "sondes": sondes,
}
