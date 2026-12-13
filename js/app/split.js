// The divider between the text and the picture. Drag it (mouse or finger) to give
// either side more room, use the arrow keys on it, or double-tap it to go back to half
// and half. Side by side on wide screens (text on the right), one above the other on
// tall ones (picture on top). The share is remembered on this device, separately for each
// layout: on a tall screen (a phone) the picture starts with the bigger part, 60%, because there
// a half-height picture was too small and its text covered it (Omer, Dec 13).

import { settings } from '../reader/store/settings.js';

const MIN = 0.2;
const MAX = 0.8;

export function initSplit({ split, divider }) {
  const tall = () => matchMedia('(max-aspect-ratio: 1/1)').matches;
  const apply = (f) => {
    f = Math.min(MAX, Math.max(MIN, f));
    split.style.setProperty('--text', f.toFixed(3));
    divider.setAttribute('aria-valuenow', Math.round(f * 100));
    return f;
  };
  const key = () => (tall() ? 'splitTall' : 'split');
  const even = () => (tall() ? 0.4 : 0.5);
  let frac = apply(settings.get(key()) ?? even());
  const save = () => settings.set(key(), frac);
  matchMedia('(max-aspect-ratio: 1/1)').addEventListener('change', () => { frac = apply(settings.get(key()) ?? even()); });

  // The text's share of the screen for a pointer at (x, y).
  const fracAt = (x, y) => {
    const r = split.getBoundingClientRect();
    if (tall()) return (r.bottom - y) / r.height;
    const rtl = getComputedStyle(split).direction === 'rtl';
    return rtl ? (r.right - x) / r.width : (x - r.left) / r.width;
  };

  divider.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    divider.setPointerCapture(e.pointerId);
    split.classList.add('dragging');
  });
  divider.addEventListener('pointermove', (e) => {
    if (!divider.hasPointerCapture(e.pointerId)) return;
    frac = apply(fracAt(e.clientX, e.clientY));
  });
  const end = (e) => {
    if (!divider.hasPointerCapture(e.pointerId)) return;
    divider.releasePointerCapture(e.pointerId);
    split.classList.remove('dragging');
    save();
  };
  divider.addEventListener('pointerup', end);
  divider.addEventListener('pointercancel', end);
  divider.addEventListener('dblclick', () => { frac = apply(even()); save(); });
  divider.addEventListener('keydown', (e) => {
    if (e.key === ' ') e.stopPropagation();
    // Keys move the divider the way it looks: toward the picture gives the text more room.
    const rtl = getComputedStyle(split).direction === 'rtl';
    const more = tall() ? 'ArrowUp' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const less = tall() ? 'ArrowDown' : rtl ? 'ArrowRight' : 'ArrowLeft';
    if (e.key !== more && e.key !== less) return;
    e.preventDefault();
    e.stopPropagation(); // not also "next sentence" (the reader listens for arrows too)
    frac = apply(frac + (e.key === more ? 0.05 : -0.05));
    save();
  });
}
