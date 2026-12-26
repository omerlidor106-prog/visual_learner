// Ready-made 3D models, family "חשמל ומגנטיות" (electricity): capacitor, magnet, circuit, lightbulb, battery, electric_motor.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('electricity', 'חשמל ומגנטיות');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter, curve } = VL.models.make;


  // ---- capacitor: two plates, the material between them, charges, the field, wires, a battery
  {
    const grid = (x, sign, color) => {
      const out = [];
      for (const y of [-0.8, 0, 0.8]) for (const z of [-0.7, 0, 0.7]) out.push(ball([x, y, z], 0.15, color, { text: sign, mat: 'glossy' }));
      return out;
    };
    VL.models.add('capacitor', {
      title: 'קבל',
      words: ['קבל', 'קבלים', 'קיבול', 'מטען חשמלי', 'capacitor', 'capacitance', 'פרד'],
      camera: { yaw: -0.55, pitch: 0.28, dist: 11 },
      parts: {
        plate_pos: { name: 'לוח חיובי', objects: [box([-1.2, 0, 0], [0.14, 2.5, 2.1], '#e05252', { mat: 'metal' })], pin: [-1.2, 1.1, 0] },
        plate_neg: { name: 'לוח שלילי', objects: [box([1.2, 0, 0], [0.14, 2.5, 2.1], '#3f7fe0', { mat: 'metal' })], pin: [1.2, 1.1, 0] },
        dielectric: { name: 'חומר מבודד', objects: [box([0, 0, 0], [2.0, 2.25, 1.9], '#f3c04f', { mat: 'glass', opacity: 0.3 })], pin: [0, -0.9, 0.8] },
        charges_pos: { name: 'מטען חיובי', objects: grid(-1.0, '+', '#e8604c'), pin: [-1.0, 0.8, 0.7] },
        charges_neg: { name: 'מטען שלילי', objects: grid(1.0, '−', '#4a8ff0'), pin: [1.0, 0.8, 0.7] },
        field: {
          name: 'שדה חשמלי',
          objects: [-0.6, 0, 0.6].map((y) => arrow([-0.95, y, 0], [0.95, y, 0], '#8b5cf6', { sw: 2.4 })),
          pin: [0, 0.6, 0],
        },
        wires: {
          name: 'מוליכים',
          objects: [
            tube([[-1.28, 0, 0], [-2.4, 0, 0], [-2.4, -2.1, 0], [-0.62, -2.1, 0]], '#b87333', 0, { w: 0.05, mat: 'metal' }),
            tube([[1.28, 0, 0], [2.4, 0, 0], [2.4, -2.1, 0], [0.62, -2.1, 0]], '#b87333', 0, { w: 0.05, mat: 'metal' }),
            flow([[2.4, -2.1, 0], [2.4, 0, 0], [1.3, 0, 0]], 4, '#4a8ff0', { r: 0.09, speed: 0.08, mat: 'glow' }),
          ],
          pin: [-2.4, -1.0, 0],
        },
        battery: {
          name: 'סוללה',
          objects: [cyl([0, -2.1, 0], 0.32, 1.2, '#3a3f47', { axis: 'x', mat: 'metal' }), cyl([0.35, -2.1, 0], 0.33, 0.45, '#f4a261', { axis: 'x', mat: 'metal' }), cyl([0.66, -2.1, 0], 0.14, 0.12, '#c8ccd2', { axis: 'x', mat: 'metal' })],
          pin: [0, -2.1, 0.3],
        },
      },
    });
  }

  // ---- a bar magnet: north and south halves and the field lines from north round to south
  {
    // each line leaves the north end and comes back to the south end
    const loop = (h, s) => { const half = [[1.5, 0.12], [1.55 + 0.4 * h, 0.12 + 0.4 * h], [0.95 + 0.35 * h, 0.2 + 0.95 * h], [0, 0.35 + 1.1 * h]]; return curve([...half, ...half.slice(0, 3).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y * s, 0])); };
    const lines = [0.3, 0.75, 1.3].flatMap((h) => [1, -1].map((s) => tube(loop(h, s), '#4895ef', 0, { w: 0.025, opacity: 0.85 })));
    VL.models.add('magnet', {
      title: 'מגנט ושדה מגנטי',
      words: ['מגנט', 'מגנטים', 'שדה מגנטי', 'קוטב צפוני', 'מגנטיות', 'magnet', 'magnetic', 'מצפן'],
      camera: { yaw: -0.2, pitch: 0.35, dist: 11 },
      turn: false,
      ground: false,
      parts: {
        north: { name: 'קוטב צפוני N', objects: [box([0.75, 0, 0], [1.5, 0.5, 0.6], '#e63946', { mat: 'glossy' }), label([0.75, 0, 0.32], 'N', '#ffffff', { size: 20 })], pin: [0.75, 0.28, 0.3] },
        south: { name: 'קוטב דרומי S', objects: [box([-0.75, 0, 0], [1.5, 0.5, 0.6], '#3a86ff', { mat: 'glossy' }), label([-0.75, 0, 0.32], 'S', '#ffffff', { size: 20 })], pin: [-0.75, 0.28, 0.3] },
        field: {
          name: 'קווי שדה',
          objects: [
            ...lines,
            ...[1, -1].map((s) => flow(loop(0.75, s), 5, '#f77f00', { r: 0.06, speed: 0.12 })),
          ],
          pin: [0, 1.17, 0],
        },
        compass: { name: 'מצפן', objects: [cyl([2.9, -1.3, 0], 0.4, 0.08, '#f1faee', { sides: 28, mat: 'glossy' }), arrow([3.1, -1.23, 0.17], [2.7, -1.23, -0.1], '#e63946', { sw: 3 })], pin: [2.9, -1.3, 0.1] },
      },
    });
  }

  // ---- a simple circuit: a battery, wires, a switch, a bulb that glows, the current
  {
    const loop = [[-2.4, -1.2, 0], [-2.4, 1.4, 0], [2.4, 1.4, 0], [2.4, -1.2, 0], [-2.4, -1.2, 0]];
    VL.models.add('circuit', {
      title: 'מעגל חשמלי',
      words: ['מעגל חשמלי', 'זרם חשמלי', 'סוללה', 'מתג', 'נורה', 'חשמל', 'circuit', 'current', 'מוליך', 'מתח'],
      camera: { yaw: -0.3, pitch: 0.55, dist: 11 },
      turn: false,
      parts: {
        battery: {
          name: 'סוללה',
          objects: [cyl([-2.4, 0.1, 0], 0.38, 1.4, '#2b2d42', { mat: 'metal' }), cyl([-2.4, 0.62, 0], 0.39, 0.35, '#f4a261', { mat: 'metal' }), cyl([-2.4, 0.88, 0], 0.13, 0.12, '#ced4da', { mat: 'metal' }), label([-2.0, 0.9, 0.3], '+', '#e63946', { size: 18 }), label([-2.0, -0.55, 0.3], '−', '#3a86ff', { size: 18 })],
          pin: [-2.4, 0.1, 0.4],
        },
        wires: { name: 'תיילים', objects: [tube(loop, '#c1121f', 0, { w: 0.06, mat: 'metal', zb: -1 })], pin: [0, 1.4, 0] },
        switch: { name: 'מפסק', objects: [box([0, -1.2, 0], [0.8, 0.12, 0.45], '#495057', { mat: 'metal' }), rod([-0.35, -1.1, 0], [0.3, -0.85, 0], 0.04, '#adb5bd', { mat: 'metal' })], pin: [0, -1.0, 0.2] },
        bulb: {
          name: 'נורה',
          objects: [cyl([2.4, 1.6, 0], 0.22, 0.35, '#adb5bd', { mat: 'metal' }), ball([2.4, 2.15, 0], 0.48, '#fff3b0', { mat: 'glow', opacity: 0.85 }), tube(ring([2.4, 2.1, 0], 0.15, Math.PI / 2, 0, 12), '#ff9f1c', 0, { w: 0.02, mat: 'glow' })],
          pin: [2.4, 2.2, 0.3],
        },
        current: { name: 'זרם חשמלי', objects: [flow([[-2.4, 1.0, 0], [-2.4, 1.4, 0], [2.4, 1.4, 0], [2.4, -1.2, 0], [-2.4, -1.2, 0], [-2.4, -0.7, 0]], 12, '#ffd60a', { r: 0.08, speed: 0.12, mat: 'glow' })], pin: [0.8, 1.45, 0] },
      },
    });
  }

  // ---- a light bulb: glass, the glowing filament, its supports, the base and its contact
  {
    const fil = Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      return [-0.45 + 0.9 * t, 0.85 + 0.07 * Math.sin(t * Math.PI * 14), 0.07 * Math.cos(t * Math.PI * 14)];
    });
    VL.models.add('lightbulb', {
      title: 'נורת להט',
      words: ['נורה', 'נורת להט', 'חוט להט', 'תאורה', 'אדיסון', 'lightbulb', 'bulb', 'edison'],
      camera: { yaw: -0.35, pitch: 0.2, dist: 9 },
      turn: false,
      parts: {
        glass: { name: 'בועת זכוכית', objects: [ball([0, 0.9, 0], 1.25, '#e0fbfc', { mat: 'glass', opacity: 0.35, zb: -2 }), cyl([0, -0.35, 0], 0.55, 0.6, '#e0fbfc', { r2: 0.75, mat: 'glass', opacity: 0.35, zb: -2 })], pin: [-0.9, 1.6, 0.3] },
        filament: { name: 'חוט להט', objects: [tube(fil, '#ffba08', 0, { w: 0.035, mat: 'glow' }), ball([0, 0.88, 0], 0.5, '#ffdd00', { mat: 'glow', opacity: 0.18 })], pin: [0, 0.95, 0.1] },
        supports: { name: 'תומכים', objects: [rod([-0.45, 0.85, 0], [-0.2, -0.4, 0], 0.025, '#adb5bd', { mat: 'metal' }), rod([0.45, 0.85, 0], [0.2, -0.4, 0], 0.025, '#adb5bd', { mat: 'metal' }), rod([0, -0.5, 0], [0, 0.2, 0], 0.08, '#e9ecef', { mat: 'glass' })], pin: [0.32, 0.25, 0] },
        base: { name: 'בסיס הברגה', objects: [cyl([0, -1.0, 0], 0.5, 0.75, '#ced4da', { mat: 'metal', sides: 28 }), ...[-0.75, -0.95, -1.15].map((y) => tube(ring([0, y, 0], 0.52, 0, 0, 28), '#868e96', 0, { w: 0.04 }))], pin: [0.5, -1.0, 0.2] },
        contact: { name: 'מגע חשמלי', objects: [cyl([0, -1.45, 0], 0.2, 0.15, '#495057', { mat: 'metal' })], pin: [0, -1.5, 0.2] },
      },
    });
  }

  // ---- a battery (dry cell): the case, the + and − ends, the paste inside, the carbon rod, electrons flowing out through a wire
  VL.models.add('battery', {
    title: 'סוללה',
    words: ['סוללה', 'סוללות', 'תא חשמלי', 'מצבר', 'אנרגיה כימית', 'קוטב חיובי', 'קוטב שלילי', 'battery', 'batteries', 'cell', 'anode', 'cathode', 'electrolyte', 'אלקטרוליט'],
    camera: { yaw: -0.45, pitch: 0.25, dist: 8 },
    parts: {
      case: { name: 'מעטפת (אבץ, הקוטב השלילי)', objects: [cyl([0, 0, 0], 0.8, 2.6, '#adb5bd', { mat: 'metal', sides: 32, opacity: 0.35, zb: -1 }), cyl([0, -1.2, 0], 0.82, 0.25, '#212529', { mat: 'glossy', sides: 32 })], pin: [-0.8, -0.3, 0.3] },
      positive: { name: 'קוטב חיובי (+)', objects: [cyl([0, 1.4, 0], 0.28, 0.2, '#ced4da', { mat: 'metal' }), cyl([0, 1.2, 0], 0.82, 0.2, '#e63946', { mat: 'glossy', sides: 32 })], pin: [0, 1.55, 0.2] },
      negative: { name: 'קוטב שלילי (−)', objects: [cyl([0, -1.38, 0], 0.7, 0.06, '#ced4da', { mat: 'metal', sides: 32 })], pin: [0.6, -1.4, 0.2] },
      electrolyte: { name: 'משחת אלקטרוליט', objects: [cyl([0, 0, 0], 0.68, 2.2, '#e9c46a', { mat: 'soft', sides: 28, opacity: 0.55 })], pin: [0.68, 0.3, 0.2] },
      carbon_rod: { name: 'מוט פחם', objects: [rod([0, 1.1, 0], [0, -0.9, 0], 0.12, '#343a40', { mat: 'matte' })], pin: [0.05, -0.5, 0.12] },
      electrons: { name: 'זרם אלקטרונים', objects: [tube([[0.75, -1.35, 0], [1.8, -1.3, 0], [2.0, 0, 0], [1.8, 1.45, 0], [0.25, 1.5, 0]], '#b08968', 0, { w: 0.03 }), flow([[0.75, -1.35, 0], [1.8, -1.3, 0], [2.0, 0, 0], [1.8, 1.45, 0], [0.25, 1.5, 0]], 6, '#3a86ff', { r: 0.06, speed: 0.12 }), ball([2.0, 0.0, 0], 0.18, '#ffd60a', { mat: 'glow' })], pin: [2.0, 0.3, 0] },
    },
  });

  // ---- an electric motor: magnets, the coil (armature) between them, the commutator and brushes, the shaft, the current and the turning
  VL.models.add('electric_motor', {
    title: 'מנוע חשמלי',
    words: ['מנוע חשמלי', 'מנועים חשמליים', 'סליל', 'אלקטרומגנט', 'שדה מגנטי', 'electric motor', 'motor', 'coil', 'armature', 'commutator', 'electromagnet'],
    camera: { yaw: -0.5, pitch: 0.35, dist: 9 },
    parts: {
      magnet_n: { name: 'מגנט צפון (N)', objects: [box([-1.5, 0.3, 0], [0.6, 1.6, 1.2], '#e63946', { mat: 'glossy' })], pin: [-1.5, 1.1, 0] },
      magnet_s: { name: 'מגנט דרום (S)', objects: [box([1.5, 0.3, 0], [0.6, 1.6, 1.2], '#3a86ff', { mat: 'glossy' })], pin: [1.5, 1.1, 0] },
      field: { name: 'שדה מגנטי', objects: [-0.4, 0.3, 1.0].map((y) => arrow([-1.15, y, 0.7], [1.15, y, 0.7], '#adb5bd', { w: 0.02, dash: true })), pin: [0, 1.0, 0.7] },
      coil: { name: 'סליל (עוגן)', objects: [tube([[-0.8, 0.3, -0.6], [-0.8, 0.3, 0.5], [0.8, 0.3, 0.5], [0.8, 0.3, -0.6]], '#d4a373', 0, { w: 0.06, mat: 'metal' }), tube([[-0.75, 0.32, -0.6], [-0.75, 0.32, 0.45], [0.75, 0.32, 0.45], [0.75, 0.32, -0.6]], '#bc6c25', 0, { w: 0.05, mat: 'metal' })], pin: [0, 0.35, 0.55] },
      commutator: { name: 'מחלף ומברשות', objects: [cyl([0, 0.3, -0.95], 0.2, 0.3, '#d4a373', { axis: 'z', mat: 'metal' }), box([-0.3, 0.3, -0.95], [0.18, 0.12, 0.2], '#343a40'), box([0.3, 0.3, -0.95], [0.18, 0.12, 0.2], '#343a40')], pin: [0, 0.55, -0.95] },
      shaft: { name: 'ציר מסתובב', objects: [rod([0, 0.3, -1.4], [0, 0.3, 1.5], 0.05, '#adb5bd', { mat: 'metal' }), cyl([0, 0.3, 1.5], 0.25, 0.1, '#495057', { axis: 'z', mat: 'metal' })], pin: [0, 0.3, 1.5] },
      current: { name: 'זרם חשמלי', objects: [tube([[-0.4, 0.3, -0.95], [-0.8, -0.6, -1.2], [-0.3, -1.0, -1.2]], '#212529', 0, { w: 0.03 }), tube([[0.4, 0.3, -0.95], [0.8, -0.6, -1.2], [0.3, -1.0, -1.2]], '#212529', 0, { w: 0.03 }), box([0, -1.0, -1.2], [0.7, 0.35, 0.35], '#ffb703', { mat: 'glossy' }), flow([[-0.3, -1.0, -1.2], [-0.8, -0.6, -1.2], [-0.4, 0.3, -0.95], [-0.8, 0.3, -0.6], [-0.8, 0.3, 0.5], [0.8, 0.3, 0.5], [0.8, 0.3, -0.6]], 6, '#ffd60a', { r: 0.05, speed: 0.12 })], pin: [0, -1.0, -1.2] },
      rotation: { name: 'סיבוב', objects: [tube(VL.models.make.ring([0, 0.3, 1.6], 0.55, Math.PI / 2, 0, 20, 0.3, 4.5), '#2a9d8f', 0, { w: 0.035 })], pin: [0.55, 0.3, 1.6] },
    },
  });
})();
