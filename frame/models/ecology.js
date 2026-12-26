// Ready-made 3D models, family "אקולוגיה וסביבה" (ecology): food_chain, recycling, forest_layers.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('ecology', 'אקולוגיה וסביבה');
  const { ball, box, cyl, egg, rod, tube, arrow, flow, ring, slab, curve } = VL.models.make;
  const PI = Math.PI;
  const soft = (more) => ({ mat: 'soft', ...more });
  // a simple four-legged animal: body, head, legs, ears (for the food chain)
  const beast = (at, s, color, ears) => [
    egg([at[0], at[1] + 0.45 * s, at[2]], [0.5 * s, 0.25 * s, 0.22 * s], color, soft()),
    ball([at[0] + 0.5 * s, at[1] + 0.65 * s, at[2]], 0.17 * s, color, soft()),
    egg([at[0] + 0.66 * s, at[1] + 0.61 * s, at[2]], [0.1 * s, 0.07 * s, 0.08 * s], color, soft()), ball([at[0] + 0.76 * s, at[1] + 0.63 * s, at[2]], 0.03 * s, '#212529'), ...[-0.12, 0.12].map((dz) => ball([at[0] + 0.58 * s, at[1] + 0.71 * s, at[2] + dz * s], 0.028 * s, '#212529', { zb: 0.05 })),
    ...[[-0.3, -0.1], [-0.3, 0.1], [0.3, -0.1], [0.3, 0.1]].map(([dx, dz]) => rod([at[0] + dx * s, at[1] + 0.35 * s, at[2] + dz * s], [at[0] + dx * s, at[1], at[2] + dz * s], 0.04 * s, color)),
    ...[-0.07, 0.07].map((dz) => egg([at[0] + 0.5 * s, at[1] + (0.85 + ears) * s, at[2] + dz * s], [0.04 * s, (0.1 + ears) * s, 0.04 * s], color, soft())),
  ];

  // ---- a food chain: the sun, grass, a rabbit, a fox, an eagle, decomposers; arrows show where the energy goes
  {
    const sun = [-2.8, 1.8, -0.5], grass = [-2.1, -1.0, 0.3], rabbit = [-0.7, -1.0, 0.4], fox = [1.0, -1.0, 0.3], eagle = [2.6, 1.2, -0.2], soil = [0.15, -1.05, 1.0];
    VL.models.add('food_chain', {
      title: 'שרשרת מזון',
      words: ['שרשרת מזון', 'מארג מזון', 'יצרנים', 'צרכנים', 'צרכן ראשוני', 'צרכן שניוני', 'טורף', 'טרף', 'אוכלי עשב', 'אוכלי בשר', 'מפרקים', 'אנרגיה', 'מערכת אקולוגית', 'food chain', 'food web', 'producers', 'consumers', 'predator', 'prey', 'herbivore', 'carnivore', 'decomposers', 'ecosystem'],
      camera: { yaw: -0.15, pitch: 0.3, dist: 11 },
      parts: {
        sun: { name: 'שמש (מקור האנרגיה)', objects: [ball(sun, 0.55, '#ffb703', { mat: 'glow' })], pin: sun },
        producers: { name: 'יצרנים (צמחים)', objects: [-0.4, -0.15, 0.1, 0.35].flatMap((dx, i) => [rod([grass[0] + dx, -1.0, grass[2] + (i % 2) * 0.3], [grass[0] + dx + 0.05, -0.4 + (i % 2) * 0.15, grass[2] + (i % 2) * 0.3], 0.03, '#52b788'), egg([grass[0] + dx + 0.05, -0.4 + (i % 2) * 0.15, grass[2] + (i % 2) * 0.3], [0.1, 0.18, 0.05], '#74c69d', soft())]), pin: [grass[0], -0.3, grass[2]] },
        herbivore: { name: 'אוכל עשב (ארנב)', objects: beast(rabbit, 1.1, '#d6ccc2', 0.12), pin: [rabbit[0], -0.4, rabbit[2] + 0.2] },
        predator: { name: 'טורף (שועל)', objects: beast(fox, 1.45, '#e76f51', 0.02).concat([rod([fox[0] - 0.7, fox[1] + 0.7, fox[2]], [fox[0] - 1.3, fox[1] + 0.5, fox[2]], 0.11, '#e76f51', { r2: 0.03 })]), pin: [fox[0], -0.2, fox[2] + 0.25] },
        top_predator: { name: 'טורף על (עיט)', objects: [egg(eagle, [0.45, 0.2, 0.2], '#6f4e37', soft({ tilt: [0, 0, 0.2] })), ball([eagle[0] + 0.45, eagle[1] + 0.16, eagle[2]], 0.15, '#f8f9fa', soft()), cyl([eagle[0] + 0.64, eagle[1] + 0.13, eagle[2]], 0.06, 0.16, '#ffb703', { axis: 'x', r2: 0, sides: 10 }),
          ...[1, -1].map((s) => slab([eagle[0], eagle[1] + 0.08, eagle[2]], curve([[0.0, 0.1], [0.12, 0.5], [-0.05, 1.1], [-0.3, 1.45], [-0.4, 1.1], [-0.4, 0.5], [-0.3, 0.1]], 5, true).map(([u, v]) => [v * s, u]), 0.05, '#5a3d2b', soft({ dir: [0, 1, -s * 0.35] }))),
          slab([eagle[0] - 0.4, eagle[1] - 0.06, eagle[2]], [[0.1, 0.08], [-0.4, 0.22], [-0.4, -0.22], [0.1, -0.08]], 0.05, '#f1e3c8', soft({ axis: 'y' }))], pin: [eagle[0], eagle[1] + 0.2, eagle[2]] },
        decomposers: { name: 'מפרקים (פטריות וחיידקים)', objects: [[-0.2, 0], [0.2, 0.15], [0.5, -0.1]].flatMap(([dx, dz]) => [rod([soil[0] + dx, -1.0, soil[2] + dz], [soil[0] + dx, -0.75, soil[2] + dz], 0.04, '#f1e3c8'), egg([soil[0] + dx, -0.72, soil[2] + dz], [0.14, 0.07, 0.14], '#bc6c25', soft())]), pin: [soil[0], -0.6, soil[2]] },
        energy: { name: 'מעבר האנרגיה', objects: [arrow(sun, [grass[0], -0.2, grass[2]], '#ffb703', { w: 0.04 }), arrow([grass[0] + 0.5, -0.5, grass[2]], [rabbit[0] - 0.6, -0.5, rabbit[2]], '#e63946', { w: 0.04 }), arrow([rabbit[0] + 0.8, -0.3, rabbit[2]], [fox[0] - 1.35, -0.2, fox[2]], '#e63946', { w: 0.04 }), arrow([fox[0] + 0.8, 0.3, fox[2]], [eagle[0] - 0.2, eagle[1] - 0.25, eagle[2]], '#e63946', { w: 0.04 })], pin: [rabbit[0] + 0.4, -0.25, rabbit[2]] },
        ground: { name: 'קרקע', objects: [box([0, -1.08, -0.2], [6.0, 0.1, 2.4], '#a3b18a', { mat: 'matte' })], pin: [-2.8, -1.05, 1.1] },
      },
    });
  }

  // ---- recycling: three bins, the things that go in each, the recycling plant, back to new products (a loop)
  {
    const bins = [[-2.0, '#2a9d8f', 'פלסטיק'], [0, '#1d3557', 'נייר'], [2.0, '#e9c46a', 'זכוכית']];
    const loop = ring([0, 1.6, -0.6], 1.6, PI / 2, 0, 48).map((p) => [p[0] * 1.6, p[1], p[2]]);
    VL.models.add('recycling', {
      title: 'מיחזור',
      words: ['מיחזור', 'פסולת', 'אשפה', 'פח', 'פחים', 'פלסטיק', 'נייר', 'זכוכית', 'קרטון', 'שימוש חוזר', 'הפרדת פסולת', 'קיימות', 'זיהום', 'recycling', 'recycle', 'waste', 'garbage', 'plastic', 'paper', 'glass', 'reuse', 'sustainability', 'pollution'],
      camera: { yaw: -0.15, pitch: 0.3, dist: 11 },
      parts: {
        plastic: { name: 'פח פלסטיק', objects: [box([-2.0, -0.4, 0.6], [1.1, 1.3, 0.9], '#2a9d8f', { mat: 'glossy' }), box([-2.0, 0.3, 0.6], [1.2, 0.1, 1.0], '#21867a', { mat: 'glossy' }), cyl([-2.1, 0.6, 0.6], 0.12, 0.5, '#90e0ef', { mat: 'glass', opacity: 0.8 })], pin: [-2.0, -0.4, 1.05] },
        paper: { name: 'פח נייר', objects: [box([0, -0.4, 0.6], [1.1, 1.3, 0.9], '#1d3557', { mat: 'glossy' }), box([0, 0.3, 0.6], [1.2, 0.1, 1.0], '#14273f', { mat: 'glossy' }), box([0.1, 0.5, 0.6], [0.5, 0.04, 0.35], '#f8f9fa', { mat: 'matte', tilt: [0, 0, 0.3] })], pin: [0, -0.4, 1.05] },
        glass: { name: 'פח זכוכית', objects: [box([2.0, -0.4, 0.6], [1.1, 1.3, 0.9], '#e9c46a', { mat: 'glossy' }), box([2.0, 0.3, 0.6], [1.2, 0.1, 1.0], '#cfa94e', { mat: 'glossy' }), cyl([2.0, 0.65, 0.6], 0.12, 0.55, '#52b788', { mat: 'glass', opacity: 0.7 })], pin: [2.0, -0.4, 1.05] },
        plant: { name: 'מפעל מיחזור', objects: [box([0, 1.7, -1.6], [1.8, 1.0, 0.9], '#adb5bd', { mat: 'matte' }), cyl([0.6, 2.6, -1.6], 0.15, 0.9, '#6c757d', { mat: 'metal' }), ...[0, 1, 2].map((k) => ball([0.6 + k * 0.15, 3.15 + k * 0.25, -1.6], 0.12 + k * 0.05, '#e9ecef', soft({ opacity: 0.7 })))], pin: [-0.9, 2.0, -1.6] },
        new_products: { name: 'מוצרים חדשים', objects: [cyl([2.6, 1.5, -1.0], 0.13, 0.5, '#2a9d8f', { mat: 'glossy' }), box([2.9, 1.4, -1.0], [0.4, 0.3, 0.25], '#d4a373', { mat: 'matte' }), cyl([3.2, 1.45, -1.0], 0.12, 0.4, '#52b788', { mat: 'glass', opacity: 0.7 })], pin: [2.9, 1.8, -1.0] },
        loop: { name: 'מעגל המיחזור', objects: [tube(loop, '#40916c', 0, { w: 0.05, opacity: 0.8 }), flow(loop, 6, '#80ed99', { r: 0.08, speed: 0.12 })], pin: loop[12] },
        ground: { name: 'קרקע', objects: [box([0, -1.08, 0], [7.0, 0.1, 3.4], '#dee2e6', { mat: 'matte' })], pin: [-3.0, -1.05, 1.5] },
      },
    });
  }

  // ---- the layers of a forest: the canopy, the understory, the shrubs, the forest floor, the roots in the soil
  {
    const trees = [[-2.0, -0.4], [0.2, -0.8], [2.1, -0.3]];
    VL.models.add('forest_layers', {
      title: 'שכבות היער',
      words: ['יער', 'יערות', 'יער גשם', 'חופה', 'שכבות היער', 'שיחים', 'קרקעית היער', 'מגוון ביולוגי', 'בית גידול', 'forest', 'rainforest', 'canopy', 'understory', 'habitat', 'biodiversity', 'shrubs'],
      camera: { yaw: -0.2, pitch: 0.2, dist: 11 },
      parts: {
        canopy: { name: 'חופה', objects: trees.flatMap(([x, z]) => [ball([x, 2.0, z], 0.9, '#2d6a4f', soft()), ball([x + 0.6, 1.8, z + 0.2], 0.6, '#40916c', soft())]), pin: [0.8, 2.6, -0.8] },
        trunks: { name: 'גזעים', objects: trees.map(([x, z]) => rod([x, -1.0, z], [x, 1.5, z], 0.16, '#7f5539', { r2: 0.1, mat: 'matte' })), pin: [2.1, 0.5, -0.3] },
        understory: { name: 'שכבת הביניים', objects: [[-1.0, 0.2], [1.2, 0.3]].flatMap(([x, z]) => [rod([x, -1.0, z], [x, 0.3, z], 0.07, '#9c6644'), ball([x, 0.5, z], 0.5, '#74c69d', soft())]), pin: [-1.0, 0.6, 0.2] },
        shrubs: { name: 'שיחים', objects: [[-2.6, 0.8], [-0.2, 0.9], [2.4, 0.8], [0.8, 1.1]].map(([x, z]) => egg([x, -0.7, z], [0.45, 0.32, 0.35], '#95d5b2', soft())), pin: [-2.6, -0.5, 0.8] },
        floor: { name: 'קרקעית היער', objects: [box([0, -1.05, 0], [6.6, 0.1, 3.0], '#7f5539', { mat: 'matte' }), ...[[-1.5, 1.2], [0.5, 1.3], [1.8, 1.2], [-0.6, 1.0]].map(([x, z]) => egg([x, -0.97, z], [0.12, 0.03, 0.08], '#bc6c25', soft())), ...[[1.6, 1.3], [-2.1, 1.3]].flatMap(([x, z]) => [rod([x, -1.0, z], [x, -0.85, z], 0.03, '#f1e3c8'), egg([x, -0.83, z], [0.1, 0.05, 0.1], '#d62828', soft())])], pin: [-0.6, -0.95, 1.2] },
        roots: { name: 'שורשים בקרקע', objects: [box([0, -1.6, 0], [6.6, 1.0, 3.0], '#9c6644', { mat: 'matte', opacity: 0.55 }), ...trees.flatMap(([x, z]) => [-0.5, 0, 0.5].map((d) => tube([[x, -1.05, z], [x + d * 0.6, -1.4, z + 0.3], [x + d * 1.1, -1.9, z + 0.4]], '#6f4e37', 0, { w: 0.04 })))], pin: [2.6, -1.7, 0.4] },
        animals: { name: 'בעלי חיים', objects: [ball([-1.6, 2.4, 0.3], 0.12, '#e63946', soft()), egg([0.9, 0.6, 0.6], [0.12, 0.08, 0.08], '#6f4e37', soft()), egg([0.3, -0.85, 1.3], [0.2, 0.12, 0.1], '#adb5bd', soft())], pin: [-1.6, 2.6, 0.3] },
      },
    });
  }
})();
