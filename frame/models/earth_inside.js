// Ready-made 3D models, family "מבנה כדור הארץ" (earth_inside): earth_layers, volcano.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('earth_inside', 'מבנה כדור הארץ');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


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
})();
