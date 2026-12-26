// Does this text tell a story? Decided on the device, with no AI, from the words stories use (she
// said, suddenly, the next day ...) and the absence of what study texts have (formulas, tables,
// lists). It only opens the door: sections.js then also cuts long paragraphs, and story.js asks
// Gemini for the story card, where Gemini has the last word ("story": false).

const WORDS = new Set(('אמר אמרה אמרו ויאמר ותאמר שאל שאלה שאלו ענה ענתה ענו השיב השיבה צעק צעקה צעקו לחש לחשה קרא קראה מלמל מלמלה ' +
  'הלך הלכה הלכו וילך ותלך רץ רצה רצו ישב ישבה ישבו עמד עמדה הביט הביטה הביטו הסתכל הסתכלה חייך חייכה צחק צחקה בכה בכתה נאנח נאנחה ' +
  'פתאום לפתע למחרת ואז יצא יצאה יצאו חזר חזרה חזרו נכנס נכנסה נכנסו ברח ברחה ברחו קם קמה ניגש ניגשה פתח פתחה סגר סגרה אחז אחזה הניח הניחה ' +
  'חשב חשבה הרגיש הרגישה ידע ידעה רצתה פחד פחדה כעס כעסה שמע שמעה ראה ראתה וירא ויהי נזכר נזכרה התעורר התעוררה נרדם נרדמה ' +
  'הייתי אמרתי חשבתי הלכתי ראיתי הרגשתי ישבתי שמעתי חזרתי ידעתי רציתי פתחתי ' +
  'said asked replied whispered shouted walked ran sat stood looked smiled laughed cried suddenly thought felt went came woke opened').split(' '));

const textOf = (b) => (b.inlines || []).map((x) => (x.t === 'text' ? x.text : ' ')).join('');

/** @param {{ blocks: object[] }} doc */
export function looksLikeStory(doc) {
  const blocks = (doc && doc.blocks) || [];
  if (blocks.some((b) => b.type === 'math' || b.type === 'code' || b.type === 'table' || (b.inlines || []).some((x) => x.t === 'math'))) return false;
  if (blocks.filter((b) => b.type === 'li').length > blocks.length / 4) return false;
  const text = blocks.map(textOf).join(' ').replace(/[\u0591-\u05C7]/g, '').toLowerCase();
  if (/היה היה|היו היו|היה הייתה|once upon a time/.test(text)) return true;
  const words = text.split(/[^a-zא-ת]+/).filter(Boolean);
  // "ובכה", "והביטה": the "and" in front of a verb
  const hits = words.filter((w) => WORDS.has(w) || (w[0] === 'ו' && WORDS.has(w.slice(1)))).length;
  return hits >= 3 && hits / words.length >= 0.025;
}
