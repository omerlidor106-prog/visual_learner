// Texts of "save a report to send" (js/app/report.js), Hebrew and English. Kept apart from
// strings.js, which is already long; added to the reader's texts the same way.

import { STRINGS } from '../reader/i18n/strings.js';

const HE = {
  repButton: 'שמור דוח לשליחה',
  repTitle: 'דוח על מה שקורה בתמונות',
  repWhat: 'הדוח הוא קובץ אחד שמראה בדיוק מה קרה בכל חלק של הטקסט הפתוח: המילים, מה נשלח ל-Gemini, התשובה שחזרה כמו שהיא, ומה צויר בפועל על המסך. שמרו אותו וצרפו אותו בצ׳אט.',
  repCount: (n) => `נשמרו ${n} בקשות ל-Gemini לדוח. תמונות שהוכנו לפני הגרסה הזו נשמרו בלי התשובה המקורית: כדי לראות אותן בדוח, מחקו את התמונות השמורות בהגדרות ופתחו שוב את הטקסט.`,
  repNoKey: 'המפתח שלכם לא נכנס לדוח.',
  repSave: 'שמור קובץ',
  repCopy: 'העתק',
  repSaved: (name) => `נשמר בשם ${name} (בתיקיית ההורדות).`,
  repCopied: 'הדוח הועתק. אפשר להדביק אותו בצ׳אט.',
  repFailed: 'לא הצלחתי לשמור קובץ. נסו "העתק".',
  repCopyFailed: 'הדפדפן לא נתן להעתיק. נסו "שמור קובץ".',
};

const EN = {
  repButton: 'Save a report to send',
  repTitle: 'Report on the pictures',
  repWhat: 'One file showing exactly what happened in each part of the open text: its words, what was sent to Gemini, the answer as it came back, and what was really drawn on screen. Save it and attach it in the chat.',
  repCount: (n) => `${n} Gemini requests are kept for the report. Pictures made before this version were saved without the original answer: to see them in the report, forget saved pictures in Settings and open the text again.`,
  repNoKey: 'Your key is not in the report.',
  repSave: 'Save file',
  repCopy: 'Copy',
  repSaved: (name) => `Saved as ${name} (in Downloads).`,
  repCopied: 'Report copied. You can paste it in the chat.',
  repFailed: 'Couldn\'t save a file. Try "Copy".',
  repCopyFailed: 'The browser didn\'t allow copying. Try "Save file".',
};

Object.assign(STRINGS.he, HE);
Object.assign(STRINGS.en, EN);
