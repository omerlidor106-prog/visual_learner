// Ready-made 3D models, family "כלכלה ומסחר" (economy): money, a market, a bank, a growth chart.
// Loaded only when a picture names one of these models (frame/model-kit.js, frame/models/index.js).
(function () {
  VL.models.family('economy', 'כלכלה ומסחר');
  const { ball, box, cyl, rod, tube, arrow, flow } = VL.models.make;
  const PI = Math.PI;
  const gold = '#e9c46a';
  const coin = (at, more) => cyl(at, 0.32, 0.07, gold, { mat: 'metal', sides: 28, ...more });

  // ---- money: coins, a pile of coins, banknotes, a wallet, a credit card, a piggy bank for saving
  VL.models.add('money', {
    title: 'כסף',
    words: ['כסף', 'מטבע', 'מטבעות', 'שטרות', 'שטר', 'חיסכון', 'הוצאות', 'הכנסות', 'כרטיס אשראי', 'money', 'coins', 'cash', 'savings', 'budget', 'תקציב', 'שקל', 'שקלים', 'דולר'],
    camera: { yaw: -0.35, pitch: 0.45, dist: 9 },
    parts: {
      coins: { name: 'מטבעות', objects: [...Array.from({ length: 7 }, (_, i) => coin([-1.6, -0.9 + i * 0.075, 0.6])), ...Array.from({ length: 4 }, (_, i) => coin([-0.85, -0.9 + i * 0.075, 0.9])), coin([-1.2, -0.75, -0.1], { tilt: [0.3, 0, 1.2] })], pin: [-1.6, -0.35, 0.6] },
      banknotes: { name: 'שטרות', objects: [0, 1, 2].map((i) => box([0.35 + i * 0.1, -0.92 + i * 0.06, 0.4 - i * 0.12], [1.5, 0.05, 0.75], ['#52b788', '#4ea8de', '#e76f51'][i], { mat: 'matte', tilt: [0, 0.18 * i, 0], zb: i * 0.5 })), pin: [0.5, -0.85, 0.65] },
      card: { name: 'כרטיס אשראי', objects: [box([1.6, -0.9, 1.0], [0.9, 0.03, 0.56], '#3a0ca3', { mat: 'glossy', tilt: [0, -0.3, 0] }), box([1.5, -0.88, 1.0], [0.18, 0.02, 0.14], gold, { mat: 'metal' })], pin: [1.7, -0.85, 1.2] },
      wallet: { name: 'ארנק', objects: [box([1.6, -0.75, -0.6], [1.1, 0.3, 0.8], '#7f5539', { mat: 'soft' })], pin: [1.6, -0.55, -0.6] },
      piggy_bank: { name: 'קופת חיסכון', objects: [ball([-0.6, 0.0, -0.9], 0.6, '#f4978e', { mat: 'glossy' }), cyl([-0.02, 0.0, -0.9], 0.2, 0.15, '#f4978e', { axis: 'x', mat: 'glossy' }), ...[[-0.9, -0.5, -0.7], [-0.3, -0.5, -0.7], [-0.9, -0.5, -1.1], [-0.3, -0.5, -1.1]].map((p) => cyl(p, 0.1, 0.3, '#f4978e', { mat: 'glossy' })), box([-0.6, 0.6, -0.9], [0.3, 0.03, 0.06], '#212529'), coin([-0.6, 0.72, -0.9], { axis: 'z', zb: -0.2 }), ...[[-0.05, 0.12], [-0.05, -0.12]].map(([x, z]) => ball([0.06, x + 0.05, -0.9 + z * 0.6], 0.035, '#9d4b45')), ...[1, -1].flatMap((s) => [ball([-0.17, 0.27, -0.9 + s * 0.35], 0.05, '#212529'), cyl([-0.42, 0.55, -0.9 + s * 0.3], 0.13, 0.24, '#e5786d', { r2: 0, mat: 'glossy', sides: 12 })])], pin: [-0.6, 0.65, -0.9] },
      table: { name: 'שולחן', objects: [box([0, -1.02, 0], [4.6, 0.12, 3.0], '#ddb892', { mat: 'matte', zb: -4 })], pin: [2.2, -1.0, 1.4] },
    },
  });

  // ---- a market: stalls with goods and price tags, a seller, a buyer, the scale, money changing hands
  {
    const person = (x, z, shirt) => [cyl([x, -0.45, z], 0.22, 0.9, shirt, { mat: 'matte' }), ball([x, 0.2, z], 0.2, '#f4c7a1', { mat: 'soft' })];
    const goods = [];
    [['#e63946', -1.2], ['#ffb703', -0.6], ['#52b788', 0.0], ['#f77f00', 0.6]].forEach(([c, x]) => { for (let i = 0; i < 4; i++) goods.push(ball([x + (i % 2) * 0.18 - 0.09, -0.05 + Math.floor(i / 2) * 0.15, 0.1 + (i % 2) * 0.1], 0.11, c, { mat: 'glossy' })); });
    VL.models.add('market', {
      title: 'שוק',
      words: ['שוק', 'שווקים', 'דוכן', 'מוכר', 'קונה', 'מחיר', 'מחירים', 'היצע', 'ביקוש', 'קנייה', 'מכירה', 'סחר', 'market', 'supply', 'demand', 'price', 'trade', 'buyer', 'seller'],
      camera: { yaw: -0.3, pitch: 0.35, dist: 10 },
      parts: {
        stall: { name: 'דוכן', objects: [box([-0.3, -0.45, 0.2], [3.0, 0.7, 0.9], '#9c6644', { mat: 'matte' }), ...[-1.75, 1.15].map((x) => rod([x, -0.8, -0.2], [x, 1.2, -0.2], 0.04, '#7f5539')), box([-0.3, 1.25, 0.0], [3.4, 0.08, 1.3], '#e63946', { mat: 'matte', tilt: [0.25, 0, 0] }), ...[-1.2, -0.3, 0.6].map((x) => box([x, 1.22, 0.4], [0.45, 0.09, 1.3], '#f8f9fa', { mat: 'matte', tilt: [0.25, 0, 0] }))], pin: [-1.6, 1.3, 0.4] },
        goods: { name: 'סחורה', objects: goods, pin: [0.0, 0.15, 0.3] },
        prices: { name: 'תוויות מחיר', objects: [-1.2, -0.6, 0.0, 0.6].map((x) => box([x, -0.25, 0.66], [0.3, 0.18, 0.02], '#ffffff', { mat: 'matte' })), pin: [-0.6, -0.25, 0.68] },
        scale: { name: 'מאזניים', objects: [box([1.0, -0.05, 0.3], [0.4, 0.1, 0.3], '#adb5bd', { mat: 'metal' }), cyl([1.0, 0.05, 0.3], 0.2, 0.03, '#ced4da', { mat: 'metal' })], pin: [1.0, 0.1, 0.4] },
        seller: { name: 'מוכר', objects: person(-0.3, -0.7, '#2a9d8f'), pin: [-0.3, 0.45, -0.7] },
        buyer: { name: 'קונה', objects: person(0.4, 1.4, '#3a86ff'), pin: [0.4, 0.45, 1.4] },
        exchange: { name: 'כסף תמורת סחורה', objects: [flow([[0.3, -0.1, 1.2], [0.1, 0.05, 0.6], [-0.2, -0.1, -0.5]], 3, gold, { r: 0.07, speed: 0.1, mat: 'metal' }), arrow([-0.1, 0.4, 0.1], [0.3, 0.3, 1.1], '#52b788', { w: 0.03 })], pin: [0.1, 0.35, 0.7] },
        ground: { name: 'רחוב', objects: [box([0, -0.95, 0.3], [4.6, 0.06, 3.2], '#ced4da', { mat: 'matte' })], pin: [2.1, -0.92, 1.5] },
      },
    });
  }

  // ---- a bank: the building with columns, the clerk's counter, the vault with gold, a cash machine, savings and loans
  VL.models.add('bank', {
    title: 'בנק',
    words: ['בנק', 'בנקים', 'חשבון בנק', 'הלוואה', 'הלוואות', 'ריבית', 'פיקדון', 'משכנתא', 'כספומט', 'bank', 'banks', 'loan', 'interest', 'deposit', 'atm', 'בנק ישראל', 'אשראי'],
    camera: { yaw: -0.5, pitch: 0.3, dist: 11 },
    parts: {
      building: { name: 'בניין הבנק', objects: [box([0, -0.1, 0], [4.0, 2.0, 2.4], '#e9ecef', { mat: 'matte', opacity: 0.45 }), box([0, 1.0, 0], [4.3, 0.25, 2.6], '#ced4da', { mat: 'matte' }), box([-1.05, 1.4, 0], [2.3, 0.12, 2.6], '#ced4da', { mat: 'matte', tilt: [0, 0, 0.28] }), box([1.05, 1.4, 0], [2.3, 0.12, 2.6], '#ced4da', { mat: 'matte', tilt: [0, 0, -0.28] }), box([0, -1.15, 0.3], [4.6, 0.15, 3.0], '#adb5bd', { mat: 'matte' })], pin: [-1.9, 1.1, 1.2] },
      columns: { name: 'עמודים', objects: [-1.6, -0.8, 0, 0.8, 1.6].map((x) => cyl([x, -0.1, 1.25], 0.13, 2.0, '#f8f9fa', { mat: 'matte', sides: 14 })), pin: [0.8, 0.3, 1.3] },
      counter: { name: 'דלפק פקידים', objects: [box([-0.6, -0.75, -0.2], [2.0, 0.6, 0.4], '#7f5539', { mat: 'glossy' }), box([-0.6, -0.25, -0.2], [2.0, 0.4, 0.04], '#90e0ef', { mat: 'glass', opacity: 0.5 })], pin: [-0.6, -0.3, 0] },
      vault: { name: 'כספת', objects: [box([1.3, -0.6, -0.6], [0.9, 0.9, 0.8], '#495057', { mat: 'metal' }), cyl([1.3, -0.6, -0.18], 0.32, 0.06, '#adb5bd', { axis: 'z', mat: 'metal', sides: 24 }), ...[0, 1, 2].map((i) => box([1.15 + i * 0.12, -0.98 + i * 0.0, -0.6], [0.25, 0.1, 0.12], gold, { mat: 'metal' }))], pin: [1.3, -0.1, -0.2] },
      atm: { name: 'כספומט', objects: [box([2.5, -0.55, 1.0], [0.5, 1.0, 0.4], '#3a86ff', { mat: 'glossy' }), box([2.5, -0.3, 1.21], [0.35, 0.25, 0.02], '#caf0f8', { mat: 'glow' })], pin: [2.5, 0.0, 1.1] },
      deposits: { name: 'הפקדות (חיסכון)', objects: [flow([[-2.8, -0.8, 1.8], [-1.6, -0.7, 0.8], [-0.6, -0.6, 0]], 4, gold, { r: 0.07, speed: 0.1, mat: 'metal' })], pin: [-2.6, -0.75, 1.7] },
      loans: { name: 'הלוואות (עם ריבית)', objects: [flow([[0.6, -0.6, 0], [1.6, -0.7, 1.4], [2.8, -0.8, 2.2]], 4, '#52b788', { r: 0.07, speed: 0.1 })], pin: [2.7, -0.75, 2.1] },
    },
  });

  // ---- a growth chart: bars that rise year by year, the trend line, the axes, the arrow of growth
  {
    const vals = [0.6, 0.9, 0.8, 1.3, 1.6, 2.2];
    VL.models.add('growth_chart', {
      title: 'גרף צמיחה',
      words: ['צמיחה', 'צמיחה כלכלית', 'תוצר', 'תמ"ג', 'גרף עמודות', 'רווח', 'רווחים', 'מגמה', 'עלייה', 'בורסה', 'growth', 'gdp', 'profit', 'chart', 'trend', 'stock market', 'השקעות'],
      camera: { yaw: -0.4, pitch: 0.3, dist: 9 },
      turn: false,
      parts: {
        bars: { name: 'עמודות (שנים)', objects: vals.map((v, i) => box([-1.75 + i * 0.7, -1.0 + v / 2, 0], [0.45, v, 0.45], i === vals.length - 1 ? '#2a9d8f' : '#4ea8de', { mat: 'glossy' })), pin: [-1.75, -0.6, 0.25] },
        trend: { name: 'קו מגמה', objects: [tube(vals.map((v, i) => [-1.75 + i * 0.7, -1.0 + v + 0.12, 0.3]), '#e63946', 0, { w: 0.04 }), ...vals.map((v, i) => ball([-1.75 + i * 0.7, -1.0 + v + 0.12, 0.3], 0.07, '#e63946', { mat: 'glossy' }))], pin: [0.35, 0.5, 0.3] },
        drop: { name: 'ירידה זמנית', objects: [box([-0.35, -0.6, 0], [0.5, 0.8, 0.5], '#f4a261', { mat: 'glossy', opacity: 0.5 })], pin: [-0.35, 0.0, 0.3] },
        axes: { name: 'צירים (זמן וערך)', objects: [arrow([-2.3, -1.0, 0], [2.6, -1.0, 0], '#495057', { w: 0.03 }), arrow([-2.3, -1.0, 0], [-2.3, 1.8, 0], '#495057', { w: 0.03 })], pin: [2.5, -1.0, 0] },
        growth: { name: 'חץ הצמיחה', objects: [arrow([-1.9, 0.2, 0.6], [1.9, 1.9, 0.6], '#38b000', { w: 0.08 })], pin: [1.8, 1.85, 0.6] },
        base: { name: 'בסיס', objects: [box([0.1, -1.05, 0], [5.0, 0.06, 1.4], '#e9ecef', { mat: 'matte' })], pin: [2.4, -1.05, 0.6] },
      },
    });
  }
})();
