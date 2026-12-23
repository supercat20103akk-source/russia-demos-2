(() => {
  const statusEl = document.getElementById("live-status");
  const statusLabel = statusEl ? statusEl.querySelector(".status-pill__label") : null;
  const toastEl = document.getElementById("toast");
  const scriptOutputEl = document.getElementById("script-output");
  const noteInputEl = document.getElementById("garment-note");
  const copyScriptBtn = document.getElementById("copy-script-btn");
  const topicCheckboxes = Array.from(document.querySelectorAll('input[name="topic"]'));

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
      showToast(toastMessage);
    } catch {
      showToast("Не удалось скопировать текст");
    }
  }

  function updateLiveStatus() {
    if (!statusEl || !statusLabel) return;
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "Europe/Moscow",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const parts = formatter.formatToParts(new Date());
      const hourPart = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
      const minutePart = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
      const hour = hourPart === 24 ? 0 : hourPart;
      const totalMinutes = hour * 60 + minutePart;
      const isOpen = totalMinutes >= 10 * 60 && totalMinutes < 22 * 60;

      statusEl.classList.toggle("is-open", isOpen);
      statusEl.classList.toggle("is-closed", !isOpen);
      statusLabel.textContent = isOpen
        ? "Сейчас открыто · 10:00–22:00"
        : "Сейчас закрыто · 10:00–22:00";
    } catch {
      statusLabel.textContent = "Ежедневно 10:00–22:00";
    }
  }

  const TOPIC_LINES = {
    hem: "нужен подшив джинсов или брюк (уточнить посадку и сохранение фабричного шва)",
    repair: "требуется ремонт или восстановление ткани (уточнить работу с материалом)",
    timing: "подскажите ориентировочные сроки готовности и когда можно подойти в ТРЦ «Горизонт»",
  };

  function buildScript() {
    const selected = topicCheckboxes
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);

    const note = noteInputEl ? noteInputEl.value.trim() : "";

    const parts = ["Здравствуйте! Звоню в ателье «Швейная лавка»."];

    const workTopics = selected.filter((val) => val === "hem" || val === "repair");
    if (workTopics.length > 0) {
      const workPhrase = workTopics.map((val) => TOPIC_LINES[val]).join("; ");
      parts.push(`Подскажите, пожалуйста: ${workPhrase}.`);
    } else if (selected.length === 0) {
      parts.push("Подскажите, пожалуйста, по приёму заказа на ремонт или подшив одежды.");
    }

    if (note) {
      parts.push(`Изделие: ${note}.`);
    }

    if (selected.includes("timing")) {
      parts.push("Также уточните, пожалуйста, ориентировочные сроки выполнения и точную стоимость после осмотра.");
    } else {
      parts.push("Сориентируйте, пожалуйста, в какое время сегодня удобнее подойти на 1 этаж ТРЦ «Горизонт».");
    }

    return parts.join("\n");
  }

  function renderScript() {
    if (!scriptOutputEl) return;
    scriptOutputEl.textContent = buildScript();
  }

  topicCheckboxes.forEach((cb) => {
    cb.addEventListener("change", renderScript);
  });

  if (noteInputEl) {
    noteInputEl.addEventListener("input", renderScript);
  }

  if (copyScriptBtn) {
    copyScriptBtn.addEventListener("click", () => {
      const text = scriptOutputEl ? scriptOutputEl.textContent.trim() : "";
      if (text) {
        copyText(text, "Вопрос для звонка скопирован");
      }
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-copy");
      const label = btn.getAttribute("data-copy-label") || "Скопировано";
      if (value) {
        copyText(value, label);
      }
    });
  });

  function initReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!elements.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  renderScript();
  initReveal();
})();
