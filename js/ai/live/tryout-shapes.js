// Ready-made "idea" pictures for the try-out stand-in (tryout.js), one per general type
// (process, timeline, compare, cycle, tree, cause, plot, labelled), on subjects far from physics
// (history, biology, civics), so the whole path can be checked without a key: open the site with
// ?tryout=1&tryshape=<type> (every part gets that type) or &tryshape=mix (each part the next type).
// Written partly the way an AI slips (other field names, a nested tree, {"highlight": id}), so the
// tidying in js/visual/tidy-concept.js is tested on the live site too. Steps light the nodes in turn.

export const SHAPES = {
  process: () => ({ title: 'איך חוק עובר בכנסת', visual: { kind: 'flowchart', steps: [
    { id: 'n1', label: 'הצעת חוק', description: 'חבר כנסת או הממשלה מגישים', emoji: '📝', tone: 'info' },
    { id: 'n2', label: 'קריאה ראשונה', description: 'דיון והצבעה במליאה', emoji: '🏛️' },
    { id: 'n3', label: 'ועדה', description: 'דיון מפורט ותיקונים', emoji: '👥' },
    { id: 'n4', label: 'קריאה שנייה ושלישית', description: 'הצבעה סופית', emoji: '🗳️' },
    { id: 'n5', label: 'פרסום ברשומות', description: 'החוק נכנס לתוקף', emoji: '📜', tone: 'good' }], active: 'n1' } }),
  timeline: () => ({ title: 'מלחמת העולם הראשונה', visual: { kind: 'timeline', events: [
    { id: 'e1', title: 'רצח פרנץ פרדיננד', year: '1914', emoji: '🔫', tone: 'bad', note: 'הניצוץ שהצית את המלחמה' },
    { id: 'e2', title: 'קרב המארן', year: '1914', emoji: '⚔️', note: 'החזית במערב נעצרת' },
    { id: 'e3', title: 'ארה״ב נכנסת', year: '1917', emoji: '🇺🇸', note: 'כוחות טריים לבעלות הברית' },
    { id: 'e4', title: 'שביתת הנשק', year: '1918', emoji: '🕊️', tone: 'good', note: '11 בנובמבר' }], active: 'e1' } }),
  compare: () => ({ title: 'מיטוזה מול מיאוזה', visual: { kind: 'comparison',
    sides: [{ id: 'm', name: 'מיטוזה', icon: '🧫', tone: 'info' }, { id: 'me', name: 'מיאוזה', icon: '🧬', tone: 'purple' }],
    rows: [{ id: 'r1', label: 'מספר חלוקות', values: ['אחת', 'שתיים'] },
      { id: 'r2', label: 'תאים בסוף', values: ['2', '4'] },
      { id: 'r3', label: 'כרומוזומים', values: ['כמו בתא האם', 'חצי'] },
      { id: 'r4', label: 'מטרה', values: ['גדילה ותיקון', 'תאי מין'] }], active: 'r1' } }),
  cycle: () => ({ title: 'מחזור המים', visual: { kind: 'cycle', center: 'מים 💧', nodes: [
    { id: 'c1', text: 'אידוי', note: 'השמש מחממת את הים', icon: '☀️', tone: 'warn' },
    { id: 'c2', text: 'עיבוי', note: 'אדים הופכים לעננים', icon: '☁️', tone: 'info' },
    { id: 'c3', text: 'משקעים', note: 'גשם ושלג', icon: '🌧️', tone: 'blue' },
    { id: 'c4', text: 'זרימה', note: 'נהרות חוזרים לים', icon: '🌊', tone: 'teal' }], active: 'c1' } }),
  tree: () => ({ title: 'מיון היצורים החיים', visual: { kind: 'hierarchy', root: { id: 't0', label: 'יצורים חיים', emoji: '🌍',
    children: [
      { id: 't1', label: 'צמחים', emoji: '🌿', tone: 'good', children: [{ id: 't11', label: 'פרחים', emoji: '🌸' }, { id: 't12', label: 'שרכים', emoji: '🌱' }] },
      { id: 't2', label: 'בעלי חיים', emoji: '🐾', tone: 'warn', children: [{ id: 't21', label: 'יונקים', emoji: '🐘' }, { id: 't22', label: 'עופות', emoji: '🐦' }] },
      { id: 't3', label: 'פטריות', emoji: '🍄', tone: 'purple' }] }, active: 't0' } }),
  cause: () => ({ title: 'סיבות המהפכה הצרפתית', visual: { kind: 'cause_effect', nodes: [
    { id: 'a', text: 'משבר כלכלי', note: 'חובות המדינה', icon: '💰', tone: 'bad' },
    { id: 'b', text: 'רעיונות הנאורות', note: 'חירות ושוויון', icon: '💡', tone: 'info' },
    { id: 'c', text: 'רעב', note: 'מחירי הלחם עלו', icon: '🍞', tone: 'bad' },
    { id: 'd', text: 'כינוס המעמדות', note: '1789', icon: '🏛️' },
    { id: 'e', text: 'המהפכה', note: 'נפילת הבסטיליה', icon: '🔥', tone: 'warn' }],
    links: [{ from: 'a', to: 'd', label: 'מוביל ל' }, { from: 'b', to: 'e' }, { from: 'c', to: 'e' }, { from: 'd', to: 'e' }], active: 'a' } }),
  plot: () => ({ title: 'גדילת אוכלוסייה', visual: { kind: 'plot', tex: 'N(t) = \\frac{K}{1+e^{-r(t-t_0)}}',
    xAxis: { label: 'זמן (שנים)', min: 0, max: 10 }, yAxis: { label: 'גודל האוכלוסייה', min: 0, max: 1000 },
    curves: [{ id: 'g', f: '1000/(1+exp(-1.2*(x-5)))', label: 'גדילה לוגיסטית', tone: 'good' },
      { id: 'k', f: '1000', label: 'כושר נשיאה K', tone: 'warn', dash: true }],
    points: [{ id: 'p', x: 5, label: 'גדילה מהירה ביותר', guides: true }], active: 'g' } }),
  labelled: () => ({ title: 'תא בעל חיים', visual: { kind: 'anatomy', view: [300, 240], parts: [
    { id: 'm', shape: 'ellipse', x: 150, y: 120, rx: 130, ry: 100, tone: 'info', label: 'קרום התא', function: 'שומר על התא' },
    { id: 'c', shape: 'ellipse', x: 150, y: 120, rx: 118, ry: 88, tone: 'teal', text: 'ציטופלזמה', note: 'נוזל התא' },
    { id: 'n', shape: 'circle', x: 150, y: 115, r: 36, tone: 'purple', text: 'גרעין', note: 'מכיל את ה־DNA' },
    { id: 'mi', shape: 'ellipse', x: 80, y: 160, rx: 22, ry: 11, tone: 'warn', text: 'מיטוכונדריה', note: 'מפיקה אנרגיה' },
    { id: 'r', shape: 'circle', x: 225, y: 95, r: 7, tone: 'good', text: 'ריבוזום', note: 'בונה חלבונים' }], active: 'm' } }),
};

export const SHAPE_KINDS = Object.keys(SHAPES);

// the ids a step lights, in order
const ORDER = {
  process: ['n2', 'n3', 'n4', 'n5'], timeline: ['e2', 'e3', 'e4'], compare: ['r2', 'r3', 'r4'], cycle: ['c2', 'c3', 'c4'],
  tree: ['t1', 't2', 't3'], cause: ['b', 'c', 'd', 'e'], plot: ['p', 'k'], labelled: ['c', 'n', 'mi', 'r'],
};

let turn = 0;
/** The answer text for one part: the type asked (or the next one for "mix"), with steps on the part's words. */
export function shapeAnswer(kind, text) {
  const k = SHAPES[kind] ? kind : SHAPE_KINDS[turn++ % SHAPE_KINDS.length];
  const { title, visual } = SHAPES[k]();
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const steps = [];
  ORDER[k].forEach((id, i) => {
    const at = 5 + i * 8;
    if (words.length < at + 4) return;
    // half the steps the way an AI slips ("highlight"), half as asked
    steps.push({ from: words.slice(at, at + 4).join(' '), caption: '', visual: i % 2 ? { highlight: id } : { active: id } });
  });
  return JSON.stringify({ level: 2, title, caption: 'תמונת ניסיון: ' + title, visual, steps });
}
