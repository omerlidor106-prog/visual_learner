// Ready-made 3D model answers for the try-out stand-in (tryout.js): open the site with
// ?tryout=1&trymodel=<name> (every part gets that model, e.g. cell, volcano, capacitor) or
// &trymodel=mix (each part the next model), or a list such as heart,lungs,eye (each part the next one). The answer names a model from the 3D library
// (frame/models/, catalog js/visual/model-names.js) and lights its parts one after another
// with the reading, written partly the way an AI slips ("model" inside the objects list, a part
// given as "highlight"), so the whole path (tidy, merge steps, draw) is checked live.

import { MODELS } from '../../visual/model-names.js';

const NAMES = Object.keys(MODELS);
let turn = 0;

/** The answer text for one part: the named model (or the next one for "mix"). */
export function modelAnswer(name, text) {
  const list = String(name || '').split(',').filter(n => MODELS[n]);
  const m = list.length === 1 ? list[0] : (list.length ? list : NAMES)[turn++ % (list.length || NAMES.length)];
  const parts = Object.keys(MODELS[m].parts);
  const odd = turn % 2 === 0;
  // every second answer puts the model inside the objects list, with a renamed label
  const visual = odd
    ? { kind: 'scene3d', objects: [{ id: 'm', shape: 'model', model: m, active: parts[0], labels: { [parts[0]]: MODELS[m].parts[parts[0]] } }] }
    : { kind: 'scene3d', model: m, active: parts[0] };
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const steps = [];
  parts.slice(1, 6).forEach((id, i) => {
    const at = 5 + i * 7;
    if (words.length < at + 4) return;
    const change = odd ? { objects: [{ id: 'm', active: id }] } : i % 2 ? { highlight: id } : { active: id };
    steps.push({ from: words.slice(at, at + 4).join(' '), caption: MODELS[m].parts[id], visual: change });
  });
  return JSON.stringify({ level: 3, title: MODELS[m].title, caption: 'דגם ניסיון: ' + MODELS[m].title, visual, steps });
}
