// Draws ready-made 3D models into one picture sheet (a grid of small pictures), to look at many
// models at once while making them. Runs the real picture frame in a headless browser.
// Run:  node tools/model-sheet.cjs out.png [model names or family names ...] [--part] [--dark]
//   no names = every model; --part = each model with its first part lit; --dark = dark page;
//   --big = bigger pictures.
// Needs Playwright with a browser (there is one in Claude's cloud).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { startServer } = require('./server.cjs');

(async () => {
  const args = process.argv.slice(2);
  const out = args.find((a) => a.endsWith('.png')) || 'models.png';
  const flags = new Set(args.filter((a) => a.startsWith('--')));
  const want = args.filter((a) => !a.startsWith('--') && !a.endsWith('.png'));
  const { server, base } = startServer(0);
  const browser = await chromium.launch();
  const big = flags.has('--big');
  const W = big ? 520 : 300, H = big ? 400 : 240;
  const page = await browser.newPage({ viewport: { width: W, height: H }, colorScheme: flags.has('--dark') ? 'dark' : 'light' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(base + 'frame/frame.html');
  await page.waitForFunction(() => window.VL && VL.models && VL.modelIndex);
  // every model, or the ones (or families) asked for
  const all = await page.evaluate(() => VL.modelIndex);
  const names = Object.keys(all).filter((n) => !want.length || want.includes(n) || want.includes(all[n]));
  const shots = [];
  for (const name of names) {
    const part = flags.has('--part') ? await page.evaluate(async (n) => { await VL.models.need([n]); return VL.models.partsOf(n)[0]; }, name) : undefined;
    await page.evaluate(([n, p]) => window.postMessage({ type: 'show', key: n, scene: n, level: 3, visual: { kind: 'scene3d', model: n, active: p } }, '*'), [name, part]);
    await page.waitForTimeout(1900);
    const failed = await page.evaluate(() => !!document.querySelector('.broken'));
    if (failed) errors.push(name + ': picture failed');
    shots.push({ name, img: (await page.screenshot()).toString('base64') });
    await page.evaluate(() => window.postMessage({ type: 'clear' }, '*'));
  }
  // the sheet: a grid with each model's name under its picture
  const cols = Math.min(5, shots.length);
  const sheet = await browser.newPage({ viewport: { width: cols * (W + 6), height: 400 } });
  await sheet.setContent('<body style="margin:0;font:13px sans-serif;display:grid;grid-template-columns:repeat(' + cols + ',' + (W + 6) + 'px)">' +
    shots.map((s) => `<figure style="margin:3px"><img src="data:image/png;base64,${s.img}" width="${W}" height="${H}" style="display:block;border:1px solid #ccc"><figcaption>${s.name}</figcaption></figure>`).join('') + '</body>');
  await sheet.screenshot({ path: out, fullPage: true });
  await browser.close();
  server.close();
  console.log('models drawn:', shots.length, '→', path.resolve(out));
  if (errors.length) { console.log('problems:\n' + errors.join('\n')); process.exitCode = 1; }
})();
