// The picture half of the screen. Pictures are drawn inside a sealed-off frame
// (frame/frame.html, a "sandbox"): it cannot touch the text, the reading, the key or
// anything saved on the device, and if a picture breaks, only the frame notices. This file
// is the only one that talks to the frame: it sends "show this picture" (with its level),
// the light/dark look and the frame's few button texts, and listens for "drawn" or
// "failed". A picture that fails, or a frame that never answers, is reported through
// onProblem (the red warning sign), so the picture area never stays blank without a word.

import { visualAt } from './plan.js';
import { t } from '../reader/i18n/i18n.js';

const START_WAIT = 8000; // the frame should say "ready" within this long
const DRAW_WAIT = 8000; // a picture sent but not drawn in this long counts as a failure

export class Stage {
  /**
   * @param {object} o
   * @param {HTMLIFrameElement} o.frame
   * @param {HTMLElement} o.title    where the scene's title goes
   * @param {HTMLElement} o.note     a small notice when a picture fails
   * @param {() => string} [o.theme] 'auto' | 'light' | 'dark'
   * @param {(p: { code: string, detail?: string } | { clear: string }) => void} [o.onProblem]
   */
  constructor({ frame, title, note, theme, textMode, onTextMode, onProblem, onFailed }) {
    this.frame = frame;
    this.titleEl = title;
    this.noteEl = note;
    this.theme = theme || (() => 'auto');
    this.textMode = textMode || (() => 'auto'); // how much text the picture shows (frame/host.js)
    this.onTextMode = onTextMode || (() => {});
    this.onProblem = onProblem || (() => {});
    this.onFailed = onFailed || (() => false); // a picture that couldn't be drawn: may be swapped for a simple one
    this.ready = false;
    this.pending = null;
    this.shownKey = '';
    this.answered = '';
    this.current = null; // { scene, step }
    this.drawn = 0; // pictures the frame said it drew
    this.log = []; // what the frame reported, for tests
    this.draws = []; // what the frame says it really drew (frame/draw-report.js), for the report to send
    this.watch = null;
    addEventListener('message', (e) => {
      if (e.source !== frame.contentWindow || !e.data || typeof e.data !== 'object') return;
      this._fromFrame(e.data);
    });
    frame.src = 'frame/frame.html';
    setTimeout(() => {
      if (this.ready) return;
      this.noteEl.textContent = t('visualCantStart');
      this.noteEl.hidden = false;
      this.onProblem({ code: 'drawer', detail: 'no answer from the picture frame' });
    }, START_WAIT);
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
    this._watch(key);
  }

  // A picture that was sent must come back as drawn or failed; silence is a failure too.
  _watch(key) {
    clearTimeout(this.watch);
    this.watch = setTimeout(() => {
      if (!this.ready || key !== this.shownKey || this.answered === key || document.body.dataset.view === 'text') return;
      this.onProblem({ code: 'drawer', detail: 'the picture frame did not answer' });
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
    this._post({ type: 'texts', texts: { rotate: t('rotateHint'), zoomIn: t('zoomIn'), zoomOut: t('zoomOut'), zoomReset: t('zoomReset'),
      text_full: t('text_full'), text_names: t('text_names'), text_none: t('text_none') } });
    this._post({ type: 'textMode', mode: this.textMode() });
  }

  _send(msg) {
    // Until the frame says it is ready, keep only the latest request.
    if (!this.ready) { if (msg.type === 'show' || msg.type === 'clear') this.pending = msg; return; }
    this._post(msg);
  }

  _post(msg) { this.frame.contentWindow.postMessage(msg, '*'); }

  _fromFrame(msg) {
    if (msg.type === 'textMode') { this.onTextMode(msg.mode); return; } // the "Aa" button in the picture
    if (msg.type === 'drawInfo') {
      this.draws.push({ key: msg.key, at: new Date().toISOString(), info: msg.info });
      if (this.draws.length > 60) this.draws.shift();
      return;
    }
    this.log.push(msg);
    if (this.log.length > 200) this.log.shift();
    if (msg.type === 'ready') {
      this.ready = true;
      this.noteEl.hidden = true;
      this.onProblem({ clear: 'drawer' });
      this.restyle();
      if (this.pending) { const m = this.pending; this.pending = null; this._send(m); }
    } else if (msg.type === 'failed' && msg.key === this.shownKey) {
      this.answered = msg.key;
      this.noteEl.textContent = t('visualFailed');
      this.noteEl.hidden = false;
      const scene = this.current && this.current.scene;
      this.onProblem({ code: 'picture', detail: (scene ? scene.title + ': ' : '') + (msg.message || '') });
      if (scene) this.onFailed(scene, msg.message); // pictures.js may show the simple picture instead (and its own note)
    } else if (msg.type === 'shown' && msg.key === this.shownKey) {
      this.answered = msg.key;
      this.drawn++;
      this.onProblem({ clear: 'picture' });
      this.onProblem({ clear: 'drawer' });
    }
  }
}
