// Ready-made 3D models, family "העולם העתיק" (ancient): pyramid, greek_temple.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('ancient', 'העולם העתיק');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;
  const stone = (more) => ({ mat: 'matte', ...more });

  // ---- pyramid (history): the pyramid, its base, the burial chamber, a passage, the capstone
  VL.models.add('pyramid', {
    title: 'פירמידה',
    words: ['פירמידה', 'פירמידות', 'מצרים העתיקה', 'פרעה', 'פרעונים', 'pyramid', 'egypt', 'pharaoh', 'קבורה'],
    camera: { yaw: -0.55, pitch: 0.25, dist: 12 },
    turn: false,
    parts: {
      pyramid: { name: 'הפירמידה', objects: [cyl([0, 0, 0], 2.9, 2.8, '#e9c46a', { r2: 0, sides: 4, rot: Math.PI / 4, opacity: 0.82, mat: 'matte' })], pin: [-1.0, 0.2, 1.0] },
      base: { name: 'בסיס', objects: [box([0, -1.47, 0], [6.2, 0.12, 6.2], '#d4a373', { opacity: 0.6, zb: -2 })], pin: [1.9, -1.45, 1.9] },
      chamber: { name: 'חדר הקבורה', objects: [box([0.1, -0.35, 0], [0.7, 0.45, 0.55], '#6d4c41', { zb: 2 })], pin: [0.1, -0.35, 0.3] },
      passage: { name: 'מעבר', objects: [tube([[0, -0.9, 1.55], [0.05, -0.6, 0.6], [0.1, -0.35, 0]], '#5d4037', 0, { w: 0.08, zb: 2 })], pin: [0, -0.75, 1.1] },
      capstone: { name: 'אבן הפסגה', objects: [cyl([0, 1.25, 0], 0.32, 0.3, '#ffd166', { r2: 0, sides: 4, rot: Math.PI / 4, mat: 'metal' })], pin: [0, 1.3, 0] },
    },
  });

  // ---- a Greek temple: steps, a row of columns all round, the beam above them, the
  // triangular gable and the inner room
  {
    const cols = [];
    for (let i = 0; i < 6; i++) for (const z of [-1.3, 1.3]) cols.push(cyl([-2.5 + i, 0, z], 0.2, 2.2, '#f1e9da', stone({ r2: 0.17, sides: 16 })));
    for (const x of [-2.5, 2.5]) for (const z of [-0.43, 0.43]) cols.push(cyl([x, 0, z], 0.2, 2.2, '#f1e9da', stone({ r2: 0.17, sides: 16 })));
    VL.models.add('greek_temple', {
      title: 'מקדש יווני',
      words: ['מקדש', 'מקדש יווני', 'יוון העתיקה', 'עמודים', 'פרתנון', 'אקרופוליס', 'temple', 'greek', 'parthenon', 'אתונה'],
      camera: { yaw: -0.6, pitch: 0.25, dist: 12 },
      turn: false,
      parts: {
        steps: { name: 'מדרגות (קרפידומה)', objects: [0, 1, 2].map((i) => box([0, -1.25 - i * 0.18, 0], [6.0 + i * 0.4, 0.18, 3.4 + i * 0.4], '#ddd2bd', stone())), pin: [2.9, -1.5, 1.7] },
        columns: { name: 'עמודים', objects: cols, pin: [-0.5, 0.2, 1.3] },
        capitals: { name: 'כותרות', objects: cols.filter((_, i) => i % 2 === 1).map((c) => box([c.at[0], 1.15, c.at[2]], [0.55, 0.12, 0.55], '#e9dfc9', stone())), pin: [1.5, 1.15, 1.3] },
        entablature: { name: 'כרכוב', objects: [box([0, 1.4, 0], [5.7, 0.38, 3.1], '#e6dcc5', stone())], pin: [-2.0, 1.4, 1.55] },
        pediment: { name: 'גמלון וגג', objects: [box([0, 1.95, 0.78], [5.95, 0.12, 1.78], '#efe6d2', stone({ tilt: [0.4, 0, 0] })), box([0, 1.95, -0.78], [5.95, 0.12, 1.78], '#efe6d2', stone({ tilt: [-0.4, 0, 0] })), box([0, 1.66, 0], [5.8, 0.06, 3.2], '#d8ccb2', stone())], pin: [2.85, 2.1, 0] },
        cella: { name: 'חדר הפסל (נאוס)', objects: [box([0, 0, 0], [3.6, 2.2, 1.7], '#cdbf9f', stone({ opacity: 0.85, zb: -1 }))], pin: [-1.0, 0.3, 0.86] },
      },
    });
  }
})();
