(() => {
  const PHONE_DISPLAY = "+7 966 777-58-50";
  const ADDRESS_TEXT = "Виноградный переулок, 8/1, Донская м-н, Центральный район, Сочи, Краснодарский край, 354068";

  const cards = Array.from(document.querySelectorAll(".service-card"));
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const searchInput = document.getElementById("service-search");
  const searchClearBtn = document.getElementById("search-clear");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");
  const counterEl = document.getElementById("services-counter");
  const emptyEl = document.getElementById("services-empty");

  const requestBarEl = document.getElementById("request-bar");
  const requestCountEl = document.getElementById("request-count");
  const requestTotalEl = document.getElementById("request-total");
  const requestListEl = document.getElementById("request-list");
  const copyRequestBtn = document.getElementById("copy-request-btn");
  const clearSelectionBtn = document.getElementById("clear-selection-btn");
  const toastEl = document.getElementById("toast");

  let activeCategory = "all";
  let searchQuery = "";
  let toastTimer = null;
  const selectedIds = new Set();

  const serviceById = new Map();
  cards.forEach((card) => {
    const id = card.dataset.id;
    serviceById.set(id, {
      id,
      category: card.dataset.category || "",
      name: card.dataset.name || "",
      price: card.dataset.price || "",
      amount: Number(card.dataset.amount || 0),
      card,
      btn: card.querySelector(".service-card__btn")
    });
  });

  function formatRub(amount) {
    return `${amount.toLocaleString("ru-RU")} ₽`;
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
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  async function copyText(text, toastMessage) {
    if (!text) return;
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
      showToast(toastMessage || "Скопировано");
    } catch {
      showToast("Не удалось скопировать");
    }
  }

  function applyFilters() {
    const query = searchQuery.trim().toLowerCase();
    let visibleCount = 0;

    serviceById.forEach((item) => {
      const matchesCategory = activeCategory === "all" || item.category === activeCategory;
      const matchesQuery = !query || item.name.toLowerCase().includes(query);
      const visible = matchesCategory && matchesQuery;
      item.card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    if (counterEl) {
      counterEl.textContent = `Показано: ${visibleCount} из ${serviceById.size}`;
    }
    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
    if (searchClearBtn) {
      searchClearBtn.hidden = query.length === 0;
    }
  }

  function renderRequestBar() {
    const selectedItems = [];
    let totalAmount = 0;

    serviceById.forEach((item) => {
      const isSelected = selectedIds.has(item.id);
      item.card.classList.toggle("is-selected", isSelected);
      if (item.btn) {
        item.btn.setAttribute("aria-pressed", String(isSelected));
        item.btn.textContent = isSelected ? "Выбрано" : "Выбрать";
      }
      if (isSelected) {
        selectedItems.push(item);
        totalAmount += item.amount;
      }
    });

    const hasItems = selectedItems.length > 0;
    if (requestBarEl) {
      requestBarEl.hidden = !hasItems;
    }
    document.body.classList.toggle("has-request-bar", hasItems);

    if (!hasItems) {
      if (requestListEl) requestListEl.innerHTML = "";
      return;
    }

    if (requestCountEl) {
      requestCountEl.textContent = pluralizeServices(selectedItems.length);
    }
    if (requestTotalEl) {
      requestTotalEl.textContent = `от ${formatRub(totalAmount)}`;
    }

    if (requestListEl) {
      requestListEl.innerHTML = "";
      selectedItems.forEach((item) => {
        const chip = document.createElement("span");
        chip.className = "request-chip";

        const label = document.createElement("span");
        label.textContent = `${item.name} (${item.price})`;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.setAttribute("aria-label", `Убрать ${item.name}`);
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          selectedIds.delete(item.id);
          renderRequestBar();
        });

        chip.appendChild(label);
        chip.appendChild(removeBtn);
        requestListEl.appendChild(chip);
      });
    }
  }

  function toggleService(id) {
    if (!serviceById.has(id)) return;
    if (selectedIds.has(id)) {
      selectedIds.delete(id);
    } else {
      selectedIds.add(id);
    }
    renderRequestBar();
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.category || "all";
      tabButtons.forEach((tab) => {
        const active = tab === btn;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value;
      applyFilters();
    });
  }

  if (searchClearBtn && searchInput) {
    searchClearBtn.addEventListener("click", () => {
      searchQuery = "";
      searchInput.value = "";
      searchInput.focus();
      applyFilters();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      activeCategory = "all";
      searchQuery = "";
      if (searchInput) searchInput.value = "";
      tabButtons.forEach((tab) => {
        const isAll = tab.dataset.category === "all";
        tab.classList.toggle("is-active", isAll);
        tab.setAttribute("aria-selected", String(isAll));
      });
      applyFilters();
    });
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      toggleService(card.dataset.id);
    });
  });

  if (clearSelectionBtn) {
    clearSelectionBtn.addEventListener("click", () => {
      selectedIds.clear();
      renderRequestBar();
      showToast("Список очищен");
    });
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener("click", () => {
      const lines = ["Заявка в автосервис Гортопавто (Сочи):"];
      let total = 0;
      let idx = 1;
      serviceById.forEach((item) => {
        if (selectedIds.has(item.id)) {
          lines.push(`${idx}. ${item.name} — ${item.price}`);
          total += item.amount;
          idx += 1;
        }
      });
      lines.push(`Итого: от ${formatRub(total)}`);
      lines.push(`Телефон: ${PHONE_DISPLAY}`);
      lines.push(`Адрес: ${ADDRESS_TEXT}`);
      copyText(lines.join("\n"), "Список услуг скопирован");
    });
  }

  document.querySelectorAll("[data-copy]").forEach((el) => {
    el.addEventListener("click", () => {
      copyText(el.dataset.copy, el.dataset.toast || "Скопировано");
    });
  });

  applyFilters();
  renderRequestBar();
})();
