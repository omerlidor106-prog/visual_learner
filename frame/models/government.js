// Ready-made 3D models, family "ממשל, חוק וחברה" (government): a parliament hall, the scales of justice, voting.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('government', 'ממשל, חוק וחברה');
  const { ball, box, cyl, rod, tube, flow, ring } = VL.models.make;
  const PI = Math.PI;

  // ---- a parliament hall: rows of seats in a horseshoe, the government table, the speaker's chair, the podium, the flag, the public gallery
  {
    const seats = [], colors = ['#3a86ff', '#3a86ff', '#e63946', '#2a9d8f', '#ffb703', '#8338ec'];
    for (let row = 0; row < 3; row++) {
      const r = 1.5 + row * 0.55, n = 9 + row * 3;
      for (let i = 0; i < n; i++) {
        const t = PI * 0.1 + (PI * 0.8 * i) / (n - 1);
        seats.push(box([r * Math.cos(t), -0.82 + row * 0.25, -r * Math.sin(t) + 0.6], [0.34, 0.28, 0.34], colors[Math.floor((i / n) * colors.length)], { mat: 'soft', tilt: [0, t - PI / 2, 0] }));
        // (one seat per member; the colours stand for the parties)
      }
    }
    VL.models.add('parliament', {
      title: 'אולם הפרלמנט',
      words: ['פרלמנט', 'כנסת', 'מליאה', 'חברי כנסת', 'קואליציה', 'אופוזיציה', 'חקיקה', 'חוק', 'חוקים', 'ממשלה', 'דמוקרטיה', 'parliament', 'congress', 'legislature', 'government', 'democracy', 'סיעות', 'הרשות המחוקקת'],
      camera: { yaw: 0, pitch: 0.6, dist: 10 },
      turn: false,
      parts: {
        seats: { name: 'מושבי חברי הפרלמנט', objects: seats, pin: [-2.0, -0.5, -0.8] },
        government_table: { name: 'שולחן הממשלה', objects: [tube(ring([0, -0.85, 0.6], 1.0, 0, 0, 20, PI * 1.2, PI * 1.8), '#7f5539', 0, { w: 0.12, mat: 'glossy' })], pin: [0, -0.8, -0.4] },
        speaker: { name: 'כיסא היושב ראש', objects: [box([0, -0.55, 1.9], [0.9, 0.7, 0.5], '#5c3d2e', { mat: 'glossy' }), box([0, -0.05, 2.05], [0.4, 0.5, 0.1], '#9c2f2f', { mat: 'soft' })], pin: [0, 0.25, 2.0] },
        podium: { name: 'דוכן הנואמים', objects: [box([0, -0.7, 1.3], [0.5, 0.5, 0.35], '#7f5539', { mat: 'glossy' }), rod([0.1, -0.45, 1.2], [0.05, -0.25, 1.1], 0.015, '#212529')], pin: [0.3, -0.5, 1.3] },
        flag: { name: 'דגל', objects: [rod([1.4, -1.0, 2.0], [1.4, 0.8, 2.0], 0.03, '#adb5bd', { mat: 'metal' }), box([1.75, 0.55, 2.0], [0.65, 0.42, 0.02], '#ffffff', { mat: 'soft' }), box([1.75, 0.7, 2.01], [0.65, 0.05, 0.01], '#0038b8'), box([1.75, 0.4, 2.01], [0.65, 0.05, 0.01], '#0038b8')], pin: [1.75, 0.8, 2.0] },
        gallery: { name: 'יציע הקהל', objects: [box([0, 0.0, -2.6], [5.0, 0.15, 0.8], '#adb5bd', { mat: 'matte' }), ...[-2.3, 0, 2.3].map((x) => box([x, -0.52, -2.75], [0.12, 0.9, 0.12], '#868e96', { mat: 'matte' })), ...[-1.5, -0.5, 0.5, 1.5].map((x) => ball([x, 0.25, -2.6], 0.12, '#f4c7a1', { mat: 'soft' }))], pin: [2.4, 0.1, -2.6] },
        floor: { name: 'אולם המליאה', objects: [box([0, -1.0, -0.25], [6.0, 0.06, 5.5], '#e9ecef', { mat: 'matte', zb: -5 })], pin: [2.8, -1.0, 2.2] },
      },
    });
  }

  // ---- the scales of justice: the stand, the beam, the two pans, the weights of each side, the sword and the blindfold idea
  VL.models.add('scales_of_justice', {
    title: 'מאזני הצדק',
    words: ['צדק', 'משפט', 'בית משפט', 'שופט', 'שופטים', 'עורך דין', 'זכויות', 'שוויון', 'הרשות השופטת', 'justice', 'court', 'law', 'judge', 'rights', 'equality', 'גזר דין', 'מאזניים'],
    camera: { yaw: -0.15, pitch: 0.2, dist: 9 },
    turn: false,
    parts: {
      stand: { name: 'עמוד', objects: [cyl([0, -1.3, 0], 0.7, 0.18, '#b08968', { mat: 'metal', sides: 28 }), rod([0, -1.2, 0], [0, 1.4, 0], 0.08, '#d4a373', { mat: 'metal' }), ball([0, 1.5, 0], 0.15, '#d4a373', { mat: 'metal' })], pin: [0.1, 0, 0.1] },
      beam: { name: 'קורה', objects: [rod([-1.6, 1.3, 0], [1.6, 1.3, 0], 0.05, '#d4a373', { mat: 'metal' })], pin: [-1.0, 1.35, 0] },
      left_pan: { name: 'כף אחת (טיעוני צד א׳)', objects: [rod([-1.6, 1.3, 0], [-1.9, 0.1, 0], 0.012, '#adb5bd'), rod([-1.6, 1.3, 0], [-1.3, 0.1, 0], 0.012, '#adb5bd'), cyl([-1.6, 0.05, 0], 0.5, 0.1, '#d4a373', { r2: 0.38, mat: 'metal', sides: 28 })], pin: [-1.6, 0.0, 0.5] },
      right_pan: { name: 'כף שנייה (טיעוני צד ב׳)', objects: [rod([1.6, 1.3, 0], [1.3, 0.1, 0], 0.012, '#adb5bd'), rod([1.6, 1.3, 0], [1.9, 0.1, 0], 0.012, '#adb5bd'), cyl([1.6, 0.05, 0], 0.5, 0.1, '#d4a373', { r2: 0.38, mat: 'metal', sides: 28 })], pin: [1.6, 0.0, 0.5] },
      weights: { name: 'משקל הראיות', objects: [box([-1.6, 0.25, 0], [0.4, 0.3, 0.3], '#457b9d', { mat: 'glossy' }), box([1.55, 0.22, 0], [0.3, 0.25, 0.25], '#e63946', { mat: 'glossy' }), box([1.7, 0.2, 0.15], [0.18, 0.2, 0.18], '#e63946', { mat: 'glossy' })], pin: [1.6, 0.4, 0.2] },
      gavel: { name: 'פטיש השופט', objects: [cyl([0.9, -1.15, 0.9], 0.12, 0.5, '#5c3d2e', { axis: 'x', mat: 'glossy' }), rod([0.9, -1.15, 0.9], [0.9, -1.15, 1.6], 0.04, '#7f5539', { mat: 'glossy' }), cyl([0.9, -1.33, 0.9], 0.25, 0.08, '#5c3d2e', { mat: 'glossy' })], pin: [0.9, -1.0, 1.2] },
    },
  });

  // ---- voting: the polling booth behind its screen, the ballot papers, the envelope, the ballot box, the voters' line
  {
    const person = (x, z, shirt) => [cyl([x, -0.55, z], 0.2, 0.9, shirt, { mat: 'matte' }), ball([x, 0.1, z], 0.19, '#f4c7a1', { mat: 'soft' })];
    VL.models.add('ballot_box', {
      title: 'קלפי ובחירות',
      words: ['בחירות', 'קלפי', 'הצבעה', 'פתק הצבעה', 'מצביעים', 'בוחרים', 'זכות הבחירה', 'מפלגה', 'מפלגות', 'election', 'elections', 'vote', 'voting', 'ballot', 'democracy', 'דמוקרטיה'],
      camera: { yaw: -0.4, pitch: 0.35, dist: 10 },
      parts: {
        booth: { name: 'פרגוד', objects: [box([-1.4, -0.2, -0.6], [1.2, 1.6, 0.05], '#adb5bd', { mat: 'matte' }), box([-2.0, -0.2, -0.1], [0.05, 1.6, 1.0], '#adb5bd', { mat: 'matte' }), box([-0.8, -0.2, -0.1], [0.05, 1.6, 1.0], '#adb5bd', { mat: 'matte' })], pin: [-1.4, 0.65, -0.6] },
        ballots: { name: 'פתקי הצבעה', objects: [box([-1.4, -0.35, -0.3], [1.0, 0.25, 0.5], '#ced4da', { mat: 'matte' }), ...[0, 1, 2, 3, 4].map((i) => box([-1.8 + i * 0.2, -0.2, -0.3], [0.16, 0.02, 0.45], ['#3a86ff', '#e63946', '#2a9d8f', '#ffb703', '#8338ec'][i], { mat: 'matte' }))], pin: [-1.8, -0.15, -0.2] },
        envelope: { name: 'מעטפה', objects: [box([0.3, 0.2, 0.6], [0.35, 0.24, 0.02], '#f6bd60', { mat: 'matte', tilt: [0, 0, 0.2] }), flow([[0.3, 0.25, 0.6], [0.6, 0.3, 0.3], [0.9, -0.1, 0]], 2, '#f6bd60', { r: 0.05, speed: 0.1 })], pin: [0.3, 0.4, 0.6] },
        box: { name: 'קלפי', objects: [box([1.0, -0.6, 0], [0.8, 0.8, 0.8], '#0077b6', { mat: 'glossy', opacity: 0.85 }), box([1.0, -0.19, 0], [0.4, 0.03, 0.06], '#212529'), box([1.0, -1.05, 0], [1.4, 0.1, 1.0], '#7f5539', { mat: 'matte' })], pin: [1.0, -0.2, 0.4] },
        voters: { name: 'בוחרים בתור', objects: [...person(0.0, 0.9, '#e76f51'), ...person(0.7, 1.6, '#52b788'), ...person(1.4, 2.2, '#8338ec')], pin: [1.4, 0.35, 2.2] },
        floor: { name: 'מקום הקלפי', objects: [box([0, -1.12, 0.5], [5.0, 0.05, 4.0], '#e9ecef', { mat: 'matte' })], pin: [2.3, -1.1, 2.3] },
      },
    });
  }
})();
