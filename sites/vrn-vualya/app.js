(() => {
  const topicBtns = [...document.querySelectorAll('.topic-btn')];
  const waSendLink = document.getElementById('waSendLink');
  const copyStatusEl = document.getElementById('copyStatus');
  const BASE_WA = 'https://wa.me/79030256353?text=';

  topicBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      topicBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      const msg = btn.dataset.topic || '';
      if (waSendLink) {
        waSendLink.setAttribute('href', `${BASE_WA}${encodeURIComponent(msg)}`);
      }
    });
  });

  let statusTimer;
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      const label = btn.dataset.label || 'Скопировано';
      try {
        await navigator.clipboard.writeText(text);
        if (copyStatusEl) copyStatusEl.textContent = `${label}: ${text}`;
      } catch {
        if (copyStatusEl) copyStatusEl.textContent = text;
      }
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => {
        if (copyStatusEl) copyStatusEl.textContent = '';
      }, 2600);
    });
  });
})();
