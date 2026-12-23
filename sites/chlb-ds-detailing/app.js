(() => {
  'use strict';

  const burgerBtn = document.getElementById('burgerBtn');
  const mobileNav = document.getElementById('mobileNav');
  const toastEl = document.getElementById('toast');

  const topicButtons = Array.from(document.querySelectorAll('.topic-btn'));
  const carInput = document.getElementById('carInput');
  const noteInput = document.getElementById('noteInput');
  const selectedTopicBadge = document.getElementById('selectedTopicBadge');
  const messagePreview = document.getElementById('messagePreview');
  const tgSendBtn = document.getElementById('tgSendBtn');
  const waSendBtn = document.getElementById('waSendBtn');
  const vkSendBtn = document.getElementById('vkSendBtn');
  const copyMsgBtn = document.getElementById('copyMsgBtn');

  const TELEGRAM_BASE = 'https://t.me/detailing_ds';
  const WHATSAPP_BASE = 'https://wa.me/79058333354';

  let currentTopic = 'Тонировка / оклейка плёнкой';
  let toastTimer = null;

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  async function copyText(value) {
    if (!value) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    try {
      const temp = document.createElement('textarea');
      temp.value = value;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.top = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(temp);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function buildMessage() {
    const car = carInput ? carInput.value.trim() : '';
    const note = noteInput ? noteInput.value.trim() : '';

    const lines = [
      'Здравствуйте, DS Detailing!',
      `Интересует: ${currentTopic}.`
    ];

    if (car) {
      lines.push(`Автомобиль: ${car}.`);
    }

    if (note) {
      lines.push(`Комментарий: ${note}`);
    }

    lines.push('Могу отправить фото для предварительного расчёта стоимости и подобрать время для записи.');
    return lines.join('\n');
  }

  function syncComposer() {
    const msg = buildMessage();
    const encoded = encodeURIComponent(msg);

    if (selectedTopicBadge) {
      selectedTopicBadge.textContent = currentTopic;
    }

    if (messagePreview) {
      messagePreview.textContent = msg;
    }

    if (tgSendBtn) {
      tgSendBtn.href = `${TELEGRAM_BASE}?text=${encoded}`;
    }

    if (waSendBtn) {
      waSendBtn.href = `${WHATSAPP_BASE}?text=${encoded}`;
    }
  }

  // Mobile navigation
  if (burgerBtn && mobileNav) {
    const toggleMenu = (forceClose) => {
      const isExpanded = burgerBtn.getAttribute('aria-expanded') === 'true';
      const nextState = forceClose ? false : !isExpanded;
      burgerBtn.setAttribute('aria-expanded', String(nextState));
      mobileNav.hidden = !nextState;
    };

    burgerBtn.addEventListener('click', () => toggleMenu(false));

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleMenu(true));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && burgerBtn.getAttribute('aria-expanded') === 'true') {
        toggleMenu(true);
      }
    });
  }

  // Topic selection
  topicButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentTopic = btn.dataset.topic || currentTopic;
      topicButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      syncComposer();
    });
  });

  if (carInput) {
    carInput.addEventListener('input', syncComposer);
  }

  if (noteInput) {
    noteInput.addEventListener('input', syncComposer);
  }

  if (copyMsgBtn) {
    copyMsgBtn.addEventListener('click', async () => {
      const copied = await copyText(buildMessage());
      showToast(copied ? 'Текст запроса скопирован' : 'Не удалось скопировать текст');
    });
  }

  if (vkSendBtn) {
    vkSendBtn.addEventListener('click', async () => {
      const copied = await copyText(buildMessage());
      if (copied) {
        showToast('Текст скопирован для сообщения ВКонтакте');
      }
    });
  }

  // Copy buttons for address & phone
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      const label = btn.getAttribute('data-copy-label') || 'Скопировано';
      const copied = await copyText(value);
      showToast(copied ? label : 'Не удалось скопировать');
    });
  });

  syncComposer();
})();
