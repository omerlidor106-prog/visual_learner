// While the AI makes a picture: a line saying which part is being made and about how
// long is left, with a bar that fills up. The estimate starts from a rough guess per
// level and then learns from how long pictures really took on this device.
// pictures.js tells it when a job starts and ends; it shows the job for the part being
// read, or else the newest one. While all pictures are being prepared ahead (prepare.js),
// it shows the whole batch instead: how many are done, about how long is left, and Stop.
// With a free Gemini key the requests are spaced out (js/ai/limits.js), so the time left
// counts that spacing too, and a wait for Google's per-minute limit is said out loud.

import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';

const GUESS = { 1: 15, 2: 20, 3: 30, 4: 45 }; // seconds, before anything was measured

/** About how many seconds a picture of this level takes. */
export function estimate(level) {
  const learned = (settings.get('aiTimes') || {})[level];
  return Math.round(learned || GUESS[level] || 30);
}

/** About how long the rest of a batch takes, in seconds: whole rounds of `at once` pictures,
 *  or, when requests must be spaced `gap` seconds apart, at least that spacing. */
export function batchLeft(remaining, level, atOnce, spentNow = 0, gap = 0) {
  if (remaining <= 0) return 0;
  const est = estimate(level);
  const rounds = Math.ceil(remaining / Math.max(1, atOnce)) * est;
  const spaced = (remaining - 1) * gap + est;
  return Math.max(0, Math.max(rounds, spaced) - Math.min(spentNow, est * 0.9));
}

/** "about 3 minutes" or "about 40 seconds" */
export function timeText(secs) {
  return secs >= 90 ? t('aboutMinutes', Math.round(secs / 60)) : t('aboutSeconds', Math.max(5, Math.round(secs / 5) * 5));
}

/** @param {{ box: HTMLElement }} o  the #vProgress element (text + bar, and a Stop button) */
export function initMaking({ box }) {
  const text = box.querySelector('.v-prog-text');
  const fill = box.querySelector('.v-prog-fill');
  const stopBtn = box.querySelector('.v-prog-stop');
  const jobs = new Map(); // section k → { level, started, total }
  let here = -1; // the section being read
  let timer = 0;
  let bat = null; // { total, done, level, atOnce, gap } while preparing all
  let waitUntil = 0; // waiting out Google's per-minute limit until then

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
    bat = null;
    draw();
  }

  /** A request is waiting out Google's per-minute limit for about `secs` seconds. */
  function waiting(secs) {
    waitUntil = Date.now() + secs * 1000;
    draw();
  }
  const waitText = () => { const left = Math.ceil((waitUntil - Date.now()) / 1000); return left > 0 ? ' · ' + t('makingWait', left) : ''; };

  /** Show a whole batch (or null to go back to single pictures). */
  function batch(b) {
    bat = b ? { ...b } : null;
    draw();
  }

  function drawBatch() {
    const now = Date.now();
    const running = [...jobs.values()];
    const spent = running.length ? Math.max(...running.map((j) => (now - j.started) / 1000)) : 0;
    const est = estimate(bat.level);
    const partial = running.reduce((a, j) => a + Math.min(0.9, (now - j.started) / 1000 / est), 0);
    const left = batchLeft(bat.total - bat.done, bat.level, bat.atOnce, spent, bat.gap || 0);
    // stuck (prepare.js): say so instead of a time that no longer means anything (Omer, Dec 13)
    text.textContent = t('prepOf', bat.done, bat.total) + ' · ' + (bat.stuck ? t('probStuck') : (left > 2 ? t('prepLeft', timeText(left)) : t('makingSoon')) + waitText());
    fill.style.width = (Math.min(0.99, (bat.done + partial) / Math.max(1, bat.total)) * 100).toFixed(1) + '%';
    if (stopBtn) stopBtn.hidden = false;
    box.hidden = false;
    timer = setTimeout(draw, 1000);
  }

  function draw() {
    clearTimeout(timer);
    if (bat) { drawBatch(); return; }
    if (stopBtn) stopBtn.hidden = true;
    const k = jobs.has(here) ? here : [...jobs.keys()].pop();
    if (k === undefined) { box.hidden = true; return; }
    const job = jobs.get(k);
    const need = estimate(job.level);
    const spent = (Date.now() - job.started) / 1000;
    const left = Math.max(0, Math.ceil(need - spent));
    let line = t('makingOf', k + 1, job.total) + ' · ' + (left > 2 ? t('makingLeft', left) : t('makingSoon'));
    if (k !== here && here >= 0) line += ' ' + t('makingOther', here + 1);
    line += waitText();
    text.textContent = line;
    // fills in step with the estimate, and slows down near the end instead of stopping
    const share = spent < need ? spent / need * 0.9 : 0.9 + 0.08 * (1 - need / spent);
    fill.style.width = (Math.min(0.98, share) * 100).toFixed(1) + '%';
    box.hidden = false;
    timer = setTimeout(draw, 1000);
  }

  return { start, end, focus, clear, batch, waiting };
}
