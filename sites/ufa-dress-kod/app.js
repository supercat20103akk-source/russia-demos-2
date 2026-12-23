(() => {
  const WHATSAPP_BASE = "https://wa.me/79871499049";
  const statusEl = document.getElementById("live-status");
  const statusTextEl = statusEl ? statusEl.querySelector(".status-pill__text") : null;
  const toastEl = document.getElementById("toast");

  const serviceRadios = Array.from(document.querySelectorAll('input[name="composer-service"]'));
  const commentInputEl = document.getElementById("composer-comment");
  const clearCommentBtn = document.getElementById("clear-comment-btn");
  const previewEl = document.getElementById("composer-preview");
  const whatsappBtn = document.getElementById("whatsapp-send-btn");
  const telegramBtn = document.getElementById("telegram-send-btn");
  const copyRequestBtn = document.getElementById("copy-request-btn");
  const selectServiceBtns = Array.from(document.querySelectorAll(".select-service-btn"));
  const copyChips = Array.from(document.querySelectorAll("[data-copy]"));

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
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
      if (successMessage) showToast(successMessage);
      return true;
    } catch {
      showToast("Не удалось скопировать текст");
      return false;
    }
  }

  function updateLiveStatus() {
    if (!statusEl || !statusTextEl) return;
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Yekaterinburg",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const parts = formatter.formatToParts(new Date());
      const rawHour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
      const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
      const hour = rawHour === 24 ? 0 : rawHour;
      const totalMinutes = hour * 60 + minute;
      const isOpen = totalMinutes >= 11 * 60 && totalMinutes < 20 * 60;

      statusEl.classList.toggle("is-open", isOpen);
      statusEl.classList.toggle("is-closed", !isOpen);
      statusTextEl.textContent = isOpen
        ? "Сейчас открыто · 11:00–20:00"
        : "Сейчас закрыто · 11:00–20:00";
    } catch {
      statusTextEl.textContent = "Ежедневно с 11:00 до 20:00";
    }
  }

  function getSelectedService() {
    const checked = serviceRadios.find((radio) => radio.checked);
    return checked ? checked.value : "Реставрация одежды";
  }

  function buildRequestMessage() {
    const service = getSelectedService();
    const comment = commentInputEl ? commentInputEl.value.trim() : "";

    const lines = [
      "Здравствуйте! Обращаюсь в ателье «Дресс код» (Уфа, ул. Чернышевского, 75).",
      `Услуга: ${service}.`,
    ];

    if (comment) {
      lines.push(`Комментарий по изделию: ${comment}`);
    }

    lines.push("Подскажите, пожалуйста, ориентировочную стоимость и когда можно подойти на оценку.");
    return lines.join("\n");
  }

  function syncComposer() {
    const message = buildRequestMessage();
    if (previewEl) {
      previewEl.textContent = message;
    }
    if (whatsappBtn) {
      whatsappBtn.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
    }
  }

  serviceRadios.forEach((radio) => {
    radio.addEventListener("change", syncComposer);
  });

  if (commentInputEl) {
    commentInputEl.addEventListener("input", syncComposer);
  }

  if (clearCommentBtn && commentInputEl) {
    clearCommentBtn.addEventListener("click", () => {
      commentInputEl.value = "";
      syncComposer();
      commentInputEl.focus();
    });
  }

  selectServiceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetService = btn.getAttribute("data-service");
      const matchingRadio = serviceRadios.find((radio) => radio.value === targetService);
      if (matchingRadio) {
        matchingRadio.checked = true;
        syncComposer();
      }
      const composerSection = document.getElementById("composer");
      if (composerSection) {
        composerSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener("click", () => {
      const message = buildRequestMessage();
      copyText(message, "Текст запроса скопирован");
    });
  }

  if (telegramBtn) {
    telegramBtn.addEventListener("click", () => {
      const message = buildRequestMessage();
      copyText(message, "Текст скопирован для вставки в Telegram");
    });
  }

  copyChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const value = chip.getAttribute("data-copy");
      const toastMessage = chip.getAttribute("data-toast") || "Скопировано";
      if (value) {
        copyText(value, toastMessage);
      }
    });
  });

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  syncComposer();
})();
