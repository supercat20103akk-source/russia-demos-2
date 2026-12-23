(() => {
  document.documentElement.classList.add('has-js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Floating nav shadow state
  const nav = document.querySelector('.float-nav');
  const onScroll = () => {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Scroll reveals
  const reveals = [...document.querySelectorAll('.reveal')];
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx % 4, 3) * 65}ms`;
      io.observe(el);
    });
  }

  // Soft hero parallax
  const stage = document.querySelector('[data-parallax]');
  if (stage && !reduced) {
    window.addEventListener('scroll', () => {
      const y = Math.min(window.scrollY, 500);
      stage.style.transform = `translate3d(0, ${y * 0.08}px, 0)`;
    }, { passive: true });
  }

  // Sliding segmented tabs
  const tabsWrap = document.getElementById('menuTabs');
  const tabs = [...document.querySelectorAll('.seg-tab')];
  const slider = document.getElementById('tabSlider');
  const dishes = [...document.querySelectorAll('.dish')];

  function moveSlider(activeBtn) {
    if (!slider || !activeBtn || !tabsWrap) return;
    const rect = activeBtn.getBoundingClientRect();
    const wrapRect = tabsWrap.getBoundingClientRect();
    slider.style.width = `${rect.width}px`;
    slider.style.transform = `translateX(${rect.left - wrapRect.left - 5 + tabsWrap.scrollLeft}px)`;
  }

  const initialTab = tabs.find((t) => t.classList.contains('is-active'));
  requestAnimationFrame(() => moveSlider(initialTab));
  window.addEventListener('resize', () => moveSlider(tabs.find((t) => t.classList.contains('is-active'))));

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      moveSlider(tab);
      dishes.forEach((d) => {
        const show = filter === 'all' || d.dataset.category === filter;
        d.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Interactive Bento order builder & floating tray
  const order = new Map();
  const tray = document.getElementById('orderTray');
  const trayCount = document.getElementById('trayCount');
  const trayTotal = document.getElementById('trayTotal');
  const orderList = document.getElementById('orderList');
  const popover = document.getElementById('orderPopover');
  const togglePop = document.getElementById('togglePopover');
  const closePop = document.getElementById('closePopover');
  const resetBtn = document.getElementById('resetOrderBtn');
  const fmt = (n) => `${n.toLocaleString('ru-RU')} ₽`;

  function renderOrder() {
    let count = 0;
    let total = 0;
    const items = [];
    dishes.forEach((card) => {
      const name = card.dataset.name;
      const price = Number(card.dataset.price || 0);
      const qty = order.get(name) || 0;
      const valEl = card.querySelector('[data-qty]');
      if (valEl) valEl.textContent = String(qty);
      card.classList.toggle('is-selected', qty > 0);
      if (qty > 0) {
        count += qty;
        total += qty * price;
        items.push({ name, qty, sum: qty * price });
      }
    });
    if (trayCount) trayCount.textContent = String(count);
    if (trayTotal) trayTotal.textContent = fmt(total);
    if (tray) tray.classList.toggle('is-open', count > 0);
    if (count === 0 && popover) popover.hidden = true;
    if (orderList) {
      orderList.innerHTML = items
        .map((i) => `<li><span>${i.name} × ${i.qty}</span><strong class="tabular">${fmt(i.sum)}</strong></li>`)
        .join('');
    }
  }

  dishes.forEach((card) => {
    const name = card.dataset.name;
    card.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.step || 0);
        const next = Math.max(0, (order.get(name) || 0) + delta);
        order.set(name, next);
        const valEl = card.querySelector('[data-qty]');
        if (valEl && !reduced) {
          valEl.classList.remove('bump');
          void valEl.offsetWidth;
          valEl.classList.add('bump');
        }
        renderOrder();
      });
    });
  });

  if (togglePop && popover) {
    togglePop.addEventListener('click', () => { popover.hidden = !popover.hidden; });
  }
  if (closePop && popover) {
    closePop.addEventListener('click', () => { popover.hidden = true; });
  }
  if (resetBtn) {
    resetBtn.addEventListener('click', () => { order.clear(); renderOrder(); });
  }

  // 3D tilt cards
  if (!reduced) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  // Reviews deck prev/next
  const deck = document.getElementById('reviewsDeck');
  const prevBtn = document.getElementById('revPrev');
  const nextBtn = document.getElementById('revNext');
  if (deck && prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => deck.scrollBy({ left: -340, behavior: 'smooth' }));
    nextBtn.addEventListener('click', () => deck.scrollBy({ left: 340, behavior: 'smooth' }));
  }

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
