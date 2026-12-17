// Ready-made 3D models, family "חומר ומעבדה" (matter): states_of_matter, lab_setup.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('matter', 'חומר ומעבדה');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


  // ---- the states of matter: the same particles packed in a solid, sliding in a liquid,
  // flying apart in a gas, in three see-through boxes
  {
    const sol = [], liq = [], gas = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) sol.push(ball([-3.3 + i * 0.36, -0.75 + j * 0.36, -0.18 + k * 0.36], 0.17, '#4361ee', { mat: 'glossy' }));
    scatter(22, 0, 0.9, 4, 0.5).forEach((p) => liq.push(ball([p[0], -0.55 + p[1] * 0.5, p[2] * 0.4], 0.17, '#4cc9f0', { mat: 'glossy' })));
    scatter(9, 0.3, 1.0, 9, 1).forEach((p) => gas.push(ball([3.2 + p[0], p[1], p[2] * 0.6], 0.16, '#f72585', { mat: 'glossy' })));
    const jar = (x) => box([x, 0, 0], [1.9, 2.0, 1.3], '#caf0f8', { mat: 'glass', opacity: 0.16, zb: -2 });
    VL.models.add('states_of_matter', {
      title: 'מצבי צבירה',
      words: ['מצבי צבירה', 'מוצק', 'נוזל', 'גז', 'התאדות', 'התכה', 'קיפאון', 'solid', 'liquid', 'gas', 'states of matter', 'חלקיקים'],
      camera: { yaw: -0.15, pitch: 0.3, dist: 11 },
      turn: false,
      parts: {
        solid: { name: 'מוצק', objects: [jar(-2.75), ...sol], pin: [-2.75, 1.1, 0] },
        liquid: { name: 'נוזל', objects: [jar(0), ...liq], pin: [0, 1.1, 0] },
        gas: { name: 'גז', objects: [jar(3.2), ...gas, flow([[2.6, -0.4, 0.3], [3.6, 0.6, -0.2], [2.8, 0.7, 0.3], [3.8, -0.5, 0]], 3, '#ff8fab', { r: 0.12, speed: 0.25 })], pin: [3.2, 1.1, 0] },
      },
    });
  }

  // ---- a chemistry lab: a burner, a stand with a flask heating a liquid, a thermometer, test tubes in a rack, a beaker, goggles
  VL.models.add('lab_setup', {
    title: 'מעבדת כימיה',
    words: ['מעבדה', 'ניסוי', 'ניסויים', 'מבחנה', 'מבחנות', 'כוס כימית', 'מבער', 'בונזן', 'חימום', 'תגובה כימית', 'laboratory', 'lab', 'experiment', 'test tube', 'beaker', 'flask', 'burner'],
    camera: { yaw: -0.4, pitch: 0.3, dist: 10 },
    parts: {
      burner: { name: 'מבער', objects: [cyl([0, -1.25, 0], 0.4, 0.15, '#495057', { mat: 'metal' }), rod([0, -1.2, 0], [0, -0.55, 0], 0.09, '#adb5bd', { mat: 'metal' }), egg([0, -0.3, 0], [0.12, 0.28, 0.12], '#4361ee', { mat: 'glow', opacity: 0.85 })], pin: [0.4, -1.0, 0.2] },
      stand: { name: 'כן ותפסנית', objects: [box([-0.9, -1.3, 0], [0.9, 0.06, 0.7], '#343a40', { mat: 'metal' }), rod([-1.2, -1.3, 0], [-1.2, 1.4, 0], 0.04, '#adb5bd', { mat: 'metal' }), rod([-1.2, 0.85, 0], [-0.1, 0.85, 0], 0.03, '#adb5bd', { mat: 'metal' }), cyl([0, 0.1, 0], 0.55, 0.03, '#868e96', { mat: 'metal', sides: 20 })], pin: [-1.2, 1.2, 0] },
      flask: { name: 'בקבוק ארלנמאייר', objects: [cyl([0, 0.5, 0], 0.55, 0.75, '#e0fbfc', { r2: 0.14, mat: 'glass', opacity: 0.35 }), cyl([0, 1.05, 0], 0.14, 0.4, '#e0fbfc', { mat: 'glass', opacity: 0.35 })], pin: [0.5, 0.6, 0.2] },
      liquid: { name: 'תמיסה רותחת', objects: [cyl([0, 0.3, 0], 0.5, 0.35, '#2ec4b6', { r2: 0.38, mat: 'glossy', opacity: 0.8 }), flow([[0.1, 0.3, 0], [0.05, 0.6, 0], [0, 1.0, 0], [0, 1.6, 0]], 5, '#e0fbfc', { r: 0.05, speed: 0.12, opacity: 0.8 })], pin: [-0.3, 0.3, 0.3] },
      thermometer: { name: 'מדחום', objects: [rod([0.1, 1.9, 0], [0.08, 0.35, 0], 0.03, '#f8f9fa', { mat: 'glass' }), rod([0.08, 0.95, 0.02], [0.08, 0.4, 0.02], 0.015, '#e63946')], pin: [0.1, 1.8, 0] },
      test_tubes: { name: 'מבחנות', objects: [box([1.7, -0.85, 0], [1.3, 0.1, 0.5], '#7f5539', { mat: 'matte' }), ...[1.3, 1.7, 2.1].flatMap((x, i) => [cyl([x, -0.6, 0], 0.11, 0.9, '#e0fbfc', { mat: 'glass', opacity: 0.4 }), cyl([x, -0.85, 0], 0.1, 0.4, ['#e63946', '#ffd60a', '#8338ec'][i], { mat: 'glossy', opacity: 0.85 })])], pin: [2.1, -0.15, 0] },
      beaker: { name: 'כוס כימית', objects: [cyl([-2.0, -0.85, 0.3], 0.45, 0.9, '#e0fbfc', { mat: 'glass', opacity: 0.35 }), cyl([-2.0, -1.05, 0.3], 0.43, 0.5, '#90e0ef', { mat: 'glossy', opacity: 0.7 })], pin: [-2.0, -0.4, 0.3] },
      bench: { name: 'שולחן מעבדה', objects: [box([0, -1.45, 0], [5.0, 0.2, 2.0], '#adb5bd', { mat: 'matte' })], pin: [2.2, -1.4, 0.9] },
    },
  });
})();
