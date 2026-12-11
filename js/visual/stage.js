// The picture half of the screen. Pictures are drawn by the picture drawer (frame/host.js)
// in one of two ways: inside a sealed-off frame (frame/frame.html, a "sandbox", built into
// one page by frame-doc.js), which can't touch the text, the reading or anything saved; or,
// where such a frame can't start (inside the Claude copy, or when the frame doesn't answer
// in time), straight in the page (inpage.js). This file is the only one that talks to the
// drawer: it sends "show this picture" (with its level), the light/dark look and a few button
// texts, and listens for "drawn" or "failed". Every failure is reported through onProblem,
// so a picture area never stays blank without a word.

import { visualAt } from './plan.js';
import { t } from '../reader/i18n/i18n.js';
import { frameDoc } from './frame-doc.js';
import { startInPage } from './inpage.js';

const FRAME_WAIT = 5000; // how long the frame may take to say "ready" before drawing in the page instead

export class Stage {
  /**
   * @param {object} o
   * @param {HTMLIFrameElement} o.frame
   * @param {HTMLElement} o.title    where the scene's title goes
   * @param {HTMLElement} o.note     a small notice when a picture fails
   * @param {() => string} [o.theme] 'auto' | 'light' | 'dark'
   * @param {boolean} [o.inPage]     draw in the page from the start (the Claude copy)
   * @param {(p: { code: string, detail?: string } | { clear: string }) => void} [o.onProblem]
   */
  constructor({ frame, title, note, theme, inPage, onProblem }) {
    this.frame = frame;
    this.titleEl = title;
    this.noteEl = note;
    this.theme = theme || (() => 'auto');
    this.onProblem = onProblem || (() => {});
    this.ready = false;
    this.mode = 'frame'; // 'frame' | 'page'
    this.pending = null;
    this.shownKey = '';
    this.current = null; // { scene, step }
    this.log = []; // what the drawer reported, for tests and troubleshooting
    this.sendPage = null;
    if (inPage) { this._toPage('chosen'); return; }
    addEventListener('message', (e) => {
      if (this.mode !== 'frame' || e.source !== frame.contentWindow || !e.data || typeof e.data !== 'object') return;
      this._fromDrawer(e.data);
    });
    // The frame's page comes with everything written inside it (frame-doc.js). If that fails,
    // load the page the plain way; if the frame still hasn't answered, draw in the page.
    const plain = () => { if (this.ready || this.plain || this.mode !== 'frame') return; this.plain = true; frame.removeAttribute('srcdoc'); frame.src = 'frame/frame.html'; };
    frameDoc().then((doc) => { if (!this.plain) frame.srcdoc = doc; }, plain);
    setTimeout(plain, FRAME_WAIT / 2);
    setTimeout(() => { if (!this.ready) this._toPage('no answer from the frame'); }, FRAME_WAIT);
  }

  async _toPage(why) {
    if (this.mode === 'page') return;
    this.mode = 'page';
    this.ready = false;
    this.log.push({ type: 'mode', mode: 'page', why });
    try {
      this.sendPage = await startInPage(this.frame, (m) => this._fromDrawer(m));
      this.frame.removeAttribute('srcdoc');
      this.frame.removeAttribute('src');
      this._fromDrawer({ type: 'ready' });
    } catch (err) {
      const detail = String((err && err.message) || err);
      this.log.push({ type: 'failed-start', message: detail });
      this.noteEl.textContent = t('visualCantStart');
      this.noteEl.hidden = false;
      this.onProblem({ code: 'drawer', detail });
    }
  }

  /** Show scene `scene` at step `step` (a scene from plan.js). */
  show(scene, step) {
    const id = scene.id + '/' + (scene.level || 0); // a new picture for the same part counts as new
    const key = id + '#' + step;
    this.current = { scene, step };
    if (key === this.shownKey) return;
    this.shownKey = key;
    this.titleEl.textContent = scene.title;
    if (this.ready) this.noteEl.hidden = true;
    this._send({ type: 'show', scene: id, key, level: scene.level || 0, visual: visualAt(scene, step) });
  }

  clear() {
    this.shownKey = '';
    this.current = null;
    this.titleEl.textContent = '';
    if (this.ready) this.noteEl.hidden = true;
    this._send({ type: 'clear' });
  }

  /** Light/dark or the app language changed. */
  restyle() {
    if (!this.ready) return;
    this._post({ type: 'theme', theme: this.theme() });
    this._post({ type: 'texts', texts: { rotate: t('rotateHint'), zoomIn: t('zoomIn'), zoomOut: t('zoomOut'), zoomReset: t('zoomReset') } });
  }

  _send(msg) {
    // Until the drawer is ready, keep only the latest request.
    if (!this.ready) { if (msg.type === 'show' || msg.type === 'clear') this.pending = msg; return; }
    this._post(msg);
  }

  _post(msg) {
    if (this.mode === 'page') { if (this.sendPage) this.sendPage(msg); }
    else this.frame.contentWindow.postMessage(msg, '*');
  }

  _fromDrawer(msg) {
    this.log.push(msg);
    if (this.log.length > 200) this.log.shift();
    if (msg.type === 'ready') {
      this.ready = true;
      this.restyle();
      if (this.pending) { const m = this.pending; this.pending = null; this._send(m); }
    } else if (msg.type === 'failed' && msg.key === this.shownKey) {
      this.noteEl.textContent = t('visualFailed');
      this.noteEl.hidden = false;
      const scene = this.current && this.current.scene;
      this.onProblem({ code: 'picture', detail: (scene ? scene.title + ': ' : '') + (msg.message || '') });
    } else if (msg.type === 'shown' && msg.key === this.shownKey) {
      this.onProblem({ clear: 'picture' });
    }
  }
}
