// Ready-made 3D models, family "מוזיקה" (music): guitar, piano, drum.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('music', 'מוזיקה');
  const { ball, box, cyl, egg, rod, tube, flow, ring, slab, curve } = VL.models.make;
  const PI = Math.PI;
  const wood = (more) => ({ mat: 'glossy', ...more });

  // ---- a guitar: the body, the sound hole, the neck with frets, the strings, the bridge, the tuning pegs, sound coming out
  VL.models.add('guitar', {
    title: 'גיטרה',
    words: ['גיטרה', 'מיתר', 'מיתרים', 'כלי מיתר', 'כלי פריטה', 'סריג', 'צוואר', 'תיבת תהודה', 'guitar', 'strings', 'string instrument', 'fret', 'chord', 'אקורד', 'כינור', 'violin'],
    camera: { yaw: -0.25, pitch: 0.15, dist: 9 },
    ground: false,
    parts: {
      body: { name: 'תיבת תהודה', objects: [slab([0, 0, 0], curve([[-2.05, 0], [-1.85, 0.8], [-1.1, 1.15], [-0.35, 0.85], [0.05, 0.75], [0.6, 0.9], [1.1, 0.65], [1.25, 0], [1.1, -0.65], [0.6, -0.9], [0.05, -0.75], [-0.35, -0.85], [-1.1, -1.15], [-1.85, -0.8]], 6, true), 0.55, '#d4a373', wood({ zb: -1 }))], pin: [-1.6, -0.7, 0.28] },
      hole: { name: 'פתח הקול', objects: [cyl([0.05, 0, 0.27], 0.34, 0.06, '#3d2b1f', { axis: 'z', sides: 32 })], pin: [0.05, 0.3, 0.3] },
      neck: { name: 'צוואר וסריגים', objects: [box([2.1, 0, 0.25], [3.0, 0.32, 0.12], '#7f5539', wood()), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => box([0.95 + i * 0.32, 0, 0.32], [0.025, 0.32, 0.03], '#dee2e6', { mat: 'metal' }))], pin: [2.4, -0.2, 0.2] },
      head: { name: 'ראש ומכווננים', objects: [box([3.85, 0, 0.18], [0.6, 0.45, 0.1], '#5c3d2e', wood()), ...[-1, 1].flatMap((s) => [3.65, 3.85, 4.05].map((x) => cyl([x, s * 0.3, 0.18], 0.05, 0.16, '#ced4da', { mat: 'metal' })))], pin: [3.9, 0.35, 0.2] },
      strings: { name: 'מיתרים', objects: [0, 1, 2, 3, 4, 5].map((k) => rod([-1.3, -0.125 + k * 0.05, 0.36], [3.7, -0.125 + k * 0.05, 0.36], 0.007 + k * 0.002, '#e9ecef', { mat: 'metal', zb: 0.6 })), pin: [1.0, 0.1, 0.32] },
      bridge: { name: 'גשר', objects: [box([-1.3, 0, 0.3], [0.15, 0.5, 0.05], '#3d2b1f', wood())], pin: [-1.3, -0.3, 0.32] },
      sound: { name: 'גלי קול', objects: [0.4, 0.75, 1.1].map((r) => tube(ring([0.05, 0.15, 0.7], r, PI / 2, 0, 24, -2.24, -0.9), '#4cc9f0', 0, { w: 0.025, opacity: 0.8, zb: 1 })), pin: [0.05, 1.25, 0.7] },
    },
  });

  // ---- a piano: the keys (white and black), the hammers hitting the strings, the soundboard, the pedals
  {
    const white = Array.from({ length: 14 }, (_, i) => box([-2.6 + i * 0.4, -0.25, 1.0], [0.37, 0.12, 1.0], '#f8f9fa', { mat: 'glossy', zb: 0.5 }));
    const black = Array.from({ length: 14 }, (_, i) => i).filter((i) => i % 7 !== 2 && i % 7 !== 6 && i < 13).map((i) => box([-2.4 + i * 0.4, -0.13, 0.8], [0.22, 0.12, 0.6], '#212529', { mat: 'glossy', zb: 0.9 }));
    VL.models.add('piano', {
      title: 'פסנתר',
      words: ['פסנתר', 'קלידים', 'קליד', 'פטישים', 'פדלים', 'אוקטבה', 'תווים', 'סולם', 'piano', 'keys', 'keyboard instrument', 'octave', 'notes', 'scale', 'hammers'],
      camera: { yaw: -0.35, pitch: 0.4, dist: 10 },
      parts: {
        case: { name: 'גוף הפסנתר', objects: [box([0, 0.75, -0.5], [6.1, 2.1, 0.7], '#212529', { mat: 'glossy', opacity: 0.35 }), box([0, -0.45, 0.65], [6.1, 0.2, 1.8], '#212529', { mat: 'glossy', zb: -1 }), box([0, -1.0, -0.4], [6.1, 1.0, 0.9], '#212529', { mat: 'glossy', zb: -1.5 }), ...[-2.95, 2.95].flatMap((x) => [box([x, -1.0, 1.3], [0.2, 1.0, 0.2], '#212529', { mat: 'glossy' }), box([x, -0.2, 0.65], [0.2, 0.4, 1.8], '#212529', { mat: 'glossy' })])], pin: [-2.6, 1.5, -0.2] },
        white_keys: { name: 'קלידים לבנים', objects: white, pin: [-2.2, -0.2, 1.4] },
        black_keys: { name: 'קלידים שחורים', objects: black, pin: [0.4, -0.05, 0.9] },
        hammers: { name: 'פטישים', objects: Array.from({ length: 8 }, (_, i) => [rod([-2.4 + i * 0.7, 0.0, 0.0], [-2.4 + i * 0.7, 0.55, -0.35], 0.03, '#d4a373'), egg([-2.4 + i * 0.7, 0.6, -0.4], [0.1, 0.08, 0.08], '#e9ecef', { mat: 'soft' })]).flat(), pin: [-0.3, 0.6, -0.4] },
        strings: { name: 'מיתרים', objects: Array.from({ length: 10 }, (_, i) => rod([-2.7 + i * 0.6, 0.0, -0.55], [-2.7 + i * 0.6, 1.6, -0.55], 0.012, '#adb5bd', { mat: 'metal' })), pin: [2.1, 1.4, -0.55] },
        pedals: { name: 'דוושות', objects: [box([0, -1.25, 0.1], [1.3, 0.5, 0.12], '#343a40', { mat: 'glossy', zb: -0.5 }), ...[-0.35, 0, 0.35].map((x) => box([x, -1.4, 0.35], [0.18, 0.06, 0.5], '#e9c46a', { mat: 'metal' }))], pin: [0.35, -1.36, 0.5] },
      },
    });
  }

  // ---- a drum: the skin that vibrates, the shell, the tension rods, the sticks, sound waves spreading out
  VL.models.add('drum', {
    title: 'תוף ואיך נוצר צליל',
    words: ['תוף', 'תופים', 'כלי הקשה', 'עור התוף', 'מקלות', 'רטט', 'קצב', 'צליל', 'drum', 'drums', 'percussion', 'rhythm', 'beat', 'vibration'],
    camera: { yaw: -0.3, pitch: 0.45, dist: 9 },
    parts: {
      skin: { name: 'עור התוף (רוטט)', objects: [cyl([0, 0.62, 0], 1.48, 0.04, '#f8f1e3', { mat: 'matte', sides: 40 })], pin: [-0.6, 0.66, 0.4] },
      shell: { name: 'גוף התוף', objects: [cyl([0, 0, 0], 1.5, 1.2, '#c1121f', { mat: 'glossy', sides: 40 }), tube(ring([0, 0.6, 0], 1.53, 0, 0, 48), '#ced4da', 0, { w: 0.06, mat: 'metal' }), tube(ring([0, -0.6, 0], 1.53, 0, 0, 48), '#ced4da', 0, { w: 0.06, mat: 'metal' })], pin: [-1.5, -0.2, 0] },
      rods: { name: 'מותחנים', objects: Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * PI * 2; return rod([1.55 * Math.cos(t), 0.55, 1.55 * Math.sin(t)], [1.55 * Math.cos(t), -0.55, 1.55 * Math.sin(t)], 0.03, '#ced4da', { mat: 'metal' }); }), pin: [1.55, 0, 0] },
      sticks: { name: 'מקלות', objects: [rod([0.3, 0.75, 0.2], [2.2, 1.9, 1.2], 0.045, '#d4a373', wood()), rod([-0.4, 0.95, -0.1], [1.6, 2.2, -0.6], 0.045, '#d4a373', wood()), ball([0.3, 0.75, 0.2], 0.07, '#d4a373', wood())], pin: [2.2, 1.9, 1.2] },
      waves: { name: 'גלי קול', objects: [1.9, 2.4, 2.9].map((r, k) => tube(ring([0, 0.62, 0], r, 0, 0, 48), '#4cc9f0', 0, { w: 0.025, opacity: 0.8 - k * 0.2 })), pin: [-2.4, 0.62, 1.2] },
      air: { name: 'אוויר שנדחס', objects: [0, 1, 2, 3].map((k) => flow([[0, 0.7, 0], [Math.cos(k * 1.6) * 3, 0.9, Math.sin(k * 1.6) * 3]], 3, '#90e0ef', { r: 0.06, speed: 0.4 })), pin: [2.4, 0.9, -1.0] },
    },
  });
})();
