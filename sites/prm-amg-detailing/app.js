(() => {
  const topicBtns = [...document.querySelectorAll('.chip-btn')];
  const reviewCells = [...document.querySelectorAll('.review-cell')];
  const reviewsPanel = document.getElementById('reviewsPanel');
  const copyStatusEl = document.getElementById('copyStatus');

  topicBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.topic || 'all';
      topicBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      let visible = 0;
      reviewCells.forEach((cell) => {
        const show = topic === 'all' || cell.dataset.topic === topic;
        cell.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });
      if (reviewsPanel) {
        reviewsPanel.style.gridTemplateColumns = visible === 1 ? 'minmax(0, 1fr)' : '';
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
