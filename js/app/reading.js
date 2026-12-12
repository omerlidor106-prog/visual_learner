// The reading half, wired up: getting a text in, showing it, reading it aloud (with the
// device's media controls), the dock with speed and progress, history, settings.
// This is the reader app's js/main.js (see js/reader/UPSTREAM.md), adapted for a split
// screen: the text scrolls inside its own pane (#textPane), there is no Android shell
// here (js/app/install.js registers the offline worker), Paste reads the clipboard
// straight in (no side panel; Omer found it confusing, Dec 12), and the visual app hears about every moment through hooks:
//   onWord(ti)              the word being read (or jumped to) changed
//   onShown(result, tokens) a new text is on screen (result.doc, result.text)
//   onHome()                back to the start screen
//   settingsExtra()         extra rows for the settings panel

import { importContent, isOnlyLink } from '../reader/import/import.js';
import { readClipboard, attachPasteZone, attachGlobalPaste, takeSharedText } from '../reader/import/sources.js';
import { renderDoc } from '../reader/reader/render.js';
import { buildSentences } from '../reader/reader/sentences.js';
import { Follower } from '../reader/reader/follow.js';
import { buildParts } from '../reader/speech/utterances.js';
import { Player } from '../reader/speech/player.js';
import { initMediaControls } from '../reader/speech/background.js';
import { loadVoices, onVoicesChanged, pickVoice, speechSupported } from '../reader/speech/voices.js';
import { settings } from '../reader/store/settings.js';
import { history } from '../reader/store/history.js';
import { initControls } from '../reader/ui/controls.js';
import { initProgress } from '../reader/ui/progress.js';
import { initSheet, openSheet, closeSheet, el } from '../reader/ui/sheet.js';
import { openHistory } from '../reader/ui/history-panel.js';
import { openSettings } from '../reader/ui/settings-panel.js';
import { toast } from '../reader/ui/dialog.js';
import { initDock } from '../reader/ui/dock.js';
import { initWhere } from '../reader/ui/where.js';
import { applyTheme } from '../reader/ui/theme.js';
import { initTextSize, applyFontSize } from '../reader/ui/text-size.js';
import { t, applyLanguage } from '../reader/i18n/i18n.js';
import { pickTextFile } from './file-pick.js';

const $ = (id) => document.getElementById(id);
// Chrome on Android stops a page's speech whenever the page is off screen.
const STOPS_WHEN_HIDDEN = /Android/i.test(navigator.userAgent);

export function initReading(hooks = {}) {
  const state = { voices: [], tokens: [], sentences: [], blockLangs: [], docId: null, warnedNoHebrew: false };
  const pane = $('textPane');
  let controls = null;
  let progress = null;
  let dock = null;
  let media = null;
  let where = null;

  // How much of the text pane the dock covers at the bottom (in the pane's own terms).
  const dockOverPane = () => {
    const r = pane.getBoundingClientRect();
    return Math.max(0, r.bottom - (innerHeight - (dock ? dock.height() : 0)));
  };

  const follower = new Follower({
    scroller: pane,
    getAutoScroll: () => settings.get('autoScroll'),
    topOffset: () => 0,
    bottomOffset: dockOverPane,
  });

  const player = new Player({
    voiceFor(lang) {
      const v = pickVoice(state.voices, lang, settings.get(lang === 'he' ? 'voiceHe' : 'voiceEn'));
      if (!v && lang === 'he' && state.voices.length && !state.warnedNoHebrew) {
        state.warnedNoHebrew = true;
        toast(t('toastNoHebrew'), 7000);
      }
      return v;
    },
    partsFor: (sent, fromTi) => buildParts(state.tokens, sent, fromTi, { mathLang: settings.get('mathLang'), blockLangs: state.blockLangs }),
    on: {
      state(on) { controls.setPlaying(on); media.setPlaying(on); syncMedia(); wakeLock(on); if (!on) savePos(true); },
      sentence(si) { follower.sentence(si); syncMedia(); },
      word(ti) { follower.word(ti); progress.update(ti); savePos(false); if (hooks.onWord) hooks.onWord(ti); },
      end() { savePos(true, 0); progress.done(); },
    },
  });

  let lastSave = 0;
  function savePos(force, pos = player.pos) {
    if (!state.docId) return;
    const now = Date.now();
    if (!force && now - lastSave < 3000) return;
    lastSave = now;
    history.update(state.docId, { pos, updatedAt: now });
  }

  function syncMedia() {
    if (!state.tokens.length) return;
    const { duration, position } = progress.timing(player.pos);
    media.setPosition(duration, position, player.rate);
  }

  let lock = null;
  async function wakeLock(on) {
    try {
      if (on && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); }
      else if (!on && lock) { await lock.release(); lock = null; }
    } catch (e) { /* not allowed: fine */ }
  }

  // ---- showing a text ----

  function showDoc(result, rec) {
    player.stop();
    const { tokens, blockLangs } = renderDoc(result.doc, $('doc'));
    state.tokens = tokens;
    state.blockLangs = blockLangs;
    state.sentences = buildSentences(tokens);
    state.docId = rec ? rec.id : null;
    follower.load(tokens, state.sentences);
    progress.load(tokens);
    const pos = rec && rec.pos > 0 && rec.pos < tokens.length ? rec.pos : 0;
    player.load(tokens, state.sentences, pos);
    progress.update(pos);
    $('empty').hidden = true;
    $('doc').hidden = false;
    $('controls').hidden = false;
    document.body.classList.add('has-doc');
    if (dock.pinned()) dock.open();
    requestAnimationFrame(() => where.refresh());
    media.setTitle((rec && rec.title) || result.title, t('appName'));
    if (hooks.onShown) hooks.onShown(result, tokens, pos);
    if (!tokens.length) { toast(t('toastNoText')); return; }
    if (pos > 0) {
      follower.word(pos);
      follower.pick(pos);
      dock.open();
      requestAnimationFrame(() => follower.reveal(tokens[pos].el, true));
      toast(t('toastResume'));
    } else {
      pane.scrollTo({ top: 0 });
    }
  }

  async function handleContent(c) {
    if (!c.html && isOnlyLink(c.text)) { toast(t('toastLinkOnly'), 7000); return; }
    const result = importContent(c);
    if (!result) { toast(t('toastPasteEmpty')); return; }
    closeSheet();
    let rec = null;
    try { rec = await history.add({ title: result.title, html: c.html, raw: c.text, text: result.text }); } catch (e) { /* history unavailable */ }
    if (rec) { rec.pos = 0; history.update(rec.id, { pos: 0 }); }
    showDoc(result, rec);
    if (settings.get('autoStart') && speechSupported() && state.tokens.length) player.play(0);
    else if (state.tokens.length) dock.open();
  }

  function openRecord(rec) {
    const result = importContent({ html: rec.html || '', text: rec.raw || rec.text || '' });
    if (!result) { toast(t('toastOpenFail')); return; }
    showDoc(result, rec);
  }

  function goHome() {
    player.stop();
    follower.clear();
    state.docId = null;
    state.tokens = [];
    $('doc').hidden = true;
    $('doc').textContent = '';
    dock.close(true);
    $('controls').hidden = true;
    $('empty').hidden = false;
    document.body.classList.remove('has-doc');
    drawRecent();
    pane.scrollTo({ top: 0 });
    if (hooks.onHome) hooks.onHome();
  }

  async function drawRecent() {
    const box = $('recent');
    let items = [];
    try { items = (await history.list()).slice(0, 4); } catch (e) { /* no saved history */ }
    box.textContent = '';
    if (!items.length) return;
    box.append(el('h3', { text: t('recent') }));
    for (const rec of items) {
      box.append(el('button', { class: 'recent-item', onclick: () => openRecord(rec) },
        el('span', { class: 'hist-title', text: rec.title || t('untitled') }),
        rec.pos > 0 ? el('span', { class: 'hist-meta', text: t('stoppedMid') }) : null));
    }
  }

  // ---- getting text in ----

  // Paste: read the clipboard straight away where the browser allows it. Inside another
  // page's frame (a Claude page) the browser never allows it and may not even answer,
  // so the paste area opens at once. Elsewhere, if the clipboard hasn't answered within
  // a moment (a permission question is up, or it was refused), the paste area opens too;
  // a late answer is still used.
  let framed = true;
  try { framed = window.top !== window; } catch (e) { /* a frame from another site */ }

  // No side panel any more: the clipboard is pasted straight in, or nothing happens
  // (a short note only). A clipboard that never answers counts as nothing after a while.
  async function pasteButton() {
    const late = new Promise((r) => setTimeout(() => r(null), framed ? 2500 : 8000));
    const c = await Promise.race([readClipboard().catch(() => null), late]);
    if (c) intake(c);
    else toast(t('toastPasteEmpty'));
  }

  // On the start screen a pasted (or chosen) text waits: a note says it was received,
  // and the reading opens only with "Let's start learning", after the choices below
  // (Omer asked for this, Dec 12). With a text already open, a new one opens at once.
  let pending = null;
  function clearPending() {
    pending = null;
    $('pasteGot').hidden = true;
    $('goRow').hidden = true;
  }
  function intake(c) {
    if (!$('doc').hidden) { handleContent(c); return; }
    if (!c.html && isOnlyLink(c.text)) { toast(t('toastLinkOnly'), 7000); return; }
    const result = importContent(c);
    if (!result) { toast(t('toastPasteEmpty')); return; }
    closeSheet();
    pending = c;
    const got = $('pasteGot');
    got.textContent = t('pasteGot', result.title || t('untitled'));
    got.hidden = false;
    $('goRow').hidden = false;
    got.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  async function chooseFile() {
    const c = await pickTextFile(() => toast(t('pdfReading'), 4000));
    if (c === 'bad' || c === 'noText') toast(t(c === 'bad' ? 'fileUnreadable' : 'pdfNoText'), 7000);
    else if (c) intake(c);
  }

  function testVoice(lang) {
    player.pause();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t(lang === 'he' ? 'sampleHe' : 'sampleEn'));
    const v = pickVoice(state.voices, lang, settings.get(lang === 'he' ? 'voiceHe' : 'voiceEn'));
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = lang === 'he' ? 'he-IL' : 'en-US';
    u.rate = settings.get('rate');
    speechSynthesis.speak(u);
  }

  function openSettingsPanel() {
    openSettings({ voices: state.voices, onTest: testVoice, extra: hooks.settingsExtra });
  }

  /** Jump to a word and give it the bright "start here" mark. */
  function startFrom(ti, autoplay) {
    follower.follow();
    player.seek(ti, autoplay);
    follower.pick(ti);
  }

  // ---- start ----

  applyTheme();
  applyLanguage();
  initSheet();
  controls = initControls(player);
  dock = initDock({ isPlaying: () => player.playing });
  progress = initProgress({
    player,
    onSeek: (ti) => { startFrom(ti); follower.reveal(state.tokens[ti].el, true); },
    onNow: () => follower.resume(),
  });
  where = initWhere({ follower, progress, getTokens: () => state.tokens,
    topOffset: () => pane.getBoundingClientRect().top,
    bottomOffset: () => innerHeight - Math.min(pane.getBoundingClientRect().bottom, innerHeight - dock.height()) });
  controls.onRate = () => { progress.refresh(); syncMedia(); };
  controls.onStep = () => follower.follow();
  media = initMediaControls({
    play: () => player.play(),
    pause: () => player.pause(),
    prev: () => { follower.follow(); player.step(-1); },
    next: () => { follower.follow(); player.step(1); },
    seekTo: (sec) => { if (player.ready) startFrom(progress.tokenAtTime(sec)); },
  }, { keepAlive: !STOPS_WHEN_HIDDEN });
  initTextSize();

  settings.onChange((k) => {
    if (k === 'fontSize') applyFontSize();
    if (k === 'theme') applyTheme();
    if (k === 'uiLang') {
      applyLanguage();
      controls.setPlaying(player.playing);
      progress.relabel();
      if ($('doc').hidden) drawRecent();
    }
    if (k === 'mathLang' || k === 'voiceHe' || k === 'voiceEn') player.refresh();
    if (hooks.onSetting) hooks.onSetting(k);
  });

  attachPasteZone($('pasteZone'), intake);
  attachGlobalPaste(intake);
  $('btnGo').addEventListener('click', () => { const c = pending; clearPending(); if (c) handleContent(c); });
  $('btnPaste').addEventListener('click', pasteButton);
  $('btnFile').addEventListener('click', chooseFile);
  $('btnHistory').addEventListener('click', () => openHistory({
    onOpen: openRecord,
    onDeleted: (id) => { if (id === null || id === state.docId) state.docId = null; if ($('doc').hidden) drawRecent(); },
  }));
  $('btnSettings').addEventListener('click', openSettingsPanel);
  $('brand').addEventListener('click', goHome);

  // Tap any word or formula to read from there (this also tucks the buttons away).
  // A tap anywhere else in the text half pauses the reading, and the next tap plays it
  // again (Omer asked for this, Dec 11). Buttons, links and selected text are left alone.
  $('textPane').addEventListener('click', (e) => {
    if ($('doc').hidden) return;
    if (getSelection() && String(getSelection()).length > 1) return;
    if (e.target.closest('button, a, input, select, textarea, label, .where-btn')) return;
    dock.close();
    const w = e.target.closest('[data-t]');
    if (w) startFrom(+w.dataset.t, true);
    else player.toggle();
  });

  if (!speechSupported()) $('noSpeech').hidden = false;
  loadVoices().then((v) => { state.voices = v; });
  onVoicesChanged((v) => { state.voices = v; });

  addEventListener('pagehide', () => savePos(true));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (STOPS_WHEN_HIDDEN && player.playing) { player.pause(); state.stoppedHidden = true; }
      savePos(true);
      return;
    }
    if (state.stoppedHidden) {
      state.stoppedHidden = false;
      follower.pick(player.pos);
      dock.open();
      toast(t('toastStoppedHidden'), 6000);
      return;
    }
    setTimeout(() => {
      if (player.playing && !speechSynthesis.speaking && !speechSynthesis.pending) player.refresh();
    }, 1500);
  });

  const shared = takeSharedText();
  if (shared) handleContent(shared);
  else drawRecent();

  return { player, follower, state, handleContent, chooseFile, startFrom, openSettings: openSettingsPanel, fracOf: (ti) => progress.fracOf(ti) };
}
