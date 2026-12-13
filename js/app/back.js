// The way back (Omer, Dec 13: "a Back button is missing in all kinds of states, among them
// the build screen"). One step back closes, in this order: an open question box, an open
// panel, the waiting screen while pictures are made (back to the start screen with the same
// text), an open text (back to the start screen), a text waiting on the start screen.
// The phone's own Back button does the same: while there is somewhere to go back to, the page
// keeps one extra entry in the browser's history, so Back lands here instead of leaving the
// app. When there is nowhere left to go back to, Back leaves as usual. The visible buttons
// (the arrow on the app's name, "Back" on the waiting screen) call back() too.

import { closeSheet, isSheetOpen } from '../reader/ui/sheet.js';

const $ = (id) => document.getElementById(id);

/**
 * @param {object} o
 * @param {() => boolean} o.prepOpen      the waiting screen is showing
 * @param {() => void} o.leavePrep        close it and go back to the start screen with the same text
 * @param {() => boolean} o.textOpen      a text is open (the reading screen)
 * @param {() => void} o.home             back to the start screen
 * @param {() => boolean} o.pending       a text waits on the start screen
 * @param {() => void} o.dropPending      put it away
 * @param {HTMLElement} [o.arrow]         the visible back arrow (shown only when there is a way back)
 */
export function initBack({ prepOpen, leavePrep, textOpen, home, pending, dropPending, arrow }) {
  const dlg = $('dlg');
  const steps = [
    [() => dlg && dlg.open, () => { const c = $('dlgCancel'); if (c) c.click(); else dlg.close(); }],
    [isSheetOpen, closeSheet],
    [prepOpen, leavePrep],
    [textOpen, home],
    [pending, dropPending],
  ];
  const depth = () => steps.filter(([on]) => { try { return !!on(); } catch { return false; } }).length;

  /** One step back; false when there was nowhere to go. */
  function back() {
    const step = steps.find(([on]) => { try { return !!on(); } catch { return false; } });
    if (!step) return false;
    step[1]();
    later();
    return true;
  }

  // ---- the phone's Back button ----
  const MARK = 'vl-back';
  let guarded = !!(history.state && history.state[MARK]);
  let dropping = false;

  function sync() {
    const d = depth();
    if (arrow) arrow.hidden = !(textOpen() || pending() || prepOpen());
    if (d && !guarded) {
      history.pushState({ ...(history.state || {}), [MARK]: true }, '');
      guarded = true;
    } else if (!d && guarded && !dropping) {
      // nothing left to go back to: take the extra entry away, so the next Back leaves at once
      dropping = true;
      history.back();
    }
  }

  let timer = 0;
  function later() { clearTimeout(timer); timer = setTimeout(sync, 60); }

  addEventListener('popstate', () => {
    guarded = !!(history.state && history.state[MARK]);
    if (dropping) { dropping = false; later(); return; }
    if (!guarded) back(); // the phone's Back took our extra entry: one step back here
    later();
  });

  // states change in many places (panels, dialogs, the waiting screen, the start screen): watch the page
  new MutationObserver(later).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'open'] });
  if (arrow) arrow.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); back(); });
  later();

  return { back, sync };
}
