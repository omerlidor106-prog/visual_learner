// "Prepare all pictures ahead": instead of making each part's picture just before the
// reading gets there, the AI makes them all first, so the reading never waits.
// When a text opens (pasted, chosen from a file or the sample), a window asks how much to
// put into the pictures (the level choice, js/app/start-levels.js) and, when an AI is
// connected, offers to prepare them all, with about how long it takes and about how much
// it costs (js/ai/cost.js); pictures saved before are free and not counted. While it runs, the bar under the picture shows how many are done, the time
// left and a Stop button; the reading can start at any time. Parts start from the one
// being read. pictures.js does the actual making (its `api`).

import { el, openSheet, closeSheet } from '../reader/ui/sheet.js';
import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';
import { estimateCost, modelFor } from '../ai/generator.js';
import { batchLeft, timeText } from './making.js';
import { levelChoices } from './start-levels.js';

const COMPANY = { anthropic: 'Anthropic', openai: 'OpenAI', gemini: 'Google' };

/** "about 4 cents" / "about $1.20" / "less than a cent" */
export function moneyText(dollars) {
  if (dollars < 0.01) return t('costUnderCent');
  if (dollars < 1) return t('costCents', Math.round(dollars * 100));
  return t('costDollars', dollars.toFixed(2));
}

/** @param {{ pictures: { api, making, note: (text: string) => void }, openSettings: () => void }} o */
export function initPrepare({ pictures, openSettings }) {
  const api = pictures.api;
  let run = null; // { id, total, done, failed, stop }

  const todo = () => api.sections.filter((sec) => !api.has(sec.k) && !api.busy(sec.k));
  const level = () => settings.get('maxLevel');
  const atOnce = (ai) => (ai.provider === 'claude-account' ? 1 : 2);
  const usable = () => api.sections.length && !api.prepared && level() > 0 && api.aiConfig();

  /** A text opened: ask how much to put into its pictures, and offer to prepare them all. */
  function offer() {
    if (run && run.id === api.id) return;
    if (!api.sections.length || api.prepared) return;
    const box = el('div', { class: 'prep-sheet' });
    const draw = () => {
      box.textContent = '';
      box.append(...levelChoices({ openSettings, name: 'prepLevel', onPick: () => setTimeout(draw, 0) }).filter(Boolean),
        ...(usable() && todo().length ? body() : [el('div', { class: 'row' },
          el('button', { class: 'btn primary', text: t('prepRead'), onclick: closeSheet }))]));
    };
    draw();
    openSheet(t('startLevelsTitle'), box, () => {});
  }

  function body() {
    const ai = api.aiConfig();
    const list = todo();
    const request = { mode: 'upTo', level: level() };
    const secs = batchLeft(list.length, request.level, atOnce(ai));
    const ready = api.sections.length - list.length;
    const cost = estimateCost(list, request, ai.provider === 'claude-account' ? '' : modelFor(ai, request.level));
    const company = COMPANY[ai.provider] || ai.provider;
    const lines = [
      t('prepParts', list.length, timeText(secs)),
      ai.provider === 'claude-account' ? t('prepCostAccount')
        : cost.dollars === null ? t('prepCostUnknown') : t('prepCost', moneyText(cost.dollars), company),
    ];
    if (ready) lines.push(t('prepSaved', ready));
    return [
      el('h3', { text: t('prepTitle') }),
      ...lines.map((x) => el('p', { text: x })),
      el('p', { class: 'note', text: t('prepNote') }),
      el('div', { class: 'row' },
        el('button', { class: 'btn primary', text: t('prepGo'), onclick: () => { closeSheet(); start(); } }),
        el('button', { class: 'btn', text: t('prepLater'), onclick: closeSheet }))];
  }

  async function start() {
    const ai = api.aiConfig();
    if (!ai || (run && run.id === api.id)) return;
    const list = todo();
    if (!list.length) return;
    const lvl = level();
    // nearest first: from the part being read to the end, then the parts before it
    const here = api.here;
    list.sort((a, b) => ((a.k - here + 1e6) % 1e6) - ((b.k - here + 1e6) % 1e6));
    const me = { id: api.id, total: list.length, done: 0, failed: 0, stop: false };
    run = me;
    api.preparing(true);
    const show = () => { if (run === me) pictures.making.batch({ total: me.total, done: me.done, level: lvl, atOnce: atOnce(ai) }); };
    show();
    const next = async () => {
      while (!me.stop && me.id === api.id && list.length && !api.stopped) {
        const sec = list.shift();
        if (api.has(sec.k)) { me.done++; show(); continue; }
        if (api.busy(sec.k)) { list.push(sec); await new Promise((r) => setTimeout(r, 1500)); continue; }
        await api.make(sec.k);
        if (!api.has(sec.k)) me.failed++;
        me.done++;
        show();
      }
    };
    await Promise.all(Array.from({ length: atOnce(ai) }, next));
    if (run !== me) return;
    run = null;
    pictures.making.batch(null);
    if (me.id === api.id) {
      api.preparing(false);
      if (me.failed) pictures.note(t('prepSomeFailed', me.failed));
    }
  }

  function stop() {
    if (!run) return;
    run.stop = true;
    run = null;
    pictures.making.batch(null);
    api.preparing(false);
  }

  /** A new text or the start screen: forget the batch (its jobs were cancelled with the text). */
  function reset() {
    if (run) run.stop = true;
    run = null;
  }

  return { offer, start, stop, reset, get running() { return !!run; } };
}
