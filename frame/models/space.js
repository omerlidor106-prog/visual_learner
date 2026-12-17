// Ready-made 3D models, family "חלל" (space): solar_system, moon_phases, rocket, satellite, galaxy.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('space', 'חלל');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;
  const PI = Math.PI;


  // ---- the solar system: the sun, eight planets on their orbits (distances not to scale)
  {
    const P = [
      ['mercury', 'כוכב חמה', 1.25, 0.08, '#b5a89a'], ['venus', 'נוגה', 1.6, 0.13, '#e9c46a'], ['earth', 'כדור הארץ', 1.95, 0.14, '#3a86ff'],
      ['mars', 'מאדים', 2.3, 0.1, '#e76f51'], ['jupiter', 'צדק', 2.8, 0.3, '#d4a373'], ['saturn', 'שבתאי', 3.3, 0.25, '#e6c27a'],
      ['uranus', 'אורנוס', 3.75, 0.18, '#90e0ef'], ['neptune', 'נפטון', 4.15, 0.17, '#4361ee'],
    ];
    const parts = { sun: { name: 'השמש', objects: [ball([0, 0, 0], 0.75, '#ffb703', { mat: 'glow' })] } };
    const orbits = [];
    P.forEach(([id, name, d, r, c], i) => {
      const t = 0.6 + i * 2.4;
      const at = [d * Math.cos(t), 0, d * Math.sin(t)];
      const objs = [ball(at, r, c, { mat: id === 'earth' || id === 'neptune' || id === 'uranus' ? 'glossy' : 'matte' })];
      if (id === 'saturn') objs.push(tube(ring(at, 0.45, 0.35, 0, 24), '#cdb27a', 0, { w: 0.04 }));
      parts[id] = { name, objects: objs };
      orbits.push(tube(ring([0, 0, 0], d, 0, 0, 64), '#9aa5b1', 0, { w: 0.012, opacity: 0.55, zb: -0.3 }));
    });
    parts.orbits = { name: 'מסלולים', objects: orbits, pin: [0, 0, 4.15] };
    VL.models.add('solar_system', { title: 'מערכת השמש', words: ['מערכת השמש', 'כוכבי לכת', 'כוכב לכת', 'השמש', 'מאדים', 'צדק', 'שבתאי', 'נוגה', 'solar system', 'planets', 'planet', 'orbit'], camera: { yaw: -0.3, pitch: 0.55, dist: 13 }, turn: false, ground: false, parts });
  }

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
    VL.models.add('moon_phases', { title: 'מופעי הירח', words: ['מופעי הירח', 'ירח', 'ירח מלא', 'מולד', 'סהר', 'moon', 'phases', 'lunar', 'ליקוי'], camera: { yaw: -0.25, pitch: 0.6, dist: 12 }, turn: false, ground: false, parts });
  }

  // ---- a rocket on its way up: the payload in the nose, the body, the fuel and oxygen tanks, the engine, the flame, fins, thrust
  VL.models.add('rocket', {
    title: 'טיל חלל',
    words: ['טיל', 'טילים', 'רקטה', 'שיגור', 'חללית', 'דלק טילים', 'rocket', 'launch', 'spacecraft', 'nasa', 'נאס"א', 'החוק השלישי של ניוטון', 'אסטרונאוט'],
    camera: { yaw: -0.5, pitch: 0.15, dist: 12 },
    turn: false,
    ground: false,
    parts: {
      payload: { name: 'תא המטען (חללית)', objects: [cyl([0, 2.7, 0], 0.55, 1.1, '#f8f9fa', { r2: 0, mat: 'glossy', sides: 28 }), ball([0.35, 2.35, 0.3], 0.1, '#457b9d', { mat: 'glass' })], pin: [0, 3.0, 0.2] },
      body: { name: 'גוף הטיל', objects: [cyl([0, 0.55, 0], 0.55, 3.2, '#f1f3f5', { mat: 'glossy', sides: 28, opacity: 0.4, zb: -1 }), cyl([0, 2.1, 0], 0.56, 0.1, '#e63946', { mat: 'glossy', sides: 28 })], pin: [-0.55, 1.5, 0] },
      fuel_tank: { name: 'מכל דלק', objects: [cyl([0, 1.35, 0], 0.45, 1.2, '#ffb703', { mat: 'metal', sides: 24 })], pin: [0.45, 1.4, 0.2] },
      oxidizer_tank: { name: 'מכל חמצן', objects: [cyl([0, -0.05, 0], 0.45, 1.2, '#4cc9f0', { mat: 'metal', sides: 24 })], pin: [0.45, 0.0, 0.2] },
      engine: { name: 'מנוע ונחיר', objects: [cyl([0, -1.25, 0], 0.22, 0.5, '#495057', { r2: 0.42, mat: 'metal', sides: 20 })], pin: [0.35, -1.3, 0.2] },
      flame: { name: 'להבה וגזים', objects: [egg([0, -2.0, 0], [0.32, 0.75, 0.32], '#ff6d00', { mat: 'glow', opacity: 0.9 }), egg([0, -1.8, 0], [0.18, 0.45, 0.18], '#fff3b0', { mat: 'glow' }), flow([[0, -1.6, 0], [0, -2.8, 0], [0, -3.6, 0]], 6, '#ffba08', { r: 0.1, speed: 0.3 })], pin: [0, -2.4, 0.3] },
      fins: { name: 'כנפי ייצוב', objects: [0, 1, 2, 3].map((i) => { const t = (i / 4) * PI * 2 + PI / 4; return box([0.7 * Math.cos(t), -0.85, 0.7 * Math.sin(t)], [0.5, 0.9, 0.06], '#e63946', { mat: 'glossy', tilt: [0, -t, 0] }); }), pin: [0.5, -0.85, 0.5] },
      thrust: { name: 'דחף (פעולה ותגובה)', objects: [arrow([1.3, -0.5, 0], [1.3, 2.0, 0], '#2a9d8f', { w: 0.06 }), arrow([-1.3, -1.4, 0], [-1.3, -3.2, 0], '#e63946', { w: 0.06 })], pin: [1.3, 1.6, 0] },
    },
  });

  // ---- a satellite going round the earth: its body, solar panels, the dish, the signal, the orbit, the earth below
  {
    const cells = (side) => Array.from({ length: 5 }, (_, i) => box([side * (0.75 + i * 0.36), 1.3, 0], [0.32, 0.03, 0.62], '#1d3557', { mat: 'glossy' }));
    VL.models.add('satellite', {
      title: 'לוויין',
      words: ['לוויין', 'לוויינים', 'מסלול סביב כדור הארץ', 'תקשורת לוויינית', 'gps', 'גי פי אס', 'satellite', 'satellites', 'orbit', 'תחנת החלל'],
      camera: { yaw: -0.5, pitch: 0.35, dist: 10 },
      turn: false,
      ground: false,
      parts: {
        body: { name: 'גוף הלוויין', objects: [box([0, 1.3, 0], [0.7, 0.7, 0.7], '#e9c46a', { mat: 'metal' })], pin: [0, 1.75, 0.35] },
        panels: { name: 'לוחות סולאריים', objects: [...cells(1), ...cells(-1), rod([-0.75, 1.3, 0], [0.75, 1.3, 0], 0.03, '#adb5bd', { mat: 'metal' })], pin: [1.9, 1.35, 0.3] },
        dish: { name: 'צלחת אנטנה', objects: [cyl([0, 0.75, 0], 0.45, 0.18, '#f8f9fa', { r2: 0.08, mat: 'glossy', sides: 24 }), rod([0, 0.95, 0], [0, 0.65, 0], 0.03, '#adb5bd', { mat: 'metal' })], pin: [0.45, 0.7, 0.2] },
        signal: { name: 'אות (גלי רדיו)', objects: [0, 1, 2].map((i) => tube(ring([0, 0.2 - i * 0.45, 0], 0.3 + i * 0.25, 0, 0, 24), '#4cc9f0', 0, { w: 0.02, opacity: 0.9 - i * 0.25 })), pin: [0.8, -0.7, 0] },
        orbit: { name: 'מסלול', objects: [tube(ring([0, -3.0, 0], 4.3, 0.12, 0, 64, 1.0, 2.15).map((p) => [p[0], p[1] + 0.0, p[2]]), '#adb5bd', 0, { w: 0.02, dash: true })], pin: [-2.0, 0.8, 0] },
        earth: { name: 'כדור הארץ', objects: [ball([0, -3.0, 0], 1.5, '#2a6f97', { mat: 'glossy' }), egg([-0.5, -1.75, 0.55], [0.6, 0.2, 0.45], '#52b788', { mat: 'matte' })], pin: [1.1, -2.0, 0.5] },
      },
    });
  }

  // ---- our galaxy, the Milky Way: the bright centre, the spiral arms of stars, where our sun is
  {
    const arms = [];
    for (const a0 of [0, PI]) for (let i = 0; i < 60; i++) {
      const t = i / 60, ang = a0 + t * PI * 2.2, r = 0.5 + t * 3.0;
      arms.push(ball([r * Math.cos(ang) + Math.sin(i * 7.1) * 0.15, Math.sin(i * 3.3) * 0.06, r * Math.sin(ang) + Math.cos(i * 5.3) * 0.15], 0.05 + (i % 3) * 0.02, i % 4 ? '#bde0fe' : '#ffc8dd', { mat: 'glow', opacity: 0.85 }));
    }
    const sunAt = [2.2 * Math.cos(1.4 * PI), 0, 2.2 * Math.sin(1.4 * PI)];
    VL.models.add('galaxy', {
      title: 'גלקסיית שביל החלב',
      words: ['גלקסיה', 'גלקסיות', 'שביל החלב', 'כוכבים', 'יקום', 'שנות אור', 'galaxy', 'milky way', 'stars', 'universe', 'light years', 'אסטרונומיה'],
      camera: { yaw: -0.3, pitch: 0.75, dist: 10 },
      turn: false,
      ground: false,
      parts: {
        core: { name: 'מרכז הגלקסיה', objects: [egg([0, 0, 0], [0.8, 0.35, 0.8], '#ffe8a3', { mat: 'glow' }), ball([0, 0, 0], 0.3, '#fff3b0', { mat: 'glow' })], pin: [0, 0.35, 0] },
        arms: { name: 'זרועות ספירליות', objects: arms, pin: arms[100].at },
        sun: { name: 'השמש שלנו', objects: [ball(sunAt, 0.12, '#ffbe0b', { mat: 'glow' })], pin: sunAt },
        size: { name: 'קוטר: כ־100,000 שנות אור', objects: [line([-3.6, -0.3, 0], [3.6, -0.3, 0], '#adb5bd', { dash: true })], pin: [3.6, -0.3, 0] },
      },
    });
  }
})();
