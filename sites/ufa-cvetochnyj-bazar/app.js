(() => {
  'use strict';

  const BOUQUETS = [
    { id: 1, name: 'Пинк флоид', price: 4500, priceLabel: '4 500 ₽' },
    { id: 2, name: 'Букет с ромашками', price: 2000, priceLabel: '2 000 ₽' },
    { id: 3, name: 'Букет красных роз', price: 6500, priceLabel: '6 500 ₽' },
    { id: 4, name: 'Мондиал', price: 2500, priceLabel: '2 500 ₽' },
    { id: 5, name: 'Букет', price: 2200, priceLabel: '2 200 ₽' },
    { id: 6, name: 'Воздушный букет', price: 4000, priceLabel: '4 000 ₽' },
    { id: 7, name: 'Нежный букет с орхидеями', price: 2600, priceLabel: '2 600 ₽' },
    { id: 8, name: 'Розовый букет', price: 2500, priceLabel: '2 500 ₽' },
    { id: 9, name: 'Весенняя композиция', price: 2700, priceLabel: '2 700 ₽' },
    { id: 10, name: 'Летний букет', price: 1500, priceLabel: '1 500 ₽' },
    { id: 11, name: 'Композиция из роз', price: 2500, priceLabel: '2 500 ₽' },
    { id: 12, name: 'Розы в корзинке', price: 4000, priceLabel: '4 000 ₽' }
  ];

  const WHATSAPP_BASE = 'https://wa.me/79177741913';

  const state = {
    search: '',
    sort: 'default',
    cart: new Map()
  };

  // DOM references
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogEmpty = document.getElementById('catalogEmpty');
  const catalogCountText = document.getElementById('catalogCountText');
  const catalogSearch = document.getElementById('catalogSearch');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const catalogSort = document.getElementById('catalogSort');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');

  const headerCartBtn = document.getElementById('headerCartBtn');
  const headerCartCount = document.getElementById('headerCartCount');
  const toolbarCartBtn = document.getElementById('toolbarCartBtn');
  const toolbarCartSum = document.getElementById('toolbarCartSum');

  const stickyCartBar = document.getElementById('stickyCartBar');
  const stickyCartCount = document.getElementById('stickyCartCount');
  const stickyCartTotal = document.getElementById('stickyCartTotal');
  const stickyCartOpenBtn = document.getElementById('stickyCartOpenBtn');

  const orderDrawer = document.getElementById('orderDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const drawerBody = document.getElementById('drawerBody');
  const drawerItemCount = document.getElementById('drawerItemCount');
  const drawerTotalPrice = document.getElementById('drawerTotalPrice');
  const drawerWaBtn = document.getElementById('drawerWaBtn');
  const drawerCopyBtn = document.getElementById('drawerCopyBtn');
  const drawerClearBtn = document.getElementById('drawerClearBtn');

  const burgerBtn = document.getElementById('burgerBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavClose = document.getElementById('mobileNavClose');

  const ufaClock = document.getElementById('ufaClock');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  function formatRub(amount) {
    return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
  }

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
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(successMessage || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  function getBouquetById(id) {
    return BOUQUETS.find((item) => item.id === id);
  }

  function getCartStats() {
    let totalCount = 0;
    let totalPrice = 0;
    const entries = [];

    for (const [id, qty] of state.cart.entries()) {
      if (qty <= 0) continue;
      const item = getBouquetById(id);
      if (!item) continue;
      const lineTotal = item.price * qty;
      totalCount += qty;
      totalPrice += lineTotal;
      entries.push({ item, qty, lineTotal });
    }

    return { totalCount, totalPrice, entries };
  }

  function buildOrderMessage(entries, totalPrice) {
    const lines = [
      'Здравствуйте! Хочу оформить заказ в «Цветочном базаре» (Уфа):',
      ''
    ];
    entries.forEach(({ item, qty, lineTotal }, idx) => {
      lines.push(`${idx + 1}. ${item.name} — ${qty} шт. (${formatRub(lineTotal)})`);
    });
    lines.push('');
    lines.push(`Итого: ${formatRub(totalPrice)}`);
    return lines.join('\n');
  }

  function updateQuantity(id, delta) {
    const current = state.cart.get(id) || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) {
      state.cart.delete(id);
    } else {
      state.cart.set(id, next);
    }
    renderCatalog();
    renderCart();
  }

  function setQuantity(id, qty) {
    if (qty <= 0) {
      state.cart.delete(id);
    } else {
      state.cart.set(id, qty);
    }
    renderCatalog();
    renderCart();
  }

  function createMotifSvg(index) {
    const variant = index % 3;
    if (variant === 0) {
      return `
        <svg class="bouquet-card__motif" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 23V10" stroke="#2D5F4B" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M14 11C11 10 9.5 7.5 10 4.5C12.5 5 14 7.5 14 11Z" stroke="#D15B66" stroke-width="1.4" stroke-linejoin="round"/>
          <path d="M14 11C17 10 18.5 7.5 18 4.5C15.5 5 14 7.5 14 11Z" stroke="#D15B66" stroke-width="1.4" stroke-linejoin="round"/>
          <path d="M14 18C10.5 17.8 8.5 16 8 13C11 13.2 13 15 14 18Z" stroke="#2D5F4B" stroke-width="1.4" stroke-linejoin="round"/>
        </svg>
      `;
    }
    if (variant === 1) {
      return `
        <svg class="bouquet-card__motif" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="14" cy="11" r="2.5" stroke="#D15B66" stroke-width="1.4"/>
          <path d="M14 4.5V8.5M14 13.5V23M8.5 11H11.5M16.5 11H19.5M10 7L12 9M18 7L16 9" stroke="#2D5F4B" stroke-width="1.4" stroke-linecap="round"/>
        </svg>
      `;
    }
    return `
      <svg class="bouquet-card__motif" width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path d="M14 23V12" stroke="#2D5F4B" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M14 13C10 12.5 7.5 9.5 8 6C11.5 6.2 13.8 9 14 13Z" stroke="#2D5F4B" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M14 13C18 12.5 20.5 9.5 20 6C16.5 6.2 14.2 9 14 13Z" stroke="#D15B66" stroke-width="1.4" stroke-linejoin="round"/>
      </svg>
    `;
  }

  function getFilteredBouquets() {
    const query = state.search.trim().toLowerCase();
    let list = BOUQUETS.filter((item) => item.name.toLowerCase().includes(query));

    if (state.sort === 'asc') {
      list = [...list].sort((a, b) => a.price - b.price || a.id - b.id);
    } else if (state.sort === 'desc') {
      list = [...list].sort((a, b) => b.price - a.price || a.id - b.id);
    }

    return list;
  }

  function renderCatalog() {
    const items = getFilteredBouquets();
    catalogCountText.textContent = `Показано ${items.length} из ${BOUQUETS.length} позиций`;

    if (items.length === 0) {
      catalogGrid.innerHTML = '';
      catalogEmpty.hidden = false;
      return;
    }

    catalogEmpty.hidden = true;

    catalogGrid.innerHTML = items.map((item) => {
      const qty = state.cart.get(item.id) || 0;
      const numLabel = String(item.id).padStart(2, '0');
      return `
        <article class="bouquet-card ${qty > 0 ? 'is-selected' : ''}">
          <div>
            <div class="bouquet-card__top">
              <span class="bouquet-card__index tabular">${numLabel}</span>
              ${createMotifSvg(item.id)}
            </div>
            <h3 class="bouquet-card__name">${item.name}</h3>
          </div>
          <div class="bouquet-card__bottom">
            <span class="bouquet-card__price tabular">${item.priceLabel}</span>
            <div class="qty-control" aria-label="Количество для «${item.name}»">
              <button
                type="button"
                class="qty-btn qty-btn--minus"
                data-action="dec"
                data-id="${item.id}"
                aria-label="Уменьшить количество «${item.name}»"
                ${qty === 0 ? 'disabled' : ''}
              >−</button>
              <span class="qty-value tabular">${qty}</span>
              <button
                type="button"
                class="qty-btn qty-btn--plus"
                data-action="inc"
                data-id="${item.id}"
                aria-label="Добавить «${item.name}» в корзину"
              >+</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderCart() {
    const { totalCount, totalPrice, entries } = getCartStats();

    headerCartCount.textContent = String(totalCount);
    headerCartCount.classList.toggle('is-active', totalCount > 0);
    toolbarCartSum.textContent = formatRub(totalPrice);

    stickyCartBar.hidden = totalCount === 0;
    stickyCartCount.textContent = `${totalCount} шт.`;
    stickyCartTotal.textContent = formatRub(totalPrice);

    drawerItemCount.textContent = String(totalCount);
    drawerTotalPrice.textContent = formatRub(totalPrice);

    if (entries.length === 0) {
      drawerBody.innerHTML = `
        <div class="drawer-empty">
          <p class="drawer-empty__title">Корзина пока пуста</p>
          <p class="drawer-empty__desc">Выберите букеты или композиции в каталоге кнопкой «+», чтобы рассчитать сумму и отправить заказ в WhatsApp.</p>
          <button type="button" class="btn btn-primary btn-sm" id="drawerBrowseBtn">Перейти в каталог</button>
        </div>
      `;
      drawerWaBtn.href = WHATSAPP_BASE;
      drawerWaBtn.classList.add('is-disabled');
      drawerWaBtn.setAttribute('aria-disabled', 'true');
      drawerCopyBtn.disabled = true;
      drawerClearBtn.disabled = true;
      return;
    }

    drawerBody.innerHTML = entries.map(({ item, qty, lineTotal }) => `
      <div class="drawer-item">
        <div class="drawer-item__top">
          <h3 class="drawer-item__name">${item.name}</h3>
          <button type="button" class="drawer-item__remove" data-remove-id="${item.id}">Удалить</button>
        </div>
        <div class="drawer-item__bottom">
          <span class="drawer-item__unit tabular">${item.priceLabel} × ${qty}</span>
          <div class="qty-control">
            <button
              type="button"
              class="qty-btn qty-btn--minus"
              data-drawer-action="dec"
              data-id="${item.id}"
              aria-label="Уменьшить количество «${item.name}»"
            >−</button>
            <span class="qty-value tabular">${qty}</span>
            <button
              type="button"
              class="qty-btn qty-btn--plus"
              data-drawer-action="inc"
              data-id="${item.id}"
              aria-label="Увеличить количество «${item.name}»"
            >+</button>
          </div>
          <span class="drawer-item__line tabular">${formatRub(lineTotal)}</span>
        </div>
      </div>
    `).join('');

    const message = buildOrderMessage(entries, totalPrice);
    drawerWaBtn.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
    drawerWaBtn.classList.remove('is-disabled');
    drawerWaBtn.removeAttribute('aria-disabled');
    drawerCopyBtn.disabled = false;
    drawerClearBtn.disabled = false;
  }

  function openOrderDrawer() {
    drawerBackdrop.hidden = false;
    orderDrawer.classList.add('is-open');
    orderDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    drawerCloseBtn.focus();
  }

  function closeOrderDrawer() {
    orderDrawer.classList.remove('is-open');
    orderDrawer.setAttribute('aria-hidden', 'true');
    drawerBackdrop.hidden = true;
    document.body.classList.remove('drawer-open');
  }

  function openMobileNav() {
    mobileNavDrawer.classList.add('is-open');
    mobileNavDrawer.setAttribute('aria-hidden', 'false');
    burgerBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  }

  function closeMobileNav() {
    mobileNavDrawer.classList.remove('is-open');
    mobileNavDrawer.setAttribute('aria-hidden', 'true');
    burgerBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
  }

  function updateLiveStatus() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Asia/Yekaterinburg',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).formatToParts(now);

      const hourPart = parts.find((p) => p.type === 'hour');
      const minPart = parts.find((p) => p.type === 'minute');
      const hour = Number(hourPart ? hourPart.value : 0);
      const minute = Number(minPart ? minPart.value : 0);
      const timeString = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

      if (ufaClock) {
        ufaClock.textContent = `Уфа · ${timeString}`;
      }

      const isOpen = hour >= 7 && hour < 24;
      const statusText = isOpen
        ? 'Открыто сейчас · до 24:00'
        : 'Сейчас закрыто · откроется в 07:00';

      document.querySelectorAll('[data-live-status]').forEach((el) => {
        el.classList.toggle('is-closed', !isOpen);
        const label = el.querySelector('.status-label');
        if (label) {
          label.textContent = statusText;
        }
      });
    } catch {
      if (ufaClock) {
        ufaClock.textContent = 'Уфа · 07:00–24:00';
      }
    }
  }

  // Event listeners
  catalogSearch.addEventListener('input', (e) => {
    state.search = e.target.value;
    searchClearBtn.hidden = state.search.length === 0;
    renderCatalog();
  });

  searchClearBtn.addEventListener('click', () => {
    state.search = '';
    catalogSearch.value = '';
    searchClearBtn.hidden = true;
    renderCatalog();
    catalogSearch.focus();
  });

  catalogSort.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderCatalog();
  });

  resetFiltersBtn.addEventListener('click', () => {
    state.search = '';
    state.sort = 'default';
    catalogSearch.value = '';
    catalogSort.value = 'default';
    searchClearBtn.hidden = true;
    renderCatalog();
  });

  catalogGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    if (action === 'inc') {
      updateQuantity(id, 1);
      const item = getBouquetById(id);
      if (item) {
        showToast(`Добавлено: ${item.name}`);
      }
    } else if (action === 'dec') {
      updateQuantity(id, -1);
    }
  });

  drawerBody.addEventListener('click', (e) => {
    const browseBtn = e.target.closest('#drawerBrowseBtn');
    if (browseBtn) {
      closeOrderDrawer();
      const catalogEl = document.getElementById('catalog');
      if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const removeBtn = e.target.closest('button[data-remove-id]');
    if (removeBtn) {
      const id = Number(removeBtn.dataset.removeId);
      setQuantity(id, 0);
      return;
    }

    const qtyBtn = e.target.closest('button[data-drawer-action]');
    if (qtyBtn) {
      const id = Number(qtyBtn.dataset.id);
      const action = qtyBtn.dataset.drawerAction;
      updateQuantity(id, action === 'inc' ? 1 : -1);
    }
  });

  drawerCopyBtn.addEventListener('click', () => {
    const { entries, totalPrice } = getCartStats();
    if (entries.length === 0) return;
    const message = buildOrderMessage(entries, totalPrice);
    copyText(message, 'Состав заказа скопирован');
  });

  drawerClearBtn.addEventListener('click', () => {
    state.cart.clear();
    renderCatalog();
    renderCart();
    showToast('Корзина очищена');
  });

  [headerCartBtn, toolbarCartBtn, stickyCartOpenBtn].forEach((btn) => {
    if (btn) btn.addEventListener('click', openOrderDrawer);
  });

  drawerCloseBtn.addEventListener('click', closeOrderDrawer);
  drawerBackdrop.addEventListener('click', closeOrderDrawer);

  burgerBtn.addEventListener('click', openMobileNav);
  mobileNavClose.addEventListener('click', closeMobileNav);
  mobileNavDrawer.addEventListener('click', (e) => {
    if (e.target === mobileNavDrawer || e.target.closest('a')) {
      closeMobileNav();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (orderDrawer.classList.contains('is-open')) {
        closeOrderDrawer();
      }
      if (mobileNavDrawer.classList.contains('is-open')) {
        closeMobileNav();
      }
    }
  });

  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (!copyBtn) return;
    const text = copyBtn.dataset.copy;
    const toastMsg = copyBtn.dataset.toast || 'Скопировано';
    if (text) {
      copyText(text, toastMsg);
    }
  });

  // Init
  renderCatalog();
  renderCart();
  updateLiveStatus();
  window.setInterval(updateLiveStatus, 30000);
})();
