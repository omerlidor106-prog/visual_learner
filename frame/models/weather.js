// Ready-made 3D models, family "מזג אוויר ואקלים" (weather): seasons, water_cycle, thunderstorm, greenhouse_effect.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('weather', 'מזג אוויר ואקלים');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;
  const PI = Math.PI;


  // ---- the seasons: the earth at four places on its orbit, its axis always tilted the same
  // way (23.5°), so first one half and then the other leans toward the sun
  {
    const R = 3.6, tilt = 0.41;
    const axisAt = (c) => [[c[0] - 0.95 * Math.sin(tilt), c[1] - 0.95 * Math.cos(tilt), c[2]], [c[0] + 0.95 * Math.sin(tilt), c[1] + 0.95 * Math.cos(tilt), c[2]]];
    const earthAt = (c) => [ball(c, 0.55, '#3a86ff', { mat: 'glossy' }), rod(...axisAt(c), 0.03, '#e63946')];
    // the earth goes round counter-clockwise seen from the north (above): summer on the left, then autumn nearest the reader
    const P = [[R, 0, 0], [0, 0, R], [-R, 0, 0], [0, 0, -R]];
    VL.models.add('seasons', {
      title: 'עונות השנה',
      words: ['עונות השנה', 'עונות', 'קיץ', 'חורף', 'אביב', 'סתיו', 'נטיית הציר', 'seasons', 'summer', 'winter', 'equinox'],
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
      words: ['מחזור המים', 'התאדות', 'עננים', 'גשם', 'משקעים', 'עיבוי', 'water cycle', 'evaporation', 'condensation', 'precipitation', 'rain'],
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

  // ---- a thunderstorm: the tall storm cloud and its anvil top, charges in the cloud, lightning, rain, rising air, the ground
  {
    const puffs = [[0, 1.2, 0, 0.9], [-0.9, 0.9, 0.2, 0.75], [0.9, 0.9, -0.1, 0.75], [-0.3, 1.9, 0, 0.75], [0.4, 2.4, 0.1, 0.65], [0, 0.6, 0.6, 0.7], [-1.6, 0.6, 0, 0.55], [1.6, 0.6, 0.1, 0.55]];
    const bolt = [[0.3, 0.2, 0.3], [0.05, -0.4, 0.35], [0.35, -0.7, 0.35], [0.0, -1.4, 0.4], [0.25, -1.7, 0.4], [0.05, -2.3, 0.45]];
    VL.models.add('thunderstorm', {
      title: 'סופת רעמים',
      words: ['סופה', 'סופת רעמים', 'ברק', 'ברקים', 'רעם', 'רעמים', 'ענן סערה', 'thunderstorm', 'lightning', 'thunder', 'storm', 'גשם', 'חשמל סטטי'],
      camera: { yaw: -0.3, pitch: 0.15, dist: 12 },
      parts: {
        cloud: { name: 'ענן סערה', objects: puffs.map(([x, y, z, r], i) => ball([x, y, z], r, i < 3 ? '#6c757d' : '#adb5bd', { mat: 'soft', opacity: 0.95 })), pin: [-1.3, 1.2, 0.4] },
        anvil: { name: 'ראש הסדן', objects: [egg([0.3, 3.0, 0], [2.2, 0.3, 1.2], '#dee2e6', { mat: 'soft' })], pin: [2.2, 3.0, 0] },
        charges: { name: 'מטענים בענן', objects: [...[[-0.5, 2.6, 0.7], [0.5, 2.7, 0.7], [1.0, 2.5, 0.5]].map((p) => ball(p, 0.1, '#e63946', { mat: 'glow' })), ...[[-0.7, 0.5, 1.0], [0.2, 0.4, 1.1], [0.9, 0.5, 0.9]].map((p) => ball(p, 0.1, '#3a86ff', { mat: 'glow' }))], pin: [0.2, 0.4, 1.1] },
        lightning: { name: 'ברק', objects: [tube(bolt, '#fff3b0', 0, { w: 0.06, mat: 'glow' }), tube(bolt.map((p) => [p[0], p[1], p[2] - 0.01]), '#ffd60a', 0, { w: 0.14, mat: 'glow', opacity: 0.35 })], pin: [0.35, -0.7, 0.4] },
        rain: { name: 'גשם', objects: [-1.3, -0.8, -0.3, 0.8, 1.3].map((x, i) => flow([[x, 0.1, -0.2], [x - 0.1, -1.0, -0.2], [x - 0.2, -2.3, -0.2]], 4, '#4cc9f0', { r: 0.045, speed: 0.25 + (i % 2) * 0.05 })), pin: [-1.4, -1.2, -0.2] },
        updraft: { name: 'זרם אוויר עולה', objects: [arrow([2.4, -2.0, 0], [2.4, 1.5, 0], '#f4a261', { w: 0.05 }), arrow([-2.4, -2.0, 0], [-2.4, 1.5, 0], '#f4a261', { w: 0.05 })], pin: [2.4, 0.5, 0] },
        ground: { name: 'קרקע', objects: [box([0, -2.4, 0], [6.0, 0.1, 2.8], '#74c69d', { mat: 'matte' })], pin: [-2.7, -2.35, 1.2] },
      },
    });
  }

  // ---- the greenhouse effect: the sun, sunlight coming in, the warmed ground, heat going up, gases in the air that send part of it back
  {
    const gas = scatter(14, 0.2, 1, 7).map((p) => [p[0] * 2.6, 1.4 + p[1] * 0.25, p[2] * 0.9]);
    VL.models.add('greenhouse_effect', {
      title: 'אפקט החממה',
      words: ['אפקט החממה', 'גזי חממה', 'התחממות גלובלית', 'שינוי האקלים', 'משבר האקלים', 'קרינה תת אדומה', 'greenhouse effect', 'greenhouse gases', 'global warming', 'climate change', 'אטמוספרה'],
      camera: { yaw: -0.25, pitch: 0.2, dist: 11 },
      parts: {
        sun: { name: 'השמש', objects: [ball([-2.6, 3.2, 0], 0.5, '#ffbe0b', { mat: 'glow' })], pin: [-2.6, 3.2, 0] },
        sunlight: { name: 'אור השמש נכנס', objects: [-1.2, 0.0].map((x) => arrow([-2.2, 2.9, 0], [x, -0.5, 0.2], '#ffd166', { w: 0.05 })), pin: [-1.5, 1.6, 0.1] },
        ground: { name: 'פני כדור הארץ', objects: [box([0, -0.8, 0], [6.4, 0.5, 2.2], '#74c69d', { mat: 'matte' }), box([2.2, -0.52, 0], [1.6, 0.06, 2.2], '#48cae4', { mat: 'glossy' })], pin: [-2.8, -0.6, 1.0] },
        heat: { name: 'חום (קרינה תת־אדומה)', objects: [arrow([0.4, -0.5, 0], [0.9, 1.25, 0], '#e63946', { w: 0.05 }), arrow([0.95, 1.25, 0], [1.5, -0.4, 0], '#e63946', { w: 0.05, dash: true })], pin: [0.6, 0.4, 0] },
        escape: { name: 'חום שבורח לחלל', objects: [arrow([1.9, -0.5, 0], [2.6, 3.0, 0], '#f4a261', { w: 0.04 })], pin: [2.5, 2.6, 0] },
        atmosphere: { name: 'אטמוספרה', objects: [box([0, 1.4, 0], [6.4, 0.7, 2.2], '#90e0ef', { mat: 'glass', opacity: 0.22, zb: 2 })], pin: [-2.9, 1.6, 1.0] },
        gases: { name: 'גזי חממה (CO₂, מתאן)', objects: gas.map((p, i) => ball(p, 0.08, i % 3 ? '#6c757d' : '#212529', { mat: 'glossy' })), pin: gas[3] },
      },
    });
  }
})();
