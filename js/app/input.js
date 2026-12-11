// Getting text in: paste into the box (keeps formatting and formulas when the chat app
// copies them), or try the ready-made example lesson. Hands back { html, text }.

import { lessonText } from '../ai/providers/prepared.js';

export function initInput({ zone, useBtn, sampleBtn, onContent }) {

  zone.addEventListener('paste', (e) => {
    const d = e.clipboardData;
    if (!d) return;
    const html = d.getData('text/html') || '';
    const text = d.getData('text/plain') || '';
    if (!html && !text) return;
    e.preventDefault();
    onContent({ html, text });
  });
  // Typed or dropped text (no paste event): use what is in the box.
  useBtn.addEventListener('click', () => {
    const text = zone.innerText.trim();
    if (text) onContent({ html: '', text });
    else zone.focus();
  });
  sampleBtn.addEventListener('click', async () => {
    const text = await lessonText('capacitors-1');
    if (text) onContent({ html: '', text });
  });
}
