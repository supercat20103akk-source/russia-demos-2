(() => {
  const SERVICES = [
    {
      id: "fur-restyling",
      category: "fur",
      categoryLabel: "Мех и реставрация",
      name: "Перекрой шубы — новая жизнь любимой вещи",
      price: "от 10 000 ₽",
      minPrice: 10000,
      maxPrice: null,
      isRange: true,
    },
    {
      id: "dress-lining",
      category: "tailoring",
      categoryLabel: "Пошив и подгонка",
      name: "Индивидуальный пошив платья или сарафана с подкладкой",
      price: "7 000 ₽",
      minPrice: 7000,
      maxPrice: 7000,
      isRange: false,
    },
    {
      id: "jacket-bespoke",
      category: "tailoring",
      categoryLabel: "Пошив и подгонка",
      name: "Жакет по меркам с подкладкой",
      price: "8 000 – 10 000 ₽",
      minPrice: 8000,
      maxPrice: 10000,
      isRange: true,
    },
    {
      id: "coat-bespoke",
      category: "tailoring",
      categoryLabel: "Пошив и подгонка",
      name: "Пошив пальто по индивидуальным меркам",
      price: "15 000 – 20 000 ₽",
      minPrice: 15000,
      maxPrice: 20000,
      isRange: true,
    },
    {
      id: "fur-pocket",
      category: "fur",
      categoryLabel: "Мех и реставрация",
      name: "Реставрация кармана шубы",
      price: "1 000 ₽",
      minPrice: 1000,
      maxPrice: 1000,
      isRange: false,
    },
    {
      id: "fur-sleeve",
      category: "fur",
      categoryLabel: "Мех и реставрация",
      name: "Реставрация рукава мехового изделия",
      price: "1 200 – 2 500 ₽",
      minPrice: 1200,
      maxPrice: 2500,
      isRange: true,
    },
    {
      id: "fur-hood",
      category: "fur",
      categoryLabel: "Мех и реставрация",
      name: "Пошив капюшона для мехового изделия",
      price: "5 000 ₽",
      minPrice: 5000,
      maxPrice: 5000,
      isRange: false,
    },
    {
      id: "hem-pants",
      category: "tailoring",
      categoryLabel: "Пошив и подгонка",
      name: "Укоротить джинсы или брюки",
      price: "от 750 ₽",
      minPrice: 750,
      maxPrice: null,
      isRange: true,
    },
    {
      id: "zipper-pants",
      category: "tailoring",
      categoryLabel: "Пошив и подгонка",
      name: "Замена молнии на джинсах и брюках",
      price: "от 800 ₽",
      minPrice: 800,
      maxPrice: null,
      isRange: true,
    },
  ];

  const WHATSAPP_BASE = "https://wa.me/79224794423";
  const servicesGrid = document.getElementById("services-grid");
  const catalogEmpty = document.getElementById("catalog-empty");
  const searchInput = document.getElementById("service-search");
  const clearSearchBtn = document.getElementById("clear-search");
  const resetFiltersBtn = document.getElementById("reset-filters");
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));

  const calcBar = document.getElementById("calc-bar");
  const calcCount = document.getElementById("calc-count");
  const calcTotal = document.getElementById("calc-total");
  const calcItems = document.getElementById("calc-items");
  const calcCopyBtn = document.getElementById("calc-copy-btn");
  const calcClearBtn = document.getElementById("calc-clear-btn");
  const calcWa = document.getElementById("calc-wa");
  const calcTg = document.getElementById("calc-tg");
  const calcVk = document.getElementById("calc-vk");
  const calcMax = document.getElementById("calc-max");

  const statusEl = document.getElementById("live-status");
  const statusLabel = statusEl ? statusEl.querySelector(".status-pill__label") : null;
  const toastEl = document.getElementById("toast");

  let activeTab = "all";
  let searchQuery = "";
  const selectedIds = new Set();
  let toastTimer = null;

  function formatRub(amount) {
    return `${amount.toLocaleString("ru-RU")} ₽`;
  }

  function pluralServices(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} услуга`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} услуги`;
    return `${count} услуг`;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  async function copyText(text, toastMessage) {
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
      if (toastMessage) showToast(toastMessage);
    } catch {
      showToast("Не удалось скопировать текст");
    }
  }

  function updateLiveStatus() {
    if (!statusEl || !statusLabel) return;
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Yekaterinburg",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const parts = formatter.formatToParts(new Date());
      const rawHour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
      const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
      const hour = rawHour === 24 ? 0 : rawHour;
      const totalMinutes = hour * 60 + minute;
      const isOpen = totalMinutes >= 10 * 60 && totalMinutes < 20 * 60;

      statusEl.classList.toggle("is-open", isOpen);
      statusEl.classList.toggle("is-closed", !isOpen);
      statusLabel.textContent = isOpen
        ? "Сейчас открыто · 10:00–20:00"
        : "Сейчас закрыто · 10:00–20:00";
    } catch {
      statusLabel.textContent = "Ежедневно с 10:00 до 20:00";
    }
  }

  function getFilteredServices() {
    const q = searchQuery.trim().toLowerCase();
    return SERVICES.filter((service) => {
      const matchesTab = activeTab === "all" || service.category === activeTab;
      const matchesQuery =
        !q ||
        service.name.toLowerCase().includes(q) ||
        service.categoryLabel.toLowerCase().includes(q) ||
        service.price.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }

  function renderServices() {
    if (!servicesGrid) return;
    const filtered = getFilteredServices();
    servicesGrid.innerHTML = "";

    if (catalogEmpty) {
      catalogEmpty.hidden = filtered.length > 0;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((service) => {
      const isSelected = selectedIds.has(service.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `service-card${isSelected ? " is-selected" : ""}`;
      card.setAttribute("aria-pressed", String(isSelected));
      card.dataset.serviceId = service.id;

      card.innerHTML = `
        <div class="service-card__head">
          <span class="service-card__category">${service.categoryLabel}</span>
          <span class="service-card__check" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
        </div>
        <h3 class="service-card__title">${service.name}</h3>
        <div class="service-card__foot">
          <span class="service-card__price mono-num">${service.price}</span>
          <span class="service-card__action">${isSelected ? "В расчёте" : "Добавить"}</span>
        </div>
      `;

      card.addEventListener("click", () => {
        if (selectedIds.has(service.id)) {
          selectedIds.delete(service.id);
        } else {
          selectedIds.add(service.id);
        }
        renderServices();
        updateCalcBar();
      });

      fragment.appendChild(card);
    });

    servicesGrid.appendChild(fragment);
  }

  function buildOrderSummary() {
    const chosen = SERVICES.filter((service) => selectedIds.has(service.id));
    if (!chosen.length) {
      return { chosen, totalText: "0 ₽", message: "" };
    }

    let minSum = 0;
    let hasRange = false;

    chosen.forEach((item) => {
      minSum += item.minPrice;
      if (item.isRange || item.maxPrice === null || item.maxPrice !== item.minPrice) {
        hasRange = true;
      }
    });

    const totalText = hasRange ? `от ${formatRub(minSum)}` : formatRub(minSum);
    const lines = [
      "Здравствуйте! Хочу уточнить заказ в «Ателье Самшит»:",
      ...chosen.map((item) => `- ${item.name} (${item.price})`),
      `Ориентировочно: ${totalText}`,
    ];

    return {
      chosen,
      totalText,
      message: lines.join("\n"),
    };
  }

  function updateCalcBar() {
    if (!calcBar) return;
    const { chosen, totalText, message } = buildOrderSummary();
    const hasItems = chosen.length > 0;

    calcBar.hidden = !hasItems;
    document.body.classList.toggle("has-calc-bar", hasItems);

    if (!hasItems) return;

    if (calcCount) calcCount.textContent = pluralServices(chosen.length);
    if (calcTotal) calcTotal.textContent = totalText;
    if (calcItems) {
      calcItems.textContent = chosen.map((item) => item.name).join(" · ");
    }
    if (calcWa) {
      calcWa.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
    }
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab || "all";
      tabButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      renderServices();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      if (clearSearchBtn) {
        clearSearchBtn.hidden = searchQuery.length === 0;
      }
      renderServices();
    });
  }

  if (clearSearchBtn && searchInput) {
    clearSearchBtn.addEventListener("click", () => {
      searchQuery = "";
      searchInput.value = "";
      clearSearchBtn.hidden = true;
      searchInput.focus();
      renderServices();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      activeTab = "all";
      searchQuery = "";
      if (searchInput) searchInput.value = "";
      if (clearSearchBtn) clearSearchBtn.hidden = true;
      tabButtons.forEach((item) => {
        const active = item.dataset.tab === "all";
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      renderServices();
    });
  }

  if (calcClearBtn) {
    calcClearBtn.addEventListener("click", () => {
      selectedIds.clear();
      renderServices();
      updateCalcBar();
    });
  }

  if (calcCopyBtn) {
    calcCopyBtn.addEventListener("click", () => {
      const { message } = buildOrderSummary();
      if (message) {
        copyText(message, "Расчёт заказа скопирован");
      }
    });
  }

  [
    [calcTg, "Список услуг скопирован для Telegram"],
    [calcVk, "Список услуг скопирован для ВКонтакте"],
    [calcMax, "Список услуг скопирован для MAX"],
  ].forEach(([el, label]) => {
    if (!el) return;
    el.addEventListener("click", () => {
      const { message } = buildOrderSummary();
      if (message) {
        copyText(message, label);
      }
    });
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy");
      const label = btn.getAttribute("data-copy-label") || "Скопировано";
      if (value) {
        copyText(value, label);
      }
    });
  });

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  renderServices();
  updateCalcBar();
})();
