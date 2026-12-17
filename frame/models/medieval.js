// Ready-made 3D models, family "ימי הביניים" (medieval): castle.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('medieval', 'ימי הביניים');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;
  const stone = (more) => ({ mat: 'matte', ...more });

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
      words: ['טירה', 'טירות', 'ימי הביניים', 'אבירים', 'מבצר', 'חומה', 'castle', 'medieval', 'fortress', 'knight', 'אביר', 'פאודליזם'],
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
