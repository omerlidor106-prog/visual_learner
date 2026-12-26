// Ready-made 3D models, family "תחבורה" (transport): car, airplane, steam train, cargo ship, bicycle.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('transport', 'תחבורה');
  const { ball, box, cyl, egg, rod, tube, flow, ring, arrow, slab, turned } = VL.models.make;
  const PI = Math.PI;
  // a wheel standing up, turning about z: tyre, rim and hub
  const wheel = (c, r, w, tyre = '#2b2d42', rim = '#ced4da') => [
    cyl(c, r, w, tyre, { axis: 'z', sides: 28, mat: 'matte' }),
    cyl([c[0], c[1], c[2] + (c[2] >= 0 ? 1 : -1) * w * 0.52], r * 0.55, 0.04, rim, { axis: 'z', sides: 20, mat: 'metal' }),
  ];

  // ---- a car: body, cabin and windows, wheels, engine under the bonnet, lights, exhaust
  VL.models.add('car', {
    title: 'מכונית',
    words: ['מכונית', 'רכב', 'מכוניות', 'אוטו', 'נהיגה', 'car', 'vehicle', 'automobile', 'כביש', 'מנוע הרכב'],
    camera: { yaw: -0.65, pitch: 0.25, dist: 11 },
    parts: {
      body: { name: 'מרכב', objects: [slab([0, 0, 0], [[-2.15, -0.6], [-2.2, -0.1], [-2.05, 0.22], [1.0, 0.22], [1.75, 0.1], [2.15, -0.12], [2.2, -0.6]], 1.75, '#e63946', { mat: 'glossy' }), box([0, -0.62, 0], [4.45, 0.08, 1.8], '#343a40', { mat: 'matte' })], pin: [-1.7, -0.1, 0.9] },
      cabin: { name: 'תא נוסעים', objects: [
        slab([0, 0, 0], [[-1.75, 0.2], [-1.25, 0.88], [0.25, 0.88], [0.98, 0.2]], 1.5, '#e63946', { mat: 'glossy', zb: 0.3 }),
        ...[1, -1].flatMap((s) => [[[-1.5, 0.27], [-1.17, 0.78], [-0.5, 0.78], [-0.5, 0.27]], [[-0.4, 0.27], [-0.4, 0.78], [0.2, 0.78], [0.76, 0.27]]].map((p) => slab([0, 0, s * 0.76], p, 0.03, '#a8dadc', { mat: 'glossy', zb: s * 0.4 }))),
        box([0.64, 0.56, 0], [0.85, 0.03, 1.3], '#a8dadc', { mat: 'glossy', tilt: [0, 0, -0.75], zb: 0.4 }),
      ], pin: [-0.9, 0.55, 0.78] },
      wheels: { name: 'גלגלים', objects: [[1.35, 0.92], [1.35, -0.92], [-1.35, 0.92], [-1.35, -0.92]].flatMap(([x, z]) => wheel([x, -0.65, z], 0.45, 0.3)), pin: [1.35, -0.65, 1.1] },
      engine: { name: 'מנוע', objects: [box([1.27, 0.68, 0], [1.0, 0.04, 1.5], '#d62839', { mat: 'glossy', tilt: [0, 0, 1.05], zb: 0.55 }), box([1.5, 0.12, 0], [0.7, 0.25, 0.9], '#6c757d', { mat: 'metal', zb: 0.6 }), ...[-0.3, 0, 0.3].map((z) => cyl([1.5, 0.3, z], 0.1, 0.12, '#adb5bd', { mat: 'metal', zb: 0.8 }))], pin: [1.5, 0.2, 0.45] },
      headlights: { name: 'פנסים', objects: [ball([2.1, -0.05, 0.62], 0.13, '#fff3b0', { mat: 'glow' }), ball([2.1, -0.05, -0.62], 0.13, '#fff3b0', { mat: 'glow' }), box([-2.1, -0.05, 0.62], [0.05, 0.14, 0.3], '#d00000', { mat: 'glow' }), box([-2.1, -0.05, -0.62], [0.05, 0.14, 0.3], '#d00000', { mat: 'glow' })], pin: [2.1, -0.05, 0.62] },
      exhaust: { name: 'פליטה', objects: [rod([-2.0, -0.55, -0.5], [-2.3, -0.55, -0.5], 0.06, '#495057', { mat: 'metal' }), flow([[-2.3, -0.55, -0.5], [-2.8, -0.4, -0.55], [-3.3, -0.1, -0.6]], 5, '#adb5bd', { r: 0.1, speed: 0.12, opacity: 0.6 })], pin: [-2.6, -0.45, -0.5] },
      road: { name: 'כביש', objects: [box([0, -1.12, 0], [6.5, 0.04, 3.0], '#495057', { mat: 'matte' }), ...[-2.4, -0.8, 0.8, 2.4].map((x) => box([x, -1.09, -1.2], [0.8, 0.02, 0.08], '#f8f9fa', { mat: 'matte' }))], pin: [2.8, -1.1, -1.2] },
    },
  });

  // ---- an airplane: body, wings, tail, engines, cockpit, and the four forces of flight
  VL.models.add('airplane', {
    title: 'מטוס',
    words: ['מטוס', 'מטוסים', 'טיסה', 'תעופה', 'כנף', 'כנפיים', 'עילוי', 'airplane', 'plane', 'aircraft', 'flight', 'lift', 'האחים רייט'],
    camera: { yaw: -0.55, pitch: 0.35, dist: 12 },
    ground: false,
    parts: {
      fuselage: { name: 'גוף המטוס', objects: [turned([0, 0, 0], [[0.03, -3.7], [0.14, -3.45], [0.28, -2.8], [0.42, -1.7], [0.42, 1.9], [0.38, 2.3], [0.28, 2.65], [0.15, 2.88], [0.02, 2.98]], '#f1f3f5', { axis: 'x', mat: 'glossy' }), ...[1, -1].flatMap((s) => [-1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6].map((x) => ball([x, 0.15, s * 0.4], 0.055, '#1d3557', { mat: 'glossy', zb: s * 0.2 })))], pin: [-1.4, 0.4, 0.2] },
      wings: { name: 'כנפיים', objects: [1, -1].map((s) => slab([0, -0.15, 0], [[1.0, 0.3], [-0.55, 3.4], [-1.0, 3.4], [-0.6, 0.3]].map(([x, z]) => [x, z * s]), 0.09, '#adb5bd', { axis: 'y', mat: 'glossy' })), pin: [-0.4, -0.1, 2.4] },
      tail: { name: 'זנב (מייצבים)', objects: [slab([0, 0, 0], [[-2.5, 0.28], [-3.35, 1.45], [-3.8, 1.45], [-3.5, 0.12]], 0.08, '#1d3557', { mat: 'glossy' }), ...[1, -1].map((s) => slab([0, 0.08, 0], [[-2.85, 0.15], [-3.5, 1.2], [-3.8, 1.2], [-3.55, 0.08]].map(([x, z]) => [x, z * s]), 0.06, '#dee2e6', { axis: 'y', mat: 'glossy' }))], pin: [-3.5, 1.2, 0] },
      engines: { name: 'מנועי סילון', objects: [cyl([0.55, -0.45, 1.5], 0.25, 0.9, '#adb5bd', { axis: 'x', mat: 'metal', sides: 22 }), cyl([0.55, -0.45, -1.5], 0.25, 0.9, '#adb5bd', { axis: 'x', mat: 'metal', sides: 22 }), cyl([1.0, -0.45, 1.5], 0.2, 0.02, '#343a40', { axis: 'x', sides: 22 }), cyl([1.0, -0.45, -1.5], 0.2, 0.02, '#343a40', { axis: 'x', sides: 22 })], pin: [0.55, -0.7, 1.5] },
      cockpit: { name: 'תא הטייס', objects: [egg([2.45, 0.2, 0], [0.4, 0.15, 0.3], '#457b9d', { mat: 'glass', opacity: 0.85 })], pin: [2.5, 0.35, 0] },
      lift: { name: 'עילוי', objects: [arrow([0.1, 0.3, 1.9], [0.1, 2.0, 1.9], '#2a9d8f', { w: 0.08 }), arrow([0.1, 0.3, -1.9], [0.1, 2.0, -1.9], '#2a9d8f', { w: 0.08 })], pin: [0.1, 1.8, 1.9] },
      weight: { name: 'משקל', objects: [arrow([0, -0.5, 0], [0, -2.2, 0], '#e63946', { w: 0.08 })], pin: [0, -2.0, 0] },
      thrust: { name: 'דחף', objects: [arrow([3.1, 0, 0], [4.3, 0, 0], '#f4a261', { w: 0.08 })], pin: [4.1, 0, 0] },
      drag: { name: 'גרר', objects: [arrow([-3.6, 0.1, 0], [-4.6, 0.1, 0], '#6c757d', { w: 0.08 })], pin: [-4.4, 0.1, 0] },
    },
  });

  // ---- a steam train: boiler, firebox and cab, chimney and smoke, wheels and rods, carriages, rails
  {
    const wheels = [];
    for (const z of [0.55, -0.55]) for (const x of [-0.2, 0.6, 1.4]) wheels.push(...wheel([x, -0.55, z], 0.38, 0.12, '#343a40', '#c1121f'));
    const cars = [];
    for (const z of [0.55, -0.55]) for (const x of [-3.2, -2.2]) cars.push(...wheel([x, -0.7, z], 0.24, 0.1, '#343a40', '#adb5bd'));
    VL.models.add('train', {
      title: 'רכבת קיטור',
      words: ['רכבת', 'רכבות', 'קטר', 'קיטור', 'מסילה', 'מסילת ברזל', 'קרון', 'train', 'locomotive', 'railway', 'steam', 'המהפכה התעשייתית'],
      camera: { yaw: -0.6, pitch: 0.25, dist: 12 },
      parts: {
        boiler: { name: 'דוד קיטור', objects: [cyl([0.7, 0.2, 0], 0.62, 2.4, '#1b4332', { axis: 'x', mat: 'glossy', sides: 28 }), cyl([1.95, 0.2, 0], 0.55, 0.1, '#343a40', { axis: 'x', mat: 'metal' }), ...[0.0, 0.8, 1.5].map((x) => cyl([x, 0.2, 0], 0.64, 0.08, '#d4a373', { axis: 'x', mat: 'metal' }))], pin: [0.4, 0.75, 0.4] },
        firebox: { name: 'תא האש', objects: [box([-0.8, -0.05, 0], [0.7, 0.75, 1.15], '#2d3436', { mat: 'metal' }), ball([-0.8, -0.1, 0.58], 0.16, '#ff6d00', { mat: 'glow' })], pin: [-0.8, -0.1, 0.62] },
        cab: { name: 'תא הנהג', objects: [box([-1.2, 0.55, 0], [1.0, 1.3, 1.3], '#2d6a4f', { mat: 'glossy' }), box([-1.2, 1.25, 0], [1.2, 0.1, 1.5], '#212529', { mat: 'matte' }), box([-1.2, 0.75, 0.66], [0.5, 0.4, 0.02], '#a8dadc', { mat: 'glass', opacity: 0.7 })], pin: [-1.2, 1.0, 0.65] },
        chimney: { name: 'ארובה', objects: [cyl([1.6, 1.05, 0], 0.18, 0.75, '#212529', { r2: 0.26, mat: 'metal' }), cyl([0.6, 0.9, 0], 0.16, 0.3, '#d4a373', { mat: 'metal' })], pin: [1.6, 1.4, 0] },
        steam: { name: 'קיטור ועשן', objects: [flow([[1.6, 1.45, 0], [1.4, 2.1, 0], [0.6, 2.6, 0.1], [-0.6, 2.9, 0.2]], 7, '#dee2e6', { r: 0.2, speed: 0.1, opacity: 0.7 })], pin: [0.2, 2.75, 0.1] },
        wheels: { name: 'גלגלים ומוטות הנעה', objects: [...wheels, rod([-0.2, -0.65, 0.65], [1.4, -0.65, 0.65], 0.05, '#adb5bd', { mat: 'metal' }), cyl([1.8, -0.35, 0.5], 0.12, 0.7, '#adb5bd', { axis: 'x', mat: 'metal' })], pin: [0.6, -0.55, 0.7] },
        carriage: { name: 'קרון', objects: [box([-2.7, -0.05, 0], [1.6, 0.9, 1.2], '#9c6644', { mat: 'matte' }), ...cars, scatterCoal()], pin: [-2.7, 0.5, 0.6] },
        rails: { name: 'מסילה', objects: [rod([-3.8, -0.95, 0.55], [2.6, -0.95, 0.55], 0.04, '#868e96', { mat: 'metal' }), rod([-3.8, -0.95, -0.55], [2.6, -0.95, -0.55], 0.04, '#868e96', { mat: 'metal' }), ...[-3.5, -2.8, -2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1].map((x) => box([x, -1.02, 0], [0.18, 0.06, 1.5], '#6f4518', { mat: 'matte' }))], pin: [2.3, -0.95, 0.55] },
      },
    });
    function scatterCoal() { return box([-2.7, 0.45, 0], [1.4, 0.12, 1.0], '#212529', { mat: 'matte' }); }
  }

  // ---- a cargo ship: hull below and above the water, deck, containers, the bridge, funnel, propeller, anchor
  {
    const colors = ['#e63946', '#457b9d', '#f4a261', '#2a9d8f', '#8338ec', '#ffb703'];
    const boxes = [];
    let k = 0;
    for (let x = -1.6; x <= 0.9; x += 0.62) for (const z of [-0.33, 0.33]) for (const y of [0.42, 0.78]) boxes.push(box([x, y, z], [0.58, 0.34, 0.6], colors[k++ % colors.length], { mat: 'matte' }));
    VL.models.add('ship', {
      title: 'אוניית משא',
      words: ['אונייה', 'אוניות', 'ספינה', 'ספינות', 'נמל', 'מכולות', 'הפלגה', 'ship', 'boat', 'cargo', 'port', 'סחר ימי', 'ציפה'],
      camera: { yaw: -0.6, pitch: 0.3, dist: 12 },
      parts: {
        hull: { name: 'גוף האונייה', objects: [box([0, -0.25, 0], [4.6, 0.9, 1.5], '#1d3557', { mat: 'glossy' }), cyl([2.3, -0.25, 0], 0.75, 0.9, '#1d3557', { sides: 3, rot: 0, mat: 'glossy' }), box([0, -0.62, 0], [4.6, 0.16, 1.52], '#c1121f', { mat: 'matte' })], pin: [-1.5, -0.2, 0.76] },
        deck: { name: 'סיפון', objects: [box([0, 0.22, 0], [4.6, 0.06, 1.5], '#adb5bd', { mat: 'matte' })], pin: [1.7, 0.25, 0.5] },
        containers: { name: 'מכולות', objects: boxes, pin: [-0.4, 1.0, 0.4] },
        bridge: { name: 'גשר הפיקוד', objects: [box([-2.0, 0.85, 0], [0.55, 1.25, 1.2], '#f8f9fa', { mat: 'glossy' }), box([-1.72, 1.25, 0], [0.02, 0.22, 1.0], '#457b9d', { mat: 'glass' })], pin: [-2.0, 1.4, 0.6] },
        funnel: { name: 'ארובה', objects: [cyl([-2.1, 1.75, 0], 0.18, 0.6, '#e63946', { mat: 'glossy' }), flow([[-2.1, 2.1, 0], [-2.5, 2.6, 0], [-3.2, 2.9, 0]], 5, '#868e96', { r: 0.13, speed: 0.1, opacity: 0.6 })], pin: [-2.1, 2.0, 0] },
        propeller: { name: 'מדחף', objects: [rod([-2.3, -0.5, 0], [-2.6, -0.5, 0], 0.05, '#adb5bd', { mat: 'metal' }), ...[0, 2.1, 4.2].map((t) => box([-2.62, -0.5 + 0.2 * Math.cos(t), 0.2 * Math.sin(t)], [0.05, 0.38, 0.14], '#d4a373', { mat: 'metal', tilt: [t, 0, 0] }))], pin: [-2.62, -0.5, 0.2] },
        anchor: { name: 'עוגן', objects: [rod([1.9, 0.0, 0.78], [1.9, -0.55, 0.85], 0.04, '#495057', { mat: 'metal' }), tube(ring([1.9, -0.6, 0.85], 0.18, PI / 2, 0, 16, PI, 2 * PI), '#495057', 0, { w: 0.05, mat: 'metal' })], pin: [1.9, -0.5, 0.9] },
        water: { name: 'מים (ציפה)', objects: [box([0, -0.55, 0], [6.6, 0.04, 3.6], '#48cae4', { mat: 'glossy', opacity: 0.35, zb: 2 }), arrow([0.5, -1.5, 0], [0.5, -0.7, 0], '#0077b6', { w: 0.06 })], pin: [2.9, -0.55, 1.4] },
      },
    });
  }

  // ---- a bicycle: two wheels with spokes, the frame, handlebars, saddle, pedals and the chain
  {
    const spokes = (c) => Array.from({ length: 8 }, (_, i) => { const t = (i / 8) * PI * 2; return rod(c, [c[0] + 0.8 * Math.cos(t), c[1] + 0.8 * Math.sin(t), c[2]], 0.012, '#ced4da', { mat: 'metal' }); });
    const back = [-1.3, -0.6, 0], front = [1.3, -0.6, 0], crank = [0, -0.55, 0], seat = [-0.45, 0.65, 0], head = [0.95, 0.55, 0];
    const chain = [...ring([-1.3, -0.6, 0.1], 0.16, PI / 2, 0, 12, PI / 2, PI * 1.5), ...ring([0, -0.55, 0.1], 0.28, PI / 2, 0, 12, -PI / 2, PI / 2), [-1.3, -0.44, 0.1]];
    VL.models.add('bicycle', {
      title: 'אופניים',
      words: ['אופניים', 'רכיבה', 'דוושה', 'דוושות', 'שרשרת', 'bicycle', 'bike', 'cycling', 'pedal', 'chain'],
      camera: { yaw: -0.35, pitch: 0.2, dist: 9 },
      parts: {
        wheels: { name: 'גלגלים', objects: [...[back, front].flatMap((c) => [tube(ring(c, 0.85, PI / 2, 0, 40), '#212529', 0, { w: 0.07, mat: 'matte' }), ...spokes(c), cyl(c, 0.08, 0.12, '#adb5bd', { axis: 'z', mat: 'metal' })])], pin: [1.3, 0.25, 0] },
        frame: { name: 'שלדה', objects: [rod(back, crank, 0.05, '#e63946', { mat: 'glossy' }), rod(crank, seat, 0.055, '#e63946', { mat: 'glossy' }), rod(seat, back, 0.045, '#e63946', { mat: 'glossy' }), rod(crank, head, 0.06, '#e63946', { mat: 'glossy' }), rod([seat[0] + 0.1, seat[1] - 0.05, 0], head, 0.055, '#e63946', { mat: 'glossy' }), rod(head, front, 0.045, '#adb5bd', { mat: 'metal' })], pin: [0.3, 0.1, 0] },
        handlebars: { name: 'כידון', objects: [rod(head, [0.85, 1.0, 0], 0.04, '#adb5bd', { mat: 'metal' }), rod([0.75, 1.0, -0.4], [0.75, 1.0, 0.4], 0.035, '#343a40', { mat: 'metal' })], pin: [0.75, 1.0, 0.4] },
        saddle: { name: 'אוכף', objects: [rod(seat, [-0.5, 0.9, 0], 0.035, '#adb5bd', { mat: 'metal' }), egg([-0.5, 0.95, 0], [0.3, 0.06, 0.12], '#343a40', { mat: 'soft' })], pin: [-0.5, 1.0, 0] },
        pedals: { name: 'דוושות וארכובה', objects: [cyl(crank, 0.28, 0.05, '#adb5bd', { axis: 'z', mat: 'metal', sides: 24 }), rod([0, -0.55, 0.1], [0.3, -0.85, 0.3], 0.03, '#495057', { mat: 'metal' }), box([0.3, -0.85, 0.38], [0.22, 0.05, 0.16], '#212529'), rod([0, -0.55, -0.1], [-0.3, -0.25, -0.3], 0.03, '#495057', { mat: 'metal' }), box([-0.3, -0.25, -0.38], [0.22, 0.05, 0.16], '#212529')], pin: [0.3, -0.85, 0.4] },
        chain: { name: 'שרשרת', objects: [tube(chain, '#6c757d', 0, { w: 0.025, mat: 'metal' }), flow(chain, 6, '#ffd166', { r: 0.035, speed: 0.15 })], pin: [-0.65, -0.3, 0.1] },
      },
    });
  }
})();
