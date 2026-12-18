// For the tests run by Node (which has no import map): imports of js/reader/... go to the
// reader app checked out next to this folder (or READER_DIR), as in the browser.
// Used as: node --import ./tests/reader-path.mjs --test tests/*.test.mjs
import { register } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const reader = path.resolve(process.env.READER_DIR || path.join(root, '..', 'ai-message-reader-app'));
if (!fs.existsSync(path.join(reader, 'js', 'reading.js'))) {
  console.error('The reader app was not found at ' + reader + ' (check it out there, or set READER_DIR).');
  process.exit(1);
}
const from = pathToFileURL(path.join(root, 'js', 'reader') + '/').href;
const to = pathToFileURL(path.join(reader, 'js') + '/').href;

register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  const r = await next(spec, ctx).catch((e) => {
    if (ctx.parentURL && (spec.startsWith('.') || spec.startsWith('/'))) {
      const u = new URL(spec, ctx.parentURL).href;
      if (u.startsWith(${JSON.stringify(from)})) return { url: ${JSON.stringify(to)} + u.slice(${JSON.stringify(from)}.length), shortCircuit: true };
    }
    throw e;
  });
  if (r.url.startsWith(${JSON.stringify(from)})) return { ...r, url: ${JSON.stringify(to)} + r.url.slice(${JSON.stringify(from)}.length) };
  return r;
}`));
