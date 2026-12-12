// Wires the app together: the reading half (js/app/reading.js, the reader app's
// features), the picture half (stage + pictures), the divider between them, and the
// AI settings, the text/both/picture switch, the start screen's level choice, and
// installing the site as an app, preparing all pictures ahead, the marks under the
// progress bar, the picture menu and the red warning sign in the top bar, the start screen
// after a paste (start now, or prepare all pictures first) and the "check pictures" window
// with its troubleshooting log. Each part lives in its own file; this one only connects them.
//
//   word being read → pictures.js finds its picture (and asks the AI for better ones)
//   → stage.js shows it (in the sealed-off frame, or in the page inside the Claude copy)

import './app/strings.js'; // adds the visual app's texts to the reader's
import { initReading } from './app/reading.js';
import { Stage } from './visual/stage.js';
import { initPictures } from './app/pictures.js';
import { aiSettingsRows } from './app/ai-settings.js';
import { initSplit } from './app/split.js';
import { initView } from './app/view.js';
import { initStartLevels, aiReady } from './app/start-levels.js';
import { initInstall } from './app/install.js';
import { initPrepare } from './app/prepare.js';
import { initPrepScreen } from './app/prep-screen.js';
import { initSectionMarks } from './app/section-marks.js';
import { initProblems } from './app/problems.js';
import { initPicsMenu } from './app/pics-menu.js';
import { initStartScreen } from './app/start-screen.js';
import { initDiagSheet } from './app/diag-sheet.js';
import { log } from './app/diag.js';
import { inClaudePage } from './ai/live/claude-account.js';
import { settings } from './reader/store/settings.js';
import { speechSupported, loadVoices, onVoicesChanged, voicesFor } from './reader/speech/voices.js';
import { deepCheck } from './visual/look-check.js';
import { visualAt } from './visual/plan.js';

const $ = (id) => document.getElementById(id);

// ---- what isn't working: the red sign in the top bar ----
let diag = null;
const problems = initProblems({ button: $('btnProblems'), onCheck: () => diag.open() });
const PROBLEM_TEXT = { drawer: 'probDrawer', picture: 'probPicture', ai: 'probAi' };
const report = (p) => {
  if (p.clear) problems.clear(p.clear);
  else { log('problem', p.code + (p.detail ? ': ' + p.detail : '')); problems.set(p.code, PROBLEM_TEXT[p.code], p.detail); }
};
const checkAi = () => { if (settings.get('maxLevel') > 0 && !aiReady()) problems.set('noai', 'probNoAi'); else problems.clear('noai'); };
if (!speechSupported()) problems.set('speech', 'probSpeech');
else {
  // No voice at all, or no Hebrew voice (most texts here are Hebrew): both go under the red sign,
  // not only in Settings, so they are seen without opening Settings.
  const voices = (v) => {
    if (v && v.length) problems.clear('voices'); else problems.set('voices', 'probVoices');
    if (v && v.length && !voicesFor(v, 'he').length) problems.set('voiceHe', 'probVoiceHe'); else problems.clear('voiceHe');
  };
  loadVoices().then(voices);
  onVoicesChanged(voices);
}
checkAi();

// Inside the Claude copy a sealed-off frame never starts, so pictures are drawn in the page
// there. ?frame=off / ?frame=on in the address forces one way (for testing).
const forced = /[?&]frame=(on|off)\b/.exec(location.search);
const inClaude = inClaudePage() || /claudeusercontent\.com$|(^|\.)claude\.ai$/.test(location.hostname);
const stage = new Stage({ frame: $('frame'), title: $('vTitle'), note: $('vNote'), theme: () => settings.get('theme'),
  inPage: forced ? forced[1] === 'off' : inClaude, onProblem: report });
log('app', 'started' + (inClaude ? ' inside Claude' : '') + (forced ? ' (frame=' + forced[1] + ')' : ''));
let reading = null;
let prepare = null;
let marks = null;
let menu = null;

const pictures = initPictures({
  stage,
  els: { source: $('vSource'), levels: $('vLevels'), note: $('vNote'), progress: $('vProgress'), allow: $('vAllow') },
  openSettings: () => reading && reading.openSettings(),
  onChange: () => { drawMarks(); if (menu) menu.refresh(); },
  onPrepare: () => prepare && prepare.start(),
  onLoaded: () => { if (afterLoad) { const f = afterLoad; afterLoad = null; f(); } },
  onProblem: report,
});

function drawMarks() {
  if (!marks) return;
  const a = pictures.api;
  marks.draw({ sections: a.sections, tokens: a.tokens, has: a.has, busy: a.busy, prepared: a.prepared,
    active: !!settings.get('maxLevel') && !!a.aiConfig() });
}

const AI_KEYS = ['aiProvider', 'aiKeys', 'aiModels', 'maxLevel'];
let startLevels = null;
let afterLoad = null; // what to do once a text's pictures are ready ("prepare all, then start")
const prepScreen = initPrepScreen({
  onStart: () => { const p = reading.player; if (p.ready && !p.playing) p.play(); },
  onStop: () => prepare.stop(),
});

// The start screen after a paste: start now, or prepare every picture first and then read.
const canPrepare = () => settings.get('maxLevel') > 0 && aiReady();
const start = initStartScreen({
  box: $('pasteBox'), zone: $('pasteZone'), peek: $('pastePeek'), goRow: $('goRow'),
  btnNow: $('btnGo'), btnPrep: $('btnPrepGo'), canPrepare,
  onNow: (c) => reading.handleContent(c),
  onPrep: (c) => {
    log('app', 'prepare all pictures, then start');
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
  settingsExtra: () => aiSettingsRows(() => reading.openSettings()),
  onSetting: (k) => {
    if (k === 'theme' || k === 'uiLang') stage.restyle();
    if (k === 'uiLang') { pictures.redrawBar(); problems.relabel(); }
    if (AI_KEYS.includes(k)) { pictures.settingsChanged(); drawMarks(); checkAi(); }
    if (k === 'uiLang') drawMarks();
    if (startLevels && (k === 'uiLang' || AI_KEYS.includes(k))) startLevels.draw();
    if (AI_KEYS.includes(k)) start.draw();
  },
});

initSplit({ split: $('split'), divider: $('divider') });
initView({ group: $('viewSwitch') });
startLevels = initStartLevels({ box: $('startLevels'), openSettings: () => reading.openSettings() });
initInstall();
prepare = initPrepare({ pictures, openSettings: () => reading.openSettings() });
marks = initSectionMarks({ host: document.querySelector('.prog'), fracOf: (ti) => reading.fracOf(ti) });
menu = initPicsMenu({
  button: $('btnPics'), badge: $('picsBadge'), hold: $('picsHold'), progress: $('vProgress'),
  parts: [$('vSource'), $('vLevels'), $('vProgress')],
  prepare: () => prepare.menuPart(),
  openSettings: () => reading.openSettings(),
  onCheck: () => diag.open(),
});
diag = initDiagSheet({
  aiConfig: () => pictures.api.aiConfig(),
  current: () => (stage.current ? { visual: visualAt(stage.current.scene, stage.current.step), level: stage.current.scene.level || 0 } : null),
  onAiOk: () => { if (pictures.api.aiConfig() && pictures.api.aiConfig().provider === 'claude-account') pictures.api.claudeAllowed(); },
  facts: () => ({
    drawing: stage.mode + (stage.ready ? ', ready' : ', not ready') + ', ' + stage.drawn + ' picture(s) drawn',
    level: settings.get('maxLevel'),
    ai: (pictures.api.aiConfig() || {}).provider || 'none',
    claudeAllowed: pictures.api.claudeOk ? 'yes' : 'no',
    text: pictures.api.sections.length + ' parts, ' + pictures.state.ai.size + ' AI pictures',
    problems: problems.list().map((p) => p.code + (p.detail ? ' (' + p.detail + ')' : '')).join('; ') || 'none',
  }),
});
$('vProgress').querySelector('.v-prog-stop').addEventListener('click', () => prepare.stop());

// For tests and troubleshooting: a look at the moving parts.
window.__lastPictureCheck = () => stage.lastCheck || 'none yet';
window.__deepCheck = deepCheck;
window.__app = { reading, stage, pictures, prepare, marks, problems, menu, start, diag };
