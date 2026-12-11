// Wires the app together: the reading half (js/app/reading.js, the reader app's
// features), the picture half (stage + pictures), the divider between them, and the
// AI settings, the text/both/picture switch, the start screen's level choice, and
// installing the site as an app, preparing all pictures ahead, and the marks under the
// progress bar. Each part lives in its own file; this one only connects them.
//
//   word being read → pictures.js finds its picture (and asks the AI for better ones)
//   → stage.js shows it in the sealed-off picture frame

import './app/strings.js'; // adds the visual app's texts to the reader's
import { initReading } from './app/reading.js';
import { Stage } from './visual/stage.js';
import { initPictures } from './app/pictures.js';
import { aiSettingsRows } from './app/ai-settings.js';
import { initSplit } from './app/split.js';
import { initView } from './app/view.js';
import { initStartLevels } from './app/start-levels.js';
import { initInstall } from './app/install.js';
import { initPrepare } from './app/prepare.js';
import { initSectionMarks } from './app/section-marks.js';
import { lessonText } from './ai/providers/prepared.js';
import { settings } from './reader/store/settings.js';

const $ = (id) => document.getElementById(id);

const stage = new Stage({ frame: $('frame'), title: $('vTitle'), caption: $('vCaption'), note: $('vNote'), theme: () => settings.get('theme') });
let reading = null;
let prepare = null;
let marks = null;

const pictures = initPictures({
  stage,
  els: { source: $('vSource'), levels: $('vLevels'), note: $('vNote'), progress: $('vProgress') },
  openSettings: () => reading && reading.openSettings(),
  onChange: () => drawMarks(),
  onLoaded: () => prepare && prepare.offer(),
  onPrepare: () => prepare && prepare.start(),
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
    if (k === 'uiLang') pictures.redrawBar();
    if (AI_KEYS.includes(k)) { pictures.settingsChanged(); drawMarks(); }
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
$('vProgress').querySelector('.v-prog-stop').addEventListener('click', () => prepare.stop());

$('btnSample').addEventListener('click', async () => {
  const text = await lessonText('capacitors-1');
  if (text) reading.handleContent({ html: '', text });
});

// For tests and troubleshooting: a look at the moving parts.
window.__app = { reading, stage, pictures, prepare, marks };
