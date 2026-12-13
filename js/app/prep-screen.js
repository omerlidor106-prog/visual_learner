// The waiting screen for "prepare all the pictures, then start" (Omer, Dec 12: the reading
// must not start by itself). It covers the reading screen while the AI makes the pictures:
// how many are ready, about how long is left, and a Stop button. When all are ready (or
// after Stop) it shows one big Start button; the reading starts only when he presses it.
// While it waits, "start with what's ready" (Omer, Dec 12) closes the screen and starts the
// reading at once; the pictures go on being made in the background (the picture menu shows
// the progress). prepare.js does the making and calls step() after each picture.
// Dec 13 (Omer: "a Back button is missing, among others on the build screen"; the build got
// stuck with nothing said): "Back" leaves the screen for the start screen with the same text;
// when the build stops moving it says so and offers "try again"; when some pictures failed,
// the end screen offers to try those again.

import { el } from '../reader/ui/sheet.js';
import { t } from '../reader/i18n/i18n.js';
import { batchLeft, timeText } from './making.js';

/** @param {{ onStart: () => void, onStop: () => void, onEarly: () => void, onBack: () => void, onRetry: () => void }} o */
export function initPrepScreen({ onStart, onStop, onEarly, onBack, onRetry }) {
  let box = null;
  let parts = null;
  let mode = '';

  /** mode 'smart': the screen closes by itself once enough is ready (main.js decides). */
  function open(m) {
    close();
    mode = m || '';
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
      stuck: el('p', { class: 'prep-stuck', text: t('stuckNote') }),
      retry: el('button', { class: 'btn primary prep-retry', text: t('stuckRetry'), onclick: () => onRetry() }),
      back: el('button', { class: 'btn prep-back', text: t('prepBack'), onclick: () => onBack() }),
    };
    parts.go.hidden = true;
    parts.stuck.hidden = true;
    parts.retry.hidden = true;
    parts.card = el('div', { class: 'prep-card' }, parts.title, parts.count, parts.bar, parts.left, parts.stuck, parts.note,
      parts.retry, parts.go, parts.early, parts.stop, parts.back);
    box = el('div', { class: 'prep-screen', role: 'dialog', 'aria-modal': 'true' }, parts.card);
    document.body.appendChild(box);
  }

  /** After each picture: { total, done, level, atOnce, gap, stuck }. */
  function step({ total, done: n, level, atOnce, gap, stuck = false }) {
    if (!parts) return;
    parts.card.classList.toggle('stuck', stuck);
    parts.stuck.hidden = !stuck;
    parts.retry.hidden = !stuck;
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
    parts.card.classList.remove('stuck');
    parts.stuck.hidden = true;
    parts.retry.textContent = t('prepRetryFailed');
    parts.retry.hidden = !failed || stopped;
    parts.retry.classList.remove('primary');
    parts.bar.firstChild.style.width = stopped ? parts.bar.firstChild.style.width : '100%';
    parts.go.focus();
  }

  function start() { close(); onStart(); }

  function close() {
    if (box) box.remove();
    box = null;
    parts = null;
  }

  return { open, step, done, close, get isOpen() { return !!box; }, get mode() { return mode; },
    get ended() { return !!parts && parts.card.classList.contains('done'); } };
}
