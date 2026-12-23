(() => {
  const formatPrice = (value) => new Intl.NumberFormat('ru-RU').format(value);

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  async function copyText(text, successMessage) {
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
      showToast(successMessage || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  // Копирование контактов и адреса
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy');
      const msg = btn.getAttribute('data-toast') || 'Скопировано';
      if (text) {
        copyText(text, msg);
      }
    });
  });

  // Фильтрация и поиск по услугам
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const searchInput = document.getElementById('service-search');
  const searchClear = document.getElementById('search-clear');
  const serviceCards = Array.from(document.querySelectorAll('.service-card'));
  const servicesEmpty = document.getElementById('services-empty');
  const resetFiltersBtn = document.getElementById('reset-filters');

  let activeCategory = 'all';
  let searchQuery = '';

  function applyServiceFilters() {
    const query = searchQuery.trim().toLowerCase();
    let visibleCount = 0;

    serviceCards.forEach((card) => {
      const category = card.dataset.category || '';
      const name = (card.dataset.name || '').toLowerCase();
      const matchesCategory = activeCategory === 'all' || category === activeCategory;
      const matchesQuery = query === '' || name.includes(query);
      const isVisible = matchesCategory && matchesQuery;

      card.hidden = !isVisible;
      if (isVisible) {
        visibleCount += 1;
        card.classList.add('is-visible');
      }
    });

    if (servicesEmpty) {
      servicesEmpty.hidden = visibleCount > 0;
    }

    if (searchClear) {
      searchClear.hidden = query.length === 0;
    }
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.category || 'all';
      filterTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      applyServiceFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      applyServiceFilters();
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      applyServiceFilters();
      searchInput.focus();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      activeCategory = 'all';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      filterTabs.forEach((item) => {
        const active = item.dataset.category === 'all';
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      applyServiceFilters();
    });
  }

  // Чек-лист «Рассчитать визит»
  const visitBar = document.getElementById('visit-bar');
  const visitCountEl = document.getElementById('visit-count');
  const visitTotalEl = document.getElementById('visit-total');
  const resetSelectionBtn = document.getElementById('reset-selection');
  const visitCopyBtn = document.getElementById('visit-copy');

  function getSelectedServices() {
    return serviceCards
      .filter((card) => {
        const checkbox = card.querySelector('.service-card__checkbox');
        return checkbox && checkbox.checked;
      })
      .map((card) => ({
        name: card.dataset.name || '',
        price: Number(card.dataset.price || 0),
        priceLabel: card.dataset.priceLabel || '',
      }));
  }

  function updateVisitSummary() {
    const selected = getSelectedServices();
    const count = selected.length;
    const total = selected.reduce((sum, item) => sum + item.price, 0);

    serviceCards.forEach((card) => {
      const checkbox = card.querySelector('.service-card__checkbox');
      const cta = card.querySelector('.service-card__cta');
      const checked = Boolean(checkbox && checkbox.checked);
      card.classList.toggle('is-selected', checked);
      if (cta) {
        cta.textContent = checked ? 'Выбрано' : 'В расчёт';
      }
    });

    if (visitCountEl) visitCountEl.textContent = String(count);
    if (visitTotalEl) visitTotalEl.textContent = `от ${formatPrice(total)} ₽`;

    if (visitBar) {
      visitBar.hidden = count === 0;
    }
    if (resetSelectionBtn) {
      resetSelectionBtn.hidden = count === 0;
    }
    document.body.classList.toggle('has-visit-bar', count > 0);
  }

  serviceCards.forEach((card) => {
    const checkbox = card.querySelector('.service-card__checkbox');
    if (checkbox) {
      checkbox.addEventListener('change', updateVisitSummary);
    }
  });

  if (resetSelectionBtn) {
    resetSelectionBtn.addEventListener('click', () => {
      serviceCards.forEach((card) => {
        const checkbox = card.querySelector('.service-card__checkbox');
        if (checkbox) checkbox.checked = false;
      });
      updateVisitSummary();
    });
  }

  if (visitCopyBtn) {
    visitCopyBtn.addEventListener('click', () => {
      const selected = getSelectedServices();
      if (selected.length === 0) return;
      const total = selected.reduce((sum, item) => sum + item.price, 0);
      const lines = selected.map((item) => `- ${item.name}: ${item.priceLabel}`);
      const summary = [
        'Автосервис у Игоря (Воронеж, Улица 9 Января, 260)',
        'Выбранные услуги:',
        ...lines,
        `Предварительная сумма: от ${formatPrice(total)} ₽`,
      ].join('\n');
      copyText(summary, 'Расчёт скопирован');
    });
  }

  // IntersectionObserver для плавного появления блоков
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  updateVisitSummary();
})();
