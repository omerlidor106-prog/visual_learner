// Ready-made 3D models, family "עיר ומבנים" (city and buildings): house, skyscraper, suspension bridge, factory.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('city', 'עיר ומבנים');
  const { ball, box, cyl, rod, tube, flow, slab } = VL.models.make;
  const PI = Math.PI;
  const matte = (more) => ({ mat: 'matte', ...more });

  // ---- a house: foundation, walls, roof, door, windows, chimney, garden path
  VL.models.add('house', {
    title: 'בית',
    words: ['בית', 'בתים', 'בית מגורים', 'דירה', 'מגורים', 'בנייה', 'house', 'home', 'building', 'גג', 'קירות'],
    camera: { yaw: -0.6, pitch: 0.3, dist: 11 },
    parts: {
      foundation: { name: 'יסודות', objects: [box([0, -1.25, 0], [3.1, 0.3, 2.3], '#adb5bd', matte())], pin: [1.4, -1.25, 1.15] },
      walls: { name: 'קירות', objects: [box([0, -0.1, 0], [3.0, 2.0, 2.2], '#f6e7cb', matte())], pin: [-1.2, 0.2, 1.1] },
      roof: { name: 'גג', objects: [slab([0, 0, 0], [[0.88, -1.4], [2.05, 0], [0.88, 1.4]], 3.4, '#bc4749', matte({ axis: 'x' }))], pin: [0.9, 1.4, 0.75] },
      door: { name: 'דלת', objects: [box([0.2, -0.55, 1.11], [0.6, 1.1, 0.04], '#7f5539', matte()), ball([0.4, -0.55, 1.15], 0.04, '#ffd166', { mat: 'metal' })], pin: [0.2, -0.4, 1.15] },
      windows: { name: 'חלונות', objects: [[-0.9, 0.3], [1.05, 0.3]].flatMap(([x, y]) => [box([x, y, 1.11], [0.6, 0.55, 0.04], '#a8dadc', { mat: 'glass' }), box([x, y, 1.13], [0.04, 0.55, 0.02], '#ffffff'), box([x, y, 1.13], [0.6, 0.04, 0.02], '#ffffff')]), pin: [-0.9, 0.3, 1.15] },
      chimney: { name: 'ארובה', objects: [box([-0.9, 1.95, 0.35], [0.36, 1.0, 0.36], '#9c6644', matte({ zb: 1 })), box([-0.9, 2.48, 0.35], [0.46, 0.08, 0.46], '#7f5539', matte({ zb: 1 }))], pin: [-0.9, 2.3, 0.5] },
      garden: { name: 'חצר', objects: [box([0, -1.42, 1.0], [5.0, 0.06, 4.6], '#95d5b2', matte({ zb: -4 })), box([0.2, -1.38, 2.2], [0.6, 0.04, 2.2], '#ddb892', matte({ zb: -2 })), cyl([-1.9, -0.9, 1.9], 0.35, 1.0, '#2d6a4f', { r2: 0, sides: 14, mat: 'soft' })], pin: [-1.9, -0.6, 1.9] },
    },
  });

  // ---- a skyscraper: deep foundation piles, the steel frame, the glass floors, the lift shaft, the lobby, the antenna
  {
    const floors = [];
    for (let i = 0; i < 12; i++) floors.push(box([0, -0.9 + i * 0.36, 0], [1.62, 0.03, 1.62], '#495057', { mat: 'metal' }));
    const cols = [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]].map(([x, z]) => rod([x, -1.1, z], [x, 3.4, z], 0.045, '#6c757d', { mat: 'metal' }));
    VL.models.add('skyscraper', {
      title: 'גורד שחקים',
      words: ['גורד שחקים', 'גורדי שחקים', 'מגדל', 'בניין רב קומות', 'קומות', 'skyscraper', 'tower', 'high rise', 'מעלית', 'עיר'],
      camera: { yaw: -0.55, pitch: 0.15, dist: 13 },
      parts: {
        foundation: { name: 'יסודות וכלונסאות', objects: [box([0, -1.35, 0], [2.4, 0.4, 2.4], '#adb5bd', matte()), ...[[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7], [0, 0]].map(([x, z]) => rod([x, -1.5, z], [x, -2.9, z], 0.08, '#868e96', matte()))], pin: [0.7, -2.3, 0.7] },
        frame: { name: 'שלד פלדה', objects: [...cols, ...floors], pin: [0.8, 0.6, 0.8] },
        glass: { name: 'קירות זכוכית', objects: [box([0, 1.15, 0], [1.7, 4.5, 1.7], '#48cae4', { mat: 'glass', opacity: 0.35 })], pin: [-0.85, 2.0, 0.6] },
        elevator: { name: 'פיר מעלית', objects: [box([0, 1.15, 0], [0.45, 4.5, 0.45], '#ffb703', { mat: 'matte', opacity: 0.85 }), box([0, 0.4, 0], [0.38, 0.32, 0.38], '#e63946', { mat: 'glossy' })], pin: [0, 2.6, 0.2] },
        lobby: { name: 'לובי', objects: [box([0, -0.85, 0.88], [0.9, 0.5, 0.04], '#f8f9fa', { mat: 'glass' })], pin: [0, -0.85, 0.92] },
        antenna: { name: 'אנטנה', objects: [rod([0, 3.4, 0], [0, 4.6, 0], 0.04, '#adb5bd', { mat: 'metal' }), ball([0, 4.62, 0], 0.07, '#e63946', { mat: 'glow' })], pin: [0, 4.4, 0] },
        ground: { name: 'פני הקרקע', objects: [box([0, -1.15, 0], [5.0, 0.04, 4.0], '#95d5b2', { mat: 'matte', opacity: 0.6, zb: 1 })], pin: [-2.2, -1.12, 1.6] },
      },
    });
  }

  // ---- a suspension bridge: two towers, the main cables, the hangers, the road deck, the anchors, the water
  {
    const cable = (z) => Array.from({ length: 41 }, (_, i) => {
      const x = -4 + (8 * i) / 40;
      const y = Math.abs(x) <= 2 ? 0.3 + 1.5 * (x / 2) ** 2 : 1.8 - (Math.abs(x) - 2) * 0.9;
      return [x, y, z];
    });
    const hangers = [];
    for (let x = -1.75; x <= 1.76; x += 0.35) for (const z of [-0.5, 0.5]) hangers.push(rod([x, -0.25, z], [x, 0.3 + 1.5 * (x / 2) ** 2, z], 0.012, '#c1121f', { mat: 'metal' }));
    VL.models.add('bridge', {
      title: 'גשר תלוי',
      words: ['גשר', 'גשרים', 'גשר תלוי', 'כבלים', 'מגדלי הגשר', 'bridge', 'suspension bridge', 'golden gate', 'הנדסה אזרחית'],
      camera: { yaw: -0.35, pitch: 0.25, dist: 13 },
      parts: {
        towers: { name: 'מגדלים', objects: [-2, 2].flatMap((x) => [rod([x, -1.4, -0.55], [x, 1.9, -0.55], 0.1, '#c1121f', { mat: 'glossy' }), rod([x, -1.4, 0.55], [x, 1.9, 0.55], 0.1, '#c1121f', { mat: 'glossy' }), box([x, 1.6, 0], [0.18, 0.15, 1.2], '#c1121f', { mat: 'glossy' }), box([x, 0.6, 0], [0.18, 0.12, 1.2], '#c1121f', { mat: 'glossy' })]), pin: [2, 1.9, 0.55] },
        main_cables: { name: 'כבלים ראשיים', objects: [tube(cable(-0.5), '#c1121f', 0, { w: 0.045, mat: 'metal' }), tube(cable(0.5), '#c1121f', 0, { w: 0.045, mat: 'metal' })], pin: [-1.0, 0.68, 0.5] },
        hangers: { name: 'כבלי תלייה', objects: hangers, pin: [1.05, 0.2, 0.5] },
        deck: { name: 'נתיב הנסיעה', objects: [box([0, -0.3, 0], [8.4, 0.14, 1.2], '#495057', { mat: 'matte' }), box([0, -0.22, 0], [8.4, 0.01, 0.04], '#ffd166')], pin: [3.0, -0.25, 0.5] },
        anchors: { name: 'עוגנים', objects: [box([-4.2, -0.7, 0], [0.8, 0.9, 1.4], '#adb5bd', matte()), box([4.2, -0.7, 0], [0.8, 0.9, 1.4], '#adb5bd', matte())], pin: [4.2, -0.4, 0.7] },
        water: { name: 'מים', objects: [box([0, -1.4, 0], [6.8, 0.05, 3.4], '#48cae4', { mat: 'glossy', opacity: 0.75 })], pin: [-1.0, -1.4, 1.5] },
        load: { name: 'עומס (משקל)', objects: [box([-0.6, -0.05, 0.25], [0.6, 0.3, 0.32], '#3a86ff', { mat: 'glossy' }), box([0.9, -0.05, -0.25], [0.6, 0.3, 0.32], '#ffbe0b', { mat: 'glossy' })], pin: [0.9, 0.1, -0.25] },
      },
    });
  }

  // ---- a factory: the hall with its saw-tooth roof, the chimney and smoke, the production line, products, the warehouse, a lorry
  {
    const teeth = [-1.6, -0.6, 0.4].map((x) => cyl([x + 0.5, 0.95, 0], 0.55, 2.6, '#8d99ae', { axis: 'z', sides: 3, rot: PI / 2, mat: 'matte' }));
    const belt = [[-1.8, -0.55, 0.6], [1.4, -0.55, 0.6]];
    VL.models.add('factory', {
      title: 'מפעל',
      words: ['מפעל', 'מפעלים', 'תעשייה', 'ייצור', 'פס ייצור', 'בית חרושת', 'המהפכה התעשייתית', 'factory', 'industry', 'production', 'manufacturing', 'assembly line', 'פועלים'],
      camera: { yaw: -0.55, pitch: 0.35, dist: 12 },
      parts: {
        hall: { name: 'אולם הייצור', objects: [box([-0.3, -0.25, 0], [3.4, 1.7, 2.6], '#ced4da', { mat: 'matte', opacity: 0.5 }), ...teeth], pin: [-1.6, 0.4, 1.3] },
        chimney: { name: 'ארובה', objects: [cyl([-2.3, 1.0, -0.8], 0.25, 3.2, '#9c6644', { r2: 0.18, mat: 'matte' }), ...[0, 1, 2, 3].map((i) => ball([-2.3 + i * 0.3, 2.85 + i * 0.3, -0.8], 0.2 + i * 0.07, '#adb5bd', { opacity: 0.75 - i * 0.12 }))], pin: [-2.3, 2.2, -0.8] },
        line: { name: 'פס ייצור', objects: [box([-0.2, -0.75, 0.6], [3.4, 0.12, 0.5], '#343a40', { mat: 'metal' }), ...[-1.6, -0.4, 0.8].map((x) => box([x, -0.95, 0.6], [0.08, 0.3, 0.45], '#6c757d', { mat: 'metal' }))], pin: [-0.9, -0.7, 0.85] },
        machines: { name: 'מכונות', objects: [box([-0.9, -0.3, 0.6], [0.6, 0.5, 0.7], '#f4a261', { mat: 'glossy' }), rod([-0.9, -0.55, 0.6], [-0.9, -0.62, 0.6], 0.08, '#495057', { mat: 'metal' }), box([0.4, -0.35, -0.5], [0.8, 0.8, 0.8], '#2a9d8f', { mat: 'glossy' })], pin: [-0.9, -0.05, 0.6] },
        products: { name: 'מוצרים', objects: [flow(belt, 5, '#e63946', { r: 0.12, speed: 0.08 })], pin: [0.9, -0.5, 0.6] },
        warehouse: { name: 'מחסן', objects: [box([2.6, -0.5, 0], [1.4, 1.2, 2.0], '#adb5bd', matte()), ...[[2.45, -0.95, 0.5], [2.8, -0.95, 0.5], [2.6, -0.6, 0.5]].map((p) => box(p, [0.32, 0.32, 0.32], '#d4a373', matte()))], pin: [2.6, 0.2, 0.5] },
        truck: { name: 'משאית הובלה', objects: [box([2.7, -0.85, 1.7], [1.1, 0.6, 0.6], '#3a86ff', { mat: 'glossy' }), box([3.45, -0.95, 1.7], [0.4, 0.45, 0.58], '#1d3557', { mat: 'glossy' }), ...[2.4, 3.4].map((x) => cyl([x, -1.2, 1.7], 0.15, 0.65, '#212529', { axis: 'z', sides: 16 }))], pin: [2.9, -0.5, 1.7] },
        ground: { name: 'שטח המפעל', objects: [box([0.3, -1.38, 0.5], [7.0, 0.06, 4.0], '#adb5bd', { mat: 'matte', opacity: 0.6 })], pin: [-3.0, -1.35, 2.0] },
      },
    });
  }
})();
