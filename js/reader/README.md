# The reading engine lives in the reader app

This folder is empty on purpose. The reading engine (showing the text, reading it aloud,
highlighting, speed, history, settings, Hebrew vowel marks...) comes straight from the
reader app's site, https://omerlidor106-prog.github.io/ai-message-reader-app/js/
(repository github.com/omerlidor106-prog/ai-message-reader-app). Every import of
`js/reader/...` here is sent there by the import map in `index.html`, and the engine's
look comes from its `css/app.css`. So every change made to the reader reaches this app
on its next visit, with nothing to copy.

What this app adds lives in `js/app/`: `reading.js` sets the engine up for the split screen
(options and hooks of the engine's `js/reading.js`), `settings.js` adds this app's own
settings. The two apps keep separate settings and saved texts (`data-store` in index.html).

Locally (tests, `npm run serve`) the reader app must be checked out next to this folder,
as `../ai-message-reader-app` (or set READER_DIR); the server serves it at
`/ai-message-reader-app/`, like GitHub Pages does.
