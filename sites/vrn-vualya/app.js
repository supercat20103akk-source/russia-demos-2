(() => {
  document.documentElement.classList.add('has-js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // rAF-lerped Tailor's Centimeter Tape (0 -> 100 см)
  const cmFill = document.getElementById('cmFill');
  const cmRead = document.getElementById('cmRead');
  let targetP = 0;
  let curP = 0;
  let tapeRaf = 0;
  function updateTapeTarget() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    targetP = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    if (cmRead) cmRead.classList.toggle('is-visible', window.scrollY > 80);
    if (!tapeRaf) tapeRaf = requestAnimationFrame(stepTape);
  }
  function stepTape() {
    curP += (targetP - curP) * 0.14;
    if (cmFill) cmFill.style.transform = `scaleX(${curP.toFixed(4)})`;
    if (cmRead) cmRead.textContent = `${Math.round(curP * 100)} см`;
    if (Math.abs(targetP - curP) > 0.001) {
      tapeRaf = requestAnimationFrame(stepTape);
    } else {
      tapeRaf = 0;
    }
  }
  window.addEventListener('scroll', updateTapeTarget, { passive: true });
  updateTapeTarget();

  // Animated counters
  if (!reduced) {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseFloat(el.dataset.count || '0');
      const dec = Number(el.dataset.decimals || 0);
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 900);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = (target * eased).toFixed(dec).replace('.', ',');
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // Interactive Canvas 2D "Живая строчка" (cursor sewing thread)
  const canvas = document.getElementById('stitchCanvas');
  const hero = document.getElementById('hero');
  const toggleStitch = document.getElementById('toggleStitch');
  const clearStitch = document.getElementById('clearStitch');
  if (canvas && hero) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let stitchOn = !reduced;
    let active = true;
    const stitches = [];
    let last = null;

    function resize() {
      const r = hero.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function addPoint(x, y) {
      if (!stitchOn) return;
      if (!last) { last = { x, y }; return; }
      const d = Math.hypot(x - last.x, y - last.y);
      if (d >= 16) {
        stitches.push({ x1: last.x, y1: last.y, x2: x, y2: y, life: 1 });
        last = { x, y };
        if (stitches.length > 90) stitches.shift();
      }
    }
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      addPoint(e.clientX - r.left, e.clientY - r.top);
    });
    hero.addEventListener('pointerleave', () => { last = null; });

    if (toggleStitch) {
      toggleStitch.classList.toggle('is-active', stitchOn);
      toggleStitch.textContent = stitchOn ? 'Строчка за курсором: вкл' : 'Строчка за курсором: выкл';
      toggleStitch.addEventListener('click', () => {
        stitchOn = !stitchOn;
        last = null;
        toggleStitch.classList.toggle('is-active', stitchOn);
        toggleStitch.textContent = stitchOn ? 'Строчка за курсором: вкл' : 'Строчка за курсором: выкл';
      });
    }
    if (clearStitch) {
      clearStitch.addEventListener('click', () => { stitches.length = 0; last = null; ctx.clearRect(0, 0, w, h); });
    }

    function drawStitches() {
      if (!active) return;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let i = stitches.length - 1; i >= 0; i--) {
        const s = stitches[i];
        s.life -= 0.0045;
        if (s.life <= 0) { stitches.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(42, 71, 214, ${(s.life * 0.65).toFixed(3)})`;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      requestAnimationFrame(drawStitches);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        const was = active;
        active = entry.isIntersecting;
        if (active && !was) requestAnimationFrame(drawStitches);
      }).observe(hero);
    }
    requestAnimationFrame(drawStitches);
  }

  // Draggable Tailor's Scissors Comparator (rAF lerp)
  const lab = document.getElementById('scissorLab');
  const handle = document.getElementById('scissorHandle');
  if (lab && handle) {
    let dragging = false;
    let targetPct = 52;
    let curPct = 52;
    let splitRaf = 0;

    function stepSplit() {
      curPct += (targetPct - curPct) * 0.22;
      lab.style.setProperty('--split', `${curPct.toFixed(2)}%`);
      handle.setAttribute('aria-valuenow', String(Math.round(curPct)));
      if (Math.abs(targetPct - curPct) > 0.1) {
        splitRaf = requestAnimationFrame(stepSplit);
      } else {
        splitRaf = 0;
      }
    }
    function setSplitFromX(clientX) {
      const r = lab.getBoundingClientRect();
      targetPct = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
      if (!splitRaf) splitRaf = requestAnimationFrame(stepSplit);
    }
    lab.addEventListener('pointerdown', (e) => {
      dragging = true;
      lab.setPointerCapture?.(e.pointerId);
      setSplitFromX(e.clientX);
    });
    lab.addEventListener('pointermove', (e) => { if (dragging) setSplitFromX(e.clientX); });
    window.addEventListener('pointerup', () => { dragging = false; });
    handle.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { targetPct = Math.max(8, targetPct - 5); if (!splitRaf) splitRaf = requestAnimationFrame(stepSplit); }
      if (e.key === 'ArrowRight') { targetPct = Math.min(92, targetPct + 5); if (!splitRaf) splitRaf = requestAnimationFrame(stepSplit); }
    });
  }

  // Fabric Swatches + Live WhatsApp Message Studio
  const chips = [...document.querySelectorAll('.wa-chip')];
  const fabricLayers = [...document.querySelectorAll('.fabric-layer')];
  const fabricCaption = document.getElementById('fabricCaption');
  const garmentInput = document.getElementById('garmentInput');
  const chatBubble = document.getElementById('chatBubble');
  const waSendBtn = document.getElementById('waSendBtn');
  const copyMsgBtn = document.getElementById('copyMsgBtn');
  const BASE_WA = 'https://wa.me/79030256353?text=';

  let currentTopic = 'подшив джинсов или брюк';
  function updateWA() {
    const note = (garmentInput?.value || '').trim();
    const text = note
      ? `Здравствуйте! Подскажите, пожалуйста, стоимость и срок: ${currentTopic} (${note}).`
      : `Здравствуйте! Подскажите, пожалуйста, стоимость и срок: ${currentTopic}.`;
    if (chatBubble) chatBubble.textContent = text;
    if (waSendBtn) waSendBtn.href = `${BASE_WA}${encodeURIComponent(text)}`;
    return text;
  }
  updateWA();

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.toggle('is-active', c === chip));
      const f = chip.dataset.fabric;
      fabricLayers.forEach((l) => l.classList.toggle('is-on', l.dataset.f === f));
      if (fabricCaption) fabricCaption.textContent = `Образец фактуры: ${chip.textContent.toLowerCase()}`;
      currentTopic = chip.dataset.msg || currentTopic;
      updateWA();
    });
  });
  if (garmentInput) garmentInput.addEventListener('input', updateWA);

  // Toast helper
  const toast = document.getElementById('toast');
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  if (copyMsgBtn) {
    copyMsgBtn.addEventListener('click', async () => {
      const text = updateWA();
      try { await navigator.clipboard.writeText(text); showToast('Текст сообщения скопирован'); }
      catch { showToast('Не удалось скопировать'); }
    });
  }
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy || '';
      const label = btn.dataset.label || 'Скопировано';
      try { await navigator.clipboard.writeText(val); showToast(`${label}: ${val}`); }
      catch { showToast(val); }
    });
  });
})();
