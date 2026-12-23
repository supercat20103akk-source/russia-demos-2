(() => {
  const SCRIPTS = {
    today: {
      title: 'Букет на сегодня',
      greeting:
        'Здравствуйте! Подскажите, пожалуйста, какие готовые букеты или свежие цветы сейчас есть на витрине в магазине на Проспекте Труда, 25Б?',
      checks: [
        'Уточнить актуальное наличие цветов и время сборки',
        'Уточнить итоговую стоимость букета и упаковки',
        'Подтвердить удобный способ оплаты (карта, QR-код, перевод или наличные)',
      ],
    },
    wedding: {
      title: 'Свадебная флористика',
      greeting:
        'Здравствуйте! Хочу обсудить заказ свадебного букета невесты и бутоньерки в магазине «Магнолия». Подскажите, пожалуйста, к какому времени можно всё подготовить?',
      checks: [
        'Назвать нужную дату и время готовности заказа',
        'Уточнить доступные цветы под ваш запрос',
        'Согласовать детали букета и условия оплаты',
      ],
    },
    stock: {
      title: 'Уточнить наличие цветов',
      greeting:
        'Здравствуйте! Звоню уточнить, какие свежие цветы сейчас есть в наличии и когда лучше зайти в магазин на Проспекте Труда, 25Б.',
      checks: [
        'Уточнить нужные оттенки и количество стеблей',
        'Попросить сориентировать по состоянию цветов и стоимости',
        'Уточнить, можно ли отложить цветы до вашего визита',
      ],
    },
  };

  let activeTopic = 'today';

  const topicButtons = document.querySelectorAll('.topic-btn');
  const noteInput = document.getElementById('callNote');
  const clearNoteBtn = document.getElementById('clearNoteBtn');
  const scriptTitleEl = document.getElementById('scriptTitle');
  const scriptOutputEl = document.getElementById('scriptOutput');
  const scriptChecklistEl = document.getElementById('scriptChecklist');
  const copyScriptBtn = document.getElementById('copyScriptBtn');
  const toastEl = document.getElementById('toast');

  const burgerBtn = document.getElementById('burgerBtn');
  const drawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      showToast(successMessage);
    } catch {
      showToast('Не удалось скопировать текст');
    }
  }

  function buildScriptText() {
    const config = SCRIPTS[activeTopic] || SCRIPTS.today;
    const note = noteInput ? noteInput.value.trim() : '';
    const noteLine = note ? ` Пожелание: ${note}.` : '';
    return `${config.greeting}${noteLine}`;
  }

  function renderScript() {
    const config = SCRIPTS[activeTopic] || SCRIPTS.today;
    if (scriptTitleEl) scriptTitleEl.textContent = config.title;
    if (scriptOutputEl) scriptOutputEl.textContent = buildScriptText();

    if (scriptChecklistEl) {
      scriptChecklistEl.replaceChildren();
      config.checks.forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        scriptChecklistEl.appendChild(li);
      });
    }
  }

  topicButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTopic = btn.dataset.topic;
      if (!nextTopic || !SCRIPTS[nextTopic]) return;
      activeTopic = nextTopic;

      topicButtons.forEach((item) => {
        const isCurrent = item === btn;
        item.classList.toggle('is-active', isCurrent);
        item.setAttribute('aria-pressed', String(isCurrent));
      });

      renderScript();
    });
  });

  if (noteInput) {
    noteInput.addEventListener('input', renderScript);
  }

  if (clearNoteBtn && noteInput) {
    clearNoteBtn.addEventListener('click', () => {
      noteInput.value = '';
      renderScript();
      noteInput.focus();
    });
  }

  if (copyScriptBtn) {
    copyScriptBtn.addEventListener('click', () => {
      const config = SCRIPTS[activeTopic] || SCRIPTS.today;
      const fullText = [
        `Магнолия (+7 (951) 862-52-14) — ${config.title}`,
        buildScriptText(),
        '',
        'Что уточнить:',
        ...config.checks.map((item) => `• ${item}`),
      ].join('\n');

      copyText(fullText, 'Памятка для звонка скопирована');
    });
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Скопировано';
      if (value) copyText(value, label);
    });
  });

  function setDrawerOpen(isOpen) {
    if (!drawer || !burgerBtn) return;
    drawer.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (burgerBtn && drawer) {
    burgerBtn.addEventListener('click', () => setDrawerOpen(true));
    if (drawerClose) {
      drawerClose.addEventListener('click', () => setDrawerOpen(false));
    }
    drawer.addEventListener('click', (event) => {
      if (event.target === drawer) setDrawerOpen(false);
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  const revealTargets = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealTargets.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  renderScript();
})();
