// Ready-made 3D models, family "אור, גלים וקול" (light_sound): lens.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('light_sound', 'אור, גלים וקול');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


  // ---- a converging lens: parallel rays bend through the lens and meet at the focus
  {
    const rays = [-1.0, -0.5, 0, 0.5, 1.0].map((y) => [[-4, y, 0], [0, y, 0], [2.4, 0, 0], [3.8, -y * 0.58, 0]]);
    VL.models.add('lens', {
      title: 'עדשה מרכזת',
      words: ['עדשה', 'עדשות', 'מוקד', 'שבירת אור', 'lens', 'focus', 'refraction', 'זכוכית מגדלת', 'משקפיים'],
      camera: { yaw: -0.45, pitch: 0.2, dist: 11 },
      turn: false,
      ground: false,
      parts: {
        lens: { name: 'עדשה', objects: [{ shape: 'ellipsoid', at: [0, 0, 0], size: [0.32, 1.55, 1.55], color: '#bde0fe', mat: 'glass', opacity: 0.75 }], pin: [0, 1.3, 0.3] },
        axis: { name: 'ציר אופטי', objects: [line([-4.3, 0, 0], [4.3, 0, 0], '#adb5bd', { dash: true, sw: 1.5 })], pin: [-3.5, 0, 0] },
        rays: { name: 'קרני אור', objects: rays.map((r) => tube(r, '#ffd60a', 0, { w: 0.025, mat: 'glow' })), pin: [-2.5, 1.0, 0] },
        refraction: { name: 'שבירת האור', objects: rays.map((r) => flow(r, 3, '#ffea00', { r: 0.06, speed: 0.2, mat: 'glow' })), pin: [0.6, 0.85, 0] },
        focus: { name: 'מוקד F', objects: [ball([2.4, 0, 0], 0.14, '#ff6d00', { mat: 'glow' })], pin: [2.4, -0.15, 0] },
        focal_length: { name: 'מרחק מוקד f', objects: [line([0, -1.85, 0], [2.4, -1.85, 0], '#f4a261', { sw: 2 })], pin: [1.2, -1.85, 0] },
      },
    });
  }
})();
