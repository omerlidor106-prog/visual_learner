// Every piece of interface text, in one place (Hebrew for now). Other files ask for a
// text by its name with t('name') and never write interface words themselves.

const HE = {
  appName: 'לומד ויזואלי',
  newText: 'טקסט חדש',
  startTitle: 'הדבק חומר לימוד, ואני אקריא ואמחיש אותו',
  startLead: 'הטקסט מוקרא ומסומן בצד אחד של המסך, ובצד השני מופיעה המחשה שמתחלפת לפי הקטע שנקרא. נגיעה בכל מילה מתחילה ממנה.',
  pasteHere: 'הדבק כאן טקסט (לחיצה ארוכה ← הדבק)',
  useText: 'התחל עם הטקסט הזה',
  trySample: 'נסה את הדוגמה: הרצאה על קבלים',
  noSpeech: 'הדפדפן הזה לא תומך בהקראה. אפשר עדיין לקרוא ולגעת במילים. נסה Chrome או Edge.',
  play: 'הקראה', pause: 'עצירה', prev: 'משפט קודם', next: 'משפט הבא',
  slower: 'לאט יותר', faster: 'מהר יותר', speed: 'מהירות',
  divider: 'גבול בין הטקסט להמחשה (אפשר לגרור)',
  visualFrame: 'המחשה',
  rotateHint: 'גרירה מסובבת את התמונה',
  visualFailed: 'ההמחשה הזו לא הצליחה להיווצר. ההקראה ממשיכה כרגיל.',
  sourcePrepared: 'המחשות שהוכנו לשיעור הזה',
  sourceBasic: 'המחשות פשוטות (בלי בינה מלאכותית)',
  noHebrew: 'לא נמצא קול עברי במכשיר. אפשר להוסיף אותו בהגדרות ההקראה של המכשיר.',
  emptyText: 'לא מצאתי טקסט להקריא.',
  loading: 'מכין המחשות…',
};

export function t(key) {
  return HE[key] ?? key;
}

/** Fill every element marked data-t-text / data-t-label / data-t-ph in the page. */
export function applyStrings(root = document) {
  for (const el of root.querySelectorAll('[data-t-text]')) el.textContent = t(el.dataset.tText);
  for (const el of root.querySelectorAll('[data-t-label]')) { el.setAttribute('aria-label', t(el.dataset.tLabel)); el.title = t(el.dataset.tLabel); }
  for (const el of root.querySelectorAll('[data-t-ph]')) el.dataset.ph = t(el.dataset.tPh);
}
