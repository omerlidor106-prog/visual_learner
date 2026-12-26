// Ready-made 3D models, family "נופים ומים" (landscapes): a river from its spring to the sea, the ocean floor.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('landscapes', 'נופים ומים');
  const { ball, box, cyl, rod, tube, flow, arrow, slab, curve } = VL.models.make;
  const matte = (more) => ({ mat: 'matte', ...more });

  // ---- a river: the mountains and its spring, a waterfall, a side stream, the bends (meanders), a lake, the delta, the sea
  {
    // down the mountain's side, then along the valley floor
    const river = curve([[-2.6, 0.62, -0.6], [-2.45, 0.12, -0.45], [-2.27, -0.45, -0.27], [-2.05, -0.97, 0.0], [-1.4, -1.0, 0.6], [-0.7, -1.0, -0.1], [0.1, -1.0, 0.7], [0.9, -1.0, 0.0], [1.6, -1.0, 0.6], [2.3, -1.0, 0.1]], 6);
    const side = curve([[-0.95, 0.0, -1.2], [-0.9, -0.55, -0.92], [-0.85, -0.97, -0.6], [-0.7, -1.0, -0.1]], 5);
    VL.models.add('river', {
      title: 'נהר מהמעיין אל הים',
      words: ['נהר', 'נהרות', 'נחל', 'נחלים', 'מעיין', 'יובל', 'דלתא', 'שפך', 'מפל', 'פיתול', 'river', 'rivers', 'stream', 'delta', 'waterfall', 'tributary', 'meander', 'הירדן'],
      camera: { yaw: -0.3, pitch: 0.5, dist: 12 },
      turn: false,
      parts: {
        mountains: { name: 'הרים', objects: [cyl([-3.0, 0.3, -1.0], 1.2, 2.7, '#9c6644', matte({ r2: 0.1, sides: 14 })), cyl([-1.0, -0.15, -1.7], 1.0, 1.8, '#b08968', matte({ r2: 0.1, sides: 14 })), cyl([-3.0, 1.5, -1.0], 0.27, 0.36, '#f8f9fa', matte({ r2: 0.08, sides: 14, zb: 0.1 }))], pin: [-3.0, 1.6, -1.0] },
        spring: { name: 'מעיין (מקור הנהר)', objects: [ball(river[0], 0.15, '#4cc9f0', { mat: 'glossy', zb: 0.5 })], pin: river[0] },
        waterfall: { name: 'מפל', objects: [tube(river.slice(5, 15), '#e0fbfc', 0, { w: 0.15, mat: 'glossy', zb: 0.3 })], pin: river[10] },
        river: { name: 'נהר', objects: [tube(river, '#0096c7', 0, { w: 0.11, mat: 'glossy', zb: 0.2 }), flow(river, 8, '#caf0f8', { r: 0.05, speed: 0.12, zb: 0.6 })], pin: river[22] },
        tributary: { name: 'יובל', objects: [tube(side, '#48cae4', 0, { w: 0.06, mat: 'glossy', zb: 0.2 })], pin: side[7] },
        meanders: { name: 'פיתולים', objects: [tube(river.slice(24, 50), '#023e8a', 0, { w: 0.13, opacity: 0.4, zb: 0.3 })], pin: river[48] },
        lake: { name: 'אגם', objects: [slab([0.1, -1.02, 0.85], curve([[-0.6, 0], [-0.25, 0.45], [0.35, 0.4], [0.6, 0.0], [0.2, -0.35], [-0.35, -0.3]], 6, true), 0.04, '#48cae4', { axis: 'y', mat: 'glossy' })], pin: [0.1, -1.0, 1.05] },
        delta: { name: 'דלתא', objects: [-0.7, 0, 0.6].map((dz) => tube(curve([[2.3, -1.0, 0.1], [2.65, -1.0, 0.1 + dz * 0.5], [3.1, -1.0, 0.1 + dz]]), '#48cae4', 0, { w: 0.06, zb: 0.4 })), pin: [2.9, -1.0, 0.55] },
        sea: { name: 'ים', objects: [box([3.7, -1.13, 0], [1.4, 0.2, 4.8], '#0077b6', { mat: 'glossy' })], pin: [3.8, -1.0, 1.4] },
        land: { name: 'עמק', objects: [box([-0.75, -1.15, 0], [7.5, 0.2, 4.8], '#95d5b2', matte({ zb: -4 }))], pin: [1.2, -1.05, 1.9] },
      },
    });
  }

  // ---- the ocean floor: the shore, the continental shelf, the slope, the deep plain, an underwater ridge, a deep trench, the sea surface
  {
    const floor = [[-3.6, 0.2], [-2.6, -0.1], [-1.8, -0.3], [-1.2, -1.6], [-0.6, -2.2], [0.4, -2.3], [1.0, -1.7], [1.3, -1.2], [1.6, -1.7], [2.2, -2.3], [2.6, -3.2], [3.0, -2.3], [3.6, -2.2]];
    const sand = (a, b, color) => tube(floor.slice(a, b + 1).map(([x, y]) => [x, y, 1.02]), color, 0, { w: 0.08, zb: 1 });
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
        rock: { name: 'סלע הקרקעית', objects: [slab([0, 0, 0], [...floor, [3.6, -3.8], [-3.6, -3.8]], 2.0, '#b08968', matte())], pin: [-0.6, -3.0, 1.0] },
        water: { name: 'מי האוקיינוס', objects: [slab([0, 0, 0], [[-3.05, 0.05], ...floor.slice(1), [3.6, 0.05]], 1.98, '#0077b6', { mat: 'glass', opacity: 0.4, zb: 0.5 }), box([0.28, 0.06, 0], [6.65, 0.03, 2.0], '#48cae4', { mat: 'glossy', opacity: 0.7 })], pin: [3.2, 0.06, 1.0] },
      },
    });
  }
})();
