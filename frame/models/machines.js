// Ready-made 3D models, family "מכונות" (machines): engine_piston, gears, crane.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('machines', 'מכונות');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


  // ---- one cylinder of a four-stroke engine: cylinder, piston, rod, crankshaft, valves,
  // spark plug, fuel coming in and exhaust going out
  VL.models.add('engine_piston', {
    title: 'בוכנה במנוע',
    words: ['מנוע', 'בוכנה', 'מנוע בעירה', 'צילינדר', 'בעירה פנימית', 'engine', 'piston', 'combustion', 'דלק'],
    camera: { yaw: -0.55, pitch: 0.2, dist: 12 },
    parts: {
      cylinder: { name: 'צילינדר', objects: [cyl([0, 0.9, 0], 1.0, 3.0, '#adb5bd', { mat: 'glass', opacity: 0.22, sides: 32, zb: -2 })], pin: [-1.0, 1.6, 0] },
      piston: { name: 'בוכנה', objects: [cyl([0, 0.55, 0], 0.92, 0.75, '#8d99ae', { mat: 'metal', sides: 30 }), ...[0.75, 0.62].map((y) => tube(ring([0, y, 0], 0.93, 0, 0, 30), '#495057', 0, { w: 0.03 }))], pin: [0.9, 0.6, 0.2] },
      connecting_rod: { name: 'מוט מחבר', objects: [rod([0, 0.35, 0], [0.55, -1.45, 0.1], 0.13, '#6c757d', { mat: 'metal' })], pin: [0.3, -0.55, 0.15] },
      crankshaft: {
        name: 'גל ארכובה',
        objects: [rod([-1.6, -1.8, 0], [1.6, -1.8, 0], 0.16, '#495057', { mat: 'metal' }), cyl([0, -1.8, 0], 0.75, 0.3, '#6c757d', { axis: 'x', sides: 30, mat: 'metal' }), ball([0.55, -1.45, 0.1], 0.18, '#343a40', { mat: 'metal' })],
          pin: [-1.3, -1.8, 0],
      },
      intake_valve: { name: 'שסתום יניקה', objects: [rod([-0.45, 3.4, 0], [-0.45, 2.45, 0], 0.05, '#ced4da', { mat: 'metal' }), cyl([-0.45, 2.42, 0], 0.26, 0.06, '#ced4da', { mat: 'metal' })], pin: [-0.45, 3.1, 0] },
      exhaust_valve: { name: 'שסתום פליטה', objects: [rod([0.45, 3.4, 0], [0.45, 2.45, 0], 0.05, '#ced4da', { mat: 'metal' }), cyl([0.45, 2.42, 0], 0.26, 0.06, '#ced4da', { mat: 'metal' })], pin: [0.45, 3.1, 0] },
      spark_plug: { name: 'מצת', objects: [rod([0, 3.6, 0.1], [0, 2.5, 0.1], 0.09, '#f1faee', { mat: 'glossy' }), ball([0, 2.45, 0.1], 0.08, '#ffd60a', { mat: 'glow' })], pin: [0, 3.5, 0.15] },
      combustion: { name: 'בעירה', objects: scatter(10, 0, 0.55, 11, 0.5).map((p) => ball([p[0], 1.75 + p[1], p[2]], 0.14, '#ff6d00', { mat: 'glow', opacity: 0.8 })), pin: [0, 1.75, 0.5] },
      fuel_air: { name: 'אוויר ודלק נכנסים', objects: [flow([[-1.9, 3.6, 0], [-0.45, 3.3, 0], [-0.4, 2.3, 0], [-0.2, 1.6, 0]], 6, '#90e0ef', { r: 0.08, speed: 0.15 })], pin: [-1.5, 3.55, 0] },
      exhaust: { name: 'גזי פליטה', objects: [flow([[0.2, 1.6, 0], [0.45, 2.3, 0], [0.5, 3.3, 0], [1.9, 3.6, 0]], 6, '#6c757d', { r: 0.09, speed: 0.15 })], pin: [1.6, 3.55, 0] },
    },
  });

  // ---- two gears meshing: the big one drives, the small one turns faster the other way
  {
    const gear = (c, R, n, color) => {
      const teeth = [];
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        teeth.push(box([c[0] + (R + 0.14) * Math.cos(t), c[1] + (R + 0.14) * Math.sin(t), c[2]], [0.28, 0.24, 0.32], color, { mat: 'metal', tilt: [0, 0, t] }));
      }
      return [cyl(c, R, 0.32, color, { axis: 'z', sides: 40, mat: 'metal' }), cyl([c[0], c[1], c[2] + 0.18], R * 0.3, 0.06, '#343a40', { axis: 'z', sides: 20, mat: 'metal' }), ...teeth];
    };
    const turn = (c, R, dir) => Array.from({ length: 25 }, (_, i) => {
      const t = dir * (0.3 + (i / 24) * 1.6);
      return [c[0] + (R + 0.45) * Math.cos(t), c[1] + (R + 0.45) * Math.sin(t), 0.3];
    });
    VL.models.add('gears', {
      title: 'גלגלי שיניים',
      words: ['גלגל שיניים', 'גלגלי שיניים', 'תמסורת', 'gear', 'gears', 'transmission', 'יחס העברה'],
      camera: { yaw: -0.3, pitch: 0.4, dist: 10 },
      turn: false,
      ground: false,
      parts: {
        driver: { name: 'גלגל מניע', objects: gear([-1.15, 0, 0], 1.4, 18, '#b08968'), pin: [-1.6, 1.0, 0.3] },
        driven: { name: 'גלגל מונע', objects: gear([1.35, 0, 0], 0.8, 10, '#8d99ae'), pin: [1.6, 0.6, 0.3] },
        teeth: { name: 'שיניים משתלבות', objects: [ball([0.4, 0, 0.25], 0.12, '#ffd166', { mat: 'glow' })], pin: [0.4, 0, 0.25] },
        rotation: {
          name: 'כיוון הסיבוב',
          objects: [tube(turn([-1.15, 0, 0], 1.4, 1), '#e63946', 0, { w: 0.04 }), tube(turn([1.35, 0, 0], 0.8, -1), '#2a9d8f', 0, { w: 0.04 })],
          pin: [-1.15, 1.9, 0.3],
        },
      },
    });
  }

  // ---- a tower crane: its base, the tower (mast), the operator's cab, the jib, the counterweight, the trolley, the hook and its load
  {
    const lattice = [];
    for (let i = 0; i < 9; i++) lattice.push(rod([-0.25, -1.6 + i * 0.45, 0.25], [0.25, -1.15 + i * 0.45, 0.25], 0.02, '#ffb703', { mat: 'metal' }), rod([0.25, -1.6 + i * 0.45, -0.25], [-0.25, -1.15 + i * 0.45, -0.25], 0.02, '#ffb703', { mat: 'metal' }));
    VL.models.add('crane', {
      title: 'מנוף בנייה',
      words: ['עגורן', 'עגורנים', 'מנוף בנייה', 'אתר בנייה', 'הרמה', 'משקל נגד', 'crane', 'tower crane', 'construction', 'counterweight', 'מומנט', 'שיווי משקל'],
      camera: { yaw: -0.5, pitch: 0.2, dist: 13 },
      parts: {
        base: { name: 'בסיס', objects: [box([0, -1.85, 0], [1.4, 0.4, 1.4], '#adb5bd', { mat: 'matte' })], pin: [0.7, -1.8, 0.7] },
        mast: { name: 'תורן', objects: [...[[-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]].map(([x, z]) => rod([x, -1.65, z], [x, 2.4, z], 0.04, '#ffb703', { mat: 'metal' })), ...lattice], pin: [0.3, 0.4, 0.3] },
        cab: { name: 'תא המפעיל', objects: [box([0.45, 2.3, 0.45], [0.5, 0.45, 0.5], '#f8f9fa', { mat: 'glossy' }), box([0.71, 2.33, 0.45], [0.02, 0.3, 0.4], '#48cae4', { mat: 'glass' })], pin: [0.7, 2.4, 0.5] },
        jib: { name: 'זרוע', objects: [rod([-1.6, 2.6, 0], [3.8, 2.6, 0], 0.07, '#ffb703', { mat: 'metal' }), rod([0, 3.4, 0], [3.8, 2.65, 0], 0.025, '#495057', { mat: 'metal' }), rod([0, 3.4, 0], [-1.6, 2.65, 0], 0.025, '#495057', { mat: 'metal' }), rod([0, 2.4, 0], [0, 3.45, 0], 0.05, '#ffb703', { mat: 'metal' })], pin: [3.0, 2.75, 0] },
        counterweight: { name: 'משקל נגד', objects: [box([-1.35, 2.3, 0], [0.6, 0.5, 0.5], '#6c757d', { mat: 'matte' })], pin: [-1.35, 2.0, 0.3] },
        trolley: { name: 'עגלה נעה', objects: [box([2.6, 2.45, 0], [0.4, 0.18, 0.3], '#e63946', { mat: 'glossy' })], pin: [2.6, 2.35, 0.2] },
        hook: { name: 'כבל ווו', objects: [rod([2.6, 2.4, 0], [2.6, 0.3, 0], 0.015, '#212529', { mat: 'metal' }), cyl([2.6, 0.25, 0], 0.09, 0.15, '#495057', { mat: 'metal' })], pin: [2.6, 1.0, 0] },
        load: { name: 'מטען', objects: [box([2.6, -0.15, 0], [0.9, 0.5, 0.5], '#9c6644', { mat: 'matte' }), rod([2.6, 0.2, 0], [2.2, 0.1, 0], 0.012, '#212529'), rod([2.6, 0.2, 0], [3.0, 0.1, 0], 0.012, '#212529')], pin: [3.05, -0.15, 0.25] },
      },
    });
  }
})();
