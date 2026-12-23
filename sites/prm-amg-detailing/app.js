(() => {
  document.documentElement.classList.add('has-js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // rAF-lerped laser scroll bar
  const laser = document.getElementById('laserProgress');
  let targetP = 0;
  let curP = 0;
  let scrollRaf = 0;
  function updateScroll() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    targetP = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    if (!scrollRaf) scrollRaf = requestAnimationFrame(stepScroll);
  }
  function stepScroll() {
    curP += (targetP - curP) * 0.16;
    if (laser) laser.style.transform = `scaleX(${curP.toFixed(4)})`;
    if (Math.abs(targetP - curP) > 0.001) {
      scrollRaf = requestAnimationFrame(stepScroll);
    } else {
      scrollRaf = 0;
    }
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Animated circular gauge + review counter
  const arc = document.getElementById('gaugeArc');
  const revCount = document.getElementById('revCount');
  if (arc) requestAnimationFrame(() => { arc.style.strokeDashoffset = '0'; });
  if (revCount && !reduced) {
    const target = Number(revCount.dataset.target || 79);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 950);
      revCount.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Hero mouse spotlight (rAF-free lightweight CSS vars)
  const hero = document.getElementById('hero');
  const heroSpot = document.getElementById('heroSpot');
  if (hero && heroSpot && !reduced) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      heroSpot.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      heroSpot.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  }

  // PPF Finish Cross-Fade Swatches
  const finishLayers = [...document.querySelectorAll('.finish-layer')];
  const swatches = [...document.querySelectorAll('.swatch')];
  const finishName = document.getElementById('finishName');
  const finishKind = document.getElementById('finishKind');
  swatches.forEach((sw) => {
    sw.addEventListener('click', () => {
      swatches.forEach((s) => s.classList.toggle('is-active', s === sw));
      const key = sw.dataset.f;
      finishLayers.forEach((l) => l.classList.toggle('is-on', l.dataset.f === key));
      if (finishName) finishName.textContent = sw.dataset.name || '';
      if (finishKind) finishKind.textContent = sw.dataset.kind || '';
    });
  });

  // Draggable Squeegee Before/After Wipe (rAF lerp)
  const hood = document.getElementById('hoodStage');
  const squeegee = document.getElementById('squeegee');
  let targetSplit = 40;
  let curSplit = 40;
  let splitRaf = 0;
  if (hood && squeegee) {
    let dragging = false;
    function stepSplit() {
      curSplit += (targetSplit - curSplit) * 0.22;
      hood.style.setProperty('--split', `${curSplit.toFixed(2)}%`);
      squeegee.setAttribute('aria-valuenow', String(Math.round(curSplit)));
      if (Math.abs(targetSplit - curSplit) > 0.1) {
        splitRaf = requestAnimationFrame(stepSplit);
      } else {
        splitRaf = 0;
      }
    }
    const setFromX = (clientX) => {
      const r = hood.getBoundingClientRect();
      targetSplit = Math.max(8, Math.min(92, ((clientX - r.left) / r.width) * 100));
      if (!splitRaf) splitRaf = requestAnimationFrame(stepSplit);
    };
    squeegee.addEventListener('pointerdown', (e) => {
      dragging = true;
      e.stopPropagation();
      hood.setPointerCapture?.(e.pointerId);
      setFromX(e.clientX);
    });
    hood.addEventListener('pointermove', (e) => { if (dragging) setFromX(e.clientX); });
    window.addEventListener('pointerup', () => { dragging = false; });
    squeegee.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { targetSplit = Math.max(8, targetSplit - 5); if (!splitRaf) splitRaf = requestAnimationFrame(stepSplit); }
      if (e.key === 'ArrowRight') { targetSplit = Math.min(92, targetSplit + 5); if (!splitRaf) splitRaf = requestAnimationFrame(stepSplit); }
    });
  }

  // Canvas 2D Hydrophobic Water-Beading Physics
  const waterCanvas = document.getElementById('waterCanvas');
  const splashBtn = document.getElementById('splashBtn');
  const wipeDropsBtn = document.getElementById('wipeDropsBtn');
  if (waterCanvas && hood) {
    const ctx = waterCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const drops = [];
    let running = false;

    function resize() {
      const r = hood.getBoundingClientRect();
      w = r.width;
      h = r.height;
      waterCanvas.width = Math.round(w * dpr);
      waterCanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function spawnCluster(cx, cy, count = 14) {
      for (let i = 0; i < count; i++) {
        drops.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy + (Math.random() - 0.5) * 60,
          r: 2.5 + Math.random() * 6.5,
          vy: 0.3 + Math.random() * 1.4,
          vx: (Math.random() - 0.5) * 0.4,
          life: 1,
        });
      }
      if (drops.length > 140) drops.splice(0, drops.length - 140);
      if (!running) { running = true; requestAnimationFrame(drawWater); }
    }

    function drawWater() {
      ctx.clearRect(0, 0, w, h);
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        // Faster rolling on the PPF glossy side (right of split)
        const splitX = (curSplit / 100) * w;
        const onGloss = d.x > splitX;
        if (onGloss) {
          d.vy = Math.min(5.2, d.vy + 0.08 * (d.r / 5));
        } else {
          d.vy = Math.min(0.6, d.vy * 0.94);
        }
        d.y += d.vy;
        d.x += d.vx;
        if (d.y > h + 20) { drops.splice(i, 1); continue; }

        const g = ctx.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.35, 0.5, d.x, d.y, d.r);
        g.addColorStop(0, 'rgba(255,255,255,0.92)');
        g.addColorStop(0.55, onGloss ? 'rgba(210,230,255,0.45)' : 'rgba(200,205,215,0.22)');
        g.addColorStop(1, 'rgba(0,0,0,0.28)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (drops.length > 0) {
        requestAnimationFrame(drawWater);
      } else {
        running = false;
      }
    }

    // Seed initial beads on the glossy side so the lab looks alive
    if (!reduced) spawnCluster(w * 0.72, h * 0.22, 18);

    waterCanvas.addEventListener('click', (e) => {
      const r = waterCanvas.getBoundingClientRect();
      spawnCluster(e.clientX - r.left, e.clientY - r.top, 16);
    });
    if (splashBtn) {
      splashBtn.addEventListener('click', () => {
        spawnCluster(w * (0.45 + Math.random() * 0.42), h * (0.12 + Math.random() * 0.28), 26);
      });
    }
    if (wipeDropsBtn) {
      wipeDropsBtn.addEventListener('click', () => {
        drops.length = 0;
        ctx.clearRect(0, 0, w, h);
        running = false;
      });
    }
  }

  // 1st / 2nd Floor Architectural Switcher
  const floorSwitch = document.querySelector('.floor-switch');
  const floorTrack = document.getElementById('floorTrack');
  const floorBtns = [...document.querySelectorAll('.floor-btn')];
  floorBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isFloor2 = btn.dataset.floor === '2';
      floorBtns.forEach((b) => {
        const ok = b === btn;
        b.classList.toggle('is-active', ok);
        b.setAttribute('aria-selected', String(ok));
      });
      if (floorSwitch) floorSwitch.classList.toggle('is-floor2', isFloor2);
      if (floorTrack) floorTrack.classList.toggle('is-floor2', isFloor2);
    });
  });

  // Spotlight hover border tracking
  if (!reduced) {
    document.querySelectorAll('[data-spot]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--sx', `${e.clientX - r.left}px`);
        card.style.setProperty('--sy', `${e.clientY - r.top}px`);
      });
    });
  }

  // Reviews filter
  const rtabs = [...document.querySelectorAll('.rtab')];
  const rboxes = [...document.querySelectorAll('.rev-box')];
  const rgrid = document.getElementById('revGrid');
  rtabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const topic = tab.dataset.topic || 'all';
      rtabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      let vis = 0;
      rboxes.forEach((box) => {
        const show = topic === 'all' || box.dataset.topic === topic;
        box.classList.toggle('is-hidden', !show);
        if (show) vis++;
      });
      if (rgrid) rgrid.style.gridTemplateColumns = vis === 1 ? 'minmax(0, 1fr)' : '';
    });
  });

  // Copy toast
  const toast = document.getElementById('toast');
  let timer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy || '';
      const label = btn.dataset.label || 'Скопировано';
      try { await navigator.clipboard.writeText(val); showToast(`${label}: ${val}`); }
      catch { showToast(val); }
    });
  });
})();
