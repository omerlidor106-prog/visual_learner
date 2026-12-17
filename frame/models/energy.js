// Ready-made 3D models, family "אנרגיה" (energy): wind turbine, solar panel, hydroelectric dam, power grid.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('energy', 'אנרגיה');
  const { ball, box, cyl, rod, tube, flow, arrow, ring } = VL.models.make;
  const PI = Math.PI;

  // ---- a wind turbine: tower, nacelle with the generator, hub and three blades, the wind, the cable
  {
    const hub = [0, 2.0, 0.55];
    const blades = [PI / 2, PI / 2 + (2 * PI) / 3, PI / 2 + (4 * PI) / 3].map((t) => box([hub[0] + 1.15 * Math.cos(t), hub[1] + 1.15 * Math.sin(t), hub[2] + 0.05], [2.1, 0.24, 0.05], '#f8f9fa', { mat: 'glossy', tilt: [0, 0, t] }));
    const spin = ring(hub, 2.45, PI / 2, 0, 40, 0.3, 2.2).map((p) => [p[0], p[1], hub[2] + 0.1]);
    VL.models.add('wind_turbine', {
      title: 'טורבינת רוח',
      words: ['טורבינת רוח', 'טורבינות רוח', 'אנרגיית רוח', 'חוות רוח', 'אנרגיה מתחדשת', 'wind turbine', 'wind power', 'wind energy', 'renewable', 'רוח'],
      camera: { yaw: -0.5, pitch: 0.15, dist: 13 },
      parts: {
        tower: { name: 'עמוד', objects: [cyl([0, -0.6, 0], 0.32, 5.0, '#e9ecef', { r2: 0.18, mat: 'glossy', sides: 24 }), cyl([0, -3.1, 0], 0.7, 0.2, '#adb5bd', { mat: 'matte' })], pin: [0.25, -0.8, 0.2] },
        nacelle: { name: 'תא המכונות', objects: [box([0, 2.0, -0.35], [0.6, 0.55, 1.4], '#dee2e6', { mat: 'glossy' })], pin: [0.3, 2.25, -0.6] },
        generator: { name: 'גנרטור', objects: [cyl([0, 2.0, -0.45], 0.2, 0.7, '#e76f51', { axis: 'z', mat: 'metal', sides: 20 }), rod([0, 2.0, -0.1], [0, 2.0, 0.5], 0.06, '#495057', { mat: 'metal' })], pin: [0, 2.0, -0.7] },
        rotor: { name: 'להבים', objects: [...blades, ball(hub, 0.22, '#dee2e6', { mat: 'glossy' })], pin: [0, 3.6, 0.6] },
        wind: { name: 'רוח', objects: [-0.6, 0.4, 1.4].map((dy, i) => flow([[-2.6, 2.0 + dy, 3.0], [-1.0, 2.0 + dy, 2.0], [0.6, 2.0 + dy, 1.0]], 4, '#90e0ef', { r: 0.07, speed: 0.12 + i * 0.02 })), pin: [-2.2, 2.4, 2.8] },
        rotation: { name: 'סיבוב', objects: [tube(spin, '#e63946', 0, { w: 0.04 })], pin: spin[20] },
        cable: { name: 'כבל חשמל', objects: [tube([[0, -3.1, 0], [0.8, -3.15, 0.3], [2.0, -3.15, 0.5]], '#212529', 0, { w: 0.05 }), box([2.3, -2.8, 0.5], [0.6, 0.7, 0.5], '#6c757d', { mat: 'metal' }), flow([[0, -3.1, 0], [0.8, -3.15, 0.3], [2.0, -3.15, 0.5]], 4, '#ffd60a', { r: 0.06, speed: 0.15 })], pin: [2.3, -2.6, 0.5] },
      },
    });
  }

  // ---- a solar panel: the sun, sunlight, the panel and its cells, the stand, the inverter, the current
  {
    const cells = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) cells.push(box([-1.25 + i * 0.5, 0.03, -0.75 + j * 0.5], [0.46, 0.02, 0.46], '#1d3557', { mat: 'glossy' }));
    const tilt = (p) => { const a = 0.55; return [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)]; };
    const panel = (o) => ({ ...o, at: tilt(o.at).map((v, i) => v + [0, 0.3, 0][i]), tilt: [0.55, 0, 0] });
    VL.models.add('solar_panel', {
      title: 'לוח סולארי',
      words: ['לוח סולארי', 'לוחות סולאריים', 'אנרגיה סולארית', 'אנרגיית שמש', 'תא פוטו וולטאי', 'פאנל סולארי', 'solar panel', 'solar energy', 'photovoltaic', 'קולט שמש'],
      camera: { yaw: -0.35, pitch: 0.35, dist: 11 },
      parts: {
        sun: { name: 'השמש', objects: [ball([-2.0, 3.0, 2.2], 0.55, '#ffbe0b', { mat: 'glow' })], pin: [-2.0, 3.0, 2.2] },
        sunlight: { name: 'קרני אור', objects: [[-0.6, 0.15, 0.5], [0.3, 0.3, 0.2], [1.0, 0.5, -0.2]].map(([x, y, z]) => arrow([-1.7, 2.7, 1.9], [x, y + 0.1, z], '#ffd166', { w: 0.03 })), pin: [-0.9, 1.7, 1.1] },
        panel: { name: 'לוח', objects: [panel(box([0, 0, 0], [3.1, 0.05, 2.1], '#adb5bd', { mat: 'metal' }))], pin: [1.5, 0.55, -0.6] },
        cells: { name: 'תאים סולאריים', objects: cells.map(panel), pin: [0.3, 0.42, 0.1] },
        stand: { name: 'מתקן', objects: [rod([-1.2, -1.2, 0.6], [-1.2, -0.02, 0.6], 0.06, '#868e96', { mat: 'metal' }), rod([1.2, -1.2, 0.6], [1.2, -0.02, 0.6], 0.06, '#868e96', { mat: 'metal' }), rod([-1.2, -1.2, -0.6], [-1.2, 0.6, -0.6], 0.06, '#868e96', { mat: 'metal' }), rod([1.2, -1.2, -0.6], [1.2, 0.6, -0.6], 0.06, '#868e96', { mat: 'metal' })], pin: [1.2, -0.8, -0.6] },
        inverter: { name: 'ממיר', objects: [box([2.4, -0.75, -0.2], [0.6, 0.85, 0.35], '#f1f3f5', { mat: 'glossy' }), ball([2.4, -0.55, -0.01], 0.05, '#38b000', { mat: 'glow' })], pin: [2.4, -0.4, -0.1] },
        current: { name: 'זרם חשמלי', objects: [tube([[1.2, 0.0, -0.4], [2.0, -0.4, -0.3], [2.4, -0.4, -0.2]], '#212529', 0, { w: 0.035 }), flow([[1.2, 0.0, -0.4], [2.0, -0.4, -0.3], [2.4, -0.4, -0.2], [2.4, -1.25, 0.6], [3.0, -1.25, 1.2]], 6, '#ffd60a', { r: 0.06, speed: 0.15 })], pin: [3.0, -1.2, 1.2] },
      },
    });
  }

  // ---- a hydroelectric dam: the lake, the dam wall, the water's pipe, the turbine, the generator, the river, power lines
  VL.models.add('dam', {
    title: 'סכר הידרואלקטרי',
    words: ['סכר', 'סכרים', 'הידרואלקטרי', 'תחנת כוח הידרואלקטרית', 'אגם', 'מאגר מים', 'dam', 'hydroelectric', 'hydropower', 'reservoir', 'טורבינה'],
    camera: { yaw: -0.75, pitch: 0.3, dist: 13 },
    parts: {
      reservoir: { name: 'מאגר מים', objects: [box([-2.0, 0.2, 0], [3.0, 2.0, 3.0], '#0096c7', { mat: 'glossy', opacity: 0.55 })], pin: [-2.4, 1.2, 1.5] },
      dam_wall: { name: 'קיר הסכר', objects: [cyl([-0.1, -0.1, 0], 0.9, 2.7, '#ced4da', { sides: 4, rot: PI / 4, r2: 0.35, mat: 'matte', axis: 'y' }), box([-0.1, -0.1, 0], [0.9, 2.7, 3.2], '#ced4da', { mat: 'matte' })], pin: [-0.1, 1.2, 1.6] },
      penstock: { name: 'צינור הזרמה', objects: [tube([[-0.9, -0.2, 0.6], [0.0, -0.8, 0.6], [0.9, -1.0, 0.6]], '#6c757d', 0, { w: 0.14, mat: 'metal' }), flow([[-0.9, -0.2, 0.6], [0.0, -0.8, 0.6], [0.9, -1.0, 0.6]], 6, '#48cae4', { r: 0.09, speed: 0.2 })], pin: [0.0, -0.8, 0.75] },
      turbine: { name: 'טורבינה', objects: [cyl([1.1, -1.0, 0.6], 0.35, 0.3, '#e76f51', { axis: 'x', mat: 'metal', sides: 12 })], pin: [1.15, -1.25, 0.6] },
      generator: { name: 'גנרטור', objects: [box([1.6, -0.6, 0.6], [1.0, 1.0, 1.0], '#f8f9fa', { mat: 'glossy' }), cyl([1.6, -0.5, 0.6], 0.3, 0.7, '#495057', { mat: 'metal' })], pin: [1.6, -0.1, 0.9] },
      river: { name: 'נהר', objects: [box([2.6, -1.4, 0], [3.2, 0.12, 2.2], '#48cae4', { mat: 'glossy', opacity: 0.7 }), flow([[1.4, -1.3, 0.6], [2.5, -1.3, 0.3], [3.9, -1.3, 0]], 5, '#caf0f8', { r: 0.07, speed: 0.15 })], pin: [3.4, -1.3, 0.8] },
      power_lines: { name: 'קווי חשמל', objects: [rod([2.0, -0.1, -0.8], [2.0, 1.8, -0.8], 0.05, '#868e96', { mat: 'metal' }), rod([1.7, 1.6, -0.8], [2.3, 1.6, -0.8], 0.04, '#868e96', { mat: 'metal' }), tube([[1.6, -0.2, 0.6], [2.0, 1.6, -0.8], [3.6, 1.4, -0.9]], '#212529', 0, { w: 0.02 }), flow([[1.6, -0.2, 0.6], [2.0, 1.6, -0.8], [3.6, 1.4, -0.9]], 4, '#ffd60a', { r: 0.05, speed: 0.15 })], pin: [2.0, 1.8, -0.8] },
      land: { name: 'קרקע', objects: [box([0, -1.55, 0], [7.5, 0.2, 3.4], '#7f5539', { mat: 'matte' })], pin: [-3.4, -1.5, 1.5] },
    },
  });

  // ---- the power grid: a power station, high-voltage pylons, a substation, homes, the current on its way
  {
    const pylon = (x) => [rod([x - 0.25, -1.4, 0], [x, 1.6, 0], 0.035, '#868e96', { mat: 'metal' }), rod([x + 0.25, -1.4, 0], [x, 1.6, 0], 0.035, '#868e96', { mat: 'metal' }), rod([x - 0.45, 1.1, 0], [x + 0.45, 1.1, 0], 0.03, '#868e96', { mat: 'metal' }), rod([x - 0.15, 0.2, 0], [x + 0.15, 0.2, 0], 0.03, '#868e96', { mat: 'metal' })];
    const wire = [[-2.4, 0.6, 0], [-1.0, 1.1, 0], [0.0, 0.9, 0], [1.0, 1.1, 0], [1.9, 0.2, 0]];
    VL.models.add('power_grid', {
      title: 'רשת החשמל',
      words: ['רשת החשמל', 'תחנת כוח', 'תחנות כוח', 'קווי מתח גבוה', 'מתח גבוה', 'שנאי', 'חברת החשמל', 'power grid', 'power station', 'power plant', 'electricity grid', 'transformer', 'ייצור חשמל'],
      camera: { yaw: -0.4, pitch: 0.3, dist: 13 },
      parts: {
        station: { name: 'תחנת כוח', objects: [box([-3.0, -0.8, 0], [1.6, 1.2, 1.4], '#adb5bd', { mat: 'matte' }), cyl([-3.4, 0.4, -0.3], 0.25, 2.0, '#6c757d', { mat: 'matte' }), cyl([-2.6, -0.2, 0.3], 0.45, 1.3, '#dee2e6', { r2: 0.32, mat: 'matte' }), ...[0, 1, 2].map((i) => ball([-3.4 - i * 0.15, 1.6 + i * 0.35, -0.3], 0.18 + i * 0.05, '#ced4da', { opacity: 0.75 }))], pin: [-3.0, -0.2, 0.7] },
        pylons: { name: 'עמודי מתח גבוה', objects: [...pylon(-1.0), ...pylon(1.0)], pin: [1.0, 1.6, 0] },
        lines: { name: 'קווי מתח גבוה', objects: [tube(wire, '#212529', 0, { w: 0.018 })], pin: [0.0, 0.9, 0] },
        substation: { name: 'תחנת משנה (שנאי)', objects: [box([2.2, -1.0, 0], [0.8, 0.8, 0.7], '#6c757d', { mat: 'metal' }), ...[-0.2, 0, 0.2].map((z) => cyl([2.2, -0.45, z], 0.06, 0.3, '#e9ecef', { mat: 'glossy' })), box([2.2, -1.4, 0], [1.3, 0.04, 1.2], '#adb5bd')], pin: [2.2, -0.5, 0.4] },
        homes: { name: 'בתים', objects: [[3.4, 0.5], [3.4, -0.7]].flatMap(([x, z]) => [box([x, -1.1, z], [0.7, 0.6, 0.6], '#f4a261', { mat: 'matte' }), cyl([x, -0.62, z], 0.5, 0.7, '#9c2f2f', { axis: 'z', sides: 3, rot: Math.PI / 2, mat: 'matte' }), box([x - 0.36, -1.05, z], [0.02, 0.2, 0.2], '#ffd166', { mat: 'glow' })]), pin: [3.4, -0.4, 0.5] },
        current: { name: 'זרם חשמלי', objects: [flow([...wire, [2.2, -0.6, 0], [3.4, -0.9, 0.3]], 8, '#ffd60a', { r: 0.06, speed: 0.14 })], pin: [-1.6, 0.85, 0] },
        ground: { name: 'קרקע', objects: [box([0.3, -1.48, 0], [8.4, 0.1, 2.6], '#95d5b2', { mat: 'matte' })], pin: [-3.6, -1.45, 1.2] },
      },
    });
  }
})();
