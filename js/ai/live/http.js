// Shared bits for the AI adapter: one kind of error the app understands, and a JSON POST
// that turns HTTP trouble into it.
//
// error.kind: 'key' (key missing or refused) | 'quota' (a per-minute limit: wait and try
//             again; error.retryAfter = seconds to wait, when the company said) |
//             'daily' (today's free allowance is used up) | 'limit' (the spending limit set
//             in Settings was reached) | 'refused' (the AI declined) | 'cut' (answer stopped
//             too early) | 'bad' (answer unusable) | 'net' (no connection, server trouble) |
//             'busy' (Google says the model is overloaded right now: try again soon, or the other model) |
//             'slow' (no answer within the time limit: the request was given up; try the other model)
// A 'net' error says whether the page was off screen (error.away) when it happened: a phone
// cuts a page's connections when its screen turns off (Omer's report, Dec 13).

export class AiError extends Error {
  constructor(kind, message, retryAfter) {
    super(message || kind);
    this.kind = kind;
    if (retryAfter) this.retryAfter = retryAfter;
  }
}

/** "12s" / "1.5s" → 12 / 1.5 (seconds), else 0. */
const secondsOf = (v) => { const m = /^([\d.]+)s$/.exec(String(v || '')); return m ? parseFloat(m[1]) : 0; };

/**
 * A "too many requests" answer from Google: how long to wait (RetryInfo) and whether the
 * limit that was hit is a daily one (a QuotaFailure whose quotaId mentions PerDay).
 */
export function readLimit(json, res) {
  const details = (json && json.error && json.error.details) || [];
  let wait = 0;
  let daily = false;
  for (const d of details) {
    const type = String(d['@type'] || '');
    if (type.endsWith('RetryInfo')) wait = secondsOf(d.retryDelay);
    if (type.endsWith('QuotaFailure')) {
      for (const v of d.violations || []) if (/PerDay/i.test(String(v.quotaId || '') + String(v.quotaMetric || ''))) daily = true;
    }
  }
  if (!wait && res && res.headers && res.headers.get) wait = parseFloat(res.headers.get('retry-after')) || 0;
  return { wait, daily };
}

/** Is the page off screen or the device offline? (Then a phone cuts or holds the page's connections.) */
export function away() {
  const hidden = typeof document !== 'undefined' && document.hidden;
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
  return !!(hidden || offline);
}

/**
 * POST JSON and read the JSON answer. timeoutMs: give up when the whole answer hasn't arrived
 * by then (kind 'slow'), so a request can never hang for ever (Omer's report, Dec 13: three
 * requests got no answer for over a minute and a half and the building stood still).
 */
export async function postJSON(url, headers, body, signal, timeoutMs) {
  const ctl = new AbortController();
  let timedOut = false;
  const outer = () => ctl.abort();
  if (signal) { if (signal.aborted) ctl.abort(); else signal.addEventListener('abort', outer, { once: true }); }
  const timer = timeoutMs ? setTimeout(() => { timedOut = true; ctl.abort(); }, timeoutMs) : 0;
  try {
    let res;
    let json = null;
    try {
      res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: ctl.signal });
      try { json = await res.json(); } catch (e) { if (ctl.signal.aborted) throw e; /* not JSON */ }
    } catch (e) {
      if (timedOut) throw new AiError('slow', 'no answer after ' + Math.round(timeoutMs / 1000) + ' s');
      if (e && e.name === 'AbortError') throw e;
      const err = new AiError('net', String((e && e.message) || e));
      if (away()) err.away = true;
      throw err;
    }
    if (!res.ok) {
      const msg = (json && json.error && (json.error.message || json.error.status)) || res.status + ' ' + res.statusText;
      if (res.status === 401 || res.status === 403) throw new AiError('key', msg);
      if (res.status === 429) {
        const { wait, daily } = readLimit(json, res);
        throw new AiError(daily ? 'daily' : 'quota', msg, wait);
      }
      if (res.status === 402) throw new AiError('daily', msg);
      if (res.status === 400 && /api key|API_KEY/i.test(msg)) throw new AiError('key', msg);
      if (res.status === 503 || res.status === 529 || /high demand|overloaded|UNAVAILABLE/i.test(msg)) throw new AiError('busy', msg);
      if (res.status === 504) throw new AiError('slow', msg);
      if (res.status >= 500) throw new AiError('net', msg);
      throw new AiError('bad', msg);
    }
    if (!json) throw new AiError('bad', 'answer was not JSON');
    return json;
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', outer);
  }
}
