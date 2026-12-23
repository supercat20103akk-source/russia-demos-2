(() => {
  document.documentElement.classList.add('has-js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Thread scroll progress
  const progressEl = document.getElementById('threadProgress');
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    if (progressEl) progressEl.style.transform = `scaleX(${p})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Animated counters in cover strip
  if (!reduced) {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseFloat(el.dataset.count || '0');
      const dec = Number(el.dataset.decimals || 0);
      const start = performance.now();
      const dur = 950;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = (target * eased).toFixed(dec).replace('.', ',');
        el.textContent = val;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  // Scroll reveals
  const reveals = [...document.querySelectorAll('.reveal')];
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 3, 2) * 80}ms`;
      io.observe(el);
    });
  }

  // Split Atelier Board switcher
  const boardTabs = [...document.querySelectorAll('.board-tab')];
  const stories = [...document.querySelectorAll('.story-card')];
  boardTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = tab.dataset.panel;
      boardTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      stories.forEach((s) => s.classList.toggle('is-active', s.dataset.story === idx));
    });
  });

  // Live WhatsApp Message Studio
  const waChips = [...document.querySelectorAll('.wa-chip')];
  const garmentInput = document.getElementById('garmentInput');
  const chatBubble = document.getElementById('chatBubble');
  const waSendBtn = document.getElementById('waSendBtn');
  const copyMsgBtn = document.getElementById('copyMsgBtn');
  const BASE_WA = 'https://wa.me/79030256353?text=';

  let currentTopic = 'подшив или мелкий ремонт';
  function updateWA(animate = false) {
    const note = (garmentInput?.value || '').trim();
    const text = note
      ? `Здравствуйте! Подскажите, пожалуйста, стоимость и срок: ${currentTopic} (${note}).`
      : `Здравствуйте! Подскажите, пожалуйста, стоимость и срок: ${currentTopic}.`;
    if (chatBubble) {
      chatBubble.textContent = text;
      if (animate && !reduced) {
        chatBubble.classList.remove('pop');
        void chatBubble.offsetWidth;
        chatBubble.classList.add('pop');
      }
    }
    if (waSendBtn) waSendBtn.href = `${BASE_WA}${encodeURIComponent(text)}`;
    return text;
  }
  updateWA(false);

  waChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      waChips.forEach((c) => c.classList.toggle('is-active', c === chip));
      currentTopic = chip.dataset.msg || currentTopic;
      updateWA(true);
    });
  });
  if (garmentInput) {
    garmentInput.addEventListener('input', () => updateWA(false));
  }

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
      const text = updateWA(false);
      try {
        await navigator.clipboard.writeText(text);
        showToast('Текст сообщения скопирован');
      } catch {
        showToast('Не удалось скопировать');
      }
    });
  }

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
