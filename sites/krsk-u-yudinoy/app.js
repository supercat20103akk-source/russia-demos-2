(() => {
  const WHATSAPP_BASE = 'https://wa.me/79029110353';

  const TOPIC_LINES = {
    jacket: 'Нужен ремонт куртки / одежды — хочу уточнить, возможно ли аккуратно восстановить изделие.',
    fitting: 'Интересует подшивка и подгонка одежды по фигуре.',
    timing: 'Подскажите, пожалуйста, ближайшие сроки готовности и ориентир по стоимости при осмотре.',
  };

  const checkboxes = Array.from(document.querySelectorAll('input[name="topic"]'));
  const noteInput = document.getElementById('garment-note');
  const outputEl = document.getElementById('request-output');
  const whatsappBtn = document.getElementById('whatsapp-send-btn');
  const telegramBtn = document.getElementById('telegram-send-btn');
  const copyRequestBtn = document.getElementById('copy-request-btn');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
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
      showToast('Не удалось скопировать автоматически');
    }
  }

  function buildRequestText() {
    const selected = checkboxes
      .filter((input) => input.checked)
      .map((input) => TOPIC_LINES[input.value])
      .filter(Boolean);

    const lines = ['Здравствуйте! Обращаюсь в ателье «у Юдиной» (ул. Дмитрия Мартынова, 18).'];

    if (selected.length > 0) {
      lines.push(...selected);
    } else {
      lines.push('Хочу уточнить возможность ремонта или подгонки одежды и свободное время для визита.');
    }

    const note = noteInput ? noteInput.value.trim() : '';
    if (note) {
      lines.push(`Деталь об изделии: ${note}.`);
    }

    return lines.join('\n');
  }

  function updateComposer() {
    const text = buildRequestText();
    if (outputEl) {
      outputEl.textContent = text;
    }
    if (whatsappBtn) {
      whatsappBtn.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(text)}`;
    }
  }

  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener('change', updateComposer);
  });

  if (noteInput) {
    noteInput.addEventListener('input', updateComposer);
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener('click', () => {
      copyText(buildRequestText(), 'Текст запроса скопирован');
    });
  }

  if (telegramBtn) {
    telegramBtn.addEventListener('click', () => {
      copyText(buildRequestText(), 'Текст скопирован для вставки в Telegram');
    });
  }

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', () => {
      const value = button.getAttribute('data-copy');
      const label = button.getAttribute('data-copy-label') || 'Скопировано';
      if (value) {
        copyText(value, label);
      }
    });
  });

  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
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
    revealNodes.forEach((node) => observer.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  updateComposer();
})();
