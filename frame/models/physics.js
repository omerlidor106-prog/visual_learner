// Ready-made 3D models, physics: a pendulum, a bar magnet with its field, a converging lens
// bending light to a focus, and a simple electric circuit. Metal parts use `mat: 'metal'`,
// glass `mat: 'glass'`, and anything that gives light `mat: 'glow'`.
(function () {
  const { ball, box, cyl, rod, tube, arrow, line, flow, ring, label } = VL.models.make;

  // ---- a pendulum: the stand, the string, the bob, the swing's arc, gravity and the length
  {
    const top = [0, 2.6, 0], L = 3.1, a = 0.42;
    const bob = [L * Math.sin(a), top[1] - L * Math.cos(a), 0];
    const arc = Array.from({ length: 31 }, (_, i) => { const t = -a + (2 * a * i) / 30; return [L * Math.sin(t), top[1] - L * Math.cos(t), 0]; });
    VL.models.add('pendulum', {
      title: 'מטוטלת',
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

  // ---- a bar magnet: north and south halves and the field lines from north round to south
  {
    const lines = [0.55, 1.05, 1.65, 2.35].flatMap((h) => [1, -1].map((s) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = Math.PI * (i / 24);
        pts.push([1.25 * Math.cos(t) * (1 + h * 0.75), s * (0.25 + h * Math.sin(t)), 0]);
      }
      return tube(pts, '#4895ef', 0, { w: 0.025, opacity: 0.85 });
    }));
    VL.models.add('magnet', {
      title: 'מגנט ושדה מגנטי',
      camera: { yaw: -0.2, pitch: 0.35, dist: 11 },
      turn: false,
      ground: false,
      parts: {
        north: { name: 'קוטב צפוני N', objects: [box([0.75, 0, 0], [1.5, 0.5, 0.6], '#e63946', { mat: 'glossy' }), label([0.75, 0, 0.32], 'N', '#ffffff', { size: 20 })], pin: [0.75, 0.28, 0.3] },
        south: { name: 'קוטב דרומי S', objects: [box([-0.75, 0, 0], [1.5, 0.5, 0.6], '#3a86ff', { mat: 'glossy' }), label([-0.75, 0, 0.32], 'S', '#ffffff', { size: 20 })], pin: [-0.75, 0.28, 0.3] },
        field: {
          name: 'קווי שדה',
          objects: [
            ...lines,
            ...[1, -1].map((s) => flow([[1.6, s * 0.3, 0], [0, s * 1.9, 0], [-1.6, s * 0.3, 0]], 4, '#90e0ef', { r: 0.06, speed: 0.15 })),
          ],
          pin: [0, 1.6, 0],
        },
        compass: { name: 'מצפן', objects: [cyl([2.8, -1.6, 0], 0.4, 0.08, '#f1faee', { sides: 28, mat: 'glossy' }), arrow([2.55, -1.6, 0.07], [3.1, -1.25, 0.07], '#e63946', { sw: 3 })], pin: [2.8, -1.6, 0.1] },
      },
    });
  }

  // ---- a converging lens: parallel rays bend through the lens and meet at the focus
  {
    const rays = [-1.0, -0.5, 0, 0.5, 1.0].map((y) => [[-4, y, 0], [0, y, 0], [2.4, 0, 0], [3.8, -y * 0.58, 0]]);
    VL.models.add('lens', {
      title: 'עדשה מרכזת',
      camera: { yaw: -0.45, pitch: 0.2, dist: 11 },
      turn: false,
      ground: false,
      parts: {
        lens: { name: 'עדשה', objects: [{ shape: 'ellipsoid', at: [0, 0, 0], size: [0.32, 1.55, 1.55], color: '#bde0fe', mat: 'glass', opacity: 0.75 }], pin: [0, 1.3, 0.3] },
        axis: { name: 'ציר אופטי', objects: [line([-4.3, 0, 0], [4.3, 0, 0], '#adb5bd', { dash: true, sw: 1.5 })], pin: [-3.5, 0, 0] },
        rays: { name: 'קרני אור', objects: rays.map((r) => tube(r, '#ffd60a', 0, { w: 0.025, mat: 'glow' })), pin: [-2.5, 1.0, 0] },
        refraction: { name: 'שבירת האור', objects: rays.map((r) => flow(r, 3, '#ffea00', { r: 0.06, speed: 0.2, mat: 'glow' })), pin: [0.6, 0.85, 0] },
        focus: { name: 'מוקד F', objects: [ball([2.4, 0, 0], 0.14, '#ff6d00', { mat: 'glow' })], pin: [2.4, -0.15, 0] },
        focal_length: { name: 'מרחק מוקד f', objects: [line([0, -1.85, 0], [2.4, -1.85, 0], '#f4a261', { sw: 2 })], pin: [1.2, -1.85, 0] },
      },
    });
  }

  // ---- a simple circuit: a battery, wires, a switch, a bulb that glows, the current
  {
    const loop = [[-2.4, -1.2, 0], [-2.4, 1.4, 0], [2.4, 1.4, 0], [2.4, -1.2, 0], [-2.4, -1.2, 0]];
    VL.models.add('circuit', {
      title: 'מעגל חשמלי',
      camera: { yaw: -0.3, pitch: 0.55, dist: 11 },
      turn: false,
      parts: {
        battery: {
          name: 'סוללה',
          objects: [cyl([-2.4, 0.1, 0], 0.38, 1.4, '#2b2d42', { mat: 'metal' }), cyl([-2.4, 0.62, 0], 0.39, 0.35, '#f4a261', { mat: 'metal' }), cyl([-2.4, 0.88, 0], 0.13, 0.12, '#ced4da', { mat: 'metal' }), label([-2.0, 0.9, 0.3], '+', '#e63946', { size: 18 }), label([-2.0, -0.55, 0.3], '−', '#3a86ff', { size: 18 })],
          pin: [-2.4, 0.1, 0.4],
        },
        wires: { name: 'תיילים', objects: [tube(loop, '#c1121f', 0, { w: 0.06, mat: 'metal', zb: -1 })], pin: [0, 1.4, 0] },
        switch: { name: 'מפסק', objects: [box([0, -1.2, 0], [0.8, 0.12, 0.45], '#495057', { mat: 'metal' }), rod([-0.35, -1.1, 0], [0.3, -0.85, 0], 0.04, '#adb5bd', { mat: 'metal' })], pin: [0, -1.0, 0.2] },
        bulb: {
          name: 'נורה',
          objects: [cyl([2.4, 1.6, 0], 0.22, 0.35, '#adb5bd', { mat: 'metal' }), ball([2.4, 2.15, 0], 0.48, '#fff3b0', { mat: 'glow', opacity: 0.85 }), tube(ring([2.4, 2.1, 0], 0.15, Math.PI / 2, 0, 12), '#ff9f1c', 0, { w: 0.02, mat: 'glow' })],
          pin: [2.4, 2.2, 0.3],
        },
        current: { name: 'זרם חשמלי', objects: [flow([[-2.4, 1.0, 0], [-2.4, 1.4, 0], [2.4, 1.4, 0], [2.4, -1.2, 0], [-2.4, -1.2, 0], [-2.4, -0.7, 0]], 12, '#ffd60a', { r: 0.08, speed: 0.12, mat: 'glow' })], pin: [0.8, 1.45, 0] },
      },
    });
  }
})();
