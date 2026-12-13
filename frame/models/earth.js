// Ready-made 3D models, earth and space: the layers of the earth, the solar system and a
// volcano; and history: a pyramid. Each part has a Hebrew name and the shapes it is made of
// (see frame/model-kit.js).
(function () {
  const { ball, box, cyl, tube, flow, ring, scatter } = VL.models.make;

  // ---- the layers of the earth: nested see-through balls, the outer ones drawn first
  VL.models.add('earth_layers', {
    title: 'שכבות כדור הארץ',
    camera: { yaw: -0.2, pitch: 0.2, dist: 11 },
    turn: false,
    ground: false,
    parts: {
      crust: { name: 'קרום', objects: [ball([0, 0, 0], 3.0, '#3d8b5a', { mat: 'matte', opacity: 0.3, zb: -3 })], pin: [2.1, 2.1, 0], label: [2.9, 2.8, 0] },
      mantle: { name: 'מעטפת', objects: [ball([0, 0, 0], 2.75, '#e76f51', { opacity: 0.5, zb: -2 })], pin: [-2.2, 1.0, 0.6], label: [-3.2, 1.4, 0.6] },
      outer_core: { name: 'גלעין חיצוני', objects: [ball([0, 0, 0], 1.65, '#f4a261', { mat: 'soft', opacity: 0.8, zb: -1 })], pin: [1.2, -1.1, 0.3], label: [2.6, -1.9, 0.3] },
      inner_core: { name: 'גלעין פנימי', objects: [ball([0, 0, 0], 0.8, '#ffd166', { mat: 'glow' })], pin: [-0.4, -0.5, 0.5], label: [-2.0, -2.2, 0.5] },
    },
  });

  // ---- the solar system: the sun, eight planets on their orbits (distances not to scale)
  {
    const P = [
      ['mercury', 'כוכב חמה', 1.25, 0.08, '#b5a89a'], ['venus', 'נוגה', 1.6, 0.13, '#e9c46a'], ['earth', 'כדור הארץ', 1.95, 0.14, '#3a86ff'],
      ['mars', 'מאדים', 2.3, 0.1, '#e76f51'], ['jupiter', 'צדק', 2.8, 0.3, '#d4a373'], ['saturn', 'שבתאי', 3.3, 0.25, '#e6c27a'],
      ['uranus', 'אורנוס', 3.75, 0.18, '#90e0ef'], ['neptune', 'נפטון', 4.15, 0.17, '#4361ee'],
    ];
    const parts = { sun: { name: 'השמש', objects: [ball([0, 0, 0], 0.75, '#ffb703', { mat: 'glow' })] } };
    const orbits = [];
    P.forEach(([id, name, d, r, c], i) => {
      const t = 0.6 + i * 2.4;
      const at = [d * Math.cos(t), 0, d * Math.sin(t)];
      const objs = [ball(at, r, c, { mat: id === 'earth' || id === 'neptune' || id === 'uranus' ? 'glossy' : 'matte' })];
      if (id === 'saturn') objs.push(tube(ring(at, 0.45, 0.35, 0, 24), '#cdb27a', 0, { w: 0.04 }));
      parts[id] = { name, objects: objs };
      orbits.push(tube(ring([0, 0, 0], d, 0, 0, 64), '#9aa5b1', 0, { w: 0.012, opacity: 0.55, zb: -0.3 }));
    });
    parts.orbits = { name: 'מסלולים', objects: orbits, pin: [0, 0, 4.15] };
    VL.models.add('solar_system', { title: 'מערכת השמש', camera: { yaw: -0.3, pitch: 0.55, dist: 13 }, turn: false, ground: false, parts });
  }

  // ---- volcano: the mountain, crater, vent, magma chamber, lava, ash cloud
  VL.models.add('volcano', {
    title: 'הר געש',
    camera: { yaw: -0.4, pitch: 0.22, dist: 12 },
    turn: false,
    parts: {
      cone: { name: 'הר הגעש', objects: [cyl([0, -0.5, 0], 2.7, 2.4, '#7f5539', { r2: 0.5, sides: 30, opacity: 0.78, mat: 'matte' })], pin: [-1.6, -0.6, 0.9] },
      ground: { name: '', objects: [box([0, -1.78, 0], [7, 0.12, 6], '#6b8f71', { opacity: 0.35, zb: -2 })] },
      chamber: { name: 'מאגר מאגמה', objects: [ball([0, -2.7, 0], 0.85, '#e85d04', { mat: 'glow', opacity: 0.95 })], pin: [0.6, -2.9, 0.3] },
      vent: { name: 'ארובה', objects: [tube([[0, -2.0, 0], [0.05, -0.6, 0.05], [0, 0.7, 0]], '#f48c06', 0, { w: 0.14, mat: 'glow', zb: 3 })], pin: [0.03, -0.6, 0.05] },
      crater: { name: 'לוע', objects: [cyl([0, 0.72, 0], 0.5, 0.06, '#dc2f02', { sides: 24 })], pin: [0, 0.75, 0.5] },
      lava: { name: 'לבה', objects: [flow([[0.1, 0.7, 0.35], [0.5, 0.1, 1.0], [1.0, -0.6, 1.7], [1.4, -1.6, 2.3]], 7, '#ff6d00', { r: 0.12, speed: 0.1, mat: 'glow' })], pin: [0.8, -0.3, 1.4] },
      ash: { name: 'ענן אפר', objects: scatter(9, 0.2, 0.9, 5, 0.6).map((p) => ball([p[0], p[1] + 1.9, p[2]], 0.38, '#8d99ae', { mat: 'soft', opacity: 0.55 })), pin: [0, 2.2, 0] },
    },
  });

  // ---- pyramid (history): the pyramid, its base, the burial chamber, a passage, the capstone
  VL.models.add('pyramid', {
    title: 'פירמידה',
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
})();
