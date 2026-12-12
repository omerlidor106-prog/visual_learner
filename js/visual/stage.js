// The picture half of the screen. Pictures are drawn by the picture drawer (frame/host.js)
// in one of two ways: inside a sealed-off frame (frame/frame.html, a "sandbox", built into
// one page by frame-doc.js), which can't touch the text, the reading or anything saved; or,
// where such a frame can't start (inside the Claude copy, or when the frame doesn't answer
// in time), straight in the page (inpage.js). This file is the only one that talks to the
// drawer: it sends "show this picture" (with its level), the light/dark look and a few button
// texts, and listens for "drawn" or "failed". Every failure is reported through onProblem,
// so a picture area never stays blank without a word. Every step also goes to the
// troubleshooting log (js/app/diag.js), and a picture that was sent but never drawn, or
// drawn in a box with no size, is reported too.

import { visualAt } from './plan.js';
import { t } from '../reader/i18n/i18n.js';
import { frameDoc } from './frame-doc.js';
import { startInPage } from './inpage.js';
import { log } from '../app/diag.js';

const DRAW_WAIT = 8000; // a picture sent but not drawn in this long counts as a failure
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
    this.drawn = 0; // pictures the drawer said it drew
    this.watch = null;
    log('stage', 'starting, ' + (inPage ? 'drawing in the page' : 'trying the sealed frame first'));
    if (inPage) { this._toPage('chosen'); return; }
    addEventListener('message', (e) => {
      if (this.mode !== 'frame' || e.source !== frame.contentWindow || !e.data || typeof e.data !== 'object') return;
      this._fromDrawer(e.data);
    });
    // The frame's page comes with everything written inside it (frame-doc.js). If that fails,
    // load the page the plain way; if the frame still hasn't answered, draw in the page.
    const plain = () => { if (this.ready || this.plain || this.mode !== 'frame') return; this.plain = true; frame.removeAttribute('srcdoc'); frame.src = 'frame/frame.html'; };
    frameDoc().then((doc) => { if (!this.plain) { frame.srcdoc = doc; log('stage', 'frame page built (' + doc.length + ' characters)'); } },
      (e) => { log('stage', 'frame page could not be built: ' + ((e && e.message) || e)); plain(); });
    setTimeout(plain, FRAME_WAIT / 2);
    setTimeout(() => { if (!this.ready) this._toPage('no answer from the frame'); }, FRAME_WAIT);
  }

  async _toPage(why) {
    if (this.mode === 'page') return;
    this.mode = 'page';
    this.ready = false;
    this.log.push({ type: 'mode', mode: 'page', why });
    log('stage', 'drawing in the page (' + why + ')');
    try {
      this.sendPage = await startInPage(this.frame, (m) => this._fromDrawer(m));
      this.frame.removeAttribute('srcdoc');
      this.frame.removeAttribute('src');
      this._fromDrawer({ type: 'ready' });
    } catch (err) {
      const detail = String((err && err.message) || err);
      this.log.push({ type: 'failed-start', message: detail });
      log('stage', 'the drawer could not start: ' + detail);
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
    const visual = visualAt(scene, step);
    log('stage', 'show "' + String(scene.title).slice(0, 40) + '" level ' + (scene.level || 0) + ' step ' + step + ' (' + (visual && visual.kind) + ')' + (this.ready ? '' : ', waiting for the drawer'));
    this._send({ type: 'show', scene: id, key, level: scene.level || 0, visual });
    this._watch(key);
  }

  // A picture that was sent must come back as drawn or failed; silence is a failure too.
  _watch(key) {
    clearTimeout(this.watch);
    this.watch = setTimeout(() => {
      if (key !== this.shownKey || this.answered === key) return;
      const why = this.ready ? 'the drawer did not answer' : 'the drawer never started (' + this.mode + ')';
      log('stage', 'no picture after ' + DRAW_WAIT / 1000 + ' s: ' + why);
      this.onProblem({ code: 'drawer', detail: why });
    }, DRAW_WAIT);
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
    if (msg.type !== 'shown' || msg.key !== this.lastShownLog) log('stage', 'drawer says ' + msg.type + (msg.message ? ': ' + msg.message : ''));
    if (msg.type === 'shown') this.lastShownLog = msg.key;
    if (msg.type === 'ready') {
      this.ready = true;
      this.restyle();
      if (this.pending) { const m = this.pending; this.pending = null; this._send(m); }
    } else if (msg.type === 'failed' && msg.key === this.shownKey) {
      this.answered = msg.key;
      this.noteEl.textContent = t('visualFailed');
      this.noteEl.hidden = false;
      const scene = this.current && this.current.scene;
      this.onProblem({ code: 'picture', detail: (scene ? scene.title + ': ' : '') + (msg.message || '') });
    } else if (msg.type === 'shown' && msg.key === this.shownKey) {
      this.answered = msg.key;
      this.drawn++;
      this.onProblem({ clear: 'picture' });
      this.onProblem({ clear: 'drawer' });
      this._checkSize();
    }
  }

  /** A picture drawn in a box with no room is as good as none: say so. */
  _checkSize() {
    const box = this.mode === 'page' ? document.getElementById('framePage') : this.frame;
    if (!box || document.body.dataset.view === 'text') return;
    const r = box.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) {
      log('stage', 'picture drawn but its box is ' + Math.round(r.width) + 'x' + Math.round(r.height));
      this.onProblem({ code: 'drawer', detail: 'picture box ' + Math.round(r.width) + 'x' + Math.round(r.height) });
    }
  }
}
