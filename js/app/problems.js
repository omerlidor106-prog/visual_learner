// The red warning sign in the top bar: shown only while something isn't working (no
// read-aloud voice, pictures that can't be drawn, the AI refusing or failing). A tap opens
// a list that says, in plain words, what is wrong and what can be done. Other parts report
// with set(code, text) and take it back with clear(code); nothing here decides on its own.
// An item may carry one button that helps fix it (e.g. "how to connect a key").

import { el, openSheet } from '../reader/ui/sheet.js';
import { t } from '../reader/i18n/i18n.js';

/**
 * @param {{ button: HTMLButtonElement }} o
 * @returns {{ set(code: string, key: string, detail?: string, fix?: { key: string, run: () => void }): void, clear(code: string): void, list(): object[] }}
 */
export function initProblems({ button }) {
  const items = new Map(); // code → { key (its text in strings.js), detail, fix }
  let open = null; // redraws the list while it is showing
  let footer = null; // always at the bottom of the list ("save a report to send")

  function draw() {
    button.hidden = items.size === 0;
    button.dataset.count = String(items.size);
    if (open) open();
  }

  function body() {
    const box = el('div', { class: 'problems-sheet' });
    const fill = () => {
      box.textContent = '';
      if (!items.size) box.append(el('p', { text: t('problemsNone') }));
      for (const { key, detail, fix } of items.values()) {
        const li = el('div', { class: 'problem' }, el('p', { class: 'p-text', text: t(key) }));
        if (detail) li.append(el('p', { class: 'p-detail', text: detail }));
        if (fix) li.append(el('button', { class: 'btn primary p-fix', type: 'button', text: t(fix.key), onclick: () => { open = null; fix.run(); } }));
        box.append(li);
      }
      if (footer) box.append(footer());
    };
    fill();
    open = fill;
    return box;
  }

  button.addEventListener('click', () => openSheet(t('problemsTitle'), body(), () => { open = null; }));

  return {
    set(code, key, detail, fix) {
      const old = items.get(code);
      if (old && old.key === key && old.detail === (detail || '') && !!old.fix === !!fix) return;
      items.set(code, { key, detail: detail || '', fix: fix || null });
      draw();
    },
    clear(code) { if (items.delete(code)) draw(); },
    relabel: () => { if (open) open(); },
    /** Something shown at the bottom of the list every time (the report button). */
    setFooter(make) { footer = make; },
    list: () => [...items.entries()].map(([code, v]) => ({ code, ...v })),
  };
}
