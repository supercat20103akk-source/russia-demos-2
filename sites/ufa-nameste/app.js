(() => {
  'use strict';

  const SERVICES = [
    {
      id: 'haircut-barber',
      name: 'Мужская стрижка (Барбер)',
      priceText: '1 200 ₽',
      minPrice: 1200,
      maxPrice: 1200,
      category: 'barber',
      catLabel: 'Барбер'
    },
    {
      id: 'beard-barber',
      name: 'Моделирование бороды с распариванием и уходом (Барбер)',
      priceText: '1 000 ₽',
      minPrice: 1000,
      maxPrice: 1000,
      category: 'barber',
      catLabel: 'Барбер'
    },
    {
      id: 'scissors-barber',
      name: 'Стрижка ножницами (Барбер)',
      priceText: '1 400 ₽',
      minPrice: 1400,
      maxPrice: 1400,
      category: 'barber',
      catLabel: 'Барбер'
    },
    {
      id: 'haircut-senior',
      name: 'Мужская стрижка (Старший барбер)',
      priceText: '1 500 ₽',
      minPrice: 1500,
      maxPrice: 1500,
      category: 'senior-top',
      catLabel: 'Старший барбер'
    },
    {
      id: 'beard-senior',
      name: 'Моделирование бороды с распариванием и уходом (Старший барбер)',
      priceText: '1 200 ₽',
      minPrice: 1200,
      maxPrice: 1200,
      category: 'senior-top',
      catLabel: 'Старший барбер'
    },
    {
      id: 'scissors-senior',
      name: 'Стрижка ножницами (Старший барбер)',
      priceText: '1 700 ₽',
      minPrice: 1700,
      maxPrice: 1700,
      category: 'senior-top',
      catLabel: 'Старший барбер'
    },
    {
      id: 'haircut-top',
      name: 'Мужская стрижка (Топ-барбер)',
      priceText: '1 900 ₽',
      minPrice: 1900,
      maxPrice: 1900,
      category: 'senior-top',
      catLabel: 'Топ-барбер'
    },
    {
      id: 'beard-top',
      name: 'Моделирование бороды с распариванием и уходом (Топ-барбер)',
      priceText: '1 500 ₽',
      minPrice: 1500,
      maxPrice: 1500,
      category: 'senior-top',
      catLabel: 'Топ-барбер'
    },
    {
      id: 'scissors-top',
      name: 'Стрижка ножницами (Топ-барбер)',
      priceText: '2 100 ₽',
      minPrice: 2100,
      maxPrice: 2100,
      category: 'senior-top',
      catLabel: 'Топ-барбер'
    },
    {
      id: 'kids-haircut',
      name: 'Детская стрижка',
      priceText: '1 100–1 700 ₽',
      minPrice: 1100,
      maxPrice: 1700,
      category: 'care-camo',
      catLabel: 'Уход и камуфляж'
    },
    {
      id: 'black-mask',
      name: 'Черная маска',
      priceText: '600 ₽',
      minPrice: 600,
      maxPrice: 600,
      category: 'care-camo',
      catLabel: 'Уход и камуфляж'
    },
    {
      id: 'face-care',
      name: 'Уход за лицом',
      priceText: '900–1 100 ₽',
      minPrice: 900,
      maxPrice: 1100,
      category: 'care-camo',
      catLabel: 'Уход и камуфляж'
    },
    {
      id: 'wax-correction',
      name: 'Коррекция воском',
      priceText: '300–600 ₽',
      minPrice: 300,
      maxPrice: 600,
      category: 'care-camo',
      catLabel: 'Уход и камуфляж'
    },
    {
      id: 'beard-camo',
      name: 'Камуфляж бороды',
      priceText: '1 200–1 400 ₽',
      minPrice: 1200,
      maxPrice: 1400,
      category: 'care-camo',
      catLabel: 'Уход и камуфляж'
    },
    {
      id: 'head-camo',
      name: 'Камуфляж головы',
      priceText: '1 500–1 600 ₽',
      minPrice: 1500,
      maxPrice: 1600,
      category: 'care-camo',
      catLabel: 'Уход и камуфляж'
    }
  ];

  const state = {
    query: '',
    category: 'all',
    selectedIds: new Set()
  };

  const servicesGrid = document.getElementById('servicesGrid');
  const servicesEmpty = document.getElementById('servicesEmpty');
  const serviceSearch = document.getElementById('serviceSearch');
  const resetFilterBtn = document.getElementById('resetFilterBtn');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));

  const visitBar = document.getElementById('visitBar');
  const visitCount = document.getElementById('visitCount');
  const visitNames = document.getElementById('visitNames');
  const visitTotal = document.getElementById('visitTotal');
  const visitClearBtn = document.getElementById('visitClearBtn');

  const openStatus = document.getElementById('openStatus');
  const openStatusText = document.getElementById('openStatusText');
  const toastEl = document.getElementById('toast');
  const copyButtons = Array.from(document.querySelectorAll('.copy-btn'));

  let toastTimer = null;

  function formatRubles(amount) {
    return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
  }

  function pluralizeServices(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} услуга`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} услуги`;
    return `${count} услуг`;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  function updateOpenStatus() {
    if (!openStatus || !openStatusText) return;
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Yekaterinburg',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(new Date());

      const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
      const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
      const totalMinutes = hour * 60 + minute;
      const isOpen = totalMinutes >= 11 * 60 && totalMinutes < 21 * 60;

      openStatus.dataset.state = isOpen ? 'open' : 'closed';
      openStatusText.textContent = isOpen
        ? 'Открыто сейчас · до 21:00'
        : 'Сейчас закрыто · с 11:00 до 21:00';
    } catch {
      openStatus.dataset.state = 'open';
      openStatusText.textContent = 'Ежедневно с 11:00 до 21:00';
    }
  }

  function getFilteredServices() {
    const q = state.query.trim().toLowerCase();
    return SERVICES.filter((service) => {
      const matchesCat = state.category === 'all' || service.category === state.category;
      const matchesQuery = !q || service.name.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }

  function renderVisitBar() {
    if (!visitBar) return;
    const selected = SERVICES.filter((s) => state.selectedIds.has(s.id));

    if (selected.length === 0) {
      visitBar.hidden = true;
      document.body.classList.remove('has-visit-bar');
      return;
    }

    const minTotal = selected.reduce((sum, item) => sum + item.minPrice, 0);
    const maxTotal = selected.reduce((sum, item) => sum + item.maxPrice, 0);
    const hasRange = minTotal !== maxTotal;

    visitCount.textContent = pluralizeServices(selected.length);
    visitNames.textContent = selected.map((item) => item.name).join(' · ');
    visitTotal.textContent = hasRange ? `от ${formatRubles(minTotal)}` : formatRubles(minTotal);
    visitBar.hidden = false;
    document.body.classList.add('has-visit-bar');
  }

  function toggleService(id) {
    if (state.selectedIds.has(id)) {
      state.selectedIds.delete(id);
    } else {
      state.selectedIds.add(id);
    }
    renderServices();
    renderVisitBar();
  }

  function createServiceCard(service) {
    const isSelected = state.selectedIds.has(service.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `service-card${isSelected ? ' is-selected' : ''}`;
    btn.setAttribute('role', 'checkbox');
    btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    btn.dataset.serviceId = service.id;

    const main = document.createElement('span');
    main.className = 'service-main';

    const check = document.createElement('span');
    check.className = 'service-check';
    check.setAttribute('aria-hidden', 'true');
    check.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

    const info = document.createElement('span');
    info.className = 'service-info';

    const cat = document.createElement('span');
    cat.className = 'service-cat';
    cat.textContent = service.catLabel;

    const title = document.createElement('span');
    title.className = 'service-name';
    title.textContent = service.name;

    const action = document.createElement('span');
    action.className = 'service-action-label';
    action.textContent = isSelected ? 'Добавлено в визит' : 'Добавить в визит';

    info.append(cat, title, action);
    main.append(check, info);

    const price = document.createElement('span');
    price.className = 'service-price tabular';
    price.textContent = service.priceText;

    btn.append(main, price);
    btn.addEventListener('click', () => toggleService(service.id));
    return btn;
  }

  function renderServices() {
    if (!servicesGrid || !servicesEmpty) return;
    const filtered = getFilteredServices();
    servicesGrid.innerHTML = '';

    if (filtered.length === 0) {
      servicesEmpty.hidden = false;
      return;
    }

    servicesEmpty.hidden = true;
    const fragment = document.createDocumentFragment();
    filtered.forEach((service) => {
      fragment.appendChild(createServiceCard(service));
    });
    servicesGrid.appendChild(fragment);
  }

  function initFilters() {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.category || 'all';
        filterButtons.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderServices();
      });
    });

    if (serviceSearch) {
      serviceSearch.addEventListener('input', (event) => {
        state.query = event.target.value;
        renderServices();
      });
    }

    if (resetFilterBtn) {
      resetFilterBtn.addEventListener('click', () => {
        state.query = '';
        state.category = 'all';
        if (serviceSearch) serviceSearch.value = '';
        filterButtons.forEach((item) => {
          const active = item.dataset.category === 'all';
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderServices();
      });
    }

    if (visitClearBtn) {
      visitClearBtn.addEventListener('click', () => {
        state.selectedIds.clear();
        renderServices();
        renderVisitBar();
      });
    }
  }

  function initCopyButtons() {
    copyButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.dataset.copy || '';
        if (!value) return;
        try {
          await navigator.clipboard.writeText(value);
          showToast(`Скопировано: ${value}`);
        } catch {
          showToast(value);
        }
      });
    });
  }

  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60000);
  initFilters();
  initCopyButtons();
  renderServices();
  renderVisitBar();
})();
