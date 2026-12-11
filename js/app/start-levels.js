// On the start screen, before any text: how much to put into the pictures. The choices
// are "simple, no AI" (level 0) and levels 1 to 4; it is the same setting as the highest
// level in Settings. Under the choices: about how long a picture takes at that level,
// and which AI will make it (or a button to connect one).

import { el } from '../reader/ui/sheet.js';
import { settings } from '../reader/store/settings.js';
import { t } from '../reader/i18n/i18n.js';
import { providerById, resolveProvider } from '../ai/generator.js';
import { LEVEL_NAMES } from './strings.js';
import { estimate } from './making.js';

/** @param {{ box: HTMLElement, openSettings: () => void }} o */
export function initStartLevels({ box, openSettings }) {
  function draw() {
    const lv = settings.get('maxLevel');
    const names = ['level0', ...LEVEL_NAMES];
    const choice = (i) => el('label', { class: 'choice' },
      el('input', { type: 'radio', name: 'startLevel', value: String(i), checked: lv === i, onchange: () => settings.set('maxLevel', i) }),
      el('span', { text: i ? `${i} · ${t(names[i])}` : t(names[0]) }));

    const p = providerById(resolveProvider(settings.get('aiProvider')));
    const keys = settings.get('aiKeys') || {};
    const ready = p && (!p.needsKey || keys[p.id]);
    let who = null;
    if (lv > 0) {
      if (!ready) who = el('p', { class: 'ai-note' }, t('startAiNone') + ' ', el('button', { class: 'btn small-btn', text: t('openSettings'), onclick: openSettings }));
      else who = el('p', { class: 'ai-note', text: p.needsKey ? t('startAiKey', t('prov_' + p.id.replace(/-/g, '_'))) : t('startAiAccount') });
    }
    box.textContent = '';
    box.append(
      el('h2', { text: t('startLevelsTitle') }),
      el('div', { class: 'choices', role: 'radiogroup', 'aria-label': t('startLevelsTitle') }, ...[0, 1, 2, 3, 4].map(choice)),
      el('p', { class: 'ai-note', text: lv > 0 ? t('startTime', estimate(lv)) : t('startTime0') }),
      who,
      el('p', { class: 'ai-note', text: t('startLevelsNote') }),
    );
  }
  draw();
  return { draw };
}
