// Ready-made "idea" pictures for the try-out stand-in (tryout.js), one per general type
// (process, timeline, compare, cycle, tree, cause, plot, labelled, and `art`: a labelled figure drawn
// as one illustration from the library), on subjects far from physics
// (history, biology, civics), so the whole path can be checked without a key: open the site with
// ?tryout=1&tryshape=<type> (every part gets that type) or &tryshape=mix (each part the next type).
// Written partly the way an AI slips (other field names, a nested tree, {"highlight": id}), so the
// tidying in js/visual/tidy-concept.js is tested on the live site too. Icons are mostly illustration
// names from the library (some written as emoji/illustration, two left as real emoji to test the fallback). Steps light the nodes in turn.

export const SHAPES = {
  process: () => ({ title: 'איך חוק עובר בכנסת', visual: { kind: 'flowchart', steps: [
    { id: 'n1', label: 'הצעת חוק', description: 'חבר כנסת או הממשלה מגישים', icon: 'memo', tone: 'info' },
    { id: 'n2', label: 'קריאה ראשונה', description: 'דיון והצבעה במליאה', icon: 'classical-building' },
    { id: 'n3', label: 'ועדה', description: 'דיון מפורט ותיקונים', emoji: 'busts-in-silhouette' },
    { id: 'n4', label: 'קריאה שנייה ושלישית', description: 'הצבעה סופית', illustration: 'ballot-box-with-ballot' },
    { id: 'n5', label: 'פרסום ברשומות', description: 'החוק נכנס לתוקף', icon: 'scroll', tone: 'good' }], active: 'n1' } }),
  timeline: () => ({ title: 'מלחמת העולם הראשונה', visual: { kind: 'timeline', events: [
    { id: 'e1', title: 'רצח פרנץ פרדיננד', year: '1914', icon: 'dagger', tone: 'bad', note: 'הניצוץ שהצית את המלחמה' },
    { id: 'e2', title: 'קרב המארן', year: '1914', icon: 'crossed-swords', note: 'החזית במערב נעצרת' },
    { id: 'e3', title: 'ארה״ב נכנסת', year: '1917', emoji: '🇺🇸', note: 'כוחות טריים לבעלות הברית' },
    { id: 'e4', title: 'שביתת הנשק', year: '1918', icon: 'white-flag', tone: 'good', note: '11 בנובמבר' }], active: 'e1' } }),
  compare: () => ({ title: 'מיטוזה מול מיאוזה', visual: { kind: 'comparison',
    sides: [{ id: 'm', name: 'מיטוזה', icon: 'microbe', tone: 'info' }, { id: 'me', name: 'מיאוזה', icon: 'dna', tone: 'purple' }],
    rows: [{ id: 'r1', label: 'מספר חלוקות', values: ['אחת', 'שתיים'] },
      { id: 'r2', label: 'תאים בסוף', values: ['2', '4'] },
      { id: 'r3', label: 'כרומוזומים', values: ['כמו בתא האם', 'חצי'] },
      { id: 'r4', label: 'מטרה', values: ['גדילה ותיקון', 'תאי מין'] }], active: 'r1' } }),
  cycle: () => ({ title: 'מחזור המים', visual: { kind: 'cycle', center: 'מים', nodes: [
    { id: 'c1', text: 'אידוי', note: 'השמש מחממת את הים', icon: 'sun', tone: 'warn' },
    { id: 'c2', text: 'עיבוי', note: 'אדים הופכים לעננים', icon: 'cloud', tone: 'info' },
    { id: 'c3', text: 'משקעים', note: 'גשם ושלג', icon: 'cloud-with-rain', tone: 'blue' },
    { id: 'c4', text: 'זרימה', note: 'נהרות חוזרים לים', icon: 'water-wave', tone: 'teal' }], active: 'c1' } }),
  tree: () => ({ title: 'מיון היצורים החיים', visual: { kind: 'hierarchy', root: { id: 't0', label: 'יצורים חיים', icon: 'globe-showing-europe-africa',
    children: [
      { id: 't1', label: 'צמחים', icon: 'herb', tone: 'good', children: [{ id: 't11', label: 'פרחים', icon: 'blossom' }, { id: 't12', label: 'שרכים', icon: 'seedling' }] },
      { id: 't2', label: 'בעלי חיים', icon: 'paw-prints', tone: 'warn', children: [{ id: 't21', label: 'יונקים', icon: 'monkey' }, { id: 't22', label: 'עופות', icon: 'bird' }] },
      { id: 't3', label: 'פטריות', icon: 'mushroom', tone: 'purple' }] }, active: 't0' } }),
  cause: () => ({ title: 'סיבות המהפכה הצרפתית', visual: { kind: 'cause_effect', nodes: [
    { id: 'a', text: 'משבר כלכלי', note: 'חובות המדינה', icon: 'money-bag', tone: 'bad' },
    { id: 'b', text: 'רעיונות הנאורות', note: 'חירות ושוויון', icon: 'light-bulb', tone: 'info' },
    { id: 'c', text: 'רעב', note: 'מחירי הלחם עלו', icon: 'bread', tone: 'bad' },
    { id: 'd', text: 'כינוס המעמדות', note: '1789', icon: 'crown' },
    { id: 'e', text: 'המהפכה', note: 'נפילת הבסטיליה', icon: 'fire', tone: 'warn' }],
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
  art: () => ({ title: 'מבנה הר געש', visual: { kind: 'labelled', illustration: 'volcano', parts: [
    { id: 'v1', x: 50, y: 14, label: 'לוע', note: 'פתח בראש ההר', tone: 'bad' },
    { id: 'v2', x: 30, y: 55, label: 'מדרון', note: 'שכבות לבה שהתקררו' },
    { id: 'v3', x: 50, y: 88, label: 'בסיס', note: 'רחב ויציב' },
    { id: 'v4', shape: 'icon', icon: 'cloud', x: 82, y: 12, size: 16, label: 'ענן אפר', tone: 'warn' }], active: 'v1' } }),
};

export const SHAPE_KINDS = Object.keys(SHAPES);

// the ids a step lights, in order
const ORDER = {
  process: ['n2', 'n3', 'n4', 'n5'], timeline: ['e2', 'e3', 'e4'], compare: ['r2', 'r3', 'r4'], cycle: ['c2', 'c3', 'c4'],
  tree: ['t1', 't2', 't3'], cause: ['b', 'c', 'd', 'e'], plot: ['p', 'k'], labelled: ['c', 'n', 'mi', 'r'], art: ['v2', 'v3', 'v4'],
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
