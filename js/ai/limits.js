// Keeps the app inside Google's limits, so pictures keep coming instead of being refused.
// A free Gemini key may send only a few requests a minute (about 5 for the main model and
// about 15 for the lighter one, counted per Google project, not per key; Google shows the
// exact numbers in AI Studio). So requests to one model are spaced out, a few run at the
// same time, and a "too many requests" answer is waited out (as long as Google says) and
// sent again. A "used up for today" answer is not retried: the free allowance comes back
// at midnight Pacific time (10:00 in Israel in winter). A paid key gets much higher limits.

import { AiError } from './live/http.js';

const FREE_RPM = { lite: 15, main: 5 };
const PAID_RPM = 120;
const TRIES = 4;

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
  for (let attempt = 1; ; attempt++) {
    await slot(model, gap, signal);
    if (onSend) onSend();
    try {
      return await send();
    } catch (e) {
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
export function resetLimits() { lastStart.clear(); }
