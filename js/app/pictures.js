// Decides which picture shows for the word being read, and gets better ones from the AI.
//
// When a text opens, every section gets a picture at once (a ready-made lesson or the
// simple built-in maker). If the person connected an AI, the section being read (and
// then the next one) is sent to it for a richer picture, up to the highest level they
// chose; the new picture replaces the simple one as soon as it arrives. The bar under
// the picture shows its level and offers to upgrade it by one level. Pictures already
// made are saved on the device (js/ai/cache.js), so nothing is paid for twice: pictures
// saved before for this text show at once when it opens. All sections can also be made
// ahead of the reading (prepare.js uses the `api` below). Every change is reported
// through onChange, so the marks on the progress bar stay current.
// Ready-made lessons are not sent to the AI by themselves (they are already drawn by
// hand), but each part can still be upgraded on request.

import { anchorPlan, activeAt } from '../visual/sync.js';
import { makePlan, sections as splitSections, makeScene, savedScene, learnOutput, providerById, resolveProvider } from '../ai/generator.js';
import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';
import { LEVEL_NAMES } from './strings.js';
import { initMaking } from './making.js';

const levelName = (n) => t(LEVEL_NAMES[n - 1]);

/** The message for an AI error (empty when it was only cancelled). */
export function errorText(e, providerId) {
  if (!e || e.name === 'AbortError') return '';
  switch (e.kind) {
    case 'key': return t(providerId === 'claude-account' ? 'aiErrAccount' : 'aiErrKey');
    case 'quota': return t('aiErrQuota');
    case 'refused': return t('aiErrRefused');
    case 'net': return t('aiErrNet');
    default: return t('aiErrBad');
  }
}

/**
 * @param {object} o
 * @param {import('../visual/stage.js').Stage} o.stage
 * @param {{ source: HTMLElement, levels: HTMLElement, note: HTMLElement, progress: HTMLElement }} o.els
 * @param {() => void} o.openSettings
 * @param {() => void} [o.onChange]  pictures were added, started or cleared
 * @param {() => void} [o.onLoaded]  a text's pictures are ready (saved ones included)
 * @param {() => void} [o.onPrepare]  the person asked to prepare all pictures
 * @param {(p: object) => void} [o.onProblem]  an AI picture failed ({ code, detail }) or worked ({ clear })
 */
export function initPictures({ stage, els, openSettings, onChange, onLoaded, onPrepare, onProblem }) {
  const problem = onProblem || (() => {});
  let s = fresh();
  const making = initMaking({ box: els.progress });
  const changed = () => { if (onChange) onChange(); };

  function fresh() {
    return { id: 0, tokens: [], doc: null, sections: [], plan: null, blockOf: new Map(), ai: new Map(), busy: new Map(),
      failed: new Set(), stopped: false, anchored: null, ti: 0, abort: null };
  }

  function aiConfig() {
    const id = resolveProvider(settings.get('aiProvider'));
    const p = providerById(id);
    if (!p) return null;
    const key = (settings.get('aiKeys') || {})[id] || '';
    if (p.needsKey && !key) return null;
    return { provider: id, key, model: (settings.get('aiModels') || {})[id] || '' };
  }

  // ---- the plan: the first pictures, with the AI's pictures in place of their sections ----

  function rebuild() {
    const covered = (block) => s.sections.some((sec) => s.ai.has(sec.k) && block >= sec.at && block < sec.end);
    const scenes = s.plan.scenes.filter((sc) => !covered(s.blockOf.get(sc.id))).concat([...s.ai.values()]);
    s.anchored = anchorPlan({ scenes }, s.tokens);
  }

  async function load(result, tokens, pos) {
    clear();
    const id = s.id;
    s.tokens = tokens;
    s.doc = result.doc;
    s.sections = splitSections(result.doc);
    s.abort = new AbortController();
    stage.titleEl.textContent = t('loading');
    const plan = await makePlan({ doc: result.doc, text: result.text });
    if (id !== s.id) return; // another text was opened meanwhile
    s.plan = plan;
    const first = anchorPlan(plan, tokens);
    if (first.missing.length) console.warn('Pictures whose place in the text was not found:', first.missing);
    for (const a of first.scenes) s.blockOf.set(a.scene.id, Number.isInteger(a.scene.section) ? (s.sections[a.scene.section] || {}).at : (tokens[a.start] || {}).block);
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
    const b = (s.tokens[ti] || {}).block;
    return s.sections.find((sec) => b >= sec.at && b < sec.end) || null;
  };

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
    autoMake(ti);
  }

  function autoMake(ti) {
    const sec = sectionOf(ti);
    const ai = aiConfig();
    const max = settings.get('maxLevel');
    if (!max) return; // "simple, no AI": pictures only when a part is upgraded by hand
    if (!sec || !ai || s.stopped || s.plan.source === 'prepared') return;
    // Inside a Claude page the first request shows a permission prompt, which belongs on a
    // press of "Upgrade"; after one answer has come back, pictures are made by themselves.
    if (ai.provider === 'claude-account' && !accountAnswered) return;
    const want = (k) => s.sections[k] && !s.ai.has(k) && !s.failed.has(k) && !s.busy.has(k);
    const request = { mode: 'upTo', level: max };
    if (want(sec.k)) make(sec.k, request, true).then(() => { if (want(sec.k + 1)) make(sec.k + 1, request, true); });
    else if (!s.busy.has(sec.k) && want(sec.k + 1)) make(sec.k + 1, request, true);
  }

  function make(k, request, auto) {
    const ai = aiConfig();
    if (!ai) return Promise.resolve();
    const id = s.id;
    const isHere = () => (sectionOf(s.ti) || {}).k === k;
    if (isHere()) els.note.hidden = true;
    making.start(k, request.level, s.sections.length);
    const job = makeScene({ section: s.sections[k], request, ai, signal: s.abort.signal })
      .then(({ scene, usage, cached }) => {
        if (id !== s.id) return;
        if (usage) {
          const u = settings.get('aiUsed') || { input: 0, output: 0 };
          settings.set('aiUsed', { input: u.input + (usage.input || 0), output: u.output + (usage.output || 0) });
          learnOutput(request.level, usage.output);
        }
        making.end(k, !cached); // a saved picture says nothing about how long making one takes
        if (ai.provider === 'claude-account') accountAnswered = true;
        s.ai.set(k, scene);
        problem({ clear: 'ai' });
        rebuild();
        at(s.ti);
      })
      .catch((e) => {
        if (id !== s.id) return;
        making.end(k, false);
        if (auto) s.failed.add(k);
        if (e && (e.kind === 'key' || e.kind === 'quota')) s.stopped = true; // don't keep knocking on a closed door
        const msg = errorText(e, ai.provider);
        if (msg) problem({ code: 'ai', detail: msg + (e && e.message && e.message !== msg ? ' (' + e.message + ')' : '') });
        if (msg && (!auto || isHere())) note(msg, false);
        else if (isHere()) els.note.hidden = true;
      })
      .finally(() => { if (id === s.id) { s.busy.delete(k); redrawBar(); changed(); } });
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
  let accountAnswered = false; // has "my Claude account" answered once in this visit?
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
      go.textContent = t('openSettings');
      go.addEventListener('click', openSettings);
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

  /** The AI settings changed: allow automatic pictures again. */
  function settingsChanged() {
    s.stopped = false;
    s.failed.clear();
    if (s.anchored) at(s.ti);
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
    aiConfig,
    make: (k) => make(k, { mode: 'upTo', level: settings.get('maxLevel') }, true),
    preparing(on) { s.preparing = on; redrawBar(); },
  };

  return { load, clear, at, settingsChanged, redrawBar, making, api, note: (text) => note(text, true), get state() { return s; } };
}
