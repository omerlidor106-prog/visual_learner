// Turning a PDF page's text pieces into paragraphs (js/app/pdf-text.js). The pieces here
// are made by hand in the shape pdf.js gives them; pdf.js itself is not loaded.
import test from 'node:test';
import assert from 'node:assert/strict';

const { pageText } = await import('../js/app/pdf-text.js');
const piece = (str, x, y, width, h = 12, hasEOL = false) => ({ str, transform: [h, 0, 0, h, x, y], width, height: h, hasEOL });

test('PDF text: wrapped lines join, short lines and gaps start a paragraph, pieces get spaces', () => {
  const items = [
    piece('כותרת', 400, 760, 80, 20, true),
    piece('שורה ראשונה של פסקה שמגיעה עד', 100, 720, 380),
    piece('Farad', 60, 720, 35, 12, true), // an English word in its own piece, not touching
    piece('הסוף של אותה פסקה.', 300, 706, 180, 12, true),
    piece('פסקה חדשה אחרי רווח.', 280, 670, 200, 12, true),
  ];
  assert.equal(pageText(items),
    'כותרת\n\nשורה ראשונה של פסקה שמגיעה עד Farad הסוף של אותה פסקה.\n\nפסקה חדשה אחרי רווח.');
});

test('PDF text: an empty page gives nothing', () => {
  assert.equal(pageText([]), '');
  assert.equal(pageText([{ str: ' ', transform: [1, 0, 0, 1, 0, 0] }]), '');
});
