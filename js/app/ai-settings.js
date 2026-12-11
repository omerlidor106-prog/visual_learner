// The settings rows for the AI that makes pictures: which way to connect (the person's
// own Claude account inside a Claude page, or their own key for Claude, ChatGPT or
// Gemini elsewhere), the key and model, a connection test, the highest level to make
// without asking (0 = simple pictures only), how much was used so far, and deleting the saved pictures.
// Keys stay in this device's storage and go only to the company chosen.

import { el } from '../reader/ui/sheet.js';
import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';
import { offered, providerById, resolveProvider, testConnection, clearCache } from '../ai/generator.js';
import { LEVEL_NAMES } from './strings.js';
import { errorText } from './pictures.js';

const label = (id) => t('prov_' + id.replace(/-/g, '_'));

/** @param {() => void} redraw  draws the settings panel again (after a choice changes what is shown) */
export function aiSettingsRows(redraw) {
  const chosen = resolveProvider(settings.get('aiProvider'));
  const choice = (value, text) => el('label', { class: 'choice' },
    el('input', { type: 'radio', name: 'aiProvider', value, checked: chosen === value,
      onchange: () => { settings.set('aiProvider', value); redraw(); } }),
    el('span', { text }));

  const rows = [
    el('fieldset', { class: 'field' }, el('legend', { class: 'label', text: t('setAi') }),
      el('div', { class: 'choices' }, choice('none', t('aiNone')), ...offered().map((p) => choice(p.id, label(p.id))))),
  ];

  const p = providerById(chosen);
  if (p && p.needsKey) rows.push(...keyRows(p));
  else if (p) rows.push(el('p', { class: 'ai-note', text: t('aiAccountNote') }), testRow(p));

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
      el('a', { class: 'key-link', href: p.keyPage, target: '_blank', rel: 'noopener noreferrer', text: t('aiGetKey') })),
    el('div', { class: 'field' }, el('span', { class: 'label', text: t('aiModel') }), model, el('p', { class: 'ai-note', text: t('aiModelHint') })),
    el('p', { class: 'ai-note', text: t('aiKeyNote') }),
    testRow(p),
  ];
}

function testRow(p) {
  const out = el('span', { class: 'ai-note', role: 'status' });
  const btn = el('button', { class: 'btn', text: t('aiTest'), onclick: async () => {
    btn.disabled = true;
    out.textContent = t('aiTesting');
    try {
      const keys = settings.get('aiKeys') || {};
      const models = settings.get('aiModels') || {};
      await testConnection({ provider: p.id, key: keys[p.id], model: models[p.id] });
      out.textContent = t('aiTestOk');
    } catch (e) {
      out.textContent = errorText(e, p.id);
    }
    btn.disabled = false;
  } });
  return el('div', { class: 'row' }, btn, out);
}
