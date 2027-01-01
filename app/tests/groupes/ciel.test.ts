// Groupe « ciel » : étoiles et lumière du dehors.
import { readFileSync } from 'node:fs';
import { NodeMaterial } from '@babylonjs/core/Materials/Node/nodeMaterial.js';
import { describe, expect, it } from 'vitest';
import type { Destination, Vec3 } from '../../src/app/contracts.ts';
import { addScaled, DEG, dot, normalize, polarPoint, scale, sub, cross } from '../../src/model/index.ts';
import { blackbodyLuminance, createSky, equatorial, parseCatalogue } from '../../src/model/sky.ts';
import { pointIn } from '../../src/model/frames.ts';
import { skyReflection, type Reflectance } from '../../src/model/exterior-light.ts';
import { ark, dataset } from '../outils.ts';

const catalogue = parseCatalogue(readFileSync(new URL('../../contenu/etoiles/etoiles.csv', import.meta.url), 'utf8'));
const outside = ark.outside(), { sky, glow } = outside, { size } = ark.geometry;
const VOYAGES = ['epsilon_eridani', 'proxima'] as const;
const fields = Object.fromEntries(VOYAGES.map((v) => [v, sky.starsFor(catalogue, v)])) as Record<Destination, ReturnType<typeof sky.starsFor>>;
const angle = (a: Vec3, b: Vec3): number => Math.acos(Math.min(1, dot(normalize(a), normalize(b)))) / DEG;
/** Rang de l'étoile la plus brillante à moins d'un dixième de degré de cette place. */
const starAt = (ra: number, dec: number): number => catalogue.reduce((best, s, k) => (angle(equatorial(s.rightAscension, s.declination), equatorial(ra, dec)) < 0.1 && (best < 0 || s.magnitude < catalogue[best].magnitude) ? k : best), -1);
/** Coordonnées J2000 et magnitudes usuelles, d'une autre source que le catalogue. */
const KNOWN: Record<string, readonly [number, number, number]> = {
  Sirius: [101.287, -16.716, -1.46], Procyon: [114.825, 5.225, 0.37], 'Alpha du Centaure': [219.902, -60.834, -0.01], Altaïr: [297.696, 8.868, 0.76], Véga: [279.235, 38.784, 0.03],
  Capella: [79.172, 45.998, 0.08], Arcturus: [213.915, 19.182, -0.05], Bételgeuse: [88.793, 7.407, 0.45], Rigel: [78.634, -8.202, 0.13], Polaris: [37.955, 89.264, 1.98],
};

describe('le ciel vu de l\'arche', () => {
  it('a un catalogue trié, sans doublon, où chaque étoile se voit d\'un point du trajet', () => {
    expect(catalogue.length).toBeGreaterThan(8900);
    for (let k = 1; k < catalogue.length; k++) expect(catalogue[k].id).toBeGreaterThan(catalogue[k - 1].id);
    for (const s of catalogue) expect([s.rightAscension, s.declination, s.magnitude].every(Number.isFinite), String(s.id)).toBe(true);
  });
  it.each(Object.entries(KNOWN))('place %s au Départ, avec son éclat', (_, [ra, dec, magnitude]) => {
    const k = starAt(ra, dec), expected = sky.routes.epsilon_eridani.toArk(equatorial(ra, dec)), { direction, illuminance } = sky.appearance(fields.epsilon_eridani[k], 0, 'epsilon_eridani');
    expect(angle(direction, expected)).toBeLessThan(0.02);
    expect(Math.abs(sky.magnitudeOf(illuminance) - magnitude)).toBeLessThan(0.15);
  });
  it.each(VOYAGES)('a le Soleil à la poupe et l\'étoile visée à la proue, vers %s', (voyage) => {
    const { arrival } = ark.voyages[voyage], [ra, dec] = voyage === 'proxima' ? [217.43, -62.68] : [53.23, -9.46], k = starAt(ra, dec);
    for (const date of [50, 300, arrival * 0.6, arrival - 5]) {
      expect(angle(sky.sunAt(date, voyage).direction, [-1, 0, 0]), `Soleil, an ${date}`).toBeLessThan(0.5);
      expect(angle(sky.appearance(fields[voyage][k], date, voyage).direction, [1, 0, 0]), `cible, an ${date}`).toBeLessThan(0.02);
    }
    // Au Départ, l'angle du Soleil et de l'axe est celui de la route et du plan des planètes ; il est du côté que montrent les vues.
    const start = sky.sunAt(0, voyage).direction;
    expect(angle(start, [-1, 0, 0])).toBeCloseTo(voyage === 'proxima' ? 45 : 28, -0.5);
    expect(start[2]).toBeGreaterThan(0);
  });
  it('déplace les étoiles proches comme le dit ciel.constellations', () => {
    // La documentation arrondit au degré, ou au dixième sous un degré ; les distances des étoiles lointaines diffèrent d'un catalogue à l'autre.
    // Alpha du Centaure est à 0,2 al de Proxima : l'arrondi de leurs distances au centième d'année-lumière y vaut deux degrés.
    ark.parameters.list<string>('ciel.constellations').forEach((text, k) => {
      const voyage = VOYAGES[k], { arrival } = ark.voyages[voyage];
      for (const [, name, degrees] of text.matchAll(/([A-ZÉ][\p{L}]+(?: du Centaure)?) (\d+(?:,\d+)?)°/gu)) {
        if (name === 'Ourse') continue; // plusieurs étoiles
        const [ra, dec] = KNOWN[name], star = fields[voyage][starAt(ra, dec)], written = Number(degrees.replace(',', '.'));
        expect(Math.abs(angle(star.position, sub(star.position, sky.arkPosition(arrival, voyage))) - written), `${name} vers ${voyage}`).toBeLessThan(name === 'Alpha du Centaure' && voyage === 'proxima' ? 2.5 : degrees.includes(',') ? 0.1 : 0.55);
      }
    });
  });
  it('donne au Soleil, à la cible et à Sirius les éclats de la documentation', () => {
    for (const [voyage, id, target] of [['epsilon_eridani', 'ciel.eri_eclats', [53.23, -9.46]], ['proxima', 'ciel.proxima_eclats', [217.43, -62.68]]] as const) {
      const field = fields[voyage], star = field[starAt(target[0], target[1])], sirius = field[starAt(101.287, -16.716)];
      for (const row of ark.parameters.list<readonly number[]>(id)) {
        const seen = (s: (typeof field)[number]): number => sky.magnitudeOf(sky.appearance(s, row[0], voyage).illuminance), late = row[0] > ark.voyages[voyage].arrival * 0.98;
        expect(Math.abs(seen(field[field.length - 1]) - row[2]), `Soleil, an ${row[0]}`).toBeLessThan(0.15);
        // Près du but, l'éclat dépend de la dernière fraction du chemin : la table est lue à quelques ans près.
        expect(Math.abs(seen(star) - row[3]), `cible, an ${row[0]}`).toBeLessThan(late ? 1 : 0.25);
        expect(Math.abs(seen(sirius) - row[row.length - 1]), `Sirius, an ${row[0]}`).toBeLessThan(0.12);
      }
    }
  });
  it('resserre les étoiles vers l\'avant de la valeur de ciel.aberration_max', () => {
    const side = { position: [sky.arkPosition(800, 'epsilon_eridani')[0], 1000, 0] as Vec3, flux: 1, color: [1, 1, 1] as Vec3 }, { direction } = sky.appearance(side, 800, 'epsilon_eridani');
    expect(Math.asin(direction[0])).toBeCloseTo(ark.parameters.number('ciel.aberration_max'), 3);
  });
  it('suit une distance changée : l\'étoile visée reste au bout de la route', () => {
    const wide = ark.withParameters({ 'trajet.distance': ark.parameters.number('trajet.distance') * 1.1 }), moved = createSky(wide.parameters, wide, dataset.content.representation.light.outside);
    expect(moved.travelled(2000, 'epsilon_eridani') / sky.travelled(2000, 'epsilon_eridani')).toBeCloseTo(1.1, 4);
  });
});

describe('la lumière du dehors', () => {
  it('donne au Soleil l\'éclairement de la fiche', () => {
    for (const [date, lux] of [[0, 4700], [18, 30], [60, 0.24], [120, 0.014], [300, 2e-4], [447, 3e-5]]) expect(sky.sunAt(date, 'epsilon_eridani').illuminance / lux, `an ${date}`).toBeCloseTo(1, -0.6);
  });
  it('donne à la corolle la température et la luminance de la fiche', () => {
    expect(outside.temperature / 5420).toBeCloseTo(1, 2);
    expect(outside.coreLuminance / 1.4e9).toBeCloseTo(1, 1);
    expect(blackbodyLuminance(3050) / 3e7).toBeCloseTo(1, 0);
  });

  const RINGS = 10, attach = ark.flip.corolla(0).x, lon = ark.flip.petalLongitude(0);
  /** Moyenne sur une surface ronde, d'un bout à l'autre ; normale : vers la proue, et en s'éloignant de l'axe. */
  function mean(from: readonly [number, number], to: readonly [number, number], [along, out]: readonly [number, number], f: (p: Vec3, n: Vec3) => number): number {
    const l = Math.hypot(along, out); let sum = 0, area = 0;
    for (let k = 0; k < RINGS; k++) for (let m = 0; m < 4; m++) {
      const t = (k + 0.5) / RINGS, r = from[1] + (to[1] - from[1]) * t, angleAt = lon + m * 90 / size.petalCount, d = polarPoint(0, 1, angleAt), n: Vec3 = [along / l, d[1] * out / l, d[2] * out / l];
      sum += r * f(addScaled(polarPoint(from[0] + (to[0] - from[0]) * t, r, angleAt), n, 1), n); area += r;
    }
    return sum / area;
  }
  const root = [attach, size.corollaRadius] as const, cone = [size.coneX, size.coneRadius] as const, skirt = [size.skirtX, size.skirtRadius] as const, hull = [[-size.halfLength, size.radius], [size.halfLength, size.radius]] as const;
  const across = (to: readonly [number, number], sign: number): [number, number] => [sign * (to[1] - root[1]), -sign * (to[0] - root[0])];
  it('envoie la lueur de la corolle où le tirage de rayons de la fiche la trouve', () => {
    // 31 % sur le cône, 1,2 % sur la jupe, 12 % sur les autres pétales, rien sur la coque ni sur la glace.
    const surface = ark.parameters.number('corolle.surface'), coneArea = Math.PI * (root[1] + cone[1]) * Math.hypot(cone[0] - root[0], cone[1] - root[1]), skirtArea = Math.PI * (root[1] + skirt[1]) * Math.hypot(skirt[0] - root[0], skirt[1] - root[1]);
    for (const f of [glow.direct, glow.irradiance]) {
      expect(Math.abs(mean(root, cone, across(cone, 1), (p, n) => f(p, n)) * coneArea / surface - 0.31)).toBeLessThan(0.03);
      expect(Math.abs(mean(root, skirt, across(skirt, -1), (p, n) => f(p, n)) * skirtArea / surface - 0.012)).toBeLessThan(0.004);
      expect(mean(...hull, [0, 1], (p, n) => f(p, n))).toBeLessThan(1e-4);
    }
    expect(mean(root, [attach - size.petalLength * Math.cos(size.petalAngle), size.corollaRadius + size.petalLength * Math.sin(size.petalAngle)], [-Math.sin(size.petalAngle), -Math.cos(size.petalAngle)], (p, n) => glow.direct(p, n))).toBeCloseTo(0.12, 1);
  });
  it('ne laisse rien passer à travers une paroi, même pour une pose qui montre les étoiles', () => {
    const petal = [attach - size.petalLength * Math.cos(size.petalAngle), size.corollaRadius + size.petalLength * Math.sin(size.petalAngle)] as const, exact = (p: Vec3, n: Vec3): number => glow.irradiance(p, n);
    expect(mean(root, cone, across(cone, -1), exact), 'dedans du cône').toBe(0);
    expect(mean(root, skirt, across(skirt, 1), exact), 'devant de la jupe').toBe(0);
    expect(mean(root, petal, [Math.sin(size.petalAngle), Math.cos(size.petalAngle)], exact), 'dos des pétales').toBe(0);
    expect(mean(...hull, [0, 1], exact), 'coque').toBe(0);
    expect(mean([size.halfLength + 50, size.radius], [size.halfLength + 5000, size.radius], [0, 1], exact), 'glace').toBe(0);
  });
  it('donne à la proue l\'image de la poupe', () => {
    const n = normalize([-0.5, -0.8, 0.2]), p = polarPoint(-9000, 4000, 30);
    expect(glow.irradiance([-p[0], p[1], p[2]], [-n[0], n[1], n[2]], 1)).toBeCloseTo(glow.irradiance(p, n, -1), 12);
  });

  /** Le Soleil caché ou non, par un tirage direct : pétales plats, jupe et corps en vraies surfaces. */
  function hidden(p: Vec3, d: Vec3): boolean {
    for (let k = 0; k < size.petalCount; k++) {
      const f = ark.flip.petalFrame(k, 0), t = dot(sub(f.position, p), f.Z) / dot(d, f.Z), hit = sub(addScaled(p, d, t), f.position), y = dot(hit, f.Y);
      if (t > 50 && y > 0 && y < size.petalLength && Math.abs(dot(hit, f.X)) < size.petalInner + (size.petalOuter - size.petalInner) * y / size.petalLength) return true;
    }
    for (let t = 20; t < 30000; t += 10) {
      const q = addScaled(p, d, t), r = Math.hypot(q[1], q[2]), edge = size.corollaRadius + (attach - q[0]) / (attach - size.skirtX) * (size.skirtRadius - size.corollaRadius);
      if (Math.abs(q[0]) < size.halfLength && r < size.radius) return true;
      if (q[0] < attach && q[0] > size.skirtX && Math.abs(r - edge) < 15) return true;
    }
    return false;
  }
  it('porte l\'ombre de la jupe, du corps et des pétales devant le Soleil du Départ', () => {
    const sun = sky.sunAt(0, 'epsilon_eridani').direction;
    let wrong = 0, count = 0;
    for (let x = -4800; x < 5000; x += 400) for (let a = 0; a < 360; a += 15) {
      const n = polarPoint(0, 1, a), p = addScaled(polarPoint(x, size.radius, a), n, 2);
      if (dot(n, sun) <= 0.02) continue;
      count++; if (hidden(p, sun) !== (outside.sunShare(p, sun, 0) < 0.5)) wrong++;
    }
    expect(count).toBeGreaterThan(200);
    expect(wrong / count).toBeLessThan(0.03);
    // Sur la ligne tournée vers le Soleil, l'ombre de la jupe s'arrête où la fiche le calcule.
    const toward = normalize([0, sun[1], sun[2]]), edge = size.skirtX + (size.skirtRadius - size.radius) / Math.tan(Math.acos(-sun[0])), line = (x: number): Vec3 => addScaled([x, 0, 0], toward, size.radius);
    expect(outside.sunShare(line(edge - 60), sun, 0)).toBe(0);
    expect(outside.sunShare(line(edge + 60), sun, 0)).toBe(1);
  });
  it('n\'ombre un pétale que par les autres pétales, d\'un bord à l\'autre de sa face', () => {
    const { petals } = outside, inCone = (q: Vec3): boolean => { const t = (petals.x - q[0]) / (petals.x - size.coneX); return t > 0 && t < 1 && Math.hypot(q[1], q[2]) < size.corollaRadius + (size.coneRadius - size.corollaRadius) * t; };
    for (const voyage of VOYAGES) for (const date of [0, 3, 100]) {
      const sun = sky.sunAt(date, voyage).direction;
      let wrong = 0, count = 0;
      for (let k = 0; k < size.petalCount; k++) {
        const f = ark.flip.petalFrame(k, 0);
        if (dot(f.Z, sun) <= 0.02) continue;
        for (let y = 200; y < size.petalLength; y += 400) for (const share of [-0.97, -0.7, 0, 0.7, 0.97]) {
          const p = pointIn(f, [share * (size.petalInner + (size.petalOuter - size.petalInner) * y / size.petalLength), y, 1]);
          // Le cône du bouclier d'eau n'est pas dans ce calcul : on écarte les points qu'il cache.
          if (Array.from({ length: 400 }, (_, i) => addScaled(p, sun, 50 * (i + 1))).some(inCone)) continue;
          const shaded = Array.from({ length: size.petalCount }, (_, j) => j).some((j) => {
            if (j === k) return false;
            const g = ark.flip.petalFrame(j, 0), t = dot(sub(g.position, p), g.Z) / dot(sun, g.Z), hit = sub(addScaled(p, sun, t), g.position), along = dot(hit, g.Y);
            return t > 1 && along > 0 && along < size.petalLength && Math.abs(dot(hit, g.X)) < size.petalInner + (size.petalOuter - size.petalInner) * along / size.petalLength;
          });
          count++; if (shaded !== (outside.sunShare(p, sun, 0) < 0.5)) wrong++;
        }
      }
      expect(count).toBeGreaterThan(300);
      expect(wrong / count, `${voyage}, an ${date}`).toBeLessThan(0.05);
    }
  });
  it('n\'a pas besoin des pétales pour ombrer le corps, ni au Départ ni ensuite', () => {
    for (const voyage of VOYAGES) for (const date of [0, 1, 2, 4, 8, 18, 100]) {
      const sun = sky.sunAt(date, voyage).direction;
      for (let x = -size.halfLength; x <= size.halfLength; x += 200) for (let a = 0; a < 360; a += 5) {
        const n = polarPoint(0, 1, a), p = addScaled(polarPoint(x, size.radius, a), n, 2);
        if (dot(n, sun) > 0) expect(Math.abs(outside.sunShare(p, sun, 0) - outside.sunShare(p, sun, 0, -1, true)), `${voyage}, an ${date}, x ${x}, ${a}°`).toBe(0);
      }
    }
  });
  it('met le corps à l\'ombre dès que l\'arche est alignée, et laisse le Soleil au cône', () => {
    const sun: Vec3 = [-1, 0, 0];
    for (const x of [-4000, 0, 4000]) expect(outside.sunShare(polarPoint(x, size.radius + 1, 40), sun, 0)).toBe(0);
    expect(outside.sunShare(polarPoint(-9000, 2800, 40), sun, 0)).toBe(1);
  });

  it('emploie le parti retenu : une vraie source à chaque moment, et la moitié de l\'appoint', () => {
    const { settings } = ark.light, { scheme } = settings.outside, at = (date: number) => { const { direction, received, glow: shine, ...rest } = outside.update(scheme, ark.stateAt(date)); return { ...rest, direction: [...direction], received: [...received], glow: [...shine] }; };
    const start = at(0), burning = at(100), coasting = at(800);
    expect(scheme).toBe('relais_relief');
    for (const v of [start, burning, coasting]) expect([v.fill, v.sunlit, v.side]).toEqual([0.5, 1, settings.exteriorIntensity / 2]);
    expect(start.received[0]).toBeCloseTo(Math.PI, 6); // un blanc face au Soleil du Départ sort blanc
    expect(coasting.received[0]).toBeLessThan(0.02);
    expect(coasting.sky).toBeCloseTo(burning.sky, 9);
    expect(burning.glow[1]).toBeGreaterThan(3);
    expect(coasting.glow).toEqual([0, 0, 0]);
  });
  it('laisse l\'appoint seul sous son propre parti', () => {
    const { settings } = ark.light, v = outside.update('appoint', ark.stateAt(0));
    expect([v.sunlit, v.sky, v.engines, v.symbols, v.backdrop, v.fill]).toEqual([0, 0, 1, 1, 0, 1]);
    expect(v.received).toEqual([1, 1, 1].map(() => settings.exteriorIntensity));
    expect(Math.max(...sub(v.direction, normalize(settings.exteriorDirection)).map(Math.abs))).toBeLessThan(1e-12);
  });
  it('passe continûment de la lumière retenue à celle de l\'œil, par la variable d\'état', () => {
    const copy = (share: number, date: number): number[] => Object.values(outside.update('relais_relief', { ...ark.stateAt(date), nakedEye: share })).flat() as number[];
    for (const date of [0, 100, 800]) {
      const eye = Object.values(outside.update('oeil_nu', ark.stateAt(date))).flat() as number[], ends = [copy(0, date), copy(1, date)];
      ends[1].forEach((v, k) => expect(v).toBeCloseTo(eye[k], 9));
      copy(0.25, date).forEach((v, k) => expect(v).toBeCloseTo(ends[0][k] * 0.75 + ends[1][k] * 0.25, 9));
    }
    expect(ark.resolveState({ date: 800 }).nakedEye).toBe(0);
  });
  it('fait refroidir la lueur du cône comme les moteurs, et rend peu à peu le ciel à l\'œil', () => {
    let last = Infinity, sky = 0;
    for (const engines of [1, 0.8, 0.6, 0.4, 0.2, 0.05, 0.01, 0]) {
      const v = outside.update('oeil_nu', { ...ark.stateAt(800), engines });
      expect(v.glow[0]).toBeLessThanOrEqual(last); expect(v.sky).toBeGreaterThanOrEqual(sky);
      if (engines > 0 && engines < 1) expect(v.glow[0] / v.glow[2], `à ${engines}`).toBeGreaterThan(outside.coreColor[0] / outside.coreColor[2]); // vers le rouge
      last = v.glow[0]; sky = v.sky;
    }
    expect(last).toBe(0);
  });
  it('voile les étoiles dans l\'axe du jet, du côté de la corolle, moteurs allumés seulement', () => {
    const { jet } = ark.light.settings.outside, on = outside.update('relais_relief', ark.stateAt(100)), ahead = (degrees: number, side: number): Vec3 => [side * Math.cos(degrees * DEG), Math.sin(degrees * DEG), 0];
    expect(outside.jetVeil(on, ahead(0, -1))).toBeCloseTo(jet.kept, 9);
    expect(outside.jetVeil(on, ahead(jet.edge + 1, -1))).toBe(1);
    expect(outside.jetVeil(on, ahead(0, 1))).toBe(1);
    expect(outside.jetVeil(outside.update('relais_relief', ark.stateAt(1400)), ahead(0, 1))).toBeCloseTo(jet.kept, 9);
    expect(outside.jetVeil(outside.update('relais_relief', ark.stateAt(800)), ahead(0, -1))).toBe(1);
  });
  it('règle l\'exposition d\'après la source la plus forte, et reste dans ce que l\'image contient', () => {
    for (const scheme of outside.schemes) for (const date of [0, 100, 800, 1400, 1719]) for (const value of Object.values(outside.update(scheme, ark.stateAt(date))).flat()) expect(Number.isFinite(value), `${scheme}, an ${date}`).toBe(true);
    const lit = structuredClone(outside.update('oeil_nu', ark.stateAt(100))), dark = { ...outside.update('oeil_nu', ark.stateAt(800)) };
    expect([lit.engines, lit.glow[1]]).toEqual([1, 4 * outside.coreColor[1]]);
    expect(lit.sky / dark.sky).toBeLessThan(1e-10); // quatorze ordres de grandeur entre la corolle et la coque : rien d'autre ne se voit
    expect(outside.update('soleil', { ...ark.stateAt(0), engines: 0 }).received[0]).toBeCloseTo(Math.PI, 6);
  });
  const white: Reflectance = { base: [1, 1, 1], metalness: 0, roughness: 1 };
  it('additionne ses sources', () => {
    const v = outside.update('corolle', ark.stateAt(100)), frame = ark.flip.petalFrame(0, 0), n = normalize(cross(frame.X, frame.Y)), p = pointIn(frame, [0, 3000, 1]);
    expect(outside.surroundings(v, white, p, n, n)[1]).toBeCloseTo(v.glow[1] * glow.irradiance(p, n), 6);
    expect(Math.max(...outside.surroundings(v, white, p, scale(n, -1), scale(n, -1)))).toBeLessThan(1e-9);
  });
  it('renvoie du ciel une part juste : jamais plus qu\'il n\'en vient, davantage de biais, et selon la rugosité', () => {
    // Intégrale de référence d'une surface de microfacettes sous un ciel uniforme de radiance 1 (GGX, tirage par l'angle de la facette).
    const exact = (roughness: number, facing: number, f0: number): number => {
      const a2 = (roughness * roughness) ** 2, v: Vec3 = [Math.sqrt(1 - facing * facing), 0, facing], STEPS = 120;
      let sum = 0;
      for (let i = 0; i < STEPS; i++) for (let j = 0; j < STEPS; j++) {
        const u = (i + 0.5) / STEPS, phi = 2 * Math.PI * (j + 0.5) / STEPS, c = Math.sqrt((1 - u) / (1 + (a2 - 1) * u)), s = Math.sqrt(1 - c * c), h: Vec3 = [s * Math.cos(phi), s * Math.sin(phi), c];
        const vh = dot(v, h), nl = 2 * vh * h[2] - v[2];
        if (nl <= 0 || vh <= 0) continue;
        const side = (x: number): number => Math.sqrt(x * x * (1 - a2) + a2), visible = 2 * nl * facing / (nl * side(facing) + facing * side(nl));
        sum += visible * vh / (h[2] * facing) * (f0 + (1 - f0) * (1 - vh) ** 5);
      }
      return sum / STEPS ** 2;
    };
    for (const roughness of [0.3, 0.6, 0.95]) for (const facing of [0.2, 0.5, 1]) for (const f0 of [0.04, 0.9]) {
      const { scale: k, bias } = skyReflection(roughness, facing);
      expect(Math.abs(f0 * k + bias - exact(roughness, facing, f0)), `${roughness}, ${facing}, ${f0}`).toBeLessThan(0.05);
    }
    const v = outside.update('longue_pose', { ...ark.stateAt(800) }), far: Vec3 = [0, 1e6, 0], up: Vec3 = [0, -1, 0];
    for (const roughness of [0.05, 0.3, 0.6, 1]) for (const metalness of [0, 0.5, 1]) for (const view of [up, normalize([1, -0.15, 0])]) expect(outside.surroundings({ ...v, side: 0, fill: 0 }, { base: [1, 1, 1], roughness, metalness }, far, up, view)[0]).toBeLessThanOrEqual(v.sky * 1.02);
    const hull: Reflectance = { base: [0.012, 0.012, 0.013], roughness: 0.95, metalness: 0 };
    expect(outside.surroundings(v, hull, far, up, normalize([1, -0.2, 0]))[0]).toBeGreaterThan(outside.surroundings(v, hull, far, up, up)[0] * 1.2);
  });
  it('suit la clarté du ciel : presque rien pour l\'œil, rien quand l\'exposition est au soleil ou à la corolle', () => {
    const hull: Reflectance = { base: [0.012, 0.012, 0.013], roughness: 0.95, metalness: 0 }, seen = (scheme: string, date: number, engines: number): number => { const v = outside.update(scheme, { ...ark.stateAt(date), engines }); return outside.surroundings({ ...v, side: 0, fill: 0 }, hull, [0, 1e6, 0], [0, -1, 0], normalize([1, -0.3, 0]))[1]; };
    expect(seen('relais_relief', 800, 0)).toBeGreaterThan(0.005);
    expect(seen('oeil_nu', 800, 0)).toBeLessThan(0.002);
    expect(seen('oeil_nu', 0, 0)).toBeLessThan(1e-6);
    expect(seen('soleil', 0, 0)).toBeLessThan(1e-6);
    expect(seen('corolle', 800, 0)).toBeLessThan(1e-12);
    expect(seen('appoint', 800, 0)).toBe(0);
  });
  it('fait des surfaces lisses des miroirs du ciel montré, et non de sa moyenne', () => {
    const v = outside.update('relais_relief', ark.stateAt(800)), mirror: Reflectance = { base: [0.9, 0.9, 0.9], roughness: 0.15, metalness: 1 }, up: Vec3 = [0, -1, 0];
    // Entre les étoiles, le ciel montré n'a que la clarté du fond (la Voie lactée), très en dessous de la moyenne de tout le ciel.
    expect(v.backdrop).toBeLessThan(v.sky * 0.05);
    expect(outside.surroundings(v, mirror, [0, 1e6, 0], up, up)[0]).toBeLessThanOrEqual(v.backdrop);
    expect(outside.surroundings(v, { ...mirror, roughness: 0.6 }, [0, 1e6, 0], up, up)[0]).toBeGreaterThan(v.sky * 0.5);
  });
});

describe('la construction des matériaux', () => {
  it('trouve encore dans le moteur les deux parcours qu\'elle abrège (materials/node-material.ts)', () => {
    for (const walk of ['_initializeBlock', '_resetDualBlocks']) expect(typeof (NodeMaterial.prototype as unknown as Record<string, unknown>)[walk], walk).toBe('function');
  });
});
