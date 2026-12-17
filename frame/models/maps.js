// Ready-made 3D models, family "מפות וניווט" (maps): globe, compass, contour_map.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('maps', 'מפות וניווט');
  const { ball, box, cyl, egg, rod, tube, arrow, ring } = VL.models.make;
  const PI = Math.PI;

  // ---- a globe: the earth with its axis, the equator, the tropics, lines of longitude, the poles, a stand
  {
    const R = 1.8, tilt = 0.41; // the earth's axis leans 23.5°
    const lean = (p) => [p[0] * Math.cos(tilt) - p[1] * Math.sin(tilt), p[0] * Math.sin(tilt) + p[1] * Math.cos(tilt), p[2]];
    const lat = (deg) => ring([0, R * Math.sin((deg * PI) / 180), 0], R * Math.cos((deg * PI) / 180) * 1.01, 0, 0, 48).map(lean);
    const lon = (a) => Array.from({ length: 33 }, (_, i) => { const t = -PI / 2 + (PI * i) / 32; return lean([R * 1.01 * Math.cos(t) * Math.cos(a), R * 1.01 * Math.sin(t), R * 1.01 * Math.cos(t) * Math.sin(a)]); });
    const land = [[0.3, 0.6, 0.9, 0.55], [-0.9, 0.3, 1.2, 0.5], [0.8, -0.5, 1.0, 0.45], [-0.3, -0.6, 1.4, 0.4], [1.2, 0.9, 0.5, 0.4]];
    VL.models.add('globe', {
      title: 'כדור הארץ: קווי רוחב ואורך',
      words: ['גלובוס', 'קווי רוחב', 'קווי אורך', 'קו המשווה', 'משווה', 'קו רוחב', 'קו אורך', 'הקוטב הצפוני', 'הקוטב הדרומי', 'קטבים', 'חוג הסרטן', 'חוג הגדי', 'יבשות', 'אזורי זמן', 'גריניץ', 'globe', 'latitude', 'longitude', 'equator', 'poles', 'continents', 'meridian', 'time zones'],
      camera: { yaw: -0.3, pitch: 0.2, dist: 9 },
      parts: {
        earth: { name: 'כדור הארץ', objects: [ball([0, 0, 0], R, '#0077b6', { mat: 'glossy' })], pin: [-R * 0.7, -R * 0.6, R * 0.3] },
        continents: { name: 'יבשות', objects: land.map(([u, v, w, h]) => { const p = lean([R * Math.cos(v) * Math.cos(u + 1.3), R * Math.sin(v), R * Math.cos(v) * Math.sin(u + 1.3)]); const r = 0.16 * w + 0.22; return ball(p.map((c) => c * (1 - (r - 0.08) / R)), r, '#52b788', { mat: 'matte' }); }), pin: lean([R * Math.cos(0.6) * Math.cos(1.6), R * Math.sin(0.6), R * Math.cos(0.6) * Math.sin(1.6)]) },
        axis: { name: 'ציר הסיבוב (נטוי 23.5°)', objects: [rod(lean([0, -R - 0.6, 0]), lean([0, R + 0.6, 0]), 0.03, '#495057', { mat: 'metal' })], pin: lean([0, R + 0.5, 0]) },
        equator: { name: 'קו המשווה', objects: [tube(lat(0), '#e63946', 0, { w: 0.04 })], pin: lean([R, 0, 0]) },
        tropics: { name: 'חוג הסרטן וחוג הגדי', objects: [tube(lat(23.5), '#ffb703', 0, { w: 0.025, dash: true }), tube(lat(-23.5), '#ffb703', 0, { w: 0.025, dash: true })], pin: lean([R * Math.cos(0.41), R * Math.sin(0.41), 0]) },
        latitude: { name: 'קווי רוחב', objects: [-60, -45, 45, 60].map((d) => tube(lat(d), '#ffffff', 0, { w: 0.012, opacity: 0.7 })), pin: lean([R * Math.cos(1.05), R * Math.sin(1.05), 0]) },
        longitude: { name: 'קווי אורך', objects: [0, 1, 2, 3, 4, 5].map((k) => tube(lon((k * PI) / 6 + 1.0), k === 1 ? '#f72585' : '#ffffff', 0, { w: k === 1 ? 0.03 : 0.012, opacity: k === 1 ? 1 : 0.7 })), pin: lean([0, -R * 0.5, R * 0.87]) },
        poles: { name: 'הקטבים', objects: [ball(lean([0, R * 0.88, 0]), 0.3, '#f8f9fa', { mat: 'soft' }), ball(lean([0, -R * 0.88, 0]), 0.3, '#f8f9fa', { mat: 'soft' })], pin: lean([0, -R, 0]) },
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
      rose: { name: 'שושנת הרוחות', objects: [0, PI / 2, PI / 4, -PI / 4].map((t, k) => box([0, 0.04, 0], [k < 2 ? 0.22 : 0.12, 0.02, k < 2 ? 3.0 : 2.0], k < 2 ? '#ced4da' : '#e9ecef', { mat: 'matte', tilt: [0, t, 0] })).concat(ring([0, 0.05, 0], 1.55, 0, 0, 64).filter((_, i) => i % 4 === 0).map((p) => box(p, [0.05, 0.02, 0.05], '#495057'))), pin: [1.0, 0.05, 0] },
      north: { name: 'צפון', objects: [box([0, 0.06, -1.7], [0.22, 0.03, 0.22], '#e63946', { mat: 'matte' })], pin: [0, 0.06, -1.7] },
      south: { name: 'דרום', objects: [box([0, 0.06, 1.7], [0.22, 0.03, 0.22], '#495057', { mat: 'matte' })], pin: [0, 0.06, 1.7] },
      east: { name: 'מזרח', objects: [box([1.7, 0.06, 0], [0.22, 0.03, 0.22], '#495057', { mat: 'matte' })], pin: [1.7, 0.06, 0] },
      west: { name: 'מערב', objects: [box([-1.7, 0.06, 0], [0.22, 0.03, 0.22], '#495057', { mat: 'matte' })], pin: [-1.7, 0.06, 0] },
      needle: { name: 'מחט מגנטית', objects: [box([0.15, 0.2, -0.6], [0.14, 0.05, 1.2], '#e63946', { mat: 'glossy', tilt: [0, 0.25, 0], zb: 3 }), box([-0.15, 0.2, 0.6], [0.14, 0.05, 1.2], '#495057', { mat: 'glossy', tilt: [0, 0.25, 0], zb: 1 }), cyl([0, 0.2, 0], 0.09, 0.1, '#b08968', { mat: 'metal', zb: 4 })], pin: [0.25, 0.14, -1.0] },
    },
  });

  // ---- a contour map: a hill sliced into height layers, the lines seen from above, the summit, a river in the valley
  {
    const lines = [0, 1, 2, 3, 4].map((k) => ({ r: 2.2 - k * 0.42, y: -1.0 + k * 0.42, c: ['#95d5b2', '#74c69d', '#b7b7a4', '#a68a64', '#7f5539'][k] }));
    const blob = (r, y) => ring([0.15 * (2.2 - r), y, 0], r, 0, 0, 48).map((p, i) => [p[0] * (1 + 0.15 * Math.sin(i * 0.4)), p[1], p[2] * 0.75]);
    VL.models.add('contour_map', {
      title: 'מפה טופוגרפית וקווי גובה',
      words: ['קווי גובה', 'קו גובה', 'מפה טופוגרפית', 'טופוגרפיה', 'גובה', 'הר', 'גבעה', 'פסגה', 'עמק', 'מדרון', 'תלול', 'מתון', 'קנה מידה', 'מפה', 'מפות', 'contour', 'contour lines', 'topographic', 'elevation', 'map', 'scale', 'slope', 'summit'],
      camera: { yaw: -0.4, pitch: 0.5, dist: 10 },
      parts: {
        layers: { name: 'שכבות גובה', objects: lines.map((l) => cyl([0.15 * (2.2 - l.r), l.y + 0.21, 0], l.r, 0.42, l.c, { mat: 'matte', sides: 40, opacity: 0.95 })), pin: [-2.0, -0.6, 0] },
        lines: { name: 'קווי גובה', objects: lines.map((l) => tube(blob(l.r, l.y + 0.43), '#5c3d2e', 0, { w: 0.02 })), pin: [1.3, 0.3, 0.6] },
        summit: { name: 'פסגה', objects: [cyl([0.9, 1.25, 0], 0.15, 0.4, '#e63946', { r2: 0, mat: 'matte' })], pin: [0.9, 1.45, 0] },
        steep: { name: 'מדרון תלול (קווים צפופים)', objects: [arrow([1.9, -0.6, 0.6], [1.1, 0.8, 0.3], '#f72585', { w: 0.03 })], pin: [1.9, -0.6, 0.6] },
        river: { name: 'נהר בעמק', objects: [tube([[-2.6, -0.98, 1.4], [-1.6, -0.98, 1.6], [-0.4, -0.98, 1.9], [1.0, -0.98, 2.1], [2.6, -0.98, 1.9]], '#0096c7', 0, { w: 0.09, mat: 'glossy' })], pin: [1.0, -0.98, 2.1] },
        base: { name: 'מישור (גובה פני הים)', objects: [box([0, -1.05, 0.3], [6.0, 0.08, 4.4], '#d8f3dc', { mat: 'matte' })], pin: [-2.6, -1.05, -1.6] },
      },
    });
  }
})();
