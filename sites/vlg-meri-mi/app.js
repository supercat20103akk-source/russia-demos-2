(function () {
  'use strict';

  const CATEGORY_LABELS = {
    haircuts: 'Стрижки',
    'beard-combo': 'Борода и комплексы',
    care: 'Уход'
  };

  const SERVICES = [
    {
      id: 'cut-beard-skin',
      name: 'Мужская стрижка + оформление бороды + уход за кожей',
      price: 1990,
      priceLabel: '1 990 ₽',
      category: 'beard-combo'
    },
    {
      id: 'mens-haircut',
      name: 'Стрижка мужская',
      price: 1090,
      priceLabel: '1 090 ₽',
      category: 'haircuts'
    },
    {
      id: 'cut-beard',
      name: 'Мужская стрижка + оформление бороды',
      price: 1590,
      priceLabel: '1 590 ₽',
      category: 'beard-combo'
    },
    {
      id: 'beard-design',
      name: 'Оформление бороды',
      price: 790,
      priceLabel: '790 ₽',
      category: 'beard-combo'
    },
    {
      id: 'beard-skin',
      name: 'Оформление бороды + уход за кожей',
      price: 1190,
      priceLabel: '1 190 ₽',
      category: 'beard-combo'
    },
    {
      id: 'cut-skin',
      name: 'Стрижка + уход за кожей',
      price: 1490,
      priceLabel: '1 490 ₽',
      category: 'beard-combo'
    },
    {
      id: 'long-haircut',
      name: 'Удлиненная стрижка',
      price: 1190,
      priceLabel: '1 190 ₽',
      category: 'haircuts'
    },
    {
      id: 'one-guard-cut',
      name: 'Стрижка одной насадкой',
      price: 790,
      priceLabel: '790 ₽',
      category: 'haircuts'
    },
    {
      id: 'eye-care',
      name: 'Удаление отеков, мешков и темных кругов вокруг глаз',
      price: 190,
      priceLabel: '190 ₽',
      category: 'care'
    },
    {
      id: 'wax-removal',
      name: 'Удаление волос воском',
      price: 290,
      priceLabel: '290 ₽',
      category: 'care'
    },
    {
      id: 'black-mask',
      name: 'Черная маска',
      price: 490,
      priceLabel: '490 ₽',
      category: 'care'
    },
    {
      id: 'kids-haircut',
      name: 'Стрижка детская',
      price: 890,
      priceLabel: '890 ₽',
      category: 'haircuts'
    },
    {
      id: 'father-son',
      name: 'Отец + сын',
      price: 1690,
      priceLabel: '1 690 ₽',
      category: 'beard-combo'
    },
    {
      id: 'wash-styling',
      name: 'Мытье головы + укладка',
      price: 490,
      priceLabel: '490 ₽',
      category: 'care'
    }
  ];

  const selectedIds = new Set();
  let activeCategory = 'all';
  let searchQuery = '';
  let toastTimer = null;

  const servicesGrid = document.getElementById('servicesGrid');
  const categoryTabs = document.getElementById('categoryTabs');
  const serviceSearch = document.getElementById('serviceSearch');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const resetSearchBtn = document.getElementById('resetSearchBtn');
  const clearSelectionBtn = document.getElementById('clearSelectionBtn');
  const catalogCount = document.getElementById('catalogCount');
  const emptySearch = document.getElementById('emptySearch');

  const headerVisitCount = document.getElementById('headerVisitCount');
  const visitStickyBar = document.getElementById('visitStickyBar');
  const visitStats = document.getElementById('visitStats');
  const visitChips = document.getElementById('visitChips');
  const copyVisitBtn = document.getElementById('copyVisitBtn');
  const resetVisitBtn = document.getElementById('resetVisitBtn');
  const toastEl = document.getElementById('toast');

  function formatRub(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function pluralizeServices(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return 'услуга';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'услуги';
    return 'услуг';
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  function copyText(text, successMessage) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMessage || 'Скопировано');
      }).catch(function () {
        fallbackCopy(text, successMessage);
      });
      return;
    }
    fallbackCopy(text, successMessage);
  }

  function fallbackCopy(text, successMessage) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(successMessage || 'Скопировано');
    } catch (_err) {
      showToast('Не удалось скопировать');
    }
    document.body.removeChild(area);
  }

  function getSelectedServices() {
    return SERVICES.filter(function (item) {
      return selectedIds.has(item.id);
    });
  }

  function buildVisitSummaryText(items) {
    const total = items.reduce(function (sum, item) {
      return sum + item.price;
    }, 0);
    const lines = items.map(function (item) {
      return '- ' + item.name + ' (' + item.priceLabel + ')';
    });
    return 'Здравствуйте! Хочу записаться в барбершоп «Мэри Ми» (Волгоград, ул. Тракторостроителей, 27):\n' +
      lines.join('\n') +
      '\nИтого: ' + formatRub(total);
  }

  function renderTabs() {
    if (!categoryTabs) return;
    const buttons = categoryTabs.querySelectorAll('[data-category]');
    buttons.forEach(function (btn) {
      const isActive = btn.dataset.category === activeCategory;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  function renderServices() {
    if (!servicesGrid) return;
    const query = searchQuery.trim().toLowerCase();
    const filtered = SERVICES.filter(function (service) {
      const matchesCategory = activeCategory === 'all' || service.category === activeCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return service.name.toLowerCase().includes(query);
    });

    if (catalogCount) {
      catalogCount.textContent = 'Показано: ' + filtered.length + ' из ' + SERVICES.length;
    }
    if (searchClearBtn) {
      searchClearBtn.hidden = query.length === 0;
    }
    if (emptySearch) {
      emptySearch.hidden = filtered.length > 0;
    }

    servicesGrid.innerHTML = '';

    filtered.forEach(function (service) {
      const originalIndex = SERVICES.findIndex(function (s) {
        return s.id === service.id;
      });
      const isSelected = selectedIds.has(service.id);

      const card = document.createElement('article');
      card.className = 'service-card' + (isSelected ? ' is-selected' : '');

      const top = document.createElement('div');
      top.className = 'service-top';

      const info = document.createElement('div');

      const metaLine = document.createElement('div');
      metaLine.className = 'service-meta-line';

      const num = document.createElement('span');
      num.className = 'service-num tabular';
      num.textContent = String(originalIndex + 1).padStart(2, '0');

      const catBadge = document.createElement('span');
      catBadge.className = 'service-cat-badge';
      catBadge.textContent = CATEGORY_LABELS[service.category] || '';

      metaLine.appendChild(num);
      metaLine.appendChild(catBadge);

      const title = document.createElement('h3');
      title.className = 'service-title';
      title.textContent = service.name;

      info.appendChild(metaLine);
      info.appendChild(title);

      const price = document.createElement('div');
      price.className = 'service-price tabular';
      price.textContent = service.priceLabel;

      top.appendChild(info);
      top.appendChild(price);

      const bottom = document.createElement('div');
      bottom.className = 'service-bottom';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'service-toggle';
      toggleBtn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      toggleBtn.dataset.serviceId = service.id;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = isSelected ? 'Добавлено в визит' : 'Добавить в визит';

      const signSpan = document.createElement('span');
      signSpan.className = 'tabular';
      signSpan.textContent = isSelected ? 'Убрать' : '+ Выбрать';

      toggleBtn.appendChild(labelSpan);
      toggleBtn.appendChild(signSpan);
      bottom.appendChild(toggleBtn);

      card.appendChild(top);
      card.appendChild(bottom);
      servicesGrid.appendChild(card);
    });
  }

  function renderVisitBar() {
    const selected = getSelectedServices();
    const count = selected.length;
    const total = selected.reduce(function (sum, item) {
      return sum + item.price;
    }, 0);

    if (headerVisitCount) {
      headerVisitCount.textContent = String(count);
    }
    if (clearSelectionBtn) {
      clearSelectionBtn.hidden = count === 0;
    }
    if (!visitStickyBar) return;

    if (count === 0) {
      visitStickyBar.hidden = true;
      return;
    }

    visitStickyBar.hidden = false;
    if (visitStats) {
      visitStats.textContent = count + ' ' + pluralizeServices(count) + ' · ' + formatRub(total);
    }

    if (visitChips) {
      visitChips.innerHTML = '';
      selected.forEach(function (item) {
        const chip = document.createElement('span');
        chip.className = 'visit-chip';
        chip.textContent = item.name;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.setAttribute('aria-label', 'Удалить ' + item.name);
        removeBtn.textContent = '×';
        removeBtn.dataset.removeId = item.id;

        chip.appendChild(removeBtn);
        visitChips.appendChild(chip);
      });
    }
  }

  function toggleService(id) {
    if (!id) return;
    if (selectedIds.has(id)) {
      selectedIds.delete(id);
    } else {
      selectedIds.add(id);
    }
    renderServices();
    renderVisitBar();
  }

  function clearSelection() {
    selectedIds.clear();
    renderServices();
    renderVisitBar();
  }

  function resetCatalogFilters() {
    activeCategory = 'all';
    searchQuery = '';
    if (serviceSearch) {
      serviceSearch.value = '';
    }
    renderTabs();
    renderServices();
  }

  function updateLiveStatus() {
    const pill = document.getElementById('liveStatusPill');
    const textEl = document.getElementById('liveStatusText');
    const contactsTimeEl = document.getElementById('contactsLiveTime');
    const contactsDetailEl = document.getElementById('contactsStatusDetail');

    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Volgograd',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      const parts = formatter.formatToParts(now);
      const hourPart = parts.find(function (p) { return p.type === 'hour'; });
      const minutePart = parts.find(function (p) { return p.type === 'minute'; });
      const hours = parseInt(hourPart ? hourPart.value : '0', 10) % 24;
      const minutes = parseInt(minutePart ? minutePart.value : '0', 10);
      const totalMinutes = hours * 60 + minutes;
      const openMinutes = 10 * 60;
      const closeMinutes = 20 * 60;
      const isOpen = totalMinutes >= openMinutes && totalMinutes < closeMinutes;
      const localTime = String(hours).padStart(2, '0') + ':' + String(minutes).padStart(2, '0');

      if (pill) {
        pill.classList.toggle('is-open', isOpen);
        pill.classList.toggle('is-closed', !isOpen);
      }
      if (textEl) {
        textEl.textContent = isOpen
          ? 'Сейчас открыто · до 20:00 по записи (' + localTime + ')'
          : 'Сейчас закрыто · с 10:00 до 20:00 по записи (' + localTime + ')';
      }
      if (contactsTimeEl) {
        contactsTimeEl.textContent = 'Волгоград · ' + localTime + ' (Europe/Volgograd)';
      }
      if (contactsDetailEl) {
        contactsDetailEl.textContent = isOpen
          ? 'Открыто сейчас (местное время ' + localTime + ', приём до 20:00 по предварительной записи)'
          : 'Закрыто сейчас (местное время ' + localTime + ', работаем с 10:00 до 20:00 по предварительной записи)';
      }
    } catch (_err) {
      if (textEl) {
        textEl.textContent = 'Ежедневно с 10:00 до 20:00 по предварительной записи';
      }
      if (contactsDetailEl) {
        contactsDetailEl.textContent = 'Ежедневно с 10:00 до 20:00 по предварительной записи (Волгоград)';
      }
    }
  }

  document.addEventListener('click', function (event) {
    const copyBtn = event.target.closest('[data-copy]');
    if (copyBtn) {
      copyText(copyBtn.getAttribute('data-copy'), copyBtn.getAttribute('data-toast'));
      return;
    }

    const tabBtn = event.target.closest('[data-category]');
    if (tabBtn) {
      activeCategory = tabBtn.dataset.category;
      renderTabs();
      renderServices();
      return;
    }

    const serviceToggle = event.target.closest('[data-service-id]');
    if (serviceToggle) {
      toggleService(serviceToggle.dataset.serviceId);
      return;
    }

    const removeChip = event.target.closest('[data-remove-id]');
    if (removeChip) {
      toggleService(removeChip.dataset.removeId);
    }
  });

  if (serviceSearch) {
    serviceSearch.addEventListener('input', function (event) {
      searchQuery = event.target.value;
      renderServices();
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', function () {
      searchQuery = '';
      if (serviceSearch) {
        serviceSearch.value = '';
        serviceSearch.focus();
      }
      renderServices();
    });
  }

  if (resetSearchBtn) {
    resetSearchBtn.addEventListener('click', resetCatalogFilters);
  }
  if (clearSelectionBtn) {
    clearSelectionBtn.addEventListener('click', clearSelection);
  }
  if (resetVisitBtn) {
    resetVisitBtn.addEventListener('click', clearSelection);
  }
  if (copyVisitBtn) {
    copyVisitBtn.addEventListener('click', function () {
      const selected = getSelectedServices();
      if (selected.length === 0) return;
      copyText(buildVisitSummaryText(selected), 'Список визита скопирован');
    });
  }

  renderTabs();
  renderServices();
  renderVisitBar();
  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
})();
