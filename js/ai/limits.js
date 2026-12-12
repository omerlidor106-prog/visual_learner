// Keeps the app inside Google's limits, so pictures keep coming instead of being refused.
// A free Gemini key may send only a few requests a minute (about 5 for the main model and
// about 15 for the lighter one, counted per Google project, not per key; Google shows the
// exact numbers in AI Studio). So requests to one model are spaced out, a few run at the
// same time, and a "too many requests" answer is waited out (as long as Google says) and
// sent again. A "used up for today" answer is not retried: the free allowance comes back
// at midnight Pacific time (10:00 in Israel in winter). Each model has its own daily allowance
// (Dec 12, Omer's report: only 20 a day for the main model on a free key), so a used-up model is
// remembered until it comes back and not asked again (usedUp), and the other model is used.
// "The model is overloaded" (Google's 503) is tried again after a few seconds, twice.
// A paid key gets much higher limits.

import { AiError } from './live/http.js';

const FREE_RPM = { lite: 15, main: 5 };
const PAID_RPM = 120;
const TRIES = 4;
export const BUSY_WAIT = [4, 10]; // seconds before the 2nd and 3rd try when the model is overloaded (tests shorten it)

// ---- models whose daily allowance is used up (kept on the device, until it comes back) ----
const STORE = 'vl.aiUsedUp';
let memo = {};
const load = () => { try { return { ...memo, ...JSON.parse(globalThis.localStorage.getItem(STORE) || '{}') }; } catch (e) { return memo; } };
const save = (m) => { memo = m; try { globalThis.localStorage.setItem(STORE, JSON.stringify(m)); } catch (e) { /* no storage */ } };

/** Seconds until midnight Pacific time, when Google's free daily allowance comes back. */
export function toPacificMidnight(now = Date.now()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(now));
    const h = +parts.find((p) => p.type === 'hour').value, m = +parts.find((p) => p.type === 'minute').value;
    return Math.max(60, (24 * 60 - (h * 60 + m)) * 60);
  } catch (e) { return 6 * 3600; }
}

/** Remember that this model's daily allowance is used up (for `secs`, or until midnight Pacific). */
export function markUsedUp(model, secs, now = Date.now()) {
  if (!model) return;
  const wait = secs > 0 && secs < 26 * 3600 ? secs : toPacificMidnight(now);
  save({ ...load(), [model]: now + wait * 1000 });
}

/** Is this model's daily allowance used up right now? */
export function usedUp(model, now = Date.now()) {
  const m = load();
  return !!model && m[model] > now;
}

const lastStart = new Map(); // model → when the latest request to it was (to be) sent

/** How many requests at a time, and the gap in seconds between two to the same model. */
export function paceFor(ai, model) {
  if (!ai || ai.provider === 'tryout') return { atOnce: 3, gap: /[?&]pace=free\b/.test(globalThis.location ? location.search : '') ? 60 / FREE_RPM.main : 0 };
  if (ai.paid) return { atOnce: 4, gap: 60 / PAID_RPM };
  return { atOnce: 3, gap: 60 / (/lite/.test(model || '') ? FREE_RPM.lite : FREE_RPM.main) };
}

const sleep = (ms, signal) => new Promise((resolve, reject) => {
  if (signal && signal.aborted) { reject(new DOMException('cancelled', 'AbortError')); return; }
  const id = setTimeout(resolve, ms);
  if (signal) signal.addEventListener('abort', () => { clearTimeout(id); reject(new DOMException('cancelled', 'AbortError')); }, { once: true });
});

/** Wait for this model's next free moment (reserved at once, so parallel callers queue up). */
async function slot(model, gap, signal) {
  if (!gap) return;
  const now = Date.now();
  const at = Math.max(now, (lastStart.get(model) || 0) + gap * 1000);
  lastStart.set(model, at);
  if (at > now) await sleep(at - now, signal);
}

/**
 * Send one request through the limits.
 * @param {{ ai, model: string, signal?: AbortSignal, send: () => Promise<any>, onWait?: (secs: number) => void, onSend?: () => void }} o
 */
export async function limited({ ai, model, signal, send, onWait, onSend }) {
  const { gap } = paceFor(ai, model);
  let busy = 0;
  for (let attempt = 1; ; attempt++) {
    if (usedUp(model)) throw new AiError('daily', model + ': today\'s allowance is used up');
    await slot(model, gap, signal);
    if (onSend) onSend();
    try {
      return await send();
    } catch (e) {
      if (e instanceof AiError && e.kind === 'daily') markUsedUp(model, e.retryAfter);
      if (e instanceof AiError && e.kind === 'busy' && busy < BUSY_WAIT.length) {
        // the model is overloaded for a moment: a short wait, then the same request again
        const secs = BUSY_WAIT[busy++];
        if (onWait) onWait(secs);
        await sleep(secs * 1000, signal);
        continue;
      }
      if (!(e instanceof AiError) || e.kind !== 'quota' || attempt >= TRIES) throw e;
      // a per-minute limit: wait as long as Google asked (or a fair guess), then try again
      const secs = Math.min(90, Math.max(2, e.retryAfter || 20 * attempt)) + 1;
      lastStart.set(model, Date.now() + secs * 1000);
      if (onWait) onWait(secs);
      await sleep(secs * 1000, signal);
    }
  }
}

/** For tests: forget the timing. */
export function resetLimits() { lastStart.clear(); save({}); }
