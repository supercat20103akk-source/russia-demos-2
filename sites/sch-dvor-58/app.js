(() => {
  'use strict';

  const TIMEZONE = 'Europe/Moscow';
  const OPEN_MIN = 10 * 60; // 10:00
  const CLOSE_MIN = 20 * 60; // 20:00

  function getMoscowNow() {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());

    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    return { hour, minute, totalMin: hour * 60 + minute };
  }

  function updateLiveStatus() {
    const pill = document.getElementById('liveStatusPill');
    const textEl = document.getElementById('liveStatusText');
    const contactsStatusEl = document.getElementById('contactsStatusLine');
    if (!pill || !textEl) return;

    const { hour, minute, totalMin } = getMoscowNow();
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    const isOpen = totalMin >= OPEN_MIN && totalMin < CLOSE_MIN;

    pill.classList.remove('is-open', 'is-closed');
    pill.classList.add(isOpen ? 'is-open' : 'is-closed');

    if (isOpen) {
      textEl.textContent = `Открыто сейчас · Сочи ${hh}:${mm} (до 20:00)`;
      if (contactsStatusEl) {
        contactsStatusEl.textContent = `Сейчас открыто · Сочи ${hh}:${mm} (10:00–20:00)`;
      }
    } else {
      textEl.textContent = `Сейчас закрыто · Сочи ${hh}:${mm} · Ежедневно 10:00–20:00`;
      if (contactsStatusEl) {
        contactsStatusEl.textContent = `Сейчас закрыто · Сочи ${hh}:${mm} (открытие в 10:00)`;
      }
    }
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mobileNav');
    if (!btn || !nav) return;

    const toggle = (forceState) => {
      const next = typeof forceState === 'boolean' ? forceState : nav.hidden;
      nav.hidden = !next;
      btn.setAttribute('aria-expanded', String(next));
      btn.setAttribute('aria-label', next ? 'Закрыть меню' : 'Открыть меню');
    };

    btn.addEventListener('click', () => toggle());

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggle(false));
    });
  }

  function initScenarioTabs() {
    const tabs = Array.from(document.querySelectorAll('.scenario-tab[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('.scenario-panel[role="tabpanel"]'));
    if (tabs.length === 0 || panels.length === 0) return;

    const activate = (targetTab, shouldFocus = false) => {
      const panelId = targetTab.getAttribute('aria-controls');

      tabs.forEach((tab) => {
        const active = tab === targetTab;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });

      panels.forEach((panel) => {
        const active = panel.id === panelId;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });

      if (shouldFocus) {
        targetTab.focus();
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab, false));

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          activate(tabs[nextIndex], true);
        }
      });
    });
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('copyToast');
    const toastText = document.getElementById('copyToastText');
    if (!toast || !toastText) return;

    toastText.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      setTimeout(() => {
        if (!toast.classList.contains('is-visible')) {
          toast.hidden = true;
        }
      }, 220);
    }, 2400);
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(area);
    }
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy');
        const label = btn.getAttribute('data-copy-label') || 'Скопировано';
        if (!value) return;

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value);
          } else {
            fallbackCopy(value);
          }
          showToast(label);
        } catch {
          fallbackCopy(value);
          showToast(label);
        }
      });
    });
  }

  updateLiveStatus();
  setInterval(updateLiveStatus, 60000);
  initMobileMenu();
  initScenarioTabs();
  initCopyButtons();
})();
