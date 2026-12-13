// Ready-made 3D models, biology: an animal cell, a DNA double helix and a flowering plant.
// Each part has a Hebrew name and the shapes it is made of (see frame/model-kit.js).
(function () {
  const { ball, box, cyl, egg, rod, tube, line, flow, helix, scatter } = VL.models.make;

  // ---- animal cell: membrane, nucleus, nucleolus, mitochondria, ribosomes, ER, Golgi
  {
    const mito = (at) => [
      egg(at, [0.6, 0.26, 0.26], '#f4845f', { mat: 'soft' }),
      tube(Array.from({ length: 13 }, (_, i) => [at[0] - 0.45 + i * 0.075, at[1] + 0.12 * Math.sin(i * 1.6), at[2] + 0.22]), '#c44536', 0, { w: 0.025, zb: 0.3 }),
    ];
    const ribo = scatter(26, 1.4, 2.5, 3, 0.8).map((p) => ball(p, 0.07, '#264653', { mat: 'glossy' }));
    const er = [0, 1, 2].map((i) => tube(VL.models.make.ring([-0.3, 0.2 - i * 0.12, 0], 1.25 + i * 0.18, 0.25, 0, 40, 0.3 + i * 0.4, 3.2 + i * 0.4)
      .map((p, j) => [p[0], p[1] + 0.08 * Math.sin(j * 1.3), p[2]]), '#4cc9f0', 0, { w: 0.05, mat: 'soft', opacity: 0.85 }));
    const golgi = [0, 1, 2, 3].map((i) => tube(VL.models.make.ring([1.25, -0.7 + i * 0.16, 0.6], 0.55 - i * 0.05, 0, 0, 16, 2.2, 4.1), '#ffb703', 0, { w: 0.07, mat: 'soft' }));
    VL.models.add('cell', {
      title: 'תא בעל חיים',
      camera: { yaw: -0.4, pitch: 0.3, dist: 12 },
      parts: {
        membrane: { name: 'קרום התא', objects: [ball([0, 0, 0], 2.9, '#74c69d', { mat: 'glass', opacity: 0.28, zb: -1 }), ball([0, 0, 0], 2.82, '#d8f3dc', { opacity: 0.12, zb: -1.2 })], pin: [-2.0, 2.0, 0.5], label: [-2.6, 2.7, 0.6] },
        nucleus: { name: 'גרעין', objects: [ball([-0.3, 0.2, 0], 1.0, '#7b61c9', { mat: 'soft', opacity: 0.9 })], pin: [-0.6, 0.8, 0.4] },
        nucleolus: { name: 'גרעינון', objects: [ball([-0.15, 0.35, 0.72], 0.34, '#3c2a7a', { mat: 'soft' })] },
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
      pair.push(rod(a, m, 0.09, c1, { mat: 'glossy' }), rod(m, b, 0.09, c2, { mat: 'glossy' }));
    }
    VL.models.add('dna', {
      title: 'DNA',
      camera: { yaw: -0.3, pitch: 0.15, dist: 12 },
      turn: false,
      ground: false,
      parts: {
        backbone: { name: 'שלד סוכר־זרחה', objects: [tube(A, '#3a86ff', 0, { w: 0.16, mat: 'glossy' }), tube(B, '#ff6b6b', 0, { w: 0.16, mat: 'glossy' })], pin: A[20] },
        at_pairs: { name: 'זוגות A–T', objects: at, pin: at[0].to },
        gc_pairs: { name: 'זוגות G–C', objects: gc, pin: gc[0].to },
      },
    });
  }

  // ---- flowering plant: flower, leaves, stem, roots, soil
  {
    const petals = Array.from({ length: 6 }, (_, i) => {
      const t = (i / 6) * Math.PI * 2;
      return egg([0.45 * Math.cos(t), 2.32, 0.45 * Math.sin(t)], [0.34, 0.1, 0.22], '#ff70a6', { mat: 'soft', tilt: [0, -t, 0.25] });
    });
    const root = (pts) => tube(pts, '#9c6644', 0, { w: 0.05, mat: 'soft' });
    VL.models.add('plant', {
      title: 'צמח',
      camera: { yaw: -0.4, pitch: 0.22, dist: 12 },
      parts: {
        flower: { name: 'פרח', objects: [...petals, ball([0, 2.38, 0], 0.24, '#ffd166', { mat: 'soft' })], pin: [0, 2.6, 0] },
        leaves: {
          name: 'עלים',
          objects: [
            egg([0.7, 0.65, 0], [0.65, 0.05, 0.26], '#40916c', { mat: 'soft', tilt: [0, 0, 0.3] }),
            egg([-0.65, -0.05, 0.1], [0.6, 0.05, 0.24], '#52b788', { mat: 'soft', tilt: [0, 0, -0.3] }),
            egg([0.1, 1.25, 0.6], [0.24, 0.05, 0.56], '#2d6a4f', { mat: 'soft', tilt: [0.3, 0, 0] }),
            rod([0.7, 0.62, 0.02], [1.25, 0.8, 0.02], 0.015, '#95d5b2'), rod([-0.65, -0.08, 0.12], [-1.2, -0.27, 0.12], 0.015, '#95d5b2'),
          ],
          pin: [1.2, 0.6, 0],
        },
        stem: { name: 'גבעול', objects: [rod([0, -1.6, 0], [0, 2.3, 0], 0.1, '#52b788', { mat: 'soft' })], pin: [0, -0.6, 0.1] },
        roots: {
          name: 'שורשים',
          objects: [root([[0, -1.6, 0], [0.5, -2.3, 0.2], [0.9, -2.8, 0.1]]), root([[0, -1.6, 0], [-0.4, -2.2, -0.2], [-0.9, -2.7, 0]]), root([[0, -1.6, 0], [0.05, -2.5, 0.4], [0.2, -3.0, 0.5]]), root([[0.5, -2.3, 0.2], [0.75, -2.4, 0.7]])],
          pin: [0.5, -2.3, 0.2],
        },
        water: { name: 'מים ומינרלים', objects: [flow([[0.9, -2.8, 0.1], [0.5, -2.3, 0.2], [0, -1.6, 0.05], [0, 0.5, 0.12], [0.6, 0.66, 0.05]], 6, '#48cae4', { r: 0.06, speed: 0.1 })], pin: [0.05, -0.3, 0.15] },
        light: { name: 'אור השמש', objects: [-0.6, 0.2].map((z) => flow([[3.3, 3.4, z], [0.9, 0.9, z]], 3, '#ffd60a', { r: 0.06, speed: 0.15, mat: 'glow' })), pin: [2.6, 2.7, 0] },
        soil: { name: 'קרקע', objects: [box([0, -2.35, 0], [4.2, 1.5, 2.6], '#7f5539', { mat: 'matte', opacity: 0.3, zb: -1 }), ...scatter(10, 0.3, 1.6, 5, 0.4).map((p) => ball([p[0] * 1.2, -2.35 + p[1], p[2] * 0.8], 0.08, '#5e3b22', { opacity: 0.6 }))], pin: [-1.6, -1.7, 1.0] },
      },
    });
  }

  // ---- the parts of a flower (cut open): petals, sepals, the stamens (anther on a filament),
  // the pistil (stigma, style, ovary with its ovules), the stalk, and pollen on its way
  {
    const petals = Array.from({ length: 5 }, (_, i) => {
      const t = (i / 5) * Math.PI * 2 + 0.3;
      return egg([1.0 * Math.cos(t), 0.55, 1.0 * Math.sin(t)], [0.75, 0.09, 0.45], '#f15bb5', { mat: 'soft', tilt: [0, -t, 0.45], opacity: 0.85 });
    });
    const sepals = Array.from({ length: 5 }, (_, i) => {
      const t = (i / 5) * Math.PI * 2 + 0.93;
      return egg([0.62 * Math.cos(t), -0.05, 0.62 * Math.sin(t)], [0.45, 0.06, 0.2], '#40916c', { mat: 'soft', tilt: [0, -t, -0.5] });
    });
    const stamens = [], anthers = [];
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * Math.PI * 2, top = [0.55 * Math.cos(t), 1.7, 0.55 * Math.sin(t)];
      stamens.push(rod([0.18 * Math.cos(t), 0.3, 0.18 * Math.sin(t)], top, 0.025, '#fcbf49'));
      anthers.push(egg(top, [0.08, 0.15, 0.08], '#f77f00', { mat: 'soft' }));
    }
    VL.models.add('flower', {
      title: 'מבנה הפרח',
      camera: { yaw: -0.35, pitch: 0.35, dist: 9.5 },
      parts: {
        petals: { name: 'עלי כותרת', objects: petals, pin: petals[1].at },
        sepals: { name: 'עלי גביע', objects: sepals, pin: sepals[3].at },
        filament: { name: 'זיר', objects: stamens, pin: [0.4, 1.1, 0.25] },
        anther: { name: 'מאבק', objects: anthers, pin: anthers[0].at },
        stigma: { name: 'צלקת', objects: [egg([0, 2.1, 0], [0.2, 0.09, 0.2], '#9b5de5', { mat: 'soft' })], pin: [0, 2.2, 0] },
        style: { name: 'עמוד עלי', objects: [rod([0, 0.75, 0], [0, 2.05, 0], 0.06, '#c77dff', { mat: 'soft' })], pin: [0, 1.4, 0.06] },
        ovary: { name: 'שחלה', objects: [egg([0, 0.45, 0], [0.32, 0.38, 0.32], '#80ed99', { mat: 'glass', opacity: 0.6 }), ...[[-0.1, 0.4, 0.1], [0.1, 0.5, -0.05], [0.02, 0.32, -0.12]].map((p) => ball(p, 0.07, '#ffd166', { zb: 0.5 }))], pin: [0.3, 0.4, 0.2] },
        stalk: { name: 'עוקץ', objects: [rod([0, -2.2, 0], [0, 0.05, 0], 0.11, '#52b788', { mat: 'soft' }), egg([0, 0.08, 0], [0.32, 0.14, 0.32], '#52b788', { mat: 'soft' })], pin: [0, -1.2, 0.1] },
        pollen: { name: 'אבקה', objects: [flow([[0.55, 1.75, 0], [0.9, 2.6, 0.5], [0.3, 2.7, 0.2], [0, 2.15, 0]], 5, '#ffbe0b', { r: 0.05, speed: 0.15 })], pin: [0.9, 2.6, 0.5] },
      },
    });
  }
})();
