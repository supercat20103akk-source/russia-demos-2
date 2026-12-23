(() => {
  const SERVICES = [
    {
      id: 1,
      name: "Консультация специалиста",
      price: "Бесплатно",
      amount: 0,
      isFrom: false,
      isFree: true,
      category: "diag",
      categoryLabel: "Диагностика и ремонт"
    },
    {
      id: 2,
      name: "Компьютерная диагностика",
      price: "от 800 ₽",
      amount: 800,
      isFrom: true,
      isFree: false,
      category: "diag",
      categoryLabel: "Диагностика и ремонт"
    },
    {
      id: 3,
      name: "Замена амортизаторов",
      price: "от 1 100 ₽",
      amount: 1100,
      isFrom: true,
      isFree: false,
      category: "diag",
      categoryLabel: "Диагностика и ремонт"
    },
    {
      id: 4,
      name: "Замена тормозных колодок",
      price: "от 800 ₽",
      amount: 800,
      isFrom: true,
      isFree: false,
      category: "diag",
      categoryLabel: "Диагностика и ремонт"
    },
    {
      id: 5,
      name: "Замена масла и масляного фильтра",
      price: "от 650 ₽",
      amount: 650,
      isFrom: true,
      isFree: false,
      category: "to",
      categoryLabel: "ТО и масла"
    },
    {
      id: 6,
      name: "Замена рычага",
      price: "от 800 ₽",
      amount: 800,
      isFrom: true,
      isFree: false,
      category: "diag",
      categoryLabel: "Диагностика и ремонт"
    },
    {
      id: 7,
      name: "Замена ГРМ",
      price: "от 4 000 ₽",
      amount: 4000,
      isFrom: true,
      isFree: false,
      category: "to",
      categoryLabel: "ТО и масла"
    },
    {
      id: 8,
      name: "Замена моторнога масла и фильтра",
      price: "от 1 600 ₽",
      amount: 1600,
      isFrom: true,
      isFree: false,
      category: "to",
      categoryLabel: "ТО и масла"
    },
    {
      id: 9,
      name: "Замена воздушного фильтра",
      price: "от 400 ₽",
      amount: 400,
      isFrom: true,
      isFree: false,
      category: "to",
      categoryLabel: "ТО и масла"
    },
    {
      id: 10,
      name: "Замена салонного фильтра",
      price: "от 400 ₽",
      amount: 400,
      isFrom: true,
      isFree: false,
      category: "to",
      categoryLabel: "ТО и масла"
    },
    {
      id: 11,
      name: "Диагностика ходовой",
      price: "от 1 500 ₽",
      amount: 1500,
      isFrom: true,
      isFree: false,
      category: "diag",
      categoryLabel: "Диагностика и ремонт"
    },
    {
      id: 12,
      name: "Двухфазная мойка кузова",
      price: "от 1 100 ₽",
      amount: 1100,
      isFrom: true,
      isFree: false,
      category: "wash",
      categoryLabel: "Мойка"
    },
    {
      id: 13,
      name: "Диагностика компьютерная",
      price: "от 1 500 ₽",
      amount: 1500,
      isFrom: true,
      isFree: false,
      category: "diag",
      categoryLabel: "Диагностика и ремонт"
    },
    {
      id: 14,
      name: "Замена передних тормозных колодок",
      price: "от 2 000 ₽",
      amount: 2000,
      isFrom: true,
      isFree: false,
      category: "diag",
      categoryLabel: "Диагностика и ремонт"
    }
  ];

  const selectedIds = new Set();
  let activeTab = "all";
  let searchQuery = "";
  let toastTimer = null;

  const gridEl = document.getElementById("services-grid");
  const counterEl = document.getElementById("services-counter");
  const emptyEl = document.getElementById("services-empty");
  const searchInput = document.getElementById("service-search");
  const searchClearBtn = document.getElementById("search-clear");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");
  const tabButtons = document.querySelectorAll("[data-tab]");

  const requestBarEl = document.getElementById("request-bar");
  const requestCountEl = document.getElementById("request-count");
  const requestTotalEl = document.getElementById("request-total");
  const requestListEl = document.getElementById("request-list");
  const copyRequestBtn = document.getElementById("copy-request-btn");
  const sendWhatsappBtn = document.getElementById("send-whatsapp-btn");
  const sendTelegramBtn = document.getElementById("send-telegram-btn");
  const sendVkBtn = document.getElementById("send-vk-btn");
  const clearSelectionBtn = document.getElementById("clear-selection-btn");

  const toastEl = document.getElementById("toast");
  const liveStatusEl = document.getElementById("live-status");
  const liveStatusTextEl = document.getElementById("live-status-text");

  function formatRub(num) {
    return `${num.toLocaleString("ru-RU")} ₽`;
  }

  function pluralizeServices(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) {
      return `${count} услуга`;
    }
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      return `${count} услуги`;
    }
    return `${count} услуг`;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }

    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function updateLiveStatus() {
    if (!liveStatusEl || !liveStatusTextEl) return;
    try {
      const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Volgograd",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      });
      const parts = formatter.formatToParts(new Date());
      const hourPart = parts.find((p) => p.type === "hour");
      const minutePart = parts.find((p) => p.type === "minute");
      const hour = Number(hourPart ? hourPart.value : 0);
      const minute = Number(minutePart ? minutePart.value : 0);
      const totalMinutes = hour * 60 + minute;
      const isOpen = totalMinutes >= 9 * 60 && totalMinutes < 20 * 60;
      const timeLabel = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

      liveStatusEl.classList.toggle("is-closed", !isOpen);
      liveStatusTextEl.textContent = isOpen
        ? `Открыто сейчас · до 20:00 (${timeLabel})`
        : `Закрыто сейчас · 09:00–20:00 (${timeLabel})`;
    } catch (_) {
      liveStatusEl.classList.remove("is-closed");
      liveStatusTextEl.textContent = "Ежедневно с 09:00 до 20:00";
    }
  }

  function buildRequestSummary() {
    const selected = SERVICES.filter((item) => selectedIds.has(item.id));
    const totalAmount = selected.reduce((sum, item) => sum + item.amount, 0);
    const hasFrom = selected.some((item) => item.isFrom);
    const totalLabel = totalAmount === 0
      ? "0 ₽"
      : (hasFrom ? `от ${formatRub(totalAmount)}` : formatRub(totalAmount));

    const lines = [
      "Заявка в Ren-service (Волгоград, Улица Чапаева, 28, 1 этаж):",
      ...selected.map((item, idx) => `${idx + 1}. ${item.name} — ${item.price}`),
      `Ориентировочно: ${totalLabel}`
    ];

    return {
      selected,
      totalLabel,
      text: lines.join("\n")
    };
  }

  function renderRequestBar() {
    if (!requestBarEl) return;
    if (selectedIds.size === 0) {
      requestBarEl.hidden = true;
      document.body.classList.remove("has-request-bar");
      if (sendWhatsappBtn) {
        sendWhatsappBtn.href = "https://wa.me/79044022333";
      }
      return;
    }

    const { selected, totalLabel, text } = buildRequestSummary();
    requestCountEl.textContent = pluralizeServices(selected.length);
    requestTotalEl.textContent = totalLabel;
    requestListEl.textContent = selected.map((item) => item.name).join(" · ");
    if (sendWhatsappBtn) {
      sendWhatsappBtn.href = `https://wa.me/79044022333?text=${encodeURIComponent(text)}`;
    }
    requestBarEl.hidden = false;
    document.body.classList.add("has-request-bar");
  }

  function renderServices() {
    if (!gridEl) return;
    const normalized = searchQuery.trim().toLowerCase();
    const filtered = SERVICES.filter((service) => {
      const matchesTab = activeTab === "all" || service.category === activeTab;
      if (!matchesTab) return false;
      if (!normalized) return true;
      return (
        service.name.toLowerCase().includes(normalized) ||
        service.price.toLowerCase().includes(normalized) ||
        service.categoryLabel.toLowerCase().includes(normalized)
      );
    });

    counterEl.textContent = `Показано: ${filtered.length} из ${SERVICES.length}`;
    if (searchClearBtn) {
      searchClearBtn.hidden = normalized.length === 0;
    }
    if (emptyEl) {
      emptyEl.hidden = filtered.length > 0;
    }
    gridEl.innerHTML = "";

    filtered.forEach((service) => {
      const isSelected = selectedIds.has(service.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `service-card${isSelected ? " is-selected" : ""}`;
      card.setAttribute("role", "listitem");
      card.setAttribute("aria-pressed", String(isSelected));
      card.dataset.id = String(service.id);

      const top = document.createElement("div");
      top.className = "service-card__top";

      const meta = document.createElement("div");
      meta.className = "service-card__meta";

      const num = document.createElement("span");
      num.className = "service-card__num";
      num.textContent = String(service.id).padStart(2, "0");

      const cat = document.createElement("span");
      cat.className = "service-card__cat";
      cat.textContent = service.categoryLabel;

      meta.append(num, cat);

      const check = document.createElement("span");
      check.className = "service-card__check";
      check.textContent = isSelected ? "В заявке" : "+ Выбрать";

      top.append(meta, check);

      const title = document.createElement("h3");
      title.className = "service-card__name";
      title.textContent = service.name;

      const bottom = document.createElement("div");
      bottom.className = "service-card__bottom";

      const priceLabel = document.createElement("span");
      priceLabel.className = "service-card__price-label";
      priceLabel.textContent = "Стоимость";

      const priceValue = document.createElement("span");
      priceValue.className = `service-card__price${service.isFree ? " is-free" : ""}`;
      priceValue.textContent = service.price;

      bottom.append(priceLabel, priceValue);
      card.append(top, title, bottom);

      card.addEventListener("click", () => {
        if (selectedIds.has(service.id)) {
          selectedIds.delete(service.id);
        } else {
          selectedIds.add(service.id);
        }
        renderServices();
        renderRequestBar();
      });

      gridEl.appendChild(card);
    });
  }

  function resetFilters() {
    activeTab = "all";
    searchQuery = "";
    if (searchInput) {
      searchInput.value = "";
    }
    tabButtons.forEach((btn) => {
      const isAll = btn.dataset.tab === "all";
      btn.classList.toggle("is-active", isAll);
      btn.setAttribute("aria-selected", String(isAll));
    });
    renderServices();
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab || "all";
      tabButtons.forEach((other) => {
        const isCurrent = other === btn;
        other.classList.toggle("is-active", isCurrent);
        other.setAttribute("aria-selected", String(isCurrent));
      });
      renderServices();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      renderServices();
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      searchQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      renderServices();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", resetFilters);
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener("click", async () => {
      if (selectedIds.size === 0) return;
      const { text } = buildRequestSummary();
      const copied = await copyToClipboard(text);
      showToast(copied ? "Текст заявки скопирован" : "Не удалось скопировать текст");
    });
  }

  [sendWhatsappBtn, sendTelegramBtn, sendVkBtn].forEach((linkBtn) => {
    if (!linkBtn) return;
    linkBtn.addEventListener("click", async () => {
      if (selectedIds.size === 0) return;
      const { text } = buildRequestSummary();
      const copied = await copyToClipboard(text);
      if (copied) {
        showToast("Текст заявки скопирован — вставьте его в чат");
      }
    });
  });

  if (clearSelectionBtn) {
    clearSelectionBtn.addEventListener("click", () => {
      selectedIds.clear();
      renderServices();
      renderRequestBar();
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      const toastMsg = btn.getAttribute("data-toast") || "Скопировано";
      if (!value) return;
      const copied = await copyToClipboard(value);
      showToast(copied ? toastMsg : "Не удалось скопировать");
    });
  });

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  renderServices();
  renderRequestBar();
})();
