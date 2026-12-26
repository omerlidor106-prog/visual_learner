// Ready-made 3D models, family "איברי הגוף" (body_organs): heart, lungs, eye, brain, digestive.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('body_organs', 'איברי הגוף');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter, slab, curve } = VL.models.make;
  const soft = (more) => ({ mat: 'soft', ...more });

  // ---- the heart, cut open as in a textbook: the muscle, four chambers, the wall between them, the valves, the big
  // vessels and the blood's way. The left of the picture is the body's right side.
  {
    const red = '#d62839', blue = '#3a6ea5';
    // a chamber: a coloured shape a little thicker than the muscle around it, so it shows as an opening
    const room = (pts, color) => slab([0, 0, 0], curve(pts, 6, true), 1.0, color, soft({ zb: 1 }));
    const flap = (a, b) => tube([a, b].map(([x, y]) => [x, y, 0.55]), '#ffe08a', 0, { w: 0.055, zb: 2 });
    VL.models.add('heart', {
      title: 'הלב',
      words: ['לב', 'הלב', 'דופק', 'מחזור הדם', 'עורקים', 'ורידים', 'heart', 'blood', 'circulation', 'פעימות'],
      camera: { yaw: -0.25, pitch: 0.12, dist: 11 },
      turn: false,
      ground: false,
      parts: {
        muscle: { name: 'שריר הלב', objects: [slab([0, 0, 0], curve([[-1.75, 0.9], [-1.85, -0.1], [-1.35, -1.2], [-0.3, -2.0], [0.75, -2.45], [1.6, -1.6], [1.95, -0.4], [1.8, 0.8], [1.2, 1.5], [0.3, 1.4], [-0.4, 1.45], [-1.2, 1.55]], 8, true), 0.9, '#b5525c', soft())], pin: [1.75, -0.6, 0.45] },
        right_atrium: { name: 'עלייה ימנית', objects: [room([[-1.4, 1.15], [-1.52, 0.6], [-1.3, 0.15], [-0.75, 0.15], [-0.42, 0.55], [-0.45, 1.1], [-0.95, 1.32]], '#7ba0d4')], pin: [-1.1, 0.95, 0.5] },
        left_atrium: { name: 'עלייה שמאלית', objects: [room([[0.45, 1.05], [0.42, 0.55], [0.7, 0.15], [1.2, 0.15], [1.52, 0.55], [1.45, 1.05], [0.95, 1.28]], '#f0808c')], pin: [1.1, 0.9, 0.5] },
        right_ventricle: { name: 'חדר ימני', objects: [room([[-1.45, -0.15], [-1.0, 0.05], [-0.4, 0.05], [-0.18, -0.5], [0.02, -1.2], [0.2, -1.75], [-0.5, -1.55], [-1.15, -0.9]], '#4f78b0')], pin: [-0.75, -0.7, 0.5] },
        left_ventricle: { name: 'חדר שמאלי', objects: [room([[0.42, -0.1], [0.9, 0.05], [1.32, -0.1], [1.42, -0.7], [1.15, -1.45], [0.8, -1.95], [0.55, -1.35], [0.4, -0.7]], '#d13b48')], pin: [0.95, -0.8, 0.5] },
        septum: { name: 'מחיצה', objects: [room([[0.0, 0.1], [0.22, 0.1], [0.26, -0.7], [0.42, -1.5], [0.6, -2.05], [0.38, -1.85], [0.16, -1.2], [-0.02, -0.5]], '#e9b4b8')], pin: [0.15, -0.6, 0.5] },
        aorta: {
          name: 'אבי העורקים',
          objects: [tube(curve([[0.3, 0.9, -0.1], [0.05, 1.8, 0.0], [0.25, 2.6, -0.1], [0.9, 2.85, -0.3], [1.5, 2.5, -0.5], [1.65, 1.7, -0.7], [1.65, 0.6, -0.8]]), red, 0, { w: 0.3 }), ...[[0.2, 0.05], [0.65, 0.65], [1.1, 1.25]].map(([a, b]) => rod([a, 2.75, -0.2], [b, 3.35, -0.2], 0.1, red))],
          pin: [0.6, 2.85, 0],
        },
        pulmonary_artery: {
          name: 'עורק הריאה',
          objects: [tube(curve([[0.35, 1.9, 0.2], [-0.5, 2.05, -0.35], [-1.9, 2.05, -0.45]]), blue, 0, { w: 0.18 }), tube(curve([[-0.3, 0.3, 0.5], [-0.15, 1.1, 0.55], [0.35, 1.8, 0.4], [1.1, 2.0, 0.2], [2.2, 2.0, 0.1]]), blue, 0, { w: 0.22, zb: 0.6 })],
          pin: [1.7, 2.05, 0.2],
        },
        vena_cava: {
          name: 'וריד נבוב',
          objects: [rod([-1.15, 3.1, 0], [-1.1, 1.3, 0], 0.24, blue), rod([-1.2, -2.3, -0.2], [-1.25, 0.1, -0.2], 0.24, blue)],
          pin: [-1.15, 2.6, 0.2],
        },
        pulmonary_veins: { name: 'ורידי הריאה', objects: [rod([2.6, 1.25, -0.05], [1.5, 0.95, -0.05], 0.14, red), rod([2.6, 0.55, -0.05], [1.6, 0.6, -0.05], 0.14, red)], pin: [2.3, 0.6, 0.1] },
        valves: {
          name: 'מסתמים',
          objects: [flap([-1.3, 0.15], [-1.02, -0.2]), flap([-0.6, 0.15], [-0.86, -0.2]), flap([0.62, 0.15], [0.9, -0.2]), flap([1.3, 0.15], [1.04, -0.2])],
          pin: [1.0, -0.1, 0.55],
        },
        blood_flow: {
          name: 'זרימת הדם',
          objects: [
            flow(curve([[-1.15, 3.0, 0.65], [-1.05, 1.2, 0.65], [-0.94, 0, 0.65], [-0.5, -0.9, 0.65], [-0.3, 0.3, 0.8], [-0.1, 1.2, 0.8], [0.6, 1.9, 0.7], [2.1, 2.0, 0.5]]), 10, '#a9c9ff', { r: 0.08, speed: 0.12, zb: 2 }),
            flow(curve([[2.5, 0.9, 0.5], [1.2, 0.8, 0.65], [0.97, -0.05, 0.65], [0.85, -1.2, 0.65], [0.5, -0.3, 0.65], [0.3, 0.9, 0.65], [0.1, 1.8, 0.5], [0.3, 2.6, 0.4], [1.0, 2.85, 0.2]]), 10, '#ffc2c2', { r: 0.08, speed: 0.12, zb: 2 }),
          ],
          pin: [-0.6, -1.0, 0.65],
        },
      },
    });
  }

  // ---- the lungs: windpipe, bronchi, both lungs, the alveoli at the end, the diaphragm
  {
    const tree = (side) => {
      const s = side;
      const top = { zb: 1.5 }; // drawn over the lungs, as in an atlas
      const out = [rod([0, 1.45, 0.2], [s * 1.0, 0.6, 0.45], 0.15, '#f3e6d6', top)];
      [[1.45, 1.15], [1.85, 0.0], [1.75, -0.9]].forEach(([x, y]) => out.push(rod([s * 1.0, 0.6, 0.45], [s * x, y, 0.45], 0.07, '#f3e6d6', top)));
      return out;
    };
    VL.models.add('lungs', {
      title: 'מערכת הנשימה',
      words: ['ריאות', 'ריאה', 'נשימה', 'קנה הנשימה', 'סרעפת', 'נאדיות', 'lungs', 'breathing', 'respiration', 'alveoli', 'חמצן'],
      camera: { yaw: 0, pitch: 0.12, dist: 11.5 },
      turn: false,
      parts: {
        trachea: {
          name: 'קנה הנשימה',
          objects: [rod([0, 3.0, 0], [0, 1.35, 0], 0.22, '#efe2d0'), ...[2.7, 2.35, 2.0, 1.65].map((y) => tube(ring([0, y, 0], 0.24, 0, 0, 18), '#d9c3a5', 0, { w: 0.04 }))],
          pin: [0, 2.3, 0.2],
        },
        bronchi: { name: 'סימפונות', objects: [...tree(-1), ...tree(1)], pin: [1.0, 0.6, 0.2] },
        left_lung: { name: 'ריאה שמאלית', objects: [slab([0, 0, -0.1], curve([[1.05, 2.0], [1.85, 1.2], [2.4, -0.2], [2.6, -1.6], [1.8, -1.45], [1.15, -1.25], [1.2, -0.6], [0.65, 0.0], [0.55, 1.3]], 8, true), 0.9, '#f08fa0', soft()), tube(curve([[0.75, 0.75, 0.38], [1.5, 0.1, 0.38], [2.42, -0.9, 0.38]]), '#c9647a', 0, { w: 0.025, zb: 1 })], pin: [2.1, 0.4, 0.35] },
        right_lung: { name: 'ריאה ימנית', objects: [slab([0, 0, -0.1], curve([[-1.05, 2.0], [-1.9, 1.2], [-2.45, -0.2], [-2.7, -1.6], [-1.8, -1.4], [-0.75, -1.15], [-0.6, 0.0], [-0.55, 1.3]], 8, true), 0.9, '#f08fa0', soft()), tube(curve([[-0.65, 0.5, 0.38], [-1.5, 0.55, 0.38], [-2.2, 0.5, 0.38]]), '#c9647a', 0, { w: 0.025, zb: 1 }), tube(curve([[-1.4, 0.5, 0.38], [-2.0, -0.4, 0.38], [-2.55, -1.0, 0.38]]), '#c9647a', 0, { w: 0.025, zb: 1 })], pin: [-2.2, 0.4, 0.35] },
        alveoli: {
          name: 'נאדיות',
          objects: scatter(14, 0, 0.32, 7).map((p) => ball([p[0] - 1.85, p[1] - 0.95, p[2] * 0.4 + 0.5], 0.12, '#ffd0d8', { mat: 'glossy', zb: 1.6 })),
          pin: [-1.9, -1.05, 0.5],
        },
        diaphragm: { name: 'סרעפת', objects: [slab([0, 0, -0.1], curve([[-2.9, -2.2], [-1.7, -1.6], [-0.6, -1.65], [0, -1.8], [0.6, -1.7], [1.7, -1.65], [2.8, -2.2], [1.6, -1.95], [0, -2.1], [-1.6, -1.95]], 6, true), 1.3, '#c0614f', soft({ zb: -1 }))], pin: [0, -1.95, 0.55] },
        air: { name: 'אוויר נכנס', objects: [flow([[0, 3.6, 0.3], [0, 1.5, 0.35], [-1.0, 0.6, 0.65], [-1.75, -0.9, 0.7]], 8, '#4cc9f0', { r: 0.08, speed: 0.15, zb: 2 })], pin: [0, 3.3, 0.3] },
      },
    });
  }

  // ---- the eye: cornea, iris, pupil, lens, the jelly inside, retina, optic nerve, a light ray
  VL.models.add('eye', {
    title: 'העין',
    words: ['עין', 'עיניים', 'ראייה', 'רשתית', 'אישון', 'קרנית', 'eye', 'vision', 'retina', 'pupil'],
    camera: { yaw: -0.85, pitch: 0.2, dist: 10.5 },
    ground: false,
    parts: {
      sclera: { name: 'לובן העין', objects: [ball([0, 0, 0], 2.0, '#f4f1ea', { opacity: 0.35, zb: -2 })], pin: [0.8, 1.8, 0.4] },
      vitreous: { name: 'זגוגית', objects: [ball([-0.15, 0, 0], 1.75, '#bde0fe', { mat: 'glass', opacity: 0.35, zb: -1.5 })], pin: [-0.4, -0.3, 0.6] },
      retina: { name: 'רשתית', objects: [tube(ring([-0.15, 0, 0], 1.85, Math.PI / 2, Math.PI / 2, 40, 2.1, 4.2).map((p) => [p[0], p[1], p[2]]), '#e76f51', 0, { w: 0.07 })], pin: [-1.95, 0.3, 0] },
      cornea: { name: 'קרנית', objects: [egg([1.95, 0, 0], [0.32, 0.9, 0.9], '#a8dadc', { mat: 'glass', opacity: 0.55 })], pin: [2.25, 0.5, 0] },
      iris: { name: 'קשתית', objects: [cyl([1.62, 0, 0], 0.85, 0.05, '#2a9d8f', { axis: 'x', sides: 32 })], pin: [1.65, 0.7, 0.2] },
      pupil: { name: 'אישון', objects: [cyl([1.66, 0, 0], 0.3, 0.06, '#111', { axis: 'x', sides: 24, zb: 0.5 })], pin: [1.7, 0, 0] },
      lens: { name: 'עדשה', objects: [egg([1.25, 0, 0], [0.32, 0.7, 0.7], '#ffffff', { mat: 'glass', opacity: 0.7 })], pin: [1.25, -0.6, 0.3] },
      optic_nerve: { name: 'עצב הראייה', objects: [tube([[-1.85, -0.2, 0.1], [-2.6, -0.4, 0.2], [-3.4, -0.5, 0.3]], '#f6bd60', 0, { w: 0.24 })], pin: [-2.8, -0.45, 0.25] },
      light: {
        name: 'קרן אור',
        objects: [
          flow([[4.2, 0.7, 0], [2.0, 0.5, 0], [1.25, 0.25, 0], [-1.8, -0.35, 0]], 6, '#ffd60a', { r: 0.07, speed: 0.2, mat: 'glow' }),
          flow([[4.2, -0.7, 0], [2.0, -0.5, 0], [1.25, -0.25, 0], [-1.8, 0.35, 0]], 6, '#ffd60a', { r: 0.07, speed: 0.2, mat: 'glow' }),
        ],
        pin: [3.4, 0.62, 0],
      },
    },
  });

  // ---- the brain from its side, facing right: the four lobes, their folds, the cerebellum and the brain stem
  {
    const lobe = (pts, color) => slab([0, 0, 0], curve(pts, 6, true), 1.9, color, soft());
    const fold = (pts, color) => tube(curve(pts.map(([x, y]) => [x, y, 0.97]), 6), color, 0, { w: 0.035, zb: 1 });
    VL.models.add('brain', {
      title: 'המוח',
      words: ['מוח', 'המוח', 'קליפת המוח', 'אונה', 'מוח קטן', 'brain', 'cortex', 'cerebellum', 'חשיבה', 'זיכרון'],
      camera: { yaw: -0.35, pitch: 0.2, dist: 11 },
      turn: false,
      ground: false,
      parts: {
        frontal: { name: 'אונה מצחית', objects: [lobe([[0.35, 1.75], [1.3, 1.6], [2.05, 0.95], [2.3, 0.15], [1.9, -0.25], [1.0, -0.2], [0.35, 0.1], [0.15, 0.9]], '#f4a6b7')], pin: [1.9, 1.0, 0.95] },
        parietal: { name: 'אונה קודקודית', objects: [lobe([[0.28, 1.78], [-0.6, 1.82], [-1.45, 1.4], [-1.25, 0.7], [-0.6, 0.2], [0.28, 0.12], [0.1, 0.9]], '#f7c59f')], pin: [-0.6, 1.7, 0.95] },
        occipital: { name: 'אונה עורפית', objects: [lobe([[-1.5, 1.35], [-2.1, 0.75], [-2.3, 0], [-1.95, -0.5], [-1.3, -0.4], [-1.2, 0.2], [-1.3, 0.68]], '#a8dadc')], pin: [-2.1, 0.4, 0.95] },
        temporal: { name: 'אונה רקתית', objects: [lobe([[1.85, -0.32], [1.5, -0.8], [0.6, -1.0], [-0.5, -0.85], [-1.25, -0.45], [-1.15, 0.13], [-0.6, 0.12], [0.3, 0.02], [1.0, -0.27]], '#cdb4db')], pin: [0.6, -0.85, 0.95] },
        cerebellum: { name: 'מוח קטן', objects: [egg([-1.45, -1.05, 0], [0.8, 0.5, 0.85], '#b5838d', soft({ zb: -0.2 })), ...[-0.25, 0, 0.25].map((d) => tube(curve([[-1.95, -1.0 + d * 0.8, 0.6], [-1.5, -1.08 + d, 0.86], [-1.0, -1.0 + d * 0.8, 0.6]]), '#8d5f69', 0, { w: 0.025 }))], pin: [-2.0, -1.2, 0.5] },
        brain_stem: { name: 'גזע המוח', objects: [rod([-0.3, -0.7, 0], [-0.65, -2.4, 0], 0.34, '#e5989b', { r2: 0.24, mat: 'soft', zb: -0.5 })], pin: [-0.55, -1.9, 0.3] },
        folds: {
          name: 'קפלי קליפת המוח',
          objects: [
            fold([[0.75, 1.45], [0.6, 1.0], [0.9, 0.6], [0.7, 0.2]], '#cf7189'), fold([[1.15, 1.35], [1.6, 1.05], [1.35, 0.7], [1.9, 0.5]], '#cf7189'), fold([[1.2, 0.35], [1.55, 0.1], [2.0, 0.1]], '#cf7189'),
            fold([[-0.3, 1.55], [-0.15, 1.1], [-0.4, 0.7], [-0.2, 0.4]], '#cc8a55'), fold([[-0.75, 1.5], [-1.1, 1.25], [-0.8, 0.95], [-1.0, 0.7]], '#cc8a55'),
            fold([[-1.55, 0.95], [-1.85, 0.6], [-1.55, 0.3], [-1.95, 0.0], [-1.6, -0.2]], '#5fa3a8'),
            fold([[1.35, -0.45], [0.6, -0.3], [-0.1, -0.35], [-0.8, -0.1]], '#9672ab'), fold([[1.1, -0.72], [0.3, -0.65], [-0.5, -0.55]], '#9672ab'),
          ],
          pin: [0.75, 0.8, 0.97],
        },
      },
    });
  }

  // ---- the digestive system: oesophagus, stomach, liver, small and large intestine, one unbroken way for the food
  {
    // the small intestine: out of the stomach, round, then to and fro and into the start of the large intestine
    const small = [[-0.25, 0.42, 0.1], [-0.75, 0.3, 0.1], [-0.8, -0.2, 0.15], [-0.3, -0.45, 0.25]];
    for (let k = 0; k < 5; k++) { const s = k % 2 ? -1 : 1, y = -0.5 - k * 0.36; small.push([0, y + 0.03, 0.3], [s * 0.62, y, 0.3], [s * 0.62, y - 0.3, 0.3]); }
    small.push([-0.3, -2.3, 0.25], [-1.2, -2.05, 0.1]);
    const coil = curve(small, 6);
    VL.models.add('digestive', {
      title: 'מערכת העיכול',
      words: ['עיכול', 'מערכת העיכול', 'קיבה', 'מעיים', 'כבד', 'ושט', 'digestion', 'stomach', 'intestine', 'liver', 'מזון'],
      camera: { yaw: -0.15, pitch: 0.1, dist: 12 },
      turn: false,
      ground: false,
      parts: {
        esophagus: { name: 'ושט', objects: [tube(curve([[0, 3.4, 0], [0.05, 2.4, 0], [0.35, 1.5, 0]]), '#f4978e', 0, { w: 0.15 })], pin: [0.03, 2.8, 0.1] },
        stomach: { name: 'קיבה', objects: [slab([0, 0, 0.05], curve([[0.2, 1.6], [0.5, 1.6], [0.8, 2.0], [1.3, 1.95], [1.6, 1.35], [1.4, 0.65], [0.75, 0.2], [0.0, 0.22], [-0.35, 0.35], [-0.3, 0.58], [0.2, 0.62], [0.5, 0.95], [0.4, 1.3]], 6, true), 0.6, '#f08080', soft()), ...[[[0.95, 1.7], [1.2, 1.2], [1.0, 0.7], [0.4, 0.42]], [[1.25, 1.6], [1.38, 1.15], [1.15, 0.65]]].map((p) => tube(curve(p.map(([x, y]) => [x, y, 0.36])), '#c95b5f', 0, { w: 0.025, zb: 1 }))], pin: [1.4, 1.0, 0.35] },
        liver: { name: 'כבד', objects: [slab([0, 0, 0.15], curve([[-2.05, 1.8], [-1.2, 2.1], [-0.3, 1.9], [0.25, 1.65], [-0.2, 1.35], [-0.8, 1.0], [-1.6, 0.6], [-2.1, 0.75], [-2.25, 1.3]], 6, true), 0.7, '#8d3b3b', soft())], pin: [-1.5, 1.4, 0.5] },
        small_intestine: { name: 'מעי דק', objects: [tube(coil, '#f7b9a4', 0, { w: 0.14 })], pin: [0.4, -1.2, 0.45] },
        large_intestine: {
          name: 'מעי גס',
          objects: [tube(curve([[-1.35, -2.5, 0], [-1.45, -1.6, 0], [-1.45, -0.6, 0], [-1.3, 0.0, 0], [-0.6, -0.05, 0], [0.5, -0.1, 0], [1.3, 0.05, 0], [1.5, -0.6, 0], [1.45, -1.7, 0], [1.05, -2.45, 0], [0.4, -2.55, 0], [0.05, -2.9, 0], [0, -3.4, 0]]), '#c97f63', 0, { w: 0.23 })],
          pin: [1.5, -1.0, 0.2],
        },
        food: { name: 'מזון בדרכו', objects: [flow([...curve([[0, 3.4, 0.2], [0.05, 2.4, 0.2], [0.4, 1.5, 0.4], [1.0, 1.1, 0.5], [0.7, 0.45, 0.5], [0, 0.4, 0.4]]), ...coil.map(([x, y, z]) => [x, y, z + 0.2])], 9, '#ffd166', { r: 0.09, speed: 0.06, zb: 1 })], pin: [1.0, 1.1, 0.5] },
      },
    });
  }

})();
