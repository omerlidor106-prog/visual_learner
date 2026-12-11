// A fake voice for the browser tests: it "speaks" one word every 40 ms and reports each word,
// so tests can follow the reading without a real speech engine. (From ai-message-reader-app.)

const FAKE_SPEECH = `
window.__spoken = [];
window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.lang = ''; this.rate = 1; this.voice = null; } };
const fake = {
  speaking: false, paused: false, _q: [], _cur: null,
  getVoices() { return [{ name: 'Hebrew', lang: 'he-IL', voiceURI: 'he1', localService: true, default: true }, { name: 'English', lang: 'en-US', voiceURI: 'en1', localService: true }]; },
  addEventListener() {}, removeEventListener() {},
  speak(u) { window.__spoken.push({ text: u.text, lang: u.lang, rate: u.rate, t: performance.now() }); this._q.push(u); this._run(); },
  _run() {
    if (this._cur || !this._q.length) return;
    const u = this._q.shift(); this._cur = u; this.speaking = true;
    const words = [...u.text.matchAll(/\\S+/g)]; let i = 0;
    const step = () => {
      if (this._cur !== u) return;
      if (i < words.length) { u.onboundary && u.onboundary({ name: 'word', charIndex: words[i].index }); i++; this._t = setTimeout(step, 40); }
      else { (window.__ends = window.__ends || []).push({ text: u.text, t: performance.now() }); this._cur = null; this.speaking = false; u.onend && u.onend({}); this._run(); }
    };
    step();
  },
  cancel() { const u = this._cur; this._q = []; this._cur = null; this.speaking = false; clearTimeout(this._t); if (u && u.onerror) u.onerror({ error: 'interrupted' }); },
  pause() {}, resume() {},
};
Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true });
`;

module.exports = { FAKE_SPEECH };
