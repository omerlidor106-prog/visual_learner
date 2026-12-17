// Ready-made 3D models, family "מבנה כדור הארץ" (earth_inside): earth_layers, volcano, tectonic_plates.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('earth_inside', 'מבנה כדור הארץ');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;
  const PI = Math.PI;


  // ---- the layers of the earth: nested see-through balls, the outer ones drawn first
  VL.models.add('earth_layers', {
    title: 'שכבות כדור הארץ',
    words: ['שכבות כדור הארץ', 'קרום כדור הארץ', 'מעטפת', 'גלעין', 'ליבה', 'earth layers', 'crust', 'mantle', 'core'],
    camera: { yaw: -0.2, pitch: 0.2, dist: 11 },
    turn: false,
    ground: false,
    parts: {
      crust: { name: 'קרום', objects: [ball([0, 0, 0], 3.0, '#3d8b5a', { mat: 'matte', opacity: 0.3, zb: -3 })], pin: [2.1, 2.1, 0], label: [2.9, 2.8, 0] },
      mantle: { name: 'מעטפת', objects: [ball([0, 0, 0], 2.75, '#e76f51', { opacity: 0.5, zb: -2 })], pin: [-2.2, 1.0, 0.6], label: [-3.2, 1.4, 0.6] },
      outer_core: { name: 'גלעין חיצוני', objects: [ball([0, 0, 0], 1.65, '#f4a261', { mat: 'soft', opacity: 0.8, zb: -1 })], pin: [1.2, -1.1, 0.3], label: [2.6, -1.9, 0.3] },
      inner_core: { name: 'גלעין פנימי', objects: [ball([0, 0, 0], 0.8, '#ffd166', { mat: 'glow' })], pin: [-0.4, -0.5, 0.5], label: [-2.0, -2.2, 0.5] },
    },
  });

  // ---- volcano: the mountain, crater, vent, magma chamber, lava, ash cloud
  VL.models.add('volcano', {
    title: 'הר געש',
    words: ['הר געש', 'הרי געש', 'לבה', 'מאגמה', 'התפרצות', 'volcano', 'lava', 'magma', 'eruption', 'לוע'],
    camera: { yaw: -0.4, pitch: 0.22, dist: 12 },
    turn: false,
    parts: {
      cone: { name: 'הר הגעש', objects: [cyl([0, -0.5, 0], 2.7, 2.4, '#7f5539', { r2: 0.5, sides: 30, opacity: 0.78, mat: 'matte' })], pin: [-1.6, -0.6, 0.9] },
      ground: { name: '', objects: [box([0, -1.78, 0], [7, 0.12, 6], '#6b8f71', { opacity: 0.35, zb: -2 })] },
      chamber: { name: 'מאגר מאגמה', objects: [ball([0, -2.7, 0], 0.85, '#e85d04', { mat: 'glow', opacity: 0.95 })], pin: [0.6, -2.9, 0.3] },
      vent: { name: 'ארובה', objects: [tube([[0, -2.0, 0], [0.05, -0.6, 0.05], [0, 0.7, 0]], '#f48c06', 0, { w: 0.14, mat: 'glow', zb: 3 })], pin: [0.03, -0.6, 0.05] },
      crater: { name: 'לוע', objects: [cyl([0, 0.72, 0], 0.5, 0.06, '#dc2f02', { sides: 24 })], pin: [0, 0.75, 0.5] },
      lava: { name: 'לבה', objects: [flow([[0.1, 0.7, 0.35], [0.5, 0.1, 1.0], [1.0, -0.6, 1.7], [1.4, -1.6, 2.3]], 7, '#ff6d00', { r: 0.12, speed: 0.1, mat: 'glow' })], pin: [0.8, -0.3, 1.4] },
      ash: { name: 'ענן אפר', objects: scatter(9, 0.2, 0.9, 5, 0.6).map((p) => ball([p[0], p[1] + 1.9, p[2]], 0.38, '#8d99ae', { mat: 'soft', opacity: 0.55 })), pin: [0, 2.2, 0] },
    },
  });

  // ---- plate tectonics: an ocean plate sinking under a continent, the trench, the mantle and its currents, mountains and a volcano, an earthquake
  VL.models.add('tectonic_plates', {
    title: 'לוחות טקטוניים',
    words: ['לוחות טקטוניים', 'לוח טקטוני', 'טקטוניקה', 'רעידת אדמה', 'רעידות אדמה', 'תזוזת יבשות', 'שבר סורי אפריקני', 'tectonic plates', 'plate tectonics', 'earthquake', 'subduction', 'continental drift', 'מוקד'],
    camera: { yaw: -0.45, pitch: 0.25, dist: 12 },
    parts: {
      ocean_plate: { name: 'לוח אוקייני', objects: [box([-1.7, 0, 0], [3.4, 0.5, 2.0], '#6c757d', { mat: 'matte' }), box([0.55, -0.7, 0], [1.6, 0.45, 2.0], '#6c757d', { mat: 'matte', tilt: [0, 0, -0.6] }), box([-1.7, 0.4, 0], [3.4, 0.3, 2.0], '#48cae4', { mat: 'glossy', opacity: 0.6 })], pin: [-2.6, 0.6, 1.0] },
      continent_plate: { name: 'לוח יבשתי', objects: [box([2.0, 0.15, 0], [2.6, 0.85, 2.0], '#b08968', { mat: 'matte' })], pin: [3.0, 0.4, 1.0] },
      trench: { name: 'תעלה ימית', objects: [box([0.2, 0.18, 0], [0.5, 0.06, 2.0], '#023e8a', { mat: 'matte' })], pin: [0.2, 0.2, 1.0] },
      mountains: { name: 'הרים והר געש', objects: [cyl([2.0, 1.0, 0.3], 0.8, 0.95, '#7f5539', { r2: 0.12, mat: 'matte', sides: 16 }), cyl([3.0, 0.9, -0.4], 0.6, 0.7, '#9c6644', { r2: 0.05, mat: 'matte', sides: 16 }), tube([[1.4, -1.0, 0.3], [1.8, -0.2, 0.3], [2.0, 1.45, 0.3]], '#ff6d00', 0, { w: 0.07, mat: 'glow' })], pin: [2.0, 1.5, 0.3] },
      mantle: { name: 'מעטפת', objects: [box([0.5, -1.7, 0], [7.4, 1.5, 2.0], '#f4a261', { mat: 'soft', opacity: 0.55, zb: 1 })], pin: [-2.8, -1.8, 1.0] },
      currents: { name: 'זרמי הסעה', objects: [tube(ring([-1.6, -1.7, 1.05], 0.6, PI / 2, 0, 24, 0.3, 2 * PI - 0.3), '#e63946', 0, { w: 0.04 }), tube(ring([2.6, -1.7, 1.05], 0.6, PI / 2, 0, 24, PI + 0.3, 3 * PI - 0.3), '#e63946', 0, { w: 0.04 })], pin: [-1.6, -1.1, 1.05] },
      earthquake: { name: 'מוקד רעידת אדמה', objects: [ball([0.75, -0.8, 0.3], 0.12, '#ffd60a', { mat: 'glow' }), ...[0.3, 0.55].map((r) => tube(ring([0.75, -0.8, 0.3], r, PI / 2, 0, 24), '#ffd60a', 0, { w: 0.02, opacity: 0.7 }))], pin: [0.75, -0.8, 0.3] },
      movement: { name: 'כיוון התנועה', objects: [arrow([-3.0, 0.75, 0], [-1.6, 0.75, 0], '#212529', { w: 0.05 }), arrow([3.3, 0.85, -0.8], [2.4, 0.85, -0.8], '#212529', { w: 0.05 })], pin: [-2.3, 0.85, 0] },
    },
  });
})();
