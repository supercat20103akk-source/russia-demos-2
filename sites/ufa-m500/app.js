(() => {
  'use strict';

  const SERVICES = [
    { id: 1, name: 'Замена масла в ДВС', priceLabel: 'от 1 000 ₽', minPrice: 1000 },
    { id: 2, name: 'Замена ступичного подшипника', priceLabel: 'от 2 500 ₽', minPrice: 2500 },
    { id: 3, name: 'Замена сцепления', priceLabel: 'от 4 500 ₽', minPrice: 4500 },
    { id: 4, name: 'Замена радиатора охлаждения', priceLabel: 'от 2 000 ₽', minPrice: 2000 },
    { id: 5, name: 'Замена патрубков охлаждения', priceLabel: 'от 1 000 ₽', minPrice: 1000 },
    { id: 6, name: 'Замена термостата ДВС', priceLabel: 'от 2 000 ₽', minPrice: 2000 },
    { id: 7, name: 'Замена тормозных колодок', priceLabel: 'от 1 000 ₽', minPrice: 1000 },
    { id: 8, name: 'Замена рулевых наконечников', priceLabel: 'от 800 ₽', minPrice: 800 },
    { id: 9, name: 'Замена амортизаторов', priceLabel: 'от 2 000 ₽', minPrice: 2000 },
    { id: 10, name: 'Замена гофры глушителя', priceLabel: 'от 2 500 ₽', minPrice: 2500 },
    { id: 11, name: 'Замена бензонасоса', priceLabel: 'от 1 000 ₽', minPrice: 1000 }
  ];

  const TELEGRAM_BASE = 'https://t.me/+79872459476';
  const TIMEZONE = 'Asia/Yekaterinburg';
  const OPEN_MIN = 10 * 60;
  const CLOSE_MIN = 20 * 60;

  const selectedIds = new Set();
  let searchQuery = '';
  let toastTimer = null;

  const gridEl = document.getElementById('services-grid');
  const emptyEl = document.getElementById('services-empty');
  const countEl = document.getElementById('services-count');
  const searchInput = document.getElementById('service-search');
  const searchClearBtn = document.getElementById('search-clear');
  const resetSearchBtn = document.getElementById('reset-search-btn');

  const orderBar = document.getElementById('order-bar');
  const orderCountEl = document.getElementById('order-count');
  const orderTotalEl = document.getElementById('order-total');
  const orderCopyBtn = document.getElementById('order-copy-btn');
  const orderTelegramBtn = document.getElementById('order-telegram-btn');
  const orderClearBtn = document.getElementById('order-clear-btn');
  const toastEl = document.getElementById('toast');

  function formatRub(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function pluralizeServices(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} услуга`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} услуги`;
    return `${n} услуг`;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  function updateLiveStatus() {
    const badges = document.querySelectorAll('[data-live-status]');
    if (!badges.length) return;

    let isOpen = false;
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: TIMEZONE,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(new Date());

      const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
      const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
      const currentMinutes = hour * 60 + minute;
      isOpen = currentMinutes >= OPEN_MIN && currentMinutes < CLOSE_MIN;
    } catch {
      isOpen = false;
    }

    const label = isOpen ? 'Открыто сейчас · до 20:00' : 'Закрыто сейчас · с 10:00';
    badges.forEach((badge) => {
      badge.classList.toggle('is-open', isOpen);
      badge.classList.toggle('is-closed', !isOpen);
      const textNode = badge.querySelector('[data-live-status-text]');
      if (textNode) {
        textNode.textContent = label;
      }
    });
  }

  function buildOrderMessage() {
    const chosen = SERVICES.filter((s) => selectedIds.has(s.id));
    const total = chosen.reduce((sum, s) => sum + s.minPrice, 0);
    const lines = chosen.map((s, idx) => `${idx + 1}. ${s.name} — ${s.priceLabel}`);
    return [
      'Заявка в автосервис М500 (Уфа, Бульвар Тухвата Янаби, 34/1Б):',
      ...lines,
      `Итого ориентировочно: от ${formatRub(total)} ₽`
    ].join('\n');
  }

  function updateOrderBar() {
    const chosen = SERVICES.filter((s) => selectedIds.has(s.id));
    const count = chosen.length;

    if (count === 0) {
      orderBar.hidden = true;
      document.body.classList.remove('has-order-bar');
      orderTelegramBtn.setAttribute('href', TELEGRAM_BASE);
      return;
    }

    const total = chosen.reduce((sum, s) => sum + s.minPrice, 0);
    orderCountEl.textContent = pluralizeServices(count);
    orderTotalEl.textContent = `от ${formatRub(total)} ₽`;

    const encoded = encodeURIComponent(buildOrderMessage());
    orderTelegramBtn.setAttribute('href', `${TELEGRAM_BASE}?text=${encoded}`);

    orderBar.hidden = false;
    document.body.classList.add('has-order-bar');
  }

  function createCheckSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '13');
    svg.setAttribute('height', '13');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '3');
    svg.setAttribute('aria-hidden', 'true');

    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', '20 6 9 17 4 12');
    svg.appendChild(poly);
    return svg;
  }

  function renderServices() {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? SERVICES.filter((s) => s.name.toLowerCase().includes(query))
      : SERVICES;

    if (countEl) {
      countEl.textContent = query
        ? `${filtered.length} из ${SERVICES.length}`
        : pluralizeServices(SERVICES.length);
    }

    if (searchClearBtn) {
      searchClearBtn.hidden = query.length === 0;
    }

    gridEl.innerHTML = '';

    if (filtered.length === 0) {
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    const fragment = document.createDocumentFragment();

    filtered.forEach((service) => {
      const isSelected = selectedIds.has(service.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `service-card${isSelected ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'listitem');
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.dataset.id = String(service.id);

      const left = document.createElement('span');
      left.className = 'service-card__left';

      const check = document.createElement('span');
      check.className = 'service-card__check';
      check.appendChild(createCheckSvg());

      const meta = document.createElement('span');
      meta.className = 'service-card__meta';

      const code = document.createElement('span');
      code.className = 'service-card__code';
      code.textContent = String(service.id).padStart(2, '0');

      const name = document.createElement('span');
      name.className = 'service-card__name';
      name.textContent = service.name;

      meta.append(code, name);
      left.append(check, meta);

      const right = document.createElement('span');
      right.className = 'service-card__right';

      const price = document.createElement('span');
      price.className = 'service-card__price';
      price.textContent = service.priceLabel;

      const action = document.createElement('span');
      action.className = 'service-card__action';
      action.textContent = isSelected ? 'В заявке' : 'Выбрать';

      right.append(price, action);
      btn.append(left, right);

      btn.addEventListener('click', () => {
        if (selectedIds.has(service.id)) {
          selectedIds.delete(service.id);
        } else {
          selectedIds.add(service.id);
        }
        renderServices();
        updateOrderBar();
      });

      fragment.appendChild(btn);
    });

    gridEl.appendChild(fragment);
  }

  function bindEvents() {
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderServices();
      });
    }

    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', () => {
        searchQuery = '';
        searchInput.value = '';
        searchInput.focus();
        renderServices();
      });
    }

    if (resetSearchBtn) {
      resetSearchBtn.addEventListener('click', () => {
        searchQuery = '';
        searchInput.value = '';
        renderServices();
      });
    }

    if (orderCopyBtn) {
      orderCopyBtn.addEventListener('click', () => {
        if (selectedIds.size === 0) return;
        copyText(buildOrderMessage(), 'Список услуг скопирован');
      });
    }

    if (orderClearBtn) {
      orderClearBtn.addEventListener('click', () => {
        selectedIds.clear();
        renderServices();
        updateOrderBar();
        showToast('Выбор услуг сброшен');
      });
    }

    document.querySelectorAll('[data-copy]').forEach((el) => {
      el.addEventListener('click', () => {
        const value = el.getAttribute('data-copy');
        const msg = el.getAttribute('data-toast') || 'Скопировано';
        if (value) {
          copyText(value, msg);
        }
      });
    });
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  bindEvents();
  renderServices();
  updateOrderBar();
})();
