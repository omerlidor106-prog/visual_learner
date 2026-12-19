// The try-out answer for &tryparts=1 (Dec 19, round 25, the Visualize experiment): 3D "recipes"
// built from the ready-made parts of frame/parts3d.js (rotor, struts, spray, ribbon, gear, spring,
// vessel ...) for Omer's two test lectures (drones in precision farming; physics in sports).
// Written the way Gemini is asked to write them: data only, no code. Each section gets the recipe
// whose words it uses most; two steps light parts at the section's 2nd and 3rd sentences.
// &tryparts=<name> forces one recipe (drone, spray, ndvi, rtk, tennis, hawkeye, imu, shoe, gears).

const starts = (body) => String(body).split(/(?<=[.!?:])\s+/).map((s) => s.trim().split(/\s+/).slice(0, 4).join(' ')).filter(Boolean);

const ground = (w = 3.6, d = 2.6, color = '#8fae6a') => ({ id: 'ground', shape: 'box', at: [0, -1.2, 0], size: [w, 0.06, d], color, mat: 'matte', zb: -2 });
const tree = (id, x, z, sick) => [
  { id: id + 't', shape: 'cylinder', at: [x, -1.02, z], r: 0.05, h: 0.32, color: '#7a5636', mat: 'matte' },
  { id, shape: 'sphere', at: [x, -0.72, z], r: 0.27, color: sick ? '#c9a640' : '#3f8f3f', mat: 'soft' },
];
const orchard = () => [ground(), ...[-1.2, 0, 1.2].flatMap((x, i) => [-0.7, 0.7].flatMap((z, j) => tree('tree' + i + j, x, z, i === 2 && j === 1)))];
function drone(at, more = {}) {
  const [x, y, z] = at, d = 0.42;
  const corners = [[x - d, y + 0.05, z - d], [x + d, y + 0.05, z - d], [x + d, y + 0.05, z + d], [x - d, y + 0.05, z + d]];
  return [
    { id: 'body', shape: 'box', at, size: [0.42, 0.16, 0.42], color: '#3b4252', mat: 'glossy', label: more.bodyLabel },
    { id: 'tank', shape: 'cylinder', at: [x, y - 0.15, z], r: 0.13, h: 0.16, color: '#dfe6ee', mat: 'glass' },
    { id: 'arms', shape: 'struts', at, ends: corners, r: 0.03, color: '#2e3440' },
    ...corners.map((c, i) => ({ id: 'rotor' + i, shape: 'propeller', at: [c[0], c[1] + 0.06, c[2]], r: 0.24, blades: 2, spin: i % 2 ? -9 : 9, color: '#9aa5b1',
      label: i === 1 ? 'מדחפים' : undefined })),
  ];
}

const RECIPES = {
  drone: () => ({
    title: 'רחפן חקלאי מעל מטע', caption: 'מדחפים, מכל וריסוס נקודתי',
    objects: [...orchard(), ...drone([1.2, 0.55, 0.7], { bodyLabel: 'רחפן' }),
      { id: 'spray', shape: 'spray', from: [1.2, 0.36, 0.7], dir: [0, -1, 0], length: 0.95, spread: 0.32, color: '#5fb8e8', label: 'ריסוס רק על העץ הנגוע' },
      { id: 'tree21', shape: 'sphere', at: [1.2, -0.72, 0.7], r: 0.27, color: '#c9a640', mat: 'soft', label: 'פינה נגועה' }],
    steps: [{ pulse: 'rotor1' }, { pulse: 'spray' }],
  }),
  spray: () => ({
    title: 'ריסוס ורוח', caption: 'רוח מסיטה את הטיפות הקטנות',
    objects: [...orchard(), ...drone([1.2, 0.55, 0.7]),
      { id: 'spray', shape: 'mist', from: [1.2, 0.36, 0.7], dir: [0, -1, 0], length: 0.95, spread: 0.32, drift: [-0.7, 0, 0], color: '#5fb8e8', label: 'טיפות נסחפות ברוח' },
      { id: 'wind', shape: 'ribbon', path: [[2.2, 0.1, 0.2], [1.3, -0.05, 0.4], [0.2, -0.1, 0.6]], colors: ['#b8c4d0', '#6c7a89'], w: 0.03, count: 4, label: 'רוח' }],
    steps: [{ pulse: 'wind' }, { pulse: 'spray' }],
  }),
  ndvi: () => ({
    title: 'איך המצלמה רואה עלה חולה', caption: 'אדום נבלע, אינפרה-אדום מוחזר',
    objects: [
      { id: 'sun', shape: 'sphere', at: [-1.7, 1.3, -0.3], r: 0.26, color: '#ffc83d', mat: 'glow', glow: true },
      { id: 'leafA', shape: 'ellipsoid', at: [-0.7, -0.8, 0], size: [0.6, 0.05, 0.34], color: '#2f9e44', mat: 'soft', label: 'עלה בריא: מדד 0.78' },
      { id: 'leafB', shape: 'ellipsoid', at: [0.9, -0.8, 0], size: [0.6, 0.05, 0.34], color: '#c4a93a', mat: 'soft', label: 'עלה בעקה: מדד 0.33' },
      { id: 'inA', shape: 'ribbon', path: [[-1.55, 1.15, -0.25], [-0.75, -0.75, 0]], colors: ['#fff6c8', '#ffe066'], w: 0.035, count: 4, label: 'אור שמש' },
      { id: 'inB', shape: 'ribbon', path: [[-1.5, 1.2, -0.25], [0.85, -0.75, 0]], colors: ['#fff6c8', '#ffe066'], w: 0.035, count: 4 },
      { id: 'nirA', shape: 'ribbon', path: [[-0.65, -0.75, 0.05], [-0.2, 0.4, 0.1], [0.15, 1.15, 0]], colors: ['#9c36b5', '#5f3dc4'], w: 0.075, count: 6, label: 'אינפרה-אדום חוזר (80%)' },
      { id: 'redA', shape: 'ribbon', path: [[-0.75, -0.75, -0.05], [-0.1, 1.15, -0.05]], colors: ['#e03131', '#ff6b6b'], w: 0.018, count: 2 },
      { id: 'nirB', shape: 'ribbon', path: [[0.95, -0.75, 0.05], [0.6, 0.4, 0.1], [0.3, 1.15, 0]], colors: ['#9c36b5', '#5f3dc4'], w: 0.035, count: 3 },
      { id: 'redB', shape: 'ribbon', path: [[0.85, -0.75, -0.05], [0.4, 1.15, -0.05]], colors: ['#e03131', '#ff6b6b'], w: 0.035, count: 3, label: 'אדום חוזר (20%)' },
      { id: 'cam', shape: 'box', at: [0.2, 1.35, 0], size: [0.5, 0.18, 0.34], color: '#3b4252', mat: 'glossy', label: 'מצלמה מולטי-ספקטרלית' },
      { id: 'lens', shape: 'cylinder', from: [0.2, 1.26, 0], to: [0.2, 1.16, 0], r: 0.09, color: '#1c1f26', mat: 'glass' },
    ],
    steps: [{ pulse: 'nirA' }, { pulse: 'redB' }],
  }),
  rtk: () => ({
    title: 'מיקום מדויק בעזרת תחנת ייחוס', caption: 'מכמה מטרים לסנטימטרים',
    objects: [...orchard(), ...drone([1.2, 0.6, 0.7], { bodyLabel: 'רחפן' }),
      { id: 'station', shape: 'shaft', from: [-1.5, -1.2, 1.1], to: [-1.5, -0.2, 1.1], r: 0.04, color: '#8a94a6' },
      { id: 'antenna', shape: 'sphere', at: [-1.5, -0.12, 1.1], r: 0.1, color: '#e8590c', mat: 'glossy', label: 'תחנת ייחוס קבועה' },
      { id: 'link', shape: 'ribbon', path: [[-1.5, -0.05, 1.1], [0, 0.6, 1], [1.15, 0.6, 0.75]], colors: ['#e8590c', '#ffa94d'], w: 0.02, count: 5, label: 'תיקון בזמן אמת' },
      { id: 'sat', shape: 'box', at: [-0.3, 1.5, -0.6], size: [0.22, 0.22, 0.22], color: '#adb5bd', mat: 'metal', label: 'לוויין' },
      { id: 'satWings', shape: 'fins', at: [-0.3, 1.5, -0.6], count: 2, gap: 0.5, size: [0.3, 0.02, 0.2], axis: 'x', color: '#3b5bdb' },
      { id: 'satLink', shape: 'line', from: [-0.3, 1.38, -0.6], to: [1.2, 0.7, 0.7], color: '#868e96', dash: true }],
    steps: [{ pulse: 'antenna' }, { pulse: 'link' }],
  }),
  tennis: () => {
    // where the ball is in four pictures in a row: about a metre apart at 50 m/s and 50 pictures a second
    const shots = [0, 1, 2, 3, 4].map((i) => [-1.45 + 0.68 * i, 0.82 - 0.3 * i - 0.04 * i * i, 0]);
    return {
      title: 'מה המצלמה רואה בין שתי תמונות', caption: 'כדור במהירות 50 מטר בשנייה, 50 תמונות בשנייה',
      objects: [
        { id: 'court', shape: 'box', at: [0, -0.9, 0], size: [3.8, 0.05, 1.8], color: '#3a7ca5', mat: 'matte', zb: -2 },
        { id: 'net', shape: 'box', at: [0.4, -0.7, 0], size: [0.03, 0.36, 1.8], color: '#f1f3f5', opacity: 0.7, label: 'רשת' },
        { id: 'racket', shape: 'extrude', at: [-1.75, 0.95, 0], axis: 'x', depth: 0.03, color: '#e8590c',
          outline: Array.from({ length: 20 }, (_, i) => [0.2 * Math.cos(i * Math.PI / 10), 0.26 * Math.sin(i * Math.PI / 10)]),
          hole: Array.from({ length: 20 }, (_, i) => [0.16 * Math.cos(i * Math.PI / 10), 0.22 * Math.sin(i * Math.PI / 10)]), label: 'מחבט' },
        { id: 'handle', shape: 'shaft', from: [-1.75, 0.69, 0], to: [-1.75, 0.2, 0], r: 0.03, color: '#343a40' },
        { id: 'path', shape: 'ribbon', path: [...shots, [1.75, -0.85, 0], [2.05, -0.55, 0]], colors: ['#ffd43b', '#ffd43b'], w: 0.01, count: 0, opacity: 0.55 },
        ...shots.map((p, i) => ({ id: 'shot' + i, shape: 'sphere', at: p, r: 0.07, color: '#c0eb75', mat: 'soft', opacity: i === 4 ? 1 : 0.6,
          label: i === 1 ? 'כמטר בין תמונה לתמונה' : i === 4 ? 'הכדור עכשיו' : undefined })),
      ],
      steps: [{ pulse: 'shot1' }, { pulse: 'net' }],
    };
  },
  hawkeye: () => ({
    title: 'מצלמות שמשחזרות את מסלול הכדור', caption: 'כמה זוויות נפגשות בנקודה אחת',
    objects: [
      { id: 'court', shape: 'box', at: [0, -1, 0], size: [3.6, 0.05, 2], color: '#3a7ca5', mat: 'matte', zb: -2 },
      { id: 'line', shape: 'box', at: [1.2, -0.97, 0], size: [0.03, 0.01, 2], color: '#ffffff' },
      { id: 'ball', shape: 'sphere', at: [1.18, -0.9, 0.2], r: 0.08, color: '#c0eb75', mat: 'soft', label: 'נקודת הפגיעה' },
      { id: 'arc', shape: 'ribbon', path: [[-1.4, 0.4, -0.4], [0, 0.3, -0.1], [1.18, -0.9, 0.2], [1.7, -0.5, 0.35]], colors: ['#ffd43b', '#fab005'], w: 0.02, count: 3, label: 'מסלול משוחזר' },
      ...[[-1.8, 0.9, -1.2], [1.8, 0.9, -1.2], [-1.8, 0.9, 1.2], [1.8, 0.9, 1.2]].flatMap((p, i) => [
        { id: 'cam' + i, shape: 'box', at: p, size: [0.24, 0.14, 0.14], color: '#343a40', mat: 'glossy', label: i ? undefined : 'מצלמות מהירות' },
        { id: 'ray' + i, shape: 'line', from: p, to: [1.18, -0.9, 0.2], color: '#ff922b', dash: true },
      ]),
    ],
    steps: [{ pulse: 'cam0' }, { pulse: 'ball' }],
  }),
  imu: () => ({
    title: 'חיישן תאוצה בתוך הכדור', caption: 'מודד את הזינוק ברגע הבעיטה',
    objects: [
      { id: 'ball', shape: 'sphere', at: [0, 0, 0], r: 0.95, color: '#dee2e6', mat: 'glass', label: 'כדור' },
      { id: 'chip', shape: 'box', at: [0, 0, 0], size: [0.34, 0.08, 0.34], color: '#2b8a3e', mat: 'glossy', label: 'חיישן IMU' },
      { id: 'pins', shape: 'bolts', at: [0, 0.04, 0], radius: 0.13, count: 8, r: 0.02, color: '#fab005' },
      { id: 'ax', shape: 'arrow', from: [0, 0, 0], to: [0.75, 0, 0], color: '#e03131', label: 'שלושה כיווני תאוצה' },
      { id: 'ay', shape: 'arrow', from: [0, 0, 0], to: [0, 0.75, 0], color: '#2f9e44' },
      { id: 'az', shape: 'arrow', from: [0, 0, 0], to: [0, 0, 0.75], color: '#1971c2' },
      { id: 'kick', shape: 'ribbon', path: [[-2, -0.8, 0], [-1.3, -0.45, 0], [-0.9, -0.2, 0]], colors: ['#868e96', '#e8590c'], w: 0.05, count: 3, label: 'מגע הנעל' },
    ],
    steps: [{ pulse: 'chip' }, { pulse: 'kick' }],
  }),
  shoe: () => ({
    title: 'מה יש בתוך סוליית ריצה', caption: 'קצף שקופץ בחזרה ולוח פחמן מקשיח',
    objects: [
      { id: 'sole', shape: 'extrude', at: [0, -0.6, 0], axis: 'z', depth: 0.7, color: '#f1f3f5', mat: 'soft', opacity: 0.55,
        outline: [[-1.4, -0.2], [1.3, -0.2], [1.55, 0.05], [1.4, 0.2], [0.4, 0.28], [-0.8, 0.45], [-1.45, 0.45]], label: 'קצף אלסטי' },
      { id: 'plate', shape: 'extrude', at: [0, -0.6, 0], axis: 'z', depth: 0.6, color: '#212529', mat: 'glossy',
        outline: [[-1.35, 0.25], [-0.6, 0.2], [0.3, 0.06], [1.2, -0.02], [1.45, 0.06], [1.2, 0.02], [0.3, 0.1], [-0.6, 0.24], [-1.35, 0.29]], label: 'לוח פחמן מעוקל' },
      { id: 'heelSpring', shape: 'spring', from: [-1.0, -0.78, 0], to: [-1.0, -0.38, 0], r: 0.16, turns: 4, color: '#1c7ed6', label: 'מחזיר אנרגיה כמו קפיץ' },
      { id: 'foreSpring', shape: 'spring', from: [0.75, -0.78, 0], to: [0.75, -0.5, 0], r: 0.13, turns: 3, color: '#1c7ed6' },
      { id: 'force', shape: 'arrow', from: [-1.0, 1.0, 0], to: [-1.0, 0.25, 0], color: '#c92a2a', label: 'כוח הצעד' },
    ],
    steps: [{ pulse: 'heelSpring' }, { pulse: 'plate' }],
  }),
  gears: () => ({
    title: 'גלגלי שיניים', caption: 'קטן מסתובב מהר, גדול לאט',
    objects: [
      { id: 'g1', shape: 'gear', at: [-0.55, 0, 0], teeth: 20, r: 0.9, thick: 0.25, spin: 0.5, color: '#4dabf7', label: '20 שיניים' },
      { id: 'g2', shape: 'gear', at: [0.85, 0.05, 0], teeth: 10, r: 0.5, thick: 0.25, spin: -1.0, rot: 0.16, color: '#ff922b', label: '10 שיניים' },
      { id: 'ax1', shape: 'shaft', from: [-0.55, 0, -0.5], to: [-0.55, 0, 0.5], r: 0.06, color: '#868e96' },
      { id: 'ax2', shape: 'shaft', from: [0.85, 0.05, -0.5], to: [0.85, 0.05, 0.5], r: 0.05, color: '#868e96' },
      { id: 'cool', shape: 'fins', at: [0.2, -1.1, 0], count: 9, gap: 0.14, size: [0.03, 0.35, 0.6], color: '#adb5bd' },
      { id: 'cup', shape: 'beaker', at: [-1.7, -1.2, 0], r: 0.3, h: 0.7, fill: 0.5, liquid: '#fab005', label: 'שמן' },
    ],
    steps: [{ pulse: 'g2' }, { pulse: 'g1' }],
  }),
};

const PICK = [
  ['ndvi', /אינפרה|כלורופיל|NDVI|ספקטרל|תרמי/],
  ['shoe', /נעל|קצף|פחמן|סוליה/],
  ['imu', /IMU|אינרציאל|אפוד|גירוסקופ|טלמטריה/],
  ['hawkeye', /הוק|טריאנגול|מצלמות|נבדל|שיפוט/],
  ['tennis', /טניס|הגשה|פריימ|תמונות בשנייה|מהירות|הרף עין/],
  ['spray', /רוח|סחיפ|טיפות|רסס|ריסוס/],
  ['rtk', /RTK|GPS|לווי|ניווט/],
  ['drone', /רחפן|חקלא|מטע|שדה/],
];

// A name written on a plain shape becomes a name at the picture's edge with a line to it (the parts
// do this by themselves in frame/parts3d.js), so names never sit on top of each other.
const PARTS = /^(gear|spring|shaft|pipe|struts|fins|bolts|rotor|propeller|spray|mist|ribbon|vessel|beaker)$/;
function pinNames(objects) {
  const out = [];
  for (const o of objects) {
    if (!o.label || PARTS.test(o.shape)) { out.push(o); continue; }
    const { label, ...rest } = o;
    const pin = o.from && o.to ? o.from.map((v, j) => (v + o.to[j]) / 2) : o.at;
    out.push(rest, { id: o.id + '.name', shape: 'label', text: label, pin, color: o.color });
  }
  return out;
}

export function partsAnswer(want, body) {
  const text = String(body);
  const name = RECIPES[want] ? want : (PICK.map(([n, re]) => [n, (text.match(new RegExp(re.source, 'g')) || []).length]).sort((a, b) => b[1] - a[1]).find(([, k]) => k > 0) || ['gears'])[0];
  const r = RECIPES[name]();
  const at = starts(body);
  const steps = r.steps.map((s, i) => at[i + 1] && { from: at[i + 1], visual: { [s.pulse]: { pulse: true } } }).filter(Boolean);
  return JSON.stringify({ level: 3, title: r.title, caption: r.caption, visual: { kind: 'scene3d', objects: pinNames(r.objects) }, steps });
}
