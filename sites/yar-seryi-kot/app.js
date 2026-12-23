(() => {
  'use strict';

  const SERVICES = [
    { id: 'primary-visit', name: 'Первичный прием', price: '1 400 ₽', minPrice: 1400, isFrom: false },
    { id: 'repeat-visit', name: 'Повторный прием', price: '1 000 ₽', minPrice: 1000, isFrom: false },
    { id: 'healthy-pet-visit', name: 'Прием здорового животного', price: '600 ₽', minPrice: 600, isFrom: false },
    { id: 'cat-castration', name: 'Кастрация кота', price: '4 000 ₽', minPrice: 4000, isFrom: false },
    { id: 'female-sterilization', name: 'Стерилизация самки', price: 'от 10 000 ₽', minPrice: 10000, isFrom: true },
    { id: 'iv-catheter', name: 'Постановка внутривенного катетера', price: 'от 500 ₽', minPrice: 500, isFrom: true },
    { id: 'neurologist-visit', name: 'Первичный прием невролога', price: '2 000 ₽', minPrice: 2000, isFrom: false },
    { id: 'dermatologist-visit', name: 'Первичный прием дерматолога', price: '1 700 ₽', minPrice: 1700, isFrom: false },
    { id: 'gastroenterologist-visit', name: 'Первичный прием гастроэнтеролога', price: '1 700 ₽', minPrice: 1700, isFrom: false },
    { id: 'bravecto', name: 'Бравекто', price: null, minPrice: null, isFrom: false },
    { id: 'pet-clothes', name: 'Одежда для питомцев', price: null, minPrice: null, isFrom: false }
  ];

  const WHATSAPP_BASE = 'https://wa.me/79301141552';
  const NULL_PRICE_LABEL = 'Уточняйте по телефону';

  const selectedIds = new Set();
  let searchQuery = '';
  let toastTimer = null;

  const gridEl = document.getElementById('services-grid');
  const emptyEl = document.getElementById('services-empty');
  const searchInput = document.getElementById('service-search');
  const clearSearchBtn = document.getElementById('search-clear');
  const resetSearchBtn = document.getElementById('reset-search-btn');
  const catalogCountEl = document.getElementById('catalog-count');

  const requestBar = document.getElementById('request-bar');
  const requestCountEl = document.getElementById('request-count');
  const requestTotalEl = document.getElementById('request-total');
  const requestPreviewEl = document.getElementById('request-preview');
  const copyRequestBtn = document.getElementById('copy-request-btn');
  const whatsappRequestLink = document.getElementById('whatsapp-request-link');
  const telegramRequestLink = document.getElementById('telegram-request-link');
  const vkRequestLink = document.getElementById('vk-request-link');
  const clearRequestBtn = document.getElementById('clear-request-btn');

  const headerLiveEl = document.getElementById('header-live-status');
  const heroLiveBox = document.getElementById('hero-live-status');
  const liveStatusText = document.getElementById('live-status-text');
  const liveStatusClock = document.getElementById('live-status-clock');
  const contactLiveEl = document.getElementById('contact-live-status');

  const toastEl = document.getElementById('toast');

  function formatRub(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function pluralizePositions(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) {
      return `${count} позиция`;
    }
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return `${count} позиции`;
    }
    return `${count} позиций`;
  }

  function formatSelectedTotal(selected) {
    const priced = selected.filter((item) => item.minPrice !== null);
    if (priced.length === 0) {
      return NULL_PRICE_LABEL;
    }

    const sum = priced.reduce((acc, item) => acc + item.minPrice, 0);
    const hasFrom = priced.some((item) => item.isFrom);
    const hasNull = priced.length < selected.length;
    const sumLabel = `${hasFrom ? 'от ' : ''}${formatRub(sum)} ₽`;

    return hasNull ? `${sumLabel} + уточнение по телефону` : sumLabel;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function fallbackCopy(text, successMessage) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      showToast(successMessage);
    } catch (_) {
      showToast('Не удалось скопировать');
    }
    document.body.removeChild(textarea);
  }

  function copyText(text, successMessage) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(successMessage))
        .catch(() => fallbackCopy(text, successMessage));
    } else {
      fallbackCopy(text, successMessage);
    }
  }

  function buildRequestText() {
    const selected = SERVICES.filter((item) => selectedIds.has(item.id));
    if (selected.length === 0) return '';
    const lines = selected.map((item, idx) => {
      const priceLabel = item.price || NULL_PRICE_LABEL;
      return `${idx + 1}. ${item.name} — ${priceLabel}`;
    });
    return [
      'Предварительная запись в клинику «Серый кот» (Ярославль):',
      ...lines,
      `Итого по прайсу: ${formatSelectedTotal(selected)}`
    ].join('\n');
  }

  function renderServices() {
    if (!gridEl) return;
    const normalized = searchQuery.trim().toLowerCase();
    const filtered = SERVICES.filter((service) =>
      service.name.toLowerCase().includes(normalized)
    );

    if (catalogCountEl) {
      catalogCountEl.textContent = `Показано: ${filtered.length} из ${SERVICES.length}`;
    }

    if (clearSearchBtn) {
      clearSearchBtn.hidden = normalized.length === 0;
    }

    gridEl.innerHTML = '';

    if (filtered.length === 0) {
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    const fragment = document.createDocumentFragment();

    filtered.forEach((service) => {
      const originalIndex = SERVICES.findIndex((item) => item.id === service.id) + 1;
      const code = String(originalIndex).padStart(2, '0');
      const isSelected = selectedIds.has(service.id);
      const hasPrice = service.price !== null;
      const priceText = hasPrice ? service.price : NULL_PRICE_LABEL;

      const card = document.createElement('article');
      card.className = `service-card${isSelected ? ' is-selected' : ''}`;
      card.setAttribute('role', 'listitem');
      card.dataset.serviceId = service.id;

      card.innerHTML = `
        <div class="service-card__head">
          <div class="service-card__top">
            <span class="service-card__code mono">${code}</span>
            <span class="service-card__status" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                <path d="M5 13l4 4L19 7" />
              </svg>
            </span>
          </div>
          <h3 class="service-card__name">${service.name}</h3>
        </div>
        <div class="service-card__bottom">
          <span class="service-card__price${hasPrice ? ' mono' : ' service-card__price--muted'}">${priceText}</span>
          <button
            type="button"
            class="service-card__toggle"
            aria-pressed="${isSelected ? 'true' : 'false'}">
            ${isSelected ? 'Выбрано' : 'Выбрать'}
          </button>
        </div>
      `;

      const toggleBtn = card.querySelector('.service-card__toggle');
      toggleBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleService(service.id);
      });

      card.addEventListener('click', () => {
        toggleService(service.id);
      });

      fragment.appendChild(card);
    });

    gridEl.appendChild(fragment);
  }

  function updateRequestBar() {
    const selected = SERVICES.filter((item) => selectedIds.has(item.id));
    const count = selected.length;

    if (count === 0) {
      if (requestBar) requestBar.hidden = true;
      document.body.classList.remove('has-request-bar');
      if (whatsappRequestLink) whatsappRequestLink.href = WHATSAPP_BASE;
      return;
    }

    if (requestCountEl) {
      requestCountEl.textContent = pluralizePositions(count);
    }
    if (requestTotalEl) {
      requestTotalEl.textContent = formatSelectedTotal(selected);
    }
    if (requestPreviewEl) {
      requestPreviewEl.textContent = selected.map((item) => item.name).join(' · ');
    }
    if (whatsappRequestLink) {
      const encoded = encodeURIComponent(buildRequestText());
      whatsappRequestLink.href = `${WHATSAPP_BASE}?text=${encoded}`;
    }

    if (requestBar) requestBar.hidden = false;
    document.body.classList.add('has-request-bar');
  }

  function toggleService(id) {
    if (selectedIds.has(id)) {
      selectedIds.delete(id);
    } else {
      selectedIds.add(id);
    }
    renderServices();
    updateRequestBar();
  }

  function clearSearch() {
    searchQuery = '';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    renderServices();
  }

  function updateLiveStatus() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Moscow',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      const hourPart = parts.find((p) => p.type === 'hour');
      const minutePart = parts.find((p) => p.type === 'minute');
      const hours = Number(hourPart ? hourPart.value : 0);
      const minutes = Number(minutePart ? minutePart.value : 0);
      const totalMinutes = hours * 60 + minutes;
      const isOpen = totalMinutes >= 9 * 60 && totalMinutes < 19 * 60;
      const timeLabel = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} МСК`;

      if (headerLiveEl) {
        headerLiveEl.classList.toggle('is-closed', !isOpen);
        const textEl = headerLiveEl.querySelector('.live-pill__text');
        if (textEl) {
          textEl.textContent = isOpen ? `Открыто · ${timeLabel}` : `Закрыто · ${timeLabel}`;
        }
      }

      if (heroLiveBox) {
        heroLiveBox.classList.toggle('is-closed', !isOpen);
      }

      if (liveStatusText) {
        liveStatusText.textContent = isOpen
          ? 'Сейчас открыто · до 19:00 (по предварительной записи)'
          : 'Сейчас закрыто · приём ежедневно с 09:00 до 19:00 по записи';
      }

      if (liveStatusClock) {
        liveStatusClock.textContent = timeLabel;
      }

      if (contactLiveEl) {
        contactLiveEl.classList.toggle('is-closed', !isOpen);
        contactLiveEl.textContent = isOpen
          ? `Сейчас открыто · ${timeLabel} (до 19:00)`
          : `Сейчас закрыто · ${timeLabel} (откроется в 09:00)`;
      }
    } catch (_) {
      // Keep static fallback schedule text when Intl timezone is unavailable
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      searchQuery = event.target.value;
      renderServices();
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', clearSearch);
  }

  if (resetSearchBtn) {
    resetSearchBtn.addEventListener('click', clearSearch);
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener('click', () => {
      const text = buildRequestText();
      copyText(text, 'Список для записи скопирован');
    });
  }

  [telegramRequestLink, vkRequestLink].forEach((link) => {
    if (!link) return;
    link.addEventListener('click', () => {
      const text = buildRequestText();
      if (text) {
        copyText(text, 'Список скопирован — вставьте в сообщение');
      }
    });
  });

  if (clearRequestBtn) {
    clearRequestBtn.addEventListener('click', () => {
      selectedIds.clear();
      renderServices();
      updateRequestBar();
      showToast('Список записи очищен');
    });
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      const message = btn.getAttribute('data-toast') || 'Скопировано';
      copyText(value, message);
    });
  });

  renderServices();
  updateRequestBar();
  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
})();
