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

import { el, closeSheet } from '../reader/ui/sheet.js';
import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';
import { estimateCost, modelFor, paceFor } from '../ai/generator.js';
import { batchLeft, timeText } from './making.js';

/** "about 4 cents" / "about $1.20" / "less than a cent" */
export function moneyText(dollars) {
  if (dollars < 0.01) return t('costUnderCent');
  if (dollars < 1) return t('costCents', Math.round(dollars * 100));
  return t('costDollars', dollars.toFixed(2));
}

/** @param {{ pictures: { api, making, note: (text: string) => void } }} o */
export function initPrepare({ pictures }) {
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
    const me = { id: api.id, total: missing().length, done: 0, failed: 0, stop: false, level: lvl, pace: p,
      watchers: opts.onStep ? [opts.onStep] : [] };
    run = me;
    api.preparing(true);
    const show = () => {
      if (run !== me) return;
      const step = now(me);
      pictures.making.batch(step);
      for (const f of me.watchers) f(step);
    };
    show();
    const worker = async () => {
      while (!me.stop && me.id === api.id && !api.stopped && api.aiConfig()) {
        const sec = nearest();
        if (!sec) return;
        taken.add(sec.k);
        try { await api.make(sec.k); } finally { taken.delete(sec.k); }
        if (me.stop || me.id !== api.id) return;
        if (!api.has(sec.k)) me.failed++;
        me.done++;
        show();
      }
    };
    me.done$ = Promise.all(Array.from({ length: p.atOnce }, worker)).then(() => {
      if (run !== me) return { failed: me.failed, stopped: true };
      run = null;
      pictures.making.batch(null);
      if (me.id === api.id) {
        api.preparing(false);
        if (me.failed && !api.stopped) pictures.note(t('prepSomeFailed', me.failed));
      }
      return { failed: me.failed, stopped: api.stopped };
    });
    return me.done$;
  }

  const now = (me) => ({ total: me.total, done: me.done, level: me.level, atOnce: me.pace.atOnce, gap: me.pace.gap });

  /** Start by itself after a text opens or the settings change, unless the person pressed Stop here. */
  function auto() {
    if (stoppedByHand === api.id) return;
    start();
  }

  function stop() {
    if (!run) return;
    stoppedByHand = run.id;
    run.stop = true;
    run = null;
    pictures.making.batch(null);
    api.preparing(false);
  }

  /** A new text or the start screen: forget the run (its jobs were cancelled with the text). */
  function reset() {
    if (run) run.stop = true;
    run = null;
  }

  return { menuPart, start, auto, stop, reset, get running() { return !!run && run.id === api.id; } };
}
