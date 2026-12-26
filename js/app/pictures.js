// Decides which picture shows for the word being read, and gets better ones from Gemini.
//
// When a text opens, every section gets a picture at once (a ready-made lesson or the
// simple built-in maker). If the person connected Gemini, prepare.js then has every
// section made by the AI in the background, nearest to the reading first, up to the highest
// level they chose; each new picture replaces the simple one as soon as it arrives. The bar
// under the picture (in the picture menu) shows its level and offers to upgrade it by one
// level. Pictures already made are saved on the device (js/ai/cache.js), so nothing is asked
// for twice: pictures saved before for this text show at once when it opens. Every change is
// reported through onChange, so the marks on the progress bar stay current.
// Ready-made lessons are not sent to the AI by themselves (they are already drawn by
// hand), but each part can still be upgraded on request.

import { anchorPlan, activeAt, blockStart } from '../visual/sync.js';
import { makePlan, sections as splitSections, makeScene, savedScene, looksLikeStory, savedCard, makeCard, withStory, learnOutput, providerById, resolveProvider } from '../ai/generator.js';
import { settings } from './settings.js';
import { t } from '../reader/i18n/i18n.js';
import { LEVEL_NAMES } from './strings.js';
import { initMaking } from './making.js';

const levelName = (n) => t(LEVEL_NAMES[n - 1]);

/** The message for an AI error (empty when it was only cancelled). */
export function errorText(e) {
  if (!e || e.name === 'AbortError') return '';
  switch (e.kind) {
    case 'key': return t('aiErrKey');
    case 'quota': return t('aiErrQuota');
    case 'daily': return t('aiErrDaily');
    case 'limit': return t('aiErrLimit');
    case 'refused': return t('aiErrRefused');
    case 'net': return t('aiErrNet');
    case 'busy': return t('aiErrBusy');
    case 'slow': return t('aiErrSlow');
    default: return t('aiErrBad');
  }
}

/**
 * @param {object} o
 * @param {import('../visual/stage.js').Stage} o.stage
 * @param {{ source: HTMLElement, levels: HTMLElement, note: HTMLElement, progress: HTMLElement }} o.els
 * @param {() => void} o.connectKey  opens the steps for connecting a Gemini key
 * @param {() => void} [o.onChange]  pictures were added, started or cleared
 * @param {() => void} [o.onLoaded]  a text's pictures are ready (saved ones included)
 * @param {() => void} [o.onPrepare]  the person asked to prepare all pictures
 * @param {(p: object) => void} [o.onProblem]  an AI picture failed ({ code, detail }) or worked ({ clear })
 */
export function initPictures({ stage, els, connectKey, onChange, onLoaded, onPrepare, onProblem }) {
  const problem = onProblem || (() => {});
  let s = fresh();
  const making = initMaking({ box: els.progress });
  const changed = () => { if (onChange) onChange(); };

  function fresh() {
    return { id: 0, tokens: [], doc: null, sections: [], starts: [], text: '', story: null, plan: null, startOf: new Map(), ai: new Map(), busy: new Map(),
      failed: new Map(), broken: [], stopped: false, anchored: null, ti: 0, abort: null, moved: 0 };
  }

  function aiConfig() {
    const id = resolveProvider(settings.get('aiProvider'));
    const p = providerById(id);
    if (!p) return null;
    const key = (settings.get('aiKeys') || {})[id] || '';
    if (p.needsKey && !key) return null;
    return { provider: id, key, model: (settings.get('aiModels') || {})[id] || '', paid: id === 'gemini' && !!settings.get('aiPaid') };
  }

  // ---- the plan: the first pictures, with the AI's pictures in place of their sections ----

  function rebuild() {
    const covered = (ti) => s.ai.has((sectionOf(ti) || {}).k);
    const scenes = s.plan.scenes.filter((sc) => !covered(s.startOf.get(sc.id))).concat([...s.ai.values()]);
    s.anchored = anchorPlan({ scenes }, s.tokens);
  }

  async function load(result, tokens, pos) {
    clear();
    const id = s.id;
    s.tokens = tokens;
    s.doc = result.doc;
    s.sections = splitSections(result.doc);
    s.starts = s.sections.map((sec) => blockStart(tokens, sec.at, sec.word));
    s.text = looksLikeStory(result.doc) ? s.sections.map((sec) => sec.text).join('\n') : '';
    s.abort = new AbortController();
    stage.titleEl.textContent = t('loading');
    const plan = await makePlan({ doc: result.doc, text: result.text });
    if (id !== s.id) return; // another text was opened meanwhile
    s.plan = plan;
    const first = anchorPlan(plan, tokens);
    if (first.missing.length) console.warn('Pictures whose place in the text was not found:', first.missing);
    for (const a of first.scenes) s.startOf.set(a.scene.id, Number.isInteger(a.scene.section) ? s.starts[a.scene.section] : a.start);
    await useSaved(id);
    if (id !== s.id) return;
    rebuild();
    at(pos || 0);
    changed();
    if (onLoaded) onLoaded();
  }

  /** Pictures the AI made before for these sections, at the current highest level: shown at once, free. */
  async function useSaved(id) {
    const max = settings.get('maxLevel');
    if (!max || s.plan.source === 'prepared') return;
    const card = s.text ? await savedCard(s.text) : null;
    if (id !== s.id) return;
    if (card) s.sections = withStory(s.sections, card);
    const found = await Promise.all(s.sections.map((sec) => savedScene(sec, { mode: 'upTo', level: max }).catch(() => null)));
    if (id !== s.id) return;
    found.forEach((scene, k) => { if (scene) s.ai.set(k, scene); });
  }

  function clear() {
    if (s.abort) s.abort.abort();
    const id = s.id + 1;
    s = fresh();
    s.id = id;
    stage.clear();
    els.source.textContent = '';
    els.levels.hidden = true;
    els.note.hidden = true;
    making.clear();
    barKey = '';
    changed();
  }

  const sectionOf = (ti) => {
    if (!s.tokens[ti]) return null;
    let found = null;
    for (const sec of s.sections) if (s.starts[sec.k] >= 0 && s.starts[sec.k] <= ti) found = sec;
    return found;
  };

  function countUse(usage) {
    if (!usage) return;
    const u = settings.get('aiUsed') || { input: 0, output: 0 };
    settings.set('aiUsed', { input: u.input + (usage.input || 0), output: u.output + (usage.output || 0) });
  }

  /** A text that looks like a story gets its card first (js/ai/story.js), once; without one it is drawn like any other text. */
  function storyReady(ai, ctl, live) {
    if (!s.text || s.sections[0].story) return Promise.resolve();
    if (!s.story) {
      s.story = makeCard({ text: s.text, ai, signal: ctl.signal,
        onSend: () => { if (live()) s.moved = Date.now(); },
        onWait: (secs) => { if (live()) s.moved = Math.max(s.moved, Date.now() + secs * 1000); } })
        .then(({ card, usage }) => {
          if (!live()) return;
          countUse(usage);
          if (card) s.sections = withStory(s.sections, card);
        });
    }
    return s.story.catch((e) => { if (e && e.name === 'AbortError') throw e; });
  }

  // ---- following the reading ----

  function at(ti) {
    s.ti = ti;
    if (!s.anchored) return;
    const a = activeAt(s.anchored, ti);
    if (a) {
      const scene = s.anchored.scenes[a.si].scene;
      stage.show(scene, a.step);
      drawBar(scene);
    }
    const sec = sectionOf(ti);
    making.focus(sec ? sec.k : -1);
  }

  function make(k, request, auto) {
    const ai = aiConfig();
    if (!ai) return Promise.resolve();
    const id = s.id;
    const ctl = s.abort; // a retry (api.retry) cancels this one and starts afresh: then its ending is ignored
    const live = () => id === s.id && ctl === s.abort;
    const isHere = () => (sectionOf(s.ti) || {}).k === k;
    if (isHere()) els.note.hidden = true;
    s.moved = Date.now();
    // the clock for "time left" starts when the request really goes out, not while it waits its turn
    const job = storyReady(ai, ctl, live).then(() => makeScene({ section: s.sections[k], request, ai, signal: ctl.signal,
      onSend: () => { if (live()) { s.moved = Date.now(); making.start(k, request.level, s.sections.length); } },
      // a known wait (Google's limit, a broken connection) is not "stuck": the clock starts after it
      onWait: (secs) => { if (live()) { s.moved = Math.max(s.moved, Date.now() + secs * 1000); making.waiting(secs); } } }))
      .then(({ scene, usage, cached }) => {
        if (!live()) return;
        s.moved = Date.now();
        countUse(usage);
        if (usage) learnOutput(request.level, usage.output);
        making.end(k, !cached); // a saved picture says nothing about how long making one takes
        s.ai.set(k, scene);
        problem({ clear: 'ai' });
        rebuild();
        at(s.ti);
      })
      .catch((e) => {
        if (!live()) return;
        s.moved = Date.now();
        making.end(k, false);
        if (auto) s.failed.set(k, (e && e.kind) || (e && e.name === 'AbortError' ? 'cancel' : 'bad'));
        // don't keep knocking on a closed door: a refused key, today's allowance used up, the spending limit
        if (e && (e.kind === 'key' || e.kind === 'daily' || e.kind === 'limit')) s.stopped = true;
        const msg = errorText(e);
        if (msg) problem({ code: 'ai', kind: e && e.kind, detail: msg + (e && e.message && e.message !== msg ? ' (' + e.message + ')' : '') });
        if (msg && (!auto || isHere())) note(msg, false);
        else if (isHere()) els.note.hidden = true;
      })
      .finally(() => { if (id === s.id && s.busy.get(k) === job) { s.busy.delete(k); redrawBar(); changed(); } });
    s.busy.set(k, job);
    redrawBar();
    changed();
    return job;
  }

  // ---- the bar under the picture: level and upgrade ----

  function redrawBar() {
    if (stage.current) drawBar(stage.current.scene, true);
  }

  let barKey = '';
  function drawBar(scene, force) {
    const lvl = scene.level || 0;
    const here = sectionOf(s.ti);
    const key = [scene.id, lvl, here ? here.k : -1, here && s.busy.has(here.k), t('levelUp')].join('|');
    if (key === barKey && !force) return; // nothing changed (this runs on every word)
    barKey = key;
    els.source.textContent = t(lvl ? 'sourceAi' : s.plan.source === 'prepared' ? 'sourcePrepared' : 'sourceBasic');
    const bar = els.levels;
    bar.textContent = '';
    bar.hidden = false;
    const now = document.createElement('span');
    now.className = 'lvl-now';
    now.textContent = lvl ? t('aiLevelNow', levelName(lvl)) : t(s.plan.source === 'prepared' ? 'aiLevelReady' : 'aiLevelBasic');
    bar.append(now);
    if (onPrepare && s.plan.source !== 'prepared' && settings.get('maxLevel') && aiConfig() && !s.preparing
      && s.sections.some((x) => !s.ai.has(x.k) && !s.busy.has(x.k))) {
      const all = document.createElement('button');
      all.className = 'btn';
      all.textContent = t('prepAll');
      all.addEventListener('click', onPrepare);
      bar.append(all);
    }
    if (lvl >= 4) return;
    const sec = sectionOf(s.ti);
    const btn = document.createElement('button');
    btn.className = 'btn';
    const busy = !!sec && s.busy.has(sec.k);
    btn.textContent = busy ? t('levelBusy') : lvl ? t('levelUpTo', levelName(lvl + 1)) : t('levelUp');
    btn.disabled = !sec || busy;
    btn.addEventListener('click', () => upgrade(lvl));
    bar.append(btn);
  }

  function upgrade(lvl) {
    const sec = sectionOf(s.ti);
    if (!sec) return;
    if (!aiConfig()) {
      note(t('needAi'), true);
      const go = document.createElement('button');
      go.className = 'btn';
      go.textContent = t('connectAi');
      go.addEventListener('click', connectKey);
      els.levels.append(go);
      return;
    }
    s.stopped = false; // the person asked: try again even after an earlier refusal
    s.failed.delete(sec.k);
    make(sec.k, lvl ? { mode: 'exactly', level: lvl + 1 } : { mode: 'upTo', level: Math.max(2, settings.get('maxLevel') || 3) }, false);
  }

  function note(text, info) {
    els.note.textContent = text;
    els.note.classList.toggle('info', !!info);
    els.note.hidden = false;
  }

  /** An AI picture that the frame could not draw at all: show the simple picture of that part
   * instead (never an empty half), keep what went wrong for the report, and don't remake it on
   * its own (the upgrade button still can). */
  function dropAi(scene, message) {
    for (const [k, sc] of s.ai) {
      if (sc.id !== scene.id) continue;
      s.ai.delete(k);
      s.failed.set(k, 'drawn');
      s.broken.push({ part: k, message: String(message || ''), scene: sc });
      rebuild();
      at(s.ti);
      note(t('picFellBack'), true);
      changed();
      return true;
    }
    return false;
  }

  /** The AI settings changed: allow automatic pictures again. */
  function settingsChanged() {
    s.stopped = false;
    s.failed.clear();
    if (s.anchored) at(s.ti);
  }

  /**
   * Try again (Omer, Dec 13: building got stuck on his phone). Parts that failed for a reason
   * that may pass (a broken connection, no answer in time, Google busy or its per-minute
   * limit) are asked for again. With `all`, everything still running is cancelled and asked
   * for afresh too (the "try again" after a stall), and an earlier stop is lifted.
   */
  function retry({ all = false } = {}) {
    const again = new Set(['net', 'slow', 'busy', 'quota', 'bad', 'cut', 'cancel']);
    for (const [k, kind] of s.failed) if (all ? kind !== 'drawn' : again.has(kind)) s.failed.delete(k);
    if (all) {
      s.stopped = false;
      if (s.abort) s.abort.abort();
      s.abort = new AbortController();
      s.story = null;
      for (const k of [...s.busy.keys()]) making.end(k, false);
      s.busy.clear();
    }
    s.moved = Date.now();
    redrawBar();
    changed();
  }

  /** What prepare.js and the progress-bar marks need. */
  const api = {
    get id() { return s.id; },
    get sections() { return s.sections; },
    get tokens() { return s.tokens; },
    get prepared() { return !!s.plan && s.plan.source === 'prepared'; },
    get stopped() { return s.stopped; },
    get here() { return (sectionOf(s.ti) || { k: 0 }).k; },
    has: (k) => s.ai.has(k),
    busy: (k) => s.busy.has(k),
    failed: (k) => s.failed.has(k),
    /** why part k failed ('net', 'slow', 'key', ... or 'drawn'), or '' */
    failedWhy: (k) => s.failed.get(k) || '',
    get anyBusy() { return s.busy.size > 0; },
    /** when the making last moved on (a request sent or answered); a known wait counts as moving until it ends */
    get moved() { return s.moved; },
    retry,
    aiConfig,
    make: (k) => make(k, { mode: 'upTo', level: settings.get('maxLevel') }, true),
    preparing(on) { s.preparing = on; redrawBar(); },
  };

  return { load, clear, at, settingsChanged, redrawBar, dropAi, making, api, note: (text) => note(text, true), get state() { return s; } };
}
