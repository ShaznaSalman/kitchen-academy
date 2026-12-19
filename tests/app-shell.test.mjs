// The offline copy (sw.js) must hold every file the page loads, or the installed app breaks offline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');
const shell = JSON.parse(read('sw.js').match(/const SHELL = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"'));

test('every script, style and icon the page uses is cached for offline use', () => {
  const html = read('index.html');
  const used = [...html.matchAll(/(?:src|href)="((?:js|css|icons)\/[^"]+|manifest\.webmanifest)"/g)].map(m => m[1]);
  assert.ok(used.length > 5);
  for (const f of used) assert.ok(shell.includes(f), f + ' is missing from SHELL in sw.js');
  for (const f of shell.filter(f => f !== './')) assert.ok(existsSync(new URL(f, root)), f + ' does not exist');
});

test('the manifest points at real icons', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.display, 'standalone');
  for (const i of m.icons) assert.ok(existsSync(new URL(i.src, root)), i.src);
});

test('the page’s scripts don’t declare the same top-level name twice (that stops the app loading)', async () => {
  const { Script } = await import('node:vm');
  const html = read('index.html'), files = [...html.matchAll(/<script[^>]+src="(js\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(files.length > 5);
  // parsing them as one script finds clashes like two `const fmtDay` without running anything
  assert.doesNotThrow(() => new Script(files.map(read).join('\n;\n'), { filename: 'all-scripts.js' }));
});

test('no script uses a look-behind (?<!…): older iPhones can’t read it and would show a blank page', () => {
  const files = [...read('index.html').matchAll(/<script[^>]+src="(js\/(?!vendor)[^"]+)"/g)].map(m => m[1]);
  for (const f of files) for (const line of read(f).split('\n')) assert.ok(!/\/[^/]*\(\?<[!=][^/]*\/[a-z]*[,.\])]/.test(line), f + ': ' + line.slice(0, 80));
});
