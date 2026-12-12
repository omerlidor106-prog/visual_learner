// The "check pictures" window: a way to find out, inside the Claude copy, why pictures don't
// show, without anyone from outside looking. It draws two test pictures (a flat diagram and
// a 3D one) in a small box of its own, can try the connected AI once, and shows the
// troubleshooting log (js/app/diag.js) with a button that copies it, so Omer can send it.
// Reached from the red warning sign's list and from the picture menu.

import { el, openSheet } from '../reader/ui/sheet.js';
import { t } from '../reader/i18n/i18n.js';
import { log, report, onLog } from './diag.js';
import { drawerIn } from '../visual/inpage.js';
import { tryoutAnswer } from '../ai/live/tryout.js';
import { testConnection } from '../ai/generator.js';

/**
 * @param {object} o
 * @param {() => object} o.facts         extra lines for the report (mode, level, problems...)
 * @param {() => object|null} o.aiConfig the connected AI, or null
 * @param {() => void} [o.onAiOk]        the AI answered (e.g. Claude allowed)
 * @param {() => ({ visual: object, level: number }|null)} [o.current]  the picture the main view shows now
 */
export function initDiagSheet({ facts, aiConfig, onAiOk, current }) {
  function testPictures(box, status) {
    log('test', 'test picture: starting a drawer in the window');
    drawHere(box, status, [1, 3].map((lv) => ({ lv, visual: JSON.parse(tryoutAnswer(lv, t('diagTestTitle'))).visual })));
  }

  // The very picture the main view should be showing, drawn here: if it shows here and not
  // there, the picture is fine and the trouble is in the main view's place on the screen.
  function testCurrent(box, status) {
    const c = current && current();
    if (!c || !c.visual) { status.textContent = t('diagNoCurrent'); log('test', 'no picture in the main view to copy'); return; }
    log('test', 'drawing the main view\'s picture (' + c.visual.kind + ', level ' + c.level + ') in the window');
    drawHere(box, status, [{ lv: c.level, visual: c.visual }], t('diagCurrentOk'));
  }

  function drawHere(box, status, pics, okText) {
    box.textContent = '';
    status.textContent = t('diagTesting');
    let i = 0;
    let timer = null;
    let send = null;
    const next = () => {
      if (i >= pics.length) { status.textContent = okText || t('diagTestOk'); log('test', 'all ' + pics.length + ' picture(s) drawn in the window'); return; }
      const p = pics[i];
      const key = 'test#' + i;
      log('test', 'sending test picture ' + (i + 1) + ' (' + p.visual.kind + ')');
      timer = setTimeout(() => { status.textContent = t('diagTestNo'); log('test', 'test picture ' + (i + 1) + ': no answer in 5 s'); }, 5000);
      send({ type: 'show', scene: 'test' + i, key, level: p.lv, visual: p.visual });
    };
    drawerIn(box, (m) => {
      if (m.type === 'shown' && m.key === 'test#' + i) {
        clearTimeout(timer);
        const r = box.getBoundingClientRect();
        log('test', 'test picture ' + (i + 1) + ' drawn, box ' + Math.round(r.width) + 'x' + Math.round(r.height));
        i++;
        setTimeout(next, 1500);
      } else if (m.type === 'failed') {
        clearTimeout(timer);
        status.textContent = t('diagTestFail');
        log('test', 'test picture ' + (i + 1) + ' failed: ' + m.message);
      }
    }).then((d) => { send = d.send; next(); }, (e) => {
      status.textContent = t('diagTestFail');
      log('test', 'the drawer could not start: ' + ((e && e.message) || e));
    });
  }

  async function testAi(status) {
    const ai = aiConfig();
    if (!ai) { status.textContent = t('diagAiNone'); log('test', 'AI test: no AI connected'); return; }
    status.textContent = t('diagAiWait');
    log('test', 'AI test: asking ' + ai.provider);
    try {
      await testConnection(ai);
      status.textContent = t('diagAiOk');
      log('test', 'AI test: answered');
      if (onAiOk) onAiOk();
    } catch (e) {
      status.textContent = t('diagAiFail') + ' ' + ((e && e.message) || e);
      log('test', 'AI test failed: ' + (e && e.kind ? e.kind + ', ' : '') + ((e && e.message) || e));
    }
  }

  async function copy(text, area, status) {
    try { await navigator.clipboard.writeText(text); status.textContent = t('diagCopied'); return; }
    catch (e) { /* not allowed here: select and copy the old way */ }
    area.focus();
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    status.textContent = ok ? t('diagCopied') : t('diagCopyByHand');
  }

  function open() {
    const picStatus = el('p', { class: 'ai-note', role: 'status' });
    const aiStatus = el('p', { class: 'ai-note', role: 'status' });
    const copyStatus = el('p', { class: 'ai-note', role: 'status' });
    const box = el('div', { class: 'diag-box' });
    const area = el('textarea', { class: 'diag-log', readonly: true, dir: 'ltr', rows: '10' });
    const refresh = () => { area.value = report(facts); };
    refresh();
    const stop = onLog(refresh);
    const body = el('div', { class: 'diag-sheet' },
      el('p', { text: t('diagIntro') }),
      el('button', { class: 'btn primary', text: t('diagTestBtn'), onclick: () => testPictures(box, picStatus) }),
      el('button', { class: 'btn', text: t('diagCurrentBtn'), onclick: () => testCurrent(box, picStatus) }),
      picStatus, box,
      el('button', { class: 'btn', text: t('diagAiBtn'), onclick: () => testAi(aiStatus) }),
      aiStatus,
      el('h3', { text: t('diagLogTitle') }),
      area,
      el('button', { class: 'btn', text: t('diagCopy'), onclick: () => { refresh(); copy(area.value, area, copyStatus); } }),
      copyStatus);
    log('test', 'check window opened');
    openSheet(t('diagTitle'), body, stop);
  }

  return { open };
}
