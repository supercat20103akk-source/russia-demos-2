(() => {
  const BOOKING_INTENTS = {
    haircut: {
      label: 'Записаться на стрижку',
      message: 'Здравствуйте! Хочу записаться на мужскую стрижку в барбершоп «Рокстар» (ул. Максима Горького, 54).'
    },
    beard: {
      label: 'Уточнить оформление бороды',
      message: 'Здравствуйте! Подскажите, пожалуйста, по оформлению бороды и записи в барбершоп «Рокстар».'
    },
    slots: {
      label: 'Свободные окна',
      message: 'Здравствуйте! Подскажите ближайшие свободные окна на запись в барбершоп «Рокстар» (работаете 10:00–21:00).'
    }
  };

  let activeIntent = 'haircut';
  let toastTimer = null;

  const toastEl = document.getElementById('toast');
  const intentLabelEl = document.getElementById('bookingIntentLabel');
  const messageTextEl = document.getElementById('bookingMessageText');
  const copyBookingBtn = document.getElementById('copyBookingBtn');

  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
  }

  function copyText(value, successMsg = 'Скопировано') {
    if (!value) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(
        () => showToast(successMsg),
        () => showToast('Не удалось скопировать')
      );
      return;
    }

    const temp = document.createElement('textarea');
    temp.value = value;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Не удалось скопировать');
    }
    document.body.removeChild(temp);
  }

  function updateOpenStatus() {
    const pill = document.getElementById('openStatus');
    const text = document.getElementById('openStatusText');
    if (!pill || !text) return;

    try {
      const hm = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Asia/Yekaterinburg',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      const [h, m] = hm.split(':').map(Number);
      const mins = h * 60 + m;
      const isOpen = mins >= 10 * 60 && mins < 21 * 60;
      pill.classList.toggle('is-closed', !isOpen);
      text.textContent = isOpen ? 'Открыто · до 21:00' : 'Закрыто · с 10:00 до 21:00';
    } catch {
      text.textContent = 'Ежедневно с 10:00 до 21:00';
    }
  }

  function setIntent(key) {
    if (!BOOKING_INTENTS[key]) return;
    activeIntent = key;
    const item = BOOKING_INTENTS[key];

    if (intentLabelEl) intentLabelEl.textContent = item.label;
    if (messageTextEl) messageTextEl.textContent = item.message;

    document.querySelectorAll('[data-intent]').forEach((btn) => {
      const active = btn.dataset.intent === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  document.addEventListener('click', (e) => {
    const intentBtn = e.target.closest('[data-intent]');
    if (intentBtn) {
      setIntent(intentBtn.dataset.intent);
      return;
    }

    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      copyText(copyBtn.dataset.copy, 'Скопировано в буфер');
    }
  });

  if (copyBookingBtn) {
    copyBookingBtn.addEventListener('click', () => {
      copyText(BOOKING_INTENTS[activeIntent].message, 'Текст обращения скопирован');
    });
  }

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  updateOpenStatus();
  setInterval(updateOpenStatus, 60000);
  setIntent(activeIntent);
})();
