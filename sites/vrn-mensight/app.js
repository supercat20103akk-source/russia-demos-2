(() => {
  'use strict';

  const SERVICES = [
    {
      id: 'first-visit',
      name: 'Первый визит в Mensight — специальная цена',
      priceText: '1 300 ₽',
      priceNum: 1300,
      category: 'haircuts'
    },
    {
      id: 'mens-haircut',
      name: 'Мужская стрижка (Шеф-барбер)',
      priceText: '1 800 ₽',
      priceNum: 1800,
      category: 'haircuts'
    },
    {
      id: 'beard-trim',
      name: 'Коррекция бороды (Шеф-барбер)',
      priceText: '1 000 ₽',
      priceNum: 1000,
      category: 'beard-tone'
    },
    {
      id: 'clipper-cut',
      name: 'Стрижка машинкой (Шеф-барбер)',
      priceText: '1 100 ₽',
      priceNum: 1100,
      category: 'haircuts'
    },
    {
      id: 'kids-cut',
      name: 'Детская стрижка (Шеф-барбер)',
      priceText: '1 600 ₽',
      priceNum: 1600,
      category: 'haircuts'
    },
    {
      id: 'beard-toning',
      name: 'Тонирование бороды (Шеф-барбер)',
      priceText: '900 ₽',
      priceNum: 900,
      category: 'beard-tone'
    },
    {
      id: 'head-toning',
      name: 'Тонирование головы (Шеф-барбер)',
      priceText: '1 300 ₽',
      priceNum: 1300,
      category: 'beard-tone'
    },
    {
      id: 'styling',
      name: 'Укладка (Шеф-барбер)',
      priceText: '600 ₽',
      priceNum: 600,
      category: 'styling'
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
        timeZone: 'Europe/Moscow',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(new Date());

      const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
      const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
      const totalMinutes = hour * 60 + minute;
      const isOpen = totalMinutes >= 10 * 60 && totalMinutes < 22 * 60;

      openStatus.dataset.state = isOpen ? 'open' : 'closed';
      openStatusText.textContent = isOpen
        ? 'Открыто сейчас · до 22:00'
        : 'Сейчас закрыто · с 10:00 до 22:00';
    } catch {
      openStatus.dataset.state = 'open';
      openStatusText.textContent = 'Ежедневно с 10:00 до 22:00';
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

    const total = selected.reduce((sum, item) => sum + item.priceNum, 0);
    visitCount.textContent = `Выбрано услуг: ${selected.length}`;
    visitNames.textContent = selected.map((item) => item.name).join(' · ');
    visitTotal.textContent = formatRubles(total);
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

    const title = document.createElement('span');
    title.className = 'service-name';
    title.textContent = service.name;

    const action = document.createElement('span');
    action.className = 'service-action-label';
    action.textContent = isSelected ? 'Добавлено в визит' : 'Добавить в визит';

    info.append(title, action);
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

  async function copyText(text, label) {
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
      showToast(`${label} скопирован: ${text}`);
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  function initCopyButtons() {
    copyButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.copy;
        const label = btn.dataset.label || 'Текст';
        if (text) copyText(text, label);
      });
    });
  }

  function initReveals() {
    const items = Array.from(document.querySelectorAll('.reveal'));
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60000);
  initFilters();
  initCopyButtons();
  renderServices();
  renderVisitBar();
  initReveals();
})();
