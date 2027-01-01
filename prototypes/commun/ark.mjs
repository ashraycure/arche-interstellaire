// L'arche en formules : cotes, repères, profils, lumière, air, vagues, distance aux obstacles. Aucun maillage, aucun moteur.
import {
  DEG, add, addScaled, clamp, cross, distance, dot, hexToLinear, length, lerp, monotoneCurve, normalize, quaternionFromBasis,
  scale, smoothstep, sub, valueNoise, wrapDegrees,
} from './math.mjs';

/** Lit scene.json à côté de ce module (navigateur). Sous node ou avec un empaqueteur, importer le JSON et le passer à createArk. */
export async function loadSceneData(url = new URL('./scene.json', import.meta.url)) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`scene.json illisible : ${response.status}`);
  return response.json();
}

export function createArk(data) {
  /** Valeur d'un paramètre de la documentation. */
  const param = (id) => {
    const entry = data.parameters[id];
    if (!entry) throw new Error(`paramètre absent de scene.json : ${id}`);
    return entry.value;
  };
  /** Valeur de banc d'essai. */
  const bench = (id) => {
    const entry = data.bench[id];
    if (!entry) throw new Error(`réglage absent de scene.json : ${id}`);
    return entry.value;
  };

  const R = param('corps.rayon'), halfLength = param('corps.longueur') / 2;
  const seaRadius = param('ocean.rayon_surface');
  const degree = param('sol.degre_longitude');
  const groundAltitude = param('plateforme.altitude_sol');
  const wallInnerRadius = param('paroi_perimetrique.rayon_interieur');
  const neckAirRadius = param('corps.rayon_col_face_air');
  const capThickness = neckAirRadius - param('corps.rayon_col');
  const sternShift = bench('sternShift'), iceShift = bench('iceShift');
  const cellsById = new Map(data.cells.map((cell) => [cell.id, cell]));
  const cell = (id) => {
    const found = cellsById.get(id);
    if (!found) throw new Error(`case inconnue : ${id}`);
    return found;
  };

  // --- Repère -------------------------------------------------------------------------------------------------
  /** Direction qui s'éloigne de l'axe, à cette longitude. */
  const radial = (lon) => [0, -Math.cos(lon * DEG), Math.sin(lon * DEG)];
  const east = (lon) => [0, Math.sin(lon * DEG), Math.cos(lon * DEG)];
  const polarPoint = (x, r, lon) => { const d = radial(lon); return [x, d[1] * r, d[2] * r]; };
  const toPolar = (p) => ({ x: p[0], r: Math.hypot(p[1], p[2]), lon: Math.atan2(p[2], -p[1]) / DEG });
  /** Point de l'intérieur : longitude (°), x (m, nord positif), altitude au-dessus de l'océan (m). */
  const surfacePoint = (lon, x, altitude) => polarPoint(x, seaRadius - altitude, lon);
  const toSurface = (p) => { const q = toPolar(p); return { lon: q.lon, x: q.x, altitude: seaRadius - q.r }; };
  /** Repère local posé au sol : X est, Y haut (vers l'axe), Z sud. */
  function surfaceFrame(lon, x, altitude = 0) {
    const X = east(lon), Y = scale(radial(lon), -1), Z = [-1, 0, 0];
    return { position: surfacePoint(lon, x, altitude), east: X, up: Y, north: [1, 0, 0], quaternion: quaternionFromBasis(X, Y, Z) };
  }
  /** Repère local de la même sorte, tourné autour de la verticale (radians, sens direct vu d'en haut). */
  function yawedFrame(lon, x, altitude, yaw) {
    const frame = surfaceFrame(lon, x, altitude), c = Math.cos(yaw), s = Math.sin(yaw), south = [-1, 0, 0];
    const X = addScaled(scale(frame.east, c), south, -s), Z = addScaled(scale(south, c), frame.east, s);
    return { ...frame, quaternion: quaternionFromBasis(X, frame.up, Z) };
  }
  const cellLongitude = (c, eastOffset) => c.lon + eastOffset / degree;
  /** Point d'une case : décalages est et nord en mètres de la carte, altitude au-dessus du sol de la plate-forme. */
  const cellPoint = (c, eastOffset, northOffset, altitude) =>
    surfacePoint(cellLongitude(c, eastOffset), c.x + northOffset, groundAltitude + altitude);

  // --- Profils ------------------------------------------------------------------------------------------------
  const profile = param('corps.profil_fond').slice().sort((a, b) => a[0] - b[0]);
  /** Profondeur de la face externe d'un fond sous la face du corps, selon le rayon. */
  const capDepth = monotoneCurve(profile.map((p) => p[0]), profile.map((p) => p[1]));
  const capOuter = [], capAir = [];
  {
    const steps = 400, r0 = profile[0][0], r1 = profile[profile.length - 1][0];
    for (let i = 0; i <= steps; i++) {
      const r = lerp(r0, r1, i / steps), e = (r1 - r0) / steps / 4;
      const a = Math.max(r0, r - e), b = Math.min(r1, r + e);
      const slope = -(capDepth(b) - capDepth(a)) / (b - a), n = Math.hypot(1, slope);
      const x = halfLength - capDepth(r);
      // (nx, nr) : vers l'intérieur habité, pour le fond avant.
      capOuter.push({ r, x, nx: -1 / n, nr: slope / n });
      capAir.push({ r: r + capThickness * slope / n, x: x - capThickness / n, nx: -1 / n, nr: slope / n });
    }
  }
  const sampleProfile = (points, r) => {
    let lo = 0, hi = points.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (points[mid].r <= r) lo = mid; else hi = mid; }
    const a = points[lo], b = points[hi], t = clamp((r - a.r) / (b.r - a.r), 0, 1);
    const nx = lerp(a.nx, b.nx, t), nr = lerp(a.nr, b.nr, t), n = Math.hypot(nx, nr);
    return { r, x: lerp(a.x, b.x, t), nx: nx / n, nr: nr / n };
  };
  /** |x| de la face externe (côté espace) et de la face côté air d'un fond, selon le rayon. */
  const capOuterAt = (r) => sampleProfile(capOuter, r);
  const capAirAt = (r) => sampleProfile(capAir, r);

  const spindleHalf = param('source_lumineuse.longueur') / 2;
  const spindleEnd = param('source_lumineuse.rayon_dessin'), spindleMid = param('source_lumineuse.rayon_max_dessin');
  const spindleAxis = spindleHalf / Math.sqrt(1 - (spindleEnd / spindleMid) ** 2);
  /** Rayon du fuseau lumineux : ellipsoïde tronqué. */
  const spindleRadius = (x) => spindleMid * Math.sqrt(Math.max(0, 1 - (x / spindleAxis) ** 2));

  const mastLength = param('mat.longueur_fuseau'), mastEnd = param('mat.rayon_bouts'), mastMid = param('mat.rayon_renflement');
  /** Distance de l'axe d'un tube du mât à l'axe de l'arche. */
  const mastRadius = (x) => mastEnd + (mastMid - mastEnd) * (1 - ((Math.abs(x) - mastLength / 2) / (mastLength / 2)) ** 2);

  // --- Secteur ouvert -----------------------------------------------------------------------------------------
  const cutCenter = bench('cutawayCenter'), cutHalf = bench('cutawayWidth') / 2;
  const cutaway = { center: cutCenter, from: cutCenter - cutHalf, to: cutCenter + cutHalf, halfLength: capAirAt(seaRadius).x - bench('cutawayLip') };
  const inCutaway = (lon, margin = 0) => Math.abs(wrapDegrees(lon - cutCenter)) < cutHalf + margin;

  // --- Reliefs ------------------------------------------------------------------------------------------------
  const reliefHeight = param('relief.hauteur'), reliefHalf = param('relief.largeur_base') / 2;
  const crestHalf = param('relief.longueur_crete') / 2, reliefLongitudes = param('relief.longitudes');
  const terraces = bench('reliefTerraces'), reliefNoise = bench('reliefNoise');
  /** Altitude d'un relief au-dessus de l'océan ; s : distance à la crête (m de la carte, est positif). */
  function reliefProfile(index, s, x) {
    const t = Math.min(1 - Math.abs(s) / reliefHalf, (halfLength - Math.abs(x)) / (halfLength - crestHalf));
    if (t <= 0) return groundAltitude;
    const step = t * terraces, base = Math.floor(step);
    const terraced = lerp(t, (base + smoothstep(0.45, 0.95, step - base)) / terraces, 0.7);
    const rough = (valueNoise(s / 190, x / 190, index + 1) + 0.5 * valueNoise(s / 70, x / 70, index + 11)) * reliefNoise * 4 * t * (1 - t);
    return clamp(groundAltitude + (reliefHeight - groundAltitude) * terraced + rough, groundAltitude, reliefHeight);
  }
  const tiles = data.cells.filter((c) => c.tile), tileHalf = param('plateforme.largeur') / 2;
  /** Case dont la plate-forme porte ce point, ou null s'il est au-dessus de l'eau ou d'un relief. */
  function tileAt(lon, x) {
    for (const c of tiles) {
      const n = Math.abs(x - c.x), limit = tileHalf * c.scale;
      if (n > limit) continue;
      const e = Math.abs(wrapDegrees(lon - c.lon)) * degree;
      if (Math.max(n * 2 / Math.sqrt(3), e + n / Math.sqrt(3)) < limit) return c;
    }
    return null;
  }
  const borderStart = halfLength - param('bordure.largeur');
  /** Altitude au-dessus de l'océan de ce qui porte en ce point : relief, plate-forme, bordure, ou 0 sur l'eau. */
  function terrainAltitude(lon, x) {
    for (let i = 0; i < reliefLongitudes.length; i++) {
      const s = wrapDegrees(lon - reliefLongitudes[i]) * degree;
      if (Math.abs(s) < reliefHalf) return reliefProfile(i, s, x);
    }
    return Math.abs(x) > borderStart || tileAt(lon, x) ? groundAltitude : 0;
  }

  // --- Lumière et air -----------------------------------------------------------------------------------------
  const lightProfile = param('source_lumineuse.profil_eclairement');
  const lightFloor = param('source_lumineuse.rendu_plancher');
  /** g(longitude) : profil relié par des droites, puis relevé au plancher : g = plancher + (1 - plancher) × profil. */
  function lightGain(lon) {
    const l = ((lon % 360) + 360) % 360;
    let value = 0;
    for (let i = 0; i < lightProfile.length - 1; i++) {
      const [a, va] = lightProfile[i], [b, vb] = lightProfile[i + 1];
      if (l >= a && l <= b) { value = lerp(va, vb, (l - a) / (b - a)); break; }
    }
    return lightFloor + (1 - lightFloor) * value;
  }
  /** Lumière du fuseau en un point : direction unitaire VERS le point le plus proche du fuseau sur l'axe, et gain g. */
  function lightAt(point) {
    const source = [clamp(point[0], -spindleHalf, spindleHalf), 0, 0];
    const offset = sub(source, point);
    return { direction: normalize(offset), distance: length(offset), gain: lightGain(toPolar(point).lon) };
  }
  /** Éclairement de référence, en fraction de E0 : max(N·L, 0) × g(longitude). */
  const irradiance = (point, normal) => { const l = lightAt(point); return Math.max(dot(normalize(normal), l.direction), 0) * l.gain; };

  /** Longueur du trajet caméra → point parcourue dans l'air : part du segment à l'intérieur du cylindre de l'océan. */
  function airDistance(camera, point) {
    const d = sub(point, camera), total = length(d);
    const a = d[1] * d[1] + d[2] * d[2], b = camera[1] * d[1] + camera[2] * d[2];
    const c = camera[1] * camera[1] + camera[2] * camera[2] - seaRadius * seaRadius;
    let t0 = 0, t1 = 1;
    if (a > 1e-12) {
      const disc = b * b - a * c;
      if (disc <= 0) return 0;
      const root = Math.sqrt(disc);
      t0 = Math.max(t0, (-b - root) / a); t1 = Math.min(t1, (-b + root) / a);
    } else if (c > 0) return 0;
    if (Math.abs(d[0]) > 1e-9) {
      const u = (-halfLength - camera[0]) / d[0], v = (halfLength - camera[0]) / d[0];
      t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
    } else if (Math.abs(camera[0]) > halfLength) return 0;
    return Math.max(0, t1 - t0) * total;
  }
  const airTransmittance = (meters) => Math.exp(-meters * bench('airExtinction'));
  /** Couleur vue à travers l'air : color × T + voile × (1 - T). Tout en linéaire, avant la courbe de tons. */
  const applyAir = (color, meters) => { const t = airTransmittance(meters), v = bench('airColor'); return color.map((c, i) => c * t + v[i] * (1 - t)); };

  /** Cadre de la carte d'ombres : centre au sol sous la caméra, direction VERS la lumière, verticale de référence. */
  function shadowFrame(camera) {
    const s = toSurface(camera);
    const x = clamp(s.x, -halfLength, halfLength);
    const center = surfacePoint(s.lon, x, terrainAltitude(s.lon, x));
    return { center, direction: lightAt(center).direction, up: [1, 0, 0], width: bench('shadowWidth'), depth: bench('shadowDepth'), mapSize: bench('shadowMapSize') };
  }

  // --- Vagues -------------------------------------------------------------------------------------------------
  /** Quatre vagues de Gerstner sur le plan déroulé : u = longitude × rayon de l'océan (m, est), v = x (m, nord). */
  const waves = bench('waves').map((w) => {
    const ku = w.wavesAround / seaRadius, kv = w.alongAxis, k = Math.hypot(ku, kv);
    return {
      ku, kv, k, du: ku / k, dv: kv / k, amplitude: w.amplitude, steepness: w.steepness,
      omega: Math.sqrt(bench('gravity') * k), wavelength: 2 * Math.PI / k,
      // Déplacement horizontal : amplitude × horizontal ; la somme des cambrures reste sous 1, sans boucle.
      horizontal: w.steepness / (k * w.amplitude * bench('waves').length),
    };
  });
  /** Phase d'une vague au point (u0, v0), ramenée dans [0, 2π[ : à passer au shader, qui n'ajoute que les écarts locaux. */
  const wavePhase = (wave, u0, v0, time) => {
    const turn = 2 * Math.PI, p = (wave.ku * u0 + wave.kv * v0 - wave.omega * time) % turn;
    return p < 0 ? p + turn : p;
  };
  /** Déplacement de référence : east, north, up (m) et normale [est, haut, sud] dans le repère local. */
  function waveAt(u, v, time, fade = 1) {
    let e = 0, n = 0, up = 0, se = 0, sn = 0, su = 0;
    for (const w of waves) {
      const p = w.ku * u + w.kv * v - w.omega * time, c = Math.cos(p), s = Math.sin(p), a = w.amplitude * fade;
      e -= w.horizontal * a * w.du * s; n -= w.horizontal * a * w.dv * s; up += a * c;
      se += w.ku * a * s; sn += w.kv * a * s; su += w.k * w.horizontal * a * c;
    }
    return { east: e, north: n, up, normal: normalize([se, 1 - su, -sn]) };
  }

  // --- Objets de l'hexagone détaillé et des mires -------------------------------------------------------------
  const detailCell = cell(data.detailCell);
  const targetSize = bench('targetSize');
  const groundTargetFrame = (() => {
    // Plaque verticale tournée vers l'ouest, à un mètre et demi au nord de la silhouette.
    const offset = { east: 0, north: 1.5, altitude: 0.2 + targetSize / 2 }, lon = cellLongitude(detailCell, offset.east);
    const frame = surfaceFrame(lon, detailCell.x + offset.north, groundAltitude + offset.altitude);
    const normal = scale(frame.east, -1);
    return { position: frame.position, normal, up: frame.up, quaternion: quaternionFromBasis(cross(frame.up, normal), frame.up, normal) };
  })();
  const sphereCenter = [param('arche.position_sphere_metaux'), 0, 0], sphereRadius = param('proue.sphere_rayon');
  const sphereTargetFrame = (() => {
    const normal = scale(radial(cutCenter), 1), up = [1, 0, 0];
    return { position: addScaled(sphereCenter, normal, sphereRadius + 0.05), normal, up, quaternion: quaternionFromBasis(cross(up, normal), up, normal) };
  })();

  // --- Distance aux obstacles ---------------------------------------------------------------------------------
  const segmentDistance = (px, py, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy);
  };
  const petalAngle = param('corolle.angle_axe') * DEG, petalInner = param('corolle.rayon_interieur');
  const bodySegments = [];
  for (const sign of [1, -1]) {
    for (let i = 0; i < capOuter.length - 1; i += 20) {
      const j = Math.min(i + 20, capOuter.length - 1);
      bodySegments.push([[sign * capOuter[i].x, capOuter[i].r], [sign * capOuter[j].x, capOuter[j].r]]);
      bodySegments.push([[sign * capAir[i].x, capAir[i].r], [sign * capAir[j].x, capAir[j].r]]);
    }
  }
  const neckHalf = param('corps.longueur_col') / 2;
  bodySegments.push([[-neckHalf, param('corps.rayon_col')], [neckHalf, param('corps.rayon_col')]]);
  for (let i = 0; i < 8; i++) {
    const a = lerp(-spindleHalf, spindleHalf, i / 8), b = lerp(-spindleHalf, spindleHalf, (i + 1) / 8);
    bodySegments.push([[a, spindleRadius(a)], [b, spindleRadius(b)]]);
  }
  const wallSegments = [[[-halfLength, R], [halfLength, R]], [[-halfLength, seaRadius], [halfLength, seaRadius]]];
  const outerSegments = [
    [[param('arche.position_cone_arriere') + sternShift, param('arche.rayon_cone_arriere')], [-halfLength + sternShift, petalInner]],
    [[param('arche.position_bord_jupe') + sternShift, param('arche.rayon_bord_jupe')], [-halfLength + sternShift, petalInner]],
    [[-halfLength + sternShift, petalInner],
      [-halfLength + sternShift - param('petale.longueur') * Math.cos(petalAngle), petalInner + param('petale.longueur') * Math.sin(petalAngle)]],
    [[param('arche.position_fond_bouclier') + iceShift, param('bouclier_carburant.rayon_petit_bout')], [halfLength + iceShift, param('bouclier_carburant.rayon_base')]],
    [[halfLength + iceShift, param('bouclier_carburant.rayon_base')], [param('arche.position_avant_bouclier_a1') + iceShift, param('bouclier_carburant.rayon_avant')]],
    [[param('arche.position_avant_bouclier_a1') + iceShift, param('bouclier_carburant.rayon_avant')],
      [param('arche.position_avant_bouclier_a1') + iceShift, param('bouclier_carburant.diametre_evidement') / 2]],
  ];
  for (let i = 0; i < 16; i++) {
    const a = lerp(-mastLength, mastLength, i / 16), b = lerp(-mastLength, mastLength, (i + 1) / 16), t = param('mat.diametre_poutre') / 2;
    outerSegments.push([[a, mastRadius(a) + t], [b, mastRadius(b) + t]]);
  }
  /** Points qu'on approche de très près : centre et rayon. */
  const pointObstacles = [
    { center: cellPoint(detailCell, 0, 0, bench('personHeight') / 2), radius: 0.35 },
    { center: groundTargetFrame.position, radius: 0.1 }, { center: sphereTargetFrame.position, radius: 0.1 },
  ];
  /** Distance approchée (m) au plus proche obstacle, pour régler la vitesse et le plan proche. Jamais nulle. */
  function obstacleDistance(point, sceneKey = 'interieur') {
    const q = toPolar(point);
    let best = Infinity;
    const use = (segments) => { for (const s of segments) best = Math.min(best, segmentDistance(q.x, q.r, s[0], s[1])); };
    use(bodySegments);
    if (sceneKey !== 'exterieur' || !inCutaway(q.lon)) use(wallSegments);
    else {
      // Dans l'ouverture : la paroi la plus proche est au bord du secteur.
      const edge = (cutHalf - Math.abs(wrapDegrees(q.lon - cutCenter))) * DEG;
      const across = Math.min(Math.sin(Math.min(edge, Math.PI / 2)) * q.r, Infinity);
      best = Math.min(best, Math.hypot(across, Math.max(0, q.r - R, seaRadius - q.r), Math.max(0, Math.abs(q.x) - halfLength)));
    }
    if (q.r < seaRadius && Math.abs(q.x) < halfLength) {
      best = Math.min(best, Math.max(0.05, seaRadius - q.r - terrainAltitude(q.lon, q.x)));
    }
    if (sceneKey === 'exterieur') {
      use(outerSegments);
      best = Math.min(best, Math.abs(distance(point, sphereCenter) - sphereRadius));
      for (const o of pointObstacles) best = Math.min(best, Math.abs(distance(point, o.center) - o.radius));
    }
    return Math.max(best, 0.05);
  }

  // --- Matériaux ----------------------------------------------------------------------------------------------
  const materials = {};
  for (const [id, [color, roughness, metalness, lighting]] of Object.entries(bench('materials'))) {
    materials[id] = { id, color, colorLinear: hexToLinear(color), roughness, metalness, lighting, emissive: 0, doubleSided: false, pattern: null };
  }
  const ridge = (axis, extent) => ({ type: 'ridges', axis, period: extent / Math.round(extent / param('toron.diametre')), height: bench('ridgeHeight'), fade: bench('ridgeFade') });
  materials.hull.pattern = ridge('v', 2 * halfLength);
  materials['hull-cap'].pattern = ridge('u', 2 * Math.PI * R);
  materials['petal-cell'].pattern = { type: 'hexagons', width: param('moteur.largeur_alveole'), opening: param('moteur.ouverture') };
  materials['petal-cell'].emissive = bench('engineRadiance');
  materials.spindle.emissive = bench('spindleRadiance');
  materials['water-shield'].doubleSided = true;
  materials.tree.doubleSided = true;

  return {
    data, param, bench, materials, cells: data.cells, cell, detailCell, forestCell: cell(data.forestCell),
    size: { R, halfLength, seaRadius, degree, groundAltitude, wallInnerRadius, neckAirRadius, neckHalf, capThickness, spindleHalf, mastLength, sternShift, iceShift, reliefHalf, reliefHeight, sphereRadius },
    radial, east, polarPoint, toPolar, surfacePoint, toSurface, surfaceFrame, yawedFrame, cellLongitude, cellPoint,
    capDepth, capOuterAt, capAirAt, spindleRadius, mastRadius, cutaway, inCutaway, reliefProfile, terrainAltitude, tileAt,
    lightGain, lightAt, irradiance, airDistance, airTransmittance, applyAir, shadowFrame,
    waves, wavePhase, waveAt, sphereCenter, groundTargetFrame, sphereTargetFrame, obstacleDistance,
  };
}
