"""Images de synthèse du descriptif : vue extérieure, écorché, vue intérieure.

Lancer de rayons en Python et NumPy, sans autre outil. Unité : le kilomètre. Repère de la
documentation : x sur l'axe, origine au centre du corps, positif vers la proue.

    python -X utf8 outils/descriptif/rendu3d.py couverture|ecorche|interieur [--echelle 0.25]
"""
import argparse
import copy
import hashlib
import inspect
import json
import math
from concurrent.futures import ProcessPoolExecutor
from functools import partial

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import sol
from commun import BIOMES, BUILD_DIR, P, cell_color, mast_radius, smooth_profile

BODY_R = P("corps.rayon") / 1000
BODY_H = P("corps.longueur") / 2000
GAP_AFT, GAP_FORE = 0.02, 0.15           # jeu entre les pièces fixes et le corps qui tourne (docs/arche/02, « Règle pour le modèle »)
CELL = 0.0125                            # pas de la grille de distances
X0, X1, R1 = -14.0, 14.0, 9.0
WORKERS = 6


def oversampling(scale):
    """Rayons par pixel, dans chaque sens : 1,5 pour l'image finale, un seul pour un essai."""
    return 1.5 if scale > .5 else 1


MATERIALS = ["coque", "sol", "fond", "col", "glace", "bouclier", "moyeu", "soleil", "mat", "sphere", "petale", "cable"]
M = {name: i for i, name in enumerate(MATERIALS)}


def hex_rgb(color):
    return np.array([int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2


def polygon_sdf(points, gx, gr):
    """Distance signée à un polygone fermé du demi-plan (x, r), négative à l'intérieur."""
    best = np.full(gx.shape, 1e9, np.float32)
    inside = np.zeros(gx.shape, bool)
    count = len(points)
    for i in range(count):
        ax, ar = points[i]
        bx, br = points[(i + 1) % count]
        ex, er = bx - ax, br - ar
        wx, wr = gx - ax, gr - ar
        t = np.clip((wx * ex + wr * er) / (ex * ex + er * er + 1e-12), 0, 1)
        best = np.minimum(best, (wx - t * ex) ** 2 + (wr - t * er) ** 2)
        crosses = (ar > gr) != (br > gr)
        with np.errstate(divide="ignore", invalid="ignore"):
            inside ^= crosses & (gx < (bx - ax) * (gr - ar) / (br - ar) + ax)
    return np.where(inside, -1, 1).astype(np.float32) * np.sqrt(best)


def offset_line(points, width):
    """Bande d'épaisseur donnée le long d'une ligne brisée, sous forme de polygone."""
    left, right = [], []
    for i, (x, r) in enumerate(points):
        xa, ra = points[max(i - 1, 0)]
        xb, rb = points[min(i + 1, len(points) - 1)]
        length = math.hypot(xb - xa, rb - ra)
        nx, nr = -(rb - ra) / length, (xb - xa) / length
        left.append((x + nx * width / 2, r + nr * width / 2))
        right.append((x - nx * width / 2, r - nr * width / 2))
    return left + right[::-1]


def build_grids(wall):
    """Grilles (distance, matière) des pièces de révolution : celles qu'on écorche, celles qu'on garde.

    Le calcul est gardé dans _rendu/ ; il est refait dès que ce fichier ou les cotes changent.
    """
    stamp = hashlib.sha256((inspect.getsource(build_grids) + repr((smooth_profile(3), CELL, MATERIALS, GAP_AFT, GAP_FORE))).encode()).hexdigest()[:10]
    cache = BUILD_DIR / f"grille-{round(wall * 1000)}-{stamp}.npz"
    if cache.exists():
        saved = np.load(cache)
        return (saved["d0"], saved["m0"]), (saved["d1"], saved["m1"])
    nx, nr = int((X1 - X0) / CELL) + 1, int(R1 / CELL) + 1
    gx, gr = np.meshgrid(np.linspace(X0, X1, nx), np.linspace(0, R1, nr), indexing="ij")
    gx, gr = gx.astype(np.float32), gr.astype(np.float32)
    profile = [(r / 1000, d / 1000) for r, d in smooth_profile(3)]
    fore = [(BODY_H - d, r) for r, d in profile]

    def shell(side):
        outer = [(side * x, r) for x, r in fore]
        return offset_line(outer, wall)

    col = [(-1.9, .5), (1.9, .5), (1.9, .5 + wall), (-1.9, .5 + wall)]
    cylinder = [(-BODY_H, BODY_R - wall), (BODY_H, BODY_R - wall), (BODY_H, BODY_R), (-BODY_H, BODY_R)]
    g = GAP_FORE
    ice = [(1.9 + g, .5), (5 + g, BODY_R), (10.1 + g, 4.0), (10.1 + g, .5)]
    a = GAP_AFT
    cone = offset_line([(-12.0 - a, 1.0), (-5.0 - a, 5.0)], .05)
    skirt = offset_line([(-5.0 - a, 5.0), (-6.29 - a, 7.23)], .05)
    hub = [(-1.5, .25), (1.5, .25), (1.5, .45), (-1.5, .45)]
    sun = [(-1.4, .555)] + [(x, .555 + .115 * (1 - (x / 1.4) ** 2) + .02) for x in np.linspace(-1.4, 1.4, 13)] + [(1.4, .555)]
    spindle = [(x, max(mast_radius(x * 1000) / 1000, .06)) for x in np.linspace(-12.4, 12.4, 49)]
    mast = [(-12.4, -.1)] + spindle + [(12.4, -.1)]

    def stack(parts):
        fields = np.stack([polygon_sdf(points, gx, gr) for points, _ in parts])
        index = fields.argmin(0)
        codes = np.array([M[name] for _, name in parts], np.int8)
        return np.take_along_axis(fields, index[None], 0)[0], codes[index]

    opened = stack([(cylinder, "coque"), (shell(1), "fond"), (shell(-1), "fond"), (col, "col"), (ice, "glace"),
                    (cone, "bouclier"), (skirt, "bouclier"), (hub, "moyeu"), (sun, "soleil")])
    kept = stack([(mast, "mat")])
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    np.savez(cache, d0=opened[0], m0=opened[1], d1=kept[0], m1=kept[1])
    return opened, kept


def sample(grid, x, r):
    fx = np.clip((x - X0) / CELL, 0, grid.shape[0] - 1.001)
    fr = np.clip(r / CELL, 0, grid.shape[1] - 1.001)
    ix, ir = fx.astype(np.int32), fr.astype(np.int32)
    tx, tr = fx - ix, fr - ir
    return (grid[ix, ir] * (1 - tx) * (1 - tr) + grid[ix + 1, ir] * tx * (1 - tr)
            + grid[ix, ir + 1] * (1 - tx) * tr + grid[ix + 1, ir + 1] * tx * tr)


def petal_local(x, y, z, folded=True):
    """Repère du pétale le plus proche : s le long du pétale, w en travers, n en épaisseur."""
    angle = np.arctan2(z, y)
    r = np.hypot(y, z)
    step = math.pi / 6
    local = angle - (np.floor(angle / step) * step + step / 2)
    u, w = r * np.cos(local), r * np.sin(local)
    dx, du = -math.cos(math.radians(30)), math.sin(math.radians(30))
    px, pu = x + 5.0 + GAP_AFT, u - 5.0
    return px * dx + pu * du, w, pu * dx - px * du


def petal_sdf(x, y, z):
    s, w, n = petal_local(x, y, z)
    length, half0, half1 = 6.0, .895, 1.95
    half = half0 + (half1 - half0) * np.clip(s / length, 0, 1)
    slope = math.cos(math.atan((half1 - half0) / length))
    side = (np.abs(w) - half) * slope
    along = np.maximum(-s, s - length)
    plane = np.maximum(side, along)
    thick = np.abs(n) - .05
    outside = np.hypot(np.maximum(plane, 0), np.maximum(thick, 0))
    return np.where((plane > 0) | (thick > 0), outside, np.maximum(plane, thick))


def cable_sdf(x, y, z, radius):
    """Haubans : de la pointe arrière du mât au bord des pétales, dans les vides, et étais de proue."""
    angle = np.arctan2(z, y)
    r = np.hypot(y, z)
    step = math.pi / 6
    local = angle - np.round(angle / step) * step
    u, w = r * np.cos(local), r * np.sin(local)
    best = np.full(x.shape, 1e9, np.float32)
    tip = (-12.4, .0)
    ends = [(-5.2 - GAP_AFT - 5.2 * (rr - 5) / 3 + .2, rr) for rr in (6.0, 7.0, 8.0)]
    lines = [(tip, end) for end in ends] + [((12.45, 0.), (10.1 + GAP_FORE, 4.0))]
    for (ax, au), (bx, bu) in lines:
        ex, eu = bx - ax, bu - au
        t = np.clip(((x - ax) * ex + (u - au) * eu) / (ex * ex + eu * eu), 0, 1)
        best = np.minimum(best, np.sqrt((x - ax - t * ex) ** 2 + (u - au - t * eu) ** 2 + w * w))
    return best - radius


def render(shader, camera, **options):
    """Calcule une image par bandes, en parallèle, sans dépasser quelques gigaoctets de mémoire."""
    with ProcessPoolExecutor(max_workers=WORKERS) as pool:
        parts = list(pool.map(partial(shader, **options), camera.bands()))
    return tuple(np.concatenate([part[k] for part in parts]) for k in range(len(parts[0])))


class Camera:
    def __init__(self, eye, target, fov, width, height, up=(0, 0, 1), shift=(0, 0), roll=0):
        self.eye = np.array(eye, float)
        forward = np.array(target, float) - self.eye
        self.forward = forward / np.linalg.norm(forward)
        right = np.cross(self.forward, np.array(up, float))
        right /= np.linalg.norm(right)
        upward = np.cross(right, self.forward)
        c, s = math.cos(math.radians(roll)), math.sin(math.radians(roll))
        self.right, self.up = right * c + upward * s, upward * c - right * s
        self.width, self.height, self.top = width, height, 0
        self.focal = width / 2 / math.tan(math.radians(fov) / 2)
        self.cx, self.cy = width * (.5 + shift[0]), height * (.5 + shift[1])

    def rays(self):
        px, py = np.meshgrid(np.arange(self.width) + .5, np.arange(self.top, self.top + self.height) + .5)
        d = (self.forward[None, None] * self.focal + self.right * (px - self.cx)[..., None]
             - self.up * (py - self.cy)[..., None])
        d /= np.linalg.norm(d, axis=-1, keepdims=True)
        return d.reshape(-1, 3).astype(np.float32)

    def bands(self, rows=96):
        """La même caméra, découpée en bandes horizontales indépendantes."""
        for top in range(0, self.height, rows):
            band = copy.copy(self)
            band.top, band.height = top, min(rows, self.height - top)
            yield band

    def project(self, point):
        """Position d'un point dans l'image, en fractions de sa largeur et de sa hauteur."""
        v = np.array(point, float) - self.eye
        depth = v @ self.forward
        return ((self.cx + self.focal * (v @ self.right) / depth) / self.width,
                (self.cy - self.focal * (v @ self.up) / depth) / self.height)


def ground_texture(width=8192):
    """Carte du sol déroulée : longitude 0 à 360° en abscisse, sud en bas. Gardée dans _rendu/."""
    flanks = [(lon, BIOMES[biome][1], list(sol.flank_strips(side))) for lon, side, biome in sol.flanks()]
    tiles = [(cell, cell_color(cell.nature, cell.biome), sol.tile(cell.scale)) for cell in sol.cells() if cell.nature not in ("ocean", "relief")]
    stamp = hashlib.sha256((inspect.getsource(ground_texture) + repr((tiles, flanks, sol.BORDER))).encode()).hexdigest()[:10]
    cache = BUILD_DIR / f"sol-{width}-{stamp}.npz"
    if cache.exists():
        saved = np.load(cache)
        return saved["data"], saved["water"]
    height = int(width * 10 / 31.416)
    image = Image.new("RGB", (width, height), cell_color("ocean", ""))
    draw = ImageDraw.Draw(image)
    per_deg, per_m = width / 360, height / 10000
    border = int(sol.BORDER * per_m)
    for top in (0, height - border):
        draw.rectangle([0, top, width, top + border], fill="#7E9A55")

    def shape(lon, dist, offsets, color):
        """Contour en mètres autour d'un point, répété de part et d'autre du raccord de la carte."""
        for turn in (-360, 0, 360):
            cx, cy = (lon % 360 + turn) * per_deg, (5000 - dist) * per_m
            draw.polygon([(cx + east * per_deg / sol.DEGREE, cy - north * per_m) for east, north in offsets], fill=color)

    for cell, color, outline in tiles:
        shape(cell.lon, cell.dist, outline, "#7FA06A" if cell.nature in ("ilot", "ville") else color)
    for lon, color, strips in flanks:
        for strip in strips:
            shape(lon, 0, strip, color)
    rng = np.random.default_rng(12)
    data = (np.asarray(image, np.float32) / 255) ** 2.2
    water = data[..., 2] > data[..., 1] * 1.15
    noise = np.zeros((height, width), np.float32)
    for size, weight in ((24, .5), (96, .35), (384, .25)):
        small = rng.random((int(size * height / width) + 2, size)).astype(np.float32)
        noise += weight * np.asarray(Image.fromarray(small).resize((width, height), Image.BICUBIC))
    fine = rng.random((height, width)).astype(np.float32)
    fine = np.asarray(Image.fromarray((fine * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
    fine = (fine - .5) * 2.4
    gain = np.where(water, 1 + .12 * (noise - .55), .72 + .5 * noise + fine * .55)
    data = np.clip(data * gain[..., None], 0, 1).astype(np.float32)
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    np.savez(cache, data=data, water=water)
    return data, water


def longitude(y, z):
    """Longitude en radians. L'est suit la rotation, antihoraire pour qui regarde la proue depuis la poupe."""
    return np.arctan2(-z, y)


def lookup(texture, lon, y):
    """lon en radians, y en km vers le nord."""
    h, w = texture.shape[:2]
    ix = ((lon / (2 * math.pi)) % 1 * w).astype(np.int32) % w
    iy = np.clip((5 - y) / 10 * h, 0, h - 1).astype(np.int32)
    return texture[iy, ix]


def hexagon_edge(u, v, size):
    """Distance au bord d'un pavage hexagonal de largeur size, de 0 (bord) à 1 (centre)."""
    a, b = size, size * math.sqrt(3)
    x1, y1 = (u + a / 2) % a - a / 2, (v + b / 2) % b - b / 2
    x2, y2 = u % a - a / 2, v % b - b / 2
    nearer = x1 ** 2 + y1 ** 2 < x2 ** 2 + y2 ** 2
    x, y = np.abs(np.where(nearer, x1, x2)), np.abs(np.where(nearer, y1, y2))
    return 1 - np.maximum(x, x * .5 + y * math.sqrt(3) / 2) / (a / 2)


def exterior(camera, cut, lit, wall, cable_radius, key, fill, studio):
    """Vue de l'arche entière. cut : retire le quart du corps et de la glace tourné vers l'observateur."""
    opened, kept = build_grids(wall)
    origin = camera.eye.astype(np.float32)
    rays = camera.rays()
    total = len(rays)
    texture, _ = ground_texture(4096)
    cut_axes = cut

    def field(p, want_material=False):
        x, y, z = p[:, 0], p[:, 1], p[:, 2]
        r = np.hypot(y, z)
        d_open = sample(opened[0], x, r)
        cut_face = np.zeros(len(x), bool)
        if cut_axes is not None:
            a = y * cut_axes[0][0] + z * cut_axes[0][1]
            b = y * cut_axes[1][0] + z * cut_axes[1][1]
            wedge = np.minimum(a, b)
            cut_face = wedge > d_open
            d_open = np.maximum(d_open, wedge)
        d_kept = sample(kept[0], x, r)
        d_petal = petal_sdf(x, y, z)
        if cut_axes is not None:
            d_petal = np.maximum(d_petal, wedge * .999)
        d_cable = cable_sdf(x, y, z, cable_radius)
        if cut_axes is not None:
            d_cable = np.where(x < 0, np.maximum(d_cable, wedge), d_cable)
        d_sphere = np.sqrt((x - 12.5) ** 2 + r * r) - .11
        fields = np.stack([d_open, d_kept, d_petal, d_cable, d_sphere])
        if not want_material:
            return fields.min(0)
        which = fields.argmin(0)
        ix = np.clip((x - X0) / CELL, 0, opened[1].shape[0] - 1).astype(np.int32)
        ir = np.clip(r / CELL, 0, opened[1].shape[1] - 1).astype(np.int32)
        material = np.choose(which, [opened[1][ix, ir], kept[1][ix, ir], M["petale"], M["cable"], M["sphere"]])
        return material, cut_face & (which == 0)

    t = np.zeros(total, np.float32)
    b = (rays @ origin)
    disc = b * b - (origin @ origin - 15.5 ** 2)
    alive = np.nonzero(disc > 0)[0]
    t[alive] = np.maximum(-b[alive] - np.sqrt(disc[alive]), 0)
    far = np.zeros(total, np.float32)
    far[alive] = -b[alive] + np.sqrt(disc[alive])
    hit = np.zeros(total, bool)
    for _ in range(260):
        if not len(alive):
            break
        d = field(origin + rays[alive] * t[alive, None])
        t[alive] += np.maximum(d * .86, .0015)
        done = d < .004
        hit[alive[done]] = True
        alive = alive[~done & (t[alive] < far[alive])]
    index = np.nonzero(hit)[0]
    p = origin + rays[index] * t[index, None]
    material, cut_face = field(p, True)
    e = .012
    normal = np.stack([field(p + np.eye(3, dtype=np.float32)[k] * e) - field(p - np.eye(3, dtype=np.float32)[k] * e)
                       for k in range(3)], -1)
    normal /= np.linalg.norm(normal, axis=-1, keepdims=True) + 1e-9
    normal *= -np.sign((normal * rays[index]).sum(-1, keepdims=True))

    x, y, z = p.T
    r = np.hypot(y, z)
    albedo = np.zeros((len(index), 3), np.float32)
    emit = np.zeros_like(albedo)

    def paint(mask, color):
        albedo[mask] = hex_rgb(color)

    body = np.isin(material, [M["coque"], M["fond"], M["col"]])
    paint(body, "#4A4642" if studio else "#2A2725")
    inner = body & (r < BODY_R - wall * .5) & ~cut_face
    profile = np.array([(d / 1000, rr / 1000) for rr, d in smooth_profile()])
    depth_here = np.interp(r, profile[::-1, 1], profile[::-1, 0])
    inside = inner & (np.abs(x) < BODY_H - depth_here + .0)
    ground = inside & (material == M["coque"])
    lon = longitude(y, z)
    albedo[ground] = lookup(texture, lon[ground], x[ground]) * 1.25
    paint(inside & (material != M["coque"]), "#A9CBE2")
    glow = inside & True
    paint(material == M["glace"], "#A9D0E6" if studio else "#8FBBD6")
    shade = material == M["bouclier"]
    paint(shade, "#8E979E")
    paint(material == M["moyeu"], "#2A9C95")
    paint(material == M["mat"], "#54689F")
    paint(material == M["sphere"], "#C9B48A")
    paint(material == M["cable"], "#8C97A5")
    paint(cut_face & body, "#C08A5A")
    paint(cut_face & (material == M["glace"]), "#CBE6F4")
    paint(cut_face & shade, "#C3CBD1")
    sunny = material == M["soleil"]
    emit[sunny] = np.array([1.5, 1.2, .72])

    # bourrelets de la coque (motif agrandi) et joints des grands blocs de glace
    hull = body & ~inside & ~cut_face & (r > BODY_R - .02)
    ridge = .5 + .5 * np.cos(2 * math.pi * x / .1)
    albedo[hull] *= (.82 + .3 * ridge[hull])[:, None]
    ring = hull & (np.abs((x + .5) % 1.0 - .5) < .018)
    albedo[ring] *= 2.2
    icy = (material == M["glace"]) & ~cut_face
    front = icy & (x > 10.1 + GAP_FORE - .03)
    u = np.where(front, y, lon * 4.6)
    v = np.where(front, z, x)
    edge = hexagon_edge(u, v, .9)
    albedo[icy] *= (.8 + .24 * np.clip(edge * 14, 0, 1))[icy][:, None]

    petal = material == M["petale"]
    s, w, n = petal_local(x, y, z)
    engine = petal & (n > .02)
    cells = hexagon_edge(s, w, .37)
    nozzle = hexagon_edge(s, w, .05)
    paint(petal, "#7E8890")
    if lit:
        core = np.clip(cells * 6, 0, 1) * (.7 + .3 * np.clip(nozzle * 2.2, 0, 1))
        emit[engine] = (np.array([1.25, 1.35, 1.6]) * core[engine][:, None] ** 1.5 + np.array([.34, .20, .17]))
        rim = petal & ~engine
        emit[rim] = np.array([.10, .07, .06]) * np.clip(1 - cells * 10, 0, 1)[rim][:, None] * 3
    else:
        albedo[engine] = hex_rgb("#D9472B") * (.55 + .5 * np.clip(cells * 10, 0, 1))[engine][:, None]

    light = np.zeros(len(index), np.float32)
    for direction, power in (key, fill):
        direction = np.array(direction, float)
        direction /= np.linalg.norm(direction)
        lam = np.clip(normal @ direction, 0, 1)
        if power > .5:
            # ombre portée douce
            shadow = np.ones(len(index), np.float32)
            reach = np.full(len(index), .06, np.float32)
            start = p + normal * .02
            for _ in range(46):
                d = field(start + direction.astype(np.float32) * reach[:, None])
                shadow = np.minimum(shadow, np.clip(9 * d / reach, 0, 1))
                reach += np.clip(d, .03, 1.2)
            lam *= .25 + .75 * shadow
        light += lam * power
    occlusion = np.ones(len(index), np.float32)
    for reach in (.15, .5, 1.2):
        occlusion *= np.clip(.45 + .55 * field(p + normal * reach) / reach, 0, 1) ** .6
    ambient = (.34 if studio else .10) * occlusion
    color = albedo * (light + ambient)[:, None] + emit
    # lumière du soleil intérieur sur le monde habité
    toward = np.stack([np.clip(x, -1.3, 1.3) - x, -y, -z], -1)
    toward /= np.linalg.norm(toward, axis=-1, keepdims=True) + 1e-9
    warm = np.clip((normal * toward).sum(-1), 0, 1)
    color[glow] += (albedo * warm[:, None] * np.array([1.0, .95, .82]) * (.95 if studio else 1.1))[glow]
    facing = np.clip(-(normal * rays[index]).sum(-1), 0, 1)
    if not studio:
        color += ((1 - facing) ** 3)[:, None] * np.array([.05, .08, .13]) * occlusion[:, None]
        # la corolle éclaire l'arrière de l'arche
        aft = np.clip((-x - 3) / 9, 0, 1) * (.25 + .75 * np.clip(-normal[:, 0], 0, 1))
        color += albedo * aft[:, None] * np.array([1.0, .8, .75]) * 1.1

    image = np.zeros((total, 3), np.float32)
    image[index] = color
    depth = np.where(hit, t, 1e9)
    return image.reshape(camera.height, camera.width, 3), hit.reshape(camera.height, camera.width), depth.reshape(camera.height, camera.width)


def plume(camera, depth, factor=6):
    """Voile de plasma derrière la corolle, intégré le long de chaque rayon."""
    small = Camera.__new__(Camera)
    small.__dict__.update(camera.__dict__)
    small.width, small.height = camera.width // factor, camera.height // factor
    small.focal, small.cx, small.cy = camera.focal / factor, camera.cx / factor, camera.cy / factor
    rays = small.rays()
    limit = depth[::factor, ::factor][:small.height, :small.width].reshape(-1)
    total = np.zeros((len(rays), 3), np.float32)
    span = np.linspace(8, 70, 150, dtype=np.float32)
    for a, b in zip(span[:-1], span[1:]):
        t = (a + b) / 2
        p = camera.eye.astype(np.float32) + rays * t
        x, r = p[:, 0], np.hypot(p[:, 1], p[:, 2])
        back = -x - 5.2 - GAP_AFT
        surface = 5 + np.clip(back, 0, 5.2) * 3 / 5.2
        beyond = back - np.clip((r - 5) * 5.2 / 3, 0, 5.2)
        width = 8 + np.clip(back - 5.2, 0, None) * .1
        ring = np.exp(-((r - 6.3) / 2.3) ** 2) * np.clip((width - r) / 1.5, 0, 1) + .25 * np.exp(-(r / 6) ** 4)
        density = np.where(beyond > 0, np.exp(-beyond / 4.5) * ring, 0) * (t < limit) * (b - a)
        fade = np.exp(-np.clip(beyond, 0, None) / 6)[:, None]
        total += density[:, None] * (np.array([.62, .74, 1.0]) * fade + np.array([.55, .42, .85]) * (1 - fade)) * .05
    layers = [Image.fromarray(total.reshape(small.height, small.width, 3)[..., k]).resize((camera.width, camera.height), Image.BICUBIC)
              for k in range(3)]
    grain = np.random.default_rng(5).normal(0, .004, (camera.height, camera.width, 1))
    return np.clip(np.stack([np.asarray(layer) for layer in layers], -1) * (1 + grain), 0, None).astype(np.float32)


def soften(layer, radius):
    """Flou large d'un plan en virgule flottante : réduction, lissage, agrandissement."""
    height, width = layer.shape
    factor = max(int(radius), 1)
    small = np.asarray(Image.fromarray(layer).resize((width // factor + 1, height // factor + 1), Image.BOX))
    for axis in (0, 1):
        padded = np.pad(small, [(3, 3) if k == axis else (0, 0) for k in (0, 1)], mode="edge")
        small = sum(w * np.take(padded, np.arange(small.shape[axis]) + k, axis)
                    for k, w in enumerate((.03, .11, .22, .28, .22, .11, .03)))
    return np.asarray(Image.fromarray(small.astype(np.float32)).resize((width, height), Image.BICUBIC))


def bloom(image, radius, strength):
    bright = np.clip(image - .75, 0, 3).astype(np.float32)
    result = np.zeros_like(image)
    for scale, weight in ((1, .55), (4, .3), (12, .25)):
        for k in range(3):
            result[..., k] += weight * soften(bright[..., k], radius * scale * .8)
    return image + np.clip(result, 0, None) * strength


def stars(height, width, scale, seed=7):
    rng = np.random.default_rng(seed)
    sky = np.zeros((height, width, 3), np.float32)
    count = 2600
    px, py = (rng.random(count) * width).astype(int), (rng.random(count) * height).astype(int)
    power = rng.pareto(2.2, count) * .09 + .03
    tint = np.stack([1 + rng.normal(0, .15, count), np.ones(count), 1 + rng.normal(.08, .18, count)], -1)
    size = max(int(round(scale * 2)), 1)
    for i in range(count):
        sky[py[i]:py[i] + size, px[i]:px[i] + size] = np.clip(power[i], 0, 1.2) * tint[i]
    return sky


def finish(image, width, height, path, exposure=1.0):
    mapped = image * exposure
    mapped = mapped * (1 + mapped / 9) / (1 + mapped)
    mapped = np.clip(mapped * 1.18, 0, 1) ** (1 / 2.2)
    picture = Image.fromarray((mapped * 255 + .5).astype(np.uint8)).resize((width, height), Image.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    picture.save(path, quality=90, subsampling=0, optimize=True)
    print("écrit :", path.name, picture.size)


def render_cover(scale):
    width, height = int(1400 * scale), int(1980 * scale)
    over = oversampling(scale)
    camera = Camera((-25, 33, 13), (-1.6, 0, 0), 37, int(width * over), int(height * over), shift=(-.02, .10), roll=-30)
    build_grids(.06), ground_texture(4096)
    image, hit, depth = render(exterior, camera, cut=None, lit=True, wall=.06, cable_radius=.012,
                               key=((.5, .75, .75), .95), fill=((-.3, -.4, .9), .14), studio=False)
    sky = stars(camera.height, camera.width, scale * over / 2)
    image = np.where(hit[..., None], image, sky) + plume(camera, depth)
    image = bloom(image, 2.5 * scale * over, .5)
    finish(image, width, height, BUILD_DIR / "couverture.jpg", 1.25)


CUTAWAY_ANCHORS = {
    "corolle": (-9.2, -4.0, -6.0), "bouclier_eau": (-10.2, 0.0, 2.1), "corps": (1.5, -4.2, -2.7), "soleil": (.55, -.6, -.14),
    "moyeu": (-1.3, -.3, .3), "mat": (-4.2, -.15, .15), "glace": (7.6, -4.1, -1.8), "sphere": (12.5, 0, 0),
}


def cutaway_camera(width, height):
    return Camera((9, -40, 17), (-.1, 0, .25), 38.5, width, height)


def write_anchors():
    """Position, dans l'image, des pièces à légender (lue par figures_vaisseau.anatomie)."""
    camera = cutaway_camera(1700, 1082)
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    (BUILD_DIR / "ecorche.json").write_text(json.dumps({k: camera.project(v) for k, v in CUTAWAY_ANCHORS.items()}, indent=1), encoding="utf-8")


def render_cutaway(scale):
    width, height = int(1700 * scale), int(1082 * scale)
    over = oversampling(scale)
    camera = cutaway_camera(int(width * over), int(height * over))
    build_grids(.11), ground_texture(4096)
    image, hit, depth = render(exterior, camera, cut=((-1, 0), (0, 1)), lit=False, wall=.11, cable_radius=.016,
                               key=((.35, -.6, .9), .95), fill=((.3, -1, -.1), .32), studio=True)
    image = np.where(hit[..., None], image, 1e4)
    write_anchors()
    finish(image, width, height, BUILD_DIR / "ecorche.jpg", 1.25)


def value_noise(p, seed):
    """Bruit lissé en 3D."""
    rng = np.random.default_rng(seed)
    table = rng.random(4096).astype(np.float32)
    base = np.floor(p).astype(np.int64)
    f = p - base
    f = f * f * (3 - 2 * f)
    total = np.zeros(len(p), np.float32)
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                key = ((base[:, 0] + dx) * 73856093 ^ (base[:, 1] + dy) * 19349663 ^ (base[:, 2] + dz) * 83492791) & 4095
                total += table[key] * (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
    return total


def fractal(p, seed, octaves=4):
    total, weight = np.zeros(len(p), np.float32), .5
    for k in range(octaves):
        total += weight * value_noise(p * 2 ** k, seed + k)
        weight /= 2
    return total


def interior(camera):
    """Le monde habité vu par un observateur en vol."""
    sea = BODY_R - .075
    rays = camera.rays()
    origin = camera.eye.astype(np.float32)
    texture, water = ground_texture()
    profile = np.array([(r / 1000, d / 1000) for r, d in smooth_profile()])[::-1]
    crest = [math.radians(a) for a in P("relief.longitudes")]
    total = len(rays)
    top = P("relief.hauteur") / 1000

    def height_field(lon, x):
        """Hauteur du sol : trois crêtes aux flancs en terrasses, dont le pied suit le bord des cases, et aux bouts en biseau."""
        h = np.zeros(len(lon), np.float32)
        for c in crest:
            across = ((lon - c + math.pi) % (2 * math.pi) - math.pi) * BODY_R
            foot = sol.relief_foot(np.sign(across), np.clip(x, -BODY_H, BODY_H) * 1000) / 1000
            ridge = np.clip(np.minimum(1 - np.abs(across) / foot, (BODY_H - np.abs(x)) / (BODY_H - sol.CREST_HALF / 1000)), 0, 1)
            steps = ridge * 9
            h = np.maximum(h, top * (np.floor(steps) + np.clip((steps % 1) * 2.2, 0, 1)) / 9)
        return h

    def distance(p):
        x = p[:, 0]
        r = np.hypot(p[:, 1], p[:, 2])
        lon = longitude(p[:, 1], p[:, 2])
        ground = (sea - height_field(lon, x) - r) * .46
        wall = (BODY_H - np.interp(r, profile[:, 0], profile[:, 1]) - .046 - np.abs(x)) * .5
        col = r - .546
        sun = np.maximum(r - (.55 + .12 * np.clip(1 - (x / 1.4) ** 2, 0, 1)), np.abs(x) - 1.4)
        return ground, wall, col, sun

    t = np.full(total, .02, np.float32)
    alive = np.arange(total)
    code = np.zeros(total, np.int8)
    for _ in range(300):
        if not len(alive):
            break
        fields = np.stack(distance(origin + rays[alive] * t[alive, None]))
        d = fields.min(0)
        code[alive] = fields.argmin(0)
        t[alive] += np.maximum(d, .0006)
        alive = alive[d > .0012 * (1 + t[alive] * .4)]
    p = origin + rays * t[:, None]
    x = p[:, 0]
    r = np.hypot(p[:, 1], p[:, 2])
    lon = longitude(p[:, 1], p[:, 2])

    color = np.zeros((total, 3), np.float32)
    ground = code == 0
    base = lookup(texture, lon, x)
    wet = lookup(water, lon, x)
    lift = height_field(lon, x)
    eps = .01
    slope = (height_field(lon + eps / BODY_R, x) - height_field(lon - eps / BODY_R, x)) / (2 * eps)
    relief = np.clip(1 - .28 * np.abs(slope), .4, 1)
    detail = fractal(np.stack([x * 9, lon * BODY_R * 9, lift * 6], -1), 3, 5)
    sunlight = 1.02 * np.clip(1 - (np.abs(x) - 3.4) / 2.6, .55, 1)
    dry = ground & ~wet
    color[dry] = (base * (.55 + .95 * detail)[:, None] * (relief * sunlight)[:, None])[dry] * 1.5
    # reflet du soleil sur l'eau
    up = np.stack([np.zeros(total), -np.cos(lon), np.sin(lon)], -1).astype(np.float32)
    bounce = rays - 2 * (rays * up).sum(-1, keepdims=True) * up
    to_sun = np.stack([np.clip(x + bounce[:, 0] * 4.3, -1.4, 1.4) - x, -p[:, 1], -p[:, 2]], -1)
    to_sun /= np.linalg.norm(to_sun, axis=-1, keepdims=True)
    gleam = np.clip((bounce * to_sun).sum(-1), 0, 1) ** 60
    sea_mask = ground & wet
    color[sea_mask] = (base * (.75 + .3 * detail)[:, None] * 1.25 + gleam[:, None] * np.array([1.0, .92, .75]) * .9
                       + np.array([.02, .05, .08]))[sea_mask]
    wall = code == 1
    shade = np.clip((r - .5) / 4.4, 0, 1)
    sky = np.array([.20, .42, .78]) * (1 - .25 * shade)[:, None] + np.array([.18, .20, .16]) * ((1 - shade) ** 2)[:, None]
    mottled = .9 + .2 * fractal(np.stack([lon * 7, r * 1.2, np.sign(x)], -1), 11, 4)
    color[wall] = (sky * mottled[:, None])[wall] * 1.05
    color[code == 2] = np.array([.42, .44, .44])
    glow = code == 3
    cells = hexagon_edge(x, lon * .6, .06)
    color[glow] = np.array([4.6, 4.1, 3.1]) * (.86 + .14 * np.clip(cells * 6, 0, 1))[glow][:, None]

    # voiles climatiques : surfaces transparentes, de la crête au fuseau, décalées vers l'ouest
    veil = np.zeros((total, 3), np.float32)
    cover = np.zeros(total, np.float32)
    clouds = np.zeros(total, np.float32)
    steps = 170
    previous = None
    shift = math.radians(84)
    for k in range(steps):
        u = (k + .5) / steps
        reach = t * u ** 1.25
        q = origin + rays * reach[:, None]
        rq = np.hypot(q[:, 1], q[:, 2])
        lq = longitude(q[:, 1], q[:, 2])
        part = np.clip((4.325 - rq) / (4.325 - .67), 0, 1)
        offset = lq + shift * part ** 1.7
        signed = np.stack([(offset - c + math.pi) % (2 * math.pi) - math.pi for c in crest])
        span_ok = (rq < 4.34) & (rq > .6)
        if previous is not None:
            crossing = ((signed * previous[0] < 0) & (np.abs(signed) < .5) & (np.abs(previous[0]) < .5)) & span_ok & previous[1]
            amount = crossing.any(0)
            opacity = .13 * amount * np.clip(1 - reach / 16, .2, 1)
            veil += ((1 - cover) * opacity)[:, None] * np.array([.86, .95, 1.0])
            cover += (1 - cover) * opacity
        previous = (signed, span_ok)
        near = np.maximum(np.clip((np.cos(lq - math.radians(14)) - .55) / .3, 0, 1), np.clip((np.cos(lq - math.radians(160)) - .88) / .1, 0, 1))
        level = sea - rq
        band = np.clip((level - 1.2) / .35, 0, 1) * np.clip((3.1 - level) / .9, 0, 1) * near * np.clip((4.2 - np.abs(q[:, 0])) / .8, 0, 1)
        active = np.nonzero(band > .02)[0]
        if len(active):
            dense = fractal(q[active] * 1.5 + 40, 21, 4)
            step_length = t[active] * 1.25 * u ** .25 / steps
            clouds[active] += np.clip(dense - .50, 0, 1) * band[active] * step_length * 9
    thick = 1 - np.exp(-clouds)
    color = color * (1 - thick[:, None]) + np.array([.95, .96, .98]) * .92 * thick[:, None]
    haze = 1 - np.exp(-np.clip(t - .3, 0, None) / 24)
    haze = np.where(glow, haze * .12, haze)
    color = color * (1 - haze[:, None]) + np.array([.47, .64, .86]) * haze[:, None]
    color = color * (1 - cover[:, None]) + veil * .95
    return (color.reshape(camera.height, camera.width, 3).astype(np.float32),)


def render_interior(scale):
    """Depuis le sud, à 800 m d'altitude, le regard vers la proue."""
    width, height = int(1700 * scale), int(1082 * scale)
    over = oversampling(scale)
    lon0, radius = math.radians(64), BODY_R - .075 - .8
    eye = np.array([-3.25, radius * math.cos(lon0), -radius * math.sin(lon0)])
    inward = np.array([0, -math.cos(lon0), math.sin(lon0)])
    target = eye + np.array([1, 0, 0]) + inward * .46
    camera = Camera(eye, target, 104, int(width * over), int(height * over), up=inward)
    ground_texture()
    image, = render(interior, camera)
    finish(bloom(image, 4.5 * scale * over, .5), width, height, BUILD_DIR / "interieur.jpg", 1.35)


SCENES = {"couverture": render_cover, "ecorche": render_cutaway, "interieur": render_interior}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("scenes", nargs="*", choices=list(SCENES) + [[]], default=[])
    parser.add_argument("--echelle", type=float, default=1.0, help="0.25 pour un essai rapide")
    options = parser.parse_args()
    for name in options.scenes or SCENES:
        SCENES[name](options.echelle)
