import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../public/', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
const js = await readFile(new URL('seller.js', root), 'utf8');
const css = await readFile(new URL('seller.css', root), 'utf8');

test('seller portal has the canonical hostname and independent app identity', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
  assert.match(readme, /seller\.afaghx\.com/);
  assert.match(readme, /experience\/seller/);
});

test('group 2 contains the exact 13 approved submenu identifiers', () => {
  for (let i = 1; i <= 13; i++) {
    assert.match(html, new RegExp('g02-' + String(i).padStart(2, '0')));
  }
  assert.match(html, /مدیریت فروشگاه، کاربران و امنیت حساب/);
});

test('the seller workspace does not fabricate operational metrics', () => {
  assert.match(html, /فروش ثبت‌شده[\s\S]*?<b>—<\/b>/);
  assert.match(html, /سفارش‌های فعال[\s\S]*?<b>—<\/b>/);
  assert.match(html, /محصولات فعال[\s\S]*?<b>—<\/b>/);
});

test('authentication context uses the canonical API and browser credentials', () => {
  assert.match(js, /https:\/\/api\.afaghx\.com/);
  assert.match(js, /\/v1\/auth\/context/);
  assert.match(js, /credentials:\s*'include'/);
  assert.match(js, /response\.status === 401/);
  assert.match(js, /response\.status === 403/);
});

test('no browser token persistence is introduced', () => {
  assert.doesNotMatch(js, /localStorage|sessionStorage/);
  assert.doesNotMatch(js, /Authorization\s*:/);
});

test('responsive and reduced-motion behavior are present', () => {
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(css, /prefers-reduced-motion/);
});

test('security headers are configured for the standalone static experience', async () => {
  const headers = await readFile(new URL('_headers', root), 'utf8');
  assert.match(headers, /X-Content-Type-Options: nosniff/);
  assert.match(headers, /frame-ancestors 'none'/);
  assert.match(headers, /connect-src 'self' https:\/\/api\.afaghx\.com/);
});
