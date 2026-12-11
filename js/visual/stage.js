// The picture half of the screen. Pictures are drawn inside a sealed-off frame
// (frame/frame.html, a "sandbox"): it cannot touch the text, the reading or anything
// saved on the device, and if a picture breaks, only the frame notices. This file is
// the only one that talks to the frame: it sends "show this picture" and listens for
// "drawn" or "failed".

import { visualAt, captionAt } from './plan.js';
import { t } from '../app/strings.js';

export class Stage {
  /**
   * @param {object} o
   * @param {HTMLIFrameElement} o.frame
   * @param {HTMLElement} o.title    where the scene's title goes
   * @param {HTMLElement} o.caption  where the one-line explanation goes
   * @param {HTMLElement} o.note     a small notice when a picture fails
   */
  constructor({ frame, title, caption, note }) {
    this.frame = frame;
    this.titleEl = title;
    this.captionEl = caption;
    this.noteEl = note;
    this.ready = false;
    this.pending = null;
    this.shownKey = '';
    this.log = []; // what the frame reported, for tests and troubleshooting
    addEventListener('message', (e) => {
      if (e.source !== frame.contentWindow || !e.data || typeof e.data !== 'object') return;
      this._fromFrame(e.data);
    });
    frame.src = 'frame/frame.html';
  }

  /** Show scene `scene` at step `step` (a scene from plan.js). */
  show(scene, step) {
    const key = scene.id + '#' + step;
    if (key === this.shownKey) return;
    this.shownKey = key;
    this.titleEl.textContent = scene.title;
    this.captionEl.textContent = captionAt(scene, step);
    this.noteEl.hidden = true;
    this._send({ type: 'show', scene: scene.id, key, visual: visualAt(scene, step) });
  }

  clear() {
    this.shownKey = '';
    this.titleEl.textContent = '';
    this.captionEl.textContent = '';
    this.noteEl.hidden = true;
    this._send({ type: 'clear' });
  }

  _send(msg) {
    // Until the frame says it is ready, keep only the latest request.
    if (!this.ready) { this.pending = msg; return; }
    this.frame.contentWindow.postMessage(msg, '*');
  }

  _fromFrame(msg) {
    this.log.push(msg);
    if (this.log.length > 200) this.log.shift();
    if (msg.type === 'ready') {
      this.ready = true;
      this.frame.contentWindow.postMessage({ type: 'texts', texts: { rotate: t('rotateHint') } }, '*');
      if (this.pending) { const m = this.pending; this.pending = null; this._send(m); }
    } else if (msg.type === 'failed' && msg.key === this.shownKey) {
      this.noteEl.textContent = t('visualFailed');
      this.noteEl.hidden = false;
    }
  }
}
