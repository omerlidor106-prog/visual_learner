// The whole app in a headless browser, with a fake voice that "speaks" one word every 40 ms:
// open the sample lesson (kept in extras/demo-capacitors, not in the app), check that the picture follows the reading, that tapping a word
// jumps to that word's picture, that the divider resizes the two halves, and that a broken
// picture stays inside its frame (the text and the reading carry on).
// Needs Playwright with a browser. Run: npm run test:browser
// (Set CHROME=/path/to/chrome to use a browser Playwright did not download itself.)

const assert = require('assert');
const { startServer } = require('../tools/server.cjs');
const { FAKE_SPEECH } = require('./fake-speech.cjs');

let playwright;
try { playwright = require('playwright'); } catch { playwright = require('/opt/node22/lib/node_modules/playwright'); }

(async () => {
  const { server, base } = startServer();
  const browser = await playwright.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(FAKE_SPEECH);
  // The sample is no longer part of the app (Omer, Dec 12): hand it to the page from extras/.
  const fs = require('fs');
  const path = require('path');
  const demo = path.join(__dirname, '..', 'extras', 'demo-capacitors');
  const demoText = fs.readFileSync(path.join(demo, 'text.md'), 'utf8');
  await page.route('**/lessons/index.json', (r) => r.fulfill({ contentType: 'application/json',
    body: fs.readFileSync(path.join(demo, 'index.json'), 'utf8') }));
  await page.route('**/extras/demo-capacitors/**', (r) => r.fulfill({ body: fs.readFileSync(path.join(demo, path.basename(new URL(r.request().url()).pathname)), 'utf8') }));
  await page.goto(base);

  // 0. First visit without a key: a friendly welcome with the steps for getting a free key.
  await page.waitForSelector('.key-guide .kg-steps li:nth-child(3)');
  await page.click('#sheetClose');
  await page.waitForSelector('#sheet', { state: 'hidden' });
  assert.equal(await page.isVisible('#btnProblems'), true, 'the red sign says no key is connected');

  // 1. Open the sample: the first picture is drawn.
  await page.evaluate((text) => window.__app.reading.handleContent({ html: '', text }), demoText);
  await page.waitForFunction(() => window.__app.pictures.state.anchored && window.__app.stage.log.some((m) => m.type === 'shown'));
  const first = await page.evaluate(() => ({ missing: window.__app.pictures.state.anchored.missing, n: window.__app.pictures.state.anchored.scenes.length, title: document.getElementById('vTitle').textContent }));
  assert.deepEqual(first.missing, [], 'every picture found its place in the text');
  assert.ok(first.n >= 10, 'the lesson has its pictures');
  assert.ok(first.title.length > 0, 'the picture has a title');

  // 2. Reading moves on: the picture changes by itself.
  await page.evaluate(() => window.__app.reading.player.toggle()); // ▶ (the buttons are tucked away)
  await page.waitForFunction(() => window.__app.stage.log.filter((m) => m.type === 'shown').length >= 3, null, { timeout: 20000 });
  await page.evaluate(() => window.__app.reading.player.toggle()); // pause

  // 3. Tap a word near the end: the matching (last) picture appears.
  const lastId = await page.evaluate(() => { const s = window.__app.pictures.state.anchored.scenes; return s[s.length - 1].scene.id; });
  await page.evaluate(() => { const w = [...document.querySelectorAll('#doc [data-t]')]; w[w.length - 3].click(); });
  await page.waitForFunction((id) => window.__app.stage.shownKey.startsWith(id + '/'), lastId);
  await page.evaluate(() => window.__app.reading.player.toggle()); // ▶ (the buttons are tucked away)
  await page.evaluate(() => window.__app.reading.player.toggle()); // ▶ (the buttons are tucked away)

  // 4. Drag the divider: the text half grows.
  const before = await page.locator('#textPane').boundingBox();
  const d = await page.locator('#divider').boundingBox();
  await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2);
  await page.mouse.down();
  await page.mouse.move(d.x - 200, d.y + d.height / 2, { steps: 5 });
  await page.mouse.up();
  const after = await page.locator('#textPane').boundingBox();
  assert.ok(after.width > before.width + 150, 'dragging the divider gives the text more room');

  // 5. A broken picture: only the frame notices.
  await page.evaluate(() => window.__app.stage.show({ id: 'bad', title: 'x', caption: '', steps: [], visual: { kind: 'diagram', items: 5 } }, -1));
  await page.evaluate(() => window.__app.stage.show({ id: 'bad2', title: 'x', caption: '', steps: [], visual: { kind: 'nope' } }, -1));
  await page.waitForFunction(() => window.__app.stage.log.some((m) => m.type === 'failed'));
  assert.ok(await page.isVisible('#vNote'), 'a short note says the picture failed');
  await page.evaluate(() => { const w = document.querySelectorAll('#doc [data-t]'); w[5].click(); });
  await page.waitForFunction(() => window.__app.reading.player.pos <= 10 && window.__app.stage.log.at(-1).type === 'shown');

  // 6. Upgrading a picture without an AI connected points to the settings.
  await page.evaluate(() => document.querySelector('#vLevels .btn').click()); // it sits in the picture menu
  await page.waitForSelector('#vNote:not([hidden])');
  assert.ok((await page.textContent('#vLevels')).length > 0, 'the level bar shows');

  // 7. With an AI connected (a stand-in that answers like one), the part being read gets its picture.
  await page.evaluate(() => {
    const scene = { level: 2, title: 'AI', caption: 'from the AI', visual: { kind: 'diagram', items: [{ id: 'a', shape: 'circle', x: 200, y: 150, r: 40, along: [[200, 150], [260, 150]] }] }, steps: [] };
    window.fetch = async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(scene) }] } }] }) });
    localStorage.clear();
  });
  await page.evaluate(async () => {
    const { settings } = await import('./js/app/settings.js');
    settings.set('aiKeys', { gemini: 'test-key' });
    settings.set('aiProvider', 'gemini');
  });
  await page.evaluate(() => document.querySelector('#vLevels .btn').click()); // it sits in the picture menu
  await page.waitForFunction(() => window.__app.stage.current && window.__app.stage.current.scene.level >= 2, null, { timeout: 10000 });

  assert.deepEqual(errors, [], 'no errors in the app page');
  console.log('browser flow: all good');
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
