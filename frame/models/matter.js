// Ready-made 3D models, family "חומר ומעבדה" (matter): states_of_matter.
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
})();
