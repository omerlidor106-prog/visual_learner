// The start screen after a text was pasted or chosen (before any reading starts):
// the big paste area becomes a thin strip on top ("paste another text") with the start of
// the received text under it, fading out, so it is clear what was received (Omer, Dec 12).
// Then two ways to start: "Start now" (the AI pictures are made in the background while
// reading, nearest to the reading first), or "Prepare all
// the pictures, then start" (offered only when the pictures are made by an AI). Choosing
// how much to put into the pictures sits between the text and these buttons.

import { t } from '../reader/i18n/i18n.js';

const PEEK = 600; // characters of the received text shown under the strip

/**
 * @param {object} o
 * @param {HTMLElement} o.box        holds the paste area and the peek (gets class "got")
 * @param {HTMLElement} o.zone       the paste area
 * @param {HTMLElement} o.peek       the start of the received text
 * @param {HTMLElement} o.goRow      the row with the two start buttons
 * @param {HTMLButtonElement} o.btnNow
 * @param {HTMLButtonElement} o.btnPrep
 * @param {() => boolean} o.canPrepare  are pictures made by an AI right now?
 * @param {(c: object) => void} o.onNow
 * @param {(c: object) => void} o.onPrep
 */
export function initStartScreen({ box, zone, peek, goRow, btnNow, btnPrep, canPrepare, onNow, onPrep }) {
  let pending = null;

  function draw() {
    btnPrep.hidden = !pending || !canPrepare();
  }

  /** A text arrived on the start screen: hold it until a start button is pressed. */
  function take(c, result) {
    pending = c;
    box.classList.add('got');
    zone.textContent = '';
    zone.dataset.i18nPh = 'pasteAnother';
    zone.dataset.ph = t('pasteAnother');
    peek.textContent = String(result.text || '').slice(0, PEEK);
    peek.hidden = false;
    goRow.hidden = false;
    draw();
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function clear() {
    pending = null;
    box.classList.remove('got');
    zone.dataset.i18nPh = 'pasteHere';
    zone.dataset.ph = t('pasteHere');
    peek.textContent = '';
    peek.hidden = true;
    goRow.hidden = true;
  }

  const go = (f) => () => { const c = pending; clear(); if (c) f(c); };
  btnNow.addEventListener('click', go(onNow));
  btnPrep.addEventListener('click', go(onPrep));

  return { take, clear, draw, get pending() { return pending; } };
}
