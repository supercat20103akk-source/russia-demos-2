(() => {
  document.documentElement.classList.add('has-js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Laser scroll progress
  const laser = document.getElementById('laserProgress');
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    if (laser) laser.style.transform = `scaleX(${p})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Animated circular gauge + review counter
  const arc = document.getElementById('gaugeArc');
  const revCount = document.getElementById('revCount');
  if (arc) {
    requestAnimationFrame(() => { arc.style.strokeDashoffset = '0'; });
  }
  if (revCount && !reduced) {
    const target = Number(revCount.dataset.target || 79);
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1000);
      const eased = 1 - Math.pow(1 - t, 3);
      revCount.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Hero mouse spotlight
  const hero = document.getElementById('hero');
  const heroSpot = document.getElementById('heroSpot');
  if (hero && heroSpot && !reduced) {
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      heroSpot.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
      heroSpot.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  }

  // Interactive PPF film sheen lab
  const hood = document.getElementById('hoodStage');
  const beam = document.getElementById('hoodBeam');
  const finishName = document.getElementById('finishName');
  const finishKind = document.getElementById('finishKind');
  const swatches = [...document.querySelectorAll('.swatch')];
  swatches.forEach((sw) => {
    sw.addEventListener('click', () => {
      swatches.forEach((s) => s.classList.toggle('is-active', s === sw));
      if (hood) {
        hood.style.setProperty('--swatch-a', sw.dataset.a);
        hood.style.setProperty('--swatch-b', sw.dataset.b);
        hood.style.setProperty('--swatch-shine', sw.dataset.shine);
        hood.style.setProperty('--swatch-edge', sw.dataset.edge);
      }
      if (finishName) finishName.textContent = sw.dataset.name || '';
      if (finishKind) finishKind.textContent = sw.dataset.kind || '';
    });
  });
  if (hood && beam && !reduced) {
    hood.addEventListener('mousemove', (e) => {
      const r = hood.getBoundingClientRect();
      beam.style.setProperty('--hx', `${((e.clientX - r.left) / r.width) * 100}%`);
      beam.style.setProperty('--hy', `${((e.clientY - r.top) / r.height) * 100}%`);
    });
  }

  // Spotlight hover border tracking
  if (!reduced) {
    document.querySelectorAll('[data-spot]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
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

  // Scroll reveals
  const reveals = [...document.querySelectorAll('.reveal')];
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.1 });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 3, 2) * 75}ms`;
      io.observe(el);
    });
  }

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
      try {
        await navigator.clipboard.writeText(val);
        showToast(`${label}: ${val}`);
      } catch {
        showToast(val);
      }
    });
  });
})();
