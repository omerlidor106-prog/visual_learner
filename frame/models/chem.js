// Ready-made 3D models, chemistry: a methane molecule, carbon dioxide, a salt crystal and the
// three states of matter. Atoms are shiny balls in the usual colours (carbon dark grey,
// hydrogen white, oxygen red, sodium purple, chlorine green); bonds are round rods.
(function () {
  const { ball, box, rod, line, tube, flow, scatter } = VL.models.make;
  const atom = (at, r, color, more) => ball(at, r, color, { mat: 'glossy', ...more });
  const bond = (a, b, more) => rod(a, b, 0.09, '#b8c0cc', { mat: 'metal', zb: -0.5, ...more });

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
      camera: { yaw: -0.5, pitch: 0.35, dist: 8 },
      ground: false,
      parts: {
        carbon: { name: 'פחמן', objects: [atom([0, 0, 0], 0.62, '#3a3f47')], pin: [0, 0.4, 0.5] },
        hydrogen: { name: 'מימנים', objects: H.map((p) => atom(p, 0.38, '#f1f3f5')), pin: H[0] },
        bonds: { name: 'קשרים קוולנטיים', objects: H.map((p) => bond([0, 0, 0], p)), pin: H[2].map((v) => v / 2) },
        angle: { name: 'זווית 109.5°', objects: [tube(arc(H[0], H[2], 0.75), '#f4a261', 0, { w: 0.03, zb: 1 })], pin: arc(H[0], H[2], 0.75)[6] },
      },
    });
  }

  // ---- carbon dioxide CO2: a straight molecule, two double bonds
  {
    const dbl = (x0, x1) => [bond([x0, 0.13, 0], [x1, 0.13, 0]), bond([x0, -0.13, 0], [x1, -0.13, 0])];
    VL.models.add('carbon_dioxide', {
      title: 'פחמן דו־חמצני',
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

  // ---- the states of matter: the same particles packed in a solid, sliding in a liquid,
  // flying apart in a gas, in three see-through boxes
  {
    const sol = [], liq = [], gas = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) sol.push(ball([-3.3 + i * 0.36, -0.75 + j * 0.36, -0.18 + k * 0.36], 0.17, '#4361ee', { mat: 'glossy' }));
    scatter(22, 0, 0.9, 4, 0.5).forEach((p) => liq.push(ball([p[0], -0.55 + p[1] * 0.5, p[2] * 0.4], 0.17, '#4cc9f0', { mat: 'glossy' })));
    scatter(9, 0.3, 1.0, 9, 1).forEach((p) => gas.push(ball([3.2 + p[0], p[1], p[2] * 0.6], 0.16, '#f72585', { mat: 'glossy' })));
    const jar = (x) => box([x, 0, 0], [1.9, 2.0, 1.3], '#caf0f8', { mat: 'glass', opacity: 0.16, zb: -2 });
    VL.models.add('states_of_matter', {
      title: 'מצבי צבירה',
      camera: { yaw: -0.15, pitch: 0.3, dist: 11 },
      turn: false,
      parts: {
        solid: { name: 'מוצק', objects: [jar(-2.75), ...sol], pin: [-2.75, 1.1, 0] },
        liquid: { name: 'נוזל', objects: [jar(0), ...liq], pin: [0, 1.1, 0] },
        gas: { name: 'גז', objects: [jar(3.2), ...gas, flow([[2.6, -0.4, 0.3], [3.6, 0.6, -0.2], [2.8, 0.7, 0.3], [3.8, -0.5, 0]], 3, '#ff8fab', { r: 0.12, speed: 0.25 })], pin: [3.2, 1.1, 0] },
      },
    });
  }
})();
