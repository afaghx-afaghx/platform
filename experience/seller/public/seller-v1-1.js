(() => {
  const root = document;
  const levelLabel = root.getElementById('promotion-level-label');
  const starButtons = [...root.querySelectorAll('[data-promotion-level]')];
  const levelNames = {1:'پایه',2:'تقویت‌شده',3:'استاندارد تبلیغاتی',4:'ویژه',5:'ممتاز'};
  starButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const level = Number(button.dataset.promotionLevel);
      if (!Number.isInteger(level) || level < 1 || level > 5) return;
      starButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      if (levelLabel) levelLabel.textContent = level + ' ستاره · سطح ' + levelNames[level];
    });
  });

  const panel = root.getElementById('ai-copilot-panel');
  const openers = root.querySelectorAll('[data-open-ai-copilot]');
  const prompt = root.getElementById('ai-content-prompt');
  const close = root.getElementById('ai-copilot-close');
  const setPanelOpen = (open) => {
    if (!panel) return;
    panel.classList.toggle('ai-panel-hidden', !open);
    panel.setAttribute('aria-hidden', String(!open));
    if (open) {
      panel.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
      prompt?.focus();
    }
  };
  openers.forEach((button) => button.addEventListener('click', () => setPanelOpen(true)));
  close?.addEventListener('click', () => setPanelOpen(false));
  root.querySelectorAll('[data-ai-prompt]').forEach((button) => {
    button.addEventListener('click', () => {
      if (prompt) prompt.value = button.dataset.aiPrompt || '';
      prompt?.focus();
    });
  });
  const form = root.getElementById('ai-copilot-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const status = root.getElementById('ai-copilot-status');
    if (status) status.textContent = 'درخواست ذخیره یا ارسال نشد؛ اتصال سرویس هوش مصنوعی و قرارداد مجاز سرور هنوز فعال نیست.';
  });
})();