// Ready-made 3D models, family "חלל" (space): solar_system, moon_phases.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('space', 'חלל');
  const { ball, box, cyl, egg, rod, tube, arrow, line, flow, label, ring, helix, scatter } = VL.models.make;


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
})();
