// Marks under the reading's progress bar: one short line per section of the text, filled
// in when that section already has a picture from the AI, moving while one is being made,
// and faint while it still has only the simple picture. So before reading on, the person
// sees which parts are ready. Shown only when an AI is in use (or some parts already have
// an AI picture); hidden for hand-made lessons.

import { t } from '../reader/i18n/i18n.js';
import { blockStart } from '../visual/sync.js';

/**
 * @param {{ host: HTMLElement, fracOf: (ti: number) => number }} o
 *   host: the .prog box around the progress bar; fracOf: where a word sits, from 0 to 1
 */
export function initSectionMarks({ host, fracOf }) {
  const strip = document.createElement('div');
  strip.className = 'sec-marks';
  strip.setAttribute('role', 'img');
  strip.hidden = true;
  host.prepend(strip);
  let key = '';

  /**
   * @param {{ sections, tokens, has, busy, prepared, active: boolean }} p
   *   active: an AI is connected and the highest level is above "simple"
   */
  function draw(p) {
    const n = p.sections.length;
    const ready = p.sections.filter((s) => p.has(s.k)).length;
    const show = n > 1 && !p.prepared && p.tokens.length > 0 && (p.active || ready > 0);
    const states = p.sections.map((s) => (p.has(s.k) ? 'ai' : p.busy(s.k) ? 'busy' : 'none'));
    const k = show ? states.join(',') + '|' + p.tokens.length + '|' + t('marksLabel', ready, n) : '';
    if (k === key) return;
    key = k;
    strip.textContent = '';
    strip.hidden = !show;
    if (!show) return;
    // where each section starts: its first word
    const starts = p.sections.map((s) => {
      const ti = blockStart(p.tokens, s.at, s.word);
      return ti < 0 ? 1 : fracOf(ti);
    });
    p.sections.forEach((s, i) => {
      const from = i ? starts[i] : 0;
      const to = i + 1 < n ? starts[i + 1] : 1;
      if (to <= from) return;
      const m = document.createElement('span');
      m.className = 'sec-mark ' + states[i];
      m.style.setProperty('--a', from.toFixed(4));
      m.style.setProperty('--b', to.toFixed(4));
      strip.append(m);
    });
    strip.setAttribute('aria-label', t('marksLabel', ready, n));
    strip.title = t('marksLabel', ready, n);
  }

  function clear() {
    key = '';
    strip.textContent = '';
    strip.hidden = true;
  }

  return { draw, clear };
}
