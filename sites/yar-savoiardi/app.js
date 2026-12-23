"use strict";

(() => {
  const SOURCE_URL = "https://2gis.ru/yaroslavl/firm/70000001048219559";
  const VK_URL = "https://vk.ru/savoiardi_cafe";
  const PHONE_DISPLAY = "+7 (4852) 60-95-00";
  const PHONE_RAW = "+74852609500";

  const PRAISE_TAGS = [
    { label: "Еда", icon: "plate" },
    { label: "Сервис", icon: "bell" },
    { label: "Персонал", icon: "smile" },
    { label: "Салаты", icon: "leaf" },
    { label: "Кофе", icon: "cup" },
    { label: "Подача", icon: "spark" },
    { label: "Десерты", icon: "cake" },
    { label: "Бизнес-ланч", icon: "clock" },
    { label: "Завтрак", icon: "sun" },
    { label: "Для детей", icon: "star" }
  ];

  const SCENARIOS = {
    breakfast: {
      tabId: "tab-breakfast",
      eyebrow: "Утро и кофейная пауза",
      title: "Завтраки и кофе в спокойной обстановке",
      description:
        "Гости отмечают вкусные завтраки, небанальный выбор блюд в меню, вкусный кофе и штрудель, а также уютный интерьер с еловыми веточками на столах.",
      factsTitle: "Что упоминают в отзывах",
      points: [
        "Вкусные завтраки и небанальный выбор блюд в меню",
        "Вкусный кофе и штрудель",
        "Стильный интерьер и еловые веточки на столах",
        "Быстрая подача и внимательное обслуживание"
      ],
      tags: ["Завтрак", "Кофе", "Десерты", "Подача"]
    },
    family: {
      tabId: "tab-family",
      eyebrow: "Визит с детьми и обед",
      title: "Семейный отдых рядом с Фёдоровским Собором",
      description:
        "В отзывах хвалят наличие детской комнаты и детского меню, чистоту, приветливых официантов, тактичное обслуживание и удобное расположение в 30 м от Фёдоровского Собора.",
      factsTitle: "Подтверждено гостями",
      points: [
        "Отдельная детская комната и детское меню",
        "Чистота в зале и приветливые, тактичные официанты",
        "Разнообразные блюда, салаты и бизнес-ланч",
        "Приятные цены по отзывам посетителей"
      ],
      tags: ["Для детей", "Персонал", "Сервис", "Салаты", "Бизнес-ланч"]
    },
    menu: {
      tabId: "tab-menu",
      eyebrow: "Перед визитом",
      title: "Узнать о меню и актуальном наличии блюд",
      description:
        "Актуальные позиции меню и точная стоимость блюд в карточке 2ГИС не опубликованы. Перед посещением уточните детали по телефону или в группе ВКонтакте SAVOIARDI.",
      factsTitle: "Прямые способы связи и оплаты",
      points: [
        "Телефон кафе: +7 (4852) 60-95-00 (ежедневно 09:00–23:00)",
        "Сообщество ВКонтакте: vk.ru/savoiardi_cafe",
        "Оплата картой, наличный расчёт, перевод с карты",
        "Оплата по QR-коду и сервис «Плати частями»"
      ],
      tags: ["Еда", "Кофе", "Десерты", "Завтрак"]
    }
  };

  const REVIEWS = [
    {
      topic: "Кофе и десерты",
      text: "Отмечают стильный интерьер, вкусный кофе и штрудель, а также уютную атмосферу с еловыми веточками на столах."
    },
    {
      topic: "Семейный отдых и меню",
      text: "Хвалят быструю подачу, приветливых официантов, чистоту, наличие детской комнаты и детского меню, а также разнообразные блюда и приятные цены."
    },
    {
      topic: "Завтраки и обслуживание",
      text: "Отмечают вкусные завтраки, небанальный выбор блюд в меню и внимательное, тактичное обслуживание."
    }
  ];

  // SVG icon helper (zero emojis)
  function getPraiseSvg(iconName) {
    const icons = {
      plate: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.5"/>',
      bell: '<path d="M4 17h16"/><path d="M6 17a6 6 0 0 1 12 0"/><path d="M12 8v3"/>',
      smile: '<circle cx="12" cy="12" r="8"/><path d="M9 14c.8 1.2 2 1.8 3 1.8s2.2-.6 3-1.8"/><path d="M9.5 10h.01M14.5 10h.01"/>',
      leaf: '<path d="M18 6C11 6 6 10.5 6 17c6.5 0 12-4.5 12-11Z"/><path d="M6 17l6-6"/>',
      cup: '<path d="M5 9h10v5a5 5 0 0 1-10 0V9Z"/><path d="M15 10h2a2 2 0 0 1 0 4h-2"/><path d="M4 19h12"/>',
      spark: '<path d="M12 4v4M12 16v4M4 12h4M16 12h4M6.8 6.8l2.5 2.5M14.7 14.7l2.5 2.5"/>',
      cake: '<path d="M4 14h16v5H4z"/><path d="M6 14v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/><path d="M12 5v4"/>',
      clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
      star: '<path d="M12 4l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.3l5-.7L12 4Z"/>'
    };
    const path = icons[iconName] || icons.plate;
    return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = 0;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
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

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-copy]");
    if (!trigger) return;
    const text = trigger.getAttribute("data-copy");
    const message = trigger.getAttribute("data-toast") || "Скопировано";
    if (text) {
      copyText(text, message);
    }
  });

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

  // Live status for Europe/Moscow (09:00-23:00 daily)
  function updateLiveStatus() {
    const pillText = document.getElementById("liveStatusText");
    const pillDot = document.getElementById("liveStatusDot");
    const contactsBadge = document.getElementById("contactsLiveBadge");

    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Moscow",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(new Date());

      const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
      const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
      const totalMinutes = hour * 60 + minute;
      const openMinutes = 9 * 60;
      const closeMinutes = 23 * 60;
      const isOpen = totalMinutes >= openMinutes && totalMinutes < closeMinutes;

      const hh = String(hour).padStart(2, "0");
      const mm = String(minute).padStart(2, "0");

      if (pillText) {
        pillText.textContent = isOpen
          ? `Сейчас открыто · до 23:00 (Ярославль ${hh}:${mm})`
          : `Сейчас закрыто · откроется в 09:00 (Ярославль ${hh}:${mm})`;
      }
      if (pillDot) {
        pillDot.classList.toggle("is-open", isOpen);
        pillDot.classList.toggle("is-closed", !isOpen);
      }
      if (contactsBadge) {
        contactsBadge.textContent = isOpen
          ? `Открыто до 23:00 · ${hh}:${mm}`
          : `Закрыто · с 09:00`;
        contactsBadge.classList.toggle("is-open", isOpen);
        contactsBadge.classList.toggle("is-closed", !isOpen);
      }
    } catch {
      if (pillText) {
        pillText.textContent = "Ярославль · Ежедневно с 09:00 до 23:00";
      }
    }
  }

  // Render 10 praise tags
  function renderPraise() {
    const grid = document.getElementById("praiseGrid");
    if (!grid) return;

    grid.innerHTML = PRAISE_TAGS.map(
      (item) => `
        <li class="praise-card">
          <span class="praise-icon">${getPraiseSvg(item.icon)}</span>
          <span class="praise-label">${item.label}</span>
        </li>
      `
    ).join("");
  }

  // Render scenario panel
  function renderScenario(key) {
    const wrap = document.getElementById("scenarioPanelWrap");
    const tabsContainer = document.getElementById("scenarioTabs");
    const data = SCENARIOS[key];
    if (!wrap || !data) return;

    if (tabsContainer) {
      tabsContainer.querySelectorAll(".scenario-tab").forEach((btn) => {
        const isActive = btn.getAttribute("data-scenario") === key;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
        btn.setAttribute("tabindex", isActive ? "0" : "-1");
      });
    }

    wrap.setAttribute("aria-labelledby", data.tabId);
    wrap.id = `panel-${key}`;

    const pointsHtml = data.points
      .map(
        (point) => `
          <li>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>${point}</span>
          </li>
        `
      )
      .join("");

    const tagsHtml = data.tags
      .map((tag) => `<span class="scenario-tag">${tag}</span>`)
      .join("");

    wrap.innerHTML = `
      <div class="scenario-panel">
        <div>
          <span class="scenario-panel__eyebrow">${data.eyebrow}</span>
          <h3 class="scenario-panel__title">${data.title}</h3>
          <p class="scenario-panel__desc">${data.description}</p>
          <div class="scenario-actions">
            <a href="tel:${PHONE_RAW}" class="btn btn-primary btn-sm tabular">Позвонить ${PHONE_DISPLAY}</a>
            <a href="${VK_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Написать в ВКонтакте</a>
            <button type="button" class="btn btn-ghost btn-sm" data-copy="${PHONE_DISPLAY}" data-toast="Телефон скопирован">Скопировать телефон</button>
          </div>
        </div>
        <div class="scenario-facts-box">
          <div>
            <p class="scenario-facts-title">${data.factsTitle}</p>
          </div>
          <ul class="scenario-points">${pointsHtml}</ul>
          <div class="scenario-tags">${tagsHtml}</div>
        </div>
      </div>
    `;
  }

  function initScenarios() {
    const tabsContainer = document.getElementById("scenarioTabs");
    if (!tabsContainer) return;

    const tabButtons = Array.from(tabsContainer.querySelectorAll(".scenario-tab"));

    tabButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-scenario");
        if (key) renderScenario(key);
      });

      btn.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const dir = event.key === "ArrowRight" ? 1 : -1;
        const nextBtn = tabButtons[(idx + dir + tabButtons.length) % tabButtons.length];
        const key = nextBtn.getAttribute("data-scenario");
        if (key) {
          renderScenario(key);
          nextBtn.focus();
        }
      });
    });

    renderScenario("breakfast");
  }

  // Render 3 verbatim reviews
  function renderReviews() {
    const grid = document.getElementById("reviewsGrid");
    if (!grid) return;

    grid.innerHTML = REVIEWS.map(
      (review) => `
        <article class="review-card">
          <div>
            <span class="review-topic">${review.topic}</span>
            <p class="review-text">${review.text}</p>
          </div>
          <div class="review-foot">
            <span>Пересказ отзыва посетителя</span>
            <a href="${SOURCE_URL}" target="_blank" rel="noopener noreferrer">Источник: 2ГИС</a>
          </div>
        </article>
      `
    ).join("");
  }

  // Init
  updateLiveStatus();
  window.setInterval(updateLiveStatus, 60000);
  renderPraise();
  initScenarios();
  renderReviews();
})();
