(() => {
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");

  if (mobileMenuBtn && mobileNav) {
    const closeMenu = () => {
      mobileMenuBtn.setAttribute("aria-expanded", "false");
      mobileNav.hidden = true;
    };

    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenuBtn.getAttribute("aria-expanded") === "true") {
        closeMenu();
        mobileMenuBtn.focus();
      }
    });
  }

  const copyStatus = document.getElementById("copyStatus");
  const copyButtons = document.querySelectorAll(".copy-btn");
  const resetTimers = new WeakMap();

  const fallbackCopy = (text) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-9999px";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  };

  const writeClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return fallbackCopy(text);
      }
    }
    return fallbackCopy(text);
  };

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy-text") || "";
      const defaultLabel = btn.getAttribute("data-default-label") || "Скопировать";
      const copiedLabel = btn.getAttribute("data-copied-label") || "Скопировано";
      const labelEl = btn.querySelector(".btn-label");

      const success = await writeClipboard(text);
      if (!success) {
        if (copyStatus) {
          copyStatus.textContent = "Не удалось скопировать автоматически — выделите текст вручную.";
        }
        return;
      }

      if (labelEl) {
        labelEl.textContent = copiedLabel;
      }
      btn.classList.add("is-copied");

      if (copyStatus) {
        copyStatus.textContent = `${copiedLabel}.`;
      }

      const prevTimer = resetTimers.get(btn);
      if (prevTimer) {
        clearTimeout(prevTimer);
      }

      const timer = setTimeout(() => {
        if (labelEl) {
          labelEl.textContent = defaultLabel;
        }
        btn.classList.remove("is-copied");
      }, 2200);

      resetTimers.set(btn, timer);
    });
  });
})();
