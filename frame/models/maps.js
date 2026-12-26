// Ready-made 3D models, family "מפות וניווט" (maps): globe, compass, contour_map.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('maps', 'מפות וניווט');
  const { ball, box, cyl, egg, rod, tube, arrow, ring, slab, curve, label } = VL.models.make;
  const PI = Math.PI;

  // ---- a globe: the earth with its axis, the equator, the tropics, lines of longitude, the poles, a stand
  {
    const R = 1.8, tilt = 0.41; // the earth's axis leans 23.5°
    const lean = (p) => [p[0] * Math.cos(tilt) - p[1] * Math.sin(tilt), p[0] * Math.sin(tilt) + p[1] * Math.cos(tilt), p[2]];
    // the point at latitude t, turned by a round the axis (a = 90 degrees: longitude 0, facing the reader; east is to the right)
    const globe = (t, a, k) => lean([R * k * Math.cos(t) * Math.cos(a), R * k * Math.sin(t), R * k * Math.cos(t) * Math.sin(a)]);
    const lat = (deg) => ring([0, R * Math.sin((deg * PI) / 180), 0], R * Math.cos((deg * PI) / 180) * 1.01, 0, 0, 48).map(lean);
    const lon = (a) => Array.from({ length: 33 }, (_, i) => { const t = -PI / 2 + (PI * i) / 32; return globe(t, a, 1.01); });
// the land as flat round patches lying on the ball: for each latitude, from which longitude to which
    const LAND = {
      75: [[-115, -85], [-55, -25], [95, 115]], 65: [[-165, -75], [-48, -40], [15, 175]], 55: [[-125, -65], [-5, 0], [12, 138], [158, 162]],
      45: [[-122, -68], [0, 135]], 35: [[-120, -80], [-6, 8], [34, 118], [136, 138]], 25: [[-110, -100], [-12, 54], [70, 116]],
      15: [[-95, -87], [-14, 46], [76, 80], [100, 106]], 5: [[-75, -58], [-6, 45], [101, 103], [114, 117]], '-5': [[-78, -40], [14, 38], [104, 106], [120, 122], [138, 146]],
      '-15': [[-73, -42], [14, 38], [47, 49], [128, 144]], '-25': [[-68, -48], [16, 32], [45, 47], [116, 150]], '-35': [[-71, -58], [20, 26], [117, 119], [140, 149]], '-45': [[-72, -67], [170, 172]],
    };
    const patch = (deg, long, color) => { const p = globe((deg * PI) / 180, PI / 2 - (long * PI) / 180, 1), n = p.map((v) => v / R); return rod(p.map((v, j) => v - n[j] * 0.002), p.map((v, j) => v + n[j] * 0.006), 0.19, color, { mat: 'matte', sides: 12, edge: false, zb: -0.12 }); };
    const land = Object.entries(LAND).flatMap(([d, runs]) => runs.flatMap(([a, b]) => { const k = Math.max(1, Math.ceil(((b - a) * Math.cos((d * PI) / 180)) / 8)); return Array.from({ length: k + 1 }, (_, i) => patch(+d, a + ((b - a) * i) / k, '#52b788')); }));
    const ice = (s) => [80, 88].flatMap((d) => Array.from({ length: d > 85 ? 1 : 7 }, (_, i) => patch(s * d, i * 51, '#f8f9fa')));
    VL.models.add('globe', {
      title: 'כדור הארץ: קווי רוחב ואורך',
      words: ['גלובוס', 'קווי רוחב', 'קווי אורך', 'קו המשווה', 'משווה', 'קו רוחב', 'קו אורך', 'הקוטב הצפוני', 'הקוטב הדרומי', 'קטבים', 'חוג הסרטן', 'חוג הגדי', 'יבשות', 'אזורי זמן', 'גריניץ', 'globe', 'latitude', 'longitude', 'equator', 'poles', 'continents', 'meridian', 'time zones'],
      camera: { yaw: -0.2, pitch: 0.2, dist: 9 },
      turn: false,
      parts: {
        earth: { name: 'כדור הארץ', objects: [ball([0, 0, 0], R, '#0077b6', { mat: 'glossy' })], pin: [-R * 0.7, -R * 0.6, R * 0.3] },
        continents: { name: 'יבשות', objects: land, pin: globe(0.25, PI / 2 - 0.35, 1.02) },
        axis: { name: 'ציר הסיבוב (נטוי 23.5°)', objects: [rod(lean([0, -R - 0.6, 0]), lean([0, R + 0.6, 0]), 0.03, '#495057', { mat: 'metal' })], pin: lean([0, R + 0.5, 0]) },
        equator: { name: 'קו המשווה', objects: [tube(lat(0), '#e63946', 0, { w: 0.04 })], pin: lean([R, 0, 0]) },
        tropics: { name: 'חוג הסרטן וחוג הגדי', objects: [tube(lat(23.5), '#ffb703', 0, { w: 0.025, dash: true }), tube(lat(-23.5), '#ffb703', 0, { w: 0.025, dash: true })], pin: lean([R * Math.cos(0.41), R * Math.sin(0.41), 0]) },
        latitude: { name: 'קווי רוחב', objects: [-60, -45, 45, 60].map((d) => tube(lat(d), '#ffffff', 0, { w: 0.012, opacity: 0.7 })), pin: lean([R * Math.cos(1.05), R * Math.sin(1.05), 0]) },
        longitude: { name: 'קווי אורך', objects: Array.from({ length: 12 }, (_, k) => tube(lon((k * PI) / 6 + PI / 2), k === 0 ? '#f72585' : '#ffffff', 0, { w: k === 0 ? 0.03 : 0.012, opacity: k === 0 ? 1 : 0.7 })), pin: globe(-0.6, PI / 2, 1.02) },
        poles: { name: 'הקטבים', objects: [...ice(1), ...ice(-1)], pin: globe(1.35, PI / 2, 1.01) },
      },
    });
  }

  // ---- a compass: the case, the rose with the four directions, the magnetic needle pointing north
  VL.models.add('compass', {
    title: 'מצפן וכיווני הרוח',
    words: ['מצפן', 'כיוונים', 'כיווני הרוח', 'צפון', 'דרום', 'מזרח', 'מערב', 'ניווט', 'מחט מגנטית', 'compass', 'north', 'south', 'east', 'west', 'navigation', 'direction'],
    camera: { yaw: 0, pitch: 0.9, dist: 8 },
    ground: false,
    parts: {
      case: { name: 'מארז', objects: [cyl([0, -0.1, 0], 2.0, 0.25, '#b08968', { mat: 'metal', sides: 48 }), cyl([0, 0.02, 0], 1.85, 0.02, '#f8f1e3', { mat: 'matte', sides: 48 }), cyl([0, 0.2, 0], 1.9, 0.02, '#ffffff', { mat: 'glass', opacity: 0.25, sides: 48 })], pin: [-2.0, 0, 0] },
      rose: { name: 'שושנת הרוחות', objects: [slab([0, 0.05, 0], Array.from({ length: 16 }, (_, i) => { const t = (i * PI) / 8, r = i % 2 ? 0.32 : i % 4 ? 0.8 : 1.3; return [r * Math.cos(t), r * Math.sin(t)]; }), 0.02, '#cdb891', { axis: 'y', mat: 'matte', zb: 1.6 })].concat(ring([0, 0.05, 0], 1.7, 0, 0, 72).slice(1).map((p, i) => ball(p, (i + 1) % 18 ? 0.02 : 0.05, '#495057', { zb: 1.6 }))), pin: [0.55, 0.06, 0.55] },
      north: { name: 'צפון', objects: [cyl([0, 0.07, -1.48], 0.2, 0.03, '#e63946', { mat: 'matte', zb: 2 }), label([0, 0.1, -1.48], 'N', '#ffffff', { size: 15 })], pin: [0.0, 0.08, -1.6280000000000001] },
      south: { name: 'דרום', objects: [cyl([0, 0.07, 1.48], 0.2, 0.03, '#495057', { mat: 'matte', zb: 2 }), label([0, 0.1, 1.48], 'S', '#ffffff', { size: 15 })], pin: [0.0, 0.08, 1.6280000000000001] },
      east: { name: 'מזרח', objects: [cyl([1.48, 0.07, 0], 0.2, 0.03, '#495057', { mat: 'matte', zb: 2 }), label([1.48, 0.1, 0], 'E', '#ffffff', { size: 15 })], pin: [1.6280000000000001, 0.08, 0.0] },
      west: { name: 'מערב', objects: [cyl([-1.48, 0.07, 0], 0.2, 0.03, '#495057', { mat: 'matte', zb: 2 }), label([-1.48, 0.1, 0], 'W', '#ffffff', { size: 15 })], pin: [-1.6280000000000001, 0.08, 0.0] },
      needle: { name: 'מחט מגנטית', objects: [slab([0, 0.2, 0], [[0.16, 0], [0, -1.2], [-0.16, 0]], 0.05, '#e63946', { axis: 'y', mat: 'glossy', zb: 2.5 }), slab([0, 0.2, 0], [[0.16, 0], [0, 1.2], [-0.16, 0]], 0.05, '#495057', { axis: 'y', mat: 'glossy', zb: 2.5 }), cyl([0, 0.24, 0], 0.1, 0.08, '#e9c46a', { mat: 'metal', zb: 3 })], pin: [0.03, 0.22, -0.7] },
    },
  });

  // ---- a contour map: a hill sliced into height layers, the lines seen from above, the summit, a river in the valley
  {
    const lines = [0, 1, 2, 3, 4].map((k) => ({ r: 2.2 - k * 0.42, y: -1.0 + k * 0.42, c: ['#95d5b2', '#74c69d', '#b7b7a4', '#a68a64', '#7f5539'][k] }));
    // each layer's outline [x, z]; the higher ones sit further right, so that side is steep (lines close together)
    const shape = (r) => Array.from({ length: 48 }, (_, i) => { const t = (i / 48) * 2 * PI; return [0.45 * (2.2 - r) + r * Math.cos(t) * (1 + 0.08 * Math.sin(3 * t)), r * 0.75 * Math.sin(t) * (1 + 0.1 * Math.cos(2 * t))]; });
    VL.models.add('contour_map', {
      title: 'מפה טופוגרפית וקווי גובה',
      words: ['קווי גובה', 'קו גובה', 'מפה טופוגרפית', 'טופוגרפיה', 'גובה', 'הר', 'גבעה', 'פסגה', 'עמק', 'מדרון', 'תלול', 'מתון', 'קנה מידה', 'מפה', 'מפות', 'contour', 'contour lines', 'topographic', 'elevation', 'map', 'scale', 'slope', 'summit'],
      camera: { yaw: -0.4, pitch: 0.5, dist: 10 },
      parts: {
        layers: { name: 'שכבות גובה', objects: lines.map((l) => slab([0, l.y + 0.21, 0], shape(l.r), 0.42, l.c, { axis: 'y', mat: 'matte' })), pin: [-2.0, -0.6, 0] },
        lines: { name: 'קווי גובה', objects: lines.map((l) => { const s = shape(l.r); return tube([...s, s[0]].map(([x, z]) => [x, l.y + 0.43, z]), '#4a2c1a', 0, { w: 0.025, zb: 0.15 }); }), pin: (([x, z]) => [x, lines[1].y + 0.43, z])(shape(lines[1].r)[16]) },
        summit: { name: 'פסגה', objects: [cyl([0.76, 1.3, 0], 0.15, 0.4, '#e63946', { r2: 0, mat: 'matte', zb: 0.5 })], pin: [0.76, 1.45, 0] },
        steep: { name: 'מדרון תלול (קווים צפופים)', objects: [arrow([2.35, -0.75, 0.3], [1.4, 1.05, 0.2], '#f72585', { w: 0.035, zb: 0.6 })], pin: [2.1, -0.3, 0.3] },
        river: { name: 'נהר בעמק', objects: [tube(curve([[-2.95, -0.98, 1.7], [-1.8, -0.98, 2.1], [-0.6, -0.98, 1.95], [1.0, -0.98, 2.2], [2.95, -0.98, 1.8]]), '#0096c7', 0, { w: 0.09, mat: 'glossy' })], pin: [1.0, -0.98, 2.1] },
        base: { name: 'מישור (גובה פני הים)', objects: [box([0, -1.05, 0.3], [6.0, 0.08, 4.4], '#d8f3dc', { mat: 'matte', zb: -4 })], pin: [-2.6, -1.05, -1.6] },
      },
    });
  }
})();
