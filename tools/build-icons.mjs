// Builds the picture frame's icon packs (frame/icons/) from the lists in tools/icons/list.json.
// Icons come from Microsoft's Fluent Emoji Flat set (MIT licence, see frame/icons/LICENSE-fluent-emoji.txt),
// as published in the npm package @iconify-json/fluent-emoji-flat, plus a few of our own drawn in the
// same style (tools/icons/custom.json: a capacitor, a resistor, a cell, a virus...).
//
//   node tools/build-icons.mjs <folder of @iconify-json/fluent-emoji-flat (has icons.json, chars.json)>
//
// Writes:
//   frame/icons/<domain>.js  one pack per domain, loaded by the frame only when a picture needs it
//   frame/icons/index.js     always loaded: which pack holds each name, and emoji -> name
//   js/visual/icon-names.js  the names by domain, for the AI's instructions (js/ai/prompt-language.js)
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2];
if (!src) { console.error('usage: node tools/build-icons.mjs <iconify fluent-emoji-flat folder>'); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const set = read(path.join(src, 'icons.json'));
const chars = read(path.join(src, 'chars.json'));
const custom = read(path.join(root, 'tools/icons/custom.json'));
const lists = read(path.join(root, 'tools/icons/list.json'));
delete lists._about;

function body(name) {
  if (custom[name]) return custom[name];
  let n = name;
  if (!set.icons[n] && set.aliases && set.aliases[n]) n = set.aliases[n].parent;
  if (!set.icons[n]) throw new Error('no icon named ' + name);
  // ids inside one icon (gradients) get the icon's name in front, so two icons never share one
  return set.icons[n].body.replace(/id="([^"]+)"/g, `id="vi-${name}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#vi-${name}-$1)`);
}

const home = {}; // name -> the pack that holds it (the first domain that lists it)
for (const [dom, names] of Object.entries(lists)) for (const n of names) if (!home[n]) home[n] = dom;

fs.mkdirSync(path.join(root, 'frame/icons'), { recursive: true });
let total = 0;
for (const dom of Object.keys(lists)) {
  const mine = Object.keys(home).filter((n) => home[n] === dom);
  const packed = {};
  for (const n of mine) packed[n] = body(n);
  const js = `// Icon pack "${dom}" (made by tools/build-icons.mjs; do not edit by hand). Fluent Emoji Flat, MIT,\n` +
    `// see LICENSE-fluent-emoji.txt; names marked in tools/icons/custom.json are ours. Each is the inside of a 32 x 32 SVG.\n` +
    `VL.icons.add(${JSON.stringify(dom)}, ${JSON.stringify(packed)});\n`;
  fs.writeFileSync(path.join(root, `frame/icons/${dom}.js`), js);
  total += js.length;
  console.log(dom, mine.length, 'icons', Math.round(js.length / 1024) + ' KB');
}

// emoji -> name, for the icons in our packs (Gemini often writes an emoji instead of a name)
const emoji = {};
for (const [hex, name] of Object.entries(chars)) {
  if (!home[name]) continue;
  const ch = String.fromCodePoint(...hex.split('-').map((h) => parseInt(h, 16))).replace(/️/g, '');
  if (!emoji[ch]) emoji[ch] = name;
}

const index = `// Which icon pack holds each icon name, and which name stands for an emoji (made by
// tools/build-icons.mjs; do not edit by hand). The drawing itself is in frame/icons/<pack>.js,
// loaded by frame/icon-kit.js only when a picture needs it.
VL.iconIndex = ${JSON.stringify({ home, emoji })};
`;
fs.writeFileSync(path.join(root, 'frame/icons/index.js'), index);
console.log('index', Object.keys(home).length, 'names', Object.keys(emoji).length, 'emoji', Math.round(index.length / 1024) + ' KB');

const names = `// The icon names the picture frame can draw, by domain (made by tools/build-icons.mjs; do not edit
// by hand). Used in the AI's instructions so it picks icons by name (js/ai/prompt-language.js).
export const ICON_NAMES = ${JSON.stringify(lists, null, 1)};
`;
fs.writeFileSync(path.join(root, 'js/visual/icon-names.js'), names);
console.log('packs total', Math.round(total / 1024) + ' KB');
