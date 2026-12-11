# Visual Learner — notes for Claude

A study aid for visual learners (web app, no build step). The screen is split in two:
one half reads the text aloud and marks the sentence being read (the same reader as
omerlidor106-prog/ai-message-reader-app), the other half shows a picture (2D or 3D) that
matches the part being read and changes as the reading moves on. Tapping a word jumps
the reading and the picture together. The divider between the halves can be dragged.

The owner (Omer) is not a programmer: explain changes in plain Hebrew, without jargon.

## How to work in this project
- Modular, one job per file, a short comment at the top of each file. If a file grows
  past ~300–400 lines or mixes jobs, propose splitting it before adding more.
- No build step, no runtime libraries beyond `vendor/` (KaTeX, marked). Plain ES modules
  in the app; plain scripts (not modules) inside `frame/` on purpose (see below).
- Paid AI services or keys: never add one without Omer's yes. Explain the options first.
- Tests: `npm test` (plans, text sync, every picture type run step by step, the built-in
  maker) and `npm run test:browser` (the whole flow in a headless browser with a fake
  voice; needs Playwright with a browser — in Claude's cloud there was none on Dec 11).
- Try it locally: `npm run serve`, then open the address it prints. The server adds the
  `Access-Control-Allow-Origin` header GitHub Pages also sends; without it, formulas
  inside the picture frame lose their fonts.

## Map
- `index.html` — the page: top bar, `#textPane` | `#divider` | `#visualPane` (with the
  `#frame` picture frame), the playback bar.
- `js/main.js` — only wires the parts together.
- `js/reader/` — the reader as one unit. `reader.js` is its only door (load, play, pause,
  step, setRate, startFrom; reports onPosition/onState). `follow.js` is adapted (it scrolls
  its own pane, not the window). Everything else under `js/reader/` is copied from the
  reader app and marked so at the top: fix bugs in both places.
- `js/visual/plan.js` — the "visual plan" shape every picture maker returns (scenes with
  steps; steps merge item by item by `id`), `cleanPlan` drops anything malformed.
- `js/visual/sync.js` — finds where each scene/step starts in the text (`from` = its first
  words, matched loosely; or `at: {block}`), and which picture goes with a given word.
- `js/visual/stage.js` — the only file that talks to the picture frame (postMessage).
- `frame/` — the sealed-off picture frame (`sandbox="allow-scripts"`, no same-origin): it
  can't touch the text, the reading or saved data, and a broken picture only breaks
  itself (it reports `failed`, the app shows a short note, reading carries on).
  `kit.js` shared tools (colours, smooth movement, formulas); `frame.js` the message loop;
  `plugins/` one file per picture type: `scene3d` (hand-made canvas 3D, drag to turn),
  `diagram` (2D shapes), `graph` (axes, lines, points; built on diagram), `cards`, `formula`
  (big formula, legend, formula triangle). New type = new file + a `<script>` line in
  `frame/frame.html` + its name in `KINDS` in `js/visual/plan.js`.
- `js/ai/generator.js` — the one door for getting a plan for a text. Tries
  `providers/prepared.js` (hand-made lessons in `lessons/`), then `providers/basic.js`
  (a simple picture per section, no AI). A live AI provider goes here later.
- `js/app/` — divider (`split.js`), playback buttons and keys (`controls.js`), start
  screen input (`input.js`), settings on the device (`settings.js`), all interface text
  in Hebrew (`strings.js`; never hard-code interface text elsewhere).
- `lessons/` — `index.json` lists ready-made lessons (`match` = a tell-tale line of the
  text). `capacitors-1/` is Omer's sample lecture; its `plan.json` is built by
  `tools/make-capacitors-plan.py` (edit that, then run it).

## Facts learned
- Dec 11: the reader is reused as is; the live AI is not connected yet (Omer's decision).
- The site is https://omerlidor106-prog.github.io/visual_learner/ , served from the `gh-pages`
  branch (Omer approved making it public on Dec 11). To update it, push to `main` and to `gh-pages`.
- SVG text: in the frame, `anchor: 'start'` always means the left edge, also for Hebrew
  (`diagram.js` flips it for right-to-left text).
