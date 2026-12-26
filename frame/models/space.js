// Ready-made 3D models, family "חלל" (space): solar_system, moon_phases, rocket, satellite, galaxy.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('space', 'חלל');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter, slab, turned, curve } = VL.models.make;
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
    const face = (i) => Array.from({ length: 33 }, (_, j) => { const t = i === 2 ? (j / 33) * 2 * PI : (i === 1 ? -PI / 2 : PI / 2) + (j / 32) * PI; return [0.52 * Math.cos(t), 0.52 * Math.sin(t)]; });
    // the moon at angle t (0 = between earth and sun); a dark ball plus its lit half
    [0, 1, 2, 3].forEach((i) => {
      const t = (i * Math.PI) / 2;
      const at = [R * Math.cos(t), 0, -R * Math.sin(t)], up = i === 3 ? -1.2 : 1.2; // the nearest one's disc goes below it, not over the earth
      parts[names[i]] = {
        name: hebrew[i],
        // the moon itself: the half facing the sun is lit; above it, a flat disc: how it looks from the earth (from the north)
        objects: [...[['#fff8dc', 1], ['#343a40', -1]].map(([c, s]) => turned(at, Array.from({ length: 9 }, (_, j) => [0.42 * Math.cos((j * PI) / 16), s * 0.42 * Math.sin((j * PI) / 16)]), c, { axis: 'x', mat: 'matte' })),
          cyl([at[0], up, at[2]], 0.55, 0.05, '#343a40', { axis: 'z', sides: 36 }), ...(i ? [slab([at[0], up, at[2]], face(i), 0.07, '#fff8dc', { mat: 'matte', zb: 0.2 })] : [])],
        pin: [at[0] + 0.3, up, at[2]],
      };
    });
    VL.models.add('moon_phases', { title: 'מופעי הירח', words: ['מופעי הירח', 'ירח', 'ירח מלא', 'מולד', 'סהר', 'moon', 'phases', 'lunar', 'ליקוי'], camera: { yaw: -0.15, pitch: 0.42, dist: 12 }, turn: false, ground: false, parts });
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
    const C = [0, -1.3, 0], orbit = ring(C, 2.6, PI / 2, 0, 72); // the satellite sits at the orbit's top
    const cells = (side) => Array.from({ length: 4 }, (_, i) => box([side * (0.6 + i * 0.36), 1.3, 0], [0.32, 0.03, 0.62], '#1d3557', { mat: 'glossy' }));
    VL.models.add('satellite', {
      title: 'לוויין',
      words: ['לוויין', 'לוויינים', 'מסלול סביב כדור הארץ', 'תקשורת לוויינית', 'gps', 'גי פי אס', 'satellite', 'satellites', 'orbit', 'תחנת החלל'],
      camera: { yaw: -0.5, pitch: 0.35, dist: 10 },
      turn: false,
      ground: false,
      parts: {
        body: { name: 'גוף הלוויין', objects: [box([0, 1.3, 0], [0.6, 0.6, 0.6], '#e9c46a', { mat: 'metal' })], pin: [0, 1.6, 0.3] },
        panels: { name: 'לוחות סולאריים', objects: [...cells(1), ...cells(-1), rod([-0.75, 1.3, 0], [0.75, 1.3, 0], 0.03, '#adb5bd', { mat: 'metal' })], pin: [1.6, 1.32, 0.2] },
        dish: { name: 'צלחת אנטנה', objects: [cyl([0, 0.75, 0], 0.45, 0.18, '#f8f9fa', { r2: 0.08, mat: 'glossy', sides: 24 }), rod([0, 0.95, 0], [0, 0.65, 0], 0.03, '#adb5bd', { mat: 'metal' })], pin: [0.45, 0.7, 0.2] },
        signal: { name: 'אות (גלי רדיו)', objects: [0, 1, 2].map((i) => tube(ring([0, 0.5 - i * 0.2, 0], 0.2 + i * 0.12, 0, 0, 24), '#4cc9f0', 0, { w: 0.025, opacity: 0.9 - i * 0.2 })), pin: [0.42, 0.1, 0] },
        orbit: { name: 'מסלול', objects: [tube(orbit, '#adb5bd', 0, { w: 0.02, dash: true }), arrow([2.58, -1.0, 0], [2.58, -1.6, 0], '#868e96', { w: 0.05 })], pin: orbit[42] },
        earth: { name: 'כדור הארץ', objects: [ball(C, 1.2, '#2a6f97', { mat: 'glossy' }), slab([C[0], C[1], C[2] + 1.1], curve([[-0.45, 0.35], [-0.1, 0.45], [0.25, 0.2], [0.2, -0.2], [0.0, -0.5], [-0.15, -0.1], [-0.5, 0.05]], 5, true), 0.06, '#52b788', { mat: 'matte', zb: 0.4 })], pin: [0.9, -1.9, 0.5] },
      },
    });
  }

  // ---- our galaxy, the Milky Way: the bright centre, the spiral arms of stars, where our sun is
  {
    const arms = [], on = (a0, t) => { const ang = a0 + t * PI * 2.2, r = 0.5 + t * 3.0; return [r * Math.cos(ang), 0, r * Math.sin(ang)]; };
    // each arm: a soft band of light, and stars thicker near the centre, scattered round the band
    for (const a0 of [0, PI]) {
      const edge = (s) => Array.from({ length: 41 }, (_, i) => { const p = on(a0, i / 40), d = 1 + (s * (0.12 + 0.2 * Math.sin((i / 40) * PI))) / Math.hypot(p[0], p[2]); return [p[0] * d, p[2] * d]; });
      arms.push(slab([0, 0, 0], [...edge(1), ...edge(-1).reverse()], 0.02, '#4895ef', { axis: 'y', mat: 'matte', opacity: 0.32, zb: -2 }));
      for (let i = 0; i < 95; i++) {
        const t = i / 95, p = on(a0, t), wide = 0.12 + t * 0.14;
        arms.push(ball([p[0] + Math.sin(i * 7.1) * wide, Math.sin(i * 3.3) * 0.06, p[2] + Math.cos(i * 5.3) * wide], 0.035 + (i % 3) * 0.018, ['#3a86ff', '#7209b7', '#4895ef', '#f72585'][i % 4], { mat: 'glossy' }));
      }
    }
    const sunAt = on(0, 0.58);
    VL.models.add('galaxy', {
      title: 'גלקסיית שביל החלב',
      words: ['גלקסיה', 'גלקסיות', 'שביל החלב', 'כוכבים', 'יקום', 'שנות אור', 'galaxy', 'milky way', 'stars', 'universe', 'light years', 'אסטרונומיה'],
      camera: { yaw: -0.3, pitch: 0.75, dist: 10 },
      turn: false,
      ground: false,
      parts: {
        core: { name: 'מרכז הגלקסיה', objects: [egg([0, 0, 0], [0.8, 0.35, 0.8], '#ffe8a3', { mat: 'glow' }), ball([0, 0, 0], 0.3, '#fff3b0', { mat: 'glow' })], pin: [0, 0.35, 0] },
        arms: { name: 'זרועות ספירליות', objects: arms, pin: on(PI, 0.75) },
        sun: { name: 'השמש שלנו', objects: [ball(sunAt, 0.12, '#ffbe0b', { mat: 'glow' })], pin: sunAt },
        size: { name: 'קוטר: כ־100,000 שנות אור', objects: [line([-3.6, -0.3, 0], [3.6, -0.3, 0], '#adb5bd', { dash: true })], pin: [3.6, -0.3, 0] },
      },
    });
  }
})();
