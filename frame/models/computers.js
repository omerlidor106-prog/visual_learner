// Ready-made 3D models, family "מחשבים ותקשורת" (computers): computer, smartphone, network.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('computers', 'מחשבים ותקשורת');
  const { ball, box, cyl, rod, tube, flow } = VL.models.make;
  const plastic = (more) => ({ mat: 'glossy', ...more });

  // ---- a desktop computer: an open case with its parts inside, the screen, keyboard and mouse
  VL.models.add('computer', {
    title: 'מחשב ורכיביו',
    words: ['מחשב', 'מחשבים', 'מעבד', 'זיכרון', 'זיכרון RAM', 'כונן', 'דיסק קשיח', 'לוח אם', 'חומרה', 'מקלדת', 'עכבר', 'מסך', 'computer', 'hardware', 'cpu', 'processor', 'memory', 'ram', 'motherboard', 'hard drive', 'storage', 'keyboard'],
    camera: { yaw: -0.45, pitch: 0.35, dist: 10 },
    parts: {
      case: { name: 'מארז', objects: [box([1.6, 0.2, 0], [1.2, 2.6, 2.2], '#adb5bd', { mat: 'metal', opacity: 0.25 })], pin: [2.2, 1.3, 0] },
      motherboard: { name: 'לוח אם', objects: [box([1.1, 0.2, 0], [0.06, 2.3, 1.9], '#2d6a4f', { mat: 'matte' }), ...[-0.6, -0.2, 0.2].map((y) => tube([[1.15, y, -0.8], [1.15, y, 0.8]], '#e9c46a', 0, { w: 0.015 }))], pin: [1.1, -0.8, -0.7] },
      cpu: { name: 'מעבד', objects: [box([1.2, 0.6, 0.2], [0.12, 0.45, 0.45], '#495057', { mat: 'metal' }), ...[-0.12, 0, 0.12].map((z) => box([1.38, 0.6, 0.2 + z], [0.24, 0.4, 0.04], '#ced4da', { mat: 'metal' }))], pin: [1.45, 0.85, 0.2] },
      ram: { name: 'זיכרון (RAM)', objects: [0, 1].map((i) => box([1.25, 0.6, -0.55 - i * 0.18], [0.3, 0.9, 0.05], '#1d3557', { mat: 'glossy' })), pin: [1.3, 1.05, -0.7] },
      storage: { name: 'כונן אחסון', objects: [box([1.75, -0.75, 0.5], [0.5, 0.12, 0.7], '#343a40', { mat: 'metal' })], pin: [1.9, -0.75, 0.8] },
      power: { name: 'ספק כוח', objects: [box([1.75, 1.2, -0.6], [0.7, 0.5, 0.8], '#6c757d', { mat: 'metal' })], pin: [2.1, 1.3, -0.6] },
      monitor: { name: 'מסך', objects: [box([-1.4, 0.8, -0.4], [2.6, 1.6, 0.1], '#212529', plastic()), box([-1.4, 0.8, -0.34], [2.4, 1.42, 0.02], '#4cc9f0', { mat: 'glow', opacity: 0.85 }), rod([-1.4, -0.1, -0.45], [-1.4, -0.6, -0.45], 0.06, '#495057', { mat: 'metal' }), box([-1.4, -0.65, -0.45], [0.9, 0.06, 0.5], '#495057', { mat: 'metal' })], pin: [-2.6, 1.4, -0.35] },
      keyboard: { name: 'מקלדת', objects: [box([-1.4, -0.62, 0.7], [1.9, 0.08, 0.6], '#343a40', plastic()), ...[0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => box([-2.2 + c * 0.23, -0.55, 0.5 + r * 0.19], [0.17, 0.05, 0.14], '#dee2e6', { mat: 'matte' })))], pin: [-2.3, -0.55, 0.8] },
      mouse: { name: 'עכבר', objects: [{ shape: 'ellipsoid', at: [-0.1, -0.58, 0.75], size: [0.13, 0.08, 0.2], color: '#343a40', mat: 'glossy' }], pin: [-0.1, -0.5, 0.75] },
    },
  });

  // ---- a smartphone opened up: the screen, the battery, the chip, the cameras, the antenna
  VL.models.add('smartphone', {
    title: 'טלפון חכם',
    words: ['טלפון', 'טלפון חכם', 'סמארטפון', 'פלאפון', 'נייד', 'מסך מגע', 'סוללה', 'אפליקציה', 'smartphone', 'phone', 'mobile', 'touchscreen', 'battery', 'app'],
    camera: { yaw: -0.5, pitch: 0.3, dist: 8 },
    parts: {
      screen: { name: 'מסך מגע', objects: [box([-0.9, 0, 0.35], [1.4, 2.8, 0.06], '#212529', plastic()), box([-0.9, 0, 0.39], [1.28, 2.55, 0.02], '#4361ee', { mat: 'glow', opacity: 0.85 }), ...[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => box([-1.3 + c * 0.4, 0.8 - r * 0.45, 0.41], [0.26, 0.26, 0.02], ['#f72585', '#4cc9f0', '#80ed99', '#ffd166'][(r + c) % 4], { mat: 'soft' })))], pin: [-0.9, 1.0, 0.42] },
      body: { name: 'גוף ומסגרת', objects: [box([0.9, 0, -0.3], [1.4, 2.8, 0.12], '#ced4da', { mat: 'metal' })], pin: [1.6, -1.0, -0.3] },
      battery: { name: 'סוללה', objects: [box([0.9, -0.45, -0.2], [1.1, 1.4, 0.1], '#2a9d8f', { mat: 'glossy' })], pin: [1.4, -0.8, -0.15] },
      chip: { name: 'מעבד (שבב)', objects: [box([0.9, 0.7, -0.2], [1.1, 0.7, 0.04], '#2d6a4f', { mat: 'matte' }), box([0.75, 0.75, -0.16], [0.32, 0.32, 0.05], '#495057', { mat: 'metal' })], pin: [0.75, 0.95, -0.15] },
      camera: { name: 'מצלמות', objects: [[1.25, 1.15], [1.25, 0.8]].map(([x, y]) => cyl([x, y, -0.15], 0.12, 0.08, '#212529', { axis: 'z', mat: 'glass' })), pin: [1.3, 1.2, -0.1] },
      antenna: { name: 'אנטנה', objects: [tube([[0.25, 1.35, -0.22], [1.55, 1.35, -0.22], [1.55, -1.35, -0.22]], '#e9c46a', 0, { w: 0.03 })], pin: [1.55, -0.2, -0.22] },
      signal: { name: 'גלי רדיו', objects: [0.3, 0.6, 0.9].map((r) => tube(VL.models.make.ring([1.9, 1.7, -0.2], r, Math.PI / 2, 0, 16, -0.6, 0.6), '#4cc9f0', 0, { w: 0.02, opacity: 0.8 })), pin: [2.6, 1.9, -0.2] },
    },
  });

  // ---- a network and the internet: computers and a phone, a router, a server, data moving in packets
  {
    const router = [0, -0.4, 0], server = [2.6, 0.8, -1.2], cloud = [0.3, 1.9, -1.6];
    const devices = [[-2.4, -0.7, 1.2], [-0.4, -0.7, 2.0], [1.8, -0.7, 1.5]];
    VL.models.add('network', {
      title: 'רשת מחשבים ואינטרנט',
      words: ['רשת', 'רשתות', 'אינטרנט', 'נתב', 'ראוטר', 'שרת', 'שרתים', 'ענן', 'מידע', 'נתונים', 'חבילות מידע', 'wifi', 'וויפי', 'network', 'internet', 'router', 'server', 'cloud', 'data', 'packets', 'online'],
      camera: { yaw: -0.3, pitch: 0.45, dist: 11 },
      parts: {
        devices: { name: 'מחשבים וטלפון', objects: devices.flatMap((d, i) => (i === 1 ? [box(d, [0.35, 0.65, 0.06], '#343a40', plastic()), box([d[0], d[1], d[2] + 0.04], [0.3, 0.55, 0.02], '#4361ee', { mat: 'glow' })] : [box([d[0], d[1] + 0.25, d[2]], [0.9, 0.6, 0.06], '#343a40', plastic()), box([d[0], d[1] + 0.25, d[2] + 0.04], [0.8, 0.5, 0.02], '#4cc9f0', { mat: 'glow' }), box([d[0], d[1] - 0.12, d[2] + 0.25], [0.9, 0.05, 0.5], '#adb5bd', { mat: 'metal' })])), pin: [-2.4, -0.2, 1.2] },
        router: { name: 'נתב', objects: [box(router, [0.9, 0.22, 0.55], '#212529', plastic()), rod([-0.3, -0.3, 0], [-0.4, 0.3, 0], 0.03, '#212529'), rod([0.3, -0.3, 0], [0.4, 0.3, 0], 0.03, '#212529'), ...[-0.2, 0, 0.2].map((x) => ball([x, -0.37, 0.28], 0.035, '#80ed99', { mat: 'glow' }))], pin: [0.45, -0.3, 0.3] },
        wifi: { name: 'אלחוטי (Wi-Fi)', objects: devices.map((d) => flow([[0, -0.25, 0], [(d[0]) / 2, 0.1, d[2] / 2], [d[0], d[1] + 0.3, d[2]]], 3, '#4cc9f0', { r: 0.06, speed: 0.35 })), pin: [-1.2, 0.0, 0.6] },
        server: { name: 'שרת', objects: [box(server, [0.8, 2.0, 0.8], '#343a40', { mat: 'metal' }), ...[0, 1, 2, 3].map((k) => box([server[0], server[1] - 0.7 + k * 0.45, server[2] + 0.41], [0.65, 0.3, 0.02], '#495057', { mat: 'metal' })), ...[0, 1, 2, 3].map((k) => ball([server[0] + 0.25, server[1] - 0.7 + k * 0.45, server[2] + 0.43], 0.03, '#80ed99', { mat: 'glow' }))], pin: [server[0] + 0.4, server[1] + 0.9, server[2]] },
        internet: { name: 'האינטרנט (ענן)', objects: [[-0.5, 0, 0.5], [0, 0.25, 0.6], [0.55, 0.05, 0.5], [0.25, -0.15, 0.45], [-0.25, -0.15, 0.45]].map(([x, y, r]) => ball([cloud[0] + x, cloud[1] + y, cloud[2]], r, '#e9ecef', { mat: 'soft' })), pin: [cloud[0] - 0.9, cloud[1] + 0.3, cloud[2]] },
        cables: { name: 'כבלים', objects: [tube([router, [0.2, 0.7, -0.8], [cloud[0], cloud[1] - 0.4, cloud[2]]], '#ffb703', 0, { w: 0.04 }), tube([[cloud[0] + 0.6, cloud[1], cloud[2]], [2.0, 1.6, -1.3], [server[0], server[1] + 1.0, server[2]]], '#ffb703', 0, { w: 0.04 })], pin: [0.2, 0.7, -0.8] },
        packets: { name: 'חבילות מידע', objects: [flow([router, [0.2, 0.7, -0.8], [cloud[0], cloud[1] - 0.4, cloud[2]], [2.0, 1.6, -1.3], [server[0], server[1] + 1.0, server[2]]], 4, '#e63946', { r: 0.09, speed: 0.2, cube: true })], pin: [2.0, 1.6, -1.3] },
      },
    });
  }
})();
