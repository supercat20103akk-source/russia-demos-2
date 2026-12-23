(() => {
  const WHATSAPP_BASE = "https://wa.me/79832951864";
  const TELEGRAM_BASE = "https://t.me/+79832951864";

  const SERVICES = [
    {
      id: 1,
      name: "Сварочные работы, кузовные работы",
      price: "от 1 000 ₽",
      amount: 1000,
      isFrom: true
    },
    {
      id: 2,
      name: "Замена тормозных колодок (стоимость за пару)",
      price: "от 800 ₽",
      amount: 800,
      isFrom: true
    },
    {
      id: 3,
      name: "Замена стоек",
      price: "от 1 000 ₽",
      amount: 1000,
      isFrom: true
    },
    {
      id: 4,
      name: "Заправка кондиционера",
      price: "от 2 000 ₽",
      amount: 2000,
      isFrom: true
    },
    {
      id: 5,
      name: "Ремонт лобовых сколов и трещин",
      price: "от 500 ₽",
      amount: 500,
      isFrom: true
    },
    {
      id: 6,
      name: "Шиномонтаж",
      price: "от 1 200 ₽",
      amount: 1200,
      isFrom: true
    },
    {
      id: 7,
      name: "Сварочные работы",
      price: "от 1 000 ₽",
      amount: 1000,
      isFrom: true
    }
  ];

  const selectedIds = new Set();
  let searchQuery = "";
  let toastTimer = null;

  const gridEl = document.getElementById("services-grid");
  const counterEl = document.getElementById("services-counter");
  const emptyEl = document.getElementById("services-empty");
  const searchInput = document.getElementById("service-search");
  const searchClearBtn = document.getElementById("search-clear");
  const resetSearchBtn = document.getElementById("reset-search-btn");

  const requestBarEl = document.getElementById("request-bar");
  const requestCountEl = document.getElementById("request-count");
  const requestTotalEl = document.getElementById("request-total");
  const requestListEl = document.getElementById("request-list");
  const copyRequestBtn = document.getElementById("copy-request-btn");
  const sendWhatsappBtn = document.getElementById("send-whatsapp-btn");
  const sendTelegramBtn = document.getElementById("send-telegram-btn");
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
        timeZone: "Asia/Krasnoyarsk",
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
      const isOpen = totalMinutes >= 9 * 60 && totalMinutes < 21 * 60;
      const timeLabel = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

      liveStatusEl.classList.toggle("is-closed", !isOpen);
      liveStatusTextEl.textContent = isOpen
        ? `Открыто сейчас · до 21:00 (${timeLabel})`
        : `Закрыто сейчас · 09:00–21:00 (${timeLabel})`;
    } catch (_) {
      liveStatusEl.classList.remove("is-closed");
      liveStatusTextEl.textContent = "Ежедневно с 09:00 до 21:00";
    }
  }

  function buildRequestSummary() {
    const selected = SERVICES.filter((item) => selectedIds.has(item.id));
    const totalAmount = selected.reduce((sum, item) => sum + item.amount, 0);
    const hasPrefix = selected.some((item) => item.isFrom);
    const totalLabel = hasPrefix ? `от ${formatRub(totalAmount)}` : formatRub(totalAmount);

    const lines = [
      "Заявка в Автобокс (Красноярск, Парашютная улица, 15а ст7, 100 бокс):",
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
      if (sendWhatsappBtn) sendWhatsappBtn.href = WHATSAPP_BASE;
      if (sendTelegramBtn) sendTelegramBtn.href = TELEGRAM_BASE;
      return;
    }

    const { selected, totalLabel, text } = buildRequestSummary();
    requestCountEl.textContent = pluralizeServices(selected.length);
    requestTotalEl.textContent = totalLabel;
    requestListEl.textContent = selected.map((item) => item.name).join(" · ");
    if (sendWhatsappBtn) {
      sendWhatsappBtn.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(text)}`;
    }
    if (sendTelegramBtn) {
      sendTelegramBtn.href = TELEGRAM_BASE;
    }
    requestBarEl.hidden = false;
    document.body.classList.add("has-request-bar");
  }

  function renderServices() {
    if (!gridEl) return;
    const normalized = searchQuery.trim().toLowerCase();
    const filtered = SERVICES.filter((service) => {
      if (!normalized) return true;
      return (
        service.name.toLowerCase().includes(normalized) ||
        service.price.toLowerCase().includes(normalized)
      );
    });

    counterEl.textContent = `Показано: ${filtered.length} из ${SERVICES.length}`;
    searchClearBtn.hidden = normalized.length === 0;
    emptyEl.hidden = filtered.length > 0;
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

      const num = document.createElement("span");
      num.className = "service-card__num";
      num.textContent = String(service.id).padStart(2, "0");

      const check = document.createElement("span");
      check.className = "service-card__check";
      check.textContent = isSelected ? "В заявке" : "+ Выбрать";

      top.append(num, check);

      const title = document.createElement("h3");
      title.className = "service-card__name";
      title.textContent = service.name;

      const bottom = document.createElement("div");
      bottom.className = "service-card__bottom";

      const priceLabel = document.createElement("span");
      priceLabel.className = "service-card__price-label";
      priceLabel.textContent = "Стоимость";

      const priceValue = document.createElement("span");
      priceValue.className = "service-card__price";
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

  function resetSearch() {
    searchQuery = "";
    if (searchInput) {
      searchInput.value = "";
      searchInput.focus();
    }
    renderServices();
  }

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      renderServices();
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", resetSearch);
  }

  if (resetSearchBtn) {
    resetSearchBtn.addEventListener("click", resetSearch);
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener("click", async () => {
      if (selectedIds.size === 0) return;
      const { text } = buildRequestSummary();
      const copied = await copyToClipboard(text);
      showToast(copied ? "Список заявки скопирован" : "Не удалось скопировать список");
    });
  }

  [sendWhatsappBtn, sendTelegramBtn].forEach((linkBtn) => {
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
