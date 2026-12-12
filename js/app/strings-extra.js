// Texts added on Dec 12 (round 11), Hebrew and English: "save a report to send" (report.js),
// the simple picture shown when an AI picture can't be drawn (pictures.js), and the start
// option "start as soon as enough pictures are ready" (start-screen.js, main.js). Kept apart from
// strings.js, which is already long; added to the reader's texts the same way.

import { STRINGS } from '../reader/i18n/strings.js';

const HE = {
  aiErrBusy: 'השרתים של Gemini עמוסים כרגע, גם אחרי כמה ניסיונות ובשני המודלים. נשארת ההמחשה הפשוטה. אפשר לנסות שוב בעוד דקה בכפתור השדרוג.',
  startSmart: 'להתחיל ברגע שיש מספיק המחשות',
  smartTitle: 'מכין את ההמחשות הראשונות',
  smartNote: 'כשהבנייה תקדים את ההקראה, המסך ייסגר ותוכלו ללחוץ ▶. ההמחשות ימשיכו להיבנות ברקע.',
  smartReady: 'מספיק המחשות מוכנות. לחצו ▶ כדי להתחיל, השאר ימשיכו להיבנות ברקע.',
  picFellBack: 'התמונה של ה-AI לחלק הזה לא הצליחה להצטייר, אז מוצגת תמונה פשוטה. אפשר לנסות שוב בכפתור השדרוג.',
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
  aiErrBusy: 'Gemini\'s servers are overloaded right now, even after a few tries and with both models. The simple picture stays. The upgrade button can try again in a minute.',
  startSmart: 'Start as soon as enough pictures are ready',
  smartTitle: 'Preparing the first pictures',
  smartNote: 'When the making is ahead of the reading, this screen closes and you can press ▶. The rest are made in the background.',
  smartReady: 'Enough pictures are ready. Press ▶ to start; the rest are made in the background.',
  picFellBack: 'The AI picture for this part could not be drawn, so a simple picture is shown. The upgrade button can try again.',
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
