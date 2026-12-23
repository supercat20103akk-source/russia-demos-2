(function () {
  'use strict';

  const SERVICES = [
    {
      id: 'pug',
      name: 'Мопс | Комплекс со стрижкой',
      priceText: '2 700 ₽',
      price: 2700
    },
    {
      id: 'crested-powderpuff',
      name: 'Китайская Хохлатая Собака (пуховая) | Комплекс со стрижкой',
      priceText: '3 250 ₽',
      price: 3250
    },
    {
      id: 'crested-hairless',
      name: 'Китайская Хохлатая Собака (голая) | Комплекс со стрижкой',
      priceText: '2 650 ₽',
      price: 2650
    },
    {
      id: 'westie',
      name: 'Вест-хайленд-уайт-терьер | Комплекс со стрижкой',
      priceText: '3 000 ₽',
      price: 3000
    },
    {
      id: 'griffon',
      name: 'Брюссельский / Бельгийский грифон | Комплекс со стрижкой',
      priceText: '2 900 ₽',
      price: 2900
    },
    {
      id: 'toy-poodle',
      name: 'Той-пудель | 20-28 см в холке | Комплекс со стрижкой',
      priceText: '2 900 ₽',
      price: 2900
    },
    {
      id: 'mini-poodle',
      name: 'Пудель миниатюрный | 29-35 см в холке | Комплекс со стрижкой',
      priceText: '3 250 ₽',
      price: 3250
    },
    {
      id: 'yorkie-biewer',
      name: 'Йоркширский терьер / Бивер-йорк | Комплекс со стрижкой',
      priceText: '2 900 ₽',
      price: 2900
    },
    {
      id: 'spitz',
      name: 'Шпиц | 18-22 см в холке | Комплекс со стрижкой',
      priceText: '2 700 ₽',
      price: 2700
    }
  ];

  const state = {
    query: '',
    selectedIds: new Set()
  };

  const els = {
    liveStatus: document.getElementById('live-status'),
    liveStatusText: document.getElementById('live-status-text'),
    contactsLiveStatus: document.getElementById('contacts-live-status'),
    grid: document.getElementById('services-grid'),
    empty: document.getElementById('services-empty'),
    catalogCount: document.getElementById('catalog-count'),
    searchInput: document.getElementById('service-search'),
    searchClear: document.getElementById('search-clear'),
    resetSearchBtn: document.getElementById('reset-search-btn'),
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

  function pluralizeComplex(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} комплекс`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} комплекса`;
    return `${count} комплексов`;
  }

  function splitServiceName(rawName) {
    const parts = rawName.split('|').map((part) => part.trim()).filter(Boolean);
    const breed = parts[0] || rawName;
    const kind = parts.length > 1 ? parts[parts.length - 1] : '';
    const detail = parts.length > 2 ? parts.slice(1, -1).join(' · ') : '';
    return { breed, detail, kind };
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

  function updateLiveStatus() {
    if (!els.liveStatus || !els.liveStatusText) return;
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Yekaterinburg',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      const parts = formatter.formatToParts(new Date());
      const rawHour = parts.find((p) => p.type === 'hour')?.value || '00';
      const minuteStr = parts.find((p) => p.type === 'minute')?.value || '00';
      const hour = Number(rawHour) === 24 ? 0 : Number(rawHour);
      const minute = Number(minuteStr);
      const hourStr = String(hour).padStart(2, '0');
      const timeLabel = `${hourStr}:${minuteStr}`;
      const totalMinutes = hour * 60 + minute;

      const openMinutes = 9 * 60;
      const closeMinutes = 20 * 60;
      const isOpen = totalMinutes >= openMinutes && totalMinutes < closeMinutes;

      els.liveStatus.classList.toggle('is-open', isOpen);
      els.liveStatus.classList.toggle('is-closed', !isOpen);

      if (isOpen) {
        const text = `Открыто до 20:00 · Тюмень ${timeLabel}`;
        els.liveStatusText.textContent = text;
        if (els.contactsLiveStatus) {
          els.contactsLiveStatus.textContent = `Сейчас открыто · Тюмень ${timeLabel} (UTC+5)`;
        }
      } else {
        const nextLabel = totalMinutes < openMinutes ? 'сегодня в 09:00' : 'завтра в 09:00';
        els.liveStatusText.textContent = `Сейчас закрыто · откроется ${nextLabel} · Тюмень ${timeLabel}`;
        if (els.contactsLiveStatus) {
          els.contactsLiveStatus.textContent = `Сейчас закрыто · откроется ${nextLabel} · Тюмень ${timeLabel} (UTC+5)`;
        }
      }
    } catch (_) {
      els.liveStatusText.textContent = 'Ежедневно с 09:00 до 20:00 · Тюмень';
    }
  }

  function getFilteredServices() {
    const q = state.query.trim().toLowerCase();
    if (!q) return SERVICES;
    return SERVICES.filter((item) => item.name.toLowerCase().includes(q));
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

    if (els.catalogCount) {
      els.catalogCount.textContent = `Показано ${list.length} из ${SERVICES.length}`;
    }

    if (list.length === 0) {
      els.empty.hidden = false;
      return;
    }

    els.empty.hidden = true;
    const fragment = document.createDocumentFragment();

    list.forEach((service) => {
      const isSelected = state.selectedIds.has(service.id);
      const parsed = splitServiceName(service.name);

      const card = document.createElement('article');
      card.className = 'service-card' + (isSelected ? ' is-selected' : '');
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', String(isSelected));
      card.setAttribute('aria-label', `${service.name} — ${service.priceText}`);

      const top = document.createElement('div');
      top.className = 'service-card__top';

      const head = document.createElement('div');
      head.className = 'service-card__head';

      const title = document.createElement('h3');
      title.className = 'service-card__title';
      title.textContent = parsed.breed;
      head.appendChild(title);

      if (parsed.detail) {
        const meta = document.createElement('span');
        meta.className = 'service-card__meta';
        meta.textContent = parsed.detail;
        head.appendChild(meta);
      }

      const price = document.createElement('span');
      price.className = 'service-card__price mono';
      price.textContent = service.priceText;

      top.append(head, price);

      const bottom = document.createElement('div');
      bottom.className = 'service-card__bottom';

      const kind = document.createElement('span');
      kind.className = 'service-card__kind';
      kind.textContent = parsed.kind || 'Комплекс со стрижкой';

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

    const total = selected.reduce((sum, item) => sum + item.price, 0);

    els.visitBar.hidden = false;
    document.body.classList.add('has-visit-bar');
    els.visitCount.textContent = pluralizeComplex(selected.length);
    els.visitTotal.textContent = formatRub(total);
    els.visitSelectedNames.textContent = selected
      .map((item) => splitServiceName(item.name).breed)
      .join(' · ');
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

    els.resetSearchBtn.addEventListener('click', () => {
      state.query = '';
      els.searchInput.value = '';
      els.searchClear.hidden = true;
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
      const total = selected.reduce((sum, item) => sum + item.price, 0);
      const summary = [
        'Аристогрум — выбранные комплексы:',
        ...selected.map((s) => `- ${s.name} (${s.priceText})`),
        `Итого: ${formatRub(total)}`
      ].join('\n');
      copyText(summary, 'Список комплексов скопирован');
    });

    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-copy') || '';
        const label = btn.getAttribute('data-copy-label') || 'Скопировано';
        copyText(text, label);
      });
    });
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 30000);
  bindEvents();
  renderServices();
  renderVisitBar();
})();
