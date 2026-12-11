// Wires the app together: the text half (reader), the picture half (stage), the
// divider between them, the playback bar, and the start screen. Each part lives in its
// own file; this one only connects them.
//
//   text read aloud → word being read → sync.js finds its picture → stage.js shows it

import { Reader } from './reader/reader.js';
import { Stage } from './visual/stage.js';
import { anchorPlan, activeAt } from './visual/sync.js';
import { makePlan } from './ai/generator.js';
import { initSplit } from './app/split.js';
import { initControls } from './app/controls.js';
import { initInput } from './app/input.js';
import { t, applyStrings } from './app/strings.js';

const $ = (id) => document.getElementById(id);
const state = { anchored: null, plan: null, loadId: 0 };

const stage = new Stage({ frame: $('frame'), title: $('vTitle'), caption: $('vCaption'), note: $('vNote') });
let controls = null;

const reader = new Reader({
  docEl: $('doc'),
  scroller: $('textPane'),
  onPosition: (ti) => showPictureFor(ti),
  onState: (on) => controls.setPlaying(on),
  onNoHebrew: () => notice(t('noHebrew')),
});

function showPictureFor(ti) {
  if (!state.anchored) return;
  const a = activeAt(state.anchored, ti);
  if (!a) return;
  stage.show(state.anchored.scenes[a.si].scene, a.step);
}

async function openText(content) {
  const result = reader.load(content);
  if (!result) { notice(t('emptyText')); return; }
  const id = ++state.loadId;
  $('start').hidden = true;
  $('doc').hidden = false;
  $('bar').hidden = false;
  document.body.classList.add('has-doc');
  state.anchored = null;
  stage.clear();
  $('vTitle').textContent = t('loading');
  const plan = await makePlan({ doc: result.doc, text: result.text });
  if (id !== state.loadId) return; // another text was opened meanwhile
  state.plan = plan;
  state.anchored = anchorPlan(plan, reader.tokens);
  if (state.anchored.missing.length) console.warn('Pictures whose place in the text was not found:', state.anchored.missing);
  $('vSource').textContent = t(plan.source === 'prepared' ? 'sourcePrepared' : 'sourceBasic');
  showPictureFor(reader.pos);
}

function goHome() {
  reader.clear();
  stage.clear();
  state.anchored = null;
  state.loadId++;
  $('doc').hidden = true;
  $('bar').hidden = true;
  $('start').hidden = false;
  $('vSource').textContent = '';
  document.body.classList.remove('has-doc');
}

function notice(text) {
  const n = $('notice');
  n.textContent = text;
  n.hidden = false;
  clearTimeout(notice.timer);
  notice.timer = setTimeout(() => { n.hidden = true; }, 6000);
}

function init() {
  applyStrings();
  controls = initControls(reader);
  initSplit({ split: $('split'), divider: $('divider') });
  initInput({ zone: $('pasteZone'), useBtn: $('btnUse'), sampleBtn: $('btnSample'), onContent: openText });
  $('btnNew').addEventListener('click', goHome);
  $('brand').addEventListener('click', goHome);
  if (!reader.supported) $('noSpeech').hidden = false;
  // For tests and troubleshooting: a look at the moving parts.
  window.__app = { reader, stage, state };
}

init();
