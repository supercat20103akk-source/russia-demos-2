(() => {
  'use strict';

  const BOUQUETS = {
    duo: { id: 'duo', name: 'Дуо-букет', price: '2 680 ₽' },
    mix52: { id: 'mix52', name: 'Сборный букет №52', price: '2 850 ₽' },
    roses19: { id: 'roses19', name: '19 роз 60-70 см', price: '3 370 ₽' }
  };

  let selectedBouquetId = 'duo';
  let userEditedMessage = false;
  let toastTimer = null;

  const toastEl = document.getElementById('toast');
  const permClockEl = document.getElementById('permClock');
  const liveStatusEls = document.querySelectorAll('[data-live-status]');

  const selectedNameEl = document.getElementById('selectedBouquetName');
  const selectedPriceEl = document.getElementById('selectedBouquetPrice');
  const inquiryMessageEl = document.getElementById('inquiryMessage');
  const copyInquiryBtn = document.getElementById('copyInquiryBtn');

  const bouquetCards = document.querySelectorAll('.bouquet-card');
  const selectButtons = document.querySelectorAll('[data-select-bouquet]');
  const messengerLinks = document.querySelectorAll('[data-messenger-link]');
  const copyButtons = document.querySelectorAll('[data-copy-text]');

  const burgerBtn = document.getElementById('burgerBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavClose = document.getElementById('mobileNavClose');

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2500);
  }

  async function copyText(text, successMessage) {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(successMessage || 'Скопировано');
    } catch {
      showToast('Не удалось скопировать');
    }
  }

  function buildDefaultMessage(bouquet) {
    return `Здравствуйте! Интересует букет «${bouquet.name}» (${bouquet.price}). Подскажите, пожалуйста, по наличию и оформлению.`;
  }

  function renderSelectedBouquet() {
    const bouquet = BOUQUETS[selectedBouquetId] || BOUQUETS.duo;

    if (selectedNameEl) selectedNameEl.textContent = bouquet.name;
    if (selectedPriceEl) selectedPriceEl.textContent = bouquet.price;

    if (inquiryMessageEl && !userEditedMessage) {
      inquiryMessageEl.value = buildDefaultMessage(bouquet);
    }

    bouquetCards.forEach((card) => {
      const isActive = card.dataset.bouquetId === bouquet.id;
      card.classList.toggle('is-selected', isActive);
    });

    selectButtons.forEach((btn) => {
      const isActive = btn.dataset.selectBouquet === bouquet.id;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      if (btn.classList.contains('btn-select')) {
        btn.textContent = isActive ? 'Выбран для запроса' : 'Выбрать букет';
      }
    });
  }

  function selectBouquet(id, scrollToInquiry) {
    if (!BOUQUETS[id]) return;
    selectedBouquetId = id;
    userEditedMessage = false;
    renderSelectedBouquet();

    if (scrollToInquiry) {
      const inquiryEl = document.getElementById('inquiry');
      if (inquiryEl) {
        inquiryEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  function updatePermStatus() {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Asia/Yekaterinburg',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });

    const parts = formatter.formatToParts(now);
    const hourPart = parts.find((p) => p.type === 'hour');
    const minutePart = parts.find((p) => p.type === 'minute');
    const hour = hourPart ? Number(hourPart.value) : 12;
    const minute = minutePart ? Number(minutePart.value) : 0;
    const timeString = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    const totalMinutes = hour * 60 + minute;
    const openMinutes = 9 * 60;
    const closeMinutes = 22 * 60;
    const isOpen = totalMinutes >= openMinutes && totalMinutes < closeMinutes;

    const statusText = isOpen
      ? `Открыто сейчас · до 22:00 (${timeString})`
      : `Закрыто сейчас · с 09:00 (${timeString})`;

    liveStatusEls.forEach((el) => {
      el.classList.toggle('is-open', isOpen);
      el.classList.toggle('is-closed', !isOpen);
      const labelEl = el.querySelector('.status-label');
      if (labelEl) {
        labelEl.textContent = statusText;
      }
    });

    if (permClockEl) {
      permClockEl.textContent = isOpen
        ? `В Перми сейчас ${timeString} — салон открыт`
        : `В Перми сейчас ${timeString} — откроется в 09:00`;
    }
  }

  function setDrawerOpen(open) {
    if (!mobileNavDrawer || !burgerBtn) return;
    mobileNavDrawer.classList.toggle('is-open', open);
    mobileNavDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    burgerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  selectButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.selectBouquet;
      const fromCard = btn.classList.contains('btn-select');
      selectBouquet(id, fromCard);
    });
  });

  if (inquiryMessageEl) {
    inquiryMessageEl.addEventListener('input', () => {
      userEditedMessage = inquiryMessageEl.value.trim().length > 0;
    });
  }

  if (copyInquiryBtn) {
    copyInquiryBtn.addEventListener('click', () => {
      const text = inquiryMessageEl ? inquiryMessageEl.value.trim() : '';
      copyText(text, 'Текст обращения скопирован');
    });
  }

  messengerLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const channel = link.dataset.messengerLink || 'мессенджер';
      const text = inquiryMessageEl ? inquiryMessageEl.value.trim() : '';
      if (text) {
        copyText(text, `Текст скопирован — вставьте его в ${channel}`);
      }
    });
  });

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.copyText || '';
      const label = btn.dataset.copyLabel || 'Скопировано';
      copyText(value, label);
    });
  });

  if (burgerBtn) {
    burgerBtn.addEventListener('click', () => setDrawerOpen(true));
  }

  if (mobileNavClose) {
    mobileNavClose.addEventListener('click', () => setDrawerOpen(false));
  }

  if (mobileNavDrawer) {
    mobileNavDrawer.addEventListener('click', (event) => {
      if (event.target === mobileNavDrawer || event.target.closest('a')) {
        setDrawerOpen(false);
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileNavDrawer && mobileNavDrawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  renderSelectedBouquet();
  updatePermStatus();
  window.setInterval(updatePermStatus, 30000);
})();
