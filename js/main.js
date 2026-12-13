// Wires the app together: the reading half (js/app/reading.js, the reader app's
// features), the picture half (stage + pictures), the divider between them, the
// Gemini settings and the steps for connecting a free key (with a welcome on the first visit),
// the text/both/picture switch, the start screen's level choice,
// installing the site as an app, the background builder that makes every missing picture
// (prepare.js) and its waiting screen, the way back (back.js: the phone's Back button, the
// arrow in the top bar, "Back" on the waiting screen), the marks under the progress bar, the picture menu
// and the red warning sign in the top bar, and the "save a report to send" button (in
// Settings, the picture menu and the red sign's list). Each part lives in its own file; this one only
// connects them.
//
//   word being read → pictures.js finds its picture (and asks Gemini for better ones)
//   → stage.js shows it in the sealed-off picture frame

import './app/strings.js'; // adds the visual app's texts to the reader's
import './app/strings-extra.js'; // texts of the report, the simple-picture fallback and the smart start
import { reportButton } from './app/report.js';
import { initWorking } from './app/working.js';
import { initReading } from './app/reading.js';
import { Stage } from './visual/stage.js';
import { initPictures } from './app/pictures.js';
import { aiSettingsRows } from './app/ai-settings.js';
import { initSplit } from './app/split.js';
import { initView } from './app/view.js';
import { initStartLevels, aiReady } from './app/start-levels.js';
import { initInstall, installRows } from './app/install.js';
import { initPrepare, STUCK } from './app/prepare.js';
import { initPrepScreen } from './app/prep-screen.js';
import { initBack } from './app/back.js';
import { initSectionMarks } from './app/section-marks.js';
import { initProblems } from './app/problems.js';
import { initPicsMenu } from './app/pics-menu.js';
import { initStartScreen } from './app/start-screen.js';
import { openKeyGuide, welcomeOnce } from './app/key-guide.js';
import { settings } from './reader/store/settings.js';
import { t } from './reader/i18n/i18n.js';
import { toast } from './reader/ui/dialog.js';
import { batchLeft } from './app/making.js';
import { speechSupported, loadVoices, onVoicesChanged, voicesFor } from './reader/speech/voices.js';

const $ = (id) => document.getElementById(id);

// ---- what isn't working: the red sign in the top bar ----
const problems = initProblems({ button: $('btnProblems') });
const PROBLEM_TEXT = { drawer: 'probDrawer', picture: 'probPicture', ai: 'probAi' };
// "How to connect a key": the same three steps as the welcome on the first visit (key-guide.js)
const keyFix = { key: 'probFix', run: () => openKeyGuide() };
const report = (p) => {
  if (p.clear) problems.clear(p.clear);
  else problems.set(p.code, PROBLEM_TEXT[p.code], p.detail, p.kind === 'key' ? keyFix : null);
};
const checkAi = () => { if (settings.get('maxLevel') > 0 && !aiReady()) problems.set('noai', 'probNoAi', '', keyFix); else problems.clear('noai'); };
if (!speechSupported()) problems.set('speech', 'probSpeech');
else {
  // No voice at all, or no Hebrew voice (most texts here are Hebrew): both go under the red sign.
  const voices = (v) => {
    if (v && v.length) problems.clear('voices'); else problems.set('voices', 'probVoices');
    if (v && v.length && !voicesFor(v, 'he').length) problems.set('voiceHe', 'probVoiceHe'); else problems.clear('voiceHe');
  };
  loadVoices().then(voices);
  onVoicesChanged(voices);
}
checkAi();

const stage = new Stage({ frame: $('frame'), title: $('vTitle'), note: $('vNote'), theme: () => settings.get('theme'), textMode: () => settings.get('picText'), onTextMode: (m) => settings.set('picText', m), onProblem: report,
  onFailed: (scene, message) => pictures.dropAi(scene, message) });
let reading = null;
let prepare = null;
let marks = null;
let menu = null;
let afterLoad = null; // "prepare all, then start": what to do once the text's saved pictures are in

const reportParts = { get pictures() { return pictures; }, stage, problems };
const pictures = initPictures({
  stage,
  els: { source: $('vSource'), levels: $('vLevels'), note: $('vNote'), progress: $('vProgress') },
  connectKey: () => openKeyGuide(),
  onChange: () => { drawMarks(); if (menu) menu.refresh(); },
  onPrepare: () => prepare && prepare.start(),
  // Once a text is open, every missing picture is made in the background (Omer, Dec 12:
  // "start now" made two and stopped). "Prepare all, then start" uses the same run.
  onLoaded: () => {
    if (afterLoad) { const f = afterLoad; afterLoad = null; f(); } else if (prepare) prepare.auto();
  },
  onProblem: report,
});

function drawMarks() {
  if (!marks) return;
  const a = pictures.api;
  marks.draw({ sections: a.sections, tokens: a.tokens, has: a.has, busy: a.busy, prepared: a.prepared,
    active: !!settings.get('maxLevel') && !!a.aiConfig() });
}

// "Enough ahead": the rest of the pictures will be made before the reading reaches them,
// with a spare of a fifth of the reading time plus half a minute.
const SPARE_SHARE = 0.2;
const SPARE_SECS = 30;
function enoughAhead({ total, done, level, atOnce, gap }) {
  if (done >= total) return true;
  const build = batchLeft(total - done, level, atOnce, 0, gap);
  return build <= reading.secsLeft() * (1 - SPARE_SHARE) - SPARE_SECS;
}
function smartReady() { pictures.note(t('smartReady')); toast(t('smartReady'), 6000); }

const AI_KEYS = ['aiProvider', 'aiKeys', 'aiModels', 'maxLevel', 'aiPaid', 'aiLimit'];
let startLevels = null;
const play = () => { const p = reading.player; if (p.ready && !p.playing) p.play(); };
const prepScreen = initPrepScreen({
  onStart: play,
  onStop: () => prepare.stop(),
  onEarly: play, // start with what's ready; the builder keeps going in the background
  onBack: () => leavePrep(),
  // "try again": while it runs, what hangs is asked afresh; after the end, the failed ones (Omer, Dec 13)
  onRetry: () => {
    if (prepare.running) { prepare.retry(); return; }
    const m = prepScreen.mode;
    prepScreen.open(m);
    (m === 'smart' ? runSmart : runFull)((o) => prepare.retry(o));
  },
});

// The two "build first" ways. begin(opts) starts the build (or tries the failed parts again).
// flowId: a build from an earlier text or screen that ends late must not touch a newer screen.
let flowId = 0;
async function runSmart(begin) {
  const my = ++flowId;
  let open = true;
  const check = (s) => {
    if (!open || my !== flowId) return;
    if (!s.stuck && enoughAhead(s)) { open = false; prepScreen.close(); smartReady(); } else prepScreen.step(s);
  };
  const r = await begin({ onStep: check });
  if (!open || my !== flowId || !prepScreen.isOpen) return;
  open = false;
  if (r.stopped || r.failed) prepScreen.done(r); // the screen says why and offers Start
  else { prepScreen.close(); smartReady(); }
}
async function runFull(begin) {
  const my = ++flowId;
  const r = await begin({ onStep: (s) => { if (my === flowId) prepScreen.step(s); } });
  if (my === flowId && prepScreen.isOpen) prepScreen.done(r);
}

// Back from the waiting screen: the build stops and the start screen shows the same text again.
let lastPending = null; // { c, result } of the text last taken on the start screen
function leavePrep() {
  const keep = lastPending;
  prepScreen.close();
  reading.goHome();
  if (keep) start.take(keep.c, keep.result);
}

// The start screen after a paste: start now, or prepare every picture first and then read.
const canPrepare = () => settings.get('maxLevel') > 0 && aiReady();
const start = initStartScreen({
  box: $('pasteBox'), zone: $('pasteZone'), peek: $('pastePeek'), goRow: $('goRow'),
  btnNow: $('btnGo'), btnPrep: $('btnPrepGo'), btnSmart: $('btnSmartGo'), canPrepare,
  onNow: (c) => reading.handleContent(c),
  // The default (Omer, Dec 12): build first, and as soon as the rest can be made before the
  // reading gets there, show the reading, paused, waiting for ▶.
  onSmart: (c) => {
    prepScreen.open('smart');
    afterLoad = () => runSmart((o) => prepare.start(o));
    reading.handleContent(c, { hold: true });
  },
  onPrep: (c) => {
    // a waiting screen covers the reading; the reading starts only when he presses Start (Omer, Dec 12)
    prepScreen.open();
    afterLoad = () => runFull((o) => prepare.start(o));
    reading.handleContent(c, { hold: true });
  },
});

reading = initReading({
  onWord: (ti) => pictures.at(ti),
  onShown: (result, tokens, pos) => pictures.load(result, tokens, pos),
  onHome: () => { flowId++; prepare.reset(); prepScreen.close(); pictures.clear(); start.clear(); afterLoad = null; },
  onPending: (c, result) => { lastPending = { c, result }; start.take(c, result); },
  settingsExtra: () => [...aiSettingsRows(() => reading.openSettings()), reportRow(), ...installRows()],
  onSetting: (k) => {
    if (k === 'theme' || k === 'uiLang') stage.restyle();
    if (k === 'uiLang') { pictures.redrawBar(); problems.relabel(); drawMarks(); }
    if (AI_KEYS.includes(k)) {
      pictures.settingsChanged(); drawMarks(); checkAi(); start.draw();
      if (prepare) prepare.auto();
    }
    if (startLevels && (k === 'uiLang' || AI_KEYS.includes(k))) startLevels.draw();
  },
});

initSplit({ split: $('split'), divider: $('divider') });
initView({ group: $('viewSwitch') });
startLevels = initStartLevels({ box: $('startLevels'), connectKey: () => openKeyGuide() });
initInstall();
prepare = initPrepare({ pictures, problems });
// try-out only: &trystuck=1 makes requests hang for good; the stuck watch then speaks after 15 s, not 100
if (/[?&]tryout=1\b/.test(location.search) && /[?&]trystuck=1\b/.test(location.search)) STUCK.secs = 15;
initBack({
  prepOpen: () => prepScreen.isOpen,
  leavePrep,
  textOpen: () => document.body.classList.contains('has-doc'),
  home: () => reading.goHome(),
  pending: () => !!start.pending,
  dropPending: () => start.clear(),
  arrow: $('btnBack'),
});
marks = initSectionMarks({ host: document.querySelector('.prog'), fracOf: (ti) => reading.fracOf(ti) });
menu = initPicsMenu({
  button: $('btnPics'), badge: $('picsBadge'), hold: $('picsHold'), progress: $('vProgress'),
  parts: [$('vSource'), $('vLevels'), $('vProgress')],
  prepare: () => prepare.menuPart(),
  connectKey: () => openKeyGuide(),
  onLevel: () => prepare.auto(),
  footer: () => reportButton(reportParts),
});
problems.setFooter(() => reportButton(reportParts));
initWorking({ line: $('vWorking'), progress: $('vProgress') });
$('vProgress').querySelector('.v-prog-stop').addEventListener('click', () => prepare.stop());

// The first visit without a key: a friendly welcome with the steps (not the try-out, which needs none).
welcomeOnce({ skip: () => aiReady() });

// "Save a report to send": what it reads from (js/app/report.js)
function reportRow() { return reportButton(reportParts); }

// For tests: a look at the moving parts.
window.__app = { reading, stage, pictures, prepare, marks, problems, menu, start };
