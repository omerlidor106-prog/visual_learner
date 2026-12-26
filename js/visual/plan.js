// The "visual plan" for a text: which picture goes with which part of the text.
// Whoever makes a plan (a ready-made lesson, the simple built-in maker, or later a live
// AI) hands back this same shape, so the rest of the app never cares where it came from.
//
// plan = {
//   title, source: 'prepared' | 'basic' | 'ai',
//   scenes: [{
//     id, title, caption,
//     from: 'first words of the part this picture goes with'   (or at: { block: n })
//     visual: { kind: 'scene3d' | 'diagram' | 'graph' | 'cards' | 'formula' | 'pair' | one of the idea
//              types in tidy-concept.js (process, timeline, compare, …), ...its own settings },
//     steps: [{ from | at, caption?, visual: { ...only what changes } }]   (optional)
//     section?: n (which section of the text, see js/ai/sections.js),
//     level?: 1-4 (how rich the picture is: still, moving, 3D, a model to play with)
//   }]
// }
//
// Steps build on each other: step 2 shows the scene's picture with step 1's and step 2's
// changes applied. Lists of items that carry an id are merged item by item (same id =
// the same thing on screen, so it can move smoothly instead of being redrawn).

import { tidyScene, finishVisual } from './tidy.js';
import { nextMoment } from './tidy-scene.js';
import { CONCEPT_KINDS, fixKind } from './tidy-concept.js';

export const KINDS = ['scene3d', 'diagram', 'graph', 'cards', 'formula', 'pair', 'circuit', 'scene', ...CONCEPT_KINDS];

/** Keep only well-formed scenes, so a sloppy plan (say, from an AI) can't break the app. */
export function cleanPlan(plan) {
  const scenes = [];
  for (const [i, s] of ((plan && plan.scenes) || []).entries()) {
    if (!s || !s.visual || !KINDS.includes(fixKind(s.visual.kind))) continue;
    if (scenes.length && !s.from && !s.at) continue; // only the first may start "at the top"
    scenes.push({
      id: String(s.id || 'scene' + i),
      title: String(s.title || ''),
      caption: String(s.caption || ''),
      from: s.from ? String(s.from) : '',
      at: s.at || null,
      visual: s.visual,
      steps: (Array.isArray(s.steps) ? s.steps : []).filter((st) => st && (st.from || st.at)),
      ...(Number.isInteger(s.section) ? { section: s.section } : {}),
      ...([1, 2, 3, 4].includes(s.level) ? { level: s.level } : {}),
    });
  }
  return { title: String((plan && plan.title) || ''), source: (plan && plan.source) || 'basic', scenes };
}

/** The picture for a scene at a given step (-1 = before its first step). */
export function visualAt(scene, step) {
  const s = tidyScene(scene); // the AI's own way of writing, turned into the drawer's (tidy.js)
  let v = s.visual;
  for (let i = 0; i <= step && i < s.steps.length; i++) {
    if (s.steps[i].visual) v = merge(nextMoment(v), s.steps[i].visual);
  }
  return finishVisual(v);
}

/** The caption for a scene at a given step: the latest step that has one. */
export function captionAt(scene, step) {
  for (let i = Math.min(step, scene.steps.length - 1); i >= 0; i--) {
    if (scene.steps[i].caption) return scene.steps[i].caption;
  }
  return scene.caption;
}

export function merge(base, over) {
  // a step that brings a whole new picture (tidy.js tidyChange marks it) replaces the old one
  if (isObj(over) && over.replace === true) { const { replace, ...rest } = over; return rest; }
  if (Array.isArray(base) && Array.isArray(over) && isIdList(base) && isIdList(over)) {
    const out = base.map((x) => ({ ...x }));
    for (const item of over) {
      const k = out.findIndex((x) => x.id === item.id);
      if (item.remove) { if (k >= 0) out.splice(k, 1); }
      else if (k >= 0) out[k] = merge(out[k], item);
      else out.push(item);
    }
    return out;
  }
  if (isObj(base) && isObj(over)) {
    const out = { ...base };
    for (const key of Object.keys(over)) out[key] = key in base ? merge(base[key], over[key]) : over[key];
    return out;
  }
  return over;
}

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const isIdList = (a) => a.every((x) => isObj(x) && x.id != null);
