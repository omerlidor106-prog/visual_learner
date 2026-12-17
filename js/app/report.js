// "Save a report to send" (Omer, Dec 12: "can you build a check so I can send you what really
// happens?"). One press makes one file with everything needed to see why a picture looks the
// way it does on his device: for every part of the open text its words, what was asked of
// Gemini and the answer exactly as it came back (js/ai/ai-log.js), the picture as the app
// kept it, and what the picture frame really drew (frame/draw-report.js: shapes, formulas,
// 3D objects, a pixel sample). Plus the device, the light/dark look, the interface language,
// the settings and what the red sign lists. The Gemini key is never in it: it is left out of
// the settings and anything that looks like a key is blanked before the file is made.
// The file can be saved (download) or copied; he attaches it in the chat.

import { el, openSheet } from '../reader/ui/sheet.js';
import { t, uiLang } from '../reader/i18n/i18n.js';
import { settings } from '../reader/store/settings.js';
import { aiLog } from '../ai/ai-log.js';
import { systemPrompt } from '../ai/prompt.js';

const BUILD = '2026-12-17 round 19'; // raise it every round, so a report shows which version ran

/** @param {{ pictures, stage, problems, reading }} app */
export function buildReport(app) {
  const { pictures, stage, problems } = app;
  const s = pictures.state || {};
  const sections = (s.sections || []);
  const log = aiLog();
  const draws = stage.draws ? stage.draws.slice() : [];
  const parts = sections.map((sec) => {
    const scene = s.ai && s.ai.get(sec.k);
    const sceneId = scene && scene.id;
    return {
      part: sec.k,
      words: sec.text,
      aiPicture: scene ? { level: scene.level, title: scene.title, visual: scene.visual, steps: scene.steps } : null,
      making: s.busy && s.busy.has(sec.k) ? 'being made now' : s.failed && s.failed.has(sec.k) ? 'failed (' + s.failed.get(sec.k) + ')' : scene ? 'ready' : 'not made',
      requests: log.filter((e) => e.section === sec.k && String(e.sectionText || '').slice(0, 200) === String(sec.text).slice(0, 200)),
      drawn: draws.filter((d) => sceneId && String(d.key).startsWith(sceneId + '/')).slice(-3),
    };
  });
  const all = settings.all();
  const keys = all.aiKeys || {};
  const safe = { ...all, aiKeys: Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, v ? 'connected (' + String(v).length + ' characters, left out)' : 'none'])) };
  const report = {
    report: 'Visual Learner report',
    build: BUILD,
    made: new Date().toISOString(),
    device: {
      userAgent: navigator.userAgent, languages: navigator.languages, screen: [screen.width, screen.height],
      window: [innerWidth, innerHeight], pixelRatio: devicePixelRatio,
      deviceDark: matchMedia('(prefers-color-scheme: dark)').matches,
      installed: matchMedia('(display-mode: standalone)').matches,
    },
    look: { theme: all.theme, interfaceLanguage: uiLang(), pageDirection: document.documentElement.dir, view: document.body.dataset.view },
    settings: safe,
    redSign: problems.list().map(({ code, key, detail }) => ({ code, text: t(key), detail })),
    picturesThatCouldNotBeDrawn: (s.broken || []).map((b) => ({ part: b.part, message: b.message, picture: b.scene })),
    text: { parts: sections.length, partBeingRead: pictures.api ? pictures.api.here : null, framePictures: stage.drawn },
    parts,
    otherRequests: log.filter((e) => !parts.some((p) => p.requests.includes(e))).slice(-15),
    frameMessages: (stage.log || []).slice(-40),
    instructionsToGemini: systemPrompt(),
  };
  return scrub(JSON.stringify(report, null, 1), Object.values(keys));
}

/** Blank the key wherever it might appear, and anything shaped like a Google key. */
export function scrub(text, keys) {
  let out = text;
  for (const k of keys) if (k && String(k).length >= 8) out = out.split(String(k)).join('[key left out]');
  return out.replace(/AIza[0-9A-Za-z_-]{20,}/g, '[key left out]');
}

const fileName = () => 'visual-learner-report-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.json';

/** The sheet: what the report holds, then "save file" and "copy". */
export function openReport(app) {
  const out = el('p', { class: 'ai-note', role: 'status', text: '' });
  const make = () => buildReport(app);
  const save = el('button', { class: 'btn primary', type: 'button', text: t('repSave'), onclick: () => {
    try {
      const blob = new Blob([make()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName();
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      out.textContent = t('repSaved', a.download);
    } catch (e) { out.textContent = t('repFailed'); }
  } });
  const copy = el('button', { class: 'btn', type: 'button', text: t('repCopy'), onclick: async () => {
    try { await navigator.clipboard.writeText(make()); out.textContent = t('repCopied'); }
    catch (e) { out.textContent = t('repCopyFailed'); }
  } });
  const n = aiLog().length;
  openSheet(t('repTitle'), el('div', { class: 'report-sheet' },
    el('p', { text: t('repWhat') }),
    el('p', { class: 'ai-note', text: t('repCount', n) }),
    el('p', { class: 'ai-note', text: t('repNoKey') }),
    el('div', { class: 'row' }, save, copy), out));
}

/** The button that opens it, for Settings, the picture menu and the red sign's list. */
export const reportButton = (app, cls = 'btn') => el('button', { class: cls + ' report-btn', type: 'button', text: t('repButton'), onclick: () => openReport(app) });
