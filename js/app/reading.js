// The reading half: the reader app's reading engine (js/reader/reading.js, loaded from the
// reader app's site, see js/reader/README.md), set up for this split screen. The text
// scrolls inside its own pane (#textPane); this app has its own warning sign, install row
// and report (js/app/problems.js, install.js, report.js), its own start screen
// (js/app/start-screen.js, through onPending), and doesn't offer the reader's Android app.
//
// Hooks (passed through to the engine):
//   onWord(ti)              the word being read (or jumped to) changed
//   onShown(result, tokens) a new text is on screen (result.doc, result.text)
//   onHome()                back to the start screen
//   onPending(c, result)    a text arrived on the start screen
//   settingsExtra()         extra rows for the settings panel
//   onSetting(key)          a setting changed

import { initReading as initEngine } from '../reader/reading.js';

export function initReading(hooks = {}) {
  return initEngine({ ...hooks, scroller: document.getElementById('textPane'), health: false, androidApp: false });
}
