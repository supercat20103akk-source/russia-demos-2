"use strict";

(() => {
  const ZONES = [
    { id: "front-bumper", name: "Передний бампер" },
    { id: "headlights", name: "Фары" },
    { id: "hood", name: "Капот" },
    { id: "fenders", name: "Крылья" },
    { id: "mirrors", name: "Зеркала" },
    { id: "pillars", name: "Стойки" },
    { id: "roof", name: "Крыша" },
    { id: "doors", name: "Двери" },
    { id: "rear-bumper", name: "Задний бампер" }
  ];

  const PRESETS = {
    risk: { label: "Зоны риска", zones: ["front-bumper", "headlights", "hood", "fenders", "mirrors"] },
    full: { label: "Кузов целиком", zones: ZONES.map((z) => z.id) },
    clear: { label: "Без зон", zones: [] }
  };

  const BA_SCENARIOS = {
    ppf: {
      badge: "ПОСЛЕ · ПОЛИУРЕТАН PPF",
      title: "Оклейка полиуретановой плёнкой",
      desc: "Клиенты хвалят оклейку полиуретановой плёнкой с большим выбором расцветок и соблюдение сроков выполнения работ.",
      price: "Уточняйте по телефону"
    },
    color: {
      badge: "ПОСЛЕ · ЦВЕТНОЙ ПОЛИУРЕТАН",
      title: "Цветная полиуретановая плёнка",
      desc: "В отзывах отмечают большой выбор расцветок плёнки и бережное отношение к автомобилю.",
      price: "Уточняйте по телефону"
    },
    wash: {
      badge: "ПОСЛЕ · КОМПЛЕКСНАЯ МОЙКА",
      title: "Комплексная мойка",
      desc: "Автовладельцы отмечают бережное отношение к машинам, качественную химчистку салона и чистоту автомобиля как после автосалона.",
      price: "от 2800 ₽"
    }
  };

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

  // Mobile nav
  const burgerBtn = document.getElementById("burgerBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener("click", () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      burgerBtn.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.hidden = true;
        burgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Hero 60 FPS Reflection Scanner Canvas
  const glossCanvas = document.getElementById("glossCanvas");
  const modeReadout = document.getElementById("glossModeReadout");
  let activeMode = "ppf";
  let scanPhase = 0;
  let scanActive = true;
  const MODES = {
    ppf: { label: "MODE: CLEAR PPF", color: "#38BDF8", amp: 34, freq: 2.2 },
    color: { label: "MODE: COLOR PPF", color: "#E11D2A", amp: 42, freq: 3.1 },
    wash: { label: "MODE: WASH 2800 ₽", color: "#22C55E", amp: 24, freq: 1.8 }
  };

  function drawScanner() {
    if (!glossCanvas || !scanActive) return;
    const ctx = glossCanvas.getContext("2d");
    const w = glossCanvas.width;
    const h = glossCanvas.height;
    const m = MODES[activeMode] || MODES.ppf;
    scanPhase += 0.035;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let y = 28; y < h; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const nx = x / w;
      const y = h / 2 + Math.sin(nx * Math.PI * 2 * m.freq + scanPhase) * m.amp * Math.sin(nx * Math.PI);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const nx = x / w;
      const y = h / 2 + Math.cos(nx * Math.PI * 2 * (m.freq * 0.7) - scanPhase * 0.8) * (m.amp * 0.45) * Math.sin(nx * Math.PI);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    requestAnimationFrame(drawScanner);
  }

  if (glossCanvas) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        const was = scanActive;
        scanActive = entry.isIntersecting;
        if (scanActive && !was) requestAnimationFrame(drawScanner);
      }).observe(glossCanvas);
    }
    requestAnimationFrame(drawScanner);
  }
  document.querySelectorAll("#heroModePills .mode-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      activeMode = pill.dataset.mode;
      document.querySelectorAll("#heroModePills .mode-pill").forEach((p) => p.classList.toggle("is-active", p === pill));
      if (modeReadout) modeReadout.textContent = MODES[activeMode].label;
    });
  });

  // 1:1 Instant Pointer-Captured Before/After Slider
  const baStage = document.getElementById("baStage");
  const baDivider = document.getElementById("baDivider");
  const baAfterBadge = document.getElementById("baAfterBadge");
  const baInfoTitle = document.getElementById("baInfoTitle");
  const baInfoDesc = document.getElementById("baInfoDesc");
  const baInfoPrice = document.getElementById("baInfoPrice");
  let splitPct = 50;
  let dragging = false;
  const applySplit = (pct) => {
    splitPct = Math.max(5, Math.min(95, pct));
    baStage?.style.setProperty("--split", `${splitPct}%`);
    baDivider?.setAttribute("aria-valuenow", String(Math.round(splitPct)));
  };
  const fromX = (x) => {
    if (!baStage) return;
    const r = baStage.getBoundingClientRect();
    if (r.width) applySplit(((x - r.left) / r.width) * 100);
  };
  if (baStage && baDivider) {
    applySplit(splitPct);
    baStage.addEventListener("pointerdown", (e) => {
      dragging = true;
      baStage.setPointerCapture?.(e.pointerId);
      fromX(e.clientX);
    });
    baStage.addEventListener("pointermove", (e) => { if (dragging) fromX(e.clientX); });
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
      const sc = BA_SCENARIOS[tab.dataset.scenario];
      if (!sc) return;
      document.querySelectorAll(".ba-tab").forEach((t) => {
        const ok = t === tab;
        t.classList.toggle("is-active", ok);
        t.setAttribute("aria-selected", String(ok));
      });
      if (baAfterBadge) baAfterBadge.textContent = sc.badge;
      if (baInfoTitle) baInfoTitle.textContent = sc.title;
      if (baInfoDesc) baInfoDesc.textContent = sc.desc;
      if (baInfoPrice) baInfoPrice.textContent = sc.price;
    });
  });

  // 2D Top-Down Car Body Configurator
  let activeFilm = "Прозрачная плёнка";
  let selectedZones = new Set(PRESETS.risk.zones);
  const zoneChips = document.getElementById("zoneChips");
  const summaryItems = document.getElementById("summaryItems");
  const cfgBadge = document.getElementById("cfgBadge");
  const cfgBlueprintLabel = document.getElementById("cfgBlueprintLabel");
  const washToggle = document.getElementById("washToggle");
  const interiorToggle = document.getElementById("interiorToggle");
  const tgSendBtn = document.getElementById("tgSendBtn");
  const waSendBtn = document.getElementById("waSendBtn");
  const copyCfgBtn = document.getElementById("copyCfgBtn");

  function buildConfigText() {
    const chosen = ZONES.filter((z) => selectedZones.has(z.id)).map((z) => z.name);
    const parts = [`Здравствуйте! Amg_premium_detailing (Пермь). Хочу уточнить стоимость.`];
    if (chosen.length) parts.push(`Оклейка (${activeFilm}): ${chosen.join(", ")}`);
    if (washToggle?.checked) parts.push(`Комплексная мойка (от 2800 ₽ по 2ГИС)`);
    if (interiorToggle?.checked) parts.push(`Химчистка салона (по запросу)`);
    return parts.join(". ") + ".";
  }

  function renderCfg() {
    if (cfgBlueprintLabel) cfgBlueprintLabel.textContent = `BLUEPRINT // ${activeFilm.toUpperCase()}`;
    document.querySelectorAll(".car-zone").forEach((el) => {
      const ok = selectedZones.has(el.dataset.zone);
      el.classList.toggle("is-selected", ok);
      el.setAttribute("aria-pressed", String(ok));
    });
    zoneChips?.querySelectorAll(".zone-chip").forEach((chip) => {
      chip.classList.toggle("is-selected", selectedZones.has(chip.dataset.zone));
    });
    if (cfgBadge) cfgBadge.textContent = selectedZones.size ? `${selectedZones.size} зон` : "Без зон";

    if (summaryItems) {
      const rows = ZONES.filter((z) => selectedZones.has(z.id)).map(
        (z) => `<div class="summary-item"><span>${z.name}</span><span>По запросу</span></div>`
      );
      if (washToggle?.checked) {
        rows.push('<div class="summary-item"><span>Комплексная мойка</span><span class="tabular" style="color:#38BDF8">от 2800 ₽</span></div>');
      }
      if (interiorToggle?.checked) {
        rows.push('<div class="summary-item"><span>Химчистка салона</span><span>По запросу</span></div>');
      }
      summaryItems.innerHTML = rows.length
        ? rows.join("")
        : '<p class="summary-empty">Выберите зоны кузова на схеме или отметьте услуги ниже.</p>';
    }

    const encoded = encodeURIComponent(buildConfigText());
    if (tgSendBtn) tgSendBtn.href = `https://t.me/+79504574858?text=${encoded}`;
    if (waSendBtn) waSendBtn.href = `https://wa.me/79504574858?text=${encoded}`;
  }

  if (zoneChips) {
    ZONES.forEach((z) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "zone-chip";
      chip.dataset.zone = z.id;
      chip.textContent = z.name;
      chip.addEventListener("click", () => {
        if (selectedZones.has(z.id)) selectedZones.delete(z.id);
        else selectedZones.add(z.id);
        renderCfg();
      });
      zoneChips.appendChild(chip);
    });
  }
  document.querySelectorAll(".car-zone").forEach((el) => {
    const toggle = () => {
      if (selectedZones.has(el.dataset.zone)) selectedZones.delete(el.dataset.zone);
      else selectedZones.add(el.dataset.zone);
      renderCfg();
    };
    el.addEventListener("click", toggle);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
    });
  });
  document.querySelectorAll("#filmTypeGroup .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilm = btn.dataset.film;
      document.querySelectorAll("#filmTypeGroup .seg-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCfg();
    });
  });
  document.querySelectorAll(".pill-btn[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PRESETS[btn.dataset.preset];
      if (!preset) return;
      selectedZones = new Set(preset.zones);
      document.querySelectorAll(".pill-btn[data-preset]").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCfg();
    });
  });
  washToggle?.addEventListener("change", renderCfg);
  interiorToggle?.addEventListener("change", renderCfg);
  copyCfgBtn?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(buildConfigText()); showToast("Список скопирован"); }
    catch { showToast("Не удалось скопировать"); }
  });
  renderCfg();

  // Hydrophobic 2D Canvas Lab (pauses when offscreen)
  const hydroCanvas = document.getElementById("hydroCanvas");
  const splashBtn = document.getElementById("splashBtn");
  if (hydroCanvas) {
    const ctx = hydroCanvas.getContext("2d");
    const w = hydroCanvas.width;
    const h = hydroCanvas.height;
    let hydroActive = true;
    const drops = [];
    function seedDrops(count = 20) {
      for (let i = 0; i < count; i++) {
        drops.push({
          x: 40 + Math.random() * (w - 80),
          y: 20 + Math.random() * (h * 0.5),
          r: 4 + Math.random() * 7,
          vy: 0.4 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 0.5
        });
      }
      if (drops.length > 90) drops.splice(0, drops.length - 90);
    }
    seedDrops(24);

    function drawHydro() {
      if (!hydroActive) return;
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#171C26");
      bg.addColorStop(1, "#0B0E14");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }

      for (const d of drops) {
        d.vy = Math.min(3.2, d.vy + 0.04 * (d.r / 6));
        d.y += d.vy;
        d.x += d.vx;
        if (d.y > h + d.r) {
          d.y = -d.r;
          d.x = 30 + Math.random() * (w - 60);
          d.vy = 0.5 + Math.random() * 0.8;
        }
        const g = ctx.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.3, 1, d.x, d.y, d.r);
        g.addColorStop(0, "rgba(255,255,255,0.92)");
        g.addColorStop(0.55, "rgba(56,189,248,0.42)");
        g.addColorStop(1, "rgba(0,0,0,0.35)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(drawHydro);
    }

    hydroCanvas.addEventListener("pointermove", (e) => {
      const r = hydroCanvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * w;
      const py = ((e.clientY - r.top) / r.height) * h;
      for (const d of drops) {
        const dx = d.x - px;
        const dy = d.y - py;
        const dist = Math.hypot(dx, dy);
        if (dist < 64 && dist > 1) {
          d.x += (dx / dist) * 2.5;
          d.vy += 0.25;
        }
      }
    });
    splashBtn?.addEventListener("click", () => seedDrops(18));

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        const was = hydroActive;
        hydroActive = entry.isIntersecting;
        if (hydroActive && !was) requestAnimationFrame(drawHydro);
      }).observe(hydroCanvas);
    }
    requestAnimationFrame(drawHydro);
  }

  // Reviews Filter
  const rtabs = [...document.querySelectorAll(".rev-tab")];
  const rboxes = [...document.querySelectorAll(".rev-card")];
  const rgrid = document.getElementById("revGrid");
  rtabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const topic = tab.dataset.topic || "all";
      rtabs.forEach((t) => {
        const ok = t === tab;
        t.classList.toggle("is-active", ok);
        t.setAttribute("aria-selected", String(ok));
      });
      let vis = 0;
      rboxes.forEach((box) => {
        const show = topic === "all" || box.dataset.topic === topic;
        box.classList.toggle("is-hidden", !show);
        if (show) vis++;
      });
      if (rgrid) rgrid.style.gridTemplateColumns = vis === 1 ? "minmax(0, 1fr)" : "";
    });
  });

  // Copy buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy || "";
      const label = btn.dataset.label || "Скопировано";
      try { await navigator.clipboard.writeText(val); showToast(`${label}: ${val}`); }
      catch { showToast(val); }
    });
  });
})();
