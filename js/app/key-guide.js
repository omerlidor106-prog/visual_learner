// How to get a free Gemini key and connect it, in three short steps (Omer, Dec 12: he
// opened AI Studio, found a key already made, and didn't know what to do there).
// keyGuide() builds the steps: a button that opens AI Studio's key page, a field to paste
// the key, and "connect", which first checks with Google that the key works and only then
// saves it. openKeyGuide() shows it as a panel. welcomeOnce() shows it once, as a friendly
// welcome, on the first visit without a key; after that the red sign in the top bar says
// "no key connected" and opens the same steps.

import { el, openSheet, closeSheet } from '../reader/ui/sheet.js';
import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';
import { providerById, resolveProvider, testConnection } from '../ai/generator.js';
import { errorText } from './pictures.js';

const SEEN = 'visual-learner.key-welcome.v1';
const gemini = () => providerById('gemini');

/** Is a Gemini key saved? */
export const hasKey = () => !!(settings.get('aiKeys') || {}).gemini;

/** @param {{ welcome?: boolean, onDone?: () => void }} [o] */
export function keyGuide({ welcome = false, onDone } = {}) {
  const p = gemini();
  const field = el('input', { class: 'text', type: 'text', autocomplete: 'off', spellcheck: 'false', dir: 'ltr',
    placeholder: t('aiKeyPh'), 'aria-label': t('aiKey'), value: (settings.get('aiKeys') || {}).gemini || '' });
  const out = el('p', { class: 'kg-out', role: 'status' });
  const done = el('div', { class: 'kg-done', hidden: true });

  const paste = navigator.clipboard && navigator.clipboard.readText
    ? el('button', { class: 'btn', type: 'button', text: t('kgPaste'), onclick: async () => {
      try { field.value = (await navigator.clipboard.readText()).trim(); } catch (e) { field.focus(); }
    } })
    : null;

  const connect = el('button', { class: 'btn primary', type: 'button', text: t('kgConnect'), onclick: async () => {
    const key = field.value.trim();
    out.classList.remove('bad');
    if (!key) { out.textContent = t('kgEmpty'); out.classList.add('bad'); field.focus(); return; }
    connect.disabled = true;
    out.textContent = t('aiTesting');
    try {
      // Gemini itself; with ?tryout=1 the stand-in answers instead, so the whole path can be tried without a key
      await testConnection({ provider: resolveProvider(settings.get('aiProvider')), key, paid: !!settings.get('aiPaid') });
      settings.set('aiKeys', { ...settings.get('aiKeys'), gemini: key });
      out.textContent = '';
      done.hidden = false;
      form.hidden = true;
    } catch (e) {
      // a key that Google refused is not saved; a busy minute or a network hiccup may be worth one more try
      out.textContent = e && e.kind === 'key' ? t('kgBadKey') : errorText(e) || t('aiErrBad');
      out.classList.add('bad');
    }
    connect.disabled = false;
  } });
  field.addEventListener('keydown', (e) => { if (e.key === 'Enter') connect.click(); });

  const form = el('div', { class: 'kg-form' },
    el('div', { class: 'row' }, field, paste), el('div', { class: 'row' }, connect), out);
  done.append(el('p', { class: 'kg-ok' }, el('span', { class: 'ok-check', 'aria-hidden': 'true', text: '✓' }), ' ' + t('kgOk')),
    el('button', { class: 'btn primary', type: 'button', text: t('kgStart'), onclick: () => { closeSheet(); if (onDone) onDone(); } }));

  const steps = el('ol', { class: 'kg-steps' },
    el('li', {}, el('p', { text: t('kgStep1') }),
      el('a', { class: 'btn primary kg-open', href: p.keyPage, target: '_blank', rel: 'noopener noreferrer', text: t('kgOpen') })),
    el('li', {}, el('p', { text: t('kgStep2') }), el('p', { class: 'kg-warn', text: t('kgNoBilling') })),
    el('li', {}, el('p', { text: t('kgStep3') }), form, done));

  return el('div', { class: 'key-guide' },
    welcome ? el('p', { class: 'kg-intro', text: t('kgWelcome') }) : null,
    el('p', { class: 'kg-free', text: t('kgFree') }),
    steps,
    welcome ? el('button', { class: 'btn kg-later', type: 'button', text: t('kgLater'), onclick: closeSheet }) : null);
}

/** The steps as a panel. */
export function openKeyGuide(onDone) {
  openSheet(t('kgTitle'), keyGuide({ onDone }));
}

/** First visit without a key (and not the try-out): a friendly welcome with the steps, once. */
export function welcomeOnce({ skip }) {
  let seen = false;
  try { seen = !!localStorage.getItem(SEEN); } catch (e) { /* storage blocked: show it */ }
  if (seen || skip()) return false;
  try { localStorage.setItem(SEEN, '1'); } catch (e) { /* nothing to keep it in */ }
  openSheet(t('kgWelcomeTitle'), keyGuide({ welcome: true }));
  return true;
}
