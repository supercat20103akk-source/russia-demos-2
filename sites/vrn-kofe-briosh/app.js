(() => {
  const tabs = [...document.querySelectorAll('.tab-btn')];
  const rows = [...document.querySelectorAll('.menu-row')];
  const orderCountEl = document.getElementById('orderCount');
  const orderTotalEl = document.getElementById('orderTotal');
  const resetOrderBtn = document.getElementById('resetOrderBtn');
  const copyStatusEl = document.getElementById('copyStatus');

  const formatRub = (n) => `${n.toLocaleString('ru-RU')} ₽`;

  const quantities = new Map();

  function updateOrderSummary() {
    let count = 0;
    let total = 0;
    for (const row of rows) {
      const name = row.dataset.name;
      const price = Number(row.dataset.price || 0);
      const qty = quantities.get(name) || 0;
      count += qty;
      total += qty * price;
      const qtyEl = row.querySelector('[data-qty]');
      if (qtyEl) qtyEl.textContent = String(qty);
    }
    if (orderCountEl) orderCountEl.textContent = String(count);
    if (orderTotalEl) orderTotalEl.textContent = formatRub(total);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      rows.forEach((row) => {
        const show = filter === 'all' || row.dataset.category === filter;
        row.classList.toggle('is-hidden', !show);
      });
    });
  });

  rows.forEach((row) => {
    const name = row.dataset.name;
    row.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.step || 0);
        const next = Math.max(0, (quantities.get(name) || 0) + delta);
        quantities.set(name, next);
        updateOrderSummary();
      });
    });
  });

  if (resetOrderBtn) {
    resetOrderBtn.addEventListener('click', () => {
      quantities.clear();
      updateOrderSummary();
    });
  }

  let statusTimer;
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      const label = btn.dataset.label || 'Скопировано';
      try {
        await navigator.clipboard.writeText(text);
        if (copyStatusEl) copyStatusEl.textContent = `${label}: ${text}`;
      } catch {
        if (copyStatusEl) copyStatusEl.textContent = text;
      }
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => {
        if (copyStatusEl) copyStatusEl.textContent = '';
      }, 2600);
    });
  });
})();
