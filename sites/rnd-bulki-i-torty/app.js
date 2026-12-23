(() => {
  const WA_BASE = 'https://wa.me/79185835465';
  const MENU = [
    { id: 1, name: 'Шпинатные блинчики с лососем', price: 350, priceText: '350 ₽', cat: 'kitchen', catLabel: 'Завтраки и обеды' },
    { id: 2, name: 'Круассан с ветчиной и сыром', price: 300, priceText: '300 ₽', cat: 'kitchen', catLabel: 'Завтраки и обеды' },
    { id: 3, name: 'Кубоссан Сникерс', price: 370, priceText: '370 ₽', cat: 'bakery', catLabel: 'Выпечка и десерты' },
    { id: 4, name: 'Кубоссан малиновый пломбир', price: 370, priceText: '370 ₽', cat: 'bakery', catLabel: 'Выпечка и десерты' },
    { id: 5, name: 'Ягодная корзинка', price: 350, priceText: '350 ₽', cat: 'bakery', catLabel: 'Выпечка и десерты' },
    { id: 6, name: 'Эклер в ассортименте', price: 200, priceText: '200 ₽', cat: 'bakery', catLabel: 'Выпечка и десерты' },
    { id: 7, name: 'Французский багет', price: 150, priceText: '150 ₽', cat: 'bakery', catLabel: 'Выпечка и десерты' },
    { id: 8, name: 'Пирожки с мясом', price: 95, priceText: '95 ₽', cat: 'bakery', catLabel: 'Выпечка и десерты' },
    { id: 9, name: 'Сосиска в тесте', price: 95, priceText: '95 ₽', cat: 'bakery', catLabel: 'Выпечка и десерты' },
    { id: 10, name: 'Борщ с помпушками и салом', price: 380, priceText: '380 ₽', cat: 'kitchen', catLabel: 'Завтраки и обеды' },
    { id: 11, name: 'Котлета по-киевски', price: 360, priceText: '360 ₽', cat: 'kitchen', catLabel: 'Завтраки и обеды' },
    { id: 12, name: 'Сырники с ягодами', price: 240, priceText: '240 ₽', cat: 'kitchen', catLabel: 'Завтраки и обеды' },
    { id: 13, name: 'Сэндвич с лососем и авокадо', price: 450, priceText: '450 ₽', cat: 'kitchen', catLabel: 'Завтраки и обеды' },
    { id: 14, name: 'Торт Прага', price: 351, priceText: '351 ₽', cat: 'bakery', catLabel: 'Выпечка и десерты' }
  ];

  const cart = new Map();
  let activeCat = 'all';
  let query = '';
  let toastTimer;

  const menuGrid = document.getElementById('menuGrid');
  const menuEmpty = document.getElementById('menuEmpty');
  const menuSearch = document.getElementById('menuSearch');
  const cartCount = document.getElementById('cartCount');
  const cartDrawer = document.getElementById('cartDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const drawerSubtitle = document.getElementById('drawerSubtitle');
  const whatsappOrderBtn = document.getElementById('whatsappOrderBtn');
  const toastEl = document.getElementById('toast');

  function formatRub(val) {
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  function updateOpenStatus() {
    const pill = document.getElementById('openStatus');
    const text = document.getElementById('openStatusText');
    if (!pill || !text) return;
    try {
      const hourStr = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      const [h, m] = hourStr.split(':').map(Number);
      const mins = h * 60 + m;
      const isOpen = mins >= 8 * 60 && mins < 21 * 60;
      pill.classList.toggle('is-closed', !isOpen);
      text.textContent = isOpen ? 'Открыто до 21:00' : 'Закрыто · с 08:00 до 21:00';
    } catch {
      text.textContent = 'Ежедневно с 08:00 до 21:00';
    }
  }

  function renderMenu() {
    const term = query.trim().toLowerCase();
    const filtered = MENU.filter((item) => {
      const okCat = activeCat === 'all' || item.cat === activeCat;
      const okTerm = !term || item.name.toLowerCase().includes(term);
      return okCat && okTerm;
    });

    menuGrid.innerHTML = filtered.map((item) => {
      const qty = cart.get(item.id) || 0;
      return `
        <article class="menu-card ${qty > 0 ? 'in-cart' : ''}">
          <div>
            <span class="menu-card-cat">${item.catLabel}</span>
            <h3>${item.name}</h3>
            <span class="menu-card-price tabular">${item.priceText}</span>
          </div>
          <div class="qty-control">
            ${qty > 0 ? `<button class="qty-btn" type="button" data-dec="${item.id}" aria-label="Убрать ${item.name}">−</button><span class="qty-val tabular">${qty}</span>` : ''}
            <button class="qty-btn is-add" type="button" data-inc="${item.id}" aria-label="Добавить ${item.name}">+</button>
          </div>
        </article>
      `;
    }).join('');

    menuEmpty.classList.toggle('hidden', filtered.length > 0);
  }

  function buildOrderText() {
    if (cart.size === 0) return 'Здравствуйте! Хочу уточнить наличие позиций в пекарне «Булки и торты».';
    const lines = ['Здравствуйте! Хочу оформить заказ в «Булки и торты»:'];
    let sum = 0;
    for (const [id, qty] of cart.entries()) {
      const item = MENU.find((m) => m.id === id);
      if (!item) continue;
      const lineSum = item.price * qty;
      sum += lineSum;
      lines.push(`- ${item.name} × ${qty} = ${formatRub(lineSum)}`);
    }
    lines.push(`Итого: ${formatRub(sum)}`);
    return lines.join('\n');
  }

  function renderCart() {
    let totalCount = 0;
    let totalSum = 0;
    const rows = [];
    for (const [id, qty] of cart.entries()) {
      const item = MENU.find((m) => m.id === id);
      if (!item) continue;
      totalCount += qty;
      totalSum += item.price * qty;
      rows.push(`
        <div class="drawer-item">
          <div>
            <strong>${item.name}</strong>
            <span class="tabular">${item.priceText} × ${qty} = ${formatRub(item.price * qty)}</span>
          </div>
          <div class="qty-control">
            <button class="qty-btn" type="button" data-dec="${item.id}" aria-label="Убрать">−</button>
            <span class="qty-val tabular">${qty}</span>
            <button class="qty-btn is-add" type="button" data-inc="${item.id}" aria-label="Добавить">+</button>
          </div>
        </div>
      `);
    }

    cartCount.textContent = totalCount;
    cartTotalEl.textContent = formatRub(totalSum);
    drawerSubtitle.textContent = totalCount > 0 ? `Позиций: ${totalCount}` : 'Выберите позиции из меню';
    cartItemsEl.innerHTML = rows.length ? rows.join('') : '<p class="drawer-empty">Ваш лист заказа пока пуст.</p>';
    whatsappOrderBtn.href = `${WA_BASE}?text=${encodeURIComponent(buildOrderText())}`;
  }

  function changeQty(id, delta) {
    const cur = cart.get(id) || 0;
    const next = cur + delta;
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
    renderMenu();
    renderCart();
  }

  function setDrawerOpen(open) {
    cartDrawer.classList.toggle('is-open', open);
    cartDrawer.setAttribute('aria-hidden', String(!open));
    drawerBackdrop.classList.toggle('hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  document.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]');
    if (inc) {
      changeQty(Number(inc.dataset.inc), 1);
      return;
    }
    const dec = e.target.closest('[data-dec]');
    if (dec) {
      changeQty(Number(dec.dataset.dec), -1);
      return;
    }
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const val = copyBtn.dataset.copy;
      navigator.clipboard?.writeText(val).then(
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
      renderMenu();
    });
  });

  menuSearch.addEventListener('input', (e) => {
    query = e.target.value;
    renderMenu();
  });

  document.getElementById('openCartBtn').addEventListener('click', () => setDrawerOpen(true));
  document.getElementById('closeCartBtn').addEventListener('click', () => setDrawerOpen(false));
  drawerBackdrop.addEventListener('click', () => setDrawerOpen(false));

  document.getElementById('copyOrderBtn').addEventListener('click', () => {
    navigator.clipboard?.writeText(buildOrderText()).then(
      () => showToast('Список заказа скопирован'),
      () => showToast('Не удалось скопировать')
    );
  });

  document.getElementById('clearCartBtn').addEventListener('click', () => {
    cart.clear();
    renderMenu();
    renderCart();
    showToast('Лист заказа очищен');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawerOpen(false);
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
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  updateOpenStatus();
  renderMenu();
  renderCart();
})();
