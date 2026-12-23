(() => {
  const WA_BASE = 'https://wa.me/79185224411';
  const TG_BASE = 'https://t.me/+79185224411';

  let selectedService = 'Удаление царапин';
  let toastTimer;

  const noteInput = document.getElementById('noteInput');
  const messagePreview = document.getElementById('messagePreview');
  const tgLink = document.getElementById('tgLink');
  const waLink = document.getElementById('waLink');
  const toastEl = document.getElementById('toast');

  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
  }

  function updateOpenStatus() {
    const pill = document.getElementById('openStatus');
    const text = document.getElementById('openStatusText');
    if (!pill || !text) return;
    try {
      const hm = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
      const [h, m] = hm.split(':').map(Number);
      const mins = h * 60 + m;
      const isOpen = mins >= 9 * 60 && mins < 19 * 60;
      pill.classList.toggle('is-closed', !isOpen);
      text.textContent = isOpen ? 'Открыто до 19:00' : 'Закрыто · с 09:00 до 19:00';
    } catch {
      text.textContent = 'Ежедневно с 09:00 до 19:00';
    }
  }

  function buildMessage() {
    const note = noteInput.value.trim();
    const lines = [
      `Здравствуйте! Интересует услуга: ${selectedService} (Detailing perfect car161).`
    ];
    if (note) lines.push(`Комментарий: ${note}`);
    lines.push('Отправляю фото для оценки стоимости.');
    return lines.join('\n');
  }

  function syncEstimator() {
    const msg = buildMessage();
    messagePreview.textContent = msg;
    const enc = encodeURIComponent(msg);
    waLink.href = `${WA_BASE}?text=${enc}`;
    tgLink.href = `${TG_BASE}`;
    document.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.service === selectedService);
    });
  }

  document.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedService = btn.dataset.service;
      syncEstimator();
    });
  });

  document.querySelectorAll('[data-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedService = btn.dataset.pick;
      syncEstimator();
      document.getElementById('estimate').scrollIntoView({ behavior: 'smooth' });
    });
  });

  noteInput.addEventListener('input', syncEstimator);

  document.getElementById('copyMsgBtn').addEventListener('click', () => {
    navigator.clipboard?.writeText(buildMessage()).then(
      () => showToast('Текст сообщения скопирован'),
      () => showToast('Не удалось скопировать')
    );
  });

  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      navigator.clipboard?.writeText(copyBtn.dataset.copy).then(
        () => showToast('Скопировано'),
        () => showToast('Не удалось скопировать')
      );
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  updateOpenStatus();
  syncEstimator();
})();
