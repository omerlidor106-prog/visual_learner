// Wires the app together: the reading half (js/app/reading.js, the reader app's
// features), the picture half (stage + pictures), the divider between them, and the
// AI settings, the text/both/picture switch, the start screen's level choice, and
// installing the site as an app, preparing all pictures ahead, the marks under the
// progress bar, the picture menu and the red warning sign in the top bar. Each part lives
// in its own file; this one only connects them.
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
import { initSectionMarks } from './app/section-marks.js';
import { initProblems } from './app/problems.js';
import { initPicsMenu } from './app/pics-menu.js';
import { lessonText } from './ai/providers/prepared.js';
import { inClaudePage } from './ai/live/claude-account.js';
import { settings } from './reader/store/settings.js';
import { speechSupported, loadVoices, onVoicesChanged, voicesFor } from './reader/speech/voices.js';

const $ = (id) => document.getElementById(id);

// ---- what isn't working: the red sign in the top bar ----
const problems = initProblems({ button: $('btnProblems') });
const PROBLEM_TEXT = { drawer: 'probDrawer', picture: 'probPicture', ai: 'probAi' };
const report = (p) => { if (p.clear) problems.clear(p.clear); else problems.set(p.code, PROBLEM_TEXT[p.code], p.detail); };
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
let reading = null;
let prepare = null;
let marks = null;
let menu = null;

const pictures = initPictures({
  stage,
  els: { source: $('vSource'), levels: $('vLevels'), note: $('vNote'), progress: $('vProgress') },
  openSettings: () => reading && reading.openSettings(),
  onChange: () => { drawMarks(); if (menu) menu.refresh(); },
  onPrepare: () => prepare && prepare.start(),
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

reading = initReading({
  onWord: (ti) => pictures.at(ti),
  onShown: (result, tokens, pos) => pictures.load(result, tokens, pos),
  onHome: () => { prepare.reset(); pictures.clear(); },
  settingsExtra: () => aiSettingsRows(() => reading.openSettings()),
  onSetting: (k) => {
    if (k === 'theme' || k === 'uiLang') stage.restyle();
    if (k === 'uiLang') { pictures.redrawBar(); problems.relabel(); }
    if (AI_KEYS.includes(k)) { pictures.settingsChanged(); drawMarks(); checkAi(); }
    if (k === 'uiLang') drawMarks();
    if (startLevels && (k === 'uiLang' || AI_KEYS.includes(k))) startLevels.draw();
  },
});

initSplit({ split: $('split'), divider: $('divider') });
initView({ group: $('viewSwitch') });
startLevels = initStartLevels({ box: $('startLevels'), openSettings: () => reading.openSettings() });
initInstall({ button: $('btnInstall') });
prepare = initPrepare({ pictures, openSettings: () => reading.openSettings() });
marks = initSectionMarks({ host: document.querySelector('.prog'), fracOf: (ti) => reading.fracOf(ti) });
menu = initPicsMenu({
  button: $('btnPics'), badge: $('picsBadge'), hold: $('picsHold'), progress: $('vProgress'),
  parts: [$('vSource'), $('vLevels'), $('vProgress')],
  prepare: () => prepare.menuPart(),
  openSettings: () => reading.openSettings(),
});
$('vProgress').querySelector('.v-prog-stop').addEventListener('click', () => prepare.stop());

$('btnSample').addEventListener('click', async () => {
  const text = await lessonText('capacitors-1');
  if (text) reading.handleContent({ html: '', text });
});

// For tests and troubleshooting: a look at the moving parts.
window.__app = { reading, stage, pictures, prepare, marks, problems, menu };
