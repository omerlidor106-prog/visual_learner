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
- Tests: `npm test` (plans, text sync, every picture type and level run step by step, the AI
  adapters with a fake network, the built-in
  maker) and `npm run test:browser` (the whole flow in a headless browser with a fake
  voice; needs Playwright with a browser — in Claude's cloud there was none on Dec 11).
- Try it locally: `npm run serve`, then open the address it prints. The server adds the
  `Access-Control-Allow-Origin` header GitHub Pages also sends; without it, formulas
  inside the picture frame lose their fonts.

## Map
- `index.html` — the page (the picture drawer's scripts `frame/kit.js`, `frame/plugins/*`,
  `frame/host.js` are also loaded here directly, so drawing in the page never waits on a late load;
  `#vAllow` in the picture half is the separate "allow Claude to make pictures" button inside the
  Claude copy: Claude's first request needs a press, and until then no AI picture is made there): top bar (red warning sign `#btnProblems`, picture menu `#btnPics`,
  paste, history, settings), `#textPane` | `#divider` | `#visualPane` (only the picture's name
  `#vTitle`, a failure note `#vNote` and the picture; `#picsHold` keeps the source line, level bar
  and progress for the picture menu), the reader's dock (made smaller in `css/layout.css`).
- `js/main.js` — only wires the parts together.
- `js/reader/` — a copy of the reader app's `js/` folder (all but `main.js`). Files changed
  here say "ADAPTED" at the top; `js/reader/UPSTREAM.md` lists them, the commit it came from
  and how to bring over a newer reader. Fix reader bugs in both repos. `css/app.css` is the
  reader's CSS copied as is; `css/layout.css` is this app's own.
- `js/app/` — `reading.js` (the reader's `main.js`, adapted: hooks onWord / onShown / onHome;
  a tap on the text that isn't a word pauses / plays),
  `problems.js` (the red warning sign and its list: no voice, picture drawer can't start,
  a picture failed, the AI failed, no AI connected), `pics-menu.js` (the picture menu: source,
  level + upgrade, how much to put into pictures, prepare all ahead, progress with a % on the button),
  `pictures.js` (which picture shows, the level bar, asking the AI, saving usage),
  `ai-settings.js` (the AI rows in Settings), `split.js` (divider), `strings.js` (all
  interface text this app adds, Hebrew and English; never hard-code text elsewhere),
  `view.js` (top-bar switch: text only / both / picture only, `body[data-view]`),
  `start-levels.js` (start screen: how much to put into the pictures = `maxLevel`, 0 means
  simple only, no automatic AI), `making.js` (time left + bar while the AI makes a picture;
  learns real times in setting `aiTimes`; also the whole-batch bar with Stop),
  `file-pick.js` (choose a .txt/.md/.html/.pdf file), `pdf-text.js` (PDF → text with
  `vendor/pdfjs`, loaded only when a PDF is chosen; joins wrapped lines into paragraphs),
  `prepare.js` ("prepare all pictures ahead" in the picture menu, with time and cost; nothing
  pops up after a paste (Omer, Dec 11); makes the missing parts nearest-first, 1 at a time with the Claude account, 2 with
  a key; `start({ onStep })` resolves with `{ failed, stopped }`), `prep-screen.js` (the waiting screen
  for "prepare all, then start" from the start screen: progress, Stop, then a big Start button; the
  reading starts only when he presses it, Omer Dec 12), `section-marks.js` (the strip under the progress bar: which parts have an AI
  picture, which are being made),
  `install.js` (registers `sw.js`, only on the real site, never in a frame; the install button is
  gone from the start screen, installing is parked, Omer Dec 12),
  `start-screen.js` (after a paste on the start screen: the paste area becomes a strip "paste another
  text" with the start of the received text fading out under it; then "start now" or "prepare all
  the pictures, then start", the second only when an AI makes the pictures),
  `diag.js` (a troubleshooting log: every step of making and drawing a picture, page errors, and
  `report()` = the copyable text) and `diag-sheet.js` (the "check pictures" window, opened from the
  picture menu and the red warning sign: draws a test picture with no AI, draws the main view's
  current picture in its own box (if it shows there and not in the main view, the trouble is the
  main view's place, not the picture), tests the AI connection,
  and shows the report with a Copy button). Inside the Claude copy, if pictures still don't show,
  ask Omer to press Check pictures → Draw a test picture → Copy the report, and send it.
- `manifest.webmanifest`, `icons/`, `sw.js` — the installable app. `sw.js` is network-first
  (no file list or version to keep up to date) and keeps copies for offline visits.
- Before a text is open the start screen has the whole width (`body:not(.has-doc)` in css).
  Paste (Dec 12, made inside the Claude copy): the Paste button reads the clipboard straight
  in, no side panel (Omer found it confusing); nothing there = a short note. On the start
  screen a pasted or chosen text waits (`#pasteGot` note) until "Let's start learning"
  (`#btnGo`), so the picture level can be chosen first. The how-to steps list is gone.
- `js/visual/plan.js` — the "visual plan" shape (scenes with steps; `section`, `level`),
  `cleanPlan` drops anything malformed. `sync.js` — where each scene starts in the text
  and which picture goes with a word. `stage.js` — the only file that talks to the picture drawer;
  it draws in the sealed frame, or in the page (`inpage.js`, a shadow box) inside the Claude copy
  or when the frame hasn't answered after 5 s, and reports every failure (onProblem). In the page the
  picture sits in `.pic-slot` with the same geometry as the check window's box (absolute, inset 0).
  About 1.2 s after each picture (page mode) `_probe` checks it: size, see-through, what lies on top
  of its middle (the app's own windows don't count), screen-update count; it makes a see-through
  picture visible (`host.reveal()`), logs the result and keeps the last one as `lastCheck`, which
  the copyable report shows (Dec 12: in the Claude copy the check window drew but the main view
  stayed blank; cause not confirmed from here). A second check runs 6 s later. `look-check.js`
  (`deepCheck`) is the closer look for the first pictures, any problem and the report: shapes and
  their colours inside the picture, painted canvas pixels, everything painted over the middle (also
  what taps pass through, which elementFromPoint misses) and any holder that hides or shifts it.
  The in-page drawer starts only once `.pic-slot` has a size (`hasSize` in inpage.js), like the
  check window's test drawer, not at 0x0 behind the start screen;
  `frame-doc.js` builds the frame page as one `srcdoc` (scripts, CSS, KaTeX fonts inlined),
  because inside claude.ai the sealed frame can't load its own files (white picture, Dec 11);
  if that fails it falls back to `frame/frame.html`.
- `frame/` — the sealed-off picture frame (`sandbox="allow-scripts"`, no same-origin): it
  can't touch the text, the reading, saved data or keys; a broken picture only breaks
  itself. `kit.js` shared tools (colours, smooth movement, formulas, `VL.still`, the safe
  calculator `VL.calc` / `VL.resolve` for sliders; `VL.raf` = the next screen update with a 34 ms
  timer as a back-up, used for every fade-in and movement, so pictures never stay see-through if
  screen updates stall); `host.js` the drawer (show/clear, sliders,
  zoom, `inspect()` / `reveal()` for the check), used by the frame and by `js/visual/inpage.js`; `frame.js` only the message loop;
  `plugins/` one file per picture type: `scene3d`, `diagram`, `graph`, `cards`, `formula`, and
  `pair` (two pictures side by side, e.g. a graph beside a 3D model; stacked when the half is tall).
  New type = new file + a `<script>` line in `frame/frame.html` and in `index.html` + its name in
  the list in `js/visual/inpage.js` + its name in `KINDS` (`js/visual/plan.js`).
- `js/ai/generator.js` — the one door for pictures. `makePlan`: hand-made lesson
  (`providers/prepared.js`, `lessons/index.json`, empty since Dec 12) or the simple no-AI picture per section
  (`providers/basic.js`). Also re-exports the AI parts:
  - `sections.js` cuts the text into sections (a heading starts one; any part is cut at the next
    paragraph once it has about 30 words (`WORDS`); Omer: no dead time, more pictures, Dec 12). The AI
    is asked for about one step per sentence (one per 15 words, usually 3 to 6), for a general picture
    of the topic even for an introduction, for exactly the level he chose (lower only when nothing
    can be shown that way), and at level 3+ for a `pair` (a graph or diagram beside a 3D model).
    Section k is the same part for the simple picture and the AI picture.
  - `scene-maker.js` asks the AI for one section's picture (an unreadable answer is asked for once
    more, `onRetry`, worded differently: inside Claude an identical request came straight back as
    the same broken answer, Dec 12); `prompt.js` the instructions and the checks on the answer (`readJson` repairs
    small JSON mistakes: a " inside a Hebrew short form, missing or extra commas, a cut-off end); `cache.js` saves every answer on the device (IndexedDB; gives up after 2.5 s, since storage can hang inside a framed page),
    so nothing is paid for twice.
  - `live/` one adapter per AI company, all with `fetch` only: `anthropic.js`, `openai.js`,
    `gemini.js` (the person's own key) and `claude-account.js` (inside a claude.ai page,
    `window.claude.sample`, billed to the person's own Claude plan). `providers.js` lists them.
    `tryout.js`: a free stand-in AI, only with `?tryout=1` in the address, that answers with
    a fixed picture per level (level 3 is a `pair`; never saved) — to test the whole AI path without an account.
    `?frame=off` / `?frame=on` forces drawing in the page / in the frame.

  - `cost.js` the cost estimate: prices per model (checked on the companies' pages Dec 11
    2026, Gemini 3.8 Flash price doubles on Jan 1 2027) and the expected answer length per
    level, learned from real answers in setting `aiOut`.

## Picture levels and the AI
- Levels: 1 still 2D, 2 moving 2D, 3 3D, 4 a model to play with (sliders, zoom).
  The AI picks a level per section up to the Settings maximum; "upgrade" asks for one more.
  Levels 1–2 use the company's cheaper model, 3–4 its main one (`cheapModel`/`defaultModel`).
- The app is standalone: each person connects their own AI; keys stay in their browser
  and go only to the company they chose. Nothing goes through Omer or us. A public version
  for many people would want a small server to hold keys; not built (Omer decides).
- Never add, buy or ship an API key. Prices change: check the companies' pages before quoting.

## Two places it runs
1. GitHub Pages (key-based AI): https://omerlidor106-prog.github.io/visual_learner/ ,
   served from the `gh-pages` branch. To update: push `main`, then copy the tree to
   `gh-pages` (`git archive main | tar -x` into a gh-pages worktree, commit, push).
2. claude.ai artifact (AI = the person's own Claude account, no key). GitHub stays the
   source; the artifact is a copy. To update: publish every file the page loads with the
   artifacts tool `publish_files` (same paths as in the repo: index.html, css/, js/, frame/,
   lessons/, icons/, manifest.webmanifest, vendor/), with the artifact's slug and current version, mode "replace".
   Leave `vendor/pdfjs/` out of the artifact (too big to check by eye); there `pdf-text.js`
   loads the same pdf.js version from cdn.jsdelivr.net/npm, which claude.ai pages may load.
   The artifact declares the capability `sample` (needed for `window.claude.sample`).
   Artifact (Dec 11, private to Omer): https://claude.ai/artifact/HxXr2tv6vQ38n7ZjUx9RQe
   (slug 89532293-1ef3-47f9-a307-cfdde326d2cb). Not yet tried inside Claude: check that the
   picture frame, formulas and the voice work there.

## Facts learned
- Dec 11 late: in the Claude copy the AI made the pictures (title, level, section marks all
  showed) but the picture area stayed blank and nothing said why: the sealed frame never
  started inside Claude's viewer. Since then the Claude copy draws in the page, and every
  failure goes to the red warning sign. tests/frame-plugins.test.mjs follows an AI answer
  through the drawer for levels 1–4.
- Dec 11 evening: Omer tried the Claude copy (also via "open in Chrome", which still opens the
  claude.ai page) and Paste failed there; the Claude copy can't be installed. Install = the
  GitHub Pages site in Chrome, menu → Install app.
- Dec 11: the reader is reused as a unit. Later Dec 11 Omer approved: all new reader features,
  bring-your-own AI (Claude, ChatGPT, Gemini), picture levels, and a claude.ai artifact copy.
- The site is https://omerlidor106-prog.github.io/visual_learner/ , served from the `gh-pages`
  branch (Omer approved making it public on Dec 11). To update it, push to `main` and to `gh-pages`.
- SVG text: in the frame, `anchor: 'start'` always means the left edge, also for Hebrew
  (`diagram.js` flips it for right-to-left text).
- Dec 12: Omer didn't want the capacitors sample in the app. The "try the sample" button is
  gone and `lessons/index.json` is `[]`; the lesson lives in `extras/demo-capacitors/` (not
  loaded by the app, not copied to the artifact). The tests read it from there; the browser
  test hands it to the page itself. To bring it back: copy its `index.json` into `lessons/`.
- Dec 12 (Omer's screenshot): in the Claude copy, on Claude's dark look, the picture half showed only
  the title and the 3D hint; everything else was dark on dark. Since then `VL.dark()` reads the text
  colour the page really uses (`VL.schemeEl`, set by `host.js`), not only the device setting, and
  every diagram/graph (SVG) and 3D scene (canvas) paints its own panel in `VL.color('paper')`
  first, so shapes always stand out. The diagram's view also grows to show shapes the AI put
  outside it, and a 3D scene sizes itself from its objects when the AI's `fit` is missing or wrong.
