(() => {
  'use strict';

  const PHONE_DISPLAY = '+7 988 964-79-16';
  const ADDRESS_TEXT = 'Улица 64-й Армии, 131г/2, Развилка м-н, Кировский район, Волгоград, 400079';
  const WHATSAPP_BASE = 'https://wa.me/79889647916';

  const TOPICS = {
    today: {
      label: 'Свежие букеты на сегодня',
      intro:
        'Здравствуйте! Подскажите, пожалуйста, какие свежие букеты или готовые композиции сейчас есть в магазине «Бери-Дари» на Улице 64-й Армии, 131г/2?',
    },
    wedding: {
      label: 'Свадебный букет по фото',
      intro:
        'Здравствуйте! Хочу уточнить заказ свадебного букета по фото в магазине «Бери-Дари». Подскажите, пожалуйста, к какой дате и на каких условиях можно оформить заказ?',
    },
    gift: {
      label: 'Помощь с выбором подарка',
      intro:
        'Здравствуйте! Нужна помощь флориста с выбором цветочного подарка к празднику в магазине «Бери-Дари». Подскажите, что можно подобрать из свежего ассортимента?',
    },
  };

  let activeTopic = 'today';
  const selectedDetails = new Set();

  const topicButtons = document.querySelectorAll('.topic-btn');
  const detailChips = document.querySelectorAll('.detail-chip');
  const noteInput = document.getElementById('composerNote');
  const clearBtn = document.getElementById('clearComposerBtn');
  const previewTopicLabel = document.getElementById('previewTopicLabel');
  const composerOutput = document.getElementById('composerOutput');
  const whatsappSendBtn = document.getElementById('whatsappSendBtn');
  const telegramSendBtn = document.getElementById('telegramSendBtn');
  const copyMessageBtn = document.getElementById('copyMessageBtn');

  const heroCopyPhoneBtn = document.getElementById('heroCopyPhone');
  const copyPhoneBtn = document.getElementById('copyPhoneBtn');
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  const toastEl = document.getElementById('toast');

  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2500);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать текст');
    }
  }

  function buildMessage() {
    const topic = TOPICS[activeTopic] || TOPICS.today;
    const parts = [topic.intro];

    if (selectedDetails.size > 0) {
      parts.push(Array.from(selectedDetails).join('. ') + '.');
    }

    const customNote = noteInput ? noteInput.value.trim() : '';
    if (customNote) {
      parts.push(`Пожелания: ${customNote}`);
    }

    return parts.join('\n\n');
  }

  function renderComposer() {
    const topic = TOPICS[activeTopic] || TOPICS.today;
    const message = buildMessage();

    if (previewTopicLabel) {
      previewTopicLabel.textContent = topic.label;
    }
    if (composerOutput) {
      composerOutput.textContent = message;
    }
    if (whatsappSendBtn) {
      whatsappSendBtn.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
    }
  }

  topicButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.topic;
      if (!next || !TOPICS[next]) return;
      activeTopic = next;

      topicButtons.forEach((item) => {
        const isCurrent = item === btn;
        item.classList.toggle('is-active', isCurrent);
        item.setAttribute('aria-pressed', String(isCurrent));
      });

      renderComposer();
    });
  });

  detailChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const detail = chip.dataset.detail;
      if (!detail) return;

      if (selectedDetails.has(detail)) {
        selectedDetails.delete(detail);
        chip.classList.remove('is-selected');
        chip.setAttribute('aria-pressed', 'false');
      } else {
        selectedDetails.add(detail);
        chip.classList.add('is-selected');
        chip.setAttribute('aria-pressed', 'true');
      }

      renderComposer();
    });
  });

  if (noteInput) {
    noteInput.addEventListener('input', renderComposer);
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      selectedDetails.clear();
      detailChips.forEach((chip) => {
        chip.classList.remove('is-selected');
        chip.setAttribute('aria-pressed', 'false');
      });
      if (noteInput) noteInput.value = '';
      renderComposer();
      showToast('Пожелания очищены');
    });
  }

  if (copyMessageBtn) {
    copyMessageBtn.addEventListener('click', () => {
      copyText(buildMessage(), 'Текст вопроса скопирован');
    });
  }

  if (telegramSendBtn) {
    telegramSendBtn.addEventListener('click', () => {
      copyText(buildMessage(), 'Текст скопирован — вставьте его в Telegram');
    });
  }

  if (heroCopyPhoneBtn) {
    heroCopyPhoneBtn.addEventListener('click', () => {
      copyText(PHONE_DISPLAY, `Телефон ${PHONE_DISPLAY} скопирован`);
    });
  }

  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', () => {
      copyText(PHONE_DISPLAY, `Телефон ${PHONE_DISPLAY} скопирован`);
    });
  }

  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', () => {
      copyText(ADDRESS_TEXT, 'Адрес магазина скопирован');
    });
  }

  // Live Volgograd status (08:00-21:00 daily, Europe/Volgograd)
  function updateLiveStatus() {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Volgograd',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const parts = formatter.formatToParts(new Date());
      const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
      const hour = rawHour % 24;
      const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
      const totalMinutes = hour * 60 + minute;

      const isOpen = totalMinutes >= 8 * 60 && totalMinutes < 21 * 60;
      const statusText = isOpen
        ? 'Открыто сейчас · до 21:00'
        : 'Закрыто сейчас · откроется в 08:00';

      document.querySelectorAll('[data-live-status]').forEach((pill) => {
        pill.classList.toggle('is-closed', !isOpen);
        const textNode = pill.querySelector('[data-live-status-text]');
        if (textNode) textNode.textContent = statusText;
      });

      const timeEl = document.getElementById('volgogradTime');
      if (timeEl) {
        const hh = String(hour).padStart(2, '0');
        const mm = String(minute).padStart(2, '0');
        timeEl.textContent = `Сейчас в Волгограде ${hh}:${mm}`;
      }
    } catch {
      // Fallback keeps static schedule text
    }
  }

  // Mobile drawer
  function setDrawerOpen(open) {
    if (!mobileDrawer || !burgerBtn) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    burgerBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (burgerBtn) {
    burgerBtn.addEventListener('click', () => setDrawerOpen(true));
  }
  if (drawerClose) {
    drawerClose.addEventListener('click', () => setDrawerOpen(false));
  }
  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', (event) => {
      if (event.target === mobileDrawer) setDrawerOpen(false);
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileDrawer?.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  renderComposer();
  updateLiveStatus();
  window.setInterval(updateLiveStatus, 60000);
})();
