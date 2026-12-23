(function () {
  'use strict';

  const BOUQUETS = [
    { id: 'chrysanthemum', index: '01', name: 'Букет из ромашковых хризантем', price: 4800, priceText: '4 800 ₽' },
    { id: 'chamomile', index: '02', name: 'Ромашки', price: 1750, priceText: '1 750 ₽' },
    { id: 'red-roses', index: '03', name: 'Букет из красных роз', price: 3950, priceText: '3 950 ₽' },
    { id: 'kenya-roses', index: '04', name: 'Кенийские розы', price: 2450, priceText: '2 450 ₽' },
    { id: 'tulips', index: '05', name: 'Букет из тюльпанов', price: 5150, priceText: '5 150 ₽' },
    { id: 'serenity', index: '06', name: 'Безмятежность', price: 2700, priceText: '2 700 ₽' }
  ];

  const WHATSAPP_BASE = 'https://wa.me/79082129456';

  const quantities = new Map();
  let toastTimer = null;

  const els = {
    grid: document.getElementById('bouquets-grid'),
    headerCount: document.getElementById('header-order-count'),
    heroCount: document.getElementById('hero-order-count'),
    catalogSummary: document.getElementById('catalog-order-summary'),
    floatingBar: document.getElementById('floating-order-bar'),
    floatingMeta: document.getElementById('floating-order-meta'),
    drawer: document.getElementById('order-drawer'),
    backdrop: document.getElementById('drawer-backdrop'),
    drawerClose: document.getElementById('drawer-close-btn'),
    drawerTriggers: Array.from(document.querySelectorAll('.drawer-trigger')),
    orderEmpty: document.getElementById('order-empty'),
    orderItems: document.getElementById('order-items'),
    drawerTotalCount: document.getElementById('drawer-total-count'),
    drawerTotalPrice: document.getElementById('drawer-total-price'),
    drawerCopyBtn: document.getElementById('drawer-copy-btn'),
    drawerClearBtn: document.getElementById('drawer-clear-btn'),
    drawerWaLink: document.getElementById('drawer-wa-link'),
    heroStatus: document.getElementById('hero-live-status'),
    contactsStatus: document.getElementById('contacts-live-status'),
    krskTimeLabel: document.getElementById('krsk-time-label'),
    toast: document.getElementById('toast')
  };

  function formatRub(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function pluralizeBouquets(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return count + ' букет';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return count + ' букета';
    return count + ' букетов';
  }

  function getQty(id) {
    return quantities.get(id) || 0;
  }

  function changeQty(id, delta) {
    const next = Math.max(0, getQty(id) + delta);
    if (next === 0) {
      quantities.delete(id);
    } else {
      quantities.set(id, next);
    }
    renderAll();
  }

  function getOrderEntries() {
    const entries = [];
    BOUQUETS.forEach(function (item) {
      const qty = getQty(item.id);
      if (qty > 0) {
        entries.push({
          item: item,
          qty: qty,
          subtotal: item.price * qty
        });
      }
    });
    return entries;
  }

  function buildOrderMessage(entries, totalSum) {
    const lines = ['Здравствуйте! Лист заказа для салона «Ветка сакуры»:'];
    entries.forEach(function (entry) {
      lines.push('— ' + entry.item.name + ' × ' + entry.qty + ' = ' + formatRub(entry.subtotal));
    });
    lines.push('Итого: ' + formatRub(totalSum));
    return lines.join('\n');
  }

  function createPetalSvg() {
    return (
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M12 3.5C13.4 6.1 13.4 8.7 12 10.6C10.6 8.7 10.6 6.1 12 3.5Z" fill="currentColor"/>' +
      '<path d="M20.1 9.4C18 11.3 15.6 12.1 13.4 11.4C14.9 9.5 17.3 8.7 20.1 9.4Z" fill="currentColor" opacity="0.6"/>' +
      '<path d="M17 19C14.6 17.7 12.9 15.7 12.9 13.4C15.2 14.2 16.8 16.2 17 19Z" fill="currentColor"/>' +
      '<path d="M7 19C7.2 16.2 8.8 14.2 11.1 13.4C11.1 15.7 9.4 17.7 7 19Z" fill="currentColor" opacity="0.6"/>' +
      '<path d="M3.9 9.4C6.7 8.7 9.1 9.5 10.6 11.4C8.4 12.1 6 11.3 3.9 9.4Z" fill="currentColor"/>' +
      '</svg>'
    );
  }

  function renderCatalog() {
    if (!els.grid) return;
    els.grid.innerHTML = BOUQUETS.map(function (item) {
      const qty = getQty(item.id);
      const selectedClass = qty > 0 ? ' is-selected' : '';
      const subtotalHtml = qty > 0
        ? '<span class="bouquet-card__subtotal num">В листе: ' + qty + ' шт. · ' + formatRub(item.price * qty) + '</span>'
        : '';

      return (
        '<article class="bouquet-card' + selectedClass + '" data-id="' + item.id + '">' +
          '<div class="bouquet-card__top">' +
            '<div class="bouquet-card__head">' +
              '<span class="bouquet-card__index num">' + item.index + '</span>' +
              '<span class="bouquet-card__petal">' + createPetalSvg() + '</span>' +
            '</div>' +
            '<h3 class="bouquet-card__title">' + item.name + '</h3>' +
          '</div>' +
          '<div class="bouquet-card__footer">' +
            '<div class="bouquet-card__price-wrap">' +
              '<span class="bouquet-card__price num">' + item.priceText + '</span>' +
              subtotalHtml +
            '</div>' +
            '<div class="stepper" role="group" aria-label="Количество: ' + item.name + '">' +
              '<button class="stepper__btn" type="button" data-action="dec" data-id="' + item.id + '" aria-label="Уменьшить количество: ' + item.name + '"' + (qty === 0 ? ' disabled' : '') + '>−</button>' +
              '<span class="stepper__qty num" aria-live="polite">' + qty + '</span>' +
              '<button class="stepper__btn stepper__btn--plus" type="button" data-action="inc" data-id="' + item.id + '" aria-label="Добавить в лист заказа: ' + item.name + '">+</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderDrawerAndSummary() {
    const entries = getOrderEntries();
    let totalCount = 0;
    let totalSum = 0;

    entries.forEach(function (entry) {
      totalCount += entry.qty;
      totalSum += entry.subtotal;
    });

    if (els.headerCount) els.headerCount.textContent = String(totalCount);
    if (els.heroCount) els.heroCount.textContent = String(totalCount);
    if (els.catalogSummary) els.catalogSummary.textContent = formatRub(totalSum);
    if (els.drawerTotalCount) els.drawerTotalCount.textContent = String(totalCount);
    if (els.drawerTotalPrice) els.drawerTotalPrice.textContent = formatRub(totalSum);

    if (els.floatingBar && els.floatingMeta) {
      if (totalCount > 0) {
        els.floatingBar.hidden = false;
        els.floatingMeta.textContent = pluralizeBouquets(totalCount) + ' · ' + formatRub(totalSum);
        document.body.classList.add('has-floating-bar');
      } else {
        els.floatingBar.hidden = true;
        document.body.classList.remove('has-floating-bar');
      }
    }

    if (els.drawerCopyBtn) els.drawerCopyBtn.disabled = totalCount === 0;
    if (els.drawerClearBtn) els.drawerClearBtn.disabled = totalCount === 0;

    if (els.drawerWaLink) {
      if (totalCount > 0) {
        const message = buildOrderMessage(entries, totalSum);
        els.drawerWaLink.setAttribute('href', WHATSAPP_BASE + '?text=' + encodeURIComponent(message));
      } else {
        els.drawerWaLink.setAttribute('href', WHATSAPP_BASE);
      }
    }

    if (!els.orderItems || !els.orderEmpty) return;

    if (entries.length === 0) {
      els.orderEmpty.hidden = false;
      els.orderItems.hidden = true;
      els.orderItems.innerHTML = '';
      return;
    }

    els.orderEmpty.hidden = true;
    els.orderItems.hidden = false;
    els.orderItems.innerHTML = entries.map(function (entry) {
      return (
        '<li class="order-item">' +
          '<div class="order-item__top">' +
            '<span class="order-item__name">' + entry.item.name + '</span>' +
            '<span class="order-item__unit num">' + entry.item.priceText + ' / шт.</span>' +
          '</div>' +
          '<div class="order-item__bottom">' +
            '<div class="stepper" role="group" aria-label="Количество в заказе: ' + entry.item.name + '">' +
              '<button class="stepper__btn" type="button" data-action="dec" data-id="' + entry.item.id + '" aria-label="Уменьшить количество: ' + entry.item.name + '">−</button>' +
              '<span class="stepper__qty num">' + entry.qty + '</span>' +
              '<button class="stepper__btn stepper__btn--plus" type="button" data-action="inc" data-id="' + entry.item.id + '" aria-label="Увеличить количество: ' + entry.item.name + '">+</button>' +
            '</div>' +
            '<span class="order-item__subtotal num">' + formatRub(entry.subtotal) + '</span>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  function renderAll() {
    renderCatalog();
    renderDrawerAndSummary();
  }

  function openDrawer() {
    if (!els.drawer || !els.backdrop) return;
    els.backdrop.hidden = false;
    els.drawer.hidden = false;
    document.body.classList.add('drawer-open');
    if (els.drawerClose) els.drawerClose.focus();
  }

  function closeDrawer() {
    if (!els.drawer || !els.backdrop) return;
    els.drawer.hidden = true;
    els.backdrop.hidden = true;
    document.body.classList.remove('drawer-open');
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.hidden = true;
    }, 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        showToast(label || 'Скопировано');
      }).catch(function () {
        fallbackCopy(text, label);
      });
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
      showToast(label || 'Скопировано');
    } catch (e) {
      showToast('Не удалось скопировать');
    }
    document.body.removeChild(area);
  }

  function updateLiveStatus() {
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Krasnoyarsk',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      const parts = formatter.formatToParts(new Date());
      const hourPart = parts.find(function (p) { return p.type === 'hour'; });
      const minutePart = parts.find(function (p) { return p.type === 'minute'; });
      const hour = parseInt(hourPart ? hourPart.value : '0', 10);
      const minute = parseInt(minutePart ? minutePart.value : '0', 10);
      const totalMinutes = (hour % 24) * 60 + minute;
      const isOpen = totalMinutes >= 9 * 60 && totalMinutes < 22 * 60;
      const hh = String(hour % 24).padStart(2, '0');
      const mm = String(minute).padStart(2, '0');
      const statusText = isOpen ? 'Открыто до 22:00' : 'Закрыто · с 09:00';
      const statusKey = isOpen ? 'open' : 'closed';

      [els.heroStatus, els.contactsStatus].forEach(function (badge) {
        if (!badge) return;
        badge.setAttribute('data-status', statusKey);
        const textNode = badge.querySelector('.live-status__text');
        if (textNode) textNode.textContent = statusText;
      });

      if (els.krskTimeLabel) {
        els.krskTimeLabel.textContent = 'Красноярск · ' + hh + ':' + mm;
      }
    } catch (e) {
      // Fallback keeps static 09:00–22:00 text if Intl timezone is unavailable
    }
  }

  function handleStepperClick(event) {
    const btn = event.target.closest('button[data-action][data-id]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const action = btn.getAttribute('data-action');
    if (action === 'inc') changeQty(id, 1);
    if (action === 'dec') changeQty(id, -1);
  }

  function init() {
    renderAll();
    updateLiveStatus();
    setInterval(updateLiveStatus, 30000);

    if (els.grid) {
      els.grid.addEventListener('click', handleStepperClick);
    }

    if (els.orderItems) {
      els.orderItems.addEventListener('click', handleStepperClick);
    }

    els.drawerTriggers.forEach(function (btn) {
      btn.addEventListener('click', openDrawer);
    });

    if (els.drawerClose) {
      els.drawerClose.addEventListener('click', closeDrawer);
    }

    if (els.backdrop) {
      els.backdrop.addEventListener('click', closeDrawer);
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && els.drawer && !els.drawer.hidden) {
        closeDrawer();
      }
    });

    if (els.drawerCopyBtn) {
      els.drawerCopyBtn.addEventListener('click', function () {
        const entries = getOrderEntries();
        if (entries.length === 0) return;
        const totalSum = entries.reduce(function (sum, entry) { return sum + entry.subtotal; }, 0);
        copyText(buildOrderMessage(entries, totalSum), 'Лист заказа скопирован');
      });
    }

    if (els.drawerClearBtn) {
      els.drawerClearBtn.addEventListener('click', function () {
        quantities.clear();
        renderAll();
        showToast('Лист заказа очищен');
      });
    }

    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const value = btn.getAttribute('data-copy');
        const label = btn.getAttribute('data-copy-label') || 'Скопировано';
        if (value) copyText(value, label);
      });
    });
  }

  init();
})();
