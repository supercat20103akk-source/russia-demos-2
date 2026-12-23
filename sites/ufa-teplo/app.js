"use strict";

(() => {
  const SCENARIOS = {
    breakfast: {
      tabId: "tab-breakfast",
      badge: "Утренний и дневной формат",
      heading: "Завтрак и авторский кофе с красивой подачей",
      desc: "По отзывам гостей, здесь выбирают японский омлет, блинчики, сырники и раф «Вишнёвая панакота», отмечая вкусную еду и красивую подачу блюд.",
      facts: [
        "Японский омлет, блинчики и сырники на завтрак",
        "Раф «Вишнёвая панакота», кофе и чай",
        "Красивая подача и внимательное обслуживание"
      ]
    },
    work: {
      tabId: "tab-work",
      badge: "Спокойный фокус в зале",
      heading: "Поработать за столом в уютной обстановке",
      desc: "Посетителям нравится уютная атмосфера с мягким зонированным светом, удобными креслами и розетками под столами.",
      facts: [
        "Розетки под столами для ноутбука и зарядки",
        "Удобные кресла и мягкий зонированный свет",
        "Кофе, чай и спокойная обстановка в центре Уфы"
      ]
    },
    friends: {
      tabId: "tab-friends",
      badge: "Живое общение и забота",
      heading: "Встреча с друзьями в Александровском пассаже",
      desc: "Гости отмечают классный интерьер и клиентоориентированность персонала — при небольшой задержке горячего блюда здесь могут угостить чаем с десертом.",
      facts: [
        "Классный интерьер в Александровском пассаже",
        "Клиентоориентированный и внимательный персонал",
        "Удобная оплата картой, по QR-коду, эл.кошельком или наличными"
      ]
    }
  };

  // Live open/closed status in Ufa timezone (Asia/Yekaterinburg, UTC+5)
  function updateUfaStatus() {
    const pill = document.getElementById("liveStatusPill");
    const statusText = document.getElementById("liveStatusText");
    const ufaTimeNote = document.getElementById("ufaTimeNote");
    const scenarioHint = document.getElementById("scenarioLiveHint");
    const contactsState = document.getElementById("contactsLiveState");

    let hour = 12;
    let minute = 0;
    let timeStr = "";

    try {
      const parts = new Intl.DateTimeFormat("ru-RU", {
        timeZone: "Asia/Yekaterinburg",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(new Date());

      const hPart = parts.find((p) => p.type === "hour");
      const mPart = parts.find((p) => p.type === "minute");
      hour = Number.parseInt(hPart ? hPart.value : "12", 10) % 24;
      minute = Number.parseInt(mPart ? mPart.value : "0", 10);
      timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    } catch {
      const now = new Date();
      const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes() + 300;
      const ufaMinutes = ((utcMinutes % 1440) + 1440) % 1440;
      hour = Math.floor(ufaMinutes / 60);
      minute = ufaMinutes % 60;
      timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    }

    const totalMinutes = hour * 60 + minute;
    const isOpen = totalMinutes >= 8 * 60 && totalMinutes < 22 * 60;

    if (pill && statusText) {
      pill.classList.toggle("is-open", isOpen);
      pill.classList.toggle("is-closed", !isOpen);
      statusText.textContent = isOpen
        ? `Сейчас открыто · Уфа ${timeStr} (до 22:00)`
        : `Сейчас закрыто · Уфа ${timeStr} (откроется в 08:00)`;
    }

    if (ufaTimeNote) {
      ufaTimeNote.textContent = isOpen
        ? `Сейчас в Уфе ${timeStr} — кофейня открыта`
        : `Сейчас в Уфе ${timeStr} — ждём с 08:00`;
    }

    if (scenarioHint) {
      scenarioHint.textContent = isOpen
        ? `Открыто сейчас в Уфе (${timeStr}) · до 22:00`
        : `Закрыто сейчас в Уфе (${timeStr}) · с 08:00`;
    }

    if (contactsState) {
      contactsState.textContent = isOpen
        ? `Сейчас открыто в Уфе (${timeStr}) · до 22:00`
        : `Сейчас закрыто в Уфе (${timeStr}) · откроется в 08:00`;
    }
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2400);
  }

  // Copy-to-clipboard with fallback
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } finally {
      document.body.removeChild(helper);
    }
    return ok;
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      const message = btn.getAttribute("data-toast") || "Скопировано";
      if (!value) return;
      try {
        await copyText(value);
        showToast(message);
      } catch {
        showToast("Не удалось скопировать");
      }
    });
  });

  // Mobile menu
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener("click", () => {
      const nextOpen = mobileNav.hidden;
      mobileNav.hidden = !nextOpen;
      mobileBtn.setAttribute("aria-expanded", String(nextOpen));
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileNav.hidden = true;
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Scenario Switcher
  const tabButtons = Array.from(document.querySelectorAll(".scenario-tab"));
  const panelEl = document.getElementById("scenarioPanel");
  const badgeEl = document.getElementById("scenarioBadge");
  const headingEl = document.getElementById("scenarioHeading");
  const descEl = document.getElementById("scenarioDesc");
  const factsEl = document.getElementById("scenarioFacts");

  function setScenario(key) {
    const data = SCENARIOS[key];
    if (!data) return;

    tabButtons.forEach((tab) => {
      const active = tab.getAttribute("data-scenario") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    if (panelEl) panelEl.setAttribute("aria-labelledby", data.tabId);
    if (badgeEl) badgeEl.textContent = data.badge;
    if (headingEl) headingEl.textContent = data.heading;
    if (descEl) descEl.textContent = data.desc;

    if (factsEl) {
      factsEl.replaceChildren(
        ...data.facts.map((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          return li;
        })
      );
    }
  }

  tabButtons.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      setScenario(tab.getAttribute("data-scenario"));
    });

    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const dir = event.key === "ArrowRight" ? 1 : -1;
      const next = tabButtons[(index + dir + tabButtons.length) % tabButtons.length];
      next.focus();
      setScenario(next.getAttribute("data-scenario"));
    });
  });

  // IntersectionObserver reveals
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  updateUfaStatus();
  window.setInterval(updateUfaStatus, 60000);
})();
