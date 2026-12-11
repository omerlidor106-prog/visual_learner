// "Choose a file": lets the person bring in a lesson saved as a file (plain text,
// Markdown or HTML), for when copying and pasting doesn't work on their device.

const ACCEPT = '.txt,.md,.markdown,.html,.htm,text/plain,text/markdown,text/html';
const MAX = 5 * 1024 * 1024;

/** Opens the file chooser. Resolves with { html, text }, null if nothing was chosen, or 'bad'. */
export function pickTextFile() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = ACCEPT;
    input.style.display = 'none';
    document.body.append(input);
    input.addEventListener('change', async () => {
      const f = input.files && input.files[0];
      input.remove();
      if (!f) { resolve(null); return; }
      if (f.size > MAX) { resolve('bad'); return; }
      try {
        const body = await f.text();
        const html = /\.html?$/i.test(f.name) || f.type === 'text/html';
        resolve(body.trim() ? { html: html ? body : '', text: html ? '' : body } : 'bad');
      } catch (e) { resolve('bad'); }
    });
    input.addEventListener('cancel', () => { input.remove(); resolve(null); });
    input.click();
  });
}
