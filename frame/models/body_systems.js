// Ready-made 3D models, family "חושים ומערכות" (more body systems): the ear, the kidneys and urinary system, the skin.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('body_systems', 'חושים ומערכות');
  const { ball, box, cyl, egg, rod, tube, flow, ring, helix, slab, curve } = VL.models.make;
  const PI = Math.PI;
  const soft = (more) => ({ mat: 'soft', ...more });

  // ---- the ear cut open: outer ear, ear canal, eardrum, the three little bones, cochlea, balance canals, the nerve, sound
  {
    const cochlea = Array.from({ length: 70 }, (_, i) => { const t = PI * 0.75 - (i / 69) * PI * 5, r = 0.62 * (1 - i / 80); return [2.0 + r * Math.cos(t), -0.5 + r * Math.sin(t), 0.05 + i * 0.004]; });
    const waves = [0, 1, 2].map((i) => tube(ring([-4.0, 0.1, 0], 0.35 + i * 0.3, PI / 2, 0, 16, -0.7, 0.7), '#4cc9f0', 0, { w: 0.03 }));
    const bone = { mat: 'matte', zb: 0.5 }, B = '#fff6e5';
    VL.models.add('ear', {
      title: 'האוזן',
      words: ['אוזן', 'אוזניים', 'שמיעה', 'עור התוף', 'שבלול', 'עצמות השמע', 'ear', 'hearing', 'eardrum', 'cochlea', 'שיווי משקל', 'קול'],
      camera: { yaw: -0.1, pitch: 0.12, dist: 9 },
      turn: false,
      ground: false,
      parts: {
        outer_ear: { name: 'אפרכסת', objects: [slab([0, 0, 0], curve([[-2.45, 1.5], [-1.9, 1.6], [-1.45, 1.2], [-1.35, 0.5], [-1.4, -0.4], [-1.6, -1.0], [-1.95, -1.4], [-2.3, -1.2], [-2.35, -0.5], [-2.75, 0.3], [-2.85, 1.0]], 6, true), 0.45, '#f4a582', soft()), tube(curve([[-1.7, 0.75, 0.24], [-1.75, 1.2, 0.24], [-2.2, 1.35, 0.24], [-2.6, 1.0, 0.24], [-2.5, 0.3, 0.24], [-2.15, -0.4, 0.24], [-2.05, -1.0, 0.24]]), '#d9805f', 0, { w: 0.07, mat: 'soft', zb: 0.5 }), egg([-1.75, 0.0, 0.2], [0.3, 0.4, 0.08], '#c46a4a', soft({ zb: 0.5 }))], pin: [-2.6, 0.9, 0.25] },
        canal: { name: 'תעלת השמע', objects: [rod([-1.6, 0.02, 0.1], [0.05, 0.05, 0.1], 0.3, '#e9967a', soft({ r2: 0.24, opacity: 0.8, zb: 0.4 }))], pin: [-0.7, 0.3, 0.2] },
        bone: { name: 'עצם הרקה', objects: [slab([0, 0, -0.75], curve([[-1.2, 1.5], [0.6, 1.7], [2.4, 1.5], [3.1, 0.6], [2.9, -1.1], [1.6, -1.6], [-0.4, -1.45], [-1.25, -0.9]], 6, true), 0.3, '#eadcc6', { mat: 'matte', zb: -2 })], pin: [-0.3, 1.3, -0.5] },
        eardrum: { name: 'עור התוף', objects: [rod([0.02, 0.08, 0.1], [0.07, 0.06, 0.1], 0.36, '#ff8fa3', { mat: 'soft', sides: 28, zb: 0.5 })], pin: [0.08, 0.4, 0.15] },
        ossicles: { name: 'עצמות השמע', objects: [ball([0.36, 0.5, 0.1], 0.15, B, bone), rod([0.36, 0.5, 0.1], [0.14, 0.02, 0.1], 0.055, B, bone), ball([0.66, 0.46, 0.1], 0.13, B, bone), rod([0.4, 0.5, 0.1], [0.66, 0.46, 0.1], 0.07, B, bone), rod([0.66, 0.46, 0.1], [0.76, 0.02, 0.1], 0.05, B, bone), rod([0.76, 0.02, 0.1], [1.12, -0.02, 0.1], 0.04, B, bone), rod([1.1, -0.02, 0.1], [1.17, -0.02, 0.1], 0.13, B, bone)], pin: [0.55, 0.62, 0.1] },
        cochlea: { name: 'שבלול', objects: [tube(cochlea, '#c77dff', 0, { w: 0.13, mat: 'soft' }), egg([1.45, 0.05, 0], [0.34, 0.3, 0.25], '#c77dff', soft())], pin: [2.2, -1.0, 0.2] },
        canals: { name: 'תעלות שיווי המשקל', objects: [tube(ring([1.35, 0.72, 0], 0.42, PI / 2, 0, 28), '#9d4edd', 0, { w: 0.075 }), tube(ring([1.7, 0.55, 0.1], 0.4, 0.3, 0.2, 28), '#9d4edd', 0, { w: 0.075 }), tube(ring([1.65, 0.7, -0.05], 0.42, PI / 2, 1.1, 28), '#7b2cbf', 0, { w: 0.075 })], pin: [1.35, 1.15, 0] },
        nerve: { name: 'עצב השמע', objects: [tube(curve([[2.1, -0.4, 0.0], [2.6, -0.1, 0.0], [3.1, 0.25, 0], [3.7, 0.4, 0]]), '#ffd166', 0, { w: 0.12 })], pin: [3.3, 0.33, 0.1] },
        sound: { name: 'גלי קול', objects: [...waves, flow([[-3.6, 0.1, 0.1], [-1.7, 0.05, 0.4], [0.0, 0.05, 0.4]], 5, '#4cc9f0', { r: 0.06, speed: 0.15, zb: 1 })], pin: [-3.35, 0.5, 0] },
      },
    });
  }

  // ---- the kidneys and urinary system: two kidneys, the blood vessels that bring and take blood, ureters, bladder, urethra
  {
    const kidney = (s) => [egg([s * 0.95, 0.9, 0], [0.42, 0.65, 0.3], '#a4161a', soft({ tilt: [0, 0, s * -0.2] })), egg([s * 0.75, 0.9, 0.05], [0.14, 0.25, 0.2], '#e5989b', soft())];
    VL.models.add('kidneys', {
      title: 'הכליות ודרכי השתן',
      words: ['כליה', 'כליות', 'שתן', 'שלפוחית', 'שלפוחית השתן', 'מערכת ההפרשה', 'הפרשה', 'kidney', 'kidneys', 'urine', 'bladder', 'excretion', 'סינון הדם'],
      camera: { yaw: -0.15, pitch: 0.15, dist: 9 },
      turn: false,
      ground: false,
      parts: {
        kidneys: { name: 'כליות', objects: [...kidney(1), ...kidney(-1)], pin: [-1.3, 1.1, 0.2] },
        aorta: { name: 'אבי העורקים ועורקי הכליה', objects: [rod([0.12, 2.2, -0.2], [0.12, -0.6, -0.2], 0.11, '#d62839'), rod([0.12, 1.0, -0.2], [0.75, 0.95, 0], 0.05, '#d62839'), rod([0.12, 1.0, -0.2], [-0.75, 0.95, 0], 0.05, '#d62839')], pin: [0.12, 1.9, -0.2] },
        vena_cava: { name: 'וריד נבוב ורידי הכליה', objects: [rod([-0.15, 2.2, -0.3], [-0.15, -0.6, -0.3], 0.12, '#3a6ea5'), rod([-0.15, 0.82, -0.3], [-0.75, 0.8, 0], 0.05, '#3a6ea5'), rod([-0.15, 0.82, -0.3], [0.75, 0.8, 0], 0.05, '#3a6ea5')], pin: [-0.15, 1.7, -0.3] },
        ureters: { name: 'שופכנים', objects: [1, -1].map((s) => tube([[s * 0.75, 0.7, 0.1], [s * 0.55, -0.2, 0.15], [s * 0.3, -1.05, 0.2]], '#f6bd60', 0, { w: 0.04 })), pin: [0.6, -0.1, 0.2] },
        bladder: { name: 'שלפוחית השתן', objects: [egg([0, -1.35, 0.2], [0.5, 0.42, 0.4], '#f6bd60', soft({ opacity: 0.9 }))], pin: [0.45, -1.4, 0.3] },
        urethra: { name: 'שופכה', objects: [rod([0, -1.75, 0.2], [0, -2.2, 0.2], 0.05, '#f6bd60')], pin: [0, -2.1, 0.25] },
        urine: { name: 'זרימת השתן', objects: [1, -1].map((s) => flow([[s * 0.75, 0.7, 0.12], [s * 0.55, -0.2, 0.17], [s * 0.3, -1.05, 0.22]], 4, '#ffe066', { r: 0.05, speed: 0.12 })), pin: [-0.55, -0.2, 0.2] },
      },
    });
  }

  // ---- the skin cut open: epidermis, dermis, fat under it, a hair and its root, a sweat gland, blood vessels, a nerve ending
  VL.models.add('skin', {
    title: 'מבנה העור',
    words: ['עור', 'שכבות העור', 'אפידרמיס', 'דרמיס', 'בלוטת זיעה', 'זקיק שערה', 'הזעה', 'skin', 'epidermis', 'dermis', 'sweat', 'hair follicle', 'מגע'],
    camera: { yaw: -0.55, pitch: 0.3, dist: 9 },
    parts: {
      epidermis: { name: 'אפידרמיס (שכבה עליונה)', objects: [box([0, 1.05, 0], [3.4, 0.3, 2.0], '#f4c7a1', soft())], pin: [-1.6, 1.1, 1.0] },
      dermis: { name: 'דרמיס', objects: [box([0, 0.2, 0], [3.4, 1.4, 2.0], '#f2a7a0', soft({ opacity: 0.6 }))], pin: [-1.65, 0.3, 1.0] },
      fat: { name: 'שכבת שומן', objects: [box([0, -0.95, 0], [3.4, 0.9, 2.0], '#ffe5a0', soft({ opacity: 0.6 })), ...[-1.1, -0.4, 0.3, 1.0].map((x) => ball([x, -0.95, 0.75], 0.22, '#ffd166', soft()))], pin: [1.65, -0.9, 1.0] },
      hair: { name: 'שערה וזקיק', objects: [rod([-0.6, -0.3, 0], [-0.75, 2.2, 0], 0.035, '#3d2c1e'), egg([-0.6, -0.35, 0], [0.14, 0.22, 0.14], '#9c6644', soft()), cyl([-0.62, 0.3, 0], 0.12, 1.3, '#e5989b', { mat: 'soft', opacity: 0.7 })], pin: [-0.75, 2.0, 0] },
      sweat_gland: { name: 'בלוטת זיעה', objects: [tube(helix(0.15, -0.9, -0.6, 3).map((p) => [p[0] + 0.7, p[1], p[2]]), '#4cc9f0', 0, { w: 0.04 }), tube([[0.7, -0.6, 0], [0.75, 0.4, 0], [0.7, 1.22, 0]], '#4cc9f0', 0, { w: 0.03 }), flow([[0.7, -0.6, 0], [0.75, 0.4, 0], [0.7, 1.25, 0], [0.7, 1.6, 0]], 4, '#90e0ef', { r: 0.05, speed: 0.1 })], pin: [0.75, -0.8, 0.2] },
      vessels: { name: 'כלי דם', objects: [tube([[-1.7, -0.2, 0.6], [-0.5, 0.2, 0.6], [0.6, -0.1, 0.6], [1.7, 0.1, 0.6]], '#d62839', 0, { w: 0.05 }), tube([[-1.7, -0.35, 0.3], [-0.4, 0.0, 0.3], [0.7, -0.3, 0.3], [1.7, -0.1, 0.3]], '#3a6ea5', 0, { w: 0.05 })], pin: [1.6, 0.1, 0.6] },
      nerve: { name: 'קצה עצב (מגע)', objects: [tube([[1.7, -0.6, -0.4], [1.2, 0.0, -0.4], [1.3, 0.7, -0.4]], '#ffd166', 0, { w: 0.03 }), ball([1.3, 0.75, -0.4], 0.08, '#ffb703', { mat: 'glow' })], pin: [1.3, 0.75, -0.4] },
    },
  });
})();
