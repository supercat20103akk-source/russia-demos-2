"use strict";

(() => {
  const GARMENTS = {
    trousers: "Брюки и джинсы",
    leather: "Кожаные брюки",
    hoodie: "Толстовка / верх"
  };

  const ZONES = [
    { id: "hem", name: "Низ штанин / подшив длины" },
    { id: "waist", name: "Пояс / вставка резинки" },
    { id: "seams", name: "Посадка по швам / ушив" },
    { id: "zipper", name: "Замена или вставка молнии" },
    { id: "cuff", name: "Манжеты и низ изделия" }
  ];

  const SCENARIOS = {
    hem: {
      badge: "ПОСЛЕ · РОВНЫЙ ШОВ",
      title: "Подшив брюк и джинсов",
      desc: "Постоянные клиентки отмечают быстрое и аккуратное выполнение работ по подшиву брюк, джинсов и толстовок, а также вставке молний в оговорённый срок."
    },
    leather: {
      badge: "ПОСЛЕ · БЕЗ ВИДИМЫХ СЛЕДОВ",
      title: "Ушив кожи без следов",
      desc: "Покупательница рассказала, что в других мастерских ей отказали ушивать кожаные брюки, а здесь мастер аккуратно вставила резинку в пояс и ушила длину без видимых следов."
    },
    zipper: {
      badge: "ПОСЛЕ · В ОГОВОРЁННЫЙ СРОК",
      title: "Вставка молний в срок",
      desc: "Посетители хвалят внимательный подход мастеров к посадке одежды, вежливый персонал и доступные цены."
    }
  };

  const BASE_WA = "https://wa.me/79030256353?text=";

  // Toast
  const toastEl = document.getElementById("toast");
  let toastTimer;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  };

  // Mobile drawer
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const drawerClose = document.getElementById("drawerClose");
  const setDrawer = (open) => {
    if (!mobileDrawer || !burgerBtn) return;
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    burgerBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  burgerBtn?.addEventListener("click", () => setDrawer(true));
  drawerClose?.addEventListener("click", () => setDrawer(false));
  mobileDrawer?.addEventListener("click", (e) => { if (e.target === mobileDrawer) setDrawer(false); });
  mobileDrawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));

  // 2D SVG Garment Configurator
  let activeGarment = "trousers";
  const selectedZones = new Set(["hem"]);
  const zoneChips = document.getElementById("zoneChips");
  const summaryItems = document.getElementById("summaryItems");
  const blueprintLabel = document.getElementById("blueprintLabel");
  const garmentBadge = document.getElementById("garmentBadge");
  const orderComment = document.getElementById("orderComment");
  const waOrderBtn = document.getElementById("waOrderBtn");
  const copyRequestBtn = document.getElementById("copyRequestBtn");

  function buildMessage() {
    const gName = GARMENTS[activeGarment];
    const zNames = ZONES.filter((z) => selectedZones.has(z.id)).map((z) => z.name.toLowerCase());
    const comment = (orderComment?.value || "").trim();
    const parts = [`Здравствуйте! Хочу уточнить стоимость и срок в ателье «Вуаля!» (${gName})`];
    if (zNames.length) parts.push(`Зоны: ${zNames.join(", ")}`);
    if (comment) parts.push(`Комментарий: ${comment}`);
    return parts.join(". ") + ".";
  }

  function renderConfigurator() {
    const gName = GARMENTS[activeGarment];
    if (blueprintLabel) blueprintLabel.textContent = `ЧЕРТЁЖ · ${gName.toUpperCase()}`;
    if (garmentBadge) garmentBadge.textContent = gName;

    document.querySelectorAll(".g-zone").forEach((el) => {
      const ok = selectedZones.has(el.dataset.zone);
      el.classList.toggle("is-selected", ok);
      el.setAttribute("aria-pressed", String(ok));
    });
    zoneChips?.querySelectorAll(".zone-chip").forEach((chip) => {
      const ok = selectedZones.has(chip.dataset.zone);
      chip.classList.toggle("is-selected", ok);
      chip.setAttribute("aria-pressed", String(ok));
    });

    if (summaryItems) {
      const chosen = ZONES.filter((z) => selectedZones.has(z.id));
      if (chosen.length === 0) {
        summaryItems.innerHTML = '<p class="summary-empty">Отметьте нужные зоны на схеме или в списке ниже.</p>';
      } else {
        summaryItems.innerHTML = chosen
          .map((z) => `<div class="summary-item"><span>${z.name}</span><span>По запросу</span></div>`)
          .join("");
      }
    }

    if (waOrderBtn) {
      waOrderBtn.href = `${BASE_WA}${encodeURIComponent(buildMessage())}`;
    }
  }

  function toggleZone(id) {
    if (selectedZones.has(id)) selectedZones.delete(id);
    else selectedZones.add(id);
    renderConfigurator();
  }

  if (zoneChips) {
    ZONES.forEach((z) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "zone-chip";
      chip.dataset.zone = z.id;
      chip.textContent = z.name;
      chip.addEventListener("click", () => toggleZone(z.id));
      zoneChips.appendChild(chip);
    });
  }
  document.querySelectorAll(".g-zone").forEach((el) => {
    el.addEventListener("click", () => toggleZone(el.dataset.zone));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleZone(el.dataset.zone); }
    });
  });
  document.querySelectorAll("#garmentGroup .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeGarment = btn.dataset.garment;
      document.querySelectorAll("#garmentGroup .seg-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderConfigurator();
    });
  });
  orderComment?.addEventListener("input", renderConfigurator);
  copyRequestBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildMessage());
      showToast("Описание запроса скопировано");
    } catch {
      showToast("Не удалось скопировать");
    }
  });
  renderConfigurator();

  // 1:1 Instant Pointer-Captured Before/After Slider
  const baStage = document.getElementById("baStage");
  const baDivider = document.getElementById("baDivider");
  const baAfterBadge = document.getElementById("baAfterBadge");
  const scTitle = document.getElementById("scTitle");
  const scDesc = document.getElementById("scDesc");

  let splitPct = 50;
  let dragging = false;
  const applySplit = (pct) => {
    splitPct = Math.max(5, Math.min(95, pct));
    baStage?.style.setProperty("--split", `${splitPct}%`);
    baDivider?.setAttribute("aria-valuenow", String(Math.round(splitPct)));
  };
  const fromClientX = (x) => {
    if (!baStage) return;
    const r = baStage.getBoundingClientRect();
    if (r.width) applySplit(((x - r.left) / r.width) * 100);
  };
  if (baStage && baDivider) {
    applySplit(splitPct);
    baStage.addEventListener("pointerdown", (e) => {
      dragging = true;
      baStage.setPointerCapture?.(e.pointerId);
      fromClientX(e.clientX);
    });
    baStage.addEventListener("pointermove", (e) => { if (dragging) fromClientX(e.clientX); });
    const stop = () => { dragging = false; };
    baStage.addEventListener("pointerup", stop);
    baStage.addEventListener("pointercancel", stop);
    baDivider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") applySplit(splitPct - 4);
      if (e.key === "ArrowRight") applySplit(splitPct + 4);
    });
  }

  document.querySelectorAll(".ba-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const sc = SCENARIOS[tab.dataset.scenario];
      if (!sc) return;
      document.querySelectorAll(".ba-tab").forEach((t) => {
        const ok = t === tab;
        t.classList.toggle("is-active", ok);
        t.setAttribute("aria-selected", String(ok));
      });
      if (baAfterBadge) baAfterBadge.textContent = sc.badge;
      if (scTitle) scTitle.textContent = sc.title;
      if (scDesc) scDesc.textContent = sc.desc;
    });
  });

  // Copy contact buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy || "";
      const label = btn.dataset.label || "Скопировано";
      try { await navigator.clipboard.writeText(val); showToast(`${label}: ${val}`); }
      catch { showToast(val); }
    });
  });
})();
