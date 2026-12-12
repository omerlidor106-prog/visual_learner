// What the app asks the AI, and how it reads the answer. The AI gets one section of the
// text and answers with one picture for it (a "scene", see ../visual/plan.js), written
// in the small picture language the picture frame understands (frame/plugins/*).
// The same words go to every AI company, so pictures look alike whichever one is used.

import { KINDS } from '../visual/plan.js';
import { normalize } from '../visual/sync.js';

export const LEVELS = [1, 2, 3, 4];

const LANGUAGE = `Picture types (field "kind"):
- "diagram": flat drawing. {kind:"diagram", view:[w,h] (default [400,300]), items:[...]}. Every item is one flat object with a unique "id"
  and a "shape" field naming what it is, with its numbers beside it (never nested), e.g.
  {"id":"plate1","shape":"rect","x":120,"y":60,"w":20,"h":180,"fill":"metal"} or {"id":"t1","shape":"text","x":200,"y":30,"text":"..."}.
  Shapes: rect {x,y,w,h,r?} (x,y = top-left corner); circle {x,y,r}; line|arrow {x1,y1,x2,y2}; polygon {points:[[x,y],...]}; path {d};
  text {x,y,text,size?,weight?,anchor?:"middle"|"start"(left edge at x)|"end"}; tex {x,y,w,h,tex} (a LaTeX formula centred in its box).
  Style on any item: fill, stroke, sw (line width), opacity, dash:true. Movement (level 2+ only): flow:true (dashes travel along a line),
  blink:true, glow:true, along:[[x,y],...] + dur (seconds): the shape keeps travelling through these points.
- "graph": chart of lines through zero. {kind:"graph", x:{label,max}, y:{label,max}, lines:[{id,slope,label?,color?}],
  points:[{id,x,y,label?,guides?:true}], note?}
- "cards": a few cards side by side. {kind:"cards", columns?, active?:id, cards:[{id,big,tex?:true (big is LaTeX),title?,sub?,color?}]}
- "formula": one big formula with a legend. {kind:"formula", tex, note?, legend?:[{id,sym,text}], active?:id,
  triangle?:{top,left,right,hide?:"top"|"left"|"right"}}
- "scene3d": 3D scene the reader can turn. {kind:"scene3d", fit? (scene radius), camera?:{yaw,pitch,dist}, objects:[...]}. Every object
  has an "id" and a "shape" field, e.g. {"id":"p1","shape":"box","at":[-1,0,0],"size":[0.1,2,2],"color":"metal"}. Shapes:
  box {at:[x,y,z],size:[w,h,d],color,opacity?,label?}; sphere {at,r,color,text?}; line|arrow {from:[x,y,z],to,color,dash?};
  label {at,text,color?,size?}; flow {path:[[x,y,z],...],count,r?,color,text?,speed?} (balls travelling along a path).
  Axes: x right, y up, z toward the viewer. Keep the scene within about 3 units of the centre.
- "pair": two pictures side by side (one above the other on a tall screen). {kind:"pair", a:{...any picture above}, b:{...}}.
  Use it to show the same idea two ways, e.g. a graph beside a 3D model, or a diagram beside its formula. A step changes a half
  with {"a":{...only what changes}} or {"b":{...}}.
A step's "visual" uses the same layout as the picture: {"items":[{"id":"plate1","x":140},{"id":"t2","shape":"text","x":200,"y":260,"text":"..."}]}
(an item already on screen needs only its id and what changes; a new item needs its shape), {"objects":[...]} in a scene3d,
{"a":{"items":[...]}} in a pair.
Colours: ink, mute, line, acc, plus, minus, field, metal, insulator, water, green, battery, paper, hl, or any CSS colour.
Level 4 adds "controls":[{id,label,min,max,step,value,unit?}] (1 to 4 sliders) on the picture. Any number in the picture may then be
the text "=expression" using the slider ids (e.g. "x":"=40+30*V"; + - * / ^, sin cos sqrt abs min max pow log exp, pi), and any text
may contain "{id}" or "{id:2}" to show a slider's value. Use this so moving a slider changes the picture in a way that teaches.
A number that follows a slider must start with "=" ("r":"=0.5+V/10"), never a bare name. Never put "{id}" inside a LaTeX formula (tex, sym, big with tex:true):
write formulas with plain letters, and show values in a separate text such as "d = {d} mm".
In scene3d use exactly the field names above (at, size, r, from, to, path) with plain numbers, so every object can be drawn.`

const LEVEL_RULES = `Levels:
1 = still 2D picture (no flow, blink, glow or along).
2 = 2D picture with movement that shows what happens (flow, along, blink, glow).
3 = 3D scene ("scene3d"), for things that have a shape in space.
4 = a model to play with: level 2 or 3 picture plus "controls" sliders that change it.`;

export function systemPrompt() {
  return `You draw teaching pictures for a study app. A student reads a text aloud; beside it, your picture shows what the current part is about, and changes step by step as the reading moves on.
Answer with JSON only, no prose and no code fences:
{"level":n,"title":"...","caption":"...","visual":{...},"steps":[{"from":"...","caption":"...","visual":{...only what changes}}]}
- "visual" is the picture at the start of the section. Each step changes it when the reading reaches the step's "from" words; a step's visual lists only what changes. Items with the same id are the same thing on screen and move smoothly; {"id":"x","remove":true} removes one.
- "from" must copy 3 to 8 consecutive words exactly as they appear in the section text. Use one step for about every sentence (about one step per 15 words, usually 3 to 6), in reading order, so the picture changes every few seconds with the reading and never stands still for long.
- There is no part without a picture: an introduction, opening words or a heading still gets a picture of the topic as a whole (the main object, where it is used, what the lesson will show).
- Write titles, captions and labels in the language of the section text, short (a caption is one sentence). Inside JSON texts write Hebrew short forms with ״ (not a plain " mark), e.g. ק״ג.
- Draw only what the text says; make it clear and uncluttered, with labels on the important parts. Prefer showing the idea over decorating it.
${LEVEL_RULES}
${LANGUAGE}`;
}

/** request = { mode: 'upTo' | 'exactly', level } */
export function userPrompt(section, request) {
  const ask = request.mode === 'exactly'
    ? `Make a level ${request.level} picture.`
    : `The student chose level ${request.level}: make a level ${request.level} picture.` +
      (request.level >= 3 ? ' When a chart or a flat diagram explains the idea well, use "pair" to show it beside a 3D model of the same thing.' : '') +
      ' Go lower only when the part has truly nothing that can be shown that way.';
  return `${ask}\nSection text:\n"""\n${section.text}\n"""`;
}

/** Read the AI's answer: JSON (fences and stray text around it are tolerated). Throws on nonsense. */
export function parseScene(text) {
  let s = String(text || '').trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) s = fence[1];
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('no JSON in the answer');
  const o = readJson(s.slice(a, b + 1));
  if (!o || !o.visual || !KINDS.includes(o.visual.kind)) throw new Error('no usable picture in the answer');
  return o;
}

/**
 * JSON.parse, but forgiving the slips AIs make in long answers (Dec 12, Omer's two reports: a
 * missing comma, a comma too many, LaTeX written with one backslash ("\varepsilon"), an item
 * whose closing brace was left out, a list closed with the wrong bracket, an answer cut off).
 * When the strict reading fails, a lenient reader goes through the text once and keeps all it can.
 */
export function readJson(text) {
  try { return JSON.parse(text); } catch (first) {
    const s = String(text).replace(/([\u0590-\u05FF])"(?=[\u0590-\u05FF])/g, '$1\\"'); // Hebrew short forms like ק"ג inside a text
    try { return JSON.parse(s); } catch (e) { /* read leniently */ }
    try {
      const v = lenient(s);
      if (v && typeof v === 'object') return v;
    } catch (e) { /* fall through */ }
    throw first;
  }
}

/**
 * A forgiving JSON reader. It never needs commas, skips what it can't read, closes an object
 * when a new item starts where a name was expected, closes a list or object when the other
 * kind of bracket comes, closes everything left open at the end, and keeps a backslash that
 * isn't a JSON escape (LaTeX such as \frac or \varepsilon written with one backslash).
 */
export function lenient(text) {
  const s = String(text);
  let i = 0;
  const ws = () => { while (i < s.length && /[\s,:]/.test(s[i])) i++; };
  function str() {
    i++; // opening "
    let out = '';
    while (i < s.length) {
      const c = s[i++];
      if (c === '"') return out;
      if (c !== '\\') { out += c; continue; }
      const n = s[i];
      const latex = /[a-zA-Z]/.test(s[i + 1] || '') && /[bfnrtv]/.test(n || ''); // "\frac", "\theta", "\nabla"
      if (n === 'u' && /^[0-9a-fA-F]{4}$/.test(s.slice(i + 1, i + 5))) { out += String.fromCharCode(parseInt(s.slice(i + 1, i + 5), 16)); i += 5; }
      else if (!latex && n in ESC) { out += ESC[n]; i++; }
      else out += '\\'; // keep the backslash; the next character is read as itself
    }
    return out;
  }
  function value() {
    ws();
    const c = s[i];
    if (c === '{') { i++; return obj(); }
    if (c === '[') { i++; return arr(); }
    if (c === '"') return str();
    const m = /^(-?\d+\.?\d*(?:[eE][-+]?\d+)?|true|false|null)/.exec(s.slice(i, i + 40));
    if (m) { i += m[0].length; return m[0] === 'true' ? true : m[0] === 'false' ? false : m[0] === 'null' ? null : parseFloat(m[0]); }
    i++; // something unreadable: skip it
    return undefined;
  }
  function obj() {
    const o = {};
    for (;;) {
      ws();
      const c = s[i];
      if (c === undefined || c === ']' || c === '{' || c === '[') return o; // left open: closed here
      if (c === '}') { i++; return o; }
      if (c !== '"') { i++; continue; }
      const k = str();
      ws();
      const v = value();
      if (v !== undefined) o[k] = v;
    }
  }
  function arr() {
    const a = [];
    for (;;) {
      ws();
      const c = s[i];
      if (c === undefined || c === '}') return a;
      if (c === ']') { i++; return a; }
      const v = value();
      if (v !== undefined) a.push(v);
    }
  }
  ws();
  while (i < s.length && s[i] !== '{') i++;
  return value();
}
const ESC = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };

/** Turn a parsed answer into a plan scene for section `section`, keeping only steps whose words are really there. */
export function toScene(o, section, maxLevel) {
  const where = ' ' + normalize(section.text) + ' ';
  const steps = (Array.isArray(o.steps) ? o.steps : [])
    .filter((st) => st && st.visual && typeof st.from === 'string' && normalize(st.from) && where.includes(' ' + normalize(st.from) + ' '))
    .slice(0, 8)
    .map((st) => ({ from: st.from, caption: typeof st.caption === 'string' ? st.caption : '', visual: st.visual }));
  let level = Math.round(Number(o.level));
  if (!LEVELS.includes(level)) level = guessLevel(o.visual);
  return {
    id: 'sec' + section.k, section: section.k, title: String(o.title || section.title || ''),
    caption: String(o.caption || ''), at: { block: section.at }, level: Math.min(level, maxLevel || 4),
    visual: o.visual, steps,
  };
}

/** A level for a picture that didn't say. */
export function guessLevel(v) {
  if (!v) return 1;
  if (Array.isArray(v.controls) && v.controls.length) return 4;
  if (v.kind === 'scene3d') return 3;
  if (v.kind === 'pair') return Math.max(guessLevel(v.a), guessLevel(v.b));
  const items = v.items || [];
  if (items.some((it) => it && (it.flow || it.blink || it.along))) return 2;
  return 1;
}
