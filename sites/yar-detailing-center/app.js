(() => {
  'use strict';

  const SERVICES = [
    { id: 'deep-polish', name: 'Глубокая полировка', price: 'от 15 000 ₽', minPrice: 15000 },
    { id: 'dry-clean', name: 'Комплексная химчистка', price: 'от 8 000 ₽', minPrice: 8000 },
    { id: 'ceramic', name: 'Керамика', price: 'от 12 000 ₽', minPrice: 12000 },
    { id: 'light-polish', name: 'Полировка кузова легкая', price: 'от 7 000 ₽', minPrice: 7000 },
    { id: 'gyeon-glass', name: 'Жидкое стекло GYEON', price: 'от 10 000 ₽', minPrice: 10000 },
    { id: 'headlight-polish', name: 'Полировка фар', price: 'от 2 000 ₽', minPrice: 2000 },
    { id: 'antidodge', name: 'Антидождь', price: 'от 1 200 ₽', minPrice: 1200 },
    { id: 'tinting', name: 'Тонирование', price: 'от 1 000 ₽', minPrice: 1000 },
    { id: 'armor-film', name: 'Бронирование', price: 'от 5 000 ₽', minPrice: 5000 }
  ];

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
  const telegramRequestLink = document.getElementById('telegram-request-link');
  const vkRequestLink = document.getElementById('vk-request-link');
  const clearRequestBtn = document.getElementById('clear-request-btn');

  const toastEl = document.getElementById('toast');

  function formatRub(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function pluralizeServices(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) {
      return `${count} услуга`;
    }
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return `${count} услуги`;
    }
    return `${count} услуг`;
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

  function buildRequestText() {
    const selected = SERVICES.filter((item) => selectedIds.has(item.id));
    if (selected.length === 0) return '';
    const total = selected.reduce((sum, item) => sum + item.minPrice, 0);
    const lines = selected.map((item, idx) => `${idx + 1}. ${item.name} (${item.price})`);
    return [
      'Заявка в Детейлинг-центр (Ярославль):',
      ...lines,
      `Ориентировочная сумма: от ${formatRub(total)} ₽`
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
          <span class="service-card__price mono">${service.price}</span>
          <button
            type="button"
            class="service-card__toggle"
            aria-pressed="${isSelected ? 'true' : 'false'}">
            ${isSelected ? 'В заявке' : 'Выбрать'}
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
      return;
    }

    const total = selected.reduce((sum, item) => sum + item.minPrice, 0);

    if (requestCountEl) {
      requestCountEl.textContent = pluralizeServices(count);
    }
    if (requestTotalEl) {
      requestTotalEl.textContent = `от ${formatRub(total)} ₽`;
    }
    if (requestPreviewEl) {
      requestPreviewEl.textContent = selected.map((item) => item.name).join(' · ');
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
      copyText(text, 'Список услуг скопирован');
    });
  }

  [telegramRequestLink, vkRequestLink].forEach((link) => {
    if (!link) return;
    link.addEventListener('click', () => {
      const text = buildRequestText();
      if (text) {
        copyText(text, 'Список скопирован для вставки в сообщение');
      }
    });
  });

  if (clearRequestBtn) {
    clearRequestBtn.addEventListener('click', () => {
      selectedIds.clear();
      renderServices();
      updateRequestBar();
      showToast('Выбор услуг очищен');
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
})();
