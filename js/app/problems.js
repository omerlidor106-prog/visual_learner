// The red warning sign in the top bar: shown only while something isn't working (no
// read-aloud voice, pictures that can't be drawn, the AI refusing or failing). A tap opens
// a list that says, in plain words, what is wrong and what can be done. Other parts report
// with set(code, text) and take it back with clear(code); nothing here decides on its own.
// Under the list: a button to the "check pictures" window (js/app/diag-sheet.js).

import { el, openSheet } from '../reader/ui/sheet.js';
import { t } from '../reader/i18n/i18n.js';

/**
 * @param {{ button: HTMLButtonElement, onCheck?: () => void }} o
 * @returns {{ set(code: string, key: string, detail?: string): void, clear(code: string): void, list(): object[] }}
 */
export function initProblems({ button, onCheck }) {
  const items = new Map(); // code → { key (its text in strings.js), detail }
  let open = null; // redraws the list while it is showing

  function draw() {
    button.hidden = items.size === 0;
    button.dataset.count = String(items.size);
    if (open) open();
  }

  function body() {
    const box = el('div', { class: 'problems-sheet' });
    const fill = () => {
      box.textContent = '';
      if (!items.size) { box.append(el('p', { text: t('problemsNone') })); return; }
      for (const { key, detail } of items.values()) {
        const li = el('div', { class: 'problem' }, el('p', { class: 'p-text', text: t(key) }));
        if (detail) li.append(el('p', { class: 'p-detail', text: detail }));
        box.append(li);
      }
    };
    fill();
    open = fill;
    if (!onCheck) return box;
    return el('div', {}, box, el('button', { class: 'btn', text: t('diagOpen'), onclick: onCheck }));
  }

  button.addEventListener('click', () => openSheet(t('problemsTitle'), body(), () => { open = null; }));

  return {
    set(code, key, detail) {
      const old = items.get(code);
      if (old && old.key === key && old.detail === (detail || '')) return;
      items.set(code, { key, detail: detail || '' });
      draw();
    },
    clear(code) { if (items.delete(code)) draw(); },
    relabel: () => { if (open) open(); },
    list: () => [...items.entries()].map(([code, v]) => ({ code, ...v })),
  };
}
