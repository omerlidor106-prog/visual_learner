// Ready-made lessons: hand-drawn visual plans for known texts (lessons/index.json lists
// them). A pasted text uses a lesson's plan when it contains that lesson's tell-tale line.

import { normalize } from '../../visual/sync.js';

let list = null;

async function lessons() {
  if (!list) list = fetch('lessons/index.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);
  return list;
}

export async function findPrepared(text) {
  const plain = normalize(text);
  for (const l of await lessons()) {
    if (!l.match || !plain.includes(normalize(l.match))) continue;
    const r = await fetch(l.plan);
    if (r.ok) return r.json();
  }
  return null;
}

/** The text of a ready-made lesson (no button uses it now; kept for tests and later lessons). */
export async function lessonText(id) {
  const l = (await lessons()).find((x) => x.id === id);
  if (!l) return null;
  const r = await fetch(l.text);
  return r.ok ? r.text() : null;
}
