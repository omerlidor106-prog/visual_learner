// Ready-made 3D models, family "ספורט" (sports): soccer_field, olympic_podium, running_track.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('sports', 'ספורט');
  const { ball, box, cyl, rod, tube, flow, ring } = VL.models.make;
  const PI = Math.PI;
  const chalk = (pts) => tube(pts, '#ffffff', 0, { w: 0.025, mat: 'matte' });
  const person = (at, color) => [cyl([at[0], at[1] + 0.25, at[2]], 0.1, 0.5, color, { mat: 'matte' }), ball([at[0], at[1] + 0.6, at[2]], 0.1, '#f4c7a1', { mat: 'soft' })];

  // ---- a football (soccer) pitch: the field and its lines, the goals, the players of two teams, the ball
  VL.models.add('soccer_field', {
    title: 'מגרש כדורגל',
    words: ['כדורגל', 'מגרש', 'שער', 'שוער', 'שחקנים', 'קבוצה', 'משחק', 'ספורט', 'football', 'soccer', 'goal', 'pitch', 'team', 'players', 'sport'],
    camera: { yaw: -0.2, pitch: 0.6, dist: 11 },
    parts: {
      field: { name: 'מגרש דשא', objects: [box([0, -1.0, 0], [6.0, 0.08, 3.8], '#52b788', { mat: 'matte', zb: -8 }), ...[-2.25, -0.75, 0.75, 2.25].map((x) => box([x, -0.955, 0], [0.75, 0.01, 3.8], '#40916c', { mat: 'matte', zb: -6 }))], pin: [-2.6, -0.95, 1.6] },
      lines: { name: 'קווי המגרש', objects: [chalk([[-2.9, -0.94, -1.8], [2.9, -0.94, -1.8], [2.9, -0.94, 1.8], [-2.9, -0.94, 1.8], [-2.9, -0.94, -1.8]]), chalk([[0, -0.94, -1.8], [0, -0.94, 1.8]]), chalk(ring([0, -0.94, 0], 0.55, 0, 0, 40)), chalk([[-2.9, -0.94, -0.9], [-2.2, -0.94, -0.9], [-2.2, -0.94, 0.9], [-2.9, -0.94, 0.9]]), chalk([[2.9, -0.94, -0.9], [2.2, -0.94, -0.9], [2.2, -0.94, 0.9], [2.9, -0.94, 0.9]])], pin: [0, -0.94, -1.8] },
      goals: { name: 'שערים', objects: [-1, 1].flatMap((s) => [rod([s * 2.95, -0.95, -0.45], [s * 2.95, -0.45, -0.45], 0.03, '#ffffff', { mat: 'metal' }), rod([s * 2.95, -0.95, 0.45], [s * 2.95, -0.45, 0.45], 0.03, '#ffffff', { mat: 'metal' }), rod([s * 2.95, -0.45, -0.45], [s * 2.95, -0.45, 0.45], 0.03, '#ffffff', { mat: 'metal' }), box([s * 3.15, -0.7, 0], [0.4, 0.5, 0.9], '#e9ecef', { mat: 'soft', opacity: 0.35 })]), pin: [2.95, -0.45, 0.45] },
      team_a: { name: 'קבוצה אחת', objects: [[-2.7, 0], [-1.8, -0.8], [-1.6, 0.9], [-0.7, 0.2], [0.4, -0.9]].flatMap(([x, z]) => person([x, -0.95, z], '#e63946')), pin: [-1.6, -0.3, 0.9] },
      team_b: { name: 'קבוצה שנייה', objects: [[2.7, 0], [1.8, 0.7], [1.5, -0.8], [0.8, 0.5], [-0.3, 1.1]].flatMap(([x, z]) => person([x, -0.95, z], '#1d3557')), pin: [1.8, -0.3, 0.7] },
      ball: { name: 'כדור', objects: [ball([0.15, -0.85, -0.2], 0.1, '#f8f9fa', { mat: 'glossy' })], pin: [0.15, -0.8, -0.2] },
      pass: { name: 'מסירה', objects: [flow([[0.15, -0.85, -0.2], [1.0, -0.4, -0.3], [1.8, -0.85, -0.6]], 3, '#ffd166', { r: 0.05, speed: 0.4 })], pin: [1.0, -0.4, -0.3] },
    },
  });

  // ---- an Olympic podium: the three steps, the medals, the flags, the Olympic rings
  VL.models.add('olympic_podium', {
    title: 'פודיום ומדליות',
    words: ['אולימפיאדה', 'המשחקים האולימפיים', 'פודיום', 'מדליה', 'מדליות', 'זהב', 'כסף', 'ארד', 'מנצח', 'תחרות', 'אלוף', 'olympics', 'olympic', 'podium', 'medal', 'gold', 'silver', 'bronze', 'winner', 'competition'],
    camera: { yaw: -0.2, pitch: 0.25, dist: 10 },
    parts: {
      first: { name: 'מקום ראשון', objects: [box([0, -0.4, 0], [1.4, 1.4, 1.2], '#f8f9fa', { mat: 'matte' }), cyl([0, -0.2, 0.61], 0.28, 0.04, '#e9c46a', { axis: 'z', mat: 'metal' }), ...person([0, 0.3, 0], '#e9c46a')], pin: [0, 1.0, 0] },
      second: { name: 'מקום שני', objects: [box([-1.45, -0.65, 0], [1.4, 0.9, 1.2], '#f8f9fa', { mat: 'matte' }), cyl([-1.45, -0.6, 0.61], 0.28, 0.04, '#adb5bd', { axis: 'z', mat: 'metal' }), ...person([-1.45, -0.2, 0], '#adb5bd')], pin: [-1.45, 0.5, 0] },
      third: { name: 'מקום שלישי', objects: [box([1.45, -0.8, 0], [1.4, 0.6, 1.2], '#f8f9fa', { mat: 'matte' }), cyl([1.45, -0.8, 0.61], 0.28, 0.04, '#b08968', { axis: 'z', mat: 'metal' }), ...person([1.45, -0.5, 0], '#b08968')], pin: [1.45, 0.2, 0] },
      flags: { name: 'דגלים', objects: [-1.5, 0, 1.5].flatMap((x, i) => [rod([x * 1.2, -1.1, -1.4], [x * 1.2, 2.2 - Math.abs(i - 1) * 0.4, -1.4], 0.02, '#adb5bd', { mat: 'metal' }), box([x * 1.2 + 0.35, 1.95 - Math.abs(i - 1) * 0.4, -1.4], [0.7, 0.45, 0.02], ['#1d3557', '#e63946', '#2a9d8f'][i], { mat: 'soft' })]), pin: [0.35, 2.0, -1.4] },
      rings: { name: 'הטבעות האולימפיות', objects: [[-0.9, 0, '#0081c8'], [0, 0, '#212529'], [0.9, 0, '#ee334e'], [-0.45, -0.35, '#fcb131'], [0.45, -0.35, '#00a651']].map(([x, y, c]) => tube(ring([x, 3.0 + y, -1.5], 0.38, PI / 2, 0, 40), c, 0, { w: 0.06 })), pin: [0.9, 3.3, -1.5] },
    },
  });

  // ---- a running track: the oval with its lanes, the start line, the runners, the finish
  {
    VL.models.add('running_track', {
      title: 'מסלול ריצה',
      words: ['ריצה', 'אתלטיקה', 'מסלול ריצה', 'מסלול', 'מרוץ', 'רצים', 'קו הזינוק', 'קו הסיום', 'מהירות ממוצעת', 'running', 'athletics', 'race', 'track', 'sprint', 'marathon', 'finish line'],
      camera: { yaw: -0.25, pitch: 0.65, dist: 11 },
      parts: {
        track: { name: 'מסלול', objects: [cyl([0, -1.0, 0], 3.4, 0.06, '#e76f51', { mat: 'matte', sides: 60 }), cyl([0, -0.98, 0], 2.35, 0.08, '#52b788', { mat: 'matte', sides: 60 })], pin: [-3.0, -0.95, 1.0] },
        lanes: { name: 'נתיבים', objects: [1.6, 1.85, 2.1, 2.35].map((r) => tube(ring([0, -0.94, 0], r + 0.9, 0, 0, 60), '#ffffff', 0, { w: 0.015 })), pin: [3.2, -0.94, 0] },
        start: { name: 'קו הזינוק', objects: [tube([[0.6, -0.93, 2.3], [0.6, -0.93, 3.4]], '#ffffff', 0, { w: 0.05 })], pin: [0.6, -0.93, 3.4] },
        finish: { name: 'קו הסיום', objects: [tube([[-0.6, -0.93, 2.3], [-0.6, -0.93, 3.4]], '#212529', 0, { w: 0.05 }), rod([-0.6, -0.95, 2.2], [-0.6, -0.2, 2.2], 0.025, '#adb5bd'), rod([-0.6, -0.95, 3.5], [-0.6, -0.2, 3.5], 0.025, '#adb5bd')], pin: [-0.6, -0.2, 3.5] },
        runners: { name: 'רצים', objects: [[1.5, 2.6, '#e63946'], [1.1, 2.9, '#1d3557'], [1.8, 3.2, '#ffb703']].flatMap(([x, z, c]) => person([x, -0.95, z], c)), pin: [1.8, -0.3, 3.2] },
        direction: { name: 'כיוון הריצה', objects: [flow(ring([0, -0.85, 0], 2.85, 0, 0, 60).reverse(), 6, '#ffd166', { r: 0.06, speed: 0.12 })], pin: [-2.85, -0.85, 0] },
      },
    });
  }
})();
