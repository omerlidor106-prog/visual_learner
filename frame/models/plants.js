// Ready-made 3D models, family "צמחים" (plants): plant, flower, tree, seed_germination.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('plants', 'צמחים');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


  // ---- flowering plant: flower, leaves, stem, roots, soil
  {
    const petals = Array.from({ length: 6 }, (_, i) => {
      const t = (i / 6) * Math.PI * 2;
      return egg([0.45 * Math.cos(t), 2.32, 0.45 * Math.sin(t)], [0.34, 0.1, 0.22], '#ff70a6', { mat: 'soft', tilt: [0, -t, 0.25] });
    });
    const root = (pts) => tube(pts, '#9c6644', 0, { w: 0.05, mat: 'soft' });
    VL.models.add('plant', {
      title: 'צמח',
      words: ['צמח', 'צמחים', 'פוטוסינתזה', 'הטמעה', 'שורש', 'גבעול', 'עלי הצמח', 'plant', 'photosynthesis', 'root', 'stem'],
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
      words: ['פרח', 'פרחים', 'האבקה', 'אבקן', 'עלי כותרת', 'flower', 'pollination', 'petal', 'stamen', 'pistil'],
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

  // ---- a tree: the crown of leaves, branches, trunk and bark, roots under the ground, fruit, the air it takes and gives
  {
    const crown = [[0, 2.4, 0, 1.2], [-0.9, 2.0, 0.3, 0.85], [0.95, 2.05, -0.2, 0.9], [0.2, 3.05, -0.3, 0.8], [-0.3, 2.2, -0.8, 0.8], [0.4, 2.0, 0.8, 0.75]].map(([x, y, z, r], i) => ball([x, y, z], r, i % 2 ? '#40916c' : '#52b788', { mat: 'soft' }));
    const roots = [[1.3, -2.0, 0.3], [-1.2, -1.9, 0.5], [0.3, -2.4, -0.9], [-0.5, -2.3, -0.7], [0.9, -2.2, 1.0]].map((p) => tube([[0, -1.2, 0], [p[0] * 0.4, -1.5, p[2] * 0.4], p], '#9c6644', 0, { w: 0.06, mat: 'matte' }));
    VL.models.add('tree', {
      title: 'עץ',
      words: ['עץ', 'עצים', 'יער', 'יערות', 'גזע', 'ענפים', 'צמרת', 'קליפה', 'tree', 'trees', 'forest', 'trunk', 'branches', 'פרי', 'פירות'],
      camera: { yaw: -0.4, pitch: 0.15, dist: 12 },
      turn: false,
      parts: {
        crown: { name: 'צמרת ועלים', objects: crown, pin: [0.2, 3.7, 0] },
        branches: { name: 'ענפים', objects: [rod([0, 0.9, 0], [-0.9, 1.9, 0.3], 0.1, '#7f5539', { mat: 'matte' }), rod([0, 1.1, 0], [0.9, 1.95, -0.2], 0.1, '#7f5539', { mat: 'matte' }), rod([0, 1.4, 0], [0.3, 2.6, -0.3], 0.09, '#7f5539', { mat: 'matte' })], pin: [-0.6, 1.55, 0.3] },
        trunk: { name: 'גזע וקליפה', objects: [cyl([0, -0.15, 0], 0.32, 2.3, '#7f5539', { r2: 0.22, mat: 'matte', sides: 18 })], pin: [0.3, -0.3, 0.2] },
        roots: { name: 'שורשים', objects: roots, pin: [1.3, -2.0, 0.3] },
        ground: { name: 'אדמה', objects: [box([0, -1.75, 0], [4.4, 1.2, 3.0], '#b08968', { mat: 'matte', opacity: 0.4, zb: 1 }), box([0, -1.15, 0], [4.4, 0.04, 3.0], '#74c69d', { mat: 'matte', opacity: 0.8 })], pin: [-2.0, -1.5, 1.4] },
        fruit: { name: 'פירות', objects: [[-0.6, 1.6, 1.0], [0.9, 1.5, 0.7], [0.3, 2.3, 1.15], [-1.2, 2.0, 0.9]].map((p) => ball(p, 0.13, '#e63946', { mat: 'glossy' })), pin: [0.9, 1.5, 0.8] },
        air: { name: 'פחמן דו־חמצני נכנס, חמצן יוצא', objects: [flow([[-3.0, 3.2, 0.5], [-2.0, 2.8, 0.4], [-1.2, 2.5, 0.3]], 4, '#adb5bd', { r: 0.07, speed: 0.1 }), flow([[1.2, 2.6, 0.2], [2.1, 3.0, 0.3], [3.0, 3.4, 0.4]], 4, '#4cc9f0', { r: 0.07, speed: 0.1 })], pin: [2.6, 3.3, 0.4] },
      },
    });
  }

  // ---- a seed sprouting, in four stages side by side: the seed in the soil, the first root, the first leaves, a young plant
  {
    const xs = [-2.4, -0.8, 0.8, 2.4];
    VL.models.add('seed_germination', {
      title: 'נביטת זרע',
      words: ['נביטה', 'זרע', 'זרעים', 'נבט', 'שתיל', 'פסיגים', 'עלי פסיג', 'germination', 'seed', 'seeds', 'seedling', 'sprout', 'צמיחה'],
      camera: { yaw: -0.15, pitch: 0.2, dist: 11 },
      turn: false,
      parts: {
        soil: { name: 'אדמה', objects: [box([0, -0.9, 0], [6.4, 1.6, 1.4], '#9c6644', { mat: 'matte', opacity: 0.28, zb: 1 }), box([0, -0.1, 0], [6.4, 0.03, 1.4], '#6f4518', { mat: 'matte', opacity: 0.8 })], pin: [-3.1, -1.3, 0.7] },
        seed: { name: 'זרע וקליפת הזרע', objects: xs.slice(0, 2).map((x) => egg([x, -0.7, 0], [0.28, 0.2, 0.2], '#d4a373', { mat: 'glossy' })), pin: [xs[0], -0.55, 0.2] },
        root: { name: 'שורשון', objects: xs.slice(1).map((x, i) => tube([[x, -0.7, 0], [x + 0.05, -1.05 - i * 0.1, 0], [x - 0.02, -1.4 - i * 0.12, 0]], '#f1e9da', 0, { w: 0.03 + i * 0.01 })), pin: [xs[1], -1.2, 0.1] },
        shoot: { name: 'נבטון (גבעול)', objects: xs.slice(2).map((x, i) => tube([[x, -0.65, 0], [x + 0.1, -0.1, 0], [x, 0.4 + i * 0.6, 0]], '#80b918', 0, { w: 0.04 + i * 0.015 })), pin: [xs[2] + 0.1, 0.1, 0.1] },
        cotyledons: { name: 'עלי פסיג', objects: xs.slice(2).flatMap((x, i) => [1, -1].map((s) => egg([x + s * 0.22, 0.45 + i * 0.45, 0], [0.24, 0.05, 0.13], '#a7c957', { mat: 'soft', tilt: [0, 0, s * 0.35] }))), pin: [xs[2] + 0.25, 0.5, 0.1] },
        leaves: { name: 'עלים אמיתיים', objects: [1, -1].map((s) => egg([xs[3] + s * 0.3, 1.45, 0], [0.38, 0.05, 0.2], '#2b9348', { mat: 'soft', tilt: [0, s * 0.4, s * 0.5] })), pin: [xs[3] + 0.4, 1.6, 0] },
        water: { name: 'מים', objects: [flow([[-3.0, 1.6, 0.3], [-2.6, 0.6, 0.3], [-2.4, -0.5, 0.2]], 4, '#4cc9f0', { r: 0.06, speed: 0.12 })], pin: [-2.9, 1.3, 0.3] },
      },
    });
  }
})();
