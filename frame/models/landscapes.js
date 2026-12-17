// Ready-made 3D models, family "נופים ומים" (landscapes): a river from its spring to the sea, the ocean floor.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('landscapes', 'נופים ומים');
  const { ball, box, cyl, rod, tube, flow, arrow } = VL.models.make;
  const matte = (more) => ({ mat: 'matte', ...more });

  // ---- a river: the mountains and its spring, a waterfall, a side stream, the bends (meanders), a lake, the delta, the sea
  {
    const river = [[-3.2, 1.3, -0.9], [-2.6, 0.6, -0.6], [-2.1, -0.1, -0.4], [-1.4, -0.45, 0.1], [-0.6, -0.6, -0.3], [0.1, -0.7, 0.4], [0.8, -0.8, -0.2], [1.6, -0.88, 0.3], [2.4, -0.95, 0.1]];
    const side = [[-1.0, 0.9, -1.4], [-1.0, 0.2, -0.9], [-0.9, -0.55, -0.35]];
    VL.models.add('river', {
      title: 'נהר מהמעיין אל הים',
      words: ['נהר', 'נהרות', 'נחל', 'נחלים', 'מעיין', 'יובל', 'דלתא', 'שפך', 'מפל', 'פיתול', 'river', 'rivers', 'stream', 'delta', 'waterfall', 'tributary', 'meander', 'הירדן'],
      camera: { yaw: -0.35, pitch: 0.5, dist: 12 },
      parts: {
        mountains: { name: 'הרים', objects: [cyl([-3.0, 0.3, -1.0], 1.2, 2.5, '#9c6644', matte({ r2: 0.1, sides: 14 })), cyl([-1.7, 0.0, -1.5], 1.0, 1.8, '#b08968', matte({ r2: 0.1, sides: 14 })), cyl([-3.0, 1.45, -1.0], 0.3, 0.3, '#f8f9fa', matte({ r2: 0.08, sides: 14 }))], pin: [-3.0, 1.6, -1.0] },
        spring: { name: 'מעיין (מקור הנהר)', objects: [ball([-3.2, 1.3, -0.85], 0.12, '#4cc9f0', { mat: 'glossy' })], pin: [-3.2, 1.35, -0.8] },
        waterfall: { name: 'מפל', objects: [box([-2.35, 0.25, -0.5], [0.25, 0.7, 0.05], '#90e0ef', { mat: 'glossy', opacity: 0.85, tilt: [0, 0.6, 0] })], pin: [-2.35, 0.25, -0.4] },
        river: { name: 'נהר', objects: [tube(river, '#0096c7', 0, { w: 0.11, mat: 'glossy' }), flow(river, 8, '#caf0f8', { r: 0.05, speed: 0.12 })], pin: river[4] },
        tributary: { name: 'יובל', objects: [tube(side, '#48cae4', 0, { w: 0.06, mat: 'glossy' })], pin: side[1] },
        meanders: { name: 'פיתולים', objects: [tube(river.slice(4, 8), '#023e8a', 0, { w: 0.13, opacity: 0.4 })], pin: river[6] },
        lake: { name: 'אגם', objects: [cyl([-0.3, -0.62, 1.2], 0.55, 0.04, '#48cae4', { mat: 'glossy', sides: 24 })], pin: [-0.3, -0.6, 1.3] },
        delta: { name: 'דלתא', objects: [[0.4, 0.5], [0.1, 0.1], [-0.25, -0.4]].map(([dz, e]) => tube([[2.4, -0.95, 0.1], [2.75, -0.97, 0.1 + dz * 0.6 + e * 0.1], [3.1, -0.99, 0.1 + dz]], '#48cae4', 0, { w: 0.05 })), pin: [2.9, -0.95, 0.5] },
        sea: { name: 'ים', objects: [box([3.6, -1.05, 0], [1.2, 0.06, 3.4], '#0077b6', { mat: 'glossy' })], pin: [3.8, -1.0, 1.4] },
        land: { name: 'עמק', objects: [box([-0.3, -1.15, 0], [6.6, 0.2, 3.4], '#95d5b2', matte())], pin: [0.6, -1.05, 1.5] },
      },
    });
  }

  // ---- the ocean floor: the shore, the continental shelf, the slope, the deep plain, an underwater ridge, a deep trench, the sea surface
  {
    const floor = [[-3.6, 0.2], [-2.6, -0.1], [-1.8, -0.3], [-1.2, -1.6], [-0.6, -2.2], [0.4, -2.3], [1.0, -1.7], [1.3, -1.2], [1.6, -1.7], [2.2, -2.3], [2.6, -3.2], [3.0, -2.3], [3.6, -2.2]];
    // the rock under each stretch of the floor, as a block from its lower end down to the bottom
    const slab = (i) => { const [x0, y0] = floor[i], [x1, y1] = floor[i + 1], top = (y0 + y1) / 2; return box([(x0 + x1) / 2, (top - 3.8) / 2, 0], [x1 - x0 + 0.02, top + 3.8, 2.0], '#b08968', matte({ opacity: 0.9 })); };
    const sand = (a, b, color) => tube(floor.slice(a, b + 1).map(([x, y]) => [x, y, 1.02]), color, 0, { w: 0.08 });
    VL.models.add('ocean_floor', {
      title: 'קרקעית האוקיינוס',
      words: ['קרקעית הים', 'קרקעית האוקיינוס', 'אוקיינוס', 'אוקיינוסים', 'מדף יבשתי', 'מעמקים', 'רכס', 'ocean', 'ocean floor', 'continental shelf', 'trench', 'mid ocean ridge', 'ים עמוק'],
      camera: { yaw: -0.25, pitch: 0.2, dist: 12 },
      turn: false,
      parts: {
        shore: { name: 'חוף', objects: [box([-3.3, 0.35, 0], [0.8, 0.3, 2.0], '#e9c46a', matte())], pin: [-3.4, 0.55, 1.0] },
        shelf: { name: 'מדף יבשתי', objects: [sand(0, 2, '#f4a261')], pin: [-2.4, -0.1, 1.0] },
        slope: { name: 'מדרון יבשתי', objects: [sand(2, 4, '#e76f51')], pin: [-1.2, -1.5, 1.0] },
        plain: { name: 'מישור תהומי', objects: [sand(4, 6, '#9c6644')], pin: [0.0, -2.25, 1.0] },
        ridge: { name: 'רכס תת־ימי', objects: [sand(6, 8, '#6f4518'), ball([1.3, -1.2, 1.05], 0.08, '#ff6d00', { mat: 'glow' })], pin: [1.3, -1.15, 1.0] },
        trench: { name: 'תעלה עמוקה', objects: [sand(8, 11, '#3d2c1e')], pin: [2.6, -3.1, 1.0] },
        rock: { name: 'סלע הקרקעית', objects: floor.slice(0, -1).map((_, i) => slab(i)), pin: [-0.6, -3.0, 1.0] },
        water: { name: 'מי האוקיינוס', objects: [box([0.4, -1.15, 0], [6.4, 2.4, 1.98], '#0077b6', { mat: 'glass', opacity: 0.25, zb: 2 }), box([0.4, 0.06, 0], [6.4, 0.03, 2.0], '#48cae4', { mat: 'glossy', opacity: 0.7 })], pin: [3.2, 0.06, 1.0] },
      },
    });
  }
})();
