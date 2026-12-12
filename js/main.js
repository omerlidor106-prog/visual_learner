// Wires the app together: the reading half (js/app/reading.js, the reader app's
// features), the picture half (stage + pictures), the divider between them, the
// Gemini settings and the steps for connecting a free key (with a welcome on the first visit),
// the text/both/picture switch, the start screen's level choice,
// installing the site as an app, the background builder that makes every missing picture
// (prepare.js) and its waiting screen, the marks under the progress bar, the picture menu
// and the red warning sign in the top bar, and the "save a report to send" button (in
// Settings, the picture menu and the red sign's list). Each part lives in its own file; this one only
// connects them.
//
//   word being read → pictures.js finds its picture (and asks Gemini for better ones)
//   → stage.js shows it in the sealed-off picture frame

import './app/strings.js'; // adds the visual app's texts to the reader's
import './app/strings-report.js'; // the texts of "save a report to send"
import { reportButton } from './app/report.js';
import { initReading } from './app/reading.js';
import { Stage } from './visual/stage.js';
import { initPictures } from './app/pictures.js';
import { aiSettingsRows } from './app/ai-settings.js';
import { initSplit } from './app/split.js';
import { initView } from './app/view.js';
import { initStartLevels, aiReady } from './app/start-levels.js';
import { initInstall, installRows } from './app/install.js';
import { initPrepare } from './app/prepare.js';
import { initPrepScreen } from './app/prep-screen.js';
import { initSectionMarks } from './app/section-marks.js';
import { initProblems } from './app/problems.js';
import { initPicsMenu } from './app/pics-menu.js';
import { initStartScreen } from './app/start-screen.js';
import { openKeyGuide, welcomeOnce } from './app/key-guide.js';
import { settings } from './reader/store/settings.js';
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

const stage = new Stage({ frame: $('frame'), title: $('vTitle'), note: $('vNote'), theme: () => settings.get('theme'), onProblem: report });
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

const AI_KEYS = ['aiProvider', 'aiKeys', 'aiModels', 'maxLevel', 'aiPaid', 'aiLimit'];
let startLevels = null;
const play = () => { const p = reading.player; if (p.ready && !p.playing) p.play(); };
const prepScreen = initPrepScreen({
  onStart: play,
  onStop: () => prepare.stop(),
  onEarly: play, // start with what's ready; the builder keeps going in the background
});

// The start screen after a paste: start now, or prepare every picture first and then read.
const canPrepare = () => settings.get('maxLevel') > 0 && aiReady();
const start = initStartScreen({
  box: $('pasteBox'), zone: $('pasteZone'), peek: $('pastePeek'), goRow: $('goRow'),
  btnNow: $('btnGo'), btnPrep: $('btnPrepGo'), canPrepare,
  onNow: (c) => reading.handleContent(c),
  onPrep: (c) => {
    // a waiting screen covers the reading; the reading starts only when he presses Start (Omer, Dec 12)
    prepScreen.open();
    afterLoad = async () => {
      const r = await prepare.start({ onStep: (s) => prepScreen.step(s) });
      prepScreen.done(r);
    };
    reading.handleContent(c, { hold: true });
  },
});

reading = initReading({
  onWord: (ti) => pictures.at(ti),
  onShown: (result, tokens, pos) => pictures.load(result, tokens, pos),
  onHome: () => { prepare.reset(); prepScreen.close(); pictures.clear(); start.clear(); afterLoad = null; },
  onPending: (c, result) => start.take(c, result),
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
prepare = initPrepare({ pictures });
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
$('vProgress').querySelector('.v-prog-stop').addEventListener('click', () => prepare.stop());

// The first visit without a key: a friendly welcome with the steps (not the try-out, which needs none).
welcomeOnce({ skip: () => aiReady() });

// "Save a report to send": what it reads from (js/app/report.js)
function reportRow() { return reportButton(reportParts); }

// For tests: a look at the moving parts.
window.__app = { reading, stage, pictures, prepare, marks, problems, menu, start };
