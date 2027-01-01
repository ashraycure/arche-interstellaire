"""Petite bibliothèque de tracé vectoriel. Unité : le dixième de millimètre sur la page imprimée."""
import math
from html import escape

from commun import COLORS as C

LABEL_SCALE = 1.1                # taille de toutes les étiquettes
INK, GREY, RULE = C["encre"], C["texte2"], C["filet"]


def n(value):
    return f"{value:.1f}".rstrip("0").rstrip(".") if isinstance(value, float) else str(value)


class Figure:
    def __init__(self, width, height, title):
        self.width, self.height, self.title = width, height, title
        self.items, self.defs = [], []

    def add(self, markup):
        self.items.append(markup)

    @staticmethod
    def style(fill="none", stroke=None, width=3.0, dash=None, opacity=None, cap=None):
        out = f' fill="{fill}"'
        if stroke:
            out += f' stroke="{stroke}" stroke-width="{n(width)}" stroke-linejoin="round"'
            out += f' stroke-linecap="{cap or "round"}"'
        if dash:
            out += f' stroke-dasharray="{dash}"'
        if opacity is not None:
            out += f' opacity="{n(float(opacity)) if opacity >= .1 else opacity}"'
        return out

    def poly(self, points, closed=True, **style):
        tag = "polygon" if closed else "polyline"
        coords = " ".join(f"{n(float(x))},{n(float(y))}" for x, y in points)
        self.add(f'<{tag} points="{coords}"{self.style(**style)}/>')

    def line(self, x1, y1, x2, y2, stroke=INK, width=3.0, **style):
        self.poly([(x1, y1), (x2, y2)], closed=False, stroke=stroke, width=width, **style)

    def path(self, d, **style):
        self.add(f'<path d="{d}"{self.style(**style)}/>')

    def rect(self, x, y, w, h, radius=0, **style):
        self.add(f'<rect x="{n(float(x))}" y="{n(float(y))}" width="{n(float(w))}" height="{n(float(h))}" rx="{radius}"{self.style(**style)}/>')

    def circle(self, x, y, r, **style):
        self.add(f'<circle cx="{n(float(x))}" cy="{n(float(y))}" r="{n(float(r))}"{self.style(**style)}/>')

    def ellipse(self, x, y, rx, ry, **style):
        self.add(f'<ellipse cx="{n(float(x))}" cy="{n(float(y))}" rx="{n(float(rx))}" ry="{n(float(ry))}"{self.style(**style)}/>')

    def text(self, x, y, content, size=24, anchor="start", color=INK, bold=False, halo=None, rotate=0, leading=1.2):
        """Texte sur une ou plusieurs lignes (séparées par un saut de ligne)."""
        size *= LABEL_SCALE
        lines = content.split("\n")
        turn = f' transform="rotate({n(float(rotate))} {n(float(x))} {n(float(y))})"' if rotate else ""
        weight = ' font-weight="600"' if bold else ""
        ring = f' stroke="{halo}" stroke-width="{n(size * .28)}" stroke-linejoin="round" paint-order="stroke"' if halo else ""
        spans = "".join(f'<tspan x="{n(float(x))}" dy="{0 if i == 0 else n(size * leading)}">{escape(line)}</tspan>'
                        for i, line in enumerate(lines))
        self.add(f'<text x="{n(float(x))}" y="{n(float(y))}" font-size="{n(size)}" text-anchor="{anchor}" fill="{color}"{weight}{ring}{turn}>{spans}</text>')

    def arrow(self, x1, y1, x2, y2, color=INK, width=3.0, head=13, both=False, dash=None):
        angle = math.atan2(y2 - y1, x2 - x1)
        c, s = math.cos(angle), math.sin(angle)
        start = (x1 + c * head * .8, y1 + s * head * .8) if both else (x1, y1)
        self.line(*start, x2 - c * head * .8, y2 - s * head * .8, stroke=color, width=width, dash=dash, cap="butt")
        for x, y, sign in ((x2, y2, 1),) + (((x1, y1, -1),) if both else ()):
            bx, by = x - sign * c * head, y - sign * s * head
            self.poly([(x, y), (bx - s * head * .36, by + c * head * .36), (bx + s * head * .36, by - c * head * .36)], fill=color)

    def curve_arrow(self, points, color=INK, width=3.0, head=13, dash=None):
        """Flèche le long d'une ligne brisée déjà échantillonnée."""
        (xa, ya), (xb, yb) = points[-2], points[-1]
        angle = math.atan2(yb - ya, xb - xa)
        c, s = math.cos(angle), math.sin(angle)
        body = points[:-1] + [(xb - c * head * .8, yb - s * head * .8)]
        self.poly(body, closed=False, stroke=color, width=width, dash=dash, cap="butt")
        bx, by = xb - c * head, yb - s * head
        self.poly([(xb, yb), (bx - s * head * .36, by + c * head * .36), (bx + s * head * .36, by - c * head * .36)], fill=color)

    def dim(self, x1, y1, x2, y2, label, offset=-9, size=23, color=GREY, ticks=True, side=None, halo="#fff"):
        """Cote entre deux points, horizontale ou verticale."""
        self.arrow(x1, y1, x2, y2, color=color, width=2, head=11, both=True)
        if ticks:
            if abs(y1 - y2) < .01:
                for x in (x1, x2):
                    self.line(x, y1 - 9, x, y1 + 9, stroke=color, width=2)
            else:
                for y in (y1, y2):
                    self.line(x1 - 9, y, x1 + 9, y, stroke=color, width=2)
        if abs(y1 - y2) < .01:
            self.text((x1 + x2) / 2, y1 + offset, label, size=size, anchor="middle", halo=halo)
        elif side == "left":
            self.text(x1 - 14, (y1 + y2) / 2 + size * .35, label, size=size, anchor="end", halo=halo)
        else:
            self.text(x1 + 14, (y1 + y2) / 2 + size * .35, label, size=size, halo=halo)

    def callout(self, x, y, lx, ly, label, anchor="start", size=24, bold=False, color=INK, halo=None, dot=True, gap=10):
        """Étiquette reliée à un point par un filet."""
        self.line(x, y, lx, ly, stroke=color, width=1.8)
        if dot:
            self.circle(x, y, 5, fill=color, stroke="#fff", width=2)
        shift = gap if anchor == "start" else -gap if anchor == "end" else 0
        drop = size * .34 if anchor != "middle" else (size * .95 if ly > y else -size * .35)
        self.text(lx + shift, ly + drop, label, size=size, anchor=anchor, bold=bold, halo=halo, color=color)

    def badge(self, x, y, number, color=INK, r=17, ink="#fff"):
        self.circle(x, y, r, fill=color, stroke="#fff", width=3)
        size = r * (1.26 if len(str(number)) == 1 else .98)
        self.text(x, y + size * LABEL_SCALE * .36, str(number), size=size, anchor="middle", color=ink, bold=True)

    def gradient(self, name, stops, x1=0, y1=0, x2=0, y2=1):
        inner = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
        self.defs.append(f'<linearGradient id="{name}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{inner}</linearGradient>')
        return f"url(#{name})"

    def radial(self, name, stops):
        inner = "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, c, a in stops)
        self.defs.append(f'<radialGradient id="{name}">{inner}</radialGradient>')
        return f"url(#{name})"

    def clip(self, name, points):
        coords = " ".join(f"{n(float(x))},{n(float(y))}" for x, y in points)
        self.defs.append(f'<clipPath id="{name}"><polygon points="{coords}"/></clipPath>')

    def group(self, **attributes):
        self.add("<g" + "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attributes.items()) + ">")

    def end(self):
        self.add("</g>")

    def render(self):
        defs = f"<defs>{''.join(self.defs)}</defs>" if self.defs else ""
        return (f'<svg viewBox="0 0 {n(self.width)} {n(self.height)}" role="img" aria-label="{escape(self.title, quote=True)}" '
                f'style="width:{self.width / 10:.1f}mm;height:{self.height / 10:.1f}mm">{defs}{"".join(self.items)}</svg>')


def hexagon(cx, cy, half, flat_top=True):
    """Hexagone ; half : du centre au sommet."""
    start = 0 if flat_top else 30
    return [(cx + half * math.cos(math.radians(start + 60 * k)), cy + half * math.sin(math.radians(start + 60 * k))) for k in range(6)]


def arc(cx, cy, r, a0, a1, steps=40):
    """Points d'un arc ; angles en degrés, sens trigonométrique à l'écran."""
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * k / steps)),
             cy - r * math.sin(math.radians(a0 + (a1 - a0) * k / steps))) for k in range(steps + 1)]


def person(fig, x, y, height, color=INK, angle=0):
    """Silhouette debout, pieds en (x, y)."""
    fig.group(transform=f"translate({n(float(x))} {n(float(y))}) rotate({n(float(angle))}) scale({height / 100:.3f})")
    fig.circle(0, -90, 10, fill=color)
    fig.path("M-13,-76 h26 v34 h-5 v42 h-7 v-38 h-2 v38 h-7 v-42 h-5 z", fill=color)
    fig.end()


def tree(fig, x, y, height, color=C["vegetal"], trunk=C["terre"]):
    fig.line(x, y, x, y - height * .5, stroke=trunk, width=max(height * .06, 2))
    for dx, dy, r in ((-.16, .55, .22), (.17, .57, .21), (0, .76, .25)):
        fig.circle(x + dx * height, y - dy * height, r * height, fill=color)
