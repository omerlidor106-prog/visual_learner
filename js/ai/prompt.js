// What the app asks the AI, and how it reads the answer. The AI gets one section of the
// text and answers with one picture for it (a "scene", see ../visual/plan.js), written
// in the small picture language the picture frame understands (frame/plugins/*).
// The same words go to every AI company, so pictures look alike whichever one is used.

import { KINDS } from '../visual/plan.js';
import { fixKind, CONCEPT_KINDS } from '../visual/tidy-concept.js';
import { LANGUAGE, LEVEL_RULES, PARTS_HELP } from './prompt-language.js';
import { normalize, findLoose } from '../visual/sync.js';
import { pickModels, modelLines } from './model-pick.js';
import { pickIcons } from './icon-pick.js';
import { STORY_SYSTEM, storyContext } from './story-prompt.js';

export const LEVELS = [1, 2, 3, 4];

export function systemPrompt() {
  return `You draw teaching pictures for a study app. A student reads a text aloud; beside it, your picture shows what the current part is about, and changes step by step as the reading moves on.
Answer with JSON only, no prose and no code fences:
{"level":n,"title":"...","caption":"...","visual":{...},"steps":[{"from":"...","caption":"...","visual":{...only what changes}}]}
- "visual" is the picture at the start of the section. Each step changes it when the reading reaches the step's "from" words; a step's visual lists only what changes. Items with the same id are the same thing on screen and move smoothly; {"id":"x","remove":true} removes one.
- "from" must copy 3 to 8 consecutive words exactly as they appear in the section text. Use one step for about every sentence (about one step per 15 words, usually 3 to 6), in reading order, so the picture changes every few seconds with the reading and never stands still for long.
- There is no part without a picture: an introduction, opening words or a heading still gets a picture of the topic as a whole (the main object, where it is used, what the lesson will show).
- Write titles, captions and labels in the language of the section text, short (a caption is one sentence). Inside JSON texts write Hebrew short forms with ״ (not a plain " mark), e.g. ק״ג.
- A worked example: when the section turns from the general idea to a concrete case (given numbers, a specific case, a named event, place or person), add a step at the example's first words whose visual is a whole new picture of THAT case, with its own "kind" (or "replace":true to keep the same kind) and its exact numbers and names (e.g. the circuit with the 3 Ω and 6 Ω resistors and the 18 V battery the text works with). Later steps change that new picture. Never leave a general picture on screen while the text works through a specific case.
- Draw only what the text says; make it clear and uncluttered, with labels on the important parts. Prefer showing the idea over decorating it.
${LEVEL_RULES}
${LANGUAGE}`;
}

// A part of a story (story.js) is drawn as a scene, with its own shorter instructions. Only when the
// person asks for a 3D or a playable picture of it are the general ones used, with the card beside.
const asScene = (section, request) => !!section.story && !(request.mode === 'exactly' && request.level >= 3);
export const systemFor = (section, request) => (asScene(section, request) ? STORY_SYSTEM : systemPrompt());

/** request = { mode: 'upTo' | 'exactly', level } */
export function userPrompt(section, request) {
  const context = section.story ? storyContext(section.story) : '';
  if (asScene(section, request)) {
    const names = section.story.card.characters.map((c) => c.name + ' ' + (c.icon || '')).join(' ');
    return `Make a level ${Math.min(2, request.level)} picture.\n${context}The part being read now:\n"""\n${section.text}\n"""`
      + `\nIllustrations for this part (exact names): ${pickIcons(section.text + '\n' + names, 40, true).join(', ')}`;
  }
  const ask = request.mode === 'exactly'
    ? `Make a level ${request.level} picture.`
    : `The student chose level ${request.level}: make a level ${request.level} picture.` +
      (request.level >= 3 ? ' Use 3D only when the subject has a real shape in space; then a "pair" of an idea picture beside the 3D model often teaches best. Otherwise make a rich level 2 idea picture.' : '') +
      ' Go lower only when the part has truly nothing that can be shown that way.';
  const models = request.level >= 3 ? pickModels((section.title || '') + '\n' + section.text) : [];
  const fit = models.length ? `\nReady-made 3D models that fit this section (name (title): part ids):\n${modelLines(models)}` : '';
  const parts = request.level >= 3 ? '\n' + PARTS_HELP : '';
  const icons = `\nIllustrations for this section (exact names): ${pickIcons((section.title || '') + '\n' + section.text).join(', ')}`;
  return `${ask}\n${context}Section text:\n"""\n${section.text}\n"""${fit}${parts}${icons}`;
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
  if (!o || !o.visual || !KINDS.includes(fixKind(o.visual.kind))) throw new Error('no usable picture in the answer');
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
  // Gemini's lighter model often writes the sliders next to the picture, not inside it, and a step's
  // change without its "visual" wrapper (Omer's report, Dec 19): both were lost.
  if (o.visual && typeof o.visual === 'object' && !Array.isArray(o.visual) && Array.isArray(o.controls) && !Array.isArray(o.visual.controls)) {
    o = { ...o, visual: { ...o.visual, controls: o.controls } };
  }
  const steps = (Array.isArray(o.steps) ? o.steps : [])
    .map(wrapStep)
    .filter((st) => st && st.visual && typeof st.from === 'string' && normalize(st.from) && findLoose(where, normalize(st.from)) >= 0)
    .slice(0, 8)
    .map((st) => ({ from: st.from, caption: typeof st.caption === 'string' ? st.caption : '', visual: st.visual }));
  if (section.story) for (const v of [o.visual, ...steps.map((st) => st.visual)]) if (v && fixKind(v.kind) === 'scene') v.cast = section.story.card.characters;
  let level = Math.round(Number(o.level));
  if (fixKind(o.visual.kind) === 'scene') level = Math.min(2, maxLevel || 2); // a scene is flat, whatever the answer says
  if (!LEVELS.includes(level)) level = guessLevel(o.visual);
  return {
    id: 'sec' + section.k, section: section.k, title: String(o.title || section.title || ''),
    caption: String(o.caption || ''), at: { block: section.at, ...(section.word ? { word: section.word } : {}) }, level: Math.min(level, maxLevel || 4),
    visual: o.visual, steps,
  };
}

const STEP_KEYS = ['kind', 'replace', 'a', 'b', 'items', 'objects', 'active', 'reveal', 'nodes', 'links', 'curves', 'points', 'parts', 'cards', 'model', 'labels', 'camera', 'rows', 'sides', 'actors', 'props', 'place', 'time', 'weather'];
/** A step written without "visual": {from, caption, a:{...}} → {from, caption, visual:{a:{...}}}. */
export function wrapStep(st) {
  if (!st || typeof st !== 'object' || st.visual) return st;
  const rest = {};
  for (const k of Object.keys(st)) if (k !== 'from' && k !== 'caption') rest[k] = st[k];
  return STEP_KEYS.some((k) => k in rest) ? { from: st.from, caption: st.caption, visual: rest } : st;
}

/** A level for a picture that didn't say. */
export function guessLevel(v) {
  if (!v) return 1;
  if (Array.isArray(v.controls) && v.controls.length) return 4;
  if (v.kind === 'scene3d') return 3;
  if (v.kind === 'circuit' || v.kind === 'scene') return 2;
  if (v.kind === 'pair') return Math.max(guessLevel(v.a), guessLevel(v.b));
  if (CONCEPT_KINDS.includes(fixKind(v.kind))) return 2;
  const items = v.items || [];
  if (items.some((it) => it && (it.flow || it.blink || it.along))) return 2;
  return 1;
}
