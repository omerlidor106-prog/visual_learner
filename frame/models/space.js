// Ready-made 3D models, space and the earth's cycles: the phases of the moon, the seasons
// (the tilted earth going round the sun) and the water cycle. The sun glows (`mat: 'glow'`).
(function () {
  const { ball, box, egg, rod, tube, arrow, flow, ring, scatter } = VL.models.make;

  // ---- the phases of the moon: the earth in the middle, the moon at eight places round it,
  // each lit on the side facing the sun (which is far off to the right)
  {
    const R = 3.0;
    const names = ['moon_new', 'moon_first_quarter', 'moon_full', 'moon_last_quarter'];
    const hebrew = ['מולד', 'רבע ראשון', 'ירח מלא', 'רבע אחרון'];
    const parts = {
      sun_light: { name: 'אור השמש', objects: [-1.2, 0, 1.2].map((z) => flow([[6.5, 0, z], [-4, 0, z]], 4, '#ffd60a', { r: 0.06, speed: 0.12, mat: 'glow', opacity: 0.7 })), pin: [5.5, 0, 1.2] },
      earth: { name: 'כדור הארץ', objects: [ball([0, 0, 0], 0.75, '#3a86ff', { mat: 'glossy' }), egg([0.1, 0.25, 0.55], [0.3, 0.2, 0.18], '#52b788', { mat: 'matte', zb: 0.4 })], pin: [0, 0.8, 0] },
      orbit: { name: 'מסלול הירח', objects: [tube(ring([0, 0, 0], R, 0, 0, 64), '#adb5bd', 0, { w: 0.02, dash: true, opacity: 0.7, zb: -1 })], pin: [0, 0, -R] },
    };
    // the moon at angle t (0 = between earth and sun); a dark ball plus its lit half
    [0, 1, 2, 3].forEach((i) => {
      const t = (i * Math.PI) / 2;
      const at = [R * Math.cos(t), 0, -R * Math.sin(t)];
      parts[names[i]] = {
        name: hebrew[i],
        objects: [ball(at, 0.42, '#495057', { mat: 'matte' }), egg([at[0] + 0.05, at[1], at[2]], [0.22, 0.425, 0.425], '#f8f9fa', { mat: 'matte', zb: 0.3 })],
        pin: [at[0], 0.5, at[2]],
      };
    });
    VL.models.add('moon_phases', { title: 'מופעי הירח', camera: { yaw: -0.25, pitch: 0.6, dist: 12 }, turn: false, ground: false, parts });
  }

  // ---- the seasons: the earth at four places on its orbit, its axis always tilted the same
  // way (23.5°), so first one half and then the other leans toward the sun
  {
    const R = 3.6, tilt = 0.41;
    const axisAt = (c) => [[c[0] - 0.95 * Math.sin(tilt), c[1] - 0.95 * Math.cos(tilt), c[2]], [c[0] + 0.95 * Math.sin(tilt), c[1] + 0.95 * Math.cos(tilt), c[2]]];
    const earthAt = (c) => [ball(c, 0.55, '#3a86ff', { mat: 'glossy' }), rod(...axisAt(c), 0.03, '#e63946')];
    const P = [[R, 0, 0], [0, 0, -R], [-R, 0, 0], [0, 0, R]];
    VL.models.add('seasons', {
      title: 'עונות השנה',
      camera: { yaw: -0.3, pitch: 0.45, dist: 13 },
      turn: false,
      ground: false,
      parts: {
        sun: { name: 'השמש', objects: [ball([0, 0, 0], 1.0, '#ffb703', { mat: 'glow' })], pin: [0, 1.0, 0] },
        orbit: { name: 'מסלול כדור הארץ', objects: [tube(ring([0, 0, 0], R, 0, 0, 72), '#adb5bd', 0, { w: 0.02, dash: true, opacity: 0.7, zb: -1 })], pin: [R * 0.7, 0, R * 0.7] },
        summer_north: { name: 'קיץ בחצי הצפוני', objects: earthAt(P[2]), pin: [P[2][0], 0.7, P[2][2]] },
        autumn: { name: 'סתיו', objects: earthAt(P[1]), pin: [P[1][0], 0.7, P[1][2]] },
        winter_north: { name: 'חורף בחצי הצפוני', objects: earthAt(P[0]), pin: [P[0][0], 0.7, P[0][2]] },
        spring: { name: 'אביב', objects: earthAt(P[3]), pin: [P[3][0], 0.7, P[3][2]] },
        axis_tilt: { name: 'נטיית הציר 23.5°', objects: [arrow(axisAt(P[2])[0], [P[2][0] + 1.2 * Math.sin(tilt), 1.2 * Math.cos(tilt), P[2][2]], '#e63946', { sw: 3 })], pin: [P[2][0] + 0.45, 1.1, P[2][2]] },
      },
    });
  }

  // ---- the water cycle: sea, sun, evaporation, clouds, rain, a mountain, rivers back to the sea
  {
    const cloud = (c) => scatter(7, 0, 0.55, 3, 0.45).map((p) => ball([c[0] + p[0] * 1.6, c[1] + p[1], c[2] + p[2]], 0.48, '#f1f3f5', { mat: 'soft', opacity: 0.95 }));
    VL.models.add('water_cycle', {
      title: 'מחזור המים',
      camera: { yaw: -0.2, pitch: 0.28, dist: 13 },
      turn: false,
      parts: {
        sea: { name: 'ים', objects: [box([2.0, -1.55, 0], [4.4, 0.35, 3.0], '#0077b6', { mat: 'glossy', opacity: 0.9 })], pin: [2.6, -1.35, 0.9] },
        land: { name: 'יבשה והר', objects: [box([-2.3, -1.55, 0], [4.2, 0.4, 3.0], '#6a994e', { mat: 'matte' }), { shape: 'cylinder', at: [-2.6, -0.35, -0.2], r: 1.6, r2: 0.15, h: 2.1, color: '#7f5539', sides: 7, mat: 'matte' }, { shape: 'cylinder', at: [-2.6, 0.55, -0.2], r: 0.55, r2: 0.08, h: 0.5, color: '#f8f9fa', sides: 7 }], pin: [-2.6, 0.3, 0.6] },
        sun: { name: 'השמש', objects: [ball([4.1, 2.9, -0.6], 0.6, '#ffb703', { mat: 'glow' })] },
        evaporation: { name: 'אידוי', objects: [0.8, 2.0, 3.2].map((x) => flow([[x, -1.3, 0.3], [x - 0.2, 0.2, 0.3], [x - 0.5, 1.6, 0.2]], 4, '#caf0f8', { r: 0.09, speed: 0.1 })), pin: [2.0, 0.0, 0.4] },
        condensation: { name: 'עיבוי ועננים', objects: [...cloud([0.6, 2.1, 0]), ...cloud([-1.8, 2.4, -0.3])], pin: [0.6, 2.6, 0.3] },
        precipitation: { name: 'משקעים', objects: [-2.6, -1.9, -1.2].map((x) => flow([[x, 1.9, 0], [x - 0.2, -0.2, 0.1]], 5, '#48cae4', { r: 0.06, speed: 0.25 })), pin: [-1.4, 1.0, 0.2] },
        runoff: { name: 'זרימה חזרה לים', objects: [tube([[-2.3, -0.2, 0.9], [-1.4, -1.1, 1.1], [-0.4, -1.33, 1.2], [0.6, -1.35, 1.1]], '#48cae4', 0, { w: 0.07 }), flow([[-2.3, -0.2, 0.95], [-1.4, -1.05, 1.15], [-0.4, -1.28, 1.25], [0.6, -1.3, 1.15]], 5, '#90e0ef', { r: 0.06, speed: 0.12 })], pin: [-1.0, -1.2, 1.2] },
        groundwater: { name: 'מי תהום', objects: [tube([[-3.8, -1.8, 0.4], [-1.5, -1.85, 0.4], [0.5, -1.75, 0.4]], '#00b4d8', 0, { w: 0.05, dash: true, opacity: 0.8 })], pin: [-1.5, -1.85, 0.5] },
      },
    });
  }

})();
