(function () {
  'use strict';

  const SERVICES = [
    {
      id: 'yorkie',
      name: 'Комплекс йорка',
      priceText: 'от 2 000 ₽',
      minPrice: 2000,
      category: 'complex',
      kindLabel: 'Породный комплекс'
    },
    {
      id: 'spitz',
      name: 'Комплекс карликового, померанского шпица (до 22см)',
      priceText: 'от 2 000 ₽',
      minPrice: 2000,
      category: 'complex',
      kindLabel: 'Породный комплекс'
    },
    {
      id: 'shih-tzu',
      name: 'Комплекс ши-тцу',
      priceText: 'от 2 000 ₽',
      minPrice: 2000,
      category: 'complex',
      kindLabel: 'Породный комплекс'
    },
    {
      id: 'poodle',
      name: 'Комплекс пуделя',
      priceText: 'от 2 000 ₽',
      minPrice: 2000,
      category: 'complex',
      kindLabel: 'Породный комплекс'
    },
    {
      id: 'maltipoo',
      name: 'Комплекс мальтипу',
      priceText: 'от 2 300 ₽',
      minPrice: 2300,
      category: 'complex',
      kindLabel: 'Породный комплекс'
    },
    {
      id: 'bichon',
      name: 'Комплекс бишона',
      priceText: 'от 2 300 ₽',
      minPrice: 2300,
      category: 'complex',
      kindLabel: 'Породный комплекс'
    },
    {
      id: 'maltese',
      name: 'Комплекс мальтезе',
      priceText: 'от 2 000 ₽',
      minPrice: 2000,
      category: 'complex',
      kindLabel: 'Породный комплекс'
    },
    {
      id: 'express-shedding',
      name: 'Экспресс-линька собак',
      priceText: 'от 2 200 ₽',
      minPrice: 2200,
      category: 'shedding',
      kindLabel: 'Уходовая процедура'
    }
  ];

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
    visitTotal: document.getElementById('visit-total'),
    visitSelectedNames: document.getElementById('visit-selected-names'),
    visitCopyBtn: document.getElementById('visit-copy-btn'),
    visitClearBtn: document.getElementById('visit-clear-btn'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  function formatRub(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function pluralizePositions(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} позиция`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} позиции`;
    return `${count} позиций`;
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      showToast(successMessage);
    } catch (_) {
      showToast('Не удалось скопировать');
    }
  }

  function getFilteredServices() {
    const q = state.query.trim().toLowerCase();
    return SERVICES.filter((item) => {
      const matchesFilter = state.filter === 'all' || item.category === state.filter;
      const matchesQuery = !q || item.name.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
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

  function renderServices() {
    const list = getFilteredServices();
    els.grid.innerHTML = '';

    if (list.length === 0) {
      els.empty.hidden = false;
      return;
    }

    els.empty.hidden = true;

    const fragment = document.createDocumentFragment();

    list.forEach((service) => {
      const isSelected = state.selectedIds.has(service.id);

      const card = document.createElement('article');
      card.className = 'service-card' + (isSelected ? ' is-selected' : '');
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', String(isSelected));

      const top = document.createElement('div');
      top.className = 'service-card__top';

      const title = document.createElement('h3');
      title.className = 'service-card__title';
      title.textContent = service.name;

      const price = document.createElement('span');
      price.className = 'service-card__price mono';
      price.textContent = service.priceText;

      top.append(title, price);

      const bottom = document.createElement('div');
      bottom.className = 'service-card__bottom';

      const kind = document.createElement('span');
      kind.className = 'service-card__kind';
      kind.textContent = service.kindLabel;

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'service-card__toggle';
      toggleBtn.textContent = isSelected ? 'В визите' : 'Выбрать';

      toggleBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleService(service.id);
      });

      card.addEventListener('click', () => {
        toggleService(service.id);
      });

      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleService(service.id);
        }
      });

      bottom.append(kind, toggleBtn);
      card.append(top, bottom);
      fragment.appendChild(card);
    });

    els.grid.appendChild(fragment);
  }

  function renderVisitBar() {
    const selected = SERVICES.filter((s) => state.selectedIds.has(s.id));

    if (selected.length === 0) {
      els.visitBar.hidden = true;
      document.body.classList.remove('has-visit-bar');
      return;
    }

    const totalMin = selected.reduce((sum, item) => sum + item.minPrice, 0);

    els.visitBar.hidden = false;
    document.body.classList.add('has-visit-bar');
    els.visitCount.textContent = pluralizePositions(selected.length);
    els.visitTotal.textContent = 'от ' + formatRub(totalMin);
    els.visitSelectedNames.textContent = selected.map((item) => item.name).join(' · ');
  }

  function bindEvents() {
    els.searchInput.addEventListener('input', (event) => {
      state.query = event.target.value;
      els.searchClear.hidden = state.query.length === 0;
      renderServices();
    });

    els.searchClear.addEventListener('click', () => {
      state.query = '';
      els.searchInput.value = '';
      els.searchClear.hidden = true;
      els.searchInput.focus();
      renderServices();
    });

    els.filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter = btn.dataset.filter || 'all';
        els.filterButtons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-selected', String(active));
        });
        renderServices();
      });
    });

    els.resetBtn.addEventListener('click', () => {
      state.filter = 'all';
      state.query = '';
      els.searchInput.value = '';
      els.searchClear.hidden = true;
      els.filterButtons.forEach((btn) => {
        const active = btn.dataset.filter === 'all';
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      renderServices();
    });

    els.visitClearBtn.addEventListener('click', () => {
      state.selectedIds.clear();
      renderServices();
      renderVisitBar();
    });

    els.visitCopyBtn.addEventListener('click', () => {
      const selected = SERVICES.filter((s) => state.selectedIds.has(s.id));
      if (selected.length === 0) return;
      const totalMin = selected.reduce((sum, item) => sum + item.minPrice, 0);
      const summary = [
        'E. S. грумер — выбранные услуги:',
        ...selected.map((s) => `• ${s.name} (${s.priceText})`),
        `Итого: от ${formatRub(totalMin)}`
      ].join('\n');
      copyText(summary, 'Список услуг скопирован');
    });

    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-copy') || '';
        const label = btn.getAttribute('data-copy-label') || 'Скопировано';
        copyText(text, label);
      });
    });
  }

  bindEvents();
  renderServices();
  renderVisitBar();
})();
