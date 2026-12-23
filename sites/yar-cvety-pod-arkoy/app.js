(() => {
  const REQUEST_TOPICS = {
    today: {
      label: 'Свежий букет на сегодня',
      message:
        'Здравствуйте! Подскажите, пожалуйста, какие готовые лаконичные букеты и свежие цветы сейчас есть в наличии в салоне «Цветы под аркой» на Ленинградском проспекте, 47?',
    },
    stems: {
      label: 'Уточнить тюльпаны / хризантемы',
      message:
        'Здравствуйте! Хочу уточнить наличие свежих тюльпанов и хризантем в салоне «Цветы под аркой» на Ленинградском проспекте, 47 и актуальную стоимость.',
    },
    composition: {
      label: 'Подбор композиции',
      message:
        'Здравствуйте! Помогите, пожалуйста, подобрать цветочную композицию в салоне «Цветы под аркой» на Ленинградском проспекте, 47 и сориентируйте по вариантам и стоимости.',
    },
  };

  const WHATSAPP_BASE = 'https://wa.me/79201006006';

  let activeTopic = 'today';
  let toastTimer = null;

  const topicButtons = document.querySelectorAll('.topic-btn');
  const noteInput = document.getElementById('bouquetNote');
  const clearNoteBtn = document.getElementById('clearNoteBtn');
  const previewTopicLabel = document.getElementById('previewTopicLabel');
  const requestOutput = document.getElementById('requestOutput');
  const whatsappSendBtn = document.getElementById('whatsappSendBtn');
  const vkSendBtn = document.getElementById('vkSendBtn');
  const copyRequestBtn = document.getElementById('copyRequestBtn');
  const copyTriggers = document.querySelectorAll('[data-copy]');
  const toastEl = document.getElementById('toast');

  const burgerBtn = document.getElementById('burgerBtn');
  const drawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');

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

  function buildMessage() {
    const topic = REQUEST_TOPICS[activeTopic] || REQUEST_TOPICS.today;
    const note = noteInput ? noteInput.value.trim() : '';
    return note ? `${topic.message}\nПожелания: ${note}` : topic.message;
  }

  function renderComposer() {
    const topic = REQUEST_TOPICS[activeTopic] || REQUEST_TOPICS.today;
    const message = buildMessage();

    if (previewTopicLabel) {
      previewTopicLabel.textContent = topic.label;
    }

    if (requestOutput) {
      requestOutput.textContent = message;
    }

    if (whatsappSendBtn) {
      whatsappSendBtn.href = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
    }
  }

  topicButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextTopic = button.getAttribute('data-topic');
      if (!nextTopic || !REQUEST_TOPICS[nextTopic]) return;

      activeTopic = nextTopic;
      topicButtons.forEach((btn) => {
        const isCurrent = btn === button;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
      });
      renderComposer();
    });
  });

  if (noteInput) {
    noteInput.addEventListener('input', renderComposer);
  }

  if (clearNoteBtn && noteInput) {
    clearNoteBtn.addEventListener('click', () => {
      noteInput.value = '';
      renderComposer();
      noteInput.focus();
    });
  }

  if (copyRequestBtn) {
    copyRequestBtn.addEventListener('click', () => {
      copyText(buildMessage(), 'Текст запроса скопирован');
    });
  }

  if (vkSendBtn) {
    vkSendBtn.addEventListener('click', () => {
      copyText(buildMessage(), 'Текст запроса скопирован — можно вставить в VK');
    });
  }

  copyTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const value = trigger.getAttribute('data-copy');
      const toastMessage = trigger.getAttribute('data-toast') || 'Скопировано';
      if (value) {
        copyText(value, toastMessage);
      }
    });
  });

  function setDrawerOpen(isOpen) {
    if (!drawer || !burgerBtn) return;
    drawer.classList.toggle('is-open', isOpen);
    drawer.setAttribute('aria-hidden', String(!isOpen));
    burgerBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (burgerBtn) {
    burgerBtn.addEventListener('click', () => setDrawerOpen(true));
  }

  if (drawerClose) {
    drawerClose.addEventListener('click', () => setDrawerOpen(false));
  }

  if (drawer) {
    drawer.addEventListener('click', (event) => {
      if (event.target === drawer) {
        setDrawerOpen(false);
      }
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  renderComposer();
})();
