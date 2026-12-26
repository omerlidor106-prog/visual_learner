// Stories (Omer, Dec 26): which texts count as one, how long paragraphs are cut, the story card
// that keeps each character's look, and the "scene" picture from the AI's answer to the drawing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VL, mk, run } from './frame-sandbox.mjs';
import { looksLikeStory } from '../js/ai/story-detect.js';
import { sections } from '../js/ai/sections.js';
import { cleanCard, withStory } from '../js/ai/story.js';
import { userPrompt, systemFor, systemPrompt, parseScene, toScene } from '../js/ai/prompt.js';
import { STORY_SYSTEM } from '../js/ai/story-prompt.js';
import { storyAnswer, storyCardAnswer } from '../js/ai/live/tryout-story.js';
import { visualAt } from '../js/visual/plan.js';
import { blockStart, normalize } from '../js/visual/sync.js';
import { pickIcons } from '../js/ai/icon-pick.js';

const p = (text) => ({ type: 'para', inlines: [{ t: 'text', text }] });
const TALE = 'הדייג הזקן יצא אל הים בבוקר. הגלים הכו בסירה, והוא אחז בחבל בכל כוחו. פתאום ראה דג זהב ברשת. "שחרר אותי," לחש הדג, "ואמלא לך משאלה." הדייג חייך והניח אותו במים. '
  + 'בערב חזר אל הצריף שלו. אשתו ישבה ליד החלון ובכתה. "מה קרה?" שאל הדייג. "נגמר לנו הלחם," ענתה. הוא סיפר לה על הדג, והיא צחקה בקול גדול. למחרת התעוררו שניהם וראו שולחן מלא כל טוב.';

test('a story is told apart from a study text', () => {
  assert.ok(looksLikeStory({ blocks: [p(TALE)] }));
  assert.ok(looksLikeStory({ blocks: [p('She looked at the door and smiled. "Come in," he said. Suddenly the light went out.')] }));
  assert.ok(!looksLikeStory({ blocks: [p('הלב שואב דם לכל הגוף. הדם עובר דרך הריאות, שם הוא נטען בחמצן, וחוזר אל הלב.')] }));
  assert.ok(!looksLikeStory({ blocks: [p('ניוטון ראה תפוח נופל ושאל מדוע. הוא חשב על כוח המשיכה.'), { type: 'math', tex: 'F=ma' }] }));
  assert.ok(!looksLikeStory({ blocks: [] }));
});

test('a long paragraph of a story is cut at sentences, and each part finds its first word', () => {
  const doc = { blocks: [{ type: 'heading', level: 1, inlines: [{ t: 'text', text: 'הדייג' }] }, p(TALE), p('וזה הסוף.')] };
  const s = sections(doc);
  assert.ok(s.length >= 3, 'parts: ' + s.length);
  assert.equal(s.slice(0, -1).map((x) => normalize(x.text)).join(' '), normalize('הדייג ' + TALE)); // nothing lost
  const tokens = doc.blocks.flatMap((b, block) => b.inlines[0].text.split(/\s+/).map((text) => ({ kind: 'word', text, block })));
  for (const x of s) {
    const at = blockStart(tokens, x.at, x.word);
    assert.equal(normalize(tokens[at].text), normalize(x.text).split(' ')[0], 'part ' + x.k);
  }
  assert.equal(sections({ blocks: [p('הלב שואב דם. '.repeat(40))] }).length, 1, 'a study text is cut as before');
});

test('the story card goes with every part, and its look wins over one answer', () => {
  const card = cleanCard(JSON.parse(storyCardAnswer(true)));
  assert.equal(card.characters.length, 4);
  assert.equal(cleanCard({ story: false }), null);
  assert.equal(cleanCard({ story: true, characters: 'x' }), null);
  const [one, two] = withStory([{ k: 0, at: 0, title: '', text: 'הדייג יצא לים ואז חזר אל הבית שלו בערב' }, { k: 1, at: 1, title: '', text: 'הוא ישב ובכה' }], card);
  assert.equal(systemFor(two, { mode: 'upTo', level: 3 }), STORY_SYSTEM);
  assert.equal(systemFor(two, { mode: 'exactly', level: 3 }), systemPrompt()); // 3D asked for on purpose
  const ask = userPrompt(two, { mode: 'upTo', level: 3 });
  assert.match(ask, /fisherman: הדייג/);
  assert.match(ask, /הדייג יצא לים/); // the words before
  assert.doesNotMatch(ask, /3D models/);
  const sc = toScene(parseScene(storyAnswer(one.text)), one, 3);
  assert.equal(sc.level, 2);
  assert.equal(sc.steps.length, 2);
  const first = visualAt(sc, 0), second = visualAt(sc, 1);
  assert.equal(first.actors.find((a) => a.id === 'wife').say, 'מחר יהיה יום אחר');
  assert.equal(second.actors.find((a) => a.id === 'wife').say, undefined, 'a bubble belongs to one step');
  assert.equal(second.actors.find((a) => a.id === 'wife').x, 42);
  assert.equal(second.actors.find((a) => a.id === 'fisherman').act, 'sit');
  assert.equal(second.actors.find((a) => a.id === 'fisherman').mood, 'happy');
});

test('every scene of the try-out is drawn, step by step, in every size', () => {
  const card = cleanCard(JSON.parse(storyCardAnswer(true)));
  const text = Array.from({ length: 30 }, (_, i) => 'מילה' + i).join(' ');
  for (let n = 0; n < 4; n++) {
    const sc = toScene(parseScene(storyAnswer(text)), { k: n, at: 0, title: '', text, story: { card, before: '' } }, 3);
    for (const [w, h] of [[400, 300], [300, 560], [900, 400]]) {
      const el = mk('div'); el.clientWidth = w; el.clientHeight = h;
      const inst = VL.plugins.scene.mount(el, visualAt(sc, -1));
      for (const k of [0, 1, 0, -1]) { inst.update(visualAt(sc, k)); run(600); }
      inst.destroy();
    }
  }
  // sloppy or empty scenes never break it, and no word of the plan is written into the drawing as code
  const el = mk('div');
  VL.plugins.scene.mount(el, { kind: 'scene' }).destroy();
  assert.doesNotMatch(VL.story.person({ who: '<b>', color: '"><script>', hair: 'url(x)', wears: ['<i>'] }, '<u>'), /script|<b>|url|<i>|<u>/);
});

test('story words find their illustrations', () => {
  const got = pickIcons('הנסיכה ברחה מהארמון אל היער. זאב אפור עקב אחריה, והיא ישבה ליד הדלת ובכתה, אבל לא פחדה', 40, true);
  for (const n of ['princess', 'wolf', 'door']) assert.ok(got.includes(n), n);
  for (const n of ['baby', 'pregnant-woman', 'gear', 'chart-increasing']) assert.ok(!got.includes(n), n);
});
