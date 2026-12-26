// Ready-made 3D models, family "אטומים ומולקולות" (atoms): atom, water, methane, carbon_dioxide, salt_crystal.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('atoms', 'אטומים ומולקולות');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;
  const atom = (at, r, color, more) => ball(at, r, color, { mat: 'glossy', ...more });
  const bond = (a, b, more) => rod(a, b, 0.09, '#b8c0cc', { mat: 'metal', zb: -0.5, ...more });

  // ---- atom: nucleus of protons and neutrons, electron shells, electrons going round
  {
    const nuc = [[0, 0, 0], [0.32, 0.12, 0.1], [-0.3, 0.1, -0.12], [0.05, 0.34, -0.15], [0.1, -0.3, 0.18], [-0.12, -0.15, 0.32], [0.2, 0.2, -0.3], [-0.25, 0.3, 0.2]];
    const prot = nuc.filter((_, i) => i % 2 === 0).map((p) => ball(p, 0.24, '#e4572e', { text: '+', mat: 'glossy' }));
    const neut = nuc.filter((_, i) => i % 2 === 1).map((p) => ball(p, 0.24, '#9aa5b1', { mat: 'glossy' }));
    const s1 = ring([0, 0, 0], 1.6, 0.9, 0.3), s2 = ring([0, 0, 0], 2.7, -0.7, -0.5), s3 = ring([0, 0, 0], 2.2, 0.15, 1.2);
    VL.models.add('atom', {
      title: 'אטום',
      words: ['אטום', 'אטומים', 'פרוטון', 'נייטרון', 'אלקטרון', 'גרעין האטום', 'atom', 'proton', 'electron', 'neutron', 'מספר אטומי'],
      camera: { yaw: -0.3, pitch: 0.25, dist: 12 },
      turn: false,
      ground: false,
      parts: {
        protons: { name: 'פרוטונים', objects: prot, pin: [0.1, 0.25, 0.3] },
        neutrons: { name: 'נייטרונים', objects: neut, pin: [-0.2, -0.2, 0.3], label: [-1.3, -1.2, 0.8] },
        shells: { name: 'קליפות', objects: [s1, s2, s3].map((s) => tube(s, '#7aa7d9', 0, { w: 0.02, opacity: 0.75 })), pin: s2[12] },
        electrons: {
          name: 'אלקטרונים',
          objects: [flow(s1, 2, '#2f7cf6', { r: 0.16, text: '−', speed: 0.06, mat: 'glow' }), flow(s2, 3, '#2f7cf6', { r: 0.16, text: '−', speed: 0.035, mat: 'glow' }), flow(s3, 2, '#2f7cf6', { r: 0.16, text: '−', speed: 0.045, mat: 'glow' })],
          pin: s1[6],
        },
      },
    });
  }

  // ---- water molecule: oxygen, two hydrogens, the bonds, partial charges, the bond angle
  {
    const O = [0, 0.35, 0], H1 = [-1.1, -0.5, 0], H2 = [1.1, -0.5, 0];
    VL.models.add('water', {
      title: 'מולקולת מים',
      words: ['מולקולת מים', 'H2O', 'מים', 'קשר מימני', 'water molecule', 'קוטביות'],
      camera: { yaw: -0.25, pitch: 0.2, dist: 10 },
      ground: false,
      parts: {
        oxygen: { name: 'חמצן', objects: [ball(O, 0.78, '#e63946', { mat: 'glossy' })] },
        hydrogen: { name: 'מימן', objects: [ball(H1, 0.48, '#eef1f4', { mat: 'glossy' }), ball(H2, 0.48, '#eef1f4', { mat: 'glossy' })], pin: H2 },
        bonds: { name: 'קשרים קוולנטיים', objects: [rod(O, H1, 0.12, '#b8c0cc', { mat: 'metal', zb: -0.5 }), rod(O, H2, 0.12, '#b8c0cc', { mat: 'metal', zb: -0.5 })], pin: [-0.55, -0.08, 0] },
        charges: {
          name: 'מטען חלקי',
          objects: [label([0, 1.5, 0], 'δ−', '#e63946', { size: 20 }), label([-1.55, -1.25, 0], 'δ+', '#2f7cf6', { size: 18 }), label([1.55, -1.25, 0], 'δ+', '#2f7cf6', { size: 18 })],
          pin: [0, 1.5, 0],
        },
        angle: {
          name: 'זווית 104.5°',
          objects: [tube(ring(O, 1.0, Math.PI / 2, 0, 20, 0.66, 2.48).map((p) => [p[0], p[1], 0.1]), '#f4a261', 2.4)],
          pin: [0, -0.65, 0.1],
        },
      },
    });
  }

  // ---- methane CH4: one carbon, four hydrogens at the corners of a tetrahedron, 109.5°
  {
    const k = 1.55;
    const H = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => v.map((x) => (x * k) / Math.sqrt(3)));
    // the arc between two bonds, at distance d from the carbon
    const arc = (a, b, d) => Array.from({ length: 13 }, (_, i) => {
      const t = i / 12, v = a.map((x, j) => x * (1 - t) + b[j] * t), n = Math.hypot(...v);
      return v.map((x) => (x / n) * d);
    });
    VL.models.add('methane', {
      title: 'מולקולת מתאן',
      words: ['מתאן', 'CH4', 'פחמימן', 'methane', 'גז טבעי', 'פחמן'],
      camera: { yaw: -0.5, pitch: 0.35, dist: 8 },
      ground: false,
      parts: {
        carbon: { name: 'פחמן', objects: [atom([0, 0, 0], 0.62, '#3a3f47')], pin: [0, 0.4, 0.5] },
        hydrogen: { name: 'מימנים', objects: H.map((p) => atom(p, 0.38, '#f1f3f5')), pin: H[0] },
        bonds: { name: 'קשרים קוולנטיים', objects: H.map((p) => bond(p.map((v) => v * 0.36), p.map((v) => v * 0.8))), pin: H[2].map((v) => v / 2) },
        angle: { name: 'זווית 109.5°', objects: [tube(arc(H[0], H[2], 0.75), '#f4a261', 0, { w: 0.03, zb: 1 })], pin: arc(H[0], H[2], 0.75)[6] },
      },
    });
  }

  // ---- carbon dioxide CO2: a straight molecule, two double bonds
  {
    const dbl = (x0, x1) => [bond([x0, 0.13, 0], [x1, 0.13, 0]), bond([x0, -0.13, 0], [x1, -0.13, 0])];
    VL.models.add('carbon_dioxide', {
      title: 'פחמן דו־חמצני',
      words: ['פחמן דו חמצני', 'CO2', 'דו תחמוצת הפחמן', 'carbon dioxide', 'גז חממה'],
      camera: { yaw: -0.35, pitch: 0.25, dist: 8 },
      ground: false,
      parts: {
        carbon: { name: 'פחמן', objects: [atom([0, 0, 0], 0.55, '#3a3f47')] },
        oxygen: { name: 'חמצנים', objects: [atom([-1.75, 0, 0], 0.62, '#e63946'), atom([1.75, 0, 0], 0.62, '#e63946')], pin: [1.75, 0.5, 0] },
        double_bonds: { name: 'קשרים כפולים', objects: [...dbl(-1.2, -0.45), ...dbl(0.45, 1.2)], pin: [0.85, 0.15, 0] },
        straight: { name: 'מולקולה קווית 180°', objects: [line([-2.6, -0.85, 0], [2.6, -0.85, 0], '#f4a261', { dash: true, sw: 2 })], pin: [0, -0.85, 0] },
      },
    });
  }

  // ---- table salt: a cube of sodium and chloride ions taking turns, the ionic bonds
  {
    const na = [], cl = [], links = [];
    const g = 0.95;
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      const p = [x * g, y * g, z * g];
      ((x + y + z) % 2 === 0 ? cl : na).push(atom(p, (x + y + z) % 2 === 0 ? 0.36 : 0.22, (x + y + z) % 2 === 0 ? '#52b788' : '#9d4edd'));
      if (x < 1) links.push(rod(p, [p[0] + g, p[1], p[2]], 0.035, '#adb5bd', { opacity: 0.7, zb: -1 }));
      if (y < 1) links.push(rod(p, [p[0], p[1] + g, p[2]], 0.035, '#adb5bd', { opacity: 0.7, zb: -1 }));
      if (z < 1) links.push(rod(p, [p[0], p[1], p[2] + g], 0.035, '#adb5bd', { opacity: 0.7, zb: -1 }));
    }
    VL.models.add('salt_crystal', {
      title: 'גביש מלח (NaCl)',
      words: ['מלח', 'נתרן כלורי', 'גביש', 'יונים', 'קשר יוני', 'NaCl', 'salt', 'crystal', 'ionic'],
      camera: { yaw: -0.6, pitch: 0.45, dist: 9 },
      ground: false,
      parts: {
        sodium: { name: 'יוני נתרן Na⁺', objects: na, pin: na[0].at },
        chloride: { name: 'יוני כלור Cl⁻', objects: cl, pin: cl[cl.length - 1].at },
        ionic_bonds: { name: 'קשר יוני', objects: links, pin: [0.47, 0.95, 0.95] },
        lattice: { name: 'סריג גבישי', objects: [box([0, 0, 0], [2.05, 2.05, 2.05], '#90e0ef', { mat: 'glass', opacity: 0.12, zb: -2 })], pin: [1.0, -1.0, 1.0] },
      },
    });
  }
})();
