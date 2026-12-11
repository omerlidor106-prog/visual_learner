// A tiny local web server for the app folder (for trying the app and for the tests).
// It adds "Access-Control-Allow-Origin: *" like GitHub Pages does, because the sandboxed
// picture frame loads the formula fonts from a different (blank) origin.
// Run: npm run serve   (then open the address it prints)

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' };

/** Serves the app folder; returns { server, base }. */
function startServer(port = 0) {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    const file = path.join(ROOT, url.endsWith('/') ? url + 'index.html' : url);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Access-Control-Allow-Origin': '*' });
    fs.createReadStream(file).pipe(res);
  }).listen(port);
  const base = `http://localhost:${server.address().port}/`;
  return { server, base };
}

module.exports = { startServer };

if (require.main === module) {
  const { base } = startServer(Number(process.env.PORT) || 8770);
  console.log('Open ' + base);
}
