// Writes the two lists made from the ready-made 3D models (frame/models/<family>.js):
//  - js/visual/model-names.js: every model with its Hebrew title, family, named parts and the
//    words a text about it would use; the app picks from it the few models that fit the part
//    being read and shows only those to the AI (js/ai/model-pick.js).
//  - frame/models/index.js: which family file holds which model, so the picture frame loads a
//    family only when a picture needs it (frame/model-kit.js).
// Run after adding or changing a model:  node tools/build-model-list.mjs
// (tests/models.test.mjs fails when the lists and the models disagree.)
import fs from 'node:fs';
import { VL } from '../tests/frame-sandbox.mjs';

export function modelList() {
  const out = {};
  for (const n of VL.models.names()) {
    const d = VL.models.info(n);
    out[n] = { title: d.title, family: d.family, parts: Object.fromEntries(VL.models.partsOf(n).map((p) => [p, d.parts[p].name])), words: d.words || [] };
  }
  return out;
}

/** family id → its Hebrew title, from the VL.models.family(...) line at the top of each file */
export function familyList() {
  const out = {};
  for (const f of fs.readdirSync(new URL('../frame/models/', import.meta.url)).filter((f) => f.endsWith('.js') && f !== 'index.js').sort()) {
    const m = /VL\.models\.family\('(\w+)',\s*'([^']+)'\)/.exec(fs.readFileSync(new URL('../frame/models/' + f, import.meta.url), 'utf8'));
    if (m) out[m[1]] = m[2];
  }
  return out;
}

export function indexText() {
  const idx = Object.fromEntries(Object.entries(modelList()).map(([n, m]) => [n, m.family]));
  return '// Made by tools/build-model-list.mjs; do not edit by hand. Which family file (frame/models/<family>.js)\n' +
    '// holds each ready-made 3D model, so a family is loaded only when a picture names one of its models.\n' +
    'VL.modelIndex = ' + JSON.stringify(idx) + ';\n';
}

if (process.argv[1] && process.argv[1].endsWith('build-model-list.mjs')) {
  const text = '// Made by tools/build-model-list.mjs from frame/models/*.js; do not edit by hand.\n' +
    '// The ready-made 3D models: name → { title, family, parts: { part id → Hebrew name }, words }.\n' +
    'export const FAMILIES = ' + JSON.stringify(familyList(), null, 1) + ';\n' +
    'export const MODELS = ' + JSON.stringify(modelList()) .replace(/\},"/g, '},\n"') + ';\n';
  fs.writeFileSync(new URL('../js/visual/model-names.js', import.meta.url), text);
  fs.writeFileSync(new URL('../frame/models/index.js', import.meta.url), indexText());
  console.log('models:', Object.keys(modelList()).length, 'families:', Object.keys(familyList()).length);
}
