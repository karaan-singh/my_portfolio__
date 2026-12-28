/* ==========================================================================
   06. HOBBIES — LANDO NORRIS–STYLE VERTICAL-TO-HORIZONTAL EDITORIAL GALLERY
   - Vertical scroll / touch swipe-up smoothly drives horizontal gallery pan
   - Morphs background from deep moss-olive (#373b32) to warm sage-stone (#d1d2c9)
   - Parallax topographic contour lines + 13 asymmetric editorial hobby prints
   - 0% CPU/GPU when off-screen via IntersectionObserver
   ========================================================================== */
(() => {
  const section = document.getElementById("hobbies");
  const sticky = document.getElementById("hbSticky");
  const track = document.getElementById("hbTrack");
  const topo = document.getElementById("hbTopo");
  const cards = Array.from(document.querySelectorAll(".hb-card"));
  const idxEl = document.getElementById("hbActiveIdx");
  const nameEl = document.getElementById("hbActiveName");
  const fillEl = document.getElementById("hbProgressFill");
  const ticks = Array.from(document.querySelectorAll(".hb-tick"));
  const siteNav = document.getElementById("siteNav");

  if (!section || !sticky || !track || !cards.length) return;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / Math.max(0.0001, b - a));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mixRgb = (rgbA, rgbB, t) =>
    `rgb(${Math.round(lerp(rgbA[0], rgbB[0], t))}, ${Math.round(lerp(rgbA[1], rgbB[1], t))}, ${Math.round(
      lerp(rgbA[2], rgbB[2], t)
    )})`;
  const mixRgba = (rgbaA, rgbaB, t) =>
    `rgba(${Math.round(lerp(rgbaA[0], rgbaB[0], t))}, ${Math.round(lerp(rgbaA[1], rgbaB[1], t))}, ${Math.round(
      lerp(rgbaA[2], rgbaB[2], t)
    )}, ${lerp(rgbaA[3], rgbaB[3], t).toFixed(3)})`;

  // Unified Palette Stops:
  // Stop 0 (p: 0..0.30): Warm Espresso Umber (#1f1914) -> Champagne Gold
  const DARK = {
    bg: [31, 25, 20],          // #1f1914
    ink: [245, 237, 224],      // #f5ede0
    muted: [196, 184, 166],    // #c4b8a6
    contour: [230, 200, 138, 0.14],
    duoTint: [66, 54, 43],     // #42362b
    border: [230, 200, 138, 0.26],
    sig: [230, 200, 138],      // #e6c88a champagne gold
  };
  // Stop 1 (p: 0.52..1.0): Warm Sunlit Parchment Sand (#e4d8c6) -> Antique Bronze
  const LIGHT = {
    bg: [228, 216, 198],       // #e4d8c6
    ink: [26, 24, 22],         // #1a1816
    muted: [90, 80, 68],       // #5a5044
    contour: [42, 34, 26, 0.145],
    duoTint: [176, 162, 144],  // #b0a290
    border: [42, 34, 26, 0.24],
    sig: [142, 104, 46],       // #8e682e antique bronze
  };

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const navH = () => (siteNav ? siteNav.offsetHeight : 56);

  let visible = false;
  let rafId = 0;
  let targetP = 0;
  let currentP = 0;
  let lastActive = -1;
  let lastTime = 0;

  const computeTargetP = () => {
    const rect = section.getBoundingClientRect();
    const stageH = Math.max(1, window.innerHeight - navH());
    const scrollable = Math.max(1, section.offsetHeight - stageH);
    targetP = clamp01((navH() - rect.top) / scrollable);
  };

  const renderFrame = (p) => {
    const vw = window.innerWidth;
    const trackW = track.scrollWidth || vw * 3.95;
    const maxShift = Math.max(0, trackW - vw);
    const shiftX = p * maxShift;

    track.style.transform = `translate3d(${-shiftX.toFixed(2)}px, 0, 0)`;
    if (topo) {
      topo.style.transform = `translate3d(${(-shiftX * 0.56).toFixed(2)}px, 0, 0)`;
    }

    // Subtle per-card differential horizontal parallax for physical gallery depth
    const centerScreenX = vw * 0.5;
    let closestIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const depth = Number(card.dataset.depth || 0);
      const baseCenter = card.offsetLeft + card.offsetWidth * 0.5 - shiftX;
      const normOffset = (baseCenter - centerScreenX) / Math.max(1, vw);
      if (!reduced && depth !== 0) {
        const px = -normOffset * depth * 46;
        card.style.setProperty("--hb-px", `${px.toFixed(1)}px`);
      }
      const dist = Math.abs(baseCenter - centerScreenX);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    // Smooth dark-olive -> warm sage-stone palette morph across p = 0.30 .. 0.52
    const m = smoothstep(0.30, 0.52, p);
    sticky.style.setProperty("--hb-bg", mixRgb(DARK.bg, LIGHT.bg, m));
    sticky.style.setProperty("--hb-ink", mixRgb(DARK.ink, LIGHT.ink, m));
    sticky.style.setProperty("--hb-muted", mixRgb(DARK.muted, LIGHT.muted, m));
    sticky.style.setProperty("--hb-contour", mixRgba(DARK.contour, LIGHT.contour, m));
    sticky.style.setProperty("--hb-duo", mixRgb(DARK.duoTint, LIGHT.duoTint, m));
    sticky.style.setProperty("--hb-border", mixRgba(DARK.border, LIGHT.border, m));
    sticky.style.setProperty("--hb-sig", mixRgb(DARK.sig, LIGHT.sig, m));

    if (fillEl) {
      fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    if (closestIdx !== lastActive) {
      lastActive = closestIdx;
      const activeCard = cards[closestIdx];
      if (idxEl) idxEl.textContent = String(closestIdx + 1).padStart(2, "0");
      if (nameEl && activeCard) nameEl.textContent = activeCard.dataset.hobby || "";
      ticks.forEach((tk, k) => tk.classList.toggle("is-active", k === closestIdx));
      cards.forEach((c, k) => c.classList.toggle("is-center", k === closestIdx));
    }
  };

  const tick = (now) => {
    if (!visible) {
      rafId = 0;
      lastTime = 0;
      return;
    }
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    computeTargetP();

    const k = reduced ? 1 : 1 - Math.exp(-14 * dt);
    currentP += (targetP - currentP) * k;
    const settled = Math.abs(targetP - currentP) < 0.0002;
    if (settled) currentP = targetP;

    renderFrame(currentP);
    if (settled) {
      rafId = 0;
      lastTime = 0;
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  };

  const start = () => {
    if (!rafId && visible) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  };

  window.addEventListener("scroll", () => {
    if (visible) start();
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) {
          computeTargetP();
          currentP = targetP;
          renderFrame(currentP);
          start();
        }
      },
      { rootMargin: "200px 0px 200px 0px" }
    ).observe(section);
  } else {
    visible = true;
    computeTargetP();
    currentP = targetP;
    renderFrame(currentP);
    start();
  }

  // Quick-jump ticks at bottom bar scroll smoothly to center any of the 13 hobbies
  const scrollToHobby = (idx) => {
    const card = cards[idx];
    if (!card) return;
    const vw = window.innerWidth;
    const trackW = track.scrollWidth || vw * 3.95;
    const maxShift = Math.max(1, trackW - vw);
    const desiredShift = Math.max(0, Math.min(maxShift, card.offsetLeft + card.offsetWidth * 0.5 - vw * 0.5));
    const p = desiredShift / maxShift;

    const rect = section.getBoundingClientRect();
    const stageH = Math.max(1, window.innerHeight - navH());
    const scrollable = Math.max(1, section.offsetHeight - stageH);
    const targetY = window.scrollY + rect.top - navH() + p * scrollable;
    if (typeof window.portfolioScrollTo === "function") {
      window.portfolioScrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  ticks.forEach((tk, idx) => {
    tk.addEventListener("click", () => scrollToHobby(idx));
  });

  const hbPrevBtn = document.getElementById("hbPrevBtn");
  const hbNextBtn = document.getElementById("hbNextBtn");
  if (hbPrevBtn) {
    hbPrevBtn.addEventListener("click", () => scrollToHobby(Math.max(0, lastActive - 1)));
  }
  if (hbNextBtn) {
    hbNextBtn.addEventListener("click", () => scrollToHobby(Math.min(cards.length - 1, lastActive + 1)));
  }

  // On mobile/touch, tapping a peeking hobby card smoothly centers it
  cards.forEach((card, idx) => {
    card.addEventListener("click", () => {
      if (window.innerWidth <= 820 && !card.classList.contains("is-center")) {
        scrollToHobby(idx);
      }
    });
  });

  // Optional direct horizontal mouse drag -> drives vertical scroll seamlessly!
  let dragging = false;
  let lastDragX = 0;
  sticky.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || e.target.closest("button, a")) return;
    dragging = true;
    lastDragX = e.clientX;
    sticky.classList.add("is-dragging");
  });

  window.addEventListener(
    "pointermove",
    (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastDragX;
      lastDragX = e.clientX;
      const vw = window.innerWidth;
      const trackW = track.scrollWidth || vw * 3.95;
      const maxShift = Math.max(1, trackW - vw);
      const stageH = Math.max(1, window.innerHeight - navH());
      const scrollable = Math.max(1, section.offsetHeight - stageH);
      const scrollRatio = scrollable / maxShift;
      const deltaY = -dx * scrollRatio * 1.15;
      if (typeof window.portfolioScrollBy === "function") {
        window.portfolioScrollBy(deltaY);
      } else {
        window.scrollBy({ top: deltaY, behavior: "instant" });
      }
    },
    { passive: true }
  );

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    sticky.classList.remove("is-dragging");
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  // Fluid 2-axis touch swipe support inside #hobbies (horizontal swipe + release momentum drives track smoothly)
  let touchActive = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchLastX = 0;
  let touchLastTs = 0;
  let touchVelX = 0;
  let touchHorizontalMode = false;

  const getScrollRatio = () => {
    const vw = window.innerWidth;
    const trackW = track.scrollWidth || vw * 3.95;
    const maxShift = Math.max(1, trackW - vw);
    const stageH = Math.max(1, window.innerHeight - navH());
    const scrollable = Math.max(1, section.offsetHeight - stageH);
    return scrollable / maxShift;
  };

  sticky.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1 || e.target.closest("button, a")) return;
      const t = e.touches[0];
      touchActive = true;
      touchHorizontalMode = false;
      touchStartX = touchLastX = t.clientX;
      touchStartY = t.clientY;
      touchLastTs = performance.now();
      touchVelX = 0;
    },
    { passive: true }
  );

  sticky.addEventListener(
    "touchmove",
    (e) => {
      if (!touchActive || e.touches.length !== 1) return;
      const t = e.touches[0];
      const totalDx = Math.abs(t.clientX - touchStartX);
      const totalDy = Math.abs(t.clientY - touchStartY);
      if (!touchHorizontalMode) {
        if (totalDx < 8 && totalDy < 8) return;
        if (totalDx > totalDy * 1.15) {
          touchHorizontalMode = true;
        } else {
          touchActive = false;
          return;
        }
      }
      e.preventDefault();
      const now = performance.now();
      const dx = t.clientX - touchLastX;
      const dtMs = Math.max(4, now - touchLastTs);
      touchVelX = dx / dtMs;
      touchLastX = t.clientX;
      touchLastTs = now;

      const deltaY = -dx * getScrollRatio() * 1.15;
      if (typeof window.portfolioScrollBy === "function") {
        window.portfolioScrollBy(deltaY);
      } else {
        window.scrollBy({ top: deltaY, behavior: "instant" });
      }
    },
    { passive: false }
  );

  const endTouch = () => {
    if (!touchActive) return;
    if (touchHorizontalMode && Math.abs(touchVelX) > 0.12) {
      const momentumY = -touchVelX * 210 * getScrollRatio();
      if (typeof window.portfolioScrollBy === "function") {
        window.portfolioScrollBy(momentumY, { smooth: true });
      } else {
        window.scrollBy({ top: momentumY, behavior: "smooth" });
      }
    }
    touchActive = false;
    touchHorizontalMode = false;
  };
  sticky.addEventListener("touchend", endTouch, { passive: true });
  sticky.addEventListener("touchcancel", endTouch, { passive: true });

  window.addEventListener("resize", () => {
    if (visible) {
      computeTargetP();
      renderFrame(currentP);
    }
  });
})();
