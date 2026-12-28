/* ==========================================================================
   06. HOBBIES — VERTICAL EDITORIAL GALLERY + WARM PALETTE MORPH
   - 100% pure native vertical scrolling (zero horizontal track, zero hijack)
   - Smoothly shifts palette from warm espresso umber (#1f1914) to sunlit
     parchment sand (#e4d8c6) as you scroll down through all 13 hobbies
   - 0% CPU when off-screen via IntersectionObserver
   ========================================================================== */
(() => {
  const section = document.getElementById("hobbies");
  const surface = document.getElementById("hbSticky");
  if (!section || !surface) return;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / Math.max(0.0001, b - a));
    return t * t * (3 - 2 * t);
  };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mixRgb = (a, b, t) =>
    `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
  const mixRgba = (a, b, t) =>
    `rgba(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))}, ${lerp(a[3], b[3], t).toFixed(3)})`;

  const DARK = {
    bg: [31, 25, 20],
    ink: [245, 237, 224],
    muted: [196, 184, 166],
    contour: [230, 200, 138, 0.13],
    duoTint: [66, 54, 43],
    border: [230, 200, 138, 0.24],
    sig: [230, 200, 138],
  };
  const LIGHT = {
    bg: [228, 216, 198],
    ink: [26, 24, 22],
    muted: [90, 80, 68],
    contour: [42, 34, 26, 0.13],
    duoTint: [176, 162, 144],
    border: [42, 34, 26, 0.22],
    sig: [142, 104, 46],
  };

  let visible = false;
  let rafId = 0;

  const paintPalette = () => {
    rafId = 0;
    const r = section.getBoundingClientRect();
    const total = Math.max(1, r.height - window.innerHeight * 0.45);
    const p = clamp01((-r.top + window.innerHeight * 0.2) / total);
    const m = smoothstep(0.32, 0.62, p);

    section.style.setProperty("--hb-bg", mixRgb(DARK.bg, LIGHT.bg, m));
    section.style.setProperty("--hb-ink", mixRgb(DARK.ink, LIGHT.ink, m));
    section.style.setProperty("--hb-muted", mixRgb(DARK.muted, LIGHT.muted, m));
    section.style.setProperty("--hb-contour", mixRgba(DARK.contour, LIGHT.contour, m));
    section.style.setProperty("--hb-duo", mixRgb(DARK.duoTint, LIGHT.duoTint, m));
    section.style.setProperty("--hb-border", mixRgba(DARK.border, LIGHT.border, m));
    section.style.setProperty("--hb-sig", mixRgb(DARK.sig, LIGHT.sig, m));
  };

  const schedule = () => {
    if (!visible || rafId) return;
    rafId = requestAnimationFrame(paintPalette);
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) schedule();
      },
      { rootMargin: "200px 0px 200px 0px" }
    ).observe(section);
  } else {
    visible = true;
  }

  paintPalette();
})();
