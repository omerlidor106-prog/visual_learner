// The reading half of the screen, as one unit. It shows a document, reads it aloud,
// marks the sentence being read, keeps it in view, and starts the reading from any word
// that is tapped. The rest of the app talks to the reader only through this file:
// load(), play(), pause(), step(), setRate(), and the reports onPosition / onState.
//
// Everything under js/reader/ except this file and follow.js is copied unchanged from
// the text reader app (ai-message-reader-app).

import { importContent } from './import/import.js';
import { renderDoc } from './render.js';
import { buildSentences } from './sentences.js';
import { Follower } from './follow.js';
import { buildParts } from './speech/utterances.js';
import { Player } from './speech/player.js';
import { loadVoices, onVoicesChanged, pickVoice, speechSupported } from './speech/voices.js';

export class Reader {
  /**
   * @param {object} o
   * @param {HTMLElement} o.docEl     where the text is drawn
   * @param {HTMLElement} o.scroller  the scrolling pane around it
   * @param {(ti:number) => void} [o.onPosition]  the word being read (or picked) changed
   * @param {(playing:boolean) => void} [o.onState]
   * @param {() => void} [o.onNoHebrew]  the device has no Hebrew voice
   */
  constructor({ docEl, scroller, onPosition, onState, onNoHebrew }) {
    this.docEl = docEl;
    this.on = { onPosition, onState, onNoHebrew };
    this.voices = [];
    this.tokens = [];
    this.sentences = [];
    this.blockLangs = [];
    this.warnedNoHebrew = false;
    this.follower = new Follower({ scroller });
    this.player = new Player({
      voiceFor: (lang) => this._voice(lang),
      partsFor: (sent, fromTi) => buildParts(this.tokens, sent, fromTi, { mathLang: 'auto', blockLangs: this.blockLangs }),
      on: {
        state: (on) => { if (this.on.onState) this.on.onState(on); },
        sentence: (si) => this.follower.sentence(si),
        word: (ti) => { this.follower.word(ti); if (this.on.onPosition) this.on.onPosition(ti); },
      },
    });
    loadVoices().then((v) => { this.voices = v; });
    onVoicesChanged((v) => { this.voices = v; });

    // Tap any word or formula to read from there.
    docEl.addEventListener('click', (e) => {
      const w = e.target.closest('[data-t]');
      if (!w || (getSelection() && String(getSelection()).length > 1)) return;
      this.startFrom(+w.dataset.t, true);
    });
  }

  get supported() { return speechSupported(); }
  get playing() { return this.player.playing; }
  get pos() { return this.player.pos; }
  get rate() { return this.player.rate; }

  /** Show new text ({ html?, text }). Returns { doc, title, text } or null when there is nothing to read. */
  load(content) {
    const result = importContent(content);
    if (!result) return null;
    this.player.stop();
    const { tokens, blockLangs } = renderDoc(result.doc, this.docEl);
    this.tokens = tokens;
    this.blockLangs = blockLangs;
    this.sentences = buildSentences(tokens);
    this.follower.load(tokens, this.sentences);
    this.player.load(tokens, this.sentences, 0);
    this.follower.scroller.scrollTop = 0;
    return result;
  }

  clear() {
    this.player.stop();
    this.follower.clear();
    this.tokens = [];
    this.sentences = [];
    this.docEl.textContent = '';
  }

  play() { this.follower.follow(); this.player.play(); }
  pause() { this.player.pause(); }
  toggle() { if (this.playing) this.pause(); else this.play(); }
  step(delta) { this.follower.follow(); this.player.step(delta); }
  setRate(r) { this.player.setRate(r); }

  /** Jump to a word and give it the bright "start here" mark. */
  startFrom(ti, autoplay = false) {
    this.follower.follow();
    this.player.seek(ti, autoplay);
    this.follower.pick(ti);
  }

  _voice(lang) {
    const v = pickVoice(this.voices, lang, '');
    if (!v && lang === 'he' && this.voices.length && !this.warnedNoHebrew) {
      this.warnedNoHebrew = true;
      if (this.on.onNoHebrew) this.on.onNoHebrew();
    }
    return v;
  }
}
