# The reader, copied from ai-message-reader-app

Everything in this folder is a copy of the `js/` folder of
https://github.com/omerlidor106-prog/ai-message-reader-app (all of it except `main.js`),
with the same subfolders and file names, so new reader features can be brought over by
copying the folder again.

Copied from: commit `722de9c` (Dec 5, "Calmer color for the 'back to the reading' button").
`css/app.css` in this repo is a copy of the reader's `css/app.css` from the same commit.

## Files changed here (each says "ADAPTED" at the top)

| File | What is different |
|---|---|
| `reader/follow.js` | scrolls the text pane (half the screen), not the whole page |
| `ui/text-size.js` | keeps the text in place by scrolling the text pane, not the page |
| `store/settings.js` | its own storage name, plus the visual app's settings (divider, AI key) |
| `store/history.js` | its own saved-texts database, separate from the reader app's; gives up on a storage that never answers (2.5 s) |
| `ui/settings-panel.js` | no offer to download the reader's Android app; room for the visual app's own rows |
| `import/markdown-to-doc.js` | the path to `vendor/` is one folder deeper |

Every other file is byte-for-byte the reader's. The Android files are here only because
other files import `android/bridge.js`; this app does not run inside the Android app.

The reader app's `main.js` lives on as `js/app/reading.js` here: the same wiring, with
the scrolling measured inside the text pane and a hook that tells the pictures which word
is being read.

## Bringing over a newer reader

1. Copy the reader's `js/` (without `main.js`) over this folder, and its `css/app.css` over `css/app.css`.
2. `git diff` the six files above and put their changes back (they are small).
3. Compare the reader's `main.js` with the last copied version
   (`git log -p` in the reader repo) and carry new wiring into `js/app/reading.js`;
   new page elements in its `index.html` go into this repo's `index.html`.
4. Update the commit above, run `npm test`, and try it in a browser.
