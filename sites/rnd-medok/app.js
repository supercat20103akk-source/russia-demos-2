(() => {
  const OPEN_HOUR = 9;
  const CLOSE_HOUR = 21;
  const TIMEZONE = 'Europe/Moscow';

  const topicPrompts = {
    'Спросить о наличии': 'Здравствуйте! Хочу уточнить по наличию цветов в салоне «Медок».',
    'Уточнить сборку и доставку': 'Здравствуйте! Подскажите, пожалуйста, по сборке букета, предварительному согласованию и доставке.',
    'Рекомендации по уходу': 'Здравствуйте! Хочу проконсультироваться по уходу за букетом, чтобы цветы дольше сохраняли свежесть.'
  };

  let activeTopic = 'Спросить о наличии';
  let toastTimer = null;

  const toastEl = document.getElementById('toast');
  const previewEl = document.getElementById('composer-preview');
  const commentEl = document.getElementById('composer-comment');
  const copyComposerBtn = document.getElementById('copy-composer-btn');
  const topicButtons = Array.from(document.querySelectorAll('.topic-btn'));

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }

    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (_) {
      copied = false;
    }
    document.body.removeChild(helper);
    return copied;
  }

  function updateOpenStatus() {
    const statusPills = document.querySelectorAll('[data-open-status]');
    if (!statusPills.length) return;

    let hour = 12;
    let minute = 0;

    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: TIMEZONE,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(new Date());

      const hPart = parts.find((part) => part.type === 'hour');
      const mPart = parts.find((part) => part.type === 'minute');
      hour = Number(hPart ? hPart.value : 12);
      minute = Number(mPart ? mPart.value : 0);
    } catch (_) {
      const now = new Date();
      hour = now.getHours();
      minute = now.getMinutes();
    }

    const totalMinutes = hour * 60 + minute;
    const isOpen = totalMinutes >= OPEN_HOUR * 60 && totalMinutes < CLOSE_HOUR * 60;

    statusPills.forEach((pill) => {
      const label = pill.querySelector('.status-pill__label');
      pill.classList.toggle('is-open', isOpen);
      pill.classList.toggle('is-closed', !isOpen);
      if (label) {
        label.textContent = isOpen
          ? 'Открыто сейчас · до 21:00'
          : 'Сейчас закрыто · откроется в 09:00';
      }
    });
  }

  function buildComposerMessage() {
    const base = topicPrompts[activeTopic] || topicPrompts['Спросить о наличии'];
    const note = commentEl ? commentEl.value.trim() : '';
    if (!note) {
      return `${base}\nПодскажите, пожалуйста, удобный вариант.`;
    }
    return `${base}\nКомментарий: ${note}`;
  }

  function renderComposerPreview() {
    if (!previewEl) return;
    previewEl.textContent = buildComposerMessage();
  }

  topicButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTopic = btn.getAttribute('data-topic');
      if (!nextTopic) return;
      activeTopic = nextTopic;
      topicButtons.forEach((item) => {
        const selected = item === btn;
        item.classList.toggle('is-active', selected);
        item.setAttribute('aria-checked', selected ? 'true' : 'false');
      });
      renderComposerPreview();
    });
  });

  if (commentEl) {
    commentEl.addEventListener('input', renderComposerPreview);
  }

  if (copyComposerBtn) {
    copyComposerBtn.addEventListener('click', async () => {
      const message = buildComposerMessage();
      const ok = await copyText(message);
      showToast(ok ? 'Текст сообщения скопирован' : 'Не удалось скопировать автоматически');
    });
  }

  document.querySelectorAll('[data-send-channel]').forEach((link) => {
    link.addEventListener('click', async () => {
      const channel = link.getAttribute('data-send-channel') || 'мессенджер';
      const ok = await copyText(buildComposerMessage());
      if (ok) {
        showToast(`Текст скопирован — вставьте в ${channel}`);
      }
    });
  });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Скопировано';
      if (!value) return;
      const ok = await copyText(value);
      showToast(ok ? label : 'Не удалось скопировать');
    });
  });

  function initReveal() {
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('js-reveal');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    items.forEach((item) => observer.observe(item));
  }

  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60000);
  renderComposerPreview();
  initReveal();
})();
