// What the screen shows once a text is open: the text only, both halves, or the picture
// only. The other half keeps going while hidden (the reading goes on, and the pictures
// keep following it), so switching back finds everything in place. The choice is kept
// on this device. Before a text is open the start screen gets the whole width (css).

import { settings } from '../reader/store/settings.js';

const VIEWS = ['text', 'both', 'pics'];

/** @param {{ group: HTMLElement }} o  the #viewSwitch group with one button per view */
export function initView({ group }) {
  const apply = (v) => {
    if (!VIEWS.includes(v)) v = 'both';
    document.body.dataset.view = v;
    for (const b of group.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.view === v));
  };
  group.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-view]');
    if (b) settings.set('view', b.dataset.view);
  });
  settings.onChange((k, v) => { if (k === 'view') apply(v); });
  apply(settings.get('view'));
}
