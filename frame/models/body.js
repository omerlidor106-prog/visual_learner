// Ready-made 3D models, the human body: the heart, the lungs, the eye, the brain, a nerve cell
// and the digestive system. Each part has a Hebrew name and the shapes it is made of (see
// frame/model-kit.js). Organs are made of soft egg shapes (`mat: 'soft'`) so they look rounded
// and alive rather than built from blocks.
(function () {
  const { ball, cyl, egg, rod, tube, flow, ring, scatter } = VL.models.make;
  const soft = (more) => ({ mat: 'soft', ...more });

  // ---- the heart: four chambers, the big vessels, the valves and the blood's way through it
  {
    const red = '#d62839', blue = '#3a6ea5';
    VL.models.add('heart', {
      title: 'הלב',
      camera: { yaw: -0.25, pitch: 0.15, dist: 11 },
      turn: false,
      ground: false,
      parts: {
        right_atrium: { name: 'עלייה ימנית', objects: [egg([-1.05, 0.95, 0.2], [0.85, 0.75, 0.75], '#6c8ebf', soft())], pin: [-1.3, 1.1, 0.6] },
        left_atrium: { name: 'עלייה שמאלית', objects: [egg([1.0, 1.05, -0.25], [0.8, 0.7, 0.7], '#e5737f', soft())], pin: [1.35, 1.2, -0.1] },
        right_ventricle: { name: 'חדר ימני', objects: [egg([-0.6, -0.55, 0.45], [1.05, 1.3, 0.9], '#4f78b0', soft({ tilt: [0, 0, 0.35] }))], pin: [-0.9, -0.5, 1.1] },
        left_ventricle: { name: 'חדר שמאלי', objects: [egg([0.55, -0.75, -0.1], [1.15, 1.55, 1.0], '#c8323f', soft({ tilt: [0, 0, -0.3] }))], pin: [0.95, -0.9, 0.6] },
        septum: { name: 'מחיצה', objects: [egg([0.0, -0.4, 0.25], [0.12, 1.4, 0.8], '#f1c6c9', soft({ tilt: [0, 0, -0.1], zb: 0.5 }))], pin: [0.02, -0.6, 0.9] },
        aorta: {
          name: 'אבי העורקים',
          objects: [tube([[0.3, 0.4, 0], [0.35, 1.8, 0], [0.0, 2.6, 0.1], [-0.7, 2.6, 0.1], [-1.0, 2.0, 0.0], [-1.0, 1.3, -0.3]], red, 0, { w: 0.32 })],
          pin: [0.0, 2.6, 0.1],
        },
        pulmonary_artery: {
          name: 'עורק הריאה',
          objects: [tube([[-0.25, 0.4, 0.5], [-0.15, 1.6, 0.55], [0.6, 2.0, 0.5], [1.6, 2.0, 0.4]], blue, 0, { w: 0.26 })],
          pin: [0.9, 2.05, 0.5],
        },
        vena_cava: {
          name: 'וריד נבוב',
          objects: [rod([-1.25, 3.0, 0.1], [-1.25, 1.4, 0.15], 0.24, blue), rod([-1.3, -1.6, 0.05], [-1.2, 0.2, 0.1], 0.24, blue)],
          pin: [-1.25, 2.4, 0.15],
        },
        pulmonary_veins: { name: 'ורידי הריאה', objects: [rod([2.3, 1.4, -0.4], [1.5, 1.1, -0.3], 0.14, red), rod([2.3, 0.7, -0.4], [1.5, 0.9, -0.3], 0.14, red)], pin: [2.1, 1.05, -0.4] },
        valves: {
          name: 'מסתמים',
          objects: [
            tube(ring([-0.75, 0.25, 0.4], 0.35, 1.3, 0, 22), '#ffd166', 0, { w: 0.06, zb: 1 }),
            tube(ring([0.75, 0.25, -0.1], 0.35, 1.3, 0, 22), '#ffd166', 0, { w: 0.06, zb: 1 }),
          ],
          pin: [0.75, 0.25, 0.2],
        },
        blood_flow: {
          name: 'זרימת הדם',
          objects: [
            flow([[-1.25, 2.8, 0.2], [-1.1, 1.0, 0.4], [-0.7, -0.4, 0.7], [-0.2, 0.6, 0.7], [-0.1, 1.7, 0.6], [1.5, 2.0, 0.5]], 10, '#8fb7ff', { r: 0.09, speed: 0.12 }),
            flow([[2.2, 1.0, -0.3], [1.0, 1.0, 0], [0.6, -0.8, 0.4], [0.35, 1.0, 0.3], [0.2, 2.5, 0.2], [-0.9, 2.2, 0.2]], 10, '#ff8a8a', { r: 0.09, speed: 0.12 }),
          ],
          pin: [-0.7, -0.4, 0.7],
        },
      },
    });
  }

  // ---- the lungs: windpipe, bronchi, both lungs, the alveoli at the end, the diaphragm
  {
    const tree = (side) => {
      const s = side;
      const out = [rod([0, 1.35, 0], [s * 1.0, 0.6, 0], 0.17, '#e9d8c4')];
      [[1.6, 1.2], [1.9, 0.1], [1.5, -0.9]].forEach(([x, y]) => out.push(rod([s * 1.0, 0.6, 0], [s * x, y, 0.25], 0.08, '#e9d8c4')));
      return out;
    };
    VL.models.add('lungs', {
      title: 'מערכת הנשימה',
      camera: { yaw: 0, pitch: 0.12, dist: 11.5 },
      turn: false,
      parts: {
        trachea: {
          name: 'קנה הנשימה',
          objects: [rod([0, 3.0, 0], [0, 1.35, 0], 0.22, '#efe2d0'), ...[2.7, 2.35, 2.0, 1.65].map((y) => tube(ring([0, y, 0], 0.24, 0, 0, 18), '#d9c3a5', 0, { w: 0.04 }))],
          pin: [0, 2.3, 0.2],
        },
        bronchi: { name: 'סימפונות', objects: [...tree(-1), ...tree(1)], pin: [1.0, 0.6, 0.2] },
        left_lung: { name: 'ריאה שמאלית', objects: [egg([1.55, 0.1, -0.05], [1.05, 1.85, 0.9], '#f08fa0', soft({ opacity: 0.55, zb: -1 }))], pin: [2.2, 0.6, 0.3] },
        right_lung: { name: 'ריאה ימנית', objects: [egg([-1.6, 0.15, -0.05], [1.15, 1.9, 0.95], '#f08fa0', soft({ opacity: 0.55, zb: -1 }))], pin: [-2.3, 0.6, 0.3] },
        alveoli: {
          name: 'נאדיות',
          objects: scatter(14, 0, 0.32, 7).map((p) => ball([p[0] - 1.9, p[1] - 1.05, p[2] + 0.45], 0.13, '#ff9fb2', { mat: 'glossy' })),
          pin: [-1.9, -1.05, 0.5],
        },
        diaphragm: { name: 'סרעפת', objects: [egg([0, -2.05, 0], [2.8, 0.35, 1.2], '#c0614f', soft())], pin: [0.4, -1.85, 0.9] },
        air: { name: 'אוויר נכנס', objects: [flow([[0, 3.6, 0.3], [0, 1.5, 0.3], [-1.0, 0.6, 0.35], [-1.9, -1.0, 0.45]], 8, '#90e0ef', { r: 0.08, speed: 0.15 })], pin: [0, 3.3, 0.3] },
      },
    });
  }

  // ---- the eye: cornea, iris, pupil, lens, the jelly inside, retina, optic nerve, a light ray
  VL.models.add('eye', {
    title: 'העין',
    camera: { yaw: -0.85, pitch: 0.2, dist: 10.5 },
    ground: false,
    parts: {
      sclera: { name: 'לובן העין', objects: [ball([0, 0, 0], 2.0, '#f4f1ea', { opacity: 0.35, zb: -2 })], pin: [-0.6, 1.9, -0.2] },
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

  // ---- the brain: the lobes of the cortex, the cerebellum and the brain stem
  VL.models.add('brain', {
    title: 'המוח',
    camera: { yaw: -0.5, pitch: 0.25, dist: 11 },
    ground: false,
    parts: {
      frontal: { name: 'אונה מצחית', objects: [egg([1.25, 0.55, 0], [1.25, 1.15, 1.45], '#f4a6b7', soft())], pin: [1.9, 1.0, 0.7] },
      parietal: { name: 'אונה קודקודית', objects: [egg([-0.3, 1.05, 0], [1.2, 0.95, 1.4], '#f7c59f', soft())], pin: [-0.3, 1.8, 0.6] },
      occipital: { name: 'אונה עורפית', objects: [egg([-1.65, 0.35, 0], [0.9, 0.95, 1.2], '#a8dadc', soft())], pin: [-2.3, 0.6, 0.5] },
      temporal: { name: 'אונה רקתית', objects: [egg([0.2, -0.45, 0.55], [1.35, 0.6, 0.85], '#cdb4db', soft({ zb: 0.6 }))], pin: [0.4, -0.65, 1.3] },
      cerebellum: { name: 'מוח קטן', objects: [egg([-1.45, -1.0, 0], [0.85, 0.55, 1.0], '#b5838d', soft())], pin: [-1.9, -1.25, 0.6] },
      brain_stem: { name: 'גזע המוח', objects: [rod([-0.55, -0.5, 0], [-0.75, -2.3, 0], 0.32, '#e5989b', { r2: 0.24, mat: 'soft' })], pin: [-0.7, -1.8, 0.3] },
      folds: {
        name: 'קפלי קליפת המוח',
        objects: [0, 1, 2, 3, 4].map((i) => tube(ring([0, 0.55, 0], 1.6 + (i % 2) * 0.05, Math.PI / 2, 0, 30, 0.4 + i * 0.45, 0.9 + i * 0.45).map((p, j) => [p[0], p[1] + 0.05 * Math.sin(j * 2.2), 1.38 - 0.05 * i]), '#d17a8a', 0, { w: 0.035, zb: 1 })),
        pin: [0.4, 2.0, 1.2],
      },
    },
  });

  // ---- a nerve cell: body, nucleus, dendrites, axon with its myelin, the endings, a signal
  {
    const dendrites = [0.3, 1.4, 2.4, 3.4, 4.4, 5.4].map((a, i) => {
      const d = [Math.cos(a), Math.sin(a), 0.25 * Math.sin(i)];
      return tube([[-2.6 + d[0] * 0.5, d[1] * 0.5, d[2]], [-2.6 + d[0] * 1.2, d[1] * 1.2 + 0.1, d[2] * 2], [-2.6 + d[0] * 1.8 + 0.2 * Math.sin(i), d[1] * 1.8, d[2] * 3]], '#c77dff', 0, { w: 0.07 });
    });
    const myelin = [0, 1, 2, 3, 4].map((i) => cyl([-1.25 + i * 0.95, 0, 0], 0.24, 0.7, '#ffe8a3', { axis: 'x', sides: 18, mat: 'glossy' }));
    const ends = [-0.5, 0, 0.5].map((dy) => tube([[3.6, 0, 0], [4.1, dy * 0.8, dy * 0.4], [4.4, dy * 1.4, dy * 0.6]], '#c77dff', 0, { w: 0.06 }));
    VL.models.add('neuron', {
      title: 'תא עצב',
      camera: { yaw: -0.25, pitch: 0.3, dist: 11 },
      ground: false,
      parts: {
        cell_body: { name: 'גוף התא', objects: [egg([-2.6, 0, 0], [0.75, 0.65, 0.6], '#9d4edd', soft())], pin: [-2.6, 0.6, 0.3] },
        nucleus: { name: 'גרעין', objects: [ball([-2.6, 0.05, 0.25], 0.26, '#3c096c', { zb: 1 })] },
        dendrites: { name: 'דנדריטים', objects: dendrites, pin: [-3.9, 1.1, 0.1] },
        axon: { name: 'אקסון', objects: [rod([-1.9, 0, 0], [3.6, 0, 0], 0.1, '#c77dff')], pin: [1.6, -0.05, 0] },
        myelin: { name: 'מעטפת מיאלין', objects: myelin, pin: [0.65, 0.25, 0.1] },
        terminals: { name: 'סיומות העצב', objects: [...ends, ...[-0.5, 0, 0.5].map((dy) => ball([4.45, dy * 1.4, dy * 0.6], 0.13, '#e0aaff'))], pin: [4.45, 0.7, 0.3] },
        signal: { name: 'אות חשמלי', objects: [flow([[-2.0, 0, 0.12], [3.6, 0, 0.12], [4.4, 0, 0]], 5, '#ffd60a', { r: 0.09, speed: 0.3, mat: 'glow' })], pin: [2.5, 0.15, 0.12] },
      },
    });
  }

  // ---- the digestive system: mouth/oesophagus, stomach, liver, small and large intestine
  {
    const coil = [];
    for (let i = 0; i <= 70; i++) {
      const t = i / 70, a = t * Math.PI * 9;
      coil.push([0.75 * Math.cos(a) * (1 - 0.15 * t) - 0.1, -0.6 - t * 1.4, 0.55 * Math.sin(a) + 0.2]);
    }
    VL.models.add('digestive', {
      title: 'מערכת העיכול',
      camera: { yaw: -0.2, pitch: 0.15, dist: 12 },
      turn: false,
      parts: {
        esophagus: { name: 'ושט', objects: [tube([[-0.2, 3.4, 0], [-0.1, 2.2, 0], [0.2, 1.35, 0.1]], '#f4978e', 0, { w: 0.16 })], pin: [-0.15, 2.6, 0.1] },
        stomach: { name: 'קיבה', objects: [egg([0.75, 0.95, 0.1], [0.9, 0.55, 0.5], '#f08080', soft({ tilt: [0, 0, -0.45] }))], pin: [1.3, 0.8, 0.5] },
        liver: { name: 'כבד', objects: [egg([-0.85, 1.25, 0.15], [1.15, 0.45, 0.6], '#8d3b3b', soft({ tilt: [0, 0, 0.2] }))], pin: [-1.4, 1.35, 0.6] },
        small_intestine: { name: 'מעי דק', objects: [tube(coil, '#f7b9a4', 0, { w: 0.13 })], pin: [0.4, -1.2, 0.7] },
        large_intestine: {
          name: 'מעי גס',
          objects: [tube([[-1.2, -2.3, 0.1], [-1.35, -0.1, 0.1], [-1.0, 0.25, 0.1], [1.25, 0.15, 0.1], [1.5, -0.2, 0.1], [1.45, -2.2, 0.1], [0.6, -2.6, 0.1], [0, -3.0, 0.05]], '#d0836a', 0, { w: 0.22 })],
          pin: [1.5, -1.0, 0.3],
        },
        food: { name: 'מזון בדרכו', objects: [flow([[-0.2, 3.4, 0.05], [0.2, 1.4, 0.15], [0.9, 0.9, 0.3], ...coil.filter((_, i) => i % 7 === 0)], 6, '#ffd166', { r: 0.1, speed: 0.08 })], pin: [0.2, 1.5, 0.2] },
      },
    });
  }

})();
