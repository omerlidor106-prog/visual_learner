// Ties each picture of a plan to a place in the text, and answers "which picture (and
// which step of it) goes with the word being read now?".
//
// A scene says where it starts either by its first words ("from") or by a block number
// ("at": { block }). Words are matched loosely: punctuation, vowel marks and bold or
// formula marks don't matter, so a plan written by hand or by an AI still finds its place.

/** Letters and digits only, one space between words. */
export function normalize(s) {
  return String(s)
    .toLowerCase()
    .replace(/[֑-ׇ]/g, '')
    .replace(/[^0-9a-zא-ת]+/g, ' ')
    .trim();
}

/** One long searchable string for the whole text, with a way back from a letter to its token. */
export function buildIndex(tokens) {
  let str = ' ';
  const at = [-1];
  tokens.forEach((t, i) => {
    const w = t.kind === 'word' ? normalize(t.text) : '';
    if (!w) return;
    str += w + ' ';
    for (let k = 0; k <= w.length; k++) at.push(i);
  });
  return { str, at, tokens };
}

/** Token where `phrase` starts, searching from token `fromTi` on; -1 when not found. */
export function locate(index, phrase, fromTi = 0) {
  const p = normalize(phrase);
  if (!p) return -1;
  let startChar = index.at.findIndex((ti) => ti >= fromTi);
  if (startChar < 0) return -1;
  startChar = Math.max(0, startChar - 1);
  let k = findLoose(index.str, p, startChar);
  if (k < 0) k = findLoose(index.str, p, 0); // out of order: still better than nothing
  return k < 0 ? -1 : index.at[k + 1];
}

/**
 * Where a normalized phrase starts in a normalized text (' ' + words + ' '), from character `from`.
 * Formulas in the text are not words, so "בחירה בנוסחה השלישית (V^2/R)" was never found and its
 * step never showed (Omer's screenshot, Dec 19): when the whole phrase isn't there, its Hebrew
 * words are tried, then ever shorter beginnings of them (at least two words).
 */
export function findLoose(str, p, from = 0) {
  const k = str.indexOf(' ' + p, from);
  if (k >= 0) return k;
  const words = p.split(' ').filter((w) => /[א-ת]/.test(w));
  for (let n = words.length; n >= Math.min(2, words.length); n--) {
    const j = n ? str.indexOf(' ' + words.slice(0, n).join(' ') + ' ', from) : -1;
    if (j >= 0) return j;
  }
  return -1;
}

/** First token of block `n` (or the next block that has one); with `word`, the token after that many of its words. */
export function blockStart(tokens, n, word = 0) {
  let i = tokens.findIndex((t) => t.block >= n);
  for (let seen = 0; i >= 0 && seen < word && i + 1 < tokens.length && tokens[i + 1].block === n; i++) {
    if (tokens[i].kind === 'word') seen += normalize(tokens[i].text).split(' ').filter(Boolean).length;
  }
  return i;
}

function place(index, anchor, fromTi) {
  if (anchor.at && Number.isInteger(anchor.at.block)) return blockStart(index.tokens, anchor.at.block, anchor.at.word);
  return locate(index, anchor.from, fromTi);
}

/**
 * Give every scene and step a starting token. Scenes whose place can't be found are left
 * out (and listed in `missing`), so one bad anchor never hides the others.
 */
export function anchorPlan(plan, tokens) {
  const index = buildIndex(tokens);
  const scenes = [];
  const missing = [];
  let last = 0;
  plan.scenes.forEach((s, i) => {
    const start = i === 0 && !s.from && !s.at ? 0 : place(index, s, last);
    if (start < 0) { missing.push(s.id); return; }
    const steps = [];
    let stepFrom = start;
    for (const st of s.steps) {
      const st0 = place(index, st, stepFrom);
      // Not found: this step never shows (the list keeps its place so step numbers stay right).
      if (st0 < 0) { missing.push(s.id + ' / ' + (st.from || 'block ' + (st.at && st.at.block))); steps.push(Infinity); continue; }
      steps.push(st0);
      stepFrom = st0;
    }
    scenes.push({ scene: s, start, steps });
    last = start;
  });
  scenes.sort((a, b) => a.start - b.start);
  if (scenes.length) scenes[0].start = Math.min(scenes[0].start, 0);
  return { scenes, missing };
}

/** Which scene and step go with token `ti`. Returns { si, step } or null. */
export function activeAt(anchored, ti) {
  let si = -1;
  for (let i = 0; i < anchored.scenes.length; i++) {
    if (anchored.scenes[i].start <= ti) si = i;
    else break;
  }
  if (si < 0) return anchored.scenes.length ? { si: 0, step: -1 } : null;
  const steps = anchored.scenes[si].steps;
  let step = -1;
  for (let k = 0; k < steps.length; k++) if (steps[k] <= ti) step = k;
  return { si, step };
}
