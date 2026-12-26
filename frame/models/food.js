// Ready-made 3D models, family "מזון ותזונה" (food): food_plate, food_pyramid.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('food', 'מזון ותזונה');
  const { ball, box, cyl, egg, rod, tube, ring } = VL.models.make;
  const PI = Math.PI;
  const soft = (more) => ({ mat: 'soft', ...more });

  // ---- a balanced plate: vegetables, fruit, grains, protein, dairy, water, the plate split into its parts
  VL.models.add('food_plate', {
    title: 'צלחת תזונה מאוזנת',
    words: ['תזונה', 'תזונה נכונה', 'תזונה מאוזנת', 'מזון', 'אוכל', 'ירקות', 'פירות', 'דגנים', 'חלבון', 'חלבונים', 'פחמימות', 'שומנים', 'ויטמינים', 'מוצרי חלב', 'בריאות', 'nutrition', 'healthy eating', 'food', 'diet', 'vegetables', 'fruit', 'grains', 'protein', 'carbohydrates', 'vitamins', 'dairy'],
    camera: { yaw: -0.2, pitch: 0.7, dist: 9 },
    parts: {
      plate: { name: 'צלחת', objects: [cyl([0, -0.95, 0], 2.3, 0.1, '#f8f9fa', { mat: 'glossy', sides: 48, zb: -6 }), tube([[0, -0.88, -2.1], [0, -0.88, 2.1]], '#dee2e6', 0, { w: 0.02, zb: -5 }), tube([[0, -0.88, 0], [2.1, -0.88, 0]], '#dee2e6', 0, { w: 0.02, zb: -5 })], pin: [-2.2, -0.9, 0.6] },
      vegetables: { name: 'ירקות', objects: [...[[-1.2, -0.6], [-0.7, -1.1], [-1.5, -1.2], [-0.5, -0.4]].map(([x, z]) => ball([x, -0.7, z], 0.28, '#40916c', soft())), ...[[-1.0, -1.5], [-0.3, -1.4]].map(([x, z]) => egg([x, -0.78, z], [0.3, 0.08, 0.1], '#f77f00', soft({ tilt: [0, 0.6, 0] }))), ball([-1.4, -0.72, -0.3], 0.2, '#e63946', soft())], pin: [-1.2, -0.4, -1.0] },
      grains: { name: 'דגנים', objects: [...[[-1.2, 0.6], [-0.6, 1.2], [-1.4, 1.2]].map(([x, z]) => box([x, -0.75, z], [0.6, 0.25, 0.4], '#e9c46a', soft({ tilt: [0, x, 0] }))), ...[[-0.5, 0.5]].map(([x, z]) => ball([x, -0.75, z], 0.25, '#f4e1a1', soft()))], pin: [-1.2, -0.5, 1.2] },
      protein: { name: 'חלבון', objects: [egg([0.9, -0.75, 1.0], [0.6, 0.15, 0.4], '#9c4a2f', soft({ tilt: [0, 0.4, 0] })), egg([1.5, -0.77, 0.4], [0.3, 0.12, 0.25], '#f1faee', soft()), ball([1.5, -0.7, 0.4], 0.12, '#ffb703', soft()), ...[[0.5, 1.5], [0.8, 1.6], [0.65, 1.3]].map(([x, z]) => ball([x, -0.8, z], 0.1, '#b5651d', soft()))], pin: [1.1, -0.5, 1.3] },
      fruit: { name: 'פירות', objects: [ball([1.0, -0.6, -0.8], 0.35, '#d62828', soft()), egg([1.6, -0.75, -1.1], [0.45, 0.15, 0.15], '#ffd60a', soft({ tilt: [0, 0.8, 0] })), ...[[0.6, -1.4], [0.8, -1.5], [0.7, -1.3]].map(([x, z]) => ball([x, -0.78, z], 0.1, '#7b2cbf', soft()))], pin: [1.0, -0.3, -0.8] },
      dairy: { name: 'מוצרי חלב', objects: [cyl([2.9, -0.4, -0.9], 0.35, 1.1, '#f8f9fa', { mat: 'glass', opacity: 0.55 }), cyl([2.9, -0.55, -0.9], 0.32, 0.8, '#ffffff', { mat: 'soft' })], pin: [2.9, 0.1, -0.6] },
      water: { name: 'מים', objects: [cyl([2.5, -0.45, 1.7], 0.3, 1.0, '#caf0f8', { mat: 'glass', opacity: 0.5 }), cyl([2.5, -0.55, 1.7], 0.27, 0.75, '#48cae4', { mat: 'glossy', opacity: 0.6 })], pin: [2.5, 0.0, 1.95] },
    },
  });

  // ---- a food pyramid: what to eat a lot of at the bottom, a little of at the top
  {
    const front = (k) => [-0.3, -0.7 + k * 0.6, (2.4 - (k + 0.5) * 0.55) / Math.SQRT2]; // the middle of a band's front side
    const tier = (k, color) => cyl([0, -1.0 + k * 0.6 + 0.3, 0], 2.4 - k * 0.55, 0.6, color, { sides: 4, r2: 2.4 - (k + 1) * 0.55, mat: 'matte', rot: PI / 4, opacity: 0.92 });
    VL.models.add('food_pyramid', {
      title: 'פירמידת המזון',
      words: ['פירמידת המזון', 'פירמידה', 'קבוצות מזון', 'כמות', 'סוכר', 'ממתקים', 'שומן', 'food pyramid', 'food groups', 'sugar', 'fats', 'sweets'],
      camera: { yaw: -0.4, pitch: 0.3, dist: 10 },
      parts: {
        grains: { name: 'דגנים (הרבה)', objects: [tier(0, '#e9c46a')], pin: front(0) },
        produce: { name: 'ירקות ופירות', objects: [tier(1, '#52b788')], pin: front(1) },
        protein: { name: 'חלבון ומוצרי חלב', objects: [tier(2, '#f4a261')], pin: front(2) },
        fats: { name: 'שמנים ושומנים', objects: [tier(3, '#ffd166')], pin: front(3) },
        sweets: { name: 'ממתקים (מעט)', objects: [cyl([0, 1.4 + 0.3, 0], 0.18 * 1.4, 0.6, '#e63946', { sides: 4, r2: 0, mat: 'matte', rot: PI / 4 })], pin: [0, 2.0, 0] },
        foods: { name: 'דוגמאות', objects: [ball([2.6, -0.8, 0.9], 0.25, '#d62828', soft()), box([2.6, -0.85, -0.5], [0.6, 0.25, 0.4], '#e9c46a', soft()), ball([2.2, -0.8, 0.2], 0.2, '#40916c', soft()), egg([2.0, -0.92, 1.35], [0.2, 0.1, 0.1], '#f72585', soft())], pin: [2.6, -0.5, 0.9] },
      },
    });
  }
})();
