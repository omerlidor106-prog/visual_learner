// Ready-made 3D models, family "העולם העתיק" (ancient): pyramid, greek_temple, colosseum, trireme.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('ancient', 'העולם העתיק');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter, slab } = VL.models.make;
  const PI = Math.PI;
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

  // ---- the Colosseum in Rome: the outer wall of arches in three storeys, the arena, the seats, the passages under the arena
  {
    const wall = [], R = 2.5, n = 28, el = (r, m = 48) => Array.from({ length: m }, (_, i) => [r * Math.cos((i / m) * 2 * PI), r * 0.8 * Math.sin((i / m) * 2 * PI)]);
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) {
      const t = (i / n) * PI * 2;
      if (k && Math.sin(t) > 0.3) continue; // the front is broken away above the first storey, so the inside shows (as it is today)
      const at = [R * Math.cos(t), -0.9 + k * 0.62, R * 0.8 * Math.sin(t)], tilt = [0, Math.atan2(-0.8 * Math.cos(t), -Math.sin(t)), 0];
      wall.push(box(at, [0.58, 0.62, 0.24], k % 2 ? '#e3cf98' : '#e9d8a6', stone({ tilt })), box([at[0], at[1] - 0.05, at[2]], [0.28, 0.4, 0.27], '#6b5638', stone({ tilt, zb: 0.02 })));
    }
    VL.models.add('colosseum', {
      title: 'הקולוסיאום',
      words: ['קולוסיאום', 'רומא', 'רומא העתיקה', 'האימפריה הרומית', 'גלדיאטורים', 'זירה', 'אמפיתיאטרון', 'colosseum', 'rome', 'roman', 'gladiators', 'arena', 'amphitheatre'],
      camera: { yaw: -0.3, pitch: 0.6, dist: 11 },
      turn: false,
      parts: {
        outer_wall: { name: 'חומה חיצונית וקשתות', objects: wall, pin: [-R, 0.4, 0] },
        seats: { name: 'מושבי הצופים', objects: [0, 1, 2, 3, 4].map((k) => { const top = -0.95 + k * 0.24, r = 1.1 + k * 0.25; return slab([0, (top - 1.2) / 2, 0], el(r + 0.25), top + 1.2, k % 2 ? '#cdb891' : '#bfa77c', stone({ axis: 'y', hole: el(r) })); }), pin: [1.2, -0.45, -1.1] },
        arena: { name: 'הזירה', objects: [slab([0, -1.2, 0], el(1.1), 0.08, '#e9c46a', stone({ axis: 'y', zb: -1 }))], pin: [-0.5, -1.15, 0.2] },
        hypogeum: { name: 'מעברים תת־קרקעיים', objects: [0.1, 0.3, 0.5, 0.7].map((x) => box([x, -1.15, 0], [0.1, 0.05, 1.1 - x * 0.6], '#6b4a2b', stone({ zb: -0.5 }))), pin: [0.5, -1.12, 0.2] },
        gladiators: { name: 'לוחמים בזירה', objects: [[-0.35, 0.2], [-0.1, -0.2]].flatMap(([x, z]) => [cyl([x, -0.95, z], 0.08, 0.4, '#9c2f2f', { mat: 'matte' }), ball([x, -0.68, z], 0.09, '#f4c7a1', { mat: 'soft' })]), pin: [-0.1, -0.7, -0.2] },
      },
    });
  }

  // ---- a trireme, the warship of ancient Greece: the hull, three rows of oars, the sail and mast, the bronze ram, the steering oar
  {
    const oars = [];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) for (const s of [1, -1]) oars.push(rod([-1.6 + i * 0.45, -0.15 + k * 0.18, s * 0.45], [-1.75 + i * 0.45, -0.75 + k * 0.05, s * (1.3 + k * 0.15)], 0.02, '#d4a373'));
    VL.models.add('trireme', {
      title: 'טרירמה (ספינת מלחמה עתיקה)',
      words: ['טרירמה', 'ספינה עתיקה', 'ספינת מלחמה', 'משוטים', 'חותרים', 'קרב ימי', 'סלמיס', 'הפניקים', 'trireme', 'galley', 'ancient ship', 'oars', 'naval battle', 'יוון העתיקה'],
      camera: { yaw: -0.6, pitch: 0.38, dist: 10 },
      parts: {
        hull: { name: 'גוף הספינה', objects: [box([0, -0.2, 0], [4.2, 0.6, 0.9], '#7f5539', stone({ mat: 'glossy' })), cyl([2.1, -0.2, 0], 0.45, 0.6, '#7f5539', { sides: 3, mat: 'glossy' }), tube([[-2.1, -0.1, 0], [-2.5, 0.3, 0], [-2.4, 0.8, 0]], '#7f5539', 0, { w: 0.12 })], pin: [-1.0, 0.1, 0.45] },
        oars: { name: 'שלוש שורות משוטים', objects: oars, pin: [0.2, -0.6, 1.4] },
        mast: { name: 'תורן ומפרש', objects: [rod([0, 0.1, 0], [0, 2.6, 0], 0.05, '#5c3d2e'), rod([0, 2.4, -1.0], [0, 2.4, 1.0], 0.03, '#5c3d2e'), box([0.02, 1.65, 0], [0.02, 1.4, 1.9], '#f1e3c8', { mat: 'soft' }), box([0.04, 1.65, 0], [0.02, 0.3, 1.9], '#9c2f2f', { mat: 'soft' })], pin: [0.05, 2.2, 0.9] },
        ram: { name: 'חרטום ניגוח מברונזה', objects: [cyl([2.65, -0.42, 0], 0.12, 0.5, '#b08968', { axis: 'x', r2: 0, mat: 'metal' })], pin: [2.85, -0.42, 0] },
        rudder: { name: 'משוט היגוי', objects: [rod([-1.9, 0.3, 0.5], [-2.4, -0.7, 0.6], 0.04, '#5c3d2e'), box([-2.4, -0.7, 0.6], [0.06, 0.5, 0.25], '#5c3d2e', { tilt: [0, 0, 0.45] })], pin: [-2.4, -0.6, 0.6] },
        eye: { name: 'עין מצוירת', objects: [ball([2.05, -0.05, 0.42], 0.09, '#ffffff', { mat: 'glossy' }), ball([2.08, -0.05, 0.48], 0.05, '#212529')], pin: [2.05, 0.0, 0.5] },
        sea: { name: 'ים', objects: [box([0, -0.82, 0], [6.4, 0.04, 3.8], '#48cae4', { mat: 'glossy', opacity: 0.45 })], pin: [2.9, -0.82, 1.6] },
      },
    });
  }
})();
