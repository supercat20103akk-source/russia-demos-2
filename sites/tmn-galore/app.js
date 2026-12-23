"use strict";

(() => {
  const DISHES = [
    { id: "salmon-breakfast", name: "Завтрак с лососем", price: 460 },
    { id: "draniki-bacon", name: "Драники с беконом и муссом пармезан", price: 320 },
    { id: "draniki-shrimp", name: "Драники с креветкой и соусом дзадзики", price: 380 },
    { id: "buckwheat-chicken", name: "Гречневая с грибами, курицей и муссом пармезан", price: 400 },
    { id: "syrniki-classic", name: "Сырники классические", price: 400 },
    { id: "poke-shrimp", name: "Поке с креветками", price: 500 },
    { id: "poke-salmon", name: "Поке с лососем", price: 520 },
    { id: "tom-yam-shrimp", name: "Том ям с креветками", price: 700 }
  ];

  const byId = new Map(DISHES.map((dish) => [dish.id, dish]));
  const quantities = new Map();
  let searchQuery = "";

  const formatPrice = (amount) => `${amount.toLocaleString("ru-RU")} ₽`;

  const dishGrid = document.getElementById("dishGrid");
  const menuSearch = document.getElementById("menuSearch");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const resetMenuBtn = document.getElementById("resetMenuBtn");
  const menuEmpty = document.getElementById("menuEmpty");
  const menuCountLabel = document.getElementById("menuCountLabel");

  const headerOrderCount = document.getElementById("headerOrderCount");
  const inlineOrderSummary = document.getElementById("inlineOrderSummary");
  const inlineOrderTotal = document.getElementById("inlineOrderTotal");
  const floatingOrderBar = document.getElementById("floatingOrderBar");
  const floatingOrderCount = document.getElementById("floatingOrderCount");
  const floatingOrderTotal = document.getElementById("floatingOrderTotal");

  const openOrderBtn = document.getElementById("openOrderBtn");
  const floatingOrderBtn = document.getElementById("floatingOrderBtn");
  const closeOrderBtn = document.getElementById("closeOrderBtn");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const orderDrawer = document.getElementById("orderDrawer");
  const drawerBody = document.getElementById("drawerBody");
  const drawerTotal = document.getElementById("drawerTotal");
  const copyOrderBtn = document.getElementById("copyOrderBtn");

  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const toastEl = document.getElementById("toast");

  let toastTimer = 0;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2200);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      showToast(successMessage);
    } catch {
      showToast("Не удалось скопировать текст");
    }
  }

  function getOrderTotals() {
    let count = 0;
    let total = 0;
    const items = [];
    for (const dish of DISHES) {
      const qty = quantities.get(dish.id) || 0;
      if (qty > 0) {
        count += qty;
        total += qty * dish.price;
        items.push({ dish, qty, subtotal: qty * dish.price });
      }
    }
    return { count, total, items };
  }

  function changeQuantity(id, delta) {
    if (!byId.has(id)) return;
    const current = quantities.get(id) || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) {
      quantities.delete(id);
    } else {
      quantities.set(id, next);
    }
    renderMenu();
    renderOrderState();
  }

  function setQuantity(id, qty) {
    if (!byId.has(id)) return;
    if (qty <= 0) {
      quantities.delete(id);
    } else {
      quantities.set(id, qty);
    }
    renderMenu();
    renderOrderState();
  }

  function createDishCard(dish, index) {
    const qty = quantities.get(dish.id) || 0;
    const card = document.createElement("article");
    card.className = qty > 0 ? "dish-card is-selected" : "dish-card";

    const top = document.createElement("div");
    top.className = "dish-card__top";

    const titleWrap = document.createElement("div");
    const num = document.createElement("span");
    num.className = "dish-card__num tabular";
    num.textContent = String(index + 1).padStart(2, "0");

    const title = document.createElement("h3");
    title.className = "dish-card__name";
    title.textContent = dish.name;

    titleWrap.append(num, title);
    top.appendChild(titleWrap);

    const foot = document.createElement("div");
    foot.className = "dish-card__foot";

    const price = document.createElement("span");
    price.className = "dish-card__price tabular";
    price.textContent = formatPrice(dish.price);

    const stepper = document.createElement("div");
    stepper.className = "stepper";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "stepper__btn";
    minusBtn.textContent = "−";
    minusBtn.disabled = qty === 0;
    minusBtn.setAttribute("aria-label", `Убрать «${dish.name}»`);
    minusBtn.addEventListener("click", () => changeQuantity(dish.id, -1));

    const qtySpan = document.createElement("span");
    qtySpan.className = "stepper__qty tabular";
    qtySpan.textContent = String(qty);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "stepper__btn";
    plusBtn.textContent = "+";
    plusBtn.setAttribute("aria-label", `Добавить «${dish.name}»`);
    plusBtn.addEventListener("click", () => changeQuantity(dish.id, 1));

    stepper.append(minusBtn, qtySpan, plusBtn);
    foot.append(price, stepper);
    card.append(top, foot);
    return card;
  }

  function renderMenu() {
    if (!dishGrid) return;
    const normalized = searchQuery.trim().toLowerCase();
    const filtered = normalized
      ? DISHES.filter((dish) => dish.name.toLowerCase().includes(normalized))
      : DISHES;

    dishGrid.innerHTML = "";
    filtered.forEach((dish) => {
      const originalIndex = DISHES.indexOf(dish);
      dishGrid.appendChild(createDishCard(dish, originalIndex));
    });

    if (menuCountLabel) {
      menuCountLabel.textContent = `Показано ${filtered.length} из ${DISHES.length} блюд`;
    }
    if (menuEmpty) {
      menuEmpty.hidden = filtered.length > 0;
    }
    if (clearSearchBtn) {
      clearSearchBtn.hidden = searchQuery.length === 0;
    }
  }

  function renderDrawerBody(items) {
    if (!drawerBody) return;
    drawerBody.innerHTML = "";

    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "drawer-empty";
      empty.textContent = "Пока ничего не выбрано. Нажмите + напротив нужных блюд в меню.";
      drawerBody.appendChild(empty);
      return;
    }

    const list = document.createElement("ul");
    list.className = "drawer-items";

    items.forEach(({ dish, qty, subtotal }) => {
      const li = document.createElement("li");
      li.className = "drawer-item";

      const head = document.createElement("div");
      head.className = "drawer-item__head";

      const name = document.createElement("p");
      name.className = "drawer-item__name";
      name.textContent = dish.name;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "drawer-item__remove";
      removeBtn.textContent = "Удалить";
      removeBtn.addEventListener("click", () => setQuantity(dish.id, 0));

      head.append(name, removeBtn);

      const foot = document.createElement("div");
      foot.className = "drawer-item__foot";

      const stepper = document.createElement("div");
      stepper.className = "stepper";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "stepper__btn";
      minusBtn.textContent = "−";
      minusBtn.setAttribute("aria-label", `Уменьшить количество: ${dish.name}`);
      minusBtn.addEventListener("click", () => changeQuantity(dish.id, -1));

      const qtySpan = document.createElement("span");
      qtySpan.className = "stepper__qty tabular";
      qtySpan.textContent = String(qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "stepper__btn";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Увеличить количество: ${dish.name}`);
      plusBtn.addEventListener("click", () => changeQuantity(dish.id, 1));

      stepper.append(minusBtn, qtySpan, plusBtn);

      const sum = document.createElement("span");
      sum.className = "drawer-item__sum tabular";
      sum.textContent = formatPrice(subtotal);

      foot.append(stepper, sum);
      li.append(head, foot);
      list.appendChild(li);
    });

    drawerBody.appendChild(list);
  }

  function renderOrderState() {
    const { count, total, items } = getOrderTotals();

    if (headerOrderCount) headerOrderCount.textContent = String(count);
    if (drawerTotal) drawerTotal.textContent = formatPrice(total);

    if (inlineOrderSummary && inlineOrderTotal) {
      inlineOrderSummary.hidden = count === 0;
      inlineOrderTotal.textContent = formatPrice(total);
    }

    if (floatingOrderBar && floatingOrderCount && floatingOrderTotal) {
      floatingOrderBar.hidden = count === 0;
      floatingOrderCount.textContent = String(count);
      floatingOrderTotal.textContent = formatPrice(total);
    }

    renderDrawerBody(items);
  }

  function openDrawer() {
    if (!orderDrawer || !drawerBackdrop) return;
    drawerBackdrop.hidden = false;
    orderDrawer.hidden = false;
    document.body.style.overflow = "hidden";
    closeOrderBtn?.focus();
  }

  function closeDrawer() {
    if (!orderDrawer || !drawerBackdrop) return;
    drawerBackdrop.hidden = true;
    orderDrawer.hidden = true;
    document.body.style.overflow = "";
    openOrderBtn?.focus();
  }

  if (menuSearch) {
    menuSearch.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      renderMenu();
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      searchQuery = "";
      if (menuSearch) {
        menuSearch.value = "";
        menuSearch.focus();
      }
      renderMenu();
    });
  }

  if (resetMenuBtn) {
    resetMenuBtn.addEventListener("click", () => {
      searchQuery = "";
      if (menuSearch) menuSearch.value = "";
      renderMenu();
    });
  }

  openOrderBtn?.addEventListener("click", openDrawer);
  inlineOrderSummary?.addEventListener("click", openDrawer);
  floatingOrderBtn?.addEventListener("click", openDrawer);
  closeOrderBtn?.addEventListener("click", closeDrawer);
  drawerBackdrop?.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && orderDrawer && !orderDrawer.hidden) {
      closeDrawer();
    }
  });

  if (copyOrderBtn) {
    copyOrderBtn.addEventListener("click", () => {
      const { count, total, items } = getOrderTotals();
      if (count === 0) {
        showToast("Сначала добавьте блюда в лист заказа");
        return;
      }
      const lines = [
        "Galore (Тюмень, ул. Михаила Сперанского, 43):",
        ...items.map(({ dish, qty, subtotal }) => `- ${dish.name} × ${qty} = ${formatPrice(subtotal)}`),
        `Итого: ${formatPrice(total)}`
      ];
      copyText(lines.join("\n"), "Список заказа скопирован");
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy");
      const label = btn.getAttribute("data-toast-label") || "Скопировано";
      if (value) copyText(value, label);
    });
  });

  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileNav.hidden;
      mobileNav.hidden = !isOpen;
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  renderMenu();
  renderOrderState();
})();
