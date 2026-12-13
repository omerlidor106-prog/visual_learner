// Writes js/visual/model-names.js: the list of ready-made 3D models (frame/models/*.js) with
// their Hebrew titles and named parts, which the AI's instructions show (js/ai/prompt-language.js).
// Run after adding or changing a model:  node tools/build-model-list.mjs
// (tests/models.test.mjs fails when the list and the models disagree.)
import fs from 'node:fs';
import { VL } from '../tests/frame-sandbox.mjs';

export function modelList() {
  const out = {};
  for (const n of VL.models.names()) {
    const d = VL.models.info(n);
    out[n] = { title: d.title, parts: Object.fromEntries(VL.models.partsOf(n).map((p) => [p, d.parts[p].name])) };
  }
  return out;
}

if (process.argv[1] && process.argv[1].endsWith('build-model-list.mjs')) {
  const text = '// Made by tools/build-model-list.mjs from frame/models/*.js; do not edit by hand.\n' +
    '// The ready-made 3D models: name → { title, parts: { part id → Hebrew name } }.\n' +
    'export const MODELS = ' + JSON.stringify(modelList(), null, 1) + ';\n';
  fs.writeFileSync(new URL('../js/visual/model-names.js', import.meta.url), text);
  console.log('models:', Object.keys(modelList()).length);
}
