// Ready-made 3D models, family "צמחים" (plants): plant, flower.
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
})();
