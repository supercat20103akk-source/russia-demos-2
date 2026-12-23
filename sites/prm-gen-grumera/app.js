(function () {
  'use strict';

  const SERVICES = [
    {
      id: 'cats-grooming',
      name: 'Груминг кошек',
      priceText: '2 500–3 500 ₽',
      min: 2500,
      max: 3500,
      categories: ['cats'],
      tags: ['Кошки']
    },
    {
      id: 'dogs-small-medium',
      name: 'Груминг собак небольших и средних пород',
      priceText: '2 000–3 000 ₽',
      min: 2000,
      max: 3000,
      categories: ['dogs'],
      tags: ['Собаки']
    },
    {
      id: 'dogs-large',
      name: 'Груминг собак крупных пород',
      priceText: '3 000–6 000 ₽',
      min: 3000,
      max: 6000,
      categories: ['dogs'],
      tags: ['Собаки']
    },
    {
      id: 'dogs-intern',
      name: 'Груминг собак у стажёра',
      priceText: '1 000 ₽',
      min: 1000,
      max: 1000,
      categories: ['dogs', 'trainee'],
      tags: ['Собаки', 'У стажёра']
    },
    {
      id: 'junior-groomer',
      name: 'Груминг у младшего грумера',
      priceText: '1 500–3 000 ₽',
      min: 1500,
      max: 3000,
      categories: [],
      tags: ['Категория мастера']
    },
    {
      id: 'top-groomer',
      name: 'Груминг у топ-грумера',
      priceText: '2 500–5 000 ₽',
      min: 2500,
      max: 5000,
      categories: [],
      tags: ['Категория мастера']
    },
    {
      id: 'yorkie-apprentice',
      name: 'Груминг йоркширского терьера (у ученика)',
      priceText: '500 ₽',
      min: 500,
      max: 500,
      categories: ['dogs', 'trainee'],
      tags: ['Собаки', 'У ученика']
    },
    {
      id: 'spitz-apprentice',
      name: 'Груминг шпица (у ученика)',
      priceText: '500 ₽',
      min: 500,
      max: 500,
      categories: ['dogs', 'trainee'],
      tags: ['Собаки', 'У ученика']
    }
  ];

  const WHATSAPP_BASE = 'https://wa.me/79824388288';

  const state = {
    filter: 'all',
    query: '',
    selectedIds: new Set()
  };

  const els = {
    grid: document.getElementById('services-grid'),
    empty: document.getElementById('services-empty'),
    searchInput: document.getElementById('service-search'),
    searchClear: document.getElementById('search-clear'),
    resetBtn: document.getElementById('reset-filters-btn'),
    filterButtons: Array.from(document.querySelectorAll('.filter-pill')),
    visitBar: document.getElementById('visit-bar'),
    visitCount: document.getElementById('visit-count'),
    visitSelectedNames: document.getElementById('visit-selected-names'),
    visitTotal: document.getElementById('visit-total'),
    visitWaLink: document.getElementById('visit-wa-link'),
    visitClearBtn: document.getElementById('visit-clear-btn'),
    toast: document.getElementById('toast'),
    headerLiveStatus: document.getElementById('header-live-status'),
    heroStatusValue: document.getElementById('hero-status-value'),
    heroLocalTime: document.getElementById('hero-local-time'),
    contactsLiveStatus: document.getElementById('contacts-live-status')
  };

  let toastTimer = null;

  function formatRub(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function pluralizeServices(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} услуга`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} услуги`;
    return `${count} услуг`;
  }

  function matchesFilter(service) {
    if (state.filter !== 'all' && !service.categories.includes(state.filter)) {
      return false;
    }
    if (state.query.trim()) {
      const needle = state.query.trim().toLowerCase();
      return (
        service.name.toLowerCase().includes(needle) ||
        service.tags.some((t) => t.toLowerCase().includes(needle))
      );
    }
    return true;
  }

  function createServiceCard(service) {
    const selected = state.selectedIds.has(service.id);

    const card = document.createElement('article');
    card.className = 'service-card' + (selected ? ' is-selected' : '');
    card.dataset.serviceId = service.id;

    const top = document.createElement('div');
    top.className = 'service-card__top';

    const titleWrap = document.createElement('div');
    const tagsWrap = document.createElement('div');
    tagsWrap.className = 'service-card__tags';

    service.tags.forEach((tagText) => {
      const tag = document.createElement('span');
      const isApricot = tagText === 'У стажёра' || tagText === 'У ученика';
      tag.className = 'service-tag' + (isApricot ? ' service-tag--apricot' : '');
      tag.textContent = tagText;
      tagsWrap.appendChild(tag);
    });

    const title = document.createElement('h3');
    title.className = 'service-card__title';
    title.textContent = service.name;

    titleWrap.appendChild(tagsWrap);
    titleWrap.appendChild(title);
    top.appendChild(titleWrap);

    const bottom = document.createElement('div');
    bottom.className = 'service-card__bottom';

    const price = document.createElement('span');
    price.className = 'service-card__price';
    price.textContent = service.priceText;

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'service-toggle';
    toggleBtn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    toggleBtn.dataset.toggleService = service.id;
    toggleBtn.textContent = selected ? 'Выбрано' : 'Добавить в расчёт';

    bottom.appendChild(price);
    bottom.appendChild(toggleBtn);

    card.appendChild(top);
    card.appendChild(bottom);

    return card;
  }

  function renderServices() {
    if (!els.grid) return;
    const filtered = SERVICES.filter(matchesFilter);
    els.grid.innerHTML = '';

    filtered.forEach((service) => {
      els.grid.appendChild(createServiceCard(service));
    });

    if (els.empty) {
      els.empty.hidden = filtered.length > 0;
    }
  }

  function updateVisitBar() {
    const selectedServices = SERVICES.filter((s) => state.selectedIds.has(s.id));
    const count = selectedServices.length;

    if (count === 0) {
      els.visitBar.hidden = true;
      document.body.classList.remove('has-visit-bar');
      return;
    }

    let minSum = 0;
    let maxSum = 0;
    selectedServices.forEach((s) => {
      minSum += s.min;
      maxSum += s.max;
    });

    const hasRange = minSum !== maxSum;
    const totalLabel = hasRange ? `от ${formatRub(minSum)}` : formatRub(minSum);
    const names = selectedServices.map((s) => s.name).join(', ');

    els.visitCount.textContent = pluralizeServices(count);
    els.visitSelectedNames.textContent = names;
    els.visitTotal.textContent = totalLabel;

    const msg = `Здравствуйте! Хочу записаться в «Ген Грумера» (${names}). Ориентировочно: ${totalLabel}.`;
    els.visitWaLink.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`;

    els.visitBar.hidden = false;
    document.body.classList.add('has-visit-bar');
  }

  function toggleService(id) {
    if (state.selectedIds.has(id)) {
      state.selectedIds.delete(id);
    } else {
      state.selectedIds.add(id);
    }
    renderServices();
    updateVisitBar();
  }

  function setFilter(filterName) {
    state.filter = filterName;
    els.filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === filterName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    renderServices();
  }

  function resetCatalogControls() {
    state.query = '';
    if (els.searchInput) els.searchInput.value = '';
    if (els.searchClear) els.searchClear.hidden = true;
    setFilter('all');
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(label || 'Скопировано'),
        () => fallbackCopy(text, label)
      );
      return;
    }
    fallbackCopy(text, label);
  }

  function fallbackCopy(text, label) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(label || 'Скопировано');
    } catch (_err) {
      showToast('Не удалось скопировать');
    }
    document.body.removeChild(area);
  }

  function updatePermLiveStatus() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Asia/Yekaterinburg',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      const hour = Number(parts.find((p) => p.type === 'hour')?.value || '0');
      const minute = Number(parts.find((p) => p.type === 'minute')?.value || '0');
      const totalMinutes = hour * 60 + minute;
      const isOpen = totalMinutes >= 9 * 60 && totalMinutes < 21 * 60;
      const timeStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      if (els.headerLiveStatus) {
        els.headerLiveStatus.classList.toggle('is-closed', !isOpen);
        const span = els.headerLiveStatus.querySelector('[data-status-text]');
        if (span) {
          span.textContent = isOpen ? `Открыто · ${timeStr}` : `Закрыто · ${timeStr}`;
        }
      }

      if (els.heroStatusValue) {
        els.heroStatusValue.textContent = isOpen ? 'Открыто сейчас' : 'Сейчас закрыто';
      }

      if (els.heroLocalTime) {
        els.heroLocalTime.textContent = `Пермь ${timeStr} · 09:00–21:00`;
      }

      if (els.contactsLiveStatus) {
        els.contactsLiveStatus.classList.toggle('is-closed', !isOpen);
        const detail = els.contactsLiveStatus.querySelector('[data-status-detail]');
        if (detail) {
          detail.textContent = isOpen
            ? `Сейчас открыто (в Перми ${timeStr}, работаем до 21:00)`
            : `Сейчас закрыто (в Перми ${timeStr}, откроемся в 09:00)`;
        }
      }
    } catch (_err) {
      // Fallback if Intl timeZone is unavailable
    }
  }

  function bindEvents() {
    if (els.grid) {
      els.grid.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-toggle-service]');
        if (!btn) return;
        toggleService(btn.dataset.toggleService);
      });
    }

    els.filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    if (els.searchInput) {
      els.searchInput.addEventListener('input', (event) => {
        state.query = event.target.value;
        if (els.searchClear) {
          els.searchClear.hidden = state.query.length === 0;
        }
        renderServices();
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener('click', () => {
        state.query = '';
        els.searchInput.value = '';
        els.searchClear.hidden = true;
        els.searchInput.focus();
        renderServices();
      });
    }

    if (els.resetBtn) {
      els.resetBtn.addEventListener('click', resetCatalogControls);
    }

    if (els.visitClearBtn) {
      els.visitClearBtn.addEventListener('click', () => {
        state.selectedIds.clear();
        renderServices();
        updateVisitBar();
      });
    }

    document.addEventListener('click', (event) => {
      const copyTrigger = event.target.closest('[data-copy]');
      if (!copyTrigger) return;
      copyText(copyTrigger.dataset.copy, copyTrigger.dataset.copyLabel);
    });
  }

  bindEvents();
  renderServices();
  updateVisitBar();
  updatePermLiveStatus();
  setInterval(updatePermLiveStatus, 60000);
})();
