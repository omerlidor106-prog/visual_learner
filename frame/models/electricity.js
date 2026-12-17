// Ready-made 3D models, family "חשמל ומגנטיות" (electricity): capacitor, magnet, circuit, lightbulb.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('electricity', 'חשמל ומגנטיות');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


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
    const lines = [0.55, 1.05, 1.65, 2.35].flatMap((h) => [1, -1].map((s) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = Math.PI * (i / 24);
        pts.push([1.25 * Math.cos(t) * (1 + h * 0.75), s * (0.25 + h * Math.sin(t)), 0]);
      }
      return tube(pts, '#4895ef', 0, { w: 0.025, opacity: 0.85 });
    }));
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
            ...[1, -1].map((s) => flow([[1.6, s * 0.3, 0], [0, s * 1.9, 0], [-1.6, s * 0.3, 0]], 4, '#90e0ef', { r: 0.06, speed: 0.15 })),
          ],
          pin: [0, 1.6, 0],
        },
        compass: { name: 'מצפן', objects: [cyl([2.8, -1.6, 0], 0.4, 0.08, '#f1faee', { sides: 28, mat: 'glossy' }), arrow([2.55, -1.6, 0.07], [3.1, -1.25, 0.07], '#e63946', { sw: 3 })], pin: [2.8, -1.6, 0.1] },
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
})();
