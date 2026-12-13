// Making the AI pictures for the whole text, in the background.
// Once a text opens and Gemini is connected (and the picture level isn't "simple only"),
// every part that has no AI picture yet is made, one after another and a few at a time,
// always the missing part nearest to where the reading is now (ahead first, then the parts
// before it), so the reading rarely meets a part that isn't ready. It keeps going by itself
// until every part is done (Omer, Dec 12: "start now" built two pictures and stopped).
// It stops on Stop, when the key is refused, when today's free allowance is used up, or
// when a paid key reaches the month's spending limit; pictures.js says why.
// The picture menu shows the progress with Stop, or, after a Stop, offers to go on, with
// about how long it takes and, for a paid key, about how much it costs (js/ai/cost.js).
// "Prepare all, then start" on the start screen uses the same run, with a waiting screen
// (prep-screen.js) that shows its progress. pictures.js does the actual making (its `api`).
// Dec 13 (Omer's phone: the build stopped halfway and nothing said so): while it runs the
// screen is kept on (keep-awake.js); when nothing has moved for STUCK_SECS (no request sent
// or answered, no known wait) the run is marked stuck: the waiting screen, the picture menu
// and the red sign say so and offer "try again", which cancels what hangs and asks afresh.
// Parts that failed for a reason that may pass (connection, no answer in time, Google busy)
// are tried again by themselves when the connection or the page comes back.

import { el, closeSheet } from '../reader/ui/sheet.js';
import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';
import { estimateCost, modelFor, paceFor } from '../ai/generator.js';
import { batchLeft, timeText } from './making.js';
import { keepAwake, release } from './keep-awake.js';

/** No request sent or answered for this long (known waits excluded) = stuck. A single request
 * gives up by itself after at most about 90 s (js/ai/limits.js timeLimit), so this is the
 * safety net for anything else. Changeable for tests. */
export const STUCK = { secs: 100, every: 5 };

/** "about 4 cents" / "about $1.20" / "less than a cent" */
export function moneyText(dollars) {
  if (dollars < 0.01) return t('costUnderCent');
  if (dollars < 1) return t('costCents', Math.round(dollars * 100));
  return t('costDollars', dollars.toFixed(2));
}

/** @param {{ pictures: { api, making, note: (text: string) => void }, problems?: { set, clear } }} o */
export function initPrepare({ pictures, problems }) {
  const api = pictures.api;
  let run = null; // { id, total, done, failed, stop, watchers }
  let stoppedByHand = -1; // the text id where the person pressed Stop (no automatic restart there)

  const taken = new Set(); // parts a worker of the current run is making right now
  const missing = () => api.sections.filter((sec) => !api.has(sec.k) && !api.busy(sec.k) && !api.failed(sec.k) && !taken.has(sec.k));
  const level = () => settings.get('maxLevel');
  const usable = () => api.sections.length && !api.prepared && level() > 0 && api.aiConfig();
  const pace = (ai) => paceFor(ai, modelFor(ai, level()));

  /** The missing part nearest to the reading: from the part being read to the end, then the ones before it. */
  function nearest() {
    const list = missing();
    if (!list.length) return null;
    const here = api.here;
    const n = api.sections.length;
    return list.reduce((best, sec) => (((sec.k - here + n) % n) < ((best.k - here + n) % n) ? sec : best));
  }

  /** The menu's lines: nothing while it runs (the progress shows), else an offer to make the rest. */
  function menuPart() {
    if (run && run.id === api.id) return [];
    const list = missing();
    return usable() && list.length ? body(list) : [];
  }

  function body(list) {
    const ai = api.aiConfig();
    const request = { mode: 'upTo', level: level() };
    const p = pace(ai);
    const secs = batchLeft(list.length, request.level, p.atOnce, 0, p.gap);
    const ready = api.sections.length - list.length;
    const lines = [t('prepParts', list.length, timeText(secs))];
    if (ai.paid) {
      const cost = estimateCost(list, request, modelFor(ai, request.level));
      lines.push(cost.dollars === null ? t('prepCostUnknown') : t('prepCost', moneyText(cost.dollars)));
    } else if (ai.provider === 'gemini') lines.push(t('prepCostFree'));
    if (ready) lines.push(t('prepSaved', ready));
    return [
      el('h3', { text: t('prepTitle') }),
      ...lines.map((x) => el('p', { text: x })),
      el('div', { class: 'row' },
        el('button', { class: 'btn primary', text: t('prepGo'), onclick: () => { closeSheet(); start(); } }))];
  }

  /**
   * Make every missing picture. opts.onStep({ total, done, level, atOnce, gap }) after each one.
   * A second call while it runs joins the same run. Resolves with { failed, stopped } when it
   * ends (at once when nothing is missing).
   */
  function start(opts = {}) {
    const ai = api.aiConfig();
    if (!usable() || !ai) return Promise.resolve({ failed: 0, stopped: false });
    if (run && run.id === api.id) {
      if (opts.onStep) { run.watchers.push(opts.onStep); opts.onStep(now(run)); }
      return run.done$;
    }
    if (!missing().length) return Promise.resolve({ failed: 0, stopped: false });
    if (stoppedByHand === api.id) stoppedByHand = -1;
    const lvl = level();
    const p = pace(ai);
    const me = { id: api.id, parts: new Set(missing().map((sec) => sec.k)), stop: false, level: lvl, pace: p,
      stuck: false, watchers: opts.onStep ? [opts.onStep] : [] };
    run = me;
    api.preparing(true);
    keepAwake('prepare');
    me.show = () => {
      if (run !== me) return;
      const step = now(me);
      pictures.making.batch(step);
      for (const f of me.watchers) f(step);
    };
    me.show();
    me.timer = setInterval(() => watch(me), STUCK.every * 1000);
    const worker = async () => {
      while (!me.stop && me.id === api.id && !api.stopped && api.aiConfig()) {
        const sec = nearest();
        if (!sec) return;
        taken.add(sec.k);
        try { await api.make(sec.k); } finally { taken.delete(sec.k); }
        if (me.stop || me.id !== api.id) return;
        unstick(me);
        me.show();
      }
    };
    me.workers = p.atOnce;
    me.done$ = new Promise((resolve) => { me.resolve = resolve; });
    for (let i = 0; i < p.atOnce; i++) startWorker(me, worker);
    me.worker = worker;
    return me.done$;
  }

  /** Workers run until nothing is left; when the last one ends, the run ends. */
  function startWorker(me, worker) {
    worker().catch(() => {}).finally(() => { if (--me.workers === 0) finish(me); });
  }

  function finish(me) {
    clearInterval(me.timer);
    unstick(me);
    if (run !== me) { me.resolve({ failed: failedOf(me), stopped: true }); return; }
    run = null;
    release('prepare');
    pictures.making.batch(null);
    const failed = failedOf(me);
    if (me.id === api.id) {
      api.preparing(false);
      if (failed && !api.stopped) pictures.note(t('prepSomeFailed', failed));
    }
    me.resolve({ failed, stopped: api.stopped });
  }

  const failedOf = (me) => [...me.parts].filter((k) => api.failed(k) && !api.busy(k)).length;
  const doneOf = (me) => [...me.parts].filter((k) => api.has(k) || (api.failed(k) && !api.busy(k))).length;
  const now = (me) => ({ total: me.parts.size, done: doneOf(me), failed: failedOf(me), stuck: me.stuck,
    level: me.level, atOnce: me.pace.atOnce, gap: me.pace.gap });

  /** Every few seconds while it runs: has anything moved lately? */
  function watch(me) {
    if (run !== me || me.stop) return;
    if (typeof document !== 'undefined' && document.hidden) return; // a hidden page waits for the screen (js/ai/limits.js waitBack); that is not stuck
    const still = api.anyBusy && Date.now() - Math.max(api.moved, shownAt) > STUCK.secs * 1000;
    if (still && !me.stuck) {
      me.stuck = true;
      if (problems) problems.set('stuck', 'probStuck', '', { key: 'stuckRetry', run: () => retry() });
      me.show();
    } else if (!still) unstick(me);
  }

  function unstick(me) {
    if (!me.stuck) return;
    me.stuck = false;
    if (problems) problems.clear('stuck');
    if (run === me) me.show();
  }

  /**
   * "Try again": cancel whatever hangs and ask again, and ask again for parts that failed.
   * Joins the running build when there is one, else starts a new one.
   */
  function retry(opts = {}) {
    if (stoppedByHand === api.id) stoppedByHand = -1;
    api.retry({ all: true });
    const me = run && run.id === api.id ? run : null;
    if (!me) return start(opts);
    if (opts.onStep && !me.watchers.includes(opts.onStep)) { me.watchers.push(opts.onStep); }
    for (const sec of missing()) me.parts.add(sec.k);
    unstick(me);
    // workers that ended because nothing was left come back for the parts now open again
    while (me.workers < me.pace.atOnce) { me.workers++; startWorker(me, me.worker); }
    me.show();
    return me.done$;
  }

  /** The connection or the page came back: parts that failed on the way are asked for again. */
  function comeBack() {
    if (typeof document !== 'undefined' && (document.hidden || navigator.onLine === false)) return;
    if (!usable() || stoppedByHand === api.id || api.stopped) return;
    const again = api.sections.filter((sec) => ['net', 'slow', 'busy', 'quota'].includes(api.failedWhy(sec.k)));
    if (!again.length) return;
    api.retry();
    if (run && run.id === api.id) {
      for (const sec of again) run.parts.add(sec.k);
      while (run.workers < run.pace.atOnce) { run.workers++; startWorker(run, run.worker); }
      run.show();
    } else start();
    pictures.note(t('netBack'));
  }
  let shownAt = 0; // when the page last came back on screen
  if (typeof window !== 'undefined') {
    window.addEventListener('online', comeBack);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) shownAt = Date.now(); comeBack(); });
  }

  /** Start by itself after a text opens or the settings change, unless the person pressed Stop here. */
  function auto() {
    if (stoppedByHand === api.id) return;
    start();
  }

  function stop() {
    if (!run) return;
    stoppedByHand = run.id;
    end(run);
    pictures.making.batch(null);
    api.preparing(false);
  }

  /** A new text or the start screen: forget the run (its jobs were cancelled with the text). */
  function reset() {
    if (run) end(run);
  }

  function end(me) {
    me.stop = true;
    clearInterval(me.timer);
    unstick(me);
    run = null;
    release('prepare');
  }

  return { menuPart, start, auto, stop, reset, retry, comeBack,
    get running() { return !!run && run.id === api.id; }, get stuck() { return !!run && run.stuck; } };
}
