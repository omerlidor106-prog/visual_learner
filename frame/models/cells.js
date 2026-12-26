// Ready-made 3D models, family "תאים וגנטיקה" (cells): animal cell, dna, neuron, plant cell, bacterium, virus.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('cells', 'תאים וגנטיקה');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;
  const PI = Math.PI;
  const soft = (more) => ({ mat: 'soft', ...more });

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
      words: ['תא', 'תאים', 'מיטוכונדריה', 'גרעין התא', 'אברונים', 'cell', 'mitochondria', 'organelle', 'ריבוזום'],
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
      words: ['DNA', 'דנ\"א', 'גנים', 'גן', 'סליל כפול', 'תורשה', 'גנטיקה', 'כרומוזום', 'gene', 'genetics', 'double helix'],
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
      words: ['נוירון', 'תא עצב', 'עצבים', 'אקסון', 'דנדריט', 'סינפסה', 'neuron', 'nerve', 'axon', 'synapse', 'מערכת העצבים'],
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

  // ---- a plant cell: cell wall, membrane, the big vacuole, chloroplasts, nucleus, mitochondria, cytoplasm
  {
    const chloro = [[-1.1, 0.5, 0.4], [1.0, 0.7, -0.3], [-0.9, -0.7, -0.2], [1.1, -0.6, 0.4], [0.1, 0.95, 0.5], [-0.2, -1.0, 0.5]].map((p, i) => egg(p, [0.32, 0.17, 0.2], '#2b9348', soft({ tilt: [0, 0, i * 0.7] })));
    VL.models.add('plant_cell', {
      title: 'תא צמחי',
      words: ['תא צמחי', 'תאי צמח', 'דופן התא', 'כלורופלסט', 'כלורופלסטים', 'חלולית', 'plant cell', 'cell wall', 'chloroplast', 'vacuole', 'כלורופיל'],
      camera: { yaw: -0.45, pitch: 0.45, dist: 9 },
      ground: false,
      parts: {
        cell_wall: { name: 'דופן התא', objects: [box([0, 0, 0], [3.4, 2.6, 1.6], '#95d5b2', { mat: 'matte', opacity: 0.35, zb: -2 })], pin: [1.7, 1.0, 0.8] },
        membrane: { name: 'קרום התא', objects: [box([0, 0, 0], [3.15, 2.35, 1.4], '#d8f3dc', { mat: 'soft', opacity: 0.35, zb: -1 })], pin: [-1.55, 1.0, 0.7] },
        vacuole: { name: 'חלולית', objects: [egg([0.15, 0, -0.1], [0.95, 0.65, 0.5], '#90e0ef', { mat: 'glass', opacity: 0.6 })], pin: [0.4, 0.2, 0.4] },
        chloroplasts: { name: 'כלורופלסטים', objects: chloro, pin: [-1.1, 0.5, 0.6] },
        nucleus: { name: 'גרעין', objects: [ball([1.05, 0.45, 0.2], 0.38, '#7b2cbf', soft()), ball([1.1, 0.5, 0.45], 0.12, '#3c096c', soft())], pin: [1.05, 0.8, 0.4] },
        mitochondria: { name: 'מיטוכונדריה', objects: [[-0.5, -0.75, 0.45], [0.65, -0.85, -0.2]].map((p) => egg(p, [0.24, 0.12, 0.12], '#f77f00', soft())), pin: [-0.5, -0.75, 0.6] },
        cytoplasm: { name: 'ציטופלסמה', objects: scatter(30, 0.3, 1.3, 5, 0.7).map((p) => ball([p[0] * 1.1, p[1] * 0.9, p[2] * 0.4], 0.035, '#52b788', { opacity: 0.6 })), pin: [-1.3, -0.4, 0.5] },
      },
    });
  }

  // ---- a bacterium: capsule, cell wall and membrane, the DNA loop, plasmid, ribosomes, flagellum, pili
  {
    const dna = Array.from({ length: 40 }, (_, i) => { const t = (i / 39) * PI * 2; return [0.7 * Math.cos(t) + 0.12 * Math.sin(t * 5), 0.25 * Math.sin(t) + 0.1 * Math.cos(t * 4), 0.1 * Math.sin(t * 3)]; });
    const tail = Array.from({ length: 30 }, (_, i) => [-1.75 - i * 0.07, 0.15 * Math.sin(i * 0.7), 0.05 * Math.cos(i * 0.7)]);
    VL.models.add('bacterium', {
      title: 'חיידק',
      words: ['חיידק', 'חיידקים', 'בקטריה', 'בקטריות', 'מיקרואורגניזם', 'שוטון', 'אנטיביוטיקה', 'bacteria', 'bacterium', 'microorganism', 'flagellum', 'פרוקריוטי', 'זיהום'],
      camera: { yaw: -0.3, pitch: 0.35, dist: 8 },
      ground: false,
      parts: {
        capsule: { name: 'קופסית', objects: [egg([0, 0, 0], [1.75, 0.68, 0.68], '#ffd6a5', { mat: 'glass', opacity: 0.25, zb: -2 })], pin: [-0.6, 0.65, 0.3] },
        wall: { name: 'דופן ומעטפת', objects: [egg([0, 0, 0], [1.6, 0.58, 0.58], '#f4a261', { mat: 'soft', opacity: 0.4, zb: -1 })], pin: [1.2, 0.4, 0.3] },
        dna: { name: 'DNA (נוקלאואיד)', objects: [tube(dna, '#7b2cbf', 0, { w: 0.035 })], pin: [0.5, 0.2, 0.1] },
        plasmid: { name: 'פלסמיד', objects: [tube(ring([0.9, -0.2, 0.2], 0.14, PI / 2, 0, 16), '#e63946', 0, { w: 0.03 })], pin: [0.9, -0.05, 0.25] },
        ribosomes: { name: 'ריבוזומים', objects: scatter(22, 0.2, 0.48, 9).map((p) => ball([p[0] * 2.7, p[1], p[2]], 0.04, '#3a0ca3')), pin: [-0.9, -0.2, 0.3] },
        flagellum: { name: 'שוטון', objects: [tube(tail, '#bc6c25', 0, { w: 0.03 })], pin: [-3.0, 0.1, 0] },
        pili: { name: 'שערונים', objects: Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * PI * 2; return rod([0.9 * Math.cos(t), 0.6 * Math.sin(t), 0.2], [1.15 * Math.cos(t), 0.85 * Math.sin(t), 0.25], 0.012, '#bc6c25'); }), pin: [0.95, 0.75, 0.25] },
      },
    });
  }

  // ---- a virus: the outer envelope, spike proteins, the shell of proteins, the genetic material inside
  {
    const spikes = [];
    const dirs = Array.from({ length: 30 }, (_, i) => { const y = 1 - (2 * i + 1) / 30, r = Math.sqrt(1 - y * y), t = i * 2.39996; return [r * Math.cos(t), y, r * Math.sin(t)]; }); // evenly round the ball
    for (const d of dirs) spikes.push(rod(d.map((v) => v * 1.0), d.map((v) => v * 1.35), 0.04, '#e63946'), ball(d.map((v) => v * 1.4), 0.1, '#e63946', { mat: 'soft' }));
    VL.models.add('virus', {
      title: 'נגיף (וירוס)',
      words: ['נגיף', 'נגיפים', 'וירוס', 'וירוסים', 'קורונה', 'שפעת', 'חיסון', 'הדבקה', 'virus', 'viruses', 'coronavirus', 'vaccine', 'infection', 'מגפה'],
      camera: { yaw: -0.4, pitch: 0.3, dist: 7 },
      ground: false,
      parts: {
        envelope: { name: 'מעטפת', objects: [ball([0, 0, 0], 1.0, '#a8dadc', { mat: 'soft', opacity: 0.55, zb: -1 })], pin: [-0.7, -0.7, 0.3] },
        spikes: { name: 'חלבוני זיז (ספייק)', objects: spikes, pin: dirs[5].map((v) => v * 1.4) },
        capsid: { name: 'קופסית חלבונית', objects: [ball([0, 0, 0], 0.62, '#457b9d', { mat: 'matte', opacity: 0.5 })], pin: [0.45, -0.4, 0.3] },
        genome: { name: 'חומר תורשתי (RNA)', objects: [tube(helix(0.25, -0.45, 0.45, 4).map((p) => [p[0], p[1], p[2]]), '#ffb703', 0, { w: 0.04 })], pin: [0, 0.4, 0.2] },
      },
    });
  }
})();
