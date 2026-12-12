// The settings rows for the AI that makes pictures (Google Gemini, with the person's own key):
// the key with a button that opens the steps for getting and connecting a free one (key-guide.js), the model, a switch "my key is paid" with the
// month's spending limit and how much was spent so far, a connection test, the highest
// level to make by itself (0 = simple pictures only), and deleting the saved pictures.
// The key stays in this device's storage and goes only to Google.

import { el } from '../reader/ui/sheet.js';
import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';
import { providerById, resolveProvider, testConnection, clearCache, spentThisMonth } from '../ai/generator.js';
import { LEVEL_NAMES } from './strings.js';
import { errorText } from './pictures.js';
import { openKeyGuide } from './key-guide.js';

/** @param {() => void} redraw  draws the settings panel again (after a choice changes what is shown) */
export function aiSettingsRows(redraw) {
  const p = providerById(resolveProvider(settings.get('aiProvider')));
  const rows = [el('h3', { class: 'label', text: t('setAi') })];
  // in the try-out the steps' "connect" is answered by the stand-in, so they can be tried end to end
  if (p.id === 'tryout') rows.push(el('p', { class: 'ai-note', text: t('aiTryoutNote') }), testRow(p),
    el('button', { class: 'btn key-link', type: 'button', text: t('probFix'), onclick: () => openKeyGuide() }));
  else rows.push(...keyRows(p), ...paidRows(redraw));

  const lv = settings.get('maxLevel');
  rows.push(el('fieldset', { class: 'field' }, el('legend', { class: 'label', text: t('setMaxLevel') }),
    el('div', { class: 'choices' }, ...['level0', ...LEVEL_NAMES].map((name, i) => el('label', { class: 'choice' },
      el('input', { type: 'radio', name: 'maxLevel', value: String(i), checked: lv === i, onchange: () => settings.set('maxLevel', i) }),
      el('span', { text: i ? `${i} · ${t(name)}` : t(name) })))),
    el('p', { class: 'ai-note', text: t('maxLevelNote') })));

  const used = settings.get('aiUsed') || { input: 0, output: 0 };
  const done = el('span', { class: 'ai-note' });
  rows.push(el('div', { class: 'field' },
    el('p', { class: 'ai-note', text: t('aiSpent', used.input.toLocaleString(), used.output.toLocaleString()) }),
    el('div', { class: 'row' }, el('button', { class: 'btn', text: t('aiForget'), onclick: async () => { await clearCache(); done.textContent = t('aiForgot'); } }), done)));
  return rows;
}

function keyRows(p) {
  const keys = settings.get('aiKeys') || {};
  const models = settings.get('aiModels') || {};
  const key = el('input', { class: 'text', type: 'password', autocomplete: 'off', spellcheck: 'false', dir: 'ltr',
    placeholder: t('aiKeyPh'), value: keys[p.id] || '', 'aria-label': t('aiKey'),
    onchange: (e) => settings.set('aiKeys', { ...settings.get('aiKeys'), [p.id]: e.target.value.trim() }) });
  const model = el('input', { class: 'text', type: 'text', autocomplete: 'off', spellcheck: 'false', dir: 'ltr',
    placeholder: p.defaultModel, value: models[p.id] || '', 'aria-label': t('aiModel'),
    onchange: (e) => settings.set('aiModels', { ...settings.get('aiModels'), [p.id]: e.target.value.trim() }) });
  return [
    el('div', { class: 'field' }, el('span', { class: 'label', text: t('aiKey') }), key,
      el('button', { class: 'btn key-link', type: 'button', text: t('probFix'), onclick: () => openKeyGuide() })),
    el('p', { class: 'ai-note', text: t('aiKeyNote') }),
    testRow(p),
    el('div', { class: 'field' }, el('span', { class: 'label', text: t('aiModel') }), model, el('p', { class: 'ai-note', text: t('aiModelHint') })),
  ];
}

/** "My key is paid" and, when it is, the month's spending limit and what was spent so far. */
function paidRows(redraw) {
  const paid = !!settings.get('aiPaid');
  const rows = [el('label', { class: 'choice ai-paid' },
    el('input', { type: 'checkbox', role: 'switch', checked: paid, onchange: (e) => { settings.set('aiPaid', e.target.checked); redraw(); } }),
    el('span', { text: t('aiPaid') }))];
  if (!paid) {
    rows.push(el('p', { class: 'ai-note', text: t('aiFreeNote') }));
    return rows;
  }
  const limit = el('input', { class: 'text ai-limit', type: 'number', min: '0', step: '0.5', inputmode: 'decimal', dir: 'ltr',
    value: String(settings.get('aiLimit')), 'aria-label': t('aiLimit'),
    onchange: (e) => { const v = parseFloat(e.target.value); settings.set('aiLimit', Number.isFinite(v) && v >= 0 ? v : 0); redraw(); } });
  rows.push(el('div', { class: 'field' }, el('span', { class: 'label', text: t('aiLimit') }), limit,
    el('p', { class: 'ai-note', text: t('aiSpentMonth', '$' + spentThisMonth().toFixed(2)) }),
    el('p', { class: 'ai-note', text: t('aiLimitNote') })));
  return rows;
}

function testRow(p) {
  const out = el('span', { class: 'ai-note', role: 'status' });
  const btn = el('button', { class: 'btn', text: t('aiTest'), onclick: async () => {
    btn.disabled = true;
    out.textContent = t('aiTesting');
    out.classList.add('busy-dots');
    try {
      const keys = settings.get('aiKeys') || {};
      const models = settings.get('aiModels') || {};
      await testConnection({ provider: p.id, key: keys[p.id], model: models[p.id], paid: !!settings.get('aiPaid') });
      out.textContent = '';
      out.append(el('span', { class: 'ok-check', 'aria-hidden': 'true', text: '✓' }), ' ', settings.get('aiPaid') ? t('aiTestOkPaid') : t('aiTestOk'));
    } catch (e) {
      out.textContent = errorText(e);
    }
    out.classList.remove('busy-dots');
    btn.disabled = false;
  } });
  return el('div', { class: 'row' }, btn, out);
}
