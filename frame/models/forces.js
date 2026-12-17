// Ready-made 3D models, family "כוחות ותנועה" (forces): lever, pendulum.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('forces', 'כוחות ותנועה');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


  // ---- lever: beam, fulcrum, load, the force applied, the two arms
  VL.models.add('lever', {
    title: 'מנוף',
    words: ['מנוף', 'מנופים', 'נקודת משען', 'lever', 'fulcrum', 'זרוע', 'מומנט'],
    camera: { yaw: -0.35, pitch: 0.3, dist: 12 },
    parts: {
      beam: { name: 'מוט', objects: [box([0, 0.35, 0], [5.6, 0.16, 0.7], '#b7835a', { mat: 'matte' })], pin: [1.2, 0.43, 0] },
      fulcrum: { name: 'נקודת משען', objects: [cyl([-0.9, -0.2, 0], 0.55, 1.0, '#6c757d', { axis: 'z', sides: 3, rot: Math.PI / 2, mat: 'metal' })], pin: [-0.9, -0.3, 0.5] },
      load: { name: 'משא', objects: [box([-2.3, 0.85, 0], [0.8, 0.8, 0.7], '#457b9d', { mat: 'metal' })] },
      effort: { name: 'כוח מופעל', objects: [arrow([2.4, 2.2, 0], [2.4, 0.5, 0], '#e63946', { sw: 3.5 })], pin: [2.4, 1.6, 0] },
      arm_load: { name: 'זרוע המשא', objects: [line([-2.3, -0.75, 0], [-0.9, -0.75, 0], '#2a9d8f', { dash: true, sw: 2 })], pin: [-1.6, -0.75, 0] },
      arm_effort: { name: 'זרוע הכוח', objects: [line([-0.9, -0.95, 0], [2.4, -0.95, 0], '#e76f51', { dash: true, sw: 2 })], pin: [0.8, -0.95, 0] },
      ground: { name: '', objects: [box([0, -0.74, 0], [6.4, 0.08, 1.8], '#adb5bd', { opacity: 0.35 })] },
    },
  });

  // ---- a pendulum: the stand, the string, the bob, the swing's arc, gravity and the length
  {
    const top = [0, 2.6, 0], L = 3.1, a = 0.42;
    const bob = [L * Math.sin(a), top[1] - L * Math.cos(a), 0];
    const arc = Array.from({ length: 31 }, (_, i) => { const t = -a + (2 * a * i) / 30; return [L * Math.sin(t), top[1] - L * Math.cos(t), 0]; });
    VL.models.add('pendulum', {
      title: 'מטוטלת',
      words: ['מטוטלת', 'תנודה', 'זמן מחזור', 'pendulum', 'oscillation', 'גלילאו'],
      camera: { yaw: -0.3, pitch: 0.18, dist: 11 },
      turn: false,
      parts: {
        stand: {
          name: 'מתקן',
          objects: [box([0, -1.6, 0], [3.2, 0.16, 1.6], '#6c757d', { mat: 'metal' }), rod([-1.4, -1.5, 0], [-1.4, 2.75, 0], 0.08, '#adb5bd', { mat: 'metal' }), rod([-1.4, 2.7, 0], [0.2, 2.7, 0], 0.07, '#adb5bd', { mat: 'metal' })],
          pin: [-1.4, 0.5, 0],
        },
        string: { name: 'חוט', objects: [line(top, bob, '#495057', { sw: 2 })], pin: top.map((v, i) => (v + bob[i]) / 2) },
        bob: { name: 'משקולת', objects: [ball(bob, 0.36, '#e9c46a', { mat: 'metal' })] },
        swing: { name: 'מסלול התנודה', objects: [tube(arc, '#2a9d8f', 0, { w: 0.03, dash: true, opacity: 0.8 })], pin: arc[3] },
        rest: { name: 'נקודת שיווי משקל', objects: [line(top, [0, top[1] - L - 0.25, 0], '#adb5bd', { dash: true, sw: 1.5 }), ball([0, top[1] - L, 0], 0.08, '#adb5bd')], pin: [0, top[1] - L, 0] },
        gravity: { name: 'כוח הכובד', objects: [arrow(bob, [bob[0], bob[1] - 1.2, 0], '#e63946', { sw: 3 })], pin: [bob[0], bob[1] - 0.9, 0] },
        length: { name: 'אורך החוט L', objects: [line([top[0] - 0.35, top[1], 0.3], [bob[0] - 0.35, bob[1], 0.3], '#f4a261', { sw: 1.5, dash: true })], pin: [(top[0] + bob[0]) / 2 - 0.35, (top[1] + bob[1]) / 2, 0.3] },
      },
    });
  }
})();
