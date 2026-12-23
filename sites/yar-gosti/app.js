(function () {
  'use strict';

  const SERVICES = [
    { id: 'mens-haircut', name: 'Мужская стрижка', price: 900, priceLabel: '900 ₽' },
    { id: 'beard-design', name: 'Оформление бороды', price: 500, priceLabel: '500 ₽' },
    { id: 'kids-haircut', name: 'Детская стрижка', price: 700, priceLabel: '700 ₽' },
    { id: 'machine-haircut', name: 'Стрижка машинкой', price: 500, priceLabel: '500 ₽' },
    { id: 'grey-head-camouflage', name: 'Камуфляж/тонирование седых волос головы', price: 600, priceLabel: '600 ₽' },
    { id: 'beard-camouflage', name: 'Камуфляж/тонирование бороды', price: 400, priceLabel: '400 ₽' },
    { id: 'black-mask', name: 'Чёрная маска', price: 400, priceLabel: '400 ₽' },
    { id: 'hot-wax-one', name: 'Горячий воск (1 зона)', price: 200, priceLabel: '200 ₽' },
    { id: 'father-son', name: 'Отец + сын', price: 1500, priceLabel: '1 500 ₽' },
    { id: 'head-beard-camouflage', name: 'Камуфляж/тонирование головы и бороды', price: 800, priceLabel: '800 ₽' },
    { id: 'hot-wax-complex', name: 'Горячий воск (Комплекс)', price: 600, priceLabel: '600 ₽' }
  ];

  const selectedIds = new Set();
  let searchQuery = '';
  let toastTimer = null;

  const servicesGrid = document.getElementById('servicesGrid');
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
    return 'Здравствуйте! Хочу записаться в барбершоп GOSTI (Ярославль, Депутатская улица, 6/1а, 2 этаж):\n' +
      lines.join('\n') +
      '\nИтого: ' + formatRub(total);
  }

  function renderServices() {
    if (!servicesGrid) return;
    const query = searchQuery.trim().toLowerCase();
    const filtered = SERVICES.filter(function (service) {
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
      const num = document.createElement('span');
      num.className = 'service-num tabular';
      num.textContent = String(originalIndex + 1).padStart(2, '0');

      const title = document.createElement('h3');
      title.className = 'service-title';
      title.textContent = service.name;

      info.appendChild(num);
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
      labelSpan.textContent = isSelected ? 'Выбрано в визит' : 'Добавить в визит';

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
        chip.textContent = item.name + ' ';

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

  function updateLiveStatus() {
    const pill = document.getElementById('liveStatusPill');
    const textEl = document.getElementById('liveStatusText');
    const contactsTimeEl = document.getElementById('contactsLiveTime');
    const contactsDetailEl = document.getElementById('contactsStatusDetail');

    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      const parts = formatter.formatToParts(now);
      const hourPart = parts.find(function (p) { return p.type === 'hour'; });
      const minutePart = parts.find(function (p) { return p.type === 'minute'; });
      const hours = parseInt(hourPart ? hourPart.value : '0', 10);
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
          ? 'Сейчас открыто · до 20:00 (' + localTime + ')'
          : 'Сейчас закрыто · с 10:00 до 20:00 (' + localTime + ')';
      }
      if (contactsTimeEl) {
        contactsTimeEl.textContent = 'Ярославль · ' + localTime + ' (Europe/Moscow)';
      }
      if (contactsDetailEl) {
        contactsDetailEl.textContent = isOpen
          ? 'Открыто сейчас (местное время ' + localTime + ', работаем до 20:00)'
          : 'Закрыто сейчас (местное время ' + localTime + ', откроемся в 10:00)';
      }
    } catch (_err) {
      if (textEl) {
        textEl.textContent = 'Ежедневно с 10:00 до 20:00';
      }
      if (contactsDetailEl) {
        contactsDetailEl.textContent = 'Ежедневно с 10:00 до 20:00 (Ярославль)';
      }
    }
  }

  document.addEventListener('click', function (event) {
    const copyBtn = event.target.closest('[data-copy]');
    if (copyBtn) {
      copyText(copyBtn.getAttribute('data-copy'), copyBtn.getAttribute('data-toast'));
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

  function resetSearch() {
    searchQuery = '';
    if (serviceSearch) {
      serviceSearch.value = '';
      serviceSearch.focus();
    }
    renderServices();
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', resetSearch);
  }
  if (resetSearchBtn) {
    resetSearchBtn.addEventListener('click', resetSearch);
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

  renderServices();
  renderVisitBar();
  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
})();
