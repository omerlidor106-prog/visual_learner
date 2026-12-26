// Ready-made 3D models, family "מבנה כדור הארץ" (earth_inside): earth_layers, volcano, tectonic_plates.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('earth_inside', 'מבנה כדור הארץ');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter, slab, turned, curve } = VL.models.make;
  const PI = Math.PI;


  // ---- the layers of the earth: a ball cut in half, the cut side facing the reader, the inner core whole in the middle
  {
    // half a ball, open toward the reader, and the round cut of one layer
    const half = (r) => Array.from({ length: 11 }, (_, i) => [r * Math.sin((i * PI) / 20), -r * Math.cos((i * PI) / 20)]);
    const cut = (r, z, color, zb) => cyl([0, 0, z], r, 0.02, color, { axis: 'z', sides: 48, mat: 'matte', zb });
    VL.models.add('earth_layers', {
      title: 'שכבות כדור הארץ',
      words: ['שכבות כדור הארץ', 'קרום כדור הארץ', 'מעטפת', 'גלעין', 'ליבה', 'earth layers', 'crust', 'mantle', 'core'],
      camera: { yaw: -0.75, pitch: 0.3, dist: 11 },
      turn: false,
      ground: false,
      parts: {
        crust: { name: 'קרום', objects: [turned([0, 0, 0], half(3.0), '#2a7fb8', { axis: 'z', mat: 'soft' }), cut(3.0, 0, '#3d8b5a', 0.5)], pin: [2.1, 2.05, 0.02] },
        mantle: { name: 'מעטפת', objects: [cut(2.8, 0.02, '#e76f51', 1)], pin: [-1.6, 1.5, 0.05] },
        outer_core: { name: 'גלעין חיצוני', objects: [cut(1.65, 0.04, '#f4a261', 1.5)], pin: [0.9, -1.0, 0.05] },
        inner_core: { name: 'גלעין פנימי', objects: [ball([0, 0, 0.1], 0.72, '#ffd166', { mat: 'glow', zb: 2 })], pin: [-0.3, -0.3, 0.6] },
      },
    });
  }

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
  {
    // a block cut out of the earth, seen from its side: every layer is one outline, and they fit together
    const layer = (pts, color, more) => slab([0, 0, 0], pts, 2.2, color, { mat: 'matte', ...more });
    VL.models.add('tectonic_plates', {
      title: 'לוחות טקטוניים',
      words: ['לוחות טקטוניים', 'לוח טקטוני', 'טקטוניקה', 'רעידת אדמה', 'רעידות אדמה', 'תזוזת יבשות', 'שבר סורי אפריקני', 'tectonic plates', 'plate tectonics', 'earthquake', 'subduction', 'continental drift', 'מוקד'],
      camera: { yaw: -0.35, pitch: 0.25, dist: 12 },
      turn: false,
      parts: {
        ocean_plate: { name: 'לוח אוקייני', objects: [layer([[-3.6, 0.2], [-0.4, 0.2], [0.0, 0.1], [0.35, -0.12], [2.0, -1.6], [1.65, -1.95], [0.0, -0.45], [-0.4, -0.3], [-3.6, -0.3]], '#5c677d', { zb: 0.3 }), layer([[-3.6, 0.55], [0.6, 0.55], [0.35, -0.1], [0.0, 0.12], [-0.4, 0.22], [-3.6, 0.22]], '#48cae4', { mat: 'glossy', zb: 0.2 })], pin: [-2.6, -0.05, 1.1] },
        continent_plate: { name: 'לוח יבשתי', objects: [layer([[0.35, -0.1], [0.6, 0.55], [0.8, 0.7], [3.6, 0.7], [3.6, -0.55], [0.85, -0.55]], '#b08968', { zb: 0.2 })], pin: [3.0, 0.1, 1.1] },
        trench: { name: 'תעלה ימית', objects: [tube([[0.33, -0.04, -1.1], [0.33, -0.04, 1.12]], '#023e8a', 0, { w: 0.07, zb: 1 })], pin: [0.33, -0.04, 1.12] },
        mountains: { name: 'הרים והר געש', objects: [cyl([1.9, 1.15, 0.3], 0.75, 0.95, '#7f5539', { r2: 0.12, mat: 'matte', sides: 16, zb: 0.4 }), cyl([3.0, 1.0, -0.3], 0.55, 0.65, '#9c6644', { r2: 0.05, mat: 'matte', sides: 16, zb: 0.4 }), tube(curve([[1.55, -1.1, 1.12], [1.75, -0.3, 1.12], [1.9, 0.65, 1.12]]), '#ff6d00', 0, { w: 0.07, mat: 'glow', zb: 1 }), ball([1.9, 1.65, 0.3], 0.13, '#ff6d00', { mat: 'glow', zb: 0.8 })], pin: [1.9, 1.5, 0.4] },
        mantle: { name: 'מעטפת', objects: [layer([[-3.6, -0.28], [-0.4, -0.28], [0.0, -0.4], [0.9, -0.5], [3.6, -0.5], [3.6, -2.6], [-3.6, -2.6]], '#f4a261')], pin: [-0.6, -2.3, 1.1] },
        currents: { name: 'זרמי הסעה', objects: [[-1.8, 1], [2.75, -1]].flatMap(([x, s]) => { const p = Array.from({ length: 25 }, (_, i) => { const t = PI / 2 + s * (0.6 - (i / 24) * 5.2); return [x + 0.72 * Math.cos(t), -1.5 + 0.72 * Math.sin(t), 1.14]; }); return [tube(p, '#d00000', 0, { w: 0.045, zb: 1 }), arrow(p[22], p[24].map((v, j) => v + (v - p[22][j]) * 0.5), '#d00000', { w: 0.05, zb: 1 })]; }), pin: [-1.1, -1.5, 1.14] },
        earthquake: { name: 'מוקד רעידת אדמה', objects: [ball([0.85, -0.57, 1.14], 0.12, '#ffd60a', { mat: 'glow', zb: 1.5 }), ...[0.28, 0.48].map((r) => tube(ring([0.85, -0.57, 1.14], r, PI / 2, 0, 24), '#ffd60a', 0, { w: 0.025, zb: 1.5 }))], pin: [0.85, -0.57, 1.14] },
        movement: { name: 'כיוון התנועה', objects: [arrow([-3.1, 0.8, 0], [-1.5, 0.8, 0], '#212529', { w: 0.05, zb: 1 }), arrow([3.5, 0.1, 1.14], [2.5, 0.1, 1.14], '#212529', { w: 0.05, zb: 1 })], pin: [-2.3, 0.8, 0] },
      },
    });
  }

})();
