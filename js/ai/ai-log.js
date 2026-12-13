// A record of every request to Gemini and its answer exactly as it came back, kept on this
// device (Omer, Dec 12: "build a check so I can send you what really happens"). The report
// the person can send (js/app/report.js) is made from it. The key is never written here:
// only what was asked, which model, the raw answer, whether it could be read, the retries,
// the times and the error, if any. The newest records are kept (about the last 40).

const KEY = 'visual-learner.ailog.v1';
const MAX = 40;
const CUT = 30000; // characters kept of one answer

let list = [];
try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(list)) list = []; } catch (e) { list = []; }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(list)); }
  catch (e) { list = list.slice(-10); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e2) { /* storage full */ } }
}

const cut = (s, n = CUT) => (s == null ? s : String(s).length > n ? String(s).slice(0, n) + ' …[' + (String(s).length - n) + ' more characters]' : String(s));

/** Start a record for one section's picture; returns its handle. */
export function startEntry({ section, request, model, provider }) {
  const e = { at: new Date().toISOString(), section: section.k, sectionText: cut(section.text, 4000), request, model, provider, tries: [], outcome: 'pending' };
  list.push(e);
  if (list.length > MAX) list = list.slice(-MAX);
  save();
  return e;
}

/** One request and its raw answer (or error) inside a record; returns it, so a request
 *  written down when it goes out ("pending") can be finished later with updateTry. */
export function addTry(e, t) {
  const tr = { ...t, userPrompt: cut(t.userPrompt, 6000), raw: cut(t.raw) };
  e.tries.push(tr);
  save();
  return tr;
}

/** A request written down with addTry has ended: its time, answer or error. */
export function updateTry(e, tr, fields) {
  Object.assign(tr, fields, { raw: cut(fields.raw) });
  delete tr.pending;
  save();
}

/** How the record ended: 'ok' with the cleaned picture, 'cached', or 'failed' with why. */
export function endEntry(e, outcome, extra) {
  e.outcome = outcome;
  Object.assign(e, extra || {});
  save();
}

export const aiLog = () => list.slice();
export function clearAiLog() { list = []; save(); }
