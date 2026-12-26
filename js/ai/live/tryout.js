// A stand-in "AI" for checking the whole picture path without any account, key or cost:
// it answers every section with a ready-made picture (two capacitor plates in 3D, a
// diagram, a graph beside a 3D model, or a model with a slider, by the level asked), written the
// way Gemini really writes (Dec 12, Omer's reports: "type" or "rect": {...} instead of "shape",
// "box": true, a step's changes as a map of ids), with two steps that start at words of the
// section. Its answer then goes through the same reading, checking and drawing as a real one.
// It is offered only when the page address ends with ?tryout=1 (for testing).
// With &tryformula=1 the level-3 answer puts a formula card with its legend beside the 3D
// model in place of the graph (Omer's real part 2, Dec 12: C = κC0), to check that card.
// With &tryshape=<type> or &tryshape=mix every part gets one of the general idea pictures
// (process, timeline, compare, cycle, tree, cause, plot, labelled, art; ./tryout-shapes.js).
// With &trymodel=<name> or &trymodel=mix every part gets a ready-made 3D model from the library
// (cell, volcano, capacitor...; ./tryout-models.js).
// With &trycircuit=1 a general picture is swapped for a worked example's circuit (./tryout-circuit.js).
// With &tryparts=1 (or a recipe name) every part gets a 3D recipe of ready-made parts (./tryout-parts.js).
// With &trystory=1 a text that looks like a story gets a story card and scenes (./tryout-story.js).
// With &tryhang=N the first N requests get no answer (Omer's phone, Dec 13): each is given up
// after its time limit, at most 12 s here ('slow'), to see the next try. With &trystuck=1 they
// never end at all (only "try again" or leaving ends them), and the stuck watch speaks after 15 s.

import { shapeAnswer } from './tryout-shapes.js';
import { modelAnswer } from './tryout-models.js';
import { circuitAnswer } from './tryout-circuit.js';
import { partsAnswer } from './tryout-parts.js';
import { storyAnswer, storyCardAnswer } from './tryout-story.js';
import { CARD_SYSTEM } from '../story-prompt.js';
import { AiError } from './http.js';

const query = (re) => (typeof location !== 'undefined' && re.exec(location.search || '')) || null;
let hung = 0; // requests left unanswered so far (&tryhang)

/** No answer: given up after the time limit (at most 12 s), or never with &trystuck=1; a cancel ends it. */
function hang(signal, timeoutMs) {
  const forever = !!query(/[?&]trystuck=1\b/);
  return new Promise((_, reject) => {
    const cancel = () => { const e = new Error('cancelled'); e.name = 'AbortError'; reject(e); };
    if (signal) { if (signal.aborted) return cancel(); signal.addEventListener('abort', cancel, { once: true }); }
    if (!forever) setTimeout(() => reject(new AiError('slow', 'no answer after ' + Math.round(Math.min(timeoutMs || 12000, 12000) / 1000) + ' s (try-out)')), Math.min(timeoutMs || 12000, 12000));
  });
}

export const tryoutOn = () => typeof location !== 'undefined' && /[?&]tryout=1\b/.test(location.search || '');

const PLATES = (n) => Array.from({ length: n }, (_, i) => {
  const x = (i - (n - 1) / 2) * 1.6;
  return [
    { id: 'p' + i + 'a', box: true, at: [x, 0.9, 0], size: [1.1, 0.12, 1.1], color: 'plus', label: '+Q' },
    { id: 'p' + i + 'b', type: 'box', at: [x, -0.9, 0], size: [1.1, 0.12, 1.1], color: 'minus', label: '−Q' },
    { id: 'f' + i, arrow: true, from: [x, 0.75, 0], to: [x, -0.75, 0], color: 'field' },
  ];
}).flat();

/** The ready-made answer for a level (1–4), as the text an AI would send back. `text` = the
 *  section's text (its words start the two steps). */
export function tryoutAnswer(level, title, text) {
  const lv = Math.max(1, Math.min(4, Math.round(level) || 3));
  let visual;
  if (lv <= 2) {
    visual = { kind: 'diagram', view: [400, 300], items: [
      { id: 'a', rect: { x: 120, y: 80, w: 160, h: 12 }, fill: 'plus' },
      { id: 'b', type: 'rect', x: 120, y: 208, w: 160, h: 12, fill: 'minus' },
      { id: 'e', arrow: true, x1: 200, y1: 98, x2: 200, y2: 202, stroke: 'field', sw: 3, flow: lv === 2 },
      { id: 't', text: { x: 200, y: 50, text: title || 'קבל', anchor: 'middle', size: 18 } }] };
  } else {
    visual = { kind: 'scene3d', camera: { yaw: 0.6, pitch: 0.35 }, objects: PLATES(2) };
    if (lv === 4) {
      visual.controls = [{ id: 'd', label: 'מרחק', min: 0.6, max: 2, step: 0.1, value: 1.2 }];
      visual.objects = visual.objects.map((o) => (o.box || o.type === 'box' ? { ...o, at: [o.at[0], o.at[1] > 0 ? '=d/2+0.3' : '=-d/2-0.3', 0] } : o));
    } else {
      // level 3: a graph (or a formula card) beside the 3D model, the way the AI is asked to do it
      const formula = typeof location !== 'undefined' && /[?&]tryformula=1\b/.test(location.search || '');
      if (formula) visual = { kind: 'pair', b: visual, a: { kind: 'formula', tex: 'C = \\kappa C_0', legend: [
        { id: 'k', sym: '\\kappa', text: 'מקדם דיאלקטרי' }, { id: 'c0', sym: 'C_0', text: 'קיבול בלי חומר' }] } };
      else visual = { kind: 'pair', a: { kind: 'graph', x: { label: 'V', max: 10 }, y: { label: 'q', max: 10 },
        lines: [{ id: 'c', slope: 0.8, label: 'C' }], points: [{ id: 'p', x: 6, y: 4.8, guides: true }] }, b: visual };
    }
  }
  // two steps, written as Gemini writes them: a map of ids, and a single item
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const from = (k) => (words.length >= k + 4 ? words.slice(k, k + 4).join(' ') : '');
  const steps = [];
  const hl = lv <= 2 ? { a: { fill: 'hl' } } : lv === 3 ? { p0a: { color: 'hl' } } : { p0a: { color: 'hl' }, p1a: { color: 'hl' } };
  if (from(6)) steps.push({ from: from(6), caption: 'הלוח העליון מודגש.', visual: hl });
  if (from(18)) steps.push({ from: from(18), caption: 'השדה בין הלוחות.', visual: lv <= 2 ? { id: 'e', stroke: 'hl', sw: 5 } : { f0: { color: 'hl' } } });
  return JSON.stringify({ level: lv, title: title || 'חיבור קבלים במקביל', caption: 'שני קבלים, כל אחד עם לוחות טעונים.', visual, steps });
}

export const tryout = {
  id: 'tryout',
  label: 'Try-out (no AI, for testing)',
  keyPage: '',
  defaultModel: '',
  cheapModel: '',
  needsKey: false,
  available: tryoutOn,
  async complete({ system, user, signal, timeoutMs }) {
    const story = !!query(/[?&]trystory=1\b/);
    if (system === CARD_SYSTEM) return { text: storyCardAnswer(story), usage: { input: 0, output: 0 } };
    const hangN = query(/[?&]tryhang=(\d+)/);
    if (hangN && hung < +hangN[1]) { hung++; await hang(signal, timeoutMs); }
    const want = /level (\d)/.exec(user || '');
    await new Promise((r) => setTimeout(r, 600)); // a short wait, like a real answer
    const sec = /"""\n([\s\S]*?)\n"""/.exec(user || '');
    const shape = typeof location !== 'undefined' && /[?&]tryshape=([a-z]+)/.exec(location.search || '');
    const model = typeof location !== 'undefined' && /[?&]trymodel=([a-z_,]+)/.exec(location.search || '');
    const body = sec ? sec[1] : '';
    const circ = !!query(/[?&]trycircuit=1\b/);
    const parts = query(/[?&]tryparts=([a-z0-9]+)/);
    const text = story ? storyAnswer(body) : parts ? partsAnswer(parts[1], body) : circ ? circuitAnswer(body) : model ? modelAnswer(model[1], body) : shape ? shapeAnswer(shape[1], body) : tryoutAnswer(want ? +want[1] : 3, '', body);
    return { text, usage: { input: 0, output: 0 } };
  },
};
