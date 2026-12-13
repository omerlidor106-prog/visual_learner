// Ready-made 3D models, history and architecture: a Greek temple and a medieval castle. (The
// pyramid is in earth.js, made before this file.) Stone uses `mat: 'matte'`.
(function () {
  const { box, cyl, rod, tube, ring } = VL.models.make;
  const stone = (more) => ({ mat: 'matte', ...more });

  // ---- a Greek temple: steps, a row of columns all round, the beam above them, the
  // triangular gable and the inner room
  {
    const cols = [];
    for (let i = 0; i < 6; i++) for (const z of [-1.3, 1.3]) cols.push(cyl([-2.5 + i, 0, z], 0.2, 2.2, '#f1e9da', stone({ r2: 0.17, sides: 16 })));
    for (const x of [-2.5, 2.5]) for (const z of [-0.43, 0.43]) cols.push(cyl([x, 0, z], 0.2, 2.2, '#f1e9da', stone({ r2: 0.17, sides: 16 })));
    VL.models.add('greek_temple', {
      title: 'מקדש יווני',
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

  // ---- a medieval castle: the walls, four towers, the keep, the gate and the moat
  {
    const towers = [[-2.3, -2.3], [2.3, -2.3], [2.3, 2.3], [-2.3, 2.3]].flatMap(([x, z]) => [
      cyl([x, 0.2, z], 0.6, 2.8, '#a8a29e', stone({ sides: 18 })),
      cyl([x, 1.95, z], 0.68, 0.7, '#9c2f2f', { r2: 0, sides: 18, mat: 'matte' }),
    ]);
    const walls = [
      box([0, -0.2, -2.3], [4.6, 2.0, 0.35], '#b8b2aa', stone()), box([0, -0.2, 2.3], [4.6, 2.0, 0.35], '#b8b2aa', stone()),
      box([-2.3, -0.2, 0], [0.35, 2.0, 4.6], '#b8b2aa', stone()), box([2.3, -0.2, 0], [0.35, 2.0, 4.6], '#b8b2aa', stone()),
    ];
    const crenels = [];
    for (let i = -4; i <= 4; i += 2) crenels.push(box([i * 0.45, 0.95, 2.3], [0.3, 0.3, 0.38], '#b8b2aa', stone()));
    VL.models.add('castle', {
      title: 'טירה מימי הביניים',
      camera: { yaw: -0.55, pitch: 0.4, dist: 14 },
      turn: false,
      parts: {
        walls: { name: 'חומות', objects: [...walls, ...crenels], pin: [1.3, 0.6, 2.4] },
        towers: { name: 'מגדלים', objects: towers, pin: [2.3, 1.4, 2.3] },
        keep: { name: 'מגדל מרכזי (דונז׳ון)', objects: [box([0, 0.6, -0.3], [1.8, 3.6, 1.8], '#8d8681', stone()), cyl([0, 2.75, -0.3], 1.35, 0.9, '#7a2626', { r2: 0, sides: 4, rot: Math.PI / 4, mat: 'matte' })], pin: [0, 1.6, 0.6] },
        gate: { name: 'שער', objects: [box([0, -0.55, 2.5], [0.9, 1.3, 0.1], '#5c3d2e', stone()), ...[-0.3, -0.1, 0.1, 0.3].map((x) => rod([x, -1.2, 2.56], [x, 0.1, 2.56], 0.025, '#343a40', { mat: 'metal' }))], pin: [0, -0.4, 2.6] },
        moat: { name: 'חפיר', objects: [tube(ring([0, -1.25, 0], 3.6, 0, 0, 64), '#0077b6', 0, { w: 0.32, mat: 'glossy', opacity: 0.85 })], pin: [3.6, -1.25, 0] },
        bridge: { name: 'גשר זחיח', objects: [box([0, -1.15, 3.35], [0.9, 0.08, 1.6], '#7f5539', stone())], pin: [0, -1.1, 3.6] },
      },
    });
  }
})();
