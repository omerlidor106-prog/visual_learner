// What goes with each request to Gemini (Omer, Dec 17: only what fits the part being read):
// the 3D models (js/ai/model-pick.js) and the illustrations (js/ai/icon-pick.js) chosen from
// the part's Hebrew words, and the instructions, which list neither and stay the same.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickModels } from '../js/ai/model-pick.js';
import { pickIcons, CORE } from '../js/ai/icon-pick.js';
import { ICON_NAMES } from '../js/visual/icon-names.js';
import { ICON_WORDS } from '../js/visual/icon-words.js';
import { systemPrompt, userPrompt } from '../js/ai/prompt.js';

const ALL = new Set(Object.values(ICON_NAMES).flat());

test('the Hebrew word list and the general set only name illustrations that exist', () => {
  for (const n of Object.keys(ICON_WORDS)) assert.ok(ALL.has(n), 'no illustration ' + n);
  for (const n of CORE) assert.ok(ALL.has(n), 'no illustration ' + n);
});

test('a part finds its own 3D model first', () => {
  const cases = {
    'הגלדיאטורים נלחמו בזירה של הקולוסיאום ברומא': 'colosseum',
    'בשרשרת המזון הטורף אוכל את הצרכן הראשוני': 'food_chain',
    'כוכבי הלכת במערכת השמש': 'solar_system',
    'הלב שואב דם לכל הגוף': 'heart',
  };
  for (const [text, model] of Object.entries(cases)) assert.equal(pickModels(text)[0], model, text);
  assert.deepEqual(pickModels('היום הלכנו לים'), [], 'nothing fits');
});

test('a part finds the illustrations that fit, plus the general set, and no more than 50', () => {
  const cases = {
    'המגנט מושך אליו ברזל, והסוללה מדליקה את הנורה': ['magnet', 'battery'],
    'החיילים נלחמו והמלך נמלט מהטירה': ['castle', 'crown', 'crossed-swords'],
    'תזונה מאוזנת כוללת ירקות, פירות ומוצרי חלב': ['carrot', 'glass-of-milk'],
    'הבחירות לכנסת: האזרחים מצביעים בקלפי': ['ballot-box-with-ballot'],
  };
  for (const [text, want] of Object.entries(cases)) {
    const got = pickIcons(text);
    for (const n of want) assert.ok(got.includes(n), text + ' → ' + n);
    for (const n of got) assert.ok(ALL.has(n));
    assert.ok(got.length <= 50);
    assert.ok(CORE.every((n) => got.includes(n)));
  }
  assert.ok(!pickIcons('הבחירות לכנסת').includes('statue-of-liberty'), 'בחירות is not חירות');
});

test('the instructions list no illustrations; each request lists its own', () => {
  const sys = systemPrompt();
  assert.ok(!sys.includes('globe-showing-americas') && !sys.includes('chopsticks'));
  assert.ok(sys.length < 15000, 'instructions stay short: ' + sys.length);
  const user = userPrompt({ title: '', text: 'הלב שואב דם לכל הגוף' }, { level: 3 });
  assert.match(user, /Illustrations for this section \(exact names\): .*anatomical-heart/);
  assert.match(user, /heart \(/);
});
