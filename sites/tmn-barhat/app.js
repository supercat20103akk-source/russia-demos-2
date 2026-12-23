(() => {
  const WHATSAPP_URL = "https://wa.me/79224841454";

  const TOPIC_MESSAGES = {
    "Букет на сегодня":
      "Здравствуйте! Пишу в цветочный магазин «Бархат» (Улица Газовиков, 40). Интересует букет на сегодня — подскажите, пожалуйста, какие свежие варианты есть в наличии и стоимость.",
    "Композиция из трендовых цветов":
      "Здравствуйте! Пишу в цветочный магазин «Бархат». Хочу подобрать композицию из трендовых или редких цветов — подскажите, пожалуйста, актуальный выбор и стоимость.",
    "Уточнить скидку при крупной покупке":
      "Здравствуйте! Пишу в цветочный магазин «Бархат». Планируется крупный заказ — подскажите, пожалуйста, условия и скидки при крупной покупке."
  };

  let activeTopic = "Букет на сегодня";
  let toastTimer = null;

  const toastEl = document.getElementById("toast");
  const statusEls = Array.from(document.querySelectorAll("[data-live-status]"));
  const topicButtons = Array.from(document.querySelectorAll(".topic-btn"));
  const noteInput = document.getElementById("composer-note");
  const clearNoteBtn = document.getElementById("clear-note-btn");
  const previewEl = document.getElementById("request-preview");
  const copyRequestBtn = document.getElementById("copy-request-btn");
  const sendWaEl = document.getElementById("send-wa");
  const copyOnOpenEls = Array.from(document.querySelectorAll("[data-copy-on-open]"));
  const copyButtons = Array.from(document.querySelectorAll("[data-copy]"));

  const burgerBtn = document.getElementById("burger-btn");
  const drawerEl = document.getElementById("mobile-drawer");
  const drawerCloseBtn = document.getElementById("drawer-close");

  function showToast(message) {
    if (!toastEl || !message) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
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
        helper.style.left = "-9999px";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      if (toastMessage) showToast(toastMessage);
    } catch {
      showToast("Не удалось скопировать автоматически");
    }
  }

  function updateLiveStatus() {
    if (!statusEls.length) return;
    let isOpen = null;
    try {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Yekaterinburg",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(new Date());

      const hour = Number(parts.find((p) => p.type === "hour")?.value);
      const minute = Number(parts.find((p) => p.type === "minute")?.value);
      if (Number.isFinite(hour) && Number.isFinite(minute)) {
        const totalMinutes = hour * 60 + minute;
        isOpen = totalMinutes >= 9 * 60 && totalMinutes < 21 * 60;
      }
    } catch {
      isOpen = null;
    }

    statusEls.forEach((el) => {
      const label = el.querySelector(".status-pill__label");
      if (!label) return;
      el.classList.remove("is-open", "is-closed");
      if (isOpen === true) {
        el.classList.add("is-open");
        label.textContent = "Открыто сейчас · 09:00–21:00";
      } else if (isOpen === false) {
        el.classList.add("is-closed");
        label.textContent = "Сейчас закрыто · 09:00–21:00";
      } else {
        label.textContent = "Ежедневно с 09:00 до 21:00";
      }
    });
  }

  function buildRequestMessage() {
    const base = TOPIC_MESSAGES[activeTopic] || TOPIC_MESSAGES["Букет на сегодня"];
    const note = noteInput ? noteInput.value.trim() : "";
    return note ? `${base}\nПожелания: ${note}` : base;
  }

  function renderComposer() {
    const text = buildRequestMessage();
    if (previewEl) previewEl.textContent = text;
    if (sendWaEl) {
      sendWaEl.href = `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`;
    }
  }

  topicButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.dataset.topic;
      if (!topic || !TOPIC_MESSAGES[topic]) return;
      activeTopic = topic;
      topicButtons.forEach((item) => {
        const selected = item === btn;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-pressed", String(selected));
      });
      renderComposer();
    });
  });

  if (noteInput) {
    noteInput.addEventListener("input", renderComposer);
  }

  if (clearNoteBtn && noteInput) {
    clearNoteBtn.addEventListener("click", () => {
      noteInput.value = "";
      renderComposer();
      noteInput.focus();
    });
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener("click", () => {
      copyText(buildRequestMessage(), "Текст запроса скопирован");
    });
  }

  copyOnOpenEls.forEach((link) => {
    link.addEventListener("click", () => {
      copyText(buildRequestMessage(), "Текст запроса скопирован — вставьте его в чат");
    });
  });

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.copy;
      const msg = btn.dataset.toast || "Скопировано";
      copyText(value, msg);
    });
  });

  function setDrawerOpen(open) {
    if (!drawerEl || !burgerBtn) return;
    drawerEl.classList.toggle("is-open", open);
    drawerEl.setAttribute("aria-hidden", String(!open));
    burgerBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (burgerBtn && drawerEl) {
    burgerBtn.addEventListener("click", () => {
      const isOpen = drawerEl.classList.contains("is-open");
      setDrawerOpen(!isOpen);
    });

    drawerEl.addEventListener("click", (event) => {
      if (event.target === drawerEl) {
        setDrawerOpen(false);
      }
    });

    drawerEl.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener("click", () => setDrawerOpen(false));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawerEl && drawerEl.classList.contains("is-open")) {
      setDrawerOpen(false);
    }
  });

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  renderComposer();
})();
