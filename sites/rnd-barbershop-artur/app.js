(() => {
  const WA_BASE = 'https://wa.me/79381118707';
  const SERVICES = [
    { id: 1, name: 'Мужская стрижка', priceText: '700 ₽', minPrice: 700, isRange: false, cat: 'hair', catLabel: 'Стрижки' },
    { id: 2, name: 'Мужская стрижка ТОП-барбер', priceText: '1 100 ₽', minPrice: 1100, isRange: false, cat: 'hair', catLabel: 'Стрижки' },
    { id: 3, name: 'Стрижка KIDS (до 5 лет)', priceText: '1 600 ₽', minPrice: 1600, isRange: false, cat: 'hair', catLabel: 'Стрижки' },
    { id: 4, name: 'Мужская стрижка + уход для волос и кожи от Arabian Spa', priceText: '1 700 ₽', minPrice: 1700, isRange: false, cat: 'combo', catLabel: 'Борода и комбо' },
    { id: 5, name: 'Стрижка Mercedes-Benz KIDS (до 5 лет)', priceText: '1 900 ₽', minPrice: 1900, isRange: false, cat: 'hair', catLabel: 'Стрижки' },
    { id: 6, name: 'Удлиненная мужская стрижка', priceText: '1 600 ₽', minPrice: 1600, isRange: false, cat: 'hair', catLabel: 'Стрижки' },
    { id: 7, name: 'Оформление бороды', priceText: '500 ₽', minPrice: 500, isRange: false, cat: 'combo', catLabel: 'Борода и комбо' },
    { id: 8, name: 'Оформление бороды ТОП-барбер', priceText: '800 ₽', minPrice: 800, isRange: false, cat: 'combo', catLabel: 'Борода и комбо' },
    { id: 9, name: 'Оформление бороды + уход от Arabian Spa', priceText: '1 400 ₽', minPrice: 1400, isRange: false, cat: 'combo', catLabel: 'Борода и комбо' },
    { id: 10, name: 'Камуфляж бороды', priceText: '1 100 ₽', minPrice: 1100, isRange: false, cat: 'combo', catLabel: 'Борода и комбо' },
    { id: 11, name: 'Камуфляж головы', priceText: '1 400 ₽', minPrice: 1400, isRange: false, cat: 'care', catLabel: 'Уход и доп. услуги' },
    { id: 12, name: 'Очищение лица при помощи черной маски', priceText: '1 200 ₽', minPrice: 1200, isRange: false, cat: 'care', catLabel: 'Уход и доп. услуги' },
    { id: 13, name: 'Уход против выпадения волос', priceText: '2 000 ₽', minPrice: 2000, isRange: false, cat: 'care', catLabel: 'Уход и доп. услуги' },
    { id: 14, name: 'Уход для волос и кожи от Arabian Spa', priceText: '900 ₽', minPrice: 900, isRange: false, cat: 'care', catLabel: 'Уход и доп. услуги' },
    { id: 15, name: 'Укладка волос (без стрижки)', priceText: '300 ₽', minPrice: 300, isRange: false, cat: 'care', catLabel: 'Уход и доп. услуги' },
    { id: 16, name: 'Hair-tatoo', priceText: '200–2 000 ₽', minPrice: 200, isRange: true, cat: 'care', catLabel: 'Уход и доп. услуги' },
    { id: 17, name: 'Удаление волос воском 1 зона', priceText: '300 ₽', minPrice: 300, isRange: false, cat: 'care', catLabel: 'Уход и доп. услуги' },
    { id: 18, name: 'Химическая завивка', priceText: '2 800–14 000 ₽', minPrice: 2800, isRange: true, cat: 'care', catLabel: 'Уход и доп. услуги' },
    { id: 19, name: 'Мужская стрижка + оформление бороды', priceText: '900 ₽', minPrice: 900, isRange: false, cat: 'combo', catLabel: 'Борода и комбо' },
    { id: 20, name: 'Мужская стрижка + оформление бороды (ТОП)', priceText: '1 600 ₽', minPrice: 1600, isRange: false, cat: 'combo', catLabel: 'Борода и комбо' },
    { id: 21, name: 'Мужская стрижка + оформление бороды + уход от Arabian Spa ТОП-барбер', priceText: '2 300 ₽', minPrice: 2300, isRange: false, cat: 'combo', catLabel: 'Борода и комбо' }
  ];

  const selected = new Set();
  let activeCat = 'all';
  let query = '';
  let toastTimer;

  const listEl = document.getElementById('servicesList');
  const emptyEl = document.getElementById('servicesEmpty');
  const searchEl = document.getElementById('serviceSearch');
  const visitBar = document.getElementById('visitBar');
  const visitCount = document.getElementById('visitCount');
  const visitTotal = document.getElementById('visitTotal');
  const waVisitBtn = document.getElementById('waVisitBtn');
  const toastEl = document.getElementById('toast');

  function formatRub(val) {
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function pluralUsl(n) {
    if (n % 10 === 1 && n % 100 !== 11) return 'услуга';
    if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return 'услуги';
    return 'услуг';
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
  }

  function updateOpenStatus() {
    const pill = document.getElementById('openStatus');
    const text = document.getElementById('openStatusText');
    if (!pill || !text) return;
    try {
      const hm = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      const [h, m] = hm.split(':').map(Number);
      const mins = h * 60 + m;
      const isOpen = mins >= 9 * 60 && mins < 21 * 60;
      pill.classList.toggle('is-closed', !isOpen);
      text.textContent = isOpen ? 'Открыто до 21:00' : 'Закрыто · с 09:00 до 21:00';
    } catch {
      text.textContent = 'Ежедневно с 09:00 до 21:00';
    }
  }

  function renderServices() {
    const term = query.trim().toLowerCase();
    const filtered = SERVICES.filter((s) => {
      const okCat = activeCat === 'all' || s.cat === activeCat;
      const okTerm = !term || s.name.toLowerCase().includes(term);
      return okCat && okTerm;
    });

    listEl.innerHTML = filtered.map((s) => {
      const isSel = selected.has(s.id);
      return `
        <button class="service-item ${isSel ? 'is-selected' : ''}" type="button" data-toggle="${s.id}" aria-pressed="${isSel}">
          <span class="service-left">
            <span class="check-box" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </span>
            <span>
              <span class="service-cat">${s.catLabel}</span>
              <span class="service-name">${s.name}</span>
            </span>
          </span>
          <span class="service-price tabular">${s.priceText}</span>
        </button>
      `;
    }).join('');

    emptyEl.classList.toggle('hidden', filtered.length > 0);
  }

  function updateVisitBar() {
    const items = SERVICES.filter((s) => selected.has(s.id));
    const count = items.length;
    const sum = items.reduce((acc, s) => acc + s.minPrice, 0);
    const hasRange = items.some((s) => s.isRange);

    visitBar.classList.toggle('is-active', count > 0);
    visitCount.textContent = `${count} ${pluralUsl(count)}`;
    visitTotal.textContent = hasRange ? `от ${formatRub(sum)}` : formatRub(sum);

    const lines = ['Здравствуйте! Хочу записаться в Барбершоп Artur:'];
    items.forEach((s) => lines.push(`- ${s.name} (${s.priceText})`));
    lines.push(`Ориентир: ${hasRange ? 'от ' : ''}${formatRub(sum)}`);
    waVisitBtn.href = `${WA_BASE}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  document.addEventListener('click', (e) => {
    const itemBtn = e.target.closest('[data-toggle]');
    if (itemBtn) {
      const id = Number(itemBtn.dataset.toggle);
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
      renderServices();
      updateVisitBar();
      return;
    }

    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      navigator.clipboard?.writeText(copyBtn.dataset.copy).then(
        () => showToast('Скопировано'),
        () => showToast('Не удалось скопировать')
      );
    }
  });

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCat = tab.dataset.cat;
      document.querySelectorAll('.tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderServices();
    });
  });

  searchEl.addEventListener('input', (e) => {
    query = e.target.value;
    renderServices();
  });

  document.getElementById('clearVisitBtn').addEventListener('click', () => {
    selected.clear();
    renderServices();
    updateVisitBar();
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  updateOpenStatus();
  renderServices();
  updateVisitBar();
})();
