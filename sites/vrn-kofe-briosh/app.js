"use strict";

(() => {
  const MENU = [
    { id: "espresso", name: "Эспрессо", price: 220, category: "coffee", categoryLabel: "Кофе и матча" },
    { id: "americano", name: "Американо", price: 220, category: "coffee", categoryLabel: "Кофе и матча" },
    { id: "cappuccino", name: "Капучино", price: 250, category: "coffee", categoryLabel: "Кофе и матча" },
    { id: "flatwhite", name: "Флэт уайт", price: 290, category: "coffee", categoryLabel: "Кофе и матча" },
    { id: "latte", name: "Латте", price: 320, category: "coffee", categoryLabel: "Кофе и матча" },
    { id: "raf", name: "Раф", price: 310, category: "coffee", categoryLabel: "Кофе и матча" },
    { id: "matcha", name: "Матча латте", price: 260, category: "coffee", categoryLabel: "Кофе и матча" },
    { id: "brioche-apple", name: "Бриошь яблоко - карамель", price: 300, category: "bakery", categoryLabel: "Выпечка" },
    { id: "brioche-pumpkin", name: "Бриошь пряная тыква", price: 310, category: "bakery", categoryLabel: "Выпечка" },
    { id: "cinnabon", name: "Синнабон карамель", price: 360, category: "bakery", categoryLabel: "Выпечка" },
    { id: "big-breakfast", name: "Большой завтрак", price: 650, category: "breakfast", categoryLabel: "Завтраки" },
    { id: "syrniki", name: "Сырники в ванильном соусе с ягодами", price: 490, category: "breakfast", categoryLabel: "Завтраки" }
  ];

  const SENSORY_PROFILES = {
    black: {
      price: "220 ₽",
      items: "Эспрессо, Американо",
      color: "#1F140E",
      labels: ["Бодрость", "Сладость", "Сливочность", "Сытность"],
      values: [92, 26, 12, 18]
    },
    milk: {
      price: "250–320 ₽",
      items: "Капучино, Флэт уайт, Латте, Раф",
      color: "#C84B24",
      labels: ["Бодрость", "Сладость", "Сливочность", "Сытность"],
      values: [64, 58, 86, 36]
    },
    matcha: {
      price: "260 ₽",
      items: "Матча латте",
      color: "#4A5D3F",
      labels: ["Бодрость", "Сладость", "Сливочность", "Сытность"],
      values: [56, 52, 74, 34]
    },
    bakery: {
      price: "300–650 ₽",
      items: "Бриоши, синнабон, сырники, завтрак",
      color: "#D88B3A",
      labels: ["Бодрость", "Сладость", "Сливочность", "Сытность"],
      values: [24, 72, 62, 92]
    }
  };

  const MATCH_RULES = {
    "bright|classic": { ids: ["americano", "brioche-apple"], desc: "Чистый чёрный кофе и мягкая яблочно-карамельная бриошь для спокойного утра." },
    "bright|caramel": { ids: ["espresso", "brioche-pumpkin"], desc: "Плотный шот эспрессо уравновешивает пряную сладость тыквенной бриоши." },
    "bright|berry": { ids: ["americano", "syrniki"], desc: "Лёгкий американо хорошо сочетается со сладким ванильным соусом и ягодами." },
    "creamy|classic": { ids: ["flatwhite", "brioche-apple"], desc: "Шелковистый флэт уайт и бриошь с яблоком и карамелью." },
    "creamy|caramel": { ids: ["raf", "cinnabon"], desc: "Сливочный раф и тёплый карамельный синнабон — десертная пара." },
    "creamy|berry": { ids: ["cappuccino", "syrniki"], desc: "Классический капучино и сырники в ванильном соусе с ягодами." },
    "pastry|classic": { ids: ["cappuccino", "brioche-apple"], desc: "Бриошь яблоко - карамель с классическим капучино." },
    "pastry|caramel": { ids: ["latte", "brioche-pumpkin"], desc: "Нежный латте и бриошь пряная тыква из меню 2ГИС." },
    "pastry|berry": { ids: ["matcha", "cinnabon"], desc: "Мягкий матча латте в паре с карамельным синнабоном." },
    "breakfast|classic": { ids: ["big-breakfast", "cappuccino"], desc: "Большой завтрак и капучино — плотный вариант на утро." },
    "breakfast|caramel": { ids: ["big-breakfast", "raf"], desc: "Большой завтрак и сливочный раф." },
    "breakfast|berry": { ids: ["syrniki", "matcha"], desc: "Сырники с ягодами и ванильным соусом в паре с матча латте." }
  };

  const fmt = (n) => `${n.toLocaleString("ru-RU")} ₽`;
  const byId = new Map(MENU.map((m) => [m.id, m]));

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  };

  // Mobile nav
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener("click", () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      mobileBtn.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Sensory 2D Canvas Curve (pauses when offscreen, crisp hover crosshair)
  const canvas = document.getElementById("sensoryCurve");
  const readoutPrice = document.getElementById("readoutPrice");
  const readoutItems = document.getElementById("readoutItems");
  let activeProfileKey = "black";
  let currentVals = [...SENSORY_PROFILES.black.values];
  let targetVals = [...SENSORY_PROFILES.black.values];
  let hoverIdx = -1;
  let canvasRaf = 0;

  function drawCurve() {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const profile = SENSORY_PROFILES[activeProfileKey];
    const w = canvas.width;
    const h = canvas.height;
    const padL = 44;
    const padR = 44;
    const padT = 26;
    const padB = 38;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    let moving = false;
    for (let i = 0; i < 4; i++) {
      const diff = targetVals[i] - currentVals[i];
      if (Math.abs(diff) > 0.25) {
        currentVals[i] += diff * 0.16;
        moving = true;
      } else {
        currentVals[i] = targetVals[i];
      }
    }

    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal grid
    ctx.strokeStyle = "rgba(31, 20, 14, 0.08)";
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75, 1].forEach((step) => {
      const y = padT + plotH * (1 - step);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
    });

    const pts = currentVals.map((v, i) => ({
      x: padL + (plotW / 3) * i,
      y: padT + plotH * (1 - v / 100),
      v: Math.round(v),
      label: profile.labels[i]
    }));

    // Fill area
    ctx.beginPath();
    ctx.moveTo(pts[0].x, padT + plotH);
    ctx.lineTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const cx = (pts[i].x + pts[i + 1].x) / 2;
      ctx.bezierCurveTo(cx, pts[i].y, cx, pts[i + 1].y, pts[i + 1].x, pts[i + 1].y);
    }
    ctx.lineTo(pts[pts.length - 1].x, padT + plotH);
    ctx.closePath();
    ctx.fillStyle = "rgba(200, 75, 36, 0.1)";
    ctx.fill();

    // Stroke curve
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const cx = (pts[i].x + pts[i + 1].x) / 2;
      ctx.bezierCurveTo(cx, pts[i].y, cx, pts[i + 1].y, pts[i + 1].x, pts[i + 1].y);
    }
    ctx.strokeStyle = profile.color;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Points & labels
    pts.forEach((p, i) => {
      const isHover = i === hoverIdx;
      if (isHover) {
        ctx.strokeStyle = "rgba(31, 20, 14, 0.28)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, padT);
        ctx.lineTo(p.x, padT + plotH);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.fillStyle = "#FFFDF8";
      ctx.strokeStyle = profile.color;
      ctx.lineWidth = isHover ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isHover ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#1F140E";
      ctx.font = "500 12px Onest, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.label, p.x, h - 14);

      if (isHover) {
        ctx.font = "600 12px 'JetBrains Mono', monospace";
        ctx.fillStyle = profile.color;
        ctx.fillText(`${p.v}%`, p.x, Math.max(16, p.y - 12));
      }
    });

    if (moving) {
      canvasRaf = requestAnimationFrame(drawCurve);
    } else {
      canvasRaf = 0;
    }
  }

  function triggerCurve() {
    if (!canvasRaf) canvasRaf = requestAnimationFrame(drawCurve);
  }

  if (canvas) {
    drawCurve();
    canvas.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      const relX = (e.clientX - r.left) / r.width;
      const next = Math.max(0, Math.min(3, Math.round(relX * 3)));
      if (next !== hoverIdx) { hoverIdx = next; triggerCurve(); }
    });
    canvas.addEventListener("pointerleave", () => { hoverIdx = -1; triggerCurve(); });
  }

  document.querySelectorAll(".s-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.profile;
      const profile = SENSORY_PROFILES[key];
      if (!profile) return;
      activeProfileKey = key;
      targetVals = [...profile.values];
      document.querySelectorAll(".s-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (readoutPrice) readoutPrice.textContent = profile.price;
      if (readoutItems) readoutItems.textContent = profile.items;
      triggerCurve();
    });
  });

  // Order / Cart State + Slide-Over Drawer
  const cart = new Map();
  const catalogGrid = document.getElementById("catalogGrid");
  const headerCartCount = document.getElementById("headerCartCount");
  const cartItemsEl = document.getElementById("cartItems");
  const cartTotalEl = document.getElementById("cartTotal");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const copyOrderBtn = document.getElementById("copyOrderBtn");
  const cartDrawer = document.getElementById("cartDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");

  let activeFilter = "all";
  let searchQuery = "";

  function setDrawerOpen(open) {
    if (!cartDrawer || !drawerBackdrop) return;
    cartDrawer.classList.toggle("is-open", open);
    cartDrawer.setAttribute("aria-hidden", String(!open));
    drawerBackdrop.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  }
  openCartBtn?.addEventListener("click", () => setDrawerOpen(true));
  closeCartBtn?.addEventListener("click", () => setDrawerOpen(false));
  drawerBackdrop?.addEventListener("click", () => setDrawerOpen(false));

  function updateCartUI() {
    let totalCount = 0;
    let totalSum = 0;
    const rows = [];
    for (const item of MENU) {
      const q = cart.get(item.id) || 0;
      if (q > 0) {
        totalCount += q;
        totalSum += q * item.price;
        rows.push({ item, q, sum: q * item.price });
      }
    }
    if (headerCartCount) headerCartCount.textContent = String(totalCount);
    if (cartTotalEl) cartTotalEl.textContent = fmt(totalSum);
    if (clearCartBtn) clearCartBtn.hidden = totalCount === 0;
    if (copyOrderBtn) copyOrderBtn.disabled = totalCount === 0;

    if (cartItemsEl) {
      if (rows.length === 0) {
        cartItemsEl.innerHTML = '<p class="cart-empty">Нажмите «+» напротив нужных позиций в меню, чтобы прикинуть сумму визита по прайсу 2ГИС.</p>';
      } else {
        cartItemsEl.innerHTML = rows
          .map((r) => `<div class="cart-row"><span>${r.item.name} × ${r.q}</span><strong class="tabular">${fmt(r.sum)}</strong></div>`)
          .join("");
      }
    }
    renderMenu();
  }

  function renderMenu() {
    if (!catalogGrid) return;
    const q = searchQuery.trim().toLowerCase();
    const filtered = MENU.filter((item) => {
      const okCat = activeFilter === "all" || item.category === activeFilter;
      const okSearch = !q || item.name.toLowerCase().includes(q) || item.categoryLabel.toLowerCase().includes(q);
      return okCat && okSearch;
    });
    catalogGrid.innerHTML = filtered
      .map((item) => {
        const qty = cart.get(item.id) || 0;
        return `<article class="menu-card ${qty > 0 ? "has-qty" : ""}">
          <div>
            <div class="menu-card__top">
              <span class="menu-card__cat">${item.categoryLabel}</span>
              <span class="menu-card__price tabular">${fmt(item.price)}</span>
            </div>
            <h3 class="menu-card__title">${item.name}</h3>
          </div>
          <div class="menu-card__foot">
            <span class="menu-card__hint">Прайс 2ГИС</span>
            <div class="qty-control">
              <button type="button" class="qty-btn" data-id="${item.id}" data-step="-1" aria-label="Убрать ${item.name}">−</button>
              <span class="qty-num tabular">${qty}</span>
              <button type="button" class="qty-btn qty-btn--plus" data-id="${item.id}" data-step="1" aria-label="Добавить ${item.name}">+</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    catalogGrid.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const step = Number(btn.dataset.step || 0);
        const next = Math.max(0, (cart.get(id) || 0) + step);
        cart.set(id, next);
        updateCartUI();
      });
    });
  }

  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeFilter = pill.dataset.filter || "all";
      document.querySelectorAll(".filter-pill").forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-selected", String(active));
      });
      renderMenu();
    });
  });

  document.getElementById("menuSearch")?.addEventListener("input", (e) => {
    searchQuery = e.target.value || "";
    renderMenu();
  });

  clearCartBtn?.addEventListener("click", () => {
    cart.clear();
    updateCartUI();
    showToast("Список очищен");
  });

  copyOrderBtn?.addEventListener("click", async () => {
    const lines = [];
    let sum = 0;
    for (const item of MENU) {
      const q = cart.get(item.id) || 0;
      if (q > 0) {
        lines.push(`${item.name} × ${q} — ${fmt(q * item.price)}`);
        sum += q * item.price;
      }
    }
    const text = `Кофе.Бриошь (Воронеж, Кирова, 9):\n${lines.join("\n")}\nИтого (прайс 2ГИС): ${fmt(sum)}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Список заказа скопирован");
    } catch {
      showToast("Не удалось скопировать");
    }
  });

  // 2-Step Pairing Matcher
  let selectedMood = "bright";
  let selectedTaste = "classic";
  const matchTitle = document.getElementById("matchTitle");
  const matchDesc = document.getElementById("matchDesc");
  const matchTotal = document.getElementById("matchTotal");
  const matchList = document.getElementById("matchList");
  const addMatchBtn = document.getElementById("addMatchBtn");

  function renderMatch() {
    const rule = MATCH_RULES[`${selectedMood}|${selectedTaste}`] || MATCH_RULES["bright|classic"];
    const items = rule.ids.map((id) => byId.get(id)).filter(Boolean);
    const total = items.reduce((acc, i) => acc + i.price, 0);
    if (matchTitle) matchTitle.textContent = items.map((i) => i.name).join(" + ");
    if (matchDesc) matchDesc.textContent = rule.desc;
    if (matchTotal) matchTotal.textContent = fmt(total);
    if (matchList) {
      matchList.innerHTML = items.map((i) => `<li><span>${i.name}</span><strong class="tabular">${fmt(i.price)}</strong></li>`).join("");
    }
    return items;
  }

  document.querySelectorAll("[data-mood]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedMood = btn.dataset.mood;
      document.querySelectorAll("[data-mood]").forEach((b) => b.classList.toggle("is-selected", b === btn));
      renderMatch();
    });
  });
  document.querySelectorAll("[data-taste]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedTaste = btn.dataset.taste;
      document.querySelectorAll("[data-taste]").forEach((b) => b.classList.toggle("is-selected", b === btn));
      renderMatch();
    });
  });
  addMatchBtn?.addEventListener("click", () => {
    const items = renderMatch();
    items.forEach((i) => cart.set(i.id, (cart.get(i.id) || 0) + 1));
    updateCartUI();
    showToast("Пара добавлена в лист визита");
    setDrawerOpen(true);
  });

  // Copy contact buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy || "";
      const label = btn.dataset.label || "Скопировано";
      try {
        await navigator.clipboard.writeText(val);
        showToast(`${label}: ${val}`);
      } catch {
        showToast(val);
      }
    });
  });

  renderMatch();
  renderMenu();
})();
