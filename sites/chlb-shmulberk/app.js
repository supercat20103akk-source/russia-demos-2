(() => {
  const MENU_ITEMS = [
    {
      id: "oatmeal-banana",
      name: "Овсяная каша с бананом и печеньем",
      price: 320,
      category: "breakfast",
      categoryLabel: "Завтраки и каши"
    },
    {
      id: "spinach-rice-porridge",
      name: "Шпинатно-рисовая каша с черносливом и халвой",
      price: 370,
      category: "breakfast",
      categoryLabel: "Завтраки и каши"
    },
    {
      id: "fried-eggs-bacon",
      name: "Глазунья из 3 яиц с беконом и картофелем",
      price: 490,
      category: "breakfast",
      categoryLabel: "Завтраки и каши"
    },
    {
      id: "brioche-shrimp",
      name: "Бриошь с креветкой, гуакамоле и клубникой",
      price: 690,
      category: "breakfast",
      categoryLabel: "Завтраки и каши"
    },
    {
      id: "salad-shrimp",
      name: "Салат с креветками и соусом из печеных перцев",
      price: 530,
      category: "hot",
      categoryLabel: "Горячее и салаты"
    },
    {
      id: "linguine-chicken",
      name: "Лингвини с курицей и грибами",
      price: 630,
      category: "hot",
      categoryLabel: "Горячее и салаты"
    },
    {
      id: "veal-cheeks",
      name: "Телячьи щечки с сырным картофельным пюре",
      price: 720,
      category: "hot",
      categoryLabel: "Горячее и салаты"
    },
    {
      id: "pumpkin-soup",
      name: "Тыквенный суп с креветкой",
      price: 500,
      category: "hot",
      categoryLabel: "Горячее и салаты"
    },
    {
      id: "crepes-salmon",
      name: "Блины с лососем и рикоттой",
      price: 490,
      category: "breakfast",
      categoryLabel: "Завтраки и каши"
    }
  ];

  const state = {
    category: "all",
    query: "",
    order: new Map()
  };

  const menuGrid = document.getElementById("menuGrid");
  const menuEmpty = document.getElementById("menuEmpty");
  const searchInput = document.getElementById("menuSearch");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const resetFilterBtn = document.getElementById("resetFilterBtn");
  const tabButtons = document.querySelectorAll(".tab-btn");

  const headerOrderCount = document.getElementById("headerOrderCount");
  const orderSummaryStrip = document.getElementById("orderSummaryStrip");
  const stripSummaryText = document.getElementById("stripSummaryText");

  const openDrawerBtn = document.getElementById("openDrawerBtn");
  const openDrawerFromStrip = document.getElementById("openDrawerFromStrip");
  const openDrawerFromContacts = document.getElementById("openDrawerFromContacts");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const orderDrawer = document.getElementById("orderDrawer");
  const drawerBody = document.getElementById("drawerBody");
  const drawerTotal = document.getElementById("drawerTotal");
  const copyOrderBtn = document.getElementById("copyOrderBtn");
  const clearOrderBtn = document.getElementById("clearOrderBtn");

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function formatRub(amount) {
    return `${amount.toLocaleString("ru-RU")} ₽`;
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      showToast(successMessage);
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  function pluralizePositions(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return "позиция";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "позиции";
    return "позиций";
  }

  function updateQty(id, delta) {
    const current = state.order.get(id) || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) {
      state.order.delete(id);
    } else {
      state.order.set(id, next);
    }
    renderMenu();
    renderOrder();
  }

  function getFilteredItems() {
    const q = state.query.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchesCat = state.category === "all" || item.category === state.category;
      const matchesQuery = !q || item.name.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }

  function renderMenu() {
    const items = getFilteredItems();
    menuGrid.innerHTML = "";

    if (items.length === 0) {
      menuEmpty.hidden = false;
      return;
    }

    menuEmpty.hidden = true;

    items.forEach((item) => {
      const qty = state.order.get(item.id) || 0;
      const idx = MENU_ITEMS.findIndex((m) => m.id === item.id) + 1;
      const card = document.createElement("article");
      card.className = `dish-card${qty > 0 ? " is-selected" : ""}`;

      const top = document.createElement("div");

      const meta = document.createElement("div");
      meta.className = "dish-top";

      const cat = document.createElement("span");
      cat.className = "dish-category";
      cat.textContent = item.categoryLabel;

      const num = document.createElement("span");
      num.className = "dish-num tabular";
      num.textContent = `№ ${String(idx).padStart(2, "0")}`;

      meta.append(cat, num);

      const title = document.createElement("h3");
      title.className = "dish-title";
      title.textContent = item.name;

      top.append(meta, title);

      const bottom = document.createElement("div");
      bottom.className = "dish-bottom";

      const price = document.createElement("span");
      price.className = "dish-price tabular";
      price.textContent = formatRub(item.price);

      const controls = document.createElement("div");
      controls.className = "qty-control";

      if (qty === 0) {
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.className = "qty-btn is-add";
        addBtn.textContent = "+ В лист";
        addBtn.setAttribute("aria-label", `Добавить ${item.name} в лист заказа`);
        addBtn.addEventListener("click", () => updateQty(item.id, 1));
        controls.appendChild(addBtn);
      } else {
        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "qty-btn";
        minusBtn.textContent = "−";
        minusBtn.setAttribute("aria-label", `Уменьшить количество: ${item.name}`);
        minusBtn.addEventListener("click", () => updateQty(item.id, -1));

        const qtyVal = document.createElement("span");
        qtyVal.className = "qty-value tabular";
        qtyVal.textContent = String(qty);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "qty-btn";
        plusBtn.textContent = "+";
        plusBtn.setAttribute("aria-label", `Увеличить количество: ${item.name}`);
        plusBtn.addEventListener("click", () => updateQty(item.id, 1));

        controls.append(minusBtn, qtyVal, plusBtn);
      }

      bottom.append(price, controls);
      card.append(top, bottom);
      menuGrid.appendChild(card);
    });
  }

  function getOrderEntries() {
    const entries = [];
    MENU_ITEMS.forEach((item) => {
      const qty = state.order.get(item.id) || 0;
      if (qty > 0) {
        entries.push({ item, qty, subtotal: item.price * qty });
      }
    });
    return entries;
  }

  function renderOrder() {
    const entries = getOrderEntries();
    const totalCount = entries.reduce((sum, entry) => sum + entry.qty, 0);
    const totalSum = entries.reduce((sum, entry) => sum + entry.subtotal, 0);

    headerOrderCount.textContent = String(totalCount);
    drawerTotal.textContent = formatRub(totalSum);

    if (totalCount > 0) {
      orderSummaryStrip.hidden = false;
      stripSummaryText.textContent = `${totalCount} ${pluralizePositions(totalCount)} · ${formatRub(totalSum)}`;
    } else {
      orderSummaryStrip.hidden = true;
    }

    drawerBody.innerHTML = "";

    if (entries.length === 0) {
      const empty = document.createElement("div");
      empty.className = "drawer-empty";
      empty.innerHTML = "<p>Лист заказа пока пуст.</p><p>Нажмите «+ В лист» рядом с любым блюдом в меню.</p>";
      drawerBody.appendChild(empty);
      return;
    }

    entries.forEach(({ item, qty, subtotal }) => {
      const row = document.createElement("div");
      row.className = "drawer-item";

      const top = document.createElement("div");
      top.className = "drawer-item-top";

      const title = document.createElement("p");
      title.className = "drawer-item-title";
      title.textContent = item.name;

      const unit = document.createElement("span");
      unit.className = "drawer-item-unit tabular";
      unit.textContent = `${formatRub(item.price)} / шт.`;

      top.append(title, unit);

      const bottom = document.createElement("div");
      bottom.className = "drawer-item-bottom";

      const controls = document.createElement("div");
      controls.className = "qty-control";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "qty-btn";
      minusBtn.textContent = "−";
      minusBtn.setAttribute("aria-label", `Убрать 1: ${item.name}`);
      minusBtn.addEventListener("click", () => updateQty(item.id, -1));

      const qtyVal = document.createElement("span");
      qtyVal.className = "qty-value tabular";
      qtyVal.textContent = String(qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "qty-btn";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Добавить 1: ${item.name}`);
      plusBtn.addEventListener("click", () => updateQty(item.id, 1));

      controls.append(minusBtn, qtyVal, plusBtn);

      const sub = document.createElement("span");
      sub.className = "drawer-item-subtotal tabular";
      sub.textContent = formatRub(subtotal);

      bottom.append(controls, sub);
      row.append(top, bottom);
      drawerBody.appendChild(row);
    });
  }

  function openDrawer() {
    orderDrawer.hidden = false;
    drawerBackdrop.hidden = false;
    openDrawerBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    closeDrawerBtn.focus();
  }

  function closeDrawer() {
    orderDrawer.hidden = true;
    drawerBackdrop.hidden = true;
    openDrawerBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    openDrawerBtn.focus();
  }

  function updateLiveStatus() {
    const pill = document.getElementById("liveStatusPill");
    const statusText = document.getElementById("liveStatusText");
    const contactNote = document.getElementById("contactLiveNote");
    const folioNote = document.getElementById("folioClockNote");

    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat("ru-RU", {
        timeZone: "Asia/Yekaterinburg",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
      const parts = formatter.formatToParts(now);
      const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
      const minute = Number(parts.find((p) => p.type === "minute")?.value || 0);
      const timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
      const minutesNow = hour * 60 + minute;
      const isOpen = minutesNow >= 8 * 60 && minutesNow < 22 * 60;

      if (pill && statusText) {
        pill.classList.toggle("is-closed", !isOpen);
        statusText.textContent = isOpen
          ? `Сейчас открыто · до 22:00 (в Челябинске ${timeStr})`
          : `Сейчас закрыто · откроется в 08:00 (в Челябинске ${timeStr})`;
      }
      if (contactNote) {
        contactNote.textContent = isOpen
          ? `Сейчас открыто (${timeStr}, Челябинск)`
          : `Сейчас закрыто (${timeStr}, Челябинск)`;
      }
      if (folioNote) {
        folioNote.textContent = `В Челябинске сейчас ${timeStr} · UTC+5`;
      }
    } catch {
      if (statusText) {
        statusText.textContent = "Ежедневно с 08:00 до 22:00";
      }
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.category || "all";
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderMenu();
    });
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    clearSearchBtn.hidden = state.query.length === 0;
    renderMenu();
  });

  clearSearchBtn.addEventListener("click", () => {
    state.query = "";
    searchInput.value = "";
    clearSearchBtn.hidden = true;
    renderMenu();
    searchInput.focus();
  });

  resetFilterBtn.addEventListener("click", () => {
    state.category = "all";
    state.query = "";
    searchInput.value = "";
    clearSearchBtn.hidden = true;
    tabButtons.forEach((b) => {
      const active = b.dataset.category === "all";
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    renderMenu();
  });

  openDrawerBtn.addEventListener("click", openDrawer);
  openDrawerFromStrip.addEventListener("click", openDrawer);
  openDrawerFromContacts.addEventListener("click", openDrawer);
  closeDrawerBtn.addEventListener("click", closeDrawer);
  drawerBackdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !orderDrawer.hidden) {
      closeDrawer();
    }
  });

  copyOrderBtn.addEventListener("click", () => {
    const entries = getOrderEntries();
    if (entries.length === 0) {
      showToast("Сначала добавьте блюда в лист заказа");
      return;
    }
    const totalSum = entries.reduce((sum, entry) => sum + entry.subtotal, 0);
    const lines = [
      "Лист заказа — Шмульберк (Челябинск):",
      ...entries.map(
        ({ item, qty, subtotal }, i) =>
          `${i + 1}. ${item.name} × ${qty} = ${formatRub(subtotal)}`
      ),
      `Итого: ${formatRub(totalSum)}`
    ];
    copyText(lines.join("\n"), "Список заказа скопирован");
  });

  clearOrderBtn.addEventListener("click", () => {
    if (state.order.size === 0) {
      showToast("Лист заказа уже пуст");
      return;
    }
    state.order.clear();
    renderMenu();
    renderOrder();
    showToast("Лист заказа очищен");
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy") || "";
      const message = btn.getAttribute("data-toast") || "Скопировано";
      if (value) {
        copyText(value, message);
      }
    });
  });

  updateLiveStatus();
  window.setInterval(updateLiveStatus, 60000);
  renderMenu();
  renderOrder();
})();
