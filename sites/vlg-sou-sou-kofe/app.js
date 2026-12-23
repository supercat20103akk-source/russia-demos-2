"use strict";

(() => {
  const SOURCE_URL = "https://2gis.ru/volgograd/firm/70000001029896540";
  const WHATSAPP_BASE = "https://wa.me/79275117004";
  const TELEGRAM_URL = "https://t.me/sosocoffee";

  const DESSERTS = [
    { id: "pavlova", name: "Пирожное Павлова", price: 390, icon: "crown" },
    { id: "blackberry-cheesecake", name: "Ежевичный с чизкейком", price: 420, icon: "berry" },
    { id: "profitrole", name: "Профитроль", price: 170, icon: "choux" },
    { id: "choco-banana", name: "Шоколад-банан", price: 420, icon: "slice" },
    { id: "carrot", name: "Морковный", price: 420, icon: "layer" },
    { id: "donut", name: "Пончик", price: 160, icon: "ring" }
  ];

  const PRAISE_TAGS = [
    "Кофе",
    "Десерты",
    "Сервис",
    "Персонал",
    "Торты",
    "Атмосфера",
    "Выпечка",
    "Завтрак"
  ];

  const REVIEWS = [
    {
      topic: "Сервис и напитки",
      isNote: false,
      text: "Посетительница отметила отзывчивость персонала: по её просьбе приготовили сладкий холодный чай, поддержали и угостили орешком."
    },
    {
      topic: "Атмосфера и еда",
      isNote: false,
      text: "Гость похвалил интерьер, работу администраторов, капучино, десерты, еду, наличие розеток, летнюю террасу и чистоту в уборных."
    },
    {
      topic: "Замечания по обслуживанию",
      isNote: true,
      text: "Посетитель пожаловался на долгое обслуживание, неубранную посуду, пыльные столы на улице и нехватку приборов."
    }
  ];

  const state = {
    sort: "default",
    cart: new Map()
  };

  const dessertById = new Map(DESSERTS.map((item) => [item.id, item]));
  const formatPrice = (value) => `${value.toLocaleString("ru-RU")} ₽`;

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = 0;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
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
      showToast("Не удалось скопировать автоматически");
    }
  }

  // Mobile navigation
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const nextOpen = mobileNav.hidden;
      mobileNav.hidden = !nextOpen;
      mobileMenuBtn.setAttribute("aria-expanded", String(nextOpen));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Live status for Europe/Volgograd (07:30-22:00)
  function updateLiveStatus() {
    const pillText = document.getElementById("liveStatusText");
    const pillDot = document.getElementById("liveStatusDot");
    const contactsBadge = document.getElementById("contactsLiveBadge");

    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Volgograd",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(new Date());

      const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
      const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
      const hh = String(hour).padStart(2, "0");
      const mm = String(minute).padStart(2, "0");
      const totalMinutes = hour * 60 + minute;

      const openMinutes = 7 * 60 + 30; // 07:30
      const closeMinutes = 22 * 60; // 22:00
      const isOpen = totalMinutes >= openMinutes && totalMinutes < closeMinutes;

      if (pillDot) {
        pillDot.classList.toggle("is-closed", !isOpen);
      }

      if (pillText) {
        pillText.textContent = isOpen
          ? `Открыто сейчас · Волгоград ${hh}:${mm} · до 22:00`
          : `Сейчас закрыто · Волгоград ${hh}:${mm} · откроется в 07:30`;
      }

      if (contactsBadge) {
        contactsBadge.textContent = isOpen
          ? `Открыто · ${hh}:${mm}`
          : `Закрыто · ${hh}:${mm}`;
      }
    } catch {
      if (pillText) {
        pillText.textContent = "Волгоград · Ежедневно с 07:30 до 22:00";
      }
    }
  }

  // Praise tags rendering
  function renderPraiseTags() {
    const grid = document.getElementById("praiseGrid");
    if (!grid) return;

    grid.innerHTML = "";
    PRAISE_TAGS.forEach((tag, idx) => {
      const li = document.createElement("li");
      li.className = "praise-item";

      const name = document.createElement("span");
      name.className = "praise-item__name";
      name.textContent = tag;

      const num = document.createElement("span");
      num.className = "praise-item__num tabular";
      num.textContent = String(idx + 1).padStart(2, "0");

      li.append(name, num);
      grid.appendChild(li);
    });
  }

  // Dessert geometric SVG emblems (no <img>, no emojis)
  function getDessertSvg(kind) {
    switch (kind) {
      case "crown":
        return `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M5 19C5 14.5 9 11 14 11C19 11 23 14.5 23 19H5Z" stroke="#2B1F19" stroke-width="1.6" stroke-linejoin="round"/>
          <circle cx="14" cy="8" r="2.2" fill="#8E3B46"/>
          <path d="M4 22H24" stroke="#C47B3E" stroke-width="1.6" stroke-linecap="round"/>
        </svg>`;
      case "berry":
        return `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M6 21L8.5 11.5H19.5L22 21H6Z" stroke="#2B1F19" stroke-width="1.6" stroke-linejoin="round"/>
          <circle cx="12" cy="8.5" r="2" fill="#8E3B46"/>
          <circle cx="16" cy="8.5" r="2" fill="#8E3B46"/>
          <path d="M7.5 16H20.5" stroke="#C47B3E" stroke-width="1.5"/>
        </svg>`;
      case "choux":
        return `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <ellipse cx="14" cy="17" rx="8.5" ry="5" stroke="#2B1F19" stroke-width="1.6"/>
          <path d="M8 14.5C9.5 10.5 18.5 10.5 20 14.5" stroke="#C47B3E" stroke-width="1.6" stroke-linecap="round"/>
          <circle cx="14" cy="8.5" r="1.8" fill="#8E3B46"/>
        </svg>`;
      case "slice":
        return `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M5 20L21 9L23 20H5Z" stroke="#2B1F19" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M10 17H22.3" stroke="#C47B3E" stroke-width="1.5"/>
          <circle cx="17" cy="13" r="1.6" fill="#8E3B46"/>
        </svg>`;
      case "layer":
        return `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="16" height="11" rx="2.5" stroke="#2B1F19" stroke-width="1.6"/>
          <path d="M6 15.5H22" stroke="#C47B3E" stroke-width="1.6"/>
          <path d="M14 6.5V9.5" stroke="#8E3B46" stroke-width="1.6" stroke-linecap="round"/>
        </svg>`;
      default:
        return `<svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="8.5" stroke="#2B1F19" stroke-width="1.6"/>
          <circle cx="14" cy="14" r="3" stroke="#C47B3E" stroke-width="1.6"/>
          <circle cx="18" cy="10" r="1.3" fill="#8E3B46"/>
        </svg>`;
    }
  }

  function getSortedDesserts() {
    const copy = [...DESSERTS];
    if (state.sort === "asc") {
      copy.sort((a, b) => a.price - b.price);
    } else if (state.sort === "desc") {
      copy.sort((a, b) => b.price - a.price);
    }
    return copy;
  }

  function renderDesserts() {
    const grid = document.getElementById("dessertsGrid");
    if (!grid) return;

    const items = getSortedDesserts();
    grid.innerHTML = "";

    items.forEach((item, index) => {
      const qty = state.cart.get(item.id) || 0;

      const card = document.createElement("article");
      card.className = `dessert-card${qty > 0 ? " is-selected" : ""}`;
      card.dataset.id = item.id;

      const top = document.createElement("div");
      const topRow = document.createElement("div");
      topRow.className = "dessert-card__top";

      const art = document.createElement("div");
      art.className = "dessert-card__art";
      art.innerHTML = getDessertSvg(item.icon);

      const idxLabel = document.createElement("span");
      idxLabel.className = "dessert-card__index tabular";
      idxLabel.textContent = `${String(index + 1).padStart(2, "0")} / 06`;

      topRow.append(art, idxLabel);

      const title = document.createElement("h3");
      title.className = "dessert-card__title";
      title.textContent = item.name;

      const src = document.createElement("p");
      src.className = "dessert-card__source";
      src.textContent = qty > 0
        ? `В листе заказа: ${qty} шт. (${formatPrice(qty * item.price)})`
        : "Позиция витрины из 2ГИС";

      top.append(topRow, title, src);

      const bottom = document.createElement("div");
      bottom.className = "dessert-card__bottom";

      const price = document.createElement("span");
      price.className = "dessert-card__price tabular";
      price.textContent = formatPrice(item.price);

      const stepper = document.createElement("div");
      stepper.className = "stepper";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "stepper-btn";
      minusBtn.textContent = "−";
      minusBtn.disabled = qty === 0;
      minusBtn.setAttribute("aria-label", `Уменьшить количество: ${item.name}`);
      minusBtn.addEventListener("click", () => updateCart(item.id, -1));

      const qtySpan = document.createElement("span");
      qtySpan.className = "stepper-qty tabular";
      qtySpan.textContent = String(qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "stepper-btn stepper-btn--plus";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Добавить в лист заказа: ${item.name}`);
      plusBtn.addEventListener("click", () => updateCart(item.id, 1));

      stepper.append(minusBtn, qtySpan, plusBtn);
      bottom.append(price, stepper);
      card.append(top, bottom);
      grid.appendChild(card);
    });
  }

  function renderReviews() {
    const grid = document.getElementById("reviewsGrid");
    if (!grid) return;

    grid.innerHTML = "";
    REVIEWS.forEach((review) => {
      const card = document.createElement("article");
      card.className = "review-card";

      const badge = document.createElement("span");
      badge.className = `review-card__topic${review.isNote ? " review-card__topic--note" : ""}`;
      badge.textContent = review.topic;

      const text = document.createElement("p");
      text.className = "review-card__text";
      text.textContent = review.text;

      const meta = document.createElement("div");
      meta.className = "review-card__meta";

      const label = document.createElement("span");
      label.textContent = "Пересказ отзыва";

      const link = document.createElement("a");
      link.href = SOURCE_URL;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Источник: 2ГИС";

      meta.append(label, link);
      card.append(badge, text, meta);
      grid.appendChild(card);
    });
  }

  function getCartSummary() {
    let totalQty = 0;
    let totalPrice = 0;
    const lines = [];

    DESSERTS.forEach((item) => {
      const qty = state.cart.get(item.id) || 0;
      if (qty > 0) {
        const lineSum = qty * item.price;
        totalQty += qty;
        totalPrice += lineSum;
        lines.push({ item, qty, lineSum });
      }
    });

    return { totalQty, totalPrice, lines };
  }

  function buildOrderText() {
    const { lines, totalPrice } = getCartSummary();
    if (lines.length === 0) {
      return "Здравствуйте! Подскажите, пожалуйста, какие десерты сейчас есть на витрине в «Соу соу кофе»?";
    }

    const body = lines
      .map(({ item, qty, lineSum }) => `• ${item.name} × ${qty} = ${formatPrice(lineSum)}`)
      .join("\n");

    return `Здравствуйте! Хочу уточнить наличие в «Соу соу кофе» (Волгоград, Улица Мира, 26):\n${body}\nИтого: ${formatPrice(totalPrice)}`;
  }

  function renderOrderState() {
    const { totalQty, totalPrice, lines } = getCartSummary();

    const headerBadge = document.getElementById("headerOrderCount");
    if (headerBadge) {
      headerBadge.textContent = String(totalQty);
    }

    const stripSummary = document.getElementById("stripSummaryText");
    if (stripSummary) {
      stripSummary.textContent = totalQty === 0
        ? "Пока пусто — выберите десерты выше"
        : `Выбрано позиций: ${totalQty} · Итого: ${formatPrice(totalPrice)}`;
    }

    const drawerTotal = document.getElementById("drawerTotalPrice");
    if (drawerTotal) {
      drawerTotal.textContent = formatPrice(totalPrice);
    }

    const waBtn = document.getElementById("drawerWhatsappBtn");
    if (waBtn) {
      waBtn.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(buildOrderText())}`;
    }

    const drawerBody = document.getElementById("drawerBody");
    if (!drawerBody) return;

    drawerBody.innerHTML = "";
    if (lines.length === 0) {
      const empty = document.createElement("div");
      empty.className = "drawer-empty";

      const title = document.createElement("h3");
      title.textContent = "Лист заказа пока пуст";

      const desc = document.createElement("p");
      desc.textContent = "Добавьте десерты из витрины кнопками «+» и «−», чтобы увидеть точную сумму и отправить список в WhatsApp или Telegram.";

      const goBtn = document.createElement("button");
      goBtn.type = "button";
      goBtn.className = "btn btn-primary";
      goBtn.textContent = "Перейти к витрине";
      goBtn.addEventListener("click", () => {
        closeDrawer();
        document.getElementById("desserts")?.scrollIntoView({ behavior: "smooth" });
      });

      empty.append(title, desc, goBtn);
      drawerBody.appendChild(empty);
      return;
    }

    lines.forEach(({ item, qty, lineSum }) => {
      const row = document.createElement("div");
      row.className = "drawer-item";

      const info = document.createElement("div");
      info.className = "drawer-item__info";

      const name = document.createElement("p");
      name.className = "drawer-item__name";
      name.textContent = item.name;

      const unit = document.createElement("span");
      unit.className = "drawer-item__unit tabular";
      unit.textContent = `${formatPrice(item.price)} за шт.`;

      info.append(name, unit);

      const right = document.createElement("div");
      right.className = "drawer-item__right";

      const sum = document.createElement("span");
      sum.className = "drawer-item__sum tabular";
      sum.textContent = formatPrice(lineSum);

      const stepper = document.createElement("div");
      stepper.className = "stepper";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "stepper-btn";
      minusBtn.textContent = "−";
      minusBtn.setAttribute("aria-label", `Убрать один ${item.name}`);
      minusBtn.addEventListener("click", () => updateCart(item.id, -1));

      const qtySpan = document.createElement("span");
      qtySpan.className = "stepper-qty tabular";
      qtySpan.textContent = String(qty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "stepper-btn stepper-btn--plus";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Добавить один ${item.name}`);
      plusBtn.addEventListener("click", () => updateCart(item.id, 1));

      stepper.append(minusBtn, qtySpan, plusBtn);
      right.append(sum, stepper);
      row.append(info, right);
      drawerBody.appendChild(row);
    });
  }

  function updateCart(id, delta) {
    if (!dessertById.has(id)) return;
    const current = state.cart.get(id) || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) {
      state.cart.delete(id);
    } else {
      state.cart.set(id, next);
    }
    renderDesserts();
    renderOrderState();
  }

  // Drawer open/close
  const drawer = document.getElementById("orderDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  let lastFocused = null;

  function openDrawer() {
    if (!drawer || !backdrop) return;
    lastFocused = document.activeElement;
    backdrop.hidden = false;
    drawer.hidden = false;
    document.body.classList.add("drawer-open");
    document.getElementById("closeDrawerBtn")?.focus();
  }

  function closeDrawer() {
    if (!drawer || !backdrop) return;
    backdrop.hidden = true;
    drawer.hidden = true;
    document.body.classList.remove("drawer-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  document.getElementById("openDrawerBtn")?.addEventListener("click", openDrawer);
  document.getElementById("heroOpenDrawerBtn")?.addEventListener("click", openDrawer);
  document.getElementById("stripOpenDrawerBtn")?.addEventListener("click", openDrawer);
  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer && !drawer.hidden) {
      closeDrawer();
    }
  });

  // Sort buttons
  document.querySelectorAll(".sort-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextSort = btn.dataset.sort || "default";
      state.sort = nextSort;
      document.querySelectorAll(".sort-btn").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      renderDesserts();
    });
  });

  // Drawer action buttons
  document.getElementById("drawerCopyBtn")?.addEventListener("click", () => {
    const { totalQty } = getCartSummary();
    if (totalQty === 0) {
      showToast("Добавьте хотя бы один десерт в лист заказа");
      return;
    }
    copyText(buildOrderText(), "Лист заказа скопирован в буфер");
  });

  document.getElementById("drawerTelegramBtn")?.addEventListener("click", () => {
    const { totalQty } = getCartSummary();
    if (totalQty > 0) {
      copyText(buildOrderText(), "Список скопирован — вставьте его в чат Telegram");
    }
  });

  document.getElementById("drawerClearBtn")?.addEventListener("click", () => {
    if (state.cart.size === 0) {
      showToast("Лист заказа уже пуст");
      return;
    }
    state.cart.clear();
    renderDesserts();
    renderOrderState();
    showToast("Лист заказа очищен");
  });

  // Copy buttons for address and phone
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.label || "Текст";
      if (value) {
        copyText(value, `${label} скопирован`);
      }
    });
  });

  // Initial render
  renderPraiseTags();
  renderDesserts();
  renderReviews();
  renderOrderState();
  updateLiveStatus();
  window.setInterval(updateLiveStatus, 30000);
})();
