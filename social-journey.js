/* ==========================================================================
   05. SOCIAL DIRECTORY — EDITORIAL SPLIT SHOWCASE + INLINE MOBILE DRAWER
   - Desktop (> 900px): hovering/focusing/clicking any row updates the large
     portrait + real profile screenshot showcase panel cleanly
   - Mobile (<= 900px): tapping a row expands its profile screenshot smoothly
     right beneath the row; tapping the arrow link opens the real profile
   ========================================================================== */
(() => {
  const dir = document.getElementById("sdDirectory");
  const showcase = document.getElementById("sdShowcase");
  if (!dir) return;

  const rows = Array.from(dir.querySelectorAll(".sd-row"));
  if (!rows.length) return;

  const pvPortrait = document.getElementById("sdPvPortrait");
  const pvShot = document.getElementById("sdPvShot");
  const pvMailMock = document.getElementById("sdPvMailMock");
  const pvBadge = document.getElementById("sdPvBadge");
  const pvIcon = document.getElementById("sdPvIcon");
  const pvPlatform = document.getElementById("sdPvPlatform");
  const pvIndex = document.getElementById("sdPvIndex");
  const pvHandle = document.getElementById("sdPvHandle");
  const pvNote = document.getElementById("sdPvNote");
  const pvCta = document.getElementById("sdPvCta");
  const pvCtaText = document.getElementById("sdPvCtaText");

  let activeIdx = 3; // Default showcase: Instagram (@karaan_867)
  let swapTimer = 0;

  const renderShowcase = (idx, animate = true) => {
    const row = rows[idx];
    if (!row || !showcase) return;
    const isMail = row.dataset.isMail === "true";
    const style = getComputedStyle(row);
    const brand = row.style.getPropertyValue("--brand") || style.getPropertyValue("--brand");
    const brandDark = row.style.getPropertyValue("--brand-dark") || style.getPropertyValue("--brand-dark");
    const brandGlow = row.style.getPropertyValue("--brand-glow") || style.getPropertyValue("--brand-glow");

    const apply = () => {
      if (brand) showcase.style.setProperty("--brand", brand.trim());
      if (brandDark) showcase.style.setProperty("--brand-dark", brandDark.trim());
      if (brandGlow) showcase.style.setProperty("--brand-glow", brandGlow.trim());

      if (pvPortrait) {
        pvPortrait.src = row.dataset.portrait || "";
        pvPortrait.alt = `Karan Singh — ${row.dataset.platform || ""} portrait`;
      }
      if (pvShot && pvMailMock) {
        if (isMail) {
          pvShot.hidden = true;
          pvMailMock.hidden = false;
        } else {
          pvMailMock.hidden = true;
          pvShot.hidden = false;
          pvShot.src = row.dataset.shot || "";
          pvShot.alt = `${row.dataset.platform || ""} profile screenshot`;
        }
      }
      if (pvBadge) pvBadge.textContent = row.dataset.badge || "";
      if (pvPlatform) pvPlatform.textContent = row.dataset.platform || "";
      if (pvIndex) pvIndex.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(rows.length).padStart(2, "0")}`;
      if (pvHandle) pvHandle.textContent = row.dataset.handle || "";
      if (pvNote) pvNote.textContent = row.dataset.note || "";
      if (pvCtaText) pvCtaText.textContent = row.dataset.cta || "Open Profile";
      if (pvCta) {
        pvCta.href = row.dataset.href || "#";
        if (isMail) {
          pvCta.removeAttribute("target");
          pvCta.removeAttribute("rel");
        } else {
          pvCta.setAttribute("target", "_blank");
          pvCta.setAttribute("rel", "noopener noreferrer");
        }
      }
      const iconEl = row.querySelector(".sd-row-icon");
      if (pvIcon && iconEl) pvIcon.innerHTML = iconEl.innerHTML;
    };

    if (!animate) {
      apply();
      return;
    }
    window.clearTimeout(swapTimer);
    showcase.classList.add("is-swapping");
    swapTimer = window.setTimeout(() => {
      apply();
      showcase.classList.remove("is-swapping");
    }, 110);
  };

  const setActive = (idx, toggleDrawer = false) => {
    const isNarrow = window.innerWidth <= 920;
    const same = idx === activeIdx;

    rows.forEach((row, i) => {
      const btn = row.querySelector(".sd-row-preview-btn");
      const drawer = row.querySelector(".sd-row-drawer");
      const on = i === idx && !(toggleDrawer && isNarrow && same && row.classList.contains("is-expanded"));
      row.classList.toggle("is-active", i === idx);
      row.classList.toggle("is-expanded", isNarrow && on && toggleDrawer ? true : i === idx && !same && isNarrow && toggleDrawer);
      if (!isNarrow) row.classList.remove("is-expanded");
      if (btn) btn.setAttribute("aria-pressed", String(i === idx && (!isNarrow || row.classList.contains("is-expanded"))));
      if (drawer) drawer.setAttribute("aria-hidden", String(!row.classList.contains("is-expanded")));
    });

    const changed = idx !== activeIdx;
    activeIdx = idx;
    if (changed || !toggleDrawer) renderShowcase(idx, changed);
  };

  rows.forEach((row, idx) => {
    const btn = row.querySelector(".sd-row-preview-btn");
    if (!btn) return;

    row.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch" || window.innerWidth <= 920) return;
      setActive(idx, false);
    });
    btn.addEventListener("focus", () => {
      if (window.innerWidth > 920) setActive(idx, false);
    });
    btn.addEventListener("click", () => {
      if (window.innerWidth <= 920) {
        const wasExpanded = row.classList.contains("is-expanded");
        rows.forEach((r, i) => {
          const on = i === idx && !wasExpanded;
          r.classList.toggle("is-active", i === idx);
          r.classList.toggle("is-expanded", on);
          const b = r.querySelector(".sd-row-preview-btn");
          const d = r.querySelector(".sd-row-drawer");
          if (b) b.setAttribute("aria-pressed", String(on));
          if (d) d.setAttribute("aria-hidden", String(!on));
        });
        activeIdx = idx;
        renderShowcase(idx, true);
      } else {
        setActive(idx, false);
      }
    });
  });

  // Initial state: Instagram active
  rows.forEach((r, i) => r.classList.toggle("is-active", i === activeIdx));
  renderShowcase(activeIdx, false);
})();
