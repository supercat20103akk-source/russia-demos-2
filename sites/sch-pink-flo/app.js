(() => {
  'use strict';

  const TIMEZONE = 'Europe/Moscow';
  const OPEN_MIN = 9 * 60;  // 09:00
  const CLOSE_MIN = 20 * 60; // 20:00

  const WHATSAPP_BASE = 'https://wa.me/79881450589';
  const TELEGRAM_BASE = 'https://t.me/cvety_pink_flo';

  const TOPIC_HINTS = {
    'Сборка букета по фото': 'Приложите референс или опишите желаемую гамму — флористы подскажут наличие и сезонные замены.',
    'Доставка по Сочи ко времени': 'Укажите удобный интервал, адрес или район доставки и нужна ли открытка с пожеланием.',
    'Мастер-классы по флористике': 'Уточните, интересует ли ближайшая дата мастер-класса, формат участия или индивидуальная запись.',
  };

  function getMoscowNow() {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());

    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    return { hour, minute, totalMin: hour * 60 + minute };
  }

  function updateLiveStatus() {
    const pill = document.getElementById('liveStatusPill');
    const textEl = document.getElementById('liveStatusText');
    const contactsLine = document.getElementById('contactsStatusLine');
    if (!pill || !textEl) return;

    const { hour, minute, totalMin } = getMoscowNow();
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    const isOpen = totalMin >= OPEN_MIN && totalMin < CLOSE_MIN;

    pill.classList.remove('is-open', 'is-closed');
    pill.classList.add(isOpen ? 'is-open' : 'is-closed');

    if (isOpen) {
      textEl.textContent = `Открыто сейчас · Сочи ${hh}:${mm} (до 20:00)`;
      if (contactsLine) {
        contactsLine.textContent = `Сейчас открыто · Сочи ${hh}:${mm} (09:00–20:00)`;
      }
    } else {
      textEl.textContent = `Сейчас закрыто · Сочи ${hh}:${mm} · Ежедневно 09:00–20:00`;
      if (contactsLine) {
        contactsLine.textContent = `Сейчас закрыто · Сочи ${hh}:${mm} (открытие в 09:00)`;
      }
    }
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mobileNav');
    if (!btn || !nav) return;

    const toggle = (forceState) => {
      const next = typeof forceState === 'boolean' ? forceState : nav.hidden;
      nav.hidden = !next;
      btn.setAttribute('aria-expanded', String(next));
      btn.setAttribute('aria-label', next ? 'Закрыть меню' : 'Открыть меню');
    };

    btn.addEventListener('click', () => toggle());
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggle(false));
    });
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('copyToast');
    const toastText = document.getElementById('copyToastText');
    if (!toast || !toastText) return;

    toastText.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        if (!toast.classList.contains('is-visible')) {
          toast.hidden = true;
        }
      }, 220);
    }, 2400);
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(area);
    }
  }

  async function copyText(text, toastLabel) {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        fallbackCopy(text);
      }
      showToast(toastLabel || 'Скопировано');
    } catch {
      fallbackCopy(text);
      showToast(toastLabel || 'Скопировано');
    }
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.getAttribute('data-copy');
        const label = btn.getAttribute('data-copy-label') || 'Скопировано';
        copyText(value, label);
      });
    });
  }

  function initComposer() {
    const topicTabs = Array.from(document.querySelectorAll('.topic-tab[data-topic]'));
    const deliveryPills = Array.from(document.querySelectorAll('.choice-pill[data-delivery]'));
    const topicHintEl = document.getElementById('topicHint');
    const dateInput = document.getElementById('composerDateInput');
    const notesInput = document.getElementById('composerNotesInput');
    const previewEl = document.getElementById('composerPreview');
    const copyBtn = document.getElementById('copyComposerBtn');
    const waLink = document.getElementById('composerWaLink');
    const tgLink = document.getElementById('composerTgLink');

    if (!previewEl || !waLink || !tgLink) return;

    const state = {
      topic: 'Сборка букета по фото',
      delivery: 'Доставка по Сочи ко времени',
      date: '',
      notes: '',
    };

    const buildMessage = () => {
      const lines = [
        'Здравствуйте, Pink_flo!',
        `Тема: ${state.topic}`,
        `Получение: ${state.delivery}`,
      ];

      if (state.date.trim()) {
        lines.push(`Дата и время: ${state.date.trim()}`);
      }

      if (state.notes.trim()) {
        lines.push(`Пожелания: ${state.notes.trim()}`);
      } else if (state.topic === 'Сборка букета по фото') {
        lines.push('Хочу прислать фото-референс и уточнить наличие свежих цветов.');
      } else if (state.topic === 'Доставка по Сочи ко времени') {
        lines.push('Подскажите, пожалуйста, по доставке ко времени и наличию цветов.');
      } else {
        lines.push('Подскажите, пожалуйста, расписание и формат мастер-классов по флористике.');
      }

      return lines.join('\n');
    };

    const render = () => {
      const message = buildMessage();
      previewEl.textContent = message;
      const encoded = encodeURIComponent(message);
      waLink.href = `${WHATSAPP_BASE}?text=${encoded}`;
      tgLink.href = `${TELEGRAM_BASE}?text=${encoded}`;
      if (topicHintEl && TOPIC_HINTS[state.topic]) {
        topicHintEl.textContent = TOPIC_HINTS[state.topic];
      }
    };

    topicTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.topic = tab.getAttribute('data-topic') || state.topic;
        topicTabs.forEach((item) => {
          const active = item === tab;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-selected', String(active));
        });
        render();
      });
    });

    deliveryPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.delivery = pill.getAttribute('data-delivery') || state.delivery;
        deliveryPills.forEach((item) => {
          item.classList.toggle('is-active', item === pill);
        });
        render();
      });
    });

    dateInput?.addEventListener('input', (e) => {
      state.date = e.target.value;
      render();
    });

    notesInput?.addEventListener('input', (e) => {
      state.notes = e.target.value;
      render();
    });

    copyBtn?.addEventListener('click', () => {
      copyText(previewEl.textContent, 'Текст запроса скопирован');
    });

    tgLink.addEventListener('click', () => {
      copyText(previewEl.textContent, 'Текст скопирован — вставьте в чат Telegram');
    });

    render();
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 30000);
  initMobileMenu();
  initCopyButtons();
  initComposer();
})();
