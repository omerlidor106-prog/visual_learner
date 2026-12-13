// Ready-made 3D models, biology: an animal cell, a DNA double helix and a flowering plant.
// Each part has a Hebrew name and the shapes it is made of (see frame/model-kit.js).
(function () {
  const { ball, box, cyl, tube, line, helix, scatter } = VL.models.make;

  // ---- animal cell: membrane, nucleus, nucleolus, mitochondria, ribosomes, ER, Golgi
  {
    const mito = (at) => [
      cyl(at, 0.24, 0.7, '#f4845f', { axis: 'x', sides: 16 }),
      ball([at[0] - 0.35, at[1], at[2]], 0.24, '#f4845f'),
      ball([at[0] + 0.35, at[1], at[2]], 0.24, '#f4845f'),
    ];
    const ribo = scatter(26, 1.4, 2.5, 3, 0.8).map((p) => ball(p, 0.07, '#264653'));
    const er = [0, 1, 2].map((i) => tube(VL.models.make.ring([-0.3, 0.2 - i * 0.12, 0], 1.25 + i * 0.18, 0.25, 0, 40, 0.3 + i * 0.4, 3.2 + i * 0.4)
      .map((p, j) => [p[0], p[1] + 0.08 * Math.sin(j * 1.3), p[2]]), '#4cc9f0', 2.2, { opacity: 0.85 }));
    const golgi = [0, 1, 2, 3].map((i) => tube(VL.models.make.ring([1.25, -0.7 + i * 0.16, 0.6], 0.55 - i * 0.05, 0, 0, 16, 2.2, 4.1), '#ffb703', 4));
    VL.models.add('cell', {
      title: 'תא בעל חיים',
      camera: { yaw: -0.4, pitch: 0.3, dist: 12 },
      parts: {
        membrane: { name: 'קרום התא', objects: [ball([0, 0, 0], 2.9, '#74c69d', { opacity: 0.2, zb: -1 })], pin: [-2.0, 2.0, 0.5], label: [-2.6, 2.7, 0.6] },
        nucleus: { name: 'גרעין', objects: [ball([-0.3, 0.2, 0], 1.0, '#7b61c9', { opacity: 0.9 })], pin: [-0.6, 0.8, 0.4] },
        nucleolus: { name: 'גרעינון', objects: [ball([-0.15, 0.35, 0.72], 0.34, '#3c2a7a')] },
        mitochondria: { name: 'מיטוכונדריה', objects: [...mito([1.3, 0.9, 0.9]), ...mito([0.2, -1.5, 1.1]), ...mito([-1.6, -0.9, 0.8])], pin: [1.3, 0.9, 0.9] },
        ribosomes: { name: 'ריבוזומים', objects: ribo, pin: ribo[4].at },
        er: { name: 'רשתית תוך־תאית', objects: er, pin: er[0].path[10] },
        golgi: { name: 'מערכת גולג׳י', objects: golgi, pin: [1.2, -0.45, 1.1] },
      },
    });
  }

  // ---- DNA: two backbones in a double helix and the base pairs between them
  {
    const A = helix(1.1, -3, 3, 2, 0), B = helix(1.1, -3, 3, 2, Math.PI);
    const at = [], gc = [];
    for (let i = 2, n = 0; i < A.length - 1; i += 4, n++) {
      const a = A[i], b = B[i], m = a.map((v, j) => (v + b[j]) / 2);
      const pair = n % 3 === 1 || n % 5 === 3 ? gc : at;
      const [c1, c2] = pair === at ? ['#2a9d8f', '#e9c46a'] : ['#8338ec', '#fb8500'];
      pair.push(line(a, m, c1, { sw: 5 }), line(m, b, c2, { sw: 5 }));
    }
    VL.models.add('dna', {
      title: 'DNA',
      camera: { yaw: -0.3, pitch: 0.15, dist: 12 },
      turn: false,
      parts: {
        backbone: { name: 'שלד סוכר־זרחה', objects: [tube(A, '#3a86ff', 6), tube(B, '#ff6b6b', 6)], pin: A[20] },
        at_pairs: { name: 'זוגות A–T', objects: at, pin: at[0].to },
        gc_pairs: { name: 'זוגות G–C', objects: gc, pin: gc[0].to },
      },
    });
  }

  // ---- flowering plant: flower, leaves, stem, roots, soil
  {
    const petals = Array.from({ length: 6 }, (_, i) => {
      const t = (i / 6) * Math.PI * 2;
      return ball([0.42 * Math.cos(t), 2.3, 0.42 * Math.sin(t)], 0.3, '#ff70a6');
    });
    const root = (pts) => tube(pts, '#9c6644', 3);
    VL.models.add('plant', {
      title: 'צמח',
      camera: { yaw: -0.4, pitch: 0.22, dist: 12 },
      parts: {
        flower: { name: 'פרח', objects: [...petals, ball([0, 2.35, 0], 0.26, '#ffd166')], pin: [0, 2.6, 0] },
        leaves: {
          name: 'עלים',
          objects: [box([0.75, 0.6, 0], [1.3, 0.05, 0.5], '#40916c'), box([-0.7, -0.1, 0.1], [1.2, 0.05, 0.45], '#52b788'), box([0.1, 1.2, 0.6], [0.45, 0.05, 1.1], '#2d6a4f')],
          pin: [1.2, 0.6, 0],
        },
        stem: { name: 'גבעול', objects: [cyl([0, 0.35, 0], 0.11, 3.9, '#52b788', { sides: 12 })], pin: [0, -0.6, 0.1] },
        roots: {
          name: 'שורשים',
          objects: [root([[0, -1.6, 0], [0.5, -2.3, 0.2], [0.9, -2.8, 0.1]]), root([[0, -1.6, 0], [-0.4, -2.2, -0.2], [-0.9, -2.7, 0]]), root([[0, -1.6, 0], [0.05, -2.5, 0.4], [0.2, -3.0, 0.5]]), root([[0.5, -2.3, 0.2], [0.75, -2.4, 0.7]])],
          pin: [0.5, -2.3, 0.2],
        },
        soil: { name: 'קרקע', objects: [box([0, -2.35, 0], [4.2, 1.5, 2.6], '#7f5539', { opacity: 0.25, zb: -1 })], pin: [-1.6, -1.7, 1.0] },
      },
    });
  }
})();
