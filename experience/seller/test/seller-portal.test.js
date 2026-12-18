import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../public/', import.meta.url);
const html = await readFile(new URL('index.html', root), 'utf8');
const js = await readFile(new URL('seller.js', root), 'utf8');
const v11js = await readFile(new URL('seller-v1-1.js', root), 'utf8');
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
  assert.doesNotMatch(v11js, /localStorage|sessionStorage/);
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


test('v1.1 exposes five distinct promotion tiers without treating them as customer ratings', () => {
  for (let level = 1; level <= 5; level++) {
    assert.match(html, new RegExp('data-promotion-level="' + level + '"'));
  }
  assert.match(html, /مستقل از امتیاز رضایت/);
  assert.match(html, /پیش‌نمایش محلی · بدون خرید/);
  assert.match(html, /تعرفه، مدت اعتبار/);
});

test('v1.1 promotion selector is local-only and does not fabricate performance', () => {
  assert.match(v11js, /promotion/);
  assert.match(html, /نمایش معتبر/);
  assert.match(html, /<b>—<\/b>/);
  assert.match(html, /این انتخاب ذخیره نمی‌شود/);
});

test('AI copilot is globally reachable but generation remains disabled until a server contract exists', () => {
  assert.match(html, /data-open-ai-copilot/);
  assert.match(html, /id="ai-copilot-panel"/);
  assert.match(html, /تولید محتوا پس از اتصال سرویس فعال می‌شود/);
  assert.match(html, /خروجی هوش مصنوعی در این نسخه تولید نمی‌شود/);
  assert.match(v11js, /data-ai-prompt/);
  assert.doesNotMatch(v11js, /fetch\s*\(/);
  assert.doesNotMatch(js, /localStorage|sessionStorage/);
});

test('v1.1 styles include responsive promotion and copilot layouts', async () => {
  const v11Css = await readFile(new URL('../public/seller-v1-1.css', import.meta.url), 'utf8');
  assert.match(v11Css, /\.star-option/);
  assert.match(v11Css, /\.ai-global-button/);
  assert.match(v11Css, /@media\(max-width:560px\)/);
});


test('seller v1.1 API proposal defines product promotion, click attribution and AI contracts without claiming live endpoints', async () => {
  const contract = await readFile(new URL('../../../docs/contracts/AFAGHX-SELLER-DASHBOARD-API-v1.1-DRAFT.md', import.meta.url), 'utf8');
  assert.match(contract, /Proposal only — not implemented, not an active API/);
  assert.match(contract, /POST `\/v1\/seller\/products\/\{productId\}\/promotion\/quote`/);
  assert.match(contract, /POST `\/v1\/seller\/products\/\{productId\}\/promotion\/purchase`/);
  assert.match(contract, /POST `\/v1\/marketing\/events`/);
  assert.match(contract, /POST `\/v1\/ai\/requests`/);
  assert.match(contract, /impressionId/);
  assert.match(contract, /idempotency key/);
  assert.match(contract, /client-supplied/);
  assert.match(contract, /tenant\/seller IDs/);
});

test('seller v1.1 promotion tiers are explicitly distinct from review scores and purchases require a quote', async () => {
  const contract = await readFile(new URL('../../../docs/contracts/AFAGHX-SELLER-DASHBOARD-API-v1.1-DRAFT.md', import.meta.url), 'utf8');
  assert.match(contract, /paid promotion tier/);
  assert.match(contract, /not product quality, seller reputation or customer review score/);
  assert.match(contract, /Purchase command references the quote ID/);
  assert.match(contract, /No UI star click is a purchase or activation command/);
});

test('AI Copilot capabilities cover all nine groups and preserve human approval boundaries', async () => {
  const contract = await readFile(new URL('../../../docs/contracts/AFAGHX-SELLER-DASHBOARD-API-v1.1-DRAFT.md', import.meta.url), 'utf8');
  for (let group = 1; group <= 9; group++) assert.match(contract, new RegExp('^\\| ' + group + '\\.', 'm'));
  assert.match(contract, /AI permission alone never grants access to business data/);
  assert.match(contract, /publishing, changing product data, changing price, sending messages/);
  assert.match(contract, /explicit human confirmation/);
});
