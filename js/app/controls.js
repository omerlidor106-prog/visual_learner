// The playback bar: previous sentence, play/pause, next sentence, and speed (− / +).
// Speed changes take effect right away, from the word being read. Keyboard: space to
// play or pause, arrows up/down for speed.

import { settings } from './settings.js';
import { t } from './strings.js';

const $ = (id) => document.getElementById(id);
const MIN_RATE = 0.5;
const MAX_RATE = 3;
const fmtRate = (r) => r.toFixed(Math.round(r * 100) % 10 ? 2 : 1) + '×';

export function initControls(reader) {
  const play = $('btnPlay');
  const out = $('rateOut');
  const setRate = (r) => {
    r = Math.round(Math.min(MAX_RATE, Math.max(MIN_RATE, r)) * 20) / 20;
    settings.set('rate', r);
    reader.setRate(r);
    out.textContent = fmtRate(r);
  };
  reader.player.rate = settings.get('rate');
  out.textContent = fmtRate(reader.rate);

  play.addEventListener('click', () => reader.toggle());
  $('btnPrev').addEventListener('click', () => reader.step(-1));
  $('btnNext').addEventListener('click', () => reader.step(1));
  $('slower').addEventListener('click', () => setRate(reader.rate - 0.1));
  $('faster').addEventListener('click', () => setRate(reader.rate + 0.1));

  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable="true"], [role="separator"]')) return;
    if (!reader.tokens.length) return;
    if (e.key === ' ') { e.preventDefault(); reader.toggle(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setRate(reader.rate + 0.1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setRate(reader.rate - 0.1); }
  });

  return {
    setPlaying(on) {
      play.classList.toggle('on', on);
      play.setAttribute('aria-label', t(on ? 'pause' : 'play'));
      play.title = t(on ? 'pause' : 'play');
    },
  };
}
