// The waiting screen for "prepare all the pictures, then start" (Omer, Dec 12: the reading
// must not start by itself). It covers the reading screen while the AI makes the pictures:
// how many are ready, about how long is left, and a Stop button. When all are ready (or
// after Stop) it shows one big Start button; the reading starts only when he presses it.
// While it waits, "start with what's ready" (Omer, Dec 12) closes the screen and starts the
// reading at once; the pictures go on being made in the background (the picture menu shows
// the progress). prepare.js does the making and calls step() after each picture.

import { el } from '../reader/ui/sheet.js';
import { t } from '../reader/i18n/i18n.js';
import { batchLeft, timeText } from './making.js';

/** @param {{ onStart: () => void, onStop: () => void, onEarly: () => void }} o */
export function initPrepScreen({ onStart, onStop, onEarly }) {
  let box = null;
  let parts = null;

  /** mode 'smart': the screen closes by itself once enough is ready (main.js decides). */
  function open(mode) {
    close();
    const smart = mode === 'smart';
    parts = {
      title: el('h2', { text: t(smart ? 'smartTitle' : 'prepScreenTitle') }),
      count: el('p', { class: 'prep-count', text: '' }),
      bar: el('div', { class: 'prep-bar' }, el('i')),
      left: el('p', { class: 'prep-left', text: '' }),
      note: el('p', { class: 'note', text: t(smart ? 'smartNote' : 'prepScreenNote') }),
      go: el('button', { class: 'btn primary prep-go', text: t('prepScreenStart'), onclick: start }),
      early: el('button', { class: 'btn primary prep-early', text: t('prepScreenEarly'), onclick: () => { close(); onEarly(); } }),
      stop: el('button', { class: 'btn prep-stop', text: t('prepScreenStop'), onclick: () => { onStop(); done({ stopped: true }); } }),
    };
    parts.go.hidden = true;
    parts.card = el('div', { class: 'prep-card' }, parts.title, parts.count, parts.bar, parts.left, parts.note, parts.go, parts.early, parts.stop);
    box = el('div', { class: 'prep-screen', role: 'dialog', 'aria-modal': 'true' }, parts.card);
    document.body.appendChild(box);
  }

  /** After each picture: { total, done, level, atOnce, gap }. */
  function step({ total, done: n, level, atOnce, gap }) {
    if (!parts) return;
    parts.count.textContent = t('prepScreenCount', n, total);
    parts.bar.firstChild.style.width = (total ? Math.round((n / total) * 100) : 100) + '%';
    parts.left.textContent = n < total ? timeText(batchLeft(total - n, level, atOnce, 0, gap)) : '';
  }

  /** The making ended: all ready, or stopped, or some failed. */
  function done({ stopped = false, failed = 0 } = {}) {
    if (!parts) return;
    parts.card.classList.add('done'); // the spinning ring stops (css/layout.css)
    parts.title.textContent = stopped ? t('prepScreenStopped') : t('prepScreenDone');
    parts.left.textContent = failed ? t('prepScreenFailed', failed) : '';
    parts.note.hidden = true;
    parts.stop.hidden = true;
    parts.early.hidden = true;
    parts.go.hidden = false;
    parts.bar.firstChild.style.width = stopped ? parts.bar.firstChild.style.width : '100%';
    parts.go.focus();
  }

  function start() { close(); onStart(); }

  function close() {
    if (box) box.remove();
    box = null;
    parts = null;
  }

  return { open, step, done, close, get isOpen() { return !!box; } };
}
