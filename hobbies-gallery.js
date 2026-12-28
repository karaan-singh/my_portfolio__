/* ==========================================================================
   06. HOBBIES — CINEMATIC VERTICAL-TO-HORIZONTAL EDITORIAL GALLERY
   - Vertical scroll & 2-axis mobile touch swipe drive silky horizontal pan
   - Velocity-reactive 3D film-reel banking, inner Ken Burns counter-pan,
     depth-of-field center spotlight & quote layer parallax
   - 3-stop atmospheric palette morph: Deep Espresso -> Burnished Bronze -> Parchment
   - 0% idle CPU/GPU when off-screen or settled via IntersectionObserver
   ========================================================================== */
(() => {
  const section = document.getElementById("hobbies");
  const sticky = document.getElementById("hbSticky");
  const track = document.getElementById("hbTrack");
  const topo = document.getElementById("hbTopo");
  const cards = Array.from(document.querySelectorAll(".hb-card"));
  const quotes = Array.from(document.querySelectorAll(".hb-quote-block"));
  const idxEl = document.getElementById("hbActiveIdx");
  const nameEl = document.getElementById("hbActiveName");
  const counterBox = document.querySelector(".hb-counter-box");
  const fillEl = document.getElementById("hbProgressFill");
  const ticks = Array.from(document.querySelectorAll(".hb-tick"));
  const siteNav = document.getElementById("siteNav");

  if (!section || !sticky || !track || !cards.length) return;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const clamp01 = (v) => clamp(v, 0, 1);
  const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / Math.max(0.0001, b - a));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mixRgb = (a, b, t) =>
    `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
  const mixRgba = (a, b, t) =>
    `rgba(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(
      lerp(a[2], b[2], t)
    )}, ${lerp(a[3], b[3], t).toFixed(3)})`;

  // 3-Stop Cinematic Palette Choreography:
  // Stop 0 (0.00..0.28): Deep Espresso Umber (#1c1611)
  const DARK = {
    bg: [28, 22, 17],
    ink: [246, 238, 226],
    muted: [198, 185, 166],
    contour: [230, 200, 138, 0.14],
    duoTint: [64, 52, 41],
    border: [230, 200, 138, 0.28],
    sig: [230, 200, 138],
  };
  // Stop 1 (0.28..0.54): Warm Burnished Bronze Dusk (#3b2f24)
  const DUSK = {
    bg: [59, 47, 36],
    ink: [249, 242, 230],
    muted: [212, 198, 176],
    contour: [238, 208, 146, 0.16],
    duoTint: [88, 72, 56],
    border: [238, 208, 146, 0.3],
    sig: [240, 212, 148],
  };
  // Stop 2 (0.54..1.00): Sunlit Parchment Sand (#e4d8c6)
  const LIGHT = {
    bg: [228, 216, 198],
    ink: [26, 24, 22],
    muted: [90, 80, 68],
    contour: [42, 34, 26, 0.145],
    duoTint: [176, 162, 144],
    border: [42, 34, 26, 0.25],
    sig: [142, 104, 46],
  };

  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const navH = () => (siteNav ? siteNav.offsetHeight : 56);

  let visible = false;
  let rafId = 0;
  let targetP = 0;
  let currentP = 0;
  let smoothVel = 0;
  let lastActive = -1;
  let lastTime = 0;
  let hudSwapTimer = 0;

  const computeTargetP = () => {
    const rect = section.getBoundingClientRect();
    const stageH = Math.max(1, window.innerHeight - navH());
    const scrollable = Math.max(1, section.offsetHeight - stageH);
    targetP = clamp01((navH() - rect.top) / scrollable);
  };

  const applyPalette = (p) => {
    let from = DARK;
    let to = DUSK;
    let m = 0;
    if (p < 0.44) {
      from = DARK;
      to = DUSK;
      m = smoothstep(0.22, 0.44, p);
    } else {
      from = DUSK;
      to = LIGHT;
      m = smoothstep(0.44, 0.68, p);
    }
    sticky.style.setProperty("--hb-bg", mixRgb(from.bg, to.bg, m));
    sticky.style.setProperty("--hb-ink", mixRgb(from.ink, to.ink, m));
    sticky.style.setProperty("--hb-muted", mixRgb(from.muted, to.muted, m));
    sticky.style.setProperty("--hb-contour", mixRgba(from.contour, to.contour, m));
    sticky.style.setProperty("--hb-duo", mixRgb(from.duoTint, to.duoTint, m));
    sticky.style.setProperty("--hb-border", mixRgba(from.border, to.border, m));
    sticky.style.setProperty("--hb-sig", mixRgb(from.sig, to.sig, m));
  };

  const renderFrame = (p, vel = 0) => {
    const vw = window.innerWidth;
    const isMobile = vw <= 820;
    const trackW = track.scrollWidth || vw * (isMobile ? 9 : 3.96);
    const maxShift = Math.max(0, trackW - vw);
    const shiftX = p * maxShift;

    // Velocity-reactive filmic skew & dynamic cinema energy
    const maxSkew = isMobile ? 1.7 : 3.1;
    const velSkew = reduced ? 0 : clamp(-vel * (isMobile ? 16 : 24), -maxSkew, maxSkew);
    const speedNorm = reduced ? 0 : clamp01(Math.abs(vel) * 14);

    track.style.transform = `translate3d(${-shiftX.toFixed(2)}px, 0, 0)`;
    sticky.style.setProperty("--hb-vel-skew", `${velSkew.toFixed(2)}deg`);
    sticky.style.setProperty("--hb-speed", speedNorm.toFixed(3));

    if (topo) {
      const topoShift = -shiftX * 0.54;
      const topoDriftY = Math.sin(p * Math.PI * 2.5) * 12;
      topo.style.transform = `translate3d(${topoShift.toFixed(2)}px, ${topoDriftY.toFixed(1)}px, 0)`;
    }

    const centerScreenX = vw * 0.5;
    let closestIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const depth = Number(card.dataset.depth || 0);
      const baseCenter = card.offsetLeft + card.offsetWidth * 0.5 - shiftX;
      const normOffset = clamp((baseCenter - centerScreenX) / Math.max(1, vw), -1.4, 1.4);
      const absNorm = Math.abs(normOffset);
      const focus = clamp01(1 - absNorm * (isMobile ? 1.1 : 1.18));

      if (!reduced) {
        const px = -normOffset * depth * (isMobile ? 28 : 54);
        const py = absNorm * depth * (isMobile ? 10 : 18);
        const scale = (isMobile ? 0.94 : 0.93) + focus * (isMobile ? 0.075 : 0.095);
        const rotY = clamp(-normOffset * (isMobile ? 4.2 : 7.2) + velSkew * 0.85, -9, 9);
        const imgPanX = clamp(normOffset * (isMobile ? 18 : 28), -28, 28);
        const dim = (isMobile ? 0.72 : 0.66) + focus * (isMobile ? 0.28 : 0.34);

        card.style.setProperty("--hb-px", `${px.toFixed(1)}px`);
        card.style.setProperty("--hb-py", `${py.toFixed(1)}px`);
        card.style.setProperty("--hb-scale", scale.toFixed(4));
        card.style.setProperty("--hb-rot", `${rotY.toFixed(2)}deg`);
        card.style.setProperty("--hb-img-x", `${imgPanX.toFixed(1)}px`);
        card.style.setProperty("--hb-dim", dim.toFixed(3));
      }

      const dist = Math.abs(baseCenter - centerScreenX);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    // Parallax atmospheric drift on editorial quote blocks
    if (!reduced && quotes.length) {
      for (let q = 0; q < quotes.length; q++) {
        const qb = quotes[q];
        const qCenter = qb.offsetLeft + qb.offsetWidth * 0.5 - shiftX;
        const qNorm = clamp((qCenter - centerScreenX) / Math.max(1, vw), -1.3, 1.3);
        const qFocus = clamp01(1 - Math.abs(qNorm) * 1.15);
        const qx = -qNorm * (isMobile ? 18 : 42);
        const qy = (1 - qFocus) * 14;
        qb.style.transform = `translate3d(${qx.toFixed(1)}px, ${qy.toFixed(1)}px, 0)`;
        qb.style.opacity = (0.38 + qFocus * 0.62).toFixed(3);
      }
    }

    applyPalette(p);

    if (fillEl) {
      fillEl.style.transform = `scaleX(${p.toFixed(4)})`;
    }

    if (closestIdx !== lastActive) {
      const prevIdx = lastActive;
      lastActive = closestIdx;
      const activeCard = cards[closestIdx];
      if (idxEl) idxEl.textContent = String(closestIdx + 1).padStart(2, "0");
      if (nameEl && activeCard) nameEl.textContent = activeCard.dataset.hobby || "";
      if (counterBox && prevIdx >= 0) {
        counterBox.classList.remove("is-ticking");
        void counterBox.offsetWidth;
        counterBox.classList.add("is-ticking");
        window.clearTimeout(hudSwapTimer);
        hudSwapTimer = window.setTimeout(() => counterBox.classList.remove("is-ticking"), 380);
      }
      ticks.forEach((tk, k) => tk.classList.toggle("is-active", k === closestIdx));
      cards.forEach((c, k) => c.classList.toggle("is-center", k === closestIdx));
    }
  };

  const tick = (now) => {
    if (!visible) {
      rafId = 0;
      lastTime = 0;
      smoothVel = 0;
      return;
    }
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    computeTargetP();

    const prevP = currentP;
    const k = reduced ? 1 : 1 - Math.exp(-12.5 * dt);
    currentP += (targetP - currentP) * k;

    const instantVel = clamp((currentP - prevP) / Math.max(0.012, dt), -0.45, 0.45);
    const velK = reduced ? 1 : 1 - Math.exp(-13 * dt);
    smoothVel += (instantVel - smoothVel) * velK;

    const posSettled = Math.abs(targetP - currentP) < 0.00014;
    const velSettled = Math.abs(smoothVel) < 0.0018;
    if (posSettled) currentP = targetP;
    if (posSettled && velSettled) smoothVel = 0;

    renderFrame(currentP, smoothVel);

    if (posSettled && velSettled) {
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

  let imagesWarmed = false;
  const warmHobbyImages = () => {
    if (imagesWarmed) return;
    imagesWarmed = true;
    cards.forEach((c) => {
      const img = c.querySelector("img");
      if (img && img.loading === "lazy") img.loading = "eager";
    });
  };

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) {
          warmHobbyImages();
          computeTargetP();
          currentP = targetP;
          smoothVel = 0;
          renderFrame(currentP, 0);
          start();
        }
      },
      { rootMargin: "450px 0px 450px 0px" }
    ).observe(section);
  } else {
    visible = true;
    warmHobbyImages();
    computeTargetP();
    currentP = targetP;
    renderFrame(currentP, 0);
    start();
  }

  // Quick-jump ticks & prev/next controls glide smoothly to center any of the 13 hobbies
  const scrollToHobby = (idx) => {
    const clampedIdx = clamp(idx, 0, cards.length - 1);
    const card = cards[clampedIdx];
    if (!card) return;
    const vw = window.innerWidth;
    const trackW = track.scrollWidth || vw * 3.96;
    const maxShift = Math.max(1, trackW - vw);
    const desiredShift = clamp(card.offsetLeft + card.offsetWidth * 0.5 - vw * 0.5, 0, maxShift);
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

  // Optional direct horizontal mouse drag -> drives vertical scroll with release inertia
  let dragging = false;
  let lastDragX = 0;
  let lastDragTs = 0;
  let dragVelX = 0;

  const getScrollRatio = () => {
    const vw = window.innerWidth;
    const trackW = track.scrollWidth || vw * 3.96;
    const maxShift = Math.max(1, trackW - vw);
    const stageH = Math.max(1, window.innerHeight - navH());
    const scrollable = Math.max(1, section.offsetHeight - stageH);
    return scrollable / maxShift;
  };

  sticky.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || e.target.closest("button, a")) return;
    dragging = true;
    lastDragX = e.clientX;
    lastDragTs = performance.now();
    dragVelX = 0;
    sticky.classList.add("is-dragging");
  });

  window.addEventListener(
    "pointermove",
    (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastDragX;
      const dtMs = Math.max(4, now - lastDragTs);
      dragVelX = dragVelX * 0.6 + (dx / dtMs) * 0.4;
      lastDragX = e.clientX;
      lastDragTs = now;

      const deltaY = -dx * getScrollRatio() * 1.15;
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
    if (Math.abs(dragVelX) > 0.14) {
      const momentumY = -dragVelX * 220 * getScrollRatio();
      if (typeof window.portfolioScrollBy === "function") {
        window.portfolioScrollBy(momentumY, { smooth: true });
      }
    }
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  // Fluid 2-axis mobile touch swipe (vertical scroll stays native; horizontal swipe glides with spring inertia)
  let touchActive = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchLastX = 0;
  let touchLastTs = 0;
  let touchVelX = 0;
  let touchHorizontalMode = false;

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
        if (totalDx < 7 && totalDy < 7) return;
        if (totalDx > totalDy * 1.1) {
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
      const instVel = dx / dtMs;
      touchVelX = touchVelX * 0.62 + instVel * 0.38;
      touchLastX = t.clientX;
      touchLastTs = now;

      const deltaY = -dx * getScrollRatio() * 1.18;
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
    if (touchHorizontalMode) {
      if (Math.abs(touchVelX) > 0.1) {
        const momentumY = -touchVelX * 250 * getScrollRatio();
        if (typeof window.portfolioScrollBy === "function") {
          window.portfolioScrollBy(momentumY, { smooth: true });
        } else {
          window.scrollBy({ top: momentumY, behavior: "smooth" });
        }
      } else if (lastActive >= 0) {
        // Gentle settle onto the centered card after a slow horizontal drag
        scrollToHobby(lastActive);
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
      renderFrame(currentP, 0);
    }
  });
})();
