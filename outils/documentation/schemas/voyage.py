"""Figures propres à la documentation : chantier, voyage, arrivée, variantes et chronologie (documents 13, 14, 16, 19 et 20)."""
import math
from functools import lru_cache

import yaml

from commun import COLORS as C, PARAM_DIR, P
from figures_vie import PHASES
from profil import LB, RB, Profile
from svg import GREY, INK, RULE, Figure, arc, person, tree

W = 1740
CARBON = "#3D4751"                                      # pièces de carbone, comme dans la figure « extraction »


@lru_cache(maxsize=None)
def history(identifier):
    """Valeurs antérieures d'un paramètre : liste de (date, valeur), dans l'ordre du fichier."""
    for path in sorted(PARAM_DIR.glob("*.yaml")):
        for item in yaml.safe_load(path.read_text(encoding="utf-8"))["parametres"]:
            if item["id"] == identifier:
                return [(entry["date"], entry["valeur"]) for entry in item.get("historique", [])]
    raise KeyError(identifier)


def past(identifier, date):
    """Dernière valeur qu'avait un paramètre à une date de son historique."""
    return [value for when, value in history(identifier) if when.startswith(date)][-1]


def fr(value):
    """Nombre à la française : virgule, espace des milliers."""
    text = f"{value:,.2f}".rstrip("0").rstrip(".") if isinstance(value, float) else f"{value:,}"
    return text.replace(",", "\u00a0").replace(".", ",")


# ---------------------------------------------------------------- document 13

def camp_de_base():
    """Le Camp de base : l'ensemble à l'échelle, puis ses pièces agrandies."""
    fig = Figure(W, 900, "Le Camp de base : deux serres tournent autour d'un petit moyeu")
    radius, width, length, height = P("camp_de_base.rayon"), P("camp_de_base.module_diametre"), P("camp_de_base.module_longueur"), P("camp_de_base.module_hauteur")
    hub = P("camp_de_base.moyeu_diametre")
    leaf, glass = C["vegetal"], "#DDEFF3"

    # l'ensemble, à l'échelle
    k, cx, cy = 3.1, W / 2, 190
    for start, end in ((-9, 9), (171, 189)):
        fig.poly(arc(cx, cy, radius * k, start, end), closed=False, stroke=GREY, width=2, dash="10 9")
    for sign in (1, -1):
        fig.line(cx - radius * k, cy + sign * width / 2 * k, cx + radius * k, cy + sign * width / 2 * k, stroke=CARBON, width=2)
        x = cx + sign * radius * k
        fig.path(f"M{x},{cy - width / 2 * k} A{height * k},{width / 2 * k} 0 0 {0 if sign > 0 else 1} {x},{cy + width / 2 * k} Z", fill=leaf, stroke=INK, width=1.5)
        fig.line(x, cy - width / 2 * k, x, cy + width / 2 * k, stroke=C["terre"], width=6, cap="butt")
    fig.circle(cx, cy, hub / 2 * k, fill="#BCC5CC", stroke=INK, width=2)
    fig.text(cx, 60, "moyeu : on y accoste", size=25, anchor="middle")
    fig.line(cx, 72, cx, cy - 16, stroke=INK, width=1.8)
    fig.text(cx - radius * k + 90, 60, "module", size=25, anchor="middle")
    fig.line(cx - radius * k + 90, 72, cx - radius * k + 10, cy - 18, stroke=INK, width=1.8)
    fig.text(cx + radius * k - 90, 60, "module", size=25, anchor="middle")
    fig.line(cx + radius * k - 90, 72, cx + radius * k - 10, cy - 18, stroke=INK, width=1.8)
    fig.text(cx - radius * k / 2, cy - 30, "deux câbles parallèles", size=24, anchor="middle", color=GREY)
    fig.text(cx + radius * k / 2, cy - 30, f"un tour en {P('camp_de_base.periode_rotation')} s", size=24, anchor="middle", color=GREY)
    for sign in (1, -1):        # sens de rotation : les deux modules tournent ensemble
        fig.curve_arrow(arc(cx, cy, radius * k + 26, 90 - sign * 90 - 3, 90 - sign * 90 + 7, 12), color=INK, width=3, head=14)
    fig.dim(cx, cy + 66, cx + radius * k, cy + 66, f"{radius} m", offset=-12)
    fig.dim(cx - radius * k, cy + 66, cx, cy + 66, f"{radius} m", offset=-12)

    # les pièces, à une même échelle plus grande
    fig.line(0, 322, W, 322, stroke=RULE, width=2)
    fig.text(0, 366, "Les pièces, agrandies dix fois", size=27, bold=True)
    k = 31
    floor = 760
    # moyeu, de face
    x, y = 180, floor - hub / 2 * k
    for sign in (1, -1):
        fig.line(x - 180, y + sign * hub / 2 * k, x + 180, y + sign * hub / 2 * k, stroke=CARBON, width=5)
    fig.circle(x, y, hub / 2 * k, fill="#D5DBE0", stroke=INK, width=4)
    for sign in (1, -1):
        fig.rect(x - 34, y + sign * hub / 2 * k - 15, 68, 30, fill="#fff", stroke=INK, width=3, radius=5)
    fig.circle(x, y, 20, fill="#fff", stroke=INK, width=3)
    fig.text(x, y + 58, "accostage", size=22, anchor="middle")
    fig.text(x, y - hub / 2 * k + 48, "sas", size=22, anchor="middle")
    fig.text(x, y + hub / 2 * k - 26, "sas", size=22, anchor="middle")
    # module vu en bout, plancher en bas
    x = 560
    half = width / 2 * k
    for sign in (1, -1):
        fig.line(x + sign * half, floor, x + sign * half, 440, stroke=CARBON, width=5)
    fig.poly(arc(x, floor, half, 0, 180), fill=glass, stroke=INK, width=4)
    soil = P("camp_de_base.sol_epaisseur") / 100 * k
    fig.rect(x - half, floor - soil, 2 * half, soil, fill=C["terre"])
    fig.line(x - half - 2, floor + 2, x + half + 2, floor + 2, stroke=INK, width=7, cap="butt")
    tree(fig, x - 58, floor - soil, 72)
    tree(fig, x + 66, floor - soil, 62)
    person(fig, x + 4, floor - soil, 1.7 * k)
    fig.arrow(x, floor - half - 26, x, 440, color=GREY, width=3)
    fig.text(x + 14, 476, "vers\nle moyeu", size=22, color=GREY)
    # module vu de côté
    x0, span = 744, length * k
    fig.rect(x0, floor - half, span, half, fill=glass, stroke=INK, width=4, radius=3)
    fig.rect(x0 + 2, floor - soil, span - 4, soil, fill=C["terre"])
    fig.line(x0 - 2, floor + 2, x0 + span + 2, floor + 2, stroke=INK, width=7, cap="butt")
    for i in range(11):
        tree(fig, x0 + 52 + i * 88, floor - soil, (70, 54, 80, 62, 46)[i % 5])
    for share in (.17, .43, .78):
        person(fig, x0 + span * share, floor - soil, 1.7 * k)
    fig.dim(x0, floor - half - 26, x0 + span, floor - half - 26, f"{length} m", offset=-12)
    fig.dim(x - half, floor + 40, x + half, floor + 40, f"{width} m", offset=38)
    fig.text(180, floor + 76, f"{hub} m de diamètre", size=23, anchor="middle", color=GREY)
    fig.text(x0 + span / 2, floor + 40, "plancher plat, du côté extérieur", size=24, anchor="middle")
    for centre, label in ((180, "Le moyeu, de face"), (560, "Un module, en bout"), (x0 + span / 2, "Le même module, de côté")):
        fig.text(centre, 882, label, size=26, bold=True, anchor="middle")
    return fig


def parois_etirement():
    """Coupe du corps à trois âges : les torons s'allongent, les peignes s'écartent."""
    fig = Figure(W, 660, "Comment le corps s'élargit : les torons s'allongent et écartent les peignes")
    combs, comb_width, comb_height = 16, 22, 58
    stages = [(200, 72, "Au départ", "peignes serrés"), (640, 145, "En grandissant", "les torons s'allongent"), (1230, 240, "Adulte", "la tension arrête la croissance")]
    cy = 285
    for x, radius, title, note in stages:
        for shift in (-18, 0, 18):                      # les torons : trois rangs figurés
            fig.circle(x, cy, radius + shift, stroke=C["corps_clair"], width=13)
        for i in range(combs):
            turn = 360 * i / combs + 11.25
            fig.group(transform=f"translate({x} {cy}) rotate({turn:.2f})")
            inner = radius - comb_height / 2
            # au départ, la largeur est celle de la place disponible : les peignes se touchent
            room = min(comb_width, 2 * math.pi * inner / combs + 3)
            fig.poly([(-room / 2, -inner), (room / 2, -inner), (comb_width / 2, -inner - comb_height), (-comb_width / 2, -inner - comb_height)],
                     fill=CARBON, stroke="#fff", width=1.5)
            fig.end()
        fig.text(x, 606, title, size=28, bold=True, anchor="middle")
        fig.text(x, 640, note, size=24, anchor="middle", color=GREY)
    for x1, x2 in ((325, 440), (835, 945)):
        fig.arrow(x1, cy, x2, cy, color=C["vegetal"], width=8, head=28)
    # étiquettes sur l'arche adulte
    x, radius = 1230, 240
    a = math.radians(33.75)
    fig.callout(x + radius * math.cos(a), cy - radius * math.sin(a), 1520, 90, "peigne,\nen carbone", size=25)
    a = math.radians(0)
    fig.callout(x + radius * math.cos(a), cy, 1520, cy - 20, "toron,\nbois vivant", size=25)
    return fig


def mineuse():
    """La mineuse, engin abandonné : vue de côté, tube rendu transparent."""
    fig = Figure(W, 800, "La mineuse : un tube qui se visse dans la glace")
    diameter, length = P("chantier.mineuse_diametre"), P("chantier.mineuse_longueur")
    k = 25
    x0, cy, tube, total = 330, 400, diameter / 2 * k, length * k
    fig.rect(0, 0, W, 800, fill="#E6F1F8")
    fig.text(24, 44, "glace", size=26, color=C["glace_trait"], bold=True)
    case = total / 8                                    # case moteur-énergie : un huitième du tube
    start, end = x0 + case, x0 + total
    core = tube / 2                                     # noyau large comme la moitié du tube

    def ribbon(x1, x2, turns, outer, inner, front, fill, edge=None, phase=0.0, taper=False):
        """Ruban en hélice vu de côté : moitié avant ou moitié arrière de chaque spire."""
        steps = int(turns * 48)
        run = []
        for i in range(steps + 1):
            t = i / steps
            angle = 2 * math.pi * (turns * t + phase)
            scale = 1 - t if taper else 1
            visible = (math.cos(angle) >= -1e-9) == front
            if visible:
                run.append((x1 + (x2 - x1) * t, cy - outer * scale * math.sin(angle), cy - inner * scale * math.sin(angle)))
            if run and (not visible or i == steps):
                if len(run) > 2:
                    fig.poly([(x, a) for x, a, _ in run] + [(x, b) for x, _, b in run[::-1]], fill=fill, stroke=edge, width=2)
                run = []

    # de l'arrière-plan vers l'avant
    ribbon(start - 40, end - 10, 3, 2 * tube, tube, False, "#B9C3CB")
    fig.rect(x0, cy - tube, total, 2 * tube, fill="#fff", opacity=.75)
    ribbon(start, end - 120, 5, tube - 4, core, False, "#CFE6EA")
    warm = fig.gradient("noyau", [(0, "#D98A78", 1), (1, "#8FB4D6", 1)], 0, 0, 1, 0)
    fig.rect(start, cy - core, total - case - 120, 2 * core, fill=warm)
    ribbon(start, end - 120, 5, tube - 4, core, True, "#7CC0C8", "#3E8F98")
    fig.rect(x0, cy - tube, case, 2 * tube, fill="#A9552F")
    # vis de pénétration : cône et filet
    tip = end + 190
    fig.poly([(end - 120, cy - core), (end - 20, cy - core), (tip, cy), (end - 20, cy + core), (end - 120, cy + core)], fill="#5B6670")
    ribbon(end - 110, tip, 2.5, tube - 6, core * .55, True, "#8A959E", "#3D4751", taper=True)
    fig.rect(x0, cy - tube, total, 2 * tube, stroke=INK, width=5)
    ribbon(start - 40, end - 10, 3, 2 * tube, tube, True, "#8A959E", "#4B5761")

    def label(x, y, lx, ly, content, anchor="start"):
        fig.callout(x, y, lx, ly, content, anchor=anchor, size=25)

    label(x0 + case / 2, cy + 60, 210, 610, "case\nmoteur-énergie", "end")
    label(start + 158, cy - 70, 600, 112, "", "middle")
    fig.text(600, 62, "vis d'extraction, à l'intérieur :\nde la vapeur y circule", size=25, anchor="middle")
    label(end - 212, cy - 196, end - 40, 96, "vis de progression, à l'extérieur :\nelle fait avancer l'engin")
    label(tip - 60, cy + 12, tip + 20, 560, "vis de pénétration :\nelle tasse la glace")
    fig.dim(x0 - 60, cy - tube, x0 - 60, cy + tube, f"{diameter} m", side="left", halo="#E6F1F8")
    fig.dim(x0, 720, end, 720, f"environ {length} m", halo="#E6F1F8")
    fig.text(x0 + 10, cy - tube - 96, "chaud", size=26, bold=True, color="#B5452C")
    fig.arrow(tip + 40, cy, W - 40, cy, color=INK, width=7, head=26)
    fig.text((tip + W) / 2, cy - 24, "avance", size=25, anchor="middle")
    fig.text(tip - 70, cy - 90, "froid", size=26, bold=True, color="#2F6FA8")
    return fig


# ---------------------------------------------------------------- document 14

def jet_et_vitesse():
    """Vitesse de l'arche, vitesse du jet, et ce que devient la matière éjectée."""
    fig = Figure(W, 620, "Le jet comparé à la vitesse de l'arche dans les trois phases motrices")
    k = .08                                             # unités par km/s
    peak, end_a1 = P("trajet.vitesse_pointe"), P("acceleration.vitesse_fin_a1")
    rows = [("A1", "fin de phase", end_a1, -P("moteur.vitesse_ejection_a1"), "elle suit encore l'arche,\nbien plus lentement"),
            ("A2", "fin de phase", peak, -P("moteur.vitesse_ejection_a2_fin"), "elle reste sur place"),
            ("A3", "début de phase", peak, P("moteur.vitesse_ejection_a3"), "elle file devant l'arche, vers l'étoile")]
    columns = (290, 620, 1095)
    for x, title, note in zip(columns, ("L'arche avance", "Le jet part", "La matière éjectée"), ("vue du Soleil", "vu de l'arche", "vue du Soleil")):
        fig.text(x, 30, title, size=27, bold=True)
        fig.text(x, 62, note, size=23, color=GREY)
    for i, (phase, moment, ship, jet, result) in enumerate(rows):
        y = 168 + i * 172
        color = PHASES[phase]
        fig.line(0, y - 76, W, y - 76, stroke=RULE, width=2)
        fig.badge(34, y, phase, color=color, r=29)
        fig.text(80, y + 9, moment, size=24)
        fig.arrow(columns[0], y, columns[0] + ship * k, y, color=C["corps"], width=12, head=34)
        fig.text(columns[0], y + 52, f"{fr(ship)} km/s", size=24)
        reach = abs(jet) * k
        left, right = columns[1], columns[1] + reach
        fig.arrow(*((left, y, right, y) if jet > 0 else (right, y, left, y)), color=color, width=12, head=34)
        fig.text(left, y + 52, f"{fr(abs(jet))} km/s" + (", vers l'avant" if jet > 0 else ", vers l'arrière"), size=24)
        total = ship + jet
        if abs(total) < 1:
            fig.circle(columns[2] + 14, y, 14, fill=C["glace_trait"])
        else:
            fig.arrow(columns[2], y, columns[2] + total * k, y, color=C["glace_trait"], width=12, head=min(34, total * k * .6))
        fig.text(columns[2] + (60 if abs(total) < 1000 else 0), y + (9 if abs(total) < 1 else -4 if abs(total) < 1000 else 52), result, size=24)
    return fig


def eclats_ciel():
    """Éclat du Soleil et de l'étoile visée pendant les deux voyages."""
    fig = Figure(W, 760, "Éclat du Soleil et de l'étoile visée, vus de l'arche, pendant les deux voyages")
    top, height, low, high = 92, 610, -14, 12
    fy = lambda magnitude: top + (magnitude - low) / (high - low) * height
    naked_eye = 6                                       # limite de l'œil nu, donnée dans le texte du document 14
    sun, sirius, alpha = "#D99A00", "#5B7FA8", "#1D8C86"
    panels = [
        ("Vers Epsilon Eridani", 84, 740, P("trajet.duree"), P("ciel.eri_eclats"),
         [(2, "Soleil", sun, 120, (22, 6), "start"), (3, "Epsilon Eridani", "#E07B2E", 447, (0, 36), "middle"), (4, "Sirius", sirius, 1200, (0, -16), "middle")],
         [(P("ciel.eri_soleil_depasse"), 2, "Sirius dépasse\nle Soleil", (0, -84), "middle"), (P("ciel.eri_dominante"), 3, "l'étoile visée devient\nla plus brillante", (-14, -110), "end")]),
        ("Vers Proxima", 980, 700, P("proxima.duree"), P("ciel.proxima_eclats"),
         [(2, "Soleil", sun, 95, (22, 6), "start"), (4, "Alpha du Centaure", alpha, 310, (-6, 40), "middle"), (3, "Proxima", "#B8321C", 310, (0, -18), "middle")],
         [(P("ciel.proxima_soleil_depasse"), 2, "Alpha du Centaure\ndépasse le Soleil", (0, -92), "middle"), (P("ciel.proxima_oeil_nu"), 3, "Proxima devient\nvisible à l'œil nu", (-44, -58), "end"),
          (P("ciel.proxima_dominante"), 3, "elle domine\nle ciel", (-66, -92), "end")]),
    ]
    for title, x0, width, years, rows, curves, marks in panels:
        fx = lambda year: x0 + year / years * width
        fig.text(x0, 34, title, size=28, bold=True)
        fig.rect(x0, fy(naked_eye), width, fy(high) - fy(naked_eye), fill=C["nuit"], opacity=.1)
        for magnitude in range(-12, 13, 4):
            fig.line(x0, fy(magnitude), x0 + width, fy(magnitude), stroke=RULE, width=1.5)
            fig.text(x0 - 12, fy(magnitude) + 8, str(magnitude).replace("-", "−"), size=22, anchor="end", color=GREY)
        fig.text(x0 + 14, fy(naked_eye) + 32, "invisible à l'œil nu", size=23, color=GREY)
        for column, name, color, at, (dx, dy), anchor in curves:
            points = [(fx(row[0]), fy(row[column])) for row in rows]
            fig.poly(points, closed=False, stroke=color, width=6)
            x, y = next((fx(row[0]), fy(row[column])) for row in rows if row[0] == at)
            fig.text(x + dx, y + dy, name, size=25, color=color, bold=True, halo="#fff", anchor=anchor)
        for year, column, content, (dx, dy), anchor in marks:
            x, y = next((fx(row[0]), fy(row[column])) for row in rows if row[0] == year)
            lines = content.count("\n")
            fig.line(x, y, x + dx, y + dy, stroke=INK, width=1.8)
            fig.circle(x, y, 9, fill=INK, stroke="#fff", width=3)
            fig.text(x + dx - (8 if anchor == "end" else 0), y + dy - (lines * 30 + 8 if anchor == "middle" else 4), content, size=23, anchor=anchor, halo="#fff")
            fig.line(x, fy(high), x, fy(high) + 10, stroke=GREY, width=2)
            fig.text(x, fy(high) + 38, f"an {year}", size=22, anchor="middle", color=GREY)
    fig.text(0, 68, "magnitude : plus c'est haut, plus l'astre brille", size=22, color=GREY)
    return fig


# ---------------------------------------------------------------- document 16

def silhouette_arrivee():
    """L'arche au départ et à l'arrivée, à la même échelle."""
    fig = Figure(W, 700, "L'arche au départ et à l'arrivée")
    for x0, title, side in ((0, "Au départ", -1), (890, "À l'arrivée", 1)):
        fig.rect(x0, 0, 850, 700, fill=C["fond"], radius=10)
        fig.text(x0 + 30, 50, title, size=30, bold=True)
        p = Profile(fig, x0 + 425, 360, 29)
        if side < 0:
            p.jet(side, 2400, "jetdepart")
        p.shield(side)
        p.petals(lit=side < 0, side=side, hidden=False)
        p.stays(side)
        if side < 0:
            p.ice(side=1)
        p.body(width=4)
        p.sun()
        p.hub()
        p.mast(tubes=False, width=2)
        down = "corolle allumée" if side < 0 else "corolle éteinte"
        x, y = p.at(side * 9000, 7300)
        fig.callout(x, y, x - side * 70, 104, down, size=25, anchor="start" if side < 0 else "end")
        x, y = p.at(side * 5900, -6600)
        fig.callout(x, y, x - side * 50, 622, "bouclier d'eau", size=25, anchor="start" if side < 0 else "end")
        if side < 0:
            x, y = p.at(8000, 3000)
            fig.callout(x, y, x + 20, 104, "glace", size=25, anchor="middle")
        else:
            x, y = p.at(-LB, -2500)
            fig.callout(x - 6, y, x - 60, 622, "poupe nue,\nplus de glace", size=25, anchor="middle")
        fig.arrow(x0 + 560, 672, x0 + 820, 672, color=INK, width=5, head=22)
        fig.text(x0 + 546, 681, "vers l'étoile visée" if side < 0 else "vers l'étoile", size=24, anchor="end")
    return fig


# ---------------------------------------------------------------- document 19

def ark_2006(fig, cx, cy, k, lit=True, beam=2.0):
    """L'arche de 2005-2006 en coupe, d'après le plan de novembre 2005. k : unités par km. Seul le corps est coté par l'auteur."""
    at = lambda x, r: (cx + x * k, cy - r * k)
    half, radius = LB / 1000, RB / 1000
    for sign in (1, -1):
        # anneau moteur à 45 degrés, puis un anneau de carburant devant chaque bout
        fig.line(*at(-6.2, 5.7 * sign), *at(-11.9, 11.4 * sign), stroke=C["corolle"], width=max(.55 * k, 2), cap="butt")
        for x in (-half - .6, half + .6):
            fig.line(*at(x, 2.0 * sign), *at(x, 4.9 * sign), stroke=C["glace_trait"], width=max(.5 * k, 1.5), cap="butt")
        for r in (5.7, 8.5, 11.4):
            fig.line(*at(-9, 0), *at(-r - .5, r * sign), stroke=C["texte2"], width=1)
        # diabolo : fonds presque droits jusqu'au moyeu
        fig.poly([at(-half, radius * sign), at(half, radius * sign), at(1.2, .5 * sign), at(-1.2, .5 * sign)], fill=C["habitat"], stroke=C["corps"], width=max(.22 * k, 1))
    fig.line(*at(-9, 0), *at(8.8, 0), stroke=C["mat"], width=beam)


def voile_echelle():
    """La voile de février 2006 et l'arche de la même époque, à la même échelle."""
    fig = Figure(W, 800, "La voile de 2006 et l'arche, à la même échelle")
    fig.rect(0, 0, W, 800, fill=C["nuit"])
    diameter, rings = P("voile_solaire.diametre"), P("voile_solaire.nombre_anneaux")
    k = 660 / diameter
    cx, cy = 420, 372
    step = diameter / 2 / (rings + 1)                   # un pas pour le trou, un par anneau : largeurs schématiques
    for i in range(rings + 1, 0, -1):
        fig.circle(cx, cy, i * step * k, fill="#EEF1F3" if i % 2 else "#DCE2E6", stroke="#9AA5AE", width=1.5) if i > 1 else fig.circle(cx, cy, step * k, fill=C["nuit"])
    white, soft = "#fff", "#B8C6D1"
    fig.arrow(cx - diameter / 2 * k, 744, cx + diameter / 2 * k, 744, color=soft, width=2, head=12, both=True)
    fig.text(cx, 782, f"voile, vue de face : {diameter} km de diamètre", size=26, anchor="middle", color=white)
    fig.callout(cx + 4, cy - 2, 800, 180, "trou central", size=25, color="#7FA6CC")
    # l'arche, même échelle
    ax, ay = 1000, cy
    ark_2006(fig, ax, ay, k, beam=1.2)
    fig.text(ax - 26, ay + 62, "l'arche,\nà la même échelle", size=25, anchor="middle", color=white)
    # la même, agrandie
    zoom = 9
    zx, zy = 1470, cy
    fig.circle(zx, zy, 250, fill="#F7FAFB")
    ark_2006(fig, zx + 24, zy, k * zoom, beam=3)
    fig.circle(ax, ay, 28, stroke=soft, width=2)
    for sign in (1, -1):
        fig.line(ax + 8, ay + sign * 27, zx - 60, zy + sign * 243, stroke=soft, width=1.5)
    fig.text(zx, zy + 300, f"l'arche de l'époque, agrandie {zoom} fois", size=25, anchor="middle", color=white)
    return fig


# ---------------------------------------------------------------- document 20

def _mast(fig, p, x1, x2, radius=170):
    """Fuseau simple entre deux abscisses (m)."""
    mid = (x1 + x2) / 2
    fig.poly([p.at(x1, 0), p.at(mid, radius), p.at(x2, 0), p.at(mid, -radius)], fill="#fff", stroke=C["mat"], width=2)


def _flat_shield(p):
    """Bouclier d'eau de 2011 à 2013 : écran plat derrière le corps, jupe penchée vers l'avant."""
    p.both([(-5150, 400), (-5150, 5050), (-4100, 6800)], closed=False, stroke=C["bouclier_trait"], width=6)


def sept_etats():
    """Les sept états de l'arche, en coupe simplifiée, à la même échelle."""
    fig = Figure(W, 1020, "Les sept états successifs de l'arche, à la même échelle")
    k = 13                                              # unités par km
    cells = [(1, "Le grand cylindre", "juillet à septembre 2005", 0, 0, 860), (2, "Le diabolo à anneau moteur", "nov. 2005 à mai 2006", 880, 0, 420),
             (3, "Les deux corolles de glace", "juin 2006 à 2007", 1320, 0, 420), (4, "Une corolle, deux réservoirs", "2008 à la mi-2012", 0, 1, 420),
             (5, "L'arche alourdie d'eau", "août 2012 à 2014", 440, 1, 420), (6, "La montagne de glace", "2015 à début 2019", 880, 1, 420), (7, "L'arche pulsée", "depuis mars 2019", 1320, 1, 420)]
    for number, title, period, x0, row, width in cells:
        y0 = row * 505
        height = 400 if row else 485
        fig.rect(x0, y0, width, height, fill=C["fond"], radius=10)
        fig.badge(x0 + 32, y0 + 36, number, r=21)
        fig.text(x0 + 62, y0 + 45, title, size=24, bold=True)
        fig.text(x0 + 62, y0 + 76, period, size=22, color=GREY)
        cx, cy = x0 + width / 2, y0 + (245 if row else 282)
        p = Profile(fig, cx, cy, k)
        if number == 1:
            # version 3 : fond avant plat, cône à l'arrière, un seul moteur dans l'axe
            length, radius = past("corps.longueur", "2005-07"), past("corps.rayon", "2005-07")
            first_length, first_radius = history("corps.longueur")[0][1], history("corps.rayon")[1][1] / 1000
            a, b = cx - first_length / 2 * k + 50, cx + first_length / 2 * k + 50
            r = first_radius * k
            fig.poly([(a, cy - r), (b, cy - r), (b, cy + r), (a, cy + r), (a - r, cy)], fill=C["habitat"], stroke=C["corps"], width=6)
            fig.line(a - r - 2, cy, x0 + 8, cy, stroke="#8F7BD0", width=6)
            fig.poly([(a - r + 6, cy - 9), (a - r - 16, cy - 9), (a - r - 16, cy + 9), (a - r + 6, cy + 9)], fill=C["corolle"])
            fig.circle(a - r + 34, cy, 11, fill=C["soleil"])
            w, h = length / 1000 * k, radius / 1000 * k
            centre = (a + b) / 2
            fig.rect(centre - w / 2, cy - h, w, 2 * h, stroke=INK, width=3, dash="11 9")
            fig.text(centre, cy + 8, f"fin juillet 2005 : {length // 1000} km", size=22, anchor="middle")
            fig.dim(a, cy - r - 30, b, cy - r - 30, f"{first_length} km", halo=C["fond"])
        elif number == 2:
            ark_2006(fig, cx + 18, cy, k)
        elif number == 3:
            # pétales de glace à 45 degrés ; bord à 2,3 fois le diamètre du corps (texte du document 20)
            rim = 2.3 * RB
            opening = history("corolle.angle_axe")[0][1]
            _mast(fig, p, -13500, 15500)
            slant = (rim - RB) / math.sin(math.radians(opening))
            for j in range(6):
                angle = math.radians(15 + 30 * j)
                quad = []
                for s, half in ((0, 900), (slant, 2500)):
                    x, rr = -LB - 200 - s * math.cos(math.radians(opening)), RB + s * math.sin(math.radians(opening))
                    quad.append([(x, rr * math.cos(angle) - w * math.sin(angle)) for w in (-half, half)])
                points = [quad[0][0], quad[0][1], quad[1][1], quad[1][0]]
                fig.poly(p.pts(points), fill=C["glace"], stroke=C["corolle"], width=3)
            fig.poly(p.pts([(5300, 8900), (6000, 8900), (11000, 5400), (11000, -5400), (6000, -8900), (5300, -8900)]), fill=C["glace"], stroke=C["corolle"], width=3)
            p.body(width=4, sea=False)
        else:
            if number >= 6:
                p.shield(-1)
            p.petals(hidden=False)
            if number == 4:
                _flat_shield(p)
                p.both([(5100, 500), (5100, 5000), (8500, 3600), (8500, 500)], fill=C["glace"], stroke=C["glace_trait"], width=2)
                p.both([(5000, 500), (5000, 4500), (2400, 500)], fill=C["glace"], stroke=C["glace_trait"], width=2)
            elif number == 5:
                _flat_shield(p)
                p.both([(5000, 300), (5000, 5000), (1900, 700), (1900, 300)], fill=C["glace"], stroke=C["glace_trait"], width=2)
            else:
                p.ice(cables=False)
            p.body(width=4, sea=False)
            if number == 4:
                beam = past("mat.longueur_fuseau", "2013-06") * 1000
                _mast(fig, p, -beam, 0)
                _mast(fig, p, 0, beam)
            elif number == 5:
                beam = past("mat.longueur_fuseau", "2013-09") * 1000
                _mast(fig, p, 5700 - beam, 5700)
            else:
                p.mast(tubes=False, width=2)
            if number == 7:
                for x, r in ((-11300, 7100), (-10900, 3900), (-11500, 900), (-10800, -2300), (-11300, -5600)):
                    px, py = p.at(x, r)
                    fig.poly([(px + (17 if i % 2 == 0 else 7) * math.cos(math.pi * i / 8), py + (17 if i % 2 == 0 else 7) * math.sin(math.pi * i / 8)) for i in range(16)], fill=C["soleil"], stroke="#fff", width=1.5)
    y = 950
    x = 0
    for name, fill, edge in (("corps habité", C["habitat"], C["corps"]), ("moteurs", C["corolle"], None), ("carburant, glace", C["glace"], C["glace_trait"]), ("bouclier d'eau", "#BCC5CC", C["bouclier_trait"]), ("poutre ou mât", "#fff", C["mat"])):
        fig.rect(x + 2, y, 34, 26, fill=fill, stroke=edge, width=4)
        fig.text(x + 48, y + 23, name, size=24)
        x += 96 + len(name) * 13.5
    fig.dim(W - 60 - 10 * k, y + 20, W - 60, y + 20, "10 km", offset=-14)
    return fig


def _year(date):
    """« 2012-08 » en année décimale."""
    year, month = date.split("-")[:2]
    return int(year) + (int(month) - 1) / 12


def masses_etats():
    """Masse de l'arche au départ, avec et sans carburant, de 2006 à aujourd'hui."""
    fig = Figure(W, 760, "Masse de l'arche au départ, au fil des états du design")
    x0, x1, top, base = 90, 1660, 60, 600
    first, last = 2005.5, 2027.0
    fx = lambda year: x0 + (year - first) / (last - first) * (x1 - x0)
    fy = lambda mass: base - mass / 420 * (base - top)
    # dates d'entrée en vigueur des valeurs actuelles : novembre 2007 et septembre 2015 (texte du document 20)
    total = [(_year(d), v) for d, v in history("arche.masse_depart") if d >= "2006"] + [(_year("2015-09"), P("arche.masse_depart"))]
    dry = [(_year(d), v) for d, v in history("arche.masse_finale") if d >= "2006"] + [(_year("2007-11"), P("arche.masse_finale"))]

    def steps(values):
        points = []
        for i, (year, mass) in enumerate(values):
            until = values[i + 1][0] if i + 1 < len(values) else last
            points += [(fx(year), fy(mass)), (fx(until), fy(mass))]
        return points

    for mass in range(0, 401, 100):
        fig.line(x0, fy(mass), x1, fy(mass), stroke=RULE, width=1.5)
        fig.text(x0 - 12, fy(mass) + 8, str(mass), size=22, anchor="end", color=GREY)
    fig.text(0, 30, "Masse au départ, en gigatonnes", size=26, bold=True)
    start = fx(total[0][0])
    fig.poly([(start, base)] + steps(total) + [(fx(last), base)], fill=C["glace"], stroke=C["glace_trait"], width=2)
    fig.poly([(start, base)] + steps(dry) + [(fx(last), base)], fill=C["corps"])
    # frise des sept états
    bounds = [2005.5, _year("2005-11"), _year("2006-06"), 2008.0, _year("2012-08"), 2015.0, _year("2019-03"), last]
    for i in range(7):
        a, b = fx(bounds[i]), fx(bounds[i + 1])
        fig.rect(a + 1.5, base + 14, b - a - 3, 46, fill="#DDE4E9" if i % 2 else "#C6D0D8", radius=4)
        fig.badge((a + b) / 2, base + 37, i + 1, r=min(17, (b - a) / 2 - 1))
    fig.text(x1 + 10, base + 46, "états", size=23, color=GREY)
    for year in range(2006, 2027, 2):
        fig.line(fx(year), base + 66, fx(year), base + 76, stroke=GREY, width=2)
        fig.text(fx(year), base + 104, str(year), size=22, anchor="middle", color=GREY)
    # repères
    first_total = history("arche.masse_depart")[0][1] / 1e12
    fig.text(fx(2005.5) + 8, fy(262), f"juillet 2005 :\n{first_total:.0f} Gt,\nhors du cadre", size=23, color=GREY)
    fig.arrow(fx(2005.5) + 14, fy(292), fx(2005.5) + 14, fy(392), color=GREY, width=3)
    light = past("arche.masse_depart", "2008-11")
    fig.text(fx(2010.75), fy(light) - 16, f"{fr(light)} Gt, la plus légère", size=23, anchor="middle")
    wet = past("arche.masse_depart", "2012-08")
    fig.text(fx(2014.05), fy(wet) - 16, f"{fr(wet)} Gt", size=24, anchor="middle")
    fig.text(fx(2021.3), fy(P("arche.masse_depart")) - 14, f"{P('arche.masse_depart')} Gt", size=26, anchor="middle", bold=True)
    fig.text(fx(2021.3), fy(210), "carburant : surtout de l'eau", size=27, anchor="middle", bold=True)
    fig.text(fx(2021.3), fy(P("arche.masse_finale")) - 12, f"arche sans carburant, {P('arche.masse_finale')} Gt", size=24, anchor="middle")
    return fig


FIGURES = {f.__name__: f for f in (camp_de_base, parois_etirement, mineuse, jet_et_vitesse, eclats_ciel, silhouette_arrivee, voile_echelle, sept_etats, masses_etats)}
