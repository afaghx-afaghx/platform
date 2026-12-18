const API_ORIGIN = 'https://api.afaghx.com';
const byId = (id) => document.getElementById(id);

function setAccessState(state, title, description, label) {
  const notice = byId('access-notice');
  const pill = byId('connection-pill');
  if (notice) notice.dataset.state = state;
  if (pill) {
    pill.dataset.state = state;
    const text = pill.querySelector('b');
    if (text) text.textContent = label;
  }
  if (byId('notice-title')) byId('notice-title').textContent = title;
  if (byId('notice-description')) byId('notice-description').textContent = description;
  if (byId('api-state')) byId('api-state').textContent = label;
}

async function verifyPlatformContext() {
  try {
    const response = await fetch(API_ORIGIN + '/v1/auth/context', {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      redirect: 'error'
    });
    if (response.status === 401) {
      byId('identity-state').textContent = 'ورود لازم است';
      setAccessState('blocked', 'برای ادامه، ورود معتبر لازم است', 'API رسمی درخواست را بدون احراز هویت معتبر رد کرد. اطلاعات فروشگاه و عملیات تجاری نمایش داده نمی‌شوند.', 'ورود لازم است');
      return;
    }
    if (response.status === 403) {
      byId('identity-state').textContent = 'دسترسی تأیید نشده';
      setAccessState('blocked', 'دسترسی این فضای کاری تأیید نشد', 'هویت یا عضویت فروشنده و مجوزهای لازم باید از قرارداد رسمی سرور اثبات شوند. دسترسی به‌صورت پیش‌فرض بسته باقی می‌ماند.', 'دسترسی محدود');
      return;
    }
    if (!response.ok) throw new Error('context_unavailable');
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.toLowerCase().includes('application/json')) throw new Error('unexpected_content_type');
    const context = await response.json();
    if (!context || typeof context !== 'object' || Array.isArray(context)) throw new Error('invalid_context_shape');
    byId('identity-state').textContent = 'پاسخ زمینه دریافت شد؛ نقش فروشنده تأیید نشده';
    setAccessState('ok', 'پاسخ زمینه از API رسمی دریافت شد؛ مجوز فروشنده هنوز اثبات نشده است', 'پاسخ موفق این endpoint به‌تنهایی عضویت فروشنده یا مجوز دسترسی به سفارش‌ها، محصولات، کاربران و امور مالی را ثابت نمی‌کند. داده‌های عملیاتی تا تأیید قرارداد اختصاصی پنهان می‌مانند.', 'زمینه دریافت شد');
  } catch {
    byId('identity-state').textContent = 'وضعیت نشست قابل تأیید نیست';
    setAccessState('blocked', 'اتصال یا پاسخ API قابل تأیید نیست', 'هیچ اطلاعات تجاری از روی خطا حدس زده نمی‌شود. CORS، دامنه کوکی و وضعیت API باید در محیط واقعی بررسی شوند.', 'نامشخص');
  }
}

const toggle = byId('group-two-toggle');
const submenu = byId('group-two-menu');
toggle?.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!expanded));
  submenu?.classList.toggle('hidden', expanded);
});

const sidebar = byId('sidebar');
const menuToggle = byId('menu-toggle');
menuToggle?.addEventListener('click', () => {
  const opened = sidebar?.classList.toggle('open') || false;
  menuToggle.setAttribute('aria-expanded', String(opened));
});
sidebar?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  sidebar.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('[data-module]').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('[data-module]').forEach((item) => item.classList.remove('selected'));
    link.classList.add('selected');
    const label = link.textContent.trim();
    byId('breadcrumb-current').textContent = label;
    byId('page-title').textContent = label;
    byId('page-description').textContent = 'این زیرمنو در نقشه رسمی داشبورد تعریف شده است؛ فعال‌سازی عملیات آن منوط به API، مجوز سروری و آزمون پذیرش مربوطه است.';
    byId('main').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

document.querySelectorAll('.nav-link.unavailable').forEach((link) => {
  link.addEventListener('click', (event) => event.preventDefault());
});

byId('language-toggle')?.addEventListener('click', () => {
  const english = document.documentElement.lang === 'en';
  document.documentElement.lang = english ? 'fa' : 'en';
  document.documentElement.dir = english ? 'rtl' : 'ltr';
  byId('language-toggle').textContent = english ? 'EN' : 'FA';
  byId('page-title').textContent = english ? 'Seller workspace' : 'میزکار فروشنده';
  byId('page-description').textContent = english
    ? 'Daily control center for your store. Operational data remains hidden until seller permissions and APIs are verified.'
    : 'مرکز کنترل روزانه فروشگاه؛ وضعیت عملیات و کارهای نیازمند اقدام در یک نگاه.';
});

verifyPlatformContext();
