// Ready-made 3D models, physics and chemistry: a capacitor, an atom, a water molecule and a
// lever. Each part has a Hebrew name and the shapes it is made of (see frame/model-kit.js).
(function () {
  const { ball, box, cyl, rod, tube, arrow, line, flow, label, ring } = VL.models.make;

  // ---- capacitor: two plates, the material between them, charges, the field, wires, a battery
  {
    const grid = (x, sign, color) => {
      const out = [];
      for (const y of [-0.8, 0, 0.8]) for (const z of [-0.7, 0, 0.7]) out.push(ball([x, y, z], 0.15, color, { text: sign, mat: 'glossy' }));
      return out;
    };
    VL.models.add('capacitor', {
      title: 'קבל',
      camera: { yaw: -0.55, pitch: 0.28, dist: 11 },
      parts: {
        plate_pos: { name: 'לוח חיובי', objects: [box([-1.2, 0, 0], [0.14, 2.5, 2.1], '#e05252', { mat: 'metal' })], pin: [-1.2, 1.1, 0] },
        plate_neg: { name: 'לוח שלילי', objects: [box([1.2, 0, 0], [0.14, 2.5, 2.1], '#3f7fe0', { mat: 'metal' })], pin: [1.2, 1.1, 0] },
        dielectric: { name: 'חומר מבודד', objects: [box([0, 0, 0], [2.0, 2.25, 1.9], '#f3c04f', { mat: 'glass', opacity: 0.3 })], pin: [0, -0.9, 0.8] },
        charges_pos: { name: 'מטען חיובי', objects: grid(-1.0, '+', '#e8604c'), pin: [-1.0, 0.8, 0.7] },
        charges_neg: { name: 'מטען שלילי', objects: grid(1.0, '−', '#4a8ff0'), pin: [1.0, 0.8, 0.7] },
        field: {
          name: 'שדה חשמלי',
          objects: [-0.6, 0, 0.6].map((y) => arrow([-0.95, y, 0], [0.95, y, 0], '#8b5cf6', { sw: 2.4 })),
          pin: [0, 0.6, 0],
        },
        wires: {
          name: 'מוליכים',
          objects: [
            tube([[-1.28, 0, 0], [-2.4, 0, 0], [-2.4, -2.1, 0], [-0.62, -2.1, 0]], '#b87333', 0, { w: 0.05, mat: 'metal' }),
            tube([[1.28, 0, 0], [2.4, 0, 0], [2.4, -2.1, 0], [0.62, -2.1, 0]], '#b87333', 0, { w: 0.05, mat: 'metal' }),
            flow([[2.4, -2.1, 0], [2.4, 0, 0], [1.3, 0, 0]], 4, '#4a8ff0', { r: 0.09, speed: 0.08, mat: 'glow' }),
          ],
          pin: [-2.4, -1.0, 0],
        },
        battery: {
          name: 'סוללה',
          objects: [cyl([0, -2.1, 0], 0.32, 1.2, '#3a3f47', { axis: 'x', mat: 'metal' }), cyl([0.35, -2.1, 0], 0.33, 0.45, '#f4a261', { axis: 'x', mat: 'metal' }), cyl([0.66, -2.1, 0], 0.14, 0.12, '#c8ccd2', { axis: 'x', mat: 'metal' })],
          pin: [0, -2.1, 0.3],
        },
      },
    });
  }

  // ---- atom: nucleus of protons and neutrons, electron shells, electrons going round
  {
    const nuc = [[0, 0, 0], [0.32, 0.12, 0.1], [-0.3, 0.1, -0.12], [0.05, 0.34, -0.15], [0.1, -0.3, 0.18], [-0.12, -0.15, 0.32], [0.2, 0.2, -0.3], [-0.25, 0.3, 0.2]];
    const prot = nuc.filter((_, i) => i % 2 === 0).map((p) => ball(p, 0.24, '#e4572e', { text: '+', mat: 'glossy' }));
    const neut = nuc.filter((_, i) => i % 2 === 1).map((p) => ball(p, 0.24, '#9aa5b1', { mat: 'glossy' }));
    const s1 = ring([0, 0, 0], 1.6, 0.9, 0.3), s2 = ring([0, 0, 0], 2.7, -0.7, -0.5), s3 = ring([0, 0, 0], 2.2, 0.15, 1.2);
    VL.models.add('atom', {
      title: 'אטום',
      camera: { yaw: -0.3, pitch: 0.25, dist: 12 },
      turn: false,
      ground: false,
      parts: {
        protons: { name: 'פרוטונים', objects: prot, pin: [0.1, 0.25, 0.3] },
        neutrons: { name: 'נייטרונים', objects: neut, pin: [-0.2, -0.2, 0.3], label: [-1.3, -1.2, 0.8] },
        shells: { name: 'קליפות', objects: [s1, s2, s3].map((s) => tube(s, '#7aa7d9', 0, { w: 0.02, opacity: 0.75 })), pin: s2[12] },
        electrons: {
          name: 'אלקטרונים',
          objects: [flow(s1, 2, '#2f7cf6', { r: 0.16, text: '−', speed: 0.06, mat: 'glow' }), flow(s2, 3, '#2f7cf6', { r: 0.16, text: '−', speed: 0.035, mat: 'glow' }), flow(s3, 2, '#2f7cf6', { r: 0.16, text: '−', speed: 0.045, mat: 'glow' })],
          pin: s1[6],
        },
      },
    });
  }

  // ---- water molecule: oxygen, two hydrogens, the bonds, partial charges, the bond angle
  {
    const O = [0, 0.35, 0], H1 = [-1.1, -0.5, 0], H2 = [1.1, -0.5, 0];
    VL.models.add('water', {
      title: 'מולקולת מים',
      camera: { yaw: -0.25, pitch: 0.2, dist: 10 },
      ground: false,
      parts: {
        oxygen: { name: 'חמצן', objects: [ball(O, 0.78, '#e63946', { mat: 'glossy' })] },
        hydrogen: { name: 'מימן', objects: [ball(H1, 0.48, '#eef1f4', { mat: 'glossy' }), ball(H2, 0.48, '#eef1f4', { mat: 'glossy' })], pin: H2 },
        bonds: { name: 'קשרים קוולנטיים', objects: [rod(O, H1, 0.12, '#b8c0cc', { mat: 'metal', zb: -0.5 }), rod(O, H2, 0.12, '#b8c0cc', { mat: 'metal', zb: -0.5 })], pin: [-0.55, -0.08, 0] },
        charges: {
          name: 'מטען חלקי',
          objects: [label([0, 1.5, 0], 'δ−', '#e63946', { size: 20 }), label([-1.55, -1.25, 0], 'δ+', '#2f7cf6', { size: 18 }), label([1.55, -1.25, 0], 'δ+', '#2f7cf6', { size: 18 })],
          pin: [0, 1.5, 0],
        },
        angle: {
          name: 'זווית 104.5°',
          objects: [tube(ring(O, 1.0, Math.PI / 2, 0, 20, 0.66, 2.48).map((p) => [p[0], p[1], 0.1]), '#f4a261', 2.4)],
          pin: [0, -0.65, 0.1],
        },
      },
    });
  }

  // ---- lever: beam, fulcrum, load, the force applied, the two arms
  VL.models.add('lever', {
    title: 'מנוף',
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
})();
