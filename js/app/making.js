// While the AI makes a picture: a line saying which part is being made and about how
// long is left, with a bar that fills up. The estimate starts from a rough guess per
// level and then learns from how long pictures really took on this device.
// pictures.js tells it when a job starts and ends; it shows the job for the part being
// read, or else the newest one.

import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';

const GUESS = { 1: 15, 2: 20, 3: 30, 4: 45 }; // seconds, before anything was measured

/** About how many seconds a picture of this level takes. */
export function estimate(level) {
  const learned = (settings.get('aiTimes') || {})[level];
  return Math.round(learned || GUESS[level] || 30);
}

/** @param {{ box: HTMLElement }} o  the #vProgress element (text + bar) */
export function initMaking({ box }) {
  const text = box.querySelector('.v-prog-text');
  const fill = box.querySelector('.v-prog-fill');
  const jobs = new Map(); // section k → { level, started, total }
  let here = -1; // the section being read
  let timer = 0;

  function start(k, level, total) {
    jobs.set(k, { level, started: Date.now(), total });
    draw();
  }

  function end(k, ok) {
    const job = jobs.get(k);
    jobs.delete(k);
    if (job && ok) {
      const secs = (Date.now() - job.started) / 1000;
      const times = { ...(settings.get('aiTimes') || {}) };
      const old = times[job.level];
      times[job.level] = old ? old * 0.6 + secs * 0.4 : secs;
      settings.set('aiTimes', times);
    }
    draw();
  }

  function focus(k) {
    if (k === here) return;
    here = k;
    draw();
  }

  function clear() {
    jobs.clear();
    draw();
  }

  function draw() {
    clearTimeout(timer);
    const k = jobs.has(here) ? here : [...jobs.keys()].pop();
    if (k === undefined) { box.hidden = true; return; }
    const job = jobs.get(k);
    const need = estimate(job.level);
    const spent = (Date.now() - job.started) / 1000;
    const left = Math.max(0, Math.ceil(need - spent));
    let line = t('makingOf', k + 1, job.total) + ' · ' + (left > 2 ? t('makingLeft', left) : t('makingSoon'));
    if (k !== here && here >= 0) line += ' ' + t('makingOther', here + 1);
    text.textContent = line;
    // fills in step with the estimate, and slows down near the end instead of stopping
    const share = spent < need ? spent / need * 0.9 : 0.9 + 0.08 * (1 - need / spent);
    fill.style.width = (Math.min(0.98, share) * 100).toFixed(1) + '%';
    box.hidden = false;
    timer = setTimeout(draw, 1000);
  }

  return { start, end, focus, clear };
}
