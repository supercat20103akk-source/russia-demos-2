(() => {
  document.documentElement.classList.add('has-js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Honest Day-Timeline (07:50 - 21:00)
  const dayFill = document.getElementById('dayFill');
  const dayStatus = document.getElementById('dayStatusText');
  const liveDot = document.getElementById('liveDot');
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const openM = 7 * 60 + 50;
  const closeM = 21 * 60;
  if (dayFill) {
    const pct = Math.max(0, Math.min(1, (mins - openM) / (closeM - openM)));
    dayFill.style.transform = `scaleX(${pct > 0 ? Math.max(0.06, pct) : 0.04})`;
  }
  if (mins >= openM && mins < closeM) {
    if (dayStatus) dayStatus.textContent = 'Сейчас открыто (до 21:00)';
    if (liveDot) liveDot.classList.remove('is-closed');
  } else {
    if (dayStatus) dayStatus.textContent = 'Откроется в 07:50';
    if (liveDot) liveDot.classList.add('is-closed');
  }

  // Single rAF loop for hero parallax + floating nav shadow
  const floatNav = document.getElementById('floatNav');
  const heroParallax = document.getElementById('heroParallax');
  let targetScroll = window.scrollY;
  let curScroll = window.scrollY;
  let rafId = 0;

  function stepScroll() {
    curScroll += (targetScroll - curScroll) * 0.14;
    if (floatNav) floatNav.classList.toggle('is-scrolled', curScroll > 32);
    if (heroParallax && !reduced) {
      heroParallax.style.transform = `translate3d(0, ${Math.min(curScroll, 500) * 0.07}px, 0)`;
    }
    if (Math.abs(targetScroll - curScroll) > 0.4) {
      rafId = requestAnimationFrame(stepScroll);
    } else {
      rafId = 0;
    }
  }
  window.addEventListener('scroll', () => {
    targetScroll = window.scrollY;
    if (!rafId) rafId = requestAnimationFrame(stepScroll);
  }, { passive: true });
  stepScroll();

  // Canvas 2D Aroma Steam Field (pauses when offscreen)
  const canvas = document.getElementById('steamCanvas');
  const hero = document.getElementById('hero');
  if (canvas && hero && !reduced) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let active = true;
    const pointer = { x: -999, y: -999, tx: -999, ty: -999 };
    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: (i / 28) * 1.1,
      y: Math.random(),
      r: 18 + Math.random() * 44,
      vy: 0.0007 + Math.random() * 0.0011,
      vx: (Math.random() - 0.5) * 0.0004,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.05 + Math.random() * 0.09,
      warm: i % 3 === 0,
    }));

    function resize() {
      const rect = hero.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { pointer.tx = -999; pointer.ty = -999; });

    let t = 0;
    function drawSteam() {
      if (!active) return;
      t += 0.016;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx + Math.sin(t + p.phase) * 0.00035;
        if (p.y < -0.18) { p.y = 1.14; p.x = Math.random(); }
        let px = p.x * w;
        let py = p.y * h;
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 180 && dist > 1) {
          const push = (1 - dist / 180) * 26;
          px += (dx / dist) * push;
          py += (dy / dist) * push;
        }
        const g = ctx.createRadialGradient(px, py, 2, px, py, p.r);
        if (p.warm) {
          g.addColorStop(0, `rgba(217, 148, 59, ${p.alpha})`);
        } else {
          g.addColorStop(0, `rgba(169, 44, 56, ${p.alpha * 0.7})`);
        }
        g.addColorStop(1, 'rgba(251, 242, 225, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(drawSteam);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        const was = active;
        active = entry.isIntersecting;
        if (active && !was) requestAnimationFrame(drawSteam);
      }).observe(hero);
    }
    requestAnimationFrame(drawSteam);
  }

  // Sliding segmented tabs
  const tabsWrap = document.getElementById('menuTabs');
  const tabs = [...document.querySelectorAll('.seg-tab')];
  const slider = document.getElementById('tabSlider');
  const dishes = [...document.querySelectorAll('.dish')];

  function moveSlider(btn) {
    if (!slider || !btn || !tabsWrap) return;
    const r = btn.getBoundingClientRect();
    const w = tabsWrap.getBoundingClientRect();
    slider.style.width = `${r.width}px`;
    slider.style.transform = `translate3d(${r.left - w.left - 5 + tabsWrap.scrollLeft}px, 0, 0)`;
  }
  requestAnimationFrame(() => moveSlider(tabs.find((t) => t.classList.contains('is-active'))));
  window.addEventListener('resize', () => moveSlider(tabs.find((t) => t.classList.contains('is-active'))), { passive: true });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const f = tab.dataset.filter;
      tabs.forEach((t) => {
        const ok = t === tab;
        t.classList.toggle('is-active', ok);
        t.setAttribute('aria-selected', String(ok));
      });
      moveSlider(tab);
      dishes.forEach((d) => d.classList.toggle('is-hidden', f !== 'all' && d.dataset.category !== f));
    });
  });

  // Live Layered Cup & Plate Previewer
  const RECIPES = {
    espresso:   { cls: '', base: 0.24, mid: 0.24, top: 0.28, legend: ['Крепкий эспрессо', 'Крема'] },
    americano:  { cls: 'is-americano', base: 0.28, mid: 0.72, top: 0.78, legend: ['Эспрессо', 'Горячая вода'] },
    cappuccino: { cls: '', base: 0.28, mid: 0.66, top: 0.88, legend: ['Эспрессо', 'Молоко', 'Плотная пена'] },
    flatwhite:  { cls: '', base: 0.38, mid: 0.74, top: 0.82, legend: ['Двойной эспрессо', 'Шелковистое молоко'] },
    latte:      { cls: '', base: 0.22, mid: 0.78, top: 0.90, legend: ['Эспрессо', 'Много молока', 'Лёгкая пена'] },
    raf:        { cls: 'is-raf', base: 0.26, mid: 0.78, top: 0.90, legend: ['Эспрессо', 'Сливки', 'Нежная пенка'] },
    matcha:     { cls: 'is-matcha', base: 0.32, mid: 0.78, top: 0.88, legend: ['Матча', 'Молоко', 'Пена'] },
  };
  const glassCup = document.querySelector('.glass-cup');
  const layerBase = document.getElementById('layerBase');
  const layerMid = document.getElementById('layerMid');
  const layerTop = document.getElementById('layerTop');
  const stageName = document.getElementById('stageName');
  const stagePrice = document.getElementById('stagePrice');
  const layerLegend = document.getElementById('layerLegend');
  const plateBadge = document.getElementById('plateBadge');
  const plateCaption = document.getElementById('plateCaption');

  function showPreview(card) {
    dishes.forEach((d) => d.classList.toggle('is-preview', d === card));
    const name = card.dataset.name || '';
    const price = card.dataset.price || '';
    if (stageName) stageName.textContent = name;
    if (stagePrice) stagePrice.textContent = `${price} ₽`;

    const drinkKey = card.dataset.drink;
    if (drinkKey && RECIPES[drinkKey]) {
      const r = RECIPES[drinkKey];
      if (glassCup) glassCup.className = `glass-cup ${r.cls}`;
      if (layerBase) layerBase.style.transform = `scaleY(${r.base})`;
      if (layerMid) layerMid.style.transform = `scaleY(${r.mid})`;
      if (layerTop) layerTop.style.transform = `scaleY(${r.top})`;
      if (layerLegend) layerLegend.innerHTML = r.legend.map((l) => `<span>${l}</span>`).join('');
      if (plateBadge) plateBadge.hidden = true;
    } else {
      if (plateBadge) {
        plateBadge.hidden = false;
        if (plateCaption) plateCaption.textContent = card.dataset.category === 'breakfast' ? 'Завтрак' : 'Выпечка';
      }
      if (layerLegend) layerLegend.innerHTML = '<span>Позиция из витрины</span><span>Прайс 2ГИС</span>';
    }
  }

  // Thermal Receipt Printer
  const order = new Map();
  const receipt = document.getElementById('receipt');
  const receiptLines = document.getElementById('receiptLines');
  const receiptTotal = document.getElementById('receiptTotal');
  const tearBtn = document.getElementById('tearBtn');
  const fmt = (n) => `${n.toLocaleString('ru-RU')} ₽`;

  function renderReceipt() {
    let total = 0;
    const rows = [];
    dishes.forEach((card) => {
      const name = card.dataset.name;
      const price = Number(card.dataset.price || 0);
      const qty = order.get(name) || 0;
      const valEl = card.querySelector('[data-qty]');
      if (valEl) valEl.textContent = String(qty);
      card.classList.toggle('is-selected', qty > 0);
      if (qty > 0) {
        const sum = qty * price;
        total += sum;
        rows.push(`<li><span>${name} ×${qty}</span><strong class="tabular">${fmt(sum)}</strong></li>`);
      }
    });
    if (receiptLines) {
      receiptLines.innerHTML = rows.length
        ? rows.join('')
        : '<li class="receipt__empty">Нажмите «+» в меню, чтобы напечатать строку в чеке</li>';
    }
    if (receiptTotal) receiptTotal.textContent = fmt(total);
  }

  dishes.forEach((card) => {
    const pBtn = card.querySelector('[data-preview]');
    if (pBtn) pBtn.addEventListener('click', () => showPreview(card));
    card.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showPreview(card);
        const name = card.dataset.name;
        const delta = Number(btn.dataset.step || 0);
        order.set(name, Math.max(0, (order.get(name) || 0) + delta));
        renderReceipt();
      });
    });
  });

  if (tearBtn && receipt) {
    tearBtn.addEventListener('click', () => {
      if (order.size === 0 || [...order.values()].every((v) => v === 0)) return;
      receipt.classList.add('is-tearing');
      setTimeout(() => {
        order.clear();
        renderReceipt();
        receipt.classList.remove('is-tearing');
      }, 360);
    });
  }

  // Smooth 3D tilt (no competing reveal transition!)
  if (!reduced) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translate3d(0, -4px, 0)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // 3D Flip Postcard Reviews
  document.querySelectorAll('.flip-card').forEach((card) => {
    card.addEventListener('click', () => {
      const next = !card.classList.contains('is-flipped');
      card.classList.toggle('is-flipped', next);
      card.setAttribute('aria-pressed', String(next));
    });
  });

  // Copy toast
  const toast = document.getElementById('toast');
  let timer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy || '';
      const label = btn.dataset.label || 'Скопировано';
      try {
        await navigator.clipboard.writeText(val);
        showToast(`${label}: ${val}`);
      } catch {
        showToast(val);
      }
    });
  });
})();
