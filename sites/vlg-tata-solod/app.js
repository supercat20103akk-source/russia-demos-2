(function () {
  const TOPICS = {
    'Ремонт одежды':
      'Здравствуйте! Хочу проконсультироваться по ремонту одежды в ателье Tata Solod и уточнить удобное время для визита по предварительному звонку.',
    'Индивидуальный пошив':
      'Здравствуйте! Интересует индивидуальный пошив в ателье Tata Solod. Подскажите, пожалуйста, когда можно прийти на консультацию по предварительному звонку.',
    'Уроки шитья':
      'Здравствуйте! Хочу записаться на уроки шитья в ателье Tata Solod и уточнить формат и доступное время занятий.'
  };

  let activeTopic = 'Ремонт одежды';
  let toastTimer = null;

  const topicButtons = document.querySelectorAll('.topic-btn');
  const noteInput = document.getElementById('helper-note');
  const previewBox = document.getElementById('script-preview');
  const topicBadge = document.getElementById('preview-topic-badge');
  const copyScriptBtn = document.getElementById('copy-script-btn');
  const toastEl = document.getElementById('toast');

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function copyText(text, label) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(label || 'Скопировано в буфер обмена');
        },
        function () {
          fallbackCopy(text, label);
        }
      );
      return;
    }
    fallbackCopy(text, label);
  }

  function fallbackCopy(text, label) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(label || 'Скопировано в буфер обмена');
    } catch (e) {
      showToast('Не удалось скопировать автоматически');
    }
    document.body.removeChild(area);
  }

  function buildScript() {
    const base = TOPICS[activeTopic] || TOPICS['Ремонт одежды'];
    const note = noteInput ? noteInput.value.trim() : '';
    if (!note) {
      return base;
    }
    return base + '\nУточнение: ' + note;
  }

  function updatePreview() {
    if (topicBadge) {
      topicBadge.textContent = activeTopic;
    }
    if (previewBox) {
      previewBox.textContent = buildScript();
    }
  }

  topicButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeTopic = btn.getAttribute('data-topic') || 'Ремонт одежды';
      topicButtons.forEach(function (item) {
        const isCurrent = item === btn;
        item.classList.toggle('is-active', isCurrent);
        item.setAttribute('aria-checked', isCurrent ? 'true' : 'false');
      });
      updatePreview();
    });
  });

  if (noteInput) {
    noteInput.addEventListener('input', updatePreview);
  }

  if (copyScriptBtn) {
    copyScriptBtn.addEventListener('click', function () {
      copyText(buildScript(), 'Текст обращения скопирован');
    });
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const value = btn.getAttribute('data-copy');
      const isPhone = value && value.indexOf('+7') === 0;
      copyText(value, isPhone ? 'Телефон скопирован' : 'Адрес скопирован');
    });
  });

  updatePreview();
})();
