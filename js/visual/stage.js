// The picture half of the screen. Pictures are drawn inside a sealed-off frame
// (frame/frame.html, a "sandbox", built into one page by frame-doc.js): it cannot touch the text, the reading or anything
// saved on the device, and if a picture breaks, only the frame notices. This file is
// the only one that talks to the frame: it sends "show this picture" (with its level),
// the light/dark look and the frame's few button texts, and listens for "drawn" or "failed".

import { visualAt, captionAt } from './plan.js';
import { t } from '../reader/i18n/i18n.js';
import { frameDoc } from './frame-doc.js';

export class Stage {
  /**
   * @param {object} o
   * @param {HTMLIFrameElement} o.frame
   * @param {HTMLElement} o.title    where the scene's title goes
   * @param {HTMLElement} o.caption  where the one-line explanation goes
   * @param {HTMLElement} o.note     a small notice when a picture fails
   * @param {() => string} [o.theme] 'auto' | 'light' | 'dark'
   */
  constructor({ frame, title, caption, note, theme }) {
    this.frame = frame;
    this.titleEl = title;
    this.captionEl = caption;
    this.noteEl = note;
    this.theme = theme || (() => 'auto');
    this.ready = false;
    this.pending = null;
    this.shownKey = '';
    this.current = null; // { scene, step }
    this.log = []; // what the frame reported, for tests and troubleshooting
    addEventListener('message', (e) => {
      if (e.source !== frame.contentWindow || !e.data || typeof e.data !== 'object') return;
      this._fromFrame(e.data);
    });
    // The frame's page comes with everything written inside it (frame-doc.js): inside the
    // Claude copy a sealed-off frame can't load files by itself. If that fails, or the
    // frame doesn't answer, load the page the plain way (enough on the website).
    const plain = () => { if (this.ready || this.plain) return; this.plain = true; frame.removeAttribute('srcdoc'); frame.src = 'frame/frame.html'; };
    frameDoc().then((doc) => { if (!this.plain) frame.srcdoc = doc; setTimeout(plain, 8000); }, plain);
  }

  /** Show scene `scene` at step `step` (a scene from plan.js). */
  show(scene, step) {
    const id = scene.id + '/' + (scene.level || 0); // a new picture for the same part counts as new
    const key = id + '#' + step;
    this.current = { scene, step };
    if (key === this.shownKey) return;
    this.shownKey = key;
    this.titleEl.textContent = scene.title;
    this.captionEl.textContent = captionAt(scene, step);
    this.noteEl.hidden = true;
    this._send({ type: 'show', scene: id, key, level: scene.level || 0, visual: visualAt(scene, step) });
  }

  clear() {
    this.shownKey = '';
    this.current = null;
    this.titleEl.textContent = '';
    this.captionEl.textContent = '';
    this.noteEl.hidden = true;
    this._send({ type: 'clear' });
  }

  /** Light/dark or the app language changed. */
  restyle() {
    if (!this.ready) return;
    this._post({ type: 'theme', theme: this.theme() });
    this._post({ type: 'texts', texts: { rotate: t('rotateHint'), zoomIn: t('zoomIn'), zoomOut: t('zoomOut'), zoomReset: t('zoomReset') } });
  }

  _send(msg) {
    // Until the frame says it is ready, keep only the latest request.
    if (!this.ready) { if (msg.type === 'show' || msg.type === 'clear') this.pending = msg; return; }
    this._post(msg);
  }

  _post(msg) { this.frame.contentWindow.postMessage(msg, '*'); }

  _fromFrame(msg) {
    this.log.push(msg);
    if (this.log.length > 200) this.log.shift();
    if (msg.type === 'ready') {
      this.ready = true;
      this.restyle();
      if (this.pending) { const m = this.pending; this.pending = null; this._send(m); }
    } else if (msg.type === 'failed' && msg.key === this.shownKey) {
      this.noteEl.textContent = t('visualFailed');
      this.noteEl.hidden = false;
    }
  }
}
