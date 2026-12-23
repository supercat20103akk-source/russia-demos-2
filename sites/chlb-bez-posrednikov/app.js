(() => {
  'use strict';

  const CATALOG = [
    {
      id: 'roses-1',
      index: '01',
      name: 'Розы (за 1 шт.)',
      priceText: 'от 209 ₽',
      price: 209,
      isFrom: true,
      category: 'single',
      categoryLabel: 'Поштучно'
    },
    {
      id: 'spray-peony-roses',
      index: '02',
      name: 'Кустовые розы пионовидные',
      priceText: '399 ₽',
      price: 399,
      isFrom: false,
      category: 'single',
      categoryLabel: 'Поштучно'
    },
    {
      id: 'imported-roses-1',
      index: '03',
      name: 'Розы импортные (за 1 шт.)',
      priceText: '319 ₽',
      price: 319,
      isFrom: false,
      category: 'single',
      categoryLabel: 'Поштучно'
    },
    {
      id: 'bouquet-25',
      index: '04',
      name: 'Букет из 25 роз',
      priceText: '4 490 ₽',
      price: 4490,
      isFrom: false,
      category: 'bouquets',
      categoryLabel: 'Букеты'
    },
    {
      id: 'bouquet-35',
      index: '05',
      name: 'Букет из 35 роз',
      priceText: '5 990 ₽',
      price: 5990,
      isFrom: false,
      category: 'bouquets',
      categoryLabel: 'Букеты'
    },
    {
      id: 'bouquet-51',
      index: '06',
      name: 'Букет из 51 розы',
      priceText: '7 990 ₽',
      price: 7990,
      isFrom: false,
      category: 'bouquets',
      categoryLabel: 'Букеты'
    },
    {
      id: 'bouquet-101',
      index: '07',
      name: 'Букет из 101 розы',
      priceText: '12 490 ₽',
      price: 12490,
      isFrom: false,
      category: 'bouquets',
      categoryLabel: 'Букеты'
    },
    {
      id: 'chrysanthemum-single',
      index: '08',
      name: 'Хризантемы одноголовые (за 1 шт.)',
      priceText: '450 ₽',
      price: 450,
      isFrom: false,
      category: 'single',
      categoryLabel: 'Поштучно'
    },
    {
      id: 'chrysanthemum-spray',
      index: '09',
      name: 'Хризантемы кустовые (за 1 шт.)',
      priceText: '350 ₽',
      price: 350,
      isFrom: false,
      category: 'single',
      categoryLabel: 'Поштучно'
    }
  ];

  const WHATSAPP_BASE = 'https://wa.me/79085870111';

  const state = {
    filter: 'all',
    quantities: {}
  };

  const catalogGrid = document.getElementById('catalogGrid');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const headerOrderCount = document.getElementById('headerOrderCount');
  const catalogOrderSummary = document.getElementById('catalogOrderSummary');
  const floatingOrderBar = document.getElementById('floatingOrderBar');
  const floatingOrderCount = document.getElementById('floatingOrderCount');
  const floatingOrderTotal = document.getElementById('floatingOrderTotal');

  const orderTriggers = document.querySelectorAll('.order-trigger');
  const orderDrawer = document.getElementById('orderDrawer');
  const orderDrawerBackdrop = document.getElementById('orderDrawerBackdrop');
  const orderDrawerClose = document.getElementById('orderDrawerClose');
  const orderEmptyState = document.getElementById('orderEmptyState');
  const orderEmptyCatalogBtn = document.getElementById('orderEmptyCatalogBtn');
  const orderItemsList = document.getElementById('orderItemsList');
  const orderTotalValue = document.getElementById('orderTotalValue');
  const orderFromHint = document.getElementById('orderFromHint');
  const whatsappOrderLink = document.getElementById('whatsappOrderLink');
  const copyOrderBtn = document.getElementById('copyOrderBtn');
  const clearOrderBtn = document.getElementById('clearOrderBtn');

  const burgerBtn = document.getElementById('burgerBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavClose = document.getElementById('mobileNavClose');
  const mobileNavLinks = mobileNavDrawer ? mobileNavDrawer.querySelectorAll('a') : [];

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function formatRub(amount) {
    return `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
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
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  function getQty(id) {
    return state.quantities[id] || 0;
  }

  function setQty(id, nextQty) {
    const clamped = Math.max(0, nextQty);
    if (clamped === 0) {
      delete state.quantities[id];
    } else {
      state.quantities[id] = clamped;
    }
    renderCatalog();
    renderOrderSummaryAndDrawer();
  }

  function computeOrder() {
    const items = [];
    let totalCount = 0;
    let totalSum = 0;
    let hasFromPrice = false;

    for (const product of CATALOG) {
      const qty = getQty(product.id);
      if (qty > 0) {
        const subtotal = product.price * qty;
        totalCount += qty;
        totalSum += subtotal;
        if (product.isFrom) {
          hasFromPrice = true;
        }
        items.push({
          ...product,
          qty,
          subtotal
        });
      }
    }

    const totalFormatted = items.length === 0
      ? '0 ₽'
      : (hasFromPrice ? `от ${formatRub(totalSum)}` : formatRub(totalSum));

    return {
      items,
      totalCount,
      totalSum,
      hasFromPrice,
      totalFormatted
    };
  }

  function buildOrderMessage(order) {
    if (order.items.length === 0) {
      return 'Здравствуйте! Хочу уточнить наличие и заказать цветы в магазине «Без посредников».';
    }
    const lines = [
      'Здравствуйте! Лист заказа для магазина «Без посредников» (Челябинск):',
      ...order.items.map((item, idx) => {
        const subText = item.isFrom ? `от ${formatRub(item.subtotal)}` : formatRub(item.subtotal);
        return `${idx + 1}. ${item.name} — ${item.qty} шт. (${subText})`;
      }),
      `Итого: ${order.totalFormatted}`
    ];
    return lines.join('\n');
  }

  function renderCatalog() {
    if (!catalogGrid) return;

    const visibleItems = CATALOG.filter((item) => {
      if (state.filter === 'all') return true;
      return item.category === state.filter;
    });

    catalogGrid.innerHTML = '';

    for (const item of visibleItems) {
      const qty = getQty(item.id);
      const card = document.createElement('article');
      card.className = `product-card${qty > 0 ? ' is-selected' : ''}`;
      card.dataset.id = item.id;

      const top = document.createElement('div');
      top.className = 'product-card__top';

      const meta = document.createElement('div');
      meta.className = 'product-card__meta';

      const cat = document.createElement('span');
      cat.className = 'product-card__cat';
      cat.textContent = item.categoryLabel;

      const num = document.createElement('span');
      num.className = 'product-card__num mono-num';
      num.textContent = item.index;

      meta.append(cat, num);

      const title = document.createElement('h3');
      title.className = 'product-card__title';
      title.textContent = item.name;

      top.append(meta, title);

      const bottom = document.createElement('div');
      bottom.className = 'product-card__bottom';

      const price = document.createElement('span');
      price.className = 'product-card__price mono-num';
      price.textContent = item.priceText;

      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';
      stepper.setAttribute('aria-label', `Количество для «${item.name}»`);

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'qty-btn';
      minusBtn.textContent = '−';
      minusBtn.disabled = qty === 0;
      minusBtn.setAttribute('aria-label', `Уменьшить количество «${item.name}»`);
      minusBtn.addEventListener('click', () => setQty(item.id, qty - 1));

      const qtyVal = document.createElement('span');
      qtyVal.className = 'qty-val mono-num';
      qtyVal.textContent = String(qty);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'qty-btn';
      plusBtn.textContent = '+';
      plusBtn.setAttribute('aria-label', `Добавить «${item.name}»`);
      plusBtn.addEventListener('click', () => setQty(item.id, qty + 1));

      stepper.append(minusBtn, qtyVal, plusBtn);
      bottom.append(price, stepper);

      card.append(top, bottom);
      catalogGrid.appendChild(card);
    }
  }

  function renderOrderSummaryAndDrawer() {
    const order = computeOrder();

    if (headerOrderCount) {
      headerOrderCount.textContent = String(order.totalCount);
    }

    if (catalogOrderSummary) {
      catalogOrderSummary.textContent = `${order.totalCount} шт. · ${order.totalFormatted}`;
    }

    if (floatingOrderBar && floatingOrderCount && floatingOrderTotal) {
      if (order.totalCount > 0) {
        floatingOrderBar.hidden = false;
        floatingOrderCount.textContent = `${order.totalCount} шт.`;
        floatingOrderTotal.textContent = order.totalFormatted;
        document.body.classList.add('has-order-items');
      } else {
        floatingOrderBar.hidden = true;
        document.body.classList.remove('has-order-items');
      }
    }

    if (orderTotalValue) {
      orderTotalValue.textContent = order.totalFormatted;
    }

    if (orderFromHint) {
      orderFromHint.hidden = !order.hasFromPrice;
    }

    if (copyOrderBtn) {
      copyOrderBtn.disabled = order.items.length === 0;
    }

    if (clearOrderBtn) {
      clearOrderBtn.disabled = order.items.length === 0;
    }

    if (whatsappOrderLink) {
      if (order.items.length > 0) {
        whatsappOrderLink.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(buildOrderMessage(order))}`;
      } else {
        whatsappOrderLink.href = WHATSAPP_BASE;
      }
    }

    if (!orderItemsList || !orderEmptyState) return;

    if (order.items.length === 0) {
      orderEmptyState.hidden = false;
      orderItemsList.hidden = true;
      orderItemsList.innerHTML = '';
      return;
    }

    orderEmptyState.hidden = true;
    orderItemsList.hidden = false;
    orderItemsList.innerHTML = '';

    for (const item of order.items) {
      const li = document.createElement('li');
      li.className = 'order-item';

      const top = document.createElement('div');
      top.className = 'order-item__top';

      const info = document.createElement('div');
      const name = document.createElement('p');
      name.className = 'order-item__name';
      name.textContent = item.name;

      const unit = document.createElement('span');
      unit.className = 'order-item__unit mono-num';
      unit.textContent = `${item.priceText} × ${item.qty}`;

      info.append(name, unit);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'order-item__remove';
      removeBtn.textContent = 'Убрать';
      removeBtn.addEventListener('click', () => setQty(item.id, 0));

      top.append(info, removeBtn);

      const bottom = document.createElement('div');
      bottom.className = 'order-item__bottom';

      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'qty-btn';
      minusBtn.textContent = '−';
      minusBtn.setAttribute('aria-label', `Уменьшить количество «${item.name}»`);
      minusBtn.addEventListener('click', () => setQty(item.id, item.qty - 1));

      const qtyVal = document.createElement('span');
      qtyVal.className = 'qty-val mono-num';
      qtyVal.textContent = String(item.qty);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'qty-btn';
      plusBtn.textContent = '+';
      plusBtn.setAttribute('aria-label', `Увеличить количество «${item.name}»`);
      plusBtn.addEventListener('click', () => setQty(item.id, item.qty + 1));

      stepper.append(minusBtn, qtyVal, plusBtn);

      const subtotalEl = document.createElement('span');
      subtotalEl.className = 'order-item__subtotal mono-num';
      subtotalEl.textContent = item.isFrom ? `от ${formatRub(item.subtotal)}` : formatRub(item.subtotal);

      bottom.append(stepper, subtotalEl);
      li.append(top, bottom);
      orderItemsList.appendChild(li);
    }
  }

  function openOrderDrawer() {
    if (!orderDrawer || !orderDrawerBackdrop) return;
    orderDrawerBackdrop.hidden = false;
    orderDrawer.classList.add('is-open');
    orderDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    orderTriggers.forEach((btn) => btn.setAttribute('aria-expanded', 'true'));
    if (orderDrawerClose) orderDrawerClose.focus();
  }

  function closeOrderDrawer() {
    if (!orderDrawer || !orderDrawerBackdrop) return;
    orderDrawer.classList.remove('is-open');
    orderDrawer.setAttribute('aria-hidden', 'true');
    orderDrawerBackdrop.hidden = true;
    document.body.classList.remove('drawer-open');
    orderTriggers.forEach((btn) => btn.setAttribute('aria-expanded', 'false'));
  }

  function openMobileNav() {
    if (!mobileNavDrawer || !burgerBtn) return;
    mobileNavDrawer.classList.add('is-open');
    mobileNavDrawer.setAttribute('aria-hidden', 'false');
    burgerBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  }

  function closeMobileNav() {
    if (!mobileNavDrawer || !burgerBtn) return;
    mobileNavDrawer.classList.remove('is-open');
    mobileNavDrawer.setAttribute('aria-hidden', 'true');
    burgerBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderCatalog();
    });
  });

  orderTriggers.forEach((btn) => {
    btn.addEventListener('click', openOrderDrawer);
  });

  if (orderDrawerClose) {
    orderDrawerClose.addEventListener('click', closeOrderDrawer);
  }

  if (orderDrawerBackdrop) {
    orderDrawerBackdrop.addEventListener('click', closeOrderDrawer);
  }

  if (orderEmptyCatalogBtn) {
    orderEmptyCatalogBtn.addEventListener('click', () => {
      closeOrderDrawer();
      const catalogEl = document.getElementById('catalog');
      if (catalogEl) catalogEl.scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (copyOrderBtn) {
    copyOrderBtn.addEventListener('click', () => {
      const order = computeOrder();
      if (order.items.length === 0) return;
      copyText(buildOrderMessage(order), 'Лист заказа скопирован');
    });
  }

  if (clearOrderBtn) {
    clearOrderBtn.addEventListener('click', () => {
      state.quantities = {};
      renderCatalog();
      renderOrderSummaryAndDrawer();
      showToast('Лист заказа очищен');
    });
  }

  if (burgerBtn) {
    burgerBtn.addEventListener('click', openMobileNav);
  }

  if (mobileNavClose) {
    mobileNavClose.addEventListener('click', closeMobileNav);
  }

  if (mobileNavDrawer) {
    mobileNavDrawer.addEventListener('click', (e) => {
      if (e.target === mobileNavDrawer) {
        closeMobileNav();
      }
    });
  }

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', closeMobileNav);
  });

  document.querySelectorAll('.copy-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.dataset.copy;
      const label = btn.dataset.copyLabel || 'Текст';
      if (text) {
        copyText(text, `${label} скопирован`);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (orderDrawer && orderDrawer.classList.contains('is-open')) {
        closeOrderDrawer();
      }
      if (mobileNavDrawer && mobileNavDrawer.classList.contains('is-open')) {
        closeMobileNav();
      }
    }
  });

  renderCatalog();
  renderOrderSummaryAndDrawer();
})();
