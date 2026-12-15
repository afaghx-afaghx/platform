import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, '..', 'public');

test('finance experience entrypoint references its local assets', async () => {
  const html = await readFile(join(publicDir, 'finance.html'), 'utf8');
  assert.match(html, /\.\/finance\.css/);
  assert.match(html, /\.\/finance\.js/);
  assert.match(html, /id="finance-nav"/);
  assert.match(html, /id="module-grid"/);
});

test('finance experience defines the complete fourteen-module navigation', async () => {
  const source = await readFile(join(publicDir, 'finance.js'), 'utf8');
  const ids = [...source.matchAll(/\{id:"([a-z-]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, 14);
  assert.equal(new Set(ids).size, 14);
  assert.ok(ids.includes('ledger'));
  assert.ok(ids.includes('treasury'));
  assert.ok(ids.includes('tax'));
});

test('finance client script is syntactically valid and does not invent API operations', async () => {
  const source = await readFile(join(publicDir, 'finance.js'), 'utf8');
  assert.doesNotThrow(() => new vm.Script(source));
  assert.doesNotMatch(source, /\bfetch\s*\(/);
  assert.match(source, /notImplemented/);
});

test('finance workspace explicitly avoids fabricated financial values', async () => {
  const html = await readFile(join(publicDir, 'finance.html'), 'utf8');
  assert.match(html, /اتصال عملیاتی هنوز برقرار نشده است/);
  assert.match(html, /داده عملیاتی در دسترس نیست/);
  assert.match(html, /دوره مالی: پس از انتخاب شرکت/);
});

test('main experience dashboard links to the finance workspace', async () => {
  const html = await readFile(join(publicDir, 'dashboard.html'), 'utf8');
  assert.match(html, /href="\.\/finance\.html"/);
});
