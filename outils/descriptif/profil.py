"""Profil de l'arche, réutilisé par toutes les figures en coupe longitudinale."""
import math

from commun import COLORS as C, P, mast_radius, smooth_profile

RB = P("corps.rayon")
LB = P("corps.longueur") / 2
COL = P("corps.rayon_col")
ICE_FRONT = P("bouclier_carburant.rayon_avant")
PETAL = (P("petale.petit_cote"), P("petale.grand_cote"), P("petale.longueur"))


class Profile:
    """Repère : x en mètres, positif vers la proue (à droite) ; r en mètres, positif vers le haut."""

    def __init__(self, fig, cx, cy, scale):
        self.fig, self.cx, self.cy, self.k = fig, cx, cy, scale / 1000

    def at(self, x, r):
        return self.cx + x * self.k, self.cy - r * self.k

    def pts(self, points):
        return [self.at(x, r) for x, r in points]

    def both(self, points, **style):
        for sign in (1, -1):
            self.fig.poly(self.pts([(x, r * sign) for x, r in points]), **style)

    @staticmethod
    def end(side):
        """Fond du corps, du bord vers le col. side : 1 à la proue, -1 à la poupe."""
        return [(side * (LB - d), r) for r, d in smooth_profile(4)]

    def body(self, fill=C["habitat"], stroke=C["corps"], width=5.0, sea=True, hull=None):
        ring = [(-LB, RB), (LB, RB)] + self.end(1) + self.end(-1)[::-1]
        if hull:
            self.fig.rect(*self.at(-LB, RB), 2 * LB * self.k, 2 * RB * self.k, fill=hull)
        self.both(ring, fill=fill, stroke=stroke, width=width)
        if sea:
            inset = width * .5 / self.k + 3 / self.k
            for sign in (1, -1):
                x1, y1 = self.at(-LB + 160, sign * (RB - inset))
                x2, y2 = self.at(LB - 160, sign * (RB - inset))
                self.fig.line(x1, y1, x2, y2, stroke=C["ocean"], width=max(width * .8, 2.5), cap="butt")

    def solid_body(self, color="#35302D"):
        x, y = self.at(-LB, RB)
        self.fig.rect(x, y, 2 * LB * self.k, 2 * RB * self.k, fill=color)

    def sun(self, width=2.0):
        half = 1400
        top = [(x, 550 + 120 * (1 - (x / half) ** 2)) for x in range(-half, half + 1, 200)]
        self.both([(-half, 550)] + top + [(half, 550)], fill=C["soleil"])

    def hub(self):
        self.both([(-1500, 250), (1500, 250), (1500, 450), (-1500, 450)], fill=C["moyeu"])

    def mast(self, fill="#fff", width=2.4, tubes=True):
        for sign in (-1, 1):
            xs = [sign * 12400 * i / 24 for i in range(25)]
            radius = [mast_radius(x) if 0 < abs(x) < 12400 else 30 for x in xs]
            outline = list(zip(xs, radius)) + [(x, -r) for x, r in zip(xs[::-1], radius[::-1])]
            self.fig.poly(self.pts(outline), fill=fill, stroke=C["mat"], width=width)
            if tubes:
                self.fig.poly(self.pts([(x, r * .45) for x, r in zip(xs, radius)]), closed=False, stroke=C["mat"], width=width * .5)
                self.fig.poly(self.pts([(x, -r * .45) for x, r in zip(xs, radius)]), closed=False, stroke=C["mat"], width=width * .5)

    def sphere(self, side=1, radius=7):
        self.fig.circle(*self.at(side * 12500, 0), radius, fill=C["encre"])

    def ice(self, front=10100, front_radius=ICE_FRONT, hollow=3100, side=1, cables=True, stroke=True, opacity=None):
        """Bouclier carburant. front : position de la face avant ; hollow : profondeur occupée dans le creux."""
        hole = COL
        points = []
        if hollow > 0:
            depth = hollow
            outer = RB - (RB - COL) * depth / 3100
            points += [(LB - depth, hole), (LB - depth, max(outer, hole))]
        else:
            points += [(LB, hole)]
        points += [(LB, RB), (front, front_radius), (front, hole)]
        points = [(side * x, r) for x, r in points]
        self.both(points, fill=C["glace"], stroke=C["glace_trait"] if stroke else None, width=2.2, opacity=opacity)
        if cables:
            for sign in (1, -1):
                for share in (1, .72, .45):
                    self.fig.line(*self.at(side * front, sign * front_radius * share), *self.at(side * 12500, 0), stroke=C["texte2"], width=1.2)

    def shield(self, side=-1, opacity=None):
        """Bouclier d'eau : cône et jupe."""
        cone = [(side * 12000, 1000), (side * 5000, 5000), (side * 5000, -5000), (side * 12000, -1000)]
        self.fig.poly(self.pts(cone), fill="#D5DBE0", stroke=C["bouclier_trait"], width=2.2, opacity=opacity)
        skirt = [(side * 5000, 5000), (side * 6290, 7230), (side * 6290, -7230), (side * 5000, -5000)]
        self.fig.poly(self.pts(skirt), fill="#BCC5CC", stroke=C["bouclier_trait"], width=2.2, opacity=opacity)

    def petal_quad(self, angle, side=-1, hinge_x=None, hinge_r=5000, tilt=30):
        """Pétale vu de profil. angle : position autour de l'axe ; tilt : inclinaison sur l'axe, du côté de side."""
        small, large, length = PETAL
        hinge_x = side * 5000 if hinge_x is None else hinge_x
        a = math.radians(angle)
        dx, dr = side * math.cos(math.radians(tilt)), math.sin(math.radians(tilt))
        quad = []
        for s, half in ((0, small / 2), (length, large / 2)):
            x, r = hinge_x + dx * s, hinge_r + dr * s
            quad.append([(x, r * math.cos(a) - w * math.sin(a)) for w in (-half, half)])
        return [quad[0][0], quad[0][1], quad[1][1], quad[1][0]]

    def petals(self, lit=True, side=-1, hidden=True, opacity=None, **motion):
        color = C["corolle"] if lit else "#8A96A3"
        edge = "#9E2C17" if lit else "#5F6B76"
        if hidden:
            for k in range(6):
                self.fig.poly(self.pts(self.petal_quad(-15 - 30 * k, side, **motion)), fill=color, stroke="#fff", width=1, opacity=.35)
        for k in range(6):
            self.fig.poly(self.pts(self.petal_quad(15 + 30 * k, side, **motion)), fill=color, stroke=edge, width=1.6, opacity=opacity or .9)

    def stays(self, side=-1, color=C["texte2"], width=1.3, signs=(1, -1)):
        for sign in signs:
            for r in (5000, 6000, 7000, 8000):
                x = side * (5000 + 5200 * (r - 5000) / 3000)
                self.fig.line(*self.at(side * 12400, 0), *self.at(x, sign * r), stroke=color, width=width)

    def jet(self, side=-1, length=3300, name="jet"):
        paint = self.fig.gradient(name, [(0, "#8F7BD0", .5 if side > 0 else 0), (1, "#8F7BD0", 0 if side > 0 else .5)], 0, 0, 1, 0)
        for sign in (1, -1):
            points = [(side * 5000, 5000), (side * 10200, 8000), (side * (10200 + length), 8300), (side * (10200 + length), 4200)]
            self.fig.poly(self.pts([(x, sign * r) for x, r in points]), fill=paint)
