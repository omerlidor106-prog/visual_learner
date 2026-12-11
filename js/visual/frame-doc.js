// Builds the picture frame's whole page as one piece of text: frame/frame.html with its
// styles, scripts and formula fonts written inside it. The frame is sealed off (a
// "sandbox" with no address of its own), and inside the Claude copy such a frame can't
// load files by itself, so it stayed white. Here the app fetches the files (it can) and
// hands the frame a page that needs nothing more. The fonts go in as data: addresses,
// which every browser lets a sealed-off page use. Used by stage.js; if anything here
// fails, stage.js falls back to loading frame/frame.html the plain way.

const BASE = new URL('../../frame/', import.meta.url);

async function get(url, kind) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} ${r.status}`);
  return kind === 'blob' ? r.blob() : r.text();
}

function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(blob);
  });
}

/** KaTeX's style sheet with its .woff2 fonts written in, and the older font kinds dropped. */
async function withFonts(css, cssUrl) {
  css = css.replace(/,url\([^)]+\.(?:woff|ttf)\) format\("(?:woff|truetype)"\)/g, '');
  const names = [...new Set([...css.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => m[1]))];
  const inline = await Promise.all(names.map(async (n) => {
    const blob = await get(new URL(n, cssUrl), 'blob');
    return dataUrl(new Blob([blob], { type: 'font/woff2' }));
  }));
  names.forEach((n, i) => { css = css.split(`url(${n})`).join(`url(${inline[i]})`); });
  return css;
}

// A file's text inside <script> or <style> must not close that tag early.
const safe = (code, tag) => code.replace(new RegExp(`</(${tag})`, 'gi'), '<\\/$1');

/** @returns {Promise<string>} the frame's page, ready for iframe.srcdoc */
export async function frameDoc() {
  const html = await get(new URL('frame.html', BASE));
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const links = [...doc.querySelectorAll('link[rel="stylesheet"]')];
  const scripts = [...doc.querySelectorAll('script[src]')];
  const [styles, codes] = await Promise.all([
    Promise.all(links.map(async (l) => {
      const url = new URL(l.getAttribute('href'), BASE);
      const css = await get(url);
      return /katex/i.test(url.pathname) ? withFonts(css, url) : css;
    })),
    Promise.all(scripts.map((s) => get(new URL(s.getAttribute('src'), BASE)))),
  ]);
  links.forEach((l, i) => { const st = doc.createElement('style'); st.textContent = safe(styles[i], 'style'); l.replaceWith(st); });
  scripts.forEach((s, i) => { const sc = doc.createElement('script'); sc.textContent = safe(codes[i], 'script'); s.replaceWith(sc); });
  return '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
}
