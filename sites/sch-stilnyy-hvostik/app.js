(function () {
  'use strict';

  const WHATSAPP_BASE = 'https://wa.me/79882825155';
  const DEFAULT_TOPICS = ['Стрижка и гигиенический уход'];

  const state = {
    topics: new Set(DEFAULT_TOPICS),
    pet: '',
    preferredTime: '',
    note: ''
  };

  const els = {
    liveStatusPill: document.getElementById('liveStatusPill'),
    liveStatusText: document.getElementById('liveStatusText'),
    contactsLiveStatus: document.getElementById('contactsLiveStatus'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileNav: document.getElementById('mobileNav'),
    topicPills: document.getElementById('topicPills'),
    petInput: document.getElementById('petInput'),
    timeInput: document.getElementById('timeInput'),
    noteInput: document.getElementById('noteInput'),
    messagePreview: document.getElementById('messagePreview'),
    whatsappSendBtn: document.getElementById('whatsappSendBtn'),
    telegramSendBtn: document.getElementById('telegramSendBtn'),
    vkSendBtn: document.getElementById('vkSendBtn'),
    copyMessageBtn: document.getElementById('copyMessageBtn'),
    resetComposerBtn: document.getElementById('resetComposerBtn'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.hidden = true;
    }, 2600);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      if (successMessage) {
        showToast(successMessage);
      }
      return true;
    } catch (_) {
      showToast('Не удалось скопировать текст');
      return false;
    }
  }

  function updateLiveStatus() {
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Moscow',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      const parts = formatter.formatToParts(new Date());
      const rawHour = parts.find(function (p) { return p.type === 'hour'; })?.value || '00';
      const minuteStr = parts.find(function (p) { return p.type === 'minute'; })?.value || '00';
      const hour = Number(rawHour) === 24 ? 0 : Number(rawHour);
      const minute = Number(minuteStr);
      const totalMinutes = hour * 60 + minute;
      const isOpen = totalMinutes >= 10 * 60 && totalMinutes < 18 * 60;
      const clock = String(hour).padStart(2, '0') + ':' + minuteStr;

      if (els.liveStatusPill && els.liveStatusText) {
        els.liveStatusPill.classList.toggle('is-open', isOpen);
        els.liveStatusPill.classList.toggle('is-closed', !isOpen);
        els.liveStatusText.textContent = isOpen
          ? 'Открыто сейчас (' + clock + ' МСК) · Сочи · До 18:00 по записи'
          : 'Сейчас закрыто (' + clock + ' МСК) · Сочи · Ежедневно 10:00–18:00';
      }

      if (els.contactsLiveStatus) {
        els.contactsLiveStatus.classList.toggle('is-closed', !isOpen);
        els.contactsLiveStatus.textContent = isOpen
          ? 'Сейчас открыто · Сочи (' + clock + ' МСК)'
          : 'Сейчас нерабочее время · откроется в 10:00 МСК';
      }
    } catch (_) {
      // Keep static fallback text if Intl timeZone is unavailable
    }
  }

  function buildBookingMessage() {
    const lines = [
      'Здравствуйте! Хочу записать питомца в зоосалон «Стильный Хвостик» (Сочи).'
    ];

    const selectedTopics = Array.from(state.topics);
    if (selectedTopics.length > 0) {
      lines.push('Направление: ' + selectedTopics.join(', ') + '.');
    }

    if (state.pet.trim()) {
      lines.push('Питомец: ' + state.pet.trim() + '.');
    }

    if (state.preferredTime.trim()) {
      lines.push('Удобное время: ' + state.preferredTime.trim() + '.');
    }

    if (state.note.trim()) {
      lines.push('Комментарий: ' + state.note.trim() + '.');
    }

    lines.push('Подскажите, пожалуйста, свободные окна и стоимость.');
    return lines.join('\n');
  }

  function renderComposer() {
    const message = buildBookingMessage();
    if (els.messagePreview) {
      els.messagePreview.textContent = message;
    }
    if (els.whatsappSendBtn) {
      els.whatsappSendBtn.href = WHATSAPP_BASE + '?text=' + encodeURIComponent(message);
    }
  }

  function syncTopicButtons() {
    if (!els.topicPills) return;
    const buttons = els.topicPills.querySelectorAll('.topic-pill');
    buttons.forEach(function (btn) {
      const topic = btn.getAttribute('data-topic');
      const active = state.topics.has(topic);
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function bindComposer() {
    if (els.topicPills) {
      els.topicPills.addEventListener('click', function (event) {
        const btn = event.target.closest('.topic-pill');
        if (!btn) return;
        const topic = btn.getAttribute('data-topic');
        if (!topic) return;

        if (state.topics.has(topic)) {
          if (state.topics.size > 1) {
            state.topics.delete(topic);
          } else {
            showToast('Должно остаться хотя бы одно направление');
            return;
          }
        } else {
          state.topics.add(topic);
        }

        syncTopicButtons();
        renderComposer();
      });
    }

    if (els.petInput) {
      els.petInput.addEventListener('input', function () {
        state.pet = els.petInput.value;
        renderComposer();
      });
    }

    if (els.timeInput) {
      els.timeInput.addEventListener('input', function () {
        state.preferredTime = els.timeInput.value;
        renderComposer();
      });
    }

    if (els.noteInput) {
      els.noteInput.addEventListener('input', function () {
        state.note = els.noteInput.value;
        renderComposer();
      });
    }

    if (els.copyMessageBtn) {
      els.copyMessageBtn.addEventListener('click', function () {
        copyText(buildBookingMessage(), 'Текст заявки скопирован');
      });
    }

    if (els.telegramSendBtn) {
      els.telegramSendBtn.addEventListener('click', function () {
        copyText(buildBookingMessage(), 'Текст скопирован — вставьте его в Telegram');
      });
    }

    if (els.vkSendBtn) {
      els.vkSendBtn.addEventListener('click', function () {
        copyText(buildBookingMessage(), 'Текст скопирован — вставьте его во ВКонтакте');
      });
    }

    if (els.resetComposerBtn) {
      els.resetComposerBtn.addEventListener('click', function () {
        state.topics = new Set(DEFAULT_TOPICS);
        state.pet = '';
        state.preferredTime = '';
        state.note = '';
        if (els.petInput) els.petInput.value = '';
        if (els.timeInput) els.timeInput.value = '';
        if (els.noteInput) els.noteInput.value = '';
        syncTopicButtons();
        renderComposer();
        showToast('Заявка сброшена');
      });
    }
  }

  function bindCopyButtons() {
    document.addEventListener('click', function (event) {
      const btn = event.target.closest('[data-copy]');
      if (!btn) return;
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Скопировано';
      if (value) {
        copyText(value, label);
      }
    });
  }

  function bindMobileMenu() {
    if (!els.mobileMenuBtn || !els.mobileNav) return;

    els.mobileMenuBtn.addEventListener('click', function () {
      const expanded = els.mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      els.mobileMenuBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      els.mobileNav.hidden = expanded;
    });

    els.mobileNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        els.mobileMenuBtn.setAttribute('aria-expanded', 'false');
        els.mobileNav.hidden = true;
      }
    });
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  syncTopicButtons();
  renderComposer();
  bindComposer();
  bindCopyButtons();
  bindMobileMenu();
})();
