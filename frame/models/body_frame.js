// Ready-made 3D models, family "שלד, שרירים ושיניים" (body frame): skeleton, arm muscles, tooth.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('body_frame', 'שלד, שרירים ושיניים');
  const { ball, box, cyl, egg, rod, tube, arrow, ring } = VL.models.make;
  const PI = Math.PI;
  const bone = '#f1e9da', soft = (more) => ({ mat: 'soft', ...more });
  const B = (a, b, r) => rod(a, b, r, bone, { mat: 'matte' });

  // ---- the skeleton: skull, spine, ribs, pelvis, arm bones, leg bones, the joints
  {
    const ribs = [];
    for (let i = 0; i < 6; i++) {
      const y = 1.35 - i * 0.2, r = 0.55 + Math.sin((i + 1) / 2.2) * 0.12;
      ribs.push(tube(ring([0, y, 0.05], r, 0.12, 0, 24, -PI * 0.9, PI * 0.9).map((p) => [p[0], p[1], p[2] * 0.7]), bone, 0, { w: 0.035, mat: 'matte' }));
    }
    const verts = Array.from({ length: 16 }, (_, i) => cyl([0, 1.75 - i * 0.16, -0.38], 0.08, 0.11, '#e9dcc4', { mat: 'matte', sides: 12 }));
    const joint = (p, r = 0.1) => ball(p, r, '#90e0ef', { mat: 'glossy' });
    VL.models.add('skeleton', {
      title: 'שלד האדם',
      words: ['שלד', 'עצמות', 'עצם', 'גולגולת', 'עמוד השדרה', 'צלעות', 'אגן', 'מפרקים', 'skeleton', 'bones', 'skull', 'spine', 'ribs', 'joints', 'מערכת השלד'],
      camera: { yaw: -0.3, pitch: 0.1, dist: 12 },
      turn: false,
      parts: {
        skull: { name: 'גולגולת', objects: [egg([0, 2.35, 0], [0.38, 0.42, 0.42], bone, { mat: 'matte' }), egg([0, 2.0, 0.12], [0.26, 0.15, 0.25], bone, { mat: 'matte' }), ball([-0.14, 2.32, 0.33], 0.08, '#343a40'), ball([0.14, 2.32, 0.33], 0.08, '#343a40')], pin: [0, 2.6, 0.2] },
        spine: { name: 'עמוד השדרה', objects: verts, pin: [0, 0.6, -0.45] },
        ribs: { name: 'צלעות וחזה', objects: [...ribs, box([0, 1.0, 0.5], [0.1, 0.9, 0.05], bone, { mat: 'matte' })], pin: [0.6, 1.0, 0.3] },
        pelvis: { name: 'אגן', objects: [tube(ring([0, -0.85, -0.15], 0.42, PI / 2 - 0.35, 0, 24), bone, 0, { w: 0.1, mat: 'matte' }), egg([-0.32, -0.7, -0.15], [0.22, 0.25, 0.12], bone, { mat: 'matte' }), egg([0.32, -0.7, -0.15], [0.22, 0.25, 0.12], bone, { mat: 'matte' })], pin: [0.45, -0.75, 0] },
        arms: { name: 'עצמות הידיים', objects: [1, -1].flatMap((s) => [B([s * 0.62, 1.55, -0.1], [s * 0.85, 0.45, -0.05], 0.06), B([s * 0.85, 0.45, -0.05], [s * 0.98, -0.55, 0.1], 0.045), B([s * 0.9, 0.45, -0.05], [s * 1.05, -0.5, 0.05], 0.04), egg([s * 1.02, -0.75, 0.12], [0.1, 0.18, 0.06], bone, { mat: 'matte' }), B([s * 0.15, 1.6, 0.25], [s * 0.62, 1.6, -0.1], 0.04)]), pin: [-0.85, 0.9, -0.05] },
        legs: { name: 'עצמות הרגליים', objects: [1, -1].flatMap((s) => [B([s * 0.32, -0.95, -0.1], [s * 0.3, -2.0, 0], 0.08), B([s * 0.3, -2.1, 0], [s * 0.3, -3.1, -0.05], 0.065), B([s * 0.38, -2.1, 0], [s * 0.38, -3.05, -0.05], 0.035), box([s * 0.3, -3.25, 0.12], [0.2, 0.08, 0.45], bone, { mat: 'matte' })]), pin: [0.3, -1.5, 0.05] },
        joints: { name: 'מפרקים', objects: [[0.62, 1.55, -0.1], [-0.62, 1.55, -0.1], [0.85, 0.45, -0.05], [-0.85, 0.45, -0.05], [0.3, -2.05, 0], [-0.3, -2.05, 0], [0.32, -0.95, -0.1], [-0.32, -0.95, -0.1]].map((p) => joint(p)), pin: [0.3, -2.05, 0.1] },
      },
    });
  }

  // ---- the arm's muscles: the upper arm bone, the forearm, the elbow, biceps and triceps that pull in turns, tendons
  {
    const sh = [0, 1.6, 0], el = [0, -0.4, 0], hand = [1.9, -0.55, 0];
    VL.models.add('arm_muscles', {
      title: 'שרירי הזרוע',
      words: ['שריר', 'שרירים', 'דו ראשי', 'תלת ראשי', 'מרפק', 'גיד', 'גידים', 'התכווצות', 'muscle', 'muscles', 'biceps', 'triceps', 'tendon', 'elbow', 'מערכת התנועה'],
      camera: { yaw: -0.55, pitch: 0.15, dist: 9 },
      turn: false,
      ground: false,
      parts: {
        humerus: { name: 'עצם הזרוע', objects: [B(sh, el, 0.12), ball(sh, 0.22, bone, { mat: 'matte' })], pin: [-0.2, 0.9, 0] },
        forearm: { name: 'עצמות האמה', objects: [B(el, hand, 0.08), B([0.05, -0.55, 0.12], [1.9, -0.65, 0.12], 0.06), egg([2.15, -0.6, 0.05], [0.3, 0.12, 0.18], bone, { mat: 'matte' })], pin: [1.2, -0.75, 0.1] },
        elbow: { name: 'מפרק המרפק', objects: [ball(el, 0.18, '#90e0ef', { mat: 'glossy' })], pin: [-0.15, -0.5, 0.1] },
        biceps: { name: 'שריר דו־ראשי', objects: [egg([0.3, 0.55, 0.05], [0.24, 0.8, 0.24], '#d62839', soft({ tilt: [0, 0, -0.1] }))], pin: [0.6, 0.7, 0.2] },
        triceps: { name: 'שריר תלת־ראשי', objects: [egg([-0.27, 0.55, -0.05], [0.2, 0.8, 0.22], '#9d0208', soft({ tilt: [0, 0, 0.05] }))], pin: [-0.55, 0.6, 0] },
        tendons: { name: 'גידים', objects: [rod([0.35, -0.3, 0.05], [0.45, -0.5, 0.05], 0.05, '#f1faee', { mat: 'glossy' }), rod([0.3, 1.4, 0.05], [0.12, 1.65, 0.05], 0.05, '#f1faee', { mat: 'glossy' }), rod([-0.28, -0.3, -0.05], [-0.12, -0.52, -0.05], 0.05, '#f1faee', { mat: 'glossy' })], pin: [0.45, -0.5, 0.1] },
        contraction: { name: 'התכווצות והרמה', objects: [arrow([0.75, 1.1, 0.2], [0.75, 0.2, 0.2], '#ffb703', { w: 0.05 }), tube(ring(el, 1.6, PI / 2, 0, 16, -0.05, 0.6).map((p) => [p[0], p[1], 0.3]), '#ffb703', 0, { w: 0.04 })], pin: [1.35, 0.5, 0.3] },
      },
    });
  }

  // ---- a tooth cut open: the crown's enamel, dentin, the pulp with nerve and vessels, the roots, the gum, the jaw bone
  VL.models.add('tooth', {
    title: 'שן',
    words: ['שן', 'שיניים', 'אמייל', 'עששת', 'חניכיים', 'שורש השן', 'tooth', 'teeth', 'enamel', 'dentist', 'רופא שיניים', 'דנטין'],
    camera: { yaw: -0.4, pitch: 0.15, dist: 8 },
    parts: {
      enamel: { name: 'אמייל', objects: [egg([0, 1.2, 0], [0.95, 0.75, 0.85], '#ffffff', { mat: 'glossy', opacity: 0.45, zb: -1 })], pin: [-0.7, 1.6, 0.3] },
      dentin: { name: 'דנטין', objects: [egg([0, 1.05, 0], [0.75, 0.62, 0.68], '#f6e7cb', { mat: 'matte', opacity: 0.6 }), cyl([-0.35, -0.3, 0], 0.32, 1.9, '#f6e7cb', { r2: 0.42, mat: 'matte', opacity: 0.6 }), cyl([0.35, -0.3, 0], 0.32, 1.9, '#f6e7cb', { r2: 0.42, mat: 'matte', opacity: 0.6 })], pin: [0.6, 0.9, 0.4] },
      pulp: { name: 'עצב (מוך השן)', objects: [egg([0, 0.95, 0], [0.38, 0.32, 0.32], '#e63946', soft()), rod([-0.32, 0.8, 0], [-0.38, -1.15, 0], 0.08, '#e63946', soft()), rod([0.32, 0.8, 0], [0.38, -1.15, 0], 0.08, '#e63946', soft())], pin: [0, 0.95, 0.35] },
      roots: { name: 'שורשים', objects: [cyl([-0.38, -1.3, 0], 0.08, 0.4, '#f6e7cb', { r2: 0.32, mat: 'matte' }), cyl([0.38, -1.3, 0], 0.08, 0.4, '#f6e7cb', { r2: 0.32, mat: 'matte' })], pin: [0.38, -1.3, 0.3] },
      gum: { name: 'חניכיים', objects: [box([0, 0.15, 0], [2.4, 0.45, 1.6], '#f4978e', soft({ opacity: 0.75 }))], pin: [1.15, 0.2, 0.7] },
      bone: { name: 'עצם הלסת', objects: [box([0, -0.95, 0], [2.4, 1.8, 1.6], '#e9dcc4', { mat: 'matte', opacity: 0.35, zb: -2 })], pin: [-1.15, -1.1, 0.7] },
      vessels: { name: 'כלי דם ועצבים', objects: [tube([[-0.38, -1.5, 0.05], [-0.6, -1.75, 0.1], [-1.3, -1.8, 0.1]], '#d62839', 0, { w: 0.03 }), tube([[0.38, -1.5, -0.05], [0.6, -1.75, -0.1], [1.3, -1.8, -0.1]], '#3a6ea5', 0, { w: 0.03 }), tube([[-0.38, -1.5, -0.05], [-0.5, -1.85, -0.05], [-1.3, -1.95, -0.05]], '#ffd166', 0, { w: 0.025 })], pin: [-1.1, -1.85, 0.1] },
    },
  });
})();
