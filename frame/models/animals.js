// Ready-made 3D models, family "בעלי חיים" (animals): fish, bird, bee (an insect), the butterfly's life cycle.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
// Bodies are soft egg shapes (`mat: 'soft'`) so animals look rounded and alive.
(function () {
  VL.models.family('animals', 'בעלי חיים');
  const { ball, box, cyl, egg, rod, tube, flow, arrow, ring } = VL.models.make;
  const PI = Math.PI;
  const soft = (more) => ({ mat: 'soft', ...more });

  // ---- a fish: body and scales, head and mouth, eye, gills, fins, tail, the side line, bubbles
  {
    const scales = [];
    for (let i = 0; i < 6; i++) for (let j = -1; j <= 1; j++) scales.push(egg([-0.9 + i * 0.3, j * 0.22, 0.33 - Math.abs(j) * 0.06 - Math.abs(i - 2.5) * 0.02], [0.12, 0.09, 0.03], '#fcbf49', { mat: 'glossy', opacity: 0.7 }));
    VL.models.add('fish', {
      title: 'דג',
      words: ['דג', 'דגים', 'זימים', 'סנפיר', 'סנפירים', 'קשקשים', 'fish', 'gills', 'fin', 'fins', 'בעלי חיים ימיים', 'ים'],
      camera: { yaw: -0.25, pitch: 0.2, dist: 8 },
      ground: false,
      parts: {
        body: { name: 'גוף וקשקשים', objects: [egg([0, 0, 0], [1.7, 0.75, 0.38], '#f8961e', soft()), ...scales], pin: [-0.3, 0.45, 0.3] },
        head: { name: 'ראש ופה', objects: [egg([1.35, -0.05, 0], [0.55, 0.52, 0.34], '#f3722c', soft()), egg([1.85, -0.15, 0], [0.1, 0.06, 0.12], '#9d0208', soft())], pin: [1.85, -0.15, 0.1] },
        eye: { name: 'עין', objects: [ball([1.45, 0.15, 0.3], 0.13, '#ffffff', { mat: 'glossy' }), ball([1.49, 0.15, 0.4], 0.07, '#03071e', { mat: 'glossy' })], pin: [1.47, 0.17, 0.4] },
        gills: { name: 'זימים', objects: [0, 1, 2].map((i) => tube(ring([1.05 - i * 0.08, -0.05, 0.22], 0.38 - i * 0.05, PI / 2, 0, 16, -1.1, 1.1).map((p) => [p[0], p[1], 0.3 - i * 0.02]), '#9d0208', 0, { w: 0.025 })), pin: [1.05, -0.05, 0.32] },
        fins: { name: 'סנפירים', objects: [cyl([-0.1, 0.85, 0], 0.55, 0.05, '#f94144', { axis: 'z', sides: 3, rot: PI / 2, mat: 'soft', opacity: 0.85 }), egg([0.7, -0.35, 0.35], [0.4, 0.12, 0.05], '#f94144', soft({ opacity: 0.85, tilt: [0, 0, -0.5] })), cyl([-0.2, -0.75, 0], 0.35, 0.05, '#f94144', { axis: 'z', sides: 3, rot: -PI / 2, mat: 'soft', opacity: 0.85 })], pin: [-0.1, 1.1, 0] },
        tail: { name: 'סנפיר זנב', objects: [box([-1.95, 0.35, 0], [0.7, 0.18, 0.05], '#f94144', soft({ tilt: [0, 0, -0.7], opacity: 0.9 })), box([-1.95, -0.35, 0], [0.7, 0.18, 0.05], '#f94144', soft({ tilt: [0, 0, 0.7], opacity: 0.9 })), egg([-1.6, 0, 0], [0.3, 0.25, 0.15], '#f8961e', soft())], pin: [-2.2, 0.55, 0] },
        lateral_line: { name: 'קו צדי', objects: [tube(Array.from({ length: 15 }, (_, i) => [-1.4 + i * 0.18, 0.05 + 0.08 * Math.sin(i / 3), 0.37 - Math.abs(i - 7) * 0.012]), '#6a040f', 0, { w: 0.015 })], pin: [-0.4, 0.1, 0.38] },
        bubbles: { name: 'בועות (נשימה)', objects: [flow([[1.95, -0.1, 0], [2.2, 0.5, 0], [2.3, 1.2, 0], [2.2, 1.9, 0]], 5, '#caf0f8', { r: 0.08, speed: 0.08, mat: 'glass', opacity: 0.7 })], pin: [2.25, 1.4, 0] },
      },
    });
  }

  // ---- a bird: head and beak, eye, body, wings and feathers, tail, legs and claws, the branch
  VL.models.add('bird', {
    title: 'ציפור',
    words: ['ציפור', 'ציפורים', 'עוף', 'עופות', 'נוצות', 'כנפיים', 'מקור', 'bird', 'birds', 'feathers', 'wings', 'beak', 'קן'],
    camera: { yaw: -0.4, pitch: 0.2, dist: 8 },
    turn: false,
    parts: {
      head: { name: 'ראש', objects: [ball([1.05, 0.95, 0], 0.48, '#3a86ff', soft())], pin: [1.0, 1.4, 0] },
      beak: { name: 'מקור', objects: [cyl([1.65, 0.9, 0], 0.13, 0.45, '#ffb703', { axis: 'x', r2: 0, mat: 'glossy', sides: 14 })], pin: [1.85, 0.9, 0] },
      eye: { name: 'עין', objects: [ball([1.3, 1.08, 0.33], 0.09, '#03071e', { mat: 'glossy' }), ball([1.3, 1.08, -0.33], 0.09, '#03071e', { mat: 'glossy' })], pin: [1.32, 1.1, 0.4] },
      body: { name: 'גוף', objects: [egg([0, 0.2, 0], [1.05, 0.7, 0.6], '#3a86ff', soft({ tilt: [0, 0, -0.35] })), egg([0.3, -0.05, 0], [0.7, 0.5, 0.5], '#e5ecf4', soft({ tilt: [0, 0, -0.35] }))], pin: [0.35, -0.3, 0.45] },
      wings: { name: 'כנפיים ונוצות', objects: [egg([-0.15, 0.3, 0.58], [0.95, 0.45, 0.12], '#023e8a', soft({ tilt: [0, 0.15, -0.35] })), egg([-0.15, 0.3, -0.58], [0.95, 0.45, 0.12], '#023e8a', soft({ tilt: [0, -0.15, -0.35] })), ...[0, 1, 2].map((i) => box([-0.75 - i * 0.12, 0.2 + i * 0.08, 0.62], [0.5, 0.1, 0.04], '#03045e', soft({ tilt: [0, 0, -0.5] })))], pin: [-0.4, 0.5, 0.7] },
      tail: { name: 'זנב', objects: [-0.15, 0, 0.15].map((z) => box([-1.35, -0.2, z], [0.9, 0.08, 0.16], '#023e8a', soft({ tilt: [0, z * 1.5, 0.45] }))), pin: [-1.7, -0.35, 0] },
      legs: { name: 'רגליים וטפרים', objects: [0.15, -0.15].flatMap((z) => [rod([0.2, -0.45, z], [0.25, -0.95, z], 0.04, '#e76f51'), ...[-0.4, 0, 0.4].map((a) => rod([0.25, -0.95, z], [0.25 + 0.25 * Math.cos(a), -1.0, z + 0.25 * Math.sin(a)], 0.025, '#e76f51'))]), pin: [0.25, -0.8, 0.2] },
      branch: { name: 'ענף', objects: [rod([-1.8, -1.05, 0], [2.0, -1.0, 0.1], 0.09, '#7f5539', { mat: 'matte' }), egg([1.7, -0.85, 0.2], [0.25, 0.08, 0.14], '#52b788', soft())], pin: [-1.5, -1.05, 0] },
    },
  });

  // ---- a bee (an insect): head, thorax and abdomen, compound eyes, antennae, six legs, two pairs of wings, the sting
  {
    const legs = [];
    for (const z of [1, -1]) for (const [x, a] of [[0.25, 0.5], [0, 0], [-0.25, -0.5]]) {
      const knee = [x + 0.35 * Math.sin(a), -0.15, z * 0.55], foot = [x + 0.6 * Math.sin(a), -0.75, z * 0.75];
      legs.push(rod([x, -0.1, z * 0.2], knee, 0.035, '#212529'), rod(knee, foot, 0.03, '#212529'));
    }
    VL.models.add('insect', {
      title: 'חרק (דבורה)',
      words: ['חרק', 'חרקים', 'דבורה', 'דבורים', 'נמלה', 'מחושים', 'בית חזה', 'insect', 'insects', 'bee', 'ant', 'antenna', 'האבקה', 'דבש'],
      camera: { yaw: -0.5, pitch: 0.4, dist: 7 },
      parts: {
        head: { name: 'ראש', objects: [ball([0.75, 0.1, 0], 0.3, '#3d2c1e', soft())], pin: [0.8, 0.4, 0] },
        eyes: { name: 'עיניים מורכבות', objects: [egg([0.85, 0.15, 0.2], [0.13, 0.2, 0.1], '#03071e', { mat: 'glossy' }), egg([0.85, 0.15, -0.2], [0.13, 0.2, 0.1], '#03071e', { mat: 'glossy' })], pin: [0.88, 0.2, 0.3] },
        antennae: { name: 'מחושים', objects: [0.12, -0.12].map((z) => tube([[0.95, 0.3, z], [1.15, 0.65, z * 2], [1.45, 0.75, z * 3]], '#212529', 0, { w: 0.02 })), pin: [1.4, 0.75, 0.36] },
        thorax: { name: 'בית חזה', objects: [ball([0.2, 0.05, 0], 0.4, '#e09f3e', soft())], pin: [0.2, 0.5, 0] },
        abdomen: { name: 'בטן', objects: [egg([-0.75, -0.05, 0], [0.7, 0.45, 0.45], '#ffb703', soft({ tilt: [0, 0, 0.15] })), ...[-0.45, -0.75, -1.05].map((x) => egg([x, -0.03 + (x + 0.75) * -0.15, 0], [0.09, 0.44, 0.44], '#212529', soft()))], pin: [-0.8, 0.4, 0.2] },
        legs: { name: 'שש רגליים', objects: legs, pin: [0.5, -0.75, 0.6] },
        wings: { name: 'כנפיים', objects: [egg([-0.1, 0.55, 0.45], [0.7, 0.05, 0.3], '#e0fbfc', { mat: 'glass', opacity: 0.45, tilt: [0.4, 0.4, 0] }), egg([-0.1, 0.55, -0.45], [0.7, 0.05, 0.3], '#e0fbfc', { mat: 'glass', opacity: 0.45, tilt: [-0.4, -0.4, 0] }), egg([-0.35, 0.48, 0.35], [0.45, 0.04, 0.2], '#e0fbfc', { mat: 'glass', opacity: 0.4, tilt: [0.3, 0.6, 0] }), egg([-0.35, 0.48, -0.35], [0.45, 0.04, 0.2], '#e0fbfc', { mat: 'glass', opacity: 0.4, tilt: [-0.3, -0.6, 0] })], pin: [-0.2, 0.7, 0.7] },
        sting: { name: 'עוקץ', objects: [cyl([-1.5, -0.12, 0], 0.06, 0.3, '#212529', { axis: 'x', r2: 0, sides: 10 })], pin: [-1.6, -0.12, 0] },
      },
    });
  }

  // ---- the butterfly's life cycle (full metamorphosis): egg, caterpillar, chrysalis, butterfly, and the way round
  {
    const at = (t, r = 1.7) => [r * Math.cos(t), 0, r * Math.sin(t)];
    const P = { egg: at(PI / 2), larva: at(0), pupa: at(-PI / 2), adult: at(PI) };
    const wing = (c, side, up) => egg([c[0], c[1] + up, c[2] + side * 0.45], [0.5, 0.03, 0.42], up > 0 ? '#f77f00' : '#fcbf49', { mat: 'soft', tilt: [side * 0.5, 0, 0] });
    const leaf = (c) => egg([c[0], c[1] - 0.25, c[2]], [0.8, 0.05, 0.45], '#52b788', soft());
    const arc = (a, b) => ring([0, -0.1, 0], 1.7, 0, 0, 14, a, b);
    VL.models.add('butterfly_cycle', {
      title: 'מחזור החיים של הפרפר',
      words: ['פרפר', 'פרפרים', 'זחל', 'גולם', 'גלגול מלא', 'מטמורפוזה', 'butterfly', 'caterpillar', 'chrysalis', 'metamorphosis', 'life cycle', 'מחזור חיים'],
      camera: { yaw: -0.2, pitch: 0.7, dist: 9 },
      turn: false,
      parts: {
        egg: { name: 'ביצה', objects: [leaf(P.egg), ...[-0.12, 0, 0.12].map((dx) => ball([P.egg[0] + dx * 1.4, -0.1, P.egg[2] + (dx ? 0.1 : -0.08)], 0.11, '#fefae0', { mat: 'glossy' }))], pin: [P.egg[0], 0, P.egg[2]] },
        larva: { name: 'זחל', objects: [leaf(P.larva), ...Array.from({ length: 7 }, (_, i) => ball([P.larva[0] - 0.6 + i * 0.2, -0.02 + 0.05 * Math.sin(i), P.larva[2] + 0.15 * Math.sin(i * 0.9)], i === 6 ? 0.17 : 0.14, i % 2 ? '#80b918' : '#2b9348', soft()))], pin: [P.larva[0] + 0.45, 0.1, P.larva[2]] },
        pupa: { name: 'גולם', objects: [rod([P.pupa[0], 0.9, P.pupa[2]], [P.pupa[0], 1.6, P.pupa[2]], 0.05, '#7f5539', { mat: 'matte' }), egg([P.pupa[0], 0.4, P.pupa[2]], [0.27, 0.55, 0.27], '#90a955', soft())], pin: [P.pupa[0], 0.4, P.pupa[2] + 0.2] },
        adult: { name: 'פרפר בוגר', objects: [rod([P.adult[0] - 0.4, 0.3, P.adult[2]], [P.adult[0] + 0.4, 0.3, P.adult[2]], 0.07, '#212529'), wing([P.adult[0] + 0.12, 0.3, P.adult[2]], 1, 0.02), wing([P.adult[0] + 0.12, 0.3, P.adult[2]], -1, 0.02), wing([P.adult[0] - 0.25, 0.28, P.adult[2]], 1, -0.02), wing([P.adult[0] - 0.25, 0.28, P.adult[2]], -1, -0.02)], pin: [P.adult[0], 0.4, P.adult[2] + 0.6] },
        cycle: { name: 'מחזור החיים', objects: [[PI / 2 + 0.35, PI - 0.4], [0.35, PI / 2 - 0.35], [-PI / 2 + 0.35, -0.35], [PI + 0.4, 1.5 * PI - 0.35]].map(([a, b]) => tube(arc(b, a), '#6c757d', 0, { w: 0.03 })).concat([0.35, -PI / 2 + 0.35, PI + 0.4, PI / 2 + 0.35].map((t) => arrow(at(t + 0.12).map((v, i) => (i === 1 ? -0.1 : v)), at(t).map((v, i) => (i === 1 ? -0.1 : v)), '#6c757d', { w: 0.05 }))), pin: [1.41, -0.1, 1.41] },
      },
    });
  }
})();
