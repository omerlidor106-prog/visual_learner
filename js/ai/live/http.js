// Shared bits for the AI companies' adapters: one kind of error the app understands
// (whatever company it came from), and a JSON POST that turns HTTP trouble into it.
//
// error.kind: 'key' (key missing or refused) | 'quota' (limit reached or no credit) |
//             'refused' (the AI declined) | 'cut' (answer stopped too early) |
//             'bad' (answer unusable) | 'net' (no connection, timeout, server trouble)

export class AiError extends Error {
  constructor(kind, message) {
    super(message || kind);
    this.kind = kind;
  }
}

export async function postJSON(url, headers, body, signal) {
  let res;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal });
  } catch (e) {
    if (e && e.name === 'AbortError') throw e;
    throw new AiError('net', String((e && e.message) || e));
  }
  let json = null;
  try { json = await res.json(); } catch (e) { /* not JSON */ }
  if (!res.ok) {
    const msg = (json && json.error && (json.error.message || json.error.type)) || res.status + ' ' + res.statusText;
    if (res.status === 401 || res.status === 403) throw new AiError('key', msg);
    if (res.status === 429 || res.status === 402) throw new AiError('quota', msg);
    if (res.status >= 500) throw new AiError('net', msg);
    throw new AiError('bad', msg);
  }
  if (!json) throw new AiError('bad', 'answer was not JSON');
  return json;
}
