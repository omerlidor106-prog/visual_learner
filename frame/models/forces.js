// Ready-made 3D models, family "כוחות ותנועה" (forces): lever, pendulum, pulley, inclined_plane.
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

  // ---- a pulley: the beam, the fixed and the moving wheel, the rope, the load, the pull, and why it halves the force
  {
    const top = [0, 2.2, 0], low = [0.45, 0.2, 0];
    VL.models.add('pulley', {
      title: 'גלגלת',
      words: ['גלגלת', 'גלגלות', 'מערכת גלגלות', 'חבל', 'מכונה פשוטה', 'pulley', 'pulleys', 'simple machine', 'rope', 'יתרון מכני'],
      camera: { yaw: -0.25, pitch: 0.1, dist: 10 },
      turn: false,
      parts: {
        beam: { name: 'קורת תלייה', objects: [box([0, 2.85, 0], [3.2, 0.2, 0.5], '#7f5539', { mat: 'matte' }), rod([0, 2.75, 0], top, 0.04, '#495057', { mat: 'metal' })], pin: [-1.4, 2.9, 0.25] },
        fixed_pulley: { name: 'גלגלת קבועה', objects: [cyl(top, 0.45, 0.14, '#adb5bd', { axis: 'z', mat: 'metal', sides: 28 }), cyl(top, 0.1, 0.2, '#495057', { axis: 'z', mat: 'metal' })], pin: [-0.45, 2.3, 0.1] },
        moving_pulley: { name: 'גלגלת נעה', objects: [cyl(low, 0.45, 0.14, '#ced4da', { axis: 'z', mat: 'metal', sides: 28 }), cyl(low, 0.1, 0.2, '#495057', { axis: 'z', mat: 'metal' }), rod(low, [0.45, -0.45, 0], 0.035, '#495057', { mat: 'metal' })], pin: [0.9, 0.3, 0.1] },
        rope: { name: 'חבל', objects: [tube([[0.9, 2.75, 0.08], [0.9, 0.2, 0.08]], '#d4a373', 0, { w: 0.03 }), tube([...VL.models.make.ring(low, 0.45, Math.PI / 2, 0, 12, Math.PI, 2 * Math.PI).map((p) => [p[0], p[1], 0.08]), [0.45, 2.2, 0.08]].reverse(), '#d4a373', 0, { w: 0.03 }), tube([...VL.models.make.ring(top, 0.45, Math.PI / 2, 0, 12, 0, Math.PI).map((p) => [p[0], p[1], 0.08]), [-0.45, -0.3, 0.08]], '#d4a373', 0, { w: 0.03 })], pin: [0.9, 1.5, 0.1] },
        load: { name: 'משא', objects: [box([0.45, -0.85, 0], [0.8, 0.8, 0.8], '#457b9d', { mat: 'glossy' })], pin: [0.85, -0.85, 0.4] },
        effort: { name: 'כוח המשיכה (חצי מהמשקל)', objects: [arrow([-0.45, -0.1, 0.1], [-0.45, -1.3, 0.1], '#e63946', { w: 0.05 })], pin: [-0.45, -1.2, 0.1] },
        weight: { name: 'משקל המשא', objects: [arrow([0.45, -1.3, 0.5], [0.45, -2.2, 0.5], '#212529', { w: 0.05 })], pin: [0.45, -2.1, 0.5] },
      },
    });
  }

  // ---- an inclined plane: the slope, a box on it, its weight split into two parts, the normal force, friction, the angle
  {
    const a = 0.5; // the slope's angle (about 29°)
    const along = [Math.cos(a), Math.sin(a), 0], up = [-Math.sin(a), Math.cos(a), 0];
    const C = [0.2 * Math.cos(a), 0.2 * Math.sin(a) + 0.33, 0];
    const at = (k, n) => [C[0] + along[0] * k + up[0] * n, C[1] + along[1] * k + up[1] * n, 0.0];
    VL.models.add('inclined_plane', {
      title: 'מישור משופע',
      words: ['מישור משופע', 'מדרון', 'שיפוע', 'כוח נורמלי', 'חיכוך', 'פירוק כוחות', 'inclined plane', 'ramp', 'slope', 'friction', 'normal force', 'כוחות'],
      camera: { yaw: 0, pitch: 0.1, dist: 10 },
      turn: false,
      parts: {
        ramp: { name: 'מישור משופע', objects: [box([0, 0, 0], [3.6, 0.08, 1.2], '#b08968', { mat: 'matte', tilt: [0, 0, a] }), box([1.56, -0.02, 0], [0.08, 1.78, 1.2], '#9c6644', { mat: 'matte' }), box([0, -0.9, 0], [3.4, 0.06, 1.3], '#adb5bd', { mat: 'matte' }), box([0, -0.02, -0.6], [3.1, 0.02, 0.02], '#9c6644', { opacity: 0 })], pin: [-1.0, -0.4, 0.6] },
        box: { name: 'גוף', objects: [box(C, [0.6, 0.6, 0.6], '#3a86ff', { mat: 'glossy', tilt: [0, 0, a] })], pin: at(0, 0.3) },
        weight: { name: 'כוח הכובד (mg)', objects: [arrow(at(0, 0), [C[0], C[1] - 1.6, 0.35], '#212529', { w: 0.05 })], pin: [C[0], C[1] - 1.5, 0.35] },
        parallel: { name: 'רכיב במקביל למדרון', objects: [arrow(at(0, 0).map((v, i) => (i === 2 ? 0.4 : v)), at(-1.6 * Math.sin(a), 0).map((v, i) => (i === 2 ? 0.4 : v)), '#e63946', { w: 0.04, dash: true })], pin: at(-0.8, 0) },
        normal: { name: 'כוח נורמלי', objects: [arrow(at(0, 0.3).map((v, i) => (i === 2 ? 0.35 : v)), at(0, 1.7).map((v, i) => (i === 2 ? 0.35 : v)), '#2a9d8f', { w: 0.05 })], pin: at(0, 1.6) },
        friction: { name: 'חיכוך', objects: [arrow(at(0.3, -0.3).map((v, i) => (i === 2 ? 0.35 : v)), at(1.2, -0.3).map((v, i) => (i === 2 ? 0.35 : v)), '#f4a261', { w: 0.04 })], pin: at(1.1, -0.3) },
        angle: { name: 'זווית השיפוע', objects: [tube(VL.models.make.ring([-1.58, -0.86, 0.62], 0.7, Math.PI / 2, 0, 12, -a, 0).map((p) => [p[0], -0.86 + (p[1] + 0.86) * -1, 0.62]), '#8338ec', 0, { w: 0.03 })], pin: [-0.95, -0.7, 0.62] },
      },
    });
  }
})();
