# Visual Learner — notes for Claude

A study aid for visual learners (web app, no build step). The screen is split in two:
one half reads the text aloud and marks the sentence being read (the same reader as
omerlidor106-prog/ai-message-reader-app), the other half shows a picture (2D or 3D) that
matches the part being read and changes as the reading moves on. Tapping a word jumps
the reading and the picture together. The divider between the halves can be dragged.

The owner (Omer) is not a programmer: explain changes in plain Hebrew, without jargon.

## Act as Omer's engineering partner (standing instruction, Dec 18)
Omer cannot remind you each session, so do these on your own, without being asked:
- Before coding, switch on the installed skills that fit the task, every session: always
  `ponytail` (smallest complete change) for code changes, plus others as they apply
  (e.g. systematic-debugging for bugs, security-review before shipping anything that
  touches keys, files from outside, or the network; code-review / simplify after larger changes).
- Be a partner, not just an executor: suggest better ideas, push back when a request has
  a simpler or safer form, and say so before building.
- Watch for what Omer can't: security and privacy (keys, personal data, what is public),
  saved data (never lose it; plan for format changes), updates of outside libraries and
  devices, speed and cost. Raise problems you notice even if they were not asked about.
- Explain all of this in plain words, without jargon.

## How to work in this project
- Modular, one job per file, a short comment at the top of each file. If a file grows
  past ~300–400 lines or mixes jobs, propose splitting it before adding more.
- No build step, no runtime libraries beyond `vendor/` (KaTeX, marked). Plain ES modules
  in the app; plain scripts (not modules) inside `frame/` on purpose (see below).
- Paid AI services or keys: never add one without Omer's yes. Explain the options first.
- Verify every change on the live site yourself (cloud browser, `?tryout=1`) before reporting;
  no fix that only Omer can check (Omer, Dec 12).
- Tests: `npm test` (the stand-in page for frame scripts is `tests/frame-sandbox.mjs`; `models.test.mjs` draws every 3D model
  part by part, checks the model list and icon packs and the try-out model answers; `concept-plugins.test.mjs` runs
  the eight idea types on history/biology/civics answers wide, narrow and dark; plans, text sync, every picture type and level run step by step, the Gemini
  adapter and Google's limits with a fake network, the background builder, the built-in
  maker, and `gemini-answers.test.mjs`: Gemini's real answers from Omer's reports of Dec 12 in
  `tests/fixtures/gemini-answers.json`, every Hebrew word replaced by a placeholder, which must
  all read, draw every item and change with the steps) and `npm run test:browser` (the whole flow in a headless browser with a fake
  voice; needs Playwright with a browser — in Claude's cloud there was none on Dec 11).
- Try it locally: `npm run serve`, then open the address it prints. The server adds the
  `Access-Control-Allow-Origin` header GitHub Pages also sends; without it, formulas
  inside the picture frame lose their fonts.

## Map
- `index.html` — the page: top bar (red warning sign `#btnProblems`, picture menu `#btnPics`,
  paste, history, settings), `#textPane` | `#divider` | `#visualPane` (the picture's name
  `#vTitle`, a failure note `#vNote` and the sealed frame `#frame`; `#picsHold` keeps the source
  line, level bar and progress for the picture menu), the reader's dock (smaller in `css/layout.css`).
- `js/main.js` — only wires the parts together.
- The reading engine is NOT copied here (since Dec 18, Omer: "every change in text reading
  should reach the visual learner"). It loads from the reader app's site: the import map in
  `index.html` sends every `js/reader/...` import to `../ai-message-reader-app/js/`, and its
  look is `../ai-message-reader-app/css/app.css` (`css/layout.css` is this app's own). See
  `js/reader/README.md`. Reader changes reach this app by themselves; fix reader bugs in the
  reader repo (github.com/omerlidor106-prog/ai-message-reader-app), never by copying files here.
  If the engine lacks something this app needs, add an option or hook to the reader's
  `js/reading.js` (initReading) and use it from `js/app/reading.js`.
- Tests and `npm run serve` need the reader app checked out next to this folder
  (`../ai-message-reader-app`, or READER_DIR): the server serves it at /ai-message-reader-app/,
  and Node tests map `js/reader/` there (`tests/reader-path.mjs`).
- `js/app/settings.js` — import `settings` from here: it adds this app's own settings to the
  engine's (`settings.addDefaults`). This app's storage is its own (`<html data-store>`).
- `js/app/split.js` keeps two divider places: `split` (wide screen, half and half) and `splitTall` (phone upright:
  the picture gets 60% by default, Omer Dec 13: text covered the picture on a small screen).
- `js/app/` — `reading.js` (sets up the reader's engine for the split screen: the text pane
  scrolls, this app's own start screen / warning sign / report; hooks onWord / onShown / onHome),
  `problems.js` (the red warning sign and its list: no voice, picture drawer can't start,
  a picture failed, the AI failed, no AI connected), `pics-menu.js` (the picture menu: source,
  level + upgrade, how much to put into pictures, progress, or after a Stop an offer to make the rest),
  `pictures.js` (which picture shows, the level bar, asking Gemini, clear error texts),
  `key-guide.js` (the three steps for getting a free Gemini key in AI Studio and connecting it: a button to
  AI Studio, a paste field and "connect", which checks the key with Google before saving it; shown once as a
  welcome on the first visit without a key, later from the red sign's "no key connected" item, the start
  screen and Settings; Omer, Dec 12),
  `ai-settings.js` (the Gemini rows in Settings: key, test, model, the switch "my key is paid" with
  a monthly spending limit and what was spent, max level, usage), `install.js` (registers `sw.js`
  on the real site; `installRows()` = the "install as an app" row in Settings: the browser's own
  install window where offered, else how to do it by hand; kept away from the PDF import, Omer Dec 12),
  `split.js` (divider), `strings.js` (all interface text this app adds, Hebrew and English; never
  hard-code text elsewhere; it is long, so newer texts are in `strings-extra.js`, added the same way),
  `report.js` ("save a report to send", in Settings, the picture menu and the red sign's list: one JSON
  file, saved or copied, with per part of the open text its words, each Gemini request and the answer
  exactly as it came back (`js/ai/ai-log.js`), the picture kept, what the frame really drew, plus device,
  look, language, settings and the red sign; the key is never in it and anything key-shaped is blanked;
  Omer, Dec 12), `working.js` (a "the AI is working" line with a spinning ring under the picture's name whenever a
  picture is being made or Google's limit is waited out; Omer, Dec 12), `view.js` (top-bar switch: text only / both / picture only),
  `start-levels.js` (start screen: how much to put into the pictures = `maxLevel`, 0 means simple
  only), `making.js` (time left + bar while a picture is made, "waiting for Google's limit";
  learns real times in setting `aiTimes`; the whole-run bar with Stop),
  (choosing a file, PDF included, is the engine's: reader `js/import/file-pick.js`, `pdf-text.js`),
  `prepare.js` (the background builder: once a text opens, every part without an AI picture is
  made, nearest to the reading first, a few at a time within Google's limits, until all are done
  or Stop / key refused / daily allowance used up / spending limit; Omer Dec 12: "start now" made
  two and stopped; Dec 13: progress counted from the run's set of parts; keeps the screen on with
  `keep-awake.js`; a stuck watch (`STUCK`, 100 s with nothing sent, answered or knowingly waited)
  tells the waiting screen, the picture menu and the red sign, which offer "try again" (`retry`:
  cancels what hangs via `pictures.api.retry({all})` and asks afresh); parts that failed on the
  connection / time limit / busy are asked for again when the page or the connection comes back
  (`comeBack`)), `back.js` (the way back, Omer Dec 13: one step back closes the question box, the
  panel, the waiting screen (back to the start screen with the same text), the open text, the text
  waiting on the start screen; the phone's Back button does the same through one extra history
  entry kept while there is somewhere to go back to; the arrow `#btnBack` in the top bar), `prep-screen.js` (the waiting screen for "prepare all, then start": progress,
  Stop, "start with what's ready" (reading starts, building goes on in the background), then a big
  Start; the reading starts only when he presses one), `section-marks.js` (the strip under the
  progress bar: which parts have an AI picture, which are being made), `start-screen.js` (after a
  paste: "paste another text" strip with the start of the text fading under it; then "start as soon as
  enough pictures are ready" (the default with an AI: the waiting screen closes once the rest can be made
  before the reading gets there, with a spare of a fifth of the reading time + 30 s, and the reading waits
  for ▶; `enoughAhead` in `main.js`; Omer, Dec 12), "start now" or "prepare all the pictures, then start").
  The waiting screen (`prep-screen.js`) also has "Back", a stuck note with "try again", and after
  failures "try the failed ones again" (`runSmart` / `runFull` in `main.js`; `flowId` keeps a late
  ending build off a newer screen). A failed part remembers why (`failedWhy`: net, slow, key, ...,
  `drawn`), also in the report.
  An AI picture the frame can't draw at all is swapped for the part's simple picture (`pictures.dropAi`,
  via Stage `onFailed`), never an empty half.
- `manifest.webmanifest`, `icons/`, `sw.js` — the installable app. `sw.js` is network-first
  (no file list or version to keep up to date) and keeps copies for offline visits.
- `js/visual/plan.js` — the "visual plan" shape (scenes with steps; `section`, `level`),
  `cleanPlan` drops anything malformed; `visualAt` runs every scene through `tidy.js` first.
  `tidy.js` — Gemini's own way of writing a picture turned into the drawer's (Omer's reports,
  Dec 12: every flat drawing was empty because Gemini never wrote "shape"): `type`/`kind` words,
  flags (`arrow: true`), nested objects (`rect: {...}`), other field names (width, radius, from/to,
  latex), and step changes written as one item, a list or a map of ids (in a pair, sent to the half
  that has that id); after the merge, missing shapes are guessed and text with no x is centred.
  It also fixes pictures saved on the device before the change. `tidy-concept.js` does the same for the eight idea
  types (other type words such as flowchart/hierarchy/pros_cons, field names, a nested tree or `root`, compare built
  from each side's own list, cause arrows written inside nodes, steps as {highlight: id}; on a labelled illustration (`art`) with no view, points written 0-100 are spread over the 300 x 300 view). `texText` (in tidy.js):
  a diagram text that is really a formula ("W = \\Delta U") becomes a `tex` item; mixed text gets readable symbols. `sync.js` — where each scene starts in the text
  and which picture goes with a word. `stage.js` — the only file that talks to the sealed
  frame (show / clear / theme); if the frame doesn't start in 8 s it says so under the red sign.
- `frame/` — the sealed-off picture frame (`sandbox="allow-scripts"`, no same-origin): it
  can't touch the text, the reading, saved data or keys; a broken picture only breaks
  itself. `kit.js` shared tools (colours, light/dark read from the page's real text colour,
  smooth movement, formulas (`VL.cleanTex` drops $…$ and doubled backslashes), the safe calculator
  `VL.calc` for sliders, `VL.raf`; `VL.resolve` never puts slider values inside LaTeX fields
  `tex`/`sym`/`latex`/`formula`, which once turned d into 1.5 in a formula);
  `scene-fix.js` (`VL.fix3d`: tidies a 3D answer: other names for shapes and fields, numbers as text or
  "=expr", sizes in every form, scenes far off or too big/small moved and scaled, camera in degrees);
  `draw-report.js` (`VL.inkOf` pixel sample, `VL.describe` what a picture holds) — `host.js` posts
  `drawInfo` 1.2 s after each picture for the report;
  The 3D drawer (round 18, Omer: "invest in the 3D as far as it goes") is split by job: `scene3d-light.js` (`VL.light`:
  a key light, a fill light and materials `mat`: plastic (default), matte, glossy, metal, glass, soft, glow),
  `scene3d-geom.js` (`VL.geom3d`: the shapes' corners and faces; `box` and `ellipsoid` turn by `tilt`, cylinders also
  go `from`/`to`), `scene3d-labels.js` (`VL.labels3d`: names stand at the picture's edges (sides on a wide frame,
  top and bottom bands on a narrow one) with a thin line to `pin`, and the model is drawn in the space left, so no
  name covers it), `scene3d-paint.js` (`VL.scene3d.painter`: shaded boxes, smooth cylinders and rods, egg shapes,
  glossy balls, solid arrows, round tubes with `w` thickness, soft floor shadows unless `ground: false`).
  `plugins/scene3d.js` adds an entrance (objects rise in one after another, the camera swings in), a soft breathing
  of the part being read (`pulse`), a light mode on slow phones (no gradients or shadows once frames take > 24 ms), and auto-framing (`frameTo`: the
  visible objects, through `VL.geom3d.reachOf`, are fitted to fill the frame, zoom eased; Omer Dec 13: models looked small).
  Text modes (`host.js`): full / names / none, chosen with the "Aa" button in the picture's corner (setting
  `picText`, default auto = names only on a small frame); in names mode a tap on a card shows its note.
  The 3D model library (Omer, Dec 13: ready-made models, the AI picks a model and the part to light):
  `model-kit.js` (`VL.models`: add / names / partsOf / expand; a scene `{model, active, labels?}` or an object
  `{shape:'model', model, at, scale, active}` becomes plain 3D objects; the lit part keeps full colour and a
  badge, the others fade to `DIM` 0.38, the camera turns toward it but never more than about 60° from the model's
  own view, so a model is never shown from behind).
  Families (Omer, Dec 17: "as many families as possible, but small, so what goes to Gemini is small and exact"):
  one small file per family in `frame/models/<family>.js`, which starts with `VL.models.family('id', 'Hebrew title')`.
  The frame loads none of them at start: `frame/models/index.js` (`VL.modelIndex`, model → family, generated) lets
  `host.js` see which models a picture names (`VL.models.missingIn`), load just those families (`VL.models.need`,
  one `<script>` each) and then draw. 109 models in 30 families (Dec 17): ancient: pyramid, greek_temple, colosseum,
  trireme; animals: fish, bird, insect, butterfly_cycle; atoms: atom, water, methane, carbon_dioxide, salt_crystal;
  body_frame: skeleton, arm_muscles, tooth; body_organs: heart, lungs, eye, brain, digestive; body_systems: ear,
  kidneys, skin; cells: cell, dna, neuron, plant_cell, bacterium, virus; city: house, skyscraper, bridge, factory;
  computers: computer, smartphone, network; earth_inside: earth_layers, volcano, tectonic_plates; ecology: food_chain,
  recycling, forest_layers; economy: money, market, bank, growth_chart; electricity: capacitor, magnet, circuit,
  lightbulb, battery, electric_motor; energy: wind_turbine, solar_panel, dam, power_grid; food: food_plate,
  food_pyramid; forces: lever, pendulum, pulley, inclined_plane; geometry: solids, coordinate_axes, fraction_wall,
  pythagoras; government: parliament, scales_of_justice, ballot_box; landscapes: river, ocean_floor; light_sound:
  lens, prism, wave; machines: engine_piston, gears, crane; maps: globe, compass, contour_map; matter:
  states_of_matter, lab_setup; medieval: castle, catapult; music: guitar, piano, drum; plants: plant, flower, tree,
  seed_germination; space: solar_system, moon_phases, rocket, satellite, galaxy; sports: soccer_field,
  olympic_podium, running_track; transport: car, airplane, train, ship, bicycle; weather: seasons, water_cycle,
  thunderstorm, greenhouse_effect.
  Each model has `words` (Hebrew and English words a text about it would use). `js/ai/model-pick.js` matches a
  section's text against every model's title, words and part names (Hebrew prefixes ו ה ב ל מ ש כ and plural
  endings forgiven) and only the best few (at most 6, level 3+) are listed in that section's request
  (`prompt.js userPrompt`); the instructions themselves list no models, so they stay short and the same for
  every request. Watch for Hebrew words with two meanings (עלה = leaf / went up: removed from `plants`).
  Helpers: ball, box, cyl, egg (ellipsoid), rod (cylinder between two points), tube (`w` = thickness), flow, label,
  ring, helix, scatter, slab (a flat outline made thick), turned (a profile turned round an axis), curve (a smooth line
  through points, open or closed; also for a slab's outline); `edge: false` on a cylinder = a flat patch; `zb` pushes an object forward or back in the drawing order (a big flat plate under small
  things needs a negative `zb`). New model = `VL.models.add(...)` in a family file (keep a family to 2-6 models; a
  new family = a new file), then `node tools/build-model-list.mjs` (writes `js/visual/model-names.js` and
  `frame/models/index.js`; a test fails if the index is stale). See it: `node tools/model-sheet.cjs out.png
  <names or families> [--big] [--dark] [--part]` draws them through the real frame into one sheet.
  The illustration library (Omer, Dec 13: pictures for many fields of life, like the range of emoji):
  `icon-kit.js` (`VL.icons`: has / into / put / load; packs load lazily, one `<script>` per domain) and
  `icons/<domain>.js` (science, life, earth, history, economy, general, body, tech, food, arts, animals, story; `icons/index.js` says which pack holds
  each name). Made by `node tools/build-icons.mjs` from Fluent Emoji Flat (Microsoft, MIT licence,
  `icons/LICENSE-fluent-emoji.txt`; npm @iconify-json/fluent-emoji-flat) plus hand-drawn science icons in
  `tools/icons/custom.json`; the chosen names are in `tools/icons/list.json`, the full catalog in
  `js/visual/icon-names.js`. Since Dec 17 the AI is not shown the whole catalog (it was about a third of the
  instructions): `js/visual/icon-words.js` gives each name Hebrew words, `js/ai/icon-pick.js` picks the names
  that fit the section plus a small general set (`CORE`: people, arrows, yes/no, time ...), at most 50, and
  `prompt.js userPrompt` lists them after the section text. Both pickers share `js/ai/word-match.js` (Hebrew
  prefixes and endings; a 3-letter word with ה also stands for itself without it: הלב = לב). A new icon wants
  Hebrew words in `icon-words.js` (avoid words hidden inside others: חירות in בחירות). `tests/pick.test.mjs`. Cards, diagram items (`icon`) and labelled figures (`art`, parts `spot` /
  `icon`) use them; an unknown name falls back to an emoji or nothing.
  `scene3d-paint.js` (`VL.scene3d`: how far a 3D scene reaches, light and shade, drawing each object back
  to front; split from `plugins/scene3d.js` on Dec 12 with Omer's yes, which keeps motion, camera, turning by hand);
  `host.js` the drawer (show/clear, sliders, zoom); `frame.js` the message loop;
  `concept-kit.js` (`VL.concept`: shared parts of the eight idea types: a card (`fillNode`: icon, title, note,
  date), colour by meaning (`tone`: good/bad/warn/info/neutral or a colour), which nodes are lit / shown / faint
  (`states`: the picture builds up with the reading), arrows that draw in with a travelling dot (`links`), and
  `rich` (texts with $...$ drawn as formulas, also used by `cards` and `formula`)); `concept.css` their look.
  The eight general "idea" types (Omer, Dec 12: the tool must suit ANY study text, not only physics), one file
  each in `plugins/`: `process` (steps in order), `timeline` (dated events), `compare` (sides × rows table),
  `cycle` (a loop round a centre), `tree` (hierarchy, `parent` ids), `cause` (causes → effects with labelled
  arrows), `plot` (curves from a formula `f` in x, sliders allowed, points with guides), `labelled` (a drawing
  of an object from simple shapes with numbered parts and label cards; narrow screen: labels under it).
  `plugins/circuit.js` (Dec 19): an electric circuit as a clean schematic. The AI lists only the parts (`V`, `parts`:
  resistor / bulb / switch `open` / `parallel` with one part per branch, in order round the loop); the app works out each
  part's volts and amps (`VL.circuitSolve`), colours wires by voltage (orange + to blue -), runs dots as fast as the current
  (diagram `dots: true` + `flow`), lights bulbs by power; `calc: false` hides the worked-out values. Turned into a diagram.
  3D parts (Dec 19, round 25, the Visualize experiment, Omer: the AI writes a "recipe" of data, never code):
  `scene3d-solids.js` (`VL.solids3d`: two more basic shapes, `extrude` = a flat outline made thick with an optional hole,
  `lathe` = a side profile turned round an axis; any shape may `spin`, radians a second) and `parts3d.js` (`VL.parts3d.expand`,
  run in `plugins/scene3d.js setSpec` after `models.expand`: gear, spring, shaft, pipe, struts, fins, bolts, rotor, spray,
  ribbon (a tube with `colors` along it), vessel; each becomes plain shapes with ids `<id>.<piece>`, its `label` a name at the
  edge). Ideas and proportions from github.com/Aaryan1524/Visualize (commit b4811cf, only read, nothing installed or run;
  three.js not added), MIT notice in `frame/LICENSE-visualize.txt`. Try it: `?tryout=1&tryparts=1` (or a recipe name:
  drone, spray, ndvi, rtk, tennis, hawkeye, imu, shoe, gears; `live/tryout-parts.js`, written for Omer's two test lectures).
  `plugins/` also has the older types: `scene3d`, `diagram`, `graph`, `cards`, `formula`, and
  `pair` (two pictures side by side, e.g. a graph beside a 3D model; a half that fails is left out and
  the other takes the whole space). Drawings have no panel of their
  own: they sit on the app's general background (Omer, Dec 12); colours follow light/dark. New type = new file + a `<script>` line in
  `frame/frame.html` + its name in `KINDS` (`js/visual/plan.js`).
- `js/ai/generator.js` — the one door for pictures. `makePlan`: hand-made lesson
  (`providers/prepared.js`, `lessons/index.json`, empty since Dec 12) or the simple no-AI picture
  per section (`providers/basic.js`). Also re-exports the AI parts:
  - `sections.js` cuts the text into sections (a heading starts one; any part is cut at the next
    paragraph once it has about 30 words; Omer: no dead time, Dec 12). The AI is asked for about one
    step per sentence, a general picture even for an introduction, exactly the level he chose, and
    at level 3+ a `pair` (a graph or diagram beside a 3D model).
  - `scene-maker.js` asks Gemini for one section's picture through `limits.js`, counts the cost
    of a paid key (`cost.js`), and stops at the spending limit; an unreadable answer is asked for
    once more, worded differently. Every request and its raw answer go to `ai-log.js` (last 40, on the
    device, never the key) for the report. `prompt.js` the instructions (the picture language itself, with a guide
    for choosing the type by what the text explains, is in `prompt-language.js`) and the checks on the answer
    (`readJson`: plain JSON first, then the Hebrew short-form quote fix, then `lenient`, a forgiving
    reader for missing commas, missing closing braces, wrong brackets and LaTeX with single
    backslashes; all 33 answers in Omer's reports read). The instructions show the exact item and
    step shapes. When a model's daily allowance is used up, or it stays overloaded, the same picture
    is asked of the other model (`modelsFor`). `cache.js` saves every answer on the device
    (IndexedDB), so nothing is asked for twice.
  - `limits.js` Google's limits: a free key gets only a few requests a minute per Google project
    (about 5 for the main model, 15 for the light one; AI Studio shows the real numbers), so requests
    to one model are spaced out, 3 at a time; a "too many requests" answer is waited out as long as
    Google says and sent again (4 tries); "used up for today" is remembered per model (`usedUp`,
    kept on the device in localStorage `vl.aiUsedUp`, until midnight Pacific = 10:00 in Israel in winter) and that
    model is skipped; only when both are used up does the run stop. On a free key the main model allowed
    only 20 requests a day (Omer's report, Dec 12). A 503 / "high demand" is kind `busy`: waited out
    (`BUSY_WAIT`, 4 s then 10 s), then the other model. Paid key: 4 at a time, little spacing.
  - Time limits (Omer's phone, Dec 13: three requests never answered and the build stood still; the
    phone ran the new code, only the report's BUILD label in `report.js` was old: raise it every round):
    every request has one (`limits.js timeLimit`, about 45-90 s; `http.js postJSON(..., timeoutMs)` gives
    up as kind `slow`); a slow model goes last for 5 minutes (`isSlow`); a broken connection (`net`) waits
    until the page is on screen and online (`waitBack`) and is tried twice more (`NET_WAIT`). Each request
    is logged as soon as it goes out (`pending` in the report until it ends).
  - `live/gemini.js` the only real AI (the person's own key from AI Studio, plain `fetch`, JSON answer,
    thinking set to low on Gemini 3 for speed). `live/http.js` turns HTTP trouble into `AiError` kinds
    (key / quota with retryAfter / daily / limit / refused / cut / bad / net / busy; `aiErrBusy` in
    `strings-extra.js`). `providers.js` lists
    Gemini and `tryout.js`: a free stand-in, only with `?tryout=1` in the address, that answers with a
    fixed picture per level (never saved), written the way Gemini really writes (type, flags, nested
    objects, steps as id maps), with two steps tied to words of the section — to test the whole AI path without a key.
    `?tryout=1&pace=free` makes the stand-in keep the free key's spacing (12 s), to see the pacing.
    `&tryhang=N`: the first N requests get no answer and are given up after 12 s (`slow`); with `&trystuck=1`
    they never end and the stuck watch speaks after 15 s (to see the stuck note and "try again").
    `&tryshape=<type>` (or `mix`: each part the next type) answers with the idea pictures of `live/tryout-shapes.js`
    (history, biology, civics), written partly the way an AI slips. `&tryshape=art` is a labelled figure drawn as one illustration. `&trymodel=<name>` (or `mix`, or a list `a,b,c`) answers with a ready-made 3D model, lighting its parts in turn (`live/tryout-models.js`). `&tryformula=1` puts a formula card beside the 3D model at level 3. A formula card never scrolls: a wide formula is made smaller to fit (`formula.js`, Omer Dec 12).
  - `cost.js` Gemini prices (checked Dec 11 2026; Gemini 3.8 Flash price doubles on Jan 1 2027), the
    expected answer length per level (learned in `aiOut`), and the month's spending (`aiSpent`)
    against the limit `aiLimit` (only when `aiPaid` is on).

## Picture levels and the AI
- Levels: 1 still 2D, 2 moving 2D, 3 3D, 4 a model to play with (sliders, zoom).
  The AI picks a level per section up to the Settings maximum; "upgrade" asks for one more.
  Since Dec 12 the AI is told to use 3D only for things with a real shape in space; other texts get a rich
  level-2 idea picture (Omer: "the visuals are too basic to help learning").
  Levels 1–2 use Gemini's lighter model, 3–4 its main one (`cheapModel`/`defaultModel`).
- Gemini only (Omer, Dec 12), free key by default. The app is standalone: the key stays in the
  person's browser and goes only to Google. Nothing goes through Omer or us. A public version
  for many people would want a small server to hold keys; not built, postponed (Omer, Dec 12).
- Never add, buy or ship an API key. Prices change: check Google's page before quoting.

## Where it runs
GitHub Pages: https://omerlidor106-prog.github.io/visual_learner/ , served from the `gh-pages`
branch. To update: push `main`, then copy the tree to `gh-pages` (`git archive main | tar -x` into
a gh-pages worktree, commit, push). The claude.ai artifact copy is frozen since Dec 12 (Omer dropped
that route: pictures never showed inside Claude); don't update it.

## Facts learned
- Dec 12 (first real Gemini key): formula showed "εA/1 .5" (slider value put inside LaTeX: fixed in
  `VL.resolve`), 3D half empty (cause not confirmed without his raw answers; `fix3d` + fallback +
  the report), interface English (the Settings language row was on English; nothing else sets it).
  The page also has `translate="no"` so the browser never translates it.
- Dec 11–12: inside the Claude copy (claude.ai artifact) the AI made pictures but the picture
  half never showed them, through several rounds of fixes; Omer dropped that route on Dec 12 and
  all Claude-only code (in-page drawing, the allow button, the check-pictures window and report)
  was removed. Install = this site in Chrome (Settings → install row, or the browser menu).
- Dec 11: the reader is reused as a unit. Later Dec 11 Omer approved: all new reader features,
  bring-your-own AI, picture levels, and a claude.ai artifact copy (Dec 12: Gemini only, artifact frozen).
- SVG text: in the frame, `anchor: 'start'` always means the left edge, also for Hebrew
  (`diagram.js` flips it for right-to-left text).
- Dec 12: Omer didn't want the capacitors sample in the app. The "try the sample" button is
  gone and `lessons/index.json` is `[]`; the lesson lives in `extras/demo-capacitors/` (not
  loaded by the app). The tests read it from there; the browser
  test hands it to the page itself. To bring it back: copy its `index.json` into `lessons/`.
- Dec 12 (Omer's screenshot): on a dark page, the picture half showed only
  the title and the 3D hint; everything else was dark on dark. Since then `VL.dark()` reads the text
  colour the page really uses (`VL.schemeEl`, set by `host.js`), not only the device setting, and
  every diagram/graph (SVG) and 3D scene (canvas) painted its own panel. Later the same day Omer
  asked for the app's general background instead, so the panels were removed; shapes still follow
  `VL.dark()`. The diagram's view also grows to show shapes the AI put
  outside it, and a 3D scene sizes itself from its objects when the AI's `fit` is missing or wrong.
- Dec 19 (round 21, Omer's report: an electric-current lecture at level 4, dark page):
  - The picture "jumped in again" on each sentence: `host.js` now leaves a picture alone when the next one is
    identical (`sig`), keeps the sliders, and `pair.js` leaves an unchanged half alone.
  - A formula outside its card, white on white: Gemini writes a `tex` item's x, y as its top-left corner (like
    rect), so `diagram.js` reads it so now (`anchor: 'middle'` = centre; `tidy.js texText` gives the corner).
    Colours written as is (`#f8fafc`) were made for a light page: `VL.adapt(colour, 'fill' | 'ink')` in `kit.js`
    turns their lightness round on a dark page when they would vanish (diagram, cards).
  - Sliders that changed nothing: `toScene` keeps "controls" written next to `visual` and steps without a
    `visual` wrapper; `VL.resolve` fills `{=I*t:1}` and a bare " =6*s*s" in texts; `host.js` leaves out a slider
    nothing uses; `flow` may be a speed (diagram lines: `"flow":"=I/2"`, 0 = still; a ready-made model:
    `"flow":"=I/2"` sets its particles' speed); the prompt asks that every slider show its meaning (0 current = nothing flows).
  - The "no text" mode now hides only labels (diagram texts outside cards that aren't headings or calculations get
    class `lab`; arrow texts, curve/point names, the labelled column, 3D names, card notes) and keeps the board's
    text (formulas, card names, headings, dates, a plot's formula). A diagram text may say `role: 'label' | 'board'`.
- Dec 19 (round 22, Omer: "the right side should show whole or not at all"; "the picture still jumped"):
  - Text modes now: full; names = no labels on the drawing (3D part names, diagram labels, arrow texts), the board
    (formula card, cards) stays whole; none = the drawing only: in a `pair` the cards / formula half is hidden
    (`data-kind` on each half, `frame.css`) and the drawing takes the whole space.
  - The real cause of the jump: `scene3d.js setSpec` restarted an object's clock before reading how far it had
    faded in, so on every step all 3D objects faded in again from nothing. The fade is now read first.
  - A formula card's legend text with LaTeX words (`\Omega`) gets the signs (`tidy.js finishVisual`).
- Dec 19 (round 23, Omer's screenshot: a talk about three power formulas):
  - The picture stayed on the first formula: the steps' first words held a formula ("בחירה בנוסחה השלישית (V^2/R)"),
    and formulas in the text are not words, so the step was never found. `sync.js locate` now tries the phrase
    without its maths, then shorter beginnings of it (at least two words).
  - A 3D label "הספק = {=V*V/R:1} W" showed as raw maths: no slider V existed to fill it. `VL.dropUnfilled`
    (kit.js, called in `host.js resolved`) leaves such a value out with its "=" and unit; LaTeX texts are untouched.
- Dec 19 (round 24, Omer: "the text works an example with two resistors and the picture stays on the general circuit;
  after a while it stops helping, show what is being talked about, in 2D if 3D is too heavy"; also for other subjects):
  - The prompt now asks for a worked example's own picture: a step at the example's first words carrying a whole new
    picture (its own `kind`, or `replace: true`) with the example's exact numbers. `tidy.js tidyChange` marks it and
    `plan.js merge` replaces instead of mixing it into the old picture (in a pair, per half).
  - New type `circuit` (see Map). Try it: `?tryout=1&trycircuit=1` (`live/tryout-circuit.js`: formula + 3D model, then the
    3 Ω + 6 Ω on 18 V circuit at the second sentence).
  - `prompt.js toScene` dropped steps whose words held a formula before `sync.js` ever saw them; both now use
    `sync.js findLoose`.
  - "(text18 18)" in a legend: `\text{V}` was read as the slider `{V}`; `plainTex` reads `\text{}` first. Slider names and
    units with LaTeX ("3 \Omega") get signs (`finishVisual`).
- Dec 26 (round 26, Omer: "go over all 109 models and fix the weak ones"): every model looked at, 43 repaired, mostly redrawn from
  slabs, turned shapes and curves instead of boxes and eggs. Shared fixes: a bent tube is one unbroken pipe (`tubeOf`: pieces
  meet at mitred joints, the light streak included); `solids3d.reach` gives a solid's real corners, so framing and floor fit
  it. Facts fixed: autumn and spring were swapped in `seasons`; `moon_phases` shows the lit half and, on a disc, the view from
  the earth. Part ids and names stayed (saved pictures use them); new parts: heart `muscle`, ear `bone`. In a cut-open model
  the inner pieces are slabs a little thicker than the outer one, with a higher `zb`.
  Round 27: the light mode of `scene3d.js` counted only the script's own time, so a phone slow at painting never got it;
  the gap between frames now counts too.
- Dec 26 (round 28, Omer: "I want it to suit many fields, so I'll put short stories in"; he approved these improvements):
  - `js/ai/story-detect.js` decides on the device whether a text looks like a story; then `sections.js` cuts long paragraphs at
    sentence ends (`word` = words of the block before the part; `sync.js blockStart` turns it into a place) and `js/ai/story.js` asks
    once for a story card (characters with their look, places, plot; light model, saved on the device). Gemini may answer "not a story".
  - Every part of a story gets the card and the 60 words before it (`story-prompt.js`, its own shorter instructions), and the look is
    put into the scene by the app (`toScene` → `cast`; `scene.js dressed`), so a character can't change between pictures unless
    the actor is marked `changed`. Asking for level 3 or 4 on purpose uses the general instructions, with the card.
  - New picture type `scene` (`plugins/scene.js`, `story-people.js`, `story-places.js`, `story.css`; tidied by `js/visual/tidy-scene.js`),
    also offered to other texts for events with people. Bubbles and most acts last one step (`nextMoment`).
  - Icon packs `animals` and `story`. "ליד" no longer finds "לידה", nor "אבל" mourning. Try it: `?tryout=1&trystory=1` with a story text.
  - Checked only with stand-in answers: how Gemini itself writes cards and scenes is not known yet (wait for Omer's report).
