// The picture menu, a button in the top bar: everything about the pictures that used to sit
// above the picture (so the picture half shows only the picture's name and the picture).
// It shows where the current picture came from and its level with the Upgrade button, how
// much to put into the pictures, "prepare all pictures ahead" with its time and cost, and
// the progress while pictures are made. While pictures are being made, the button shows a
// small percentage so the person sees it without opening the menu.

import { el, openSheet } from '../reader/ui/sheet.js';
import { t } from '../reader/i18n/i18n.js';
import { levelChoices } from './start-levels.js';

/**
 * @param {object} o
 * @param {HTMLButtonElement} o.button   the top-bar button
 * @param {HTMLElement} o.badge          the small percentage on the button
 * @param {HTMLElement} o.hold           where the shared parts wait while the menu is closed
 * @param {HTMLElement[]} o.parts        source line, level bar, progress (moved into the menu)
 * @param {HTMLElement} o.progress       the progress box (its bar fills while pictures are made)
 * @param {() => HTMLElement[]} o.prepare  "prepare all ahead" lines, or none
 * @param {() => void} o.openSettings
 * @param {() => void} [o.onLevel]       the amount to put into pictures changed
 * @param {() => void} [o.onCheck]       opens the "check pictures" window
 */
export function initPicsMenu({ button, badge, hold, parts, progress, prepare, openSettings, onLevel, onCheck }) {
  let redraw = null;

  function open() {
    const box = el('div', { class: 'prep-sheet pics-menu' });
    const extra = el('div', { class: 'pics-extra' });
    const fill = () => {
      extra.textContent = '';
      extra.append(el('h3', { text: t('startLevelsTitle') }),
        ...levelChoices({ openSettings, name: 'menuLevel', onPick: () => { if (onLevel) onLevel(); setTimeout(fill, 0); } }).filter(Boolean),
        ...prepare(),
        onCheck ? el('button', { class: 'btn small-btn diag-link', text: t('diagOpen'), onclick: onCheck }) : null);
    };
    box.append(...parts, extra);
    fill();
    redraw = fill;
    openSheet(t('picsMenu'), box, () => { redraw = null; hold.append(...parts); });
  }

  button.addEventListener('click', open);

  // The percentage on the button follows the progress bar's fill.
  const fillEl = progress.querySelector('.v-prog-fill');
  const show = () => {
    const busy = !progress.hidden;
    button.classList.toggle('busy', busy);
    const pct = Math.round(parseFloat(fillEl.style.width) || 0);
    badge.hidden = !busy;
    badge.textContent = busy ? pct + '%' : '';
  };
  new MutationObserver(show).observe(progress, { attributes: true, subtree: true, attributeFilter: ['hidden', 'style'] });
  show();

  return { open, refresh: () => { if (redraw) redraw(); } };
}
