// The picture menu, a button in the top bar: everything about the pictures that used to sit
// above the picture (so the picture half shows only the picture's name and the picture).
// It shows where the current picture came from and its level with the Upgrade button, how
// much to put into the pictures, the progress (with Stop) while pictures are made in the
// background, and, after a Stop, an offer to make the rest with its time (and cost). While pictures are being made, the button shows a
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
 * @param {() => void} o.connectKey
 * @param {() => void} [o.onLevel]       the amount to put into pictures changed
 * @param {() => HTMLElement} [o.footer] shown last ("save a report to send")
 */
export function initPicsMenu({ button, badge, hold, parts, progress, prepare, connectKey, onLevel, footer }) {
  let redraw = null;

  function open() {
    const box = el('div', { class: 'prep-sheet pics-menu' });
    const extra = el('div', { class: 'pics-extra' });
    const fill = () => {
      extra.textContent = '';
      extra.append(el('h3', { text: t('startLevelsTitle') }),
        ...levelChoices({ connectKey, name: 'menuLevel', onPick: () => { if (onLevel) onLevel(); setTimeout(fill, 0); } }).filter(Boolean),
        ...prepare());
      if (footer) extra.append(footer());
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
