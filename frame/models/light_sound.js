// Ready-made 3D models, family "אור, גלים וקול" (light_sound): lens, prism, wave.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('light_sound', 'אור, גלים וקול');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


  // ---- a converging lens: parallel rays bend through the lens and meet at the focus
  {
    const rays = [-1.0, -0.5, 0, 0.5, 1.0].map((y) => [[-4, y, 0], [0, y, 0], [2.4, 0, 0], [3.8, -y * 0.58, 0]]);
    VL.models.add('lens', {
      title: 'עדשה מרכזת',
      words: ['עדשה', 'עדשות', 'מוקד', 'שבירת אור', 'lens', 'focus', 'refraction', 'זכוכית מגדלת', 'משקפיים'],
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

  // ---- a prism: white light comes in, bends twice and comes out split into the colours of the rainbow
  {
    const cols = ['#e63946', '#f77f00', '#ffd60a', '#38b000', '#0096c7', '#3a0ca3', '#7209b7'];
    VL.models.add('prism', {
      title: 'מנסרה ופיזור האור',
      words: ['מנסרה', 'פיזור האור', 'קשת בענן', 'צבעי הקשת', 'אור לבן', 'ספקטרום', 'שבירת אור', 'prism', 'rainbow', 'spectrum', 'dispersion', 'white light', 'ניוטון'],
      camera: { yaw: 0, pitch: 0.25, dist: 9 },
      turn: false,
      ground: false,
      parts: {
        prism: { name: 'מנסרה', objects: [cyl([0, 0, 0], 1.0, 1.2, '#e0fbfc', { axis: 'z', sides: 3, rot: Math.PI / 2, mat: 'glass', opacity: 0.45 })], pin: [0, 1.0, 0] },
        white_light: { name: 'אור לבן', objects: [tube([[-3.0, -0.4, 0], [-0.45, 0.15, 0]], '#ffffff', 0, { w: 0.09, mat: 'matte' }), flow([[-3.0, -0.4, 0], [-0.45, 0.15, 0]], 4, '#ffd60a', { r: 0.06, speed: 0.2, zb: 0.5 })], pin: [-2.2, -0.2, 0] },
        inside: { name: 'השבירה בתוך המנסרה', objects: [tube([[-0.45, 0.15, 0], [0.4, -0.05, 0]], '#ffffff', 0, { w: 0.07, mat: 'matte', zb: 1 })], pin: [0, 0.05, 0] },
        spectrum: { name: 'צבעי הקשת', objects: cols.map((c, i) => rod([0.4, -0.05, 0], [3.0, 0.5 - i * 0.28, 0], 0.035, c, { mat: 'glow' })), pin: [3.0, -0.4, 0] },
        screen: { name: 'מסך', objects: [box([3.15, -0.35, 0], [0.06, 2.4, 1.2], '#f8f9fa', { mat: 'matte' })], pin: [3.2, 0.8, 0] },
      },
    });
  }

  // ---- a wave: a rope shaken into a wave, its crest and trough, wavelength, amplitude, the direction it travels
  {
    const W = Array.from({ length: 61 }, (_, i) => { const x = -3 + i * 0.1; return [x, 0.8 * Math.sin(x * 2.1), 0]; });
    const L = (2 * Math.PI) / 2.1, c1 = Math.PI / 2 / 2.1 - L; // a crest near the left, a whole wavelength still to its right
    VL.models.add('wave', {
      title: 'גל',
      words: ['גל', 'גלים', 'אורך גל', 'משרעת', 'תדירות', 'אמפליטודה', 'שיא', 'שפל', 'wave', 'waves', 'wavelength', 'amplitude', 'frequency', 'crest', 'trough', 'גלי קול'],
      camera: { yaw: 0, pitch: 0.15, dist: 9 },
      turn: false,
      ground: false,
      parts: {
        wave: { name: 'הגל', objects: [tube(W, '#3a86ff', 0, { w: 0.05 }), flow(W, 6, '#90e0ef', { r: 0.06, speed: 0.12 })], pin: W[50] },
        crest: { name: 'שיא (רכס)', objects: [ball([c1, 0.8, 0], 0.11, '#e63946', { mat: 'glow' })], pin: [c1, 0.8, 0] },
        trough: { name: 'שפל', objects: [ball([c1 + L / 2, -0.8, 0], 0.11, '#2a9d8f', { mat: 'glow' })], pin: [c1 + L / 2, -0.8, 0] },
        wavelength: { name: 'אורך גל (λ)', objects: [arrow([c1, 1.2, 0], [c1 + L, 1.2, 0], '#8338ec', { w: 0.03 }), arrow([c1 + L, 1.2, 0], [c1, 1.2, 0], '#8338ec', { w: 0.03 })], pin: [c1 + L / 2, 1.2, 0] },
        amplitude: { name: 'משרעת', objects: [arrow([c1 - 0.25, 0, 0], [c1 - 0.25, 0.8, 0], '#f4a261', { w: 0.03 })], pin: [c1 - 0.25, 0.4, 0] },
        axis: { name: 'קו האיזון', objects: [line([-3.1, 0, 0], [3.1, 0, 0], '#adb5bd', { dash: true })], pin: [-2.8, 0, 0] },
        direction: { name: 'כיוון ההתקדמות', objects: [arrow([-1.0, -1.5, 0], [1.0, -1.5, 0], '#212529', { w: 0.05 })], pin: [0.8, -1.5, 0] },
      },
    });
  }
})();
